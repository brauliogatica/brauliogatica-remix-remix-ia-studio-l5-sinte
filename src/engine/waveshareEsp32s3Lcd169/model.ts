export interface WaveshareEsp32s3LcdState {
  power: boolean;
  usbConnected: boolean;
  batteryVoltage: number;
  batteryPercent: number;
  chargingState: 'discharging' | 'charging' | 'full';
  
  // CPU & System
  cpuFrequencyMhz: number;
  core0LoadPercent: number;
  core1LoadPercent: number;
  sramUsedKb: number;
  sramTotalKb: number;
  psramUsedMb: number;
  psramTotalMb: number;
  chipTemperatureC: number;
  
  // Wi-Fi / BLE
  wifiStatus: 'connected' | 'scanning' | 'ap_mode' | 'disconnected';
  wifiSsid: string;
  wifiRssi: number;
  ipAddress: string;
  bleConnected: boolean;

  // Display ST7789V2
  screenBrightness: number;
  displayApp: 'clock' | 'imu_tracker' | 'audio_spectrum' | 'lvgl_widgets';
  displayFps: number;

  // QMI8658 6-Axis IMU
  accelX: number; // in g
  accelY: number; // in g
  accelZ: number; // in g
  gyroX: number;  // in deg/s
  gyroY: number;  // in deg/s
  gyroZ: number;  // in deg/s
  imuTemperatureC: number;
  stepCount: number;
  currentGesture: 'flat' | 'tilt_left' | 'tilt_right' | 'tilt_up' | 'tilt_down' | 'shaking';

  // PCF85063 RTC
  rtcTime: {
    hours: number;
    minutes: number;
    seconds: number;
    day: number;
    month: number;
    year: number;
  };

  // Buzzer & Audio
  buzzerFrequency: number;
  buzzerActive: boolean;

  // Buttons
  pwmButtonPressed: boolean;
  bootButtonPressed: boolean;
  rstButtonPressed: boolean;

  // REPL Console
  replLogs: string[];
}

export class WaveshareEsp32s3Lcd169Model {
  public state: WaveshareEsp32s3LcdState;
  private audioCtx: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private timer: any = null;

  constructor() {
    const now = new Date();
    this.state = {
      power: true,
      usbConnected: true,
      batteryVoltage: 4.12,
      batteryPercent: 94,
      chargingState: 'charging',

      cpuFrequencyMhz: 240,
      core0LoadPercent: 24,
      core1LoadPercent: 18,
      sramUsedKb: 142,
      sramTotalKb: 512,
      psramUsedMb: 2.1,
      psramTotalMb: 8.0,
      chipTemperatureC: 38.5,

      wifiStatus: 'connected',
      wifiSsid: 'MCI_LAB_ESP32_IOT',
      wifiRssi: -58,
      ipAddress: '192.168.1.189',
      bleConnected: true,

      screenBrightness: 85,
      displayApp: 'clock',
      displayFps: 32,

      accelX: 0.02,
      accelY: -0.05,
      accelZ: 0.98,
      gyroX: 0.4,
      gyroY: -0.8,
      gyroZ: 0.2,
      imuTemperatureC: 28.2,
      stepCount: 1420,
      currentGesture: 'flat',

      rtcTime: {
        hours: now.getHours(),
        minutes: now.getMinutes(),
        seconds: now.getSeconds(),
        day: now.getDate(),
        month: now.getMonth() + 1,
        year: now.getFullYear()
      },

      buzzerFrequency: 2400,
      buzzerActive: false,

      pwmButtonPressed: false,
      bootButtonPressed: false,
      rstButtonPressed: false,

      replLogs: [
        '>>> [BOOT] ESP32-S3R8 (Xtensa Dual-Core @ 240MHz, 8MB PSRAM)',
        '>>> [FLASH] 16MB Quad-SPI Winbond W25Q128JV initialized at 80MHz',
        '>>> [ST7789V2] 1.69" 240x280 SPI IPS LCD Display ready (DMA buffer: OK)',
        '>>> [QMI8658] 6-Axis IMU (Accel ±4g, Gyro ±512dps) calibrated: ID=0x05',
        '>>> [PCF85063] RTC I2C (addr 0x51) initialized. Battery backup: OK',
        '>>> [ETA6098] LiPo PMIC charging @ 500mA. USB VBUS: 5.04V',
        '>>> MicroPython v1.22.0 on ESP32-S3-LCD-1.69 with ESP-IDF v5.1.2',
        '>>> Type "help()" or execute commands below.'
      ]
    };

    this.startSimulationLoop();
  }

