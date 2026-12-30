import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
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
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        camera={{ position: [0, 1.05, 5.1], fov: 44 }}
      >
        <color attach="background" args={[isNight ? '#0f172a' : '#e0f2fe']} />

        {/* Offline Procedural Studio Softbox Environment for Realistic Fur Sheen & Glossy Eyes */}
        <Environment resolution={256} frames={1}>
          <Lightformer
            form="ring"
            intensity={isNight ? 0.5 : 1.6}
            position={[0, 4, 4]}
            scale={6}
            color={isNight ? '#818cf8' : '#fffbeb'}
          />
          <Lightformer
            form="rect"
            intensity={isNight ? 0.4 : 1.3}
            position={[-4, 2, 3]}
            scale={[4, 4, 1]}
            color={isNight ? '#6366f1' : '#e0f2fe'}
          />
          <Lightformer
            form="rect"
            intensity={isNight ? 0.6 : 1.4}
            position={[4, 3, -2]}
            scale={[4, 4, 1]}
            color={isNight ? '#a5b4fc' : '#fef3c7'}
          />
        </Environment>

        {/* Key, Fill, and Warm Rim Lighting */}
        <hemisphereLight
          intensity={isNight ? 0.35 : 0.85}
          color={isNight ? '#818cf8' : '#ffffff'}
          groundColor={isNight ? '#1e1b4b' : '#fde68a'}
        />
        <directionalLight
          position={[3.2, 6, 5]}
          intensity={isNight ? 0.45 : 1.25}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0004}
        />
        {/* Warm back-rim light to pop Tom's fur silhouette */}
        <spotLight
          position={[-3, 4.2, -2.5]}
          intensity={isNight ? 1.2 : 1.8}
          angle={0.65}
          penumbra={1}
          color={isNight ? '#a5b4fc' : '#fef08a'}
        />

        {room === 'living' && <LivingRoom />}
        {room === 'kitchen' && <KitchenRoom />}
        {room === 'bathroom' && <BathroomRoom />}
        {room === 'bedroom' && <BedroomRoom />}

        <TomCharacter />
        <Particles />

        <ContactShadows
          position={[0, -0.94, 0]}
          opacity={isNight ? 0.28 : 0.45}
          scale={6}
          blur={2.2}
          far={3}
        />
      </Canvas>
    </div>
  );
}
