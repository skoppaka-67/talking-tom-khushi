import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../store/useGameStore';

const PARTICLE_COUNT = 18;

export function Particles() {
  const particleType = useGameStore((s) => s.particleType);
  const particleTrigger = useGameStore((s) => s.particleTrigger);
  const groupRef = useRef<THREE.Group>(null);
  const ageRef = useRef(99);
  const lastTriggerRef = useRef(0);

  const seeds = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        angle: (i / PARTICLE_COUNT) * Math.PI * 2,
        speed: 0.9 + (i % 5) * 0.35,
        radius: 0.35 + (i % 4) * 0.28,
        yOffset: (i % 3) * 0.3,
        scale: 0.07 + (i % 3) * 0.035,
      })),
    []
  );

  useFrame((_, delta) => {
    if (particleTrigger !== lastTriggerRef.current) {
      lastTriggerRef.current = particleTrigger;
      ageRef.current = 0;
    }

    ageRef.current += delta;
    if (!groupRef.current) return;

    const active = particleType !== 'none' && ageRef.current < 1.7;
    groupRef.current.visible = active;
    if (!active) return;

    const p = ageRef.current / 1.7;
    groupRef.current.children.forEach((child, i) => {
      const s = seeds[i];
      const spread = s.radius + p * 1.3;
      child.position.set(
        Math.cos(s.angle + p * 1.8) * spread,
        0.5 + s.yOffset + p * s.speed * 1.8,
        Math.sin(s.angle + p * 1.8) * spread * 0.5 + 0.5
      );
      const scale = s.scale * (1 - p * 0.7);
      child.scale.setScalar(Math.max(0.001, scale));
      child.rotation.y += delta * 3;
      child.rotation.x += delta * 2;
    });
  });

  const colorMap: Record<string, string> = {
    hearts: '#fb7185',
    stars: '#facc15',
    fire: '#f97316',
    bubbles: '#7dd3fc',
    sparkles: '#c084fc',
    none: '#ffffff',
  };

  const color = colorMap[particleType] ?? '#facc15';

  return (
    <group ref={groupRef} visible={false}>
      {seeds.map((_, i) => (
        <mesh key={i}>
          {particleType === 'stars' ? (
            <octahedronGeometry args={[1, 0]} />
          ) : (
            <sphereGeometry args={[1, 10, 10]} />
          )}
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.45}
            transparent
            opacity={particleType === 'bubbles' ? 0.65 : 0.9}
          />
        </mesh>
      ))}
    </group>
  );
}
