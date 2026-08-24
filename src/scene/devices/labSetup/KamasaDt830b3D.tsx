import React, { useMemo } from 'react';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { ComponentDef } from '../../../store';
import { useStore } from '../../../store';

interface Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const KamasaDt830b3D: React.FC<Props> = ({ data }) => {
  const simState = useStore(s => s.simulationState[data.id]) || {};
  const labBench = useStore(s => s.simulationState['lab-workbench-1']) || {};
  const setSimState = useStore(s => s.setSimulationState);
  const setHoveredPin = useStore(s => s.setHoveredPin);

  const range = simState.range || 'DCV_20';
  const isPowered = range !== 'OFF';
  
  const switchAngle = useMemo(() => {
    const angles: Record<string, number> = {
      'OFF': 0, 'DCV_20': 0.35, 'DCV_200': 0.7, 'DCV_1000': 1.05,
      'ACV_750': -0.35, 'ACV_200': -0.7, 'DCA_200M': -2.1, 'DCA_10A': -2.45,
      'OHM_200': 2.8, 'DIODE': 3.14
    };
    return angles[range] || 0;
  }, [range]);

  const displayReading = useMemo(() => {
    if (!isPowered) return '';
    const val = labBench.buckVoltage !== undefined ? labBench.buckVoltage : 5.02;
    if (range === 'DCV_20') return val.toFixed(2);
    if (range === 'DCV_200') return val.toFixed(1);
    if (range === 'DCV_1000') return val.toFixed(0);
    if (range === 'ACV_750' || range === 'ACV_200') return '0.0';
    if (range === 'OHM_200') return '1.0';
    if (range === 'DIODE') return '.712';
    return val.toFixed(2);
  }, [isPowered, range, simState.measuredVoltage]);

  // Overall scale variables for the 3.2 x 1.15 x 5.7 dimension
  const w = 3.2;
  const h = 1.15;
  const d = 5.7;

  return (
    <group position={data.position}>
      {/* Heavy-duty Orange Rubber/Plastic Protective Holster */}
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#ea580c" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Recessed Top Bezel (Black Facia) */}
      <mesh position={[0, h + 0.02, 0]} receiveShadow>
        <boxGeometry args={[w - 0.2, 0.04, d - 0.2]} />
        <meshStandardMaterial color="#18181b" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* 3.5 Digit LCD Screen */}
      <group position={[0, h + 0.05, -1.5]}>
        <mesh>
          <boxGeometry args={[2.2, 0.02, 1.2]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <planeGeometry args={[2.0, 1.0]} />
          <meshStandardMaterial
            color={isPowered ? "#99b898" : "#4a5568"}
            emissive={isPowered ? "#2d4a2d" : "#000000"}
            emissiveIntensity={0.3}
            roughness={0.3}
          />
        </mesh>
        {isPowered && (
          <Text
            position={[0.8, 0.03, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.7}
            color="#0a1a0a"
            anchorX="right"
            anchorY="middle"
          >
            {displayReading}
          </Text>
        )}
      </group>

      {/* KAMASA Brand Logo & Model */}
      <group position={[0, h + 0.05, -0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text fontSize={0.25} color="#eab308" anchorX="center" anchorY="middle">
          KAMASA
        </Text>
        <Text position={[0, -0.25, 0]} fontSize={0.15} color="#ffffff" anchorX="center" anchorY="middle">
          DT830B MULTITESTER
        </Text>
      </group>

      {/* Rotary Selector Dial */}
      <group
        position={[0, h + 0.05, 0.7]}
        rotation={[0, switchAngle, 0]}
        onClick={(e) => {
          e.stopPropagation();
          const ranges = ['OFF', 'DCV_20', 'DCV_200', 'DCV_1000', 'ACV_750', 'ACV_200', 'DCA_200M', 'DCA_10A', 'OHM_200', 'DIODE'];
          const nextIdx = (ranges.indexOf(range) + 1) % ranges.length;
          setSimState(data.id, { range: ranges[nextIdx] });
        }}
      >
        {/* Dial Base */}
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.9, 1.0, 0.2, 32]} />
          <meshStandardMaterial color="#c2410c" roughness={0.4} />
        </mesh>
        {/* Central Ridge Pointer */}
        <mesh position={[0, 0.25, -0.3]}>
          <boxGeometry args={[0.25, 0.1, 0.9]} />
          <meshStandardMaterial color="#9a3412" roughness={0.4} />
        </mesh>
        {/* Pointer Tip Indicator */}
        <mesh position={[0, 0.3, -0.7]}>
          <coneGeometry args={[0.1, 0.2, 16]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Range Scale Graphics (Surrounding Dial) */}
      <group position={[0, h + 0.05, 0.7]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text position={[0, 1.25, 0]} fontSize={0.15} color="#ef4444" anchorX="center">OFF</Text>
        <Text position={[1.1, 0.7, 0]} fontSize={0.12} color="#38bdf8">20V</Text>
        <Text position={[1.25, 0.0, 0]} fontSize={0.12} color="#38bdf8">200V</Text>
        <Text position={[1.1, -0.7, 0]} fontSize={0.12} color="#38bdf8">1000V</Text>
        <Text position={[-1.1, 0.7, 0]} fontSize={0.12} color="#f59e0b">750V~</Text>
        <Text position={[-1.25, 0.0, 0]} fontSize={0.12} color="#22c55e">200Ω</Text>
        <Text position={[-1.1, -0.7, 0]} fontSize={0.12} color="#ec4899">10A</Text>
      </group>

      {/* 3 Banana Jacks (10A, VΩmA, COM) */}
      {data.pins.map((pin) => {
        const isCom = pin.name.includes('COM');
        const is10A = pin.name.includes('10A');
        const ringColor = isCom ? '#18181b' : (is10A ? '#e11d48' : '#dc2626');
        
        return (
          <group
            key={pin.id}
            position={pin.position}
            onPointerOver={(e) => { e.stopPropagation(); setHoveredPin(pin.id); }}
            onPointerOut={() => setHoveredPin(null)}
          >
            {/* Jack Outer Bezel */}
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.25, 0.28, 0.1, 16]} />
              <meshStandardMaterial color={ringColor} roughness={0.3} />
            </mesh>
            {/* Jack Center Hole */}
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.1, 16]} />
              <meshStandardMaterial color="#09090b" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Label */}
            <Text
              position={[0, 0.15, 0.35]}
              rotation={[-Math.PI / 2, 0, 0]}
              fontSize={0.1}
              color="#e4e4e7"
              anchorX="center"
              anchorY="middle"
            >
              {isCom ? 'COM' : (is10A ? '10A' : 'VΩmA')}
            </Text>
          </group>
        );
      })}
    </group>
  );
};
