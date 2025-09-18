import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import Navbar from './Navbar';
import './NewHomePage.css';
import { GET_POSTS } from '../graphql/queries/posts';
import { TOGGLE_LIKE, TOGGLE_DISLIKE, CREATE_COMMENT } from '../graphql/mutations/posts';
import { Post, PostsData, ToggleLikeVars, ToggleDislikeVars, CreateCommentVars } from '../graphql/types/post';
import { FaHeart, FaRegHeart, FaComment, FaPaperPlane, FaThumbsDown, FaRegThumbsDown, FaEye, FaUserPlus, FaBookmark, FaRegBookmark, FaCheck, FaChevronDown, FaFilter } from 'react-icons/fa';
import { formatRelativeTime, formatDate } from '../utils/dateUtils';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

// Add this interface for user profiles
interface UserProfile {
  username: string;
}

interface ProfileData {
  id: string;
  username: string;
}

const HomePage: React.FC = () => {
  console.log('HomePage: Component starting to render');
  
  const { user } = useAuth();
  const { loading, error, data } = useQuery<PostsData>(GET_POSTS, {
    onCompleted: (data) => {
      console.log('HomePage: Query completed successfully', data);
    },
    onError: (error) => {
      console.error('HomePage: Query error', error);
    }
  });

  console.log('HomePage: Query state:', { loading, error, data });
  const [activeCommentPost, setActiveCommentPost] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');
  const [savedPosts, setSavedPosts] = useState<Set<number>>(new Set());
  const [viewedPosts, setViewedPosts] = useState<Set<number>>(new Set());
  const [followedUsers, setFollowedUsers] = useState<Set<string>>(new Set());
  const [userProfiles, setUserProfiles] = useState<Record<string, UserProfile>>({});
  
  // Filter states
  const [sortBy, setSortBy] = useState<string>('most_recent');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [showFilters, setShowFilters] = useState<boolean>(true);
  const [selectedBudget, setSelectedBudget] = useState<string>('');

  const [toggleLike] = useMutation<{ toggleLike: Post }, ToggleLikeVars>(TOGGLE_LIKE, {
    update: (cache, { data }) => {
      if (!data) return;
      
      const existingPosts = cache.readQuery<PostsData>({ query: GET_POSTS });
      if (!existingPosts) return;

      const updatedPosts = existingPosts.posts.map(post => 
        post.id === data.toggleLike.id ? data.toggleLike : post
      );

      cache.writeQuery<PostsData>({
        query: GET_POSTS,
        data: { posts: updatedPosts }
      });
    }
  });

  const [toggleDislike] = useMutation<{ toggleDislike: Post }, ToggleDislikeVars>(TOGGLE_DISLIKE, {
    update: (cache, { data }) => {
      if (!data) return;
      
      const existingPosts = cache.readQuery<PostsData>({ query: GET_POSTS });
      if (!existingPosts) return;

      const updatedPosts = existingPosts.posts.map(post => 
        post.id === data.toggleDislike.id ? data.toggleDislike : post
      );

      cache.writeQuery<PostsData>({
        query: GET_POSTS,
        data: { posts: updatedPosts }
      });
    }
  });

  const [createComment] = useMutation<{ createComment: any }, CreateCommentVars>(CREATE_COMMENT, {
    update: (cache, { data }) => {
      if (!data) return;
      
      const existingPosts = cache.readQuery<PostsData>({ query: GET_POSTS });
      if (!existingPosts) return;

      const updatedPosts = existingPosts.posts.map(post => {
        if (post.id.toString() === data.createComment.post_id) {
          return {
            ...post,
            comments: [data.createComment, ...post.comments]
          };
        }
        return post;
      });

      cache.writeQuery<PostsData>({
        query: GET_POSTS,
        data: { posts: updatedPosts }
      });
    }
  });

  const handleLike = async (postId: number) => {
    if (!user) {
      console.log('User not authenticated');
      return;
    }
    
    try {
      await toggleLike({
        variables: { 
          id: postId.toString(),
          user_id: user.id
        }
      });
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleDislike = async (postId: number) => {
    if (!user) {
      console.log('User not authenticated');
      return;
    }
    
    try {
      console.log('Toggling dislike for post:', postId);
      const result = await toggleDislike({
        variables: { 
          id: postId.toString(),
          user_id: user.id
        }
      });
      console.log('Dislike toggle result:', result);
    } catch (error) {
      console.error('Error toggling dislike:', error);
      // Log more detailed error information
      if (error instanceof Error) {
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
      }
      // Type guard for Apollo GraphQL errors
      if (error && typeof error === 'object' && 'graphQLErrors' in error) {
        console.error('GraphQL errors:', (error as any).graphQLErrors);
      }
      if (error && typeof error === 'object' && 'networkError' in error) {
        console.error('Network error:', (error as any).networkError);
      }
    }
  };

  const handleComment = async (postId: number) => {
    if (activeCommentPost === postId) {
      setActiveCommentPost(null);
    } else {
      setActiveCommentPost(postId);
      setCommentText('');
    }
  };

  const submitComment = async (postId: number) => {
    if (!commentText.trim() || !user) return;

    try {
      await createComment({
        variables: {
          post_id: postId.toString(),
          content: commentText,
          user_id: user.id
        }
      });
      setCommentText('');
      setActiveCommentPost(null);
    } catch (error) {
      console.error('Error creating comment:', error);
    }
  };

  const handleSave = (postId: number) => {
    setSavedPosts(prev => {
      const newSaved = new Set(prev);
      if (newSaved.has(postId)) {
        newSaved.delete(postId);
      } else {
        newSaved.add(postId);
      }
      return newSaved;
    });
  };

  const handleView = (postId: number) => {
    if (!viewedPosts.has(postId)) {
      setViewedPosts(prev => new Set(prev).add(postId));
      // Here you could also call a backend mutation to track views
      console.log(`Viewing post ${postId}`);
    }
  };

  const handleFollow = (userId: string) => {
    setFollowedUsers(prev => {
      const newFollowed = new Set(prev);
      if (newFollowed.has(userId)) {
        newFollowed.delete(userId);
        console.log(`Unfollowed user ${userId}`);
      } else {
        newFollowed.add(userId);
        console.log(`Followed user ${userId}`);
      }
      return newFollowed;
    });
  };

  // Track views when posts come into view
  React.useEffect(() => {
    if (data?.posts) {
      data.posts.forEach(post => {
        if (!viewedPosts.has(post.id)) {
          // Simulate view tracking - in a real app, you might use intersection observer
          handleView(post.id);
        }
      });
    }
  }, [data?.posts]);

  // Filter options
  const sortOptions = [
    { value: 'most_recent', label: 'Most Recent' },
    { value: 'most_liked', label: 'Most Liked' },
    { value: 'most_viewed', label: 'Most Viewed' }
  ];

  const countries = [
    { value: '', label: 'All Countries' },
    { value: 'usa', label: 'United States' },
    { value: 'canada', label: 'Canada' },
    { value: 'uk', label: 'United Kingdom' },
    { value: 'france', label: 'France' },
    { value: 'italy', label: 'Italy' },
    { value: 'spain', label: 'Spain' },
    { value: 'japan', label: 'Japan' },
    { value: 'australia', label: 'Australia' }
  ];

  const states = [
    { value: '', label: 'All States' },
    { value: 'california', label: 'California' },
    { value: 'new_york', label: 'New York' },
    { value: 'florida', label: 'Florida' },
    { value: 'texas', label: 'Texas' },
    { value: 'washington', label: 'Washington' }
  ];

  const cities = [
    { value: '', label: 'All Cities' },
    { value: 'los_angeles', label: 'Los Angeles' },
    { value: 'new_york_city', label: 'New York City' },
    { value: 'san_francisco', label: 'San Francisco' },
    { value: 'miami', label: 'Miami' },
    { value: 'seattle', label: 'Seattle' }
  ];

  const tags = [
    { value: '', label: 'All Tags' },
    { value: 'adventure', label: 'Adventure' },
    { value: 'romantic', label: 'Romantic' },
    { value: 'date', label: 'Date' },
    { value: 'honeymoon', label: 'Honeymoon' },
    { value: 'family', label: 'Family' },
    { value: 'business', label: 'Business' },
    { value: 'solo', label: 'Solo Travel' }
  ];

  const budgets = [
    { value: '', label: 'All Budgets' },
    { value: 'under_500', label: 'Under $500' },
    { value: '500_1000', label: '$500 - $1,000' },
    { value: '1000_2500', label: '$1,000 - $2,500' },
    { value: '2500_5000', label: '$2,500 - $5,000' },
    { value: '5000_10000', label: '$5,000 - $10,000' },
    { value: 'over_10000', label: 'Over $10,000' }
  ];

  // Filter and sort posts
  const getFilteredAndSortedPosts = () => {
    if (!data?.posts) return [];
    
    let filteredPosts = [...data.posts];
    console.log('Post data:', filteredPosts.map(post => ({
      id: post.id,
      created_at: post.created_at,
      content: post.content?.substring(0, 50) // first 50 chars of content
    })));
    
    // Apply filters (simulate filtering - in real app, this would be done by backend)
    // For demo purposes, we'll just use the sorting
    
    // Sort posts
    switch (sortBy) {
      case 'most_liked':
        filteredPosts.sort((a, b) => b.likes_count - a.likes_count);
        break;
      case 'most_viewed':
        filteredPosts.sort((a, b) => {
          const aViews = viewedPosts.has(a.id) ? Math.floor(Math.random() * 50) + 10 : 0;
          const bViews = viewedPosts.has(b.id) ? Math.floor(Math.random() * 50) + 10 : 0;
          return bViews - aViews;
        });
        break;
      case 'most_recent':
      default:
        filteredPosts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
    }
    
    return filteredPosts;
  };

  // Add this function to fetch user profiles
  const fetchUserProfiles = async (posts: Post[]) => {
    // Get user IDs from posts
    const postUserIds = Array.from(new Set(posts.map(post => post.user_id)));
    
    // Get user IDs from comments
    const commentUserIds = Array.from(new Set(
      posts.flatMap(post => post.comments.map(comment => comment.user_id))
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
    
    if (validUserIds.length === 0) return;
    
    const { data, error } = await supabase
      .from('profiles')
      .select('id, username')
      .in('id', validUserIds);

    if (error) {
      console.error('Error fetching user profiles:', error);
      return;
    }

    const profiles = (data as ProfileData[]).reduce((acc: Record<string, UserProfile>, profile) => {
      acc[profile.id] = { username: profile.username };
      return acc;
    }, {});

    setUserProfiles(profiles);
  };

  // Function to get display name for comments
  const getCommentDisplayName = (comment: any) => {
    if (comment.user_id && userProfiles[comment.user_id]) {
      return userProfiles[comment.user_id].username;
    }
    return 'Anonymous User';
  };

  // Update useEffect to fetch profiles when posts load
  useEffect(() => {
    if (data?.posts) {
      fetchUserProfiles(data.posts);
    }
  }, [data?.posts]);

  if (loading) {
    console.log('HomePage: Rendering loading state');
    return (
      <div className="new-home-page">
        <Navbar />
        <div className="feed-container">
          <div className="loading-spinner">Loading...</div>
        </div>
      </div>
    );
  }

  if (error) {
    console.error('HomePage: Rendering error state:', error);
    return (
      <div className="new-home-page">
        <Navbar />
        <div className="feed-container">
          <div className="error-message">
            Error loading posts: {error.message}
          </div>
        </div>
      </div>
    );
  }

  if (!data?.posts) {
    console.log('HomePage: No posts data available');
    return (
      <div className="new-home-page">
        <Navbar />
        <div className="feed-container">
          <div className="no-posts">No posts available. Be the first to share!</div>
        </div>
      </div>
    );
  }

  console.log('HomePage: Rendering with posts:', data.posts.length);

  return (
    <div className="new-home-page">
      <Navbar />
      <div className="main-container">
        {/* Filter Sidebar */}
        <div className={`filter-sidebar ${showFilters ? 'open' : 'closed'}`}>
          <div className="filter-header">
            <FaFilter />
            <h3>Filters</h3>
            <button 
              className="toggle-filters"
              onClick={() => setShowFilters(!showFilters)}
            >
              <FaChevronDown className={showFilters ? 'rotated' : ''} />
            </button>
          </div>
          
          {showFilters && (
            <div className="filter-content">
              {/* Sort By */}
              <div className="filter-group">
                <label>Sort By</label>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className="filter-select"
                >
                  {sortOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Country Filter */}
              <div className="filter-group">
                <label>Country</label>
                <select 
                  value={selectedCountry} 
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="filter-select"
                >
                  {countries.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* State Filter */}
              <div className="filter-group">
                <label>State</label>
                <select 
                  value={selectedState} 
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="filter-select"
                >
                  {states.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* City Filter */}
              <div className="filter-group">
                <label>City</label>
                <select 
                  value={selectedCity} 
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="filter-select"
                >
                  {cities.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tag Filter */}
              <div className="filter-group">
                <label>Post Tag</label>
                <select 
                  value={selectedTag} 
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="filter-select"
                >
                  {tags.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget Filter */}
              <div className="filter-group">
                <label>Budget</label>
                <select 
                  value={selectedBudget} 
                  onChange={(e) => setSelectedBudget(e.target.value)}
                  className="filter-select"
                >
                  {budgets.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Clear Filters */}
              <button 
                className="clear-filters-btn"
                onClick={() => {
                  setSortBy('most_recent');
                  setSelectedCountry('');
                  setSelectedState('');
                  setSelectedCity('');
                  setSelectedTag('');
                  setSelectedBudget('');
                }}
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="feed-container">
          <div className="feed-header">
            <h1>Recent Posts</h1>
          </div>
          
          <div className="feed-content">
            {loading ? (
              <div className="loading-spinner">Loading...</div>
            ) : !data?.posts?.length ? (
              <div className="no-posts">No posts yet. Be the first to share something!</div>
            ) : (
              <div className="posts-list">
                {getFilteredAndSortedPosts().map((post: Post) => (
                  <div key={post.id} className="post-item">
                    <div className="post-header">
                      <div className="post-author">
                        <div className="author-avatar"></div>
                        <div className="author-info">
                          <div className="author-name-section">
                            <span className="author-name">
                              {userProfiles[post.user_id]?.username || 'Anonymous User'}
                            </span>
                            <button 
                              className={`follow-button-inline ${followedUsers.has(`user_${post.id}`) ? 'following' : ''}`}
                              onClick={() => handleFollow(`user_${post.id}`)}
                            >
                              {followedUsers.has(`user_${post.id}`) ? <FaCheck /> : <FaUserPlus />}
                            </button>
                          </div>
                          <div className="post-metadata-time">
                            <span className="post-date">{post.created_at ? formatRelativeTime(post.created_at) : ''}</span>
                            {post.created_at && (
                              <span className="post-date-full" title={formatDate(post.created_at)}>
                                • {formatDate(post.created_at)}
                              </span>
                            )}
                          </div>
                          <span className="follower-count">42 followers</span>
                        </div>
                        <button 
                          className={`save-button ${savedPosts.has(post.id) ? 'saved' : ''}`}
                          onClick={() => handleSave(post.id)}
                        >
                          {savedPosts.has(post.id) ? <FaBookmark /> : <FaRegBookmark />}
                        </button>
                      </div>
                      <div className="post-metadata">
                        {post.tag && (
                          <span className="post-tag">
                            {post.tag.charAt(0).toUpperCase() + post.tag.slice(1)}
                          </span>
                        )}
                        {post.budget && (
                          <span className="post-budget">
                            Budget: ${post.budget.toLocaleString()}
                          </span>
                        )}
                        <div className="post-location">
                          {[post.city, post.state, post.country]
                            .filter((loc): loc is string => Boolean(loc))
                            .map(location => location.charAt(0).toUpperCase() + location.slice(1).replace('_', ' '))
                            .join(', ')}
                        </div>
                      </div>
                    </div>
                    <div className="post-content">
                      {post.content}
                    </div>
                    <div className="post-actions">
                      <button 
                        className={`action-button ${post.is_liked ? 'liked' : ''}`}
                        onClick={() => handleLike(post.id)}
                      >
                        {post.is_liked ? <FaHeart /> : <FaRegHeart />}
                        <span>{post.likes_count} Likes</span>
                      </button>
                      <button 
                        className={`action-button ${post.is_disliked ? 'disliked' : ''}`}
                        onClick={() => handleDislike(post.id)}
                      >
                        {post.is_disliked ? <FaThumbsDown /> : <FaRegThumbsDown />}
                        <span>{post.dislikes_count || 0} Dislikes</span>
                      </button>
                      <button 
                        className={`action-button ${activeCommentPost === post.id ? 'active' : ''}`}
                        onClick={() => handleComment(post.id)}
                      >
                        <FaComment />
                        <span>{post.comments.length} Comments</span>
                      </button>
                      <button 
                        className="action-button"
                        onClick={() => handleView(post.id)}
                      >
                        <FaEye />
                        <span>{viewedPosts.has(post.id) ? Math.floor(Math.random() * 50) + 10 : 0} Views</span>
                      </button>
                    </div>
                    
                    {/* Comments Section */}
                    <div className="comments-section">
                      {post.comments.map(comment => (
                        <div key={comment.id} className="comment">
                          <div className="comment-author">{getCommentDisplayName(comment)}</div>
                          <div className="comment-content">{comment.content}</div>
                          <div className="comment-date">{formatDate(comment.created_at)}</div>
                        </div>
                      ))}
                      
                      {activeCommentPost === post.id && (
                        <div className="comment-input-container">
                          <textarea
                            className="comment-input"
                            placeholder="Write a comment..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                          />
                          <button
                            className="submit-comment-button"
                            onClick={() => submitComment(post.id)}
                            disabled={!commentText.trim()}
                          >
                            <FaPaperPlane />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
