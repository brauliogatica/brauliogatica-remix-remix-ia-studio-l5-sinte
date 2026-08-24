import React from 'react';
import { Text } from '@react-three/drei';
import { ComponentDef } from '../../../store';
import { useStore } from '../../../store';

interface Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const L293dMotorShield3D: React.FC<Props> = ({ data }) => {
  const simState = useStore(s => s.simulationState[data.id]) || {};
  const setHoveredPin = useStore(s => s.setHoveredPin);

  const isPowered = simState.isPowered !== false;

  return (
    <group position={data.position}>
      {/* Blue FR4 Shield PCB */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.08, 2.3]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.4} metalness={0.1} />
      </mesh>

      {/* Silkscreen text */}
      <group position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text position={[-0.4, 0.7, 0]} fontSize={0.10} color="#ffffff">
          MH Electronics
        </Text>
        <Text position={[-0.4, -0.6, 0]} fontSize={0.06} color="#ffffff">
          Motor Shield L293D
        </Text>
        <Text position={[0.7, 0.8, 0]} fontSize={0.05} color="#ffffff">
          M1  M2
        </Text>
        <Text position={[0.7, -0.8, 0]} fontSize={0.05} color="#ffffff">
          M3  M4
        </Text>
      </group>

      {/* Blue Screw Terminal Blocks (Top: M1/M2, Bottom: M3/M4) */}
      {/* Top 5-Pin Blue Terminal */}
      <group position={[-0.6, 0.28, -0.95]}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.38, 0.32]} />
          <meshStandardMaterial color="#2563eb" roughness={0.4} />
        </mesh>
        {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => (
          <mesh key={i} position={[x, 0.18, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.04, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Bottom 5-Pin Blue Terminal */}
      <group position={[-0.6, 0.28, 0.95]}>
        <mesh castShadow>
          <boxGeometry args={[1.2, 0.38, 0.32]} />
          <meshStandardMaterial color="#2563eb" roughness={0.4} />
        </mesh>
        {[-0.4, -0.2, 0, 0.2, 0.4].map((x, i) => (
          <mesh key={i} position={[x, 0.18, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.04, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 2-Pin Blue Terminal for EXT_PWR */}
      <group position={[0.7, 0.28, 0.95]}>
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.38, 0.32]} />
          <meshStandardMaterial color="#2563eb" roughness={0.4} />
        </mesh>
        {[-0.12, 0.12].map((x, i) => (
          <mesh key={i} position={[x, 0.18, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.04, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 2x L293D DIP-16 Driver ICs */}
      {/* Top L293D (IC2 for M1/M2) */}
      <group position={[-0.4, 0.18, -0.45]}>
        <mesh castShadow>
          <boxGeometry args={[0.95, 0.14, 0.42]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} />
        </mesh>
        <Text position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.05} color="#94a3b8">
          L293D
        </Text>
      </group>

      {/* Bottom L293D (IC1 for M3/M4) */}
      <group position={[-0.4, 0.18, 0.45]}>
        <mesh castShadow>
          <boxGeometry args={[0.95, 0.14, 0.42]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} />
        </mesh>
        <Text position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.05} color="#94a3b8">
          L293D
        </Text>
      </group>

      {/* 74HC595N Shift Register (Center DIP-16) */}
      <group position={[-0.4, 0.18, 0.0]}>
        <mesh castShadow>
          <boxGeometry args={[0.95, 0.14, 0.42]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} />
        </mesh>
        <Text position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.05} color="#94a3b8">
          74HC595N
        </Text>
      </group>

      {/* Electrolytic Capacitors (4x Black Radial Cans) */}
      {[-0.9, 0.2, 0.5, 0.8].map((z, i) => (
        <group key={i} position={[-0.95, 0.25, z * 0.8]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.3, 16]} />
            <meshStandardMaterial color="#09090b" roughness={0.4} />
          </mesh>
          {/* Top Metallic Cap */}
          <mesh position={[0, 0.155, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.01, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Green Power LED */}
      <group position={[0.1, 0.16, 0.15]}>
        <mesh>
          <cylinderGeometry args={[0.04, 0.04, 0.08, 12]} />
          <meshStandardMaterial
            color={isPowered ? "#22c55e" : "#15803d"}
            emissive={isPowered ? "#22c55e" : "#000000"}
            emissiveIntensity={isPowered ? 0.9 : 0}
          />
        </mesh>
      </group>

      {/* Reset Tactile Switch */}
      <group position={[0.85, 0.18, 0.5]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.2, 0.08, 0.2]} />
          <meshStandardMaterial color="#64748b" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.06, 12]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>

      {/* Servo Pin Headers (3x2 Male Header Pins) */}
      <group position={[-1.05, 0.22, 0.15]}>
        <mesh>
          <boxGeometry args={[0.25, 0.12, 0.45]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        <Text position={[0, 0.12, -0.3]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.04} color="#ffffff">
          SERVO1 / 2
        </Text>
      </group>

      {/* Right Gray Expansion Connector (As seen in photo 5) */}
      <group position={[1.35, 0.2, -0.5]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.32, 0.8]} />
          <meshStandardMaterial color="#94a3b8" roughness={0.6} />
        </mesh>
      </group>

      {/* Interactive Pin Touch Points */}
      {data.pins.map(pin => (
        <group
          key={pin.id}
          position={pin.position}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredPin(pin.id); }}
          onPointerOut={() => setHoveredPin(null)}
        >
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
