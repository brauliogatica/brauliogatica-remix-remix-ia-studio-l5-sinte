import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { Zap, Activity, Cpu, ShieldCheck, Sliders, Power, Gauge, Radio, AlertTriangle } from 'lucide-react';

export const LabWorkbenchControlPanel: React.FC = () => {
  const selectedComponent = useStore((state) => state.hoveredComponent);
  const isLabBench = selectedComponent?.type === 'lab_workbench';

  // Estados de control de la fuente conmutada y regulador Buck
  const [acPowerOn, setAcPowerOn] = useState(true);
  const [acVoltage, setAcVoltage] = useState(220.0); // 220V AC estándar
  const [smpsVadjOffset, setSmpsVadjOffset] = useState(0.0); // -1.2V a +1.2V
  const [buckOutputVoltage, setBuckOutputVoltage] = useState(5.0); // 1.25V a 12.0V
  const [currentLoadMa, setCurrentLoadMa] = useState(480); // mA consumidos por el circuito
  const [activeTab, setActiveTab] = useState<'power' | 'buck' | 'ai_bridge' | 'evidence'>('power');

  // Cálculos en tiempo real
  const smpsNominal = 12.0;
  const smpsActualVoltage = acPowerOn ? Math.max(0, smpsNominal + smpsVadjOffset) : 0.0;
  const buckInput = smpsActualVoltage;
  const effectiveBuckOut = acPowerOn ? Math.min(buckInput - 0.5, Math.max(1.25, buckOutputVoltage)) : 0.0;
  
  // Eficiencia del Buck LM2596 (típicamente 88% a 92%)
  const buckEfficiency = buckInput > 0 ? Math.min(94, Math.max(80, 92 - Math.abs(buckInput - effectiveBuckOut) * 0.8)) : 0;
  const totalPowerWatts = acPowerOn ? (effectiveBuckOut * (currentLoadMa / 1000) / (buckEfficiency / 100)) + 1.2 : 0;
  const rippleVoltageMv = acPowerOn ? (20 + (currentLoadMa / 100) * 1.5).toFixed(1) : '0.0';

  // Simulación de fluctuación de carga ligera
  useEffect(() => {
    if (!acPowerOn) return;
    const interval = setInterval(() => {
      setCurrentLoadMa((prev) => {
        const delta = (Math.random() - 0.5) * 15;
        return Math.max(350, Math.min(850, Math.round(prev + delta)));
      });
    }, 1200);
    return () => clearInterval(interval);
  }, [acPowerOn]);

  if (!isLabBench) return null;

  return (
    <div
      id="lab-workbench-inspector"
      className="fixed bottom-6 right-6 w-96 max-h-[85vh] bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300"
    >
      {/* Encabezado del Banco de Laboratorio */}
      <div className="p-4 bg-gradient-to-r from-amber-950/40 via-slate-800 to-slate-900 border-b border-slate-700/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Power className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-1.5">
              Laboratorio Físico (33x33 cm)
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-mono px-1.5 py-0.5 rounded-full border border-amber-500/30">
                L1 TWIN
              </span>
            </h3>
            <p className="text-xs text-slate-400">Fuente Conmutada + Buck LM2596 + Bornes</p>
          </div>
        </div>

        {/* Interruptor Master AC */}
        <button
          id="btn-toggle-ac-power"
          onClick={() => setAcPowerOn(!acPowerOn)}
          className={`px-3 py-1.5 rounded-lg font-mono text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md ${
            acPowerOn
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40'
              : 'bg-rose-900/60 hover:bg-rose-800 text-rose-300 border border-rose-700/50'
          }`}
        >
          <Power className="w-3.5 h-3.5" />
          {acPowerOn ? '220V ON' : 'OFF'}
        </button>
      </div>

      {/* Navegación de pestañas */}
      <div className="flex border-b border-slate-800 bg-slate-950/40 p-1">
        <button
          onClick={() => setActiveTab('power')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'power' ? 'bg-slate-800 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          Fuente SMPS
        </button>
        <button
          onClick={() => setActiveTab('buck')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'buck' ? 'bg-slate-800 text-blue-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Buck LM2596
        </button>
        <button
          onClick={() => setActiveTab('ai_bridge')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'ai_bridge' ? 'bg-slate-800 text-purple-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Enlace IA
        </button>
        <button
          onClick={() => setActiveTab('evidence')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'evidence' ? 'bg-slate-800 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Fotos / Datos
        </button>
      </div>

      {/* Contenido de la pestaña activa */}
      <div className="p-4 space-y-4 overflow-y-auto max-h-[60vh] text-xs">
        {/* PESTAÑA 1: FUENTE CONMUTADA SMPS */}
        {activeTab === 'power' && (
          <div className="space-y-3">
            {/* Medidores Principales */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60">
                <span className="text-slate-400 text-[11px] block">Riel Principal SMPS (+V)</span>
                <span className="text-xl font-bold font-mono text-amber-400">
                  {smpsActualVoltage.toFixed(2)} V
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Tensión de Salida DC</span>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60">
                <span className="text-slate-400 text-[11px] block">Potencia de Entrada</span>
                <span className="text-xl font-bold font-mono text-emerald-400">
                  {totalPowerWatts.toFixed(1)} W
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Consumo Banco Total</span>
              </div>
            </div>

            {/* Ajuste Fino del Potenciómetro +V ADJ */}
            <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/40 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-300 flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  Trimmer +V ADJ (±10% Calibración)
                </span>
                <span className="font-mono text-amber-400">
                  {smpsVadjOffset >= 0 ? `+${smpsVadjOffset.toFixed(2)}` : smpsVadjOffset.toFixed(2)} V
                </span>
              </div>
              <input
                type="range"
                min="-1.2"
                max="1.2"
                step="0.05"
                value={smpsVadjOffset}
                onChange={(e) => setSmpsVadjOffset(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>10.8V (-10%)</span>
                <span>12.0V (Nominal)</span>
                <span>13.2V (+10%)</span>
              </div>
            </div>

            {/* Selector de Tensión de Red Eléctrica AC */}
            <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/40 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-300 font-medium">Entrada de Red Eléctrica AC (L / N)</span>
                <span className="font-mono text-blue-400">{acVoltage}V AC (50Hz)</span>
              </div>
              <div className="flex gap-2">
                {[220, 110].map((v) => (
                  <button
                    key={v}
                    onClick={() => setAcVoltage(v)}
                    className={`flex-1 py-1 px-2 rounded-lg font-mono text-xs border transition-colors ${
                      acVoltage === v
                        ? 'bg-blue-600/30 border-blue-500 text-blue-300 font-bold'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {v}V AC ({v === 220 ? 'Euro/LatAm' : 'US'})
                  </button>
                ))}
              </div>
            </div>

            {/* Mapeo de Terminales de la Fuente */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Regleta de 9 Bornes SMPS (M3)
              </span>
              <div className="grid grid-cols-3 gap-1 font-mono text-[10px]">
                <div className="p-1 bg-amber-950/30 border border-amber-800/40 rounded text-amber-300 text-center">
                  1: L (Fase AC)
                </div>
                <div className="p-1 bg-blue-950/30 border border-blue-800/40 rounded text-blue-300 text-center">
                  2: N (Neutro AC)
                </div>
                <div className="p-1 bg-emerald-950/30 border border-emerald-800/40 rounded text-emerald-300 text-center">
                  3: ⏚ (Tierra)
                </div>
                <div className="p-1 bg-slate-800 border border-slate-700 rounded text-slate-300 text-center">
                  4: COM (GND)
                </div>
                <div className="p-1 bg-slate-800 border border-slate-700 rounded text-cyan-300 text-center">
                  5: COM → Buck
                </div>
                <div className="p-1 bg-slate-800 border border-slate-700 rounded text-slate-300 text-center">
                  6: COM (GND)
                </div>
                <div className="p-1 bg-rose-950/30 border border-rose-800/40 rounded text-rose-300 text-center">
                  7: +V → Buck
                </div>
                <div className="p-1 bg-rose-950/30 border border-rose-800/40 rounded text-rose-300 text-center">
                  8: +V (12V)
                </div>
                <div className="p-1 bg-rose-950/30 border border-rose-800/40 rounded text-rose-300 text-center">
                  9: +V (12V)
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 2: CONVERTIDOR BUCK LM2596 */}
        {activeTab === 'buck' && (
          <div className="space-y-3">
            {/* Medidor de Salida Regulada */}
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60">
                <span className="text-slate-400 text-[11px] block">Salida Regulada (OUT+)</span>
                <span className="text-xl font-bold font-mono text-blue-400">
                  {effectiveBuckOut.toFixed(2)} V
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Rizado: {rippleVoltageMv} mVpp</span>
              </div>
              <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60">
                <span className="text-slate-400 text-[11px] block">Corriente de Carga</span>
                <span className="text-xl font-bold font-mono text-purple-400">
                  {currentLoadMa} mA
                </span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Eficiencia: {buckEfficiency.toFixed(0)}%</span>
              </div>
            </div>

            {/* Trimmer Multivueltas 3296W */}
            <div className="p-3 bg-slate-800/50 rounded-xl border border-slate-700/40 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-300 flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-blue-400" />
                  Potenciómetro Trimmer Multivueltas
                </span>
                <span className="font-mono text-blue-400">{buckOutputVoltage.toFixed(2)} V</span>
              </div>
              <input
                type="range"
                min="1.25"
                max="11.5"
                step="0.05"
                value={buckOutputVoltage}
                onChange={(e) => setBuckOutputVoltage(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Presets Rápidos de Laboratorio */}
            <div className="space-y-1.5">
              <span className="text-slate-400 text-[11px] font-medium block">Presets de Laboratorio:</span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '3.3V', val: 3.3, note: 'FPGA/SoC' },
                  { label: '5.0V', val: 5.0, note: 'Lógica TTL' },
                  { label: '9.0V', val: 9.0, note: 'Audio/OpAmp' },
                  { label: '12V', val: 11.5, note: 'Passthrough' }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => setBuckOutputVoltage(preset.val)}
                    className={`p-1.5 rounded-lg border text-center font-mono transition-colors ${
                      Math.abs(buckOutputVoltage - preset.val) < 0.1
                        ? 'bg-blue-600/30 border-blue-500 text-blue-300 font-bold'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-xs">{preset.label}</div>
                    <div className="text-[9px] text-slate-500">{preset.note}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Estado de las Borneras de Resorte */}
            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                Borneras de Conexión Rápida de Resorte
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-slate-900 border border-slate-700/60 rounded-lg space-y-1">
                  <div className="text-slate-300 font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                    Canal 1 (Regulado Buck)
                  </div>
                  <div className="font-mono text-blue-400">{effectiveBuckOut.toFixed(2)} V @ {currentLoadMa} mA</div>
                </div>
                <div className="p-2 bg-slate-900 border border-slate-700/60 rounded-lg space-y-1">
                  <div className="text-slate-300 font-medium flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
                    Canal 2 (SMPS Directo)
                  </div>
                  <div className="font-mono text-amber-400">{smpsActualVoltage.toFixed(2)} V (12V Alta Potencia)</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PESTAÑA 3: ENLACE CON LA IA */}
        {activeTab === 'ai_bridge' && (
          <div className="space-y-3">
            <div className="p-3 bg-purple-950/30 border border-purple-800/40 rounded-xl space-y-1.5">
              <div className="flex items-center gap-2 text-purple-300 font-semibold">
                <Radio className="w-4 h-4 text-purple-400" />
                Canal de Telemetría Laboratorio ↔ IA
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Este gemelo digital actúa como el puente de enlace sensorial y de control entre el banco de trabajo real y los modelos de IA de Google DeepMind en el simulador.
              </p>
            </div>

            {/* Registro de Telemetría en Vivo */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-[10px] space-y-1 text-slate-300">
              <div className="text-slate-500 font-semibold">// Telemetry Stream Live:</div>
              <div className="text-emerald-400">▸ SMPS_STATUS: ACTIVE (220VAC IN, {smpsActualVoltage.toFixed(2)}VDC OUT)</div>
              <div className="text-blue-400">▸ BUCK_REGULATOR: LM2596 @ {effectiveBuckOut.toFixed(2)}V ({currentLoadMa}mA LOAD)</div>
              <div className="text-purple-400">▸ SPRING_BUS: CH1={effectiveBuckOut.toFixed(1)}V, CH2=12.0V, 4-WAY_DIST=OK</div>
              <div className="text-slate-400">▸ BOARD_DIM: 330x330mm (Melamine Base + Front Cork Bed)</div>
              <div className="text-slate-400">▸ AI_HEARTBEAT: OK (Synced @ 100Hz)</div>
            </div>
          </div>
        )}

        {/* PESTAÑA 4: EVIDENCIA Y FOTOS */}
        {activeTab === 'evidence' && (
          <div className="space-y-3">
            <div className="p-3 bg-slate-800/60 rounded-xl border border-slate-700/60 space-y-1.5">
              <span className="font-semibold text-slate-200 block text-xs">Expediente Físico del Banco:</span>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-300">
                <li><strong>Dimensiones del Tablero:</strong> 330 mm × 330 mm (33 × 33 cm) de melamina blanca mate de 15 mm.</li>
                <li><strong>Banda de Corcho:</strong> 330 mm × 110 mm en el borde inferior para soporte y fijación de herramientas.</li>
                <li><strong>Fuente SMPS:</strong> Rejilla metálica perforada galvanizada con bornera de 9 tornillos y trimmer +V ADJ.</li>
                <li><strong>Conversor Buck:</strong> LM2596 / XL4015 con inductor de potencia blindado 470 (47 µH), condensadores SMD 100µF/50V y 220µF/35V, y trimmer 3296W.</li>
                <li><strong>Borneras de Conexión:</strong> Pulsadores de resorte para inserción y derivación rápida sin herramientas.</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Barra de Estado Inferior */}
      <div className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
        <span className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${acPowerOn ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
          {acPowerOn ? 'BENCH POWER OK' : 'STANDBY'}
        </span>
        <span>DIM: 33x33 cm</span>
      </div>
    </div>
  );
};
