-- Add likes table
CREATE TABLE IF NOT EXISTS likes (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    user_id VARCHAR(255), -- Since we don't have auth yet, we'll use a simple string
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, user_id)
);

-- Add dislikes table
CREATE TABLE IF NOT EXISTS dislikes (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    user_id VARCHAR(255), -- Since we don't have auth yet, we'll use a simple string
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(post_id, user_id)
);

-- Add comments table
CREATE TABLE IF NOT EXISTS comments (
    id SERIAL PRIMARY KEY,
    post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    author VARCHAR(255) DEFAULT 'Anonymous',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add likes_count to posts table
ALTER TABLE posts ADD COLUMN IF NOT EXISTS likes_count INTEGER DEFAULT 0;

-- Add dislikes_count to posts table if it doesn't exist
ALTER TABLE posts ADD COLUMN IF NOT EXISTS dislikes_count INTEGER DEFAULT 0;

-- Update existing rows to have a dislikes_count of 0 if they are null
UPDATE posts SET dislikes_count = 0 WHERE dislikes_count IS NULL;
