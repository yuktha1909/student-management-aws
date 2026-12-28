-- 03_seed.sql
-- Adds the Career Interest dropdown options. Safe to run more than once.

INSERT INTO career_interests (name)
VALUES
    ('Software Engineering'),
    ('Data Science'),
    ('Cybersecurity'),
    ('Healthcare'),
    ('Business and Finance'),
    ('Education'),
    ('Law'),
    ('Arts and Design'),
    ('Mechanical Engineering'),
    ('Undecided')
ON CONFLICT (name) DO NOTHING;
