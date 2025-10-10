'use client';

import { Canvas } from '@react-three/fiber';
import { Suspense } from 'react';
import { OrbitControls, Float } from '@react-three/drei';
import ExperienceLogo from '../ui/ExperienceLogo';

// TODO: Add 3D model component here when available
function PlaceholderModel() {
  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      {/* @ts-ignore */}
      <mesh>
        {/* @ts-ignore */}
        <boxGeometry args={[2, 2, 2]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#A3C1AD" wireframe />
      </mesh>
    </Float>
  );
}

export default function CambridgeExperience() {
  return (
    <div className="relative h-[300px] w-full overflow-hidden bg-gradient-to-br from-blue-900 to-green-900">
      {/* TODO: Replace with Cambridge logo */}
      <ExperienceLogo 
        src="/assets/logos/cambridge-placeholder.png" 
        alt="University of Cambridge Logo" 
      />
      
      <Canvas>
        <Suspense fallback={null}>
          {/* @ts-ignore */}
          <ambientLight intensity={0.5} />
          {/* @ts-ignore */}
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <OrbitControls enableZoom={false} />
          <PlaceholderModel />
        </Suspense>
      </Canvas>
      
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-center">
        <h1 className="text-3xl font-bold text-white drop-shadow-lg">
          University of Cambridge
        </h1>
        <p className="mt-2 text-lg text-gray-200 drop-shadow-lg">
          Research Intern
        </p>
        <p className="mt-2 text-sm text-gray-300 max-w-[300px] mx-auto drop-shadow-lg">
          GNN Pipeline for Biochemical Network Analysis
        </p>
      </div>
    </div>
  );
}