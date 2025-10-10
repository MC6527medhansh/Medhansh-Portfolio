'use client';
import { useRef } from "react";
import { Canvas, useFrame, extend } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import ExperienceLogo from "../ui/ExperienceLogo";

// Extend Three.js elements
extend({
  AmbientLight: THREE.AmbientLight,
  DirectionalLight: THREE.DirectionalLight,
  Mesh: THREE.Mesh,
  BoxGeometry: THREE.BoxGeometry,
  MeshStandardMaterial: THREE.MeshStandardMaterial
});

export default function CambridgeExperience() {
  return (
    <div className="relative h-[400px] w-full overflow-hidden bg-gradient-to-br from-blue-900 to-green-900">
      <ExperienceLogo
        src="/assets/logos/cambridge-placeholder.png"
        alt="Cambridge Logo"
        size={100}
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
          University of Cambridge
        </h1>
        <p className="mt-2 text-lg text-gray-200 drop-shadow-lg">
          Research Intern
        </p>
        <p className="mt-2 text-sm text-gray-300 max-w-[300px] mx-auto drop-shadow-lg">
          GNN Pipeline for Biochemical Networks
        </p>
      </div>
    </div>
  );
}

function Experience() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.rotation.x += delta * 0.2;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
      {/* @ts-ignore */}
      <group>
        {/* @ts-ignore */}
        <mesh ref={meshRef}>
          {/* @ts-ignore */}
          <boxGeometry args={[2, 2, 2]} />
          {/* @ts-ignore */}
          <meshStandardMaterial color="#A3C1AD" wireframe />
        </mesh>
      </group>
    </Float>
  );
}