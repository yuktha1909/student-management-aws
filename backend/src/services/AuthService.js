import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { BCRYPT_ROUNDS, User } from '../models/User.js';
import { AuthenticationError } from '../errors/errors.js';

export const TOKEN_LIFETIME_SECONDS = 60 * 60; // 1 hour

export class AuthService {
  #users;
  #jwtSecret;
  #decoyUser;

  constructor(userRepository, jwtSecret) {
    this.#users = userRepository;
    this.#jwtSecret = jwtSecret;
    // Used when an email is unknown, so login takes the same time either way
    // and an attacker cannot use timing to discover which emails exist.
    this.#decoyUser = new User({
      fullName: 'decoy',
      email: 'decoy@example.com',
      passwordHash: bcrypt.hashSync('decoy', BCRYPT_ROUNDS),
    });
  }

  async register(details) {
    const user = await User.register(details);
    user.userId = await this.#users.create(user);
    return user;
  }

  async login(email, password) {
    const isText = typeof email === 'string' && typeof password === 'string';
    if (!isText || email.includes('\0')) {
      throw new AuthenticationError('Incorrect email or password');
    }

    const user = await this.#users.findByEmail(email.trim());
    const passwordMatches = await (user ?? this.#decoyUser).verifyPassword(password);
    // The same message for both cases, so it does not reveal which was wrong.
    if (!user || !passwordMatches) {
      throw new AuthenticationError('Incorrect email or password');
    }

    const token = jwt.sign({}, this.#jwtSecret, {
      algorithm: 'HS256',
      subject: String(user.userId),
      expiresIn: TOKEN_LIFETIME_SECONDS,
    });
    return { user, token };
  }

  // Returns the user ID stored in a valid token.
  verifyToken(token) {
    try {
      const payload = jwt.verify(token, this.#jwtSecret, { algorithms: ['HS256'] });
      return Number(payload.sub);
    } catch {
      throw new AuthenticationError();
    }
  }
}
