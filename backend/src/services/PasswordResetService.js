import { setTimeout as wait } from 'node:timers/promises';
import { NewPassword, PasswordResetRequest } from '../models/PasswordReset.js';
import { User } from '../models/User.js';
import { ResetLinkError, UnavailableError, ValidationError } from '../errors/errors.js';

export class PasswordResetService {
  #users;
  #resets;
  #mail;
  #appOrigin;
  #minimumWait;

  // mailService is null when the email settings are missing.
  constructor(userRepository, resetRepository, mailService, { appOrigin, resetMinimumWait }) {
    this.#users = userRepository;
    this.#resets = resetRepository;
    this.#mail = mailService;
    this.#appOrigin = appOrigin;
    this.#minimumWait = resetMinimumWait;
  }

  // Gives the caller no sign of whether the account exists or an email was sent.
  async requestReset(email) {
    if (!this.#mail) throw new UnavailableError('Password reset is not available right now');
    const cleanEmail = User.normalizeEmail(email);
    const emailError = User.checkEmail(cleanEmail);
    if (emailError) throw new ValidationError({ email: emailError });

    // Sending an email takes time. Waiting at least this long for every
    // request makes it hard to tell which emails have an account.
    const minimumWait = wait(this.#minimumWait);
    const user = await this.#users.findByEmail(cleanEmail);
    if (user) await this.#sendLink(user);
    await minimumWait;
  }

  async #sendLink(user) {
    try {
      const request = new PasswordResetRequest(user.userId);
      const saved = await this.#resets.create(request);
      if (saved === null) return; // asked a few minutes ago

      // After the #, so the browser never sends the token when it opens the page.
      // The address comes from our settings, never from the request.
      await this.#mail.sendPasswordReset(user.email, `${this.#appOrigin}/reset-password#token=${request.token}`);
    } catch (error) {
      // An error page here would show that the account exists. Only the code is
      // logged, because the message can contain the student's email address.
      console.error('Password reset email failed:', error.code ?? error.name);
    }
  }

  async resetPassword(details) {
    const newPassword = await NewPassword.create(details);
    const userId = await this.#resets.usePasswordReset(newPassword);
    if (userId === null) throw new ResetLinkError();
  }
}
