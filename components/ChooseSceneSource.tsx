import React from 'react';

const CameraIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

interface ChooseSceneSourceProps {
  onSelectCamera: () => void;
  onSelectUpload: () => void;
}

const ChooseSceneSource: React.FC<ChooseSceneSourceProps> = ({ onSelectCamera, onSelectUpload }) => {
  return (
    <div className="step-card">
      <h2 className="text-2xl font-bold mb-2">Step 3: Provide a Scene</h2>
      <p className="text-gray-400 mb-8 max-w-sm">Choose how to provide the background for your AI photograph.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-md">
        <div 
          onClick={onSelectCamera}
          className="option-card"
        >
          <CameraIcon />
          <span className="text-lg font-semibold">Use Camera</span>
          <span className="text-sm text-gray-400 mt-1">Capture a live photo</span>
        </div>
        <div 
          onClick={onSelectUpload}
          className="option-card"
        >
          <UploadIcon />
          <span className="text-lg font-semibold">Upload Photo</span>
          <span className="text-sm text-gray-400 mt-1">From your library</span>
        </div>
      </div>
    </div>
  );
};

export default ChooseSceneSource;