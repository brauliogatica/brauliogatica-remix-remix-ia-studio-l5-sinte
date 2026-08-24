import React from 'react';
import { ComponentDef } from '../../../store';
import { useStore } from '../../../store';

interface Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const MiniBreadboard1703D: React.FC<Props> = ({ data }) => {
  const setHoveredPin = useStore(s => s.setHoveredPin);

  return (
    <group position={data.position}>
      {/* 170-Point Compact White Breadboard Body */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.16, 1.8]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>

      {/* Central Divider Notch */}
      <mesh position={[0, 0.165, 0]}>
        <boxGeometry args={[2.3, 0.005, 0.08]} />
        <meshStandardMaterial color="#cbd5e1" />
      </mesh>

      {/* Tie-Point Columns Grid */}
      {Array.from({ length: 17 }).map((_, i) => (
        <mesh key={i} position={[-1.1 + i * 0.138, 0.165, 0]}>
          <boxGeometry args={[0.05, 0.005, 1.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
      ))}

      {/* Interactive Pin Touch Points */}
      {data.pins.map(pin => (
        <group
          key={pin.id}
          position={pin.position}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredPin(pin.id); }}
          onPointerOut={() => setHoveredPin(null)}
        >
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.08, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
