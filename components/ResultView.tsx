import React, { useState, useEffect, useRef } from 'react';

interface ResultViewProps {
  generatedImages: string[] | null;
  onReset: () => void;
}

interface PortfolioItem {
  id: string;
  image: string;
  lensType: string;
  timestamp: number;
}

const LENS_TYPES = ['85mm Telephoto', '50mm Medium', '35mm Wide'];

const FullscreenIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1v4m0 0h-4m4 0l-5-5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 0h-4m4 0l-5 5" />
    </svg>
);
  
const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const SaveIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
    </svg>
);

const PortfolioIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
);

const ShareIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
    </svg>
);

const TwitterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
);

const FacebookIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
    </svg>
);

const InstagramIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
);

const LeftArrowIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
);

const RightArrowIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);

const GridViewIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const ResultView: React.FC<ResultViewProps> = ({ generatedImages, onReset }) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showPortfolio, setShowPortfolio] = useState(false);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [savedToPortfolio, setSavedToPortfolio] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [isGridView, setIsGridView] = useState(false);
  const mainImageRef = useRef<HTMLDivElement>(null);
  const fullscreenImageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedImageIndex(0);
    // Load portfolio from localStorage
    const savedPortfolio = localStorage.getItem('aiDslrPortfolio');
    if (savedPortfolio) {
      try {
        setPortfolio(JSON.parse(savedPortfolio));
      } catch (e) {
        console.error('Failed to parse portfolio from localStorage', e);
      }
    }
  }, [generatedImages]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullScreen(false);
        setShowPortfolio(false);
        setShowShareOptions(false);
      } else if (!showPortfolio && !showShareOptions && !isFullScreen) {
        if (e.key === 'ArrowLeft') {
          navigateImage('prev');
        } else if (e.key === 'ArrowRight') {
          navigateImage('next');
        } else if (e.key === 'Home') {
          setSelectedImageIndex(0);
        } else if (e.key === 'End') {
          if (generatedImages && generatedImages.length > 0) {
            setSelectedImageIndex(generatedImages.length - 1);
          }
        }
      } else if (isFullScreen) {
        if (e.key === 'ArrowLeft') {
          navigateImage('prev');
        } else if (e.key === 'ArrowRight') {
          navigateImage('next');
        }
      }
    };
    
    const handleWheel = (e: WheelEvent) => {
      if (!showPortfolio && !showShareOptions && !isFullScreen && mainImageRef.current && mainImageRef.current.contains(e.target as Node)) {
        if (e.deltaY > 0) {
          navigateImage('next');
        } else if (e.deltaY < 0) {
          navigateImage('prev');
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    if (mainImageRef.current) {
      mainImageRef.current.addEventListener('wheel', handleWheel as EventListener);
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (mainImageRef.current) {
        mainImageRef.current.removeEventListener('wheel', handleWheel as EventListener);
      }
    };
  }, [selectedImageIndex, showPortfolio, showShareOptions, isFullScreen]);

  const navigateImage = (direction: 'prev' | 'next') => {
    if (!generatedImages || generatedImages.length === 0) return;
    
    if (direction === 'prev') {
      setSelectedImageIndex(prev => (prev > 0 ? prev - 1 : generatedImages.length - 1));
    } else {
      setSelectedImageIndex(prev => (prev < generatedImages.length - 1 ? prev + 1 : 0));
    }
  };
  
  const openFullScreen = () => setIsFullScreen(true);
  const closeFullScreen = () => setIsFullScreen(false);
  
  const togglePortfolio = () => {
    setShowPortfolio(!showPortfolio);
    setSavedToPortfolio(false);
    setShowShareOptions(false);
  };
  
  const toggleShareOptions = () => {
    setShowShareOptions(!showShareOptions);
    setSavedToPortfolio(false);
  };
  
  const toggleGridView = () => {
    setIsGridView(!isGridView);
  };
  
  const saveToPortfolio = (image: string, lensType: string) => {
    const newItem: PortfolioItem = {
      id: Date.now().toString(),
      image,
      lensType,
      timestamp: Date.now()
    };
    
    const updatedPortfolio = [newItem, ...portfolio];
    setPortfolio(updatedPortfolio);
    localStorage.setItem('aiDslrPortfolio', JSON.stringify(updatedPortfolio));
    setSavedToPortfolio(true);
    
    // Reset saved status after 2 seconds
    setTimeout(() => setSavedToPortfolio(false), 2000);
  };
  
  const removeFromPortfolio = (id: string) => {
    const updatedPortfolio = portfolio.filter(item => item.id !== id);
    setPortfolio(updatedPortfolio);
    localStorage.setItem('aiDslrPortfolio', JSON.stringify(updatedPortfolio));
  };
  
  const shareOnTwitter = () => {
    const text = "Check out my AI-generated photoshoot! Created with #AIDigitalDSLR";
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };
  
  const shareOnFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`;
    window.open(url, '_blank');
  };
  
  const copyToClipboard = (image: string, lensType: string) => {
    // In a real app, we would copy the image URL or base64 data
    // For now, we'll just show an alert
    alert('Image link copied to clipboard!');
  };

  if (!generatedImages || generatedImages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white p-4">
        <h2 className="text-2xl font-bold">No Images Were Generated</h2>
        <button onClick={onReset} className="mt-4 gradient-button">
          Try Again
        </button>
      </div>
    );
  }
  
  const selectedImage = generatedImages[selectedImageIndex];
  const selectedLens = LENS_TYPES[selectedImageIndex % LENS_TYPES.length];

  return (
    <>
      <div className="w-full h-full flex flex-col bg-gray-900 text-white">
        {/* Header with Portfolio button */}
        <header className="shrink-0 p-4 bg-gray-900 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-bold gradient-text">Your Photoshoot</h2>
          <div className="flex space-x-2">
            <button 
              onClick={toggleGridView}
              className="flex items-center space-x-1 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors"
            >
              <GridViewIcon />
              <span>{isGridView ? 'Single View' : 'Grid View'}</span>
            </button>
            <button 
              onClick={togglePortfolio}
              className="flex items-center space-x-1 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors"
            >
              <PortfolioIcon />
              <span>Portfolio</span>
            </button>
          </div>
        </header>
        
        {showPortfolio ? (
          // Portfolio View
          <div className="flex-1 overflow-y-auto p-4">
            <h3 className="text-lg font-semibold mb-4">Your Portfolio ({portfolio.length} items)</h3>
            {portfolio.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <PortfolioIcon />
                <p className="mt-2">Your portfolio is empty</p>
                <p className="text-sm mt-1">Save your favorite photos to see them here</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                {portfolio.map((item) => (
                  <div key={item.id} className="relative group">
                    <img 
                      src={item.image} 
                      alt={`Portfolio item - ${item.lensType}`} 
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <button 
                        onClick={() => removeFromPortfolio(item.id)}
                        className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-full text-sm"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-xs">
                      {item.lensType}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : isGridView ? (
          // Grid View
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {generatedImages.map((image, index) => {
                const lensType = LENS_TYPES[index % LENS_TYPES.length];
                return (
                  <div 
                    key={index} 
                    className="bg-gray-800 rounded-xl overflow-hidden cursor-pointer transform transition-transform hover:scale-105"
                    onClick={() => {
                      setSelectedImageIndex(index);
                      setIsGridView(false);
                    }}
                  >
                    <div className="p-2 bg-gray-900 text-center">
                      <span className="text-sm font-semibold text-purple-300">{lensType}</span>
                    </div>
                    <div className="aspect-square">
                      <img 
                        src={image} 
                        alt={`Generated photo - ${lensType}`} 
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-2 flex justify-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          saveToPortfolio(image, lensType);
                        }}
                        className={`text-xs px-3 py-1 rounded-full ${
                          savedToPortfolio 
                            ? 'bg-green-500 text-white' 
                            : 'bg-gray-700 hover:bg-gray-600 text-white'
                        }`}
                      >
                        {savedToPortfolio ? 'Saved!' : 'Save'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex justify-center">
              <button
                onClick={onReset}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-full"
              >
                Create Another
              </button>
            </div>
          </div>
        ) : (
          // Main Image Viewer
          <>
            <main 
              ref={mainImageRef}
              className="flex-1 flex p-2 items-center justify-center overflow-hidden relative group cursor-pointer"
              onClick={openFullScreen}
            >
              {/* Navigation Arrows */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigateImage('prev');
                }}
                className="absolute left-4 z-10 p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                aria-label="Previous image"
              >
                <LeftArrowIcon />
              </button>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigateImage('next');
                }}
                className="absolute right-4 z-10 p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                aria-label="Next image"
              >
                <RightArrowIcon />
              </button>
              
              <img 
                key={selectedImage}
                src={selectedImage} 
                alt={`AI Generated photo - ${selectedLens}`} 
                className="animate-fade-in max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <FullscreenIcon />
              </div>
            </main>

            {/* Bottom Panel: Thumbnails and Actions */}
            <aside className="shrink-0 bg-gray-900/50 p-4 border-t border-gray-700">
                {/* Lens Type Display */}
                <div className="text-center mb-4">
                  <p className="text-lg font-semibold text-purple-300">{selectedLens}</p>
                </div>

                {/* Thumbnails */}
                <div className="flex justify-center gap-3 overflow-x-auto pb-2">
                {generatedImages.map((image, index) => (
                    <button 
                    key={index} 
                    onClick={(e) => { e.stopPropagation(); setSelectedImageIndex(index); }} 
                    className="group w-20 h-20 shrink-0 rounded-lg overflow-hidden relative text-left focus:outline-none focus:ring-2 focus:ring-purple-500"
                    aria-label={`View image ${index + 1}`}
                    >
                    <img 
                        src={image} 
                        alt={`Variation ${index + 1}`} 
                        className={`w-full h-full object-cover transition-transform transform group-hover:scale-105 ${selectedImageIndex === index ? 'border-2 border-purple-500' : 'border-2 border-transparent'}`} 
                    />
                     <div className="absolute bottom-0 left-0 w-full p-1 bg-gradient-to-t from-black/80 to-transparent">
                        <p className={`text-xs font-semibold truncate ${selectedImageIndex === index ? 'text-purple-300' : 'text-white'}`}>
                            {LENS_TYPES[index % LENS_TYPES.length]}
                        </p>
                    </div>
                    </button>
                ))}
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex flex-col gap-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveToPortfolio(selectedImage, selectedLens)}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-full shadow-lg transition-all transform hover:scale-105 ${
                          savedToPortfolio 
                            ? 'bg-green-500 text-white' 
                            : 'bg-gray-700 hover:bg-gray-600 text-white'
                        }`}
                      >
                        <SaveIcon />
                        <span>{savedToPortfolio ? 'Saved!' : 'Save'}</span>
                      </button>
                      <button
                        onClick={toggleShareOptions}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-all transform hover:scale-105"
                      >
                        <ShareIcon />
                        <span>Share</span>
                      </button>
                    </div>
                    
                    {/* Share Options */}
                    {showShareOptions && (
                      <div className="flex gap-2 p-2 bg-gray-800 rounded-lg">
                        <button 
                          onClick={shareOnTwitter}
                          className="flex-1 flex flex-col items-center justify-center p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        >
                          <TwitterIcon />
                          <span className="text-xs mt-1">Twitter</span>
                        </button>
                        <button 
                          onClick={shareOnFacebook}
                          className="flex-1 flex flex-col items-center justify-center p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        >
                          <FacebookIcon />
                          <span className="text-xs mt-1">Facebook</span>
                        </button>
                        <button 
                          onClick={() => copyToClipboard(selectedImage, selectedLens)}
                          className="flex-1 flex flex-col items-center justify-center p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                          <span className="text-xs mt-1">Copy</span>
                        </button>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <a
                        href={selectedImage}
                        download={`ai-dslr-${selectedLens.replace(' ', '-')}.png`}
                        className="flex-1 text-center px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-full shadow-lg transition-all transform hover:scale-105"
                      >
                        Download
                      </a>
                      <button
                          onClick={onReset}
                          className="flex-1 px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-full shadow-lg transition-all transform hover:scale-105"
                      >
                          Create Another
                      </button>
                    </div>
                </div>
            </aside>
          </>
        )}
      </div>

      {isFullScreen && (
        <div className="fullscreen-modal" onClick={closeFullScreen}>
           <button
            className="absolute top-4 right-4 text-white z-50 bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
            onClick={(e) => { e.stopPropagation(); closeFullScreen(); }}
            aria-label="Close fullscreen"
          >
            <CloseIcon />
          </button>
          
          {/* Fullscreen Navigation Arrows */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigateImage('prev');
            }}
            className="absolute left-4 z-50 p-3 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
            aria-label="Previous image"
          >
            <LeftArrowIcon />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigateImage('next');
            }}
            className="absolute right-4 z-50 p-3 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
            aria-label="Next image"
          >
            <RightArrowIcon />
          </button>
          
          <div className="absolute bottom-4 left-0 right-0 z-50 flex justify-center">
            <div className="bg-black/50 rounded-full px-4 py-2">
              <span className="text-white font-semibold">{selectedLens}</span>
            </div>
          </div>
          
          <img
            ref={fullscreenImageRef}
            src={selectedImage}
            alt={`Fullscreen - ${selectedLens}`}
            className="max-w-[95vw] max-h-[95vh] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking the image
          />
        </div>
      )}
    </>
  );
};

export default ResultView;