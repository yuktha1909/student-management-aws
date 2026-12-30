import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateForgotPassword, validateLogin, validateNewPassword, validateProfile, validateRegistration,
} from '../src/utils/validation.js';

const account = {
  fullName: 'Asha Rao', email: 'asha@example.com', password: 'password-123', confirmPassword: 'password-123',
};
const profile = { school: 'Lincoln High', grade: '10', gpa: '3.75', careerInterestId: '1' };

test('valid forms have no errors', () => {
  assert.deepEqual(validateRegistration(account), {});
  assert.deepEqual(validateLogin(account), {});
  assert.deepEqual(validateProfile(profile), {});
});

test('empty forms report every field', () => {
  const empty = { fullName: '', email: '', password: '', confirmPassword: '' };
  assert.equal(Object.keys(validateRegistration(empty)).length, 4);
  assert.equal(Object.keys(validateLogin(empty)).length, 2);
  const emptyProfile = { school: ' ', grade: '', gpa: '', careerInterestId: '' };
  assert.equal(Object.keys(validateProfile(emptyProfile)).length, 4);
});

test('passwords must match and fit the bcrypt limit', () => {
  assert.ok(validateRegistration({ ...account, confirmPassword: 'different' }).confirmPassword);
  const long = 'é'.repeat(37); // 37 characters but 74 bytes
  assert.ok(validateRegistration({ ...account, password: long, confirmPassword: long }).password);
});

test('forgot password needs a valid email', () => {
  assert.deepEqual(validateForgotPassword({ email: ' asha@example.com ' }), {});
  for (const email of ['', 'asha', 'asha@example']) assert.ok(validateForgotPassword({ email }).email, email);
});

test('a new password follows the registration rules', () => {
  assert.deepEqual(validateNewPassword(account), {});
  assert.ok(validateNewPassword({ password: 'short', confirmPassword: 'short' }).password);
  assert.ok(validateNewPassword({ password: 'password-123', confirmPassword: '' }).confirmPassword);
});

test('GPA limits', () => {
  for (const gpa of ['0', '0.00', '4', '4.00', '3.5', ' 3.75 ']) {
    assert.deepEqual(validateProfile({ ...profile, gpa }), {}, gpa);
  }
  for (const gpa of ['4.01', '5', '-1', '3.755', 'abc', '1e0', '3.']) {
    assert.ok(validateProfile({ ...profile, gpa }).gpa, gpa);
  }
});
