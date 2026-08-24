import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { TransformControls } from '@react-three/drei';

export function Potentiometer3D({ data, pcbMode }: { data: ComponentDef, pcbMode?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const isSelected = selectedComponentId === data.id;

  const interactComponent = useStore(s => s.interactComponent);
  const setHoveredComponent = useStore(s => s.setHoveredComponent);
  const setInteracting = useStore(s => s.setInteracting);
  const simState = useStore(s => s.simulationState[data.id]) || EMPTY_STATE;

  const rot = typeof simState.value === 'number' ? simState.value : 0.5; // 0 to 1
  const rotAngle = (rot * Math.PI * 1.5) - (Math.PI * 0.75); // -135deg to +135deg

  const isDragging = useRef(false);
  const startY = useRef(0);
  const startRot = useRef(0);

  const bodyY = 0.1;

  return (
    <>
      <group 
        ref={groupRef}
        position={data.position}
        onClick={(e) => { 
          e.stopPropagation(); 
          if (!pcbMode) setSelectedComponentId(isSelected ? null : data.id); 
        }}
      >
        <mesh 
          position={[0, bodyY, 0]}
          onPointerDown={(e) => {
            if (pcbMode) return;
            e.stopPropagation();
            // Set pointers to capture events even if moving outside
            (e.target as any).setPointerCapture(e.pointerId);
            isDragging.current = true;
            setInteracting(true);
            startY.current = e.clientY;
            startRot.current = rot;
            document.body.style.cursor = 'ns-resize'; 
          }}
          onPointerUp={(e) => {
            if (pcbMode) return;
            (e.target as any).releasePointerCapture(e.pointerId);
            isDragging.current = false;
            setInteracting(false);
            document.body.style.cursor = 'auto';
          }}
          onPointerMove={(e) => {
            if (!isDragging.current) return;
            const deltaY = startY.current - e.clientY;
            let newRot = startRot.current + (deltaY / 150);
            newRot = Math.max(0, Math.min(1, newRot));
            interactComponent(data.id, 'value', newRot);
          }}
          onPointerOver={(e) => {
            if (pcbMode) return;
            e.stopPropagation();
            setHoveredComponent(data);
            if (!isDragging.current) document.body.style.cursor = 'pointer';
          }}
          onPointerOut={(e) => {
            if (pcbMode) return;
            setHoveredComponent(null);
            if (!isDragging.current) document.body.style.cursor = 'auto';
          }}
          onWheel={(e) => {
            if (pcbMode) return;
            e.stopPropagation();
            const current = rot;
            const delta = e.deltaY > 0 ? -0.05 : 0.05;
            interactComponent(data.id, 'value', Math.max(0, Math.min(1, current + delta)));
          }}
        >
          <group>
            {/* Main Potentiometer Base */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.2, 32]} />
              <meshStandardMaterial color="#222" metalness={0.8} roughness={0.6} />
            </mesh>

            {/* Synth Audio Knob */}
            <mesh position={[0, 0.15, 0]} rotation={[0, -rotAngle, 0]}>
              {/* Outer grip */}
              <cylinderGeometry args={[0.22, 0.25, 0.25, 32]} />
              <meshStandardMaterial color="#111" metalness={0.9} roughness={0.4} />
              
              {/* Top Cap (Aluminum look) */}
              <mesh position={[0, 0.13, 0]}>
                <cylinderGeometry args={[0.18, 0.21, 0.02, 32]} />
                <meshStandardMaterial color="#a3a3a3" metalness={0.7} roughness={0.3} />
              </mesh>

              {/* Indicator Line */}
              <mesh position={[0, 0.135, 0.1]}>
                <boxGeometry args={[0.04, 0.04, 0.18]} />
                <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.5} />
              </mesh>
            </mesh>
          </group>
        </mesh>

        {/* Legs (3 pins) */}
        {data.pins.map(pin => (
           <mesh key={pin.id} position={[pin.position[0], bodyY / 2, pin.position[2]]}>
              <cylinderGeometry args={[0.02, 0.02, bodyY, 8]} />
              <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.2} />
           </mesh>
        ))}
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
