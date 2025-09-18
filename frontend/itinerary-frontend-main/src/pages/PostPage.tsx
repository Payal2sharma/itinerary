import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import './PostPage.css';
import Navbar from './Navbar';
import { useNavigate } from 'react-router-dom';
import { CREATE_POST } from '../graphql/mutations/posts';
import { GET_POSTS } from '../graphql/queries/posts';
import { Post, PostsData, CreatePostVars } from '../graphql/types/post';
import { useAuth } from '../contexts/AuthContext';

const PostPage: React.FC = () => {
  const [postText, setPostText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [budget, setBudget] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  // Options for dropdowns
  const tags = [
    { value: '', label: 'Select a tag' },
    { value: 'adventure', label: 'Adventure' },
    { value: 'romantic', label: 'Romantic' },
    { value: 'date', label: 'Date' },
    { value: 'honeymoon', label: 'Honeymoon' },
    { value: 'family', label: 'Family' },
    { value: 'business', label: 'Business' },
    { value: 'solo', label: 'Solo Travel' }
  ];

  const countries = [
    { value: '', label: 'Select a country' },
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
    { value: '', label: 'Select a state' },
    { value: 'california', label: 'California' },
    { value: 'new_york', label: 'New York' },
    { value: 'florida', label: 'Florida' },
    { value: 'texas', label: 'Texas' },
    { value: 'washington', label: 'Washington' }
  ];

  const cities = [
    { value: '', label: 'Select a city' },
    { value: 'los_angeles', label: 'Los Angeles' },
    { value: 'new_york_city', label: 'New York City' },
    { value: 'san_francisco', label: 'San Francisco' },
    { value: 'miami', label: 'Miami' },
    { value: 'seattle', label: 'Seattle' }
  ];

  const [createPost, { loading }] = useMutation<{ createPost: Post }, CreatePostVars>(
    CREATE_POST,
    {
      update: (cache, { data }) => {
        if (!data) return;
        
        // Read the current posts from cache
        const existingPosts = cache.readQuery<PostsData>({
          query: GET_POSTS
        });

        // Write back to the cache with the new post added
        cache.writeQuery<PostsData>({
          query: GET_POSTS,
          data: {
            posts: [data.createPost, ...(existingPosts?.posts || [])]
          }
        });
      },
      onCompleted: () => {
        setSubmitted(true);
        setPostText('');
        // Redirect to home page after 2 seconds
        setTimeout(() => {
          navigate('/');
        }, 2000);
      },
      onError: (error) => {
        console.error('Error creating post:', error);
        alert('Failed to create post. Please try again.');
      }
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (postText.trim() && user) {
      try {
        await createPost({
          variables: {
            content: postText,
            tag: selectedTag || undefined,
            country: selectedCountry || undefined,
            state: selectedState || undefined,
            city: selectedCity || undefined,
            budget: budget ? parseInt(budget) : undefined,
            user_id: user.id
          }
        });
      } catch (error) {
        // Error handling is done in onError callback
      }
    }
  };

  return (
    <>
      <div>
        <Navbar />
      </div>
      <div className="post-page-container">
        <h2>Create an Itinerary Post</h2>
        <form onSubmit={handleSubmit} className="post-form">
          <textarea
            className="post-textarea"
            placeholder="Write your itinerary details here..."
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            disabled={loading}
          />
          
          {/* Tag Selection */}
          <div className="form-group">
            <label htmlFor="tag">Post Tag</label>
            <select
              id="tag"
              className="form-select"
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
            >
              {tags.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Location Section */}
          <div className="location-section">
            <h3>Location</h3>
            <div className="location-grid">
              <div className="form-group">
                <label htmlFor="country">Country</label>
                <select
                  id="country"
                  className="form-select"
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                >
                  {countries.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="state">State</label>
                <select
                  id="state"
                  className="form-select"
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                >
                  {states.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="city">City</label>
                <select
                  id="city"
                  className="form-select"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {cities.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Budget Section */}
          <div className="form-group">
            <label htmlFor="budget">Budget (USD)</label>
            <input
              type="number"
              id="budget"
              className="form-input"
              placeholder="Enter your budget in USD"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              min="0"
              step="50"
            />
          </div>

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? 'Creating Post...' : 'Create Itinerary Post'}
          </button>
          {submitted && <p className="success-message">Your itinerary post was created! Redirecting to home page...</p>}
        </form>
      </div>
    </>
  );
};

export default PostPage;