import { useEffect, useMemo } from 'react';
import { createWallpaperTexture, createWoodFloorTexture } from '../worldTextures';

export function LivingRoom() {
  const textures = useMemo(() => {
    const wood = createWoodFloorTexture();
    const wall = createWallpaperTexture('#e0f2fe', '#dbeafe', '#ffffff');
    return { wood, wall };
  }, []);

  useEffect(() => {
    return () => {
      textures.wood.dispose();
      textures.wall.dispose();
    };
  }, [textures]);

  return (
    <group>
      {/* Warm honey-oak hardwood plank floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial map={textures.wood} roughness={0.48} metalness={0.05} />
      </mesh>

      {/* Plush layered circular play rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.94, 0.2]} receiveShadow>
        <circleGeometry args={[2.25, 64]} />
        <meshPhysicalMaterial color="#818cf8" roughness={0.95} sheen={0.7} sheenColor="#c7d2fe" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.935, 0.2]}>
        <ringGeometry args={[1.72, 2.02, 64]} />
        <meshPhysicalMaterial color="#fde047" roughness={0.92} sheen={0.5} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.932, 0.2]}>
        <ringGeometry args={[1.38, 1.5, 64]} />
        <meshStandardMaterial color="#f9a8d4" roughness={0.92} />
      </mesh>

      {/* Pastel nursery wallpaper back wall */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[18, 8.5]} />
        <meshStandardMaterial map={textures.wall} roughness={0.85} />
      </mesh>

      {/* White wainscoting & baseboard trim */}
      <mesh position={[0, -0.45, -3.16]} receiveShadow>
        <boxGeometry args={[18, 1.0, 0.08]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.08, -3.12]} castShadow>
        <boxGeometry args={[18, 0.08, 0.14]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>

      {/* 3D Framed Sunlit Window with Mullions, Clouds & Curtains */}
      <group position={[-2.05, 1.75, -3.12]}>
        {/* Sky backdrop */}
        <mesh>
          <planeGeometry args={[1.75, 1.65]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#bae6fd" emissiveIntensity={0.42} />
        </mesh>
        {/* Golden sun */}
        <mesh position={[0.42, 0.38, 0.02]}>
          <circleGeometry args={[0.25, 28]} />
          <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={0.75} />
        </mesh>
        {/* Fluffy 3D cloud */}
        <group position={[-0.3, -0.1, 0.04]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0.16, -0.02, 0]}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[-0.15, -0.03, 0]}>
            <sphereGeometry args={[0.13, 16, 16]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </group>
        {/* White wooden window frame & cross mullions */}
        <mesh position={[0, 0.85, 0.06]}>
          <boxGeometry args={[1.95, 0.12, 0.1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.85, 0.08]}>
          <boxGeometry args={[2.05, 0.14, 0.18]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[-0.9, 0, 0.06]}>
          <boxGeometry args={[0.12, 1.78, 0.1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0.9, 0, 0.06]}>
          <boxGeometry args={[0.12, 1.78, 0.1]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[0.06, 1.68, 0.06]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[1.76, 0.06, 0.06]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
        {/* Soft pastel curtains */}
        <mesh position={[-1.08, 0.02, 0.12]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 1.9, 16]} />
          <meshPhysicalMaterial color="#fda4af" roughness={0.85} sheen={0.6} />
        </mesh>
        <mesh position={[1.08, 0.02, 0.12]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 1.9, 16]} />
          <meshPhysicalMaterial color="#fda4af" roughness={0.85} sheen={0.6} />
        </mesh>
      </group>

      {/* Colorful Wooden Toy Blocks & Rainbow Stacking Rings */}
      <group position={[1.95, -0.95, -1.25]}>
        <mesh position={[0, 0.27, 0]} rotation={[0, 0.32, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.54, 0.54, 0.54]} />
          <meshPhysicalMaterial color="#fb7185" roughness={0.35} clearcoat={0.35} />
        </mesh>
        <mesh position={[0.52, 0.22, 0.26]} rotation={[0, -0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 0.44, 0.44]} />
          <meshPhysicalMaterial color="#34d399" roughness={0.35} clearcoat={0.35} />
        </mesh>
        <mesh position={[0.08, 0.74, 0.02]} rotation={[0, 0.7, 0]} castShadow>
          <coneGeometry args={[0.32, 0.48, 4]} />
          <meshPhysicalMaterial color="#facc15" roughness={0.32} clearcoat={0.35} />
        </mesh>
        {/* Glossy toy beach ball */}
        <mesh position={[-0.62, 0.24, 0.55]} castShadow>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshPhysicalMaterial color="#38bdf8" roughness={0.18} clearcoat={0.9} />
        </mesh>
      </group>

      {/* Rainbow Ring Stacker on the Left */}
      <group position={[-2.1, -0.95, -1.1]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 0.7, 14]} />
          <meshStandardMaterial color="#d97706" roughness={0.5} />
        </mesh>
        {[
          { y: 0.1, r: 0.28, c: '#ef4444' },
          { y: 0.23, r: 0.23, c: '#f97316' },
          { y: 0.35, r: 0.19, c: '#facc15' },
          { y: 0.46, r: 0.15, c: '#22c55e' },
          { y: 0.56, r: 0.11, c: '#6366f1' },
        ].map((ring, idx) => (
          <mesh key={idx} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[ring.r, 0.062, 14, 28]} />
            <meshPhysicalMaterial color={ring.c} roughness={0.25} clearcoat={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
