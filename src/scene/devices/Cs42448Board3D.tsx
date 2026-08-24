import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useStore, ComponentDef } from '../../store';
import { Text } from '@react-three/drei';

interface Cs42448Board3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const Cs42448Board3D: React.FC<Cs42448Board3DProps> = ({ data, pcbMode }) => {
  const meshRef = useRef<THREE.Group>(null);
  const activePin = useStore((state) => state.activePin);
  const setActivePin = useStore((state) => state.setActivePin);
  const clearActivePin = useStore((state) => state.clearActivePin);
  const addWire = useStore((state) => state.addWire);
  const wires = useStore((state) => state.wires);
  const isInteracting = useStore((state) => state.isInteracting);
  const setHoveredComponent = useStore((state) => state.setHoveredComponent);
  const [isSelected, setIsSelected] = React.useState(false);

  const handlePinClick = (e: any, pin: any) => {
    e.stopPropagation();
    if (isInteracting || pcbMode) return;

    const worldPos = new THREE.Vector3(
      data.position[0] + pin.position[0],
      data.position[1] + pin.position[1],
      data.position[2] + pin.position[2]
    );

    if (activePin) {
      if (activePin.componentId === data.id && activePin.pinId === pin.id) {
        clearActivePin();
      } else {
        const pinWireColors = ['#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#f59e0b', '#06b6d4'];
        const randomColor = pinWireColors[Math.floor(Math.random() * pinWireColors.length)];
        addWire({
          startComponentId: activePin.componentId,
          startPinId: activePin.pinId,
          endComponentId: data.id,
          endPinId: pin.id,
          color: pin.type === 'power' ? '#ef4444' : pin.type === 'gnd' ? '#1f2937' : randomColor,
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  // Dimensions of 72mm x 73mm x 1.6mm PCB
  const pcbWidth = 7.2;
  const pcbLength = 7.3;
  const pcbThickness = 0.16;

  // Standoff positions
  const standoffOffset = 3.2;

  return (
    <group
      ref={meshRef}
      position={data.position}
      rotation={[0, 0, 0]}
      scale={[1, 1, 1]}
    >
      {/* Selection / Interaction Box */}
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          setIsSelected(!isSelected);
          setHoveredComponent(data);
        }}
        onPointerOver={() => setHoveredComponent(data)}
      >
        <boxGeometry args={[pcbWidth + 0.6, 2.5, pcbLength + 0.6]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Main PCB Substrate (Matte Black FR4) */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[pcbWidth, pcbThickness, pcbLength]} />
        <meshStandardMaterial
          color={pcbMode ? '#1e293b' : '#111317'}
          roughness={0.65}
          metalness={0.15}
        />
      </mesh>

      {/* PCB Gold Enig Chamfers / Edge Ring */}
      <mesh position={[0, 0.081, 0]}>
        <ringGeometry args={[0.01, 0.02, 4]} />
        <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 4x Brass Hex Standoffs (M3 x 12mm) */}
      {[
        [-standoffOffset, -standoffOffset],
        [standoffOffset, -standoffOffset],
        [-standoffOffset, standoffOffset],
        [standoffOffset, standoffOffset]
      ].map(([sx, sz], i) => (
        <group key={`standoff-${i}`} position={[sx, 0.45, sz]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.9, 6]} />
            <meshStandardMaterial color="#c59b27" metalness={0.85} roughness={0.3} />
          </mesh>
          {/* Top Screw Head with Phillips notch */}
          <mesh position={[0, 0.46, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.08, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.51, 0]}>
            <boxGeometry args={[0.3, 0.02, 0.06]} />
            <meshStandardMaterial color="#7a6018" />
          </mesh>
          <mesh position={[0, 0.51, 0]}>
            <boxGeometry args={[0.06, 0.02, 0.3]} />
            <meshStandardMaterial color="#7a6018" />
          </mesh>
        </group>
      ))}

      {/* 3x Pink 3.5mm Stereo Audio Input TRS Jacks (Left edge: IN5/6, IN3/4, IN1/2) */}
      {[
        { yOffset: -1.8, label: 'IN5/6' },
        { yOffset: -0.6, label: 'IN3/4' },
        { yOffset: 0.6, label: 'IN1/2' }
      ].map((jack, i) => (
        <group key={`in-jack-${i}`} position={[-3.3, 0.35, jack.yOffset]}>
          {/* Pink Plastic Housing */}
          <mesh castShadow>
            <boxGeometry args={[1.1, 0.65, 0.85]} />
            <meshStandardMaterial color="#d946ef" roughness={0.4} metalness={0.1} />
          </mesh>
          {/* Metal Top Shielding Spring Clip */}
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.9, 0.04, 0.65]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Jack Barrel Ring protruding outwards to the left */}
          <mesh position={[-0.65, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, 0.25, 16]} />
            <meshStandardMaterial color="#ec4899" roughness={0.3} />
          </mesh>
          <mesh position={[-0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.18, 0.18, 0.05, 16]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      ))}

      {/* 4x Green 3.5mm Stereo Audio Output TRS Jacks (Top edge: OUT7/8, OUT5/6, OUT3/4, OUT1/2) */}
      {[
        { xOffset: -2.3, label: 'OUT7/8' },
        { xOffset: -0.8, label: 'OUT5/6' },
        { xOffset: 0.7, label: 'OUT3/4' },
        { xOffset: 2.2, label: 'OUT1/2' }
      ].map((jack, i) => (
        <group key={`out-jack-${i}`} position={[jack.xOffset, 0.35, -3.3]}>
          {/* Green Plastic Housing */}
          <mesh castShadow>
            <boxGeometry args={[0.85, 0.65, 1.1]} />
            <meshStandardMaterial color="#22c55e" roughness={0.4} metalness={0.1} />
          </mesh>
          {/* Metal Top Shielding Clip */}
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.65, 0.04, 0.9]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Jack Barrel Ring protruding outwards to the top */}
          <mesh position={[0, 0, -0.65]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.25, 16]} />
            <meshStandardMaterial color="#16a34a" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, -0.78]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.05, 16]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      ))}

      {/* Main Cirrus Logic CS42448-DQZ Chip (LQFP-64 in 45-degree diamond orientation!) */}
      <group position={[-0.2, 0.18, -0.1]} rotation={[0, Math.PI / 4, 0]}>
        {/* IC Body */}
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.18, 1.5]} />
          <meshStandardMaterial color="#1c1917" roughness={0.8} />
        </mesh>
        {/* Pin 1 Dot */}
        <mesh position={[-0.6, 0.1, -0.6]}>
          <cylinderGeometry args={[0.06, 0.06, 0.02, 12]} />
          <meshStandardMaterial color="#292524" />
        </mesh>
        {/* Chip Silkscreen / Laser Marking */}
        <Text
          position={[0, 0.101, 0.25]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 4]}
          fontSize={0.12}
          color="#d6d3d1"
          anchorX="center"
          anchorY="middle"
        >
          CIRRUS LOGIC
        </Text>
        <Text
          position={[0, 0.101, 0.05]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 4]}
          fontSize={0.14}
          color="#fafaf9"
          anchorX="center"
          anchorY="middle"
        >
          CS42448-DQZ
        </Text>
        <Text
          position={[0, 0.101, -0.15]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 4]}
          fontSize={0.09}
          color="#a8a29e"
          anchorX="center"
          anchorY="middle"
        >
          24-BIT 192KHZ CODEC
        </Text>

        {/* 64 Gull-wing Pins along 4 sides */}
        {[-0.8, 0.8].map((edgePos, edgeIdx) => (
          <React.Fragment key={`ic-pins-${edgeIdx}`}>
            {Array.from({ length: 16 }).map((_, pIdx) => {
              const span = -0.6 + pIdx * (1.2 / 15);
              return (
                <mesh key={`p-x-${pIdx}`} position={[edgePos, -0.04, span]}>
                  <boxGeometry args={[0.18, 0.04, 0.04]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                </mesh>
              );
            })}
            {Array.from({ length: 16 }).map((_, pIdx) => {
              const span = -0.6 + pIdx * (1.2 / 15);
              return (
                <mesh key={`p-z-${pIdx}`} position={[span, -0.04, edgePos]}>
                  <boxGeometry args={[0.04, 0.04, 0.18]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                </mesh>
              );
            })}
          </React.Fragment>
        ))}
      </group>

      {/* 4x Silver SMD Electrolytic Capacitors (47µF 25V VT) */}
      {[
        { x: -1.0, z: 1.6 },
        { x: -0.3, z: 1.6 },
        { x: 1.4, z: 1.0 },
        { x: 1.5, z: 2.2 }
      ].map((cap, i) => (
        <group key={`smd-cap-${i}`} position={[cap.x, 0.4, cap.z]}>
          {/* Black plastic mounting base */}
          <mesh position={[0, -0.28, 0]}>
            <boxGeometry args={[0.7, 0.08, 0.7]} />
            <meshStandardMaterial color="#09090b" roughness={0.5} />
          </mesh>
          {/* Aluminum Cylinder Can */}
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.55, 20]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Black negative terminal crescent marking on top */}
          <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.02, 0.28, 16, 1, 0, Math.PI]} />
            <meshBasicMaterial color="#18181b" />
          </mesh>
          <Text
            position={[0, 0.29, -0.08]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.08}
            color="#27272a"
            anchorX="center"
            anchorY="middle"
          >
            47 25V
          </Text>
        </group>
      ))}

      {/* AMS1117-3.3 LDO Voltage Regulator (SOT-223) */}
      <group position={[1.5, 0.16, 1.55]}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.14, 0.5]} />
          <meshStandardMaterial color="#18181b" roughness={0.7} />
        </mesh>
        {/* Top Tab */}
        <mesh position={[0, 0.02, -0.32]}>
          <boxGeometry args={[0.45, 0.06, 0.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
        </mesh>
        {/* 3 Pins */}
        {[-0.25, 0, 0.25].map((px, pidx) => (
          <mesh key={`sot-pin-${pidx}`} position={[px, -0.03, 0.32]}>
            <boxGeometry args={[0.1, 0.05, 0.18]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
        ))}
        <Text
          position={[0, 0.08, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.08}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          AMS1117-3.3
        </Text>
      </group>

      {/* 10-Pin Shrouded IDC Box Header (2x5P Master Control) */}
      <group position={[-0.4, 0.35, 2.5]}>
        {/* Black Shroud with keying notch */}
        <mesh castShadow>
          <boxGeometry args={[2.2, 0.55, 1.1]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[1.9, 0.3, 0.8]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        {/* Keying cutout on front */}
        <mesh position={[0, 0.15, 0.48]}>
          <boxGeometry args={[0.3, 0.35, 0.15]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Micro-USB / USB-C 5V Power Connector (Bottom-Left) */}
      <group position={[-2.9, 0.22, 2.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.32, 0.9]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[-0.46, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[0.6, 0.15, 0.05]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
        <Text
          position={[0, 0.17, 0.55]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.09}
          color="#e2e8f0"
          anchorX="center"
          anchorY="middle"
        >
          VBUS IN
        </Text>
      </group>

      {/* 2-Pin 5V Terminal Connector */}
      <group position={[-2.8, 0.22, 1.7]}>
        <mesh castShadow>
          <boxGeometry args={[0.5, 0.35, 0.7]} />
          <meshStandardMaterial color="#0284c7" roughness={0.4} />
        </mesh>
        <Text
          position={[0, 0.19, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.08}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
        >
          5V IN
        </Text>
      </group>

      {/* Silkscreen Badges & Labels on PCB */}
      {/* Badge: 192 KHz/24-Bit 6IN8OUT_CODEC */}
      <group position={[1.8, 0.09, 1.9]}>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[2.0, 0.8]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.001, 0]}>
          <ringGeometry args={[0.01, 0.02, 4]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <Text
          position={[0, 0.002, -0.18]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.11}
          color="#f8fafc"
          fontWeight="bold"
          anchorX="center"
          anchorY="middle"
        >
          192 KHz/24-Bit
        </Text>
        <Text
          position={[0, 0.002, 0.12]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.13}
          color="#fbbf24"
          fontWeight="bold"
          anchorX="center"
          anchorY="middle"
        >
          6IN8OUT_CODEC
        </Text>
      </group>

      {/* Title: Audio Interfaces */}
      <Text
        position={[2.0, 0.09, 2.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.18}
        color="#ffffff"
        fontStyle="italic"
        fontWeight="bold"
        anchorX="center"
        anchorY="middle"
      >
        Audio Interfaces
      </Text>

      <Text
        position={[-0.4, 0.09, 1.85]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.11}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        Master Control
      </Text>

      {/* 28-Pin Bottom Edge Connector Header (Single-row 2.54mm) */}
      <group position={[0, 0.15, 3.3]}>
        <mesh castShadow>
          <boxGeometry args={[7.0, 0.25, 0.35]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
      </group>

      {/* Interactive Pins (28 Edge Header pins + 10 IDC pins) */}
      {data.pins.map((pin) => {
        const isPinActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;
        const hasConnectedWire = wires.some(
          (w) =>
            (w.startComponentId === data.id && w.startPinId === pin.id) ||
            (w.endComponentId === data.id && w.endPinId === pin.id)
        );

        return (
          <group
            key={pin.id}
            position={pin.position}
            onClick={(e) => handlePinClick(e, pin)}
          >
            {/* Metal Pin Post */}
            <mesh castShadow position={[0, 0.08, 0]}>
              <boxGeometry args={[0.08, 0.32, 0.08]} />
              <meshStandardMaterial
                color={
                  isPinActive
                    ? '#38bdf8'
                    : hasConnectedWire
                    ? '#10b981'
                    : pin.type === 'power'
                    ? '#ef4444'
                    : pin.type === 'gnd'
                    ? '#1e293b'
                    : '#d4af37'
                }
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>

            {/* Click Hit Target Halo */}
            <mesh position={[0, 0.2, 0]}>
              <cylinderGeometry args={[0.16, 0.16, 0.3, 12]} />
              <meshBasicMaterial
                color={isPinActive ? '#38bdf8' : '#22c55e'}
                transparent
                opacity={isPinActive ? 0.6 : 0.001}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
