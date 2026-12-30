import nodemailer from 'nodemailer';

// Sends real emails through any SMTP provider, such as Gmail.
export class MailService {
  #transport;
  #from;

  constructor({ host, port, user, password, from }) {
    this.#from = from;
    this.#transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // encrypted from the start
      requireTLS: true, // on other ports, refuse to continue without encryption
      auth: { user, pass: password },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 8000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
  }

  // The student's name is left out on purpose. Anyone can register with another
  // person's email, so the name could be used to send them a message.
  async sendPasswordReset(email, link) {
    await this.#transport.sendMail({
      from: this.#from,
      to: { name: '', address: email },
      subject: 'Reset your Student Portal password',
      text: [
        'We received a request to reset your Student Portal password.',
        `Open this link to choose a new password:\n${link}`,
        'The link works once and expires in 20 minutes.',
        'If you did not ask for this, ignore this email. Your password has not changed.',
      ].join('\n\n'),
      html: `
        <p>We received a request to reset your Student Portal password.</p>
        <p><a href="${link}">Choose a new password</a></p>
        <p>The link works once and expires in 20 minutes.</p>
        <p>If you did not ask for this, ignore this email. Your password has not changed.</p>`,
    });
  }
}
