// ... existing code ...
import React from 'react';
import { OUTFIT_STYLES } from '../App';

interface ChooseOutfitStyleProps {
  selectedStyle: string;
  onStyleChange: (style: string) => void;
  onContinue: () => void;
  onUseCamera: () => void;
  onUploadCustom: () => void;
}

const outfitStyleIcons = {
  'Casual': (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  'Formal': (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 10V9a2 2 0 012-2h6a2 2 0 012 2v1" />
    </svg>
  ),
  'Artistic': (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
    </svg>
  ),
  'Upload Custom': (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  ),
  'Use Camera': (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
};

const ChooseOutfitStyle: React.FC<ChooseOutfitStyleProps> = ({ selectedStyle, onStyleChange, onContinue, onUseCamera, onUploadCustom }) => {
  const handleUploadCustom = () => {
    onStyleChange('Upload Custom');
    onUploadCustom();
  };

  const handleUseCamera = () => {
    onStyleChange('Use Camera');
    onUseCamera();
  };

  return (
    <div className="step-card">
      <h2 className="text-2xl font-bold mb-2">Step 3: Choose Outfit Style</h2>
      <p className="text-gray-400 mb-8 max-w-sm">Select a style for the outfits in your AI-generated photoshoot, or upload/capture your own outfit.</p>

      <div className="mb-8 w-full max-w-sm">
        <div className="grid grid-cols-1 gap-3">
          {OUTFIT_STYLES.filter(style => style !== 'Upload Custom' && style !== 'Use Camera').map(style => (
            <button
              key={style}
              onClick={() => onStyleChange(style)}
              className={`w-full px-4 py-4 text-sm font-semibold rounded-lg transition-all duration-300 flex items-center justify-start space-x-3 ${
                selectedStyle === style
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <span>{outfitStyleIcons[style as keyof typeof outfitStyleIcons]}</span>
              <span>{style}</span>
            </button>
          ))}
        </div>

        <div className="mt-6">
          <p className="text-gray-400 text-sm mb-4 text-center">Or use your own outfit:</p>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleUploadCustom}
              className={`w-full px-4 py-6 text-sm font-semibold rounded-lg transition-all duration-300 flex flex-col items-center justify-center space-y-2 ${
                selectedStyle === 'Upload Custom'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              <span>Upload Photo</span>
            </button>

            <button
              onClick={handleUseCamera}
              className={`w-full px-4 py-6 text-sm font-semibold rounded-lg transition-all duration-300 flex flex-col items-center justify-center space-y-2 ${
                selectedStyle === 'Use Camera'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Use Camera</span>
            </button>
          </div>
        </div>
      </div>

      {(selectedStyle !== 'Upload Custom' && selectedStyle !== 'Use Camera') && (
        <button
          onClick={onContinue}
          className="gradient-button w-full max-w-xs"
        >
          Continue
        </button>
      )}
    </div>
  );
};

export default ChooseOutfitStyle;