export type LuckfoxBootState = 'powered_off' | 'uboot' | 'kernel_boot' | 'running_linux' | 'rebooting' | 'flashing_maskrom';

export interface LuckfoxTelemetry {
  ipEth0: string;
  ipUsb0: string;
  cpuLoadPercent: number;
  memoryUsedMb: number;
  memoryTotalMb: number;
  tempCelsius: number;
  npuStatus: 'idle' | 'running_yolov5' | 'camera_inference';
  npuFps: number;
  actLedOn: boolean;
  bootState: LuckfoxBootState;
  serialLogs: string[];
}

export class LuckfoxPicoModel {
  public state: LuckfoxTelemetry = {
    ipEth0: '192.168.1.120',
    ipUsb0: '172.32.0.93',
    cpuLoadPercent: 12,
    memoryUsedMb: 24,
    memoryTotalMb: 64,
    tempCelsius: 41.5,
    npuStatus: 'idle',
    npuFps: 0,
    actLedOn: true,
    bootState: 'running_linux',
    serialLogs: [
      '[    0.000000] Booting Linux on physical CPU 0x0',
      '[    0.000000] Linux version 5.10.110 (luckfox@buildroot) (gcc version 10.2.1)',
      '[    0.142000] Rockchip RV1103 SoC initialized @ 1200MHz',
      '[    0.450000] rknpu: RKNPU core initialized. 0.5 TOPS ready',
      '[    0.890000] gmac0: Link is Up - 100Mbps/Full - flow control rx/tx',
      '[    1.200000] eth0: IPv4 192.168.1.120/24',
      '[    1.350000] usb0: RNDIS ethernet active 172.32.0.93/24',
      '[    1.500000] Welcome to Luckfox Buildroot Linux (rv1103)!'
    ]
  };

  private heartbeatInterval: any = null;

  constructor() {
    this.startHeartbeat();
  }

  public startHeartbeat() {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
    this.heartbeatInterval = setInterval(() => {
      if (this.state.bootState === 'running_linux') {
        // Toggle ACT LED (Heartbeat trigger standard in Linux)
        this.state.actLedOn = !this.state.actLedOn;
        // Minor dynamic jitter for realism
        this.state.cpuLoadPercent = Math.min(100, Math.max(8, this.state.cpuLoadPercent + (Math.random() * 4 - 2)));
        if (this.state.npuStatus !== 'idle') {
          this.state.npuFps = Math.floor(25 + Math.random() * 5);
        } else {
          this.state.npuFps = 0;
        }
      } else if (this.state.bootState === 'powered_off') {
        this.state.actLedOn = false;
      }
    }, 500);
  }

  public triggerBoot() {
    this.state.bootState = 'uboot';
    this.state.serialLogs.push('[U-BOOT] RV1103 SPL 2023.07 (NAND Flash 128MB detected)...');
    setTimeout(() => {
      this.state.bootState = 'kernel_boot';
      this.state.serialLogs.push('[KERNEL] Starting kernel @ 0x00200000...');
      setTimeout(() => {
        this.state.bootState = 'running_linux';
        this.state.serialLogs.push('[SYSTEM] Runlevel 3 ready. Login prompt active.');
      }, 1200);
    }, 800);
  }

  public powerOff() {
    this.state.bootState = 'powered_off';
    this.state.actLedOn = false;
    this.state.serialLogs.push('[SYSTEM] Poweroff initiated. System halted.');
  }

  public toggleNPUInference() {
    if (this.state.npuStatus === 'idle') {
      this.state.npuStatus = 'running_yolov5';
      this.state.cpuLoadPercent = 48;
      this.state.serialLogs.push('[NPU] RKNN YOLOv5s model loaded (int8 quantization). Stream at rtsp://192.168.1.120/live/0');
    } else {
      this.state.npuStatus = 'idle';
      this.state.cpuLoadPercent = 14;
      this.state.serialLogs.push('[NPU] Model unloaded. NPU idle.');
    }
  }

  public destroy() {
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval);
  }
}
