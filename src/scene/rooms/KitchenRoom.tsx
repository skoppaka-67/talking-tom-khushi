export function KitchenRoom() {
  return (
    <group>
      {/* Warm kitchen floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#fed7aa" roughness={0.85} />
      </mesh>

      {/* Kitchen cream wall */}
      <mesh position={[0, 2.2, -3.2]} receiveShadow>
        <planeGeometry args={[16, 8]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.9} />
      </mesh>

      {/* Kitchen counter / shelf behind Tom */}
      <mesh position={[0, -0.1, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 1.7, 1.1]} />
        <meshStandardMaterial color="#fdba74" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.78, -2.45]} castShadow>
        <boxGeometry args={[5.7, 0.14, 1.25]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>

      {/* Cute fruit bowl on counter */}
      <mesh position={[-1.7, 0.96, -2.35]} castShadow>
        <cylinderGeometry args={[0.45, 0.28, 0.22, 20]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.4} />
      </mesh>
      <mesh position={[-1.82, 1.12, -2.35]}>
        <sphereGeometry args={[0.16, 14, 14]} />
        <meshStandardMaterial color="#ef4444" roughness={0.4} />
      </mesh>
      <mesh position={[-1.56, 1.12, -2.3]}>
        <sphereGeometry args={[0.15, 14, 14]} />
        <meshStandardMaterial color="#facc15" roughness={0.4} />
      </mesh>
    </group>
  );
}
