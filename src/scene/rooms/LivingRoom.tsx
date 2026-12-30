export function LivingRoom() {
  return (
    <group>
      {/* Warm wooden floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#fde68a" roughness={0.85} />
      </mesh>

      {/* Cozy round play rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.94, 0.2]} receiveShadow>
        <circleGeometry args={[2.1, 40]} />
        <meshStandardMaterial color="#a5b4fc" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.935, 0.2]}>
        <ringGeometry args={[1.65, 1.95, 40]} />
        <meshStandardMaterial color="#fef08a" roughness={0.95} />
      </mesh>

      {/* Cheerful pastel back wall */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[16, 8]} />
        <meshStandardMaterial color="#e0f2fe" roughness={0.9} />
      </mesh>

      {/* Sunlit window frame */}
      <group position={[-1.9, 1.8, -3.14]}>
        <mesh>
          <planeGeometry args={[1.6, 1.5]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#bae6fd" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0.35, 0.3, 0.02]}>
          <circleGeometry args={[0.25, 20]} />
          <meshStandardMaterial color="#fde047" emissive="#fde047" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Colorful toy blocks in background */}
      <mesh position={[1.85, -0.68, -1.2]} rotation={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[0.52, 0.52, 0.52]} />
        <meshStandardMaterial color="#fb7185" roughness={0.5} />
      </mesh>
      <mesh position={[2.35, -0.74, -0.9]} rotation={[0, -0.25, 0]} castShadow>
        <boxGeometry args={[0.42, 0.42, 0.42]} />
        <meshStandardMaterial color="#34d399" roughness={0.5} />
      </mesh>
      <mesh position={[1.95, -0.22, -1.15]} rotation={[0, 0.7, 0]} castShadow>
        <coneGeometry args={[0.32, 0.48, 4]} />
        <meshStandardMaterial color="#facc15" roughness={0.5} />
      </mesh>
    </group>
  );
}