  private startSimulationLoop() {
    this.timer = setInterval(() => {
      if (!this.state.power) return;

      // Update RTC clock every second
      const sec = (this.state.rtcTime.seconds + 1) % 60;
      const min = sec === 0 ? (this.state.rtcTime.minutes + 1) % 60 : this.state.rtcTime.minutes;
      const hr = sec === 0 && min === 0 ? (this.state.rtcTime.hours + 1) % 24 : this.state.rtcTime.hours;

      // Natural jitter for IMU
      const jitterX = (Math.random() - 0.5) * 0.04;
      const jitterY = (Math.random() - 0.5) * 0.04;
      const jitterZ = (Math.random() - 0.5) * 0.02;

      this.state = {
        ...this.state,
        core0LoadPercent: Math.min(95, Math.max(12, Math.round(24 + (Math.random() - 0.5) * 16))),
        core1LoadPercent: Math.min(90, Math.max(8, Math.round(18 + (Math.random() - 0.5) * 14))),
        chipTemperatureC: +(38.5 + (Math.random() - 0.5) * 0.8).toFixed(1),
        accelX: +(this.state.accelX + jitterX).toFixed(3),
        accelY: +(this.state.accelY + jitterY).toFixed(3),
        accelZ: +(this.state.accelZ + jitterZ).toFixed(3),
        gyroX: +((Math.random() - 0.5) * 2.5).toFixed(1),
        gyroY: +((Math.random() - 0.5) * 2.5).toFixed(1),
        gyroZ: +((Math.random() - 0.5) * 1.5).toFixed(1),
        rtcTime: {
          ...this.state.rtcTime,
          hours: hr,
          minutes: min,
          seconds: sec
        }
      };
    }, 1000);
  }

  public setDisplayApp(app: 'clock' | 'imu_tracker' | 'audio_spectrum' | 'lvgl_widgets') {
    this.state.displayApp = app;
    this.addLog(`>>> display.set_app("${app}") -> ST7789V2 switched`);
  }

  public setScreenBrightness(brightness: number) {
    this.state.screenBrightness = Math.max(0, Math.min(100, brightness));
  }

  public cycleNextApp() {
    const apps: ('clock' | 'imu_tracker' | 'audio_spectrum' | 'lvgl_widgets')[] = [
      'clock',
      'imu_tracker',
      'audio_spectrum',
      'lvgl_widgets'
    ];
    const nextIdx = (apps.indexOf(this.state.displayApp) + 1) % apps.length;
    this.setDisplayApp(apps[nextIdx]);
  }

  public setImuTilt(accelX: number, accelY: number) {
    this.state.accelX = accelX;
    this.state.accelY = accelY;
    this.state.accelZ = +(Math.sqrt(Math.max(0, 1 - accelX * accelX - accelY * accelY))).toFixed(3);

    if (Math.abs(accelX) < 0.15 && Math.abs(accelY) < 0.15) {
      this.state.currentGesture = 'flat';
    } else if (accelX > 0.4) {
      this.state.currentGesture = 'tilt_right';
    } else if (accelX < -0.4) {
      this.state.currentGesture = 'tilt_left';
    } else if (accelY > 0.4) {
      this.state.currentGesture = 'tilt_down';
    } else {
      this.state.currentGesture = 'tilt_up';
    }
  }

