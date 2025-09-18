// src/Navbar.tsx
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaSearch, FaUserCircle, FaHome, FaInfoCircle, FaPen, FaSignOutAlt, FaEdit } from 'react-icons/fa';
import logoImage from './images/logo.jpg';
import './Navbar.css';
import { useAuth } from '../contexts/AuthContext';
import UsernameSelection from '../components/UsernameSelection';

const Navbar: React.FC = () => {
  const location = useLocation();
  const [searchFocused, setSearchFocused] = useState(false);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const isActiveRoute = (path: string) => {
    return location.pathname === path;
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleUsernameUpdate = () => {
    setShowUsernameModal(false);
  };

  const displayName = userProfile?.username || 'Loading...';

  return (
    <>
      <nav className="navbar">
        <div className="navbar-left">
          <div className="logo-container">
            <Link to="/">
              <img src={logoImage} alt="Logo" className="logo" />
            </Link>
          </div>
          <div className="nav-links">
            <Link to="/" className={`nav-item ${isActiveRoute('/') ? 'active' : ''}`}>
              <FaHome className="nav-icon" />
              <span>Home</span>
            </Link>
            <Link to="/about" className={`nav-item ${isActiveRoute('/about') ? 'active' : ''}`}>
              <FaInfoCircle className="nav-icon" />
              <span>About</span>
            </Link>
            <Link to="/post" className={`nav-item ${isActiveRoute('/post') ? 'active' : ''}`}>
              <FaPen className="nav-icon" />
              <span>Post</span>
            </Link>
          </div>
        </div>

        <div className="navbar-right">
          <div className={`search-box ${searchFocused ? 'focused' : ''}`}>
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search..." 
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
            />
          </div>
          {user ? (
            <div className="profile-section">
              <div 
                className="username-container"
                onClick={() => setShowUsernameModal(true)}
                title="Click to edit username"
              >
                <span className="username">{displayName}</span>
                <FaEdit className="edit-icon" />
              </div>
              <button onClick={handleSignOut} className="sign-out-btn" title="Sign Out">
                <FaSignOutAlt />
              </button>
            </div>
          ) : (
            <Link to="/login" className="nav-item">
              <FaUserCircle className="nav-icon" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </nav>

      {showUsernameModal && (
        <UsernameSelection
          isModal={true}
          initialUsername={userProfile?.username || ''}
          onComplete={handleUsernameUpdate}
        />
      )}
    </>
  );
};

export default Navbar;
