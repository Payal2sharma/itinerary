import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import UsernameSelection from './UsernameSelection';
import './UsernameSetupModal.css';

const UsernameSetupModal: React.FC = () => {
  const { needsUsernameSetup, userProfile, completeUsernameSetup } = useAuth();

  if (!needsUsernameSetup) {
    return null;
  }

  const handleComplete = () => {
    completeUsernameSetup();
  };

  return (
    <div className="username-setup-overlay">
      <div className="username-setup-modal">
        <div className="setup-header">
          <h2>Welcome! Let's personalize your experience</h2>
          <p>Choose a username to get started with your journey</p>
        </div>
        
        <UsernameSelection
          isModal={true}
          initialUsername={userProfile?.username || ''}
          onComplete={handleComplete}
        />
      </div>
    </div>
  );
};

export default UsernameSetupModal; 