  public triggerShakeGesture() {
    this.state.currentGesture = 'shaking';
    this.state.stepCount += 8;
    this.state.accelX = 1.45;
    this.state.gyroZ = 85.2;
    this.addLog('>>> [QMI8658] Gesture Event Detected: SHAKE (Tap count updated: ' + this.state.stepCount + ')');

    setTimeout(() => {
      this.state.currentGesture = 'flat';
      this.state.accelX = 0.02;
      this.state.gyroZ = 0.2;
    }, 1200);
  }

  public playBuzzerBeep(freq: number = 2400, durationMs: number = 180) {
    this.state.buzzerFrequency = freq;
    this.state.buzzerActive = true;
    this.addLog(`>>> buzzer.beep(freq=${freq}Hz, ms=${durationMs})`);

    try {
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

      gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + durationMs / 1000);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + durationMs / 1000);
    } catch {
      // Audio context might be restricted before user gesture
    }

    setTimeout(() => {
      this.state.buzzerActive = false;
    }, durationMs);
  }

  public pressPwmKey() {
    this.state.pwmButtonPressed = true;
    this.cycleNextApp();
    this.playBuzzerBeep(1800, 80);
    setTimeout(() => {
      this.state.pwmButtonPressed = false;
    }, 200);
  }

  public pressBootKey() {
    this.state.bootButtonPressed = true;
    this.addLog('>>> [GPIO0] BOOT KEY pressed (Active LOW)');
    setTimeout(() => {
      this.state.bootButtonPressed = false;
    }, 250);
  }

  public reboot() {
    this.state.power = false;
    this.addLog('>>> [CHIP_PU] Hardware Reset trigger...');
    this.playBuzzerBeep(880, 120);

    setTimeout(() => {
      this.state.power = true;
      this.state.core0LoadPercent = 75;
      this.state.replLogs.push('>>> [REBOOT] ESP32-S3 firmware reloaded successfully.');
    }, 600);
  }

  public executeMicroPython(cmd: string) {
    if (!cmd.trim()) return;
    this.addLog(`>>> ${cmd}`);

    const lower = cmd.toLowerCase().trim();
    if (lower === 'help()') {
      this.addLog('Waveshare ESP32-S3-LCD-1.69 MicroPython Help:');
      this.addLog(' - display.set_app("clock" | "imu_tracker" | "audio_spectrum" | "lvgl_widgets")');
      this.addLog(' - imu.read_accel() -> [x, y, z]');
      this.addLog(' - rtc.datetime() -> (YYYY, MM, DD, hh, mm, ss)');
      this.addLog(' - buzzer.beep(freq, duration_ms)');
    } else if (lower.includes('display')) {
      if (lower.includes('imu')) this.setDisplayApp('imu_tracker');
      else if (lower.includes('clock')) this.setDisplayApp('clock');
      else if (lower.includes('spectrum')) this.setDisplayApp('audio_spectrum');
      else if (lower.includes('lvgl')) this.setDisplayApp('lvgl_widgets');
      else this.addLog('Display: ST7789V2 240x280 IPS LCD active');
    } else if (lower.includes('imu.read')) {
      this.addLog(`[QMI8658] Accel: [${this.state.accelX}, ${this.state.accelY}, ${this.state.accelZ}]g | Gyro: [${this.state.gyroX}, ${this.state.gyroY}, ${this.state.gyroZ}]dps`);
    } else if (lower.includes('rtc')) {
      const t = this.state.rtcTime;
      this.addLog(`[PCF85063] Time: ${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')} ${String(t.hours).padStart(2, '0')}:${String(t.minutes).padStart(2, '0')}:${String(t.seconds).padStart(2, '0')}`);
    } else if (lower.includes('buzzer')) {
      this.playBuzzerBeep(2800, 200);
      this.addLog('[BUZZER] Piezo sound output played.');
    } else {
      this.addLog(`Executing: ${cmd} -> OK`);
    }
  }

  private addLog(log: string) {
    this.state.replLogs = [...this.state.replLogs.slice(-20), log];
  }

  public destroy() {
    if (this.timer) clearInterval(this.timer);
    if (this.audioCtx) this.audioCtx.close();
  }
}
