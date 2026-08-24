import { useStore, EMPTY_STATE } from '../../store';
import { unlockDrumAudio } from '../../simulator';
import { Disc3, Play, RotateCcw, Square, Volume2 } from 'lucide-react';

const TRACKS = [
  { name: 'KICK', color: 'rose', accent: 'bg-rose-500', active: 'border-rose-400 bg-rose-500/15 text-rose-200' },
  { name: 'SNARE', color: 'orange', accent: 'bg-orange-500', active: 'border-orange-400 bg-orange-500/15 text-orange-200' },
  { name: 'HI-HAT', color: 'amber', accent: 'bg-amber-400', active: 'border-amber-300 bg-amber-500/15 text-amber-100' },
  { name: 'SYNTH', color: 'violet', accent: 'bg-violet-500', active: 'border-violet-400 bg-violet-500/15 text-violet-200' }
];

export function DrumMachinePanel({ onRestore }: { onRestore: () => void }) {
  const components = useStore(state => state.components);
  const simulationState = useStore(state => state.simulationState);
  const interactComponent = useStore(state => state.interactComponent);
  const drum = simulationState['drum-machine'] || EMPTY_STATE;

  const getPart = (role: string, predicate?: (component: typeof components[number]) => boolean) =>
    components.find(component => component.metadata.role === role && (!predicate || predicate(component)));

  const press = (role: string, predicate?: (component: typeof components[number]) => boolean) => {
    const part = getPart(role, predicate);
    if (!part) return;
    unlockDrumAudio();
    interactComponent(part.id, 'pressed', true);
    window.setTimeout(() => interactComponent(part.id, 'pressed', false), 90);
  };

  const setPot = (role: string, rawValue: number) => {
    const pot = getPart(role);
    if (!pot) return;
    unlockDrumAudio();
    interactComponent(pot.id, 'value', rawValue / 100);
  };

  const activeTrack = Number(drum.activeTrack ?? 0);
  const bpm = Number(drum.bpm ?? 120);
  const masterVolume = Math.round(Number(drum.masterVolume ?? 0.75) * 100);
  const tracks: boolean[][] = Array.isArray(drum.tracks) ? drum.tracks : Array.from({ length: 4 }, () => Array(16).fill(false));

  return (
    <div className="space-y-4 text-neutral-200">
      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Disc3 className={`h-4 w-4 ${drum.isPlaying ? 'animate-spin text-emerald-400' : 'text-neutral-500'}`} />
            <div>
              <h3 className="text-xs font-bold tracking-wider text-neutral-100">BATERÍA ELECTRÓNICA</h3>
              <p className="text-[10px] text-neutral-500">NE555 · CD4520 · CD4514 · 16 pasos · L1 conductual</p>
            </div>
          </div>
          <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${drum.isPlaying ? 'bg-emerald-500/20 text-emerald-300' : 'bg-neutral-800 text-neutral-400'}`}>
            {drum.isPlaying ? 'RUN' : 'STOP'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => press('btn_play')}
          className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold transition-colors ${drum.isPlaying ? 'border-rose-500/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25' : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'}`}
        >
          {drum.isPlaying ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {drum.isPlaying ? 'DETENER' : 'INICIAR'}
        </button>
        <button
          type="button"
          onClick={onRestore}
          className="flex items-center justify-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2.5 text-xs font-semibold text-neutral-300 transition-colors hover:border-sky-500/60 hover:text-sky-300"
          title="Restaura las tres protoboards, cableado y controles de la batería"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          RESTAURAR
        </button>
      </div>

      <section className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
          <span>Tempo</span>
          <span className="font-mono text-sky-300">{bpm} BPM</span>
        </div>
        <input
          aria-label="Tempo de la batería"
          className="w-full accent-sky-400"
          min="0"
          max="100"
          type="range"
          value={Math.round(((bpm - 60) / 140) * 100)}
          onChange={event => setPot('pot_tempo', Number(event.target.value))}
        />
        <div className="flex items-center justify-between pt-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
          <span className="flex items-center gap-1"><Volume2 className="h-3 w-3" /> Master</span>
          <span className="font-mono text-violet-300">{masterVolume}%</span>
        </div>
        <input
          aria-label="Volumen maestro de la batería"
          className="w-full accent-violet-400"
          min="0"
          max="100"
          type="range"
          value={masterVolume}
          onChange={event => setPot('pot_master', Number(event.target.value))}
        />
      </section>

      <section className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">Voz activa</p>
        <div className="grid grid-cols-2 gap-2">
          {TRACKS.map((track, index) => (
            <button
              key={track.name}
              type="button"
              onClick={() => press('btn_ch', component => component.metadata.ch === index)}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-[11px] font-bold transition-colors ${activeTrack === index ? track.active : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200'}`}
            >
              <span className={`h-2 w-2 rounded-full ${track.accent}`} />
              {track.name}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Programación 16 pasos</p>
          <span className="font-mono text-[10px] text-neutral-500">paso {Number(drum.currentStep ?? 0) + 1}</span>
        </div>
        <div className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: 16 }, (_, step) => {
            const enabled = Boolean(tracks[activeTrack]?.[step]);
            const playhead = Boolean(drum.isPlaying) && Number(drum.currentStep) === step;
            return (
              <button
                key={step}
                type="button"
                onClick={() => press('btn_step', component => component.metadata.step === step)}
                title={`Paso ${step + 1}`}
                className={`relative h-8 rounded-md border text-[10px] font-mono transition-all ${playhead ? 'border-emerald-300 bg-emerald-400 text-neutral-950 shadow-[0_0_12px_rgba(52,211,153,0.5)]' : enabled ? 'border-sky-500/70 bg-sky-500/25 text-sky-100' : 'border-neutral-800 bg-neutral-900 text-neutral-500 hover:border-neutral-600'}`}
              >
                {step + 1}
              </button>
            );
          })}
        </div>
      </section>

      <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[10px] leading-relaxed text-amber-100/80">
        El sonido es síntesis Web Audio L1: responde a la topología y controles, pero no sustituye una simulación SPICE ni emulación de firmware L2.
      </p>
    </div>
  );
}
