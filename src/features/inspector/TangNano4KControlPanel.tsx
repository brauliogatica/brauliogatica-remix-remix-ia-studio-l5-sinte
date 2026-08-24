import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { TangNano4KModel } from '../../engine/tangNano4K/model';
import { tangNano4KDefinition, TANG_NANO_4K_EVIDENCE_SOURCES } from '../../catalog/tangNano4K/definition';
import { Cpu, Terminal, Tv, ShieldCheck, Camera, RefreshCw, Layers, ExternalLink, Play, Radio } from 'lucide-react';

interface TangNanoPanelProps {
  instanceId?: string;
}

export function TangNano4KControlPanel({ instanceId = 'tang-nano-4k-1' }: TangNanoPanelProps) {
  const components = useStore(state => state.components);
  const tangInstance = components.find(c => c.id === instanceId || c.type === 'tang_nano_4k');
  const [model] = useState(() => new TangNano4KModel());
  const [telemetry, setTelemetry] = useState(model.state);
  const [activeTab, setActiveTab] = useState<'fpga' | 'hdmi' | 'jtag' | 'evidence'>('fpga');
  const interactComponent = useStore(state => state.interactComponent);

  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetry({ ...model.state });
      if (tangInstance?.id) {
        const curSim = useStore.getState().simulationState[tangInstance.id];
        if (curSim?.doneLedOn !== model.state.doneLedOn) {
          interactComponent(tangInstance.id, 'doneLedOn', model.state.doneLedOn);
        }
        if (curSim?.userLedOn !== model.state.userLedOn) {
          interactComponent(tangInstance.id, 'userLedOn', model.state.userLedOn);
        }
      }
    }, 300);
    return () => clearInterval(interval);
  }, [model, tangInstance?.id, interactComponent]);

  if (!tangInstance) return null;

  return (
    <div className="absolute top-20 right-6 z-10 w-96 rounded-xl border border-neutral-800 bg-neutral-950/90 p-4 shadow-2xl backdrop-blur-md text-neutral-200 pointer-events-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-100 flex items-center gap-1.5">
              Sipeed Tang Nano 4K
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-mono text-sky-300 border border-sky-500/30">
                GW1NSR-4C
              </span>
            </h3>
            <span className="text-[10px] text-neutral-400 font-mono">ID: {tangInstance.id}</span>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${telemetry.status === 'configured_running' ? 'bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]' : 'bg-amber-400 animate-pulse'}`} />
          <span className="text-[10px] font-mono uppercase text-neutral-300">
            {telemetry.status === 'configured_running' ? 'DONE (135MHz)' : telemetry.status}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-800/80 pb-2 mb-3 text-xs">
        <button 
          onClick={() => setActiveTab('fpga')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'fpga' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Layers className="h-3.5 w-3.5" /> Lógica & CPU
        </button>
        <button 
          onClick={() => setActiveTab('hdmi')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'hdmi' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Tv className="h-3.5 w-3.5" /> HDMI / Cámara
        </button>
        <button 
          onClick={() => setActiveTab('jtag')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'jtag' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Terminal className="h-3.5 w-3.5" /> JTAG / Logs
        </button>
        <button 
          onClick={() => setActiveTab('evidence')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'evidence' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> Expediente
        </button>
      </div>

      {/* Tab: FPGA & Core Status */}
      {activeTab === 'fpga' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <span className="text-[10px] text-neutral-400 block mb-0.5">LUT4 Fabric (4608 LUTs)</span>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm font-semibold text-sky-400">{telemetry.lutUtilization}</span>
                <span className="text-[10px] text-neutral-400">{telemetry.lutPercent}%</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-sky-400 h-full transition-all duration-300" style={{ width: `${telemetry.lutPercent}%` }} />
              </div>
            </div>

            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80">
              <span className="text-[10px] text-neutral-400 block mb-0.5">PSRAM 64Mbit (8MB)</span>
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-sm font-semibold text-emerald-400">{telemetry.psramUsedMb} MB</span>
                <span className="text-[10px] text-neutral-400">/ 8.0 MB</span>
              </div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                <div className="bg-emerald-400 h-full transition-all duration-300" style={{ width: `${(telemetry.psramUsedMb / 8.0) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* Hard Core & PLL specs */}
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">ARM Cortex-M3 Hard Core:</span>
              <span className="font-mono text-sky-300 font-semibold">Activo @ 135 MHz</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">PLL0 Lock (27MHz Oscillator):</span>
              <span className="font-mono text-emerald-400">LOCKED (135MHz / 27MHz)</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">SPI NOR Flash (PUYA):</span>
              <span className="font-mono text-neutral-200">32Mbit (4MB Quad-SPI)</span>
            </div>
          </div>

          {/* Interactive Hardware Buttons */}
          <div className="flex gap-2 pt-1">
            <button 
              onMouseDown={() => model.pressKey(1)}
              onMouseUp={() => model.releaseKey(1)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-lg py-2 text-xs font-medium transition-colors active:scale-95"
            >
              <Radio className="h-3.5 w-3.5" /> Pulsar S1 (KEY1)
            </button>
            <button 
              onMouseDown={() => model.pressKey(2)}
              onMouseUp={() => model.releaseKey(2)}
              className="flex-1 flex items-center justify-center gap-1.5 bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700/60 rounded-lg py-2 text-xs font-medium transition-colors active:scale-95"
            >
              <RefreshCw className="h-3.5 w-3.5 text-sky-400" /> Reset S2 (KEY2)
            </button>
          </div>
        </div>
      )}

      {/* Tab: HDMI Video & OV2640 Camera */}
      {activeTab === 'hdmi' && (
        <div className="space-y-3 text-xs">
          <div className="rounded-lg bg-neutral-900/80 p-3 border border-neutral-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-neutral-200">Salida HDMI Type-A (TMDS)</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-500/20 text-sky-300 border border-sky-500/40">
                {telemetry.hdmiResolution}
              </span>
            </div>

            {/* Simulated HDMI Monitor Screen */}
            <div className="relative aspect-video w-full rounded-md bg-neutral-950 border border-neutral-800 overflow-hidden flex items-center justify-center">
              {telemetry.hdmiPattern === 'ov2640_cam' && (
                <div className="w-full h-full p-2 relative flex flex-col justify-between bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900">
                  <div className="flex justify-between text-[9px] font-mono text-sky-300 bg-neutral-900/80 px-2 py-0.5 rounded backdrop-blur">
                    <span>OV2640 DVP: 1600x1200 RGB565</span>
                    <span>{telemetry.cameraFps} FPS</span>
                  </div>
                  <div className="flex items-center justify-center">
                    <div className="rounded-full border border-dashed border-sky-400/60 p-4 text-sky-400 animate-pulse">
                      <Camera className="h-6 w-6" />
                    </div>
                  </div>
                  <div className="text-[9px] font-mono text-neutral-400 flex justify-between">
                    <span>DVP 24-Pin FPC Active</span>
                    <span className="text-emerald-400">HDMI TMDS Synced</span>
                  </div>
                </div>
              )}

              {telemetry.hdmiPattern === 'color_bars' && (
                <div className="w-full h-full flex">
                  <div className="flex-1 bg-white" />
                  <div className="flex-1 bg-yellow-400" />
                  <div className="flex-1 bg-cyan-400" />
                  <div className="flex-1 bg-green-500" />
                  <div className="flex-1 bg-fuchsia-500" />
                  <div className="flex-1 bg-red-600" />
                  <div className="flex-1 bg-blue-600" />
                </div>
              )}

              {telemetry.hdmiPattern === 'mandelbrot_fractal' && (
                <div className="w-full h-full bg-gradient-to-r from-purple-950 via-pink-900 to-amber-900 flex items-center justify-center text-[10px] font-mono text-amber-200">
                  <span>Mandelbrot HW Accelerator 60FPS</span>
                </div>
              )}

              {telemetry.hdmiPattern === 'terminal_matrix' && (
                <div className="w-full h-full bg-black p-2 font-mono text-[9px] text-emerald-400 overflow-hidden">
                  <div>GW1NSR-4C GOWIN FPGA READY</div>
                  <div>Cortex-M3 UART TX/RX 115200</div>
                  <div>HDMI Output: 1280x720p 60Hz TMDS</div>
                  <div>PSRAM 64Mbit DMA Framebuffer OK</div>
                </div>
              )}
            </div>

            {/* Pattern Switchers */}
            <div className="grid grid-cols-2 gap-1.5 mt-2.5">
              <button 
                onClick={() => model.setHdmiPattern('ov2640_cam')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.hdmiPattern === 'ov2640_cam' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                Cámara OV2640
              </button>
              <button 
                onClick={() => model.setHdmiPattern('color_bars')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.hdmiPattern === 'color_bars' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                Barras de Color SMPTE
              </button>
              <button 
                onClick={() => model.setHdmiPattern('mandelbrot_fractal')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.hdmiPattern === 'mandelbrot_fractal' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                Fractal Mandelbrot HW
              </button>
              <button 
                onClick={() => model.setHdmiPattern('terminal_matrix')}
                className={`py-1.5 px-2 rounded text-[10px] font-medium border transition-colors ${telemetry.hdmiPattern === 'terminal_matrix' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                Terminal de Texto OSD
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab: JTAG Program & Serial */}
      {activeTab === 'jtag' && (
        <div className="space-y-2">
          <div className="h-44 w-full rounded-lg bg-neutral-950 p-2.5 font-mono text-[10px] text-sky-400/90 overflow-y-auto border border-neutral-800 space-y-1">
            {telemetry.jtagLogs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">{log}</div>
            ))}
          </div>
          <button 
            onClick={() => model.reprogramBitstream()}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/30 text-sky-300 transition-colors"
          >
            <Play className="h-3.5 w-3.5" /> Re-sintetizar y Grabar Bitstream (openFPGALoader)
          </button>
        </div>
      )}

      {/* Tab: Evidence & BOM Gates */}
      {activeTab === 'evidence' && (
        <div className="space-y-2.5 text-xs">
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1.5">
            <span className="text-[10px] font-semibold text-neutral-300 block">Matriz de Fidelidad (L0 - L3)</span>
            {tangNano4KDefinition.fidelityMatrix.map((f, i) => (
              <div key={i} className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">{f.capability}</span>
                <span className="font-mono text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded border border-sky-500/20">{f.level}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-semibold text-neutral-300 block mb-1">Fuentes Oficiales & Expediente:</span>
            {TANG_NANO_4K_EVIDENCE_SOURCES.map(src => (
              <a 
                key={src.id} 
                href={src.url} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between text-[10px] text-neutral-400 hover:text-sky-400 py-0.5 group"
              >
                <span>{src.title}</span>
                <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100" />
              </a>
            ))}
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 text-[10px] text-neutral-400 space-y-1">
            <div className="flex justify-between">
              <span>BOM Compra:</span>
              <span className="text-sky-400 font-mono font-semibold">VERIFICADO (MPN: TANG-NANO-4K-OV2640)</span>
            </div>
            <div className="flex justify-between">
              <span>Header Mating:</span>
              <span className="text-neutral-300 font-mono">2.54mm DIP-30 (17.78mm)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
