import React, { useState, useEffect } from "react";
import { generateEditedImage } from "../services/geminiService";

interface CompareViewProps {
  sceneImage: string;
  userImage: string;
  apiProvider: "gemini" | "seedream";
  onBack: () => void;
  onReset: () => void;
}

const OUTFIT_STYLES = ["Casual", "Formal", "Artistic"];

const CompareView: React.FC<CompareViewProps> = ({
  sceneImage,
  userImage,
  apiProvider,
  onBack,
  onReset,
}) => {
  const [generatedSets, setGeneratedSets] = useState<{
    [key: string]: string[] | null;
  }>({});
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
  const [errors, setErrors] = useState<{ [key: string]: string | null }>({});
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  useEffect(() => {
    // Generate images for all styles when component mounts
    generateForAllStyles();
  }, []);

  const generateForAllStyles = async () => {
    // Set all styles as loading
    const loadingState = {};
    OUTFIT_STYLES.forEach((style) => {
      loadingState[style] = true;
      setErrors((prev) => ({ ...prev, [style]: null }));
    });
    setLoading(loadingState);

    // Generate images for each style
    for (const style of OUTFIT_STYLES) {
      try {
        const images = await generateEditedImage(
          sceneImage,
          userImage,
          style,
          apiProvider
        );
        setGeneratedSets((prev) => ({ ...prev, [style]: images }));
      } catch (error) {
        console.error(`Error generating images for ${style}:`, error);
        setErrors((prev) => ({
          ...prev,
          [style]:
            error instanceof Error
              ? error.message
              : "An unknown error occurred",
        }));
        setGeneratedSets((prev) => ({ ...prev, [style]: null }));
      } finally {
        setLoading((prev) => ({ ...prev, [style]: false }));
      }
    }
  };

  const generateForStyle = async (style: string) => {
    setLoading((prev) => ({ ...prev, [style]: true }));
    setErrors((prev) => ({ ...prev, [style]: null }));

    try {
      const images = await generateEditedImage(
        sceneImage,
        userImage,
        style,
        apiProvider
      );
      setGeneratedSets((prev) => ({ ...prev, [style]: images }));
    } catch (error) {
      console.error(`Error generating images for ${style}:`, error);
      setErrors((prev) => ({
        ...prev,
        [style]:
          error instanceof Error ? error.message : "An unknown error occurred",
      }));
      setGeneratedSets((prev) => ({ ...prev, [style]: null }));
    } finally {
      setLoading((prev) => ({ ...prev, [style]: false }));
    }
  };

  const selectStyle = (style: string) => {
    setSelectedStyle(style === selectedStyle ? null : style);
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-900 text-white">
      {/* Header */}
      <header className="shrink-0 p-4 bg-gray-900 border-b border-gray-700 flex justify-between items-center">
        <button
          onClick={onBack}
          className="flex items-center space-x-1 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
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
          <span>Back</span>
        </button>
        <h2 className="text-xl font-bold gradient-text">Compare Styles</h2>
        <button
          onClick={onReset}
          className="flex items-center space-x-1 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span>Reset</span>
        </button>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-gray-400 text-center mb-6">
          Compare different outfit styles side-by-side. Click on a style to view
          all generated images.
        </p>

        {/* Style Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {OUTFIT_STYLES.map((style) => (
            <div
              key={style}
              className={`rounded-xl p-4 cursor-pointer transition-all ${
                selectedStyle === style
                  ? "bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-2 border-purple-500"
                  : "bg-gray-800 hover:bg-gray-700 border-2 border-transparent"
              }`}
              onClick={() => selectStyle(style)}
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">{style}</h3>
                {loading[style] && (
                  <div className="w-5 h-5 border-2 border-dashed rounded-full animate-spin border-purple-500"></div>
                )}
              </div>

              {errors[style] ? (
                <div className="mt-2 text-red-400 text-sm">
                  <p>Error: {errors[style]}</p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      generateForStyle(style);
                    }}
                    className="mt-1 text-xs underline"
                  >
                    Try Again
                  </button>
                </div>
              ) : generatedSets[style] ? (
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {generatedSets[style].slice(0, 3).map((img, idx) => (
                    <div
                      key={idx}
                      className="aspect-square rounded overflow-hidden"
                    >
                      <img
                        src={img}
                        alt={`${style} variation ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-2 h-24 flex items-center justify-center text-gray-500">
                  {loading[style] ? "Generating..." : "Not generated"}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Selected Style Detail View */}
        {selectedStyle && generatedSets[selectedStyle] && (
          <div className="mt-6">
            <h3 className="text-lg font-bold mb-4 text-center">
              {selectedStyle} Style Results
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {generatedSets[selectedStyle].map((img, idx) => {
                const lensTypes = [
                  "85mm Telephoto",
                  "50mm Medium",
                  "35mm Wide",
                ];
                return (
                  <div
                    key={idx}
                    className="bg-gray-800 rounded-xl overflow-hidden"
                  >
                    <div className="p-2 bg-gray-900 text-center">
                      <span className="text-sm font-semibold text-purple-300">
                        {lensTypes[idx]}
                      </span>
                    </div>
                    <div className="aspect-square">
                      <img
                        src={img}
                        alt={`${selectedStyle} ${lensTypes[idx]}`}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="p-2 flex justify-center">
                      <a
                        href={img}
                        download={`ai-dslr-${selectedStyle}-${lensTypes[
                          idx
                        ].replace(" ", "-")}.png`}
                        className="text-xs px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded-full"
                      >
                        Download
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Regenerate All Button */}
        <div className="mt-6 flex justify-center">
          <button
            onClick={generateForAllStyles}
            disabled={Object.values(loading).some((l) => l)}
            className={`px-6 py-3 rounded-full font-bold transition-all ${
              Object.values(loading).some((l) => l)
                ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                : "gradient-button hover:scale-105"
            }`}
          >
            {Object.values(loading).some((l) => l)
              ? "Regenerating..."
              : "Regenerate All Styles"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompareView;
