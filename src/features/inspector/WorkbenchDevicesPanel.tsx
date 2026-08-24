import React, { useState } from 'react';
import { useStore } from '../../store';
import {
  Gauge,
  Activity,
  Cpu,
  Radio,
  Sliders,
  Terminal,
  Zap,
  Play,
  RotateCw,
  Compass,
  Layers,
  Sparkles,
  Info
} from 'lucide-react';

export const WorkbenchDevicesPanel: React.FC = () => {
  const components = useStore(s => s.components);
  const simState = useStore(s => s.simulationState);
  const setSimState = useStore(s => s.setSimulationState);

  const kamasaComp = components.find(c => c.type === 'kamasa_dt830b');
  const kmta1Comp = components.find(c => c.type === 'kmta1_analog');
  const unoComp = components.find(c => c.type === 'arduino_uno_r3');
  const l293dComp = components.find(c => c.type === 'l293d_shield');
  const proMiniComp = components.find(c => c.type === 'pro_mini_cnc');
  const waveshareComp = components.find(c => c.type === 'waveshare_esp32_display');

  const [activeTab, setActiveTab] = useState<'kamasa' | 'kmta1' | 'uno' | 'l293d' | 'cnc' | 'waveshare'>('kamasa');
  const [motorSpeed, setMotorSpeed] = useState(180);
  const [servoAngle, setServoAngle] = useState(90);
  const [cncStepRate, setCncStepRate] = useState(500);

  if (!kamasaComp && !kmta1Comp && !unoComp && !l293dComp && !proMiniComp && !waveshareComp) {
    return null;
  }

  return (
    <div className="bg-slate-900/95 border border-slate-700/80 rounded-xl p-4 text-slate-100 shadow-2xl backdrop-blur-md max-w-md w-full my-2">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-100">Dispositivos del Banco Físico</h3>
            <p className="text-xs text-slate-400">Instrumentación, Arduino Uno, CNC & Display</p>
          </div>
        </div>
        <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-full font-mono">
          HARDWARE TWIN
        </span>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 mb-3 bg-slate-950 p-1 rounded-lg border border-slate-800/80 text-[11px]">
        <button
          onClick={() => setActiveTab('kamasa')}
          className={`py-1.5 rounded font-medium transition ${activeTab === 'kamasa' ? 'bg-orange-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          DT830B Digital
        </button>
        <button
          onClick={() => setActiveTab('kmta1')}
          className={`py-1.5 rounded font-medium transition ${activeTab === 'kmta1' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          KMTA1-09 Aguja
        </button>
        <button
          onClick={() => setActiveTab('uno')}
          className={`py-1.5 rounded font-medium transition ${activeTab === 'uno' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Arduino UNO
        </button>
        <button
          onClick={() => setActiveTab('l293d')}
          className={`py-1.5 rounded font-medium transition ${activeTab === 'l293d' ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          L293D Shield
        </button>
        <button
          onClick={() => setActiveTab('cnc')}
          className={`py-1.5 rounded font-medium transition ${activeTab === 'cnc' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Pro Mini CNC
        </button>
        <button
          onClick={() => setActiveTab('waveshare')}
          className={`py-1.5 rounded font-medium transition ${activeTab === 'waveshare' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          Waveshare V2
        </button>
      </div>

      {/* --- TAB 1: KAMASA DT830B DIGITAL MULTIMETER --- */}
      {activeTab === 'kamasa' && kamasaComp && (
        <div className="space-y-3">
          {/* LCD Digital Display Box */}
          <div className="bg-[#8ba689] p-3 rounded-lg border-2 border-slate-700 shadow-inner flex flex-col items-end">
            <span className="text-[10px] text-slate-800 font-mono tracking-widest self-start">KAMASA DIGITAL LCD</span>
            <div className="text-3xl font-mono font-bold text-slate-950 tracking-tighter">
              {(simState[kamasaComp.id]?.range || 'DCV_20') === 'OFF' ? '' : (simState[kamasaComp.id]?.measuredVoltage ?? 5.02).toFixed(2)}
              <span className="text-sm ml-1 font-normal">
                {(simState[kamasaComp.id]?.range || 'DCV_20') === 'OFF' ? 'OFF' : 'V DC'}
              </span>
            </div>
          </div>

          {/* Rotary Switch Selector */}
          <div>
            <label className="text-xs text-slate-300 font-medium mb-1.5 block">Selector Rotativo de Rango:</label>
            <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono">
              {[
                { label: 'OFF', val: 'OFF', color: 'bg-red-950 text-red-300' },
                { label: '20V DC', val: 'DCV_20', color: 'bg-sky-950 text-sky-300' },
                { label: '200V DC', val: 'DCV_200', color: 'bg-sky-950 text-sky-300' },
                { label: '1000V DC', val: 'DCV_1000', color: 'bg-sky-950 text-sky-300' },
                { label: '750V AC~', val: 'ACV_750', color: 'bg-amber-950 text-amber-300' },
                { label: '200Ω', val: 'OHM_200', color: 'bg-emerald-950 text-emerald-300' },
                { label: '10A DC', val: 'DCA_10A', color: 'bg-pink-950 text-pink-300' },
                { label: 'hFE / Diodo', val: 'DIODE', color: 'bg-purple-950 text-purple-300' },
              ].map(r => (
                <button
                  key={r.val}
                  onClick={() => setSimState(kamasaComp.id, { range: r.val })}
                  className={`py-1 px-1.5 rounded border border-slate-700 text-center transition ${
                    (simState[kamasaComp.id]?.range || 'DCV_20') === r.val ? 'ring-2 ring-orange-500 font-bold ' + r.color : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-800">
            Conectores banana activos: <span className="text-red-400 font-mono">VΩmA (+)</span> y <span className="text-slate-300 font-mono">COM (-)</span> midiendo la salida del riel de laboratorio.
          </div>
        </div>
      )}

      {/* --- TAB 2: KMTA1-09 ANALOG MULTIMETER --- */}
      {activeTab === 'kmta1' && kmta1Comp && (
        <div className="space-y-3">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
            <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
              <span>Deflexión de Aguja Galvanométrica</span>
              <span className="font-mono text-amber-400">
                {((simState[kmta1Comp.id]?.measuredVoltage ?? 5.0) / 10 * 100).toFixed(0)}% Escala
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-green-500 via-amber-500 to-red-500 h-full transition-all duration-300"
                style={{ width: `${Math.min(100, ((simState[kmta1Comp.id]?.measuredVoltage ?? 5.0) / 10) * 100)}%` }}
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-300 font-medium mb-1.5 block">Escala de Medición:</label>
            <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono">
              {['DCV_10', 'DCV_50', 'DCV_250', 'DCV_1000', 'OHM_X10', 'OHM_X1K'].map(r => (
                <button
                  key={r}
                  onClick={() => setSimState(kmta1Comp.id, { range: r })}
                  className={`py-1 px-1.5 rounded border border-slate-700 text-center transition ${
                    (simState[kmta1Comp.id]?.range || 'DCV_10') === r ? 'bg-slate-700 text-white font-bold ring-1 ring-slate-400' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {r.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 3: ARDUINO UNO R3 --- */}
      {activeTab === 'uno' && unoComp && (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-xs">
            <span className="text-slate-300">Microcontrolador ATmega328P</span>
            <span className="font-mono text-sky-400">16.00 MHz · 5.0V</span>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setSimState(unoComp.id, { ledL: !simState[unoComp.id]?.ledL })}
              className="flex-1 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded font-medium text-xs flex items-center justify-center space-x-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Alternar LED D13 (L)</span>
            </button>
            <button
              onClick={() => {
                setSimState(unoComp.id, { ledL: false });
                setTimeout(() => setSimState(unoComp.id, { ledL: true }), 300);
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-medium text-xs flex items-center space-x-1"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-800 space-y-1">
            <div className="flex justify-between">
              <span>Puerto Serial USB-B:</span>
              <span className="text-emerald-400 font-mono">CH340 (COM4 @ 115200)</span>
            </div>
            <div className="flex justify-between">
              <span>Pines PWM Disponibles:</span>
              <span className="text-slate-200 font-mono">D3, D5, D6, D9, D10, D11</span>
            </div>
          </div>
        </div>
      )}

      {/* --- TAB 4: L293D MOTOR SHIELD --- */}
      {activeTab === 'l293d' && l293dComp && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Velocidad Motores DC (M1 - M4):</span>
              <span className="font-mono text-blue-400">{motorSpeed} / 255 PWM</span>
            </div>
            <input
              type="range"
              min="0"
              max="255"
              value={motorSpeed}
              onChange={(e) => setMotorSpeed(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Ángulo Servomotores (SERVO1 / SERVO2):</span>
              <span className="font-mono text-amber-400">{servoAngle}°</span>
            </div>
            <input
              type="range"
              min="0"
              max="180"
              value={servoAngle}
              onChange={(e) => setServoAngle(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button className="py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white rounded font-medium">
              Giro Adelante (M1+M2)
            </button>
            <button className="py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium">
              Freno Electrónico
            </button>
          </div>
        </div>
      )}

      {/* --- TAB 5: ARDUINO PRO MINI + DUAL A4988 CNC --- */}
      {activeTab === 'cnc' && proMiniComp && (
        <div className="space-y-3">
          <div className="flex justify-between items-center bg-slate-950 p-2 rounded border border-slate-800 text-xs">
            <span className="text-slate-300">Controlador CNC 2-Ejes</span>
            <span className="font-mono text-emerald-400">2x A4988 Microstepping 1/16</span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <span>Frecuencia de Pasos (Pulsos STEP/seg):</span>
              <span className="font-mono text-emerald-400">{cncStepRate} Hz</span>
            </div>
            <input
              type="range"
              min="50"
              max="2000"
              step="50"
              value={cncStepRate}
              onChange={(e) => setCncStepRate(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => {
                setSimState(proMiniComp.id, { stepX: true });
                setTimeout(() => setSimState(proMiniComp.id, { stepX: false }), 200);
              }}
              className="py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium flex items-center justify-center space-x-1"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Paso Eje X (+1.0mm)</span>
            </button>
            <button
              onClick={() => {
                setSimState(proMiniComp.id, { stepY: true });
                setTimeout(() => setSimState(proMiniComp.id, { stepY: false }), 200);
              }}
              className="py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded font-medium flex items-center justify-center space-x-1"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Paso Eje Y (+1.0mm)</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-400 bg-slate-950 p-2 rounded border border-slate-800">
            Programador: <span className="text-emerald-400 font-mono">Olimex FTDI Basic (MCI-TDD-00580)</span> con auto-reset DTR y UART listo para streaming de G-Code.
          </div>
        </div>
      )}

      {/* --- TAB 6: WAVESHARE ESP32 DISPLAY --- */}
      {activeTab === 'waveshare' && waveshareComp && (
        <div className="space-y-3">
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">SoC & Display:</span>
              <span className="font-mono text-indigo-400">ESP32-S3 Dual Core + Touch</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Interfaz UI:</span>
              <span className="font-mono text-emerald-400">LVGL Telemetría CNC & Voltajes</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => setSimState(waveshareComp.id, { isPowered: !simState[waveshareComp.id]?.isPowered })}
              className="py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium"
            >
              Encender / Apagar Pantalla
            </button>
            <button
              className="py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-medium"
            >
              Cambiar Tema LVGL
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
