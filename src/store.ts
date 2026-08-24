import { create } from 'zustand';
import { StandardCableSpec, resolveStandardCable } from './catalog/cables/standardCables';
import { findCleanSpawnPosition, detectAllCollisions, autoResolveCollisions } from './utils/layoutManager';
import { connectMotorolaToEsp32UsbC, checkUsbCLink } from './utils/usbCConnection';
import { createWaveshareEsp32s3Lcd169Instance } from './catalog/waveshareEsp32s3Lcd169/definition';
import { createMotorolaEdge40Instance } from './catalog/motorolaEdge40/definition';
import { validateAndSanitizeCircuit, ValidationReport } from './utils/componentIntegrationProtocol';
import { build555Circuit } from './circuit';
import { v4 as uuidv4 } from 'uuid';

export const EMPTY_STATE: Record<string, any> = Object.freeze({});

export interface PinDef { id: string; position: [number, number, number]; name: string; voltage?: number; type?: string; }
export interface ComponentDef {
  id: string; type: 'chip' | 'breadboard' | 'power' | 'instrument' | 'led' | 'button' | 'toggle' | 'diode' | 'resistor' | 'capacitor' | 'potentiometer' | 'speaker' | 'fpga_board' | 'oled' | 'luckfox_pico_plus' | 'tang_nano_4k' | 'allwinner_v851s' | 'walnutpi_picow' | 'milkv_duo_256m' | 'm5stack_asr_ci1302' | 'ebaz4206_shield' | 'cs42448_audio_codec' | 'ebaz4205_fpga' | 'ch446q_matrix' | 'mx29lv640_flash' | 'dac904_module' | 'lab_workbench' | 'kamasa_dt830b' | 'kmta1_analog' | 'arduino_uno_r3' | 'l293d_shield' | 'pro_mini_cnc' | 'waveshare_esp32_display' | 'motorola_edge40' | 'mini_breadboard_170';
  position: [number, number, number]; pins: PinDef[];
  metadata: { name: string; price: number; url?: string; description?: string; rowSpacing?: number; cols?: number; color?: string; value?: string; role?: string; step?: number; ch?: number; variantId?: string; };
}
export interface WireDef {
  id: string; startComponentId: string; startPinId: string;
  endComponentId: string; endPinId: string; color: string;
  cableSpec?: StandardCableSpec;
  netName?: string;
  signalType?: string; // 'power' | 'ground' | 'i2c' | 'uart' | 'spi' | 'ethernet' | 'gpio' | 'audio_i2s'
}

export interface HistorySnapshot {
  components: ComponentDef[];
  wires: WireDef[];
}

export interface ActionHistoryItem {
  id: string;
  timestamp: number;
  title: string;
  description: string;
  type: 'add' | 'remove' | 'move' | 'wire' | 'bus' | 'align' | 'reset' | 'generic';
  snapshot: HistorySnapshot;
}

// v14 deliberately starts from the complete drum-machine topology. The prior
// partial scene remains under v13 as a browser-local backup instead of masking
// the restored circuit.
const STORAGE_KEY = 'protoboard_simulator_state_v14_drum';

export function persistToStorage(components: ComponentDef[], wires: WireDef[], simState?: Record<string, any>, actionTree?: ActionHistoryItem[]) {
  try {
    const payload = {
      version: 7,
      components,
      wires,
      simulationState: simState || {},
      actionTree: actionTree || [],
      timestamp: Date.now()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.warn('Could not save circuit to localStorage:', err);
  }
}

export function loadSavedCircuitState(): { components: ComponentDef[]; wires: WireDef[]; simulationState: Record<string, any>; actionTree: ActionHistoryItem[] } | null {
  try {
    let saved = localStorage.getItem(STORAGE_KEY);
    // Removed fallbacks to forcefully restore the initial default 555 circuit
    if (!saved) return null;

    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed.components) && parsed.components.length > 0 && Array.isArray(parsed.wires)) {
      // Run rigorous validation & sanitization protocol to heal any old or mispositioned elements
      const sanitized = validateAndSanitizeCircuit(parsed.components, parsed.wires);

      const actionTree: ActionHistoryItem[] = Array.isArray(parsed.actionTree) && parsed.actionTree.length > 0
        ? parsed.actionTree
        : [{
            id: uuidv4(),
            timestamp: Date.now(),
            title: 'Circuito Cargado y Sanado',
            description: `Restaurados ${sanitized.components.length} componentes y ${sanitized.wires.length} conexiones validadas.`,
            type: 'align',
            snapshot: { components: sanitized.components, wires: sanitized.wires }
          }];

      persistToStorage(sanitized.components, sanitized.wires, parsed.simulationState, actionTree);

      return {
        components: sanitized.components,
        wires: sanitized.wires,
        simulationState: parsed.simulationState || {},
        actionTree
      };
    }
  } catch (err) {
    console.warn('Could not load saved circuit from localStorage:', err);
  }
  return null;
}

