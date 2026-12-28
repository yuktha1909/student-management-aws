import { TOKEN_LIFETIME_SECONDS } from '../services/AuthService.js';

export class AuthController {
  #authService;
  #cookieOptions;

  constructor(authService, cookieSecure) {
    this.#authService = authService;
    this.#cookieOptions = {
      httpOnly: true, // page JavaScript cannot read the token
      secure: cookieSecure, // sent only over HTTPS when true
      sameSite: 'strict', // not sent with requests from other websites
      path: '/api',
    };
  }

  // Arrow functions keep "this" correct when Express calls these methods.
  register = async (req, res) => {
    const { fullName, email, password } = req.body ?? {};
    const user = await this.#authService.register({ fullName, email, password });
    res.status(201).json({ user });
  };

  login = async (req, res) => {
    const { email, password } = req.body ?? {};
    const { user, token } = await this.#authService.login(email, password);
    res.cookie('token', token, {
      ...this.#cookieOptions,
      maxAge: TOKEN_LIFETIME_SECONDS * 1000,
    });
    res.json({ user });
  };

  logout = (req, res) => {
    res.clearCookie('token', this.#cookieOptions);
    res.status(204).end();
  };
}
