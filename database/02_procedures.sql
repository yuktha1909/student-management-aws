-- 02_procedures.sql
-- Creates the insert and update procedures and the read functions. Run after 01_tables.sql.
-- CREATE OR REPLACE means this file can safely be run again after an edit.

-- ---------- INSERT: stored procedures (run with CALL) ----------

-- Registers a student and returns the new user_id.
CREATE OR REPLACE PROCEDURE sp_register_user(
    IN  p_full_name      VARCHAR,
    IN  p_email          VARCHAR,
    IN  p_password_hash  VARCHAR,
    OUT p_user_id        INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO users (full_name, email, password_hash)
    VALUES (TRIM(p_full_name), LOWER(TRIM(p_email)), p_password_hash)
    RETURNING user_id INTO p_user_id;
END;
$$;

-- Creates a student's profile and returns the new profile_id.
CREATE OR REPLACE PROCEDURE sp_create_profile(
    IN  p_user_id             INT,
    IN  p_school              VARCHAR,
    IN  p_grade               INT,
    IN  p_gpa                 NUMERIC,
    IN  p_career_interest_id  INT,
    OUT p_profile_id          INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO student_profiles (user_id, school, grade, gpa, career_interest_id)
    VALUES (p_user_id, TRIM(p_school), p_grade, p_gpa, p_career_interest_id)
    RETURNING profile_id INTO p_profile_id;
END;
$$;

-- ---------- UPDATE: stored procedure (run with CALL) ----------

-- Updates a student's own profile and returns its profile_id.
-- The row is found by user_id, so one student can never update another's.
-- Returns NULL if the student has no profile yet.
CREATE OR REPLACE PROCEDURE sp_update_profile(
    IN  p_user_id             INT,
    IN  p_school              VARCHAR,
    IN  p_grade               INT,
    IN  p_gpa                 NUMERIC,
    IN  p_career_interest_id  INT,
    OUT p_profile_id          INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE student_profiles
    SET school             = TRIM(p_school),
        grade              = p_grade,
        gpa                = p_gpa,
        career_interest_id = p_career_interest_id
    WHERE user_id = p_user_id
    RETURNING profile_id INTO p_profile_id;
END;
$$;

-- ---------- READ: functions (run with SELECT) ----------

-- Finds a user for login. Returns the hash, so the backend must never
-- send this result to the browser.
CREATE OR REPLACE FUNCTION fn_get_user_by_email(p_email VARCHAR)
RETURNS TABLE (
    user_id        INT,
    full_name      VARCHAR,
    email          VARCHAR,
    password_hash  VARCHAR
)
LANGUAGE sql
STABLE  -- STABLE means the function only reads data
AS $$
    SELECT u.user_id, u.full_name, u.email, u.password_hash
    FROM users u
    WHERE u.email = LOWER(TRIM(p_email));
$$;

-- Returns one student's profile, with the career name instead of its ID.
CREATE OR REPLACE FUNCTION fn_get_profile(p_user_id INT)
RETURNS TABLE (
    profile_id       INT,
    full_name        VARCHAR,
    email            VARCHAR,
    school           VARCHAR,
    grade            SMALLINT,
    gpa              NUMERIC,
    career_interest  VARCHAR,
    created_at       TIMESTAMPTZ
)
LANGUAGE sql
STABLE
AS $$
    SELECT p.profile_id, u.full_name, u.email, p.school, p.grade, p.gpa,
           c.name, p.created_at
    FROM student_profiles p
    JOIN users u            ON u.user_id = p.user_id
    JOIN career_interests c ON c.career_interest_id = p.career_interest_id
    WHERE p.user_id = p_user_id;
$$;

-- Returns every option for the Career Interest dropdown.
CREATE OR REPLACE FUNCTION fn_get_career_interests()
RETURNS TABLE (
    career_interest_id  INT,
    name                VARCHAR
)
LANGUAGE sql
STABLE
AS $$
    SELECT c.career_interest_id, c.name
    FROM career_interests c
    ORDER BY c.name;
$$;
