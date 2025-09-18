-- Add user_id column to comments table
ALTER TABLE comments ADD COLUMN IF NOT EXISTS user_id VARCHAR(255);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);

-- Update existing comments to have a default user_id (for backward compatibility)
UPDATE comments SET user_id = 'anonymous' WHERE user_id IS NULL; 