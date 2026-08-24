export interface CpuCoreState {
  id: number;
  type: 'A78_PERFORMANCE' | 'A55_EFFICIENCY';
  maxFreqGhz: number;
  currentFreqGhz: number;
  loadPercent: number;
  temperatureC: number;
}

export interface MotorolaEdge40State {
  power: boolean;
  screenUnlocked: boolean;
  screenBrightness: number;
  displayMode: 'termux_terminal' | 'opencl_compute' | 'npu_monitor' | 'ready_for_desktop' | 'system_dashboard';
  displayFps: number;

  // Battery & Charging
  batteryPercent: number;
  batteryVoltage: number;
  batteryCurrentMa: number;
  batteryTempC: number;
  chargingType: 'unplugged' | 'usb_pd_68w' | 'usb_standard_10w' | 'qi_wireless_15w';
  isTurboPowerActive: boolean;

  // SoC & Thermal
  socModel: string;
  governor: 'schedutil' | 'performance' | 'powersave';
  cpuCores: CpuCoreState[];
  overallCpuLoad: number;
  socTemperatureC: number;
  thermalThrottling: boolean;

  // GPU & OpenCL (Mali-G77 MC9)
  gpuFrequencyMhz: number;
  gpuLoadPercent: number;
  gpuComputeUnits: number; // 9 MC9
  openclScore: number;
  openclActiveWorkload: string;
  openclTflops: number;

  // NPU (MediaTek APU 570)
  npuActive: boolean;
  npuUtilizationPercent: number;
  npuModelLoaded: string;
  npuInferenceFps: number;
  npuTopsAchieved: number;

  // Memory & Storage
  ramTotalMb: number;
  ramUsedMb: number;
  zramUsedMb: number;
  storageTotalGb: number;
  storageUsedGb: number;
  ufsReadSpeedMBs: number;
  ufsWriteSpeedMBs: number;

  // Network & Connectivity
  network5GConnected: boolean;
  network5GRssi: number;
  wifi6EConnected: boolean;
  wifi6ESsid: string;
  wifi6EFreqGhz: number; // 6.0 GHz band
  wifi6ELinkSpeedMbps: number;
  bluetooth52Active: boolean;
  readyForActive: boolean;
  ipAddress: string;

  // IP68 & Sensor Status
  ip68Submerged: boolean;
  ambientLux: number;
  accelX: number;
  accelY: number;
  accelZ: number;

  // Termux CLI & OpenClaw Agent
  termuxLogs: string[];
  openclawAgentStatus: 'idle' | 'running_agent_loop' | 'executing_kernel' | 'syncing_cloud';
}

export class MotorolaEdge40Model {
  public state: MotorolaEdge40State;
  private timer: any = null;
  private benchmarkRunning = false;

