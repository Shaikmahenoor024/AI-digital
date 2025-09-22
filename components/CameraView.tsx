import React, { useRef, useEffect, useCallback, useState } from 'react';

interface CameraViewProps {
  onSceneCapture: (base64: string) => void;
  userImagePreview: string | null;
  title: string;
}

const ShutterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const CameraView: React.FC<CameraViewProps> = ({ onSceneCapture, userImagePreview, title }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoTrackRef = useRef<MediaStreamTrack | null>(null);

  const [isZoomSupported, setIsZoomSupported] = useState<boolean>(false);
  const [zoomValue, setZoomValue] = useState<number>(1);
  const [zoomMin, setZoomMin] = useState<number>(1);
  const [zoomMax, setZoomMax] = useState<number>(2);

  useEffect(() => {
    let stream: MediaStream | null = null;
    
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        const track = stream.getVideoTracks()[0];
        if (track) {
            videoTrackRef.current = track;
            const capabilities = track.getCapabilities();
            // @ts-ignore - zoom is a valid capability but might not be in all TS defs
            if (capabilities.zoom) {
                // @ts-ignore
                const { min, max } = capabilities.zoom;
                setIsZoomSupported(true);
                setZoomMin(min);
                setZoomMax(max);
                // @ts-ignore
                setZoomValue(track.getSettings().zoom || 1);
            }
        }

      } catch (err) {
        console.error("Error accessing camera: ", err);
        alert("Could not access the camera. Please ensure you have given permission and are not using it in another app.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onSceneCapture(dataUrl);
      }
    }
  }, [onSceneCapture]);

  const handleZoomChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const newZoom = parseFloat(event.target.value);
    setZoomValue(newZoom);
    if (videoTrackRef.current) {
        // @ts-ignore
        videoTrackRef.current.applyConstraints({ advanced: [{ zoom: newZoom }] });
    }
  }, []);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-black">
      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
      <canvas ref={canvasRef} className="hidden" />
      
      <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/60 to-transparent">
        <h2 className="text-lg font-semibold text-white text-center">
          {title}
        </h2>
      </div>

      <div className="absolute bottom-0 left-0 w-full p-4 flex flex-col justify-center items-center bg-gradient-to-t from-black/60 to-transparent">
          <>
            {isZoomSupported && (
              <div className="w-full max-w-xs px-4 mb-4">
                <input
                  type="range"
                  min={zoomMin}
                  max={zoomMax}
                  step="0.1"
                  value={zoomValue}
                  onChange={handleZoomChange}
                  className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                  aria-label="Zoom control"
                />
              </div>
            )}
            <div className="w-full flex justify-center items-center">
              {userImagePreview && (
                <div className="absolute left-4 bottom-4 flex flex-col items-center">
                  <span className="text-xs text-white mb-1 bg-black/50 px-2 py-1 rounded">Your Portrait</span>
                  <img src={userImagePreview} alt="User Preview" className="thumbnail-preview" />
                </div>
              )}
              <button
                onClick={handleCapture}
                className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl border-4 border-gray-300 transition-transform transform hover:scale-110 active:scale-95"
                aria-label="Capture photo"
              >
               <div className="w-16 h-16 bg-white rounded-full border-2 border-black flex items-center justify-center">
                  <ShutterIcon />
               </div>
              </button>
            </div>
          </>
      </div>
    </div>
  );
};

export default CameraView;