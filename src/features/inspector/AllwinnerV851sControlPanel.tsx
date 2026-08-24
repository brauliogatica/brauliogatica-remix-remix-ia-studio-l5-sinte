import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { AllwinnerV851sModel } from '../../engine/allwinnerV851s/model';
import { allwinnerV851sDefinition, ALLWINNER_V851S_EVIDENCE_SOURCES } from '../../catalog/allwinnerV851s/definition';
import { Cpu, Terminal, Eye, ShieldCheck, Zap, Video, ExternalLink, AlertTriangle, Play } from 'lucide-react';

interface V851sPanelProps {
  instanceId?: string;
}

export function AllwinnerV851sControlPanel({ instanceId = 'allwinner-v851s-1' }: V851sPanelProps) {
  const components = useStore(state => state.components);
  const v851sInstance = components.find(c => c.id === instanceId || c.type === 'allwinner_v851s');
  const [model] = useState(() => new AllwinnerV851sModel());
  const [telemetry, setTelemetry] = useState(model.state);
  const [activeTab, setActiveTab] = useState<'soc' | 'ai_isp' | 'console' | 'evidence'>('soc');

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry({ ...model.state });
    }, 300);
    return () => clearInterval(interval);
  }, [model]);

  if (!v851sInstance) return null;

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
              Allwinner V851s
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-mono text-emerald-300 border border-emerald-500/30">
                QFN-88 SiP
              </span>
            </h3>
            <span className="text-[10px] text-neutral-400 font-mono">ID: {v851sInstance.id}</span>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${telemetry.status === 'running' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]' : 'bg-amber-400 animate-pulse'}`} />
          <span className="text-[10px] font-mono uppercase text-neutral-300">
            {telemetry.status === 'running' ? 'AMP ACTIVE (1.0GHz)' : telemetry.status}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-800/80 pb-2 mb-3 text-xs">
        <button 
          onClick={() => setActiveTab('soc')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'soc' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Cpu className="h-3.5 w-3.5" /> Arquitectura Dual
        </button>
        <button 
          onClick={() => setActiveTab('ai_isp')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'ai_isp' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Eye className="h-3.5 w-3.5" /> NPU & ISP 5M
        </button>
        <button 
          onClick={() => setActiveTab('console')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'console' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Terminal className="h-3.5 w-3.5" /> UART Tina Linux
        </button>
        <button 
          onClick={() => setActiveTab('evidence')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'evidence' ? 'bg-neutral-800 text-emerald-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> Expediente
        </button>
      </div>

      {/* Tab: Dual Core Heterogeneous SoC */}
      {activeTab === 'soc' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            {/* Cortex-A7 Primary Core */}
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-neutral-400">ARM Cortex-A7</span>
                <span className="text-[9px] font-mono text-emerald-400">1.0 GHz</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm font-semibold text-neutral-100">{telemetry.cortexA7LoadPercent}%</span>
                <span className="text-[10px] text-neutral-400">{telemetry.temperatureC}°C</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-emerald-400 h-full transition-all duration-300" style={{ width: `${telemetry.cortexA7LoadPercent}%` }} />
              </div>
            </div>

            {/* XuanTie E907 RISC-V Co-processor */}
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] text-neutral-400">XuanTie E907 RV</span>
                <span className="text-[9px] font-mono text-sky-400">600 MHz</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs font-semibold text-sky-300">FreeRTOS</span>
                <span className="text-[10px] text-neutral-400 font-mono">{telemetry.openAmpMsgCount} msgs</span>
              </div>
              <div className="text-[9px] text-neutral-400 mt-1">OpenAMP IPC Active</div>
            </div>
          </div>

          {/* Embedded DDR2 SiP specs */}
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">Memoria DDR2 SiP Embebida:</span>
              <span className="font-mono text-neutral-200 font-semibold">{telemetry.ddr2UsageMb} MB / {telemetry.ddr2TotalMb} MB</span>
            </div>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div className="bg-purple-400 h-full transition-all duration-300" style={{ width: `${(telemetry.ddr2UsageMb / telemetry.ddr2TotalMb) * 100}%` }} />
            </div>
            <div className="flex items-center justify-between text-[10px] text-neutral-400 pt-0.5">
              <span>Encapsulado Físico:</span>
              <span className="font-mono text-emerald-400">QFN-88 (9x9mm 0.35mm pitch + EPAD)</span>
            </div>
          </div>

          {/* Actions */}
          <button 
            onClick={() => model.triggerFelMode()}
            className="w-full flex items-center justify-center gap-1.5 bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700/60 rounded-lg py-2 text-xs font-medium transition-colors active:scale-95"
          >
            <Zap className="h-3.5 w-3.5 text-amber-400" /> Reiniciar en Modo FEL (Allwinner USB Flash)
          </button>
        </div>
      )}

      {/* Tab: NPU AI & ISP Pipeline */}
      {activeTab === 'ai_isp' && (
        <div className="space-y-3 text-xs">
          <div className="rounded-lg bg-neutral-900/80 p-3 border border-neutral-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-neutral-200">Acelerador NPU (0.5 TOPS)</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {telemetry.npuInferenceFps} FPS Real-time
              </span>
            </div>

            {/* Model Selection Buttons */}
            <div className="grid grid-cols-2 gap-1.5">
              <button 
                onClick={() => model.setNpuModel('yolov5s_person')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.npuModel === 'yolov5s_person' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                YOLOv5s Person (INT8)
              </button>
              <button 
                onClick={() => model.setNpuModel('facedetect_retina')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.npuModel === 'facedetect_retina' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                RetinaFace (5M DVP)
              </button>
              <button 
                onClick={() => model.setNpuModel('mobilenetv2_cls')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.npuModel === 'mobilenetv2_cls' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                MobileNetV2 (1000 Clases)
              </button>
              <button 
                onClick={() => model.setNpuModel('idle')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.npuModel === 'idle' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                NPU Standby / Idle
              </button>
            </div>
          </div>

          {/* ISP & Video Hardware Encoder */}
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1.5">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-neutral-400">HawkView 6.0 ISP:</span>
              <span className="font-mono text-neutral-200">5MP @ 25 FPS HDR (MIPI CSI 2-Lane)</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-neutral-400">Codificador Hardware:</span>
              <div className="flex gap-1">
                {(['H.265', 'H.264', 'JPEG'] as const).map(codec => (
                  <button
                    key={codec}
                    onClick={() => model.setEncoderCodec(codec)}
                    className={`px-1.5 py-0.5 rounded text-[9px] font-mono border ${telemetry.encoderCodec === codec ? 'bg-purple-500/20 border-purple-500/50 text-purple-300' : 'bg-neutral-800 border-neutral-700 text-neutral-400'}`}
                  >
                    {codec}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: UART Console */}
      {activeTab === 'console' && (
        <div className="space-y-2">
          <div className="h-48 w-full rounded-lg bg-neutral-950 p-2.5 font-mono text-[10px] text-emerald-400/90 overflow-y-auto border border-neutral-800 space-y-1">
            {telemetry.consoleLogs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">{log}</div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Evidence & Listing Audit */}
      {activeTab === 'evidence' && (
        <div className="space-y-2.5 text-xs">
          {/* Discrepancy Alert Banner */}
          <div className="rounded-lg bg-amber-500/10 p-2.5 border border-amber-500/30 text-amber-200 space-y-1">
            <div className="flex items-center gap-1.5 font-semibold text-[11px]">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Auditoría de Reclamos Comerciales vs Realidad</span>
            </div>
            <p className="text-[10px] text-amber-300/80 leading-relaxed">
              El título de AliExpress dice <code className="bg-amber-950/80 px-1 py-0.5 rounded">QFN-44</code> y <code className="bg-amber-950/80 px-1 py-0.5 rounded">5.0T NPU</code>. El fabricante Allwinner especifica el V851s como <strong className="text-amber-200">QFN-88 (88 pines)</strong> y NPU de <strong className="text-amber-200">0.5 TOPS</strong>.
            </p>
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1.5">
            <span className="text-[10px] font-semibold text-neutral-300 block">Matriz de Fidelidad (L0 - L3)</span>
            {allwinnerV851sDefinition.fidelityMatrix.map((f, i) => (
              <div key={i} className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">{f.capability}</span>
                <span className="font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">{f.level}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-semibold text-neutral-300 block mb-1">Hojas de Datos Oficiales:</span>
            {ALLWINNER_V851S_EVIDENCE_SOURCES.map(src => (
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