  constructor() {
    const cores: CpuCoreState[] = [
      // 4x Cortex-A78 @ 2.60 GHz (Performance)
      { id: 0, type: 'A78_PERFORMANCE', maxFreqGhz: 2.60, currentFreqGhz: 2.60, loadPercent: 32, temperatureC: 38.2 },
      { id: 1, type: 'A78_PERFORMANCE', maxFreqGhz: 2.60, currentFreqGhz: 2.60, loadPercent: 28, temperatureC: 38.0 },
      { id: 2, type: 'A78_PERFORMANCE', maxFreqGhz: 2.60, currentFreqGhz: 2.60, loadPercent: 15, temperatureC: 37.8 },
      { id: 3, type: 'A78_PERFORMANCE', maxFreqGhz: 2.60, currentFreqGhz: 2.60, loadPercent: 12, temperatureC: 37.5 },
      // 4x Cortex-A55 @ 2.00 GHz (Efficiency)
      { id: 4, type: 'A55_EFFICIENCY', maxFreqGhz: 2.00, currentFreqGhz: 1.80, loadPercent: 45, temperatureC: 36.5 },
      { id: 5, type: 'A55_EFFICIENCY', maxFreqGhz: 2.00, currentFreqGhz: 1.80, loadPercent: 40, temperatureC: 36.2 },
      { id: 6, type: 'A55_EFFICIENCY', maxFreqGhz: 2.00, currentFreqGhz: 1.60, loadPercent: 25, temperatureC: 35.8 },
      { id: 7, type: 'A55_EFFICIENCY', maxFreqGhz: 2.00, currentFreqGhz: 1.60, loadPercent: 20, temperatureC: 35.5 },
    ];

    this.state = {
      power: true,
      screenUnlocked: true,
      screenBrightness: 88,
      displayMode: 'termux_terminal',
      displayFps: 144, // 144Hz pOLED

      batteryPercent: 86,
      batteryVoltage: 4.18,
      batteryCurrentMa: -340, // Discharging slightly
      batteryTempC: 32.4,
      chargingType: 'unplugged',
      isTurboPowerActive: false,

      socModel: 'MediaTek Dimensity 8020 (TSMC 6nm)',
      governor: 'schedutil',
      cpuCores: cores,
      overallCpuLoad: 27,
      socTemperatureC: 37.5,
      thermalThrottling: false,

      gpuFrequencyMhz: 850,
      gpuLoadPercent: 18,
      gpuComputeUnits: 9, // Mali-G77 MC9
      openclScore: 5488,
      openclActiveWorkload: 'Ready (Mali-G77 OpenCL 2.0 Driver)',
      openclTflops: 0.82,

      npuActive: true,
      npuUtilizationPercent: 12,
      npuModelLoaded: 'TinyLlama-1.1B-Chat-Q4_K (APU 570)',
      npuInferenceFps: 28.4,
      npuTopsAchieved: 4.8,

      ramTotalMb: 8192,
      ramUsedMb: 3640,
      zramUsedMb: 420,
      storageTotalGb: 256,
      storageUsedGb: 48.2,
      ufsReadSpeedMBs: 1850,
      ufsWriteSpeedMBs: 1200,

      network5GConnected: true,
      network5GRssi: -72,
      wifi6EConnected: true,
      wifi6ESsid: 'LAB_HIGH_BAND_6E',
      wifi6EFreqGhz: 6.145,
      wifi6ELinkSpeedMbps: 2402,
      bluetooth52Active: true,
      readyForActive: false,
      ipAddress: '192.168.6.40',

      ip68Submerged: false,
      ambientLux: 450,
      accelX: 0.01,
      accelY: -0.04,
      accelZ: 0.98,

      termuxLogs: [
        '[System] Android 15 (Kernel Linux 5.15.137-android15-dimensity8020)',
        '[Termux] Linux proot environment initialized: arm64-v8a',
        '[OpenCL] Vendor: ARM Ltd. | Device: Mali-G77 MC9 (9 CUs)',
        '[OpenCL] Unified System Memory: 8192 MB accessible via cl_mem',
        '[NPU] MediaTek APU 570 multi-core neural backend: OK (NNAPI v1.4)',
        '[OpenClaw] Agent Worker ready on port 8080 (node_id: edge40-01)',
        'Type "help" or run "clinfo", "termux-opencl-bench", "npu-infer", "fastfetch"'
      ],
      openclawAgentStatus: 'idle'
    };

    this.startTelemetryLoop();
  }

  private startTelemetryLoop() {
    this.timer = setInterval(() => {
      this.tick();
    }, 500);
  }

  public dispose() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private tick() {
    if (!this.state.power) return;

    // Simulate minor fluctuations in CPU cores
    let totalLoad = 0;
    const updatedCores = this.state.cpuCores.map(c => {
      const delta = (Math.random() - 0.5) * 6;
      let newLoad = Math.max(5, Math.min(100, c.loadPercent + delta));
      if (this.benchmarkRunning) {
        newLoad = c.type === 'A78_PERFORMANCE' ? 95 + Math.random() * 5 : 65 + Math.random() * 10;
      }
      totalLoad += newLoad;
      return {
        ...c,
        loadPercent: Math.round(newLoad),
        temperatureC: +(35 + (newLoad / 100) * 22).toFixed(1)
      };
    });

    const overallLoad = Math.round(totalLoad / updatedCores.length);
    const avgTemp = +(updatedCores.reduce((acc, c) => acc + c.temperatureC, 0) / updatedCores.length).toFixed(1);

    // Battery charge simulation
    let newBattery = this.state.batteryPercent;
    let newVoltage = this.state.batteryVoltage;
    let currentMa = this.state.batteryCurrentMa;

    if (this.state.chargingType === 'usb_pd_68w') {
      currentMa = 6800; // 68W TurboPower
      newBattery = Math.min(100, newBattery + 0.15);
      newVoltage = 4.40;
    } else if (this.state.chargingType === 'qi_wireless_15w') {
      currentMa = 1800; // 15W Qi
      newBattery = Math.min(100, newBattery + 0.05);
      newVoltage = 4.25;
    } else if (this.state.chargingType === 'usb_standard_10w') {
      currentMa = 1200;
      newBattery = Math.min(100, newBattery + 0.03);
      newVoltage = 4.20;
    } else {
      currentMa = -(250 + (overallLoad / 100) * 600);
      newBattery = Math.max(1, newBattery - 0.01);
      newVoltage = +(3.7 + (newBattery / 100) * 0.5).toFixed(2);
    }

    this.state = {
      ...this.state,
      cpuCores: updatedCores,
      overallCpuLoad: overallLoad,
      socTemperatureC: avgTemp,
      thermalThrottling: avgTemp > 65.0,
      batteryPercent: +newBattery.toFixed(1),
      batteryVoltage: newVoltage,
      batteryCurrentMa: Math.round(currentMa),
      gpuLoadPercent: this.benchmarkRunning ? 98 : Math.max(8, Math.min(60, Math.round(this.state.gpuLoadPercent + (Math.random() - 0.5) * 4))),
    };
  }

