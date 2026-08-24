import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useStore, ComponentDef } from '../store';
import { getComponentFootprint, detectAllCollisions, CollisionPair } from '../utils/layoutManager';
import { 
  Maximize2, 
  Minimize2, 
  Sparkles, 
  Copy, 
  Check, 
  RotateCcw, 
  ShieldAlert, 
  ShieldCheck, 
  Grid, 
  Move, 
  Layers,
  GitBranch,
  Cable,
  X,
  Eye,
  Sliders
} from 'lucide-react';
import { routeWire2_5D, ROUTING_LAYERS, PITCH_UNITS, snapToStandardGrid } from '../utils/router2_5d';

interface Workbench2DMapProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenActionTree?: () => void;
}

export function Workbench2DMap({ isOpen, onClose, onOpenActionTree }: Workbench2DMapProps) {
  const components = useStore((state) => state.components);
  const wires = useStore((state) => state.wires);
  const selectedComponentId = useStore((state) => state.selectedComponentId);
  const setSelectedComponentId = useStore((state) => state.setSelectedComponentId);
  const setComponentPosition2D = useStore((state) => state.setComponentPosition2D);
  const updateComponentPosition = useStore((state) => state.updateComponentPosition);
  const resolveCollisions = useStore((state) => state.resolveCollisions);
  const runSanitizationProtocol = useStore((state) => state.runSanitizationProtocol);
  const resetCircuitToDefault = useStore((state) => state.resetCircuitToDefault);
  const exportLayoutSnippet = useStore((state) => state.exportLayoutSnippet);
  const fitAllInCamera = useStore((state) => state.fitAllInCamera);
  const actionTree = useStore((state) => state.actionTree);

  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState(15); // pixels per world unit
  const [selectedLayerFilter, setSelectedLayerFilter] = useState<'ALL' | 'L0' | 'L1' | 'L2' | 'L3'>('ALL');
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; z: number }>({ x: 0, z: 0 });

  const containerRef = useRef<HTMLDivElement>(null);

  // Compute collisions
  const collisions = useMemo<CollisionPair[]>(() => {
    return detectAllCollisions(components);
  }, [components]);

  const collidingIds = useMemo(() => {
    const ids = new Set<string>();
    for (const c of collisions) {
      ids.add(c.idA);
      ids.add(c.idB);
    }
    return ids;
  }, [collisions]);

  // Center of the 2D canvas in pixels
  const canvasWidth = 600;
  const canvasHeight = 420;
  const originPxX = canvasWidth / 2;
  const originPxY = canvasHeight / 2;

  // Convert 3D world (X, Z) to 2D canvas (pxX, pxY)
  const worldToCanvas = (wx: number, wz: number) => ({
    x: originPxX + wx * zoom,
    y: originPxY + wz * zoom,
  });

  // Convert 2D canvas (pxX, pxY) to 3D world (wx, wz)
  const canvasToWorld = (cx: number, cy: number) => ({
    x: (cx - originPxX) / zoom,
    z: (cy - originPxY) / zoom,
  });

  // 2.5D Wire Route Calculations
  const calculatedRoutes = useMemo(() => {
    return wires.map(w => {
      const route = routeWire2_5D(w, components);
      return {
        wire: w,
        route
      };
    });
  }, [wires, components]);

  // Mouse drag handlers on 2D map
  const handlePointerDown = (e: React.PointerEvent, comp: ComponentDef) => {
    e.stopPropagation();
    setSelectedComponentId(comp.id);
    setDraggedId(comp.id);

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clickCanvasX = e.clientX - rect.left;
    const clickCanvasY = e.clientY - rect.top;
    const worldClick = canvasToWorld(clickCanvasX, clickCanvasY);

    setDragOffset({
      x: worldClick.x - comp.position[0],
      z: worldClick.z - comp.position[2],
    });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggedId || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clickCanvasX = e.clientX - rect.left;
    const clickCanvasY = e.clientY - rect.top;
    const worldPos = canvasToWorld(clickCanvasX, clickCanvasY);

    let newX = worldPos.x - dragOffset.x;
    let newZ = worldPos.z - dragOffset.z;

    if (snapEnabled) {
      const [sx, sz] = snapToStandardGrid(newX, newZ, PITCH_UNITS);
      newX = sx;
      newZ = sz;
    }

    setComponentPosition2D(draggedId, newX, newZ);
  };

  const handlePointerUp = () => {
    if (draggedId) {
      const comp = components.find((c) => c.id === draggedId);
      if (comp) {
        updateComponentPosition(draggedId, comp.position);
      }
      setDraggedId(null);
    }
  };

  const handleCopyCode = () => {
    const code = exportLayoutSnippet();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Find ESP32 and bb_esp32_bus for ribbon bus render
  const esp32 = components.find(c => c.type === 'waveshare_esp32_display');
  const bbEsp32 = components.find(c => c.id === 'bb_esp32_bus');
  const moto = components.find(c => c.type === 'motorola_edge40');

  // Find 12 bus wires
  const busWires = useMemo(() => {
    if (!esp32 || !bbEsp32) return [];
    return wires.filter(w => 
      (w.startComponentId === esp32.id && w.endComponentId === bbEsp32.id) ||
      (w.startComponentId === bbEsp32.id && w.endComponentId === esp32.id)
    );
  }, [wires, esp32, bbEsp32]);

  if (!isOpen) return null;

  return (
    <div 
      id="workbench-2d-radar-modal"
      className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-zinc-950/95 backdrop-blur-md border-l border-zinc-800 shadow-2xl flex flex-col font-sans text-zinc-100 animate-in slide-in-from-right duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center gap-2.5">
          <div className={`p-1.5 rounded-lg ${collisions.length > 0 ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>
            {collisions.length > 0 ? <ShieldAlert className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-zinc-100 flex items-center gap-2">
              Sistema 2.5D de Ruteo & Mapa del Banco
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-mono">
                Paso 2.54mm
              </span>
              {busWires.length === 12 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 font-mono">
                  Bus 12-Vías OK
                </span>
              )}
            </h2>
            <p className="text-xs text-zinc-400">
              {collisions.length > 0 
                ? `⚠️ ${collisions.length} solapamiento(s) detectado(s)`
                : '✓ Topología espacial 2.5D multicapa sin colisiones'
              }
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onOpenActionTree && (
            <button
              onClick={onOpenActionTree}
              className="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-medium flex items-center gap-1.5 transition-colors"
              title="Abrir Árbol de Acciones y Estados"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Árbol ({actionTree.length})</span>
            </button>
          )}

          <button
            id="btn-close-2d-map"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
            title="Cerrar Radar 2D"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collision Alert Banner */}
      {collisions.length > 0 && (
        <div className="px-5 py-2.5 bg-rose-950/40 border-b border-rose-900/50 flex items-center justify-between gap-3 text-xs text-rose-300">
          <div className="flex items-center gap-2 truncate">
            <span className="inline-block w-2 h-2 rounded-full bg-rose-500 animate-pulse flex-shrink-0" />
            <span className="truncate">
              Colisión: <strong>{collisions[0].nameA}</strong> y <strong>{collisions[0].nameB}</strong>
            </span>
          </div>
          <button
            id="btn-quick-resolve-collisions"
            onClick={() => resolveCollisions()}
            className="flex-shrink-0 px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-semibold flex items-center gap-1 shadow transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Separar Ahora
          </button>
        </div>
      )}

      {/* 2.5D Layer Selector & Toolbar */}
      <div className="px-5 py-2.5 bg-zinc-900/40 border-b border-zinc-800/80 flex items-center justify-between gap-3 text-xs flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="text-zinc-400 flex items-center gap-1 font-medium mr-1">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            Capa 2.5D:
          </span>
          {(['ALL', 'L0', 'L1', 'L2', 'L3'] as const).map((layerKey) => {
            const isSel = selectedLayerFilter === layerKey;
            const label = layerKey === 'ALL' ? 'Todas' : layerKey === 'L0' ? 'L0 (PCB)' : layerKey === 'L1' ? 'L1 (Jumpers)' : layerKey === 'L2' ? 'L2 (Bus)' : 'L3 (USB-C)';
            const colorClass = layerKey === 'L0' ? 'text-emerald-400' : layerKey === 'L1' ? 'text-blue-400' : layerKey === 'L2' ? 'text-amber-400' : layerKey === 'L3' ? 'text-purple-400' : 'text-zinc-200';
            
            return (
              <button
                key={layerKey}
                onClick={() => setSelectedLayerFilter(layerKey)}
                className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${isSel ? 'bg-zinc-700 text-white font-bold shadow-sm' : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-400'}`}
              >
                <span className={colorClass}>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSnapEnabled(!snapEnabled)}
            className={`px-2 py-1 rounded text-[11px] font-mono border flex items-center gap-1 transition-colors ${snapEnabled ? 'bg-indigo-950/60 border-indigo-500/50 text-indigo-300' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}
            title="Ajuste Magnético al Paso Estándar de Protoboard (2.54mm)"
          >
            <Grid className="w-3 h-3" />
            Snap 2.54mm: {snapEnabled ? 'ON' : 'OFF'}
          </button>

          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded px-2 py-0.5 text-[11px] font-mono text-zinc-400">
            <span>Zoom: {zoom}px</span>
            <button onClick={() => setZoom(z => Math.max(8, z - 2))} className="px-1 hover:text-white">-</button>
            <button onClick={() => setZoom(15)} className="px-1 hover:text-white font-bold">1:1</button>
            <button onClick={() => setZoom(z => Math.min(26, z + 2))} className="px-1 hover:text-white">+</button>
          </div>
        </div>
      </div>

      {/* Main 2D Canvas Area */}
      <div className="flex-1 p-4 flex flex-col min-h-0 bg-zinc-950">
        {/* 2D Interactive SVG Viewport */}
        <div 
          ref={containerRef}
          id="workbench-2d-canvas"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative flex-1 rounded-xl border border-zinc-800 bg-[#09090b] overflow-hidden select-none cursor-crosshair shadow-inner"
          style={{ minHeight: '360px' }}
        >
          {/* Coordinates Grid, Standard Protoboard Pitch (2.54mm = 0.254u) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              {/* Pitch = 0.254 * zoom */}
              <pattern 
                id="grid-protoboard-pitch" 
                width={PITCH_UNITS * zoom} 
                height={PITCH_UNITS * zoom} 
                patternUnits="userSpaceOnUse" 
                x={originPxX} 
                y={originPxY}
              >
                <circle cx={PITCH_UNITS * zoom / 2} cy={PITCH_UNITS * zoom / 2} r="0.6" fill="#3f3f46" opacity="0.45" />
              </pattern>
              
              <pattern 
                id="grid-pattern-large" 
                width={PITCH_UNITS * 10 * zoom} 
                height={PITCH_UNITS * 10 * zoom} 
                patternUnits="userSpaceOnUse" 
                x={originPxX} 
                y={originPxY}
              >
                <path d={`M ${PITCH_UNITS * 10 * zoom} 0 L 0 0 0 ${PITCH_UNITS * 10 * zoom}`} fill="none" stroke="#27272a" strokeWidth="0.8" opacity="0.7" />
              </pattern>
            </defs>

            <rect width="100%" height="100%" fill="url(#grid-protoboard-pitch)" />
            <rect width="100%" height="100%" fill="url(#grid-pattern-large)" />

            {/* Main World Axis X and Z */}
            <line x1={0} y1={originPxY} x2="100%" y2={originPxY} stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
            <line x1={originPxX} y1={0} x2={originPxX} y2="100%" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" opacity="0.5" />
            <text x={originPxX + 6} y={originPxY - 6} fill="#71717a" fontSize="10" fontFamily="monospace">0,0</text>
            <text x="96%" y={originPxY - 6} fill="#71717a" fontSize="9" fontFamily="monospace" textAnchor="end">+X</text>
            <text x={originPxX + 6} y={16} fill="#71717a" fontSize="9" fontFamily="monospace">-Z</text>

            {/* Render 2.5D Routed Wire Polyline Paths */}
            {calculatedRoutes.map(({ wire, route }, idx) => {
              if (!route) return null;
              if (selectedLayerFilter !== 'ALL' && route.layer !== selectedLayerFilter) {
                return null;
              }

              const pathData = route.canvas2DPoints.reduce((acc, pt, i) => {
                const cPos = worldToCanvas(pt.x, pt.z);
                return `${acc} ${i === 0 ? 'M' : 'L'} ${cPos.x.toFixed(1)} ${cPos.y.toFixed(1)}`;
              }, '');

              const isUsbC = route.layer === 'L3';
              const isBus = route.layer === 'L2';
              const strokeColor = wire.color || route.layerDef.color;

              return (
                <g key={`route-wire-${wire.id || idx}`} opacity={selectedLayerFilter === 'ALL' || selectedLayerFilter === route.layer ? 0.9 : 0.2}>
                  {/* Glow underlay for selected layer */}
                  <path
                    d={pathData}
                    fill="none"
                    stroke={route.layerDef.color}
                    strokeWidth={isUsbC ? 4 : isBus ? 3 : 2}
                    opacity="0.25"
                  />
                  {/* Main Wire Conductor */}
                  <path
                    d={pathData}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isUsbC ? 2.5 : isBus ? 2 : 1.5}
                    strokeDasharray={isUsbC ? '4 2' : undefined}
                  />
                  {/* Route terminal dots */}
                  {route.canvas2DPoints.length > 0 && (() => {
                    const startP = worldToCanvas(route.canvas2DPoints[0].x, route.canvas2DPoints[0].z);
                    const endP = worldToCanvas(route.canvas2DPoints[route.canvas2DPoints.length - 1].x, route.canvas2DPoints[route.canvas2DPoints.length - 1].z);
                    return (
                      <>
                        <circle cx={startP.x} cy={startP.y} r="2.5" fill={strokeColor} />
                        <circle cx={endP.x} cy={endP.y} r="2.5" fill={strokeColor} />
                      </>
                    );
                  })()}
                </g>
              );
            })}
          </svg>

          {/* Render 2D Component Footprints */}
          {components.map((comp) => {
            const fp = getComponentFootprint(comp.type, comp.metadata);
            const posPx = worldToCanvas(comp.position[0], comp.position[2]);
            const widthPx = fp.width * zoom;
            const heightPx = fp.length * zoom;
            const isSelected = selectedComponentId === comp.id;
            const isColliding = collidingIds.has(comp.id);
            const isBreadboard = comp.type === 'breadboard' || comp.type === 'mini_breadboard_170';
            const isPhone = comp.type === 'motorola_edge40';
            const isDisplay = comp.type === 'waveshare_esp32_display';

            let bgColor = 'bg-zinc-800/80 border-zinc-700 text-zinc-300';
            if (isBreadboard) {
              bgColor = 'bg-zinc-900/95 border-zinc-600 text-zinc-200';
            } else if (isPhone) {
              bgColor = 'bg-sky-950/90 border-sky-500 text-sky-200';
            } else if (isDisplay) {
              bgColor = 'bg-amber-950/90 border-amber-500 text-amber-200';
            }

            if (isColliding) {
              bgColor = 'bg-rose-950/90 border-rose-500 text-rose-200 ring-2 ring-rose-500/50 animate-pulse';
            } else if (isSelected) {
              bgColor += ' ring-2 ring-cyan-400 shadow-lg';
            }

            return (
              <div
                key={comp.id}
                id={`2d-item-${comp.id}`}
                onPointerDown={(e) => handlePointerDown(e, comp)}
                style={{
                  position: 'absolute',
                  left: `${posPx.x - widthPx / 2}px`,
                  top: `${posPx.y - heightPx / 2}px`,
                  width: `${widthPx}px`,
                  height: `${heightPx}px`,
                  touchAction: 'none',
                }}
                className={`rounded border flex flex-col items-center justify-center p-1 cursor-grab active:cursor-grabbing transition-shadow transition-transform ${bgColor}`}
              >
                {/* Breadboard Visual Tie-Points Pattern */}
                {isBreadboard && (
                  <div className="absolute inset-1 border border-dashed border-zinc-700/60 rounded pointer-events-none flex flex-col justify-between py-1">
                    <div className="h-0.5 bg-rose-500/40 w-full" />
                    <div className="h-0.5 bg-blue-500/40 w-full" />
                  </div>
                )}

                {/* Smartphone Screen Indicator */}
                {isPhone && (
                  <div className="absolute inset-1.5 border border-sky-400/50 rounded-lg bg-sky-900/30 flex items-center justify-center pointer-events-none">
                    <span className="text-[9px] font-mono text-sky-300 font-bold">OLED 144Hz</span>
                  </div>
                )}

                {/* Waveshare Display Indicator */}
                {isDisplay && (
                  <div className="absolute inset-1.5 border border-amber-400/50 rounded bg-amber-900/30 flex items-center justify-center pointer-events-none">
                    <span className="text-[8px] font-mono text-amber-300 font-bold">IPS 1.69" (ESP32)</span>
                  </div>
                )}

                <span className="text-[10px] font-medium text-center truncate w-full px-1 z-10 leading-tight">
                  {comp.metadata?.name || comp.type}
                </span>
                <span className="text-[8px] font-mono opacity-60 z-10">
                  [{comp.position[0].toFixed(1)}, {comp.position[2].toFixed(1)}]
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Component Inspection & Quick Repositioning */}
      {selectedComponentId && (() => {
        const sel = components.find(c => c.id === selectedComponentId);
        if (!sel) return null;
        const fp = getComponentFootprint(sel.type, sel.metadata);
        const hasColl = collidingIds.has(sel.id);

        return (
          <div className="px-5 py-3 bg-zinc-900/80 border-t border-zinc-800 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-zinc-100">{sel.metadata?.name || sel.type}</span>
                {hasColl && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30 font-semibold">
                    Colisión Activa
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 font-mono">
                Pos: X={sel.position[0].toFixed(2)} | Z={sel.position[2].toFixed(2)} | Dim: {fp.width}×{fp.length}u
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setComponentPosition2D(sel.id, sel.position[0] - PITCH_UNITS * 4, sel.position[2])}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded border border-zinc-700 font-mono"
                title="Mover Izquierda (1.0u)"
              >
                ← X-
              </button>
              <button
                onClick={() => setComponentPosition2D(sel.id, sel.position[0] + PITCH_UNITS * 4, sel.position[2])}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded border border-zinc-700 font-mono"
                title="Mover Derecha (1.0u)"
              >
                X+ →
              </button>
              <button
                onClick={() => setComponentPosition2D(sel.id, sel.position[0], sel.position[2] - PITCH_UNITS * 4)}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded border border-zinc-700 font-mono"
                title="Mover Arriba (1.0u)"
              >
                ↑ Z-
              </button>
              <button
                onClick={() => setComponentPosition2D(sel.id, sel.position[0], sel.position[2] + PITCH_UNITS * 4)}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-xs rounded border border-zinc-700 font-mono"
                title="Mover Abajo (1.0u)"
              >
                Z+ ↓
              </button>
            </div>
          </div>
        );
      })()}

      {/* Bottom Tool Actions */}
      <div className="p-4 border-t border-zinc-800 bg-zinc-900/90 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            id="btn-protocol-sanitization"
            onClick={() => {
              runSanitizationProtocol();
              fitAllInCamera();
            }}
            className="px-3 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow transition-colors"
            title="Ejecutar protocolo riguroso de posicionamiento y comprobación de bus"
          >
            <ShieldCheck className="w-4 h-4" />
            Sanar & Alinear
          </button>

          <button
            id="btn-auto-resolve-collisions"
            onClick={() => resolveCollisions()}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow transition-colors"
            title="Despejar superposiciones espaciales automáticamente"
          >
            <Sparkles className="w-4 h-4" />
            Despejar Colisiones
          </button>

          <button
            id="btn-reset-clean-layout"
            onClick={() => resetCircuitToDefault()}
            className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-zinc-700 transition-colors"
            title="Restablecer disposición canónica de 3 protoboards y ESP32"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Por Defecto
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-fit-all-workbench"
            onClick={fitAllInCamera}
            className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-sky-400 rounded-lg text-xs font-medium border border-zinc-700 transition-colors"
          >
            Enfocar Todo
          </button>

          <button
            id="btn-export-layout-code"
            onClick={handleCopyCode}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
            {copied ? '¡Copiado!' : 'Exportar JSON'}
          </button>
        </div>
      </div>
    </div>
  );
}
