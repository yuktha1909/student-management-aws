-- 04_tests.sql
-- Tests every routine and constraint. Run with psql, not pgAdmin.
-- Everything is undone by the ROLLBACK at the end, so no test data is kept.

\set ON_ERROR_STOP off
-- Lets the script continue after the errors we expect.
\set ON_ERROR_ROLLBACK on
-- Shows only the main error line and the constraint name.
\set VERBOSITY terse

BEGIN;

-- A fake value with the same length as a bcrypt hash (60 characters).
SELECT RPAD('$2b$10$', 60, 'x') AS fake_hash,
       MIN(career_interest_id)  AS career_id
FROM career_interests \gset

\echo
\echo '========== PART 1: THESE SHOULD SUCCEED =========='

\echo '1. Register a user (spaces and capitals are cleaned up)'
CALL sp_register_user('  Test Student  ', '  Test.Student@Example.com ', :'fake_hash', NULL) \gset
\echo '   New user_id:' :p_user_id

\echo '2. Find the user by email: expect 1 row, lowercase email'
SELECT * FROM fn_get_user_by_email('TEST.student@example.com');

\echo '3. List the dropdown options: expect 10 rows'
SELECT * FROM fn_get_career_interests();

\echo '4. View a profile before it exists: expect 0 rows'
SELECT * FROM fn_get_profile(:p_user_id);

\echo '5. Create a profile'
CALL sp_create_profile(:p_user_id, 'Lincoln High School', 10, 3.75, :career_id, NULL) \gset
\echo '   New profile_id:' :p_profile_id

\echo '6. View the profile: expect 1 row'
SELECT * FROM fn_get_profile(:p_user_id);

\echo '7. Find an unknown email: expect 0 rows'
SELECT * FROM fn_get_user_by_email('nobody@example.com');

\echo
\echo '========== PART 2: EACH OF THESE SHOULD SHOW AN ERROR =========='

\echo '8. Duplicate email: expect uq_users_email'
CALL sp_register_user('Copy', 'test.student@example.com', :'fake_hash', NULL);

\echo '9. Blank name: expect ck_users_name_not_blank'
CALL sp_register_user('   ', 'blank@example.com', :'fake_hash', NULL);

\echo '10. Plain password instead of a hash: expect ck_users_hash_length'
CALL sp_register_user('Plain', 'plain@example.com', 'mypassword', NULL);

\echo '11. Second profile for the same student: expect uq_profiles_user'
CALL sp_create_profile(:p_user_id, 'Other School', 11, 3.00, :career_id, NULL);

-- A second user without a profile, used by the remaining tests.
CALL sp_register_user('Second Student', 'second@example.com', :'fake_hash', NULL) \gset second_

\echo '12. Grade 13: expect ck_profiles_grade_range'
CALL sp_create_profile(:second_p_user_id, 'Lincoln High School', 13, 3.00, :career_id, NULL);

\echo '13. GPA 4.50: expect ck_profiles_gpa_range'
CALL sp_create_profile(:second_p_user_id, 'Lincoln High School', 10, 4.50, :career_id, NULL);

\echo '14. Blank school: expect ck_profiles_school_valid'
CALL sp_create_profile(:second_p_user_id, '   ', 10, 3.00, :career_id, NULL);

\echo '15. Unknown career interest: expect fk_profiles_career'
CALL sp_create_profile(:second_p_user_id, 'Lincoln High School', 10, 3.00, -1, NULL);

\echo '16. Unknown user: expect fk_profiles_user'
CALL sp_create_profile(-1, 'Lincoln High School', 10, 3.00, :career_id, NULL);

\echo '17. Missing GPA: expect a not-null error on column gpa'
CALL sp_create_profile(:second_p_user_id, 'Lincoln High School', 10, NULL, :career_id, NULL);

\echo
\echo '========== PART 3: UPDATES, AND STUDENTS STAY SEPARATE =========='

\echo '18. Second student has no profile: expect 0 rows, not the first student''s data'
SELECT * FROM fn_get_profile(:second_p_user_id);

\echo '19. Second student tries to update without a profile: expect an empty p_profile_id'
CALL sp_update_profile(:second_p_user_id, 'Changed School', 9, 1.00, :career_id, NULL);

\echo '20. Update the first student''s profile: expect Updated School, 11, 3.90'
CALL sp_update_profile(:p_user_id, '  Updated School  ', 11, 3.90, :career_id, NULL);
SELECT school, grade, gpa FROM fn_get_profile(:p_user_id);

\echo '21. Update with GPA 4.50: expect ck_profiles_gpa_range'
CALL sp_update_profile(:p_user_id, 'Updated School', 11, 4.50, :career_id, NULL);

\echo '22. Updating one student leaves the other alone: expect Second School, then Updated School'
CALL sp_create_profile(:second_p_user_id, 'First Draft', 9, 2.00, :career_id, NULL);
CALL sp_update_profile(:second_p_user_id, 'Second School', 9, 2.50, :career_id, NULL);
SELECT school, grade, gpa FROM fn_get_profile(:second_p_user_id);
SELECT school, grade, gpa FROM fn_get_profile(:p_user_id);

ROLLBACK;

\echo '23. After ROLLBACK, test users left behind: expect 0'
SELECT COUNT(*) AS test_users_left
FROM users
WHERE email IN ('test.student@example.com', 'second@example.com');
