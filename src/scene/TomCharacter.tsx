import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../store/useGameStore';
import { tomSpeak } from '../voice/speakHelper';
import { sfxEngine } from '../voice/sfxEngine';
import { createCatIrisTexture, createFurBumpTexture, createTabbyFurTexture } from './furTextures';

const TAIL_SEGMENTS = 5;

export function TomCharacter() {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);
  const leftEyeGroupRef = useRef<THREE.Group>(null);
  const rightEyeGroupRef = useRef<THREE.Group>(null);
  const leftPupilRef = useRef<THREE.Mesh>(null);
  const rightPupilRef = useRef<THREE.Mesh>(null);
  const leftUpperLidRef = useRef<THREE.Mesh>(null);
  const rightUpperLidRef = useRef<THREE.Mesh>(null);
  const leftBrowRef = useRef<THREE.Mesh>(null);
  const rightBrowRef = useRef<THREE.Mesh>(null);
  const jawGroupRef = useRef<THREE.Group>(null);
  const tongueRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const bellRef = useRef<THREE.Group>(null);
  const tailSegRefs = useRef<(THREE.Group | null)[]>([]);

  const blinkTimer = useRef(0);
  const bounceVel = useRef(0);
  const bounceVal = useRef(0);
  const earSpringVel = useRef(0);
  const earSpringVal = useRef(0);

  const tomMood = useGameStore((s) => s.tomMood);
  const mouthOpen = useGameStore((s) => s.mouthOpen);
  const isListening = useGameStore((s) => s.isListening);
  const bedroomLightsOff = useGameStore((s) => s.bedroomLightsOff);
  const isBedtimeWindDown = useGameStore((s) => s.isBedtimeWindDown);
  const room = useGameStore((s) => s.room);

  // Procedural textures created once and cleaned up on unmount
  const textures = useMemo(() => {
    const furMap = createTabbyFurTexture();
    const furBump = createFurBumpTexture();
    const irisMap = createCatIrisTexture();
    return { furMap, furBump, irisMap };
  }, []);

  useEffect(() => {
    return () => {
      textures.furMap.dispose();
      textures.furBump.dispose();
      textures.irisMap.dispose();
    };
  }, [textures]);

  const triggerBounce = (impulse = 0.24) => {
    bounceVel.current = impulse;
    earSpringVel.current = impulse * 1.8;
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // Spring physics for squash-and-stretch bounce & ear jiggle
    bounceVel.current += -bounceVal.current * 145 * dt;
    bounceVel.current *= Math.pow(0.06, dt);
    bounceVal.current += bounceVel.current * dt * 8;

    earSpringVel.current += -earSpringVal.current * 110 * dt;
    earSpringVel.current *= Math.pow(0.1, dt);
    earSpringVal.current += earSpringVel.current * dt * 7;

    const isNightSleep = tomMood === 'sleepy' || isBedtimeWindDown || (room === 'bedroom' && bedroomLightsOff);
    const isLyingOnBed = room === 'bedroom' && isNightSleep;
    const isExcited = !isLyingOnBed && (tomMood === 'excited' || tomMood === 'proud');
    const isGiggle = !isLyingOnBed && tomMood === 'giggle';
    const isSpicy = !isLyingOnBed && tomMood === 'spicy';
    const isEating = !isLyingOnBed && tomMood === 'eating';
    const isGentle = !isLyingOnBed && tomMood === 'gentle';

    // 1. Root body breathing, dance hops, squash & stretch, OR smoothly lying down on the bed!
    if (rootRef.current) {
      const breathSpeed = isNightSleep ? 1.3 : 2.3;
      const breath = Math.sin(t * breathSpeed) * 0.028;

      if (isLyingOnBed) {
        // Lie down horizontally on the cozy bedroom bed with head resting on the left pillow
        rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, 0.22, dt * 4.5);
        rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, -0.14 + breath * 0.8, dt * 4.5);
        rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, -0.58, dt * 4.5);
        rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, Math.PI / 2, dt * 4.5);
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, -0.12, dt * 4.5);
        rootRef.current.scale.set(1, 1, 1);
      } else {
        const excitedHop = isExcited ? Math.abs(Math.sin(t * 7.2)) * 0.16 : 0;
        const giggleWiggle = isGiggle ? Math.sin(t * 18) * 0.035 : 0;
        const spicyShake = isSpicy ? Math.sin(t * 44) * 0.065 : 0;

        rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, spicyShake + giggleWiggle, dt * 8);
        rootRef.current.position.y = THREE.MathUtils.lerp(
          rootRef.current.position.y,
          -0.38 + breath + excitedHop + Math.max(-0.08, bounceVal.current),
          dt * 10
        );
        rootRef.current.position.z = THREE.MathUtils.lerp(rootRef.current.position.z, 0, dt * 6);
        rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, 0, dt * 6);
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0, dt * 6);

        const squash = 1 + bounceVal.current * 0.34 + (isExcited ? Math.sin(t * 14.4) * 0.03 : 0);
        const invSqrt = 1 / Math.sqrt(Math.max(0.72, squash));
        rootRef.current.scale.set(invSqrt, Math.max(0.82, squash), invSqrt);
      }
    }

    // 2. Subtle torso lean & breathing chest expansion
    if (torsoRef.current) {
      const sway = isNightSleep ? Math.sin(t * 1.1) * 0.04 : Math.sin(t * 1.9) * 0.025;
      const listenLean = isListening ? 0.09 : 0;
      torsoRef.current.rotation.z = THREE.MathUtils.lerp(torsoRef.current.rotation.z, sway, dt * 5);
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, listenLean, dt * 6);
    }

    // 3. Head tracking with smooth lag & mood poses
    if (headRef.current) {
      const targetY = THREE.MathUtils.clamp(state.pointer.x * 0.38, -0.38, 0.38);
      const targetX = THREE.MathUtils.clamp(-state.pointer.y * 0.22, -0.22, 0.22);
      const listenTilt = isListening ? 0.18 : 0;
      const giggleTilt = isGiggle ? Math.sin(t * 15) * 0.14 : 0;
      const gentleTilt = isGentle ? -0.14 : 0;
      const sleepyNod = isNightSleep ? 0.16 + Math.sin(t * 1.3) * 0.06 : 0;
      const eatingNod = isEating ? Math.sin(t * 10) * 0.07 : 0;

      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetY, dt * 5.5);
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetX + sleepyNod + eatingNod,
        dt * 5.5
      );
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        listenTilt + giggleTilt + gentleTilt,
        dt * 6.5
      );
    }

    // 4. Eye gaze tracking + pupil dilation
    const gazeX = THREE.MathUtils.clamp(state.pointer.x * 0.045, -0.045, 0.045);
    const gazeY = THREE.MathUtils.clamp(state.pointer.y * 0.035, -0.035, 0.035);
    [leftEyeGroupRef.current, rightEyeGroupRef.current].forEach((eyeGroup) => {
      if (!eyeGroup) return;
      eyeGroup.rotation.y = THREE.MathUtils.lerp(eyeGroup.rotation.y, gazeX * 5, dt * 10);
      eyeGroup.rotation.x = THREE.MathUtils.lerp(eyeGroup.rotation.x, -gazeY * 5, dt * 10);
    });

    const pupilScale = isExcited || isListening ? 1.22 : isSpicy ? 0.72 : 1.0;
    [leftPupilRef.current, rightPupilRef.current].forEach((p) => {
      if (!p) return;
      p.scale.setScalar(THREE.MathUtils.lerp(p.scale.x, pupilScale, dt * 8));
    });

    // 5. Expressive upper eyelids (blinking & sleepy droop)
    blinkTimer.current += dt;
    const isBlinking = !isNightSleep && blinkTimer.current % 3.8 > 3.66;
    const upperTarget = isLyingOnBed ? 0.88 : isNightSleep ? 0.68 : isBlinking ? 0.96 : 0.01;

    [leftUpperLidRef.current, rightUpperLidRef.current].forEach((lid) => {
      if (!lid) return;
      const next = THREE.MathUtils.lerp(lid.scale.y, upperTarget, dt * 18);
      lid.scale.y = next;
      lid.visible = next > 0.06;
    });

    // 6. Expressive Horizontal Eyebrows (base rotation Math.PI / 2 makes capsule horizontal)
    if (leftBrowRef.current && rightBrowRef.current) {
      const browLift = isExcited || isSpicy ? 0.055 : isListening ? 0.04 : isNightSleep ? -0.025 : 0;
      const browTilt = isGentle ? 0.24 : isSpicy ? -0.22 : isExcited ? -0.14 : -0.05;
      leftBrowRef.current.position.y = THREE.MathUtils.lerp(leftBrowRef.current.position.y, 0.37 + browLift, dt * 10);
      rightBrowRef.current.position.y = THREE.MathUtils.lerp(rightBrowRef.current.position.y, 0.37 + browLift, dt * 10);
      leftBrowRef.current.rotation.z = THREE.MathUtils.lerp(leftBrowRef.current.rotation.z, Math.PI / 2 + browTilt, dt * 10);
      rightBrowRef.current.rotation.z = THREE.MathUtils.lerp(rightBrowRef.current.rotation.z, Math.PI / 2 - browTilt, dt * 10);
    }

    // 7. Articulated Ears with independent flick & spring bounce
    const flick = Math.sin(t * 2.9) > 0.965 ? 0.22 : 0;
    const earPerk = isListening ? -0.14 : isGentle ? 0.24 : 0;
    if (leftEarRef.current) {
      leftEarRef.current.rotation.z = THREE.MathUtils.lerp(
        leftEarRef.current.rotation.z,
        0.26 + flick + earPerk + earSpringVal.current * 0.4,
        dt * 12
      );
    }
    if (rightEarRef.current) {
      rightEarRef.current.rotation.z = THREE.MathUtils.lerp(
        rightEarRef.current.rotation.z,
        -0.26 - flick * 0.4 - earPerk - earSpringVal.current * 0.4,
        dt * 12
      );
    }

    // 8. Lip-sync Jaw & Animated Pink Tongue
    const eatingChomp = isEating ? 0.35 + 0.45 * Math.abs(Math.sin(t * 13)) : 0;
    const open = Math.max(mouthOpen, eatingChomp, isSpicy ? 0.92 : 0, isGiggle ? 0.45 : 0);
    if (jawGroupRef.current) {
      jawGroupRef.current.scale.y = THREE.MathUtils.lerp(jawGroupRef.current.scale.y, 0.14 + open * 1.05, dt * 18);
      jawGroupRef.current.position.y = -0.22 - open * 0.045;
    }
    if (tongueRef.current) {
      const pant = isSpicy ? 0.11 + Math.sin(t * 22) * 0.03 : open > 0.25 ? 0.04 : 0;
      tongueRef.current.position.z = THREE.MathUtils.lerp(tongueRef.current.position.z, 0.02 + pant, dt * 16);
      tongueRef.current.visible = open > 0.15 || isSpicy;
    }

    // 9. Expressive Arms (Wave, Gentle Cheek Cover, Eating Gesture, Idle Sway)
    if (leftArmRef.current && rightArmRef.current) {
      const idleSway = Math.sin(t * 2.1) * 0.05;
      const wave = isExcited ? 1.15 + Math.sin(t * 11) * 0.38 : 0;
      const giggleShake = isGiggle ? 0.45 + Math.sin(t * 16) * 0.2 : 0;
      const gentleCover = isGentle ? 0.92 : 0;
      const eatRaise = isEating ? 0.72 + Math.sin(t * 10) * 0.14 : 0;

      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.z,
        0.22 + idleSway + wave + giggleShake + gentleCover,
        dt * 9
      );
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.z,
        -0.22 - idleSway - wave - giggleShake - gentleCover - eatRaise,
        dt * 9
      );
    }

    // 10. Swinging Golden Collar Bell
    if (bellRef.current) {
      const bellSwing = Math.sin(t * (isExcited ? 12 : 3.2)) * (isExcited ? 0.25 : 0.05) + bounceVal.current * 0.8;
      bellRef.current.rotation.z = bellSwing;
    }

    // 11. Multi-Segment Flowing S-Curve Cat Tail!
    const tailSpeed = isExcited || isGiggle ? 7.5 : isNightSleep ? 1.4 : 2.8;
    const tailAmp = isExcited ? 0.26 : isNightSleep ? 0.1 : 0.18;
    tailSegRefs.current.forEach((seg, i) => {
      if (!seg) return;
      seg.rotation.z = Math.sin(t * tailSpeed - i * 0.65) * tailAmp;
      seg.rotation.x = 0.16 + Math.cos(t * tailSpeed * 0.5 - i * 0.5) * 0.06;
    });
  });

  const handleBodyTap = (part: 'head' | 'nose' | 'belly' | 'ear' | 'paw', e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const store = useGameStore.getState();
    const childName = store.parentSettings.childName || 'Khushi';
    const childNameTe = childName.toLowerCase() === 'khushi' ? 'ఖుషి' : childName;
    const { isGentleRedirect } = store.registerPoke();
    triggerBounce(0.26);

    if (isGentleRedirect) {
      sfxEngine.playBoing();
      tomSpeak(
        {
          en: `Ayyo, ouch! Gentle hands please, ${childName}! Can you pat my head softly?`,
          teScript: `అయ్యో, నొప్పి! మెల్లగా తాకు ${childNameTe}! నా తల మీద మెల్లగా నిమురు!`,
          teTranslit: `Ayyo, noppi! Mellagā tāku ${childName}! Nā tala mīda mellagā nimuru!`,
        },
        { mood: 'gentle', particles: 'hearts' }
      );
      store.recordWordPracticed('Gentle Hands (మెల్లగా)');
      return;
    }

    if (part === 'head') {
      sfxEngine.playPurr();
      tomSpeak(
        {
          en: 'Purrrr! I love gentle pets on my head!',
          teScript: 'భలే హాయిగా ఉంది! ఇది నా తల!',
          teTranslit: 'Bhalē hāyigā undi! Idi nā tala (head)!',
        },
        { mood: 'happy', particles: 'hearts' }
      );
      store.recordWordPracticed('Head (తల)');
    } else if (part === 'nose') {
      sfxEngine.playBoing();
      tomSpeak(
        {
          en: 'Boop! Hehe, you touched my pink nose!',
          teScript: 'బూప్! ఇది నా ముక్కు!',
          teTranslit: 'Boop! Idi nā mukku (nose)!',
        },
        { mood: 'giggle', particles: 'sparkles' }
      );
      store.recordWordPracticed('Nose (ముక్కు)');
    } else if (part === 'belly') {
      sfxEngine.playGiggle();
      tomSpeak(
        {
          en: 'Haha, that tickles my tummy!',
          teScript: 'హహహా! నా పొట్ట మీద గిలిగింతలు!',
          teTranslit: 'Hahaha! Nā poṭṭa (tummy) mīda giligintalu!',
        },
        { mood: 'giggle', particles: 'sparkles' }
      );
      store.recordWordPracticed('Tummy (పొట్ట)');
    } else if (part === 'ear') {
      sfxEngine.playPop();
      tomSpeak(
        {
          en: 'Wiggle wiggle! Those are my ears! I can hear you!',
          teScript: 'ఇవి నా చెవులు! నీ మాటలు నాకు బాగా వినిపిస్తున్నాయి!',
          teTranslit: 'Ivi nā chevulu (ears)! Nī māṭalu nāku bāgā vinipistunnāyi!',
        },
        { mood: 'excited', particles: 'sparkles' }
      );
      store.recordWordPracticed('Ears (చెవులు)');
    } else if (part === 'paw') {
      sfxEngine.playStarChime();
      tomSpeak(
        {
          en: `High five, ${childName}! Yay! Those are my hands!`,
          teScript: `హై ఫైవ్ ${childNameTe}! ఇవి నా చేతులు!`,
          teTranslit: `High five ${childName}! Ivi nā chētulu (hands)!`,
        },
        { mood: 'proud', particles: 'stars' }
      );
      store.recordWordPracticed('Hands (చేతులు)');
    }
  };

  const furTint = tomMood === 'spicy' ? '#fca5a5' : '#ffffff';
  const creamFur = '#f8fafc';
  const earPink = '#fda4af';

  const furMaterialProps = {
    map: textures.furMap,
    bumpMap: textures.furBump,
    bumpScale: 0.015,
    color: furTint,
    roughness: 0.72,
    metalness: 0.02,
    sheen: 0.85,
    sheenRoughness: 0.6,
    sheenColor: '#e2e8f0',
  };

  return (
    <group ref={rootRef} position={[0, -0.38, 0]}>
      {/* Torso Group */}
      <group ref={torsoRef}>
        {/* Plush Torso */}
        <mesh
          position={[0, 0.2, 0]}
          castShadow
          receiveShadow
          onClick={(e) => handleBodyTap('belly', e)}
        >
          <capsuleGeometry args={[0.57, 0.62, 24, 32]} />
          <meshPhysicalMaterial {...furMaterialProps} />
        </mesh>

        {/* Soft Cream Belly Patch */}
        <mesh
          position={[0, 0.16, 0.43]}
          scale={[0.84, 0.96, 0.44]}
          onClick={(e) => handleBodyTap('belly', e)}
        >
          <sphereGeometry args={[0.48, 28, 28]} />
          <meshPhysicalMaterial
            color={creamFur}
            bumpMap={textures.furBump}
            bumpScale={0.01}
            roughness={0.78}
            sheen={0.7}
            sheenColor="#ffffff"
          />
        </mesh>

        {/* Cute Red Collar + Swinging Golden Bell */}
        <mesh position={[0, 0.58, 0.02]} rotation={[Math.PI / 2 + 0.06, 0, 0]} castShadow>
          <torusGeometry args={[0.56, 0.068, 16, 40]} />
          <meshPhysicalMaterial color="#ef4444" roughness={0.32} clearcoat={0.5} />
        </mesh>
        <group ref={bellRef} position={[0, 0.55, 0.61]}>
          <mesh position={[0, -0.08, 0]} castShadow>
            <sphereGeometry args={[0.11, 20, 20]} />
            <meshStandardMaterial color="#facc15" metalness={0.78} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.11, 0.095]}>
            <sphereGeometry args={[0.028, 10, 10]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
        </group>

        {/* Left Arm + Paw with Pink Toe-Beans */}
        <group ref={leftArmRef} position={[-0.58, 0.42, 0.08]}>
          <mesh
            position={[-0.1, -0.22, 0.1]}
            rotation={[0.25, 0, 0.25]}
            castShadow
            onClick={(e) => handleBodyTap('paw', e)}
          >
            <capsuleGeometry args={[0.15, 0.4, 16, 20]} />
            <meshPhysicalMaterial {...furMaterialProps} />
          </mesh>
          <group position={[-0.18, -0.45, 0.2]} onClick={(e) => handleBodyTap('paw', e)}>
            <mesh castShadow>
              <sphereGeometry args={[0.17, 20, 20]} />
              <meshPhysicalMaterial color={creamFur} roughness={0.75} sheen={0.6} />
            </mesh>
            <mesh position={[0, -0.02, 0.145]} scale={[1, 0.85, 0.4]}>
              <sphereGeometry args={[0.068, 12, 12]} />
              <meshStandardMaterial color={earPink} roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Right Arm + Paw with Pink Toe-Beans */}
        <group ref={rightArmRef} position={[0.58, 0.42, 0.08]}>
          <mesh
            position={[0.1, -0.22, 0.1]}
            rotation={[0.25, 0, -0.25]}
            castShadow
            onClick={(e) => handleBodyTap('paw', e)}
          >
            <capsuleGeometry args={[0.15, 0.4, 16, 20]} />
            <meshPhysicalMaterial {...furMaterialProps} />
          </mesh>
          <group position={[0.18, -0.45, 0.2]} onClick={(e) => handleBodyTap('paw', e)}>
            <mesh castShadow>
              <sphereGeometry args={[0.17, 20, 20]} />
              <meshPhysicalMaterial color={creamFur} roughness={0.75} sheen={0.6} />
            </mesh>
            <mesh position={[0, -0.02, 0.145]} scale={[1, 0.85, 0.4]}>
              <sphereGeometry args={[0.068, 12, 12]} />
              <meshStandardMaterial color={earPink} roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Plush Feet */}
        {[-0.31, 0.31].map((x, idx) => (
          <group key={idx} position={[x, -0.46, 0.18]}>
            <mesh scale={[1.05, 0.65, 1.38]} castShadow receiveShadow>
              <sphereGeometry args={[0.22, 20, 20]} />
              <meshPhysicalMaterial color={creamFur} roughness={0.75} sheen={0.6} />
            </mesh>
          </group>
        ))}

        {/* Articulated Multi-Segment Flowing Cat Tail (curves playfully out to the side so it's visible!) */}
        <group position={[0.38, -0.25, -0.35]} rotation={[0.1, 0.2, -0.62]}>
          {Array.from({ length: TAIL_SEGMENTS }).reduceRight<React.ReactNode>(
            (child, _, i) => (
              <group
                key={i}
                ref={(el) => {
                  tailSegRefs.current[i] = el;
                }}
                position={[0, i === 0 ? 0 : 0.24, i === 0 ? 0 : -0.05]}
              >
                <mesh position={[0, 0.12, -0.02]} castShadow>
                  <capsuleGeometry args={[0.105 - i * 0.006, 0.16, 10, 14]} />
                  {i === TAIL_SEGMENTS - 1 ? (
                    <meshPhysicalMaterial color={creamFur} roughness={0.75} sheen={0.7} />
                  ) : (
                    <meshPhysicalMaterial {...furMaterialProps} />
                  )}
                </mesh>
                {child}
              </group>
            ),
            null
          )}
        </group>

        {/* Sculpted Head Group */}
        <group ref={headRef} position={[0, 1.18, 0.05]}>
          {/* Main Head */}
          <mesh
            scale={[1.06, 0.96, 0.98]}
            castShadow
            receiveShadow
            onClick={(e) => handleBodyTap('head', e)}
          >
            <sphereGeometry args={[0.72, 40, 40]} />
            <meshPhysicalMaterial {...furMaterialProps} />
          </mesh>

          {/* Cute Head-Top Fur Tuft */}
          <mesh position={[-0.05, 0.69, 0.12]} rotation={[0.2, 0, 0.25]} castShadow>
            <coneGeometry args={[0.08, 0.22, 12]} />
            <meshPhysicalMaterial {...furMaterialProps} />
          </mesh>
          <mesh position={[0.05, 0.68, 0.14]} rotation={[0.25, 0, -0.22]} castShadow>
            <coneGeometry args={[0.065, 0.18, 12]} />
            <meshPhysicalMaterial {...furMaterialProps} />
          </mesh>

          {/* Forehead Tabby Stripes */}
          {[-0.15, 0, 0.15].map((x, idx) => (
            <mesh key={idx} position={[x, 0.48, 0.54]} rotation={[0.48, 0, 0]}>
              <capsuleGeometry args={[0.03, 0.17, 8, 10]} />
              <meshStandardMaterial color="#475569" roughness={0.8} />
            </mesh>
          ))}

          {/* Left Articulated Ear */}
          <group ref={leftEarRef} position={[-0.47, 0.56, -0.02]} rotation={[0.06, -0.1, 0.26]}>
            <mesh castShadow onClick={(e) => handleBodyTap('ear', e)}>
              <coneGeometry args={[0.26, 0.52, 24]} />
              <meshPhysicalMaterial {...furMaterialProps} />
            </mesh>
            <mesh position={[0, -0.03, 0.095]} scale={[0.6, 0.68, 0.45]} onClick={(e) => handleBodyTap('ear', e)}>
              <coneGeometry args={[0.25, 0.46, 20]} />
              <meshPhysicalMaterial color={earPink} roughness={0.7} sheen={0.5} />
            </mesh>
          </group>

          {/* Right Articulated Ear */}
          <group ref={rightEarRef} position={[0.47, 0.56, -0.02]} rotation={[0.06, 0.1, -0.26]}>
            <mesh castShadow onClick={(e) => handleBodyTap('ear', e)}>
              <coneGeometry args={[0.26, 0.52, 24]} />
              <meshPhysicalMaterial {...furMaterialProps} />
            </mesh>
            <mesh position={[0, -0.03, 0.095]} scale={[0.6, 0.68, 0.45]} onClick={(e) => handleBodyTap('ear', e)}>
              <coneGeometry args={[0.25, 0.46, 20]} />
              <meshPhysicalMaterial color={earPink} roughness={0.7} sheen={0.5} />
            </mesh>
          </group>

          {/* Expressive Horizontal Eyebrows */}
          <mesh ref={leftBrowRef} position={[-0.26, 0.37, 0.63]} rotation={[0, 0, Math.PI / 2 - 0.05]}>
            <capsuleGeometry args={[0.026, 0.16, 8, 10]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>
          <mesh ref={rightBrowRef} position={[0.26, 0.37, 0.63]} rotation={[0, 0, Math.PI / 2 + 0.05]}>
            <capsuleGeometry args={[0.026, 0.16, 8, 10]} />
            <meshStandardMaterial color="#475569" roughness={0.75} />
          </mesh>

          {/* Pixar-Style Glossy Luminous Eyes */}
          {[-0.255, 0.255].map((x, idx) => (
            <group key={idx} position={[x, 0.13, 0.56]}>
              <group ref={idx === 0 ? leftEyeGroupRef : rightEyeGroupRef}>
                {/* Glossy Sclera */}
                <mesh>
                  <sphereGeometry args={[0.185, 28, 28]} />
                  <meshPhysicalMaterial color="#ffffff" roughness={0.08} clearcoat={1} clearcoatRoughness={0.05} />
                </mesh>
                {/* Radial Emerald-Gold Iris */}
                <mesh position={[0, 0, 0.125]} rotation={[0, 0, 0]}>
                  <sphereGeometry args={[0.118, 24, 24]} />
                  <meshPhysicalMaterial
                    map={textures.irisMap}
                    roughness={0.12}
                    clearcoat={1}
                    clearcoatRoughness={0.04}
                  />
                </mesh>
                {/* Dilating Pupil */}
                <mesh ref={idx === 0 ? leftPupilRef : rightPupilRef} position={[0, 0, 0.19]}>
                  <sphereGeometry args={[0.066, 20, 20]} />
                  <meshStandardMaterial color="#020617" roughness={0.05} />
                </mesh>
                {/* Primary & Secondary Catchlights */}
                <mesh position={[-0.042, 0.052, 0.232]}>
                  <sphereGeometry args={[0.032, 12, 12]} />
                  <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.9} />
                </mesh>
                <mesh position={[0.038, -0.035, 0.23]}>
                  <sphereGeometry args={[0.015, 10, 10]} />
                  <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
                </mesh>
              </group>

              {/* Upper Eyelid */}
              <mesh
                ref={idx === 0 ? leftUpperLidRef : rightUpperLidRef}
                position={[0, 0.08, 0.03]}
                scale={[1.06, 0.01, 1.06]}
                visible={false}
              >
                <sphereGeometry args={[0.192, 20, 20]} />
                <meshPhysicalMaterial {...furMaterialProps} />
              </mesh>
            </group>
          ))}

          {/* Soft Rosy Blush Cheeks */}
          <mesh position={[-0.47, -0.07, 0.52]} scale={[1.25, 0.72, 0.35]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color="#fb7185"
              transparent
              opacity={tomMood === 'spicy' || tomMood === 'giggle' ? 0.65 : 0.38}
            />
          </mesh>
          <mesh position={[0.47, -0.07, 0.52]} scale={[1.25, 0.72, 0.35]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial
              color="#fb7185"
              transparent
              opacity={tomMood === 'spicy' || tomMood === 'giggle' ? 0.65 : 0.38}
            />
          </mesh>

          {/* Plush Cream Muzzle Cheeks + Chin */}
          <mesh position={[-0.145, -0.135, 0.62]} scale={[1.08, 0.86, 0.76]}>
            <sphereGeometry args={[0.185, 24, 24]} />
            <meshPhysicalMaterial color={creamFur} roughness={0.72} sheen={0.7} />
          </mesh>
          <mesh position={[0.145, -0.135, 0.62]} scale={[1.08, 0.86, 0.76]}>
            <sphereGeometry args={[0.185, 24, 24]} />
            <meshPhysicalMaterial color={creamFur} roughness={0.72} sheen={0.7} />
          </mesh>

          {/* Glossy Wet Pink Cat Nose (Clickable!) */}
          <mesh
            position={[0, -0.045, 0.75]}
            rotation={[Math.PI, 0, 0]}
            scale={[1.1, 0.9, 0.8]}
            onClick={(e) => handleBodyTap('nose', e)}
          >
            <coneGeometry args={[0.085, 0.095, 16]} />
            <meshPhysicalMaterial color="#fb7185" roughness={0.18} clearcoat={0.9} clearcoatRoughness={0.1} />
          </mesh>

          {/* Articulated Lip-Sync Mouth + Cute Pink Tongue */}
          <group ref={jawGroupRef} position={[0, -0.22, 0.65]} scale={[1, 0.16, 0.55]}>
            {/* Dark mouth cavity */}
            <mesh>
              <sphereGeometry args={[0.145, 20, 20]} />
              <meshStandardMaterial color="#881337" roughness={0.55} />
            </mesh>
            {/* Pink animated tongue */}
            <mesh ref={tongueRef} position={[0, -0.04, 0.04]} scale={[0.72, 0.45, 0.9]} visible={false}>
              <sphereGeometry args={[0.11, 16, 16]} />
              <meshPhysicalMaterial color="#fb7185" roughness={0.3} clearcoat={0.5} />
            </mesh>
          </group>

          {/* Curved Horizontal Whiskers */}
          {[-1, 1].map((side) =>
            [-0.08, -0.15, -0.22].map((y, idx) => (
              <mesh
                key={`${side}-${idx}`}
                position={[side * 0.47, y, 0.57]}
                rotation={[0, side * -0.22, Math.PI / 2 + side * (0.14 - idx * 0.14)]}
              >
                <cylinderGeometry args={[0.008, 0.004, 0.42, 8]} />
                <meshStandardMaterial color="#334155" roughness={0.4} />
              </mesh>
            ))
          )}
        </group>
      </group>
    </group>
  );
}
