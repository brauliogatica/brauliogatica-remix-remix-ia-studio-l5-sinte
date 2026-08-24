import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../../store';
import { checkUsbCLink } from '../../utils/usbCConnection';
import { WaveshareEsp32s3Lcd169Model } from '../../engine/waveshareEsp32s3Lcd169/model';
import { waveshareEsp32s3Lcd169Definition, WAVESHARE_ESP32S3_LCD169_EVIDENCE_SOURCES } from '../../catalog/waveshareEsp32s3Lcd169/definition';
import { 
  Monitor, 
  Cpu, 
  Compass, 
  Volume2, 
  Terminal, 
  ShieldCheck, 
  Zap, 
  BatteryCharging, 
  Clock, 
  ExternalLink, 
  RotateCcw, 
  Sparkles,
  Sliders,
  Play,
  Cable
} from 'lucide-react';

interface PanelProps {
  instanceId?: string;
  embedded?: boolean;
}

// Global map storing independent digital twin runtime models per board instance ID
const modelMap = new Map<string, WaveshareEsp32s3Lcd169Model>();

function getOrCreateModel(id: string): WaveshareEsp32s3Lcd169Model {
  if (!modelMap.has(id)) {
    modelMap.set(id, new WaveshareEsp32s3Lcd169Model());
  }
  return modelMap.get(id)!;
}

