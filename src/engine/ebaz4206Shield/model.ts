export interface Ebaz4206ShieldTelemetry {
  power3v3On: boolean;
  power5vUsb: boolean;
  led1_E19: boolean; // Active low
  led2_K17: boolean;
  led3_H18: boolean;
  buzzerActive: boolean;
  buzzerFreqHz: number;
  keysState: {
    K1_T19: boolean; // Right
    K2_P19: boolean; // Down
    K3_U20: boolean; // Center
    K4_U19: boolean; // Left
    K5_V20: boolean; // Up
  };
  hdmiActive: boolean;
  hdmiResolution: '720p60' | '1080p60' | '480p60' | 'ColorBars';
  lcdPattern: 'spectrum' | 'system_info' | 'logo' | 'color_grid';
  lcdBrightness: number; // 0 to 100%
  uartLogs: string[];
}

export class Ebaz4206ShieldModel {
  public state: Ebaz4206ShieldTelemetry;
  private audioCtx: AudioContext | null = null;

  constructor() {
    this.state = {
      power3v3On: true,
      power5vUsb: true,
      led1_E19: true,
      led2_K17: false,
      led3_H18: true,
      buzzerActive: false,
      buzzerFreqHz: 2400,
      keysState: {
        K1_T19: false,
        K2_P19: false,
        K3_U20: false,
        K4_U19: false,
        K5_V20: false
      },
      hdmiActive: true,
      hdmiResolution: '720p60',
      lcdPattern: 'system_info',
      lcdBrightness: 90,
      uartLogs: [
        '[ZYNQ_FSBL] EBAZ4206 Dual Cortex-A9 + Artix-7 PL booted.',
        '[ZYNQ_PL] Bitstream loaded: HDMI_TMDS + ST7789_SPI + GPIO_CORE.',
        '[SHIELD_PWR] AMS1117 3.3V Rail stable (3.298V, Load: 240mA).',
        '[SHIELD_HDMI] TMDS TX Bank 35 clock locked at 74.25 MHz (720p60).',
        '[SHIELD_LCD] 1.3" IPS LCD Framebuffer initialized (240x240 RGB565).',
        '[SHIELD_UART] CH340C Serial Console active @ 115200 8-N-1 on pins H16/H17.'
      ]
    };
  }

  public pressKey(key: keyof Ebaz4206ShieldTelemetry['keysState'], pressed: boolean) {
    this.state.keysState[key] = pressed;
    if (pressed) {
      const pinMap: Record<string, string> = {
        K1_T19: 'T19 (Right)',
        K2_P19: 'P19 (Down)',
        K3_U20: 'U20 (Center/OK)',
        K4_U19: 'U19 (Left)',
        K5_V20: 'V20 (Up)'
      };
      this.state.uartLogs.push(`[PL_INT] KEY PRESSED -> ${key}: Pin ${pinMap[key]} asserted LOW.`);
      
      // Cycle LCD screen when center button pressed
      if (key === 'K3_U20') {
        const patterns: ('system_info' | 'spectrum' | 'logo' | 'color_grid')[] = ['system_info', 'spectrum', 'logo', 'color_grid'];
        const curIdx = patterns.indexOf(this.state.lcdPattern);
        this.state.lcdPattern = patterns[(curIdx + 1) % patterns.length];
        this.state.uartLogs.push(`[LCD_CTRL] Screen view switched to: ${this.state.lcdPattern.toUpperCase()}`);
      }

      // Beep buzzer on key press
      this.triggerBuzzer(0.05, 2800);
    }
  }

  public toggleLed(led: 'led1_E19' | 'led2_K17' | 'led3_H18') {
    this.state[led] = !this.state[led];
    const pinName = led === 'led1_E19' ? 'E19' : led === 'led2_K17' ? 'K17' : 'H18';
    this.state.uartLogs.push(`[GPIO_OUT] LED Pin ${pinName} set to ${this.state[led] ? 'ON' : 'OFF'}`);
  }

  public setHdmiPattern(res: Ebaz4206ShieldTelemetry['hdmiResolution']) {
    this.state.hdmiResolution = res;
    this.state.uartLogs.push(`[HDMI_TMDS] Video mode changed to: ${res}`);
  }

  public setLcdPattern(pattern: Ebaz4206ShieldTelemetry['lcdPattern']) {
    this.state.lcdPattern = pattern;
    this.state.uartLogs.push(`[LCD_SPI] Framebuffer pattern set to: ${pattern}`);
  }

  public triggerBuzzer(durationSec = 0.12, freq = 2400) {
    this.state.buzzerActive = true;
    this.state.buzzerFreqHz = freq;
    this.playTone(freq, durationSec);
    setTimeout(() => {
      this.state.buzzerActive = false;
    }, durationSec * 1000);
  }

  private initAudio() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
  }

  public playTone(freq: number, duration: number) {
    if (typeof window === 'undefined') return;
    try {
      this.initAudio();
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'square'; // Piezo buzzer characteristic square wave
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch {
      // Audio fallback
    }
  }
}
