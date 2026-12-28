import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSettings } from '../src/config/settings.js';
import { createPool } from '../src/config/database.js';
import { User } from '../src/models/User.js';
import { StudentProfile } from '../src/models/StudentProfile.js';
import { BaseRepository } from '../src/repositories/BaseRepository.js';
import { UserRepository } from '../src/repositories/UserRepository.js';
import { ProfileRepository } from '../src/repositories/ProfileRepository.js';
import { AuthenticationError, ConflictError, ValidationError } from '../src/errors/errors.js';

const pool = createPool(loadSettings().database);
const users = new UserRepository(pool);
const profiles = new ProfileRepository(pool);
const email = `repo-${Date.now()}@test.invalid`;
let userId;
let careerId;

before(async () => {
  userId = await users.create(
    await User.register({ fullName: "Robert'); DROP TABLE users;--", email, password: 'password-123' }),
  );
  careerId = (await profiles.findCareerInterests())[0].id;
});

// Removes only the rows this file created.
after(async () => {
  await pool.query('DELETE FROM student_profiles WHERE user_id = $1', [userId]);
  await pool.query('DELETE FROM users WHERE user_id = $1', [userId]);
  await pool.end();
});

const makeProfile = (changes) => new StudentProfile({
  userId, school: 'Lincoln High', grade: 10, gpa: 3.75, careerInterestId: careerId, ...changes,
});

test('BaseRepository is abstract', () => {
  assert.throws(() => new BaseRepository(pool), TypeError);
});

test('user is saved, found again, and SQL in the name is stored as plain text', async () => {
  const found = await users.findByEmail(email);
  assert.equal(found.userId, userId);
  assert.equal(found.fullName, "Robert'); DROP TABLE users;--");
  assert.equal(await found.verifyPassword('password-123'), true);
  assert.equal(await users.findByEmail('nobody@test.invalid'), null);
});

test('duplicate email becomes ConflictError', async () => {
  const copy = await User.register({ fullName: 'Copy', email, password: 'password-123' });
  await assert.rejects(users.create(copy), ConflictError);
});

test('profile errors are translated, and a valid profile is saved once', async () => {
  assert.equal(await profiles.findByUserId(userId), null);
  await assert.rejects(profiles.create(makeProfile({ careerInterestId: 2147483647 })), ValidationError);
  await assert.rejects(profiles.create(makeProfile({ userId: 2147483647 })), AuthenticationError);

  await profiles.create(makeProfile());
  const saved = await profiles.findByUserId(userId);
  assert.equal(saved.gpa, 3.75);
  assert.equal(saved.grade, 10);
  await assert.rejects(profiles.create(makeProfile()), ConflictError);
});

test('update changes the saved profile and reports a missing one', async () => {
  assert.ok(await profiles.update(makeProfile({ school: 'New School', grade: 12, gpa: 4 })));
  const saved = await profiles.findByUserId(userId);
  assert.deepEqual([saved.school, saved.grade, saved.gpa], ['New School', 12, 4]);

  assert.equal(await profiles.update(makeProfile({ userId: 2147483647 })), null);
  await assert.rejects(profiles.update(makeProfile({ gpa: 5 })), ValidationError);
  await assert.rejects(profiles.update(makeProfile({ careerInterestId: 2147483647 })), ValidationError);
});
