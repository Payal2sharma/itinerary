-- Update existing posts to have a dislikes_count of 0 if they don't already have one
UPDATE posts SET dislikes_count = 0 WHERE dislikes_count IS NULL;