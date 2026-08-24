import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../../store';
import {
  Activity,
  Cpu,
  Radio,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Volume2,
  FileCode,
  Layers,
  ChevronRight,
  TrendingUp,
  Download,
  Info,
  CheckCircle2
} from 'lucide-react';

export function Dac904ControlPanel() {
  const hoveredComponent = useStore((state) => state.hoveredComponent);
  const activePin = useStore((state) => state.activePin);

  // Tabs: 'scope' | 'bus' | 'dds' | 'hardware' | 'verilog' | 'dossier'
  const [activeTab, setActiveTab] = useState<'scope' | 'bus' | 'dds' | 'hardware' | 'verilog' | 'dossier'>('scope');

  // Generator & Clock Parameters
  const [isRunning, setIsRunning] = useState(true);
  const [waveformType, setWaveformType] = useState<'triangle' | 'sine' | 'square' | 'ramp' | 'noise' | 'twotone'>('triangle');
  const [targetFrequency, setTargetFrequency] = useState(1000000); // 1.000 MHz (como en el osciloscopio Rigol)
  const [sampleRate, setSampleRate] = useState(165000000); // 165 MSPS
  const [amplitudeVpp, setAmplitudeVpp] = useState(5.16); // 5.16 Vpp (como en captura Rigol)
  const [dcOffset, setDcOffset] = useState(0.0);
  const [loadTermination, setLoadTermination] = useState<'high_z' | '50_ohm'>('high_z');
  const [powerDown, setPowerDown] = useState(false);
  const [useExtVref, setUseExtVref] = useState(false);
  const [filterEnabled, setFilterEnabled] = useState(true);

  // 14-bit Parallel Bus Manual State (0x0000 to 0x3FFF -> 0 to 16383)
  const [currentRawCode, setCurrentRawCode] = useState(8192); // Mid-scale (0V)
  const [manualBusOverride, setManualBusOverride] = useState(false);

  // Scope Visualizer Parameters
  const [timeDiv, setTimeDiv] = useState(500); // 500 ns/div (como en el Rigol capture H 500.0ns)
  const [voltsDiv, setVoltsDiv] = useState(1.0); // 1.00 V/div (como en canal 1 Rigol)
  const [triggerLevel, setTriggerLevel] = useState(0.0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  // Only render if a DAC904 is hovered or if no specific device is exclusively selected
  const isDacHovered = hoveredComponent?.type === 'dac904_module';

  // Canvas scope animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (isRunning && !manualBusOverride && !powerDown) {
        phaseRef.current += (2 * Math.PI * targetFrequency * dt);
        if (phaseRef.current > 1000000) phaseRef.current %= (2 * Math.PI);
      }

      // Clear canvas with dark oscilloscope grid
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, w, h);

      // Draw Grid (10 horizontal divisions, 8 vertical divisions)
      ctx.strokeStyle = '#27272a';
      ctx.lineWidth = 1;
      const numDivX = 10;
      const numDivY = 8;
      const dx = w / numDivX;
      const dy = h / numDivY;

      // Minor grid / ticks
      ctx.beginPath();
      for (let i = 0; i <= numDivX; i++) {
        const x = i * dx;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        for (let j = 0; j <= numDivY * 5; j++) {
          const ty = (j * dy) / 5;
          ctx.moveTo(x - 2, ty);
          ctx.lineTo(x + 2, ty);
        }
      }
      for (let j = 0; j <= numDivY; j++) {
        const y = j * dy;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        for (let i = 0; i <= numDivX * 5; i++) {
          const tx = (i * dx) / 5;
          ctx.moveTo(tx, y - 2);
          ctx.lineTo(tx, y + 2);
        }
      }
      ctx.stroke();

      // Center crosshairs
      ctx.strokeStyle = '#3f3f46';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      if (powerDown) {
        ctx.fillStyle = '#ef4444';
        ctx.font = '13px monospace';
        ctx.fillText('DAC904 POWER DOWN MODE (PD = HIGH) - OUTPUT HIGH-Z', 20, 30);
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      // Calculate waveform points across the screen
      // Total screen time = numDivX * timeDiv (in ns)
      const totalTimeNs = numDivX * timeDiv;
      const totalTimeSec = totalTimeNs * 1e-9;
      const timePerPixel = totalTimeSec / w;

      const effectiveVpp = loadTermination === '50_ohm' ? amplitudeVpp * 0.5 : amplitudeVpp;
      const pixelsPerVolt = dy / voltsDiv;
      const centerY = h / 2 - dcOffset * pixelsPerVolt;

      ctx.strokeStyle = '#facc15'; // Rigol CH1 Yellow Trace
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#eab308';
      ctx.shadowBlur = 6;
      ctx.beginPath();

      let instantaneousVoltage = 0;

      for (let px = 0; px < w; px++) {
        const t = px * timePerPixel;
        let normVal = 0; // -1 to +1

        if (manualBusOverride) {
          normVal = ((currentRawCode - 8192) / 8192);
        } else {
          const currentPhase = phaseRef.current + 2 * Math.PI * targetFrequency * t;
          const pMod = ((currentPhase % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

          if (waveformType === 'triangle') {
            // Triangle wave identical to Rigol photo
            if (pMod < Math.PI) {
              normVal = -1 + (2 * pMod) / Math.PI;
            } else {
              normVal = 1 - (2 * (pMod - Math.PI)) / Math.PI;
            }
          } else if (waveformType === 'sine') {
            normVal = Math.sin(currentPhase);
          } else if (waveformType === 'square') {
            normVal = pMod < Math.PI ? 1 : -1;
          } else if (waveformType === 'ramp') {
            normVal = -1 + (pMod / Math.PI);
          } else if (waveformType === 'twotone') {
            normVal = 0.5 * Math.sin(currentPhase) + 0.5 * Math.sin(currentPhase * 1.15);
          } else if (waveformType === 'noise') {
            normVal = (Math.random() * 2 - 1) * 0.8;
          }

          // Simulate 14-bit quantization (16384 levels)
          const quantizedCode = Math.max(0, Math.min(16383, Math.round(((normVal + 1) / 2) * 16383)));
          normVal = ((quantizedCode - 8192) / 8192);
        }

        const vOut = normVal * (effectiveVpp / 2) + dcOffset;
        if (px === 0) instantaneousVoltage = vOut;

        const py = centerY - (vOut * pixelsPerVolt);

        if (px === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }

      ctx.stroke();
      ctx.shadowBlur = 0; // Reset blur

      // Rigol Style On-Screen Text Measurements
      ctx.fillStyle = '#facc15';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`CH1: ${voltsDiv.toFixed(2)}V/div`, 15, h - 15);

      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`H: ${timeDiv}ns/div`, 130, h - 15);

      ctx.fillStyle = '#4ade80';
      ctx.fillText(`Vpp: ${effectiveVpp.toFixed(3)}V`, 250, h - 15);
      ctx.fillText(`Freq: ${(targetFrequency / 1e6).toFixed(5)}MHz`, 370, h - 15);
      ctx.fillText(`Rate: ${(sampleRate / 1e6).toFixed(0)}MSPS`, 510, h - 15);

      // Trigger indicator marker (orange T at right)
      const trigY = centerY - (triggerLevel * pixelsPerVolt);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(w - 6, trigY);
      ctx.lineTo(w, trigY - 5);
      ctx.lineTo(w, trigY + 5);
      ctx.fill();

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isRunning, waveformType, targetFrequency, sampleRate, amplitudeVpp, dcOffset, loadTermination, powerDown, manualBusOverride, currentRawCode, timeDiv, voltsDiv, triggerLevel]);

  // Derived 14-bit Bus State
  const busBits = Array.from({ length: 14 }).map((_, i) => (currentRawCode >> i) & 1);
  const hexCode = currentRawCode.toString(16).toUpperCase().padStart(4, '0');
  const voltageCalc = (((currentRawCode - 8192) / 8192) * (amplitudeVpp / 2) + dcOffset) * (loadTermination === '50_ohm' ? 0.5 : 1.0);

  const toggleBit = (bitIndex: number) => {
    setManualBusOverride(true);
    setCurrentRawCode((prev) => prev ^ (1 << bitIndex));
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950 border-l border-zinc-800 text-zinc-200 overflow-hidden select-none">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-zinc-100">ElecDemo DAC904 (SpeedPlus™)</h2>
              <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                14-BIT 165MSPS
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 font-mono">
              Texas Instruments DAC904E • 40MHz LC Filter • ±5Vpp 50mA Buffer
            </p>
          </div>
        </div>

        {/* Quick Power Down Button */}
        <button
          onClick={() => setPowerDown(!powerDown)}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded border transition-colors ${
            powerDown
              ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
              : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
          }`}
        >
          <Zap className={`w-3.5 h-3.5 ${powerDown ? 'text-rose-400' : 'text-emerald-400'}`} />
          <span>{powerDown ? 'SLEEP (PD)' : 'ACTIVE'}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 bg-zinc-900/30 px-2 pt-1 gap-1 text-xs">
        {[
          { id: 'scope', label: 'Osciloscopio Rigol', icon: Activity },
          { id: 'bus', label: 'Bus Paralelo 14-Bit', icon: Cpu },
          { id: 'dds', label: 'Generador DDS', icon: TrendingUp },
          { id: 'hardware', label: 'Filtro & Carga', icon: Sliders },
          { id: 'verilog', label: 'Código Verilog', icon: FileCode },
          { id: 'dossier', label: 'Expediente Técnico', icon: Info }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-medium transition-colors ${
                isActive
                  ? 'border-amber-400 text-amber-300 bg-zinc-800/50'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* TAB 1: OSCILOSCOPIO RIGOL */}
        {activeTab === 'scope' && (
          <div className="space-y-4">
            {/* Screen Banner */}
            <div className="relative rounded-lg border border-zinc-800 overflow-hidden bg-black shadow-inner">
              <canvas
                ref={canvasRef}
                width={640}
                height={260}
                className="w-full h-[260px] block"
              />
              <div className="absolute top-2 left-2 flex items-center gap-2 bg-zinc-900/80 backdrop-blur px-2 py-1 rounded border border-zinc-700/50 text-[11px] font-mono text-zinc-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>RIGOL DS1000Z DIGITAL SCOPE REPRODUCTION</span>
              </div>
            </div>

            {/* Scope Quick Controls */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-zinc-900/60 rounded-lg border border-zinc-800 space-y-2">
                <div className="text-xs font-medium text-zinc-400">Escala Vertical (CH1)</div>
                <div className="flex gap-1.5">
                  {[0.5, 1.0, 2.0].map((v) => (
                    <button
                      key={v}
                      onClick={() => setVoltsDiv(v)}
                      className={`flex-1 py-1 text-xs rounded border ${
                        voltsDiv === v
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      {v} V/div
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-zinc-900/60 rounded-lg border border-zinc-800 space-y-2">
                <div className="text-xs font-medium text-zinc-400">Base de Tiempo (Horizontal)</div>
                <div className="flex gap-1.5">
                  {[200, 500, 1000].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTimeDiv(t)}
                      className={`flex-1 py-1 text-xs rounded border ${
                        timeDiv === t
                          ? 'bg-sky-500/20 border-sky-500/40 text-sky-300 font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      {t} ns/div
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-zinc-900/60 rounded-lg border border-zinc-800 space-y-2">
                <div className="text-xs font-medium text-zinc-400">Forma de Onda Rápida</div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => {
                      setWaveformType('triangle');
                      setTargetFrequency(1000000);
                      setManualBusOverride(false);
                    }}
                    className={`flex-1 py-1 text-xs rounded border ${
                      waveformType === 'triangle' && !manualBusOverride
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    Triangular 1MHz
                  </button>
                  <button
                    onClick={() => {
                      setWaveformType('sine');
                      setTargetFrequency(10000000);
                      setManualBusOverride(false);
                    }}
                    className={`flex-1 py-1 text-xs rounded border ${
                      waveformType === 'sine' && !manualBusOverride
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                        : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    Senoidal 10MHz
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BUS PARALELO 14-BIT */}
        {activeTab === 'bus' && (
          <div className="space-y-4">
            <div className="p-4 bg-zinc-900/60 rounded-lg border border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold text-zinc-200">Líneas de Entrada Digital Paralelas D13 (MSB) a D0 (LSB)</h3>
                  <p className="text-[11px] text-zinc-400">
                    Haz clic en los bits para inyectar estados manuales en el cerrojo disparado por flanco de subida de CLK
                  </p>
                </div>
                <button
                  onClick={() => setManualBusOverride(false)}
                  className="px-2.5 py-1 text-xs rounded bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700"
                >
                  Modo DDS Automático
                </button>
              </div>

              {/* Bit Toggles */}
              <div className="grid grid-cols-7 gap-2 pt-2">
                {Array.from({ length: 14 })
                  .map((_, i) => 13 - i)
                  .map((bitIndex) => {
                    const isHigh = ((currentRawCode >> bitIndex) & 1) === 1;
                    return (
                      <button
                        key={bitIndex}
                        onClick={() => toggleBit(bitIndex)}
                        className={`flex flex-col items-center justify-center p-2 rounded border transition-all ${
                          isHigh
                            ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-sm'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:bg-zinc-800'
                        }`}
                      >
                        <span className="text-[10px] font-mono font-medium">D{bitIndex}</span>
                        <span className="text-sm font-mono font-bold mt-0.5">{isHigh ? '1' : '0'}</span>
                        <span className="text-[9px] text-zinc-400 mt-0.5">
                          {bitIndex === 13 ? 'MSB' : bitIndex === 0 ? 'LSB' : `${Math.pow(2, bitIndex)}`}
                        </span>
                      </button>
                    );
                  })}
              </div>

              {/* Numerical Decoders */}
              <div className="grid grid-cols-4 gap-3 pt-3 border-t border-zinc-800">
                <div className="p-2.5 bg-zinc-950 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400 font-mono">CÓDIGO HEX (14-BIT)</div>
                  <div className="text-base font-mono font-bold text-amber-400">0x{hexCode}</div>
                </div>
                <div className="p-2.5 bg-zinc-950 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400 font-mono">DECIMAL (0 - 16383)</div>
                  <div className="text-base font-mono font-bold text-emerald-400">{currentRawCode}</div>
                </div>
                <div className="p-2.5 bg-zinc-950 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400 font-mono">TENSIÓN CALCULADA (VOUT)</div>
                  <div className="text-base font-mono font-bold text-sky-400">{voltageCalc.toFixed(4)} V</div>
                </div>
                <div className="p-2.5 bg-zinc-950 rounded border border-zinc-800">
                  <div className="text-[10px] text-zinc-400 font-mono">CORRIENTE INTERNA IOUT1</div>
                  <div className="text-base font-mono font-bold text-pink-400">
                    {((currentRawCode / 16383) * 20).toFixed(2)} mA
                  </div>
                </div>
              </div>

              {/* Slider for smooth code sweep */}
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs text-zinc-400">
                  <span>Barrido de Código Directo</span>
                  <span>{currentRawCode} / 16383 ({( (currentRawCode / 16383) * 100 ).toFixed(1)}%)</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={16383}
                  value={currentRawCode}
                  onChange={(e) => {
                    setManualBusOverride(true);
                    setCurrentRawCode(Number(e.target.value));
                  }}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GENERADOR DDS */}
        {activeTab === 'dds' && (
          <div className="space-y-4">
            <div className="p-4 bg-zinc-900/60 rounded-lg border border-zinc-800 space-y-4">
              <h3 className="text-xs font-semibold text-zinc-200">Sintetizador Digital Directo (DDS Engine)</h3>

              {/* Waveform Selector */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'triangle', name: 'Triangular (Rigol)' },
                  { id: 'sine', name: 'Senoidal Pura' },
                  { id: 'square', name: 'Cuadrada / Pulso' },
                  { id: 'ramp', name: 'Diente de Sierra' },
                  { id: 'twotone', name: 'Dos Tonos (RF IMD)' },
                  { id: 'noise', name: 'Ruido Blanco Gaussiano' }
                ].map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      setWaveformType(w.id as any);
                      setManualBusOverride(false);
                    }}
                    className={`py-2 px-3 text-xs rounded border text-left font-medium transition-colors ${
                      waveformType === w.id && !manualBusOverride
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                        : 'bg-zinc-800/60 border-zinc-700 text-zinc-400 hover:bg-zinc-800'
                    }`}
                  >
                    {w.name}
                  </button>
                ))}
              </div>

              {/* Frequency Control */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Frecuencia de Salida Sintetizada</span>
                  <span className="text-amber-400 font-mono font-bold">
                    {(targetFrequency / 1e6).toFixed(5)} MHz ({targetFrequency.toLocaleString()} Hz)
                  </span>
                </div>
                <div className="flex gap-2">
                  {[100000, 1000000, 5000000, 10000000, 20000000, 55000000].map((f) => (
                    <button
                      key={f}
                      onClick={() => {
                        setTargetFrequency(f);
                        setManualBusOverride(false);
                      }}
                      className={`flex-1 py-1 text-xs rounded border ${
                        targetFrequency === f
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      {f >= 1e6 ? `${f / 1e6}M` : `${f / 1e3}k`}
                    </button>
                  ))}
                </div>
                <input
                  type="range"
                  min={1000}
                  max={55000000}
                  step={10000}
                  value={targetFrequency}
                  onChange={(e) => {
                    setTargetFrequency(Number(e.target.value));
                    setManualBusOverride(false);
                  }}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>

              {/* Amplitude & Sample Rate */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Amplitud Pico a Pico</span>
                    <span className="text-emerald-400 font-mono font-bold">{amplitudeVpp.toFixed(2)} Vpp</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={5.0}
                    step={0.1}
                    value={amplitudeVpp}
                    onChange={(e) => setAmplitudeVpp(Number(e.target.value))}
                    className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-zinc-400">
                    <span>Tasa de Muestreo (CLK)</span>
                    <span className="text-sky-400 font-mono font-bold">{(sampleRate / 1e6).toFixed(0)} MSPS</span>
                  </div>
                  <div className="flex gap-1.5">
                    {[50000000, 100000000, 165000000, 200000000].map((sr) => (
                      <button
                        key={sr}
                        onClick={() => setSampleRate(sr)}
                        className={`flex-1 py-1 text-[11px] rounded border ${
                          sampleRate === sr
                            ? 'bg-sky-500/20 border-sky-500/40 text-sky-300 font-bold'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {sr / 1e6}M
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: FILTRO & HARDWARE */}
        {activeTab === 'hardware' && (
          <div className="space-y-4">
            <div className="p-4 bg-zinc-900/60 rounded-lg border border-zinc-800 space-y-4">
              <h3 className="text-xs font-semibold text-zinc-200">Acondicionamiento Analógico & Opciones de Placa</h3>

              <div className="grid grid-cols-2 gap-4">
                {/* Impedancia de Carga */}
                <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 space-y-2">
                  <div className="text-xs font-medium text-zinc-300">Terminación de Salida Coaxial SMA</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setLoadTermination('high_z')}
                      className={`flex-1 py-1.5 text-xs rounded border ${
                        loadTermination === 'high_z'
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      Alta Impedancia (±5.0Vpp)
                    </button>
                    <button
                      onClick={() => setLoadTermination('50_ohm')}
                      className={`flex-1 py-1.5 text-xs rounded border ${
                        loadTermination === '50_ohm'
                          ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      50 Ω Terminado (±2.5Vpp)
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    La etapa de salida del OPA690 entrega hasta 50mA de corriente continua a 50 ohmios.
                  </p>
                </div>

                {/* Referencia de Tensión */}
                <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 space-y-2">
                  <div className="text-xs font-medium text-zinc-300">Jumper Selector de Tensión de Referencia</div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setUseExtVref(false)}
                      className={`flex-1 py-1.5 text-xs rounded border ${
                        !useExtVref
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      Interna 1.24V Bandgap
                    </button>
                    <button
                      onClick={() => setUseExtVref(true)}
                      className={`flex-1 py-1.5 text-xs rounded border ${
                        useExtVref
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                          : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      Externa (Pad EXT_VREF)
                    </button>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    Estabilidad térmica del bandgap interno: 30 ppm/°C con condensador de desacoplo de 0.1µF.
                  </p>
                </div>
              </div>

              {/* Filtro LC */}
              <div className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-zinc-200">Filtro Pasabajo de Reconstrucción LC (5° Orden)</div>
                  <div className="text-[11px] text-zinc-400">
                    Atenúa réplicas de muestreo con frecuencia de corte a 40 MHz (-3dB).
                  </div>
                </div>
                <button
                  onClick={() => setFilterEnabled(!filterEnabled)}
                  className={`px-3 py-1.5 text-xs rounded border font-medium ${
                    filterEnabled
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-400'
                  }`}
                >
                  {filterEnabled ? 'FILTRO ACTIVO (40MHz)' : 'BYPASS'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: CÓDIGO VERILOG */}
        {activeTab === 'verilog' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Módulo FPGA Verilog para DAC904 (DDS de 14 bits a 165 MSPS)</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`// Módulo Verilog de Generador DDS para DAC904 (14-Bit / 165 MSPS)
module dac904_dds_top (
    input  wire        clk_165m,     // Reloj maestro de 165 MHz
    input  wire        rst_n,        // Reset activo en bajo
    input  wire [31:0] freq_word,    // Palabra de control de frecuencia (FTW)
    output reg  [13:0] dac_data,     // Bus paralelo de 14 bits al DAC904 (D0..D13)
    output wire        dac_clk       // Reloj de enclavamiento al DAC904
);
    assign dac_clk = clk_165m;

    // Acumulador de fase de 32 bits
    reg [31:0] phase_acc;
    always @(posedge clk_165m or negedge rst_n) begin
        if (!rst_n)
            phase_acc <= 32'd0;
        else
            phase_acc <= phase_acc + freq_word;
    end

    // Mapeo a onda triangular idéntica a la captura Rigol
    wire [13:0] phase_top = phase_acc[31:18];
    always @(posedge clk_165m or negedge rst_n) begin
        if (!rst_n)
            dac_data <= 14'h2000;
        else begin
            if (phase_acc[31] == 1'b0)
                dac_data <= {phase_acc[30:17]};
            else
                dac_data <= ~{phase_acc[30:17]};
        end
    end
endmodule`);
                }}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 rounded border border-zinc-700 text-zinc-300 flex items-center gap-1"
              >
                <Download className="w-3 h-3" />
                <span>Copiar Verilog</span>
              </button>
            </div>

            <pre className="p-3 bg-zinc-950 rounded-lg border border-zinc-800 text-[11px] font-mono text-zinc-300 overflow-x-auto leading-relaxed">
{`// Módulo Verilog de Generador DDS para DAC904 (14-Bit / 165 MSPS)
module dac904_dds_top (
    input  wire        clk_165m,     // Reloj maestro de 165 MHz
    input  wire        rst_n,        // Reset activo en bajo
    input  wire [31:0] freq_word,    // Palabra de control de frecuencia (FTW)
    output reg  [13:0] dac_data,     // Bus paralelo de 14 bits al DAC904 (D0..D13)
    output wire        dac_clk       // Reloj de enclavamiento al DAC904
);
    assign dac_clk = clk_165m;

    // Acumulador de fase de 32 bits
    reg [31:0] phase_acc;
    always @(posedge clk_165m or negedge rst_n) begin
        if (!rst_n)
            phase_acc <= 32'd0;
        else
            phase_acc <= phase_acc + freq_word;
    end

    // Generador de Forma de Onda Triangular (Captura Rigol 1.000MHz @ 5.160Vpp)
    always @(posedge clk_165m or negedge rst_n) begin
        if (!rst_n)
            dac_data <= 14'h2000;
        else begin
            if (phase_acc[31] == 1'b0)
                dac_data <= phase_acc[30:17];
            else
                dac_data <= ~phase_acc[30:17];
        end
    end
endmodule`}
            </pre>
          </div>
        )}

        {/* TAB 6: EXPEDIENTE TÉCNICO */}
        {activeTab === 'dossier' && (
          <div className="space-y-3 text-xs text-zinc-300">
            <div className="p-3 bg-zinc-900/60 rounded-lg border border-zinc-800 space-y-2">
              <div className="font-semibold text-zinc-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Identidad de Componente & Manifiesto Oficial</span>
              </div>
              <ul className="list-disc list-inside space-y-1 text-zinc-400 pl-1">
                <li><strong className="text-zinc-200">Fabricante del Chip:</strong> Texas Instruments / Burr-Brown (DAC904E en encapsulado TSSOP-28).</li>
                <li><strong className="text-zinc-200">Fabricante del Módulo:</strong> ElecDemo (PCB 56mm x 39mm con SMA coaxial y conector 2x10).</li>
                <li><strong className="text-zinc-200">Resolución Digital:</strong> 14 Bits en paralelo (16,384 niveles de cuantización lineal).</li>
                <li><strong className="text-zinc-200">Tasa de Actualización:</strong> 165 MSPS (compatible hasta 200 MSPS en modo turbo).</li>
                <li><strong className="text-zinc-200">Ancho de Banda Analógico:</strong> 40 MHz (-3dB) con filtro LC de reconstrucción integrado.</li>
                <li><strong className="text-zinc-200">Rango de Salida:</strong> ±0.4 Vpp a ±5.0 Vpp (5.160 Vpp observado en osciloscopio Rigol a 1.00001 MHz).</li>
                <li><strong className="text-zinc-200">Capacidad de Corriente:</strong> Etapa búfer con amplificador operacional de hasta 50 mA.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
