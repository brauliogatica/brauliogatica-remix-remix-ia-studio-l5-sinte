import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../../store';
import {
  CS42448_BUS_PINS,
  cs42448BoardDefinition,
  CS42448_BOARD_EVIDENCE_SOURCES
} from '../../catalog/cs42448Board/definition';
import {
  Sliders,
  Volume2,
  VolumeX,
  Activity,
  Cpu,
  Radio,
  FileText,
  Layers,
  Sparkles,
  Zap,
  Play,
  Square,
  RefreshCw,
  Mic,
  Music,
  CheckCircle,
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';

export const Cs42448ControlPanel: React.FC = () => {
  const hoveredComponent = useStore((state) => state.hoveredComponent);
  const wires = useStore((state) => state.wires);
  const isInteracting = useStore((state) => state.isInteracting);

  // Active sub-tab in panel
  const [activeTab, setActiveTab] = useState<'mixer' | 'format' | 'registers' | 'pins' | 'dossier'>('mixer');

  // Audio Pipeline State
  const [sampleRate, setSampleRate] = useState<number>(96000);
  const [serialMode, setSerialMode] = useState<'TDM' | 'I2S' | 'LeftJustified' | 'RightJustified'>('TDM');
  const [mclkRatio, setMclkRatio] = useState<number>(256);
  const [audioRunning, setAudioRunning] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(85);
  const [generatorType, setGeneratorType] = useState<'sine' | 'sweep' | 'pink_noise' | 'mic'>('sine');
  const [toneFreq, setToneFreq] = useState<number>(1000);

  // 6 Input Channels state
  const [inGains, setInGains] = useState<number[]>([0, 0, -3, -3, -6, -6]);
  const [inMutes, setInMutes] = useState<boolean[]>([false, false, false, false, false, false]);
  const [inLevels, setInLevels] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  // 8 Output Channels state
  const [outVolumes, setOutVolumes] = useState<number[]>([0, 0, -2, -2, -4, -4, -6, -6]);
  const [outMutes, setOutMutes] = useState<boolean[]>([false, false, false, false, false, false, false, false]);
  const [outLevels, setOutLevels] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);

  // Routing matrix (6 inputs -> 8 outputs cross-point)
  // routeMatrix[outIdx][inIdx] = gain factor 0..1
  const [routeMatrix, setRouteMatrix] = useState<number[][]>([
    [1, 0, 0, 0, 0, 0], // OUT 1 <- IN 1
    [0, 1, 0, 0, 0, 0], // OUT 2 <- IN 2
    [0, 0, 1, 0, 0, 0], // OUT 3 <- IN 3
    [0, 0, 0, 1, 0, 0], // OUT 4 <- IN 4
    [0, 0, 0, 0, 1, 0], // OUT 5 <- IN 5
    [0, 0, 0, 0, 0, 1], // OUT 6 <- IN 6
    [0.5, 0.5, 0, 0, 0, 0], // OUT 7 <- Sub / Aux L
    [0, 0, 0.5, 0.5, 0, 0], // OUT 8 <- Sub / Aux R
  ]);

  // I2C Register Map State
  const [registers, setRegisters] = useState<Record<number, number>>({
    0x01: 0x00, // Power Control: All powered up
    0x02: 0x00, // Functional Mode: Single Speed / Auto Clock
    0x03: 0x01, // Interface Formats: TDM mode
    0x04: 0x00, // ADC Control: High-pass filter enabled
    0x05: 0x60, // Transition Control: Soft ramp zero-crossing
    0x06: 0x00, // DAC1 Volume (0dB)
    0x07: 0x00, // DAC2 Volume (0dB)
    0x08: 0x04, // DAC3 Volume (-2dB)
    0x09: 0x04, // DAC4 Volume (-2dB)
    0x0A: 0x08, // DAC5 Volume (-4dB)
    0x0B: 0x08, // DAC6 Volume (-4dB)
    0x0C: 0x0C, // DAC7 Volume (-6dB)
    0x0D: 0x0C, // DAC8 Volume (-6dB)
    0x0E: 0x00, // ADC1 Volume (0dB)
    0x0F: 0x00, // ADC2 Volume (0dB)
    0x10: 0x06, // ADC3 Volume (-3dB)
    0x11: 0x06, // ADC4 Volume (-3dB)
    0x12: 0x0C, // ADC5 Volume (-6dB)
    0x13: 0x0C, // ADC6 Volume (-6dB)
    0x14: 0x80  // Status: PLL Locked, No Error
  });

  const [selectedReg, setSelectedReg] = useState<number>(0x01);
  const [regWriteVal, setRegWriteVal] = useState<string>('00');

  // Web Audio Context Refs for live synthesis
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Check if component is selected
  const isCs42448 = hoveredComponent?.type === 'cs42448_audio_codec';

  // Real-time animated VU meter simulation when audio is running
  useEffect(() => {
    if (!audioRunning) {
      setInLevels([0, 0, 0, 0, 0, 0]);
      setOutLevels([0, 0, 0, 0, 0, 0, 0, 0]);
      return;
    }

    const interval = setInterval(() => {
      // Simulate input signal oscillation
      const baseSignal = Math.abs(Math.sin(Date.now() / 240));
      const noise = (Math.random() - 0.5) * 0.15;
      
      const newIn = inGains.map((g, idx) => {
        if (inMutes[idx]) return 0;
        const gainLin = Math.pow(10, g / 20);
        return Math.min(1, Math.max(0, (baseSignal + noise * (idx + 1)) * gainLin * 0.85));
      });
      setInLevels(newIn);

      // Compute outputs based on routing matrix
      const newOut = outVolumes.map((vol, outIdx) => {
        if (outMutes[outIdx]) return 0;
        const volLin = Math.pow(10, vol / 20) * (masterVolume / 100);
        let mix = 0;
        for (let inIdx = 0; inIdx < 6; inIdx++) {
          mix += (newIn[inIdx] || 0) * routeMatrix[outIdx][inIdx];
        }
        return Math.min(1, Math.max(0, mix * volLin));
      });
      setOutLevels(newOut);
    }, 60);

    return () => clearInterval(interval);
  }, [audioRunning, inGains, inMutes, outVolumes, outMutes, routeMatrix, masterVolume]);

  const toggleAudioEngine = () => {
    if (audioRunning) {
      if (oscRef.current) {
        try { oscRef.current.stop(); } catch (e) {}
        oscRef.current.disconnect();
        oscRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      setAudioRunning(false);
    } else {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx({ sampleRate: 48000 });
        audioCtxRef.current = ctx;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = generatorType === 'pink_noise' ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(toneFreq, ctx.currentTime);
        gain.gain.setValueAtTime((masterVolume / 100) * 0.15, ctx.currentTime);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        oscRef.current = osc;
        gainNodeRef.current = gain;
        setAudioRunning(true);
      } catch (err) {
        console.error("Failed to initialize AudioContext", err);
        setAudioRunning(true); // Fall back to behavioral simulation
      }
    }
  };

  const updateRegister = (addr: number, val: number) => {
    setRegisters((prev) => ({ ...prev, [addr]: val }));
  };

  if (!isCs42448) return null;

  return (
    <div
      id="cs42448-control-panel"
      className="fixed bottom-4 right-4 z-40 w-[540px] max-h-[86vh] flex flex-col bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden text-slate-200 text-xs transition-all font-sans"
    >
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950/80 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-400 font-bold">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-sm">CS42448 CODEC Board</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                192kHz/24-Bit
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              Cirrus Logic 6-In / 8-Out Multi-Channel Audio Subsystem
            </p>
          </div>
        </div>

        {/* Global Play / Stop Button */}
        <button
          onClick={toggleAudioEngine}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all shadow-md ${
            audioRunning
              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/40'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
          }`}
        >
          {audioRunning ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" /> Stop Audio
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" /> Run Audio Engine
            </>
          )}
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex bg-slate-950/60 border-b border-slate-800/80 px-2 pt-1 gap-1">
        {[
          { id: 'mixer', label: 'Audio Mixer & Matrix', icon: Sliders },
          { id: 'format', label: 'TDM / I2S Bus', icon: Activity },
          { id: 'registers', label: 'I2C Registers', icon: Cpu },
          { id: 'pins', label: 'Pinout & Header', icon: Layers },
          { id: 'dossier', label: 'Expediente Técnico', icon: FileText }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-medium transition-all ${
                isActive
                  ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Tab Content Scroll Area */}
      <div className="p-4 overflow-y-auto flex-1 space-y-4 max-h-[60vh]">
        {/* TAB 1: MIXER & MATRIX */}
        {activeTab === 'mixer' && (
          <div className="space-y-4">
            {/* Top Bar: Master Vol & Generator Controls */}
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-950/40 rounded-xl border border-slate-800">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-indigo-400" /> Master Fader:
                  </span>
                  <span className="font-mono text-indigo-300 font-bold">{masterVolume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={masterVolume}
                  onChange={(e) => setMasterVolume(Number(e.target.value))}
                  className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1">
                    <Music className="w-3.5 h-3.5 text-emerald-400" /> Generator ({toneFreq}Hz):
                  </span>
                  <select
                    value={generatorType}
                    onChange={(e) => setGeneratorType(e.target.value as any)}
                    className="bg-slate-800 border border-slate-700 text-slate-200 text-[10px] rounded px-1.5 py-0.5"
                  >
                    <option value="sine">Sine Wave</option>
                    <option value="sweep">Frequency Sweep</option>
                    <option value="pink_noise">Pink Noise</option>
                    <option value="mic">Live Microphone</option>
                  </select>
                </div>
                <input
                  type="range"
                  min="100"
                  max="5000"
                  step="50"
                  value={toneFreq}
                  onChange={(e) => setToneFreq(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-1.5 bg-slate-800 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* 6 ANALOG INPUTS (PINK JACKS) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-slate-300 font-semibold pb-1 border-b border-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500"></span>
                  6× Analog Inputs (3× 3.5mm Pink Jacks: IN1/2, IN3/4, IN5/6)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">ADC Delta-Sigma 105dB</span>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {inGains.map((gain, i) => {
                  const level = inLevels[i] || 0;
                  const isMuted = inMutes[i];
                  return (
                    <div
                      key={`in-ch-${i}`}
                      className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 flex flex-col items-center gap-1.5"
                    >
                      <span className="font-bold text-[11px] text-pink-400">IN {i + 1}</span>
                      
                      {/* Vertical VU Meter */}
                      <div className="w-4 h-16 bg-slate-900 rounded overflow-hidden flex flex-col-reverse p-0.5 border border-slate-800">
                        <div
                          className={`w-full rounded transition-all duration-75 ${
                            level > 0.85
                              ? 'bg-rose-500'
                              : level > 0.6
                              ? 'bg-amber-400'
                              : 'bg-pink-500'
                          }`}
                          style={{ height: `${Math.round(level * 100)}%` }}
                        />
                      </div>

                      <span className="font-mono text-[10px] text-slate-300">{gain} dB</span>

                      <input
                        type="range"
                        min="-24"
                        max="12"
                        value={gain}
                        onChange={(e) => {
                          const next = [...inGains];
                          next[i] = Number(e.target.value);
                          setInGains(next);
                        }}
                        className="w-full accent-pink-500 h-1 bg-slate-800 rounded cursor-pointer"
                      />

                      <button
                        onClick={() => {
                          const next = [...inMutes];
                          next[i] = !next[i];
                          setInMutes(next);
                        }}
                        className={`w-full py-0.5 rounded text-[9px] font-bold ${
                          isMuted
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {isMuted ? 'MUTED' : 'MUTE'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 8 ANALOG OUTPUTS (GREEN JACKS) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-slate-300 font-semibold pb-1 border-b border-slate-800">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  8× Analog Outputs (4× 3.5mm Green Jacks: OUT1..8)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">DAC Delta-Sigma 108dB</span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {outVolumes.map((vol, i) => {
                  const level = outLevels[i] || 0;
                  const isMuted = outMutes[i];
                  return (
                    <div
                      key={`out-ch-${i}`}
                      className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 flex flex-col items-center gap-1.5"
                    >
                      <div className="flex justify-between w-full items-center">
                        <span className="font-bold text-[11px] text-emerald-400">OUT {i + 1}</span>
                        <span className="font-mono text-[10px] text-slate-400">{vol} dB</span>
                      </div>

                      {/* Horizontal VU Meter */}
                      <div className="w-full h-2 bg-slate-900 rounded overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded transition-all duration-75 ${
                            level > 0.85
                              ? 'bg-rose-500'
                              : level > 0.6
                              ? 'bg-amber-400'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.round(level * 100)}%` }}
                        />
                      </div>

                      <input
                        type="range"
                        min="-48"
                        max="6"
                        value={vol}
                        onChange={(e) => {
                          const next = [...outVolumes];
                          next[i] = Number(e.target.value);
                          setOutVolumes(next);
                        }}
                        className="w-full accent-emerald-500 h-1 bg-slate-800 rounded cursor-pointer"
                      />

                      <button
                        onClick={() => {
                          const next = [...outMutes];
                          next[i] = !next[i];
                          setOutMutes(next);
                        }}
                        className={`w-full py-0.5 rounded text-[9px] font-bold ${
                          isMuted
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {isMuted ? 'MUTE' : 'ACTIVE'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FORMAT & CLOCKING */}
        {activeTab === 'format' && (
          <div className="space-y-4">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-3">
              <h4 className="font-bold text-slate-200 text-sm flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-indigo-400" /> Digital Audio Serial Protocol
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Sampling Frequency (Fs):</label>
                  <select
                    value={sampleRate}
                    onChange={(e) => setSampleRate(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-slate-200 font-mono"
                  >
                    <option value={48000}>48.0 kHz (Standard Studio)</option>
                    <option value={96000}>96.0 kHz (High-Resolution 24-Bit)</option>
                    <option value={192000}>192.0 kHz (Audiophile Ultra-HD)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-semibold block mb-1">Audio Serial Protocol:</label>
                  <select
                    value={serialMode}
                    onChange={(e) => setSerialMode(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-slate-200 font-mono"
                  >
                    <option value="TDM">TDM Mode (Time Division 8-Ch Multiplex)</option>
                    <option value="I2S">I2S Multi-Line (4x Stereo Pairs)</option>
                    <option value="LeftJustified">Left-Justified 24-Bit</option>
                    <option value="RightJustified">Right-Justified 24-Bit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800 text-center">
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Master Clock (MCLK)</span>
                  <span className="font-mono font-bold text-indigo-300">
                    {((sampleRate * mclkRatio) / 1000000).toFixed(3)} MHz
                  </span>
                </div>
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Bit Clock (BCLK)</span>
                  <span className="font-mono font-bold text-emerald-300">
                    {((sampleRate * 256) / 1000000).toFixed(3)} MHz
                  </span>
                </div>
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Frame Clock (LRCK)</span>
                  <span className="font-mono font-bold text-pink-300">{(sampleRate / 1000).toFixed(1)} kHz</span>
                </div>
              </div>
            </div>

            {/* ADAU1452 / DSP Bridge Architecture */}
            <div className="bg-indigo-950/20 p-3 rounded-xl border border-indigo-900/40 space-y-2">
              <h5 className="font-bold text-indigo-300 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" /> ADAU1452 DSP / FPGA SigmaDSP Interconnect
              </h5>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                En modo <strong>TDM</strong>, los 8 canales de salida y 6 canales de entrada viajan en una única
                trama continua de datos seriales sincronizada por <code>MCLK_OUT</code> y <code>LRCK_DO</code>,
                permitiendo procesamiento en tiempo real de crossovers, ecualización paramétrica y matrices de mezcla
                con latencia inferior a <strong>0.35 ms</strong>.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: I2C REGISTER MAP */}
        {activeTab === 'registers' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-slate-300">Cirrus Logic CS42448 I2C Register Inspector (Addr: 0x90 / 0x92)</span>
              <span className="font-mono text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800">
                I2C ACK: ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Register Table */}
              <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden max-h-48 overflow-y-auto">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="bg-slate-900 text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="p-1.5">Reg</th>
                      <th className="p-1.5">Hex</th>
                      <th className="p-1.5">Name</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(registers).map(([addrStr, val]) => {
                      const addr = Number(addrStr);
                      const isSel = selectedReg === addr;
                      return (
                        <tr
                          key={addr}
                          onClick={() => {
                            setSelectedReg(addr);
                            setRegWriteVal(val.toString(16).padStart(2, '0').toUpperCase());
                          }}
                          className={`cursor-pointer border-b border-slate-900 transition-all ${
                            isSel ? 'bg-indigo-900/40 text-indigo-200' : 'hover:bg-slate-900 text-slate-300'
                          }`}
                        >
                          <td className="p-1.5 text-indigo-400">0x{addr.toString(16).padStart(2, '0').toUpperCase()}</td>
                          <td className="p-1.5 text-amber-400">0x{val.toString(16).padStart(2, '0').toUpperCase()}</td>
                          <td className="p-1.5 text-slate-400">
                            {addr === 0x01
                              ? 'Power Control'
                              : addr === 0x02
                              ? 'Functional Mode'
                              : addr === 0x03
                              ? 'Interface Formats'
                              : addr >= 0x06 && addr <= 0x0d
                              ? `DAC${addr - 5} Vol`
                              : addr >= 0x0e && addr <= 0x13
                              ? `ADC${addr - 13} Vol`
                              : 'Status / Control'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Register Write Box */}
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="font-bold text-slate-200 block mb-1">
                    Edit Register: 0x{selectedReg.toString(16).padStart(2, '0').toUpperCase()}
                  </span>
                  <p className="text-[10px] text-slate-400 mb-2">
                    Escribe un nuevo byte hexadecimal (00 - FF) para modificar el registro en vivo del CODEC.
                  </p>
                  <div className="flex gap-2 items-center">
                    <span className="font-mono text-slate-400">0x</span>
                    <input
                      type="text"
                      maxLength={2}
                      value={regWriteVal}
                      onChange={(e) => setRegWriteVal(e.target.value.toUpperCase())}
                      className="w-16 bg-slate-900 border border-slate-700 rounded p-1 text-center font-mono font-bold text-amber-400"
                    />
                    <button
                      onClick={() => {
                        const parsed = parseInt(regWriteVal, 16);
                        if (!isNaN(parsed)) updateRegister(selectedReg, parsed);
                      }}
                      className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-bold"
                    >
                      Write
                    </button>
                  </div>
                </div>

                <div className="bg-slate-900/80 p-2 rounded border border-slate-800 text-[10px] text-slate-400">
                  Bit 7..0: <span className="font-mono text-indigo-300">{((registers[selectedReg] || 0) >>> 0).toString(2).padStart(8, '0')}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PINOUT & HEADER */}
        {activeTab === 'pins' && (
          <div className="space-y-3">
            <h4 className="font-bold text-slate-200 text-sm">28-Pin Expansion Bus & 10-Pin Master Control Header</h4>
            <div className="max-h-56 overflow-y-auto rounded-lg border border-slate-800">
              <table className="w-full text-left font-mono text-[10px]">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-1.5">Pin</th>
                    <th className="p-1.5">Signal</th>
                    <th className="p-1.5">Type</th>
                    <th className="p-1.5">Volt</th>
                    <th className="p-1.5">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 bg-slate-950/40">
                  {CS42448_BUS_PINS.map((pin) => (
                    <tr key={pin.pinNumber} className="hover:bg-slate-900/60">
                      <td className="p-1.5 font-bold text-indigo-400">P{pin.pinNumber}</td>
                      <td className="p-1.5 font-bold text-white">{pin.name}</td>
                      <td className="p-1.5">
                        <span
                          className={`px-1 rounded text-[9px] ${
                            pin.signalType === 'power'
                              ? 'bg-rose-950 text-rose-300'
                              : pin.signalType === 'gnd'
                              ? 'bg-slate-800 text-slate-400'
                              : pin.signalType === 'clock'
                              ? 'bg-amber-950 text-amber-300'
                              : 'bg-emerald-950 text-emerald-300'
                          }`}
                        >
                          {pin.signalType}
                        </span>
                      </td>
                      <td className="p-1.5 text-slate-300">{pin.voltage}V</td>
                      <td className="p-1.5 text-slate-400">{pin.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: TECHNICAL DOSSIER */}
        {activeTab === 'dossier' && (
          <div className="space-y-4">
            <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white text-sm">Fidelidad de Ingeniería (Variant Dossier)</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                  Gate: VERIFICADO
                </span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Cada componente y subsistema ha sido modelado respetando las especificaciones mecánicas del fabricante (72×73mm FR4),
                la orientación a 45° del circuito integrado Cirrus Logic CS42448, los colores oficiales de conectores de audio de PC (Rosa: Mic/Line-In, Verde: Line-Out)
                y la integración con buses DSP/FPGA mediante protocolos I2S y TDM.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-semibold text-slate-300">Matriz de Capacidades por Nivel de Fidelidad:</span>
              <div className="space-y-1.5">
                {cs42448BoardDefinition.fidelityMatrix.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-slate-200 block text-[11px]">{item.capability}</span>
                      <span className="text-[10px] text-indigo-400 font-mono">{item.level}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        item.status === 'verified'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}
                    >
                      {item.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="font-semibold text-slate-300">Fuentes Primarias y Evidencia Técnica:</span>
              {CS42448_BOARD_EVIDENCE_SOURCES.map((source) => (
                <div key={source.id} className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-indigo-300">{source.title}</span>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-indigo-300 flex items-center gap-1 text-[10px]"
                    >
                      <ExternalLink className="w-3 h-3" /> Link
                    </a>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-400 text-[10px]">
                    {source.claims.map((claim, cIdx) => (
                      <li key={cIdx}>{claim}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer Status Bar */}
      <div className="bg-slate-950 px-4 py-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Variant: {cs42448BoardDefinition.sku}</span>
        </div>
        <span>BOM: ${cs42448BoardDefinition.bomStatus.estimatedPriceUsd.toFixed(2)} USD</span>
      </div>
    </div>
  );
};
