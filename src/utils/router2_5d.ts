import * as THREE from 'three';
import { ComponentDef, WireDef } from '../store';
import { getComponentBoundingBox2D, BoundingBox2D } from './layoutManager';

/**
 * Standard Protoboard & Electronic Dimensions
 * 1 workbench unit = 10mm (1.0cm).
 * Standard Breadboard / DIP Pitch = 2.54mm = 0.254 units (0.1 inch).
 */
export const PITCH_MM = 2.54;
export const PITCH_UNITS = 0.254; // Standard 0.1" pitch in world units

export interface RoutingLayerDef {
  id: 'L0' | 'L1' | 'L2' | 'L3';
  name: string;
  elevation: number; // Y height in 3D world units
  description: string;
  color: string;
}

export const ROUTING_LAYERS: Record<string, RoutingLayerDef> = {
  L0: {
    id: 'L0',
    name: 'Capa 0: Superficie / PCB',
    elevation: 0.05,
    description: 'Pistas directas de cobre, pads y soldaduras sobre PCB',
    color: '#059669' // Emerald
  },
  L1: {
    id: 'L1',
    name: 'Capa 1: Jumpers Cortos',
    elevation: 0.32,
    description: 'Cables DuPont cortos, puentes de protoboard y componentes discretos',
    color: '#3b82f6' // Blue
  },
  L2: {
    id: 'L2',
    name: 'Capa 2: Buses & Arneses',
    elevation: 0.70,
    description: 'Arneses de cables, bus cinta 12 vías SH1.0, líneas I2C/SPI inter-placa',
    color: '#f59e0b' // Amber
  },
  L3: {
    id: 'L3',
    name: 'Capa 3: Troncal Elevado',
    elevation: 1.35,
    description: 'Cables USB-C PD de alta potencia, puentes elevados y troncales principales',
    color: '#8b5cf6' // Purple
  }
};

/**
 * Snaps a 2D world coordinate to the standard 2.54mm (0.254 units) pitch grid.
 */
export function snapToStandardGrid(x: number, z: number, pitch = PITCH_UNITS): [number, number] {
  const snappedX = Math.round(x / pitch) * pitch;
  const snappedZ = Math.round(z / pitch) * pitch;
  return [
    Math.round(snappedX * 10000) / 10000,
    Math.round(snappedZ * 10000) / 10000
  ];
}

export interface RouteResult {
  layer: 'L0' | 'L1' | 'L2' | 'L3';
  layerDef: RoutingLayerDef;
  points: THREE.Vector3[];
  curve: THREE.Curve<THREE.Vector3>;
  tangentStart: THREE.Vector3;
  tangentEnd: THREE.Vector3;
  totalLength: number;
  canvas2DPoints: { x: number; z: number }[];
  isCollisionFree: boolean;
}

/**
 * Line-segment intersection test with a 2D axis-aligned bounding box.
 */
