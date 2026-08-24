import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useStore, ComponentDef } from '../../store';
import { EBAZ4206_SHIELD_H1_PINS } from '../../catalog/ebaz4206Shield/definition';
import { Text } from '@react-three/drei';

interface Ebaz4206Shield3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const Ebaz4206Shield3D: React.FC<Ebaz4206Shield3DProps> = ({ data, pcbMode }) => {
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
        const pinWireColors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];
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

  // Dimensions of 100mm x 40mm x 1.6mm PCB
  const pcbWidth = 10.0;
  const pcbHeight = 4.0;
  const pcbThickness = 0.16;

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
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredComponent(data);
        }}
        onPointerOut={() => setHoveredComponent(null)}
      >
        <boxGeometry args={[pcbWidth + 0.4, 1.2, pcbHeight + 0.4]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Main PCB Substrate (Green Matte Solder Mask) */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[pcbWidth, pcbThickness, pcbHeight]} />
        <meshStandardMaterial
          color={isSelected ? '#059669' : '#065f46'}
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>

      {/* Mounting Holes x4 */}
      {[
        [-4.6, 1.6],
        [4.6, 1.6],
        [-4.6, -1.6],
        [4.6, -1.6]
      ].map(([mx, mz], idx) => (
        <mesh key={idx} position={[mx, 0, mz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, pcbThickness + 0.02, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}

      {/* PCB Silkscreen Labels */}
      <group position={[0, pcbThickness / 2 + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text
          position={[-3.8, 1.8, 0]}
          fontSize={0.22}
          color="#ffffff"
          anchorX="left"
          anchorY="middle"
        >
          EBAZ4206 EXPANSION SHIELD
        </Text>
        <Text
          position={[0, -1.75, 0]}
          fontSize={0.16}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          HDMI | IPS LCD 1.3" | USB TYPE-C | 5-KEYS | BUZZER
        </Text>
      </group>

      {/* 3x 20-Pin Female Dock Connectors (H1, H2, H3 along top edge: H1 Left, H2 Middle, H3 Right) */}
      {[
        { name: 'H1', x: -2.8 },
        { name: 'H2', x: 0 },
        { name: 'H3', x: 2.8 }
      ].map((dock, dIdx) => (
        <group key={dIdx} position={[dock.x, 0.3, -1.5]}>
          {/* Black plastic socket housing (2x10 pins) */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.4, 0.5, 0.6]} />
            <meshStandardMaterial color="#18181b" roughness={0.6} />
          </mesh>
          {/* Socket holes (2 rows of 10) */}
          {Array.from({ length: 10 }).map((_, col) => (
            <group key={col} position={[(col - 4.5) * 0.22, 0.26, 0]}>
              <mesh position={[0, 0, -0.14]}>
                <boxGeometry args={[0.09, 0.04, 0.09]} />
                <meshStandardMaterial color="#09090b" metalness={0.9} />
              </mesh>
              <mesh position={[0, 0, 0.14]}>
                <boxGeometry args={[0.09, 0.04, 0.09]} />
                <meshStandardMaterial color="#09090b" metalness={0.9} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* HDMI Type-A Female Connector (Left Edge) */}
      <group position={[-4.5, 0.28, -0.6]}>
        {/* Metal Shell */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.55, 1.4]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* HDMI Cavity */}
        <mesh position={[-0.45, 0, 0]}>
          <boxGeometry args={[0.15, 0.35, 1.1]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
      </group>

      {/* USB Type-C Female Port (Left Edge, Lower) */}
      <group position={[-4.6, 0.18, 0.8]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.8, 0.32, 0.9]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.25} />
        </mesh>
        <mesh position={[-0.38, 0, 0]}>
          <boxGeometry args={[0.08, 0.12, 0.65]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* CH340C USB-UART Bridge IC (Near USB-C) */}
      <group position={[-3.2, 0.14, 0.6]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.16, 0.45]} />
          <meshStandardMaterial color="#18181b" roughness={0.3} />
        </mesh>
        <Text
          position={[0, 0.09, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.1}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          CH340C
        </Text>
      </group>

      {/* AMS1117-3.3 Linear Voltage Regulator */}
      <group position={[-1.8, 0.15, 0.7]}>
        <mesh castShadow>
          <boxGeometry args={[0.65, 0.18, 0.4]} />
          <meshStandardMaterial color="#27272a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.08, -0.25]}>
          <boxGeometry args={[0.4, 0.06, 0.2]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>
      </group>

      {/* 1.3-inch IPS LCD Screen (Center-Left of Board) */}
      <group position={[0.2, 0.22, -0.1]}>
        {/* LCD Glass & Bezel */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.15, 2.8]} />
          <meshStandardMaterial color="#020617" roughness={0.1} metalness={0.6} />
        </mesh>
        {/* Active Display Panel Area */}
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[2.4, 0.02, 2.4]} />
          <meshStandardMaterial
            color="#0284c7"
            emissive="#0369a1"
            emissiveIntensity={0.6}
            roughness={0.2}
          />
        </mesh>
        {/* LCD Preview Visual Content */}
        <group position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <Text position={[0, 0.7, 0]} fontSize={0.16} color="#ffffff" anchorX="center">
            ZYNQ-7000 FPGA
          </Text>
          <Text position={[0, 0.35, 0]} fontSize={0.13} color="#38bdf8" anchorX="center">
            IPS 240x240 LCD
          </Text>
          <Text position={[0, 0.0, 0]} fontSize={0.12} color="#a7f3d0" anchorX="center">
            720p TMDS Video: ON
          </Text>
          <Text position={[0, -0.4, 0]} fontSize={0.11} color="#fde047" anchorX="center">
            IP: 192.168.1.105
          </Text>
          <Text position={[0, -0.75, 0]} fontSize={0.1} color="#cbd5e1" anchorX="center">
            Keys: [K1..K5] Active
          </Text>
        </group>
      </group>

      {/* Active/Passive Buzzer (Black Cylinder near HDMI / Middle) */}
      <group position={[-1.8, 0.45, -0.5]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.5, 0.5, 0.7, 24]} />
          <meshStandardMaterial color="#0f172a" roughness={0.5} />
        </mesh>
        {/* Buzzer Sound Hole */}
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.04, 16]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
      </group>

      {/* 5-Way Tactile Keys (D-Pad arrangement on Right Side) */}
      {[
        { id: 'K5', label: 'UP', x: 3.2, z: -0.9, pin: 'V20' },
        { id: 'K4', label: 'LEFT', x: 2.3, z: 0.1, pin: 'U19' },
        { id: 'K3', label: 'OK', x: 3.2, z: 0.1, pin: 'U20' },
        { id: 'K1', label: 'RIGHT', x: 4.1, z: 0.1, pin: 'T19' },
        { id: 'K2', label: 'DOWN', x: 3.2, z: 1.1, pin: 'P19' }
      ].map((btn) => (
        <group key={btn.id} position={[btn.x, 0.16, btn.z]}>
          {/* Metal housing */}
          <mesh castShadow>
            <boxGeometry args={[0.55, 0.16, 0.55]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Black Push Actuator */}
          <mesh position={[0, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.18, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.4} />
          </mesh>
          {/* Silk Label */}
          <Text
            position={[0, 0.09, 0.38]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.11}
            color="#ffffff"
            anchorX="center"
          >
            {btn.id}_{btn.pin}
          </Text>
        </group>
      ))}

      {/* 3x User LEDs + 1x Power LED (LED1 E19, LED2 K17, LED3 H18, 3V3) */}
      {[
        { name: 'LED1', pin: 'E19', x: 1.8, z: 1.6, color: '#3b82f6' },
        { name: 'LED2', pin: 'K17', x: 1.3, z: 1.6, color: '#10b981' },
        { name: 'LED3', pin: 'H18', x: 0.8, z: 1.6, color: '#f59e0b' },
        { name: '3V3', pin: 'PWR', x: 4.2, z: 1.6, color: '#ef4444' }
      ].map((led, idx) => (
        <group key={idx} position={[led.x, 0.1, led.z]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.08, 0.12]} />
            <meshStandardMaterial
              color={led.color}
              emissive={led.color}
              emissiveIntensity={0.8}
            />
          </mesh>
          <Text
            position={[0, 0.05, -0.16]}
            rotation={[-Math.PI / 2, 0, 0]}
            fontSize={0.09}
            color="#ffffff"
            anchorX="center"
          >
            {led.name}
          </Text>
        </group>
      ))}

      {/* H4 Male Expansion Pin Header (2x10 Pins along Bottom Left) */}
      <group position={[-2.4, 0.12, 1.4]}>
        {/* Header Base Strip */}
        <mesh castShadow>
          <boxGeometry args={[2.54, 0.15, 0.55]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
        {/* Gold Pins */}
        {Array.from({ length: 10 }).map((_, col) => (
          <group key={col} position={[(col - 4.5) * 0.254, 0.25, 0]}>
            <mesh position={[0, 0, -0.13]}>
              <cylinderGeometry args={[0.03, 0.03, 0.45, 8]} />
              <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.13]}>
              <cylinderGeometry args={[0.03, 0.03, 0.45, 8]} />
              <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Interactive Connecting Pins */}
      {data.pins.map((pin) => {
        const isConnected = wires.some(
          (w) =>
            (w.startComponentId === data.id && w.startPinId === pin.id) ||
            (w.endComponentId === data.id && w.endPinId === pin.id)
        );
        const isPinActive = activePin?.pinId === pin.id && activePin?.componentId === data.id;

        return (
          <group key={pin.id} position={pin.position}>
            <mesh
              onClick={(e) => handlePinClick(e, pin)}
              onPointerOver={(e) => {
                e.stopPropagation();
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                document.body.style.cursor = 'auto';
              }}
            >
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshStandardMaterial
                color={
                  isPinActive
                    ? '#fbbf24'
                    : isConnected
                    ? '#10b981'
                    : pin.type === 'power'
                    ? '#ef4444'
                    : pin.type === 'gnd'
                    ? '#374151'
                    : '#38bdf8'
                }
                emissive={isPinActive ? '#d97706' : isConnected ? '#059669' : '#0284c7'}
                emissiveIntensity={isPinActive ? 0.9 : 0.4}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