export function WaveshareEsp32s3Lcd169ControlPanel({ instanceId, embedded = false }: PanelProps) {
  const components = useStore(state => state.components);
  const wires = useStore(state => state.wires);
  const selectedComponentId = useStore(state => state.selectedComponentId);
  const setSelectedComponentId = useStore(state => state.setSelectedComponentId);
  const setSimulationState = useStore(state => state.setSimulationState);
  const connectUsbCLink = useStore(state => state.connectUsbCLink);
  const disconnectUsbCLink = useStore(state => state.disconnectUsbCLink);
  
  // Find all Waveshare instances
  const waveshareComponents = components.filter(c => c.type === 'waveshare_esp32_display');
  const hasPhone = components.some(c => c.type === 'motorola_edge40');
  const usbCLink = checkUsbCLink(components, wires);
  
  // Determine active instance (prefer selected, or prop, or first available)
  const activeInstance = 
    waveshareComponents.find(c => c.id === selectedComponentId) ||
    waveshareComponents.find(c => c.id === instanceId) ||
    waveshareComponents[0];

  const model = activeInstance ? getOrCreateModel(activeInstance.id) : null;

  const [telemetry, setTelemetry] = useState(model ? model.state : null);
  const [activeTab, setActiveTab] = useState<'display' | 'imu' | 'hardware' | 'repl' | 'evidence'>('display');
  const [replInput, setReplInput] = useState('');

  // Synchronize state with zustand store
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

  const handleSendRepl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replInput.trim()) return;
    model.executeMicroPython(replInput);
    setReplInput('');
  };

  return (
    <div className={`${embedded ? 'relative w-full' : 'absolute top-20 right-6 z-20 w-[420px]'} rounded-xl border border-neutral-800 bg-neutral-950/95 p-4 shadow-2xl backdrop-blur-xl text-neutral-200 pointer-events-auto`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/30 text-sky-400">
            <Monitor className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-neutral-100 flex items-center gap-1.5">
              Waveshare ESP32-S3-LCD-1.69
              <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-mono text-sky-300 border border-sky-500/30">
                240×280 IPS
              </span>
            </h3>
            <div className="flex items-center gap-2 text-[10px] text-neutral-400 font-mono">
              {waveshareComponents.length > 1 ? (
                <select
                  value={activeInstance.id}
                  onChange={(e) => setSelectedComponentId(e.target.value)}
                  className="bg-neutral-900 border border-neutral-700 rounded px-1.5 py-0.5 text-[10px] text-sky-300 outline-none"
                >
                  {waveshareComponents.map((c, i) => (
                    <option key={c.id} value={c.id}>
                      Instancia {i + 1} ({c.id.substring(0, 10)})
                    </option>
                  ))}
                </select>
              ) : (
                <span>ID: {activeInstance.id.substring(0, 16)}</span>
              )}
              <span>•</span>
              <span className="text-emerald-400 font-medium">$22.990 CLP</span>
            </div>
          </div>
        </div>

        {/* Status indicator & Duplicate Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => useStore.getState().duplicateComponent(activeInstance.id)}
            title="Duplicar gemelo digital (Copia funcional independiente)"
            className="flex items-center gap-1 text-[10px] bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 px-2 py-1 rounded transition-colors"
          >
            <Sparkles className="h-3 w-3" />
            Duplicar
          </button>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="text-[10px] font-mono uppercase text-neutral-300">
              ST7789V2 OK
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-neutral-800/80 pb-2 mb-3 text-xs overflow-x-auto">
        <button 
          onClick={() => setActiveTab('display')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'display' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Monitor className="h-3.5 w-3.5" /> Pantalla
        </button>
        <button 
          onClick={() => setActiveTab('imu')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'imu' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Compass className="h-3.5 w-3.5" /> IMU 6-Ejes
        </button>
        <button 
          onClick={() => setActiveTab('hardware')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'hardware' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Cpu className="h-3.5 w-3.5" /> Hardware & PMIC
        </button>
        <button 
          onClick={() => setActiveTab('repl')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'repl' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <Terminal className="h-3.5 w-3.5" /> MicroPython
        </button>
        <button 
          onClick={() => setActiveTab('evidence')} 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${activeTab === 'evidence' ? 'bg-neutral-800 text-sky-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'}`}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> Auditoría
        </button>
      </div>

      {/* Tab: Pantalla & GUI */}
      {activeTab === 'display' && (
        <div className="space-y-3 text-xs">
          {/* Live Virtual LCD Screen (240x280 aspect) */}
          <div className="flex justify-center">
            <div className="w-48 h-56 rounded-xl border-4 border-neutral-800 bg-neutral-950 p-2.5 shadow-inner flex flex-col justify-between relative overflow-hidden">
              {/* Screen Top Status Bar */}
              <div className="flex justify-between items-center text-[9px] font-mono text-neutral-400 border-b border-neutral-800/80 pb-1">
                <span className="text-sky-400 font-bold">ESP32-S3</span>
                <span className="text-emerald-400">🔋 {telemetry.batteryPercent}%</span>
              </div>

              {/* Display Main Canvas */}
              {telemetry.displayApp === 'clock' && (
                <div className="text-center py-3 space-y-1 my-auto">
                  <div className="font-mono text-2xl font-extrabold text-neutral-100 tracking-wider">
                    {String(telemetry.rtcTime.hours).padStart(2, '0')}:{String(telemetry.rtcTime.minutes).padStart(2, '0')}:{String(telemetry.rtcTime.seconds).padStart(2, '0')}
                  </div>
                  <div className="text-[10px] font-mono text-sky-400">
                    {telemetry.rtcTime.day}/{telemetry.rtcTime.month}/{telemetry.rtcTime.year}
                  </div>
                  <div className="text-[10px] text-purple-300 font-semibold pt-1">
                    👟 {telemetry.stepCount} Pasos
                  </div>
                </div>
              )}

              {telemetry.displayApp === 'imu_tracker' && (
                <div className="text-center py-2 space-y-1.5 my-auto">
                  <div className="text-[10px] font-semibold text-amber-400">Nivelador IMU 6-Ejes</div>
                  {/* Bubble level indicator */}
                  <div className="w-16 h-16 mx-auto rounded-full border border-neutral-700 bg-neutral-900 flex items-center justify-center relative">
                    <div className="w-1.5 h-1.5 rounded-full bg-neutral-600 absolute" />
                    <div 
                      className="w-4 h-4 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-100"
                      style={{
                        transform: `translate(${telemetry.accelX * 24}px, ${telemetry.accelY * 24}px)`
                      }}
                    />
                  </div>
                  <div className="text-[9px] font-mono text-neutral-300">
                    X: {telemetry.accelX}g | Y: {telemetry.accelY}g
                  </div>
                </div>
              )}

              {telemetry.displayApp === 'audio_spectrum' && (
                <div className="text-center py-2 space-y-1 my-auto">
                  <div className="text-[10px] font-semibold text-pink-400">Espectro / Buzzer</div>
                  <div className="flex justify-center items-end gap-1.5 h-16 pt-2">
                    {[0.4, 0.7, 0.9, 0.6, 0.8, 0.5, 0.75].map((val, i) => (
                      <div 
                        key={i} 
                        className="w-3 rounded-t bg-gradient-to-t from-pink-600 to-purple-400 transition-all duration-150"
                        style={{ height: `${Math.min(100, val * (telemetry.core0LoadPercent + 30))}%` }}
                      />
                    ))}
                  </div>
                  <div className="text-[9px] font-mono text-neutral-400">
                    Freq: {telemetry.buzzerFrequency} Hz
                  </div>
                </div>
              )}

              {telemetry.displayApp === 'lvgl_widgets' && (
                <div className="text-center py-2 space-y-1.5 my-auto">
                  <div className="text-[10px] font-semibold text-cyan-400">LVGL v8.3 UI</div>
                  <div className="rounded bg-neutral-900 p-1 border border-neutral-800 text-[9px] text-emerald-400 font-mono">
                    Wi-Fi: {telemetry.wifiSsid}
                  </div>
                  <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-sky-400 h-full" style={{ width: `${telemetry.core0LoadPercent}%` }} />
                  </div>
                  <div className="text-[9px] text-neutral-400 font-mono">
                    CPU: {telemetry.core0LoadPercent}% · RAM: {telemetry.sramUsedKb}KB
                  </div>
                </div>
              )}

              {/* Screen Footer */}
              <div className="flex justify-between items-center text-[8px] font-mono text-neutral-500 border-t border-neutral-800/80 pt-1">
                <span>ST7789V2 SPI</span>
                <span>{telemetry.displayFps} FPS</span>
              </div>
            </div>
          </div>

          {/* App Switcher Buttons */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-semibold text-neutral-400 block">Aplicación Demostrativa en Pantalla:</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button 
                onClick={() => model.setDisplayApp('clock')}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center gap-1.5 ${telemetry.displayApp === 'clock' ? 'bg-sky-500/20 border-sky-500/50 text-sky-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                <Clock className="h-3.5 w-3.5" /> Reloj RTC (I2C)
              </button>
              <button 
                onClick={() => model.setDisplayApp('imu_tracker')}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center gap-1.5 ${telemetry.displayApp === 'imu_tracker' ? 'bg-amber-500/20 border-amber-500/50 text-amber-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                <Compass className="h-3.5 w-3.5" /> Nivelador IMU
              </button>
              <button 
                onClick={() => model.setDisplayApp('audio_spectrum')}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center gap-1.5 ${telemetry.displayApp === 'audio_spectrum' ? 'bg-pink-500/20 border-pink-500/50 text-pink-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                <Volume2 className="h-3.5 w-3.5" /> Espectro de Audio
              </button>
              <button 
                onClick={() => model.setDisplayApp('lvgl_widgets')}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors flex items-center justify-center gap-1.5 ${telemetry.displayApp === 'lvgl_widgets' ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300' : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'}`}
              >
                <Sliders className="h-3.5 w-3.5" /> Widgets LVGL
              </button>
            </div>
          </div>

          {/* Screen Brightness Slider */}
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-neutral-400">Brillo Retroiluminación (PWM):</span>
              <span className="font-mono text-sky-400 font-bold">{telemetry.screenBrightness}%</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="100" 
              value={telemetry.screenBrightness} 
              onChange={(e) => model.setScreenBrightness(Number(e.target.value))}
              className="w-full h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
            />
          </div>
        </div>
      )}

      {/* Tab: IMU 6-Ejes */}
      {activeTab === 'imu' && (
        <div className="space-y-3 text-xs">
          {/* Interactive Tilt Area */}
          <div className="rounded-lg bg-neutral-900/80 p-3 border border-neutral-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-semibold text-neutral-200 flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-amber-400" /> Sensor QMI8658 (Inclinación Interactiva)
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Gesto: {telemetry.currentGesture.toUpperCase()}
              </span>
            </div>

            {/* Quick Tilt Presets */}
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button 
                onClick={() => model.setImuTilt(-0.7, 0)}
                className="py-1 px-2 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-medium text-neutral-200 transition-colors"
              >
                ← Inclinar Izq
              </button>
              <button 
                onClick={() => model.setImuTilt(0, 0)}
                className="py-1 px-2 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-medium text-emerald-400 transition-colors"
              >
                ● Plano (0,0)
              </button>
              <button 
                onClick={() => model.setImuTilt(0.7, 0)}
                className="py-1 px-2 rounded bg-neutral-800 hover:bg-neutral-700 text-[10px] font-medium text-neutral-200 transition-colors"
              >
                Inclinar Der →
              </button>
            </div>

            {/* Shake Trigger */}
            <button 
              onClick={() => model.triggerShakeGesture()}
              className="w-full flex items-center justify-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 rounded-lg py-2 text-xs font-semibold text-amber-300 transition-colors active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Simular Sacudida / Paso (+8 Pasos)</span>
            </button>
          </div>

          {/* Telemetry Numbers */}
          <div className="grid grid-cols-2 gap-2">
            {/* Acelerómetro */}
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
              <span className="text-[10px] text-neutral-400 font-semibold block">Acelerómetro (±4g):</span>
              <div className="font-mono text-[11px] text-neutral-200 space-y-0.5">
                <div>X: <span className="text-emerald-400">{telemetry.accelX} g</span></div>
                <div>Y: <span className="text-sky-400">{telemetry.accelY} g</span></div>
                <div>Z: <span className="text-amber-400">{telemetry.accelZ} g</span></div>
              </div>
            </div>

            {/* Giroscopio */}
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
              <span className="text-[10px] text-neutral-400 font-semibold block">Giroscopio (±512dps):</span>
              <div className="font-mono text-[11px] text-neutral-200 space-y-0.5">
                <div>GX: <span className="text-purple-400">{telemetry.gyroX} °/s</span></div>
                <div>GY: <span className="text-pink-400">{telemetry.gyroY} °/s</span></div>
                <div>GZ: <span className="text-indigo-400">{telemetry.gyroZ} °/s</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Hardware & PMIC */}
      {activeTab === 'hardware' && (
        <div className="space-y-3 text-xs">
          {/* USB-C Interconnect Card with Phone */}
          {hasPhone && (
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
                      Puerto USB-C (CBL-USB-C-TO-C-PD-1M)
                      <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                        usbCLink.isConnected ? 'bg-emerald-500/30 text-emerald-300' : 'bg-amber-500/30 text-amber-300'
                      }`}>
                        {usbCLink.isConnected ? 'CONECTADO A CELULAR' : 'DESCONECTADO'}
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {usbCLink.isConnected
                        ? 'Alimentación VBUS 5.0V desde Motorola Edge 40 + CDC Serial D+/D- + CC1'
                        : 'Celular Motorola Edge 40 disponible para interconexión USB-C'}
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

          {/* SoC Cores & Memory */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800">
              <div className="flex justify-between items-center text-[10px] text-neutral-400 mb-1">
                <span>ESP32-S3 Core 0</span>
                <span className="font-mono text-emerald-400">240 MHz</span>
              </div>
              <div className="font-mono text-sm font-semibold text-neutral-100">{telemetry.core0LoadPercent}%</div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1 overflow-hidden">
                <div className="bg-emerald-400 h-full" style={{ width: `${telemetry.core0LoadPercent}%` }} />
              </div>
            </div>

            <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800">
              <div className="flex justify-between items-center text-[10px] text-neutral-400 mb-1">
                <span>PSRAM Octal</span>
                <span className="font-mono text-purple-300">8 MB</span>
              </div>
              <div className="font-mono text-sm font-semibold text-purple-300">{telemetry.psramUsedMb} MB / 8MB</div>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-1 overflow-hidden">
                <div className="bg-purple-400 h-full" style={{ width: `${(telemetry.psramUsedMb / telemetry.psramTotalMb) * 100}%` }} />
              </div>
            </div>
          </div>

          {/* PMIC ETA6098 LiPo Battery */}
          <div className="rounded-lg bg-neutral-900/80 p-3 border border-neutral-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-semibold text-neutral-200 flex items-center gap-1.5">
                <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" /> Cargador LiPo ETA6098 (MX1.25)
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                {telemetry.chargingState.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px] text-neutral-400 pt-1">
              <div>Voltaje Batería: <span className="font-mono text-neutral-200 font-bold">{telemetry.batteryVoltage} V</span></div>
              <div>Nivel de Carga: <span className="font-mono text-emerald-400 font-bold">{telemetry.batteryPercent} %</span></div>
            </div>
          </div>

          {/* Interactive Hardware Buttons */}
          <div className="grid grid-cols-3 gap-1.5">
            <button 
              onClick={() => model.pressPwmKey()}
              className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[11px] font-medium text-sky-300 transition-colors active:scale-95"
            >
              <span>Botón PWM</span>
            </button>
            <button 
              onClick={() => model.pressBootKey()}
              className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[11px] font-medium text-neutral-300 transition-colors active:scale-95"
            >
              <span>BOOT (GPIO0)</span>
            </button>
            <button 
              onClick={() => model.reboot()}
              className="flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[11px] font-medium text-rose-300 transition-colors active:scale-95"
            >
              <RotateCcw className="h-3 w-3" />
              <span>RST (Reset)</span>
            </button>
          </div>

          {/* Buzzer Sound Test */}
          <button 
            onClick={() => model.playBuzzerBeep(2400, 200)}
            className="w-full flex items-center justify-center gap-1.5 bg-pink-500/20 hover:bg-pink-500/30 border border-pink-500/40 rounded-lg py-2 text-xs font-semibold text-pink-300 transition-colors active:scale-95"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Probar Tono de Zumbador (2.4 kHz Web Audio)</span>
          </button>
        </div>
      )}

      {/* Tab: MicroPython REPL */}
      {activeTab === 'repl' && (
        <div className="space-y-2">
          <div className="h-48 w-full rounded-lg bg-neutral-950 p-2.5 font-mono text-[10px] text-sky-400/90 overflow-y-auto border border-neutral-800 space-y-1">
            {telemetry.replLogs.map((log, idx) => (
              <div key={idx} className="leading-relaxed">{log}</div>
            ))}
          </div>

          <form onSubmit={handleSendRepl} className="flex gap-1.5">
            <input 
              type="text" 
              value={replInput}
              onChange={(e) => setReplInput(e.target.value)}
              placeholder="display.set_app('clock') o imu.read_accel()..."
              className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1 text-[11px] font-mono text-neutral-200 focus:outline-none focus:border-sky-500/50"
            />
            <button 
              type="submit"
              className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-neutral-950 font-semibold rounded-lg text-xs transition-colors"
            >
              Ejecutar
            </button>
          </form>
        </div>
      )}

      {/* Tab: Auditoría & Evidencia */}
      {activeTab === 'evidence' && (
        <div className="space-y-2.5 text-xs">
          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1.5">
            <span className="text-[10px] font-semibold text-neutral-300 block">Matriz de Fidelidad del Gemelo</span>
            {waveshareEsp32s3Lcd169Definition.fidelityMatrix.map((f, i) => (
              <div key={i} className="flex items-center justify-between text-[10px]">
                <span className="text-neutral-400">{f.capability}</span>
                <span className="font-mono text-sky-400 bg-sky-500/10 px-1.5 py-0.5 rounded border border-sky-500/20">{f.level}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-neutral-900/80 p-2.5 border border-neutral-800 space-y-1">
            <span className="text-[10px] font-semibold text-neutral-300 block mb-1">Fuentes Técnicas y Tienda Oficial:</span>
            {WAVESHARE_ESP32S3_LCD169_EVIDENCE_SOURCES.map(src => (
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
        </div>
      )}
    </div>
  );
}
