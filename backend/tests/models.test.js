import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BaseModel } from '../src/models/BaseModel.js';
import { User } from '../src/models/User.js';
import { StudentProfile } from '../src/models/StudentProfile.js';
import { ValidationError } from '../src/errors/errors.js';

const validProfile = {
  userId: 1, school: 'Lincoln High', grade: 10, gpa: 3.75, careerInterestId: 1,
};

test('BaseModel is abstract', () => {
  assert.throws(() => new BaseModel(), TypeError);
  class Unfinished extends BaseModel {}
  assert.throws(() => new Unfinished().validate(), /must implement getErrors/);
});

test('User cleans input, hashes the password and hides the hash', async () => {
  const user = await User.register({
    fullName: '  Asha Rao ', email: ' Asha@Example.com ', password: 'correct-horse',
  });
  const [name, email, hash] = user.toProcedureParams();
  assert.equal(name, 'Asha Rao');
  assert.equal(email, 'asha@example.com');
  assert.equal(hash.length, 60);
  assert.equal(await user.verifyPassword('correct-horse'), true);
  assert.equal(await user.verifyPassword('wrong-password'), false);
  assert.equal(JSON.stringify(user).includes(hash), false);
  assert.equal(user.passwordHash, undefined);
});

test('User reports every invalid field together', async () => {
  await assert.rejects(
    User.register({ fullName: ' ', email: 'not-an-email', password: 'short' }),
    (error) => {
      assert.ok(error instanceof ValidationError);
      assert.deepEqual(Object.keys(error.fieldErrors).sort(), ['email', 'fullName', 'password']);
      return true;
    },
  );
  assert.ok(User.checkPassword('é'.repeat(37))); // 37 characters but 74 bytes
});

test('StudentProfile accepts boundary values', () => {
  for (const change of [{ grade: 9 }, { grade: 12 }, { gpa: 0 }, { gpa: 4 }]) {
    new StudentProfile({ ...validProfile, ...change }).validate();
  }
});

test('Every two-decimal GPA from 0.00 to 4.00 is accepted', () => {
  for (let i = 0; i <= 400; i += 1) {
    new StudentProfile({ ...validProfile, gpa: Number((i / 100).toFixed(2)) }).validate();
  }
});

test('StudentProfile rejects invalid values', () => {
  const cases = [
    ['school', '   '], ['school', 'x'.repeat(151)], ['school', 'bad\0name'], ['school', 5],
    ['grade', 8], ['grade', 13], ['grade', 10.5], ['grade', '10'],
    ['gpa', -0.01], ['gpa', 4.01], ['gpa', 3.755], ['gpa', '3.5'], ['gpa', NaN], ['gpa', null],
    ['careerInterestId', 0], ['careerInterestId', undefined], ['careerInterestId', 2147483648],
  ];
  for (const [field, value] of cases) {
    const errors = new StudentProfile({ ...validProfile, [field]: value }).getErrors();
    assert.deepEqual(Object.keys(errors), [field], `${field} = ${value}`);
  }
});
