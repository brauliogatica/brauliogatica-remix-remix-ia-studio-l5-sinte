import { Scene } from './components/3d/Scene';
import { TooltipOverlay } from './components/ui/TooltipOverlay';
import { AgentChat } from './components/ui/AgentChat';
import { BOMPanel } from './components/ui/BOMPanel';
import { ComponentLibrary } from './components/ui/ComponentLibrary';
import { Oscilloscope } from './components/ui/Oscilloscope';
import { Workbench2DMap } from './components/Workbench2DMap';
import { ActionHistoryTree } from './components/ui/ActionHistoryTree';
import { Ne555ControlPanel } from './features/inspector/Ne555ControlPanel';
import { WaveshareEsp32s3Lcd169ControlPanel } from './features/inspector/WaveshareEsp32s3Lcd169ControlPanel';
import { MotorolaEdge40ControlPanel } from './features/inspector/MotorolaEdge40ControlPanel';
import { useStore } from './store';
import { detectAllCollisions } from './utils/layoutManager';
import { checkUsbCLink } from './utils/usbCConnection';
import { 
  Zap, 
  CircuitBoard, 
  Activity, 
  Undo2, 
  Redo2, 
  Eye, 
  Box, 
  Copy, 
  Trash2, 
  X,
  Layers,
  Cable,
  GitBranch,
  Maximize2,
  ShieldCheck
} from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';

