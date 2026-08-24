import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { WalnutPiPicoWModel } from '../../engine/walnutPiPicoW/model';
import { walnutPiPicoWDefinition, WALNUT_PI_PICOW_EVIDENCE_SOURCES } from '../../catalog/walnutPiPicoW/definition';
import { Cpu, Terminal, Wifi, ShieldCheck, Zap, Sparkles, ExternalLink, AlertTriangle, Play, ToggleLeft, ToggleRight } from 'lucide-react';

interface WalnutPiPanelProps {
  instanceId?: string;
}

export function WalnutPiPicoWControlPanel({ instanceId = 'walnutpi-picow-1' }: WalnutPiPanelProps) {
  const components = useStore(state => state.components);
  const walnutInstance = components.find(c => c.id === instanceId || c.type === 'walnutpi_picow');
  const [model] = useState(() => new WalnutPiPicoWModel());
  const [telemetry, setTelemetry] = useState(model.state);
  const [activeTab, setActiveTab] = useState<'system' | 'wifi_ai' | 'repl' | 'evidence'>('system');
  const [replInput, setReplInput] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry({ ...model.state });
    }, 300);
    return () => clearInterval(interval);
  }, [model]);

  if (!walnutInstance) return null;

  const handleSendRepl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replInput.trim()) return;
    model.executeMicroPythonCommand(replInput);
    setReplInput('');
  };

  return (
    <div className="absolute top-20 right-6 z-10 w-96 rounded-xl border border-neutral-800 bg-neutral-950/90 p-4 shadow-2xl backdrop-blur-md text-neutral-200 pointer-events-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-100 flex items-center gap-1.5">
              WalnutPi PicoW
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-mono text-emerald-300 border border-emerald-500/30">
                ESP32-S3
              </span>
            </h3>
            <span className="text-[10px] text-neutral-400 font-mono">ID: {walnutInstance.id}</span>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${telemetry.status === 'running_micropython' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400 animate-pulse'}`} />
          <span className="text-[10px] font-mono uppercase text-neutral-300">
            {telemetry.status === 'running_micropython' ? 'MicroPython v1.22' : telemetry.status}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-800/80 pb-2 mb-3 text-xs">
        <button 
          onClick={() => setActiveTab('system')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'system' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Cpu className="h-3.5 w-3.5" /> Hardware
        </button>
        <button 
          onClick={() => setActiveTab('wifi_ai')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'wifi_ai' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Wifi className="h-3.5 w-3.5" /> Wi-Fi & AI
        </button>
        <button 
          onClick={() => setActiveTab('repl')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'repl' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Terminal className="h-3.5 w-3.5" /> WebREPL
        </button>
        <button 
          onClick={() => setActiveTab('evidence')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'evidence' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> Auditoría
        </button>
      </div>

      {/* Tab: Hardware System */}
      {activeTab === 'system' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            {/* Core 0 */}
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-neutral-400">Core 0 (Xtensa LX7)</span>
                <span className="text-[9px] font-mono text-emerald-400">240 MHz</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm font-semibold text-neutral-100">{telemetry.core0LoadPercent}%</span>
                <span className="text-[10px] text-neutral-400">{telemetry.temperatureC}°C</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-emerald-400 h-full transition-all duration-300" style={{ width: `${telemetry.core0LoadPercent}%` }} />
              </div>
            </div>

            {/* Core 1 */}
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-neutral-400">Core 1 (AI Vector)</span>
                <span className="text-[9px] font-mono text-sky-400">240 MHz</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm font-semibold text-sky-300">{telemetry.core1LoadPercent}%</span>
                <span className="text-[10px] text-neutral-400 font-mono">ESP-NN</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-sky-400 h-full transition-all duration-300" style={{ width: `${telemetry.core1LoadPercent}%` }} />
              </div>
            </div>
          </div>

          {/* Memory Distribution */}
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80 space-y-2">
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-neutral-400">SRAM Interna (512 KB):</span>
                <span className="font-mono text-neutral-200 font-semibold">{telemetry.sramUsedKb} KB / {telemetry.sramTotalKb} KB</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full" style={{ width: `${(telemetry.sramUsedKb / telemetry.sramTotalKb) * 100}%` }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-neutral-400">PSRAM Externa (8 MB Octal):</span>
                <span className="font-mono text-purple-300 font-semibold">{telemetry.psramUsedMb} MB / {telemetry.psramTotalMb} MB</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-purple-400 h-full" style={{ width: `${(telemetry.psramUsedMb / telemetry.psramTotalMb) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* Interactive Hardware Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => model.toggleLed()}
              className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-xs font-medium transition-colors ${telemetry.userLedGp46 ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400'}`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>LED GP46: {telemetry.userLedGp46 ? 'ON' : 'OFF'}</span>
            </button>

            <button 
              onClick={() => model.pressButton()}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-medium transition-colors active:scale-95"
            >
              <span>Presionar KEY (GP0)</span>
            </button>
          </div>

          <button 
            onClick={() => model.reboot()}
            className="w-full flex items-center justify-center gap-1.5 bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700/60 rounded-lg py-2 text-xs font-medium transition-colors active:scale-95"
          >
            <span>Reiniciar MicroPython VM</span>
          </button>
        </div>
      )}

      {/* Tab: Wi-Fi & AI Vector */}
      {activeTab === 'wifi_ai' && (
        <div className="space-y-3 text-xs">
          {/* Wi-Fi Status */}
          <div className="rounded-lg bg-neutral-900/80 p-3 border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-200 flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5 text-sky-400" /> Red Wi-Fi 802.11 b/g/n
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {telemetry.wifiStatus.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-neutral-400 pt-1">
              <div>SSID: <span className="font-mono text-neutral-200">{telemetry.wifiSsid}</span></div>
              <div>RSSI: <span className="font-mono text-neutral-200">{telemetry.wifiRssi} dBm</span></div>
              <div className="col-span-2">IP Local: <span className="font-mono text-emerald-400">{telemetry.ipAddress}</span></div>
            </div>
          </div>

          {/* Vector AI Accelerators */}
          <div className="rounded-lg bg-neutral-900/80 p-3 border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-200 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-purple-400" /> Aceleración Vectorial ESP-NN
              </span>
              {telemetry.aiInferenceTimeMs > 0 && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  {telemetry.aiInferenceTimeMs} ms
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button 
                onClick={() => model.setVectorAiTask('face_recognition_espnn')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.vectorAiTask === 'face_recognition_espnn' ? 'bg-purple-500/20 border-purple-500/50 text-purple-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                Face Detection (INT8)
              </button>
              <button 
                onClick={() => model.setVectorAiTask('keyword_spotting')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.vectorAiTask === 'keyword_spotting' ? 'bg-purple-500/20 border-purple-500/50 text-purple-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                Wake Word (KWS)
              </button>
              <button 
                onClick={() => model.setVectorAiTask('idle')}
                className={`col-span-2 py-1 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.vectorAiTask === 'idle' ? 'bg-purple-500/20 border-purple-500/50 text-purple-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                AI Standby
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab: MicroPython WebREPL */}
      {activeTab === 'repl' && (
        <div className="space-y-2">
          <div className="h-44 w-full rounded-lg bg-neutral-950 p-2.5 font-mono text-[10px] text-emerald-400/90 overflow-y-auto border border-neutral-800 space-y-1">
            {telemetry.replLogs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">{log}</div>
            ))}
          </div>

          <form onSubmit={handleSendRepl} className="flex gap-1.5">
            <input 
              type="text" 
              value={replInput}
              onChange={(e) => setReplInput(e.target.value)}
              placeholder="import machine; led = machine.Pin(46)..."
              className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-neutral-200 focus:outline-none focus:border-emerald-500/50"
            />
            <button 
              type="submit"
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-neutral-950 font-semibold rounded-lg text-xs transition-colors"
            >
              Ejecutar
            </button>
          </form>
        </div>
      )}

      {/* Tab: Evidence & Audit */}
      {activeTab === 'evidence' && (
        <div className="space-y-2.5 text-xs">
          {/* SEO Spam Audit Banner */}
          <div className="rounded-lg bg-amber-500/10 p-2.5 border border-amber-500/30 text-amber-200 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[11px]">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Auditoría de Reclamos en el Título de Venta</span>
            </div>
            <p className="text-[10px] text-amber-300/80 leading-relaxed">
              El anuncio incluye palabras clave engañosas: <code className="bg-amber-950/80 px-1 py-0.5 rounded">6Tops computing power</code> y <code className="bg-amber-950/80 px-1 py-0.5 rounded">Rockchip RK3588</code>. La placa física es una <strong>WalnutPi PicoW</strong> auténtica basada en el SoC <strong>Espressif ESP32-S3</strong> con instrucciones vectoriales TinyML, no un procesador Rockchip RK3588.
            </p>
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1.5">
            <span className="text-[10px] font-semibold text-neutral-300 block">Matriz de Fidelidad del Gemelo</span>
            {walnutPiPicoWDefinition.fidelityMatrix.map((f, i) => (
              <div key={i} className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">{f.capability}</span>
                <span className="font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">{f.level}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-semibold text-neutral-300 block mb-1">Fuentes Técnicas:</span>
            {WALNUT_PI_PICOW_EVIDENCE_SOURCES.map(src => (
              <a 
                key={src.id} 
                href={src.url} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between text-[10px] text-neutral-400 hover:text-emerald-400 py-0.5 group"
              >
                <span>{src.title}</span>
                <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
