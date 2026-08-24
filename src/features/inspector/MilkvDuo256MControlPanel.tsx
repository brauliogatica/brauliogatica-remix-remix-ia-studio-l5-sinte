import { useState } from 'react';
import { useStore } from '../../store';
import { initialMilkvDuo256MState, switchArchitecture, updateTpuModel, ArchType } from '../../engine/milkvDuo256M/model';
import { milkvDuo256MDefinition } from '../../catalog/milkvDuo256M/definition';
import { Cpu, Terminal, ShieldAlert, Zap, Layers, RefreshCw, Eye, Activity, CheckCircle, Flame } from 'lucide-react';

export function MilkvDuo256MControlPanel() {
  const selectedComponent = useStore(state => state.hoveredComponent);
  const isMilkv = selectedComponent?.type === 'milkv_duo_256m';
  const [activeTab, setActiveTab] = useState<'soc' | 'tpu' | 'console' | 'audit'>('soc');
  const [localState, setLocalState] = useState(initialMilkvDuo256MState);
  const [cliInput, setCliInput] = useState('');

  if (!isMilkv) return null;

  const handleArchSwitch = (arch: ArchType) => {
    setLocalState(prev => switchArchitecture(prev, arch));
  };

  const handleModelChange = (model: 'yolov8n' | 'mobilenet_v2' | 'face_retina' | 'resnet18') => {
    setLocalState(prev => updateTpuModel(prev, model));
  };

  const handleSendCli = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliInput.trim()) return;

    const cmd = cliInput.trim();
    let response = `milkv-duo:~$ ${cmd}`;

    if (cmd === 'uname -a') {
      response = `Linux milkv-duo 5.10.4-sophgo ${localState.activeArch === 'riscv_c906' ? 'riscv64 GNU/Linux' : 'aarch64 GNU/Linux'}`;
    } else if (cmd === 'free -m') {
      response = 'total: 256MB | used: 68MB | free: 188MB | ion_tpu: 64MB reserved';
    } else if (cmd === 'cputemp') {
      response = `SoC SG2002 Junction Temp: ${localState.temperatureC.toFixed(1)}°C`;
    } else if (cmd === 'help') {
      response = 'Available commands: uname -a, free -m, cputemp, reboot, duort-cli, clear';
    }

    setLocalState(prev => ({
      ...prev,
      linuxConsole: [...prev.linuxConsole, `milkv-duo:~$ ${cmd}`, response].slice(-20)
    }));
    setCliInput('');
  };

  return (
    <div className="absolute top-20 right-6 w-96 bg-stone-900/95 backdrop-blur-md border border-stone-700/70 rounded-xl shadow-2xl overflow-hidden z-40 text-stone-200 text-xs font-mono">
      {/* Top Header */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-stone-900 to-stone-900 p-3.5 border-b border-stone-700/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/40">
            <Cpu className="h-4 w-4" />
          </div>
          <div>
            <div className="font-bold text-stone-100 text-sm tracking-wide">Milk-V Duo 256M</div>
            <div className="text-[10px] text-emerald-400 font-sans">Sophgo SG2002 Dual-Arch SoC • 1.0 TOPS TPU</div>
          </div>
        </div>
        <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-700/60 rounded-full text-[10px] font-semibold">
          256MB SiP
        </span>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-4 bg-stone-950/60 border-b border-stone-800 text-[11px] font-sans">
        <button
          onClick={() => setActiveTab('soc')}
          className={`py-2 text-center transition-all ${activeTab === 'soc' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-stone-900 font-semibold' : 'text-stone-400 hover:text-stone-200'}`}
        >
          SoC & Arch
        </button>
        <button
          onClick={() => setActiveTab('tpu')}
          className={`py-2 text-center transition-all ${activeTab === 'tpu' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-stone-900 font-semibold' : 'text-stone-400 hover:text-stone-200'}`}
        >
          TPU (1.0T)
        </button>
        <button
          onClick={() => setActiveTab('console')}
          className={`py-2 text-center transition-all ${activeTab === 'console' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-stone-900 font-semibold' : 'text-stone-400 hover:text-stone-200'}`}
        >
          Terminal
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`py-2 text-center transition-all ${activeTab === 'audit' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-stone-900 font-semibold' : 'text-stone-400 hover:text-stone-200'}`}
        >
          Expediente
        </button>
      </div>

      {/* Tab Contents */}
      <div className="p-4 max-h-[420px] overflow-y-auto space-y-4">
        {/* TAB 1: SoC & Architecture Switcher */}
        {activeTab === 'soc' && (
          <div className="space-y-3.5">
            {/* Primary Core Switcher */}
            <div className="bg-stone-950/80 p-3 rounded-lg border border-stone-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-stone-400 font-semibold text-[11px] flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 text-sky-400" /> Núcleo Primario (CPU0 @ 1.0 GHz)
                </span>
                <span className="text-[10px] text-sky-400 bg-sky-950/60 px-1.5 py-0.5 rounded border border-sky-800/60">
                  Boot Configurable
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => handleArchSwitch('riscv_c906')}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    localState.activeArch === 'riscv_c906'
                      ? 'bg-emerald-950/60 border-emerald-500/80 text-emerald-200 ring-1 ring-emerald-500/40'
                      : 'bg-stone-900 border-stone-700/60 text-stone-400 hover:border-stone-600'
                  }`}
                >
                  <div className="font-bold text-[11px]">RISC-V 64-bit</div>
                  <div className="text-[10px] opacity-80">T-Head C906 @ 1.0GHz</div>
                  <div className="text-[9px] text-emerald-400 mt-1">Vector 0.7.1 Extensions</div>
                </button>

                <button
                  onClick={() => handleArchSwitch('arm_cortex_a53')}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    localState.activeArch === 'arm_cortex_a53'
                      ? 'bg-emerald-950/60 border-emerald-500/80 text-emerald-200 ring-1 ring-emerald-500/40'
                      : 'bg-stone-900 border-stone-700/60 text-stone-400 hover:border-stone-600'
                  }`}
                >
                  <div className="font-bold text-[11px]">ARM 64-bit</div>
                  <div className="text-[10px] opacity-80">Cortex-A53 @ 1.0GHz</div>
                  <div className="text-[9px] text-sky-400 mt-1">NEON SIMD Extensions</div>
                </button>
              </div>
            </div>

            {/* Secondary RTOS Core */}
            <div className="bg-stone-950/80 p-3 rounded-lg border border-stone-800 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-300 font-semibold flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5 text-amber-400" /> Coprocesador RTOS (CPU1)
                </span>
                <span className="text-amber-400 bg-amber-950/50 px-1.5 py-0.5 rounded text-[10px]">
                  FreeRTOS v10.4 AMP
                </span>
              </div>
              <div className="text-stone-400 text-[10px]">
                XuanTie C906 RV64 @ 700 MHz dedicado a control en tiempo real y muestreo de pines sin latencia del kernel Linux.
              </div>
            </div>

            {/* Hardware Telemetry Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-stone-950/60 p-2.5 rounded-lg border border-stone-800">
                <div className="text-stone-400 text-[10px]">DDR3 SiP Integrada</div>
                <div className="text-emerald-400 font-bold text-sm mt-0.5">256 MB</div>
                <div className="text-[9px] text-stone-400">68 MB en uso (Linux+TPU)</div>
              </div>

              <div className="bg-stone-950/60 p-2.5 rounded-lg border border-stone-800">
                <div className="text-stone-400 text-[10px]">Temp. Unión SoC</div>
                <div className="text-amber-400 font-bold text-sm mt-0.5 flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5" /> {localState.temperatureC.toFixed(1)}°C
                </div>
                <div className="text-[9px] text-stone-400">Límite térmico: 85°C</div>
              </div>
            </div>

            {/* Network & Peripheral Control */}
            <div className="bg-stone-950/60 p-2.5 rounded-lg border border-stone-800 space-y-1.5">
              <div className="text-stone-400 text-[10px] flex items-center justify-between">
                <span>Interfaz RNDIS Ethernet (usb0)</span>
                <span className="text-emerald-400 font-semibold">192.168.42.1</span>
              </div>
              <div className="text-stone-400 text-[10px] flex items-center justify-between">
                <span>LED de Usuario Onboard (GP25)</span>
                <button
                  onClick={() => setLocalState(p => ({ ...p, onboardLedState: !p.onboardLedState }))}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    localState.onboardLedState ? 'bg-sky-500 text-stone-950' : 'bg-stone-800 text-stone-400'
                  }`}
                >
                  {localState.onboardLedState ? 'ENCENDIDO' : 'APAGADO'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TPU NPU (1.0 TOPS) */}
        {activeTab === 'tpu' && (
          <div className="space-y-3.5">
            <div className="bg-emerald-950/40 p-3 rounded-lg border border-emerald-700/50 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300 text-[11px] flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5" /> Acelerador CVI-TPU
                </span>
                <span className="text-[10px] bg-emerald-900/60 text-emerald-200 px-1.5 py-0.5 rounded">
                  1.0 TOPS @ INT8
                </span>
              </div>
              <p className="text-[10px] text-stone-300">
                Compilador `cvitpu-tools` con soporte ONNX, PyTorch, Caffe y TFLite para inferencia en borde.
              </p>
            </div>

            {/* Model Selector */}
            <div className="space-y-1.5">
              <label className="text-stone-400 text-[10px] font-semibold">Modelo de Red Neuronal Cargado:</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'yolov8n', label: 'YOLOv8n (Object Detect)', fps: '35.7 FPS', lat: '28ms' },
                  { id: 'mobilenet_v2', label: 'MobileNetV2 (Classify)', fps: '110 FPS', lat: '9.1ms' },
                  { id: 'face_retina', label: 'RetinaFace (Detector)', fps: '83.4 FPS', lat: '12ms' },
                  { id: 'resnet18', label: 'ResNet-18 (Features)', fps: '66.5 FPS', lat: '15ms' }
                ].map(m => (
                  <button
                    key={m.id}
                    onClick={() => handleModelChange(m.id as any)}
                    className={`p-2 rounded border text-left transition-all ${
                      localState.tpuModel === m.id
                        ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
                        : 'bg-stone-950 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div className="font-bold text-[10px]">{m.label}</div>
                    <div className="text-[9px] text-emerald-400 flex items-center justify-between mt-1">
                      <span>{m.fps}</span>
                      <span>{m.lat}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* MIPI CSI Camera Feed Simulation */}
            <div className="bg-stone-950 p-3 rounded-lg border border-stone-800 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-stone-300 font-semibold flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-sky-400" /> Sensor MIPI CSI 2-Lane
                </span>
                <span className="text-[10px] text-sky-400 bg-sky-950 px-1.5 py-0.5 rounded border border-sky-800/60">
                  GC2053 1080P30
                </span>
              </div>
              <div className="h-20 bg-stone-900 rounded border border-stone-700/60 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-emerald-500/5 animate-pulse" />
                <div className="border border-emerald-400/80 rounded px-2 py-1 bg-stone-950/80 text-[10px] text-emerald-300 z-10">
                  [BoundingBox: person 94.2%]
                </div>
                <div className="absolute bottom-1 right-2 text-[9px] text-stone-400">
                  ISP 2K Pipeline Active
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Terminal & Linux Console */}
        {activeTab === 'console' && (
          <div className="space-y-2">
            <div className="bg-stone-950 p-2.5 rounded-lg border border-stone-800 h-64 overflow-y-auto text-[10px] font-mono text-stone-300 space-y-1">
              {localState.linuxConsole.map((line, idx) => (
                <div key={idx} className={line.startsWith('[') ? 'text-stone-400' : line.startsWith('#') ? 'text-emerald-400' : 'text-stone-200'}>
                  {line}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendCli} className="flex gap-1.5">
              <input
                type="text"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder="Ej: uname -a, free -m, cputemp"
                className="flex-1 bg-stone-950 border border-stone-700 rounded px-2.5 py-1.5 text-stone-100 placeholder-stone-500 focus:outline-none focus:border-emerald-500 text-[11px]"
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 text-stone-950 font-bold px-3 py-1.5 rounded transition-all text-[11px]"
              >
                Enviar
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: Auditoría & Expediente Técnico */}
        {activeTab === 'audit' && (
          <div className="space-y-3">
            <div className="bg-amber-950/30 p-2.5 rounded-lg border border-amber-700/50 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[11px]">
                <ShieldAlert className="h-3.5 w-3.5" /> Auditoría del Listing AliExpress
              </div>
              <p className="text-[10px] text-stone-300 leading-relaxed">
                El aviso comercial indica <strong>"Duo C906 Computing Board - RISC-V ARM A53"</strong> y en la variante se selecciona <strong>DUO-SG2002 256M</strong> por $23.900 CLP.
              </p>
            </div>

            <div className="space-y-1.5 text-[10px]">
              <div className="p-2 bg-stone-950 rounded border border-stone-800">
                <div className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" /> Arquitectura Híbrida Real
                </div>
                <div className="text-stone-300 mt-0.5">
                  A diferencia de placas tradicionales, el SG2002 de Sophgo permite conmutar en el arranque si el núcleo principal de Linux ejecuta instrucciones <strong>RISC-V 64 (C906)</strong> o <strong>ARM 64 (Cortex-A53)</strong>.
                </div>
              </div>

              <div className="p-2 bg-stone-950 rounded border border-stone-800">
                <div className="text-sky-400 font-semibold flex items-center gap-1">
                  <Layers className="h-3 w-3" /> 256MB SiP vs 64MB CV1800B
                </div>
                <div className="text-stone-300 mt-0.5">
                  La versión Duo clásica usa CV1800B con 64MB. La variante <strong>Duo 256M</strong> cuadruplica la memoria a 256MB DDR3 en empaquetado SiP, permitiendo ejecutar modelos de visión profunda con TPU sin saturar la RAM.
                </div>
              </div>
            </div>

            <div className="text-[9px] text-stone-400 text-right">
              Variante: <code className="text-emerald-400">{milkvDuo256MDefinition.variantId}</code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
