import React, { useState, useMemo } from 'react';
import {
  Monitor,
  Tv,
  Terminal,
  Volume2,
  Sliders,
  Cpu,
  Activity,
  Layers,
  FileText,
  Key,
  Flame,
  Zap,
  Info,
  Radio,
  Share2,
  Maximize2
} from 'lucide-react';
import { useStore } from '../../store';
import { Ebaz4206ShieldModel, Ebaz4206ShieldTelemetry } from '../../engine/ebaz4206Shield/model';
import {
  ebaz4206ShieldDefinition,
  EBAZ4206_SHIELD_EVIDENCE_SOURCES,
  EBAZ4206_SHIELD_H1_PINS
} from '../../catalog/ebaz4206Shield/definition';

export function Ebaz4206ShieldControlPanel() {
  const components = useStore((state) => state.components);
  const hoveredComponent = useStore((state) => state.hoveredComponent);

  const shieldInstance = components.find((c) => c.type === 'ebaz4206_shield');
  const isSelected = hoveredComponent?.id === shieldInstance?.id || (!hoveredComponent && !!shieldInstance);

  const model = useMemo(() => new Ebaz4206ShieldModel(), []);
  const [telemetry, setTelemetry] = useState<Ebaz4206ShieldTelemetry>(model.state);
  const [activeTab, setActiveTab] = useState<'control' | 'hdmi_lcd' | 'pinout' | 'evidence' | 'uart'>('control');

  if (!shieldInstance || !isSelected) return null;

  const updateState = () => {
    setTelemetry({ ...model.state });
  };

  const handleKeyToggle = (key: keyof Ebaz4206ShieldTelemetry['keysState']) => {
    model.pressKey(key, true);
    updateState();
    setTimeout(() => {
      model.pressKey(key, false);
      updateState();
    }, 180);
  };

  const handleLedToggle = (led: 'led1_E19' | 'led2_K17' | 'led3_H18') => {
    model.toggleLed(led);
    updateState();
  };

  const handleBuzzerBeep = (freq = 2400) => {
    model.triggerBuzzer(0.15, freq);
    updateState();
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-zinc-900/95 backdrop-blur-md border border-zinc-700/80 rounded-xl shadow-2xl overflow-hidden text-zinc-100 z-50 flex flex-col max-h-[82vh]">
      {/* Header */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center text-emerald-400 font-bold text-xs">
            FPGA
          </div>
          <div>
            <h2 className="font-semibold text-slate-100 leading-tight">EBAZ4206 Expansion Shield</h2>
            <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2">
              <span>Zynq-7000 Baseboard</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-emerald-400">AMS1117 3.3V OK</span>
            </div>
          </div>
        </div>
        <div className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 font-mono text-[10px]">
          100x40mm FR4
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/40 px-2">
        <button
          onClick={() => setActiveTab('control')}
          className={`flex items-center gap-1.5 py-2 px-3 border-b-2 font-medium transition-colors ${
            activeTab === 'control'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>I/O & Keys</span>
        </button>
        <button
          onClick={() => setActiveTab('hdmi_lcd')}
          className={`flex items-center gap-1.5 py-2 px-3 border-b-2 font-medium transition-colors ${
            activeTab === 'hdmi_lcd'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Tv className="w-3.5 h-3.5" />
          <span>HDMI & IPS LCD</span>
        </button>
        <button
          onClick={() => setActiveTab('pinout')}
          className={`flex items-center gap-1.5 py-2 px-3 border-b-2 font-medium transition-colors ${
            activeTab === 'pinout'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>H1 Pinout</span>
        </button>
        <button
          onClick={() => setActiveTab('uart')}
          className={`flex items-center gap-1.5 py-2 px-3 border-b-2 font-medium transition-colors ${
            activeTab === 'uart'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>CH340C UART</span>
        </button>
        <button
          onClick={() => setActiveTab('evidence')}
          className={`flex items-center gap-1.5 py-2 px-3 border-b-2 font-medium transition-colors ${
            activeTab === 'evidence'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Dossier</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* TAB: I/O & KEYS */}
        {activeTab === 'control' && (
          <div className="space-y-3">
            {/* 5-Way Tactile D-Pad Keys */}
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-400" />
                  5-Way Tactile Keys (Active-Low)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Pins: T19, P19, U20, U19, V20</span>
              </div>

              {/* D-Pad Layout */}
              <div className="flex flex-col items-center justify-center py-2 space-y-1.5">
                <button
                  onMouseDown={() => handleKeyToggle('K5_V20')}
                  className={`w-14 h-8 rounded border flex flex-col items-center justify-center transition-all ${
                    telemetry.keysState.K5_V20
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <span className="font-bold text-[10px]">K5 (UP)</span>
                  <span className="text-[8px] opacity-75 font-mono">Pin V20</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onMouseDown={() => handleKeyToggle('K4_U19')}
                    className={`w-14 h-8 rounded border flex flex-col items-center justify-center transition-all ${
                      telemetry.keysState.K4_U19
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                  >
                    <span className="font-bold text-[10px]">K4 (LFT)</span>
                    <span className="text-[8px] opacity-75 font-mono">Pin U19</span>
                  </button>

                  <button
                    onMouseDown={() => handleKeyToggle('K3_U20')}
                    className={`w-14 h-8 rounded border flex flex-col items-center justify-center transition-all ${
                      telemetry.keysState.K3_U20
                        ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/30'
                        : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-700'
                    }`}
                  >
                    <span className="font-bold text-[10px]">K3 (OK)</span>
                    <span className="text-[8px] opacity-75 font-mono">Pin U20</span>
                  </button>

                  <button
                    onMouseDown={() => handleKeyToggle('K1_T19')}
                    className={`w-14 h-8 rounded border flex flex-col items-center justify-center transition-all ${
                      telemetry.keysState.K1_T19
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                    }`}
                  >
                    <span className="font-bold text-[10px]">K1 (RGT)</span>
                    <span className="text-[8px] opacity-75 font-mono">Pin T19</span>
                  </button>
                </div>

                <button
                  onMouseDown={() => handleKeyToggle('K2_P19')}
                  className={`w-14 h-8 rounded border flex flex-col items-center justify-center transition-all ${
                    telemetry.keysState.K2_P19
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                >
                  <span className="font-bold text-[10px]">K2 (DWN)</span>
                  <span className="text-[8px] opacity-75 font-mono">Pin P19</span>
                </button>
              </div>
            </div>

            {/* Tri-LED Indicator & Buzzer */}
            <div className="grid grid-cols-2 gap-2">
              {/* LEDs */}
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-blue-400" />
                  User LEDs (Active-Low)
                </span>
                <div className="space-y-1.5">
                  <button
                    onClick={() => handleLedToggle('led1_E19')}
                    className={`w-full py-1.5 px-2 rounded border flex items-center justify-between ${
                      telemetry.led1_E19
                        ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="font-mono">LED1 (Pin E19)</span>
                    <span className="text-[9px] font-bold">{telemetry.led1_E19 ? 'ON (LOW)' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => handleLedToggle('led2_K17')}
                    className={`w-full py-1.5 px-2 rounded border flex items-center justify-between ${
                      telemetry.led2_K17
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="font-mono">LED2 (Pin K17)</span>
                    <span className="text-[9px] font-bold">{telemetry.led2_K17 ? 'ON (LOW)' : 'OFF'}</span>
                  </button>

                  <button
                    onClick={() => handleLedToggle('led3_H18')}
                    className={`w-full py-1.5 px-2 rounded border flex items-center justify-between ${
                      telemetry.led3_H18
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400'
                    }`}
                  >
                    <span className="font-mono">LED3 (Pin H18)</span>
                    <span className="text-[9px] font-bold">{telemetry.led3_H18 ? 'ON (LOW)' : 'OFF'}</span>
                  </button>
                </div>
              </div>

              {/* Buzzer Control */}
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2 flex flex-col justify-between">
                <div>
                  <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    Piezo Buzzer (Pin D18)
                  </span>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Sonador piezoeléctrico de 2.4kHz excitado por modulación de ancho de pulso PL.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <button
                    onClick={() => handleBuzzerBeep(2400)}
                    className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-bold rounded flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Beep 2.4 kHz (D18)
                  </button>
                  <button
                    onClick={() => handleBuzzerBeep(3200)}
                    className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium rounded flex items-center justify-center gap-1.5"
                  >
                    High Tone 3.2 kHz
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: HDMI & IPS LCD */}
        {activeTab === 'hdmi_lcd' && (
          <div className="space-y-3">
            {/* 1.3" IPS LCD Framebuffer Preview */}
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Monitor className="w-3.5 h-3.5 text-sky-400" />
                  1.3" IPS Color Display (240x240 RGB565)
                </span>
                <span className="px-1.5 py-0.5 rounded bg-sky-950 border border-sky-500/30 text-sky-300 font-mono text-[9px]">
                  ST7789 SPI
                </span>
              </div>

              {/* LCD Screen Visual */}
              <div className="w-full aspect-square max-w-[220px] mx-auto bg-slate-950 border-4 border-slate-800 rounded-lg p-3 flex flex-col justify-between shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-sky-900/20 to-transparent pointer-events-none"></div>

                {telemetry.lcdPattern === 'system_info' && (
                  <div className="space-y-1.5 z-10">
                    <div className="flex justify-between items-center border-b border-sky-500/30 pb-1">
                      <span className="text-[10px] font-bold text-sky-400">ZYNQ-7000 SOC</span>
                      <span className="text-[8px] text-emerald-400 font-mono">667 MHz</span>
                    </div>
                    <div className="text-[9px] text-slate-300 font-mono space-y-0.5">
                      <div>IP: 192.168.1.105</div>
                      <div>RAM: 256MB DDR3</div>
                      <div>HDMI: 1280x720@60</div>
                      <div>Keys: K1-K5 Ready</div>
                    </div>
                  </div>
                )}

                {telemetry.lcdPattern === 'spectrum' && (
                  <div className="h-full flex items-end gap-1 justify-between pt-4 z-10">
                    {[40, 65, 85, 30, 95, 70, 50, 80, 45, 90, 60, 35].map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className="w-full bg-emerald-400 rounded-t-sm animate-pulse"
                      ></div>
                    ))}
                  </div>
                )}

                {telemetry.lcdPattern === 'logo' && (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-1 z-10">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300 font-black text-sm">
                      Z7
                    </div>
                    <span className="font-bold text-[11px] text-slate-100">EBAZ4206</span>
                    <span className="text-[8px] text-slate-400">FPGA CO-PROCESSOR</span>
                  </div>
                )}

                {telemetry.lcdPattern === 'color_grid' && (
                  <div className="grid grid-cols-3 gap-1 h-full z-10">
                    {['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#ffffff'].map((c, idx) => (
                      <div key={idx} style={{ backgroundColor: c }} className="rounded"></div>
                    ))}
                  </div>
                )}

                <div className="border-t border-slate-800 pt-1 flex justify-between items-center text-[8px] text-slate-400 font-mono z-10">
                  <span>LCD_T20</span>
                  <span>{telemetry.lcdPattern.toUpperCase()}</span>
                </div>
              </div>

              {/* Pattern Selector Buttons */}
              <div className="grid grid-cols-4 gap-1 pt-1">
                {(['system_info', 'spectrum', 'logo', 'color_grid'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => {
                      model.setLcdPattern(p);
                      updateState();
                    }}
                    className={`py-1 rounded text-[10px] capitalize font-medium ${
                      telemetry.lcdPattern === p
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {p.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* HDMI Output Stage */}
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Tv className="w-3.5 h-3.5 text-purple-400" />
                  HDMI TMDS Direct FPGA Driver
                </span>
                <span className="px-1.5 py-0.5 rounded bg-purple-950 border border-purple-500/30 text-purple-300 font-mono text-[9px]">
                  Bank 35 TMDS
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Salida TMDS directa mediante 4 pares diferenciales en Bank 35 (CLK: F19/F20, D0: D19/D20, D1: C20/B20, D2: B19/A20) con resistencias de terminación de 49.9Ω conectadas a 3.3V.
              </p>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(['720p60', '1080p60', 'ColorBars'] as const).map((res) => (
                  <button
                    key={res}
                    onClick={() => {
                      model.setHdmiPattern(res);
                      updateState();
                    }}
                    className={`py-1.5 px-2 rounded font-mono text-[10px] border ${
                      telemetry.hdmiResolution === res
                        ? 'bg-purple-600/30 border-purple-500 text-purple-200 font-bold'
                        : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {res}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: PINOUT */}
        {activeTab === 'pinout' && (
          <div className="space-y-2">
            <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg">
              <span className="font-semibold text-slate-200 block mb-1">
                H1 20-Pin Connector Mapping (Top-Left Dock)
              </span>
              <p className="text-[10px] text-slate-400 leading-tight mb-2">
                Conexión directa al conector DATA1 de la placa EBAZ4206.
              </p>
              <div className="max-h-[320px] overflow-y-auto space-y-1 pr-1 font-mono text-[10px]">
                {EBAZ4206_SHIELD_H1_PINS.map((p) => (
                  <div
                    key={p.pinNumber}
                    className="p-1.5 rounded bg-slate-950/60 border border-slate-800/60 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 font-bold text-emerald-400">P{p.pinNumber}</span>
                      <span className="font-semibold text-slate-200">{p.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-[9px]">
                      <span>{p.fpgaPin}</span>
                      <span
                        className={`px-1 rounded text-[8px] ${
                          p.type === 'power'
                            ? 'bg-red-950 text-red-400'
                            : p.type === 'gnd'
                            ? 'bg-slate-800 text-slate-300'
                            : p.type === 'tmds'
                            ? 'bg-purple-950 text-purple-300'
                            : p.type === 'uart'
                            ? 'bg-blue-950 text-blue-300'
                            : 'bg-emerald-950 text-emerald-300'
                        }`}
                      >
                        {p.type.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: UART CONSOLE */}
        {activeTab === 'uart' && (
          <div className="space-y-2">
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  CH340C Serial Terminal (115200 8-N-1)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">RX: H16 | TX: H17</span>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded p-2.5 font-mono text-[10px] text-emerald-400 space-y-1 h-[260px] overflow-y-auto">
                {telemetry.uartLogs.map((log, idx) => (
                  <div key={idx} className="leading-tight">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: EVIDENCE & DOSSIER */}
        {activeTab === 'evidence' && (
          <div className="space-y-2.5">
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                Dossier Técnico y Evidencia Oficial
              </span>
              <div className="space-y-2 text-[10px] text-slate-300 leading-relaxed">
                <div>
                  <span className="font-bold text-slate-100">Variant ID:</span>{' '}
                  <code className="text-emerald-400">{ebaz4206ShieldDefinition.variantId}</code>
                </div>
                <div>
                  <span className="font-bold text-slate-100">Dimensiones Físicas:</span>{' '}
                  100.0 mm × 40.0 mm × 12.0 mm (Espesor PCB: 1.6 mm FR4).
                </div>
                <div>
                  <span className="font-bold text-slate-100">Fuentes Primarias:</span>
                  <ul className="list-disc pl-4 mt-1 space-y-1 text-slate-400">
                    {EBAZ4206_SHIELD_EVIDENCE_SOURCES.map((s) => (
                      <li key={s.id}>
                        <span className="text-slate-200 font-medium">{s.title}</span>
                        <div className="text-[9px] text-slate-400">{s.claims.join('; ')}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-1.5">
              <span className="font-semibold text-slate-200">Matriz de Fidelidad por Capacidad</span>
              <div className="space-y-1 font-mono text-[9px]">
                {ebaz4206ShieldDefinition.fidelityMatrix.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-1.5 rounded bg-slate-950/60 border border-slate-800 flex items-center justify-between"
                  >
                    <span className="text-slate-300">{item.capability}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/30 text-emerald-400 font-bold">
                      {item.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
