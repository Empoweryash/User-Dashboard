-- Migration: Add last_login column to users table
-- This tracks when users last logged into the system

-- Add last_login column
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMP DEFAULT NULL;

-- Add comment to column
COMMENT ON COLUMN users.last_login IS 'Timestamp of user''s last successful login';

-- Verify the column was added
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'users' AND column_name = 'last_login';

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ last_login column added to users table';
    RAISE NOTICE 'This column will be automatically updated on each successful login';
END $$;
