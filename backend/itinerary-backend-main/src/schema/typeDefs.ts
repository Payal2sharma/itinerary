const typeDefs = `#graphql
  type Comment {
    id: ID!
    content: String!
    created_at: String!
    author: String!
    post_id: ID!
    user_id: String!
  }

  type Post {
    id: ID!
    content: String!
    created_at: String!
    likes_count: Int!
    dislikes_count: Int!
    is_liked: Boolean!
    is_disliked: Boolean!
    tag: String
    country: String
    state: String
    city: String
    budget: Int
    user_id: String
    comments: [Comment!]!
  }

  type Query {
    posts: [Post!]!
    post(id: ID!): Post
  }

  type Mutation {
    createPost(
      content: String!
      tag: String
      country: String
      state: String
      city: String
      budget: Int
      user_id: String!
    ): Post!
    updatePost(
      id: ID!
      content: String!
      tag: String
      country: String
      state: String
      city: String
      budget: Int
    ): Post
    deletePost(id: ID!): Boolean!
    toggleLike(id: ID!, user_id: String!): Post!
    toggleDislike(id: ID!, user_id: String!): Post!
    createComment(post_id: ID!, content: String!, user_id: String!): Comment!
  }
`;

export default typeDefs;
