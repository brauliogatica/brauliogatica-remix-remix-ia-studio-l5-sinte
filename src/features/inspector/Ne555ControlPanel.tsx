import React, { useEffect, useState } from 'react';
import { useStore, EMPTY_STATE } from '../../store';
import { audio } from '../../engine/audio/AudioEngine';
import { Ne555Astable } from '../../engine/555/555Model';
import { Play, Square, Activity } from 'lucide-react';

export function Ne555ControlPanel({ embedded = false }: { embedded?: boolean }) {
  const simState = useStore(state => state.simulationState['ne555-base-board']) || EMPTY_STATE;
  const interactComponent = useStore(state => state.interactComponent);
  const [isPlaying, setIsPlaying] = useState(false);
  const [freq, setFreq] = useState(0);

  const rv1 = simState.rv1 ?? 50;
  const rv2 = simState.rv2 ?? 50;

  useEffect(() => {
    // RV1 (0-100) maps to R1 = 1k to 101k
    const r1 = 1000 + (rv1 * 1000); 
    // R2 fixed at 10k for this base demo
    const r2 = 10000;
    // C1 fixed at 100nF for audible range
    const c = 100e-9;
    
    const model = new Ne555Astable(r1, r2, c);
    const newFreq = model.frequency;
    setFreq(newFreq);

    if (isPlaying) {
      // RV2 (0-100) maps to volume (0-1)
      const volume = rv2 / 100;
      audio.setParams(newFreq, volume);
    }
  }, [rv1, rv2, isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      audio.stop();
      setIsPlaying(false);
    } else {
      audio.start();
      setIsPlaying(true);
    }
  };

  return (
    <div className={`${embedded ? 'relative w-full' : 'absolute top-20 right-6 z-10 w-80'} rounded-lg border border-neutral-800 bg-neutral-950/90 p-4 shadow-xl backdrop-blur-md text-neutral-200 pointer-events-auto`}>
      <div className="mb-4 flex items-center gap-2 border-b border-neutral-800 pb-3">
        <Activity className="h-5 w-5 text-emerald-500" />
        <h3 className="text-sm font-semibold tracking-wide">Control NE555</h3>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-md bg-neutral-900 px-3 py-2 border border-neutral-800">
          <span className="text-xs text-neutral-400">Frecuencia:</span>
          <span className="font-mono text-sm text-emerald-400">{Math.round(freq)} Hz</span>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-neutral-400">RV1 (Tono)</span>
            <span>{Math.round(rv1)}%</span>
          </div>
          <input 
            type="range" 
            min="0" max="100" 
            value={rv1} 
            onChange={(e) => interactComponent('ne555-base-board', 'rv1', Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-neutral-400">RV2 (Volumen)</span>
            <span>{Math.round(rv2)}%</span>
          </div>
          <input 
            type="range" 
            min="0" max="100" 
            value={rv2} 
            onChange={(e) => interactComponent('ne555-base-board', 'rv2', Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
        </div>

        <button 
          onClick={togglePlay}
          className={`flex w-full items-center justify-center gap-2 rounded-md py-2 text-sm font-medium transition-colors ${
            isPlaying 
              ? 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20' 
              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
          }`}
        >
          {isPlaying ? <><Square className="h-4 w-4" /> Detener</> : <><Play className="h-4 w-4" /> Escuchar</>}
        </button>
      </div>
    </div>
  );
}
