import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { LuckfoxPicoModel } from '../../engine/luckfox/model';
import { luckfoxPicoPlusDefinition, LUCKFOX_EVIDENCE_SOURCES } from '../../catalog/luckfoxPicoPlus/definition';
import { Cpu, Terminal, Network, ShieldCheck, Camera, Power, RefreshCw, Layers, ExternalLink } from 'lucide-react';

interface LuckfoxPanelProps {
  instanceId?: string;
}

export function LuckfoxPicoControlPanel({ instanceId = 'luckfox-pico-plus-1' }: LuckfoxPanelProps) {
  const components = useStore(state => state.components);
  const luckfoxInstance = components.find(c => c.id === instanceId || c.type === 'luckfox_pico_plus');
  const [model] = useState(() => new LuckfoxPicoModel());
  const [telemetry, setTelemetry] = useState(model.state);
  const [activeTab, setActiveTab] = useState<'status' | 'npu' | 'serial' | 'pinout' | 'evidence'>('status');
  const interactComponent = useStore(state => state.interactComponent);

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry({ ...model.state });
      if (luckfoxInstance?.id) {
        const cur = useStore.getState().simulationState[luckfoxInstance.id]?.actLedOn;
        if (cur !== model.state.actLedOn) {
          interactComponent(luckfoxInstance.id, 'actLedOn', model.state.actLedOn);
        }
      }
    }, 400);
    return () => clearInterval(interval);
  }, [model, luckfoxInstance?.id, interactComponent]);

  if (!luckfoxInstance) return null;

  return (
    <div className="absolute top-20 left-6 z-10 w-96 rounded-xl border border-neutral-800 bg-neutral-950/90 p-4 shadow-2xl backdrop-blur-md text-neutral-200 pointer-events-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-100 flex items-center gap-1.5">
              Luckfox Pico Plus
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-mono text-emerald-400 border border-emerald-500/30">
                RV1103
              </span>
            </h3>
            <span className="text-[10px] text-neutral-400 font-mono">ID: {luckfoxInstance.id}</span>
          </div>
        </div>

        {/* State Badge */}
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${telemetry.bootState === 'running_linux' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-red-500'}`} />
          <span className="text-[10px] font-mono uppercase text-neutral-300">
            {telemetry.bootState === 'running_linux' ? 'Linux 5.10' : telemetry.bootState}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-800/80 pb-2 mb-3 text-xs">
        <button 
          onClick={() => setActiveTab('status')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'status' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Layers className="h-3.5 w-3.5" /> Estado
        </button>
        <button 
          onClick={() => setActiveTab('npu')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'npu' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Camera className="h-3.5 w-3.5" /> NPU AI
        </button>
        <button 
          onClick={() => setActiveTab('serial')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'serial' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Terminal className="h-3.5 w-3.5" /> Consola
        </button>
        <button 
          onClick={() => setActiveTab('evidence')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'evidence' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> Evidencia
        </button>
      </div>

      {/* Tab: Status */}
      {activeTab === 'status' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <span className="text-[10px] text-neutral-400 block mb-0.5">CPU Cortex-A7 (1.2GHz)</span>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm font-semibold text-emerald-400">{Math.round(telemetry.cpuLoadPercent)}%</span>
                <span className="text-[10px] text-neutral-500">{telemetry.tempCelsius.toFixed(1)} °C</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${telemetry.cpuLoadPercent}%` }} />
              </div>
            </div>

            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <span className="text-[10px] text-neutral-400 block mb-0.5">DDR2 SIP (64MB)</span>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm font-semibold text-blue-400">{telemetry.memoryUsedMb} MB</span>
                <span className="text-[10px] text-neutral-500">/ 64 MB</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-blue-500 h-full transition-all duration-300" style={{ width: `${(telemetry.memoryUsedMb / telemetry.memoryTotalMb) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* Network IPs */}
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400 flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5 text-emerald-400" /> eth0 (RJ45):
              </span>
              <span className="font-mono text-neutral-200">{telemetry.ipEth0}</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400 flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5 text-blue-400" /> usb0 (RNDIS):
              </span>
              <span className="font-mono text-neutral-200">{telemetry.ipUsb0}</span>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex gap-2 pt-1">
            <button 
              onClick={() => model.triggerBoot()}
              className="flex-1 flex items-center justify-center gap-1.5 bg-neutral-800/70 hover:bg-neutral-800 border border-neutral-700/60 rounded-lg py-2 text-xs font-medium transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5 text-amber-400" /> Reiniciar
            </button>
            <button 
              onClick={() => model.powerOff()}
              className="flex-1 flex items-center justify-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg py-2 text-xs font-medium transition-colors"
            >
              <Power className="h-3.5 w-3.5" /> Apagar
            </button>
          </div>
        </div>
      )}

      {/* Tab: NPU AI Vision */}
      {activeTab === 'npu' && (
        <div className="space-y-3 text-xs">
          <div className="rounded-lg bg-neutral-900/80 p-3 border border-neutral-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-neutral-200">Acelerador NPU (0.5 TOPS)</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${telemetry.npuStatus !== 'idle' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-neutral-800 text-neutral-400'}`}>
                {telemetry.npuStatus !== 'idle' ? `YOLOv5 (${telemetry.npuFps} FPS)` : 'Inactivo'}
              </span>
            </div>
            
            {/* Simulated Vision Viewfinder */}
            <div className="relative aspect-video w-full rounded-md bg-neutral-950 border border-neutral-800 overflow-hidden flex items-center justify-center">
              {telemetry.npuStatus !== 'idle' ? (
                <div className="w-full h-full p-2 relative flex flex-col justify-between">
                  <div className="flex justify-between text-[9px] font-mono text-emerald-400 bg-neutral-900/80 px-2 py-0.5 rounded backdrop-blur">
                    <span>MIPI CSI: SC3336 2304x1296</span>
                    <span>RKNN INT8: 18.2ms</span>
                  </div>
                  {/* Bounding box simulation */}
                  <div className="absolute top-6 left-12 w-28 h-20 border border-emerald-400/80 bg-emerald-500/10 rounded flex flex-col justify-between p-1 text-[8px] font-mono text-emerald-300">
                    <span>person 94%</span>
                    <span className="text-right">[x:120, y:80]</span>
                  </div>
                  <div className="text-[9px] font-mono text-neutral-400">RTSP rtsp://192.168.1.120:554/live/0</div>
                </div>
              ) : (
                <span className="text-[11px] text-neutral-500">Cámara / NPU apagados</span>
              )}
            </div>

            <button 
              onClick={() => model.toggleNPUInference()}
              className={`w-full mt-3 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                telemetry.npuStatus !== 'idle'
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              {telemetry.npuStatus !== 'idle' ? 'Detener Inferencia YOLOv5' : 'Iniciar Inferencia NPU (YOLOv5)'}
            </button>
          </div>
        </div>
      )}

      {/* Tab: Serial Console Logs */}
      {activeTab === 'serial' && (
        <div className="space-y-2">
          <div className="h-44 w-full rounded-lg bg-neutral-950 p-2.5 font-mono text-[10px] text-emerald-400/90 overflow-y-auto border border-neutral-800 space-y-1">
            {telemetry.serialLogs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">{log}</div>
            ))}
          </div>
          <span className="text-[10px] text-neutral-500 block text-right font-mono">UART2 Baudrate: 115200 8N1</span>
        </div>
      )}

      {/* Tab: Evidence & BOM Gates */}
      {activeTab === 'evidence' && (
        <div className="space-y-2.5 text-xs">
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1.5">
            <span className="text-[10px] font-semibold text-neutral-300 block">Matriz de Fidelidad (L0 - L3)</span>
            {luckfoxPicoPlusDefinition.fidelityMatrix.map((f, i) => (
              <div key={i} className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">{f.capability}</span>
                <span className="font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">{f.level}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-semibold text-neutral-300 block mb-1">Fuentes Oficiales & Expediente:</span>
            {LUCKFOX_EVIDENCE_SOURCES.map(src => (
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

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 text-[10px] text-neutral-400 space-y-1">
            <div className="flex justify-between">
              <span>BOM Compra:</span>
              <span className="text-emerald-400 font-mono font-semibold">VERIFICADO (MPN: LUCKFOX-PICO-PLUS-128M)</span>
            </div>
            <div className="flex justify-between">
              <span>Header Mating:</span>
              <span className="text-neutral-300 font-mono">2.54mm DIP-40 (17.78mm)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
