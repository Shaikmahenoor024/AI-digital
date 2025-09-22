import React from 'react';

interface ChooseApiProviderProps {
  selectedProvider: 'gemini' | 'seedream';
  onProviderChange: (provider: 'gemini' | 'seedream') => void;
  onContinue: () => void;
}

const apiProviderIcons = {
  'gemini': (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  'seedream': (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  )
};

const apiProviderDescriptions = {
  'gemini': 'Google Gemini API - Advanced scene analysis with creative prompts',
  'seedream': 'Seedream 4.0 - Fast and high-quality image editing (Default)'
};

const ChooseApiProvider: React.FC<ChooseApiProviderProps> = ({ selectedProvider, onProviderChange, onContinue }) => {
  return (
    <div className="step-card">
      <h2 className="text-2xl font-bold mb-2">Choose AI Provider</h2>
      <p className="text-gray-400 mb-8 max-w-sm">Select the AI service for generating your photoshoot images.</p>

      <div className="mb-8 w-full max-w-md space-y-3">
        {(['seedream', 'gemini'] as const).map(provider => (
          <button
            key={provider}
            onClick={() => onProviderChange(provider)}
            className={`w-full p-4 rounded-xl transition-all duration-300 flex items-center space-x-3 ${
              selectedProvider === provider
                ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg transform scale-105'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-600'
            }`}
          >
            <div className="flex-shrink-0">
              {apiProviderIcons[provider]}
            </div>
            <div className="flex-1 text-left">
              <div className="font-semibold capitalize text-lg">{provider}</div>
              <div className={`text-sm mt-1 ${
                selectedProvider === provider ? 'text-purple-100' : 'text-gray-400'
              }`}>
                {apiProviderDescriptions[provider]}
              </div>
            </div>
            <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
              selectedProvider === provider
                ? 'border-white bg-white'
                : 'border-gray-400'
            }`}>
              {selectedProvider === provider && (
                <div className="w-2 h-2 rounded-full bg-purple-600"></div>
              )}
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={onContinue}
        className="gradient-button w-full max-w-xs"
      >
        Continue
      </button>
    </div>
  );
};

export default ChooseApiProvider;