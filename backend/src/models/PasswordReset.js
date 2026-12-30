import { createHash, randomBytes } from 'node:crypto';
import { BaseModel } from './BaseModel.js';
import { User } from './User.js';
import { ResetLinkError, ValidationError } from '../errors/errors.js';

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes written as base64url

// The token is long and random, so a fast hash is safe here. Passwords need bcrypt.
const hashToken = (token) => createHash('sha256').update(token).digest('hex');

// A student's request for a reset link.
export class PasswordResetRequest extends BaseModel {
  #token = randomBytes(32).toString('base64url');

  constructor(userId) {
    super();
    this.userId = userId;
  }

  // Goes only into the email. The database gets the hash.
  get token() {
    return this.#token;
  }

  getErrors() {
    return {}; // nothing here was typed by the student
  }

  toProcedureParams() {
    return [this.userId, hashToken(this.#token)];
  }
}

// The new password chosen after opening the link.
export class NewPassword extends BaseModel {
  #tokenHash;
  #passwordHash;

  // Checks the form and hashes the password, in the same way as registration.
  static async create({ token, password }) {
    if (typeof token !== 'string' || !TOKEN_PATTERN.test(token)) throw new ResetLinkError();
    const passwordError = User.checkPassword(password);
    if (passwordError) throw new ValidationError({ password: passwordError });

    const newPassword = new NewPassword();
    newPassword.#tokenHash = hashToken(token);
    newPassword.#passwordHash = await User.hashPassword(password);
    return newPassword;
  }

  getErrors() {
    return {}; // already checked in create()
  }

  toProcedureParams() {
    return [this.#tokenHash, this.#passwordHash];
  }
}
