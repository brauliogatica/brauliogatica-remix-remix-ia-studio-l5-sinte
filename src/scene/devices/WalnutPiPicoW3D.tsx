import React, { useState } from 'react';
import { ComponentDef, useStore } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { WALNUT_PI_PICOW_PINS } from '../../catalog/walnutPiPicoW/definition';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface WalnutPiProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function WalnutPiPicoW3D({ data, pcbMode }: WalnutPiProps) {
  const [isSelected, setIsSelected] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<{ name: string; detail: string; pos: [number, number, number] } | null>(null);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const addWire = useStore(state => state.addWire);
  const wires = useStore(state => state.wires);
  const isInteracting = useStore(state => state.isInteracting);
  const setHoveredComponent = useStore(state => state.setHoveredComponent);

  const handlePinClick = (e: any, pin: any) => {
    e.stopPropagation();
    if (pcbMode) return;

    const worldPos = new THREE.Vector3(
      data.position[0] + pin.position[0],
      data.position[1] + pin.position[1],
      data.position[2] + pin.position[2]
    );

    if (activePin) {
      if (activePin.componentId === data.id && activePin.pinId === pin.id) {
        clearActivePin();
      } else {
        addWire({
          startComponentId: activePin.componentId,
          startPinId: activePin.pinId,
          endComponentId: data.id,
          endPinId: pin.id,
          color: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6'][Math.floor(Math.random() * 5)],
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  const handlePointerOver = (e: any, name: string, detail: string, pos: [number, number, number]) => {
    e.stopPropagation();
    if (!isInteracting) {
      setHoveredPart({ name, detail, pos });
    }
  };

  const handlePointerOut = (e: any) => {
    e.stopPropagation();
    setHoveredPart(null);
  };

  // Dimensions: 51mm x 21mm -> 5.1 x 2.1 scene units
  const boardWidth = 2.1;
  const boardLength = 5.1;
  const boardThickness = 0.12;

  if (pcbMode) {
    return (
      <group position={data.position}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[boardWidth, boardLength]} />
          <meshStandardMaterial color="#064e3b" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  const Body = (
    <group 
      position={isSelected ? [0, 0, 0] : data.position}
      onClick={(e) => { e.stopPropagation(); if (!pcbMode) setIsSelected(!isSelected); }}
      onPointerOver={(e) => { e.stopPropagation(); setHoveredComponent(data); }}
      onPointerOut={(e) => { e.stopPropagation(); setHoveredComponent(null); }}
    >
      {/* 1. Main Green FR4 PCB (Pico Form Factor) */}
      <group
        onPointerOver={(e) => handlePointerOver(
          e, 
          'WalnutPi PicoW (ESP32-S3)', 
          'Dual-Core Xtensa LX7 @ 240MHz + 8MB Flash + Wi-Fi/BLE + MicroPython', 
          [0, 0.4, 0]
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh position={[0, boardThickness / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[boardWidth, boardThickness, boardLength]} />
          <meshStandardMaterial color="#047857" roughness={0.5} metalness={0.1} />
        </mesh>

        {/* White Silkscreen Border Accents */}
        <mesh position={[0, boardThickness + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[boardWidth - 0.2, boardLength - 0.2]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.15} />
        </mesh>
      </group>

      {/* 2. Top USB Type-C Receptacle */}
      <group 
        position={[0, boardThickness + 0.12, -boardLength / 2 + 0.45]}
        onPointerOver={(e) => handlePointerOver(e, 'USB Type-C', 'Power 5V + Native USB OTG / Serial JTAG / MicroPython REPL', [0, 0.3, -boardLength / 2 + 0.45])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.75, 0.24, 0.65]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.33]}>
          <boxGeometry args={[0.55, 0.12, 0.02]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* 3. User LED (GP46) & Power LED */}
      <group position={[-0.45, boardThickness + 0.05, -boardLength / 2 + 0.95]}>
        <mesh>
          <boxGeometry args={[0.12, 0.06, 0.16]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.9} />
        </mesh>
      </group>

      {/* 4. Tactile Buttons: KEY (GP0) and RST (Reset) */}
      {/* KEY Button (GP0) */}
      <group 
        position={[-0.42, boardThickness + 0.08, -boardLength / 2 + 1.65]}
        onPointerOver={(e) => handlePointerOver(e, 'KEY (GP0 / BOOT)', 'User Push Button / Bootloader Trigger', [-0.42, 0.3, -boardLength / 2 + 1.65])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.3, 0.12, 0.3]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.06, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      </group>

      {/* RST Button */}
      <group 
        position={[0.42, boardThickness + 0.08, -boardLength / 2 + 1.65]}
        onPointerOver={(e) => handlePointerOver(e, 'RST Button', 'Hardware Reset (CHIP_PU)', [0.42, 0.3, -boardLength / 2 + 1.65])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.3, 0.12, 0.3]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.06, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      </group>

      {/* 5. Winbond 25Q64 8MB SPI Flash (SOIC-8) */}
      <group 
        position={[-0.35, boardThickness + 0.06, -boardLength / 2 + 2.45]}
        onPointerOver={(e) => handlePointerOver(e, 'Winbond 25Q64JV', '8MB High-Speed Quad-SPI NOR Flash for MicroPython VFS', [-0.35, 0.3, -boardLength / 2 + 2.45])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.1, 0.45]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
      </group>

      {/* 6. Espressif ESP32-S3 SoC (Rotated 45 degrees on PCB) */}
      <group 
        position={[0.1, boardThickness + 0.07, -boardLength / 2 + 3.4]} 
        rotation={[0, Math.PI / 4, 0]}
        onPointerOver={(e) => handlePointerOver(e, 'ESP32-S3 SoC', 'Dual-Core 240MHz Xtensa LX7 + Vector AI + 512KB SRAM + Wi-Fi/BLE', [0.1, 0.35, -boardLength / 2 + 3.4])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.12, 0.9]} />
          <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.2} />
        </mesh>
        {/* Laser marking plate */}
        <mesh position={[0, 0.065, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.7, 0.7]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
        </mesh>
      </group>

      {/* 7. Bottom 3-Pin UART Debug Header (TX0, RX0, GND) */}
      <group position={[0, boardThickness + 0.1, boardLength / 2 - 0.35]}>
        {[-0.25, 0, 0.25].map((x, idx) => (
          <mesh key={idx} position={[x, 0.05, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 8. 40 DIP Pin Headers & Castellations */}
      {data.pins.map((pin) => {
        const pinDef = WALNUT_PI_PICOW_PINS.find(p => `${data.id}-pin-${p.pinNumber}` === pin.id);
        const isActive = activePin?.componentId === data.id && activePin.pinId === pin.id;
        const isConnected = wires.some(w => (w.startComponentId === data.id && w.startPinId === pin.id) || (w.endComponentId === data.id && w.endPinId === pin.id));

        return (
          <group 
            key={pin.id} 
            position={pin.position}
            onClick={(e) => handlePinClick(e, pin)}
            onPointerOver={(e) => {
              e.stopPropagation();
              if (pinDef) {
                handlePointerOver(e, `Pin ${pinDef.pinNumber}: ${pinDef.name}`, `Net: ${pinDef.defaultNet} | ${pinDef.voltage}V | ${pinDef.type.toUpperCase()}`, pin.position);
              }
            }}
            onPointerOut={handlePointerOut}
          >
            {/* Square Gold/Silver Contact Pad & Through Hole Pin */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.15, 0.06, 0.15]} />
              <meshStandardMaterial 
                color={isActive ? '#10b981' : isConnected ? '#3b82f6' : '#e2e8f0'} 
                metalness={0.9} 
                roughness={0.2}
                emissive={isActive ? '#10b981' : isConnected ? '#1d4ed8' : '#000000'}
                emissiveIntensity={isActive ? 0.8 : 0.2}
              />
            </mesh>

            {/* Downward Header Pin */}
            <mesh position={[0, -0.3, 0]}>
              <boxGeometry args={[0.06, 0.6, 0.06]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.1} />
            </mesh>

            {/* Click Hitbox */}
            <mesh position={[0, 0.15, 0]}>
              <boxGeometry args={[0.18, 0.4, 0.18]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* 3D Tooltip */}
      {hoveredPart && (
        <HtmlTooltip 
          visible={true}
          text={hoveredPart.name}
          subText={hoveredPart.detail}
          position={hoveredPart.pos}
          offsetY={0.9}
        />
      )}
    </group>
  );

  if (isSelected && !pcbMode) {
    return (
      <TransformControls 
        position={data.position} 
        mode="translate" 
        size={0.5} 
        showY={false}
        onMouseDown={() => useStore.getState().setInteracting(true)}
        onMouseUp={(e) => {
          useStore.getState().setInteracting(false);
          const event = e as any;
          if (event?.target?.object) {
            const currentPos = event.target.object.position;
            useStore.getState().updateComponentPosition(data.id, [currentPos.x, 0, currentPos.z]);
          }
        }}
      >
        {Body}
      </TransformControls>
    );
  }

  return Body;
}
