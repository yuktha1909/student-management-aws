-- 05_password_reset.sql
-- Adds the Forgot Password feature. Run after 01_tables.sql and 02_procedures.sql.
-- It only adds one table and two procedures. It can safely be run again.

-- One row per student. A new request replaces the old one, so only the
-- newest link works. The real token is never saved, only its SHA-256 hash.
CREATE TABLE IF NOT EXISTS password_resets (
    user_id       INT          NOT NULL,
    token_hash    VARCHAR(64)  NOT NULL,
    requested_at  TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at    TIMESTAMPTZ  NOT NULL,
    used_at       TIMESTAMPTZ,             -- empty until the link is used

    CONSTRAINT pk_password_resets       PRIMARY KEY (user_id),
    CONSTRAINT uq_password_resets_token UNIQUE (token_hash),
    CONSTRAINT fk_password_resets_user  FOREIGN KEY (user_id)
        REFERENCES users (user_id) ON DELETE CASCADE,
    CONSTRAINT ck_password_resets_hash  CHECK (token_hash ~ '^[0-9a-f]{64}$'),
    CONSTRAINT ck_password_resets_times CHECK (expires_at > requested_at)
);

-- Saves a new reset request, valid for 20 minutes, and returns the user_id.
-- Returns NULL if this student already asked in the last 5 minutes.
CREATE OR REPLACE PROCEDURE sp_create_password_reset(
    IN  p_user_id     INT,
    IN  p_token_hash  VARCHAR,
    OUT p_saved_id    INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO password_resets AS r (user_id, token_hash, expires_at)
    VALUES (p_user_id, p_token_hash, CURRENT_TIMESTAMP + INTERVAL '20 minutes')
    ON CONFLICT ON CONSTRAINT pk_password_resets DO UPDATE
    SET token_hash   = EXCLUDED.token_hash,
        requested_at = EXCLUDED.requested_at,
        expires_at   = EXCLUDED.expires_at,
        used_at      = NULL
    WHERE r.requested_at <= CURRENT_TIMESTAMP - INTERVAL '5 minutes'
    RETURNING r.user_id INTO p_saved_id;
END;
$$;

-- Uses a reset link: marks it as used and saves the new password together.
-- Returns NULL if the link is unknown, expired or already used.
-- The first UPDATE locks the row, so two requests cannot both use one link.
CREATE OR REPLACE PROCEDURE sp_reset_password(
    IN  p_token_hash     VARCHAR,
    IN  p_password_hash  VARCHAR,
    OUT p_user_id        INT
)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE password_resets
    SET used_at = CURRENT_TIMESTAMP
    WHERE token_hash = p_token_hash
      AND used_at IS NULL
      AND expires_at > CURRENT_TIMESTAMP
    RETURNING user_id INTO p_user_id;

    UPDATE users
    SET password_hash = p_password_hash
    WHERE user_id = p_user_id;
END;
$$;
