import { useState } from 'react';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { M5STACK_ASR_EXT_PINS, M5STACK_ASR_MBUS_PINS } from '../../catalog/m5stackAsrCi1302/definition';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface PartHighlight {
  name: string;
  detail: string;
  pos: [number, number, number];
}

export function M5StackAsr3D({ data, pcbMode }: { data: ComponentDef; pcbMode?: boolean }) {
  const [isSelected, setIsSelected] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<PartHighlight | null>(null);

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
    if (isInteracting || pcbMode) return;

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

  // Dimensions in decimeters (3D units: 1 unit ~ 10mm or scaled for circuit board)
  // 54mm x 54mm x 13mm
  const sizeX = 5.4;
  const sizeZ = 5.4;
  const heightY = 1.3;

  return (
    <group position={data.position}>
      {isSelected && (
        <TransformControls
          mode="translate"
          translationSnap={0.254}
          showY={false}
          onObjectChange={(e: any) => {
            const obj = e?.target?.object;
            if (obj) {
              data.position[0] = obj.position.x;
              data.position[2] = obj.position.z;
            }
          }}
        />
      )}

      {/* Main M5Stack Module Enclosure (Army Green / Dark Olive Grey Casing) */}
      <mesh
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          setIsSelected(!isSelected);
          setHoveredComponent(data);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredComponent(data);
        }}
        onPointerOut={() => setHoveredComponent(null)}
      >
        <boxGeometry args={[sizeX, heightY, sizeZ]} />
        <meshStandardMaterial
          color={pcbMode ? '#2f3e2e' : '#3b4738'} // Army green matte
          roughness={0.7}
          metalness={0.15}
        />
      </mesh>

      {/* Top Silk-Screen Inset Plate (Dark Graphite with printed diagrams) */}
      <mesh position={[0, heightY / 2 + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.0, 5.0]} />
        <meshStandardMaterial
          color="#1e231d"
          roughness={0.6}
          metalness={0.2}
        />
      </mesh>

      {/* M5 White Silk-Screen Graphic Emulation & Chips */}
      {/* 1. CI1302 Brain NPU Chip (Center QFN package) */}
      <group
        position={[0.2, heightY / 2 + 0.04, 0.2]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredPart({
            name: 'ChipIntelli CI1302 SoC',
            detail: 'Brain-inspired NPU voice recognition SoC @ 160MHz with dual-mic AEC and 53 built-in offline commands.',
            pos: [data.position[0] + 0.2, data.position[1] + 0.8, data.position[2] + 0.2]
          });
        }}
        onPointerOut={() => setHoveredPart(null)}
      >
        <mesh>
          <boxGeometry args={[1.2, 0.08, 1.2]} />
          <meshStandardMaterial color="#111827" roughness={0.3} metalness={0.6} />
        </mesh>
        {/* Chip Pins */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[1.35, 0.04, 1.35]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.9} roughness={0.2} />
        </mesh>
        {/* Laser Mark Dot */}
        <mesh position={[-0.45, 0.045, -0.45]}>
          <circleGeometry args={[0.06, 16]} />
          <meshBasicMaterial color="#ffffff" opacity={0.6} transparent />
        </mesh>
      </group>

      {/* 2. CH340N USB-to-UART Bridge */}
      <group
        position={[-1.2, heightY / 2 + 0.03, 1.5]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredPart({
            name: 'CH340N USB-UART Bridge',
            detail: 'Connects the USB-C debug port to the CI1302 UART for PC host communication and firmware updates.',
            pos: [data.position[0] - 1.2, data.position[1] + 0.8, data.position[2] + 1.5]
          });
        }}
        onPointerOut={() => setHoveredPart(null)}
      >
        <mesh>
          <boxGeometry args={[0.8, 0.06, 0.5]} />
          <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>

      {/* 3. PAM7277 / NS4150 Audio Power Amplifier */}
      <group
        position={[0.8, heightY / 2 + 0.03, 1.5]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredPart({
            name: 'PAM Class-D Audio Amplifier',
            detail: 'Drives the onboard 8Ω 0.8W speaker with clean voice synthesis feedback.',
            pos: [data.position[0] + 0.8, data.position[1] + 0.8, data.position[2] + 1.5]
          });
        }}
        onPointerOut={() => setHoveredPart(null)}
      >
        <mesh>
          <boxGeometry args={[0.6, 0.06, 0.6]} />
          <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>

      {/* 4. Onboard Omnidirectional Microphone */}
      <group
        position={[-1.2, heightY / 2 + 0.06, -1.8]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredPart({
            name: 'High-Sensitivity Omnidirectional Mic',
            detail: 'Dual-mic noise reduction and Acoustic Echo Cancellation (AEC) input port.',
            pos: [data.position[0] - 1.2, data.position[1] + 0.8, data.position[2] - 1.8]
          });
        }}
        onPointerOut={() => setHoveredPart(null)}
      >
        <mesh>
          <cylinderGeometry args={[0.25, 0.25, 0.12, 16]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.065, 0]}>
          <circleGeometry args={[0.08, 16]} />
          <meshBasicMaterial color="#050505" />
        </mesh>
      </group>

      {/* 5. 4-Position DIP Switch */}
      <group
        position={[-1.0, heightY / 2 + 0.06, -0.6]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredPart({
            name: '4-Position Routing DIP Switch',
            detail: 'Configures UART routing between M-Bus (G16/G17 vs G1/G3), EXT.GPIO header, USB-C bridge, and baudrate.',
            pos: [data.position[0] - 1.0, data.position[1] + 0.8, data.position[2] - 0.6]
          });
        }}
        onPointerOut={() => setHoveredPart(null)}
      >
        <mesh>
          <boxGeometry args={[0.7, 0.12, 1.1]} />
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
        {/* 4 toggle sliders */}
        {[-0.35, -0.12, 0.12, 0.35].map((z, idx) => (
          <mesh key={idx} position={[0.1, 0.07, z]}>
            <boxGeometry args={[0.25, 0.06, 0.12]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
        ))}
      </group>

      {/* 6. DEBUG RST Pushbutton */}
      <group
        position={[1.8, heightY / 2 + 0.05, -1.8]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredPart({
            name: 'DEBUG RST / Reset Button',
            detail: 'Hardware reset for the CI1302 processor and voice state machine.',
            pos: [data.position[0] + 1.8, data.position[1] + 0.8, data.position[2] - 1.8]
          });
        }}
        onPointerOut={() => setHoveredPart(null)}
      >
        <mesh>
          <boxGeometry args={[0.4, 0.08, 0.4]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.06, 12]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
      </group>

      {/* 7. USB-C Port (Side/Top) */}
      <group
        position={[2.6, 0, 0.8]}
        rotation={[0, Math.PI / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredPart({
            name: 'USB Type-C Debug Port',
            detail: 'CH340N USB data port for PC serial logs and firmware flashing (Note: Data only, power supplied via M-Bus/5V).',
            pos: [data.position[0] + 2.7, data.position[1] + 0.6, data.position[2] + 0.8]
          });
        }}
        onPointerOut={() => setHoveredPart(null)}
      >
        <mesh>
          <boxGeometry args={[0.9, 0.35, 0.65]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0, 0.33]}>
          <boxGeometry args={[0.7, 0.18, 0.02]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* 8. Built-in Speaker Grill (Bottom/Side acoustic chamber) */}
      <group position={[0, -heightY / 2 - 0.01, 0.5]}>
        {[-0.6, -0.2, 0.2, 0.6].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.05, 12]} />
            <meshBasicMaterial color="#09090b" />
          </mesh>
        ))}
      </group>

      {/* 9. EXT.GPIO 2.54mm-8P Header (Top edge) */}
      <group position={[0, heightY / 2 + 0.15, -2.3]}>
        {/* Black plastic shrouded header base */}
        <mesh position={[0, -0.06, 0]}>
          <boxGeometry args={[3.8, 0.2, 0.5]} />
          <meshStandardMaterial color="#18181b" roughness={0.8} />
        </mesh>

        {/* 8 Gold Pins */}
        {M5STACK_ASR_EXT_PINS.map((pin) => {
          const pinX = (pin.pinNumber - 4.5) * 0.254 * 2.0;
          const fullPinId = `${data.id}-ext-${pin.pinNumber}`;
          const isConnected = wires.some(w => (w.startComponentId === data.id && w.startPinId === fullPinId) || (w.endComponentId === data.id && w.endPinId === fullPinId));
          const isPinActive = activePin?.pinId === fullPinId && activePin?.componentId === data.id;

          return (
            <group key={pin.pinNumber} position={[pinX, 0, 0]}>
              <mesh position={[0, 0.15, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.35, 8]} />
                <meshStandardMaterial
                  color={isPinActive ? '#3b82f6' : isConnected ? '#10b981' : '#f59e0b'}
                  metalness={0.9}
                  roughness={0.1}
                />
              </mesh>

              {/* Hitbox */}
              <mesh
                position={[0, 0.15, 0]}
                onClick={(e) => handlePinClick(e, { id: fullPinId, position: [pinX, 0.45, -2.3], type: pin.type })}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredPart({
                    name: `EXT.GPIO Pin ${pin.pinNumber}: ${pin.name}`,
                    detail: `Voltage: ${pin.voltage}V | Type: ${pin.type.toUpperCase()} | Net: ${pin.defaultNet}`,
                    pos: [data.position[0] + pinX, data.position[1] + 0.9, data.position[2] - 2.3]
                  });
                }}
                onPointerOut={() => setHoveredPart(null)}
              >
                <sphereGeometry args={[0.18, 8, 8]} />
                <meshBasicMaterial transparent opacity={0} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* 10. M-Bus 30-Pin Header Contacts (2 rows of 15 along sides/bottom) */}
      <group position={[0, -heightY / 2 - 0.05, 0]}>
        {M5STACK_ASR_MBUS_PINS.map((pin) => {
          const isLeft = pin.pinNumber <= 15;
          const index = isLeft ? pin.pinNumber - 1 : pin.pinNumber - 16;
          const x = isLeft ? -2.3 : 2.3;
          const z = (index - 7) * 0.254 * 1.2;
          const fullPinId = `${data.id}-mbus-${pin.pinNumber}`;
          const isConnected = wires.some(w => (w.startComponentId === data.id && w.startPinId === fullPinId) || (w.endComponentId === data.id && w.endPinId === fullPinId));
          const isPinActive = activePin?.pinId === fullPinId && activePin?.componentId === data.id;

          return (
            <group key={pin.pinNumber} position={[x, 0, z]}>
              <mesh position={[0, -0.1, 0]}>
                <cylinderGeometry args={[0.035, 0.035, 0.25, 8]} />
                <meshStandardMaterial
                  color={isPinActive ? '#3b82f6' : isConnected ? '#10b981' : '#eab308'}
                  metalness={0.9}
                  roughness={0.1}
                />
              </mesh>

              {/* Pin Hitbox */}
              <mesh
                position={[0, -0.1, 0]}
                onClick={(e) => handlePinClick(e, { id: fullPinId, position: [x, -0.4, z], type: pin.type })}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredPart({
                    name: `M-BUS Pin ${pin.pinNumber}: ${pin.name}`,
                    detail: `Voltage: ${pin.voltage}V | Type: ${pin.type.toUpperCase()} | Net: ${pin.defaultNet}`,
                    pos: [data.position[0] + x, data.position[1] + 0.2, data.position[2] + z]
                  });
                }}
                onPointerOut={() => setHoveredPart(null)}
              >
                <sphereGeometry args={[0.16, 8, 8]} />
                <meshBasicMaterial transparent opacity={0} />
              </mesh>
            </group>
          );
        })}
      </group>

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
}
