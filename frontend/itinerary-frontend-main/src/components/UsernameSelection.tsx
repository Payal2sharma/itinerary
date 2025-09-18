import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './UsernameSelection.css';

interface UsernameSelectionProps {
  onComplete?: () => void;
  isModal?: boolean;
  initialUsername?: string;
}

const UsernameSelection: React.FC<UsernameSelectionProps> = ({ 
  onComplete, 
  isModal = false, 
  initialUsername = '' 
}) => {
  const [username, setUsername] = useState(initialUsername);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const { updateUsername, userProfile } = useAuth();

  // Username validation rules
  const validateUsername = (value: string) => {
    if (value.length < 3) return 'Username must be at least 3 characters long';
    if (value.length > 20) return 'Username must be less than 20 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores';
    if (/^[0-9]/.test(value)) return 'Username cannot start with a number';
    return null;
  };

  // Generate username suggestions
  const generateSuggestions = (base: string): string[] => {
    const suggestions: string[] = [];
    const cleanBase = base.replace(/[^a-zA-Z0-9]/g, '');
    
    if (cleanBase.length >= 3) {
      suggestions.push(cleanBase);
      suggestions.push(`${cleanBase}_${Math.floor(Math.random() * 999)}`);
      suggestions.push(`${cleanBase}${Math.floor(Math.random() * 999)}`);
    }
    
    // Add some generic suggestions
    const genericSuggestions = [
      'traveler',
      'explorer',
      'adventurer',
      'wanderer',
      'nomad',
      'journeyer',
      'voyager',
      'pilgrim'
    ];
    
    suggestions.push(...genericSuggestions.slice(0, 3));
    
    return suggestions.filter((s, index) => suggestions.indexOf(s) === index).slice(0, 5);
  };

  // Handle username input change
  const handleUsernameChange = (value: string) => {
    setUsername(value);
    const validationError = validateUsername(value);
    setError(validationError || '');
    setIsValid(!validationError && value.length >= 3);
    
    if (value.length >= 2) {
      setSuggestions(generateSuggestions(value));
    } else {
      setSuggestions([]);
    }
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    setUsername(suggestion);
    setError('');
    setIsValid(true);
    setSuggestions([]);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setError('');

    try {
      const { error } = await updateUsername(username);
      if (error) {
        setError(error);
      } else {
        if (onComplete) {
          onComplete();
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Auto-focus on input when component mounts
  useEffect(() => {
    const input = document.getElementById('username-input');
    if (input && isModal) {
      input.focus();
    }
  }, [isModal]);

  const content = (
    <div className={`username-selection ${isModal ? 'modal' : ''}`}>
      <div className="username-selection-content">
        <h2>Choose Your Username</h2>
        <p className="description">
          Pick a unique username that represents you. This will be displayed on your posts and profile.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username-input">Username</label>
            <input
              id="username-input"
              type="text"
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              placeholder="Enter your username"
              className={error ? 'error' : ''}
              disabled={loading}
            />
            {error && <div className="error-message">{error}</div>}
          </div>

          {suggestions.length > 0 && (
            <div className="suggestions">
              <label>Suggestions:</label>
              <div className="suggestion-tags">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    type="button"
                    className="suggestion-tag"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="username-rules">
            <h4>Username Rules:</h4>
            <ul>
              <li>3-20 characters long</li>
              <li>Letters, numbers, and underscores only</li>
              <li>Cannot start with a number</li>
              <li>Must be unique</li>
            </ul>
          </div>

          <button 
            type="submit" 
            className="submit-button" 
            disabled={!isValid || loading}
          >
            {loading ? 'Saving...' : 'Save Username'}
          </button>
        </form>
      </div>
    </div>
  );

  if (isModal) {
    return (
      <div className="modal-overlay">
        {content}
      </div>
    );
  }

  return content;
};

export default UsernameSelection; 