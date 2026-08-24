import React, { useState } from 'react';
import { ComponentDef, useStore } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { ALLWINNER_V851S_KEY_PINS } from '../../catalog/allwinnerV851s/definition';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface V851sProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function AllwinnerV851s3D({ data, pcbMode }: V851sProps) {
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
          color: ['#10b981', '#3b82f6', '#f59e0b', '#ec4899'][Math.floor(Math.random() * 4)],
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

  // Dimensions: 9mm x 9mm x 0.85mm (1.8 x 1.8 units in scene)
  const chipSize = 1.8;
  const chipHeight = 0.25;

  if (pcbMode) {
    return (
      <group position={data.position}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[chipSize, chipSize]} />
          <meshStandardMaterial color="#09090b" roughness={0.6} />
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
      {/* 1. Main QFN-88 Molded Epoxy Body */}
      <group
        onPointerOver={(e) => handlePointerOver(
          e, 
          'Allwinner V851s (QFN-88)', 
          'Cortex-A7 @ 1GHz + XuanTie E907 RISC-V + NPU 0.5T + 64MB DDR2 SiP', 
          [0, 0.4, 0]
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh position={[0, chipHeight / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[chipSize, chipHeight, chipSize]} />
          <meshStandardMaterial color="#1c1917" roughness={0.45} metalness={0.15} />
        </mesh>

        {/* Pin 1 Index Chamfer & Dimple */}
        <mesh position={[-chipSize / 2 + 0.22, chipHeight + 0.005, chipSize / 2 - 0.22]}>
          <cylinderGeometry args={[0.08, 0.08, 0.01, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
        </mesh>

        {/* Laser Engraving Visual Accent (Allwinner Logo & Marking) */}
        <group position={[0, chipHeight + 0.005, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[chipSize * 0.75, chipSize * 0.75]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.12} />
          </mesh>
        </group>
      </group>

      {/* 2. Bottom Exposed Thermal Pad (EPAD) */}
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[chipSize * 0.65, 0.02, chipSize * 0.65]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* 3. 88 QFN Perimeter Leads */}
      {data.pins.map((pin) => {
        const pinDef = ALLWINNER_V851S_KEY_PINS.find(p => `${data.id}-pin-${p.pinNumber}` === pin.id);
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
            {/* Metallic Lead Pad */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[0.06, 0.04, 0.06]} />
              <meshStandardMaterial 
                color={isActive ? '#10b981' : isConnected ? '#3b82f6' : '#cbd5e1'} 
                metalness={0.95} 
                roughness={0.2}
                emissive={isActive ? '#10b981' : isConnected ? '#1d4ed8' : '#334155'}
                emissiveIntensity={isActive ? 0.8 : 0.2}
              />
            </mesh>

            {/* Generous Hitbox for Easy Clicking */}
            <mesh position={[0, 0.15, 0]}>
              <boxGeometry args={[0.1, 0.35, 0.1]} />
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
