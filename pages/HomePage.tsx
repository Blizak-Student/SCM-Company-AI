
import React from 'react';
import { Page } from '../types';

interface HomePageProps {
  navigate: (page: Page) => void;
}

// FIX: Changed icon type from JSX.Element to React.ReactNode to resolve "Cannot find namespace 'JSX'" error.
const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <div className="bg-brand-secondary p-6 rounded-lg shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
    <div className="flex justify-center mb-4">{icon}</div>
    <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
    <p className="text-gray-400">{description}</p>
  </div>
);

const HomePage: React.FC<HomePageProps> = ({ navigate }) => {
  return (
    <div className="space-y-24">
      {/* Hero Section */}
      <section className="text-center py-20 rounded-lg" style={{ backgroundImage: `linear-gradient(rgba(26, 26, 26, 0.8), rgba(26, 26, 26, 1)), url(https://picsum.photos/1200/800?grayscale&blur=2)`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-4">
          Unlock Insights from Your Data
        </h1>
        <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
          SCM Company leverages cutting-edge AI to transform your raw datasets into actionable, beautiful visualizations.
        </p>
        <button
          onClick={() => navigate('analysis')}
          className="bg-brand-accent text-white font-bold py-3 px-8 rounded-full text-lg hover:bg-brand-accent-hover transition-transform transform hover:scale-105 duration-300 shadow-lg"
        >
          Start Analyzing Now
        </button>
      </section>

      {/* Features Section */}
      <section>
        <h2 className="text-4xl font-bold text-center mb-12 text-white">Why Choose SCM?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
            title="AI-Powered Analysis"
            description="Our powerful AI models delve deep into your data to uncover hidden patterns and suggest the most impactful visualizations."
          />
          <FeatureCard
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}
            title="Instant PDF Reports"
            description="Generate and download comprehensive, professional-grade PDF reports of your charts with a single click."
          />
          <FeatureCard
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}
            title="Secure & Private"
            description="Your data is your own. We process it securely and never store your files after your session ends."
          />
        </div>
      </section>
    </div>
  );
};

export default HomePage;