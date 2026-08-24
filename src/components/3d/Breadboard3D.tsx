import { useRef, useEffect, useState, memo, useMemo } from 'react';
import { ComponentDef, useStore } from '../../store';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

const BreadboardHoles = memo(({ data, pcbMode }: { data: ComponentDef, pcbMode?: boolean }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const addWire = useStore(state => state.addWire);
  const clearActivePin = useStore(state => state.clearActivePin);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

  // Use useMemo for the object and color so we don't recreate them
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    
    data.pins.forEach((pin, i) => {
      // Create a sunken box for realistic hole
      dummy.position.set(pin.position[0], -0.01, pin.position[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      
      let c = '#262626'; // realistic dark hole
      if (activePin?.componentId === data.id && activePin?.pinId === pin.id) {
        c = '#10b981'; // active emerald
      } else if (hoveredPinId === pin.id) {
        c = '#6ee7b7'; // hover light green
      }
      meshRef.current!.setColorAt(i, color.set(c));
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, [data.pins, activePin, hoveredPinId, data.id, dummy, color]);

  const handleClick = (e: any) => {
    e.stopPropagation();
    if (pcbMode) return;
    
    const instanceId = e.instanceId;
    if (instanceId === undefined) return;
    
    const pin = data.pins[instanceId];
    // Hole world position is exactly its definition position since board is at [0,0,0]
    const worldPos = new THREE.Vector3(pin.position[0], pin.position[1], pin.position[2]);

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

  const meshArgs = useMemo(() => [null as any, null as any, data.pins.length], [data.pins.length]);

  return (
    <instancedMesh 
      ref={meshRef} 
      args={meshArgs as any}
      frustumCulled={false}
      onClick={handleClick}
      onPointerMove={(e) => { 
        e.stopPropagation(); 
        if (e.instanceId !== undefined) {
          setHoveredPinId(data.pins[e.instanceId].id);
          document.body.style.cursor = 'crosshair'; 
        }
      }}
      onPointerOut={(e) => { 
        e.stopPropagation(); 
        setHoveredPinId(null);
        document.body.style.cursor = 'default'; 
      }}
    >
      <boxGeometry args={[0.12, 0.05, 0.12]} />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  );
});

export function Breadboard3D({ data, pcbMode }: { data: ComponentDef, pcbMode?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const isSelected = selectedComponentId === data.id;
  const setHoveredComponent = useStore(state => state.setHoveredComponent);
  const length = 65 * 0.254; // 16.51
  const width = 21 * 0.254; // 5.334

  if (pcbMode) {
    return (
      <mesh position={data.position} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[length + 2, width + 2]} />
        <meshStandardMaterial color="#166534" roughness={0.8} />
      </mesh>
    );
  }
  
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
        {/* Main Body */}
        <mesh position={[0, -0.15, 0]}>
          <boxGeometry args={[length, 0.3, width]} />
          <meshStandardMaterial color="#f8f9fa" roughness={0.9} />
        </mesh>

        {/* Red/Blue power indicator lines */}
        <mesh position={[0, 0.002, -2.3]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[length - 1, 0.04]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0, 0.002, -1.75]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[length - 1, 0.04]} />
          <meshBasicMaterial color="#3b82f6" />
        </mesh>
        <mesh position={[0, 0.002, 1.75]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[length - 1, 0.04]} />
          <meshBasicMaterial color="#3b82f6" />
        </mesh>
        <mesh position={[0, 0.002, 2.3]} rotation={[-Math.PI/2, 0, 0]}>
          <planeGeometry args={[length - 1, 0.04]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>

        {/* Center Groove */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[length, 0.05, 0.3]} />
          <meshStandardMaterial color="#e5e5e5" />
        </mesh>

        {/* Holes - Isolated to prevent re-renders destroying the instance matrix */}
        <BreadboardHoles data={data} pcbMode={pcbMode} />
      </group>

      {isSelected && !pcbMode && (
        <TransformControls 
          object={groupRef as any}
          mode="translate" 
          size={0.6} 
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
