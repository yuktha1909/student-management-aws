// Quick checks that give students instant feedback.
// The backend repeats every check, because browser code can be bypassed.
// Each function returns an object of errors. An empty object means valid.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GPA_PATTERN = /^\d(\.\d{1,2})?$/; // for example 3, 3.5 or 3.75

export function validateRegistration({ fullName, email, password, confirmPassword }) {
  const errors = {};
  if (!fullName.trim()) errors.fullName = 'Enter your full name';
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address';
  return { ...errors, ...validateNewPassword({ password, confirmPassword }) };
}

export function validateForgotPassword({ email }) {
  return EMAIL_PATTERN.test(email.trim()) ? {} : { email: 'Enter a valid email address' };
}

export function validateNewPassword({ password, confirmPassword }) {
  const errors = {};
  if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  } else if (new TextEncoder().encode(password).length > 72) {
    errors.password = 'Password is too long';
  }
  if (!confirmPassword || confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match';
  }
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'Enter your email';
  if (!password) errors.password = 'Enter your password';
  return errors;
}

export function validateProfile({ school, grade, gpa, careerInterestId }) {
  const errors = {};
  if (!school.trim()) errors.school = 'Enter your school';
  if (!grade) errors.grade = 'Choose your grade';
  if (!GPA_PATTERN.test(gpa.trim()) || Number(gpa) > 4) {
    errors.gpa = 'Enter a GPA from 0.00 to 4.00, with up to two decimals';
  }
  if (!careerInterestId) errors.careerInterestId = 'Choose a career interest';
  return errors;
}
