export interface Comment {
  id: number;
  content: string;
  created_at: string;
  author: string;
  user_id: string;
}

export interface Post {
  id: number;
  content: string;
  created_at: string;
  likes_count: number;
  dislikes_count: number;
  is_liked: boolean;
  is_disliked: boolean;
  comments: Comment[];
  tag?: string;
  country?: string;
  state?: string;
  city?: string;
  budget?: number;
  user_id: string;
}

export interface PostsData {
  posts: Post[];
}

export interface PostData {
  post: Post;
}

export interface CreatePostVars {
  content: string;
  tag?: string;
  country?: string;
  state?: string;
  city?: string;
  budget?: number;
  user_id: string;
}

export interface UpdatePostVars {
  id: string;
  content: string;
  tag?: string;
  country?: string;
  state?: string;
  city?: string;
  budget?: number;
}

export interface DeletePostVars {
  id: string;
}

export interface PostQueryVars {
  id: string;
}

export interface LikePostVars {
  id: string;
}

export interface DislikePostVars {
  id: string;
}

export interface CreateCommentVars {
  post_id: string;
  content: string;
  user_id: string;
}

export interface ToggleLikeVars {
  id: string;
  user_id: string;
}

export interface ToggleDislikeVars {
  id: string;
  user_id: string;
} 
