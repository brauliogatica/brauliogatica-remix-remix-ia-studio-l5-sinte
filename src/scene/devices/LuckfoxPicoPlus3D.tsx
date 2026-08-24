import React, { useState, useRef } from 'react';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { LUCKFOX_PICO_PLUS_PINS } from '../../catalog/luckfoxPicoPlus/definition';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface LuckfoxProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function LuckfoxPicoPlus3D({ data, pcbMode }: LuckfoxProps) {
  const [isSelected, setIsSelected] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<{ name: string; detail: string; pos: [number, number, number] } | null>(null);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const addWire = useStore(state => state.addWire);
  const wires = useStore(state => state.wires);
  const isInteracting = useStore(state => state.isInteracting);
  const setHoveredComponent = useStore(state => state.setHoveredComponent);
  const simState = useStore(state => state.simulationState[data.id]) || EMPTY_STATE;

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
          color: ['#ef4444', '#22c55e', '#3b82f6', '#eab308'][Math.floor(Math.random() * 4)],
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

  // 72mm x 21mm -> 7.2 x 2.1 scene units (or scaled /10)
  // Let's use 7.2 in Z length, 2.1 in X width, 0.16 in Y thickness
  const pcbWidth = 2.1;
  const pcbLength = 7.2;
  const pcbThickness = 0.16;

  if (pcbMode) {
    return (
      <group position={data.position}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[pcbWidth, pcbLength]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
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
      {/* Main PCB Board */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[pcbWidth, pcbThickness, pcbLength]} />
        <meshStandardMaterial color="#111827" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* PCB Silkscreen Top Line Accent */}
      <mesh position={[0, pcbThickness / 2 + 0.005, 0]}>
        <planeGeometry args={[pcbWidth - 0.2, pcbLength - 0.4]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.08} />
      </mesh>

      {/* 1. USB Type-C Receptacle (Top Edge: +Z is bottom RJ45, -Z is top USB) */}
      <group 
        position={[0, pcbThickness / 2 + 0.15, -pcbLength / 2 + 0.35]}
        onPointerOver={(e) => handlePointerOver(e, 'USB Type-C', 'Alimentación 5V + ADB / Serial / Flashing', [0, 0.5, -pcbLength / 2 + 0.35])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.3, 0.7]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>

      {/* 2. RJ45 Ethernet Port with Integrated MagJack (Bottom Edge: +Z) */}
      <group 
        position={[0, pcbThickness / 2 + 0.65, pcbLength / 2 - 0.8]}
        onPointerOver={(e) => handlePointerOver(e, 'RJ45 100M Ethernet', 'Puerto Fast Ethernet 10/100Mbps integrado', [0, 1.2, pcbLength / 2 - 0.8])}
        onPointerOut={handlePointerOut}
      >
        {/* Metal Shell */}
        <mesh castShadow>
          <boxGeometry args={[1.6, 1.3, 1.6]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Internal Jack Cavity */}
        <mesh position={[0, -0.1, 0.81]}>
          <boxGeometry args={[1.2, 0.9, 0.05]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
        {/* Green Link LED */}
        <mesh position={[-0.5, 0.4, 0.81]}>
          <boxGeometry args={[0.15, 0.1, 0.02]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        {/* Amber Data LED */}
        <mesh position={[0.5, 0.4, 0.81]}>
          <boxGeometry args={[0.15, 0.1, 0.02]} />
          <meshBasicMaterial color="#f59e0b" />
        </mesh>
      </group>

      {/* 3. Rockchip RV1103 SoC IC */}
      <group 
        position={[0, pcbThickness / 2 + 0.08, 0.4]}
        onPointerOver={(e) => handlePointerOver(e, 'Rockchip RV1103 SoC', 'Cortex-A7 1.2GHz + RISC-V + 0.5TOPS NPU + 64MB DDR2', [0, 0.4, 0.4])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.12, 1.1]} />
          <meshStandardMaterial color="#18181b" roughness={0.4} />
        </mesh>
        {/* Silk chip label dot */}
        <mesh position={[-0.4, 0.07, -0.4]}>
          <cylinderGeometry args={[0.04, 0.04, 0.01, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* 4. Winbond W25N01KV 128MB SLC NAND Flash */}
      <group 
        position={[0, pcbThickness / 2 + 0.06, -1.1]}
        onPointerOver={(e) => handlePointerOver(e, 'W25N01KV Flash', '128MB SLC NAND Flash (Almacenamiento Linux/RootFS)', [0, 0.3, -1.1])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.08, 0.8]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} />
        </mesh>
      </group>

      {/* 5. MIPI CSI Camera FPC Connector */}
      <group 
        position={[0, pcbThickness / 2 + 0.08, -2.1]}
        onPointerOver={(e) => handlePointerOver(e, 'MIPI CSI 2-Lane', 'Conector de cámara FPC 0.5mm (SC3336 / OV5647)', [0, 0.3, -2.1])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[1.3, 0.1, 0.4]} />
          <meshStandardMaterial color="#fef08a" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.04, -0.1]}>
          <boxGeometry args={[1.2, 0.06, 0.15]} />
          <meshStandardMaterial color="#1c1917" />
        </mesh>
      </group>

      {/* 6. MicroSD Card Slot (Backside/Underneath or Edge) */}
      <group 
        position={[0, -pcbThickness / 2 - 0.08, -0.5]}
        onPointerOver={(e) => handlePointerOver(e, 'Micro SD Slot', 'Ranura TF para arranque de SO o expansión de almacenamiento', [0, -0.3, -0.5])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[1.2, 0.12, 1.2]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* 7. ACT Heartbeat LED & BOOT Key */}
      <group 
        position={[-0.6, pcbThickness / 2 + 0.05, -pcbLength / 2 + 1.2]}
        onPointerOver={(e) => handlePointerOver(e, 'ACT LED (GPIO3_C6)', 'Indicador de Heartbeat Linux / Actividad del sistema', [-0.6, 0.3, -pcbLength / 2 + 1.2])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.12, 0.08, 0.2]} />
          <meshStandardMaterial 
            color={simState.actLedOn !== false ? '#3b82f6' : '#1e3a8a'} 
            emissive={simState.actLedOn !== false ? '#60a5fa' : '#000000'}
            emissiveIntensity={simState.actLedOn !== false ? 0.8 : 0}
          />
        </mesh>
      </group>

      <group 
        position={[0.6, pcbThickness / 2 + 0.08, -pcbLength / 2 + 1.2]}
        onPointerOver={(e) => handlePointerOver(e, 'BOOT Button', 'Pulsar durante encendido para modo Maskrom USB Flash', [0.6, 0.3, -pcbLength / 2 + 1.2])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.25, 0.12, 0.35]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} />
        </mesh>
      </group>

      {/* 8. 2x20 Header Pin Connectors (Paso 2.54mm, Separación 17.78mm) */}
      {data.pins.map((pin) => {
        const pinDef = LUCKFOX_PICO_PLUS_PINS.find(p => `${data.id}-pin-${p.pinNumber}` === pin.id);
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
                handlePointerOver(e, `Pin ${pinDef.pinNumber}: ${pinDef.name}`, `Net: ${pinDef.defaultNet} | ${pinDef.voltage}V [${pinDef.type.toUpperCase()}]`, pin.position);
              }
            }}
            onPointerOut={handlePointerOut}
          >
            {/* Base Plastic Header Insulator */}
            <mesh position={[0, pcbThickness / 2 + 0.1, 0]}>
              <boxGeometry args={[0.24, 0.2, 0.24]} />
              <meshStandardMaterial color="#171717" roughness={0.9} />
            </mesh>

            {/* Gold/Silver Pin contact */}
            <mesh position={[0, pcbThickness / 2 + 0.4, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
              <meshStandardMaterial 
                color={isActive ? '#10b981' : isConnected ? '#3b82f6' : '#eab308'} 
                metalness={0.9} 
                roughness={0.2}
                emissive={isActive ? '#10b981' : isConnected ? '#1e40af' : '#713f12'}
                emissiveIntensity={isActive ? 0.6 : 0.2}
              />
            </mesh>

            {/* Invisible expanded click boundary for easy touch/mouse targeting */}
            <mesh position={[0, pcbThickness / 2 + 0.4, 0]}>
              <boxGeometry args={[0.22, 0.7, 0.22]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* 3D Non-blocking Tooltip */}
      {hoveredPart && (
        <HtmlTooltip 
          visible={true}
          text={hoveredPart.name}
          subText={hoveredPart.detail}
          position={hoveredPart.pos}
          offsetY={1.2}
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
