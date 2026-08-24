import React, { useState } from 'react';
import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { TransformControls, Text } from '@react-three/drei';
import * as THREE from 'three';

interface Ebaz4205Props {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function Ebaz4205Board3D({ data, pcbMode }: Ebaz4205Props) {
  const [isSelected, setIsSelected] = useState(false);
  const [hoveredPart, setHoveredPart] = useState<{ name: string; detail: string; pos: [number, number, number] } | null>(null);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const addWire = useStore(state => state.addWire);
  const isInteracting = useStore(state => state.isInteracting);
  const setHoveredComponent = useStore(state => state.setHoveredComponent);
  const simState = useStore(state => state.simulationState[data.id]) || EMPTY_STATE;

  const pitch = 0.254;
  const boardWidth = 33.5 * pitch; // ~85.09 mm (X)
  const boardLength = 33.5 * pitch; // ~85.09 mm (Z)
  const pcbHeight = 0.08;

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
          color: ['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#a855f7', '#06b6d4'][Math.floor(Math.random() * 6)],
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

  // Helper to render IDC Shroud with pins
  const renderIDCHeader = (cx: number, cz: number, label: string, prefix: string) => {
    const headerPins = data.pins.filter(p => p.name.startsWith(prefix));

    return (
      <group position={[cx, pcbHeight / 2 + 0.12, cz]}>
        {/* Shroud Body */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[10 * pitch + 0.12, 0.28, 2 * pitch + 0.14]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.7} metalness={0.1} />
        </mesh>
        {/* Shroud Cavity */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[10 * pitch - 0.02, 0.22, 2 * pitch - 0.02]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} />
        </mesh>
        {/* Key Notch */}
        <mesh position={[0, 0.08, -pitch - 0.04]}>
          <boxGeometry args={[0.2, 0.2, 0.06]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        {/* Label on PCB */}
        <Text
          position={[0, -0.05, 0.45]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.14}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
        {/* Contact Pins */}
        {headerPins.map((pin) => {
          const isPinActive = activePin && activePin.componentId === data.id && activePin.pinId === pin.id;
          const pinLocalX = pin.position[0] - cx;
          const pinLocalZ = pin.position[2] - cz;

          return (
            <group
              key={pin.id}
              position={[pinLocalX, 0.05, pinLocalZ]}
              onClick={(e) => handlePinClick(e, pin)}
              onPointerOver={(e) => handlePointerOver(e, pin.name, `${pin.type.toUpperCase()} • ${pin.voltage ?? 3.3}V`, [pin.position[0], 0.3, pin.position[2]])}
              onPointerOut={handlePointerOut}
            >
              <mesh position={[0, 0.06, 0]}>
                <boxGeometry args={[0.04, 0.22, 0.04]} />
                <meshStandardMaterial
                  color={isPinActive ? '#fbbf24' : '#eab308'}
                  metalness={0.9}
                  roughness={0.2}
                  emissive={isPinActive ? '#d97706' : '#000'}
                />
              </mesh>
              {/* Gold Pad Base */}
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.02, 8]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.9} />
              </mesh>
            </group>
          );
        })}
      </group>
    );
  };

