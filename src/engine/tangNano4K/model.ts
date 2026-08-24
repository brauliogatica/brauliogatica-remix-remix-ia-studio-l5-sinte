export type FpgaStatus = 'unconfigured' | 'programming' | 'configured_running' | 'reset';

export interface TangNano4KTelemetry {
  status: FpgaStatus;
  pllLocked: boolean;
  coreFreqMhz: number;
  lutUtilization: number; // e.g. 1840 / 4608
  lutPercent: number;
  psramUsedMb: number;
  hdmiResolution: '1280x720@60Hz' | '640x480@60Hz' | '1080p@30Hz';
  hdmiPattern: 'color_bars' | 'ov2640_cam' | 'mandelbrot_fractal' | 'terminal_matrix';
  cameraFps: number;
  doneLedOn: boolean;
  userLedOn: boolean;
  key1Pressed: boolean;
  key2Pressed: boolean;
  jtagLogs: string[];
}

export class TangNano4KModel {
  public state: TangNano4KTelemetry = {
    status: 'configured_running',
    pllLocked: true,
    coreFreqMhz: 135,
    lutUtilization: 2150,
    lutPercent: 46.6,
    psramUsedMb: 4.2,
    hdmiResolution: '1280x720@60Hz',
    hdmiPattern: 'ov2640_cam',
    cameraFps: 30,
    doneLedOn: true,
    userLedOn: false,
    key1Pressed: false,
    key2Pressed: false,
    jtagLogs: [
      '[GOWIN_EDA] Synthesis completed. Device: GW1NSR-LV4CQFN48P',
      '[GOWIN_EDA] LUT4 used: 2150/4608 (46%), FF: 1420/3456 (41%), B-SRAM: 8/10',
      '[OPENFPGALOADER] USB-C JTAG adapter found (ID: 0x01004653 Gowin GW1NSR-4C)',
      '[OPENFPGALOADER] Erasing SPI Flash 32Mbit...',
      '[OPENFPGALOADER] Programming bitstream tang_nano_4k_hdmi_ov2640.fs (100%)',
      '[FPGA] DONE pin HIGH. PLL0 Locked @ 135MHz (DVP_PCLK 24MHz sync)',
      '[HDMI] TMDS serializer active. Resolution 1280x720 @ 60Hz. Audio I2S ready',
      '[OV2640] SCCB init success. Frame mode RGB565 active.'
    ]
  };

  private timer: any = null;

  constructor() {
    this.startLoop();
  }

  private startLoop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.state.status === 'configured_running') {
        // Toggle User LED periodically based on simulated Verilog blinker module
        this.state.userLedOn = !this.state.userLedOn;
        if (this.state.hdmiPattern === 'ov2640_cam') {
          this.state.cameraFps = Math.floor(29 + Math.random() * 2);
        } else {
          this.state.cameraFps = 0;
        }
      }
    }, 500);
  }

  public reprogramBitstream() {
    this.state.status = 'programming';
    this.state.doneLedOn = false;
    this.state.userLedOn = false;
    this.state.jtagLogs.push('[OPENFPGALOADER] Triggering hot JTAG bitstream reprogram...');
    
    setTimeout(() => {
      this.state.status = 'configured_running';
      this.state.doneLedOn = true;
      this.state.pllLocked = true;
      this.state.jtagLogs.push('[OPENFPGALOADER] Done! FPGA configured into SRAM.');
    }, 1200);
  }

  public setHdmiPattern(pattern: TangNano4KTelemetry['hdmiPattern']) {
    this.state.hdmiPattern = pattern;
    this.state.jtagLogs.push(`[HDMI] Output test pattern switched to: ${pattern.toUpperCase()}`);
  }

  public pressKey(key: 1 | 2) {
    if (key === 1) {
      this.state.key1Pressed = true;
      this.state.jtagLogs.push('[FPGA_EVENT] KEY1 pressed (S1 User Button IOB4B). Switched HDMI mode.');
      const patterns: TangNano4KTelemetry['hdmiPattern'][] = ['ov2640_cam', 'color_bars', 'mandelbrot_fractal', 'terminal_matrix'];
      const nextIdx = (patterns.indexOf(this.state.hdmiPattern) + 1) % patterns.length;
      this.setHdmiPattern(patterns[nextIdx]);
    } else {
      this.state.key2Pressed = true;
      this.state.jtagLogs.push('[FPGA_EVENT] KEY2 pressed (S2 Reset Button IOT85A). System Reset pulse.');
      this.reprogramBitstream();
    }
  }

  public releaseKey(key: 1 | 2) {
    if (key === 1) this.state.key1Pressed = false;
    if (key === 2) this.state.key2Pressed = false;
  }

  public destroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
