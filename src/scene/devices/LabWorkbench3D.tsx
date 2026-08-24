import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useStore, ComponentDef } from '../../store';
import { Text } from '@react-three/drei';

interface LabWorkbench3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const LabWorkbench3D: React.FC<LabWorkbench3DProps> = ({ data, pcbMode }) => {
  const meshRef = useRef<THREE.Group>(null);
  const activePin = useStore((state) => state.activePin);
  const setActivePin = useStore((state) => state.setActivePin);
  const clearActivePin = useStore((state) => state.clearActivePin);
  const addWire = useStore((state) => state.addWire);
  const isInteracting = useStore((state) => state.isInteracting);
  const setHoveredComponent = useStore((state) => state.setHoveredComponent);
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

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
        const pinWireColors = ['#38bdf8', '#fbbf24', '#34d399', '#f472b6', '#a78bfa', '#f97316'];
        const randomColor = pinWireColors[Math.floor(Math.random() * pinWireColors.length)];
        addWire({
          startComponentId: activePin.componentId,
          startPinId: activePin.pinId,
          endComponentId: data.id,
          endPinId: pin.id,
          color: pin.type === 'power' ? '#ef4444' : pin.type === 'gnd' ? '#1f2937' : pin.type === 'ac_mains' ? '#92400e' : randomColor,
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  // Dimensiones del tablero de laboratorio (33cm x 33cm = 15.0 x 15.0 unidades 3D)
  const boardSize = 15.0;
  const boardThickness = 0.4;

  return (
    <group
      ref={meshRef}
      position={data.position}
      rotation={[0, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredComponent(data);
      }}
      onPointerOut={() => setHoveredComponent(null)}
    >
      {/* 1. TABLERO BASE DE MELAMINA BLANCA (33x33 cm) */}
      <mesh position={[0, boardThickness / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[boardSize, boardThickness, boardSize]} />
        <meshStandardMaterial
          color="#f3f4f6"
          roughness={0.65}
          metalness={0.05}
        />
      </mesh>

      {/* Bordes biselados del tablero */}
      <lineSegments position={[0, boardThickness / 2, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(boardSize, boardThickness, boardSize)]} />
        <lineBasicMaterial color="#d1d5db" />
      </lineSegments>

      {/* Serigrafía / Marcado de dimensión del banco */}
      <Text
        position={[-6.8, boardThickness + 0.01, 7.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.28}
        color="#9ca3af"
        anchorX="left"
        anchorY="bottom"
      >
        PHYSICAL LAB BENCH (330 x 330 mm) - AI HARDWARE DIGITAL TWIN
      </Text>

      {/* 4. FUENTE DE ALIMENTACIÓN CONMUTADA INDUSTRIAL (SMPS METAL CAGED) */}
      <group position={[3.5, boardThickness + 1.1, -5.4]}>
        {/* Chasis metálico de acero galvanizado perforado */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[6.8, 2.2, 3.2]} />
          <meshStandardMaterial
            color="#cbd5e1"
            metalness={0.85}
            roughness={0.25}
          />
        </mesh>

        {/* Patrón de rejilla de ventilación superior (orificios perforados) */}
        {Array.from({ length: 9 }).map((_, row) => (
          <mesh
            key={`perf-row-${row}`}
            position={[0, 1.11, -1.2 + row * 0.3]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[6.2, 0.12]} />
            <meshBasicMaterial color="#334155" />
          </mesh>
        ))}

        {/* Etiqueta amarilla de advertencia "CAUTION! HIGH VOLTAGE" */}
        <mesh position={[-1.2, 1.11, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.8, 0.9]} />
          <meshBasicMaterial color="#eab308" />
        </mesh>
        <Text
          position={[-1.2, 1.12, -0.2]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.14}
          color="#000000"
          anchorX="center"
          anchorY="middle"
        >
          ⚡ CAUTION!{'\n'}HIGH VOLTAGE RISK
        </Text>

        {/* Etiqueta amarilla "220V QC PASSED" en la esquina */}
        <mesh position={[2.8, 1.11, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.7, 0.4]} />
          <meshBasicMaterial color="#facc15" />
        </mesh>
        <Text
          position={[2.8, 1.12, 1.2]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.08}
          color="#000000"
          anchorX="center"
          anchorY="middle"
        >
          220V QC
        </Text>

        {/* Bloque de terminales de tornillo (Cara frontal/izquierda de la fuente) */}
        <group position={[-3.42, -0.2, 0]}>
          {/* Base aislante negra de la regleta */}
          <mesh position={[0.2, 0, 0]} castShadow>
            <boxGeometry args={[0.4, 1.6, 2.9]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>

          {/* Cubierta acrílica transparente abatible */}
          <mesh position={[0.42, 0, 0]}>
            <boxGeometry args={[0.04, 1.7, 3.0]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.35}
              roughness={0.1}
              transmission={0.8}
            />
          </mesh>

          {/* 9 Tornillos niquelados con arandelas de presión */}
          {Array.from({ length: 9 }).map((_, i) => (
            <group key={`smps-screw-${i}`} position={[0.4, 0.6 - i * 0.15, -1.2 + i * 0.3]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.09, 0.09, 0.08, 12]} />
                <meshStandardMaterial color="#f1f5f9" metalness={0.9} roughness={0.15} />
              </mesh>
              {/* Ranura del tornillo en cruz */}
              <mesh position={[0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <boxGeometry args={[0.01, 0.03, 0.12]} />
                <meshBasicMaterial color="#334155" />
              </mesh>
            </group>
          ))}

          {/* Trimmer de ajuste +V ADJ */}
          <mesh position={[0.4, 0, 1.3]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.12, 0.15, 12]} />
            <meshStandardMaterial color="#0284c7" />
          </mesh>
          <mesh position={[0.48, 0, 1.3]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 8]} />
            <meshStandardMaterial color="#d97706" metalness={0.8} />
          </mesh>

          {/* LED Verde de salida DC OK */}
          <mesh position={[0.45, 0.4, 1.3]}>
            <sphereGeometry args={[0.06, 12, 12]} />
            <meshBasicMaterial color="#22c55e" />
          </mesh>
        </group>

        {/* Cable de red eléctrica AC de entrada (Fase Marrón + Neutro Azul) */}
        <mesh position={[-3.8, 0.4, -1.2]} rotation={[0, 0, Math.PI / 4]}>
          <cylinderGeometry args={[0.06, 0.06, 0.8, 8]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
        <mesh position={[-3.8, 0.2, -0.9]} rotation={[0, 0, Math.PI / 4]}>
          <cylinderGeometry args={[0.06, 0.06, 0.8, 8]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
        {/* Manguera negra exterior de 220V AC */}
        <mesh position={[-4.3, 0.6, -1.1]} rotation={[0, 0, Math.PI / 3]}>
          <cylinderGeometry args={[0.12, 0.12, 1.2, 8]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>

        {/* Cables de interconexión DC interna hacia el módulo Buck */}
        {/* Cable Rojo +V */}
        <mesh position={[-3.8, -0.3, 0.6]} rotation={[0, 0.4, -Math.PI / 6]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 8]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* Cable Negro COM/GND */}
        <mesh position={[-3.8, -0.4, 0.0]} rotation={[0, -0.3, -Math.PI / 6]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 8]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* 5. MÓDULO CONVERTIDOR DC-DC BUCK STEP-DOWN (LM2596 / XL4015) */}
      <group position={[-1.8, boardThickness + 0.65, -5.8]}>
        {/* PCB Azul FR4 */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.12, 1.8]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.35} />
        </mesh>

        {/* IC Regulador LM2596 con aleta disipadora metálica */}
        <mesh position={[0.2, 0.12, -0.2]}>
          <boxGeometry args={[0.9, 0.15, 0.7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} />
        </mesh>
        <mesh position={[0.2, 0.14, -0.5]}>
          <boxGeometry args={[0.8, 0.06, 0.2]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>

        {/* Inductor de potencia toroidal blindado serigrafiado "470" */}
        <mesh position={[-0.4, 0.35, -0.1]} castShadow>
          <cylinderGeometry args={[0.45, 0.45, 0.5, 16]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
        <Text
          position={[-0.4, 0.62, -0.1]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.16}
          color="#f8fafc"
          anchorX="center"
          anchorY="middle"
        >
          470
        </Text>

        {/* Condensador Electrolítico SMD de Entrada (100uF 50V) */}
        <mesh position={[1.0, 0.32, 0.4]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.55, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[1.0, 0.61, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.27, 16]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>

        {/* Condensador Electrolítico SMD de Salida (220uF 35V) */}
        <mesh position={[-1.0, 0.32, 0.4]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.55, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[-1.0, 0.61, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.27, 16]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>

        {/* Potenciómetro Trimmer Multivueltas Azul 3296W */}
        <mesh position={[-0.2, 0.25, 0.5]}>
          <boxGeometry args={[0.6, 0.4, 0.35]} />
          <meshStandardMaterial color="#0284c7" roughness={0.3} />
        </mesh>
        <mesh position={[-0.4, 0.48, 0.5]} rotation={[0, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.1, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.8} />
        </mesh>

        {/* LED Indicador de salida */}
        <mesh position={[-1.1, 0.1, -0.6]}>
          <boxGeometry args={[0.1, 0.06, 0.08]} />
          <meshBasicMaterial color="#3b82f6" />
        </mesh>

        {/* Cables de salida hacia la bornera de resorte */}
        {/* Rojo +5V Out */}
        <mesh position={[-1.5, -0.1, 0.4]} rotation={[0, -0.5, Math.PI / 6]}>
          <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        {/* Negro GND Out */}
        <mesh position={[-1.5, -0.1, 0.1]} rotation={[0, -0.3, Math.PI / 6]}>
          <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* 6. BORNERAS DE CONEXIÓN RÁPIDA DE RESORTE SOBRE ELEVADOR DE CORCHO */}
      <group position={[-4.6, boardThickness + 0.1, -5.2]}>
        {/* Elevador de corcho / madera aglomerada */}
        <mesh position={[0.5, 0.15, 0]} receiveShadow>
          <boxGeometry args={[3.6, 0.3, 2.4]} />
          <meshStandardMaterial color="#a3693e" roughness={0.9} />
        </mesh>

        {/* Bornera Vertical de 4 Polos (Dual Canal con palancas Rojas y Negras) */}
        <group position={[-0.6, 0.45, -0.3]}>
          <mesh castShadow>
            <boxGeometry args={[1.5, 0.7, 1.4]} />
            <meshStandardMaterial color="#111827" roughness={0.6} />
          </mesh>

          {/* Palanca superior Roja */}
          <mesh position={[-0.4, 0.45, -0.3]}>
            <boxGeometry args={[0.4, 0.35, 0.35]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
          {/* Palanca superior Negra */}
          <mesh position={[0.3, 0.45, -0.3]}>
            <boxGeometry args={[0.4, 0.35, 0.35]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>

          {/* Palanca inferior Roja */}
          <mesh position={[-0.4, 0.45, 0.3]}>
            <boxGeometry args={[0.4, 0.35, 0.35]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
          {/* Palanca inferior Negra */}
          <mesh position={[0.3, 0.45, 0.3]}>
            <boxGeometry args={[0.4, 0.35, 0.35]} />
            <meshStandardMaterial color="#1f2937" />
          </mesh>

          {/* Orificios de inserción de cables */}
          <mesh position={[-0.4, 0.36, -0.3]}>
            <cylinderGeometry args={[0.08, 0.08, 0.2, 8]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
          <mesh position={[0.3, 0.36, -0.3]}>
            <cylinderGeometry args={[0.08, 0.08, 0.2, 8]} />
            <meshBasicMaterial color="#000000" />
          </mesh>
        </group>

        {/* Regleta Horizontal de 4 Vías de Resorte */}
        <group position={[1.0, 0.35, 0.6]}>
          <mesh castShadow>
            <boxGeometry args={[2.2, 0.5, 0.7]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} />
          </mesh>
          {/* 4 pulsadores trapezoidales de resorte */}
          {[-0.75, -0.25, 0.25, 0.75].map((xOff, i) => (
            <mesh key={`spring-btn-${i}`} position={[xOff, 0.3, 0]}>
              <boxGeometry args={[0.35, 0.2, 0.4]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#ef4444' : '#334155'} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 7. PINES INTERACTIVOS CON GUÍAS Y TOOLTIPS */}
      {data.pins.map((pin) => {
        const isHovered = hoveredPinId === pin.id;
        const isActive = activePin && activePin.componentId === data.id && activePin.pinId === pin.id;

        const pinColor = pin.type === 'power'
          ? '#ef4444'
          : pin.type === 'gnd'
          ? '#1f2937'
          : pin.type === 'ac_mains'
          ? '#d97706'
          : '#3b82f6';

        return (
          <group
            key={pin.id}
            position={pin.position}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredPinId(pin.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredPinId(null);
            }}
            onClick={(e) => handlePinClick(e, pin)}
          >
            {/* Halo de selección / hover */}
            {(isHovered || isActive) && (
              <mesh position={[0, 0.05, 0]}>
                <sphereGeometry args={[0.35, 16, 16]} />
                <meshBasicMaterial
                  color={isActive ? '#a855f7' : '#38bdf8'}
                  transparent
                  opacity={0.45}
                />
              </mesh>
            )}

            {/* Punto de anclaje de conexión */}
            <mesh position={[0, 0.05, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 0.18, 12]} />
              <meshStandardMaterial
                color={isActive ? '#a855f7' : isHovered ? '#38bdf8' : pinColor}
                emissive={isActive ? '#a855f7' : isHovered ? '#38bdf8' : '#000000'}
                emissiveIntensity={isActive || isHovered ? 0.6 : 0}
                metalness={0.8}
                roughness={0.2}
              />
            </mesh>

            {/* Tooltip flotante con línea guía */}
            {isHovered && (
              <group position={[0, 0.8, 0]}>
                {/* Línea guía directriz */}
                <line>
                  <bufferGeometry
                    attach="geometry"
                    onUpdate={(self) => {
                      self.setFromPoints([
                        new THREE.Vector3(0, -0.6, 0),
                        new THREE.Vector3(0, 0, 0),
                      ]);
                    }}
                  />
                  <lineBasicMaterial attach="material" color="#38bdf8" linewidth={2} />
                </line>

                {/* Caja de información del terminal */}
                <mesh position={[0, 0.25, 0]}>
                  <planeGeometry args={[2.8, 0.65]} />
                  <meshBasicMaterial color="#0f172a" transparent opacity={0.92} />
                </mesh>
                <Text
                  position={[0, 0.38, 0.02]}
                  fontSize={0.16}
                  color="#38bdf8"
                  anchorX="center"
                  anchorY="middle"
                  fontWeight="bold"
                >
                  {pin.name}
                </Text>
                <Text
                  position={[0, 0.14, 0.02]}
                  fontSize={0.12}
                  color="#94a3b8"
                  anchorX="center"
                  anchorY="middle"
                >
                  {pin.voltage}V | {pin.type.toUpperCase()}
                </Text>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};
