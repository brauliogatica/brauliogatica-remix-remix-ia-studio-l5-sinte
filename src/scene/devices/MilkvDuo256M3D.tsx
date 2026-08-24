import { useState } from 'react';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { MILKV_DUO_256M_PINS } from '../../catalog/milkvDuo256M/definition';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface MilkvProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function MilkvDuo256M3D({ data, pcbMode }: MilkvProps) {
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
        const pinWireColors = ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#06b6d4'];
        const randomColor = pinWireColors[Math.floor(Math.random() * pinWireColors.length)];
        addWire({
          startComponentId: activePin.componentId,
          startPinId: activePin.pinId,
          endComponentId: data.id,
          endPinId: pin.id,
          color: randomColor,
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  const handlePointerOver = (name: string, detail: string, pos: [number, number, number], e: any) => {
    e.stopPropagation();
    setHoveredPart({ name, detail, pos });
  };

  const handlePointerOut = (e: any) => {
    e.stopPropagation();
    setHoveredPart(null);
  };

  // Dimensions: 51mm x 21mm (Pico DIP-40 Form Factor)
  const pcbLength = 5.1;
  const pcbWidth = 2.1;
  const pcbThickness = 0.12;

  if (pcbMode) {
    return (
      <group position={data.position}>
        <mesh position={[0, -0.05, 0]}>
          <boxGeometry args={[pcbWidth, 0.05, pcbLength]} />
          <meshBasicMaterial color="#064e3b" />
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
      {/* 1. Main Dark Green FR4 PCB (Milk-V Classic Green) */}
      <group
        onPointerOver={(e) => handlePointerOver(
          'Milk-V Duo 256M (SG2002 PCB)',
          'Placa de desarrollo DIP-40 (51x21mm) con factor de forma compatible Raspberry Pi Pico, SoC Sophgo SG2002 y 256MB DDR3.',
          [0, 0.3, 0],
          e
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[pcbWidth, pcbThickness, pcbLength]} />
          <meshStandardMaterial color="#064e3b" roughness={0.4} metalness={0.1} />
        </mesh>

        {/* Gold Castellated Edge Pads on sides */}
        <mesh position={[-pcbWidth / 2 + 0.03, 0.005, 0]}>
          <boxGeometry args={[0.06, pcbThickness + 0.01, pcbLength - 0.2]} />
          <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[pcbWidth / 2 - 0.03, 0.005, 0]}>
          <boxGeometry args={[0.06, pcbThickness + 0.01, pcbLength - 0.2]} />
          <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* 2. Sophgo SG2002 SoC (Central QFN IC) */}
      <group
        position={[0, pcbThickness / 2 + 0.06, -0.2]}
        onPointerOver={(e) => handlePointerOver(
          'SoC Sophgo SG2002 (Dual-Arch)',
          'SoC híbrido configurable: CPU0 RISC-V C906 @ 1GHz o ARM Cortex-A53 @ 1GHz + CPU1 RISC-V C906 @ 700MHz RTOS + 1.0 TOPS TPU + 256MB SiP DDR3.',
          [0, 0.35, -0.2],
          e
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[1.0, 0.08, 1.0]} />
          <meshStandardMaterial color="#1c1917" roughness={0.6} metalness={0.3} />
        </mesh>
        {/* Silver laser text strip & Pin 1 dot */}
        <mesh position={[-0.38, 0.045, -0.38]}>
          <cylinderGeometry args={[0.03, 0.03, 0.01, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.042, 0]}>
          <boxGeometry args={[0.75, 0.005, 0.25]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.4} />
        </mesh>
      </group>

      {/* 3. USB Type-C Connector (Top Edge) */}
      <group
        position={[0, pcbThickness / 2 + 0.12, -pcbLength / 2 + 0.4]}
        onPointerOver={(e) => handlePointerOver(
          'Puerto USB Type-C',
          'Alimentación 5V / 500mA + USB 2.0 OTG / Modo Ethernet RNDIS virtual (IP predeterminada 192.168.42.1).',
          [0, 0.35, -pcbLength / 2 + 0.4],
          e
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.85, 0.24, 0.65]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.15} />
        </mesh>
        {/* Interior receptacle */}
        <mesh position={[0, 0, -0.3]}>
          <boxGeometry args={[0.65, 0.12, 0.1]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* 4. 16-pin MIPI CSI Camera Connector (FPC) */}
      <group
        position={[0, pcbThickness / 2 + 0.05, 1.3]}
        onPointerOver={(e) => handlePointerOver(
          'Conector MIPI CSI (16 Pines FPC)',
          'Interfaz de cámara MIPI CSI de 2 líneas para sensores de hasta 5MP (ej. GC2053 1080p, OV5647) conectado directo al ISP 2K del SG2002.',
          [0, 0.3, 1.3],
          e
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.08, 0.4]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        {/* Locking slider bar */}
        <mesh position={[0, 0.04, 0.15]}>
          <boxGeometry args={[0.75, 0.04, 0.1]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* 5. User LED (GP25) & Power LED */}
      <group
        position={[0.65, pcbThickness / 2 + 0.04, -pcbLength / 2 + 0.9]}
        onPointerOver={(e) => handlePointerOver(
          'LED de Usuario (GP25) & Power',
          'LED azul/verde de usuario controlado por GPIO25 / PWM y LED de alimentación 3.3V.',
          [0.65, 0.25, -pcbLength / 2 + 0.9],
          e
        )}
        onPointerOut={handlePointerOut}
      >
        {/* LED package */}
        <mesh>
          <boxGeometry args={[0.1, 0.05, 0.16]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
        {/* Glow point */}
        <mesh position={[0, 0.04, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>

      {/* 6. Push Buttons (RUN / Reset & BOOT) */}
      <group
        position={[-0.65, pcbThickness / 2 + 0.06, -pcbLength / 2 + 1.1]}
        onPointerOver={(e) => handlePointerOver(
          'Botón RUN (Reset)',
          'Pulsador de hardware conectado al pin RUN / CHIP_RST para reinicio forzado del SoC SG2002.',
          [-0.65, 0.25, -pcbLength / 2 + 1.1],
          e
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.2, 0.08, 0.3]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.05, 12]} />
          <meshStandardMaterial color="#f1f5f9" />
        </mesh>
      </group>

      {/* 7. MicroSD Slot (Bottom/Edge) */}
      <group
        position={[0, -pcbThickness / 2 - 0.06, 1.8]}
        onPointerOver={(e) => handlePointerOver(
          'Ranura para Tarjeta MicroSD (TF Card)',
          'Almacenamiento primario del sistema operativo Linux (Buildroot / Debian) y modelos de inferencia CVI-NN.',
          [0, -0.2, 1.8],
          e
        )}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[1.1, 0.1, 1.2]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>

      {/* 8. 40 DIP Pins with Interactive Hitboxes */}
      {data.pins.map((pin) => {
        const pinDef = MILKV_DUO_256M_PINS.find(p => `${data.id}-pin-${p.pinNumber}` === pin.id);
        const isPinActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;
        const isConnected = wires.some(
          w => (w.startComponentId === data.id && w.startPinId === pin.id) ||
               (w.endComponentId === data.id && w.endPinId === pin.id)
        );

        let pinColor = '#d97706'; // Gold/Brass
        if (pinDef?.type === 'power') pinColor = '#ef4444';
        if (pinDef?.type === 'gnd') pinColor = '#1e293b';
        if (isPinActive) pinColor = '#10b981';

        return (
          <group
            key={pin.id}
            position={pin.position}
            onPointerOver={(e) => {
              if (pinDef) {
                handlePointerOver(
                  `Pin ${pinDef.pinNumber}: ${pinDef.name} (${pinDef.defaultNet})`,
                  `Voltaje: ${pinDef.voltage}V | Funciones: ${pinDef.supportedMux.join(', ')}`,
                  pin.position,
                  e
                );
              }
            }}
            onPointerOut={handlePointerOut}
          >
            {/* Visual Pin Mesh */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 0.25, 12]} />
              <meshStandardMaterial 
                color={pinColor} 
                metalness={pinDef?.type === 'gnd' ? 0.2 : 0.9} 
                roughness={0.2} 
              />
            </mesh>

            {/* Connection indicator bead */}
            {isConnected && (
              <mesh position={[0, 0.14, 0]}>
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.6} />
              </mesh>
            )}

            {/* Generous Clickable Hitbox for Wiring */}
            <mesh
              position={[0, 0, 0]}
              onClick={(e) => handlePinClick(e, pin)}
              onPointerOver={(e) => {
                e.stopPropagation();
                if (!isInteracting) document.body.style.cursor = 'crosshair';
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                if (!isInteracting) document.body.style.cursor = 'default';
              }}
            >
              <cylinderGeometry args={[0.1, 0.1, 0.35, 8]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* Floating Lead-line Tooltip */}
      {hoveredPart && (
        <HtmlTooltip
          text={hoveredPart.name}
          subText={hoveredPart.detail}
          visible={true}
          position={hoveredPart.pos}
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
