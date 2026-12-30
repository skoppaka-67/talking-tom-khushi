import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';

export function BedroomRoom() {
  const bedroomLightsOff = useGameStore((s) => s.bedroomLightsOff);
  const tomMood = useGameStore((s) => s.tomMood);
  const isBedtimeWindDown = useGameStore((s) => s.isBedtimeWindDown);
  const starsRef = useRef<THREE.Group>(null);

  const isTomAsleep = bedroomLightsOff || tomMood === 'sleepy' || isBedtimeWindDown;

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

      {/* Centered Cozy Bed for Tom to lie down on */}
      <group position={[0, -0.68, -0.65]}>
        {/* Wooden bed frame */}
        <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.75, 0.24, 1.48]} />
          <meshStandardMaterial color={bedroomLightsOff ? '#451a03' : '#92400e'} roughness={0.75} />
        </mesh>
        {/* Wooden headboard on the left (pillow side) */}
        <mesh position={[-1.34, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 1.1, 1.52]} />
          <meshStandardMaterial color={bedroomLightsOff ? '#451a03' : '#92400e'} roughness={0.75} />
        </mesh>
        {/* Soft mattress */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.58, 0.32, 1.38]} />
          <meshStandardMaterial color={bedroomLightsOff ? '#312e81' : '#c4b5fd'} roughness={0.88} />
        </mesh>
        {/* Fluffy white pillow on the left */}
        <mesh position={[-0.92, 0.35, 0]} scale={[1, 0.52, 1.25]} castShadow receiveShadow>
          <sphereGeometry args={[0.36, 20, 20]} />
          <meshStandardMaterial color={bedroomLightsOff ? '#cbd5e1' : '#ffffff'} roughness={0.92} />
        </mesh>
        {/* Cozy tucked-in blanket that covers Tom's body when he lies down */}
        {isTomAsleep && (
          <mesh position={[0.35, 0.56, 0.28]} scale={[1.15, 0.42, 0.85]} castShadow>
            <sphereGeometry args={[0.72, 24, 20]} />
            <meshStandardMaterial color={bedroomLightsOff ? '#4338ca' : '#818cf8'} roughness={0.9} />
          </mesh>
        )}
      </group>

      {/* Bedside lamp */}
      <group position={[2.05, -0.35, -1.6]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.22, 0.28, 0.5, 14]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <coneGeometry args={[0.4, 0.48, 16]} />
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
