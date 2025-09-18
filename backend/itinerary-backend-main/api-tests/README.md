# API Testing Tools

This directory contains tools for testing your GraphQL API.

## Quick Start

1. **Start all services:**
   ```bash
   docker-compose up -d
   ```

2. **Run the test script:**
   ```bash
   ./api-tests/test-graphql.sh
   ```

## Manual Testing Commands

### Test GetPosts Query
```bash
docker exec -it blog_httpie http POST localhost:5001/ \
  Content-Type:application/json \
  query='query GetPosts { posts { id content created_at user_id } }'
```

### Test CreatePost Mutation
```bash
docker exec -it blog_httpie http POST localhost:5001/ \
  Content-Type:application/json \
  query='mutation CreatePost($content: String!, $user_id: String!) { createPost(content: $content, user_id: $user_id) { id content user_id } }' \
  variables:='{"content": "Test post", "user_id": "test-user-123"}'
```

### Test ToggleLike Mutation
```bash
docker exec -it blog_httpie http POST localhost:5001/ \
  Content-Type:application/json \
  query='mutation ToggleLike($id: ID!, $user_id: String!) { toggleLike(id: $id, user_id: $user_id) { id likes_count is_liked } }' \
  variables:='{"id": "1", "user_id": "test-user-123"}'
```

## Alternative: Use curl

If you prefer curl, you can test directly from your terminal:

```bash
# Get all posts
curl -X POST http://localhost:5001/ \
  -H "Content-Type: application/json" \
  -d '{"query": "query { posts { id content user_id } }"}'

# Create a post
curl -X POST http://localhost:5001/ \
  -H "Content-Type: application/json" \
  -d '{"query": "mutation CreatePost($content: String!, $user_id: String!) { createPost(content: $content, user_id: $user_id) { id content user_id } }", "variables": {"content": "Test post", "user_id": "test-user-123"}}'
```

## GraphQL Playground

You can also test your API using the GraphQL Playground at:
http://localhost:5001/

This provides a web interface for testing your GraphQL API. 