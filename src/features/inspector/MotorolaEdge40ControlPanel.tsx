import React, { useState, useEffect, useRef } from 'react';
import { 
  Smartphone, 
  Cpu, 
  Zap, 
  Activity, 
  Terminal, 
  Layers, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  Play, 
  RotateCw, 
  Wifi, 
  Bluetooth, 
  BatteryCharging, 
  ShieldCheck,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
  Cable
} from 'lucide-react';
import { useStore } from '../../store';
import { checkUsbCLink } from '../../utils/usbCConnection';
import { MotorolaEdge40Model, MotorolaEdge40State } from '../../engine/motorolaEdge40/model';
import { 
  motorolaEdge40Definition, 
  MOTOROLA_EDGE40_EVIDENCE_SOURCES 
} from '../../catalog/motorolaEdge40/definition';

interface PanelProps {
  instanceId?: string;
  embedded?: boolean;
}

// Global map storing independent digital twin runtime models per phone instance ID
const modelMap = new Map<string, MotorolaEdge40Model>();

function getOrCreateModel(id: string): MotorolaEdge40Model {
  if (!modelMap.has(id)) {
    modelMap.set(id, new MotorolaEdge40Model());
  }
  return modelMap.get(id)!;
}

export function MotorolaEdge40ControlPanel({ instanceId, embedded = false }: PanelProps) {
  const components = useStore(state => state.components);
  const wires = useStore(state => state.wires);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const setSimulationState = useStore(state => state.setSimulationState);
  const connectUsbCLink = useStore(state => state.connectUsbCLink);
  const disconnectUsbCLink = useStore(state => state.disconnectUsbCLink);

  // Find all Motorola Edge 40 instances
  const phoneComponents = components.filter(c => c.type === 'motorola_edge40');
  const hasEsp32 = components.some(c => c.type === 'waveshare_esp32_display');
  const usbCLink = checkUsbCLink(components, wires);

  // Determine active instance
  const activeInstance = 
    phoneComponents.find(c => c.id === selectedComponentId) ||
    phoneComponents.find(c => c.id === instanceId) ||
    phoneComponents[0];

  const model = activeInstance ? getOrCreateModel(activeInstance.id) : null;
  const [telemetry, setTelemetry] = useState<MotorolaEdge40State | null>(model ? model.state : null);
  const [activeTab, setActiveTab] = useState<'overview' | 'opencl' | 'npu' | 'termux' | 'evidence'>('overview');
  const [termuxInput, setTermuxInput] = useState('');
  const [benchmarking, setBenchmarking] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  // Polling loop to sync store simulation state with independent model
  useEffect(() => {
    if (!model || !activeInstance) return;

    const interval = setInterval(() => {
      const current = { ...model.state };
      setTelemetry(current);
      setSimulationState(activeInstance.id, current);
    }, 200);

    return () => clearInterval(interval);
  }, [model, activeInstance?.id, setSimulationState]);

  if (!activeInstance || !model || !telemetry) return null;

  const handleSendTermux = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termuxInput.trim()) return;
    model.executeTermuxCommand(termuxInput);
    setTermuxInput('');
  };

  const handleRunOpenCl = async () => {
    setBenchmarking(true);
    await model.runOpenClBenchmark();
    setBenchmarking(false);
  };

  const handleRunNpu = async () => {
    setBenchmarking(true);
    await model.runNpuInference();
    setBenchmarking(false);
  };

  return (
    <div className={`${embedded ? 'relative w-full max-h-none' : `fixed bottom-6 right-6 z-40 ${isMinimized ? 'w-80 h-14' : 'w-[480px] max-h-[640px]'}`} flex flex-col rounded-2xl border border-sky-500/30 bg-neutral-950/95 shadow-2xl backdrop-blur-xl transition-all duration-300`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800/80 px-4 py-3 bg-neutral-900/50 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <Smartphone className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-semibold text-neutral-100">
                Motorola Edge 40
              </h3>
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-mono text-sky-300 font-semibold">
                Dimensity 8020
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-neutral-400 font-mono">
              {phoneComponents.length > 1 ? (
                <select
                  value={activeInstance.id}
                  onChange={(e) => setSelectedComponentId(e.target.value)}
                  className="bg-neutral-900 border border-neutral-700 rounded px-1.5 py-0.5 text-[10px] text-sky-300 outline-none"
                >
                  {phoneComponents.map((c, i) => (
                    <option key={c.id} value={c.id}>
                      Instancia {i + 1} ({c.id.substring(0, 8)})
                    </option>
                  ))}
                </select>
              ) : (
                <span>ID: {activeInstance.id.substring(0, 12)}</span>
              )}
              <span>•</span>
              <span className="text-emerald-400 font-medium">$349.990 CLP</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => useStore.getState().duplicateComponent(activeInstance.id)}
            title="Duplicar gemelo digital (Copia funcional independiente)"
            className="flex items-center gap-1 text-[10px] bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 px-2 py-1 rounded-lg transition-colors"
          >
            <Sparkles className="h-3 w-3" />
            Duplicar
          </button>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          >
            {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            onClick={() => setSelectedComponentId(null)}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Navigation Tabs */}
          <div className="flex items-center border-b border-neutral-800/80 px-2 py-1.5 bg-neutral-900/30 gap-1 overflow-x-auto text-[11px] font-medium">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${activeTab === 'overview' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' : 'text-neutral-400 hover:text-neutral-200'}`}
            >
              <Cpu className="h-3.5 w-3.5" />
              SoC & Clúster
            </button>
            <button
              onClick={() => setActiveTab('opencl')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${activeTab === 'opencl' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-neutral-400 hover:text-neutral-200'}`}
            >
              <Zap className="h-3.5 w-3.5" />
              Mali-G77 (OpenCL)
            </button>
            <button
              onClick={() => setActiveTab('npu')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${activeTab === 'npu' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'text-neutral-400 hover:text-neutral-200'}`}
            >
              <Activity className="h-3.5 w-3.5" />
              NPU 570
            </button>
            <button
              onClick={() => setActiveTab('termux')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${activeTab === 'termux' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-neutral-400 hover:text-neutral-200'}`}
            >
              <Terminal className="h-3.5 w-3.5" />
              Termux CLI
            </button>
            <button
              onClick={() => setActiveTab('evidence')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${activeTab === 'evidence' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' : 'text-neutral-400 hover:text-neutral-200'}`}
            >
              <FileText className="h-3.5 w-3.5" />
              Expediente
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4 overflow-y-auto max-h-[480px] space-y-4 text-xs">
            {/* TAB 1: OVERVIEW & SOC */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* USB-C Interconnect Card */}
                {hasEsp32 && (
                  <div className={`rounded-xl border p-3 transition-all ${
                    usbCLink.isConnected 
                      ? 'border-emerald-500/40 bg-emerald-950/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                      : 'border-amber-500/40 bg-amber-950/20'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg ${
                          usbCLink.isConnected ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                          <Cable className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-neutral-100 flex items-center gap-1.5">
                            Enlace USB-C (CBL-USB-C-TO-C-PD-1M)
                            <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                              usbCLink.isConnected ? 'bg-emerald-500/30 text-emerald-300' : 'bg-amber-500/30 text-amber-300'
                            }`}>
                              {usbCLink.isConnected ? 'CONECTADO' : 'DESCONECTADO'}
                            </span>
                          </div>
                          <div className="text-[10px] text-neutral-400">
                            {usbCLink.isConnected
                              ? 'Interconexión directa: VBUS (5V/2A) • GND • D+/D- (CDC 480Mbps) • CC1'
                              : 'Placa Waveshare ESP32-S3 disponible para interconexión USB-C'}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (usbCLink.isConnected) {
                            disconnectUsbCLink();
                          } else {
                            connectUsbCLink();
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          usbCLink.isConnected
                            ? 'bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border-neutral-700'
                            : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                        }`}
                      >
                        {usbCLink.isConnected ? 'Desconectar' : 'Conectar USB-C'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Hardware Spec Summary Grid */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3">
                    <div className="text-[10px] text-neutral-400 uppercase font-mono">SoC MediaTek 6nm</div>
                    <div className="text-sm font-semibold text-neutral-100 mt-0.5">Dimensity 8020</div>
                    <div className="text-[10px] text-sky-400 mt-1">4xA78 (2.6GHz) + 4xA55 (2.0GHz)</div>
                  </div>

                  <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3">
                    <div className="text-[10px] text-neutral-400 uppercase font-mono">Memoria Unificada</div>
                    <div className="text-sm font-semibold text-neutral-100 mt-0.5">8 GB LPDDR4X</div>
                    <div className="text-[10px] text-emerald-400 mt-1">256 GB UFS 3.1 SSD</div>
                  </div>
                </div>

                {/* CPU Cluster Load Bars */}
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-neutral-200 flex items-center gap-1.5">
                      <Cpu className="h-3.5 w-3.5 text-sky-400" />
                      Clúster Octa-Core ({telemetry.overallCpuLoad}% Promedio)
                    </span>
                    <span className="font-mono text-neutral-400">{telemetry.socTemperatureC}°C</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {/* Performance Cores A78 */}
                    <div className="space-y-1.5 p-2 rounded-lg bg-neutral-950/50 border border-neutral-800/60">
                      <div className="text-[10px] font-semibold text-sky-300">4× Cortex-A78 @ 2.60 GHz</div>
                      {telemetry.cpuCores.slice(0, 4).map(core => (
                        <div key={core.id} className="space-y-0.5">
                          <div className="flex justify-between text-[9px] font-mono text-neutral-400">
                            <span>Core {core.id}</span>
                            <span>{core.loadPercent}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                            <div 
                              className="h-full bg-sky-500 rounded-full transition-all duration-300" 
                              style={{ width: `${core.loadPercent}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Efficiency Cores A55 */}
                    <div className="space-y-1.5 p-2 rounded-lg bg-neutral-950/50 border border-neutral-800/60">
                      <div className="text-[10px] font-semibold text-emerald-300">4× Cortex-A55 @ 2.00 GHz</div>
                      {telemetry.cpuCores.slice(4, 8).map(core => (
                        <div key={core.id} className="space-y-0.5">
                          <div className="flex justify-between text-[9px] font-mono text-neutral-400">
                            <span>Core {core.id}</span>
                            <span>{core.loadPercent}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-neutral-800 overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all duration-300" 
                              style={{ width: `${core.loadPercent}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Battery & Power Input Selector */}
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-200 flex items-center gap-1.5">
                      <BatteryCharging className="h-3.5 w-3.5 text-amber-400" />
                      Batería 4400 mAh ({telemetry.batteryPercent}%)
                    </span>
                    <span className="font-mono text-[10px] text-amber-300">{telemetry.batteryVoltage}V • {telemetry.batteryCurrentMa} mA</span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <button
                      onClick={() => model.setChargingMode('usb_pd_68w')}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-medium border transition-colors ${telemetry.chargingType === 'usb_pd_68w' ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
                    >
                      68W TurboPower
                    </button>
                    <button
                      onClick={() => model.setChargingMode('qi_wireless_15w')}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-medium border transition-colors ${telemetry.chargingType === 'qi_wireless_15w' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
                    >
                      15W Qi Wireless
                    </button>
                    <button
                      onClick={() => model.setChargingMode('unplugged')}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-medium border transition-colors ${telemetry.chargingType === 'unplugged' ? 'bg-rose-500/20 border-rose-500/50 text-rose-300' : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
                    >
                      Batería (Descarga)
                    </button>
                  </div>
                </div>

                {/* Display Mode on 3D Screen */}
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-neutral-300">Modo de Pantalla 3D (pOLED 144Hz)</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => model.setDisplayMode('termux_terminal')}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] text-left border transition-colors ${telemetry.displayMode === 'termux_terminal' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300' : 'bg-neutral-950 border-neutral-800 text-neutral-400'}`}
                    >
                      Consola Termux
                    </button>
                    <button
                      onClick={() => model.setDisplayMode('opencl_compute')}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] text-left border transition-colors ${telemetry.displayMode === 'opencl_compute' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-neutral-950 border-neutral-800 text-neutral-400'}`}
                    >
                      Monitor Mali-G77
                    </button>
                    <button
                      onClick={() => model.setDisplayMode('npu_monitor')}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] text-left border transition-colors ${telemetry.displayMode === 'npu_monitor' ? 'bg-purple-500/20 border-purple-500/50 text-purple-300' : 'bg-neutral-950 border-neutral-800 text-neutral-400'}`}
                    >
                      Acelerador NPU 570
                    </button>
                    <button
                      onClick={() => model.setDisplayMode('ready_for_desktop')}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] text-left border transition-colors ${telemetry.displayMode === 'ready_for_desktop' ? 'bg-blue-500/20 border-blue-500/50 text-blue-300' : 'bg-neutral-950 border-neutral-800 text-neutral-400'}`}
                    >
                      Ready For PC
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: OPENCL & MALI-G77 COMPUTE */}
            {activeTab === 'opencl' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-emerald-400 uppercase font-mono">GPU Compute Engine</div>
                      <div className="text-base font-bold text-neutral-100">ARM Mali-G77 MC9</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-mono font-bold text-emerald-400">{telemetry.openclScore}</div>
                      <div className="text-[9px] text-neutral-400">OpenCL Score (Android 15)</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-neutral-300 leading-relaxed">
                    9 Compute Units físicos con acceso directo a 8GB de memoria LPDDR4X unificada. Ideal para aceleración de tensores OpenCL y pipelines autónomos de visión/agentes OpenClaw.
                  </div>

                  <button
                    onClick={handleRunOpenCl}
                    disabled={benchmarking}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-semibold py-2 rounded-lg transition-colors text-xs"
                  >
                    {benchmarking ? <RotateCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Ejecutar Benchmark OpenCL 2.0 (SGEMM / Conv2D)
                  </button>
                </div>

                {/* 9 Compute Units Live Grid */}
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-neutral-300 flex items-center justify-between">
                    <span>9 Compute Units (CUs) @ 850 MHz</span>
                    <span className="text-[10px] font-mono text-emerald-400">{telemetry.gpuLoadPercent}% Carga</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {Array.from({ length: 9 }).map((_, i) => (
                      <div key={i} className="p-2 rounded-lg bg-neutral-950 border border-neutral-800/80 text-center space-y-1">
                        <div className="text-[10px] font-mono text-neutral-400">CU #{i + 1}</div>
                        <div className="h-1 rounded-full bg-neutral-800 overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, telemetry.gpuLoadPercent + (i % 3) * 5)}%` }}
                          />
                        </div>
                        <div className="text-[9px] font-mono text-emerald-300">0.09 TFLOPS</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Active Workload Status */}
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 text-[11px] font-mono text-neutral-300 space-y-1">
                  <div className="text-neutral-400 text-[10px] uppercase">Estado de Ejecución OpenCL:</div>
                  <div className="text-sky-300 font-medium">{telemetry.openclActiveWorkload}</div>
                </div>
              </div>
            )}

            {/* TAB 3: NPU & AI INFERENCE */}
            {activeTab === 'npu' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-purple-400 uppercase font-mono">Neural Processing Unit</div>
                      <div className="text-base font-bold text-neutral-100">MediaTek APU 570</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-mono font-bold text-purple-400">{telemetry.npuTopsAchieved} TOPS</div>
                      <div className="text-[9px] text-neutral-400">Aceleración INT8/FP16</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-neutral-300 leading-relaxed">
                    Motor neuronal multi-núcleo dedicado a inferencia local de modelos de lenguaje pequeños (SLMs como TinyLlama/Phi-3) y agentes OpenClaw sin saturar la CPU.
                  </div>

                  <button
                    onClick={handleRunNpu}
                    disabled={benchmarking}
                    className="w-full flex items-center justify-center gap-2 bg-purple-500 hover:bg-purple-600 text-neutral-950 font-semibold py-2 rounded-lg transition-colors text-xs"
                  >
                    {benchmarking ? <RotateCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                    Inferir TinyLlama-1.1B (NNAPI APU 570)
                  </button>
                </div>

                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-neutral-300">OpenClaw Agent Worker (Daemon)</div>
                  <div className="flex items-center justify-between text-[11px] p-2 rounded-lg bg-neutral-950 border border-neutral-800">
                    <span className="text-neutral-400">Estado del Agente:</span>
                    <span className="font-mono text-emerald-400 font-semibold uppercase">{telemetry.openclawAgentStatus}</span>
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    Permite síntesis de circuitos en tiempo real y ejecución de herramientas desde la terminal del Motorola Edge 40.
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: TERMUX / LINUX PROOT CLI */}
            {activeTab === 'termux' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-3 font-mono text-[11px] space-y-1 text-emerald-400 h-64 overflow-y-auto">
                  {telemetry.termuxLogs.map((log, idx) => (
                    <div key={idx} className="leading-tight break-words">
                      {log}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendTermux} className="flex gap-2">
                  <input
                    type="text"
                    value={termuxInput}
                    onChange={(e) => setTermuxInput(e.target.value)}
                    placeholder="Ej: fastfetch, clinfo, npu-infer, help..."
                    className="flex-1 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-200 font-mono focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-sky-400 transition-colors"
                  >
                    Ejecutar
                  </button>
                </form>
              </div>
            )}

            {/* TAB 5: TECHNICAL DOSSIER & EVIDENCE */}
            {activeTab === 'evidence' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-200">Identidad del Dispositivo</span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[9px] font-mono text-emerald-300">
                      {motorolaEdge40Definition.variantId}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-neutral-400 pt-1">
                    <div>Fabricante: <span className="text-neutral-200">Motorola / MediaTek</span></div>
                    <div>Modelo / SKU: <span className="text-neutral-200">XT2303-2</span></div>
                    <div>Precio Referencial: <span className="text-neutral-200">$349.990 CLP (~$380 USD)</span></div>
                    <div>Protección: <span className="text-neutral-200">IP68 (1.5m agua / polvo)</span></div>
                  </div>
                </div>

                {/* Evidence Sources */}
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-2">
                  <div className="font-semibold text-neutral-200">Fuentes Oficiales & Evidencia</div>
                  <div className="space-y-2">
                    {MOTOROLA_EDGE40_EVIDENCE_SOURCES.map(source => (
                      <div key={source.id} className="p-2 rounded-lg bg-neutral-950 border border-neutral-800/80 space-y-1">
                        <div className="font-medium text-sky-400 text-[11px]">{source.title}</div>
                        <div className="text-[9px] text-neutral-500 truncate">{source.url}</div>
                        <ul className="list-disc list-inside text-[9px] text-neutral-400 space-y-0.5 pt-1">
                          {source.claims.slice(0, 3).map((claim, idx) => (
                            <li key={idx} className="truncate">{claim}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fidelity Matrix */}
                <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-3 space-y-2">
                  <div className="font-semibold text-neutral-200">Matriz de Fidelidad (L0 - L4)</div>
                  <div className="space-y-1">
                    {motorolaEdge40Definition.fidelityMatrix.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[10px] p-1.5 rounded bg-neutral-950 border border-neutral-800/40">
                        <span className="text-neutral-300 truncate max-w-[280px]">{item.capability}</span>
                        <span className="font-mono text-sky-400 text-[9px] whitespace-nowrap">{item.level}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
