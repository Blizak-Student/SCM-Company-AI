
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-brand-secondary">
      <div className="container mx-auto px-4 py-6 text-center text-gray-400">
        <p>&copy; {new Date().getFullYear()} SCM Company. All rights reserved.</p>
        <p className="text-sm mt-1">Innovative Data Solutions for a Smarter Future.</p>
      </div>
    </footer>
  );
};

export default Footer;
