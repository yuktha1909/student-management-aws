import { BaseRepository } from './BaseRepository.js';
import { User } from '../models/User.js';
import { ConflictError } from '../errors/errors.js';

export class UserRepository extends BaseRepository {
  get insertProcedure() {
    return 'sp_register_user';
  }

  translateError(error) {
    if (error.constraint === 'uq_users_email') {
      return new ConflictError('An account with this email already exists');
    }
    return super.translateError(error);
  }

  async findByEmail(email) {
    const rows = await this.callFunction('fn_get_user_by_email', [email]);
    return rows.length > 0 ? User.fromRow(rows[0]) : null;
  }
}
