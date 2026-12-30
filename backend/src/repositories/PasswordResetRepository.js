import { BaseRepository } from './BaseRepository.js';

export class PasswordResetRepository extends BaseRepository {
  // create() returns null if this student asked for a link a few minutes ago.
  get insertProcedure() {
    return 'sp_create_password_reset';
  }

  // Returns the user's ID, or null if the link is unknown, expired or used.
  usePasswordReset(newPassword) {
    return this.callProcedure('sp_reset_password', newPassword);
  }
}
