import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';
import { createWallpaperTexture, createWoodFloorTexture } from '../worldTextures';

export function BedroomRoom() {
  const bedroomLightsOff = useGameStore((s) => s.bedroomLightsOff);
  const tomMood = useGameStore((s) => s.tomMood);
  const isBedtimeWindDown = useGameStore((s) => s.isBedtimeWindDown);
  const starsRef = useRef<THREE.Group>(null);

  const isTomAsleep = bedroomLightsOff || tomMood === 'sleepy' || isBedtimeWindDown;

  const textures = useMemo(() => {
    const wood = createWoodFloorTexture();
    const dayWall = createWallpaperTexture('#ede9fe', '#e9d5ff', '#ffffff');
    return { wood, dayWall };
  }, []);

  useEffect(() => {
    return () => {
      textures.wood.dispose();
      textures.dayWall.dispose();
    };
  }, [textures]);

  useFrame((state) => {
    if (!starsRef.current) return;
    const t = state.clock.elapsedTime;
    starsRef.current.children.forEach((child, idx) => {
      const s = 0.85 + Math.sin(t * 2.5 + idx) * 0.22;
      child.scale.setScalar(s);
    });
  });

  return (
    <group>
      {/* Cozy bedroom hardwood floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial
          map={textures.wood}
          color={bedroomLightsOff ? '#312e81' : '#ffffff'}
          roughness={0.55}
        />
      </mesh>

      {/* Back wall (transforms to deep starry night sky when lights are off!) */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[18, 8.5]} />
        {bedroomLightsOff ? (
          <meshStandardMaterial color="#0f172a" roughness={0.95} />
        ) : (
          <meshStandardMaterial map={textures.dayWall} roughness={0.85} />
        )}
      </mesh>

      {/* Centered HD Cozy Bed for Tom to lie down on */}
      <group position={[0, -0.68, -0.65]}>
        {/* Sculpted wooden bed frame */}
        <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.26, 1.5]} />
          <meshStandardMaterial color={bedroomLightsOff ? '#451a03' : '#92400e'} roughness={0.65} />
        </mesh>
        {/* Wooden headboard on the left + rounded corner finials */}
        <mesh position={[-1.36, 0.36, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.14, 1.12, 1.54]} />
          <meshStandardMaterial color={bedroomLightsOff ? '#451a03' : '#92400e'} roughness={0.65} />
        </mesh>
        {[-0.72, 0.72].map((z, idx) => (
          <mesh key={idx} position={[-1.36, 0.96, z]} castShadow>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color={bedroomLightsOff ? '#78350f' : '#b45309'} roughness={0.5} />
          </mesh>
        ))}
        {/* Soft plush mattress */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.34, 1.4]} />
          <meshPhysicalMaterial
            color={bedroomLightsOff ? '#312e81' : '#c4b5fd'}
            roughness={0.88}
            sheen={0.6}
          />
        </mesh>
        {/* Fluffy white pillow on the left */}
        <mesh position={[-0.92, 0.35, 0]} scale={[1, 0.52, 1.25]} castShadow receiveShadow>
          <sphereGeometry args={[0.37, 24, 24]} />
          <meshPhysicalMaterial
            color={bedroomLightsOff ? '#cbd5e1' : '#ffffff'}
            roughness={0.9}
            sheen={0.7}
          />
        </mesh>
        {/* Cozy quilted blanket that covers Tom's body when he lies down */}
        {isTomAsleep && (
          <mesh position={[0.35, 0.56, 0.28]} scale={[1.15, 0.42, 0.85]} castShadow>
            <sphereGeometry args={[0.72, 28, 24]} />
            <meshPhysicalMaterial
              color={bedroomLightsOff ? '#4338ca' : '#818cf8'}
              roughness={0.88}
              sheen={0.75}
              sheenColor="#c7d2fe"
            />
          </mesh>
        )}
      </group>

      {/* Bedside Nightstand + Glowing Lamp */}
      <group position={[2.1, -0.35, -1.55]}>
        <mesh position={[0, -0.32, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.28, 0.52, 20]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.16, 0]} castShadow>
          <coneGeometry args={[0.42, 0.5, 24]} />
          <meshPhysicalMaterial
            color={bedroomLightsOff ? '#475569' : '#fef08a'}
            emissive={bedroomLightsOff ? '#000000' : '#facc15'}
            emissiveIntensity={bedroomLightsOff ? 0 : 0.8}
            roughness={0.5}
          />
        </mesh>
      </group>

      {/* Glowing Moon, Twinkling Stars & Magical Sparkles when lights are off */}
      {bedroomLightsOff && (
        <>
          <Sparkles count={45} scale={[7, 4, 3]} size={2.8} speed={0.35} color="#fef08a" position={[0, 1.4, -1.8]} />
          <group ref={starsRef}>
            <mesh position={[-1.6, 2.4, -2.9]}>
              <sphereGeometry args={[0.38, 28, 28]} />
              <meshStandardMaterial color="#fef08a" emissive="#fde047" emissiveIntensity={1.25} />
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
                <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={1.3} />
              </mesh>
            ))}
          </group>
        </>
      )}
    </group>
  );
}
