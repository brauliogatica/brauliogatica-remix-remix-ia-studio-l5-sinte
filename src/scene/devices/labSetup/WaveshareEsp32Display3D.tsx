import React from 'react';
import { Text } from '@react-three/drei';
import { ComponentDef } from '../../../store';
import { useStore } from '../../../store';

interface Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const WaveshareEsp32Display3D: React.FC<Props> = ({ data }) => {
  const simState = useStore(s => s.simulationState[data.id]) || {};
  const setHoveredPin = useStore(s => s.setHoveredPin);

  const isPowered = simState.isPowered !== false;

  return (
    <group position={data.position}>
      {/* Black Acrylic Bezel Body */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.28, 2.6]} />
        <meshStandardMaterial color="#09090b" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Front Glossy Touch Screen Face */}
      <mesh position={[0, 0.30, 0]} receiveShadow>
        <planeGeometry args={[1.9, 2.3]} />
        <meshStandardMaterial
          color={isPowered ? "#0f172a" : "#020617"}
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* Active Screen UI Graphics */}
      {isPowered && (
        <group position={[0, 0.31, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          {/* Header Bar */}
          <mesh position={[0, 0.95, 0]}>
            <planeGeometry args={[1.8, 0.2]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <Text position={[-0.7, 0.95, 0.01]} fontSize={0.07} color="#38bdf8" anchorX="left" anchorY="middle">
            ESP32-S3 HMI
          </Text>
          <Text position={[0.7, 0.95, 0.01]} fontSize={0.06} color="#22c55e" anchorX="right" anchorY="middle">
            WiFi OK
          </Text>

          {/* Graphical Telemetry Gauges on Screen */}
          {/* Gauge 1: CNC X Axis */}
          <mesh position={[-0.45, 0.35, 0]}>
            <planeGeometry args={[0.75, 0.65]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <Text position={[-0.45, 0.55, 0.01]} fontSize={0.05} color="#94a3b8" anchorX="center">
            X-AXIS (A4988)
          </Text>
          <Text position={[-0.45, 0.3, 0.01]} fontSize={0.11} color="#f59e0b" anchorX="center">
            124.5 mm
          </Text>

          {/* Gauge 2: CNC Y Axis */}
          <mesh position={[0.45, 0.35, 0]}>
            <planeGeometry args={[0.75, 0.65]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <Text position={[0.45, 0.55, 0.01]} fontSize={0.05} color="#94a3b8" anchorX="center">
            Y-AXIS (A4988)
          </Text>
          <Text position={[0.45, 0.3, 0.01]} fontSize={0.11} color="#38bdf8" anchorX="center">
            86.2 mm
          </Text>

          {/* Bottom Live Plot Box */}
          <mesh position={[0, -0.45, 0]}>
            <planeGeometry args={[1.65, 0.7]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
          <Text position={[0, -0.2, 0.01]} fontSize={0.045} color="#64748b" anchorX="center">
            VOLTAGE / CURRENT TELEMETRY
          </Text>
          <Text position={[0, -0.5, 0.01]} fontSize={0.08} color="#22c55e" anchorX="center">
            5.02 V · 185 mA
          </Text>
        </group>
      )}

      {/* 4 Golden Brass Corner Standoffs (as seen in Photo 7) */}
      {[
        [-0.95, -1.15],
        [0.95, -1.15],
        [-0.95, 1.15],
        [0.95, 1.15]
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0.15, z]}>
          <mesh>
            <cylinderGeometry args={[0.08, 0.08, 0.32, 12]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Rear Waveshare Blue PCB Layer (V2 Sticker) */}
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[2.1, 0.04, 2.5]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>

      {/* White FPC Flat Connector at Bottom Edge */}
      <group position={[0, 0.15, 1.35]}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.16, 0.25]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      </group>

      {/* 12-Conductor Rainbow Ribbon Cable Harness (Exiting to DuPont headers) */}
      <group position={[0, 0.12, 1.45]}>
        {['#ef4444', '#18181b', '#3b82f6', '#22c55e', '#eab308', '#f97316', '#a855f7', '#64748b', '#06b6d4', '#ec4899', '#84cc16', '#71717a'].map((col, idx) => {
          const x = -0.55 + idx * 0.1;
          return (
            <mesh key={idx} position={[x, 0, 0.45]} rotation={[0, 0, 0]}>
              <cylinderGeometry args={[0.02, 0.02, 0.9, 8]} />
              <meshStandardMaterial color={col} roughness={0.5} />
            </mesh>
          );
        })}

        {/* DuPont Black Multi-pin Connector Terminal at cable ends */}
        <group position={[-0.2, 0, 0.95]}>
          <mesh castShadow>
            <boxGeometry args={[0.8, 0.16, 0.3]} />
            <meshStandardMaterial color="#18181b" roughness={0.6} />
          </mesh>
        </group>
        <group position={[0.3, 0, 0.95]}>
          <mesh castShadow>
            <boxGeometry args={[0.4, 0.16, 0.3]} />
            <meshStandardMaterial color="#18181b" roughness={0.6} />
          </mesh>
        </group>
      </group>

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
            <meshStandardMaterial color="#eab308" metalness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
