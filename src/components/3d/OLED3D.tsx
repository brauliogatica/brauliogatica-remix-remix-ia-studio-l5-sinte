import { useState, useRef } from 'react';
import * as THREE from 'three';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { Text, TransformControls } from '@react-three/drei';

export function OLED3D({ data, pcbMode }: { data: ComponentDef, pcbMode?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const isSelected = selectedComponentId === data.id;

  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const addWire = useStore(state => state.addWire);
  const setHoveredComponent = useStore(s => s.setHoveredComponent);
  const simState = useStore(s => s.simulationState[data.id]) || EMPTY_STATE;
  const text = simState.text || 'OLED BOOT...';
  
  const bodyY = 0.1;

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
          color: ['#00ffff', '#3b82f6', '#10b981', '#f59e0b'][Math.floor(Math.random() * 4)],
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  return (
    <>
      <group 
        ref={groupRef}
        position={data.position}
        onClick={(e) => { 
          e.stopPropagation(); 
          if (!pcbMode) setSelectedComponentId(isSelected ? null : data.id); 
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHoveredComponent(data); }}
        onPointerOut={(e) => { e.stopPropagation(); setHoveredComponent(null); }}
      >
        <mesh position={[0, bodyY, 0]}>
          <boxGeometry args={[1.2, 0.05, 0.8]} />
          <meshStandardMaterial color="#111" metalness={0.8} />
          
          <mesh position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.0, 0.6]} />
            <meshBasicMaterial color="#000" />
            <Text 
              position={[0, 0, 0.01]} 
              fontSize={0.12} 
              color="#00ffff" 
              anchorX="center" 
              anchorY="middle"
              textAlign="center"
              lineHeight={1.2}
            >
              {text}
            </Text>
          </mesh>
        </mesh>
        {data.pins.map(pin => {
          const isPinActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;
          return (
            <group key={pin.id} position={[pin.position[0], bodyY / 2, pin.position[2]]}>
              <mesh>
                <cylinderGeometry args={[0.02, 0.02, bodyY, 8]} />
                <meshStandardMaterial color={isPinActive ? '#10b981' : '#c0c0c0'} metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh 
                position={[0, 0.05, 0]} 
                onClick={(e) => handlePinClick(e, pin)}
                onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'crosshair'; }}
                onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'default'; }}
              >
                <boxGeometry args={[0.1, 0.15, 0.1]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          );
        })}
      </group>

      {isSelected && !pcbMode && (
        <TransformControls 
          object={groupRef as any}
          mode="translate" 
          size={0.5} 
          showY={false}
          onMouseDown={() => useStore.getState().setInteracting(true)}
          onMouseUp={() => {
            useStore.getState().setInteracting(false);
            if (groupRef.current) {
              const currentPos = groupRef.current.position;
              useStore.getState().updateComponentPosition(data.id, [
                Math.round(currentPos.x * 4) / 4,
                0,
                Math.round(currentPos.z * 4) / 4
              ]);
            }
          }}
        />
      )}
    </>
  );
}
