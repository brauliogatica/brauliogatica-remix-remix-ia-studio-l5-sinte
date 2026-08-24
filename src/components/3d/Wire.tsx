import { useMemo, useRef } from 'react';
import { WireDef, useStore, EMPTY_STATE } from '../../store';
import { Tube, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { routeWire2_5D } from '../../utils/router2_5d';

/**
 * High-fidelity 3D USB-C Molded Connector Plug (Norm-compliant USB-IF / UL9990 E-Marker)
 */
function UsbCPlug({ 
  position, 
  direction, 
  isHovered, 
  isActive 
}: { 
  position: THREE.Vector3; 
  direction: THREE.Vector3; 
  isHovered: boolean; 
  isActive: boolean;
}) {
  const rotation = useMemo(() => {
    const rot = new THREE.Euler();
    const forward = new THREE.Vector3(0, 0, 1);
    const dirNorm = direction.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(forward, dirNorm);
    rot.setFromQuaternion(q);
    return rot;
  }, [direction]);

  return (
    <group position={position} rotation={rotation}>
      {/* 1. Metal Reversible USB Type-C Plug Tip (Inserted into port socket) */}
      <mesh position={[0, 0, -0.09]} castShadow>
        <boxGeometry args={[0.26, 0.09, 0.20]} />
        <meshStandardMaterial 
          color="#cbd5e1" 
          metalness={0.95} 
          roughness={0.15} 
        />
      </mesh>

      {/* 1.1 Plug Internal Black Pin Slot & Center Tongue */}
      <mesh position={[0, 0, -0.18]}>
        <boxGeometry args={[0.20, 0.03, 0.04]} />
        <meshStandardMaterial color="#020617" roughness={0.9} />
      </mesh>

      {/* 2. Molded Anodized Aluminum Outer Housing Body (Space Gray / Obsidian) */}
      <mesh position={[0, 0, 0.14]} castShadow>
        <boxGeometry args={[0.36, 0.18, 0.36]} />
        <meshStandardMaterial 
          color={isHovered ? '#0284c7' : '#1e293b'} 
          metalness={0.7} 
          roughness={0.25} 
        />
      </mesh>

      {/* 3. Laser-Cut Diamond Chamfer Accent Ring (Cyan High-Speed PD Band) */}
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.37, 0.19, 0.04]} />
        <meshStandardMaterial 
          color="#38bdf8" 
          metalness={0.85} 
          roughness={0.2}
          emissive="#0284c7"
          emissiveIntensity={isActive ? 0.7 : 0.15}
        />
      </mesh>

      {/* 4. Flexible Ribbed Strain-Relief Boot (Segmented Industrial TPE) */}
      {/* Segment 1 */}
      <mesh position={[0, 0, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.08, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* Segment 2 */}
      <mesh position={[0, 0, 0.41]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.10, 0.12, 0.08, 16]} />
        <meshStandardMaterial color="#09090b" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* Segment 3 (Tail) */}
      <mesh position={[0, 0, 0.48]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.085, 0.095, 0.08, 16]} />
        <meshStandardMaterial color="#020617" roughness={0.7} metalness={0.1} />
      </mesh>

      {/* 5. Micro Status Indicator LED (Emerald Green for Active Link) */}
      <mesh position={[0, 0.095, 0.14]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial 
          color={isActive ? '#10b981' : '#64748b'} 
          emissive={isActive ? '#10b981' : '#000000'}
          emissiveIntensity={isActive ? 2.0 : 0}
        />
      </mesh>

      {/* 6. "100W PD" Laser Inscription Badge */}
      <mesh position={[0, 0.092, 0.24]}>
        <boxGeometry args={[0.18, 0.005, 0.08]} />
        <meshStandardMaterial 
          color="#94a3b8" 
          metalness={0.9} 
          roughness={0.2}
          emissive="#38bdf8"
          emissiveIntensity={0.2}
        />
      </mesh>
    </group>
  );
}

