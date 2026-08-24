import { useState, useMemo, useEffect, useRef } from 'react';
import { useStore } from '../../store';
import {
  Database,
  Cpu,
  Layers,
  FileCode,
  Play,
  RotateCcw,
  Zap,
  Shield,
  Download,
  Upload,
  Search,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Info
} from 'lucide-react';

export function Mx29lv640ControlPanel() {
  const hoveredComponent = useStore((state) => state.hoveredComponent);
  const activePin = useStore((state) => state.activePin);

  // Variant: Bottom Boot (EBTI) vs Top Boot (ETTI)
  const [variant, setVariant] = useState<'BOTTOM_BOOT' | 'TOP_BOOT'>('BOTTOM_BOOT');

  // Control Signals (Active Low: true = Asserted / LOW, false = Deasserted / HIGH)
  const [ceLow, setCeLow] = useState(true); // Chip Enable #
  const [oeLow, setOeLow] = useState(true); // Output Enable #
  const [weLow, setWeLow] = useState(false); // Write Enable #
  const [resetLow, setResetLow] = useState(false); // Hardware Reset # (false = High / Running)
  const [byteMode16, setByteMode16] = useState(true); // BYTE# pin (true = 16-bit Word, false = 8-bit Byte)
  const [wpAccHigh, setWpAccHigh] = useState(true); // WP#/ACC pin (true = High/Normal, false = Protected)

  // Address Bus (22 bits: A0 - A21, range 0x000000 to 0x7FFFFF in byte mode, 0x000000 to 0x3FFFFF in word mode)
  const [currentAddress, setCurrentAddress] = useState(0x000000);
  const [addressInputHex, setAddressInputHex] = useState('000000');

  // Hex Viewer State
  const [hexPageOffset, setHexPageOffset] = useState(0x000000);
  const [selectedSector, setSelectedSector] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'hex' | 'sectors' | 'bus' | 'commands' | 'dossier'>('hex');

  // Virtual Flash Memory Buffer (64 Mbit = 8,388,608 Bytes)
  // For memory efficiency and performance in UI, we initialize virtual pages with 64KB sparse blocks
  const memoryPagesRef = useRef<Map<number, Uint8Array>>(new Map());
  const [memoryRevision, setMemoryRevision] = useState(0);

  // Sector States: Locked & Wear Cycles (128 sectors)
  const [sectorLocks, setSectorLocks] = useState<boolean[]>(() => new Array(128).fill(false));
  const [sectorEraseCycles, setSectorEraseCycles] = useState<number[]>(() => new Array(128).fill(0));

  // Command State Machine
  const [flashState, setFlashState] = useState<
    'READ_ARRAY' | 'AUTOSELECT' | 'CFI_QUERY' | 'PROGRAM_PENDING' | 'PROGRAMMING' | 'ERASING' | 'ERASE_SUSPEND'
  >('READ_ARRAY');
  const [commandSeq, setCommandSeq] = useState<string[]>([]);
  const [logMessages, setLogMessages] = useState<string[]>([
    'Flash Controller Inicializado: Macronix MX29LV640E (64Mbit 3.0V Parallel NOR Flash)',
    'Estado: READ_ARRAY listo. Temporización tAA = 70ns.'
  ]);

  // Read virtual memory helper
  const readByte = (addr: number): number => {
    const pageIndex = Math.floor(addr / 65536);
    const offset = addr % 65536;
    const page = memoryPagesRef.current.get(pageIndex);
    if (!page) return 0xff; // Unprogrammed erased Flash state is 0xFF
    return page[offset];
  };

  const writeByte = (addr: number, val: number) => {
    const pageIndex = Math.floor(addr / 65536);
    const offset = addr % 65536;
    let page = memoryPagesRef.current.get(pageIndex);
    if (!page) {
      page = new Uint8Array(65536).fill(0xff);
      memoryPagesRef.current.set(pageIndex, page);
    }
    // Flash physics: Program can only flip 1s to 0s (AND operation)
    page[offset] = page[offset] & val;
    setMemoryRevision((r) => r + 1);
  };

  // Pre-seed Flash with sample ROM content on mount
  useEffect(() => {
    // Seed standard bootloader & vectors at offset 0x000000
    const sampleBoot = [
      0x4d, 0x58, 0x49, 0x43, // "MXIC" Magic ID
      0x29, 0x4c, 0x56, 0x36, // "29LV6"
      0x34, 0x30, 0x45, 0x00, // "40E\0"
      0x70, 0x00, 0x00, 0x00, // 70ns speed grade
      0x00, 0x00, 0x80, 0x00, // 8MB capacity
      0x10, 0x00, 0x00, 0x00, // Reset Vector -> 0x1000
      0xeb, 0x4e, 0x90, 0x58, // Opcode JMP 0x1000
      0x31, 0xc0, 0x8e, 0xd8  // XOR AX, AX; MOV DS, AX
    ];
    for (let i = 0; i < sampleBoot.length; i++) {
      writeByte(i, sampleBoot[i]);
    }
  }, []);

  // Compute Current Data Bus Output ($DQ_{15}\text{--}DQ_0$)
  const dataBusValue = useMemo(() => {
    if (!ceLow || !oeLow || resetLow) {
      return { val: 0xffff, highZ: true, text: 'Hi-Z (Tristate)' };
    }

    // Autoselect mode handling
    if (flashState === 'AUTOSELECT') {
      const a = currentAddress & 0xff;
      if (a === 0x00) return { val: 0x00c2, highZ: false, text: '0x00C2 (Macronix ID)' };
      if (a === 0x01) {
        const devId = variant === 'TOP_BOOT' ? 0x22c9 : 0x2249;
        return { val: devId, highZ: false, text: `0x${devId.toString(16).toUpperCase()} (Device ID)` };
      }
      if (a === 0x02) {
        const isProt = sectorLocks[selectedSector] ? 0x01 : 0x00;
        return { val: isProt, highZ: false, text: isProt ? '0x01 (Sector Protegido)' : '0x00 (Sector Desprotegido)' };
      }
    }

    // CFI Query mode handling
    if (flashState === 'CFI_QUERY') {
      const a = currentAddress & 0xff;
      if (a === 0x10) return { val: 0x0051, highZ: false, text: "'Q' (CFI Query)" };
      if (a === 0x11) return { val: 0x0052, highZ: false, text: "'R' (CFI Query)" };
      if (a === 0x12) return { val: 0x0059, highZ: false, text: "'Y' (CFI Query)" };
      if (a === 0x1b) return { val: 0x0027, highZ: false, text: '2.7V VCC Min' };
      if (a === 0x1c) return { val: 0x0036, highZ: false, text: '3.6V VCC Max' };
      if (a === 0x27) return { val: 0x0017, highZ: false, text: '2^23 = 8MB (64Mb)' };
    }

    // Normal Array Read mode
    if (byteMode16) {
      const lo = readByte(currentAddress * 2);
      const hi = readByte(currentAddress * 2 + 1);
      const wordVal = (hi << 8) | lo;
      return { val: wordVal, highZ: false, text: `0x${wordVal.toString(16).padStart(4, '0').toUpperCase()}` };
    } else {
      const byteVal = readByte(currentAddress);
      return { val: byteVal, highZ: false, text: `0x${byteVal.toString(16).padStart(2, '0').toUpperCase()}` };
    }
  }, [ceLow, oeLow, resetLow, flashState, currentAddress, variant, selectedSector, sectorLocks, byteMode16, memoryRevision]);

  // Execute Command Sequence Helpers
  const addLog = (msg: string) => {
    setLogMessages((prev) => [msg, ...prev.slice(0, 40)]);
  };

  const handleResetToRead = () => {
    setFlashState('READ_ARRAY');
    setCommandSeq([]);
    addLog('Comando 0xF0: Retorno inmediato a modo READ_ARRAY.');
  };

  const handleAutoselectCommand = () => {
    setFlashState('AUTOSELECT');
    setCommandSeq(['555H=AAH', '2AAH=55H', '555H=90H']);
    addLog('Secuencia Autoselect completada (555:AA -> 2AA:55 -> 555:90). JEDEC ID visible.');
  };

  const handleCfiCommand = () => {
    setFlashState('CFI_QUERY');
    setCommandSeq(['55H=98H']);
    addLog('Comando CFI Query ejecutado (55H = 98H). Tabla de descriptores CFI disponible en 0x10-0x3F.');
  };

  const handleSectorErase = (secIndex: number) => {
    if (sectorLocks[secIndex]) {
      addLog(`Error de protección: El Sector ${secIndex} está bloqueado por hardware/software.`);
      return;
    }
    setFlashState('ERASING');
    setCommandSeq(['555H=AAH', '2AAH=55H', '555H=80H', '555H=AAH', '2AAH=55H', `SA(${secIndex})=30H`]);
    addLog(`Iniciando Borrado de Sector ${secIndex}... Temporizador de borrado tWHWH2 (0.7s)`);

    setTimeout(() => {
      // Clear 64KB page
      memoryPagesRef.current.delete(secIndex);
      setSectorEraseCycles((cycles) => {
        const next = [...cycles];
        next[secIndex] += 1;
        return next;
      });
      setFlashState('READ_ARRAY');
      setMemoryRevision((r) => r + 1);
      addLog(`Sector ${secIndex} borrado con éxito a 0xFF. Ciclos de borrado: ${sectorEraseCycles[secIndex] + 1}`);
    }, 800);
  };

  const handleChipErase = () => {
    setFlashState('ERASING');
    setCommandSeq(['555H=AAH', '2AAH=55H', '555H=80H', '555H=AAH', '2AAH=55H', '555H=10H']);
    addLog('Iniciando Borrado Completo de Chip (Chip Erase)...');

    setTimeout(() => {
      memoryPagesRef.current.clear();
      setSectorEraseCycles((cycles) => cycles.map((c) => c + 1));
      setFlashState('READ_ARRAY');
      setMemoryRevision((r) => r + 1);
      addLog('Chip Erase completado: Todos los 64Mbits restablecidos a 0xFF.');
    }, 1500);
  };

  const handleDownloadBinary = () => {
    // Generate 64KB sample or full 8MB image for download
    const buffer = new Uint8Array(65536);
    const p0 = memoryPagesRef.current.get(0);
    if (p0) buffer.set(p0);
    else buffer.fill(0xff);

    const blob = new Blob([buffer], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mx29lv640e_rom_dump_${variant.toLowerCase()}.bin`;
    a.click();
    URL.revokeObjectURL(url);
    addLog('Descarga iniciada: Imagen binaria ROM de la memoria Flash exportada.');
  };

  const isMx29lv640 = hoveredComponent?.type === 'mx29lv640_flash';
  if (!isMx29lv640) return null;

  return (
    <div className="absolute top-20 right-6 z-40 w-[440px] flex flex-col overflow-hidden rounded-xl border border-emerald-800/50 bg-neutral-950/95 shadow-2xl backdrop-blur-xl font-sans text-neutral-200 text-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-emerald-900/40 bg-gradient-to-r from-emerald-950/80 via-neutral-900/90 to-neutral-950 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-400">
            <Database className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-bold text-sm text-neutral-100">
              Macronix MX29LV640E
              <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[10px] font-mono text-emerald-300 border border-emerald-500/40">
                TSOP-48
              </span>
            </div>
            <div className="text-[10px] text-neutral-400">
              64Mbit (8MB) Parallel NOR Flash • 3.0V Single Supply • 70ns
            </div>
          </div>
        </div>

        {/* Variant Toggle */}
        <select
          value={variant}
          onChange={(e) => {
            const v = e.target.value as any;
            setVariant(v);
            addLog(`Variante cambiada a: ${v === 'TOP_BOOT' ? 'Top Boot (ETTI-70G)' : 'Bottom Boot (EBTI-70G)'}`);
          }}
          className="rounded border border-emerald-700/50 bg-neutral-900 px-2 py-1 text-[10px] text-emerald-300 focus:outline-none focus:border-emerald-500"
        >
          <option value="BOTTOM_BOOT">EBTI (Bottom Boot)</option>
          <option value="TOP_BOOT">ETTI (Top Boot)</option>
        </select>
      </div>

      {/* Control Pin Signals Bar */}
      <div className="grid grid-cols-6 gap-1 border-b border-neutral-800 bg-neutral-900/80 p-2 text-center">
        {/* CE# */}
        <button
          onClick={() => {
            setCeLow(!ceLow);
            addLog(`Pin CE# (Chip Enable) cambiado a ${!ceLow ? 'LOW (Habilitado)' : 'HIGH (Standby)'}`);
          }}
          className={`flex flex-col items-center justify-center rounded p-1 border transition-all ${
            ceLow
              ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300'
              : 'bg-neutral-950 border-neutral-800 text-neutral-500'
          }`}
        >
          <span className="font-mono font-bold text-[9px]">CE#</span>
          <span className="text-[10px] font-semibold">{ceLow ? 'LOW' : 'HIGH'}</span>
        </button>

        {/* OE# */}
        <button
          onClick={() => {
            setOeLow(!oeLow);
            addLog(`Pin OE# (Output Enable) cambiado a ${!oeLow ? 'LOW (Salida Activa)' : 'HIGH (Hi-Z)'}`);
          }}
          className={`flex flex-col items-center justify-center rounded p-1 border transition-all ${
            oeLow
              ? 'bg-blue-950/60 border-blue-500/60 text-blue-300'
              : 'bg-neutral-950 border-neutral-800 text-neutral-500'
          }`}
        >
          <span className="font-mono font-bold text-[9px]">OE#</span>
          <span className="text-[10px] font-semibold">{oeLow ? 'LOW' : 'HIGH'}</span>
        </button>

        {/* WE# */}
        <button
          onClick={() => {
            setWeLow(!weLow);
            addLog(`Pin WE# (Write Enable) pulsado a ${!weLow ? 'LOW' : 'HIGH'}`);
          }}
          className={`flex flex-col items-center justify-center rounded p-1 border transition-all ${
            weLow
              ? 'bg-red-950/60 border-red-500/60 text-red-300'
              : 'bg-neutral-950 border-neutral-800 text-neutral-500'
          }`}
        >
          <span className="font-mono font-bold text-[9px]">WE#</span>
          <span className="text-[10px] font-semibold">{weLow ? 'LOW' : 'HIGH'}</span>
        </button>

        {/* RESET# */}
        <button
          onClick={() => {
            setResetLow(!resetLow);
            if (!resetLow) {
              setFlashState('READ_ARRAY');
              addLog('Hardware Reset Activado (RESET# = LOW). Memoria reseteada.');
            } else {
              addLog('RESET# liberado a HIGH.');
            }
          }}
          className={`flex flex-col items-center justify-center rounded p-1 border transition-all ${
            resetLow
              ? 'bg-amber-950/60 border-amber-500/60 text-amber-300'
              : 'bg-neutral-950 border-neutral-800 text-neutral-400'
          }`}
        >
          <span className="font-mono font-bold text-[9px]">RESET#</span>
          <span className="text-[10px] font-semibold">{resetLow ? 'PULSED' : 'HIGH'}</span>
        </button>

        {/* BYTE# */}
        <button
          onClick={() => {
            setByteMode16(!byteMode16);
            addLog(`Modo de Bus cambiado a: ${!byteMode16 ? 'Word 16-bit (DQ0-DQ15)' : 'Byte 8-bit (DQ0-DQ7, DQ15=A-1)'}`);
          }}
          className={`flex flex-col items-center justify-center rounded p-1 border transition-all ${
            byteMode16
              ? 'bg-purple-950/60 border-purple-500/60 text-purple-300'
              : 'bg-indigo-950/60 border-indigo-500/60 text-indigo-300'
          }`}
        >
          <span className="font-mono font-bold text-[9px]">BYTE#</span>
          <span className="text-[10px] font-semibold">{byteMode16 ? 'x16 Word' : 'x8 Byte'}</span>
        </button>

        {/* WP#/ACC */}
        <button
          onClick={() => {
            setWpAccHigh(!wpAccHigh);
            addLog(`WP#/ACC cambiado a ${!wpAccHigh ? 'HIGH (Desprotegido)' : 'LOW (Boot Sectors Protegidos)'}`);
          }}
          className={`flex flex-col items-center justify-center rounded p-1 border transition-all ${
            wpAccHigh
              ? 'bg-teal-950/60 border-teal-500/60 text-teal-300'
              : 'bg-neutral-950 border-neutral-800 text-neutral-500'
          }`}
        >
          <span className="font-mono font-bold text-[9px]">WP#/ACC</span>
          <span className="text-[10px] font-semibold">{wpAccHigh ? 'NORMAL' : 'PROT'}</span>
        </button>
      </div>

      {/* Bus Status Banner */}
      <div className="flex items-center justify-between bg-neutral-900 px-3 py-2 border-b border-neutral-800">
        <div className="flex items-center gap-3">
          <div>
            <div className="text-[9px] text-neutral-400 uppercase tracking-wider font-semibold">Address Bus (A21-A0)</div>
            <div className="font-mono text-emerald-400 text-xs font-bold">
              0x{currentAddress.toString(16).padStart(6, '0').toUpperCase()}
            </div>
          </div>
          <div className="h-6 w-px bg-neutral-700" />
          <div>
            <div className="text-[9px] text-neutral-400 uppercase tracking-wider font-semibold">
              Data Bus ({byteMode16 ? 'DQ15-DQ0' : 'DQ7-DQ0'})
            </div>
            <div className="font-mono text-cyan-300 text-xs font-bold">
              {dataBusValue.text}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className={`flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono font-semibold ${
              flashState === 'ERASING' || flashState === 'PROGRAMMING'
                ? 'bg-amber-950 border-amber-500/60 text-amber-300 animate-pulse'
                : flashState === 'AUTOSELECT'
                ? 'bg-blue-950 border-blue-500/60 text-blue-300'
                : flashState === 'CFI_QUERY'
                ? 'bg-purple-950 border-purple-500/60 text-purple-300'
                : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {flashState}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-neutral-800 bg-neutral-950 px-2 pt-1 gap-1">
        <button
          onClick={() => setActiveTab('hex')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-t font-medium text-[11px] border-b-2 transition-all ${
            activeTab === 'hex'
              ? 'border-emerald-500 text-emerald-300 bg-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <FileCode className="h-3 w-3" />
          Hex Viewer (8MB)
        </button>
        <button
          onClick={() => setActiveTab('sectors')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-t font-medium text-[11px] border-b-2 transition-all ${
            activeTab === 'sectors'
              ? 'border-emerald-500 text-emerald-300 bg-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Layers className="h-3 w-3" />
          Mapa de Sectores
        </button>
        <button
          onClick={() => setActiveTab('commands')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-t font-medium text-[11px] border-b-2 transition-all ${
            activeTab === 'commands'
              ? 'border-emerald-500 text-emerald-300 bg-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Zap className="h-3 w-3" />
          Comandos Flash
        </button>
        <button
          onClick={() => setActiveTab('dossier')}
          className={`flex items-center gap-1 px-3 py-1.5 rounded-t font-medium text-[11px] border-b-2 transition-all ${
            activeTab === 'dossier'
              ? 'border-emerald-500 text-emerald-300 bg-neutral-900'
              : 'border-transparent text-neutral-400 hover:text-neutral-200'
          }`}
        >
          <Info className="h-3 w-3" />
          Evidencia
        </button>
      </div>

      {/* Tab Content Area */}
      <div className="p-3 max-h-[360px] overflow-y-auto space-y-3 bg-neutral-950">
        {/* 1. Hex Viewer Tab */}
        {activeTab === 'hex' && (
          <div className="space-y-2">
            {/* Hex Navigation & Jump Bar */}
            <div className="flex items-center justify-between gap-2 bg-neutral-900 p-2 rounded border border-neutral-800">
              <div className="flex items-center gap-1 text-[11px]">
                <span className="text-neutral-400">Offset:</span>
                <input
                  type="text"
                  value={addressInputHex}
                  onChange={(e) => setAddressInputHex(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const parsed = parseInt(addressInputHex, 16);
                      if (!isNaN(parsed) && parsed >= 0 && parsed < 0x800000) {
                        setHexPageOffset(Math.floor(parsed / 128) * 128);
                        setCurrentAddress(parsed);
                      }
                    }
                  }}
                  className="w-20 bg-neutral-950 border border-neutral-700 rounded px-1.5 py-0.5 font-mono text-emerald-300 text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => {
                    const parsed = parseInt(addressInputHex, 16);
                    if (!isNaN(parsed) && parsed >= 0 && parsed < 0x800000) {
                      setHexPageOffset(Math.floor(parsed / 128) * 128);
                      setCurrentAddress(parsed);
                    }
                  }}
                  className="rounded bg-emerald-600/30 border border-emerald-500/40 px-2 py-0.5 text-emerald-300 hover:bg-emerald-600/50"
                >
                  Ir
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setHexPageOffset((p) => Math.max(0, p - 128))}
                  disabled={hexPageOffset === 0}
                  className="rounded bg-neutral-800 px-2 py-0.5 text-neutral-300 disabled:opacity-30 hover:bg-neutral-700"
                >
                  ◀ Ant
                </button>
                <span className="font-mono text-[10px] text-neutral-400">
                  Pág {Math.floor(hexPageOffset / 128) + 1} / 65536
                </span>
                <button
                  onClick={() => setHexPageOffset((p) => Math.min(0x7fff80, p + 128))}
                  disabled={hexPageOffset >= 0x7fff80}
                  className="rounded bg-neutral-800 px-2 py-0.5 text-neutral-300 disabled:opacity-30 hover:bg-neutral-700"
                >
                  Sig ▶
                </button>
              </div>
            </div>

            {/* Hex Matrix Grid */}
            <div className="rounded border border-neutral-800 bg-neutral-900/90 p-2 font-mono text-[10.5px] leading-relaxed select-text">
              {/* Header Columns */}
              <div className="flex border-b border-neutral-800 pb-1 text-neutral-500 font-bold">
                <div className="w-16">OFFSET</div>
                <div className="flex-1 grid grid-cols-8 text-center text-emerald-400">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <span key={i}>+{i.toString(16).toUpperCase()}</span>
                  ))}
                </div>
                <div className="w-20 text-center text-cyan-400">ASCII</div>
              </div>

              {/* Rows */}
              {Array.from({ length: 8 }).map((_, rowIdx) => {
                const rowBase = hexPageOffset + rowIdx * 8;
                const bytes = Array.from({ length: 8 }).map((_, colIdx) => readByte(rowBase + colIdx));
                const ascii = bytes
                  .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
                  .join('');

                return (
                  <div
                    key={rowBase}
                    className="flex items-center hover:bg-emerald-950/30 py-0.5 rounded cursor-pointer transition-colors"
                    onClick={() => {
                      setCurrentAddress(rowBase);
                      setAddressInputHex(rowBase.toString(16).padStart(6, '0').toUpperCase());
                    }}
                  >
                    <div className="w-16 text-neutral-500">
                      0x{rowBase.toString(16).padStart(6, '0').toUpperCase()}
                    </div>
                    <div className="flex-1 grid grid-cols-8 text-center">
                      {bytes.map((b, bIdx) => {
                        const isCurrent = currentAddress === rowBase + bIdx;
                        const isErased = b === 0xff;
                        return (
                          <span
                            key={bIdx}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentAddress(rowBase + bIdx);
                              setAddressInputHex((rowBase + bIdx).toString(16).padStart(6, '0').toUpperCase());
                            }}
                            className={`rounded px-0.5 ${
                              isCurrent
                                ? 'bg-emerald-500 text-neutral-950 font-bold ring-1 ring-emerald-300'
                                : isErased
                                ? 'text-neutral-500'
                                : 'text-emerald-300 font-semibold'
                            }`}
                          >
                            {b.toString(16).padStart(2, '0').toUpperCase()}
                          </span>
                        );
                      })}
                    </div>
                    <div className="w-20 text-center font-mono text-cyan-300 tracking-wider">
                      {ascii}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Actions Bar */}
            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                onClick={handleDownloadBinary}
                className="flex items-center gap-1.5 rounded bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 px-2.5 py-1 text-[11px] text-neutral-200"
              >
                <Download className="h-3 w-3 text-emerald-400" />
                Descargar ROM Dump (.bin)
              </button>

              <button
                onClick={() => {
                  // Fill active sector with test incrementing bytes
                  const base = hexPageOffset;
                  for (let i = 0; i < 64; i++) {
                    writeByte(base + i, (i * 3 + 0x10) & 0xff);
                  }
                  addLog(`Escrito patrón de prueba secuencial en 0x${base.toString(16).toUpperCase()}`);
                }}
                className="flex items-center gap-1.5 rounded bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-600/50 px-2.5 py-1 text-[11px] text-emerald-300"
              >
                <Flame className="h-3 w-3" />
                Escribir Patrón Test
              </button>
            </div>
          </div>
        )}

        {/* 2. Sector Map Tab */}
        {activeTab === 'sectors' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-neutral-400">
                128 Sectores ({variant === 'BOTTOM_BOOT' ? '8x 8KB Boot Inf. + 127x 64KB' : '127x 64KB + 8x 8KB Boot Sup.'})
              </span>
              <span className="text-emerald-400 font-mono">
                Sector Seleccionado: #{selectedSector}
              </span>
            </div>

            {/* Sector Grid Map */}
            <div className="grid grid-cols-16 gap-1 p-2 rounded bg-neutral-900 border border-neutral-800 max-h-48 overflow-y-auto">
              {Array.from({ length: 128 }).map((_, idx) => {
                const isSelected = selectedSector === idx;
                const isLocked = sectorLocks[idx];
                const cycles = sectorEraseCycles[idx];
                const isBootSector =
                  variant === 'BOTTOM_BOOT' ? idx < 8 : idx >= 120;

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedSector(idx);
                      setHexPageOffset(idx * 65536);
                      setCurrentAddress(idx * 65536);
                    }}
                    title={`Sector ${idx}: ${isBootSector ? '8KB Boot' : '64KB Uniform'} | Ciclos: ${cycles} | ${isLocked ? 'Bloqueado' : 'Desbloqueado'}`}
                    className={`h-5 rounded flex items-center justify-center font-mono text-[9px] border transition-all ${
                      isSelected
                        ? 'bg-emerald-500 text-neutral-950 font-bold border-emerald-300'
                        : isLocked
                        ? 'bg-red-950/80 border-red-700/60 text-red-300'
                        : isBootSector
                        ? 'bg-purple-950/80 border-purple-700/60 text-purple-300'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-emerald-600'
                    }`}
                  >
                    {idx}
                  </button>
                );
              })}
            </div>

            {/* Selected Sector Operations */}
            <div className="flex items-center justify-between bg-neutral-900 p-2.5 rounded border border-neutral-800">
              <div>
                <div className="font-semibold text-neutral-200">
                  Sector #{selectedSector} (
                  {variant === 'BOTTOM_BOOT' && selectedSector < 8 ? '8KB Boot Sector' : '64KB Uniform Sector'})
                </div>
                <div className="text-[10px] text-neutral-400">
                  Rango: 0x{(selectedSector * 65536).toString(16).padStart(6, '0').toUpperCase()} - 0x
                  {((selectedSector + 1) * 65536 - 1).toString(16).padStart(6, '0').toUpperCase()} • Ciclos:{' '}
                  {sectorEraseCycles[selectedSector]}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    const nextLocks = [...sectorLocks];
                    nextLocks[selectedSector] = !nextLocks[selectedSector];
                    setSectorLocks(nextLocks);
                    addLog(
                      `Sector #${selectedSector} ${
                        !nextLocks[selectedSector] ? 'Desprotegido' : 'Protegido por Software (WP)'
                      }`
                    );
                  }}
                  className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] border transition-colors ${
                    sectorLocks[selectedSector]
                      ? 'bg-red-950/80 border-red-600 text-red-300'
                      : 'bg-neutral-800 border-neutral-700 text-neutral-300'
                  }`}
                >
                  <Shield className="h-3 w-3" />
                  {sectorLocks[selectedSector] ? 'Protegido' : 'Desbloqueado'}
                </button>

                <button
                  onClick={() => handleSectorErase(selectedSector)}
                  className="rounded bg-red-600 hover:bg-red-500 text-white font-semibold px-2.5 py-1 text-[11px] shadow-sm"
                >
                  Borrar Sector (0xFF)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. Commands & State Machine Tab */}
        {activeTab === 'commands' && (
          <div className="space-y-2">
            <div className="text-[11px] text-neutral-400">
              Ejecución directa de comandos Flash embebidos según especificación JEDEC/Macronix:
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Autoselect Command */}
              <button
                onClick={handleAutoselectCommand}
                className="flex items-center justify-between p-2 rounded bg-neutral-900 border border-neutral-800 hover:border-blue-500/60 transition-all text-left"
              >
                <div>
                  <div className="font-bold text-blue-400">Autoselect (JEDEC ID)</div>
                  <div className="text-[10px] text-neutral-400">555:AA → 2AA:55 → 555:90</div>
                </div>
                <Play className="h-3.5 w-3.5 text-blue-400" />
              </button>

              {/* CFI Query */}
              <button
                onClick={handleCfiCommand}
                className="flex items-center justify-between p-2 rounded bg-neutral-900 border border-neutral-800 hover:border-purple-500/60 transition-all text-left"
              >
                <div>
                  <div className="font-bold text-purple-400">CFI Query Mode</div>
                  <div className="text-[10px] text-neutral-400">ADDR 55H = 98H</div>
                </div>
                <Play className="h-3.5 w-3.5 text-purple-400" />
              </button>

              {/* Reset to Read */}
              <button
                onClick={handleResetToRead}
                className="flex items-center justify-between p-2 rounded bg-neutral-900 border border-neutral-800 hover:border-emerald-500/60 transition-all text-left"
              >
                <div>
                  <div className="font-bold text-emerald-400">Reset to Read (0xF0)</div>
                  <div className="text-[10px] text-neutral-400">Retorno a Array Read</div>
                </div>
                <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
              </button>

              {/* Chip Erase */}
              <button
                onClick={handleChipErase}
                className="flex items-center justify-between p-2 rounded bg-red-950/40 border border-red-800/60 hover:bg-red-950/60 transition-all text-left text-red-300"
              >
                <div>
                  <div className="font-bold">Chip Erase Completo</div>
                  <div className="text-[10px] text-red-400/80">Borra los 128 sectores</div>
                </div>
                <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
              </button>
            </div>

            {/* Sequence Viewer */}
            <div className="p-2 rounded bg-neutral-900 border border-neutral-800">
              <div className="text-[10px] text-neutral-400 font-semibold mb-1">ÚLTIMA SECUENCIA DE BUS ENVIADA:</div>
              <div className="flex flex-wrap gap-1 font-mono text-[10px]">
                {commandSeq.length > 0 ? (
                  commandSeq.map((step, sIdx) => (
                    <span key={sIdx} className="rounded bg-neutral-950 px-1.5 py-0.5 border border-neutral-700 text-emerald-300">
                      {step}
                    </span>
                  ))
                ) : (
                  <span className="text-neutral-500">Ninguna secuencia pendiente.</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. Technical Evidence & Gate Dossier Tab */}
        {activeTab === 'dossier' && (
          <div className="space-y-2 text-[11px] text-neutral-300 leading-relaxed">
            <div className="p-2.5 rounded bg-emerald-950/40 border border-emerald-700/50">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5 mb-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Identidad y Gate de Evidencia Superado
              </div>
              <p className="text-neutral-300 text-[10.5px]">
                Aclaración del marketplace: La publicación comercial listaba erróneamente el artículo como "Voltage Regulator". La evidencia documental oficial certifica que el chip <strong>Macronix MX29LV640EBTI-70G / ETTI-70G</strong> es una memoria paralela NOR Flash de 64Mbits (8MB) en encapsulado TSOP-48.
              </p>
            </div>

            <div className="rounded border border-neutral-800 bg-neutral-900 p-2.5 space-y-1">
              <div className="font-semibold text-neutral-100">Especificaciones Clave:</div>
              <ul className="list-disc pl-4 space-y-0.5 text-neutral-400 text-[10px]">
                <li>Organización: 8M × 8-bit (Byte Mode) / 4M × 16-bit (Word Mode con BYTE# = High)</li>
                <li>Tensión de Operación: +2.7V a +3.6V (típico 3.0V o 3.3V)</li>
                <li>Velocidad de Acceso: 70ns (tAA / tCE)</li>
                <li>Arquitectura de Bloques: 8 sectores boot de 8KB + 127 sectores uniformes de 64KB</li>
                <li>Encapsulado: TSOP-48 Type I (12mm × 20mm, paso 0.5mm)</li>
                <li>Compatibilidad: JEDEC Autoselect (0x00C2 / 0x2249) y CFI 1.1</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Activity Console Log */}
      <div className="border-t border-neutral-800 bg-neutral-950 p-2">
        <div className="text-[9px] text-neutral-400 font-semibold mb-1 uppercase tracking-wider flex items-center justify-between">
          <span>Registro de Bus y Telemetría</span>
          <span className="text-emerald-400 font-mono">{logMessages.length} eventos</span>
        </div>
        <div className="h-16 overflow-y-auto font-mono text-[9.5px] text-neutral-400 space-y-0.5 bg-neutral-900/60 p-1.5 rounded border border-neutral-800/80">
          {logMessages.map((log, lIdx) => (
            <div key={lIdx} className="leading-tight">
              <span className="text-emerald-500">▶</span> {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
