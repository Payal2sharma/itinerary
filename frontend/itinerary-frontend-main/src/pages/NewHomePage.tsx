import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import Navbar from './Navbar';
import './NewHomePage.css';
import { supabase } from '../lib/supabase';
import { GET_POSTS } from '../graphql/queries/posts';
import { Post, PostsData } from '../graphql/types/post';

interface UserProfile {
  id: string;
  username: string;
}

const NewHomePage: React.FC = () => {
  const [userProfiles, setUserProfiles] = useState<Record<string, UserProfile>>({});
  const { loading, error, data } = useQuery<PostsData>(GET_POSTS);

  useEffect(() => {
    if (data?.posts) {
      fetchUserProfiles(data.posts);
    }
  }, [data?.posts]);

  const fetchUserProfiles = async (posts: Post[]) => {
    try {
      // Get user IDs from posts
      const postUserIds = Array.from(new Set(posts.map(post => post.user_id).filter(Boolean)));
      
      // Get user IDs from comments
      const commentUserIds = Array.from(new Set(
        posts.flatMap(post => post.comments.map(comment => comment.user_id).filter(Boolean))
      ));
      
      // Combine all user IDs
      const allUserIds = Array.from(new Set([...postUserIds, ...commentUserIds]));
      
      // Filter out invalid UUIDs and obvious non-UUIDs
      const validUserIds = allUserIds.filter(id => {
        if (!id) return false;
        
        // Check for obvious non-UUIDs
        if (id === 'anonymous' || id === 'Anonymous User' || id === '') return false;
        
        // Basic UUID format check (8-4-4-4-12 format)
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        return uuidRegex.test(id);
      });
      
      if (validUserIds.length === 0) {
        return;
      }

      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', validUserIds);

      if (error) {
        console.error('Error fetching user profiles:', error);
        return;
      }

      const profiles = (profileData as UserProfile[]).reduce((acc: Record<string, UserProfile>, profile) => {
        acc[profile.id] = profile;
        return acc;
      }, {});

      setUserProfiles(profiles);
    } catch (error) {
      console.error('Error fetching user profiles:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getDisplayName = (post: Post) => {
    if (post.user_id && userProfiles[post.user_id]) {
      return userProfiles[post.user_id].username;
    }
    return 'Anonymous User';
  };

  // Function to get display name for comments
  const getCommentDisplayName = (comment: any) => {
    if (comment.user_id && userProfiles[comment.user_id]) {
      return userProfiles[comment.user_id].username;
    }
    return 'Anonymous User';
  };

  return (
    <div className="new-home-page">
      <Navbar />
      <div className="feed-container">
        <div className="feed-header">
          <h1>Recent Posts</h1>
        </div>
        
        <div className="feed-content">
          {loading ? (
            <div className="loading-spinner">Loading...</div>
          ) : error ? (
            <div className="error-message">Error loading posts: {error.message}</div>
          ) : !data?.posts || data.posts.length === 0 ? (
            <div className="no-posts">No posts yet. Be the first to share something!</div>
          ) : (
            <div className="posts-list">
              {data.posts.map((post) => (
                <div key={post.id} className="post-item">
                  <div className="post-header">
                    <div className="post-author">
                      <div className="author-avatar"></div>
                      <div className="author-info">
                        <span className="author-name">{getDisplayName(post)}</span>
                        <span className="post-date">{formatDate(post.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="post-content">
                    {post.content}
                  </div>
                  <div className="post-actions">
                    <button className="action-button">Like</button>
                    <button className="action-button">Comment</button>
                    <button className="action-button">Share</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewHomePage; 