function lineIntersectsBox2D(
  p1: { x: number; z: number },
  p2: { x: number; z: number },
  box: BoundingBox2D,
  margin = 0.2
): boolean {
  const minX = box.minX - margin;
  const maxX = box.maxX + margin;
  const minZ = box.minZ - margin;
  const maxZ = box.maxZ + margin;

  // Check if either endpoint is strictly inside box
  if (p1.x >= minX && p1.x <= maxX && p1.z >= minZ && p1.z <= maxZ) return true;
  if (p2.x >= minX && p2.x <= maxX && p2.z >= minZ && p2.z <= maxZ) return true;

  // Parametric line clipping test (Liang-Barsky)
  let t0 = 0.0;
  let t1 = 1.0;
  const dx = p2.x - p1.x;
  const dz = p2.z - p1.z;

  const p = [-dx, dx, -dz, dz];
  const q = [p1.x - minX, maxX - p1.x, p1.z - minZ, maxZ - p1.z];

  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

/**
 * Computes a smooth 2.5D multi-layer, obstacle-avoiding routing path for a wire.
 */
export function routeWire2_5D(
  wire: WireDef,
  components: ComponentDef[],
  options: { pcbMode?: boolean } = {}
): RouteResult | null {
  const startComp = components.find(c => c.id === wire.startComponentId);
  const endComp = components.find(c => c.id === wire.endComponentId);
  if (!startComp || !endComp) return null;

  const startPin = startComp.pins.find(p => p.id === wire.startPinId);
  const endPin = endComp.pins.find(p => p.id === wire.endPinId);
  if (!startPin || !endPin) return null;

  const p1 = new THREE.Vector3(...startPin.position).add(new THREE.Vector3(...startComp.position));
  const p2 = new THREE.Vector3(...endPin.position).add(new THREE.Vector3(...endComp.position));

  const isUsbC = wire.cableSpec?.cableType === 'usb_c' || wire.netName?.includes('USB_C');
  const isRibbonBus = wire.cableSpec?.cableId === 'CBL-SH10-12P-EXP-HARNESS-20CM' || 
    wire.netName?.includes('BUS') || 
    (startComp.type === 'waveshare_esp32_display' && endComp.type === 'breadboard') || 
    (endComp.type === 'waveshare_esp32_display' && startComp.type === 'breadboard');
  const dist2D = Math.hypot(p2.x - p1.x, p2.z - p1.z);

  // PCB Mode (Flat 2D layer 0)
  if (options.pcbMode) {
    const layerDef = ROUTING_LAYERS.L0;
    const y = layerDef.elevation;
    const pt1 = new THREE.Vector3(p1.x, y, p1.z);
    const pt2 = new THREE.Vector3(p2.x, y, p2.z);
    
    // Orthogonal Manhattan 90° PCB bend
    const midX = p1.x;
    const midZ = p2.z;
    const ptMid = new THREE.Vector3(midX, y, midZ);
    const pts = [pt1, ptMid, pt2];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.1);

    return {
      layer: 'L0',
      layerDef,
      points: pts,
      curve,
      tangentStart: new THREE.Vector3(0, 0, midZ > p1.z ? 1 : -1),
      tangentEnd: new THREE.Vector3(p2.x > midX ? 1 : -1, 0, 0),
      totalLength: dist2D,
      canvas2DPoints: [{ x: p1.x, z: p1.z }, { x: midX, z: midZ }, { x: p2.x, z: p2.z }],
      isCollisionFree: true
    };
  }

  // --- 1. Ribbon Bus Harness (ESP32-S3 12-Channel Header to Breadboard) ---
  if (isRibbonBus) {
    const layerDef = ROUTING_LAYERS.L2;
    const baseElevation = layerDef.elevation;

    // Determine channel index (1 to 12) from pin ID
    let channelIdx = 0;
    const matchStart = wire.startPinId.match(/pin-(\d+)/);
    const matchEnd = wire.endPinId.match(/pin-(\d+)/);
    if (matchStart) channelIdx = parseInt(matchStart[1], 10) - 1;
    else if (matchEnd) channelIdx = parseInt(matchEnd[1], 10) - 1;
    else channelIdx = Math.abs(Math.round((p1.x + 0.825) / 0.15)) % 12;

    // Micro-elevation staggering to avoid co-planar Z-fighting
    const staggeredY = baseElevation + (channelIdx % 4) * 0.025;

    const deltaZ = p2.z - p1.z;
    const dirZ = deltaZ >= 0 ? 1 : -1;
    const spanZ = Math.abs(deltaZ);

    // Waypoints for smooth physical arch from connector to breadboard
    const ptStart = p1.clone();
    const ptExit = new THREE.Vector3(p1.x, p1.y + 0.08, p1.z + 0.16 * dirZ);
    const ptMid1 = new THREE.Vector3(p1.x + (p2.x - p1.x) * 0.35, staggeredY, p1.z + spanZ * 0.35 * dirZ);
    const ptMid2 = new THREE.Vector3(p1.x + (p2.x - p1.x) * 0.70, staggeredY, p1.z + spanZ * 0.70 * dirZ);
    const ptEntry = new THREE.Vector3(p2.x, p2.y + 0.16, p2.z - 0.08 * dirZ);
    const ptEnd = p2.clone();

    const pts = [ptStart, ptExit, ptMid1, ptMid2, ptEntry, ptEnd];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.25);

    return {
      layer: 'L2',
      layerDef,
      points: pts,
      curve,
      tangentStart: new THREE.Vector3(0, 0.4, 0.9 * dirZ).normalize(),
      tangentEnd: new THREE.Vector3(0, -0.7, 0.7 * dirZ).normalize(),
      totalLength: curve.getLength(),
      canvas2DPoints: pts.map(p => ({ x: p.x, z: p.z })),
      isCollisionFree: true
    };
  }

  // --- 2. High-Clearance USB-C 100W PD Cable (Motorola Edge 40 <-> ESP32-S3) ---
  if (isUsbC) {
    const layerDef = ROUTING_LAYERS.L3;
    const baseElevation = layerDef.elevation;
    const archPeak = baseElevation + Math.min(dist2D * 0.04, 0.65);

    const isStartMoto = startComp.type === 'motorola_edge40';
    const dir1 = isStartMoto ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    const dir2 = isStartMoto ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);

    const ptStart = p1.clone();
    const ptBoot1 = p1.clone().add(dir1.clone().multiplyScalar(0.7));
    
    // Midpoint arch in Layer 3 routed gracefully behind/above the workbench
    const mid2D = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    mid2D.y = archPeak;
    mid2D.z = Math.min(p1.z, p2.z) - 2.2; // Graceful high arch over back perimeter

    const ptBoot2 = p2.clone().add(dir2.clone().multiplyScalar(0.7));
    const ptEnd = p2.clone();

    const pts = [ptStart, ptBoot1, mid2D, ptBoot2, ptEnd];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.4);

    return {
      layer: 'L3',
      layerDef,
      points: pts,
      curve,
      tangentStart: dir1,
      tangentEnd: dir2.clone().negate(),
      totalLength: curve.getLength(),
      canvas2DPoints: pts.map(p => ({ x: p.x, z: p.z })),
      isCollisionFree: true
    };
  }

  // --- 3. Standard Jumpers / DuPont Wires (Layer 1 or Layer 2) ---
  // Detect obstacles along the path
  const obstacles = components.filter(c => 
    c.id !== wire.startComponentId && 
    c.id !== wire.endComponentId &&
    ['chip', 'oled', 'waveshare_esp32_display', 'motorola_edge40', 'power'].includes(c.type)
  );

  let hasCollision = false;
  for (const obs of obstacles) {
    const box = getComponentBoundingBox2D(obs);
    if (lineIntersectsBox2D({ x: p1.x, z: p1.z }, { x: p2.x, z: p2.z }, box, 0.2)) {
      hasCollision = true;
      break;
    }
  }

  // Select Layer: If collision detected or inter-breadboard long jumper -> promote to L2 (Bus/Overhead)
  const targetLayer: 'L1' | 'L2' = hasCollision || dist2D > 6.5 ? 'L2' : 'L1';
  const layerDef = ROUTING_LAYERS[targetLayer];
  const archHeight = layerDef.elevation + Math.min(dist2D * 0.07, 0.35);

  const ptStart = p1.clone();
  const ptLift1 = new THREE.Vector3(p1.x, p1.y + 0.18, p1.z);
  
  // Calculate mid-arch or orthogonal channel
  const midX = (p1.x + p2.x) / 2;
  const midZ = (p1.z + p2.z) / 2;
  const ptMid = new THREE.Vector3(midX, archHeight, midZ);
  
  const ptLift2 = new THREE.Vector3(p2.x, p2.y + 0.18, p2.z);
  const ptEnd = p2.clone();

  const pts = [ptStart, ptLift1, ptMid, ptLift2, ptEnd];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.25);

  return {
    layer: targetLayer,
    layerDef,
    points: pts,
    curve,
    tangentStart: new THREE.Vector3(0, 1, 0),
    tangentEnd: new THREE.Vector3(0, -1, 0),
    totalLength: curve.getLength(),
    canvas2DPoints: pts.map(p => ({ x: p.x, z: p.z })),
    isCollisionFree: !hasCollision
  };
}
