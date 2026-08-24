import { useState, useEffect, useMemo, useRef } from 'react';
import { useStore } from '../../store';
import { M5StackAsrModel, BUILTIN_VOICE_COMMANDS, VoiceCommand } from '../../engine/m5stackAsrCi1302/model';
import { m5stackAsrDefinition } from '../../catalog/m5stackAsrCi1302/definition';
import {
  Mic,
  Volume2,
  VolumeX,
  RotateCcw,
  Sliders,
  Terminal,
  Activity,
  Zap,
  Globe,
  Radio,
  ExternalLink,
  ShieldCheck,
  Power
} from 'lucide-react';

export function M5StackAsrControlPanel() {
  const components = useStore(state => state.components);
  const hoveredComponent = useStore(state => state.hoveredComponent);
  const interactComponent = useStore(state => state.interactComponent);

  const asrInstance = components.find(c => c.type === 'm5stack_asr_ci1302');
  const isSelected = hoveredComponent?.id === asrInstance?.id || (!hoveredComponent && !!asrInstance);

  const model = useMemo(() => new M5StackAsrModel(), []);
  const [telemetry, setTelemetry] = useState(model.state);
  const [activeTab, setActiveTab] = useState<'voice' | 'dip' | 'uart' | 'dossier'>('voice');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      // Decay audio spectrum gradually for realistic feel
      if (model.state.audioSpectrum.some(v => v > 0.08)) {
        model.state.audioSpectrum = model.state.audioSpectrum.map(v => Math.max(0.04, v * 0.78));
      }
      setTelemetry({ ...model.state });

      if (asrInstance?.id) {
        const curSim = useStore.getState().simulationState[asrInstance.id];
        if (curSim?.isAwake !== model.state.isAwake) {
          interactComponent(asrInstance.id, 'isAwake', model.state.isAwake);
        }
      }
    }, 150);
    return () => clearInterval(interval);
  }, [model, asrInstance?.id, interactComponent]);

  useEffect(() => {
    if (activeTab === 'uart') {
      logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [telemetry.terminalLogs, activeTab]);

  if (!asrInstance || !isSelected) return null;

  const handleCommandClick = (cmd: VoiceCommand) => {
    model.triggerVoiceCommand(cmd.id);
    setTelemetry({ ...model.state });
  };

  const filteredCommands = BUILTIN_VOICE_COMMANDS.filter(cmd => {
    if (selectedCategory === 'all') return true;
    return cmd.category === selectedCategory;
  });

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-zinc-900/95 backdrop-blur-md border border-zinc-700/80 rounded-xl shadow-2xl overflow-hidden text-zinc-100 z-50 flex flex-col max-h-[82vh]">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-zinc-900 to-zinc-900 p-3.5 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
              M5Stack ASR Voice Module
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/30 font-mono">
                CI1302
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400 font-mono">
              Offline NPU Voice SoC · 160MHz · AEC On
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              model.resetChip();
              setTelemetry({ ...model.state });
            }}
            title="Reset CI1302 Processor"
            className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Status Bar */}
      <div className="px-3.5 py-2 bg-zinc-950/60 border-b border-zinc-800/80 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-zinc-400">Wake Status:</span>
          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${telemetry.isAwake ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 animate-pulse' : 'bg-zinc-800 text-zinc-400'}`}>
            {telemetry.isAwake ? 'LISTENING (AWAKE)' : 'STANDBY (AWAIT WAKE)'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-zinc-400">SNR:</span>
          <span className="text-emerald-400 font-semibold">{telemetry.snrDb.toFixed(1)} dB</span>
        </div>
      </div>

      {/* Audio Spectrum Visualizer (16-Band) */}
      <div className="px-3.5 py-2 bg-zinc-950/90 border-b border-zinc-800/80 flex items-end justify-between gap-1 h-12">
        {telemetry.audioSpectrum.map((val, idx) => (
          <div
            key={idx}
            className="flex-1 bg-gradient-to-t from-emerald-600 via-teal-400 to-cyan-300 rounded-t-sm transition-all duration-75"
            style={{ height: `${Math.min(100, Math.max(8, val * 100))}%` }}
          />
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-zinc-800 bg-zinc-900/50 text-xs">
        <button
          onClick={() => setActiveTab('voice')}
          className={`flex-1 py-2 px-2 text-center font-medium border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'voice'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Mic className="w-3.5 h-3.5" />
          Comandos
        </button>
        <button
          onClick={() => setActiveTab('dip')}
          className={`flex-1 py-2 px-2 text-center font-medium border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'dip'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          DIP & GPIO
        </button>
        <button
          onClick={() => setActiveTab('uart')}
          className={`flex-1 py-2 px-2 text-center font-medium border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'uart'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          UART TX
        </button>
        <button
          onClick={() => setActiveTab('dossier')}
          className={`flex-1 py-2 px-2 text-center font-medium border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
            activeTab === 'dossier'
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
              : 'border-transparent text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Expediente
        </button>
      </div>

      {/* Tab Body */}
      <div className="p-3.5 overflow-y-auto flex-1 text-xs space-y-3.5">
        {activeTab === 'voice' && (
          <div className="space-y-3">
            {/* Language & Feedback Controls */}
            <div className="flex items-center justify-between bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800">
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-zinc-400">Idioma:</span>
                <select
                  value={telemetry.selectedLanguage}
                  onChange={(e) => {
                    model.setLanguage(e.target.value as any);
                    setTelemetry({ ...model.state });
                  }}
                  className="bg-zinc-800 text-zinc-200 border border-zinc-700 rounded px-1.5 py-0.5 text-[11px] font-mono focus:outline-none"
                >
                  <option value="en">English (EN)</option>
                  <option value="zh">中文 (ZH)</option>
                  <option value="ja">日本語 (JA)</option>
                  <option value="ko">한국어 (KO)</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    model.state.speakerMuted = !model.state.speakerMuted;
                    setTelemetry({ ...model.state });
                  }}
                  title={telemetry.speakerMuted ? 'Unmute Speaker' : 'Mute Speaker'}
                  className="p-1 rounded bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                >
                  {telemetry.speakerMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={telemetry.speakerVolume}
                  onChange={(e) => {
                    model.setVolume(parseFloat(e.target.value));
                    setTelemetry({ ...model.state });
                  }}
                  className="w-16 h-1 bg-zinc-700 accent-emerald-400 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Category Filter Chips */}
            <div className="flex flex-wrap gap-1">
              {['all', 'wake', 'lighting', 'appliance', 'media', 'robotics', 'system'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2 py-1 rounded text-[10px] font-medium uppercase tracking-wider transition-colors ${
                    selectedCategory === cat
                      ? 'bg-emerald-500 text-zinc-950 font-bold'
                      : 'bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Voice Command Buttons */}
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {filteredCommands.map((cmd) => {
                const phrase = model.getPhraseForLang(cmd);
                const isLast = telemetry.lastRecognizedCommand?.id === cmd.id;

                return (
                  <button
                    key={cmd.id}
                    onClick={() => handleCommandClick(cmd)}
                    className={`w-full text-left p-2 rounded-lg border transition-all flex items-center justify-between ${
                      isLast
                        ? 'bg-emerald-950/40 border-emerald-500/60 shadow-lg shadow-emerald-900/20'
                        : 'bg-zinc-800/40 border-zinc-700/50 hover:bg-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-emerald-400 border border-zinc-700">
                        0x{cmd.id.toString(16).padStart(2, '0').toUpperCase()}
                      </span>
                      <span className="font-medium text-zinc-200">{phrase}</span>
                    </div>
                    {cmd.actionGpio && (
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                        {cmd.actionGpio.pin}={cmd.actionGpio.state}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'dip' && (
          <div className="space-y-3.5">
            <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 space-y-2.5">
              <h4 className="font-semibold text-zinc-200 text-[11px] flex items-center gap-1.5 uppercase tracking-wider text-emerald-400">
                <Sliders className="w-3.5 h-3.5" />
                Matriz de Conmutación DIP (4-Pos)
              </h4>

              <div className="space-y-2 text-[11px]">
                <div className="flex items-center justify-between p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                  <div>
                    <span className="font-bold text-zinc-200">SW1: M-Bus UART Select</span>
                    <p className="text-[10px] text-zinc-400">
                      {telemetry.dipSwitches.sw1_uartRouteMbus ? 'Ruteado a G16/G17 (Default M5 Core)' : 'Ruteado a G1/G3 (UART0)'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      model.toggleDipSwitch('sw1_uartRouteMbus');
                      setTelemetry({ ...model.state });
                    }}
                    className={`px-2 py-1 rounded font-mono font-bold text-[10px] ${
                      telemetry.dipSwitches.sw1_uartRouteMbus ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {telemetry.dipSwitches.sw1_uartRouteMbus ? 'ON (G16/17)' : 'OFF (G1/3)'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                  <div>
                    <span className="font-bold text-zinc-200">SW2: EXT.GPIO Header Route</span>
                    <p className="text-[10px] text-zinc-400">
                      {telemetry.dipSwitches.sw2_uartRouteExt ? 'TXD/RXD conectado al conector 2.54mm-8P' : 'Cabecera externa aislada'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      model.toggleDipSwitch('sw2_uartRouteExt');
                      setTelemetry({ ...model.state });
                    }}
                    className={`px-2 py-1 rounded font-mono font-bold text-[10px] ${
                      telemetry.dipSwitches.sw2_uartRouteExt ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {telemetry.dipSwitches.sw2_uartRouteExt ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                  <div>
                    <span className="font-bold text-zinc-200">SW3: USB-C CH340N Bridge</span>
                    <p className="text-[10px] text-zinc-400">
                      {telemetry.dipSwitches.sw3_ch340nUsbPass ? 'Conectado a puerto USB Type-C' : 'CH340N en alta impedancia'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      model.toggleDipSwitch('sw3_ch340nUsbPass');
                      setTelemetry({ ...model.state });
                    }}
                    className={`px-2 py-1 rounded font-mono font-bold text-[10px] ${
                      telemetry.dipSwitches.sw3_ch340nUsbPass ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {telemetry.dipSwitches.sw3_ch340nUsbPass ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                  <div>
                    <span className="font-bold text-zinc-200">SW4: Baudrate Serial</span>
                    <p className="text-[10px] text-zinc-400">
                      {telemetry.dipSwitches.sw4_highBaudrate ? '115200 bps (Alta velocidad)' : '9600 bps (Modo estándar)'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      model.toggleDipSwitch('sw4_highBaudrate');
                      setTelemetry({ ...model.state });
                    }}
                    className={`px-2 py-1 rounded font-mono font-bold text-[10px] ${
                      telemetry.dipSwitches.sw4_highBaudrate ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    {telemetry.dipSwitches.sw4_highBaudrate ? '115200' : '9600'}
                  </button>
                </div>
              </div>
            </div>

            {/* GPIO Hardware Outputs */}
            <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 space-y-2">
              <h4 className="font-semibold text-zinc-200 text-[11px] flex items-center justify-between">
                <span>Estado de Salidas GPIO Directas</span>
                <span className="text-[10px] text-emerald-400 font-mono">CI1302 Native</span>
              </h4>
              <div className="grid grid-cols-4 gap-1.5 text-center font-mono">
                {Object.entries(telemetry.gpioStates).map(([pin, val]) => (
                  <div key={pin} className={`p-2 rounded border ${val === 1 ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}>
                    <div className="text-[10px] font-bold">{pin}</div>
                    <div className="text-xs font-black">{val === 1 ? 'HIGH' : 'LOW'}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* AEC Toggle */}
            <div className="flex items-center justify-between p-2.5 bg-zinc-950/80 rounded-lg border border-zinc-800">
              <div>
                <span className="font-semibold text-zinc-200 text-[11px]">Cancelación de Eco AEC</span>
                <p className="text-[10px] text-zinc-400">Algoritmo de supresión de ruido dual-mic</p>
              </div>
              <button
                onClick={() => {
                  model.toggleAec();
                  setTelemetry({ ...model.state });
                }}
                className={`px-2.5 py-1 rounded font-bold text-[10px] ${
                  telemetry.aecEnabled ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                }`}
              >
                {telemetry.aecEnabled ? 'ACTIVO' : 'INACTIVO'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'uart' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
              <span>Baud: {telemetry.dipSwitches.sw4_highBaudrate ? '115200' : '9600'}, 8-N-1</span>
              <span>Frames: CI1302 Binary / ASCII</span>
            </div>

            <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 font-mono text-[10px] h-52 overflow-y-auto space-y-1 text-zinc-300">
              {telemetry.terminalLogs.map((log, idx) => (
                <div
                  key={idx}
                  className={`${
                    log.includes('MATCH')
                      ? 'text-emerald-400 font-bold bg-emerald-950/30 p-0.5 rounded'
                      : log.includes('RAW')
                      ? 'text-cyan-400'
                      : log.includes('RST') || log.includes('HW')
                      ? 'text-amber-400'
                      : 'text-zinc-400'
                  }`}
                >
                  {log}
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>

            {telemetry.lastRawPacket && (
              <div className="p-2 bg-zinc-950/90 rounded border border-zinc-800 text-[10px] font-mono flex items-center justify-between">
                <span className="text-zinc-400">Último Frame TX:</span>
                <span className="text-cyan-300 font-bold">{telemetry.lastRawPacket}</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'dossier' && (
          <div className="space-y-3 text-[11px]">
            <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-200">Aviso Comercial vs Oficial</span>
                <span className="text-emerald-400 font-bold">$12.800 CLP (~$13.50 USD)</span>
              </div>
              <p className="text-zinc-400 text-[10px] leading-relaxed">
                El módulo ASR de M5Stack integra el procesador neuronal <strong>ChipIntelli CI1302</strong> con arquitectura RISC 160MHz y motor BNPU. Incluye 53 comandos grabados en flash con respuesta inferior a 200ms y altavoz integrado con amplificador PAM.
              </p>
            </div>

            <div className="bg-zinc-950/80 p-3 rounded-lg border border-zinc-800 space-y-1.5">
              <h5 className="font-bold text-zinc-300 text-[10px] uppercase tracking-wider">
                Matriz de Fidelidad Implementada
              </h5>
              <div className="space-y-1 text-[10px]">
                {m5stackAsrDefinition.fidelityMatrix.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 border-b border-zinc-800/60">
                    <span className="text-zinc-300">{item.capability}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono font-bold">
                      {item.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1 text-[10px]">
              <a
                href="https://docs.m5stack.com/en/module/asr"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-2 rounded bg-zinc-800/40 hover:bg-zinc-800 text-zinc-300 transition-colors"
              >
                <span>Docs Oficiales M5Stack ASR</span>
                <ExternalLink className="w-3 h-3 text-zinc-400" />
              </a>
              <a
                href="https://www.chipintelli.com/product/CI1302.html"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-2 rounded bg-zinc-800/40 hover:bg-zinc-800 text-zinc-300 transition-colors"
              >
                <span>Datasheet ChipIntelli CI1302</span>
                <ExternalLink className="w-3 h-3 text-zinc-400" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
