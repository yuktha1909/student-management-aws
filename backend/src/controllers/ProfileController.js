// Takes only the fields a student may set. Anything else sent is ignored.
function readDetails(req) {
  const { school, grade, gpa, careerInterestId } = req.body ?? {};
  return { school, grade, gpa, careerInterestId };
}

export class ProfileController {
  #profileService;

  constructor(profileService) {
    this.#profileService = profileService;
  }

  create = async (req, res) => {
    const profile = await this.#profileService.createProfile(req.userId, readDetails(req));
    res.status(201).json({ profile });
  };

  update = async (req, res) => {
    const profile = await this.#profileService.updateProfile(req.userId, readDetails(req));
    res.json({ profile });
  };

  view = async (req, res) => {
    res.json({ profile: await this.#profileService.getProfile(req.userId) });
  };

  listCareerInterests = async (req, res) => {
    res.json({ careerInterests: await this.#profileService.getCareerInterests() });
  };
}
