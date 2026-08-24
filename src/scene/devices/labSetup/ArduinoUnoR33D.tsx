import React, { useRef } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ComponentDef } from '../../../store';
import { useStore } from '../../../store';

interface Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const ArduinoUnoR33D: React.FC<Props> = ({ data }) => {
  const simState = useStore(s => s.simulationState[data.id]) || {};
  const setHoveredPin = useStore(s => s.setHoveredPin);

  const isPowered = simState.isPowered !== false; // Default ON
  const ledL = simState.ledL ?? true;
  const ledTx = simState.ledTx ?? false;
  const ledRx = simState.ledRx ?? false;

  return (
    <group position={data.position}>
      {/* Blue FR4 Circuit Board */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.7, 0.08, 2.1]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} metalness={0.1} />
      </mesh>

      {/* Silkscreen Board Outline & UNO Logo */}
      <group position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* UNO Text */}
        <Text position={[-0.3, 0.2, 0]} fontSize={0.28} color="#ffffff" font={undefined} anchorX="center">
          UNO
        </Text>
        <Text position={[-0.3, 0.45, 0]} fontSize={0.07} color="#ffffff" anchorX="center">
          DIGITAL (PWM~)
        </Text>
        <Text position={[-0.3, -0.45, 0]} fontSize={0.07} color="#ffffff" anchorX="center">
          POWER   ANALOG IN
        </Text>
        <Text position={[0.7, -0.75, 0]} fontSize={0.05} color="#ffffff">
          ARDUINO.CC
        </Text>
      </group>

      {/* USB-B Port (Metallic Shielded Box) */}
      <group position={[-1.05, 0.35, -0.65]}>
        <mesh castShadow>
          <boxGeometry args={[0.65, 0.55, 0.55]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[-0.33, 0, 0]}>
          <boxGeometry args={[0.02, 0.35, 0.35]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* 5.5mm DC Power Barrel Jack (Black Plastic) */}
      <group position={[-1.05, 0.35, 0.65]}>
        <mesh castShadow>
          <boxGeometry args={[0.65, 0.55, 0.45]} />
          <meshStandardMaterial color="#18181b" roughness={0.6} />
        </mesh>
        <mesh position={[-0.33, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.05, 16]} />
          <meshStandardMaterial color="#09090b" metalness={0.8} />
        </mesh>
      </group>

      {/* Main ATmega328P SMD Microcontroller (QFP-32 package) */}
      <group position={[0.2, 0.12, 0.0]}>
        {/* Chip Body */}
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.06, 0.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.3} />
        </mesh>
        {/* Microchip Atmel / ATmega328P Text */}
        <Text position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.045} color="#94a3b8" anchorX="center" anchorY="middle">
          ATMEGA328P
        </Text>
      </group>

      {/* 16MHz Crystal Oscillator (HC-49 Metal Can / Ceramic SMD) */}
      <mesh position={[-0.2, 0.14, 0.0]} castShadow>
        <boxGeometry args={[0.32, 0.1, 0.14]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
      </mesh>

      {/* AMS1117 5.0V Regulator (SOT-223) */}
      <mesh position={[-0.5, 0.12, 0.65]}>
        <boxGeometry args={[0.28, 0.06, 0.22]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} />
      </mesh>

      {/* 2x 47uF SMD Electrolytic Capacitors (Silver Cans) */}
      <group position={[-0.55, 0.22, 0.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.24, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
      <group position={[-0.55, 0.22, -0.25]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.24, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>

      {/* Red Reset Button */}
      <group position={[-1.1, 0.18, -0.2]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.2, 0.1, 0.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.08, 12]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} />
        </mesh>
      </group>

      {/* ICSP 2x3 Pin Header */}
      <group position={[0.85, 0.25, 0.0]}>
        <mesh>
          <boxGeometry args={[0.22, 0.12, 0.35]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>

      {/* Status LEDs (ON, L, TX, RX) */}
      {/* ON LED (Green) */}
      <group position={[0.45, 0.11, -0.45]}>
        <mesh>
          <boxGeometry args={[0.05, 0.02, 0.04]} />
          <meshStandardMaterial
            color={isPowered ? "#22c55e" : "#15803d"}
            emissive={isPowered ? "#22c55e" : "#000000"}
            emissiveIntensity={isPowered ? 0.8 : 0}
          />
        </mesh>
        <Text position={[0, 0.02, -0.06]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.035} color="#ffffff">ON</Text>
      </group>

      {/* L LED (Yellow connected to D13) */}
      <group position={[0.45, 0.11, -0.25]}>
        <mesh>
          <boxGeometry args={[0.05, 0.02, 0.04]} />
          <meshStandardMaterial
            color={ledL ? "#eab308" : "#854d0e"}
            emissive={ledL ? "#eab308" : "#000000"}
            emissiveIntensity={ledL ? 0.8 : 0}
          />
        </mesh>
        <Text position={[0, 0.02, -0.06]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.035} color="#ffffff">L</Text>
      </group>

      {/* Top Female Header (Digital 0-13, GND, AREF, SDA, SCL) */}
      <mesh position={[0.05, 0.25, -0.92]}>
        <boxGeometry args={[2.4, 0.32, 0.12]} />
        <meshStandardMaterial color="#18181b" roughness={0.6} />
      </mesh>

      {/* Bottom Female Header (Power & Analog) */}
      <mesh position={[0.05, 0.25, 0.92]}>
        <boxGeometry args={[2.3, 0.32, 0.12]} />
        <meshStandardMaterial color="#18181b" roughness={0.6} />
      </mesh>

      {/* Interactive Pin Touch Points */}
      {data.pins.map(pin => (
        <group
          key={pin.id}
          position={pin.position}
          onPointerOver={(e) => { e.stopPropagation(); setHoveredPin(pin.id); }}
          onPointerOut={() => setHoveredPin(null)}
        >
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.08, 8]} />
            <meshStandardMaterial color="#09090b" metalness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
