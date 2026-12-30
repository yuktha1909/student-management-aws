export class PasswordResetController {
  #passwordResetService;

  constructor(passwordResetService) {
    this.#passwordResetService = passwordResetService;
  }

  // Arrow functions keep "this" correct when Express calls these methods.
  request = async (req, res) => {
    const { email } = req.body ?? {};
    await this.#passwordResetService.requestReset(email);
    // The same reply for every email address.
    res.json({ message: 'If an account exists for this email, we have sent a reset link.' });
  };

  reset = async (req, res) => {
    const { token, password } = req.body ?? {};
    await this.#passwordResetService.resetPassword({ token, password });
    res.status(204).end();
  };
}
