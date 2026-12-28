-- 01_tables.sql
-- Creates the three tables. Run this file first.

-- One row per registered student.
CREATE TABLE users (
    user_id        INT GENERATED ALWAYS AS IDENTITY,
    full_name      VARCHAR(100) NOT NULL,
    email          VARCHAR(255) NOT NULL,
    password_hash  VARCHAR(255) NOT NULL,   -- bcrypt hash, never the real password
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_users                PRIMARY KEY (user_id),
    CONSTRAINT uq_users_email          UNIQUE (email),
    CONSTRAINT ck_users_name_not_blank CHECK (TRIM(full_name) <> ''),
    CONSTRAINT ck_users_email_valid    CHECK (TRIM(email) <> '' AND email = LOWER(email)),
    CONSTRAINT ck_users_hash_length    CHECK (LENGTH(password_hash) = 60)
);

-- The options shown in the Career Interest dropdown.
CREATE TABLE career_interests (
    career_interest_id  INT GENERATED ALWAYS AS IDENTITY,
    name                VARCHAR(100) NOT NULL,

    CONSTRAINT pk_career_interests           PRIMARY KEY (career_interest_id),
    CONSTRAINT uq_career_interests_name      UNIQUE (name),
    CONSTRAINT ck_career_interests_not_blank CHECK (TRIM(name) <> '')
);

-- One profile per student. Created last because it refers to both tables above.
CREATE TABLE student_profiles (
    profile_id          INT GENERATED ALWAYS AS IDENTITY,
    user_id             INT          NOT NULL,
    school              VARCHAR(150) NOT NULL,
    grade               SMALLINT     NOT NULL,
    gpa                 NUMERIC(3,2) NOT NULL,
    career_interest_id  INT          NOT NULL,
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_student_profiles      PRIMARY KEY (profile_id),
    CONSTRAINT uq_profiles_user         UNIQUE (user_id),
    CONSTRAINT fk_profiles_user         FOREIGN KEY (user_id)
        REFERENCES users (user_id),
    CONSTRAINT fk_profiles_career       FOREIGN KEY (career_interest_id)
        REFERENCES career_interests (career_interest_id),
    CONSTRAINT ck_profiles_school_valid CHECK (TRIM(school) <> ''),
    CONSTRAINT ck_profiles_grade_range  CHECK (grade BETWEEN 9 AND 12),
    CONSTRAINT ck_profiles_gpa_range    CHECK (gpa BETWEEN 0.00 AND 4.00)
);
