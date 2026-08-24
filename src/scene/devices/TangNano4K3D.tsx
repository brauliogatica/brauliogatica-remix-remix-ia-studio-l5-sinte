import React, { useState } from 'react';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { TANG_NANO_4K_PINS } from '../../catalog/tangNano4K/definition';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface TangNanoProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function TangNano4K3D({ data, pcbMode }: TangNanoProps) {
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

  // Dimensions: 60mm x 23mm (6.0 x 2.3 scene units)
  const pcbWidth = 2.3;
  const pcbLength = 6.0;
  const pcbThickness = 0.16;

  if (pcbMode) {
    return (
      <group position={data.position}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[pcbWidth, pcbLength]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.6} />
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
      {/* 1. Main Black Matte PCB */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[pcbWidth, pcbThickness, pcbLength]} />
        <meshStandardMaterial color="#171717" roughness={0.7} metalness={0.2} />
      </mesh>

      {/* PCB Silkscreen Top Accent Lines */}
      <mesh position={[0, pcbThickness / 2 + 0.005, 0]}>
        <planeGeometry args={[pcbWidth - 0.2, pcbLength - 0.3]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.07} />
      </mesh>

      {/* 2. USB Type-C Port (Top Edge: -Z) */}
      <group 
        position={[0, pcbThickness / 2 + 0.15, -pcbLength / 2 + 0.35]}
        onPointerOver={(e) => handlePointerOver(e, 'USB Type-C (JTAG/UART)', 'Alimentación 5V + Programador JTAG integrado + UART Virtual', [0, 0.5, -pcbLength / 2 + 0.35])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.3, 0.7]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.3} />
        </mesh>
      </group>

      {/* 3. Standard HDMI Type-A Port (Bottom Edge: +Z) */}
      <group 
        position={[0, pcbThickness / 2 + 0.35, pcbLength / 2 - 0.7]}
        onPointerOver={(e) => handlePointerOver(e, 'Puerto HDMI Type-A', 'Salida de video digital TMDS (hasta 1080p/720p@60Hz)', [0, 0.8, pcbLength / 2 - 0.7])}
        onPointerOut={handlePointerOut}
      >
        {/* Metal HDMI Shell */}
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.65, 1.4]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Cavity */}
        <mesh position={[0, -0.05, 0.71]}>
          <boxGeometry args={[1.2, 0.45, 0.05]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
      </group>

      {/* 4. Gowin GW1NSR-LV4C FPGA QFN48 IC (Center) */}
      <group 
        position={[0, pcbThickness / 2 + 0.08, -0.6]}
        onPointerOver={(e) => handlePointerOver(e, 'Gowin GW1NSR-LV4C FPGA', '4608 LUT4 + Cortex-M3 + 64Mbit PSRAM en encapsulado SiP', [0, 0.4, -0.6])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.1, 0.9]} />
          <meshStandardMaterial color="#262626" roughness={0.4} />
        </mesh>
        {/* Pin 1 indicator dot */}
        <mesh position={[-0.35, 0.06, -0.35]}>
          <cylinderGeometry args={[0.03, 0.03, 0.01, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* 5. 32Mbit SPI NOR Flash IC (PUYA P25Q32U) */}
      <group 
        position={[0.5, pcbThickness / 2 + 0.06, 0.2]}
        onPointerOver={(e) => handlePointerOver(e, 'SPI NOR Flash 32Mbit', 'Almacenamiento no volátil de bitstream FPGA y firmware Cortex-M3', [0.5, 0.3, 0.2])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.4, 0.06, 0.5]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} />
        </mesh>
      </group>

      {/* 6. DVP Camera 24-Pin FPC Connector + OV2640 Camera Module */}
      <group 
        position={[0, pcbThickness / 2 + 0.08, 0.8]}
        onPointerOver={(e) => handlePointerOver(e, 'Cámara OV2640 (DVP 24-Pin)', 'Sensor de imagen 2 Megapíxeles conectado a bus DVP paralelo', [0, 0.6, 0.8])}
        onPointerOut={handlePointerOut}
      >
        {/* FPC Connector */}
        <mesh>
          <boxGeometry args={[1.3, 0.08, 0.35]} />
          <meshStandardMaterial color="#fef08a" roughness={0.3} />
        </mesh>
        
        {/* Orange Flex Cable */}
        <mesh position={[0, 0.06, 0.4]} rotation={[0.05, 0, 0]}>
          <boxGeometry args={[0.9, 0.03, 0.7]} />
          <meshStandardMaterial color="#f97316" roughness={0.5} />
        </mesh>

        {/* OV2640 Camera Lens Body */}
        <group position={[0, 0.25, 0.7]}>
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.3, 0.7]} />
            <meshStandardMaterial color="#09090b" roughness={0.3} />
          </mesh>
          {/* Lens Barrel */}
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.22, 0.25, 0.2, 16]} />
            <meshStandardMaterial color="#18181b" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Glass Optic Element */}
          <mesh position={[0, 0.31, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.02, 16]} />
            <meshStandardMaterial color="#0284c7" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Red protection film label */}
          <mesh position={[0.18, 0.16, 0.18]}>
            <boxGeometry args={[0.15, 0.02, 0.15]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
      </group>

      {/* 7. 27MHz Active Crystal Oscillator */}
      <group 
        position={[-0.5, pcbThickness / 2 + 0.06, -1.3]}
        onPointerOver={(e) => handlePointerOver(e, 'Oscilador 27.000 MHz', 'Reloj maestro de alta precisión para PLLs internos Gowin', [-0.5, 0.3, -1.3])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.35, 0.07, 0.45]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>

      {/* 8. User Pushbuttons: S1 (Key1) and S2 (Key2 / Reset) */}
      <group 
        position={[-0.75, pcbThickness / 2 + 0.08, -pcbLength / 2 + 0.5]}
        onPointerOver={(e) => handlePointerOver(e, 'S1 / User KEY1 (IOB4B)', 'Botón de usuario interactivo en Bank 2', [-0.75, 0.3, -pcbLength / 2 + 0.5])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.12, 0.3]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 12]} />
          <meshStandardMaterial color="#e11d48" />
        </mesh>
      </group>

      <group 
        position={[0.75, pcbThickness / 2 + 0.08, -pcbLength / 2 + 0.5]}
        onPointerOver={(e) => handlePointerOver(e, 'S2 / User KEY2 (IOT85A)', 'Botón de usuario / Reset en Bank 1', [0.75, 0.3, -pcbLength / 2 + 0.5])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.12, 0.3]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 12]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
      </group>

      {/* 9. DONE LED (Green) & USER LED (Blue) */}
      <group 
        position={[-0.65, pcbThickness / 2 + 0.05, -pcbLength / 2 + 1.2]}
        onPointerOver={(e) => handlePointerOver(e, 'DONE LED (Verde)', 'Indica bitstream FPGA cargado exitosamente', [-0.65, 0.3, -pcbLength / 2 + 1.2])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.12, 0.06, 0.18]} />
          <meshStandardMaterial 
            color={simState.doneLedOn !== false ? '#22c55e' : '#14532d'} 
            emissive={simState.doneLedOn !== false ? '#4ade80' : '#000000'}
            emissiveIntensity={simState.doneLedOn !== false ? 0.9 : 0}
          />
        </mesh>
      </group>

      <group 
        position={[0.65, pcbThickness / 2 + 0.05, -pcbLength / 2 + 1.2]}
        onPointerOver={(e) => handlePointerOver(e, 'USER LED', 'LED programable por Verilog en pin IOT5B', [0.65, 0.3, -pcbLength / 2 + 1.2])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.12, 0.06, 0.18]} />
          <meshStandardMaterial 
            color={simState.userLedOn ? '#38bdf8' : '#0c4a6e'} 
            emissive={simState.userLedOn ? '#7dd3fc' : '#000000'}
            emissiveIntensity={simState.userLedOn ? 0.9 : 0}
          />
        </mesh>
      </group>

      {/* 10. 2x15 Header Pin Connectors (Paso 2.54mm, Separación 17.78mm) */}
      {data.pins.map((pin) => {
        const pinDef = TANG_NANO_4K_PINS.find(p => `${data.id}-pin-${p.pinNumber}` === pin.id);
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
                handlePointerOver(e, `Pin ${pinDef.pinNumber}: ${pinDef.name}`, `Bank: ${pinDef.bank} | Net: ${pinDef.defaultNet} | ${pinDef.voltage}V`, pin.position);
              }
            }}
            onPointerOut={handlePointerOut}
          >
            {/* Plastic Base */}
            <mesh position={[0, pcbThickness / 2 + 0.1, 0]}>
              <boxGeometry args={[0.24, 0.2, 0.24]} />
              <meshStandardMaterial color="#171717" roughness={0.9} />
            </mesh>

            {/* Gold Pin Contact */}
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

            {/* Invisible Expanded Hitbox for Seamless Selection */}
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
