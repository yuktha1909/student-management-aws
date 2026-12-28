import { StudentProfile } from '../models/StudentProfile.js';
import { NotFoundError } from '../errors/errors.js';

export class ProfileService {
  #profiles;

  constructor(profileRepository) {
    this.#profiles = profileRepository;
  }

  // userId comes from the login token. It is listed last so that a userId
  // sent in the form can never replace it.
  async createProfile(userId, details) {
    await this.#profiles.create(new StudentProfile({ ...details, userId }));
    return this.getProfile(userId);
  }

  // Changes only the profile belonging to the logged-in student.
  async updateProfile(userId, details) {
    const profileId = await this.#profiles.update(new StudentProfile({ ...details, userId }));
    if (profileId === null) throw new NotFoundError('You have not created a profile yet');
    return this.getProfile(userId);
  }

  async getProfile(userId) {
    const profile = await this.#profiles.findByUserId(userId);
    if (!profile) throw new NotFoundError('You have not created a profile yet');
    return profile;
  }

  getCareerInterests() {
    return this.#profiles.findCareerInterests();
  }
}
