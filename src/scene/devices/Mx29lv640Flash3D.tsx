import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useStore, ComponentDef } from '../../store';
import { Text } from '@react-three/drei';

interface Mx29lv640Flash3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const Mx29lv640Flash3D: React.FC<Mx29lv640Flash3DProps> = ({ data, pcbMode }) => {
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
        const pinWireColors = ['#38bdf8', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#f97316'];
        const randomColor = pinWireColors[Math.floor(Math.random() * pinWireColors.length)];
        addWire({
          startComponentId: activePin.componentId,
          startPinId: activePin.pinId,
          endComponentId: data.id,
          endPinId: pin.id,
          color: pin.type === 'power' ? '#ef4444' : pin.type === 'gnd' ? '#1f2937' : pin.type === 'address' ? '#3b82f6' : pin.type === 'data' ? '#10b981' : randomColor,
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  const boardWidth = 3.6;
  const boardLength = 5.8;
  const boardHeight = 0.12;

  return (
    <group
      ref={meshRef}
      position={data.position}
      rotation={[0, 0, 0]}
      scale={[1, 1, 1]}
    >
      {/* Click / Selection zone */}
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          setHoveredComponent(data);
        }}
        onPointerOver={() => setHoveredComponent(data)}
        onPointerOut={() => setHoveredComponent(null)}
        position={[0, 0.3, 0]}
      >
        <boxGeometry args={[boardWidth + 0.4, 0.8, boardLength + 0.4]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Breakout Carrier Board (PCB Verde Esmeralda / Oro ENIG) */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[boardWidth, boardHeight, boardLength]} />
        <meshStandardMaterial
          color="#064e3b" // Verde esmeralda PCB
          roughness={0.35}
          metalness={0.2}
        />
      </mesh>

      {/* Borde Biselado & Máscara de Soldadura */}
      <mesh position={[0, 0.121, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[boardWidth - 0.2, boardLength - 0.2]} />
        <meshStandardMaterial
          color="#047857"
          roughness={0.4}
          metalness={0.1}
        />
      </mesh>

      {/* TSOP-48 IC Footprint Pad Array (Oro ENIG) */}
      <mesh position={[0, 0.125, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.5, 2.4]} />
        <meshStandardMaterial color="#b45309" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* TSOP-48 Chip Body (12mm x 20mm scaled) */}
      <group position={[0, 0.22, 0]}>
        {/* Epoxy Black Mold Package */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.16, 2.1]} />
          <meshStandardMaterial
            color="#18181b"
            roughness={0.7}
            metalness={0.15}
          />
        </mesh>

        {/* Pin 1 Index Notch & Beveled Chamfer */}
        <mesh position={[-0.5, 0.082, -0.9]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 16]} />
          <meshStandardMaterial color="#09090b" roughness={0.9} />
        </mesh>

        {/* Laser Etched Silkscreen Logo & Model on IC */}
        <Text
          position={[0, 0.085, -0.45]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.14}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
          fontWeight="bold"
        >
          MXIC
        </Text>
        <Text
          position={[0, 0.085, -0.15]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.11}
          color="#e4e4e7"
          anchorX="center"
          anchorY="middle"
        >
          MX29LV640EBTI-70G
        </Text>
        <Text
          position={[0, 0.085, 0.15]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.09}
          color="#71717a"
          anchorX="center"
          anchorY="middle"
        >
          64Mb 3.0V NOR FLASH
        </Text>
        <Text
          position={[0, 0.085, 0.45]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.08}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          TSOP-48 / 70ns / 2026
        </Text>

        {/* Lead-frame Gull-wing Pins (24 por cada lado) */}
        {Array.from({ length: 24 }).map((_, i) => {
          const zOffset = (i - 11.5) * 0.08;
          return (
            <React.Fragment key={`tsop-leads-${i}`}>
              {/* Left Pin Gull-wing */}
              <mesh position={[-0.72, -0.02, zOffset]}>
                <boxGeometry args={[0.16, 0.03, 0.045]} />
                <meshStandardMaterial color="#d4d4d8" metalness={0.9} roughness={0.2} />
              </mesh>
              {/* Right Pin Gull-wing */}
              <mesh position={[0.72, -0.02, zOffset]}>
                <boxGeometry args={[0.16, 0.03, 0.045]} />
                <meshStandardMaterial color="#d4d4d8" metalness={0.9} roughness={0.2} />
              </mesh>
            </React.Fragment>
          );
        })}
      </group>

      {/* Silkscreen Labels on Breakout Carrier */}
      <Text
        position={[0, 0.126, -2.55]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.16}
        color="#f8fafc"
        anchorX="center"
        anchorY="middle"
        fontWeight="bold"
      >
        TSOP-48 TO DIP-48 ADAPTER
      </Text>
      <Text
        position={[0, 0.126, 2.55]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.12}
        color="#cbd5e1"
        anchorX="center"
        anchorY="middle"
      >
        3.0V PARALLEL NOR FLASH 8MB/4MW
      </Text>

