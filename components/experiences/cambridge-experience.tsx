'use client';

import ExperienceLogo from '../ui/ExperienceLogo';

export default function CambridgeExperience() {
  return (
    <div 
      className="relative h-[300px] w-full overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: "url('/assets/images/ecoli.webp')",
        backgroundColor: '#1a3a1a', // Fallback color
      }}
    >
      {/* <ExperienceLogo
        src="/assets/logos/cambridge-placeholder.png"
        alt="Cambridge Logo"
        size={50}
      />
       */}
      {/* Optional: Add a subtle overlay for better text readability */}
      <div className="absolute inset-0 bg-black opacity-30" />
      
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center">
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">
          University of Cambridge
        </h1>
        <p className="mt-2 text-lg text-gray-200 drop-shadow-lg">
          ML Research Assistant
        </p>
        <p className="mt-2 text-sm text-gray-300 max-w-[300px] mx-auto drop-shadow-lg">
          GNN for Metabolic Model Quality Assessment
        </p>
      </div>
    </div>
  );
}