import React, { useState, useRef } from 'react';
import { Text, TransformControls } from '@react-three/drei';
import { ComponentDef, useStore } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { MOTOROLA_EDGE40_PINS } from '../../catalog/motorolaEdge40/definition';
import * as THREE from 'three';

interface Phone3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function MotorolaEdge40_3D({ data, pcbMode }: Phone3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const isSelected = selectedComponentId === data.id;

  const [hoveredPart, setHoveredPart] = useState<{ name: string; detail: string; pos: [number, number, number] } | null>(null);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const addWire = useStore(state => state.addWire);
  const isInteracting = useStore(state => state.isInteracting);
  const setHoveredComponent = useStore(state => state.setHoveredComponent);
  const wires = useStore(state => state.wires);
  const simState = useStore(s => s.simulationState[data.id]) || {};

  // Scaled dimensions: 72mm width x 158.4mm length x 7.58mm thickness -> 4.5 x 9.9 x 0.48 units
  const phoneWidth = 4.5;
  const phoneLength = 9.9;
  const phoneThickness = 0.48;

  const isPowered = simState.power !== false;
  const displayMode = simState.displayMode || 'termux_terminal';
  const openclScore = simState.openclScore || 5488;
  const batteryPct = simState.batteryPercent ?? 86;
  const gpuLoad = simState.gpuLoadPercent ?? 18;
  const cpuLoad = simState.overallCpuLoad ?? 27;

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
          color: ['#0284c7', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'][Math.floor(Math.random() * 6)],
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

  if (pcbMode) {
    return (
      <group position={data.position}>
        <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[phoneWidth, phoneLength]} />
          <meshStandardMaterial color="#0f172a" roughness={0.7} />
        </mesh>
      </group>
    );
  }

  return (
    <>
      <group
        ref={groupRef}
        position={data.position}
        onClick={(e) => {
          e.stopPropagation();
          if (!pcbMode) {
            setSelectedComponentId(isSelected ? null : data.id);
          }
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHoveredComponent(data); }}
        onPointerOut={(e) => { e.stopPropagation(); setHoveredComponent(null); }}
      >
        {/* Selection Halo */}
        {isSelected && (
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[phoneWidth + 0.4, phoneLength + 0.4]} />
            <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.6} />
          </mesh>
        )}

        {/* Main Phone Body Group */}
        <group
          onPointerOver={(e) => handlePointerOver(
            e,
            'Motorola Edge 40 (XT2303-2)',
            'MediaTek Dimensity 8020 (4xA78+4xA55) • Mali-G77 MC9 (OpenCL ~5488) • NPU 570 • 8GB LPDDR4X • 256GB UFS 3.1 • IP68',
            [0, 0.6, 0]
          )}
          onPointerOut={handlePointerOut}
        >
          {/* 1. Curved Aluminum Frame Body */}
          <mesh position={[0, phoneThickness / 2, 0]}>
            <boxGeometry args={[phoneWidth, phoneThickness, phoneLength]} />
            <meshStandardMaterial
              color="#0f172a"
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>

          {/* 2. Vegan Leather / Matte Rear Plate */}
          <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[phoneWidth - 0.1, phoneLength - 0.1]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.8}
              metalness={0.1}
            />
          </mesh>

          {/* Motorola "Batwing" M Logo in Chrome on Rear */}
          <group position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh position={[0, 0, 0]}>
              <ringGeometry args={[0.35, 0.42, 32]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
            </mesh>
            <Text
              position={[0, -0.02, 0]}
              fontSize={0.35}
              color="#f8fafc"
              anchorX="center"
              anchorY="middle"
              font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff"
            >
              M
            </Text>
          </group>

          {/* 3. Camera Island (Top-Left Rear Bump) */}
          <group position={[-1.2, 0.06, -3.2]} rotation={[Math.PI / 2, 0, 0]}>
            {/* Glass Island */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[1.5, 2.2, 0.1]} />
              <meshStandardMaterial color="#090d16" roughness={0.2} metalness={0.9} />
            </mesh>
            {/* 50MP Main OIS Lens */}
            <mesh position={[0, 0.5, -0.08]}>
              <cylinderGeometry args={[0.42, 0.42, 0.12, 32]} />
              <meshStandardMaterial color="#0284c7" metalness={0.9} roughness={0.1} />
            </mesh>
            {/* 13MP Ultra-Wide Lens */}
            <mesh position={[0, -0.45, -0.08]}>
              <cylinderGeometry args={[0.32, 0.32, 0.12, 32]} />
              <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Dual Tone Flash */}
            <mesh position={[0.5, 0.0, -0.06]}>
              <cylinderGeometry args={[0.12, 0.12, 0.08, 16]} />
              <meshStandardMaterial color="#fef08a" emissive="#eab308" emissiveIntensity={0.5} />
            </mesh>
            <Text
              position={[-0.45, -0.85, -0.06]}
              fontSize={0.12}
              color="#94a3b8"
              anchorX="center"
              anchorY="middle"
            >
              50MP OIS
            </Text>
          </group>

          {/* 4. Front Endless Edge Curved pOLED Display */}
          <mesh position={[0, phoneThickness + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[phoneWidth - 0.15, phoneLength - 0.2]} />
            <meshStandardMaterial
              color={isPowered ? '#030712' : '#000000'}
              roughness={0.1}
              metalness={0.1}
            />
          </mesh>

          {/* Punch-Hole Selfie Camera */}
          <mesh position={[0, phoneThickness + 0.02, -phoneLength / 2 + 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.12, 24]} />
            <meshStandardMaterial color="#000000" roughness={0.1} metalness={0.9} />
          </mesh>

          {/* Dynamic Active Display Content */}
          {isPowered && (
            <group position={[0, phoneThickness + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              {/* Status Bar */}
              <group position={[0, phoneLength / 2 - 0.5, 0]}>
                <Text position={[-phoneWidth / 2 + 0.5, 0, 0]} fontSize={0.18} color="#94a3b8" anchorX="left" anchorY="middle">
                  17:25 • 5G Sub-6
                </Text>
                <Text position={[phoneWidth / 2 - 0.5, 0, 0]} fontSize={0.18} color="#38bdf8" anchorX="right" anchorY="middle">
                  Wi-Fi 6E  {batteryPct}%
                </Text>
              </group>

              {/* Display Mode Switcher / Banner */}
              <group position={[0, phoneLength / 2 - 1.1, 0]}>
                <mesh position={[0, 0, 0]}>
                  <planeGeometry args={[phoneWidth - 0.6, 0.45]} />
                  <meshStandardMaterial color="#0f172a" />
                </mesh>
                <Text position={[0, 0, 0.01]} fontSize={0.18} color="#38bdf8" anchorX="center" anchorY="middle">
                  MOTOROLA EDGE 40 • DIMENSITY 8020
                </Text>
              </group>

              {/* Mode 1: Termux CLI */}
              {displayMode === 'termux_terminal' && (
                <group position={[0, -0.2, 0]}>
                  <mesh position={[0, 0, 0]}>
                    <planeGeometry args={[phoneWidth - 0.6, 6.2]} />
                    <meshStandardMaterial color="#050811" />
                  </mesh>

                  <Text
                    position={[-phoneWidth / 2 + 0.5, 2.7, 0.01]}
                    fontSize={0.16}
                    color="#4ade80"
                    anchorX="left"
                    anchorY="top"
                    maxWidth={phoneWidth - 1.0}
                    lineHeight={1.25}
                  >
                    {`$ fastfetch\nOS: Android 15 (arm64)\nSoC: Dimensity 8020 (8 Core)\nGPU: Mali-G77 MC9 (9 CUs)\nNPU: MediaTek APU 570\nRAM: 8GB LPDDR4X\nSSD: 256GB UFS 3.1\nOpenCL Score: ${openclScore}\nAgent: OpenClaw Worker Ready`}
                  </Text>

                  <Text
                    position={[-phoneWidth / 2 + 0.5, -1.8, 0.01]}
                    fontSize={0.15}
                    color="#38bdf8"
                    anchorX="left"
                    anchorY="top"
                    maxWidth={phoneWidth - 1.0}
                  >
                    {`$ opencl-bench: ${openclScore} pts\nCPU: ${cpuLoad}% | GPU: ${gpuLoad}% | 144Hz`}
                  </Text>
                </group>
              )}

              {/* Mode 2: OpenCL Compute */}
              {displayMode === 'opencl_compute' && (
                <group position={[0, -0.2, 0]}>
                  <mesh position={[0, 0, 0]}>
                    <planeGeometry args={[phoneWidth - 0.6, 6.2]} />
                    <meshStandardMaterial color="#090e1a" />
                  </mesh>
                  <Text position={[0, 2.5, 0.01]} fontSize={0.22} color="#38bdf8" anchorX="center" anchorY="middle">
                    ARM Mali-G77 MC9 (9 CUs)
                  </Text>
                  <Text position={[0, 1.8, 0.01]} fontSize={0.35} color="#4ade80" anchorX="center" anchorY="middle">
                    {openclScore} PTS
                  </Text>
                  <Text position={[0, 1.2, 0.01]} fontSize={0.16} color="#94a3b8" anchorX="center" anchorY="middle">
                    OpenCL 2.0 • 850MHz • 9 Shaders
                  </Text>
                  
                  {/* 9 Compute Unit Activity Grid */}
                  <group position={[0, -0.2, 0.01]}>
                    {Array.from({ length: 9 }).map((_, i) => {
                      const col = (i % 3) - 1;
                      const row = Math.floor(i / 3) - 1;
                      return (
                        <group key={i} position={[col * 0.9, -row * 0.7, 0]}>
                          <mesh position={[0, 0, 0]}>
                            <boxGeometry args={[0.75, 0.5, 0.02]} />
                            <meshStandardMaterial color="#0284c7" emissive="#0284c7" emissiveIntensity={0.4} />
                          </mesh>
                          <Text position={[0, 0, 0.02]} fontSize={0.14} color="#f8fafc" anchorX="center" anchorY="middle">
                            CU {i + 1}
                          </Text>
                        </group>
                      );
                    })}
                  </group>

                  <Text position={[0, -2.3, 0.01]} fontSize={0.16} color="#38bdf8" anchorX="center" anchorY="middle">
                    Unified Memory: 8192 MB LPDDR4X
                  </Text>
                </group>
              )}

              {/* Mode 3: NPU & AI */}
              {displayMode === 'npu_monitor' && (
                <group position={[0, -0.2, 0]}>
                  <mesh position={[0, 0, 0]}>
                    <planeGeometry args={[phoneWidth - 0.6, 6.2]} />
                    <meshStandardMaterial color="#0b0f19" />
                  </mesh>
                  <Text position={[0, 2.5, 0.01]} fontSize={0.22} color="#a855f7" anchorX="center" anchorY="middle">
                    MediaTek APU 570 NPU
                  </Text>
                  <Text position={[0, 1.8, 0.01]} fontSize={0.32} color="#c084fc" anchorX="center" anchorY="middle">
                    4.8 TOPS (INT8/FP16)
                  </Text>
                  <Text position={[0, 1.1, 0.01]} fontSize={0.16} color="#94a3b8" anchorX="center" anchorY="middle">
                    Model: TinyLlama-1.1B Q4_K
                  </Text>
                  <Text position={[0, 0.4, 0.01]} fontSize={0.18} color="#4ade80" anchorX="center" anchorY="middle">
                    Inference: 28.4 tok/s (NNAPI)
                  </Text>
                  <Text position={[0, -0.8, 0.01]} fontSize={0.16} color="#cbd5e1" anchorX="center" anchorY="middle">
                    OpenClaw Autonomous Agent Node
                  </Text>
                  <Text position={[0, -1.5, 0.01]} fontSize={0.15} color="#38bdf8" anchorX="center" anchorY="middle">
                    Local Sensor & Vision Processing
                  </Text>
                </group>
              )}

              {/* Mode 4: Ready For */}
              {displayMode === 'ready_for_desktop' && (
                <group position={[0, -0.2, 0]}>
                  <mesh position={[0, 0, 0]}>
                    <planeGeometry args={[phoneWidth - 0.6, 6.2]} />
                    <meshStandardMaterial color="#091322" />
                  </mesh>
                  <Text position={[0, 2.4, 0.01]} fontSize={0.24} color="#38bdf8" anchorX="center" anchorY="middle">
                    Motorola Ready For PC
                  </Text>
                  <Text position={[0, 1.6, 0.01]} fontSize={0.18} color="#4ade80" anchorX="center" anchorY="middle">
                    Link: Wi-Fi 6E (2402 Mbps)
                  </Text>
                  <Text position={[0, 0.8, 0.01]} fontSize={0.16} color="#94a3b8" anchorX="center" anchorY="middle">
                    Remote Desktop & Camera Bridge
                  </Text>
                  <Text position={[0, -0.2, 0.01]} fontSize={0.16} color="#e2e8f0" anchorX="center" anchorY="middle">
                    USB-C 2.0 Host / OTG Active
                  </Text>
                  <Text position={[0, -1.2, 0.01]} fontSize={0.16} color="#38bdf8" anchorX="center" anchorY="middle">
                    Battery: 68W TurboPower OK
                  </Text>
                </group>
              )}
            </group>
          )}

          {/* 5. Physical Side Buttons */}
          {/* Power Button (Right Side) */}
          <mesh position={[phoneWidth / 2 + 0.04, phoneThickness / 2, -0.5]}>
            <boxGeometry args={[0.08, 0.08, 0.6]} />
            <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Volume Rocker (Right Side) */}
          <mesh position={[phoneWidth / 2 + 0.04, phoneThickness / 2, -1.6]}>
            <boxGeometry args={[0.08, 0.08, 1.2]} />
            <meshStandardMaterial color="#334155" metalness={0.9} roughness={0.2} />
          </mesh>

          {/* 6. USB-C Reversible Port & Wiring Socket (Bottom Edge) */}
          {(() => {
            const usbcPin = data.pins.find(p => p.id === 'pin-usbc-port') || data.pins[0];
            const isUsbcActive = usbcPin && activePin?.componentId === data.id && activePin.pinId === usbcPin.id;
            const isUsbcConnected = usbcPin && wires.some(w => (w.startComponentId === data.id && w.startPinId === usbcPin.id) || (w.endComponentId === data.id && w.endPinId === usbcPin.id));

            return (
              <group 
                position={[0, phoneThickness / 2, phoneLength / 2]}
                onClick={(e) => {
                  e.stopPropagation();
                  if (usbcPin) handlePinClick(e, usbcPin);
                }}
                onPointerOver={(e) => handlePointerOver(
                  e,
                  'Puerto USB Type-C Reversible',
                  'TurboPower 68W PD 3.0 + USB OTG / CDC Serial UART + Depuración ADB (USB-IF / UL9990)',
                  [data.position[0], data.position[1] + phoneThickness / 2 + 0.3, data.position[2] + phoneLength / 2]
                )}
                onPointerOut={handlePointerOut}
              >
                {/* Metallic Outer Receptacle Bezel */}
                <mesh position={[0, 0, 0.02]} castShadow>
                  <boxGeometry args={[1.1, 0.22, 0.08]} />
                  <meshStandardMaterial 
                    color={isUsbcActive ? '#38bdf8' : isUsbcConnected ? '#94a3b8' : '#334155'} 
                    metalness={0.9} 
                    roughness={0.2} 
                    emissive={isUsbcActive ? '#0284c7' : isUsbcConnected ? '#0f766e' : '#000000'}
                    emissiveIntensity={isUsbcActive ? 0.8 : isUsbcConnected ? 0.3 : 0}
                  />
                </mesh>

                {/* Dark Inner Port Receptacle Cavity */}
                <mesh position={[0, 0, 0.04]}>
                  <boxGeometry args={[0.8, 0.12, 0.05]} />
                  <meshStandardMaterial color="#020617" roughness={0.9} />
                </mesh>

                {/* Center Contact Tongue */}
                <mesh position={[0, 0, 0.03]}>
                  <boxGeometry args={[0.5, 0.03, 0.04]} />
                  <meshStandardMaterial color="#09090b" roughness={0.5} />
                </mesh>
              </group>
            );
          })()}
        </group>
      </group>

      {/* Transform Controls for Dragging & Relocating Phone */}
      {isSelected && !pcbMode && (
        <TransformControls
          object={groupRef as any}
          mode="translate"
          size={0.7}
          showY={false}
          onMouseDown={() => {
            useStore.getState().setInteracting(true);
          }}
          onMouseUp={() => {
            useStore.getState().setInteracting(false);
            if (groupRef.current) {
              const pos = groupRef.current.position;
              useStore.getState().updateComponentPosition(data.id, [
                Math.round(pos.x * 4) / 4,
                pos.y,
                Math.round(pos.z * 4) / 4
              ]);
            }
          }}
        />
      )}

      {/* Floating Tooltip HUD */}
      {hoveredPart && !isInteracting && (
        <HtmlTooltip
          text={hoveredPart.name}
          subText={hoveredPart.detail}
          visible={true}
          position={hoveredPart.pos}
        />
      )}
    </>
  );
}
