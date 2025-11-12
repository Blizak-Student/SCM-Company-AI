
import React from 'react';
import { Page } from '../types';

interface SignUpPageProps {
  navigate: (page: Page) => void;
}

const SignUpPage: React.FC<SignUpPageProps> = ({ navigate }) => {
  return (
    <div className="max-w-md mx-auto bg-brand-secondary p-8 rounded-xl shadow-2xl">
      <h2 className="text-3xl font-bold text-white text-center mb-6">Create an Account</h2>
      <form className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-300">Full Name</label>
          <input type="text" id="name" name="name" required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-brand-accent focus:border-brand-accent text-white p-3" />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300">Email Address</label>
          <input type="email" id="email" name="email" required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-brand-accent focus:border-brand-accent text-white p-3" />
        </div>
        <div>
          <label htmlFor="password"className="block text-sm font-medium text-gray-300">Password</label>
          <input type="password" id="password" name="password" required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-brand-accent focus:border-brand-accent text-white p-3" />
        </div>
        <button type="submit" className="w-full bg-brand-accent text-white font-bold py-3 px-4 rounded-md hover:bg-brand-accent-hover transition-colors duration-300">
          Sign Up
        </button>
        <p className="text-center text-gray-400">
          Already have an account?{' '}
          <button onClick={() => navigate('login')} className="font-medium text-brand-accent hover:underline">
            Login
          </button>
        </p>
      </form>
    </div>
  );
};

export default SignUpPage;