interface SimulatorState {
  components: ComponentDef[];
  wires: WireDef[];
  history: HistorySnapshot[];
  historyIndex: number;
  actionTree: ActionHistoryItem[];
  fitAllTrigger: number;
  activePin: { componentId: string; pinId: string; position: any } | null;
  hoveredComponent: ComponentDef | null;
  hoveredWire: WireDef | null;
  hoveredPin: string | null;
  selectedComponentId: string | null;
  cameraPreset: 'perspective' | 'top' | 'front' | 'side' | 'reset' | 'fit_all' | null;
  totalBomCost: number;
  simulationState: Record<string, any>;
  initialized: boolean;
  isInteracting: boolean;
  
  // Actions
  addComponent: (c: ComponentDef) => void;
  updateComponentPosition: (id: string, pos: [number, number, number]) => void;
  setComponentPosition2D: (id: string, x: number, z: number) => void;
  moveComponentRelative: (id: string, deltaX: number, deltaZ: number) => void;
  duplicateComponent: (id: string) => void;
  removeComponent: (id: string) => void;
  addWire: (w: Omit<WireDef, 'id'>) => void;
  removeWire: (id: string) => void;
  undo: () => void;
  redo: () => void;
  jumpToAction: (index: number) => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  resetCircuitToDefault: () => void;
  runSanitizationProtocol: () => ValidationReport;
  fitAllInCamera: () => void;
  resolveCollisions: () => void;
  connectUsbCLink: () => void;
  disconnectUsbCLink: () => void;
  exportLayoutSnippet: () => string;
  
  setActivePin: (cId: string, pId: string, pos: any) => void;
  clearActivePin: () => void;
  setSelectedComponentId: (id: string | null) => void;
  setCameraPreset: (preset: 'perspective' | 'top' | 'front' | 'side' | 'reset' | 'fit_all' | null) => void;
  setHoveredComponent: (c: ComponentDef | null) => void;
  setHoveredWire: (w: WireDef | null) => void;
  setHoveredPin: (p: string | null) => void;
  calculateBOM: () => void;
  interactComponent: (id: string, action: string, value: any) => void;
  setSimulationState: (updatesOrId: string | Record<string, any>, stateOrUndefined?: any) => void;
  setInitialized: (val: boolean) => void;
  setInteracting: (val: boolean) => void;
}

const MAX_HISTORY = 40;

function createSnapshot(components: ComponentDef[], wires: WireDef[]): HistorySnapshot {
  return {
    components: JSON.parse(JSON.stringify(components)),
    wires: JSON.parse(JSON.stringify(wires))
  };
}

