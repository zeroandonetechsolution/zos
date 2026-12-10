-- Phase 2: Add username column to users table for username-based authentication
-- Preserves existing email column for backward compatibility
-- Adds unique constraint on username

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS username text;

-- Populate existing usernames from email prefix (part before @)
UPDATE users
SET username = split_part(email, '@', 1)
WHERE username IS NULL;

-- Add unique constraint on username (existing users already have unique email prefixes)
CREATE UNIQUE INDEX IF NOT EXISTS users_username_idx ON users(username);

-- Add comment
COMMENT ON COLUMN users.username IS 'Unique username for authentication';
