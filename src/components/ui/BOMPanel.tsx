import { useStore } from '../../store';
import { DollarSign, Layers, Cpu, Zap, Cable, ExternalLink, ShieldCheck } from 'lucide-react';

export function BOMPanel({ embedded = false }: { embedded?: boolean }) {
  const components = useStore(state => state.components);
  const wires = useStore(state => state.wires);
  const totalBomCost = useStore(state => state.totalBomCost);

  return (
    <div className={`${embedded ? 'relative h-full w-full' : 'absolute top-20 left-6 z-40 w-80'} flex flex-col overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/90 shadow-2xl backdrop-blur-xl`}>
      <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950/70 px-4 py-3">
        <h2 className="flex items-center gap-2 text-xs font-semibold tracking-wider text-neutral-200 uppercase">
          <Layers className="h-4 w-4 text-emerald-400" />
          BOM (Lista de Materiales)
        </h2>
        <span className="text-[10px] font-mono text-neutral-400">
          {components.length} chips / {wires.length} cables
        </span>
      </div>
      
      <div className={`flex flex-col gap-1.5 overflow-y-auto p-3.5 ${embedded ? 'min-h-0 flex-1' : 'max-h-72'}`}>
        <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
          Componentes y Placas
        </div>
        {components.map((c, i) => (
          <div key={i} className="flex items-center justify-between py-1 border-b border-neutral-800/40 last:border-0">
            <div className="flex items-center gap-2 overflow-hidden">
              {c.type === 'chip' || c.type.includes('fpga') || c.type.includes('duo') ? <Cpu className="h-3 w-3 text-sky-400 flex-shrink-0" /> : <Zap className="h-3 w-3 text-amber-400 flex-shrink-0" />}
              <span className="text-xs text-neutral-300 truncate" title={c.metadata.name}>{c.metadata.name}</span>
            </div>
            <span className="text-xs font-mono text-neutral-400 flex-shrink-0">${c.metadata.price.toFixed(2)}</span>
          </div>
        ))}

        {wires.length > 0 && (
          <>
            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-400 mt-2 mb-1 flex items-center gap-1">
              <Cable className="h-3 w-3" />
              Cables y Arneses Normados (Sin Soldar)
            </div>
            {wires.map((w, idx) => {
              const spec = w.cableSpec;
              return (
                <div key={w.id || idx} className="flex items-center justify-between py-1 border-b border-neutral-800/30 text-xs">
                  <div className="flex items-center gap-1.5 overflow-hidden pr-2">
                    <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: w.color }} />
                    <span className="text-neutral-300 truncate text-[11px]" title={spec?.standardName || 'Cable DuPont 24AWG'}>
                      {spec?.standardName || 'Cable DuPont 2.54mm (24AWG UL1007)'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span className="font-mono text-neutral-400 text-[11px]">
                      ${(spec?.estimatedPriceUSD || 0.15).toFixed(2)}
                    </span>
                    {spec?.buyUrl && (
                      <a 
                        href={spec.buyUrl} 
                        target="_blank" 
                        rel="noreferrer"
                        title="Enlace de compra normada"
                        className="text-sky-400 hover:text-sky-300"
                      >
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      <div className="border-t border-neutral-800 bg-neutral-950/80 px-4 py-3 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] font-medium text-emerald-500 uppercase tracking-widest">Total Proyecto</span>
          <span className="text-[10px] text-neutral-500 font-mono">Normativa IPC/UL</span>
        </div>
        <span className="flex items-center gap-1 font-mono text-base font-bold text-emerald-400">
          <DollarSign className="h-4 w-4" />
          {totalBomCost.toFixed(2)}
        </span>
      </div>
    </div>
  );
}