      {/* Pin 1 & Pin 24 / 25 / 48 Labels */}
      <Text position={[-1.15, 0.126, -2.4]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.1} color="#facc15" fontWeight="bold">
        1: A15
      </Text>
      <Text position={[-1.15, 0.126, 2.4]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.1} color="#facc15" fontWeight="bold">
        24: A1
      </Text>
      <Text position={[1.15, 0.126, -2.4]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.1} color="#facc15" fontWeight="bold" anchorX="right">
        48: GND
      </Text>
      <Text position={[1.15, 0.126, 2.4]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.1} color="#facc15" fontWeight="bold" anchorX="right">
        25: A0
      </Text>

      {/* Decoupling Capacitors on Board */}
      <group position={[0, 0.15, 1.45]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.08, 0.16]} />
          <meshStandardMaterial color="#854d0e" roughness={0.4} />
        </mesh>
        <mesh position={[-0.16, 0, 0]}>
          <boxGeometry args={[0.04, 0.08, 0.16]} />
          <meshStandardMaterial color="#e4e4e7" metalness={0.9} />
        </mesh>
        <mesh position={[0.16, 0, 0]}>
          <boxGeometry args={[0.04, 0.08, 0.16]} />
          <meshStandardMaterial color="#e4e4e7" metalness={0.9} />
        </mesh>
      </group>

      {/* Activity Status LEDs (VCC Power, CS Activity, WE Program) */}
      <group position={[-1.1, 0.15, 1.4]}>
        <mesh>
          <cylinderGeometry args={[0.06, 0.06, 0.06, 16]} />
          <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.6} />
        </mesh>
      </group>
      <group position={[1.1, 0.15, 1.4]}>
        <mesh>
          <cylinderGeometry args={[0.06, 0.06, 0.06, 16]} />
          <meshStandardMaterial color="#3b82f6" emissive="#2563eb" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* 48 Pins Terminal Array (Gold Plated DIP Header Pins) */}
      {data.pins.map((pin) => {
        const isHovered = hoveredPinId === pin.id;
        const isSelected = activePin?.pinId === pin.id;

        // Color coding by function
        let pinColor = '#facc15'; // Default gold
        if (pin.type === 'power') pinColor = '#ef4444'; // VCC
        if (pin.type === 'gnd') pinColor = '#1e293b'; // GND
        if (pin.type === 'control') pinColor = '#8b5cf6'; // Controls (CE#, OE#, WE#, etc.)
        if (pin.type === 'address') pinColor = '#3b82f6'; // Address A0-A21
        if (pin.type === 'data') pinColor = '#10b981'; // Data DQ0-DQ15

        return (
          <group key={pin.id} position={pin.position}>
            {/* Header Pad (DIP Through Hole Socket) */}
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.14, 16]} />
              <meshStandardMaterial
                color="#0f172a"
                metalness={0.3}
                roughness={0.6}
              />
            </mesh>

            {/* Metal Pin Post */}
            <mesh position={[0, 0.06, 0]} castShadow>
              <cylinderGeometry args={[0.035, 0.035, 0.18, 12]} />
              <meshStandardMaterial
                color={isSelected ? '#ec4899' : isHovered ? '#60a5fa' : pinColor}
                emissive={isSelected ? '#db2777' : isHovered ? '#3b82f6' : '#000000'}
                emissiveIntensity={isSelected || isHovered ? 0.8 : 0}
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>

            {/* Interactive Click Sphere */}
            <mesh
              position={[0, 0.1, 0]}
              onClick={(e) => handlePinClick(e, pin)}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredPinId(pin.id);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredPinId(null);
              }}
            >
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshBasicMaterial
                color={isSelected ? '#f43f5e' : isHovered ? '#38bdf8' : '#ffffff'}
                transparent
                opacity={isSelected ? 0.9 : isHovered ? 0.7 : 0.001}
              />
            </mesh>

            {/* Hover Tooltip Text with Leader Line */}
            {isHovered && (
              <group position={[0, 0.35, 0]}>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[1.6, 0.32, 0.02]} />
                  <meshBasicMaterial color="#09090b" opacity={0.95} transparent />
                </mesh>
                <Text
                  position={[0, 0.06, 0.02]}
                  fontSize={0.11}
                  color="#38bdf8"
                  anchorX="center"
                  anchorY="middle"
                  fontWeight="bold"
                >
                  {pin.name}
                </Text>
                <Text
                  position={[0, -0.06, 0.02]}
                  fontSize={0.08}
                  color="#94a3b8"
                  anchorX="center"
                  anchorY="middle"
                >
                  {pin.type?.toUpperCase()} (3.0V)
                </Text>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};
