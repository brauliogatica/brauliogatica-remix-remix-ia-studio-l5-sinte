import React, { useState, useEffect, useRef } from 'react';
import { useStore, EMPTY_STATE } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import * as THREE from 'three';

export function Ne555Protoboard3D({ pcbMode }: { pcbMode?: boolean }) {
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const interactComponent = useStore(state => state.interactComponent);
  const simState = useStore(state => state.simulationState['ne555-base-board']) || EMPTY_STATE;
  
  // Local state for the knobs to avoid rapid global store re-renders on every frame
  const [rv1, setRv1] = useState(simState.rv1 || 50);
  const [rv2, setRv2] = useState(simState.rv2 || 50);
  const isInteracting = useStore(state => state.isInteracting);
  const setInteracting = useStore(state => state.setInteracting);
  const isFirstRender = useRef(true);

  // Sync back to store when interacting ends or value changes after mount
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    interactComponent('ne555-base-board', 'rv1', rv1);
    interactComponent('ne555-base-board', 'rv2', rv2);
  }, [rv1, rv2]);

  const handlePointerOver = (e: any, part: string) => {
    e.stopPropagation();
    if (!isInteracting) setHoveredPart(part);
  };

  const handlePointerOut = (e: any) => {
    e.stopPropagation();
    setHoveredPart(null);
  };

  // Drag logic for knobs
  const createDragHandler = (setter: (v: number) => void, currentVal: number) => {
    return (e: any) => {
      e.stopPropagation();
      setInteracting(true);
      const startY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      const startVal = currentVal;
      
      const onMove = (moveEvent: any) => {
        const clientY = moveEvent.clientY || (moveEvent.touches && moveEvent.touches[0].clientY) || 0;
        const delta = startY - clientY;
        const newVal = Math.max(0, Math.min(100, startVal + delta * 0.5));
        setter(newVal);
      };
      
      const onUp = () => {
        setInteracting(false);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
      };
      
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchmove', onMove, { passive: false });
      window.addEventListener('touchend', onUp);
    };
  };

  if (pcbMode) {
    return (
      <group position={[-4, 0, 0]}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 6]} />
          <meshStandardMaterial color="#166534" roughness={0.8} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[-4, 0, 0]}>
      {/* Protoboard Base */}
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[16.51, 0.3, 5.334]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.9} />
      </mesh>

      {/* NE555 Chip */}
      <group 
        position={[-2, 0.12, 0]}
        onPointerOver={(e) => handlePointerOver(e, '555')}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[1.5, 0.2, 1.5]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <HtmlTooltip 
          visible={hoveredPart === '555'} 
          text="Timer NE555" 
          subText="Modo Astable (Oscilador)" 
          position={[0, 0, 0]}
        />
      </group>

      {/* RV1: Frequency Potentiometer */}
      <group 
        position={[2, 0.2, -1.5]}
        onPointerOver={(e) => handlePointerOver(e, 'rv1')}
        onPointerOut={handlePointerOut}
        onPointerDown={createDragHandler(setRv1, rv1)}
      >
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[1, 0.2, 1]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[0, (rv1 / 100) * Math.PI * 1.5 - (Math.PI * 0.75), 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.4, 16]} />
          <meshStandardMaterial color="#d4d4d8" />
          <mesh position={[0, 0.2, 0.15]}>
            <boxGeometry args={[0.05, 0.02, 0.3]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
        </mesh>
        <HtmlTooltip 
          visible={hoveredPart === 'rv1'} 
          text="RV1: Frecuencia" 
          subText={`${Math.round(rv1)}kΩ - Arrastra para girar`} 
          position={[0, 0, 0]}
        />
      </group>

      {/* RV2: Volume Potentiometer */}
      <group 
        position={[4, 0.2, -1.5]}
        onPointerOver={(e) => handlePointerOver(e, 'rv2')}
        onPointerOut={handlePointerOut}
        onPointerDown={createDragHandler(setRv2, rv2)}
      >
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[1, 0.2, 1]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
        <mesh position={[0, 0.1, 0]} rotation={[0, (rv2 / 100) * Math.PI * 1.5 - (Math.PI * 0.75), 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.4, 16]} />
          <meshStandardMaterial color="#d4d4d8" />
          <mesh position={[0, 0.2, 0.15]}>
            <boxGeometry args={[0.05, 0.02, 0.3]} />
            <meshStandardMaterial color="#18181b" />
          </mesh>
        </mesh>
        <HtmlTooltip 
          visible={hoveredPart === 'rv2'} 
          text="RV2: Nivel" 
          subText={`${Math.round(rv2)}% Volumen - Arrastra para girar`} 
          position={[0, 0, 0]}
        />
      </group>

      {/* Capacitor C1 */}
      <group 
        position={[-4, 0.2, 1.5]}
        onPointerOver={(e) => handlePointerOver(e, 'c1')}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.5, 16]} />
          <meshStandardMaterial color="#eab308" />
        </mesh>
        <HtmlTooltip 
          visible={hoveredPart === 'c1'} 
          text="C1: 10nF" 
          subText="Capacitor Cerámico" 
          position={[0, 0, 0]}
        />
      </group>
      
      {/* Speaker / Piezo */}
      <group 
        position={[6, 0.1, 1]}
        onPointerOver={(e) => handlePointerOver(e, 'speaker')}
        onPointerOut={handlePointerOut}
      >
        <mesh position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.8, 0.8, 0.2, 32]} />
          <meshStandardMaterial color="#171717" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.05, 32]} />
          <meshStandardMaterial color="#333333" roughness={1} />
        </mesh>
        <HtmlTooltip 
          visible={hoveredPart === 'speaker'} 
          text="Salida Audio" 
          subText="Piezoeléctrico" 
          position={[0, 0, 0]}
        />
      </group>
    </group>
  );
}
