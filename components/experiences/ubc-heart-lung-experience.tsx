'use client';
import { useRef } from "react";
import { Canvas, useFrame, extend } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import ExperienceLogo from "../ui/ExperienceLogo";

extend({
  Mesh: THREE.Mesh,
  TorusKnotGeometry: THREE.TorusKnotGeometry,
  MeshStandardMaterial: THREE.MeshStandardMaterial,
});

export default function UBCHeartLungExperience() {
  return (
    <div className="relative h-[300px] w-full overflow-hidden bg-gradient-to-br from-red-900 to-purple-900">
      <ExperienceLogo
        src="/assets/logos/ubc-heart-lung-placeholder.png"
        alt="UBC Heart & Lung Research Logo"
        size={50}
      />
      
      <Canvas>
        {/* @ts-ignore */}
        <ambientLight intensity={0.5} />
        {/* @ts-ignore */}
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <Experience />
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

function Experience() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.2;
      meshRef.current.rotation.y += delta * 0.3;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      {/* @ts-ignore */}
      <group>
        {/* @ts-ignore */}
        <mesh ref={meshRef}>
          {/* @ts-ignore */}
          <torusKnotGeometry args={[1, 0.3, 100, 16]} />
          {/* @ts-ignore */}
          <meshStandardMaterial color="#E74C3C" />
        {/* @ts-ignore */}
        </mesh>
      {/* @ts-ignore */}
      </group>
    </Float>
  );
}