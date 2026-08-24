import { useState } from 'react';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import * as THREE from 'three';
import { TransformControls, Text } from '@react-three/drei';

export function FPGABoard3D({ data, pcbMode }: { data: ComponentDef, pcbMode?: boolean }) {
  const [isSelected, setIsSelected] = useState(false);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const addWire = useStore(state => state.addWire);
  const clearActivePin = useStore(state => state.clearActivePin);
  const setHoveredComponent = useStore(state => state.setHoveredComponent);
  const simState = useStore(state => state.simulationState[data.id]) || EMPTY_STATE;

  const pitch = 0.254;
  // 85x85mm approx
  const length = 33.5 * pitch; // Z
  const width = 33.5 * pitch;  // X
  const bodyY = 0.05;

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
          color: ['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#a855f7', '#ec4899'][Math.floor(Math.random() * 6)],
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  const createIDCShroud = (cx: number, cz: number, label: string) => (
    <group position={[cx, bodyY + 0.15, cz]}>
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[10 * pitch + 0.1, 0.2, 2 * pitch + 0.1]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[10 * pitch - 0.05, 0.2, 2 * pitch - 0.05]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <Text position={[0, -0.15, 0.4]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.15} color="#fff">
        {label}
      </Text>
    </group>
  );

  const Body = (
    <group 
      position={isSelected ? [0, 0, 0] : data.position}
      onClick={(e) => { e.stopPropagation(); if(!pcbMode) setIsSelected(!isSelected); }}
      onPointerOver={(e) => { e.stopPropagation(); setHoveredComponent(data); }}
      onPointerOut={(e) => { e.stopPropagation(); setHoveredComponent(null); }}
    >
      {/* PCB Base */}
      <mesh position={[0, bodyY, 0]}>
        <boxGeometry args={[width, 0.1, length]} />
        <meshStandardMaterial color="#228b3a" roughness={0.7} />
      </mesh>
      
      {/* Silkscreen Details */}
      <Text position={[0, bodyY + 0.051, 1]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.6} color="#fbbf24" anchorX="center" anchorY="middle">
        EBAZ4206
      </Text>
      <group position={[-1, bodyY + 0.051, 1]}>
         {/* Warning Triangle approximate shape */}
         <mesh rotation={[-Math.PI/2, 0, 0]}>
            <ringGeometry args={[0.3, 0.35, 3]} />
            <meshBasicMaterial color="#fbbf24" />
         </mesh>
      </group>

      {/* Zynq XC7Z020 SoC (Center left) */}
      <group position={[-0.8, bodyY + 0.1, 0.5]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.9, 0.1, 1.9]} />
          <meshStandardMaterial color="#1f2937" roughness={0.8} />
        </mesh>
        <Text position={[0, 0.055, -0.2]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.25} color="#cccccc">
          ZYNQ
        </Text>
        <Text position={[0, 0.055, 0.2]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.18} color="#9ca3af">
          XC7Z020
        </Text>
      </group>

      {/* OV5640 Camera Module (Top edge) */}
      <group position={[-0.8, bodyY + 0.15, -4]}>
        {/* Camera board */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.5, 0.05, 1.5]} />
          <meshStandardMaterial color="#228b3a" roughness={0.9} />
        </mesh>
        {/* Camera Lens Housing */}
        <mesh position={[0, 0.15, 0]}>
          <boxGeometry args={[0.8, 0.3, 0.8]} />
          <meshStandardMaterial color="#111" roughness={0.8} />
        </mesh>
        {/* Camera Lens */}
        <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 16]} />
          <meshStandardMaterial color="#000" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Camera Active LED */}
        <mesh position={[0.5, 0.05, -0.5]}>
          <boxGeometry args={[0.1, 0.05, 0.1]} />
          <meshStandardMaterial 
             color={simState.led1 ? "#ff0000" : "#330000"} 
             emissive={simState.led1 ? "#ff0000" : "#000000"} 
             emissiveIntensity={simState.led1 ? 2 : 0} 
          />
        </mesh>
        <Text position={[0, 0.026, 0.5]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.15} color="#fff">
          OV5640
        </Text>
      </group>

      {/* DDR3 RAM (Top Center-Left) */}
      <group position={[-0.2, bodyY + 0.1, -1.8]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.4, 0.1, 1.0]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
      </group>

      {/* Winbond NAND (W29N01HVSINA) (Center Right) */}
      <group position={[2.2, bodyY + 0.1, 1.0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.4, 0.1, 2.0]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        <Text position={[0, 0.055, 0]} rotation={[-Math.PI / 2, 0, Math.PI/2]} fontSize={0.2} color="#cccccc">
          winbond
        </Text>
      </group>
      
      {/* Ethernet PHY (IP101GA) (Far Left) */}
      <group position={[-3.2, bodyY + 0.1, -0.5]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.6, 0.1, 0.6]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      </group>

      {/* RJ45 Connector (Top Left) */}
      <mesh position={[-3, bodyY + 0.7, -3.2]}>
        <boxGeometry args={[1.6, 1.4, 2.0]} />
        <meshStandardMaterial color="#111" roughness={0.9} />
      </mesh>
      {/* Metallic Shield on RJ45 */}
      <mesh position={[-3, bodyY + 0.75, -3.2]}>
        <boxGeometry args={[1.65, 1.3, 1.9]} />
        <meshStandardMaterial color="#a1a1aa" metalness={0.9} roughness={0.3} />
      </mesh>

      {/* SD Card Slot (Top Center) */}
      <mesh position={[0.5, bodyY + 0.15, -3.8]}>
        <boxGeometry args={[1.6, 0.2, 1.8]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Capacitors (Right Edge) */}
      <group position={[3.3, bodyY + 0.3, -1.0]}>
        <mesh rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.6, 16]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.2, 0]}>
           <cylinderGeometry args={[0.31, 0.31, 0.2, 16]} />
           <meshStandardMaterial color="#111" />
        </mesh>
      </group>
      <group position={[3.3, bodyY + 0.3, 0.2]}>
        <mesh rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.6, 16]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.2, 0]}>
           <cylinderGeometry args={[0.31, 0.31, 0.2, 16]} />
           <meshStandardMaterial color="#111" />
        </mesh>
      </group>

      {/* Inductors 4R7 */}
      <mesh position={[2.5, bodyY + 0.15, -0.8]}>
        <boxGeometry args={[0.6, 0.3, 0.6]} />
        <meshStandardMaterial color="#374151" />
      </mesh>
      <mesh position={[2.5, bodyY + 0.15, 0]}>
        <boxGeometry args={[0.6, 0.3, 0.6]} />
        <meshStandardMaterial color="#374151" />
      </mesh>

      {/* Oscillator */}
      <mesh position={[-3.8, bodyY + 0.15, 0.8]}>
        <boxGeometry args={[0.3, 0.2, 0.6]} />
        <meshStandardMaterial color="#d1d5db" metalness={0.9} />
      </mesh>

      {/* DATA Connectors Shrouds */}
      {createIDCShroud(-10.85 * pitch, length/2 - 2.5 * pitch, "DATA3")}
      {createIDCShroud(0.15 * pitch, length/2 - 2.5 * pitch, "DATA2")}
      {createIDCShroud(11.15 * pitch, length/2 - 2.5 * pitch, "DATA1")}

      {/* Power Connector Shroud (ATX 6-pin) Bottom Right */}
      <group position={[14 * pitch, bodyY + 0.3, length/2 - 2.5 * pitch]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[3 * pitch + 0.2, 0.6, 2 * pitch + 0.2]} />
          <meshStandardMaterial color="#f8f9fa" roughness={0.9} />
        </mesh>
      </group>

      {/* User LEDs */}
      <mesh position={[-1, bodyY + 0.1, -1]}>
        <boxGeometry args={[0.15, 0.05, 0.15]} />
        <meshStandardMaterial color={simState.led1 ? "#00ff00" : "#003300"} emissive={simState.led1 ? "#00ff00" : "#000000"} emissiveIntensity={simState.led1 ? 2 : 0} />
      </mesh>
      <mesh position={[-0.5, bodyY + 0.1, -1]}>
        <boxGeometry args={[0.15, 0.05, 0.15]} />
        <meshStandardMaterial color={simState.led2 ? "#ff0000" : "#330000"} emissive={simState.led2 ? "#ff0000" : "#000000"} emissiveIntensity={simState.led2 ? 2 : 0} />
      </mesh>

      {/* Pins / Headers Rendering */}
      {data.pins.map(pin => {
        const isPinActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;
        
        return (
          <group key={pin.id} position={[pin.position[0], 0, pin.position[2]]}>
            {!pcbMode && (
              <mesh position={[0, bodyY + 0.15, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.35, 8]} />
                <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.2} />
              </mesh>
            )}
            {/* Interaction hitbox for the pin */}
            <mesh 
              position={[0, pcbMode ? 0.01 : bodyY + 0.35, 0]}
              onClick={(e) => handlePinClick(e, pin)}
              onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'crosshair'; }}
              onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'default'; }}
            >
              {pcbMode ? (
                <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
              ) : (
                <boxGeometry args={[0.1, 0.15, 0.1]} />
              )}
              <meshStandardMaterial 
                color={pcbMode ? '#fbbf24' : isPinActive ? '#10b981' : 'transparent'} 
                opacity={pcbMode || isPinActive ? 1 : 0}
                transparent
                metalness={0.8} 
                roughness={0.2} 
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );

  if (isSelected && !pcbMode) {
    return (
      <TransformControls 
        position={data.position} 
        mode="translate" 
        size={0.5} 
        showY={false}
        onMouseUp={(e) => {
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
