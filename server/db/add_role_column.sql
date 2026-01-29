-- Migration: Add role column to users table and update stored procedures
-- Run this file in your PostgreSQL database to enable Role-Based Access Control

-- ========================================
-- STEP 1: Add role column to users table
-- ========================================
ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'User';

-- ========================================
-- STEP 2: Update existing users to have default role
-- ========================================
UPDATE users SET role = 'User' WHERE role IS NULL;

-- ========================================
-- STEP 3: Set the first user as Admin (if exists)
-- ========================================
DO $$
DECLARE
    first_user_id INTEGER;
BEGIN
    SELECT id INTO first_user_id FROM users ORDER BY id ASC LIMIT 1;
    IF first_user_id IS NOT NULL THEN
        UPDATE users SET role = 'Admin' WHERE id = first_user_id;
        RAISE NOTICE 'Set user with ID % as Admin', first_user_id;
    END IF;
END $$;

-- ========================================
-- STEP 4: Update create_user function to include role
-- ========================================
CREATE OR REPLACE FUNCTION create_user(
  p_first_name text,
  p_last_name text,
  p_gender text,
  p_email text,
  p_password text,
  p_city_id integer,
  p_state_id integer,
  p_country_id integer,
  p_zip text
) RETURNS SETOF users AS $$
  INSERT INTO users (first_name, last_name, gender, email, password, city_id, state_id, country_id, zip, role)
  VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9, 'User')
  RETURNING *;
$$ LANGUAGE SQL;

-- ========================================
-- STEP 5: Update bulk create function to include role
-- ========================================
CREATE OR REPLACE FUNCTION create_users_bulk(p_users jsonb) RETURNS SETOF users AS $$
  INSERT INTO users (first_name, last_name, gender, email, password, city_id, state_id, country_id, zip, interests, role)
  SELECT
    (u->>'first_name')::text,
    (u->>'last_name')::text,
    (u->>'gender')::text,
    (u->>'email')::text,
    (u->>'password')::text,
    (NULLIF(u->>'city_id','')::integer),
    (NULLIF(u->>'state_id','')::integer),
    (NULLIF(u->>'country_id','')::integer),
    (u->>'zip')::text,
    (u->>'interests')::text,
    COALESCE((u->>'role')::text, 'User')  -- Default to 'User' if not specified
  FROM jsonb_array_elements(p_users) as u
  RETURNING *;
$$ LANGUAGE SQL;

-- ========================================
-- STEP 6: Verify the changes
-- ========================================
-- Check if role column exists
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'users' AND column_name = 'role';

-- Check current user roles
SELECT id, first_name, last_name, email, role FROM users ORDER BY id;

-- Count users by role
SELECT role, COUNT(*) as count FROM users GROUP BY role;

-- ========================================
-- Success Message
-- ========================================
DO $$
BEGIN
    RAISE NOTICE '✅ Migration completed successfully!';
    RAISE NOTICE '✅ Role column added to users table';
    RAISE NOTICE '✅ Stored procedures updated';
    RAISE NOTICE '✅ First user promoted to Admin';
    RAISE NOTICE 'Run the verification queries above to confirm.';
END $$;
