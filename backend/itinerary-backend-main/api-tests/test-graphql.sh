#!/bin/bash

echo "=== GraphQL API Tests ==="
echo ""

echo "1. Testing GetPosts query..."
docker exec -it blog_httpie http POST localhost:5001/ \
  Content-Type:application/json \
  query='query GetPosts { posts { id content created_at user_id comments { id content user_id } } }'

echo ""
echo "2. Testing CreatePost mutation..."
docker exec -it blog_httpie http POST localhost:5001/ \
  Content-Type:application/json \
  query='mutation CreatePost($content: String!, $user_id: String!) { createPost(content: $content, user_id: $user_id) { id content user_id } }' \
  variables:='{"content": "Test post from API", "user_id": "test-user-123"}'

echo ""
echo "3. Testing ToggleLike mutation..."
docker exec -it blog_httpie http POST localhost:5001/ \
  Content-Type:application/json \
  query='mutation ToggleLike($id: ID!, $user_id: String!) { toggleLike(id: $id, user_id: $user_id) { id likes_count is_liked } }' \
  variables:='{"id": "1", "user_id": "test-user-123"}'

echo ""
echo "=== Tests Complete ===" 