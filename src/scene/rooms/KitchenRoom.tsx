import { useEffect, useMemo } from 'react';
import { createTileTexture } from '../worldTextures';

export function KitchenRoom() {
  const textures = useMemo(() => {
    const floor = createTileTexture('#ffedd5', '#fed7aa', '#f59e0b33', 4);
    const backsplash = createTileTexture('#fffbeb', '#fef3c7', '#fde68a', 6);
    return { floor, backsplash };
  }, []);

  useEffect(() => {
    return () => {
      textures.floor.dispose();
      textures.backsplash.dispose();
    };
  }, [textures]);

  return (
    <group>
      {/* Warm checkered kitchen tile floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshPhysicalMaterial map={textures.floor} roughness={0.32} clearcoat={0.3} />
      </mesh>

      {/* Glossy tiled kitchen wall */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[18, 8.5]} />
        <meshStandardMaterial map={textures.backsplash} roughness={0.5} />
      </mesh>

      {/* Kitchen wooden cabinet counter behind Tom */}
      <group position={[0, -0.1, -2.45]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[6.2, 1.7, 1.15]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.55} />
        </mesh>
        {/* Cabinet doors & shiny brass knobs */}
        {[-2.1, -0.7, 0.7, 2.1].map((x, idx) => (
          <group key={idx} position={[x, -0.05, 0.59]}>
            <mesh>
              <boxGeometry args={[1.18, 1.32, 0.04]} />
              <meshStandardMaterial color="#fbbf24" roughness={0.5} />
            </mesh>
            <mesh position={[0.42, 0.08, 0.06]}>
              <sphereGeometry args={[0.055, 14, 14]} />
              <meshStandardMaterial color="#fef08a" metalness={0.85} roughness={0.18} />
            </mesh>
          </group>
        ))}
        {/* Glossy marble countertop */}
        <mesh position={[0, 0.89, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.14, 1.32]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0.16} clearcoat={0.8} />
        </mesh>
      </group>

      {/* Cute ceramic fruit bowl with glossy 3D fruits */}
      <group position={[-1.85, 0.96, -2.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.5, 0.3, 0.24, 28]} />
          <meshPhysicalMaterial color="#38bdf8" roughness={0.18} clearcoat={0.85} />
        </mesh>
        <mesh position={[-0.16, 0.18, 0]} castShadow>
          <sphereGeometry args={[0.17, 20, 20]} />
          <meshPhysicalMaterial color="#ef4444" roughness={0.2} clearcoat={0.9} />
        </mesh>
        <mesh position={[0.15, 0.17, 0.06]} castShadow>
          <sphereGeometry args={[0.16, 20, 20]} />
          <meshPhysicalMaterial color="#fb923c" roughness={0.32} clearcoat={0.5} />
        </mesh>
        <mesh position={[0.02, 0.26, -0.06]} castShadow>
          <sphereGeometry args={[0.15, 20, 20]} />
          <meshPhysicalMaterial color="#facc15" roughness={0.22} clearcoat={0.7} />
        </mesh>
      </group>

      {/* Cute Milk Pitcher on Right Counter */}
      <group position={[1.95, 1.15, -2.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.22, 0.56, 24]} />
          <meshPhysicalMaterial color="#f8fafc" roughness={0.12} clearcoat={1} />
        </mesh>
      </group>

      {/* Warm Hanging Pendant Lamp */}
      <group position={[0, 2.75, -1.6]}>
        <mesh position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 1.1, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.6} />
        </mesh>
        <mesh>
          <coneGeometry args={[0.55, 0.38, 28, 1, true]} />
          <meshPhysicalMaterial color="#fb7185" roughness={0.3} clearcoat={0.5} side={2} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}
