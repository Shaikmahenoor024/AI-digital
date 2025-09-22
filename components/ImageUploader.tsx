import React, { useState, useCallback } from 'react';

interface ImageUploaderProps {
  onImageUpload: (base64: string) => void;
  title: string;
  description: string;
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);


const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, title, description }) => {
  const [dragging, setDragging] = useState(false);

  const handleFileChange = useCallback(async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const base64 = await fileToBase64(file);
        onImageUpload(base64);
      } else {
        alert("Please select an image file.");
      }
    }
  }, [onImageUpload]);

  const onDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(true);
  };
  const onDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
  };
  const onDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFileChange(e.dataTransfer.files);
  };

  return (
    <div className="step-card">
      <h2 className="text-2xl font-bold mb-2">{title}</h2>
      <p className="text-gray-400 mb-6 max-w-sm">{description}</p>
      
      <label
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`upload-area ${dragging ? 'dragging' : ''}`}
      >
        <div className="flex flex-col items-center justify-center">
          <UploadIcon />
          <p className="mt-4 text-lg font-semibold">Drag & drop photo</p>
          <p className="text-gray-500">or</p>
          <p className="mt-2 px-4 py-2 bg-gray-700 rounded-md hover:bg-gray-600 transition-colors">Browse files</p>
        </div>
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          onChange={(e) => handleFileChange(e.target.files)} 
        />
      </label>
    </div>
  );
};

export default ImageUploader;