import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import {
  CH446Q_PINS,
  CH446Q_EVIDENCE_SOURCES,
  CH446Q_VARIANT_ID
} from '../../catalog/ch446qMatrix/definition';
import {
  Grid,
  Zap,
  Activity,
  Sliders,
  RotateCcw,
  ShieldCheck,
  ExternalLink,
  Cpu,
  FileText,
  Volume2,
  CheckCircle,
  Radio,
  Share2,
  TrendingUp,
  Layers,
  ArrowRight
} from 'lucide-react';

export const Ch446qControlPanel: React.FC = () => {
  const hoveredComponent = useStore((state) => state.hoveredComponent);
  const wires = useStore((state) => state.wires);

  const [activeTab, setActiveTab] = useState<'matrix' | 'signals' | 'serial' | 'pins' | 'dossier'>('matrix');

  // Matrix state: 8 Rows (Y0..Y7) x 16 Columns (X0..X15)
  // matrix[y][x] = true (switch closed / Ron ~65Ω) or false (switch open / isolation > 75dB)
  const [matrix, setMatrix] = useState<boolean[][]>(() => {
    const initial = Array.from({ length: 8 }, () => Array(16).fill(false));
    // Default initial demo routes: Y0 <-> X0, Y1 <-> X1, Y2 <-> X4, Y3 <-> X5
    initial[0][0] = true;
    initial[1][1] = true;
    initial[2][4] = true;
    initial[3][5] = true;
    return initial;
  });

  // Signal Generator for X Inputs
  const [inputSignals, setInputSignals] = useState<{ [key: string]: { type: 'sine' | 'dc' | 'square' | 'audio'; voltage: number; freq: number; label: string } }>({
    X0: { type: 'sine', voltage: 3.3, freq: 1000, label: 'Audio L (1kHz)' },
    X1: { type: 'sine', voltage: 3.3, freq: 1000, label: 'Audio R (1kHz)' },
    X2: { type: 'square', voltage: 3.3, freq: 44100, label: 'I2S BCLK' },
    X3: { type: 'square', voltage: 3.3, freq: 48000, label: 'I2S LRCK' },
    X4: { type: 'dc', voltage: 2.5, freq: 0, label: 'DAC Out 2.5V' },
    X5: { type: 'sine', voltage: 1.5, freq: 440, label: 'Tone 440Hz' },
    X6: { type: 'dc', voltage: 5.0, freq: 0, label: 'VCC 5V Aux' },
    X7: { type: 'sine', voltage: 2.0, freq: 8000, label: 'Mic Signal' },
    X8: { type: 'dc', voltage: 0, freq: 0, label: 'GND Sense' },
    X9: { type: 'square', voltage: 3.3, freq: 100000, label: 'SPI MOSI' },
    X10: { type: 'dc', voltage: 1.8, freq: 0, label: 'Core VRef 1.8V' },
    X11: { type: 'sine', voltage: 1.0, freq: 200, label: 'Bass 200Hz' },
    X12: { type: 'dc', voltage: 0, freq: 0, label: 'Sensor A' },
    X13: { type: 'dc', voltage: 0, freq: 0, label: 'Sensor B' },
    X14: { type: 'square', voltage: 3.3, freq: 10000, label: 'PWM 10kHz' },
    X15: { type: 'dc', voltage: 3.3, freq: 0, label: 'Logic HIGH' },
  });

  // Serial Shift Register Simulation
  const [serialAddress, setSerialAddress] = useState<number>(0);
  const [serialDataBit, setSerialDataBit] = useState<boolean>(true);
  const [strobePulse, setStrobePulse] = useState<boolean>(false);
  const [supplyVoltage, setSupplyVoltage] = useState<number>(5.0);
  const [negativeRail, setNegativeRail] = useState<number>(0.0); // 0V or -5V / -7V

  // Calculate dynamic Ron based on supply voltage (Datasheet: 65Ω @ 12V, 95Ω @ 5V)
  const effectiveRon = Math.round(95 * (5.0 / (supplyVoltage - negativeRail)));

  // Toggle single crosspoint
  const toggleCrosspoint = (y: number, x: number) => {
    setMatrix(prev => {
      const copy = prev.map(row => [...row]);
      copy[y][x] = !copy[y][x];
      return copy;
    });
  };

  // Master hardware reset
  const handleMasterReset = () => {
    setMatrix(Array.from({ length: 8 }, () => Array(16).fill(false)));
  };

  // Presets
  const applyPreset = (preset: 'diagonal' | 'broadcast' | 'stereo' | 'quad') => {
    const fresh = Array.from({ length: 8 }, () => Array(16).fill(false));
    if (preset === 'diagonal') {
      for (let i = 0; i < 8; i++) fresh[i][i] = true;
    } else if (preset === 'broadcast') {
      for (let i = 0; i < 8; i++) fresh[i][0] = true; // X0 to all Y
    } else if (preset === 'stereo') {
      fresh[0][0] = true; fresh[1][1] = true;
      fresh[2][0] = true; fresh[3][1] = true;
      fresh[4][0] = true; fresh[5][1] = true;
      fresh[6][0] = true; fresh[7][1] = true;
    } else if (preset === 'quad') {
      fresh[0][4] = true; fresh[1][5] = true; fresh[2][6] = true; fresh[3][7] = true;
      fresh[4][8] = true; fresh[5][9] = true; fresh[6][10] = true; fresh[7][11] = true;
    }
    setMatrix(fresh);
  };

  // Count active closed switches
  const activeSwitchCount = matrix.reduce((acc, row) => acc + row.filter(Boolean).length, 0);

  const isCh446q = hoveredComponent?.type === 'ch446q_matrix';
  if (!isCh446q) return null;

  return (
    <div className="absolute top-20 right-6 z-40 w-96 flex flex-col overflow-hidden rounded-xl border border-indigo-900/40 bg-neutral-900/95 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-950 border border-indigo-700/60">
            <Grid className="h-4 w-4 text-indigo-400" />
          </div>
          <div>
            <h2 className="text-xs font-bold tracking-wider text-neutral-100 uppercase">
              WCH CH446Q Matrix Switch
            </h2>
            <div className="flex items-center gap-1 text-[10px] text-neutral-400 font-mono">
              <span>8×16 Crosspoint</span>
              <span>•</span>
              <span className="text-emerald-400">{activeSwitchCount}/128 Activos</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded bg-indigo-950/60 px-2 py-0.5 text-[10px] text-indigo-300 border border-indigo-800 font-mono">
          <ShieldCheck className="h-3 w-3 text-emerald-400" />
          Ron ≈ {effectiveRon}Ω
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-neutral-800 bg-neutral-950/50 px-2 text-[11px]">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'matrix'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-950/20'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Grid className="h-3.5 w-3.5" />
          Matriz 8×16
        </button>

        <button
          onClick={() => setActiveTab('signals')}
          className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'signals'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-950/20'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          Señales
        </button>

        <button
          onClick={() => setActiveTab('serial')}
          className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'serial'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-950/20'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          Control
        </button>

        <button
          onClick={() => setActiveTab('pins')}
          className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'pins'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-950/20'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Pines (44)
        </button>

        <button
          onClick={() => setActiveTab('dossier')}
          className={`flex items-center gap-1.5 px-3 py-2 font-medium border-b-2 transition-colors ${
            activeTab === 'dossier'
              ? 'border-indigo-500 text-indigo-300 bg-indigo-950/20'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Dossier
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex flex-col p-4 max-h-96 overflow-y-auto space-y-3">
        {/* ========================================================= */}
        {/* TAB 1: MATRIZ 8x16 INTERACTIVA */}
        {/* ========================================================= */}
        {activeTab === 'matrix' && (
          <div className="space-y-3">
            {/* Quick Actions & Presets */}
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] font-semibold uppercase text-neutral-400 tracking-wider">
                Patrones de Ruteo:
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => applyPreset('diagonal')}
                  className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] text-neutral-300 hover:bg-neutral-700"
                  title="Conecta Y0-X0 hasta Y7-X7 en diagonal 1:1"
                >
                  1:1 Diag
                </button>
                <button
                  onClick={() => applyPreset('stereo')}
                  className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] text-neutral-300 hover:bg-neutral-700"
                  title="Distribuye X0/X1 estéreo a 4 zonas de salida"
                >
                  Estéreo
                </button>
                <button
                  onClick={() => applyPreset('broadcast')}
                  className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] text-neutral-300 hover:bg-neutral-700"
                  title="Rutea X0 a todos los canales Y"
                >
                  Broadcast
                </button>
                <button
                  onClick={handleMasterReset}
                  className="flex items-center gap-0.5 rounded bg-red-950/60 border border-red-800/60 px-1.5 py-0.5 text-[10px] text-red-300 hover:bg-red-900"
                  title="Reset de Hardware RST (Apaga todos los switches)"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                  RST
                </button>
              </div>
            </div>

            {/* Matrix Grid Container */}
            <div className="rounded-lg border border-neutral-800 bg-neutral-950 p-2 overflow-x-auto">
              <div className="min-w-[310px]">
                {/* Column Headers (X0 to X15) */}
                <div className="flex items-center mb-1 pl-6">
                  {Array.from({ length: 16 }).map((_, x) => (
                    <div key={`col_h_${x}`} className="w-4 text-center text-[9px] font-mono text-neutral-500">
                      {x}
                    </div>
                  ))}
                </div>

                {/* Rows (Y0 to Y7) */}
                {matrix.map((row, y) => (
                  <div key={`row_${y}`} className="flex items-center my-0.5">
                    <div className="w-6 text-[9px] font-mono font-semibold text-indigo-400">
                      Y{y}
                    </div>
                    <div className="flex items-center gap-0.5">
                      {row.map((closed, x) => (
                        <button
                          key={`cell_${y}_${x}`}
                          onClick={() => toggleCrosspoint(y, x)}
                          title={`Switch [Y${y} <-> X${x}]: ${closed ? `CERRADO (Ron ≈ ${effectiveRon}Ω)` : 'ABIERTO'}`}
                          className={`h-4 w-4 rounded-sm flex items-center justify-center transition-all ${
                            closed
                              ? 'bg-emerald-500 text-neutral-950 shadow-[0_0_8px_rgba(16,185,129,0.5)] font-bold text-[8px]'
                              : 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-800/80 text-transparent'
                          }`}
                        >
                          {closed ? '●' : '·'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Signal Distribution Summary */}
            <div className="rounded-lg bg-neutral-950/70 border border-neutral-800 p-2.5 space-y-1.5 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Rutas Analógicas Activas (Y ← X):
              </span>
              <div className="space-y-1 max-h-24 overflow-y-auto">
                {matrix.map((row, y) => {
                  const connectedXs = row
                    .map((closed, x) => (closed ? `X${x} (${inputSignals[`X${x}`]?.label || 'Sig'})` : null))
                    .filter(Boolean);

                  if (connectedXs.length === 0) return null;

                  return (
                    <div key={`route_y_${y}`} className="flex items-center justify-between text-[11px] font-mono bg-neutral-900/60 rounded px-2 py-1 border border-neutral-800/40">
                      <span className="text-indigo-400 font-bold">Canal Y{y}</span>
                      <ArrowRight className="h-3 w-3 text-neutral-500" />
                      <span className="text-emerald-400 truncate max-w-[170px]" title={connectedXs.join(', ')}>
                        {connectedXs.join(' + ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: GENERADOR Y SEÑALES ANALÓGICAS */}
        {/* ========================================================= */}
        {activeTab === 'signals' && (
          <div className="space-y-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Inyección de Señales en Canales X (0 a 15)
            </div>

            <div className="space-y-2">
              {['X0', 'X1', 'X2', 'X3', 'X4', 'X5'].map((chKey) => {
                const sig = inputSignals[chKey];
                return (
                  <div key={chKey} className="rounded-lg bg-neutral-950 p-2.5 border border-neutral-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-indigo-400">{chKey}</span>
                        <span className="text-neutral-200 text-[11px] font-medium">{sig.label}</span>
                      </div>
                      <div className="text-[10px] font-mono text-neutral-500">
                        {sig.type.toUpperCase()} • {sig.voltage}Vpp • {sig.freq > 0 ? `${sig.freq} Hz` : 'DC'}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-mono text-emerald-400">ACTIVO</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-lg bg-indigo-950/20 border border-indigo-900/40 p-2.5 text-[11px] text-neutral-300">
              <div className="font-semibold text-indigo-300 mb-1">Rendimiento Dinámico CH446Q</div>
              <ul className="space-y-0.5 text-[10px] text-neutral-400">
                <li>• Ancho de banda de señal (-3dB): <strong>&gt; 45 MHz</strong></li>
                <li>• Aislamiento entre canales (Crosstalk): <strong>&lt; -75 dB @ 10 kHz</strong></li>
                <li>• Distorsión armónica total (THD): <strong>&lt; 0.04%</strong></li>
              </ul>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: REGISTROS & CONTROL SERIAL/PARALELO */}
        {/* ========================================================= */}
        {activeTab === 'serial' && (
          <div className="space-y-3 text-xs">
            <div className="rounded-lg bg-neutral-950 p-3 border border-neutral-800 space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white text-xs">Alimentación y Carriles</span>
                <span className="font-mono text-indigo-400 text-xs">VDD-VEE = {(supplyVoltage - negativeRail).toFixed(1)}V</span>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-neutral-400">
                  <span>VDD (+4V a +12V):</span>
                  <span className="font-mono text-neutral-200">{supplyVoltage}V</span>
                </div>
                <input
                  type="range"
                  min="4.0"
                  max="12.0"
                  step="0.5"
                  value={supplyVoltage}
                  onChange={(e) => setSupplyVoltage(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-neutral-400">
                  <span>VEE Negativo (0V a -7V):</span>
                  <span className="font-mono text-neutral-200">{negativeRail}V</span>
                </div>
                <input
                  type="range"
                  min="-7.0"
                  max="0.0"
                  step="0.5"
                  value={negativeRail}
                  onChange={(e) => setNegativeRail(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </div>

            {/* Serial Shift In Simulator */}
            <div className="rounded-lg bg-neutral-950 p-3 border border-neutral-800 space-y-2">
              <div className="font-bold text-white text-xs">Simulador de Transmisión Serie (DAT/CK/STB)</div>
              <p className="text-[10px] text-neutral-400">
                La dirección de 7 bits codifica [AY2..AY0] (3 bits) y [AX3..AX0] (4 bits). El bit DAT define si el switch se conecta (1) o desconecta (0).
              </p>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded bg-neutral-900 p-2 border border-neutral-800">
                  <span className="text-neutral-400 text-[10px] block">Dirección Fila AY:</span>
                  <select
                    className="w-full bg-neutral-950 border border-neutral-700 rounded text-neutral-200 mt-1 py-1 px-1.5 text-xs"
                    onChange={(e) => setSerialAddress(prev => (prev & 0x0F) | (parseInt(e.target.value) << 4))}
                  >
                    {Array.from({ length: 8 }).map((_, i) => (
                      <option key={`ay_${i}`} value={i}>Y{i} (0b{i.toString(2).padStart(3, '0')})</option>
                    ))}
                  </select>
                </div>

                <div className="rounded bg-neutral-900 p-2 border border-neutral-800">
                  <span className="text-neutral-400 text-[10px] block">Dirección Columna AX:</span>
                  <select
                    className="w-full bg-neutral-950 border border-neutral-700 rounded text-neutral-200 mt-1 py-1 px-1.5 text-xs"
                    onChange={(e) => setSerialAddress(prev => (prev & 0x70) | parseInt(e.target.value))}
                  >
                    {Array.from({ length: 16 }).map((_, i) => (
                      <option key={`ax_${i}`} value={i}>X{i} (0b{i.toString(2).padStart(4, '0')})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-1.5 text-[11px] text-neutral-300">
                  <input
                    type="checkbox"
                    checked={serialDataBit}
                    onChange={(e) => setSerialDataBit(e.target.checked)}
                    className="rounded bg-neutral-900 border-neutral-700 text-indigo-500"
                  />
                  <span>DAT (1 = ON, 0 = OFF)</span>
                </label>

                <button
                  onClick={() => {
                    const y = (serialAddress >> 4) & 0x07;
                    const x = serialAddress & 0x0F;
                    setMatrix(prev => {
                      const copy = prev.map(row => [...row]);
                      copy[y][x] = serialDataBit;
                      return copy;
                    });
                    setStrobePulse(true);
                    setTimeout(() => setStrobePulse(false), 300);
                  }}
                  className={`rounded px-3 py-1 text-xs font-bold transition-all ${
                    strobePulse
                      ? 'bg-emerald-500 text-neutral-950 shadow-[0_0_12px_rgba(16,185,129,0.7)]'
                      : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  Enviar Strobe (STB)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: PINES (44 LQFP-44) */}
        {/* ========================================================= */}
        {activeTab === 'pins' && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1">
              Encapsulado LQFP-44 (Paso 0.8mm & Breakout 2.54mm)
            </div>
            {CH446Q_PINS.slice(0, 24).map((pin) => (
              <div
                key={`p_${pin.pinNumber}`}
                className="flex items-center justify-between py-1 px-2 rounded bg-neutral-950 border border-neutral-800/60 text-xs"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="font-mono text-neutral-500 w-5">#{pin.pinNumber}</span>
                  <span className={`font-mono font-bold ${
                    pin.type === 'analog' ? 'text-indigo-400' :
                    pin.type === 'power' ? 'text-red-400' :
                    pin.type === 'gnd' ? 'text-neutral-400' : 'text-sky-400'
                  }`}>
                    {pin.name}
                  </span>
                  <span className="text-[10px] text-neutral-400 truncate max-w-[140px]">{pin.description}</span>
                </div>
                <span className="text-[10px] font-mono text-neutral-400">{pin.voltage}V</span>
              </div>
            ))}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: DOSSIER TÉCNICO Y EVIDENCIA */}
        {/* ========================================================= */}
        {activeTab === 'dossier' && (
          <div className="space-y-3 text-xs">
            <div className="rounded-lg bg-neutral-950 p-3 border border-neutral-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white">Identificador de Variante</span>
                <span className="font-mono text-indigo-400 text-[10px]">{CH446Q_VARIANT_ID}</span>
              </div>
              <p className="text-neutral-400 text-[11px] leading-relaxed">
                Fabricado por WCH (Nanjing Qinheng Microelectronics), el CH446Q implementa una matriz de conmutación analógica cruzada 8x16 de 128 interruptores bilaterales CMOS de baja distorsión armónica y alta impedancia de aislamiento.
              </p>
            </div>

            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Fuentes Técnicas Primarias:
              </div>
              {CH446Q_EVIDENCE_SOURCES.map((src) => (
                <div key={src.id} className="rounded-lg bg-neutral-950 p-2.5 border border-neutral-800 space-y-1.5 text-[11px]">
                  <div className="flex justify-between items-start">
                    <span className="font-semibold text-neutral-200">{src.title}</span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-400 hover:text-indigo-300"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <ul className="space-y-1 text-[10px] text-neutral-400">
                    {src.claims.map((claim, idx) => (
                      <li key={idx} className="leading-snug">• {claim}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-neutral-800 bg-neutral-950/80 px-4 py-2.5 flex items-center justify-between text-[11px]">
        <span className="text-neutral-400">Fidelidad: <strong className="text-indigo-400">L1 Conductual</strong></span>
        <a
          href="https://www.aliexpress.com/item/1005006034637651.html"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium"
        >
          $0.96 USD (~$956 CLP) ↗
        </a>
      </div>
    </div>
  );
};