  return (
    <group
      position={data.position}
      onClick={(e) => {
        e.stopPropagation();
        if (!pcbMode) setIsSelected(!isSelected);
      }}
      onPointerOver={() => setHoveredComponent(data)}
      onPointerOut={() => setHoveredComponent(null)}
    >
      {/* Main PCB Substrate (Green FR4) */}
      <mesh position={[0, pcbHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[boardWidth, pcbHeight, boardLength]} />
        <meshStandardMaterial
          color={pcbMode ? '#1e293b' : '#1b5e20'}
          roughness={0.4}
          metalness={0.15}
        />
      </mesh>

      {/* 4 Corner Mounting Holes M3 */}
      {[
        [-boardWidth / 2 + 0.4, -boardLength / 2 + 0.4],
        [boardWidth / 2 - 0.4, -boardLength / 2 + 0.4],
        [-boardWidth / 2 + 0.4, boardLength / 2 - 0.4],
        [boardWidth / 2 - 0.4, boardLength / 2 - 0.4],
      ].map(([hx, hz], idx) => (
        <group key={idx} position={[hx, pcbHeight / 2 + 0.005, hz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.12, 0.22, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.11, 0.11, pcbHeight + 0.02, 16]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
        </group>
      ))}

      {/* Silkscreen: Brand, Model & Markings */}
      <group position={[0, pcbHeight + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {/* Board Title */}
        <Text position={[-0.5, 0.2, 0]} fontSize={0.28} color="#ffffff" font={undefined} anchorX="center">
          EBAZ4205
        </Text>
        <Text position={[-0.5, -0.15, 0]} fontSize={0.12} color="#e2e8f0" anchorX="center">
          XC7Z010-CLG400 BOARD
        </Text>
        {/* Triangle Warning / Logo */}
        <Text position={[-1.8, 0.2, 0]} fontSize={0.32} color="#ffffff" anchorX="center">
          ▲
        </Text>

        {/* Port Labels */}
        <Text position={[2.8, -3.2, 0]} fontSize={0.14} color="#ffffff">DATA1</Text>
        <Text position={[0.0, -3.2, 0]} fontSize={0.14} color="#ffffff">DATA2</Text>
        <Text position={[-2.8, -3.2, 0]} fontSize={0.14} color="#ffffff">DATA3</Text>
        <Text position={[-1.8, 3.2, 0]} fontSize={0.12} color="#f59e0b">J1 (UART)</Text>
        <Text position={[1.8, 0.8, 0]} fontSize={0.12} color="#f59e0b">J2 (JTAG)</Text>
        <Text position={[3.1, 3.2, 0]} fontSize={0.12} color="#ef4444">5V / 12V IN</Text>
      </group>

      {/* Primary SoC: Xilinx Zynq-7000 XC7Z010 (BGA-400) */}
      <group
        position={[-0.5, pcbHeight + 0.07, 0.2]}
        onPointerOver={(e) => handlePointerOver(e, 'Xilinx Zynq-7000 XC7Z010', 'Dual ARM Cortex-A9 @ 667MHz + 28K Logic Cells Artix-7 FPGA Fabric', [-0.5, 0.35, 0.2])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.12, 1.7]} />
          <meshStandardMaterial color="#18181b" roughness={0.6} metalness={0.3} />
        </mesh>
        {/* Metal heat-spreader cap / laser etching */}
        <mesh position={[0, 0.065, 0]}>
          <boxGeometry args={[1.4, 0.01, 1.4]} />
          <meshStandardMaterial color="#27272a" roughness={0.4} metalness={0.6} />
        </mesh>
        <Text
          position={[0, 0.075, -0.2]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.13}
          color="#fafafa"
          anchorX="center"
          anchorY="middle"
        >
          XILINX®
        </Text>
        <Text
          position={[0, 0.075, 0.0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.11}
          color="#38bdf8"
          anchorX="center"
          anchorY="middle"
        >
          ZYNQ™
        </Text>
        <Text
          position={[0, 0.075, 0.25]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.09}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          XC7Z010-1CLG400
        </Text>
        {/* Pin 1 dot */}
        <mesh position={[-0.6, 0.072, -0.6]}>
          <cylinderGeometry args={[0.03, 0.03, 0.01, 12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Winbond DDR3 Memory Chip (16-bit 256MB/512MB) */}
      <group
        position={[2.0, pcbHeight + 0.05, 0.3]}
        onPointerOver={(e) => handlePointerOver(e, 'Winbond DDR3 SDRAM', '256MB / 512MB DDR3-1066 MT/s Memory for PS ARM Core', [2.0, 0.25, 0.3])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.08, 1.3]} />
          <meshStandardMaterial color="#27272a" roughness={0.5} />
        </mesh>
        <Text
          position={[0, 0.045, 0]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
          fontSize={0.1}
          color="#e2e8f0"
          anchorX="center"
          anchorY="middle"
        >
          winbond
        </Text>
      </group>

      {/* SLC NAND Flash (128MB MT29F1G08) */}
      <group
        position={[2.2, pcbHeight + 0.04, -1.8]}
        onPointerOver={(e) => handlePointerOver(e, '128MB SLC NAND Flash', 'U-Boot & Linux Kernel/RootFS Storage (MT29F1G08 TSOP-48)', [2.2, 0.25, -1.8])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.2, 0.06, 0.7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} />
        </mesh>
        <Text
          position={[0, 0.035, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.08}
          color="#94a3b8"
          anchorX="center"
          anchorY="middle"
        >
          NAND 128MB
        </Text>
      </group>

      {/* RJ45 Ethernet Connector (10/100M Fast Ethernet) */}
      <group
        position={[-2.8, pcbHeight + 0.45, -2.8]}
        onPointerOver={(e) => handlePointerOver(e, 'RJ45 Fast Ethernet Port', '10/100 Mbps Ethernet (IP101GR PHY connected to PS GEM0 / MII)', [-2.8, 1.0, -2.8])}
        onPointerOut={handlePointerOut}
      >
        {/* Metal Shell */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.9, 1.7]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Cavity */}
        <mesh position={[0, -0.05, -0.86]}>
          <boxGeometry args={[1.1, 0.65, 0.05]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Status LEDs (Green / Amber) */}
        <mesh position={[-0.45, 0.3, -0.86]}>
          <boxGeometry args={[0.15, 0.08, 0.04]} />
          <meshStandardMaterial color="#22c55e" emissive="#15803d" />
        </mesh>
        <mesh position={[0.45, 0.3, -0.86]}>
          <boxGeometry args={[0.15, 0.08, 0.04]} />
          <meshStandardMaterial color="#f59e0b" emissive="#b45309" />
        </mesh>
      </group>

      {/* IP101GR Ethernet PHY Chip */}
      <group position={[-2.8, pcbHeight + 0.04, -1.2]}>
        <mesh castShadow>
          <boxGeometry args={[0.7, 0.06, 0.7]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <Text position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.07} color="#94a3b8">
          IP101GR
        </Text>
      </group>

      {/* ========================================================================= */}
      {/* 5 WELDED MODIFICATIONS HIGHLIGHTED IN THE PHOTO */}
      {/* ========================================================================= */}

      {/* WELDED MOD 1: MicroSD / TF Card Slot on Top Edge (Red Circle in Photo) */}
      <group
        position={[-0.4, pcbHeight + 0.1, -3.4]}
        onPointerOver={(e) => handlePointerOver(e, 'Welded Mod: MicroSD Slot', 'Soldered TF/MicroSD socket for standalone Linux / PYNQ / U-Boot boot', [-0.4, 0.3, -3.4])}
        onPointerOut={handlePointerOut}
      >
        {/* SD Socket Shell */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.3, 0.15, 1.2]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Inserted MicroSD Card */}
        <mesh position={[0, 0.02, 0.2]}>
          <boxGeometry args={[1.0, 0.08, 0.9]} />
          <meshStandardMaterial color="#0284c7" roughness={0.5} />
        </mesh>
        <Text position={[0, 0.07, 0.2]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.08} color="#ffffff">
          TF 32GB
        </Text>
        {/* Red Highlight Marker Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <ringGeometry args={[0.75, 0.85, 24]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.6} />
        </mesh>
      </group>

      {/* WELDED MOD 2: 33.333 MHz Canned Crystal Oscillator (Left Red Circle in Photo) */}
      <group
        position={[-3.6, pcbHeight + 0.15, -0.6]}
        onPointerOver={(e) => handlePointerOver(e, 'Welded Mod: 33.333 MHz Crystal', 'Active canned crystal oscillator generating PS main clock (PS_CLK) for standalone boot', [-3.6, 0.35, -0.6])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.22, 0.9]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
        </mesh>
        <Text position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} fontSize={0.07} color="#334155">
          33.333MHz
        </Text>
        {/* Red Highlight Marker */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
          <ringGeometry args={[0.4, 0.48, 24]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.6} />
        </mesh>
      </group>

      {/* WELDED MOD 3: J1 4-Pin UART Console Header (Top Middle Red Box in Photo) */}
      <group
        position={[-1.7, pcbHeight + 0.12, -2.6]}
        onPointerOver={(e) => handlePointerOver(e, 'Welded Mod: J1 UART Header', '4-pin console header (3V3, RX, TX, GND) for serial debugging @ 115200 baud', [-1.7, 0.3, -2.6])}
        onPointerOut={handlePointerOut}
      >
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[4 * pitch, 0.1, pitch]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {data.pins.filter(p => p.name.startsWith('J1.')).map((pin, i) => {
          const isPinActive = activePin && activePin.componentId === data.id && activePin.pinId === pin.id;
          return (
            <group
              key={pin.id}
              position={[(i - 1.5) * pitch, 0.05, 0]}
              onClick={(e) => handlePinClick(e, pin)}
            >
              <mesh position={[0, 0.08, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
                <meshStandardMaterial color={isPinActive ? '#fbbf24' : '#eab308'} metalness={0.9} />
              </mesh>
            </group>
          );
        })}
        {/* Red Highlight Marker Box */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
          <planeGeometry args={[1.3, 0.5]} />
          <meshBasicMaterial color="#ef4444" wireframe />
        </mesh>
      </group>

      {/* WELDED MOD 4: J2 14-Pin (2x7) JTAG Header (Right Red Box in Photo) */}
      <group
        position={[1.6, pcbHeight + 0.12, -0.6]}
        onPointerOver={(e) => handlePointerOver(e, 'Welded Mod: J2 JTAG Header', '2x7 14-pin Xilinx JTAG port for Vivado hardware manager & debugger', [1.6, 0.3, -0.6])}
        onPointerOut={handlePointerOut}
      >
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[2 * pitch, 0.1, 7 * pitch]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        {data.pins.filter(p => p.name.startsWith('J2.')).map((pin, i) => {
          const isPinActive = activePin && activePin.componentId === data.id && activePin.pinId === pin.id;
          const col = i % 2;
          const row = Math.floor(i / 2);
          return (
            <group
              key={pin.id}
              position={[(col - 0.5) * pitch, 0.05, (row - 3) * pitch]}
              onClick={(e) => handlePinClick(e, pin)}
            >
              <mesh position={[0, 0.08, 0]}>
                <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
                <meshStandardMaterial color={isPinActive ? '#fbbf24' : '#eab308'} metalness={0.9} />
              </mesh>
            </group>
          );
        })}
        {/* Red Highlight Marker Box */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
          <planeGeometry args={[0.7, 2.0]} />
          <meshBasicMaterial color="#ef4444" wireframe />
        </mesh>
      </group>

      {/* WELDED MOD 5: D2, D3 Diodes & 4R7 Inductors / Power Mod (Top Right Red Box) */}
      <group
        position={[2.8, pcbHeight + 0.1, -2.8]}
        onPointerOver={(e) => handlePointerOver(e, 'Welded Mod: D2/D3 Power Mod', 'Soldered diodes D2/D3 + 4R7 chokes allowing direct 5V / 12V DC power input', [2.8, 0.3, -2.8])}
        onPointerOut={handlePointerOut}
      >
        {/* Diodes D2, D3 */}
        <mesh position={[-0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.08, 0.18]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.3, 0.08, 0.18]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Inductor 4R7 */}
        <mesh position={[0, 0.08, 0.7]} castShadow>
          <boxGeometry args={[0.7, 0.15, 0.7]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
        <Text position={[0, 0.17, 0.7]} rotation={[-Math.PI / 2, 0, 0]} fontSize={0.09} color="#cbd5e1">
          4R7
        </Text>
        {/* 4-Pin Power Terminal */}
        <mesh position={[0.7, 0.15, -0.6]} castShadow>
          <boxGeometry args={[0.8, 0.3, 0.8]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        {/* Red Highlight Marker */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
          <planeGeometry args={[2.0, 1.4]} />
          <meshBasicMaterial color="#ef4444" wireframe />
        </mesh>
      </group>

      {/* 2x Electrolytic Capacitors (470uF 16V) */}
      {[
        [2.8, -1.2],
        [2.8, -0.2],
      ].map(([cx, cz], i) => (
        <group key={i} position={[cx, pcbHeight + 0.3, cz]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.6, 16]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.305, 0]}>
            <circleGeometry args={[0.28, 16]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        </group>
      ))}

      {/* User LEDs (Green / Red) & Buttons (RESET / KEY) */}
      <group position={[-2.8, pcbHeight + 0.04, 1.6]}>
        {/* Green LED */}
        <mesh position={[-0.3, 0, 0]}>
          <boxGeometry args={[0.12, 0.06, 0.08]} />
          <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.8} />
        </mesh>
        {/* Red LED */}
        <mesh position={[0.3, 0, 0]}>
          <boxGeometry args={[0.12, 0.06, 0.08]} />
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={0.8} />
        </mesh>
        {/* RESET Switch */}
        <mesh position={[-0.6, 0.08, 0.6]} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.3]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} />
        </mesh>
        <mesh position={[-0.6, 0.18, 0.6]}>
          <cylinderGeometry args={[0.08, 0.08, 0.08, 12]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* KEY Switch */}
        <mesh position={[0.6, 0.08, 0.6]} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.3]} />
          <meshStandardMaterial color="#64748b" metalness={0.8} />
        </mesh>
        <mesh position={[0.6, 0.18, 0.6]}>
          <cylinderGeometry args={[0.08, 0.08, 0.08, 12]} />
          <meshStandardMaterial color="#0284c7" />
        </mesh>
      </group>

      {/* ========================================================================= */}
      {/* 3x 20-PIN EXPANSION HEADERS (DATA1, DATA2, DATA3) ON BOTTOM EDGE */}
      {/* ========================================================================= */}
      {renderIDCHeader(11.15 * pitch, boardLength / 2 - 2.5 * pitch, 'DATA1 (Bank 35)', 'DATA1')}
      {renderIDCHeader(0.15 * pitch, boardLength / 2 - 2.5 * pitch, 'DATA2 (Bank 35/34)', 'DATA2')}
      {renderIDCHeader(-10.85 * pitch, boardLength / 2 - 2.5 * pitch, 'DATA3 (Bank 34)', 'DATA3')}

      {/* Tooltip Overlay */}
      {hoveredPart && (
        <HtmlTooltip
          position={[data.position[0] + hoveredPart.pos[0], data.position[1] + hoveredPart.pos[1], data.position[2] + hoveredPart.pos[2]]}
          text={hoveredPart.name}
          subText={hoveredPart.detail}
          visible={true}
        />
      )}

      {/* Transform Controls when selected */}
      {isSelected && (
        <TransformControls
          object={new THREE.Object3D()}
          mode="translate"
          onObjectChange={(e: any) => {
            const pos = e.target.object.position;
            useStore.getState().updateComponentPosition(data.id, [pos.x, pos.y, pos.z]);
          }}
        />
      )}
    </group>
  );
}
