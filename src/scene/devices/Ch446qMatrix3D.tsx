import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useStore, ComponentDef } from '../../store';
import { Text } from '@react-three/drei';

interface Ch446qMatrix3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const Ch446qMatrix3D: React.FC<Ch446qMatrix3DProps> = ({ data, pcbMode }) => {
  const meshRef = useRef<THREE.Group>(null);
  const activePin = useStore((state) => state.activePin);
  const setActivePin = useStore((state) => state.setActivePin);
  const clearActivePin = useStore((state) => state.clearActivePin);
  const addWire = useStore((state) => state.addWire);
  const isInteracting = useStore((state) => state.isInteracting);
  const setHoveredComponent = useStore((state) => state.setHoveredComponent);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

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

  const pcbSize = 3.6;
  const pcbThickness = 0.12;

  return (
    <group
      ref={meshRef}
      position={data.position}
      rotation={[0, 0, 0]}
      scale={[1, 1, 1]}
    >
      {/* Click / Hover bound */}
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          setHoveredComponent(data);
        }}
        onPointerOver={() => setHoveredComponent(data)}
        onPointerOut={() => setHoveredComponent(null)}
        position={[0, 0.2, 0]}
      >
        <boxGeometry args={[pcbSize + 0.4, 0.8, pcbSize + 0.4]} />
      </mesh>

      {/* PCB Substrate */}
      <mesh position={[0, pcbThickness / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[pcbSize, pcbThickness, pcbSize]} />
        <meshStandardMaterial
          color="#1e1b4b" // Dark Indigo / Purple ENIG PCB
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>

      {/* Gold Trim Edge */}
      <mesh position={[0, pcbThickness / 2, 0]}>
        <boxGeometry args={[pcbSize + 0.02, pcbThickness * 0.9, pcbSize + 0.02]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Mounting Corner Holes */}
      {[
        [-1.6, -1.6],
        [1.6, -1.6],
        [-1.6, 1.6],
        [1.6, 1.6]
      ].map(([mx, mz], idx) => (
        <group key={idx} position={[mx, pcbThickness + 0.005, mz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.08, 0.14, 16]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Silkscreen Board Title */}
      <Text
        position={[0, pcbThickness + 0.01, -1.25]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.16}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        CH446Q 8x16 ANALOG MATRIX
      </Text>

      <Text
        position={[0, pcbThickness + 0.01, 1.25]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.11}
        color="#cbd5e1"
        anchorX="center"
        anchorY="middle"
      >
        WCH CROSSPOINT SWITCH ARRAY
      </Text>

      {/* ========================================================= */}
      {/* Central IC: WCH CH446Q LQFP-44 Package */}
      {/* ========================================================= */}
      <group position={[0, pcbThickness + 0.04, 0]}>
        {/* Epoxy Package Body (10x10 mm body scaled to 1.4 x 1.4 units) */}
        <mesh position={[0, 0.06, 0]} castShadow>
          <boxGeometry args={[1.35, 0.12, 1.35]} />
          <meshStandardMaterial
            color="#171717"
            roughness={0.7}
            metalness={0.1}
          />
        </mesh>

        {/* Pin 1 Index Dot */}
        <mesh position={[-0.5, 0.125, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 16]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.9} />
        </mesh>

        {/* WCH Laser Marking Logo */}
        <Text
          position={[-0.2, 0.125, -0.12]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.12}
          color="#d4d4d8"
          anchorX="center"
          anchorY="middle"
        >
          WCH
        </Text>

        {/* Part Number Laser Marking */}
        <Text
          position={[0.15, 0.125, -0.12]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.13}
          color="#e4e4e7"
          anchorX="center"
          anchorY="middle"
        >
          CH446Q
        </Text>

        {/* Batch / Date code Marking (from user image) */}
        <Text
          position={[0, 0.125, 0.15]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.09}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          207416C14
        </Text>

        {/* 44 Gull-Wing Lead Pins */}
        {/* Left & Right side leads (11 each) */}
        {Array.from({ length: 11 }).map((_, i) => {
          const zPos = (i - 5) * 0.11;
          return (
            <React.Fragment key={`leads_x_${i}`}>
              {/* Left leads */}
              <mesh position={[-0.78, 0.03, zPos]} castShadow>
                <boxGeometry args={[0.22, 0.02, 0.05]} />
                <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
              </mesh>
              {/* Right leads */}
              <mesh position={[0.78, 0.03, zPos]} castShadow>
                <boxGeometry args={[0.22, 0.02, 0.05]} />
                <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
              </mesh>
            </React.Fragment>
          );
        })}

        {/* Top & Bottom side leads (11 each) */}
        {Array.from({ length: 11 }).map((_, i) => {
          const xPos = (i - 5) * 0.11;
          return (
            <React.Fragment key={`leads_z_${i}`}>
              {/* Top leads */}
              <mesh position={[xPos, 0.03, -0.78]} castShadow>
                <boxGeometry args={[0.05, 0.02, 0.22]} />
                <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
              </mesh>
              {/* Bottom leads */}
              <mesh position={[xPos, 0.03, 0.78]} castShadow>
                <boxGeometry args={[0.05, 0.02, 0.22]} />
                <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
              </mesh>
            </React.Fragment>
          );
        })}
      </group>

      {/* Status LEDs (VDD active, Matrix Clock active) */}
      <group position={[-1.1, pcbThickness + 0.04, -1.0]}>
        <mesh castShadow>
          <boxGeometry args={[0.1, 0.06, 0.06]} />
          <meshStandardMaterial color="#059669" emissive="#10b981" emissiveIntensity={0.8} />
        </mesh>
        <Text
          position={[0, 0.04, 0.08]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.06}
          color="#94a3b8"
        >
          PWR
        </Text>
      </group>

      <group position={[1.1, pcbThickness + 0.04, -1.0]}>
        <mesh castShadow>
          <boxGeometry args={[0.1, 0.06, 0.06]} />
          <meshStandardMaterial color="#2563eb" emissive="#3b82f6" emissiveIntensity={0.6} />
        </mesh>
        <Text
          position={[0, 0.04, 0.08]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.06}
          color="#94a3b8"
        >
          ACT
        </Text>
      </group>

      {/* ========================================================= */}
      {/* 44 Breakout Pins for Standard Cables */}
      {/* ========================================================= */}
      {data.pins.map((pin) => {
        const isHovered = hoveredPinId === pin.id;
        const isActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;

        return (
          <group
            key={pin.id}
            position={pin.position}
            onClick={(e) => handlePinClick(e, pin)}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredPinId(pin.id);
            }}
            onPointerOut={() => setHoveredPinId(null)}
          >
            {/* Gold Pin Post */}
            <mesh position={[0, 0.2, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.025, 0.4, 8]} />
              <meshStandardMaterial
                color={isActive ? '#10b981' : isHovered ? '#38bdf8' : '#fbbf24'}
                metalness={0.9}
                roughness={0.1}
                emissive={isActive ? '#10b981' : isHovered ? '#0284c7' : '#000000'}
                emissiveIntensity={isActive || isHovered ? 0.6 : 0}
              />
            </mesh>

            {/* Black Plastic Header Base */}
            <mesh position={[0, 0.03, 0]} castShadow>
              <boxGeometry args={[0.18, 0.06, 0.18]} />
              <meshStandardMaterial color="#1c1917" roughness={0.8} />
            </mesh>

            {/* Gold Solder Ring Pad */}
            <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.03, 0.065, 12]} />
              <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
            </mesh>

            {/* Pin Label on Hover or Active */}
            {(isHovered || isActive) && (
              <group position={[0, 0.5, 0]}>
                <Text
                  fontSize={0.12}
                  color="#38bdf8"
                  anchorX="center"
                  anchorY="middle"
                  outlineWidth={0.02}
                  outlineColor="#0f172a"
                >
                  {pin.name}
                </Text>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};
