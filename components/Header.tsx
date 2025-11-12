
import React, { useState } from 'react';
import { Page } from '../types';

interface HeaderProps {
  currentPage: Page;
  navigate: (page: Page) => void;
}

const NavLink: React.FC<{
  page: Page;
  currentPage: Page;
  navigate: (page: Page) => void;
  children: React.ReactNode;
}> = ({ page, currentPage, navigate, children }) => (
  <button
    onClick={() => navigate(page)}
    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300 ${
      currentPage === page
        ? 'bg-brand-accent text-white'
        : 'text-gray-300 hover:bg-brand-secondary hover:text-white'
    }`}
  >
    {children}
  </button>
);

const Header: React.FC<HeaderProps> = ({ currentPage, navigate }) => {
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = (
    <>
      <NavLink page="home" currentPage={currentPage} navigate={navigate}>Home</NavLink>
      <NavLink page="analysis" currentPage={currentPage} navigate={navigate}>Analysis</NavLink>
      <NavLink page="about" currentPage={currentPage} navigate={navigate}>About Us</NavLink>
      <NavLink page="contact" currentPage={currentPage} navigate={navigate}>Contact</NavLink>
    </>
  );

  return (
    <header className="bg-brand-dark/80 backdrop-blur-sm sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-white cursor-pointer" onClick={() => navigate('home')}>
              SCM Company
            </h1>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            {navLinks}
            <div className="flex items-center space-x-2 ml-4">
              <button onClick={() => navigate('login')} className="text-gray-300 hover:text-white transition-colors duration-300">Login</button>
              <button onClick={() => navigate('signup')} className="bg-brand-accent text-white px-4 py-2 rounded-md hover:bg-brand-accent-hover transition-colors duration-300">Sign Up</button>
            </div>
          </div>
          <div className="md:hidden flex items-center">
            <button onClick={() => setMobileMenuOpen(!isMobileMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 flex flex-col items-start">
            {navLinks}
             <div className="flex flex-col w-full items-start space-y-2 pt-4 mt-4 border-t border-gray-700">
                <button onClick={() => navigate('login')} className="text-gray-300 hover:text-white w-full text-left px-3 py-2">Login</button>
                <button onClick={() => navigate('signup')} className="bg-brand-accent text-white px-3 py-2 rounded-md hover:bg-brand-accent-hover transition-colors duration-300 w-full text-left">Sign Up</button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
