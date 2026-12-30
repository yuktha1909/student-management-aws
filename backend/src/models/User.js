import bcrypt from 'bcrypt';
import { BaseModel, checkText, trimText } from './BaseModel.js';
import { ValidationError } from '../errors/errors.js';

export const BCRYPT_ROUNDS = 12; // higher is slower to attack, but slower to log in
const EMAIL_PATTERN = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/;

export class User extends BaseModel {
  // Private: code outside this class cannot read the hash (encapsulation).
  #passwordHash;

  constructor({ userId = null, fullName, email, passwordHash = null }) {
    super();
    this.userId = userId;
    this.fullName = trimText(fullName);
    this.email = User.normalizeEmail(email);
    this.#passwordHash = passwordHash;
  }

  // Builds a new user from the registration form and hashes the password.
  static async register({ fullName, email, password }) {
    const user = new User({ fullName, email });
    const errors = user.getErrors();
    const passwordError = User.checkPassword(password);
    if (passwordError) errors.password = passwordError;
    if (Object.keys(errors).length > 0) throw new ValidationError(errors);

    user.#passwordHash = await User.hashPassword(password);
    return user;
  }

  // Builds a user from a database row.
  static fromRow(row) {
    return new User({
      userId: row.user_id,
      fullName: row.full_name,
      email: row.email,
      passwordHash: row.password_hash,
    });
  }

  static normalizeEmail(email) {
    return typeof email === 'string' ? email.trim().toLowerCase() : email;
  }

  static checkEmail(email) {
    const emailError = checkText(email, 'Email', 255);
    if (emailError) return emailError;
    return EMAIL_PATTERN.test(email) ? null : 'Enter a valid email address';
  }

  static checkPassword(password) {
    if (typeof password !== 'string' || password.length < 8) {
      return 'Password must be at least 8 characters';
    }
    // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
    if (Buffer.byteLength(password) > 72) {
      return 'Password must be 72 bytes or fewer';
    }
    return null;
  }

  static hashPassword(password) {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  verifyPassword(password) {
    return bcrypt.compare(password, this.#passwordHash);
  }

  getErrors() {
    const errors = {};
    const nameError = checkText(this.fullName, 'Full name', 100);
    if (nameError) errors.fullName = nameError;

    const emailError = User.checkEmail(this.email);
    if (emailError) errors.email = emailError;
    return errors;
  }

  toProcedureParams() {
    return [this.fullName, this.email, this.#passwordHash];
  }

  // Used automatically when sending JSON. The hash is never included.
  toJSON() {
    return { userId: this.userId, fullName: this.fullName, email: this.email };
  }
}
