import { useEffect, useState } from 'react';
import {
  Bot,
  Boxes,
  CircuitBoard,
  ClipboardList,
  Copy,
  Gauge,
  GitBranch,
  Layers3,
  Map,
  Maximize2,
  Music2,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Wrench,
  X
} from 'lucide-react';
import { useStore } from '../../store';
import { BOMPanel } from './BOMPanel';
import { ComponentLibrary } from './ComponentLibrary';
import { AgentChat } from './AgentChat';
import { Oscilloscope } from './Oscilloscope';
import { DrumMachinePanel } from './DrumMachinePanel';
import { Ne555ControlPanel } from '../../features/inspector/Ne555ControlPanel';
import { WaveshareEsp32s3Lcd169ControlPanel } from '../../features/inspector/WaveshareEsp32s3Lcd169ControlPanel';
import { MotorolaEdge40ControlPanel } from '../../features/inspector/MotorolaEdge40ControlPanel';

type TabId = 'circuit' | 'drum' | 'inspector' | 'library' | 'bom' | 'scope' | 'agent';

const TABS: Array<{ id: TabId; label: string; icon: typeof CircuitBoard }> = [
  { id: 'circuit', label: 'Circuito', icon: CircuitBoard },
  { id: 'drum', label: 'Batería', icon: Music2 },
  { id: 'inspector', label: 'Inspector', icon: Wrench },
  { id: 'library', label: 'Biblioteca', icon: Boxes },
  { id: 'bom', label: 'BOM', icon: ClipboardList },
  { id: 'scope', label: 'Señal', icon: Gauge },
  { id: 'agent', label: 'Asistente', icon: Bot }
];

interface WorkspaceSidebarProps {
  onOpenMap: () => void;
  onOpenHistory: () => void;
}

