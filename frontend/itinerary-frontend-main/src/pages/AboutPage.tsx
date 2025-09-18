// src/AboutPage.tsx
import React from 'react';
import Navbar from './Navbar'; // Import Navbar
import './AboutPage.css';

const AboutPage: React.FC = () => {
  return (
    <div>
      <Navbar /> {/* Include Navbar here */}
      <div className="about-container">
        <h1>About Us</h1>
        <p>This is the About page.</p>
      </div>
    </div>
  );
};

export default AboutPage;
