import React, { useState, useCallback, useEffect } from "react";
import { AppStep, ShotType } from "./types";
import Header from "./components/Header";
import ImageUploader from "./components/ImageUploader";
import CameraView from "./components/CameraView";
import ResultView from "./components/ResultView";
import Loader from "./components/Loader";
import ChooseSceneSource from "./components/ChooseSceneSource";
import ChooseOutfitStyle from "./components/ChooseOutfitStyle";
import ChooseApiProvider from "./components/ChooseApiProvider";
import CompareView from "./components/CompareView";
import ShotTypeSelector from "./components/ShotTypeSelector";
import { generateEditedImage } from "./services/geminiService";

export const OUTFIT_STYLES = [
  "Casual",
  "Formal",
  "Artistic",
  "Upload Custom",
  "Use Camera",
];

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD_USER_IMAGE);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [sceneImage, setSceneImage] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [outfitStyle, setOutfitStyle] = useState<string>(OUTFIT_STYLES[0]);
  const [customOutfitImage, setCustomOutfitImage] = useState<string | null>(
    null
  );
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [apiProvider, setApiProvider] = useState<"gemini" | "seedream">(
    "seedream"
  );
  const [selectedShotTypes, setSelectedShotTypes] = useState<ShotType[]>([
    ShotType.MEDIUM
  ]);

  // Test to see if component is rendering
  console.log("App component is rendering");

  const handleUserImageUpload = (imageBase64: string) => {
    setUserImage(imageBase64);
    setStep(AppStep.CHOOSE_API_PROVIDER);
  };

  const handleApiProviderSelected = () => {
    setStep(AppStep.CHOOSE_OUTFIT_STYLE);
  };

  const handleOutfitSelected = () => {
    if (outfitStyle === "Upload Custom") {
      setStep(AppStep.UPLOAD_CUSTOM_OUTFIT);
    } else if (outfitStyle === "Use Camera") {
      setStep(AppStep.TAKE_PHOTO_OUTFIT);
    } else {
      setStep(AppStep.CHOOSE_SCENE_SOURCE);
    }
  };

  const handleCustomOutfitUpload = (imageBase64: string) => {
    setCustomOutfitImage(imageBase64);
    setStep(AppStep.CHOOSE_SCENE_SOURCE);
  };

  const handleCustomOutfitCapture = (imageBase64: string) => {
    setCustomOutfitImage(imageBase64);
    setStep(AppStep.CHOOSE_SCENE_SOURCE);
  };

  const handleSceneSelected = (imageBase64: string) => {
    setSceneImage(imageBase64);
    setStep(AppStep.CHOOSE_SHOT_TYPE);
  };

  const handleShotTypeSelected = () => {
    setStep(AppStep.GENERATING);
  };

  const handleGenerate = useCallback(async () => {
    if (!userImage || !sceneImage) {
      setError("User image or scene image is missing.");
      setStep(AppStep.ERROR);
      return;
    }
    setError(null);
    try {
      // Use custom outfit image if available and "Upload Custom" is selected
      const effectiveOutfitStyle =
        outfitStyle === "Upload Custom" && customOutfitImage
          ? customOutfitImage
          : outfitStyle;

      const results = await generateEditedImage(
        sceneImage,
        userImage,
        effectiveOutfitStyle,
        apiProvider,
        selectedShotTypes
      );
      if (results && results.length > 0) {
        setGeneratedImages(results);
        setStep(compareMode ? AppStep.COMPARE_MODE : AppStep.SHOW_RESULT);
      } else {
        throw new Error("The AI model did not return any images.");
      }
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : "An unknown error occurred."
      );
      setStep(AppStep.ERROR);
    }
  }, [
    userImage,
    sceneImage,
    outfitStyle,
    customOutfitImage,
    compareMode,
    apiProvider,
    selectedShotTypes,
  ]);

  useEffect(() => {
    if (step === AppStep.GENERATING) {
      handleGenerate();
    }
  }, [step, handleGenerate]);

  const handleReset = () => {
    setUserImage(null);
    setSceneImage(null);
    setGeneratedImages(null);
    setCustomOutfitImage(null);
    setError(null);
    setStep(AppStep.UPLOAD_USER_IMAGE);
    setCompareMode(false);
    setApiProvider("seedream");
    setSelectedShotTypes([ShotType.MEDIUM]);
  };

  const handleBack = () => {
    if (step === AppStep.CHOOSE_API_PROVIDER) {
      setStep(AppStep.UPLOAD_USER_IMAGE);
    } else if (step === AppStep.CHOOSE_OUTFIT_STYLE) {
      setStep(AppStep.CHOOSE_API_PROVIDER);
    } else if (
      step === AppStep.UPLOAD_CUSTOM_OUTFIT ||
      step === AppStep.TAKE_PHOTO_OUTFIT
    ) {
      setStep(AppStep.CHOOSE_OUTFIT_STYLE);
    } else if (step === AppStep.CHOOSE_SCENE_SOURCE) {
      // Check if we came from custom outfit or regular outfit selection
      if (outfitStyle === "Upload Custom" || outfitStyle === "Use Camera") {
        setStep(
          outfitStyle === "Upload Custom"
            ? AppStep.UPLOAD_CUSTOM_OUTFIT
            : AppStep.TAKE_PHOTO_OUTFIT
        );
      } else {
        setStep(AppStep.CHOOSE_OUTFIT_STYLE);
      }
    } else if (
      step === AppStep.TAKE_PHOTO_SCENE ||
      step === AppStep.UPLOAD_SCENE
    ) {
      setStep(AppStep.CHOOSE_SCENE_SOURCE);
    } else if (step === AppStep.CHOOSE_SHOT_TYPE) {
      setStep(AppStep.CHOOSE_SCENE_SOURCE);
    } else if (step === AppStep.SHOW_RESULT || step === AppStep.COMPARE_MODE) {
      setStep(AppStep.CHOOSE_SHOT_TYPE);
    }
  };

  const getStepProgress = () => {
    switch (step) {
      case AppStep.UPLOAD_USER_IMAGE:
        return 0;
      case AppStep.CHOOSE_API_PROVIDER:
        return 15;
      case AppStep.CHOOSE_OUTFIT_STYLE:
        return 30;
      case AppStep.UPLOAD_CUSTOM_OUTFIT:
        return 40;
      case AppStep.TAKE_PHOTO_OUTFIT:
        return 40;
      case AppStep.CHOOSE_SCENE_SOURCE:
        return 50;
      case AppStep.TAKE_PHOTO_SCENE:
        return 65;
      case AppStep.UPLOAD_SCENE:
        return 65;
      case AppStep.CHOOSE_SHOT_TYPE:
        return 80;
      case AppStep.GENERATING:
        return 90;
      case AppStep.SHOW_RESULT:
        return 100;
      case AppStep.COMPARE_MODE:
        return 100;
      default:
        return 0;
    }
  };

  const renderStep = () => {
    // The `key` prop on the outer div ensures the animation triggers on step change
    switch (step) {
      case AppStep.UPLOAD_USER_IMAGE:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ImageUploader
              onImageUpload={handleUserImageUpload}
              title="Step 1: Upload Portrait"
              description="Upload a clear photo of yourself. This will be placed into the scene you provide next."
            />
          </div>
        );

      case AppStep.CHOOSE_API_PROVIDER:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ChooseApiProvider
              selectedProvider={apiProvider}
              onProviderChange={setApiProvider}
              onContinue={handleApiProviderSelected}
            />
          </div>
        );

      case AppStep.CHOOSE_OUTFIT_STYLE:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ChooseOutfitStyle
              selectedStyle={outfitStyle}
              onStyleChange={setOutfitStyle}
              onContinue={handleOutfitSelected}
              onUseCamera={() => {
                setOutfitStyle('Use Camera');
                setStep(AppStep.TAKE_PHOTO_OUTFIT);
              }}
              onUploadCustom={() => {
                setOutfitStyle('Upload Custom');
                setStep(AppStep.UPLOAD_CUSTOM_OUTFIT);
              }}
            />
            <div className="px-6 pb-6">
              <div className="flex items-center justify-center mb-4">
                <label className="flex items-center cursor-pointer">
                  <div className="relative">
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={compareMode}
                      onChange={() => setCompareMode(!compareMode)}
                    />
                    <div
                      className={`block w-14 h-8 rounded-full ${
                        compareMode ? "bg-purple-600" : "bg-gray-600"
                      }`}
                    ></div>
                    <div
                      className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${
                        compareMode ? "transform translate-x-6" : ""
                      }`}
                    ></div>
                  </div>
                  <div className="ml-3 text-gray-300 font-medium">
                    Compare All Styles
                  </div>
                </label>
              </div>
              <p className="text-gray-500 text-sm text-center">
                {compareMode
                  ? "Generate and compare images with all outfit styles"
                  : "Toggle on to generate images with all styles for comparison"}
              </p>
            </div>
          </div>
        );

      case AppStep.UPLOAD_CUSTOM_OUTFIT:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ImageUploader
              onImageUpload={handleCustomOutfitUpload}
              title="Step 3: Upload Custom Outfit"
              description="Upload a photo of the outfit you want to wear in your AI-generated photoshoot."
            />
          </div>
        );

      case AppStep.TAKE_PHOTO_OUTFIT:
        return (
          <div key={step} className="animate-fade-in h-full">
            <CameraView
              onSceneCapture={handleCustomOutfitCapture}
              userImagePreview={userImage}
              title="Step 3: Capture Outfit Photo"
            />
          </div>
        );

      case AppStep.CHOOSE_SCENE_SOURCE:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ChooseSceneSource
              onSelectCamera={() => setStep(AppStep.TAKE_PHOTO_SCENE)}
              onSelectUpload={() => setStep(AppStep.UPLOAD_SCENE)}
            />
          </div>
        );

      case AppStep.TAKE_PHOTO_SCENE:
        return (
          <div key={step} className="animate-fade-in h-full">
            <CameraView
              onSceneCapture={handleSceneSelected}
              userImagePreview={userImage}
              title="Step 3: Capture a Scene"
            />
          </div>
        );

      case AppStep.UPLOAD_SCENE:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ImageUploader
              onImageUpload={handleSceneSelected}
              title="Step 3: Upload a Scene"
              description="Upload a photo for the background. The AI will place your portrait into this scene."
            />
          </div>
        );

      case AppStep.CHOOSE_SHOT_TYPE:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ShotTypeSelector
              selectedShotTypes={selectedShotTypes}
              onShotTypeChange={setSelectedShotTypes}
              onContinue={handleShotTypeSelected}
            />
          </div>
        );

      case AppStep.GENERATING:
        return (
          <div key={step} className="animate-fade-in h-full">
            <Loader />
          </div>
        );

      case AppStep.SHOW_RESULT:
        return (
          <div key={step} className="animate-fade-in h-full">
            <ResultView
              generatedImages={generatedImages}
              onReset={handleReset}
            />
          </div>
        );

      case AppStep.COMPARE_MODE:
        return (
          <div key={step} className="animate-fade-in h-full">
            <CompareView
              sceneImage={sceneImage}
              userImage={userImage}
              apiProvider={apiProvider}
              onBack={() => setStep(AppStep.CHOOSE_SCENE_SOURCE)}
              onReset={handleReset}
            />
          </div>
        );

      case AppStep.ERROR:
        return (
          <div
            key={step}
            className="animate-fade-in flex flex-col items-center justify-center h-full text-center text-white p-4"
          >
            <h2 className="text-2xl font-bold text-red-500 mb-4">
              An Error Occurred
            </h2>
            <p className="bg-red-900 bg-opacity-50 p-4 rounded-lg mb-6">
              {error}
            </p>
            <button onClick={handleReset} className="gradient-button">
              Try Again
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Test element to check if app is rendering */}
      <div className="phone-frame">
        <Header />
        {/* Progress Bar */}
        <div className="w-full px-6 pt-4">
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${getStepProgress()}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>Start</span>
            <span>Finish</span>
          </div>
        </div>
        <main className="flex-grow flex flex-col relative overflow-hidden">
          {/* Back Button */}
          {step !== AppStep.UPLOAD_USER_IMAGE &&
            step !== AppStep.SHOW_RESULT &&
            step !== AppStep.ERROR &&
            step !== AppStep.COMPARE_MODE && (
              <button
                onClick={handleBack}
                className="back-button"
                aria-label="Go back"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
            )}
          {renderStep()}
        </main>
      </div>
    </div>
  );
};

export default App;