  public setChargingMode(type: MotorolaEdge40State['chargingType']) {
    this.state.chargingType = type;
    this.state.isTurboPowerActive = type === 'usb_pd_68w';
    this.appendLog(`[PMIC] Power input changed: ${type} ${type === 'usb_pd_68w' ? '(68W TurboPower FAST CHARGE)' : ''}`);
  }

  public setDisplayMode(mode: MotorolaEdge40State['displayMode']) {
    this.state.displayMode = mode;
  }

  public setGovernor(gov: MotorolaEdge40State['governor']) {
    this.state.governor = gov;
    this.appendLog(`[Kernel] CPU Governor switched to: ${gov}`);
  }

  public toggleReadyFor() {
    this.state.readyForActive = !this.state.readyForActive;
    this.appendLog(`[ReadyFor] Desktop Mode ${this.state.readyForActive ? 'CONNECTED via Wi-Fi 6E (1080p@60Hz)' : 'DISCONNECTED'}`);
  }

  public runOpenClBenchmark(): Promise<number> {
    this.benchmarkRunning = true;
    this.state.openclActiveWorkload = 'Executing GEMM Float32 Matrix Multiply & Convolution...';
    this.appendLog('$ termux-opencl-bench --device mali-g77-mc9 --benchmark gemm_conv');
    this.appendLog('[OpenCL] Allocating 9 Compute Units across 8GB Unified LPDDR4X buffer...');

    return new Promise((resolve) => {
      setTimeout(() => {
        this.appendLog('[OpenCL] Kernel 1 (SGEMM 2048x2048): 12.4 ms (0.78 TFLOP/s)');
        this.appendLog('[OpenCL] Kernel 2 (Conv2D 3x3 FP16): 6.8 ms (0.84 TFLOP/s)');
        this.appendLog('[OpenCL] Kernel 3 (Sobel / Canny Image filter): 2.1 ms');
        const score = 5488 + Math.floor((Math.random() - 0.5) * 40);
        this.state.openclScore = score;
        this.state.openclActiveWorkload = `Benchmark Complete: ${score} pts (ARM Mali-G77 MC9)`;
        this.appendLog(`[OpenCL] >>> TOTAL COMPUTE SCORE: ${score} (Verified Edge 40 / Dimensity 8020) <<<`);
        this.benchmarkRunning = false;
        resolve(score);
      }, 1500);
    });
  }

  public runNpuInference(): Promise<string> {
    this.state.npuActive = true;
    this.appendLog('$ npu-infer --model TinyLlama-1.1B-Q4 --tokens 128');
    this.appendLog('[NPU 570] Loading INT8 weights to MediaTek APU 570 hardware cores...');

    return new Promise((resolve) => {
      setTimeout(() => {
        const tokensPerSec = (28.4 + (Math.random() - 0.5) * 1.5).toFixed(1);
        const result = `[NPU 570] Inference finished: ${tokensPerSec} tokens/sec, 4.8 TOPS. Latency: 35.2 ms/token`;
        this.appendLog(result);
        resolve(result);
      }, 1200);
    });
  }