export function WorkspaceSidebar({ onOpenMap, onOpenHistory }: WorkspaceSidebarProps) {
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const [activeTab, setActiveTab] = useState<TabId>('circuit');
  const [isOpen, setIsOpen] = useState(true);

  // Selecting an object in 3D exposes its controls instead of creating another overlay.
  useEffect(() => {
    if (selectedComponentId) {
      setActiveTab('inspector');
      setIsOpen(true);
    }
  }, [selectedComponentId]);

  const selectTab = (tab: TabId) => {
    if (tab === activeTab) setIsOpen(open => !open);
    else {
      setActiveTab(tab);
      setIsOpen(true);
    }
  };

  const activeLabel = TABS.find(tab => tab.id === activeTab)?.label ?? 'Panel';

  return (
    <aside className="absolute right-4 top-16 bottom-4 z-40 flex max-w-[calc(100vw-1rem)] items-start gap-0 pointer-events-none">
      {isOpen && (
        <section className="pointer-events-auto flex h-full w-[min(430px,calc(100vw-5.75rem))] flex-col overflow-hidden rounded-l-2xl border border-neutral-700/80 bg-neutral-950/95 shadow-2xl backdrop-blur-xl">
          <header className="flex shrink-0 items-center justify-between border-b border-neutral-800 bg-neutral-900/90 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <Layers3 className="h-4 w-4 text-emerald-400" />
              <div className="min-w-0">
                <h2 className="truncate text-xs font-bold uppercase tracking-wider text-neutral-100">{activeLabel}</h2>
                <p className="text-[10px] text-neutral-500">Panel contextual · una sola barra lateral</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md p-1.5 text-neutral-500 transition-colors hover:bg-neutral-800 hover:text-neutral-200"
              aria-label="Colapsar barra lateral"
              title="Colapsar barra lateral"
            >
              <PanelRightClose className="h-4 w-4" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {activeTab === 'circuit' && <CircuitPanel onOpenMap={onOpenMap} onOpenHistory={onOpenHistory} />}
            {activeTab === 'drum' && <DrumPanel />}
            {activeTab === 'inspector' && <InspectorPanel />}
            {activeTab === 'library' && <ComponentLibrary embedded />}
            {activeTab === 'bom' && <BOMPanel embedded />}
            {activeTab === 'scope' && <Oscilloscope embedded />}
            {activeTab === 'agent' && <AgentChat embedded />}
          </div>
        </section>
      )}

      <nav className="pointer-events-auto flex h-auto max-h-full w-12 flex-col overflow-y-auto rounded-r-2xl border border-neutral-700/80 bg-neutral-950/95 p-1.5 shadow-2xl backdrop-blur-xl">
        <button
          type="button"
          onClick={() => setIsOpen(open => !open)}
          className="mb-1 flex h-9 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-emerald-300"
          aria-label={isOpen ? 'Colapsar barra lateral' : 'Abrir barra lateral'}
          title={isOpen ? 'Colapsar barra lateral' : 'Abrir barra lateral'}
        >
          {isOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
        </button>
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = isOpen && tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              title={tab.label}
              aria-label={tab.label}
              className={`mb-1 flex h-9 items-center justify-center rounded-lg transition-colors ${isActive ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40' : 'text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200'}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

function CircuitPanel({ onOpenMap, onOpenHistory }: WorkspaceSidebarProps) {
  const components = useStore(state => state.components);
  const wires = useStore(state => state.wires);
  const resetCircuitToDefault = useStore(state => state.resetCircuitToDefault);
  const fitAllInCamera = useStore(state => state.fitAllInCamera);
  const runSanitizationProtocol = useStore(state => state.runSanitizationProtocol);

  const restore = () => {
    resetCircuitToDefault();
    fitAllInCamera();
  };

  return (
    <div className="space-y-3 text-neutral-200">
      <div className="grid grid-cols-2 gap-2">
        <Metric label="Componentes" value={components.length} />
        <Metric label="Cables" value={wires.length} />
      </div>
      <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3 text-xs leading-relaxed text-sky-100/80">
        <strong className="block text-sky-300">Montaje canónico: batería electrónica</strong>
        Tres protoboards, reloj NE555, contador, decodificador, matriz de 16 pasos, cuatro voces y salida de audio.
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ActionButton icon={RotateCcw} label="Restaurar batería" onClick={restore} tone="emerald" />
        <ActionButton icon={Maximize2} label="Enfocar todo" onClick={fitAllInCamera} tone="sky" />
        <ActionButton icon={ShieldCheck} label="Sanar y alinear" onClick={() => { runSanitizationProtocol(); fitAllInCamera(); }} tone="teal" />
        <ActionButton icon={Map} label="Mapa 2D" onClick={onOpenMap} tone="indigo" />
        <ActionButton icon={GitBranch} label="Árbol de acciones" onClick={onOpenHistory} tone="violet" />
      </div>
    </div>
  );
}

function DrumPanel() {
  const resetCircuitToDefault = useStore(state => state.resetCircuitToDefault);
  const fitAllInCamera = useStore(state => state.fitAllInCamera);
  return <DrumMachinePanel onRestore={() => { resetCircuitToDefault(); fitAllInCamera(); }} />;
}

function InspectorPanel() {
  const components = useStore(state => state.components);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const duplicateComponent = useStore(state => state.duplicateComponent);
  const removeComponent = useStore(state => state.removeComponent);
  const selected = components.find(component => component.id === selectedComponentId);

  if (!selected) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-700 p-5 text-center text-xs leading-relaxed text-neutral-500">
        Selecciona un componente en el lienzo 3D. Esta pestaña se abre automáticamente con su información, pines y controles.
      </div>
    );
  }

  return (
    <div className="space-y-3 text-neutral-200">
      <div className="rounded-xl border border-sky-500/30 bg-sky-500/5 p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-sky-100">{selected.metadata.name}</h3>
            <p className="mt-1 break-all font-mono text-[10px] text-neutral-500">{selected.id}</p>
          </div>
          <button type="button" onClick={() => setSelectedComponentId(null)} className="rounded p-1 text-neutral-500 hover:bg-neutral-800 hover:text-neutral-200" aria-label="Deseleccionar"><X className="h-4 w-4" /></button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[10px]">
          <Metric label="Pines" value={selected.pins.length} />
          <Metric label="Tipo" value={selected.type} />
        </div>
        <div className="mt-3 flex gap-2">
          <button type="button" onClick={() => duplicateComponent(selected.id)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2 py-2 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/20"><Copy className="h-3.5 w-3.5" />Duplicar</button>
          <button type="button" onClick={() => removeComponent(selected.id)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-2 py-2 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20"><Trash2 className="h-3.5 w-3.5" />Eliminar</button>
        </div>
      </div>

      {selected.type === 'waveshare_esp32_display' && <WaveshareEsp32s3Lcd169ControlPanel embedded instanceId={selected.id} />}
      {selected.type === 'motorola_edge40' && <MotorolaEdge40ControlPanel embedded instanceId={selected.id} />}
      {(selected.metadata.name.includes('NE555') || selected.metadata.role === 'pot_tempo') && <Ne555ControlPanel embedded />}

      <details className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
        <summary className="cursor-pointer text-xs font-semibold text-neutral-300">Pines y conexiones</summary>
        <div className="mt-3 space-y-1.5">
          {selected.pins.map(pin => <div key={pin.id} className="flex items-center justify-between gap-2 rounded bg-neutral-900 px-2 py-1.5 font-mono text-[10px] text-neutral-400"><span className="truncate">{pin.name}</span><span className="text-neutral-600">{pin.type || 'signal'}</span></div>)}
        </div>
      </details>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-lg border border-neutral-800 bg-neutral-900/80 px-2.5 py-2"><p className="truncate text-[9px] uppercase tracking-wider text-neutral-500">{label}</p><p className="mt-0.5 truncate font-mono text-xs font-bold text-neutral-200">{value}</p></div>;
}

function ActionButton({ icon: Icon, label, onClick, tone }: { icon: typeof CircuitBoard; label: string; onClick: () => void; tone: 'emerald' | 'sky' | 'teal' | 'indigo' | 'violet' }) {
  const tones = {
    emerald: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20',
    sky: 'border-sky-500/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20',
    teal: 'border-teal-500/40 bg-teal-500/10 text-teal-200 hover:bg-teal-500/20',
    indigo: 'border-indigo-500/40 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20',
    violet: 'border-violet-500/40 bg-violet-500/10 text-violet-200 hover:bg-violet-500/20'
  };
  return <button type="button" onClick={onClick} className={`flex min-h-12 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[10px] font-semibold transition-colors ${tones[tone]}`}><Icon className="h-3.5 w-3.5" />{label}</button>;
}
