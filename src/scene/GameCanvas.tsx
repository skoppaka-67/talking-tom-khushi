import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import { TomCharacter } from './TomCharacter';
import { Particles } from './effects/Particles';
import { LivingRoom } from './rooms/LivingRoom';
import { KitchenRoom } from './rooms/KitchenRoom';
import { BathroomRoom } from './rooms/BathroomRoom';
import { BedroomRoom } from './rooms/BedroomRoom';

export function GameCanvas() {
  const room = useGameStore((s) => s.room);
  const bedroomLightsOff = useGameStore((s) => s.bedroomLightsOff);
  const isNight = room === 'bedroom' && bedroomLightsOff;

  return (
    <div className="absolute inset-0 w-full h-full">
      <Canvas
        shadows="percentage"
        dpr={[1, 2.5]}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        camera={{ position: [0, 1.05, 5.1], fov: 44 }}
      >
        <color attach="background" args={[isNight ? '#0f172a' : '#e0f2fe']} />

        {/* High-Definition Offline Studio Softbox Environment for Realistic Fur Sheen & Glossy Eyes */}
        <Environment resolution={512} frames={1}>
          <Lightformer
            form="ring"
            intensity={isNight ? 0.55 : 1.8}
            position={[0, 4.2, 4]}
            scale={6.5}
            color={isNight ? '#818cf8' : '#fffbeb'}
          />
          <Lightformer
            form="rect"
            intensity={isNight ? 0.45 : 1.4}
            position={[-4.5, 2.2, 3]}
            scale={[4.5, 4.5, 1]}
            color={isNight ? '#6366f1' : '#e0f2fe'}
          />
          <Lightformer
            form="rect"
            intensity={isNight ? 0.65 : 1.5}
            position={[4.5, 3, -2]}
            scale={[4.5, 4.5, 1]}
            color={isNight ? '#a5b4fc' : '#fef3c7'}
          />
        </Environment>

        {/* Key, Fill, and Warm Rim Lighting with 2048x2048 HD Shadows */}
        <hemisphereLight
          intensity={isNight ? 0.38 : 0.9}
          color={isNight ? '#818cf8' : '#ffffff'}
          groundColor={isNight ? '#1e1b4b' : '#fde68a'}
        />
        <directionalLight
          position={[3.4, 6.2, 5.2]}
          intensity={isNight ? 0.48 : 1.3}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-bias={-0.0003}
        />
        {/* Warm back-rim light to pop Tom's fur silhouette */}
        <spotLight
          position={[-3.2, 4.4, -2.4]}
          intensity={isNight ? 1.3 : 2.0}
          angle={0.65}
          penumbra={1}
          color={isNight ? '#a5b4fc' : '#fef08a'}
        />

        {room === 'living' && (
          <>
            <LivingRoom />
            <Sparkles count={20} scale={[5.5, 3, 2.5]} size={1.6} speed={0.25} opacity={0.45} color="#fef08a" position={[0, 1.2, -0.5]} />
          </>
        )}
        {room === 'kitchen' && <KitchenRoom />}
        {room === 'bathroom' && <BathroomRoom />}
        {room === 'bedroom' && <BedroomRoom />}

        <TomCharacter />
        <Particles />

        <ContactShadows
          position={[0, -0.94, 0]}
          opacity={isNight ? 0.28 : 0.48}
          scale={6.5}
          blur={2.0}
          far={3.2}
        />
      </Canvas>
    </div>
  );
}