export function Wire({ data, pcbMode }: { data: WireDef; pcbMode?: boolean }) {
  const components = useStore((state) => state.components);
  const setHoveredWire = useStore((state) => state.setHoveredWire);
  const hoveredWire = useStore((state) => state.hoveredWire);
  const simState = useStore(state => state.simulationState['global']) || EMPTY_STATE;
  const isPlaying = simState.playing;
  const isHovered = hoveredWire?.id === data.id;

  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  
  useFrame((state, delta) => {
    if (matRef.current && matRef.current.map && isPlaying) {
      matRef.current.map.offset.x -= delta * 2;
    }
  });

  const routeResult = useMemo(() => {
    return routeWire2_5D(data, components, { pcbMode });
  }, [data, components, pcbMode]);

  const texture = useMemo(() => {
    // Create a dashed texture for current flow animation
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 4;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = data.color;
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 64, 4); // half white, half color
    
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 1);
    return tex;
  }, [data.color]);

  // Radio del cable según el tipo normado
  const isUsbC = data.cableSpec?.cableType === 'usb_c' || data.netName?.includes('USB_C');
  const isRibbonHarness = data.cableSpec?.cableId === 'CBL-SH10-12P-EXP-HARNESS-20CM' || data.netName?.includes('BUS');
  
  const wireRadius = useMemo(() => {
    if (isRibbonHarness) return 0.038; // Cinta plana multi-conductora 28 AWG
    if (data.cableSpec?.cableType === 'idc_ribbon') return 0.07;
    if (data.cableSpec?.cableType === 'rj45_patch') return 0.06;
    if (isUsbC) return 0.085; // Cable USB-C trenzado / reforzado (20 AWG Power + 30 AWG Data)
    return 0.035; // DuPont / JST estándar
  }, [data.cableSpec, isUsbC, isRibbonHarness]);

  if (!routeResult) return null;
  const { curve, points, tangentStart, tangentEnd, layer } = routeResult;
  const p1 = points[0];
  const p2 = points[points.length - 1];

  if (pcbMode) {
    return (
      <Line 
        points={points}
        color={data.color}
        lineWidth={isHovered ? 5 : 3}
        onPointerOver={(e) => { e.stopPropagation(); setHoveredWire(data); }}
        onPointerOut={() => setHoveredWire(null)}
      />
    );
  }

  return (
    <group
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredWire(data);
      }}
      onPointerOut={() => {
        setHoveredWire(null);
      }}
    >
      <Tube args={[curve, 48, isHovered ? wireRadius * 1.35 : wireRadius, 12, false]}>
        <meshStandardMaterial 
          ref={matRef} 
          color={isPlaying ? '#ffffff' : (isHovered ? '#38bdf8' : data.color)} 
          map={isPlaying ? texture : null}
          roughness={isUsbC ? 0.6 : 0.3} 
          metalness={isUsbC ? 0.3 : 0.1}
          emissive={isPlaying ? data.color : (isHovered ? '#0284c7' : '#000000')}
          emissiveIntensity={isPlaying ? 1 : (isHovered ? 0.6 : 0)}
        />
      </Tube>

      {/* Render 3D Molded Plugs for USB-C cables */}
      {isUsbC && (
        <>
          <UsbCPlug 
            position={p1} 
            direction={tangentStart} 
            isHovered={isHovered} 
            isActive={isPlaying || true} 
          />
          <UsbCPlug 
            position={p2} 
            direction={tangentEnd} 
            isHovered={isHovered} 
            isActive={isPlaying || true} 
          />
        </>
      )}

      {/* Render 3D DuPont Terminal Housings for breadboard / header pin connections */}
      {!isUsbC && (
        <>
          <mesh position={[p1.x, p1.y + 0.06, p1.z]} castShadow>
            <boxGeometry args={[0.06, 0.12, 0.06]} />
            <meshStandardMaterial color={isHovered ? '#38bdf8' : '#1e293b'} roughness={0.6} />
          </mesh>
          <mesh position={[p2.x, p2.y + 0.06, p2.z]} castShadow>
            <boxGeometry args={[0.06, 0.12, 0.06]} />
            <meshStandardMaterial color={isHovered ? '#38bdf8' : '#1e293b'} roughness={0.6} />
          </mesh>
        </>
      )}
    </group>
  );
}

