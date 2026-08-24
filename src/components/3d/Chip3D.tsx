import { useRef } from 'react';
import { ComponentDef, useStore } from '../../store';
import * as THREE from 'three';
import { TransformControls, Text } from '@react-three/drei';

export function Chip3D({ data, pcbMode }: { data: ComponentDef, pcbMode?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const isSelected = selectedComponentId === data.id;

  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const addWire = useStore(state => state.addWire);
  const clearActivePin = useStore(state => state.clearActivePin);
  const setHoveredComponent = useStore(state => state.setHoveredComponent);
  
  // Dynamic dimensions based on pins
  const isPower = data.type === 'power';
  const cols = data.metadata.cols || data.pins.length / 2;
  const rowSpacing = data.metadata.rowSpacing || Math.abs(data.pins[0].position[2] * 2);

  const bodyWidth = isPower ? 20 * 0.254 : rowSpacing - 0.05; 
  const length = isPower ? 6 * 0.254 : cols * 0.254 + 0.05;
  const bodyHeight = isPower ? 0.3 : 0.15;
  const bodyY = isPower ? 0.15 : 0.12;

  const handlePinClick = (e: any, pin: any) => {
    e.stopPropagation();
    if (pcbMode) return;
    
    // Exact hole world coordinates based on the component position and pin local offset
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

  return (
    <>
      <group 
        ref={groupRef}
        position={data.position}
        onClick={(e) => {
          if (!pcbMode) {
            e.stopPropagation();
            setSelectedComponentId(isSelected ? null : data.id);
          }
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHoveredComponent(data); }}
        onPointerOut={(e) => { e.stopPropagation(); setHoveredComponent(null); }}
      >
        {/* Silkscreen text for PCB mode */}
        {pcbMode && (
          <Text position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} fontSize={0.2} color="white" anchorX="center" anchorY="middle">
            {data.metadata.name.substring(0, 8)}
          </Text>
        )}

        {/* Selection indicator */}
        {isSelected && !pcbMode && (
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[length + 0.2, bodyWidth + 0.2]} />
            <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.6} />
          </mesh>
        )}

        {/* Chip Body */}
        {pcbMode ? (
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[length, 0.01, bodyWidth]} />
            <meshBasicMaterial color="#ffffff" wireframe />
          </mesh>
        ) : (
          <group>
            <mesh position={[0, bodyY, 0]}>
              <boxGeometry args={[length, bodyHeight, bodyWidth]} />
              <meshStandardMaterial color={data.type === 'power' ? '#111827' : '#1a1a1a'} roughness={0.7} />
            </mesh>
            {!isPower && (
              <>
                <mesh position={[-length/2 + 0.1, bodyY + bodyHeight/2 + 0.005, 0]}>
                  <cylinderGeometry args={[0.03, 0.03, 0.01, 16]} />
                  <meshStandardMaterial color="#000000" />
                </mesh>
                <Text position={[0, bodyY + bodyHeight/2 + 0.005, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} fontSize={0.15} color="#cccccc">
                  {data.metadata.name.split(' ')[0]}
                </Text>
              </>
            )}
          </group>
        )}

        {/* Pins */}
        {data.pins.map(pin => {
          const isPinActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;
          const isTopRow = pin.position[2] < 0;
          return (
            <group key={pin.id} position={[pin.position[0], 0, pin.position[2]]}>
              {!pcbMode && (
                <mesh position={[0, bodyY / 2, isTopRow ? 0.02 : -0.02]}>
                  <boxGeometry args={[0.04, bodyY, 0.02]} />
                  <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.2} />
                </mesh>
              )}
              <mesh 
                position={[0, pcbMode ? 0.01 : 0.02, 0]}
                onClick={(e) => handlePinClick(e, pin)}
                onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'crosshair'; }}
                onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'default'; }}
              >
                {pcbMode ? (
                  <cylinderGeometry args={[0.06, 0.06, 0.02, 16]} />
                ) : (
                  <boxGeometry args={[0.04, 0.08, 0.04]} />
                )}
                <meshStandardMaterial 
                  color={pcbMode ? '#fbbf24' : isPinActive ? '#10b981' : '#a3a3a3'} 
                  metalness={0.8} 
                  roughness={0.2} 
                />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Transform Gizmo */}
      {isSelected && !pcbMode && (
        <TransformControls 
          object={groupRef as any}
          mode="translate" 
          size={0.5} 
          showY={false}
          onMouseDown={() => {
            useStore.getState().setInteracting(true);
          }}
          onMouseUp={() => {
            useStore.getState().setInteracting(false);
            if (groupRef.current) {
              const currentPos = groupRef.current.position;
              const pitch = 0.254;

              const pin0Local = data.pins[0].position;
              const pin0WorldX = currentPos.x + pin0Local[0];
              const pin0WorldZ = currentPos.z + pin0Local[2];

              const snappedPin0X = Math.round(pin0WorldX / pitch) * pitch;
              const rowBaseZ = -1.397;
              const zOffset = pin0WorldZ - rowBaseZ;
              const snappedPin0Z = Math.round(zOffset / pitch) * pitch + rowBaseZ;

              const finalPosX = snappedPin0X - pin0Local[0];
              const finalPosZ = snappedPin0Z - pin0Local[2];

              useStore.getState().updateComponentPosition(data.id, [
                finalPosX,
                0,
                finalPosZ
              ]);
            }
          }}
        />
      )}
    </>
  );
}
