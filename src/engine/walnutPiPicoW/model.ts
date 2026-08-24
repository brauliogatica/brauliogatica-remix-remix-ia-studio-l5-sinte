export interface WalnutPiPicoWTelemetry {
  status: 'running_micropython' | 'booting' | 'flash_download_mode' | 'deep_sleep';
  cpuFreqMhz: number;
  core0LoadPercent: number;
  core1LoadPercent: number;
  temperatureC: number;
  sramUsedKb: number;
  sramTotalKb: number;
  psramUsedMb: number;
  psramTotalMb: number;
  userLedGp46: boolean;
  userKeyGp0: boolean;
  wifiStatus: 'connected' | 'connecting' | 'ap_mode' | 'disconnected';
  ipAddress: string;
  wifiSsid: string;
  wifiRssi: number;
  vectorAiTask: 'face_recognition_espnn' | 'keyword_spotting' | 'gesture_imu' | 'idle';
  aiInferenceTimeMs: number;
  replLogs: string[];
}

export class WalnutPiPicoWModel {
  public state: WalnutPiPicoWTelemetry = {
    status: 'running_micropython',
    cpuFreqMhz: 240,
    core0LoadPercent: 18,
    core1LoadPercent: 12,
    temperatureC: 38.2,
    sramUsedKb: 142,
    sramTotalKb: 512,
    psramUsedMb: 1.85,
    psramTotalMb: 8.0,
    userLedGp46: true,
    userKeyGp0: false,
    wifiStatus: 'connected',
    ipAddress: '192.168.1.144',
    wifiSsid: 'WalnutPi_Lab_5G',
    wifiRssi: -58,
    vectorAiTask: 'face_recognition_espnn',
    aiInferenceTimeMs: 42,
    replLogs: [
      'ESP-ROM:esp32s3-20210327',
      'Build:Mar 27 2021',
      'rst:0x1 (POWERON),boot:0x28 (SPI_FAST_FLASH_BOOT)',
      'SPIWP:0xee',
      'mode:DIO, clock div:1',
      'load:0x3fce3808,len:0x1660',
      'load:0x403c9700,len:0xbe0',
      'entry 0x403c9900',
      'MicroPython v1.22.0 on 2024-01-15; WalnutPi PicoW with ESP32S3-Octal-PSRAM',
      'Type "help()" for more information.',
      '>>> import network, machine',
      '>>> wlan = network.WLAN(network.STA_IF); wlan.active(True)',
      '>>> wlan.connect("WalnutPi_Lab_5G", "********")',
      '>>> wlan.ifconfig() -> (\'192.168.1.144\', \'255.255.255.0\', \'192.168.1.1\', \'8.8.8.8\')',
      '>>> led = machine.Pin(46, machine.Pin.OUT); led.value(1)',
      '>>> print("WalnutPi PicoW ESP32-S3 Ready!")'
    ]
  };

  private timer: any = null;

  constructor() {
    this.startLoop();
  }

  private startLoop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      if (this.state.status === 'running_micropython') {
        this.state.core0LoadPercent = Math.floor(15 + Math.random() * 15);
        this.state.core1LoadPercent = this.state.vectorAiTask !== 'idle' ? Math.floor(65 + Math.random() * 20) : Math.floor(5 + Math.random() * 8);
        this.state.temperatureC = +(37.5 + Math.random() * 1.8).toFixed(1);
        if (this.state.wifiStatus === 'connected') {
          this.state.wifiRssi = Math.floor(-55 - Math.random() * 8);
        }
      }
    }, 400);
  }

  public toggleLed() {
    this.state.userLedGp46 = !this.state.userLedGp46;
    this.state.replLogs.push(`>>> led.value(${this.state.userLedGp46 ? 1 : 0})  # GP46 User LED ${this.state.userLedGp46 ? 'ON' : 'OFF'}`);
  }

  public pressButton() {
    this.state.userKeyGp0 = true;
    this.state.replLogs.push('>>> # KEY (GP0) Pressed (IRQ TRIGGERED)');
    setTimeout(() => {
      this.state.userKeyGp0 = false;
      this.state.replLogs.push('>>> # KEY (GP0) Released');
    }, 300);
  }

  public executeMicroPythonCommand(cmd: string) {
    this.state.replLogs.push(`>>> ${cmd}`);
    const cleanCmd = cmd.trim();

    if (cleanCmd === 'help()' || cleanCmd === 'help') {
      this.state.replLogs.push('Welcome to MicroPython on WalnutPi PicoW!');
      this.state.replLogs.push('For generic documentation: http://docs.micropython.org/');
      this.state.replLogs.push('Control pins: machine.Pin(46) [LED], machine.Pin(0) [KEY]');
    } else if (cleanCmd.includes('Pin(46') && cleanCmd.includes('1')) {
      this.state.userLedGp46 = true;
      this.state.replLogs.push('LED (GP46) turned ON');
    } else if (cleanCmd.includes('Pin(46') && cleanCmd.includes('0')) {
      this.state.userLedGp46 = false;
      this.state.replLogs.push('LED (GP46) turned OFF');
    } else if (cleanCmd.includes('gc.mem_free()')) {
      this.state.replLogs.push(`${(this.state.sramTotalKb - this.state.sramUsedKb) * 1024} bytes free`);
    } else if (cleanCmd.includes('esp32.raw_temperature()')) {
      this.state.replLogs.push(`${Math.round(this.state.temperatureC * 1.8 + 32)} degF`);
    } else {
      this.state.replLogs.push(`OK: Executed '${cleanCmd}' in MicroPython VM.`);
    }
  }

  public setVectorAiTask(task: WalnutPiPicoWTelemetry['vectorAiTask']) {
    this.state.vectorAiTask = task;
    if (task === 'face_recognition_espnn') {
      this.state.aiInferenceTimeMs = 42;
      this.state.psramUsedMb = 2.4;
      this.state.replLogs.push('>>> import espnn; espnn.load_model("face_s3_int8.tflite")  # ESP32-S3 Vector Acceleration ON');
    } else if (task === 'keyword_spotting') {
      this.state.aiInferenceTimeMs = 18;
      this.state.psramUsedMb = 1.2;
      this.state.replLogs.push('>>> import espnn; espnn.load_model("kws_wakeword_int8")');
    } else {
      this.state.aiInferenceTimeMs = 0;
      this.state.psramUsedMb = 0.8;
      this.state.replLogs.push('>>> espnn.unload()  # Vector AI Standby');
    }
  }

  public reboot() {
    this.state.status = 'booting';
    this.state.replLogs.push('[ESP32-S3] Software reset by watchdog/user...');
    setTimeout(() => {
      this.state.status = 'running_micropython';
      this.state.replLogs.push('MicroPython v1.22.0 booted successfully on WalnutPi PicoW.');
    }, 800);
  }

  public destroy() {
    if (this.timer) clearInterval(this.timer);
  }
}
