import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Grid } from '@react-three/drei';
import { ElectronicComponent } from './ElectronicComponent';
import { Wire } from './Wire';
import { useStore, loadSavedCircuitState } from '../../store';
import { useEffect, useRef } from 'react';
import { build555Circuit } from '../../circuit';
import { useSimulator } from '../../simulator';
import * as THREE from 'three';

let hasInitializedBase = false;

function CameraController({ pcbMode }: { pcbMode?: boolean }) {
  const controls = useRef<any>(null);
  const { camera } = useThree();
  const isInteracting = useStore((state) => state.isInteracting);
  const cameraPreset = useStore((state) => state.cameraPreset);
  const fitAllTrigger = useStore((state) => state.fitAllTrigger);
  const components = useStore((state) => state.components);

  // Helper to calculate bounding box of all components and fit camera view
  const fitAllComponents = () => {
    if (!controls.current || components.length === 0) return;

    let minX = Infinity, maxX = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;

    components.forEach((c) => {
      const halfW = c.type === 'breadboard' ? 8.5 : c.type === 'motorola_edge40' ? 2.5 : c.type === 'waveshare_esp32_display' ? 3.0 : 1.0;
      const halfH = c.type === 'breadboard' ? 2.8 : c.type === 'motorola_edge40' ? 4.5 : c.type === 'waveshare_esp32_display' ? 3.0 : 1.0;
      
      minX = Math.min(minX, c.position[0] - halfW);
      maxX = Math.max(maxX, c.position[0] + halfW);
      minZ = Math.min(minZ, c.position[2] - halfH);
      maxZ = Math.max(maxZ, c.position[2] + halfH);
    });

    const centerX = (minX + maxX) / 2;
    const centerZ = (minZ + maxZ) / 2;
    const spanX = Math.max(maxX - minX, 10);
    const spanZ = Math.max(maxZ - minZ, 8);
    const maxSpan = Math.max(spanX, spanZ * 1.5);

    // Calculate required distance based on FOV (45 deg)
    // Leave visual breathing room for the contextual sidebar instead of
    // framing the workbench edge-to-edge behind it.
    const distance = Math.max(maxSpan * 0.92, 16);

    controls.current.target.set(centerX, 0, centerZ);
    if (pcbMode || cameraPreset === 'top') {
      controls.current.object.position.set(centerX, distance * 1.2, centerZ + 0.001);
    } else if (cameraPreset === 'front') {
      controls.current.object.position.set(centerX, distance * 0.25, centerZ + distance * 0.9);
    } else if (cameraPreset === 'side') {
      controls.current.object.position.set(centerX + distance * 0.9, distance * 0.35, centerZ);
    } else {
      // Balanced panoramic overview of the entire workbench
      controls.current.object.position.set(centerX, distance * 0.78, centerZ + distance * 0.82);
    }
    controls.current.update();
  };

  // Trigger framing on preset changes or fitAllTrigger
  useEffect(() => {
    if (controls.current) {
      if (cameraPreset === 'fit_all' || fitAllTrigger > 0) {
        fitAllComponents();
      } else if (pcbMode) {
        controls.current.object.position.set(0, 22, 0.001);
        controls.current.target.set(0, 0, 0.5);
        controls.current.update();
      } else if (cameraPreset === 'top') {
        controls.current.object.position.set(0, 22, 0.001);
        controls.current.target.set(0, 0, 0.5);
        controls.current.update();
      } else if (cameraPreset === 'perspective') {
        controls.current.object.position.set(0, 15, 16);
        controls.current.target.set(0, 0, 0.5);
        controls.current.update();
      } else if (cameraPreset === 'front') {
        controls.current.object.position.set(0, 4, 18);
        controls.current.target.set(0, 0, 0.5);
        controls.current.update();
      } else if (cameraPreset === 'side') {
        controls.current.object.position.set(20, 5, 0);
        controls.current.target.set(0, 0, 0.5);
        controls.current.update();
      } else if (cameraPreset === 'reset') {
        fitAllComponents();
      }
    }
  }, [pcbMode, cameraPreset, fitAllTrigger]);

  // Initial auto-framing on first render once components exist
  useEffect(() => {
    const timer = setTimeout(() => {
      fitAllComponents();
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <OrbitControls 
      ref={controls} 
      makeDefault 
      minPolarAngle={0} 
      maxPolarAngle={pcbMode ? 0 : Math.PI / 2 - 0.05} 
      enableRotate={!pcbMode && !isInteracting} 
    />
  );
}

export function Scene({ pcbMode }: { pcbMode?: boolean }) {
  useSimulator();
  const components = useStore((state) => state.components);
  const wires = useStore((state) => state.wires);

  // Initialize scene with saved state or fresh default circuit
  useEffect(() => {
    if (!hasInitializedBase && useStore.getState().components.length === 0) {
      hasInitializedBase = true;
      useStore.getState().setInitialized(true);
      
      const saved = loadSavedCircuitState();
      if (saved && saved.components.length > 0) {
        useStore.setState({ 
          components: saved.components, 
          wires: saved.wires,
          simulationState: saved.simulationState || {},
          actionTree: saved.actionTree || [],
          history: [{ components: saved.components, wires: saved.wires }],
          historyIndex: 0
        });
      } else {
        const circuit = build555Circuit();
        useStore.setState({ 
          components: circuit.components, 
          wires: circuit.wires,
          actionTree: [{
            id: 'init-factory',
            timestamp: Date.now(),
            title: 'Circuito Completo Canónico Inicializado',
            description: '3 Protoboards MB102, Waveshare ESP32-S3 IPS, Motorola Edge 40 y arnés SH1.0 12 pines.',
            type: 'reset',
            snapshot: { components: circuit.components, wires: circuit.wires }
          }],
          history: [{ components: circuit.components, wires: circuit.wires }],
          historyIndex: 0
        });
      }
      useStore.getState().calculateBOM();
      useStore.getState().fitAllInCamera();
    }
  }, []);

  return (
    <Canvas camera={{ position: [0, 16, 17], fov: 45 }}>
      <color attach="background" args={['#111111']} />
      <Environment preset="city" />
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 10, 5]} intensity={0.8} />
      
      {!pcbMode && (
        <Grid 
          infiniteGrid 
          fadeDistance={45} 
          sectionColor="#333" 
          cellColor="#222" 
          cellSize={0.254} 
          sectionSize={2.54} 
          position={[0, -0.01, 0]}
        />
      )}

      {components.map(comp => (
        <ElectronicComponent key={comp.id} data={comp} pcbMode={pcbMode} />
      ))}

      {wires.map(wire => (
        <Wire key={wire.id} data={wire} pcbMode={pcbMode} />
      ))}
      
      <CameraController pcbMode={pcbMode} />
    </Canvas>
  );
}

