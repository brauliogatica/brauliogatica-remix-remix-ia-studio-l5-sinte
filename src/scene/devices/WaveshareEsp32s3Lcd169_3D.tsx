import React, { useState, useRef } from 'react';
import { Text } from '@react-three/drei';
import { ComponentDef, useStore } from '../../store';
import { HtmlTooltip } from '../../components/3d/HtmlTooltip';
import { WAVESHARE_ESP32S3_LCD169_PINS } from '../../catalog/waveshareEsp32s3Lcd169/definition';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

interface Waveshare3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export function WaveshareEsp32s3Lcd169_3D({ data, pcbMode }: Waveshare3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const isSelected = selectedComponentId === data.id;

  const [hoveredPart, setHoveredPart] = useState<{ name: string; detail: string; pos: [number, number, number] } | null>(null);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const addWire = useStore(state => state.addWire);
  const wires = useStore(state => state.wires);
  const isInteracting = useStore(state => state.isInteracting);
  const setHoveredComponent = useStore(state => state.setHoveredComponent);
  const simState = useStore(s => s.simulationState[data.id]) || {};

  // Dimensions: 31.5mm (width) x 38mm (length) -> 3.15 x 3.8 units
  const boardWidth = 3.15;
  const boardLength = 3.8;
  const boardThickness = 0.12;

  const isPowered = simState.power !== false;
  const currentApp = simState.displayApp || 'clock';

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
          color: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'][Math.floor(Math.random() * 6)],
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
          <planeGeometry args={[boardWidth, boardLength]} />
          <meshStandardMaterial color="#0284c7" roughness={0.6} />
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
        {/* Selection Halo / Bounding Box Ring */}
        {isSelected && (
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[boardWidth + 0.3, boardLength + 0.3]} />
            <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.7} />
          </mesh>
        )}

        {/* 1. Main Waveshare Blue PCB Body */}
        <group
          onPointerOver={(e) => handlePointerOver(
            e, 
            'Waveshare ESP32-S3-LCD-1.69', 
            'Dual-Core 240MHz + 1.69" 240x280 IPS LCD + IMU QMI8658 + RTC PCF85063 + LiPo PMIC', 
            [0, 0.4, 0]
          )}
          onPointerOut={handlePointerOut}
        >
          <mesh position={[0, boardThickness / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[boardWidth, boardThickness, boardLength]} />
            <meshStandardMaterial color={isSelected ? "#0369a1" : "#0284c7"} roughness={0.35} metalness={0.15} />
          </mesh>

          {/* Silkscreen text on bottom side */}
          <mesh position={[0, boardThickness + 0.002, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.4, 0.4]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
          </mesh>
        </group>

      {/* 2. 4 Brass Gold Mounting Rings */}
      {[
        [-boardWidth / 2 + 0.3, -boardLength / 2 + 0.3],
        [boardWidth / 2 - 0.3, -boardLength / 2 + 0.3],
        [-boardWidth / 2 + 0.3, boardLength / 2 - 0.3],
        [boardWidth / 2 - 0.3, boardLength / 2 - 0.3]
      ].map(([x, z], idx) => (
        <group key={idx} position={[x, boardThickness / 2, z]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.16, boardThickness + 0.02, 16]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.08, 0.08, boardThickness + 0.04, 16]} />
            <meshBasicMaterial color="#09090b" />
          </mesh>
        </group>
      ))}

      {/* 3. Front Display Module: 1.69" 240x280 IPS Screen */}
      <group position={[0, boardThickness + 0.08, 0]}>
        {/* Black Glass Frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.14, 2.9]} />
          <meshStandardMaterial color="#09090b" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* Active Display Panel */}
        <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 2.6]} />
          <meshStandardMaterial 
            color={isPowered ? "#030712" : "#0f172a"}
            emissive={isPowered ? "#0f172a" : "#000000"}
            emissiveIntensity={0.5}
            roughness={0.1}
          />
        </mesh>

        {/* Simulated Screen Graphics when powered */}
        {isPowered && (
          <group position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            {/* Top Status Bar */}
            <mesh position={[0, 1.15, 0.005]}>
              <planeGeometry args={[2.1, 0.2]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <Text position={[-0.9, 1.15, 0.01]} fontSize={0.08} color="#38bdf8" anchorX="left" anchorY="middle">
              ESP32-S3
            </Text>
            <Text position={[0.9, 1.15, 0.01]} fontSize={0.07} color="#4ade80" anchorX="right" anchorY="middle">
              {simState.batteryPercent ?? 94}% 🔋
            </Text>

            {/* App Content based on selected mode */}
            {currentApp === 'clock' && (
              <group position={[0, 0.1, 0]}>
                <Text position={[0, 0.45, 0.01]} fontSize={0.28} color="#f8fafc" anchorX="center" anchorY="middle">
                  {String(simState.rtcTime?.hours ?? 16).padStart(2, '0')}:{String(simState.rtcTime?.minutes ?? 42).padStart(2, '0')}
                </Text>
                <Text position={[0, 0.12, 0.01]} fontSize={0.11} color="#38bdf8" anchorX="center" anchorY="middle">
                  RTC PCF85063 (I2C)
                </Text>
                <Text position={[0, -0.3, 0.01]} fontSize={0.12} color="#a855f7" anchorX="center" anchorY="middle">
                  {simState.stepCount ?? 1420} PASOS
                </Text>
                <Text position={[0, -0.65, 0.01]} fontSize={0.08} color="#94a3b8" anchorX="center" anchorY="middle">
                  ST7789V2 · 240x280 IPS
                </Text>
              </group>
            )}

            {currentApp === 'imu_tracker' && (
              <group position={[0, 0, 0]}>
                <Text position={[0, 0.7, 0.01]} fontSize={0.11} color="#f59e0b" anchorX="center" anchorY="middle">
                  IMU QMI8658 6-AXIS
                </Text>
                {/* Bubble level circle */}
                <mesh position={[0, 0.1, 0.005]}>
                  <cylinderGeometry args={[0.5, 0.5, 0.005, 32]} />
                  <meshStandardMaterial color="#0f172a" />
                </mesh>
                {/* Bubble pointer */}
                <mesh position={[(simState.accelX ?? 0) * 0.4, 0.1 + (simState.accelY ?? 0) * 0.4, 0.01]}>
                  <cylinderGeometry args={[0.08, 0.08, 0.01, 16]} />
                  <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.8} />
                </mesh>
                <Text position={[0, -0.5, 0.01]} fontSize={0.08} color="#e2e8f0" anchorX="center" anchorY="middle">
                  X: {simState.accelX ?? 0.02}g | Y: {simState.accelY ?? -0.05}g
                </Text>
                <Text position={[0, -0.75, 0.01]} fontSize={0.08} color="#38bdf8" anchorX="center" anchorY="middle">
                  Gesto: {simState.currentGesture ?? 'FLAT'}
                </Text>
              </group>
            )}

            {currentApp === 'audio_spectrum' && (
              <group position={[0, 0, 0]}>
                <Text position={[0, 0.75, 0.01]} fontSize={0.10} color="#ec4899" anchorX="center" anchorY="middle">
                  SPECTRUM / BUZZER
                </Text>
                {/* Bar Visualizer */}
                {[-0.7, -0.42, -0.14, 0.14, 0.42, 0.7].map((x, i) => {
                  const h = 0.3 + Math.sin(i * 1.2 + (simState.core0LoadPercent ?? 20) * 0.1) * 0.25;
                  return (
                    <mesh key={i} position={[x, -0.1 + h / 2, 0.005]}>
                      <planeGeometry args={[0.2, h]} />
                      <meshStandardMaterial color={['#ec4899', '#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'][i]} />
                    </mesh>
                  );
                })}
                <Text position={[0, -0.6, 0.01]} fontSize={0.09} color="#e2e8f0" anchorX="center" anchorY="middle">
                  Buzzer: {simState.buzzerActive ? 'SONANDO 2.4kHz' : 'Listo'}
                </Text>
              </group>
            )}

            {currentApp === 'lvgl_widgets' && (
              <group position={[0, 0, 0]}>
                <Text position={[0, 0.75, 0.01]} fontSize={0.11} color="#38bdf8" anchorX="center" anchorY="middle">
                  LVGL v8.3 WIDGETS
                </Text>
                {/* Simulated Switch Widget */}
                <mesh position={[-0.4, 0.3, 0.005]}>
                  <planeGeometry args={[0.8, 0.3]} />
                  <meshStandardMaterial color="#047857" />
                </mesh>
                <Text position={[-0.4, 0.3, 0.01]} fontSize={0.07} color="#ffffff" anchorX="center" anchorY="middle">
                  WIFI: ON
                </Text>
                {/* CPU Gauge */}
                <mesh position={[0.4, 0.3, 0.005]}>
                  <planeGeometry args={[0.8, 0.3]} />
                  <meshStandardMaterial color="#1e293b" />
                </mesh>
                <Text position={[0.4, 0.3, 0.01]} fontSize={0.07} color="#38bdf8" anchorX="center" anchorY="middle">
                  CPU: {simState.core0LoadPercent ?? 24}%
                </Text>
                {/* Slider Widget */}
                <mesh position={[0, -0.25, 0.005]}>
                  <planeGeometry args={[1.8, 0.15]} />
                  <meshStandardMaterial color="#334155" />
                </mesh>
                <mesh position={[-0.3, -0.25, 0.008]}>
                  <planeGeometry args={[1.0, 0.15]} />
                  <meshStandardMaterial color="#06b6d4" />
                </mesh>
                <Text position={[0, -0.6, 0.01]} fontSize={0.08} color="#94a3b8" anchorX="center" anchorY="middle">
                  PWM Button = Cambiar App
                </Text>
              </group>
            )}
          </group>
        )}
      </group>

      {/* 4. Backside Components (Underneath / Visible when rotated) */}
      {/* 4.1 ESP32-S3R8 SoC (Square QFN package with laser engraving) */}
      <group 
        position={[-0.4, -0.06, -0.6]}
        onPointerOver={(e) => handlePointerOver(e, 'ESP32-S3R8 SoC', 'Dual-Core Xtensa LX7 240MHz + 512KB SRAM + 8MB PSRAM + Wi-Fi/BLE', [-0.4, 0.3, -0.6])}
        onPointerOut={handlePointerOut}
      >
        <mesh castShadow>
          <boxGeometry args={[0.85, 0.08, 0.85]} />
          <meshStandardMaterial color="#09090b" roughness={0.3} metalness={0.2} />
        </mesh>
      </group>

      {/* 4.2 Winbond W25Q128 16MB NOR Flash (SOIC-8) */}
      <group 
        position={[-0.4, -0.05, 0.15]}
        onPointerOver={(e) => handlePointerOver(e, 'W25Q128JVSIQ Flash', '16MB High-Speed Quad-SPI NOR Flash Memory', [-0.4, 0.3, 0.15])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.45, 0.07, 0.45]} />
          <meshStandardMaterial color="#18181b" roughness={0.4} />
        </mesh>
      </group>

      {/* 4.3 PCF85063 RTC Chip (I2C) */}
      <group 
        position={[-0.1, -0.04, 0.4]}
        onPointerOver={(e) => handlePointerOver(e, 'PCF85063 RTC', 'Real-Time Clock Calendar I2C with Battery Backup', [-0.1, 0.3, 0.4])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.25, 0.05, 0.25]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>

      {/* 4.4 QMI8658 6-Axis IMU (Accel + Gyro) */}
      <group 
        position={[0.1, -0.04, -0.1]}
        onPointerOver={(e) => handlePointerOver(e, 'QMI8658 6-Axis IMU', '3-Axis Accelerometer (±16g) + 3-Axis Gyroscope (±2048dps)', [0.1, 0.3, -0.1])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.22, 0.05, 0.22]} />
          <meshStandardMaterial color="#27272a" />
        </mesh>
      </group>

      {/* 4.5 ETA6098 Lithium Battery Charger IC */}
      <group 
        position={[0.55, -0.05, -1.1]}
        onPointerOver={(e) => handlePointerOver(e, 'ETA6098 PMIC', 'High-Efficiency LiPo 3.7V Battery Charge Management IC', [0.55, 0.3, -1.1])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.3, 0.06, 0.3]} />
          <meshStandardMaterial color="#18181b" />
        </mesh>
      </group>

      {/* 4.6 MX1.25 2P Battery Connector */}
      <group 
        position={[0.9, -0.08, -0.55]}
        onPointerOver={(e) => handlePointerOver(e, 'MX1.25 2P Conector Batería', 'Entrada Batería Litio 3.7V con Gestión de Carga', [0.9, 0.3, -0.55])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.4, 0.16, 0.55]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      </group>

      {/* 4.7 USB Type-C Receptacle (Right Flank) */}
      {(() => {
        const usbcPin = data.pins.find(p => p.id.includes('usbc-port')) || data.pins.find(p => p.id.includes('usbc-vbus'));
        const isUsbcActive = usbcPin && activePin?.componentId === data.id && activePin.pinId === usbcPin.id;
        const isUsbcConnected = usbcPin && wires.some(w => (w.startComponentId === data.id && w.startPinId === usbcPin.id) || (w.endComponentId === data.id && w.endPinId === usbcPin.id));

        return (
          <group 
            position={[boardWidth / 2 - 0.02, boardThickness / 2 + 0.02, 0.1]}
            onClick={(e) => {
              e.stopPropagation();
              if (usbcPin) handlePinClick(e, usbcPin);
            }}
            onPointerOver={(e) => handlePointerOver(
              e, 
              'Puerto USB Type-C (Lateral Derecho)', 
              'Alimentación 5V / 2A + USB OTG / CDC Serial UART + Depuración JTAG (Norma USB-IF)', 
              [boardWidth / 2 + 0.3, 0.3, 0.1]
            )}
            onPointerOut={handlePointerOut}
          >
            {/* Metal Shield Receptacle */}
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.20, 0.65]} />
              <meshStandardMaterial 
                color={isUsbcActive ? '#38bdf8' : isUsbcConnected ? '#93c5fd' : '#e2e8f0'} 
                metalness={0.95} 
                roughness={0.15} 
                emissive={isUsbcActive ? '#0284c7' : isUsbcConnected ? '#1e3a8a' : '#000000'}
                emissiveIntensity={isUsbcActive ? 0.8 : isUsbcConnected ? 0.3 : 0}
              />
            </mesh>
            {/* Dark Reversible Slot Opening */}
            <mesh position={[0.22, 0, 0]}>
              <boxGeometry args={[0.04, 0.10, 0.45]} />
              <meshStandardMaterial color="#020617" roughness={0.9} />
            </mesh>
            {/* Central Tongue */}
            <mesh position={[0.18, 0, 0]}>
              <boxGeometry args={[0.04, 0.03, 0.35]} />
              <meshStandardMaterial color="#09090b" roughness={0.5} />
            </mesh>
          </group>
        );
      })()}

      {/* 4.8 Onboard Buzzer / Transducer */}
      <group 
        position={[0.6, -0.08, 0.65]}
        onPointerOver={(e) => handlePointerOver(e, 'Zumbador Activo', 'Transductor acústico para alertas sonoras e interfaz UI', [0.6, 0.3, 0.65])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.45, 0.15, 0.45]} />
          <meshStandardMaterial color={simState.buzzerActive ? "#ec4899" : "#18181b"} roughness={0.6} />
        </mesh>
      </group>

      {/* 4.9 SH1.0 2P RTC Battery Connector */}
      <group 
        position={[-0.55, -0.07, 1.05]}
        onPointerOver={(e) => handlePointerOver(e, 'SH1.0 Conector Batería RTC', 'Conexión para celda de respaldo recargable RTC 3.0V', [-0.55, 0.3, 1.05])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.35, 0.14, 0.35]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
      </group>

      {/* 4.10 Ceramic 2.4GHz Antenna at top edge */}
      <group 
        position={[-0.45, -0.05, -boardLength / 2 + 0.25]}
        onPointerOver={(e) => handlePointerOver(e, 'Antena Wi-Fi / Bluetooth', 'Antena integrada 2.4GHz para 802.11 b/g/n y BLE 5', [-0.45, 0.3, -boardLength / 2 + 0.25])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.5, 0.08, 0.2]} />
          <meshStandardMaterial color="#dc2626" roughness={0.4} />
        </mesh>
      </group>

      {/* 4.11 Buttons: PWR/PWM, BOOT, RST */}
      {/* PWR / PWM Key (Top Left) */}
      <group 
        position={[-boardWidth / 2 + 0.1, boardThickness / 2, -0.8]}
        onPointerOver={(e) => handlePointerOver(e, 'Botón PWM / PWR', 'Botón multifunción programable / control de energía', [-boardWidth / 2, 0.3, -0.8])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.2, 0.12, 0.3]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
      </group>

      {/* BOOT Key (Middle Left) */}
      <group 
        position={[-boardWidth / 2 + 0.1, boardThickness / 2, -0.1]}
        onPointerOver={(e) => handlePointerOver(e, 'Botón BOOT (GPIO0)', 'Entrada al modo bootloader USB / pulsador de usuario', [-boardWidth / 2, 0.3, -0.1])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.2, 0.12, 0.3]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
      </group>

      {/* RST Key (Bottom Left) */}
      <group 
        position={[-boardWidth / 2 + 0.1, boardThickness / 2, 0.6]}
        onPointerOver={(e) => handlePointerOver(e, 'Botón RST (Reset)', 'Reinicio por hardware CHIP_PU', [-boardWidth / 2, 0.3, 0.6])}
        onPointerOut={handlePointerOut}
      >
        <mesh>
          <boxGeometry args={[0.2, 0.12, 0.3]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} />
        </mesh>
      </group>

      {/* 5. 12-Pin Expansion Header (Header 14 at Bottom Edge) */}
      <group 
        position={[0, 0.04, 1.60]}
        onPointerOver={(e) => handlePointerOver(
          e,
          'Conector SH1.0 12-Pines (Header 14)',
          'Bus Multipropósito: GPIO18, 17, 16, 3, 2, I2C(SDA/SCL), UART0(TX/RX), 3.3V, GND, 5V',
          [0, 0.35, 1.60]
        )}
        onPointerOut={handlePointerOut}
      >
        {/* White Connector Socket Housing */}
        <mesh castShadow>
          <boxGeometry args={[1.95, 0.14, 0.28]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>

        {/* Retaining latches on edges */}
        <mesh position={[-0.92, 0.03, 0]}>
          <boxGeometry args={[0.08, 0.10, 0.20]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
        </mesh>
        <mesh position={[0.92, 0.03, 0]}>
          <boxGeometry args={[0.08, 0.10, 0.20]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
        </mesh>

        {/* Plug Collar / Strain Relief when bus wires are present */}
        {wires.some(w => (w.startComponentId === data.id || w.endComponentId === data.id) && (w.startPinId.includes('pin-') || w.endPinId.includes('pin-'))) && (
          <group position={[0, 0.02, 0.12]}>
            {/* White Molded Male Plug */}
            <mesh castShadow>
              <boxGeometry args={[1.88, 0.15, 0.22]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
            </mesh>
            {/* Ribbon Exit Band */}
            <mesh position={[0, 0, 0.11]}>
              <boxGeometry args={[1.80, 0.08, 0.04]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
          </group>
        )}
      </group>

      {/* 6. Clickable Pin Terminals for DuPont / Wire Routing (Header & Battery) */}
      {data.pins
        .filter(pin => !pin.id.includes('usbc'))
        .map((pin) => {
        const pinDef = WAVESHARE_ESP32S3_LCD169_PINS.find(p => `${data.id}-pin-${p.pinNumber}` === pin.id);
        const isActive = activePin?.componentId === data.id && activePin.pinId === pin.id;
        const isConnected = wires.some(w => (w.startComponentId === data.id && w.startPinId === pin.id) || (w.endComponentId === data.id && w.endPinId === pin.id));
        const pinColor = pinDef?.wireColor || (pin.type === 'power' ? '#ef4444' : pin.type === 'ground' ? '#18181b' : '#3b82f6');

        return (
          <group 
            key={pin.id} 
            position={pin.position}
            onClick={(e) => handlePinClick(e, pin)}
            onPointerOver={(e) => {
              e.stopPropagation();
              if (pinDef) {
                handlePointerOver(
                  e, 
                  `Pin ${pinDef.pinNumber}: ${pinDef.name}`, 
                  `Net: ${pinDef.defaultNet} | ${pinDef.voltage}V | ${pinDef.type.toUpperCase()} (Color Cable: ${pinDef.wireColor})`, 
                  pin.position
                );
              } else {
                handlePointerOver(e, pin.name, `${pin.type} (${pin.voltage ?? 0}V)`, pin.position);
              }
            }}
            onPointerOut={handlePointerOut}
          >
            {/* Contact Pad with matching Wire Color Tint */}
            <mesh position={[0, 0, 0]}>
              <cylinderGeometry args={[0.045, 0.045, 0.09, 12]} />
              <meshStandardMaterial 
                color={isActive ? '#38bdf8' : isConnected ? pinColor : '#e2e8f0'} 
                metalness={0.7} 
                roughness={0.2}
                emissive={isActive ? '#0284c7' : isConnected ? pinColor : '#000000'}
                emissiveIntensity={isActive ? 0.9 : 0.35}
              />
            </mesh>

            {/* Click Hitbox */}
            <mesh position={[0, 0.05, 0]}>
              <boxGeometry args={[0.14, 0.25, 0.14]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        );
      })}

      {/* 3D Tooltip with Leader Line */}
      {hoveredPart && (
        <HtmlTooltip 
          visible={true}
          text={hoveredPart.name}
          subText={hoveredPart.detail}
          position={hoveredPart.pos}
          offsetY={0.9}
        />
      )}
      </group>

      {/* Interactive Transform Gizmo for 3D Dragging */}
      {isSelected && !pcbMode && (
        <TransformControls 
          object={groupRef as any}
          mode="translate" 
          size={0.65} 
          showY={false}
          onMouseDown={() => {
            useStore.getState().setInteracting(true);
          }}
          onMouseUp={() => {
            useStore.getState().setInteracting(false);
            if (groupRef.current) {
              const pos = groupRef.current.position;
              useStore.getState().updateComponentPosition(data.id, [pos.x, 0, pos.z]);
            }
          }}
        />
      )}
    </>
  );
}