export const useStore = create<SimulatorState>((set, get) => ({
  components: [],
  wires: [],
  history: [],
  historyIndex: -1,
  actionTree: [],
  fitAllTrigger: 0,
  activePin: null,
  hoveredComponent: null,
  hoveredWire: null,
  hoveredPin: null,
  selectedComponentId: null,
  cameraPreset: null,
  totalBomCost: 0,
  simulationState: {},
  initialized: false,
  isInteracting: false,

  addComponent: (c) => {
    const current = get();
    const cleanPos = findCleanSpawnPosition(c.type, current.components, c.position);
    const adjustedComp: ComponentDef = { ...c, position: cleanPos };

    const newComponents = [...current.components, adjustedComp];
    const snapshot = createSnapshot(newComponents, current.wires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: `Agregado: ${adjustedComp.metadata?.name || adjustedComp.type}`,
      description: `Ubicado en [${cleanPos[0].toFixed(1)}, ${cleanPos[2].toFixed(1)}]`,
      type: 'add',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      components: newComponents,
      selectedComponentId: adjustedComp.id,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(newComponents, current.wires, current.simulationState, newActionTree);
  },

  duplicateComponent: (id) => {
    const current = get();
    const target = current.components.find(c => c.id === id);
    if (!target) return;

    const newId = `${target.type}-${uuidv4().slice(0, 6)}`;
    const cleanPos = findCleanSpawnPosition(target.type, current.components, [
      target.position[0] + 1.8,
      target.position[1],
      target.position[2] + 1.2
    ]);

    const newPins: PinDef[] = target.pins.map(p => ({
      ...p,
      id: `${newId}_${p.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${uuidv4().slice(0, 4)}`
    }));

    const clonedComp: ComponentDef = {
      ...JSON.parse(JSON.stringify(target)),
      id: newId,
      position: cleanPos,
      pins: newPins,
      metadata: {
        ...target.metadata,
        name: `${target.metadata.name} (Copia)`
      }
    };

    const existingSim = current.simulationState[target.id] || {};
    const newSimState = {
      ...current.simulationState,
      [newId]: { ...JSON.parse(JSON.stringify(existingSim)), app: existingSim.app || 'clock' }
    };

    const newComponents = [...current.components, clonedComp];
    const snapshot = createSnapshot(newComponents, current.wires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: `Duplicado: ${target.metadata.name}`,
      description: `Nueva instancia ${newId} posicionada en [${cleanPos[0].toFixed(1)}, ${cleanPos[2].toFixed(1)}]`,
      type: 'add',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      components: newComponents,
      selectedComponentId: newId,
      simulationState: newSimState,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(newComponents, current.wires, newSimState, newActionTree);
  },

  updateComponentPosition: (id, pos) => {
    const current = get();
    const target = current.components.find(c => c.id === id);
    if (!target) return;

    const newComponents = current.components.map(c => c.id === id ? { ...c, position: pos } : c);
    const snapshot = createSnapshot(newComponents, current.wires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: `Movido: ${target.metadata?.name || target.type}`,
      description: `Posición actualizada a [${pos[0].toFixed(1)}, ${pos[2].toFixed(1)}]`,
      type: 'move',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({ 
      components: newComponents,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    persistToStorage(newComponents, current.wires, current.simulationState, newActionTree);
  },

  setComponentPosition2D: (id, x, z) => {
    const current = get();
    const target = current.components.find(c => c.id === id);
    if (!target) return;

    const snappedX = Math.round(x * 4) / 4;
    const snappedZ = Math.round(z * 4) / 4;
    const newPos: [number, number, number] = [snappedX, target.position[1], snappedZ];

    const newComponents = current.components.map(c => c.id === id ? { ...c, position: newPos } : c);
    set({ components: newComponents });
    persistToStorage(newComponents, current.wires, current.simulationState, current.actionTree);
  },

  moveComponentRelative: (id, deltaX, deltaZ) => {
    const current = get();
    const target = current.components.find(c => c.id === id);
    if (!target) return;

    const newPos: [number, number, number] = [
      Math.round((target.position[0] + deltaX) * 100) / 100,
      target.position[1],
      Math.round((target.position[2] + deltaZ) * 100) / 100
    ];

    const newComponents = current.components.map(c => c.id === id ? { ...c, position: newPos } : c);
    const snapshot = createSnapshot(newComponents, current.wires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: `Desplazamiento: ${target.metadata?.name || target.type}`,
      description: `Delta [ΔX:${deltaX.toFixed(1)}, ΔZ:${deltaZ.toFixed(1)}]`,
      type: 'move',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      components: newComponents,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    persistToStorage(newComponents, current.wires, current.simulationState, newActionTree);
  },

  removeComponent: (id) => {
    const current = get();
    const target = current.components.find(c => c.id === id);
    const newComponents = current.components.filter(c => c.id !== id);
    const newWires = current.wires.filter(w => w.startComponentId !== id && w.endComponentId !== id);
    const snapshot = createSnapshot(newComponents, newWires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: `Eliminado: ${target?.metadata?.name || id}`,
      description: `Removidos componente y sus cables asociados.`,
      type: 'remove',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      components: newComponents,
      wires: newWires,
      selectedComponentId: current.selectedComponentId === id ? null : current.selectedComponentId,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(newComponents, newWires, current.simulationState, newActionTree);
  },

  addWire: (w) => {
    const current = get();
    const startComp = current.components.find(c => c.id === w.startComponentId);
    const endComp = current.components.find(c => c.id === w.endComponentId);
    const startPin = startComp?.pins.find(p => p.id === w.startPinId);
    const endPin = endComp?.pins.find(p => p.id === w.endPinId);
    
    const resolvedSpec = w.cableSpec || (startPin && endPin && startComp && endComp ? resolveStandardCable(
      w.signalType || startPin.type || 'gpio',
      startPin.name,
      endPin.name,
      startComp.type,
      endComp.type
    ) : undefined);

    const newWire: WireDef = { ...w, id: uuidv4(), cableSpec: resolvedSpec };
    const newWires = [...current.wires, newWire];
    const snapshot = createSnapshot(current.components, newWires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);

    const isBus = resolvedSpec?.cableId?.includes('SH10') || w.netName?.includes('BUS');
    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: isBus ? 'Bus Conectado' : 'Cable Ruteado',
      description: `${startComp?.metadata?.name || 'Pin'} (${startPin?.name}) ➔ ${endComp?.metadata?.name || 'Pin'} (${endPin?.name})`,
      type: isBus ? 'bus' : 'wire',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      wires: newWires,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(current.components, newWires, current.simulationState, newActionTree);
  },

  removeWire: (id) => {
    const current = get();
    const targetWire = current.wires.find(w => w.id === id);
    const newWires = current.wires.filter(w => w.id !== id);
    const snapshot = createSnapshot(current.components, newWires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: 'Cable Desconectado',
      description: `Eliminada conexión ${targetWire?.netName || id}`,
      type: 'remove',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      wires: newWires,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(current.components, newWires, current.simulationState, newActionTree);
  },

  undo: () => {
    const { history, historyIndex, actionTree } = get();
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const snapshot = history[prevIndex];
      set({
        components: JSON.parse(JSON.stringify(snapshot.components)),
        wires: JSON.parse(JSON.stringify(snapshot.wires)),
        historyIndex: prevIndex
      });
      get().calculateBOM();
      persistToStorage(snapshot.components, snapshot.wires, get().simulationState, actionTree);
    }
  },

  redo: () => {
    const { history, historyIndex, actionTree } = get();
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const snapshot = history[nextIndex];
      set({
        components: JSON.parse(JSON.stringify(snapshot.components)),
        wires: JSON.parse(JSON.stringify(snapshot.wires)),
        historyIndex: nextIndex
      });
      get().calculateBOM();
      persistToStorage(snapshot.components, snapshot.wires, get().simulationState, actionTree);
    }
  },

  jumpToAction: (index: number) => {
    const { history, actionTree } = get();
    if (index >= 0 && index < history.length) {
      const snapshot = history[index];
      set({
        components: JSON.parse(JSON.stringify(snapshot.components)),
        wires: JSON.parse(JSON.stringify(snapshot.wires)),
        historyIndex: index
      });
      get().calculateBOM();
      persistToStorage(snapshot.components, snapshot.wires, get().simulationState, actionTree);
    }
  },

  runSanitizationProtocol: () => {
    const current = get();
    const result = validateAndSanitizeCircuit(current.components, current.wires);
    
    const snapshot = createSnapshot(result.components, result.wires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: 'Protocolo de Sanado y Auto-Alineación',
      description: `Alineados ${result.components.length} componentes. Corregidos ${result.report.fixedOrphans} elementos flotantes y ${result.report.fixedBusWires} conductores de bus.`,
      type: 'align',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      components: result.components,
      wires: result.wires,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(result.components, result.wires, current.simulationState, newActionTree);
    return result.report;
  },

  fitAllInCamera: () => {
    set((state) => ({ 
      fitAllTrigger: state.fitAllTrigger + 1,
      cameraPreset: 'fit_all'
    }));
  },

  resetCircuitToDefault: () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    const circuit = build555Circuit();
    const initialSnapshot = createSnapshot(circuit.components, circuit.wires);
    const initialAction: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: 'Circuito Completo Canónico Inicializado',
      description: 'Cargadas 3 protoboards, Waveshare ESP32-S3 con bus de 12 vías y Motorola Edge 40 USB-C.',
      type: 'reset',
      snapshot: initialSnapshot
    };

    set({
      components: circuit.components,
      wires: circuit.wires,
      history: [initialSnapshot],
      actionTree: [initialAction],
      historyIndex: 0,
      selectedComponentId: null,
      activePin: null,
      simulationState: {},
      fitAllTrigger: get().fitAllTrigger + 1,
      cameraPreset: 'fit_all'
    });
    get().calculateBOM();
  },

  resolveCollisions: () => {
    const current = get();
    const cleanComponents = autoResolveCollisions(current.components);
    const snapshot = createSnapshot(cleanComponents, current.wires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: 'Resolución Automática de Colisiones',
      description: 'Reorganizado espaciado físico en el banco.',
      type: 'align',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      components: cleanComponents,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    persistToStorage(cleanComponents, current.wires, current.simulationState, newActionTree);
  },

  connectUsbCLink: () => {
    const current = get();
    const res = connectMotorolaToEsp32UsbC(current.components, current.wires);
    if (!res.success) return;

    const snapshot = createSnapshot(current.components, res.updatedWires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: 'Cable USB-C a USB-C Conectado',
      description: 'Enlace bidireccional Motorola Edge 40 ➔ Waveshare ESP32-S3 (CBL-USB-C-TO-C-PD-1M)',
      type: 'wire',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      wires: res.updatedWires,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(current.components, res.updatedWires, current.simulationState, newActionTree);
  },

  disconnectUsbCLink: () => {
    const current = get();
    const phone = current.components.find(c => c.type === 'motorola_edge40');
    const esp32 = current.components.find(c => c.type === 'waveshare_esp32_display');
    if (!phone || !esp32) return;

    const filteredWires = current.wires.filter(w => 
      !(w.startComponentId === phone.id && w.endComponentId === esp32.id) &&
      !(w.startComponentId === esp32.id && w.endComponentId === phone.id)
    );

    const snapshot = createSnapshot(current.components, filteredWires);
    const newHistory = current.history.slice(0, current.historyIndex + 1);
    newHistory.push(snapshot);

    const actionItem: ActionHistoryItem = {
      id: uuidv4(),
      timestamp: Date.now(),
      title: 'Cable USB-C Desconectado',
      description: 'Desconectado enlace entre smartphone y microcontrolador.',
      type: 'remove',
      snapshot
    };
    const newActionTree = current.actionTree.slice(0, current.historyIndex + 1);
    newActionTree.push(actionItem);

    set({
      wires: filteredWires,
      history: newHistory,
      actionTree: newActionTree,
      historyIndex: newHistory.length - 1
    });
    get().calculateBOM();
    persistToStorage(current.components, filteredWires, current.simulationState, newActionTree);
  },

  exportLayoutSnippet: () => {
    const { components } = get();
    const layoutMap = components.map(c => ({
      id: c.id,
      name: c.metadata?.name || c.type,
      type: c.type,
      position: c.position
    }));
    return JSON.stringify(layoutMap, null, 2);
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

  setActivePin: (cId, pId, pos) => set({ activePin: { componentId: cId, pinId: pId, position: pos } }),
  clearActivePin: () => set({ activePin: null }),
  setSelectedComponentId: (id) => set({ selectedComponentId: id }),
  setCameraPreset: (preset) => set({ cameraPreset: preset }),
  setHoveredComponent: (c) => set({ hoveredComponent: c }),
  setHoveredWire: (w) => set({ hoveredWire: w }),
  setHoveredPin: (p) => set({ hoveredPin: p }),
  calculateBOM: () => set((state) => ({ 
    totalBomCost: state.components.reduce((sum, c) => sum + c.metadata.price, 0) + 
      state.wires.reduce((sum, w) => sum + (w.cableSpec?.estimatedPriceUSD || 0.15), 0) 
  })),
  interactComponent: (id, action, value) => {
    set((state) => { const current = state.simulationState[id] || {}; return { simulationState: { ...state.simulationState, [id]: { ...current, [action]: value } } }; });
  },
  setSimulationState: (updatesOrId, stateOrUndefined) => set((state) => {
    if (typeof updatesOrId === 'string') {
      const prev = state.simulationState[updatesOrId] || {};
      return { simulationState: { ...state.simulationState, [updatesOrId]: { ...prev, ...stateOrUndefined } } };
    }
    const nextSimState = { ...state.simulationState };
    for (const [key, val] of Object.entries(updatesOrId)) {
      nextSimState[key] = { ...(nextSimState[key] || {}), ...val };
    }
    return { simulationState: nextSimState };
  }),
  setInitialized: (val) => set({ initialized: val }),
  setInteracting: (val) => set({ isInteracting: val })
}));



