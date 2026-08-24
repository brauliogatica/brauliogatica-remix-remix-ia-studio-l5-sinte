import { useStore } from '../../store';
import { ShieldCheck, Tag, ExternalLink, Activity, Info } from 'lucide-react';

export function TooltipOverlay() {
  const hoveredComponent = useStore((state) => state.hoveredComponent);
  const hoveredWire = useStore((state) => state.hoveredWire);
  const components = useStore((state) => state.components);

  // 1. Tooltip para Cable Normado
  if (hoveredWire) {
    const spec = hoveredWire.cableSpec;
    const startComp = components.find(c => c.id === hoveredWire.startComponentId);
    const endComp = components.find(c => c.id === hoveredWire.endComponentId);
    const startPin = startComp?.pins.find(p => p.id === hoveredWire.startPinId);
    const endPin = endComp?.pins.find(p => p.id === hoveredWire.endPinId);

    return (
      <div className="pointer-events-auto absolute bottom-8 left-8 z-50 flex w-96 flex-col rounded-xl border border-sky-500/30 bg-neutral-900/95 p-4 text-sm text-neutral-200 shadow-2xl backdrop-blur-md transition-all">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2 mb-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-sky-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Cable Estándar Normado
            </span>
          </div>
          {spec && (
            <span className="rounded bg-sky-950/80 px-2 py-0.5 text-[10px] font-mono text-sky-300 border border-sky-800/60">
              {spec.normativeCode}
            </span>
          )}
        </div>

        <h3 className="mb-1 text-sm font-semibold text-white">
          {spec ? spec.standardName : 'Cable de Conexión Estándar'}
        </h3>
        <p className="mb-2.5 text-xs text-neutral-400 leading-relaxed">
          {spec ? spec.description : 'Interconexión modular certificada sin soldaduras destructivas.'}
        </p>

        {/* Endpoints de conexión */}
        <div className="mb-3 rounded-lg bg-neutral-950/60 p-2 text-xs border border-neutral-800/80 space-y-1">
          <div className="flex justify-between items-center text-neutral-400">
            <span>Origen:</span>
            <span className="font-mono text-neutral-200">{startComp?.metadata.name || 'Dispositivo A'} ({startPin?.name || 'Pin A'})</span>
          </div>
          <div className="flex justify-between items-center text-neutral-400">
            <span>Destino:</span>
            <span className="font-mono text-neutral-200">{endComp?.metadata.name || 'Dispositivo B'} ({endPin?.name || 'Pin B'})</span>
          </div>
          {spec && (
            <div className="flex justify-between items-center text-neutral-400 pt-1 border-t border-neutral-800">
              <span>Calibre / Paso:</span>
              <span className="font-mono text-sky-400">{spec.gaugeAWG} | Paso {spec.pitchMm}mm</span>
            </div>
          )}
        </div>

        {/* Especificación de Compra y Proveedor */}
        <div className="flex items-center justify-between border-t border-neutral-800 pt-2.5">
          <div className="flex flex-col">
            <span className="text-[10px] text-neutral-500 uppercase tracking-wider">Costo Comercial Normado</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono font-bold text-emerald-400">
                ${(spec?.estimatedPriceUSD || 0.15).toFixed(2)} USD
              </span>
              <span className="text-[11px] font-mono text-neutral-400">
                (~${spec?.estimatedPriceCLP || 150} CLP)
              </span>
            </div>
          </div>

          {spec?.buyUrl && (
            <a 
              href={spec.buyUrl} 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-sky-600/20 px-3 py-1.5 text-xs font-medium text-sky-300 border border-sky-500/30 transition-colors hover:bg-sky-600/30 hover:text-white"
            >
              <span>Comprar Cable</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    );
  }

  // 2. Tooltip para Componentes
  if (hoveredComponent) {
    return (
      <div className="pointer-events-none absolute bottom-8 left-8 z-50 flex w-80 flex-col rounded-xl border border-neutral-700/50 bg-neutral-900/90 p-4 text-sm text-neutral-200 shadow-2xl backdrop-blur-md transition-opacity">
        <h3 className="mb-1 text-base font-medium text-white">{hoveredComponent.metadata.name}</h3>
        <p className="mb-3 text-xs text-neutral-400 leading-relaxed">{hoveredComponent.metadata.description}</p>
        
        <div className="flex items-center justify-between border-t border-neutral-700/50 pt-3">
          <span className="font-mono font-medium text-emerald-400">${hoveredComponent.metadata.price.toFixed(2)} USD</span>
          {hoveredComponent.metadata.url && (
            <a 
              href={hoveredComponent.metadata.url} 
              target="_blank" 
              rel="noreferrer"
              className="pointer-events-auto rounded-md bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-400 transition-colors hover:bg-blue-500/20"
            >
              AliExpress ↗
            </a>
          )}
        </div>
      </div>
    );
  }

  return null;
}
