import { ComponentDef } from '../store';

export interface ComponentFootprint {
  width: number;  // Span along X axis (units)
  length: number; // Span along Z axis (units)
  buffer: number; // Safety clearance margin
}

/**
 * Returns physical bounding box dimensions (X width, Z depth) in workbench units.
 */
export function getComponentFootprint(type: string, metadata?: any): ComponentFootprint {
  switch (type) {
    case 'breadboard':
      // MB-102 830-point: 65 columns (16.51 units X) by 21 rows (5.33 units Z)
      return { width: 16.6, length: 5.5, buffer: 0.4 };

    case 'mini_breadboard_170':
      // 170-point mini protoboard: ~4.6 units X by ~3.6 units Z
      return { width: 4.6, length: 3.6, buffer: 0.3 };

    case 'motorola_edge40':
      // Smartphone frame: ~4.4 units X by ~9.2 units Z
      return { width: 4.4, length: 9.2, buffer: 0.6 };

    case 'waveshare_esp32_display':
      // Waveshare ESP32-S3 1.69" IPS Module: ~3.8 units X by ~4.8 units Z
      return { width: 3.8, length: 4.8, buffer: 0.5 };

    case 'power':
      // MB-102 Power Supply Module: ~3.4 units X by ~3.8 units Z
      return { width: 3.4, length: 3.8, buffer: 0.3 };

    case 'oled':
      // 0.96" / 1.3" I2C OLED Module: ~2.2 units X by ~2.0 units Z
      return { width: 2.2, length: 2.0, buffer: 0.3 };

    case 'potentiometer':
      // Rotary potentiometer / synth knob: ~1.2 units X by ~1.2 units Z
      return { width: 1.2, length: 1.2, buffer: 0.2 };

    case 'speaker':
      // Piezo buzzer / mini speaker: ~1.6 units X by ~1.6 units Z
      return { width: 1.6, length: 1.6, buffer: 0.3 };

    case 'chip':
    case 'fpga_board':
      // DIP ICs or dev breakout boards
      if (metadata?.cols && metadata.cols > 10) {
        return { width: metadata.cols * 0.254 + 0.4, length: 2.0, buffer: 0.2 };
      }
      return { width: 2.2, length: 1.6, buffer: 0.2 };

    case 'button':
    case 'toggle':
      return { width: 0.9, length: 0.9, buffer: 0.15 };

    case 'led':
    case 'resistor':
    case 'capacitor':
    case 'diode':
      return { width: 0.8, length: 0.8, buffer: 0.1 };

    default:
      return { width: 1.5, length: 1.5, buffer: 0.2 };
  }
}

export interface BoundingBox2D {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  centerX: number;
  centerZ: number;
  width: number;
  length: number;
}

export function getComponentBoundingBox2D(comp: ComponentDef): BoundingBox2D {
  const fp = getComponentFootprint(comp.type, comp.metadata);
  const halfW = fp.width / 2;
  const halfL = fp.length / 2;
  return {
    minX: comp.position[0] - halfW,
    maxX: comp.position[0] + halfW,
    minZ: comp.position[2] - halfL,
    maxZ: comp.position[2] + halfL,
    centerX: comp.position[0],
    centerZ: comp.position[2],
    width: fp.width,
    length: fp.length,
  };
}

/**
 * Checks if two bounding boxes intersect on the 2D plane (with optional margin).
 */
export function checkBoxesIntersect(
  boxA: BoundingBox2D,
  boxB: BoundingBox2D,
  margin = 0.15
): boolean {
  return (
    boxA.maxX + margin > boxB.minX &&
    boxA.minX - margin < boxB.maxX &&
    boxA.maxZ + margin > boxB.minZ &&
    boxA.minZ - margin < boxB.maxZ
  );
}

export interface CollisionPair {
  idA: string;
  idB: string;
  nameA: string;
  nameB: string;
  overlapX: number;
  overlapZ: number;
}

