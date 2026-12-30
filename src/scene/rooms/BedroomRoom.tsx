import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';

export function BedroomRoom() {
  const bedroomLightsOff = useGameStore((s) => s.bedroomLightsOff);
  const starsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!starsRef.current) return;
    const t = state.clock.elapsedTime;
    starsRef.current.children.forEach((child, idx) => {
      const s = 0.85 + Math.sin(t * 2.5 + idx) * 0.2;
      child.scale.setScalar(s);
    });
  });

  return (
    <group>
      {/* Cozy bedroom floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color={bedroomLightsOff ? '#1e1b4b' : '#ddd6fe'} roughness={0.9} />
      </mesh>

      {/* Back wall (transforms to night sky when lights are off!) */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[16, 8]} />
        <meshStandardMaterial color={bedroomLightsOff ? '#0f172a' : '#ede9fe'} roughness={0.95} />
      </mesh>

      {/* Cozy bed behind Tom */}
      <group position={[-1.75, -0.5, -2.0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.7, 1.3]} />
          <meshStandardMaterial color={bedroomLightsOff ? '#312e81' : '#a78bfa'} roughness={0.85} />
        </mesh>
        <mesh position={[-0.65, 0.45, 0]}>
          <boxGeometry args={[0.6, 0.22, 0.95]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
      </group>

      {/* Bedside lamp */}
      <group position={[1.95, -0.35, -1.8]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.25, 0.3, 0.5, 14]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <coneGeometry args={[0.42, 0.48, 16]} />
          <meshStandardMaterial
            color={bedroomLightsOff ? '#475569' : '#fef08a'}
            emissive={bedroomLightsOff ? '#000000' : '#facc15'}
            emissiveIntensity={bedroomLightsOff ? 0 : 0.7}
          />
        </mesh>
      </group>

      {/* Glowing Moon & Stars when lights are off */}
      {bedroomLightsOff && (
        <group ref={starsRef}>
          <mesh position={[-1.6, 2.4, -2.9]}>
            <sphereGeometry args={[0.38, 20, 20]} />
            <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.1} />
          </mesh>
          {[
            [-0.4, 2.5, -2.9],
            [0.6, 2.7, -2.9],
            [1.6, 2.3, -2.9],
            [-2.2, 1.7, -2.9],
            [2.1, 1.6, -2.9],
          ].map((pos, idx) => (
            <mesh key={idx} position={pos as [number, number, number]}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.2} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
