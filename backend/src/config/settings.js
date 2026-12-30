// Reads settings from environment variables and stops early if any are missing.

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing setting: ${name}. Add it to backend/.env`);
  }
  return value;
}

// Email is optional: without these settings the rest of the site still works.
// A half-finished setup is a mistake, so it stops the server.
function loadMailSettings() {
  const names = ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'MAIL_FROM'];
  if (names.every((name) => !process.env[name])) return null;
  return {
    host: required('SMTP_HOST'),
    port: Number(required('SMTP_PORT')),
    user: required('SMTP_USER'),
    password: required('SMTP_PASSWORD'),
    from: required('MAIL_FROM'),
  };
}

export function loadSettings() {
  const jwtSecret = required('JWT_SECRET');
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }

  return {
    port: Number(process.env.PORT || 5000),
    jwtSecret,
    appOrigin: required('APP_ORIGIN'),
    // Secure unless it is deliberately switched off for local development.
    cookieSecure: process.env.COOKIE_SECURE !== 'false',
    mail: loadMailSettings(),
    resetMinimumWait: 4000, // milliseconds; see PasswordResetService
    database: {
      host: required('DB_HOST'),
      port: Number(process.env.DB_PORT || 5432),
      database: required('DB_NAME'),
      user: required('DB_USER'),
      password: required('DB_PASSWORD'),
      // Encrypts the connection and checks the certificate. Neon needs this.
      ssl: process.env.DB_SSL === 'true',
    },
  };
}
