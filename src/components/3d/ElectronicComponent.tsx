import { ComponentDef, useStore, EMPTY_STATE } from '../../store';
import { Breadboard3D } from './Breadboard3D';
import { Chip3D } from './Chip3D';
import { Potentiometer3D } from './Potentiometer3D';
import { OLED3D } from './OLED3D';
import { WaveshareEsp32s3Lcd169_3D } from '../../scene/devices/WaveshareEsp32s3Lcd169_3D';
import { MotorolaEdge40_3D } from '../../scene/devices/MotorolaEdge40_3D';
import { AllwinnerV851s3D } from '../../scene/devices/AllwinnerV851s3D';
import { LuckfoxPicoPlus3D } from '../../scene/devices/LuckfoxPicoPlus3D';
import { MilkvDuo256M3D } from '../../scene/devices/MilkvDuo256M3D';
import { TangNano4K3D } from '../../scene/devices/TangNano4K3D';
import { WalnutPiPicoW3D } from '../../scene/devices/WalnutPiPicoW3D';
import { Ebaz4205Board3D } from '../../scene/devices/Ebaz4205Board3D';
import { Ebaz4206Shield3D } from '../../scene/devices/Ebaz4206Shield3D';
import { Cs42448Board3D } from '../../scene/devices/Cs42448Board3D';
import { Ch446qMatrix3D } from '../../scene/devices/Ch446qMatrix3D';
import { Dac904Module3D } from '../../scene/devices/Dac904Module3D';
import { M5StackAsr3D } from '../../scene/devices/M5StackAsr3D';
import { Mx29lv640Flash3D } from '../../scene/devices/Mx29lv640Flash3D';
import { LabWorkbench3D } from '../../scene/devices/LabWorkbench3D';
import { Ne555Protoboard3D } from '../../scene/devices/Ne555Protoboard3D';
import { ArduinoUnoR33D } from '../../scene/devices/labSetup/ArduinoUnoR33D';
import { L293dMotorShield3D } from '../../scene/devices/labSetup/L293dMotorShield3D';
import { KamasaDt830b3D } from '../../scene/devices/labSetup/KamasaDt830b3D';
import { Kmta1Analog3D } from '../../scene/devices/labSetup/Kmta1Analog3D';
import { ProMiniCnc3D } from '../../scene/devices/labSetup/ProMiniCnc3D';

import { useRef } from 'react';
import { TransformControls } from '@react-three/drei';
import * as THREE from 'three';

