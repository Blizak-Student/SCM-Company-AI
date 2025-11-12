
import React from 'react';

const AboutUsPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto bg-brand-secondary p-8 md:p-12 rounded-xl shadow-2xl">
      <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 text-center">About SCM Company</h1>
      <div className="space-y-6 text-gray-300 leading-relaxed">
        <p>
          Founded on the principle that data holds the key to unlocking business potential, SCM Company is a leader in AI-driven data analytics and visualization. We believe that everyone, regardless of their technical expertise, should be able to make data-informed decisions with confidence and clarity.
        </p>
        <p>
          Our mission is to democratize data science. We've built a sophisticated yet intuitive platform that transforms complex datasets into clear, compelling visual stories. By harnessing the power of advanced machine learning models, we automate the painstaking process of data analysis, allowing our clients to focus on what truly matters: strategy, innovation, and growth.
        </p>
        <div className="border-t border-gray-700 my-8"></div>
        <h2 className="text-3xl font-bold text-white text-center">Our Vision</h2>
        <p>
          We envision a future where data is not a barrier but a bridge to greater understanding and success. At SCM Company, we are committed to pushing the boundaries of what's possible in data analytics, delivering solutions that are not only powerful but also elegant, accessible, and secure. We are your partners in navigating the data landscape, helping you turn information into insight, and insight into action.
        </p>
      </div>
    </div>
  );
};

export default AboutUsPage;
