import React from 'react';
import { useStore, ActionHistoryItem } from '../../store';
import { 
  GitBranch, 
  History, 
  RotateCcw, 
  ArrowLeft, 
  ArrowRight, 
  Plus, 
  Trash2, 
  Move, 
  Cable, 
  Sparkles, 
  Layers, 
  CheckCircle2, 
  Clock, 
  X,
  ShieldCheck
} from 'lucide-react';

interface ActionHistoryTreeProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ActionHistoryTree({ isOpen, onClose }: ActionHistoryTreeProps) {
  const actionTree = useStore((state) => state.actionTree);
  const historyIndex = useStore((state) => state.historyIndex);
  const jumpToAction = useStore((state) => state.jumpToAction);
  const undo = useStore((state) => state.undo);
  const redo = useStore((state) => state.redo);
  const canUndo = useStore((state) => state.canUndo());
  const canRedo = useStore((state) => state.canRedo());
  const runSanitizationProtocol = useStore((state) => state.runSanitizationProtocol);
  const fitAllInCamera = useStore((state) => state.fitAllInCamera);

  if (!isOpen) return null;

  const getActionIcon = (type: ActionHistoryItem['type']) => {
    switch (type) {
      case 'add': return <Plus className="w-3.5 h-3.5 text-emerald-400" />;
      case 'remove': return <Trash2 className="w-3.5 h-3.5 text-rose-400" />;
      case 'move': return <Move className="w-3.5 h-3.5 text-sky-400" />;
      case 'bus': return <Layers className="w-3.5 h-3.5 text-amber-400" />;
      case 'wire': return <Cable className="w-3.5 h-3.5 text-indigo-400" />;
      case 'align': return <Sparkles className="w-3.5 h-3.5 text-teal-400" />;
      case 'reset': return <RotateCcw className="w-3.5 h-3.5 text-violet-400" />;
      default: return <GitBranch className="w-3.5 h-3.5 text-zinc-400" />;
    }
  };

  const getActionBadgeColor = (type: ActionHistoryItem['type']) => {
    switch (type) {
      case 'add': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'remove': return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'move': return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
      case 'bus': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'wire': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'align': return 'bg-teal-500/10 text-teal-400 border-teal-500/30';
      case 'reset': return 'bg-violet-500/10 text-violet-400 border-violet-500/30';
      default: return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  return (
    <div 
      id="action-history-tree-drawer"
      className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-zinc-950/95 backdrop-blur-md border-l border-zinc-800 shadow-2xl flex flex-col font-sans text-zinc-100 animate-in slide-in-from-right duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-zinc-100 flex items-center gap-2">
              Árbol de Acciones y Estados
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono">
                Paso {historyIndex + 1} de {actionTree.length}
              </span>
            </h2>
            <p className="text-xs text-zinc-400">
              Navegación temporal y rollback de estados del circuito
            </p>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          title="Cerrar Árbol de Acciones"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Action Navigation Toolbar */}
      <div className="px-5 py-3 border-b border-zinc-800/80 bg-zinc-900/40 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={undo}
            disabled={!canUndo}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              canUndo 
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-zinc-700' 
                : 'bg-zinc-900/50 text-zinc-600 border-zinc-800/50 cursor-not-allowed'
            }`}
            title="Deshacer última acción (Atrás)"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Atrás</span>
          </button>
          
          <button
            onClick={redo}
            disabled={!canRedo}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              canRedo 
                ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-zinc-700' 
                : 'bg-zinc-900/50 text-zinc-600 border-zinc-800/50 cursor-not-allowed'
            }`}
            title="Rehacer acción (Adelante)"
          >
            <span>Adelante</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              runSanitizationProtocol();
              fitAllInCamera();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-medium transition-colors"
            title="Ejecutar protocolo de posicionamiento riguroso y sanado de circuito"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Sanar Circuito</span>
          </button>
        </div>
      </div>

      {/* Timeline Tree List */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {actionTree.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 text-xs">
            <History className="w-8 h-8 mx-auto mb-2 opacity-40" />
            No hay acciones registradas aún. Realiza cambios en el circuito para registrar el árbol.
          </div>
        ) : (
          <div className="relative border-l-2 border-zinc-800 ml-4 space-y-4 pl-4">
            {actionTree.map((item, index) => {
              const isCurrent = index === historyIndex;
              const isPast = index < historyIndex;
              const isFuture = index > historyIndex;

              return (
                <div 
                  key={item.id || index}
                  onClick={() => jumpToAction(index)}
                  className={`group relative p-3 rounded-xl border transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-indigo-950/40 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500/30'
                      : isFuture
                      ? 'bg-zinc-900/20 border-zinc-800/40 opacity-50 hover:opacity-80 hover:bg-zinc-900/40'
                      : 'bg-zinc-900/50 border-zinc-800/80 hover:bg-zinc-900 hover:border-zinc-700'
                  }`}
                >
                  {/* Node Circle Indicator on Timeline */}
                  <div className={`absolute -left-[23px] top-4 w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    isCurrent
                      ? 'bg-indigo-500 border-zinc-950 ring-4 ring-indigo-500/30 scale-125'
                      : isPast
                      ? 'bg-emerald-500 border-zinc-950'
                      : 'bg-zinc-800 border-zinc-700'
                  }`} />

                  {/* Action Item Content */}
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`p-1 rounded-md border text-xs ${getActionBadgeColor(item.type)}`}>
                        {getActionIcon(item.type)}
                      </span>
                      <h4 className={`text-xs font-semibold ${isCurrent ? 'text-indigo-300' : 'text-zinc-200'}`}>
                        {item.title}
                      </h4>
                    </div>

                    <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-relaxed mb-2 pl-6">
                    {item.description}
                  </p>

                  {/* Metadata Chips */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 text-[10px] text-zinc-500 pl-6">
                    <div className="flex items-center gap-2">
                      <span>{item.snapshot.components.length} componentes</span>
                      <span>•</span>
                      <span>{item.snapshot.wires.length} cables</span>
                    </div>

                    {isCurrent && (
                      <span className="flex items-center gap-1 text-indigo-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Estado Actual
                      </span>
                    )}

                    {!isCurrent && (
                      <span className="text-zinc-500 group-hover:text-zinc-300 transition-colors">
                        Click para revertir
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="px-5 py-3 border-t border-zinc-800 bg-zinc-900/40 text-[11px] text-zinc-500 flex items-center justify-between">
        <span>Ctrl+Z (Atrás) • Ctrl+Y (Adelante)</span>
        <button 
          onClick={fitAllInCamera}
          className="text-sky-400 hover:text-sky-300 transition-colors"
        >
          Enfocar Todo en Lienzo
        </button>
      </div>
    </div>
  );
}