  public executeTermuxCommand(cmd: string) {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    this.appendLog(`$ ${trimmed}`);
    const lower = trimmed.toLowerCase();

    if (lower === 'help') {
      this.appendLog('Available Commands:');
      this.appendLog('  clinfo              - Display ARM Mali-G77 MC9 OpenCL driver & properties');
      this.appendLog('  termux-opencl-bench - Execute live OpenCL 2.0 compute benchmark');
      this.appendLog('  npu-infer           - Run MediaTek APU 570 neural inference');
      this.appendLog('  openclaw-agent      - Start / query OpenClaw autonomous circuit agent node');
      this.appendLog('  fastfetch           - Display hardware and system summary');
      this.appendLog('  lscpu               - Display Cortex-A78 + Cortex-A55 octa-core layout');
      this.appendLog('  free -h             - Show 8GB LPDDR4X and ZRAM utilization');
      this.appendLog('  df -h               - Show 256GB UFS 3.1 storage partitions');
      this.appendLog('  sensors             - View thermal zones and battery status');
      this.appendLog('  clear               - Clear terminal screen');
    } else if (lower === 'clinfo') {
      this.appendLog('Platform: ARM OpenCL 2.0 (Driver r38p0-01eac0)');
      this.appendLog('Device Name: ARM Mali-G77 MC9');
      this.appendLog('Device Type: GPU (Compute Units: 9, Max Clock: 850 MHz)');
      this.appendLog('Global Memory: 8192 MB (Unified Memory Architecture)');
      this.appendLog('Max Work-group Size: 1024 | Native Float16/Float32: YES');
    } else if (lower === 'termux-opencl-bench') {
      this.runOpenClBenchmark();
    } else if (lower === 'npu-infer') {
      this.runNpuInference();
    } else if (lower === 'fastfetch' || lower === 'neofetch') {
      this.appendLog('----------------------------------------------------');
      this.appendLog('OS: Android 15 (Linux 5.15 aarch64)');
      this.appendLog('Host: Motorola Edge 40 (XT2303-2)');
      this.appendLog('SoC: MediaTek Dimensity 8020 (6nm)');
      this.appendLog('CPU: 4x Cortex-A78 (2.6GHz) + 4x Cortex-A55 (2.0GHz)');
      this.appendLog('GPU: ARM Mali-G77 MC9 (9 CUs) [OpenCL: 5488 pts]');
      this.appendLog('NPU: MediaTek APU 570 (Multicore Neural TOPS)');
      this.appendLog('Memory: 8 GB LPDDR4X (3640 MB Used / 4552 MB Free)');
      this.appendLog('Storage: 256 GB UFS 3.1 High-Speed SSD');
      this.appendLog('Network: 5G Sub-6 + Wi-Fi 6E (6GHz) + BT 5.2');
      this.appendLog('Protection: IP68 Dust/Water Resistant');
      this.appendLog('----------------------------------------------------');
    } else if (lower === 'lscpu') {
      this.appendLog('Architecture:          aarch64');
      this.appendLog('CPU op-mode(s):        64-bit, 32-bit');
      this.appendLog('CPU(s):                8 (Big.LITTLE cluster)');
      this.appendLog('Performance Cluster:   4x Arm Cortex-A78 @ 2.60 GHz (CPU0-3)');
      this.appendLog('Efficiency Cluster:    4x Arm Cortex-A55 @ 2.00 GHz (CPU4-7)');
    } else if (lower === 'free -h') {
      this.appendLog('               total        used        free      shared  buff/cache   available');
      this.appendLog('Mem:           7.8Gi       3.5Gi       3.1Gi       128Mi       1.2Gi       4.2Gi');
      this.appendLog('Swap:          4.0Gi       420Mi       3.5Gi');
    } else if (lower === 'df -h') {
      this.appendLog('Filesystem      Size  Used Avail Use% Mounted on');
      this.appendLog('/dev/block/ufs  238G   48G  190G  21% /data');
      this.appendLog('/data/termux    238G   48G  190G  21% /data/data/com.termux/files/home');
    } else if (lower === 'sensors') {
      this.appendLog(`soc_thermal-virtual-0:   ${this.state.socTemperatureC}°C`);
      this.appendLog(`battery_sensor:          ${this.state.batteryTempC}°C (${this.state.batteryPercent}%, ${this.state.batteryVoltage}V)`);
      this.appendLog(`mali_gpu_thermal:        ${(this.state.socTemperatureC + 1.2).toFixed(1)}°C`);
    } else if (lower.startsWith('openclaw-agent')) {
      this.state.openclawAgentStatus = 'running_agent_loop';
      this.appendLog('[OpenClaw] Agent Daemon spawned (PID 4920)');
      this.appendLog('[OpenClaw] Binding to Protoboard Digital Twin WebSocket on port 8080...');
      this.appendLog('[OpenClaw] Autonomous circuit synthesis node ACTIVE.');
    } else if (lower === 'clear') {
      this.state.termuxLogs = ['[Termux Screen Cleared]'];
    } else {
      this.appendLog(`bash: ${trimmed}: command not found. Type 'help' for valid commands.`);
    }
  }

  public appendLog(line: string) {
    this.state.termuxLogs = [...this.state.termuxLogs.slice(-40), line];
  }
}
