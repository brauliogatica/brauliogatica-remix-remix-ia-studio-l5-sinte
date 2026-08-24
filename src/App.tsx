import { useEffect, useState } from 'react';
import { Activity, Box, CircuitBoard, Eye, GitBranch, Maximize2, Redo2, Undo2, Zap } from 'lucide-react';
import { Scene } from './components/3d/Scene';
import { TooltipOverlay } from './components/ui/TooltipOverlay';
import { WorkspaceSidebar } from './components/ui/WorkspaceSidebar';
import { Workbench2DMap } from './components/Workbench2DMap';
import { ActionHistoryTree } from './components/ui/ActionHistoryTree';
import { useStore } from './store';

export default function App() {
  const activePin = useStore(state => state.activePin);
  const clearActivePin = useStore(state => state.clearActivePin);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const cameraPreset = useStore(state => state.cameraPreset);
  const setCameraPreset = useStore(state => state.setCameraPreset);
  const fitAllInCamera = useStore(state => state.fitAllInCamera);
  const undo = useStore(state => state.undo);
  const redo = useStore(state => state.redo);
  const actionTree = useStore(state => state.actionTree);
  const historyIndex = useStore(state => state.historyIndex);
  const historyLength = useStore(state => state.history.length);
  const [pcbMode, setPcbMode] = useState(false);
  const [is2DMapOpen, setIs2DMapOpen] = useState(false);
  const [isActionTreeOpen, setIsActionTreeOpen] = useState(false);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex >= 0 && historyIndex < historyLength - 1;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        event.shiftKey ? redo() : undo();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        redo();
      } else if (event.key === 'Escape') {
        if (activePin) clearActivePin();
        if (selectedComponentId) setSelectedComponentId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePin, clearActivePin, redo, selectedComponentId, setSelectedComponentId, undo]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-neutral-950 font-sans selection:bg-emerald-500/30">
      <header className="absolute inset-x-0 top-0 z-20 flex h-14 items-center justify-between border-b border-neutral-800 bg-neutral-950/90 px-4 backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
            <Zap className="h-4 w-4" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold tracking-widest text-neutral-100">PROTOBOARD <span className="text-emerald-400">SIMULATOR</span> <span className="text-xs text-neutral-500">v2.1</span></h1>
            <p className="text-[9px] uppercase tracking-wider text-neutral-500">Batería electrónica · gemelo digital L1</p>
          </div>
          <div className="flex rounded-lg border border-neutral-800 bg-neutral-900 p-0.5">
            <button type="button" onClick={undo} disabled={!canUndo} title="Deshacer (Ctrl+Z)" className={`rounded px-2 py-1 transition-colors ${canUndo ? 'text-neutral-300 hover:bg-neutral-800 hover:text-emerald-300' : 'cursor-not-allowed text-neutral-700'}`}><Undo2 className="h-3.5 w-3.5" /></button>
            <button type="button" onClick={redo} disabled={!canRedo} title="Rehacer (Ctrl+Y)" className={`rounded px-2 py-1 transition-colors ${canRedo ? 'text-neutral-300 hover:bg-neutral-800 hover:text-emerald-300' : 'cursor-not-allowed text-neutral-700'}`}><Redo2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button type="button" onClick={() => { setPcbMode(false); setCameraPreset('top'); }} title="Vista superior" className={`rounded-md p-2 transition-colors ${cameraPreset === 'top' && !pcbMode ? 'bg-sky-500/20 text-sky-300' : 'text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'}`}><Eye className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => { setPcbMode(false); setCameraPreset('perspective'); }} title="Vista 3D" className={`rounded-md p-2 transition-colors ${cameraPreset === 'perspective' && !pcbMode ? 'bg-sky-500/20 text-sky-300' : 'text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'}`}><Box className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => { setPcbMode(false); fitAllInCamera(); }} title="Enfocar todo" className="rounded-md p-2 text-sky-300 transition-colors hover:bg-neutral-800"><Maximize2 className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => setIsActionTreeOpen(true)} title="Árbol de acciones" className="hidden items-center gap-1 rounded-md px-2 py-1.5 text-indigo-300 transition-colors hover:bg-neutral-800 sm:flex"><GitBranch className="h-3.5 w-3.5" /><span className="font-mono text-[10px]">{actionTree.length}</span></button>
          <button type="button" onClick={() => setPcbMode(current => !current)} title="Alternar vista PCB" className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 transition-colors ${pcbMode ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300' : 'border-neutral-700 bg-neutral-900 text-neutral-300 hover:bg-neutral-800'}`}><CircuitBoard className="h-3.5 w-3.5" /><span className="hidden sm:inline">{pcbMode ? 'PCB' : '3D'}</span></button>
        </div>
      </header>

      <Scene pcbMode={pcbMode} />

      <Workbench2DMap
        isOpen={is2DMapOpen}
        onClose={() => setIs2DMapOpen(false)}
        onOpenActionTree={() => {
          setIs2DMapOpen(false);
          setIsActionTreeOpen(true);
        }}
      />
      <ActionHistoryTree isOpen={isActionTreeOpen} onClose={() => setIsActionTreeOpen(false)} />

      {!pcbMode && <WorkspaceSidebar onOpenMap={() => setIs2DMapOpen(true)} onOpenHistory={() => setIsActionTreeOpen(true)} />}
      {!pcbMode && <TooltipOverlay />}

      {activePin && !pcbMode && (
        <div className="absolute bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-emerald-500/30 bg-neutral-950/95 py-2 pl-4 pr-2 text-xs text-emerald-300 shadow-2xl backdrop-blur-md">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          Ruteo activo: selecciona el pin de destino
          <button type="button" onClick={clearActivePin} className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold hover:bg-emerald-500/25">ESC</button>
        </div>
      )}

      {!selectedComponentId && !pcbMode && (
        <div className="pointer-events-none absolute left-1/2 top-16 z-10 -translate-x-1/2 rounded-full border border-neutral-800 bg-neutral-950/75 px-4 py-1.5 text-center text-[10px] uppercase tracking-wider text-neutral-400 backdrop-blur-md">
          Selecciona un elemento para abrir su pestaña contextual · pulsa los pads físicos o usa la pestaña batería
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex items-center gap-1.5 text-[10px] text-neutral-600"><Activity className="h-3 w-3 text-emerald-500" />Simulación conductual activa</div>
    </div>
  );
}
