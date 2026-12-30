import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function BathroomRoom() {
  const bubblesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!bubblesRef.current) return;
    bubblesRef.current.children.forEach((child, idx) => {
      child.position.y = 0.2 + ((t * 0.35 + idx * 0.6) % 2.4);
      child.position.x = Math.sin(t + idx * 1.7) * 1.8;
    });
  });

  return (
    <group>
      {/* Tiled mint floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.5} />
      </mesh>

      {/* Soft aqua bathroom wall */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[16, 8]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.7} />
      </mesh>

      {/* Cute white bathtub behind Tom */}
      <group position={[1.7, -0.42, -1.9]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.95, 1.1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.25} />
        </mesh>
        {/* Bubble foam */}
        {[-0.6, -0.2, 0.2, 0.6].map((x, idx) => (
          <mesh key={idx} position={[x, 0.52, 0]}>
            <sphereGeometry args={[0.28 + (idx % 2) * 0.06, 14, 14]} />
            <meshStandardMaterial color="#f0f9ff" roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* Ambient decorative floating bubbles */}
      <group ref={bubblesRef}>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[0, 0.5 + i * 0.4, -1.2]}>
            <sphereGeometry args={[0.14 + (i % 3) * 0.05, 16, 16]} />
            <meshStandardMaterial
              color="#7dd3fc"
              transparent
              opacity={0.45}
              roughness={0.1}
              metalness={0.1}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
