'use client';

import ExperienceLogo from '../ui/ExperienceLogo';

export default function UBCHeartLungExperience() {
  return (
    <div className="relative h-[300px] w-full overflow-hidden bg-gradient-to-br from-red-900 to-purple-900">
      <ExperienceLogo 
        src="/assets/logos/ubc-heart-lung-placeholder.png" 
        alt="UBC Heart & Lung Research Logo" 
      />
      
      {/* Animated gradient background - no Three.js */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-red-400 to-purple-400" />
      </div>
      
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center">
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">
          UBC Heart & Lung Research
        </h1>
        <p className="mt-2 text-lg text-gray-200 drop-shadow-lg">
          Research Intern
        </p>
        <p className="mt-2 text-sm text-gray-300 max-w-[300px] mx-auto drop-shadow-lg">
          Drug-Target Knowledge Graphs for Rare Diseases
        </p>
      </div>
    </div>
  );
}