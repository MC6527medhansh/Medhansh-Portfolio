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
        <torusKnotGeometry args={[1, 0.3, 100, 16]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#E74C3C" />
      </mesh>
    </Float>
  );
}

export default function UBCHeartLungExperience() {
  return (
    <div className="relative h-[300px] w-full overflow-hidden bg-gradient-to-br from-red-900 to-purple-900">
      {/* TODO: Replace with UBC Heart & Lung Research logo */}
      <ExperienceLogo 
        src="/assets/logos/ubc-heart-lung-placeholder.png" 
        alt="UBC Heart & Lung Research Logo" 
      />
      
      <Canvas>
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <OrbitControls enableZoom={false} />
          <PlaceholderModel />
        </Suspense>
      </Canvas>
      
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