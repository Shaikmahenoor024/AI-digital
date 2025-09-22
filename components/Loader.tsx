import React, { useState, useEffect } from 'react';

const loadingMessages = [
  "Analyzing the scene for creative opportunities...",
  "Consulting with our AI Creative Director...",
  "Crafting unique photoshoot concepts...",
  "Setting up the virtual camera for the first shot...",
  "Composing the second photograph...",
  "Adding finishing touches to the final image...",
  "Almost there, assembling your photoshoot!"
];

const Loader: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
    }, 3000); // Change message every 3 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full text-white p-4 text-center">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div className="absolute w-full h-full border-4 border-gray-700 rounded-full"></div>
        <div className="absolute w-full h-full border-4 border-transparent border-t-purple-500 border-r-pink-500 rounded-full animate-spin" style={{ animationDuration: '1.5s' }}></div>
        <div className="absolute w-24 h-24 border-4 border-transparent border-t-purple-500 rounded-full animate-spin" style={{ animationDuration: '1s', animationDirection: 'reverse' }}></div>
        <div className="absolute">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
      </div>
      <h2 className="text-3xl font-bold mt-8 gradient-text">Creating Your AI Photoshoot</h2>
      <p className="text-gray-400 mt-4 max-w-md transition-opacity duration-500 ease-in-out animate-pulse-slow">
        {loadingMessages[messageIndex]}
      </p>
      <div className="mt-8 w-full max-w-xs">
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${((messageIndex + 1) / loadingMessages.length) * 100}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-500 mt-2">
          <span>0%</span>
          <span>{Math.round(((messageIndex + 1) / loadingMessages.length) * 100)}%</span>
        </div>
      </div>
    </div>
  );
};

export default Loader;