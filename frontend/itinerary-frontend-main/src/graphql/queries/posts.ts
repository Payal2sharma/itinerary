import { gql } from '@apollo/client';

export const GET_POSTS = gql`
  query GetPosts {
    posts {
      id
      content
      created_at
      likes_count
      dislikes_count
      is_liked
      is_disliked
      tag
      country
      state
      city
      budget
      user_id
      comments {
        id
        content
        created_at
        author
        user_id
      }
    }
  }
`;

export const GET_POST = gql`
  query GetPost($id: ID!) {
    post(id: $id) {
      id
      content
      created_at
      likes_count
      dislikes_count
      is_liked
      is_disliked
      tag
      country
      state
      city
      budget
      user_id
      comments {
        id
        content
        created_at
        author
        user_id
      }
    }
  }
`; 
