export interface AllwinnerV851sTelemetry {
  status: 'booting' | 'running' | 'low_power_standby' | 'fel_mode';
  cortexA7FreqMhz: number;
  cortexA7LoadPercent: number;
  e907RiscVFreqMhz: number;
  e907Status: 'running_freertos' | 'standby' | 'halted';
  ddr2UsageMb: number;
  ddr2TotalMb: number;
  npuTops: number;
  npuModel: 'yolov5s_person' | 'mobilenetv2_cls' | 'facedetect_retina' | 'idle';
  npuInferenceFps: number;
  ispPipeline: '5M_25FPS_HDR' | '1080P_60FPS' | '720P_30FPS_LOWPWR';
  encoderCodec: 'H.265' | 'H.264' | 'JPEG';
  encoderBitrateKbps: number;
  temperatureC: number;
  openAmpMsgCount: number;
  consoleLogs: string[];
}

export class AllwinnerV851sModel {
  public state: AllwinnerV851sTelemetry = {
    status: 'running',
    cortexA7FreqMhz: 1008,
    cortexA7LoadPercent: 32,
    e907RiscVFreqMhz: 600,
    e907Status: 'running_freertos',
    ddr2UsageMb: 38.4,
    ddr2TotalMb: 64.0,
    npuTops: 0.5,
    npuModel: 'yolov5s_person',
    npuInferenceFps: 26,
    ispPipeline: '1080P_60FPS',
    encoderCodec: 'H.265',
    encoderBitrateKbps: 2048,
    temperatureC: 44.5,
    openAmpMsgCount: 1420,
    consoleLogs: [
      '[U-BOOT] U-Boot 2018.05 (Allwinner V851s Tina Linux BSP)',
      '[DRAM] DDR2 SIP detected: 64MB @ 533MHz (1066 MT/s)',
      '[AMP] Booting XuanTie E907 RISC-V co-processor @ 600MHz from 0x43C00000...',
      '[E907_RTOS] FreeRTOS v10.4.3 started on XuanTie E907 RV32IMAFCP core.',
      '[KERNEL] Linux version 5.4.61 (root@tina-build) SMP PREEMPT',
      '[ISP] Allwinner HawkView 6.0 ISP driver registered: 5M sensor ready.',
      '[NPU] Allwinner VIP-NPU driver loaded. HW capability: 0.5 TOPS INT8.',
      '[NPU_APP] Loaded model yolov5s_person_int8.nb (Mem: 9.8MB)',
      '[VENC] CedarX HW video encoder initialized: H.265 Main Profile @ 1080p 60fps'
    ]
  };

  private timer: any = null;

  constructor() {
    this.startLoop();
  }

  private startLoop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.state.status === 'running') {
        // Dynamic load variations
        this.state.cortexA7LoadPercent = Math.floor(28 + Math.random() * 12);
        this.state.temperatureC = +(43.8 + Math.random() * 1.5).toFixed(1);
        this.state.openAmpMsgCount += Math.floor(2 + Math.random() * 5);
        if (this.state.npuModel !== 'idle') {
          this.state.npuInferenceFps = Math.floor(24 + Math.random() * 4);
        } else {
          this.state.npuInferenceFps = 0;
        }
      }
    }, 400);
  }

  public setNpuModel(model: AllwinnerV851sTelemetry['npuModel']) {
    this.state.npuModel = model;
    this.state.consoleLogs.push(`[NPU_APP] Switched active model to: ${model.toUpperCase()}`);
    if (model === 'idle') {
      this.state.ddr2UsageMb = 24.5;
    } else {
      this.state.ddr2UsageMb = 38.4;
    }
  }

  public setEncoderCodec(codec: AllwinnerV851sTelemetry['encoderCodec']) {
    this.state.encoderCodec = codec;
    this.state.consoleLogs.push(`[VENC] Codec reconfigured to: ${codec}`);
  }

  public triggerFelMode() {
    this.state.status = 'fel_mode';
    this.state.consoleLogs.push('[FEL] Booting into Allwinner USB FEL Recovery / Flashing Mode...');
    setTimeout(() => {
      this.state.status = 'running';
      this.state.consoleLogs.push('[FEL] Flashing completed. System rebooted to Tina Linux.');
    }, 1500);
  }

  public destroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
