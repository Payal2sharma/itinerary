-- Add metadata columns to posts table for itinerary features
ALTER TABLE posts ADD COLUMN IF NOT EXISTS tag VARCHAR(50);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS country VARCHAR(50);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS state VARCHAR(50);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS city VARCHAR(50);
ALTER TABLE posts ADD COLUMN IF NOT EXISTS budget INTEGER;

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_posts_tag ON posts(tag);
CREATE INDEX IF NOT EXISTS idx_posts_country ON posts(country);
CREATE INDEX IF NOT EXISTS idx_posts_state ON posts(state);
CREATE INDEX IF NOT EXISTS idx_posts_city ON posts(city);
CREATE INDEX IF NOT EXISTS idx_posts_budget ON posts(budget);

-- Update existing posts to have default values
UPDATE posts SET tag = '' WHERE tag IS NULL;
UPDATE posts SET country = '' WHERE country IS NULL;
UPDATE posts SET state = '' WHERE state IS NULL;
UPDATE posts SET city = '' WHERE city IS NULL;
UPDATE posts SET budget = 0 WHERE budget IS NULL; 