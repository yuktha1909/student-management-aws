import { BaseRepository } from './BaseRepository.js';
import { AuthenticationError, ConflictError, ValidationError } from '../errors/errors.js';

export class ProfileRepository extends BaseRepository {
  get insertProcedure() {
    return 'sp_create_profile';
  }

  // Returns the profile's ID, or null if this student has no profile.
  update(profile) {
    return this.callProcedure('sp_update_profile', profile);
  }

  translateError(error) {
    switch (error.constraint) {
      case 'uq_profiles_user':
        return new ConflictError('You have already created a profile');
      case 'fk_profiles_career':
        return new ValidationError({ careerInterestId: 'Choose a career interest from the list' });
      case 'fk_profiles_user': // the account was removed after the student logged in
        return new AuthenticationError();
      default:
        return super.translateError(error);
    }
  }

  async findByUserId(userId) {
    const [row] = await this.callFunction('fn_get_profile', [userId]);
    if (!row) return null;

    return {
      profileId: row.profile_id,
      fullName: row.full_name,
      email: row.email,
      school: row.school,
      grade: row.grade,
      gpa: Number(row.gpa), // pg returns NUMERIC values as text
      careerInterest: row.career_interest,
      createdAt: row.created_at,
    };
  }

  async findCareerInterests() {
    const rows = await this.callFunction('fn_get_career_interests');
    return rows.map((row) => ({ id: row.career_interest_id, name: row.name }));
  }
}
