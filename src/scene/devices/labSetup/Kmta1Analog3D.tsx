import React, { useRef, useMemo } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ComponentDef } from '../../../store';
import { useStore } from '../../../store';

interface Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const Kmta1Analog3D: React.FC<Props> = ({ data }) => {
  const simState = useStore(s => s.simulationState[data.id]) || {};
  const labBench = useStore(s => s.simulationState['lab-workbench-1']) || {};
  const setSimState = useStore(s => s.setSimulationState);
  const setHoveredPin = useStore(s => s.setHoveredPin);
  const needleRef = useRef<THREE.Group>(null);

  const range = simState.range || 'DCV_10';
  const inputVoltage = labBench.buckVoltage !== undefined ? labBench.buckVoltage : 5.0;

  const targetAngle = useMemo(() => {
    let fraction = 0;
    if (range === 'DCV_10') fraction = Math.min(1.1, inputVoltage / 10.0);
    else if (range === 'DCV_50') fraction = Math.min(1.1, inputVoltage / 50.0);
    else if (range === 'DCV_250') fraction = Math.min(1.1, inputVoltage / 250.0);
    else if (range === 'DCV_1000') fraction = Math.min(1.1, inputVoltage / 1000.0);
    else if (range === 'OHM_X10') fraction = 0.85;
    else if (range === 'OHM_X1K') fraction = 0.95;
    else fraction = 0.0;
    return -0.6 + fraction * 1.2;
  }, [range, inputVoltage]);

  useFrame((_, delta) => {
    if (needleRef.current) {
      needleRef.current.rotation.z = THREE.MathUtils.damp(
        needleRef.current.rotation.z,
        targetAngle,
        12,
        delta
      );
    }
  });

  const w = 3.6;
  const h = 1.6;
  const d = 5.5;

  return (
    <group position={data.position}>
      {/* Matte Black Molded Plastic Enclosure */}
      <mesh position={[0, h/2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#18181b" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* Galvanometer Meter Window Frame */}
      <mesh position={[0, h + 0.02, -1.0]}>
        <boxGeometry args={[w - 0.4, 0.04, d - 2.5]} />
        <meshStandardMaterial color="#27272a" roughness={0.4} />
      </mesh>

      {/* Meter Scale Face (Off-white with printed arc scales) */}
      <mesh position={[0, h + 0.03, -1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w - 0.6, d - 2.8]} />
        <meshStandardMaterial color="#fafaf9" roughness={0.8} />
      </mesh>

      {/* Parallax Mirror Strip */}
      <mesh position={[0, h + 0.035, -1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[w - 1.0, 0.2]} />
        <meshStandardMaterial color="#d4d4d8" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Meter Text & Labels */}
      <group position={[0, h + 0.04, -1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text position={[0, 0.8, 0]} fontSize={0.12} color="#15803d" anchorX="center">
          Ω OHMS (0 - 2k - ∞)
        </Text>
        <Text position={[0, 0.5, 0]} fontSize={0.11} color="#dc2626" anchorX="center">
          AC 10V / dB
        </Text>
        <Text position={[0, 0.2, 0]} fontSize={0.11} color="#18181b" anchorX="center">
          DC V.mA (0 - 10 - 50 - 250)
        </Text>
        <Text position={[0, -0.6, 0]} fontSize={0.1} color="#52525b" anchorX="center">
          2kΩ/VDC AC · 0dB:1mW/600Ω
        </Text>
      </group>

      {/* Galvanometer Needle Pivot & Moving Pointer */}
      <group position={[0, h + 0.05, 0.2]}>
        {/* Pivot Center Cap */}
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 24]} />
          <meshStandardMaterial color="#09090b" roughness={0.4} />
        </mesh>
        
        {/* Dynamic Deflecting Needle Assembly */}
        <group ref={needleRef} position={[0, 0.05, 0]} rotation={[0, 0, -0.6]}>
          {/* Main Pointer Needle */}
          <mesh position={[0, 0.02, -1.0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.03, 1.8, 8]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
          {/* Counterbalance Tail */}
          <mesh position={[0, 0.02, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
        </group>
      </group>

      {/* Model Name Plate Header Bar */}
      <group position={[0, h + 0.03, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[w - 0.4, 0.4]} />
          <meshStandardMaterial color="#09090b" />
        </mesh>
        <Text position={[0, 0, 0.02]} fontSize={0.16} color="#e4e4e7" anchorX="center" anchorY="middle">
          MODEL KMTA1-09
        </Text>
      </group>

      {/* Rotary Selector Switch (Bottom Center) */}
      <group
        position={[0, h + 0.05, 1.6]}
        onClick={(e) => {
          e.stopPropagation();
          const ranges = ['DCV_10', 'DCV_50', 'DCV_250', 'DCV_1000', 'ACV_250', 'OHM_X10', 'OHM_X1K'];
          const nextIdx = (ranges.indexOf(range) + 1) % ranges.length;
          setSimState(data.id, { range: ranges[nextIdx] });
        }}
      >
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.8, 0.9, 0.2, 32]} />
          <meshStandardMaterial color="#09090b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.22, -0.25]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.25, 0.15, 0.8]} />
          <meshStandardMaterial color="#27272a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.32, -0.55]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Scale Markings Around Knob */}
      <group position={[0, h + 0.05, 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text position={[1.1, -0.4, 0]} fontSize={0.11} color="#ef4444">10V</Text>
        <Text position={[1.1, 0.4, 0]} fontSize={0.11} color="#38bdf8">50V</Text>
        <Text position={[0.5, 1.0, 0]} fontSize={0.11} color="#38bdf8">250V</Text>
        <Text position={[-0.5, 1.0, 0]} fontSize={0.11} color="#f59e0b">1000V</Text>
        <Text position={[-1.1, 0.4, 0]} fontSize={0.11} color="#22c55e">x10Ω</Text>
        <Text position={[-1.1, -0.4, 0]} fontSize={0.11} color="#22c55e">x1KΩ</Text>
      </group>

      {/* Input Terminals (Top Left / Top Right Jacks) */}
      {data.pins.map(pin => {
        const isPos = pin.name.includes('(+)');
        const jackColor = isPos ? '#dc2626' : '#18181b';
        return (
          <group
            key={pin.id}
            position={pin.position}
            onPointerOver={(e) => { e.stopPropagation(); setHoveredPin(pin.id); }}
            onPointerOut={() => setHoveredPin(null)}
          >
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.2, 0.22, 0.1, 16]} />
              <meshStandardMaterial color={jackColor} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.1, 16]} />
              <meshStandardMaterial color="#09090b" metalness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
