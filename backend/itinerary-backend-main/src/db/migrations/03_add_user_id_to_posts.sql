-- Add user_id column to posts table
ALTER TABLE posts ADD COLUMN IF NOT EXISTS user_id VARCHAR(255);

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);

-- Update existing posts to have a default user_id (for backward compatibility)
UPDATE posts SET user_id = 'anonymous' WHERE user_id IS NULL; 