export default function App() {
  const activePin = useStore(state => state.activePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const components = useStore(state => state.components);
  const wires = useStore(state => state.wires);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const duplicateComponent = useStore(state => state.duplicateComponent);
  const removeComponent = useStore(state => state.removeComponent);
  const cameraPreset = useStore(state => state.cameraPreset);
  const setCameraPreset = useStore(state => state.setCameraPreset);
  const fitAllInCamera = useStore(state => state.fitAllInCamera);
  const runSanitizationProtocol = useStore(state => state.runSanitizationProtocol);
  const actionTree = useStore(state => state.actionTree);
  const undo = useStore(state => state.undo);
  const redo = useStore(state => state.redo);
  const connectUsbCLink = useStore(state => state.connectUsbCLink);
  const disconnectUsbCLink = useStore(state => state.disconnectUsbCLink);
  const historyIndex = useStore(state => state.historyIndex);
  const historyLength = useStore(state => state.history.length);
  const canUndo = historyIndex > 0;
  const canRedo = historyIndex >= 0 && historyIndex < historyLength - 1;

  const [is2DMapOpen, setIs2DMapOpen] = useState(false);
  const [isActionTreeOpen, setIsActionTreeOpen] = useState(false);
  const collisions = useMemo(() => detectAllCollisions(components), [components]);

  const hasWaveshare = components.some(c => c.type === 'waveshare_esp32_display');
  const hasMotorola = components.some(c => c.type === 'motorola_edge40');
  const usbCLink = useMemo(() => checkUsbCLink(components, wires), [components, wires]);
  const selectedComponent = components.find(c => c.id === selectedComponentId);
  const [pcbMode, setPcbMode] = useState(false);

  // Global Keyboard shortcuts for Undo (Ctrl+Z) and Redo (Ctrl+Y or Ctrl+Shift+Z)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if (e.key === 'Escape') {
        if (activePin) clearActivePin();
        if (selectedComponentId) setSelectedComponentId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, activePin, selectedComponentId, clearActivePin, setSelectedComponentId]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-neutral-950 font-sans selection:bg-emerald-500/30">
      {/* Top Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex h-14 items-center justify-between border-b border-neutral-800 bg-neutral-950/80 px-6 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Zap className="h-4 w-4" />
            </div>
            <h1 className="text-sm font-semibold tracking-widest text-neutral-100">
              PROTOBOARD <span className="text-emerald-400">SIMULATOR</span> <span className="text-neutral-500 text-xs">v2.0</span>
            </h1>
          </div>

          {/* Undo / Redo ("Atrás" y "Adelante") */}
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5">
            <button
              onClick={undo}
              disabled={!canUndo}
              title="Atrás (Deshacer) - Ctrl+Z"
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-colors ${canUndo ? 'text-neutral-200 hover:bg-neutral-800 hover:text-emerald-400' : 'text-neutral-600 cursor-not-allowed'}`}
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Atrás</span>
            </button>
            <div className="h-4 w-px bg-neutral-800" />
            <button
              onClick={redo}
              disabled={!canRedo}
              title="Adelante (Rehacer) - Ctrl+Y"
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded transition-colors ${canRedo ? 'text-neutral-200 hover:bg-neutral-800 hover:text-emerald-400' : 'text-neutral-600 cursor-not-allowed'}`}
            >
              <span>Adelante</span>
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Action History Tree Trigger */}
          <button
            id="btn-open-action-tree"
            onClick={() => setIsActionTreeOpen(!isActionTreeOpen)}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg border transition-colors ${
              isActionTreeOpen
                ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 font-semibold shadow-[0_0_12px_rgba(99,102,241,0.2)]'
                : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:border-neutral-700'
            }`}
            title="Abrir Árbol de Acciones y Navegación de Estados"
          >
            <GitBranch className="h-3.5 w-3.5 text-indigo-400" />
            <span>Árbol Acciones</span>
            <span className="px-1.5 py-0.2 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-mono">
              {actionTree.length}
            </span>
          </button>
        </div>

        {/* Center / Right controls */}
        <div className="flex items-center gap-3 text-xs font-medium text-neutral-400">
          {/* Camera Presets & Fit All */}
          <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg p-0.5">
            <button
              onClick={() => {
                setPcbMode(false);
                setCameraPreset('top');
              }}
              title="Vista Superior / Cenital (Mirar desde arriba)"
              className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded transition-colors ${cameraPreset === 'top' && !pcbMode ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-neutral-300 hover:bg-neutral-800'}`}
            >
              <Eye className="h-3.5 w-3.5" />
              Superior
            </button>
            <button
              onClick={() => {
                setPcbMode(false);
                setCameraPreset('perspective');
              }}
              title="Vista Perspectiva 3D Libre"
              className={`flex items-center gap-1.5 px-3 py-1 text-xs rounded transition-colors ${cameraPreset === 'perspective' && !pcbMode ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-neutral-300 hover:bg-neutral-800'}`}
            >
              <Box className="h-3.5 w-3.5" />
              3D
            </button>
            <button
              onClick={() => {
                setPcbMode(false);
                fitAllInCamera();
              }}
              title="Enfocar todo el conjunto de objetos en el lienzo"
              className="flex items-center gap-1.5 px-3 py-1 text-xs rounded text-sky-300 hover:bg-neutral-800 font-medium transition-colors"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Enfocar Todo
            </button>
          </div>

          {/* 2D Radar & Collision Map Button */}
          <button
            id="btn-toggle-2d-radar"
            onClick={() => setIs2DMapOpen(!is2DMapOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-colors ${
              is2DMapOpen
                ? 'bg-indigo-600/30 border-indigo-500/60 text-indigo-300 font-semibold shadow-[0_0_12px_rgba(99,102,241,0.2)]'
                : collisions.length > 0
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 animate-pulse'
                : 'bg-neutral-800/50 border-neutral-700/50 hover:bg-neutral-800 text-neutral-300'
            }`}
            title="Abrir mapa 2D interactivo del banco de trabajo y control de colisiones"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Mapa 2D</span>
            {collisions.length > 0 ? (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                {collisions.length}
              </span>
            ) : (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                OK
              </span>
            )}
          </button>

          {/* Protocol Sanitizer Button */}
          <button
            id="btn-run-sanitizer-header"
            onClick={() => {
              runSanitizationProtocol();
              fitAllInCamera();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-teal-500/40 bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 text-xs transition-colors font-medium"
            title="Ejecutar protocolo de sanitización, verificación de bus y auto-centrado"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Sanar & Alinear</span>
          </button>

          {/* USB-C Direct Interconnect (Motorola Edge 40 <-> Waveshare ESP32-S3) */}
          {hasMotorola && hasWaveshare && (
            <button
              id="btn-toggle-usbc-link"
              onClick={() => {
                if (usbCLink.isConnected) {
                  disconnectUsbCLink();
                } else {
                  connectUsbCLink();
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs transition-all ${
                usbCLink.isConnected
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 font-medium shadow-[0_0_14px_rgba(16,185,129,0.25)]'
                  : 'bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/30 animate-pulse font-semibold'
              }`}
              title={
                usbCLink.isConnected
                  ? 'Cable USB-C a USB-C normado (CBL-USB-C-TO-C-PD-1M) conectado. Click para desconectar.'
                  : 'Conectar Celular Motorola Edge 40 con Waveshare ESP32-S3 mediante Cable USB-C'
              }
            >
              <Cable className="h-3.5 w-3.5" />
              <span>{usbCLink.isConnected ? 'USB-C Conectado' : 'Conectar USB-C'}</span>
              <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                usbCLink.isConnected ? 'bg-emerald-500/30 text-emerald-200' : 'bg-amber-600 text-white'
              }`}>
                {usbCLink.isConnected ? 'PD+CDC' : 'PEND'}
              </span>
            </button>
          )}

          {/* PCB View */}
          <button 
            onClick={() => setPcbMode(!pcbMode)}
            className={`flex items-center gap-2 rounded-md px-3 py-1.5 transition-colors border ${pcbMode ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-neutral-800/50 border-neutral-700/50 hover:bg-neutral-800'}`}
          >
            <CircuitBoard className="h-4 w-4" />
            {pcbMode ? 'Vista PCB (Gerber)' : 'Pistas PCB'}
          </button>
        </div>
      </header>

      {/* 3D Workspace */}
      <Scene pcbMode={pcbMode} />

      {/* Interactive 2D Map & Collision Radar */}
      <Workbench2DMap 
        isOpen={is2DMapOpen} 
        onClose={() => setIs2DMapOpen(false)} 
        onOpenActionTree={() => {
          setIs2DMapOpen(false);
          setIsActionTreeOpen(true);
        }}
      />

      {/* Action History Tree Drawer */}
      <ActionHistoryTree 
        isOpen={isActionTreeOpen} 
        onClose={() => setIsActionTreeOpen(false)} 
      />

      {/* Floating Action Bar for Selected Component */}
      {selectedComponent && !pcbMode && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 rounded-xl border border-sky-500/40 bg-neutral-900/90 px-4 py-2 text-xs text-neutral-200 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 pr-3 border-r border-neutral-700">
            <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="font-semibold text-sky-300">{selectedComponent.metadata?.name || selectedComponent.type}</span>
            <span className="text-[10px] text-neutral-400 font-mono">({selectedComponent.id.substring(0, 8)})</span>
          </div>

          {/* Quick duplicate button */}
          <button
            onClick={() => duplicateComponent(selectedComponent.id)}
            className="flex items-center gap-1.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 px-3 py-1.5 rounded-lg transition-colors font-medium"
            title="Duplicar componente (Crea una copia funcional independiente)"
          >
            <Copy className="h-3.5 w-3.5" />
            Duplicar
          </button>

          {/* Quick USB-C Link for Motorola / Waveshare ESP32 */}
          {(selectedComponent.type === 'motorola_edge40' || selectedComponent.type === 'waveshare_esp32_display') && hasMotorola && hasWaveshare && (
            <button
              onClick={() => {
                if (usbCLink.isConnected) {
                  disconnectUsbCLink();
                } else {
                  connectUsbCLink();
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors font-medium ${
                usbCLink.isConnected
                  ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border-amber-500/40'
              }`}
              title={usbCLink.isConnected ? 'Desconectar cable USB-C' : 'Conectar cable USB-C normado'}
            >
              <Cable className="h-3.5 w-3.5" />
              {usbCLink.isConnected ? 'USB-C Conectado' : 'Conectar USB-C'}
            </button>
          )}

          {/* Delete component button */}
          <button
            onClick={() => removeComponent(selectedComponent.id)}
            className="flex items-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 px-3 py-1.5 rounded-lg transition-colors font-medium"
            title="Eliminar este componente"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Eliminar
          </button>

          {/* Deselect button */}
          <button
            onClick={() => setSelectedComponentId(null)}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 ml-1 transition-colors"
            title="Deseleccionar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Panels */}
      {!pcbMode && (
        <>
          <BOMPanel />
          <ComponentLibrary />
          <AgentChat />
          <Oscilloscope />
          <Ne555ControlPanel />
          {hasWaveshare && <WaveshareEsp32s3Lcd169ControlPanel />}
          {hasMotorola && <MotorolaEdge40ControlPanel />}
        </>
      )}
      
      {/* Tooltip HUD */}
      {!pcbMode && <TooltipOverlay />}

      {/* Routing Mode Indicator */}
      {activePin && !pcbMode && (
        <div className="absolute bottom-6 right-1/2 translate-x-1/2 z-50 flex items-center gap-3 rounded-full border border-emerald-500/30 bg-emerald-500/10 py-2.5 pl-5 pr-3 text-sm text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.15)] backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-300">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
          </span>
          Ruteo Topológico Activo: Seleccione pin de destino...
          <button 
            onClick={clearActivePin}
            className="ml-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium hover:bg-emerald-500/30 hover:text-emerald-300 transition-colors"
          >
            Esc
          </button>
        </div>
      )}

      {/* Instructions Overlay */}
      {!selectedComponent && (
        <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 text-center text-[10px] uppercase tracking-wider text-neutral-400 font-medium bg-neutral-900/70 border border-neutral-800/80 px-4 py-1.5 rounded-full backdrop-blur-md">
          {pcbMode ? 'Modo PCB: Vista de pistas generadas' : 'Click en componente para seleccionar/mover/duplicar • Click en pines plateados para cablear'}
        </div>
      )}
    </div>
  );
}