/**
 * Detects all collision pairs among existing components.
 * Note: Components mounted ON a breadboard (like LEDs, DIP chips, resistors, buttons plugged into breadboard pins)
 * are permitted to sit inside breadboard bounds, but independent modules (breadboard-to-breadboard,
 * phone-to-breadboard, phone-to-display, display-to-breadboard) must not collide.
 */
export function detectAllCollisions(components: ComponentDef[]): CollisionPair[] {
  const collisions: CollisionPair[] = [];
  const boxes = new Map<string, BoundingBox2D>();

  for (const c of components) {
    boxes.set(c.id, getComponentBoundingBox2D(c));
  }

  // Major desktop modules that should never overlap each other
  const majorTypes = new Set([
    'breadboard',
    'mini_breadboard_170',
    'motorola_edge40',
    'waveshare_esp32_display',
    'power'
  ]);

  for (let i = 0; i < components.length; i++) {
    const compA = components[i];
    const boxA = boxes.get(compA.id)!;
    const isMajorA = majorTypes.has(compA.type);

    for (let j = i + 1; j < components.length; j++) {
      const compB = components[j];
      const boxB = boxes.get(compB.id)!;
      const isMajorB = majorTypes.has(compB.type);

      // Breadboard pins contain discrete parts; only flag collisions between two major modules OR two components of the same level
      if (isMajorA && !isMajorB && compA.type === 'breadboard') {
        // Discrete component on breadboard is allowed
        continue;
      }
      if (isMajorB && !isMajorA && compB.type === 'breadboard') {
        // Discrete component on breadboard is allowed
        continue;
      }

      if (checkBoxesIntersect(boxA, boxB, 0.1)) {
        const overlapX = Math.min(boxA.maxX, boxB.maxX) - Math.max(boxA.minX, boxB.minX);
        const overlapZ = Math.min(boxA.maxZ, boxB.maxZ) - Math.max(boxA.minZ, boxB.minZ);
        collisions.push({
          idA: compA.id,
          idB: compB.id,
          nameA: compA.metadata?.name || compA.type,
          nameB: compB.metadata?.name || compB.type,
          overlapX: Math.round(overlapX * 100) / 100,
          overlapZ: Math.round(overlapZ * 100) / 100,
        });
      }
    }
  }

  return collisions;
}

/**
 * Checks if a candidate position for a given component type collides
 * with any existing components on the 2D workbench.
 */
