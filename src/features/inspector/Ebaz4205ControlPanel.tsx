import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import {
  Cpu, Terminal, Layers, Wrench, Shield, CheckCircle2,
  HardDrive, Activity, Radio, Play, RefreshCw, Send, Zap, ChevronRight
} from 'lucide-react';
import {
  EBAZ4205_DATA1_PINS, EBAZ4205_DATA2_PINS, EBAZ4205_DATA3_PINS,
  EBAZ4205_J1_UART_PINS, EBAZ4205_J2_JTAG_PINS, EBAZ4205_VARIANT_ID, EBAZ4205_EVIDENCE_SOURCES
} from '../../catalog/ebaz4205Board/definition';

export function Ebaz4205ControlPanel() {
  const components = useStore(state => state.components);
  const ebazComponent = components.find(c => c.type === 'ebaz4205_fpga');

  const [activeTab, setActiveTab] = useState<'zynq' | 'terminal' | 'mods' | 'gpio' | 'dossier'>('zynq');

  // PL Bitstream & Overlay State
  const [selectedOverlay, setSelectedOverlay] = useState<'hdmi_framebuffer' | 'dsp_accelerator' | 'riscv_softcore' | 'pynq_base'>('pynq_base');
  const [isFpgaConfigured, setIsFpgaConfigured] = useState(true);
  const [fclk0Freq, setFclk0Freq] = useState(100); // MHz
  const [fclk1Freq, setFclk1Freq] = useState(50); // MHz
  const [coreTemp, setCoreTemp] = useState(43.8); // °C

  // Linux Serial Terminal State
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'U-Boot 2022.01 (Zynq EBAZ4205 Mod - Aug 20 2026)',
    'Model: Xilinx Zynq-7000 XC7Z010-CLG400',
    'DRAM:  256 MiB DDR3 @ 533MHz (1066 MT/s)',
    'NAND:  128 MiB SLC NAND (MT29F1G08)',
    'MMC:   mmc@e0100000: 0 (TF/MicroSD Card 32GB)',
    'Net:   eth0: ethernet@e000b000 (IP101GR Fast Ethernet MII)',
    'Hit any key to stop autoboot:  0',
    'Loading Linux kernel from mmcblk0p1 ... OK',
    'Booting Linux on physical CPU 0x0',
    'Linux version 5.15.0-xilinx-v2022.2 (root@pynq-ebaz) #1 SMP',
    'Zynq PL bitstream loaded: base_overlay.bit (28k Logic Cells)',
    'eth0: link up, 100Mbps, full duplex, lpa 0xCDE1',
    'IPv4: 192.168.1.100/24, DHCP leased',
    'xilinx@ebaz4205-pynq:~$ pynq --version',
    'PYNQ version 3.0.1 for XC7Z010'
  ]);
  const [cmdInput, setCmdInput] = useState('');

  // Periodically update core temp & logic activity
  useEffect(() => {
    const timer = setInterval(() => {
      setCoreTemp(t => +(t + (Math.random() * 0.4 - 0.2)).toFixed(1));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const handleSendCommand = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!cmdInput.trim()) return;

    const cmd = cmdInput.trim();
    const newLogs = [...terminalHistory, `xilinx@ebaz4205-pynq:~$ ${cmd}`];

    if (cmd === 'clear') {
      setTerminalHistory([]);
      setCmdInput('');
      return;
    } else if (cmd === 'uname -a') {
      newLogs.push('Linux ebaz4205-pynq 5.15.0-xilinx-v2022.2 #1 SMP armv7l GNU/Linux');
    } else if (cmd === 'free -h') {
      newLogs.push('               total        used        free      shared  buff/cache   available');
      newLogs.push('Mem:           246Mi        64Mi       128Mi       2.0Mi        54Mi       176Mi');
    } else if (cmd === 'ifconfig eth0') {
      newLogs.push('eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500');
      newLogs.push('        inet 192.168.1.100  netmask 255.255.255.0  broadcast 192.168.1.255');
      newLogs.push('        RX packets 14829  bytes 1294812 (1.2 MiB)');
      newLogs.push('        TX packets 9831   bytes 892019 (871.1 KiB)');
    } else if (cmd.startsWith('python') || cmd.startsWith('pynq')) {
      newLogs.push('Overlay initialized: [base_overlay.bit]');
      newLogs.push('PL Clocks: FCLK0=100.0MHz, FCLK1=50.0MHz');
      newLogs.push('DMA & AXI-GPIO controllers bound to /dev/uio0');
    } else {
      newLogs.push(`Executed: ${cmd}`);
      newLogs.push('OK');
    }

    setTerminalHistory(newLogs);
    setCmdInput('');
  };

  if (!ebazComponent) return null;

  return (
    <div className="bg-slate-900 border border-slate-700/80 rounded-xl overflow-hidden shadow-2xl backdrop-blur max-w-xl w-full text-slate-100 text-sm">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 p-3.5 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/20 border border-emerald-500/40 rounded-lg text-emerald-400">
            <Cpu className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-100 text-base leading-none">EBAZ4205 Zynq-7010 FPGA</h3>
              <span className="px-1.5 py-0.5 text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded">
                XC7Z010 Mod
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Dual ARM A9 @ 667MHz • 28K Logic Cells • Welded Mods
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {coreTemp}°C
          </span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-950/50 text-xs">
        <button
          onClick={() => setActiveTab('zynq')}
          className={`flex-1 py-2 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'zynq' ? 'border-emerald-500 text-emerald-400 bg-slate-800/40 font-medium' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          FPGA & SoC
        </button>
        <button
          onClick={() => setActiveTab('terminal')}
          className={`flex-1 py-2 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'terminal' ? 'border-emerald-500 text-emerald-400 bg-slate-800/40 font-medium' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="h-3.5 w-3.5" />
          Linux Console
        </button>
        <button
          onClick={() => setActiveTab('mods')}
          className={`flex-1 py-2 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'mods' ? 'border-emerald-500 text-emerald-400 bg-slate-800/40 font-medium' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wrench className="h-3.5 w-3.5" />
          Welded Mods
        </button>
        <button
          onClick={() => setActiveTab('gpio')}
          className={`flex-1 py-2 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'gpio' ? 'border-emerald-500 text-emerald-400 bg-slate-800/40 font-medium' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          Ports & Pins
        </button>
        <button
          onClick={() => setActiveTab('dossier')}
          className={`flex-1 py-2 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'dossier' ? 'border-emerald-500 text-emerald-400 bg-slate-800/40 font-medium' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          Dossier
        </button>
      </div>

      {/* Tab Contents */}
      <div className="p-4">
        {/* TAB 1: ZYNQ FPGA & SOC OVERLAY */}
        {activeTab === 'zynq' && (
          <div className="space-y-4">
            {/* FPGA Fabric Resource Monitor */}
            <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-400" />
                  Artix-7 FPGA Logic Cells (XC7Z010)
                </span>
                <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                  DONE (Bitstream Loaded)
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <div className="text-slate-400 text-[10px]">LUTs (17,600)</div>
                  <div className="text-emerald-400 font-mono font-semibold mt-0.5">6,842 (38%)</div>
                </div>
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <div className="text-slate-400 text-[10px]">Flip-Flops (35.2k)</div>
                  <div className="text-emerald-400 font-mono font-semibold mt-0.5">9,120 (26%)</div>
                </div>
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <div className="text-slate-400 text-[10px]">BRAM (2.1 Mb)</div>
                  <div className="text-sky-400 font-mono font-semibold mt-0.5">24 / 60 (40%)</div>
                </div>
                <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
                  <div className="text-slate-400 text-[10px]">DSP48E1 Slices</div>
                  <div className="text-amber-400 font-mono font-semibold mt-0.5">18 / 80 (22%)</div>
                </div>
              </div>
            </div>

            {/* PYNQ / Vivado Bitstream Overlay Switcher */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">Active Bitstream / PYNQ Overlay:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'pynq_base', name: 'PYNQ Base Overlay', desc: 'DMA, AXI GPIO, Timer & Interrupts' },
                  { id: 'hdmi_framebuffer', name: 'HDMI TMDS Framebuffer', desc: '1080p60 Video Out on DATA1' },
                  { id: 'dsp_accelerator', name: 'Audio & DSP Filter Coprocessor', desc: 'I2S / CS42448 Stream Processing' },
                  { id: 'riscv_softcore', name: 'PicoRV32 RISC-V SoC', desc: 'Dual-Arch Heterogeneous System' }
                ].map((ov) => (
                  <button
                    key={ov.id}
                    onClick={() => setSelectedOverlay(ov.id as any)}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      selectedOverlay === ov.id
                        ? 'border-emerald-500 bg-emerald-950/40 text-emerald-200 shadow-sm'
                        : 'border-slate-800 bg-slate-950/40 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <div className="font-semibold text-xs text-slate-100 flex items-center justify-between">
                      {ov.name}
                      {selectedOverlay === ov.id && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1 leading-snug">{ov.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Clocks & Subsystems */}
            <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-lg space-y-2">
              <div className="text-xs font-semibold text-slate-200">System Clocks & Frequency Tuning</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-slate-900 p-2 rounded">
                  <span className="text-slate-400 text-[10px]">PS ARM Core (PLL)</span>
                  <div className="text-slate-200 font-mono font-medium mt-0.5">667.0 MHz</div>
                </div>
                <div className="bg-slate-900 p-2 rounded">
                  <span className="text-slate-400 text-[10px]">PL FCLK0 (AXI Master)</span>
                  <div className="text-emerald-400 font-mono font-medium mt-0.5">{fclk0Freq}.0 MHz</div>
                </div>
                <div className="bg-slate-900 p-2 rounded">
                  <span className="text-slate-400 text-[10px]">PL FCLK1 (Aux Bus)</span>
                  <div className="text-sky-400 font-mono font-medium mt-0.5">{fclk1Freq}.0 MHz</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LINUX TERMINAL / SERIAL CONSOLE */}
        {activeTab === 'terminal' && (
          <div className="space-y-3">
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 font-mono text-[11px] h-60 overflow-y-auto space-y-1 text-slate-300">
              {terminalHistory.map((line, idx) => (
                <div
                  key={idx}
                  className={
                    line.startsWith('xilinx@')
                      ? 'text-emerald-400 font-semibold'
                      : line.includes('Error') || line.includes('Fail')
                      ? 'text-rose-400'
                      : line.startsWith('U-Boot') || line.startsWith('Linux')
                      ? 'text-amber-300'
                      : 'text-slate-300'
                  }
                >
                  {line}
                </div>
              ))}
            </div>

            <form onSubmit={handleSendCommand} className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-2.5 top-2 text-emerald-400 font-mono text-xs">$</span>
                <input
                  type="text"
                  value={cmdInput}
                  onChange={(e) => setCmdInput(e.target.value)}
                  placeholder="uname -a, ifconfig, free -h, python3 test.py..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-7 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <Send className="h-3 w-3" />
                Send
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: 5 WELDED MODIFICATIONS HIGHLIGHTED IN PHOTO */}
        {activeTab === 'mods' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-300 leading-relaxed">
              La placa <span className="font-semibold text-emerald-400">EBAZ4205 (XC7Z010)</span> original de minero fue modificada con 5 componentes soldados para operar como placa de desarrollo autónoma:
            </div>

            <div className="space-y-2">
              {[
                {
                  title: '1. Ranura MicroSD / TF Card (Borde Superior)',
                  desc: 'Zócalo soldado para tarjeta TF/MicroSD. Permite arranque autónomo de U-Boot, kernel Linux Debian/Ubuntu/PYNQ y almacenamiento rootfs sin depender de flash NAND.'
                },
                {
                  title: '2. Oscilador 33.333 MHz Metálico (Lado Izquierdo)',
                  desc: 'Cristal enlatado activo soldado para generar la señal PS_CLK fija de 33.333 MHz al procesador Zynq ARM. Necesario para inicializar el PLL de la CPU y controladores DDR3.'
                },
                {
                  title: '3. Cabezal UART 4 Pines J1 (Junto a RJ45)',
                  desc: 'Pines soldados (3V3, RX, TX, GND) para conexión de consola serial FTDI / CP2102 a 115200 baudios para acceso root de depuración.'
                },
                {
                  title: '4. Cabezal JTAG 14 Pines 2x7 J2 (Entre SoC e Inductor)',
                  desc: 'Conector estándar Xilinx JTAG para programación directa de bitstream desde Vivado Hardware Server / Digilent HS2.'
                },
                {
                  title: '5. Modificación de Alimentación Diodos D2/D3 (Esquina Superior Derecha)',
                  desc: 'Diodos soldados y bobinas 4R7 que habilitan entrada directa de 5V o 12V DC vía terminal de bornes/cabezal sin requerir la placa base original de minería.'
                }
              ].map((mod, i) => (
                <div key={i} className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-lg">
                  <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    {mod.title}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 pl-5 leading-relaxed">{mod.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: GPIO & EXPANSION HEADERS */}
        {activeTab === 'gpio' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-300">
              Distribución de conectores de expansión 2x10P (DATA1, DATA2, DATA3):
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="font-semibold text-emerald-400 border-b border-slate-800 pb-1 mb-1.5">
                  DATA1 (Bank 35)
                </div>
                <div className="space-y-1 text-[11px] font-mono text-slate-400">
                  <div>1-2: GND / +5V</div>
                  <div>3-7: A20, H16, B19, B20, C20</div>
                  <div>8-10: GND / H17 / GND</div>
                  <div>11-17: D20, H18, D18, F20, D19, F19</div>
                  <div>18-20: E19, GND, K17</div>
                </div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="font-semibold text-sky-400 border-b border-slate-800 pb-1 mb-1.5">
                  DATA2 (Bank 35/34)
                </div>
                <div className="space-y-1 text-[11px] font-mono text-slate-400">
                  <div>1-2: GND / +5V</div>
                  <div>3-7: G20, J18, G19, H20, J19</div>
                  <div>8-10: K18, K19, J20</div>
                  <div>11-17: L16, L19, M17, L20, M18, L17, M19</div>
                  <div>18-20: M20, GND, K14</div>
                </div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="font-semibold text-amber-400 border-b border-slate-800 pb-1 mb-1.5">
                  DATA3 (Bank 34)
                </div>
                <div className="space-y-1 text-[11px] font-mono text-slate-400">
                  <div>1-2: GND / +5V</div>
                  <div>3-7: A19, N17, B18, P18, N20</div>
                  <div>8-10: N18, P20, P19</div>
                  <div>11-17: R19, T20, T19, U20, V20, W20, W19</div>
                  <div>18-20: Y19, GND, Y18</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: TECHNICAL DOSSIER */}
        {activeTab === 'dossier' && (
          <div className="space-y-3 text-xs">
            <div className="bg-slate-950/70 border border-slate-800 p-3 rounded-lg space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Variant ID:</span>
                <span className="font-mono text-emerald-400 text-[11px]">{EBAZ4205_VARIANT_ID}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">FPGA SoC:</span>
                <span className="text-slate-200">Xilinx Zynq-7000 XC7Z010-1CLG400I</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">RAM / Storage:</span>
                <span className="text-slate-200">256MB DDR3 + 128MB NAND + MicroSD</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Ethernet PHY:</span>
                <span className="text-slate-200">ICPlus IP101GR 10/100 Mbps Fast Ethernet</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">BOM Price (Listing):</span>
                <span className="text-emerald-400 font-semibold">$18.00 USD</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 space-y-1">
              <div className="font-medium text-slate-300">Fuentes de Evidencia y Esquemas:</div>
              <ul className="list-disc pl-4 space-y-1">
                {EBAZ4205_EVIDENCE_SOURCES[0].claims.map((claim, idx) => (
                  <li key={idx}>{claim}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
