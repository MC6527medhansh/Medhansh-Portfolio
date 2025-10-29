'use client';

import ExperienceLogo from '../ui/ExperienceLogo';

export default function UBCHeartLungExperience() {
  return (
    <div 
      className="relative h-[300px] w-full overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: "url('/assets/images/HLI.webp')",
        backgroundColor: '#1a2332', // Fallback color
      }}
    >
      {/* <ExperienceLogo
        src="/assets/logos/ubc-heart-lung-placeholder.png"
        alt="UBC Heart & Lung Research Logo"
        size={50}
      /> */}
      
      {/* Optional: Add a subtle overlay for better text readability */}
      <div className="absolute inset-0 bg-black opacity-20" />
      
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center">
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">
          UBC Heart & Lung Research
        </h1>
        <p className="mt-2 text-lg text-gray-200 drop-shadow-lg">
          ML Research Assistant
        </p>
        <p className="mt-2 text-sm text-gray-300 max-w-[300px] mx-auto drop-shadow-lg">
          Drug Repurposing Pipeline for Rare Diseases
        </p>
      </div>
    </div>
  );
}