export function isPositionOverlapping(
  type: string,
  pos: [number, number, number],
  existingComponents: ComponentDef[],
  excludeId?: string
): boolean {
  const targetFp = getComponentFootprint(type);
  const targetHalfW = targetFp.width / 2 + targetFp.buffer;
  const targetHalfL = targetFp.length / 2 + targetFp.buffer;

  const targetMinX = pos[0] - targetHalfW;
  const targetMaxX = pos[0] + targetHalfW;
  const targetMinZ = pos[2] - targetHalfL;
  const targetMaxZ = pos[2] + targetHalfL;

  const majorTypes = new Set([
    'breadboard',
    'mini_breadboard_170',
    'motorola_edge40',
    'waveshare_esp32_display',
    'power'
  ]);
  const isTargetMajor = majorTypes.has(type);

  for (const comp of existingComponents) {
    if (excludeId && comp.id === excludeId) continue;

    const isCompMajor = majorTypes.has(comp.type);
    if (!isTargetMajor && comp.type === 'breadboard') continue;
    if (isTargetMajor && !isCompMajor && type === 'breadboard') continue;

    const compFp = getComponentFootprint(comp.type, comp.metadata);
    const compHalfW = compFp.width / 2 + compFp.buffer;
    const compHalfL = compFp.length / 2 + compFp.buffer;

    const compMinX = comp.position[0] - compHalfW;
    const compMaxX = comp.position[0] + compHalfW;
    const compMinZ = comp.position[2] - compHalfL;
    const compMaxZ = comp.position[2] + compHalfL;

    if (
      targetMaxX > compMinX &&
      targetMinX < compMaxX &&
      targetMaxZ > compMinZ &&
      targetMinZ < compMaxZ
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Finds the nearest clean, non-overlapping coordinate for a new or duplicated component.
 */
export function findCleanSpawnPosition(
  type: string,
  existingComponents: ComponentDef[],
  preferredPosition?: [number, number, number]
): [number, number, number] {
  if (
    preferredPosition &&
    !isPositionOverlapping(type, preferredPosition, existingComponents)
  ) {
    return [
      Math.round(preferredPosition[0] * 4) / 4,
      preferredPosition[1],
      Math.round(preferredPosition[2] * 4) / 4
    ];
  }

  // Priority search quadrants on workbench:
  // 1. Right flank (X > 11.5)
  // 2. Left flank (X < -11.5)
  // 3. Top flank (Z < -6.5)
  // 4. Bottom flank (Z > 6.5)
  const candidateXs = [12.5, -12.5, 15.5, -15.5, 8.5, -8.5, 0];
  const candidateZs = [0.0, 3.5, -3.5, 7.5, -7.5, 10.0, -10.0];

  for (const x of candidateXs) {
    for (const z of candidateZs) {
      const candidatePos: [number, number, number] = [x, 0, z];
      if (!isPositionOverlapping(type, candidatePos, existingComponents)) {
        return candidatePos;
      }
    }
  }

  // Fallback radial spiral search
  for (let radius = 10; radius < 40; radius += 1.5) {
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
      const sx = Math.round(Math.cos(angle) * radius * 4) / 4;
      const sz = Math.round(Math.sin(angle) * radius * 4) / 4;
      const candidatePos: [number, number, number] = [sx, 0, sz];
      if (!isPositionOverlapping(type, candidatePos, existingComponents)) {
        return candidatePos;
      }
    }
  }

  return [14, 0, 0];
}

/**
 * Automatically adjusts positions of colliding major modules to separate them cleanly.
 */
export function autoResolveCollisions(components: ComponentDef[]): ComponentDef[] {
  const result = components.map(c => ({ ...c, position: [...c.position] as [number, number, number] }));
  const collisions = detectAllCollisions(result);
  if (collisions.length === 0) return result;

  for (const col of collisions) {
    const compA = result.find(c => c.id === col.idA);
    const compB = result.find(c => c.id === col.idB);
    if (!compA || !compB) continue;

    // Push the secondary or mobile device away from fixed breadboards
    let mobileComp = compB;
    let anchorComp = compA;
    if (compA.type === 'motorola_edge40' || compA.type === 'waveshare_esp32_display') {
      mobileComp = compA;
      anchorComp = compB;
    }

    const anchorBox = getComponentBoundingBox2D(anchorComp);
    const mobileFp = getComponentFootprint(mobileComp.type, mobileComp.metadata);

    // If anchor is breadboard, place phone on right flank and display on left flank
    if (mobileComp.type === 'motorola_edge40') {
      mobileComp.position = [
        Math.round((anchorBox.maxX + mobileFp.width / 2 + 1.2) * 4) / 4,
        mobileComp.position[1],
        0
      ];
    } else if (mobileComp.type === 'waveshare_esp32_display') {
      mobileComp.position = [
        Math.round((anchorBox.minX - mobileFp.width / 2 - 1.2) * 4) / 4,
        mobileComp.position[1],
        0
      ];
    } else {
      // Push along Z or X
      if (Math.abs(mobileComp.position[0] - anchorComp.position[0]) >= Math.abs(mobileComp.position[2] - anchorComp.position[2])) {
        const sign = mobileComp.position[0] >= anchorComp.position[0] ? 1 : -1;
        mobileComp.position[0] = Math.round((anchorComp.position[0] + sign * (anchorBox.width / 2 + mobileFp.width / 2 + 0.8)) * 4) / 4;
      } else {
        const sign = mobileComp.position[2] >= anchorComp.position[2] ? 1 : -1;
        mobileComp.position[2] = Math.round((anchorComp.position[2] + sign * (anchorBox.length / 2 + mobileFp.length / 2 + 0.8)) * 4) / 4;
      }
    }
  }

  return result;
}
