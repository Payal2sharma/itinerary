import { gql } from '@apollo/client';

export const CREATE_POST = gql`
  mutation CreatePost(
    $content: String!
    $tag: String
    $country: String
    $state: String
    $city: String
    $budget: Int
    $user_id: String!
  ) {
    createPost(
      content: $content
      tag: $tag
      country: $country
      state: $state
      city: $city
      budget: $budget
      user_id: $user_id
    ) {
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
      }
    }
  }
`;

export const UPDATE_POST = gql`
  mutation UpdatePost(
    $id: ID!
    $content: String!
    $tag: String
    $country: String
    $state: String
    $city: String
    $budget: Int
  ) {
    updatePost(
      id: $id
      content: $content
      tag: $tag
      country: $country
      state: $state
      city: $city
      budget: $budget
    ) {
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
      comments {
        id
        content
        created_at
        author
      }
    }
  }
`;

export const DELETE_POST = gql`
  mutation DeletePost($id: ID!) {
    deletePost(id: $id)
  }
`;

export const TOGGLE_LIKE = gql`
  mutation ToggleLike($id: ID!, $user_id: String!) {
    toggleLike(id: $id, user_id: $user_id) {
      id
      likes_count
      dislikes_count
      is_liked
      is_disliked
    }
  }
`;

export const TOGGLE_DISLIKE = gql`
  mutation ToggleDislike($id: ID!, $user_id: String!) {
    toggleDislike(id: $id, user_id: $user_id) {
      id
      likes_count
      dislikes_count
      is_liked
      is_disliked
    }
  }
`;

export const CREATE_COMMENT = gql`
  mutation CreateComment($post_id: ID!, $content: String!, $user_id: String!) {
    createComment(post_id: $post_id, content: $content, user_id: $user_id) {
      id
      content
      created_at
      author
      user_id
    }
  }
`; 
