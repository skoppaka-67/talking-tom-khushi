import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createTileTexture } from '../worldTextures';

export function BathroomRoom() {
  const bubblesRef = useRef<THREE.Group>(null);
  const duckRef = useRef<THREE.Group>(null);

  const textures = useMemo(() => {
    const floor = createTileTexture('#e0f2fe', '#bae6fd', '#93c5fd55', 4);
    const wall = createTileTexture('#f0f9ff', '#e0f2fe', '#cbd5e166', 6);
    return { floor, wall };
  }, []);

  useEffect(() => {
    return () => {
      textures.floor.dispose();
      textures.wall.dispose();
    };
  }, [textures]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (bubblesRef.current) {
      bubblesRef.current.children.forEach((child, idx) => {
        child.position.y = 0.25 + ((t * 0.38 + idx * 0.55) % 2.6);
        child.position.x = Math.sin(t * 0.9 + idx * 1.7) * 2.0;
      });
    }
    if (duckRef.current) {
      duckRef.current.position.y = 0.62 + Math.sin(t * 2.8) * 0.04;
      duckRef.current.rotation.z = Math.sin(t * 2.2) * 0.08;
    }
  });

  return (
    <group>
      {/* Glossy ceramic tiled floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshPhysicalMaterial map={textures.floor} roughness={0.22} clearcoat={0.65} />
      </mesh>

      {/* Soft plush bath mat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.935, 0.2]} receiveShadow>
        <planeGeometry args={[2.3, 1.4]} />
        <meshPhysicalMaterial color="#38bdf8" roughness={0.95} sheen={0.7} />
      </mesh>

      {/* Tiled aqua bathroom wall */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[18, 8.5]} />
        <meshPhysicalMaterial map={textures.wall} roughness={0.32} clearcoat={0.35} />
      </mesh>

      {/* Oval Chrome-Framed Bathroom Mirror */}
      <group position={[-1.85, 1.55, -3.12]}>
        <mesh scale={[1, 1.25, 1]}>
          <torusGeometry args={[0.68, 0.055, 16, 40]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh scale={[1, 1.25, 1]}>
          <circleGeometry args={[0.66, 36]} />
          <meshPhysicalMaterial color="#dbeafe" metalness={0.85} roughness={0.06} clearcoat={1} />
        </mesh>
      </group>

      {/* Sculpted Ceramic Bathtub with Chrome Faucet & Floating 3D Rubber Ducky! */}
      <group position={[1.75, -0.45, -1.95]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.25, 0.96, 1.18]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={0.95} />
        </mesh>
        {/* Rounded tub rim */}
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[2.38, 0.1, 1.28]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.12} clearcoat={0.95} />
        </mesh>
        {/* Shiny Chrome Faucet */}
        <group position={[0.92, 0.72, 0]}>
          <mesh>
            <cylinderGeometry args={[0.05, 0.06, 0.42, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
          </mesh>
          <mesh position={[-0.14, 0.18, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.28, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
          </mesh>
        </group>
        {/* Frothy bubble foam */}
        {[-0.68, -0.32, 0.05, 0.42, 0.72].map((x, idx) => (
          <mesh key={idx} position={[x, 0.56, (idx % 2 === 0 ? 0.12 : -0.12)]}>
            <sphereGeometry args={[0.3 + (idx % 2) * 0.07, 18, 18]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.25} clearcoat={0.5} />
          </mesh>
        ))}
        {/* Adorable 3D Yellow Rubber Ducky! */}
        <group ref={duckRef} position={[-0.2, 0.62, 0.18]}>
          <mesh scale={[1.2, 0.85, 0.95]} castShadow>
            <sphereGeometry args={[0.17, 20, 20]} />
            <meshPhysicalMaterial color="#facc15" roughness={0.22} clearcoat={0.7} />
          </mesh>
          <mesh position={[-0.12, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.11, 18, 18]} />
            <meshPhysicalMaterial color="#facc15" roughness={0.22} clearcoat={0.7} />
          </mesh>
          <mesh position={[-0.23, 0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
            <coneGeometry args={[0.045, 0.09, 12]} />
            <meshStandardMaterial color="#f97316" roughness={0.35} />
          </mesh>
        </group>
      </group>

      {/* Iridescent Floating 3D Bubbles */}
      <group ref={bubblesRef}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <mesh key={i} position={[0, 0.5 + i * 0.35, -1.1]}>
            <sphereGeometry args={[0.13 + (i % 3) * 0.055, 24, 24]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              transparent
              opacity={0.42}
              roughness={0.05}
              metalness={0.1}
              clearcoat={1}
              iridescence={0.85}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
