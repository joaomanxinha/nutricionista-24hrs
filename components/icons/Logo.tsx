import React from 'react';

export const Logo: React.FC = () => (
  <div className="flex items-center">
    <svg width="32" height="32" viewBox="0 0 100 100" className="mr-2 text-primary" aria-hidden="true">
      <rect width="100" height="100" rx="20" fill="currentColor"/>
      <text x="50" y="55" fontFamily="Inter, sans-serif" fontSize="40" fontWeight="bold" fill="white" textAnchor="middle" dominantBaseline="middle">N24</text>
    </svg>
    <h1 className="text-2xl font-bold text-primary">Nutricionista 24hrs</h1>
  </div>
);
