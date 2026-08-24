import React from 'react';
import { Text } from '@react-three/drei';
import { ComponentDef } from '../../../store';
import { useStore } from '../../../store';

interface Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const ProMiniCnc3D: React.FC<Props> = ({ data }) => {
  const setHoveredPin = useStore(s => s.setHoveredPin);
  const simState = useStore(s => s.simulationState[data.id]) || {};

  return (
    <group position={data.position}>
      {/* 830-Point White Breadboard Base */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 0.16, 2.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>

      {/* Red & Blue Power Rail Silk Lines */}
      <mesh position={[0, 0.165, -0.95]}>
        <boxGeometry args={[4.8, 0.005, 0.04]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      <mesh position={[0, 0.165, -0.85]}>
        <boxGeometry args={[4.8, 0.005, 0.04]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      <mesh position={[0, 0.165, 0.85]}>
        <boxGeometry args={[4.8, 0.005, 0.04]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      <mesh position={[0, 0.165, 0.95]}>
        <boxGeometry args={[4.8, 0.005, 0.04]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>

      {/* Breadboard Tie-point Grid Holes Texture */}
      {Array.from({ length: 24 }).map((_, i) => (
        <mesh key={i} position={[-2.2 + i * 0.19, 0.165, 0]}>
          <boxGeometry args={[0.06, 0.005, 1.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.9} />
        </mesh>
      ))}

      {/* --- MODULE 1: Arduino Pro Mini (Blue PCB ATmega328P) at position [0.5, 0.22, 0] --- */}
      <group position={[0.5, 0.22, 0]}>
        {/* PCB */}
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.06, 0.85]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>
        {/* ATmega328P TQFP */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.35, 0.04, 0.35]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} />
        </mesh>
        {/* Reset Button */}
        <mesh position={[-0.45, 0.05, 0]}>
          <boxGeometry args={[0.12, 0.06, 0.12]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* Text */}
        <Text position={[0.2, 0.04, 0.28]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.045} color="#ffffff">
          Pro Mini 5V/16MHz
        </Text>
      </group>

      {/* --- MODULE 2: Olimex FTDI Basic USB Serial Programmer (Green PCB with Holographic Sticker) --- */}
      <group position={[1.8, 0.22, 0]}>
        {/* Green PCB */}
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.06, 0.75]} />
          <meshStandardMaterial color="#15803d" roughness={0.4} />
        </mesh>
        {/* FT232RL Chip */}
        <mesh position={[-0.1, 0.04, 0]}>
          <boxGeometry args={[0.35, 0.04, 0.3]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
        {/* Holographic QC PASS Round Sticker (as in Photo 6) */}
        <mesh position={[0.2, 0.045, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.005, 16]} />
          <meshStandardMaterial color="#a7f3d0" metalness={0.9} roughness={0.1} />
        </mesh>
        <Text position={[0.2, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.035} color="#064e3b" anchorX="center" anchorY="middle">
          QC PASS
        </Text>
        {/* Olimex Logo Text */}
        <Text position={[-0.1, 0.04, 0.26]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.035} color="#ffffff">
          www.olimex.cl
        </Text>
        {/* Mini/Micro USB Port on outer edge */}
        <mesh position={[0.55, 0.04, 0]}>
          <boxGeometry args={[0.2, 0.12, 0.28]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
      </group>

      {/* --- MODULE 3: Stepper Driver A4988 #1 (Green PCB Top) at [-1.0, 0.24, -0.45] --- */}
      <group position={[-1.0, 0.24, -0.45]}>
        {/* Green Carrier PCB */}
        <mesh castShadow>
          <boxGeometry args={[0.85, 0.06, 0.75]} />
          <meshStandardMaterial color="#16a34a" roughness={0.4} />
        </mesh>
        {/* LED X */}
        <mesh position={[0.2, 0.05, 0.2]}>
          <boxGeometry args={[0.04, 0.02, 0.08]} />
          <meshStandardMaterial color={simState.stepX ? "#22c55e" : "#064e3b"} emissive={simState.stepX ? "#22c55e" : "#000000"} emissiveIntensity={simState.stepX ? 1.0 : 0} />
        </mesh>
        {/* LED Y */}
        <mesh position={[0.2, 0.05, 0.2]}>
          <boxGeometry args={[0.04, 0.02, 0.08]} />
          <meshStandardMaterial color={simState.stepY ? "#38bdf8" : "#0c4a6e"} emissive={simState.stepY ? "#38bdf8" : "#000000"} emissiveIntensity={simState.stepY ? 1.0 : 0} />
        </mesh>
        {/* A4988 QFN Chip / Black package */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.28, 0.03, 0.28]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
        {/* Metallic Current Adjustment Trimmer Pot */}
        <mesh position={[-0.25, 0.05, -0.2]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
        {/* Text */}
        <Text position={[0, 0.045, 0.24]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.04} color="#ffffff" anchorX="center">
          A4988 #1 (X)
        </Text>
      </group>

      {/* --- MODULE 4: Stepper Driver A4988 #2 (Green PCB Center-Top) at [-1.8, 0.24, -0.45] --- */}
      <group position={[-1.8, 0.24, -0.45]}>
        {/* Green Carrier PCB */}
        <mesh castShadow>
          <boxGeometry args={[0.85, 0.06, 0.75]} />
          <meshStandardMaterial color="#16a34a" roughness={0.4} />
        </mesh>
        {/* A4988 QFN Chip */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.28, 0.03, 0.28]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
        {/* Trimmer */}
        <mesh position={[-0.25, 0.05, -0.2]}>
          <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
        <Text position={[0, 0.045, 0.24]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.04} color="#ffffff" anchorX="center">
          A4988 #2 (Y)
        </Text>
      </group>

      {/* Discrete 100uF Electrolytic Capacitor (as seen in photo 6 near A4988) */}
      <group position={[-0.8, 0.30, 0.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.25, 12]} />
          <meshStandardMaterial color="#18181b" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.01, 12]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
        </mesh>
      </group>

      {/* Realistic Curved Breadboard Jumper Wires (Matching photo 6) */}
      {/* Red Power Loop */}
      <mesh position={[-1.4, 0.32, -0.75]} rotation={[0, 0, Math.PI / 6]}>
        <torusGeometry args={[0.45, 0.02, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
      {/* Green Step Wire */}
      <mesh position={[-0.4, 0.28, 0.2]} rotation={[0, 0, -Math.PI / 4]}>
        <torusGeometry args={[0.4, 0.02, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#16a34a" roughness={0.4} />
      </mesh>
      {/* Blue / Yellow Dir Wires */}
      <mesh position={[-0.3, 0.30, 0.35]} rotation={[0, 0, -Math.PI / 5]}>
        <torusGeometry args={[0.5, 0.02, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#2563eb" roughness={0.4} />
      </mesh>
      <mesh position={[-0.35, 0.32, 0.45]} rotation={[0, 0, -Math.PI / 5]}>
        <torusGeometry args={[0.55, 0.02, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#eab308" roughness={0.4} />
      </mesh>

      {/* Interactive Pin Touch Points */}
      {data.pins.map(pin => (
        <group
          key={pin.id}
          position={pin.position}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredPin(pin.id); }}
          onPointerOut={() => setHoveredPin(null)}
        >
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.08, 8]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