export function ElectronicComponent({ data, pcbMode }: { data: ComponentDef, pcbMode?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const isSelected = selectedComponentId === data.id;

  const interactComponent = useStore(s => s.interactComponent);
  const setHoveredComponent = useStore(s => s.setHoveredComponent);
  const activePin = useStore(state => state.activePin);
  const setActivePin = useStore(state => state.setActivePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const addWire = useStore(state => state.addWire);
  const simState = useStore(s => s.simulationState[data.id]) || EMPTY_STATE;

  // PCB Boards and Complex Modules Routing
  if (data.type === 'breadboard' || data.type === 'mini_breadboard_170') return <Breadboard3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'chip' || data.type === 'power' || data.type === 'fpga_board') return <Chip3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'potentiometer') return <Potentiometer3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'oled') return <OLED3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'waveshare_esp32_display') return <WaveshareEsp32s3Lcd169_3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'motorola_edge40') return <MotorolaEdge40_3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'allwinner_v851s') return <AllwinnerV851s3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'luckfox_pico_plus') return <LuckfoxPicoPlus3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'milkv_duo_256m') return <MilkvDuo256M3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'tang_nano_4k') return <TangNano4K3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'walnutpi_picow') return <WalnutPiPicoW3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'ebaz4205_fpga') return <Ebaz4205Board3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'ebaz4206_shield') return <Ebaz4206Shield3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'cs42448_audio_codec') return <Cs42448Board3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'ch446q_matrix') return <Ch446qMatrix3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'dac904_module') return <Dac904Module3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'm5stack_asr_ci1302') return <M5StackAsr3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'mx29lv640_flash') return <Mx29lv640Flash3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'lab_workbench') return <LabWorkbench3D data={data} pcbMode={pcbMode} />;
  if (data.type as string === 'ne555_base_board') return <Ne555Protoboard3D pcbMode={pcbMode} />;
  if (data.type === 'arduino_uno_r3') return <ArduinoUnoR33D data={data} pcbMode={pcbMode} />;
  if (data.type === 'l293d_shield') return <L293dMotorShield3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'kamasa_dt830b') return <KamasaDt830b3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'kmta1_analog') return <Kmta1Analog3D data={data} pcbMode={pcbMode} />;
  if (data.type === 'pro_mini_cnc') return <ProMiniCnc3D data={data} pcbMode={pcbMode} />;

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
          color: ['#ef4444', '#22c55e', '#3b82f6', '#eab308'][Math.floor(Math.random() * 4)],
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  let color = '#555555';
  let geometry = <boxGeometry args={[0.2, 0.2, 0.2]} />;
  let bodyY = 0.1;

  if (data.type === 'led') {
    const activeColor = simState.color || data.metadata.color || '#ff0000';
    color = simState.on ? activeColor : '#330000';
    geometry = <cylinderGeometry args={[0.1, 0.1, 0.3, 16]} />;
    bodyY = 0.15;
  } else if (data.type === 'button') {
    color = simState.pressed ? '#222' : '#dd2222';
    geometry = <boxGeometry args={[0.3, simState.pressed ? 0.05 : 0.15, 0.3]} />;
    bodyY = simState.pressed ? 0.025 : 0.075;
  } else if (data.type === 'toggle') {
    color = '#1e3a8a';
    geometry = (
      <group>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.3, 0.15, 0.3]} />
        </mesh>
        <mesh position={[0, 0.15, simState.on ? 0.05 : -0.05]} rotation={[simState.on ? 0.3 : -0.3, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.2, 8]} />
          <meshStandardMaterial color="#ccc" metalness={0.8} />
        </mesh>
      </group>
    );
    bodyY = 0.075;
  } else if (data.type === 'diode') {
    color = '#ea580c';
    const length = Math.max(0.2, Math.abs((data.pins[0]?.position[0] ?? 0) - (data.pins[1]?.position[0] ?? 0)) - 0.1);
    geometry = (
      <group>
        <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, length, 12]} />
        </mesh>
        <mesh position={[length/2 - 0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.065, 0.065, 0.05, 12]} />
          <meshStandardMaterial color="#000" />
        </mesh>
      </group>
    );
    bodyY = 0.1;
  } else if (data.type === 'resistor') {
    color = '#d2b48c';
    const length = Math.max(0.2, Math.abs((data.pins[0]?.position[0] ?? 0) - (data.pins[1]?.position[0] ?? 0)) - 0.1);
    geometry = <cylinderGeometry args={[0.08, 0.08, length, 8]} />;
    bodyY = 0.1;
  } else if (data.type === 'capacitor') {
    color = '#2222dd';
    geometry = <cylinderGeometry args={[0.15, 0.15, 0.3, 16]} />;
    bodyY = 0.15;
  } else if (data.type === 'speaker') {
    color = '#111';
    geometry = (
      <group>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
          <meshStandardMaterial color="#222" />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.25, 0.05, 0.05, 32]} />
          <meshStandardMaterial color="#333" />
        </mesh>
      </group>
    );
    bodyY = 0.05;
  }

  return (
    <>
      <group 
        ref={groupRef}
        position={data.position}
        onClick={(e) => {
          if (!pcbMode && data.type !== 'button' && data.type !== 'toggle') {
            e.stopPropagation();
            setSelectedComponentId(isSelected ? null : data.id);
          }
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHoveredComponent(data); }}
        onPointerOut={(e) => { e.stopPropagation(); setHoveredComponent(null); }}
      >
        <mesh 
          position={[0, bodyY, 0]}
          rotation={data.type === 'resistor' ? [0, 0, Math.PI / 2] : [0, 0, 0]}
          onPointerDown={(e) => {
            if (data.type === 'button') { e.stopPropagation(); interactComponent(data.id, 'pressed', true); }
            else if (data.type === 'toggle') { e.stopPropagation(); interactComponent(data.id, 'on', !simState.on); }
          }}
          onPointerUp={(e) => {
            if (data.type === 'button') { e.stopPropagation(); interactComponent(data.id, 'pressed', false); }
          }}
          onPointerOut={(e) => {
            if (data.type === 'button') interactComponent(data.id, 'pressed', false);
            setHoveredComponent(null);
          }}
          onContextMenu={(e) => {
            e.stopPropagation();
            if (!pcbMode) setSelectedComponentId(isSelected ? null : data.id);
          }}
        >
          {geometry}
          {data.type !== 'speaker' && data.type !== 'toggle' && data.type !== 'diode' && (
            <meshStandardMaterial 
               color={color} 
               emissive={data.type === 'led' && simState.on ? color : '#000000'}
               emissiveIntensity={data.type === 'led' && simState.on ? 2 : 0}
            />
          )}
          {data.type === 'toggle' && <meshStandardMaterial color={color} />}
        </mesh>
        
        {data.pins.map(pin => {
          const isPinActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;
          return (
            <group key={pin.id} position={[pin.position[0], bodyY / 2, pin.position[2]]}>
              <mesh>
                <cylinderGeometry args={[0.02, 0.02, bodyY, 8]} />
                <meshStandardMaterial color={isPinActive ? '#10b981' : '#c0c0c0'} metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh 
                position={[0, bodyY / 2, 0]} 
                onClick={(e) => handlePinClick(e, pin)}
                onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'crosshair'; }}
                onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'default'; }}
              >
                <boxGeometry args={[0.08, bodyY, 0.08]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            </group>
          );
        })}
      </group>

      {isSelected && !pcbMode && (
        <TransformControls 
          object={groupRef as any}
          mode="translate" 
          size={0.4} 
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
