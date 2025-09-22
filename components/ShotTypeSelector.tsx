import React from "react";
import { ShotType } from "../types";

interface ShotTypeSelectorProps {
  selectedShotTypes: ShotType[];
  onShotTypeChange: (shotTypes: ShotType[]) => void;
  onContinue: () => void;
}

const ShotTypeSelector: React.FC<ShotTypeSelectorProps> = ({
  selectedShotTypes,
  onShotTypeChange,
  onContinue,
}) => {
  const shotTypes = [
    {
      type: ShotType.CLOSEUP,
      name: "Close-up Portrait",
      description: "Tight framing focusing on face and shoulders with shallow depth of field",
      icon: "👤",
      details: "Perfect for professional headshots and facial detail capture"
    },
    {
      type: ShotType.MEDIUM,
      name: "Medium Shot",
      description: "Framing from chest or waist up, natural scene interaction",
      icon: "🧍",
      details: "Ideal for showcasing outfit details and natural poses"
    },
    {
      type: ShotType.ENVIRONMENTAL,
      name: "Environmental Shot",
      description: "Knees-up framing showing subject in full scene context",
      icon: "🌍",
      details: "Best for showing the complete scene and subject relationship"
    }
  ];

  const handleShotTypeToggle = (shotType: ShotType) => {
    if (selectedShotTypes.includes(shotType)) {
      // Remove if already selected
      onShotTypeChange(selectedShotTypes.filter(type => type !== shotType));
    } else {
      // Add if not selected
      onShotTypeChange([...selectedShotTypes, shotType]);
    }
  };

  const handleSelectAll = () => {
    if (selectedShotTypes.length === shotTypes.length) {
      // Deselect all
      onShotTypeChange([]);
    } else {
      // Select all
      onShotTypeChange(shotTypes.map(shot => shot.type));
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Choose Shot Types</h2>
        <p className="text-gray-400">
          Select the types of shots you want for your AI-generated photoshoot
        </p>
      </div>

      <div className="flex-grow px-6 pb-6 overflow-y-auto">
        {/* Select All Button */}
        <div className="mb-4">
          <button
            onClick={handleSelectAll}
            className={`w-full p-3 rounded-lg border-2 transition-all duration-200 ${
              selectedShotTypes.length === shotTypes.length
                ? "border-purple-500 bg-purple-900 bg-opacity-30 text-purple-300"
                : "border-gray-600 bg-gray-800 bg-opacity-50 text-gray-300 hover:border-gray-500"
            }`}
          >
            {selectedShotTypes.length === shotTypes.length ? "Deselect All" : "Select All Shots"}
          </button>
        </div>

        <div className="space-y-4">
          {shotTypes.map((shot) => (
            <div
              key={shot.type}
              className={`relative p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                selectedShotTypes.includes(shot.type)
                  ? "border-purple-500 bg-purple-900 bg-opacity-30"
                  : "border-gray-600 bg-gray-800 bg-opacity-50 hover:border-gray-500"
              }`}
              onClick={() => handleShotTypeToggle(shot.type)}
            >
              <div className="flex items-start space-x-4">
                <div className="text-3xl">{shot.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-white">
                      {shot.name}
                    </h3>
                    <span className="text-sm text-purple-400 font-mono">
                      {shot.type}
                    </span>
                  </div>
                  <p className="text-gray-300 text-sm mb-2">
                    {shot.description}
                  </p>
                  <p className="text-gray-500 text-xs">
                    {shot.details}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <div
                    className={`w-6 h-6 border-2 ${
                      selectedShotTypes.includes(shot.type)
                        ? "border-purple-500 bg-purple-500"
                        : "border-gray-500"
                    }`}
                  >
                    {selectedShotTypes.includes(shot.type) && (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="px-6 pb-6">
        <div className="mb-3 text-center">
          <p className="text-gray-400 text-sm">
            {selectedShotTypes.length === 0
              ? "Select at least one shot type to continue"
              : selectedShotTypes.length === 1
                ? `1 shot type selected`
                : `${selectedShotTypes.length} shot types selected`
            }
          </p>
        </div>
        <button
          onClick={onContinue}
          disabled={selectedShotTypes.length === 0}
          className={`w-full py-3 text-lg font-semibold transition-all duration-200 ${
            selectedShotTypes.length === 0
              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
              : "gradient-button hover:scale-105"
          }`}
        >
          {selectedShotTypes.length === 0
            ? "Select shots to continue"
            : selectedShotTypes.length === 1
              ? `Generate ${shotTypes.find(s => s.type === selectedShotTypes[0])?.name}`
              : `Generate ${selectedShotTypes.length} Shot Types`
          }
        </button>
      </div>
    </div>
  );
};

export default ShotTypeSelector;