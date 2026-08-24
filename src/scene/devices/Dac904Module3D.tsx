import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { useStore, ComponentDef } from '../../store';
import { Text } from '@react-three/drei';

interface Dac904Module3DProps {
  data: ComponentDef;
  pcbMode?: boolean;
}

export const Dac904Module3D: React.FC<Dac904Module3DProps> = ({ data, pcbMode }) => {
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
          color: pin.type === 'power' ? '#ef4444' : pin.type === 'gnd' ? '#1f2937' : pin.type === 'clock' ? '#f59e0b' : pin.type === 'rf' || pin.type === 'analog' ? '#e11d48' : randomColor,
        });
        clearActivePin();
      }
    } else {
      setActivePin(data.id, pin.id, worldPos);
    }
  };

  // Dimensiones físicas escaladas (56mm x 39mm x 23mm)
  const boardWidth = 5.6;
  const boardLength = 3.9;
  const boardHeight = 0.16;

  return (
    <group
      ref={meshRef}
      position={data.position}
      rotation={[0, 0, 0]}
      scale={[1, 1, 1]}
    >
      {/* Click / Selection zone */}
      <mesh
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          setHoveredComponent(data);
        }}
        onPointerOver={() => setHoveredComponent(data)}
        onPointerOut={() => setHoveredComponent(null)}
      >
        <boxGeometry args={[boardWidth + 0.6, 1.6, boardLength + 0.4]} />
      </mesh>

      {/* PCB Principal: FR-4 Negro Mate de 4 Capas */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[boardWidth, boardHeight, boardLength]} />
        <meshStandardMaterial
          color="#18181b"
          roughness={0.4}
          metalness={0.2}
        />
      </mesh>

      {/* Máscara de Soldadura & Serigrafía de Borde */}
      <mesh position={[0, boardHeight / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[boardWidth - 0.2, boardLength - 0.2]} />
        <meshStandardMaterial
          color="#27272a"
          roughness={0.5}
          metalness={0.1}
        />
      </mesh>

      {/* 4 Orificios de Montaje M3 con Anillos de Masa Niquelados */}
      {[
        [-boardWidth / 2 + 0.35, -boardLength / 2 + 0.35],
        [boardWidth / 2 - 0.35, -boardLength / 2 + 0.35],
        [-boardWidth / 2 + 0.35, boardLength / 2 - 0.35],
        [boardWidth / 2 - 0.35, boardLength / 2 - 0.35]
      ].map(([hx, hz], idx) => (
        <group key={`hole-${idx}`} position={[hx, 0, hz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, boardHeight / 2 + 0.002, 0]}>
            <ringGeometry args={[0.16, 0.28, 24]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh rotation={[0, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, boardHeight + 0.02, 24]} />
            <meshBasicMaterial color="#09090b" />
          </mesh>
        </group>
      ))}

      {/* Serigrafía Oficial de la Placa */}
      <group position={[0, boardHeight / 2 + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <Text
          position={[0, -1.5, 0]}
          fontSize={0.24}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxP.ttf"
        >
          14BIT 165M DAC
        </Text>
        <Text
          position={[-1.2, 1.2, 0]}
          fontSize={0.15}
          color="#e4e4e7"
          anchorX="center"
          anchorY="middle"
        >
          GND +5V
        </Text>
        <Text
          position={[2.0, -1.3, 0]}
          fontSize={0.16}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
        >
          OUT
        </Text>
        <Text
          position={[-0.8, -0.6, 0]}
          fontSize={0.11}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          3V3 PD EXT INT
        </Text>
      </group>

      {/* Chip Principal: Texas Instruments / Burr-Brown DAC904 (TSSOP-28) */}
      <group position={[-0.6, boardHeight / 2 + 0.06, -0.2]}>
        <mesh castShadow>
          <boxGeometry args={[0.7, 0.12, 1.4]} />
          <meshStandardMaterial color="#1c1917" roughness={0.7} metalness={0.2} />
        </mesh>
        {/* Punto de Referencia Pin 1 */}
        <mesh position={[-0.24, 0.061, -0.55]}>
          <cylinderGeometry args={[0.035, 0.035, 0.005, 16]} />
          <meshBasicMaterial color="#71717a" />
        </mesh>
        {/* Serigrafía Láser en el Encapsulado */}
        <Text
          position={[0, 0.062, 0]}
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          fontSize={0.13}
          color="#d4d4d8"
          anchorX="center"
          anchorY="middle"
        >
          DAC904E
        </Text>

        {/* Pines TSSOP-28 en ambos lados */}
        {Array.from({ length: 14 }).map((_, i) => (
          <React.Fragment key={`tssop-pin-${i}`}>
            {/* Lado izquierdo */}
            <mesh position={[-0.42, -0.02, -0.52 + i * 0.08]}>
              <boxGeometry args={[0.16, 0.02, 0.04]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
            {/* Lado derecho */}
            <mesh position={[0.42, -0.02, -0.52 + i * 0.08]}>
              <boxGeometry args={[0.16, 0.02, 0.04]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* Banco de Filtro de Reconstrucción LC de 5° Orden (L1-L5 e Inductores blindados) */}
      <group position={[0.5, boardHeight / 2 + 0.08, -0.2]}>
        {[
          { z: -0.55, val: 'L1' },
          { z: -0.25, val: 'L2' },
          { z: 0.05, val: 'L3' },
          { z: 0.35, val: 'L4' },
          { z: 0.65, val: 'L5' }
        ].map((ind, i) => (
          <group key={`ind-${i}`} position={[0, 0, ind.z]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.12, 0.12, 0.16, 16]} />
              <meshStandardMaterial color="#3f3f46" roughness={0.6} metalness={0.4} />
            </mesh>
            {/* Borde metálico de bobina */}
            <mesh position={[0, 0.08, 0]}>
              <ringGeometry args={[0.04, 0.1, 16]} />
              <meshStandardMaterial color="#d97706" metalness={0.8} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Matriz de Condensadores Cerámicos C1-C15 */}
        {[-0.5, -0.2, 0.1, 0.4, 0.7].map((cz, ci) => (
          <mesh key={`cap-${ci}`} position={[0.28, -0.03, cz]} castShadow>
            <boxGeometry args={[0.1, 0.08, 0.18]} />
            <meshStandardMaterial color="#b45309" roughness={0.4} metalness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Etapa de Acondicionamiento Analógico: Amplificador Operacional de Alta Velocidad (SOIC-8) */}
      <group position={[1.4, boardHeight / 2 + 0.05, 0.3]}>
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.1, 0.5]} />
          <meshStandardMaterial color="#18181b" roughness={0.8} metalness={0.1} />
        </mesh>
        <Text
          position={[0, 0.052, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.07}
          color="#a1a1aa"
          anchorX="center"
          anchorY="middle"
        >
          OPA690
        </Text>
      </group>

      {/* Condensador Electrolítico SMT C5 (470uF / 6.3V Canister de Aluminio) */}
      <group position={[0.2, boardHeight / 2 + 0.3, 1.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.6, 24]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Marca de polaridad negra */}
        <mesh position={[0, 0.15, -0.26]} rotation={[0, 0, 0]}>
          <boxGeometry args={[0.2, 0.28, 0.04]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Terminal de Tornillos Verde 2-Pines (GND / +5V) */}
      <group position={[-1.0, boardHeight / 2 + 0.35, 1.5]}>
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.7, 0.7]} />
          <meshStandardMaterial color="#15803d" roughness={0.5} metalness={0.1} />
        </mesh>
        {/* Tornillos de Latón */}
        {[-0.26, 0.26].map((tx, idx) => (
          <group key={`screw-${idx}`} position={[tx, 0.36, 0]}>
            <mesh>
              <cylinderGeometry args={[0.14, 0.14, 0.02, 16]} />
              <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.015, 0]}>
              <boxGeometry args={[0.2, 0.01, 0.04]} />
              <meshBasicMaterial color="#713f12" />
            </mesh>
          </group>
        ))}
      </group>

      {/* Conector Coaxial SMA Hembra Dorado (Salida RF OUT 50Ω) */}
      <group position={[boardWidth / 2 + 0.45, boardHeight / 2 + 0.05, 0.2]} rotation={[0, 0, Math.PI / 2]}>
        {/* Cuerpo del Conector SMA */}
        <mesh castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.7, 16]} />
          <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.15} />
        </mesh>
        {/* Roscas Exteriores SMA */}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.35, 16]} />
          <meshStandardMaterial color="#ca8a04" metalness={0.95} roughness={0.25} />
        </mesh>
        {/* Pin Central Bañado en Oro con Aislador PTFE de Teflón */}
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.04, 16]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.12, 12]} />
          <meshStandardMaterial color="#facc15" metalness={0.98} roughness={0.1} />
        </mesh>
      </group>

      {/* Conector de Cabecera 2x10 (Pai Pin / Pai Mother - 14-Bit Parallel + CLK + Power) */}
      <group position={[-2.05, boardHeight / 2 + 0.22, 0]}>
        {/* Base de Plástico Negro de Pines */}
        <mesh castShadow>
          <boxGeometry args={[0.6, 0.25, 3.2]} />
          <meshStandardMaterial color="#18181b" roughness={0.7} metalness={0.3} />
        </mesh>
        {/* Pines Dorados Salientes */}
        {Array.from({ length: 10 }).map((_, r) => (
          <React.Fragment key={`header-pin-row-${r}`}>
            {/* Fila Izquierda */}
            <mesh position={[-0.15, 0.22, -1.4 + r * 0.31]}>
              <boxGeometry args={[0.06, 0.3, 0.06]} />
              <meshStandardMaterial color="#facc15" metalness={0.95} roughness={0.1} />
            </mesh>
            {/* Fila Derecha */}
            <mesh position={[0.15, 0.22, -1.4 + r * 0.31]}>
              <boxGeometry args={[0.06, 0.3, 0.06]} />
              <meshStandardMaterial color="#facc15" metalness={0.95} roughness={0.1} />
            </mesh>
          </React.Fragment>
        ))}
      </group>

      {/* Conector XH2.54 de Salida Analógica (OUT / GND) */}
      <group position={[2.0, boardHeight / 2 + 0.18, -0.8]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.35, 0.6]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.1} />
        </mesh>
        {[-0.14, 0.14].map((pz, pi) => (
          <mesh key={`out-hdr-pin-${pi}`} position={[0, 0.22, pz]}>
            <boxGeometry args={[0.06, 0.25, 0.06]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* Jumpers de Configuración: 3V3 / PD / EXT-INT VREF */}
      {[-0.6, -0.2, 0.2].map((jx, ji) => (
        <group key={`jumper-${ji}`} position={[jx, boardHeight / 2 + 0.12, -1.2]}>
          <mesh>
            <boxGeometry args={[0.15, 0.18, 0.25]} />
            <meshStandardMaterial color="#0284c7" roughness={0.6} metalness={0.2} />
          </mesh>
        </group>
      ))}

      {/* LEDs de Estado de la Placa */}
      {/* LED Power (Verde) */}
      <group position={[-0.3, boardHeight / 2 + 0.04, 1.4]}>
        <mesh>
          <boxGeometry args={[0.08, 0.05, 0.12]} />
          <meshStandardMaterial color="#22c55e" emissive="#15803d" emissiveIntensity={0.8} />
        </mesh>
        <pointLight color="#22c55e" intensity={0.4} distance={0.8} />
      </group>

      {/* LED Clock Actividad (Azul) */}
      <group position={[-1.4, boardHeight / 2 + 0.04, -0.8]}>
        <mesh>
          <boxGeometry args={[0.08, 0.05, 0.12]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.9} />
        </mesh>
        <pointLight color="#38bdf8" intensity={0.5} distance={0.7} />
      </group>

      {/* Pines de Conexión Interactivos con Zonas de Clic y Tooltips Guiados */}
      {data.pins.map((pin) => {
        const isHovered = hoveredPinId === pin.id;
        const isPinActive = activePin?.componentId === data.id && activePin?.pinId === pin.id;

        return (
          <group key={pin.id} position={pin.position}>
            {/* Zona de Clic del Pin */}
            <mesh
              position={[0, 0.05, 0]}
              onClick={(e) => handlePinClick(e, pin)}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredPinId(pin.id);
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredPinId(null);
              }}
            >
              <cylinderGeometry args={[0.15, 0.15, 0.35, 12]} />
              <meshStandardMaterial
                color={isPinActive ? '#22c55e' : isHovered ? '#38bdf8' : pin.type === 'power' ? '#ef4444' : pin.type === 'gnd' ? '#475569' : pin.type === 'clock' ? '#f59e0b' : pin.type === 'rf' || pin.type === 'analog' ? '#e11d48' : '#facc15'}
                emissive={isPinActive ? '#22c55e' : isHovered ? '#0284c7' : '#000000'}
                emissiveIntensity={isPinActive ? 0.9 : isHovered ? 0.7 : 0}
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>

            {/* Tooltip con Línea Directriz */}
            {isHovered && (
              <group position={[0, 0.8, 0]}>
                {/* Línea directriz hacia el pin */}
                <line>
                  <bufferGeometry
                    attach="geometry"
                    onUpdate={(self) => {
                      self.setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -0.65, 0)]);
                    }}
                  />
                  <lineBasicMaterial attach="material" color="#38bdf8" linewidth={2} />
                </line>

                {/* Tarjeta Flotante con Datos del Pin */}
                <mesh position={[0, 0, 0]}>
                  <planeGeometry args={[1.9, 0.55]} />
                  <meshBasicMaterial color="#09090b" transparent opacity={0.92} />
                </mesh>
                <Text
                  position={[0, 0.1, 0.01]}
                  fontSize={0.14}
                  color="#ffffff"
                  anchorX="center"
                  anchorY="middle"
                >
                  {pin.name}
                </Text>
                <Text
                  position={[0, -0.12, 0.01]}
                  fontSize={0.11}
                  color={pin.type === 'power' ? '#f87171' : pin.type === 'gnd' ? '#94a3b8' : pin.type === 'clock' ? '#fbbf24' : pin.type === 'rf' || pin.type === 'analog' ? '#fb7185' : '#34d399'}
                  anchorX="center"
                  anchorY="middle"
                >
                  {pin.type?.toUpperCase()} | {pin.voltage ? `${pin.voltage}V` : '0V'}
                </Text>
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
};
