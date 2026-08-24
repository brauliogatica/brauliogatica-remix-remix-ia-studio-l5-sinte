export interface VoiceCommand {
  id: number;
  hexCode: string;
  category: 'wake' | 'lighting' | 'appliance' | 'media' | 'robotics' | 'system';
  phraseEn: string;
  phraseZh: string;
  phraseJa: string;
  phraseKo: string;
  replyVoice: string;
  actionGpio?: { pin: 'PA2' | 'PA4' | 'PA5' | 'PA6'; state: 1 | 0 };
}

export const BUILTIN_VOICE_COMMANDS: VoiceCommand[] = [
  // Wake words
  { id: 0x01, hexCode: 'A5 FA 01 01 00 00 FB', category: 'wake', phraseEn: 'Hi M5', phraseZh: '你好 M5', phraseJa: 'こんにちは M5', phraseKo: '안녕 M5', replyVoice: "I'm listening!", actionGpio: { pin: 'PA2', state: 1 } },
  { id: 0x02, hexCode: 'A5 FA 01 02 00 00 FB', category: 'wake', phraseEn: 'Wake Up', phraseZh: '唤醒设备', phraseJa: '起動して', phraseKo: '일어나', replyVoice: 'Ready for command.', actionGpio: { pin: 'PA2', state: 1 } },
  
  // Lighting controls
  { id: 0x10, hexCode: 'A5 FA 02 10 01 00 FB', category: 'lighting', phraseEn: 'Turn On The Light', phraseZh: '打开电灯', phraseJa: '電気をつけて', phraseKo: '불 켜줘', replyVoice: 'Light is ON', actionGpio: { pin: 'PA4', state: 1 } },
  { id: 0x11, hexCode: 'A5 FA 02 11 00 00 FB', category: 'lighting', phraseEn: 'Turn Off The Light', phraseZh: '关闭电灯', phraseJa: '電気を消して', phraseKo: '불 꺼줘', replyVoice: 'Light is OFF', actionGpio: { pin: 'PA4', state: 0 } },
  { id: 0x12, hexCode: 'A5 FA 02 12 7F 00 FB', category: 'lighting', phraseEn: 'Set Brightness 50%', phraseZh: '亮度调到一半', phraseJa: '明るさを半分に', phraseKo: '밝기 50%', replyVoice: 'Brightness set to 50 percent' },
  { id: 0x13, hexCode: 'A5 FA 02 13 FF 00 FB', category: 'lighting', phraseEn: 'Maximum Brightness', phraseZh: '最大亮度', phraseJa: '明るさ最大', phraseKo: '최대 밝기', replyVoice: 'Max brightness set', actionGpio: { pin: 'PA4', state: 1 } },
  { id: 0x14, hexCode: 'A5 FA 02 14 01 00 FB', category: 'lighting', phraseEn: 'Color Red', phraseZh: '红色氛围灯', phraseJa: '赤色にして', phraseKo: '빨간색', replyVoice: 'Light color changed to Red' },
  { id: 0x15, hexCode: 'A5 FA 02 15 02 00 FB', category: 'lighting', phraseEn: 'Color Blue', phraseZh: '蓝色氛围灯', phraseJa: '青色にして', phraseKo: '파란색', replyVoice: 'Light color changed to Blue' },
  
  // Appliances & Smart Home
  { id: 0x20, hexCode: 'A5 FA 03 20 01 00 FB', category: 'appliance', phraseEn: 'Open The Door', phraseZh: '开门', phraseJa: 'ドアを開けて', phraseKo: '문 열어', replyVoice: 'Door unlocked', actionGpio: { pin: 'PA5', state: 1 } },
  { id: 0x21, hexCode: 'A5 FA 03 21 00 00 FB', category: 'appliance', phraseEn: 'Close The Door', phraseZh: '关门', phraseJa: 'ドアを閉めて', phraseKo: '문 닫아', replyVoice: 'Door locked', actionGpio: { pin: 'PA5', state: 0 } },
  { id: 0x22, hexCode: 'A5 FA 03 22 01 00 FB', category: 'appliance', phraseEn: 'Turn On The Fan', phraseZh: '打开风扇', phraseJa: '扇風機をつけて', phraseKo: '선풍기 켜줘', replyVoice: 'Fan started', actionGpio: { pin: 'PA6', state: 1 } },
  { id: 0x23, hexCode: 'A5 FA 03 23 00 00 FB', category: 'appliance', phraseEn: 'Turn Off The Fan', phraseZh: '关闭风扇', phraseJa: '扇風機を消して', phraseKo: '선풍기 꺼줘', replyVoice: 'Fan stopped', actionGpio: { pin: 'PA6', state: 0 } },
  { id: 0x24, hexCode: 'A5 FA 03 24 1A 00 FB', category: 'appliance', phraseEn: 'Set AC to 26C', phraseZh: '空调设为26度', phraseJa: 'エアコンを26度に', phraseKo: '에어컨 26도', replyVoice: 'Air conditioner set to 26 degrees' },

  // Media & Music
  { id: 0x30, hexCode: 'A5 FA 04 30 01 00 FB', category: 'media', phraseEn: 'Play Music', phraseZh: '播放音乐', phraseJa: '音楽を再生', phraseKo: '음악 재생', replyVoice: 'Playing audio track' },
  { id: 0x31, hexCode: 'A5 FA 04 31 00 00 FB', category: 'media', phraseEn: 'Pause Music', phraseZh: '暂停播放', phraseJa: '一時停止', phraseKo: '음악 멈춰', replyVoice: 'Playback paused' },
  { id: 0x32, hexCode: 'A5 FA 04 32 02 00 FB', category: 'media', phraseEn: 'Next Track', phraseZh: '下一首', phraseJa: '次の曲', phraseKo: '다음 곡', replyVoice: 'Skipping to next' },
  { id: 0x33, hexCode: 'A5 FA 04 33 01 00 FB', category: 'media', phraseEn: 'Volume Up', phraseZh: '增大音量', phraseJa: '音量を上げて', phraseKo: '볼륨 올려', replyVoice: 'Volume increased' },
  { id: 0x34, hexCode: 'A5 FA 04 34 00 00 FB', category: 'media', phraseEn: 'Volume Down', phraseZh: '减小音量', phraseJa: '音量を下げて', phraseKo: '볼륨 내려', replyVoice: 'Volume decreased' },

  // Robotics / Movement
  { id: 0x40, hexCode: 'A5 FA 05 40 01 00 FB', category: 'robotics', phraseEn: 'Move Forward', phraseZh: '向前移动', phraseJa: '前進', phraseKo: '앞으로 이동', replyVoice: 'Moving forward' },
  { id: 0x41, hexCode: 'A5 FA 05 41 02 00 FB', category: 'robotics', phraseEn: 'Move Backward', phraseZh: '向后退', phraseJa: '後退', phraseKo: '뒤로 이동', replyVoice: 'Moving backward' },
  { id: 0x42, hexCode: 'A5 FA 05 42 03 00 FB', category: 'robotics', phraseEn: 'Turn Left', phraseZh: '向左转', phraseJa: '左に曲がる', phraseKo: '좌회전', replyVoice: 'Steering left' },
  { id: 0x43, hexCode: 'A5 FA 05 43 04 00 FB', category: 'robotics', phraseEn: 'Turn Right', phraseZh: '向右转', phraseJa: '右に曲がる', phraseKo: '우회전', replyVoice: 'Steering right' },
  { id: 0x44, hexCode: 'A5 FA 05 44 00 00 FB', category: 'robotics', phraseEn: 'Emergency Stop', phraseZh: '紧急停止', phraseJa: '緊急停止', phraseKo: '비상 정지', replyVoice: 'All motors stopped!', actionGpio: { pin: 'PA2', state: 0 } },

  // System
  { id: 0x50, hexCode: 'A5 FA 00 50 00 00 FB', category: 'system', phraseEn: 'Self Test', phraseZh: '系统自检', phraseJa: 'セルフテスト', phraseKo: '자가 진단', replyVoice: 'All systems operational. BNPU 160MHz OK.' },
  { id: 0x51, hexCode: 'A5 FA 00 51 00 00 FB', category: 'system', phraseEn: 'Report Status', phraseZh: '汇报状态', phraseJa: 'ステータス報告', phraseKo: '상태 보고', replyVoice: 'Battery 95 percent. AEC active. UART 115200.' }
];

export interface M5StackAsrTelemetry {
  isPowered: boolean;
  isAwake: boolean;
  selectedLanguage: 'en' | 'zh' | 'ja' | 'ko';
  currentConfidence: number; // 0 to 100%
  lastRecognizedCommand: VoiceCommand | null;
  lastRawPacket: string;
  aecEnabled: boolean;
  snrDb: number;
  speakerMuted: boolean;
  speakerVolume: number; // 0 to 1.0
  dipSwitches: {
    sw1_uartRouteMbus: boolean; // ON = G16/G17, OFF = G1/G3
    sw2_uartRouteExt: boolean;  // ON = Route to EXT.GPIO 8P
    sw3_ch340nUsbPass: boolean; // ON = Connect USB-C CH340N to CI1302 UART
    sw4_highBaudrate: boolean;  // ON = 115200, OFF = 9600
  };
  gpioStates: {
    PA2: number; // Wake event output
    PA4: number; // Lighting / PWM0
    PA5: number; // Door / PWM1
    PA6: number; // Fan / INT
  };
  audioSpectrum: number[]; // 16-band energy spectrum for visualization
  terminalLogs: string[];
}

export class M5StackAsrModel {
  public state: M5StackAsrTelemetry;
  private audioCtx: AudioContext | null = null;

  constructor() {
    this.state = {
      isPowered: true,
      isAwake: false,
      selectedLanguage: 'en',
      currentConfidence: 0,
      lastRecognizedCommand: null,
      lastRawPacket: '',
      aecEnabled: true,
      snrDb: 28.5,
      speakerMuted: false,
      speakerVolume: 0.85,
      dipSwitches: {
        sw1_uartRouteMbus: true,
        sw2_uartRouteExt: true,
        sw3_ch340nUsbPass: true,
        sw4_highBaudrate: true
      },
      gpioStates: {
        PA2: 0,
        PA4: 0,
        PA5: 0,
        PA6: 0
      },
      audioSpectrum: new Array(16).fill(0.05),
      terminalLogs: [
        '[CI1302_BOOT] ChipIntelli Brain Neural Voice Engine v2.4 initialized.',
        '[CI1302_BOOT] Dual-Mic AEC active (Noise floor: -62dB, SNR: 28.5dB).',
        '[CI1302_BOOT] Flash Model: 53 Built-in Commands (EN/ZH/JA/KO).',
        '[CI1302_UART] TX/RX bound to 115200bps (DIP SW4=ON, SW1=M-BUS, SW2=EXT).',
        '[CI1302_SYS] Waiting for wake word "Hi M5" or acoustic trigger...'
      ]
    };
  }

  public triggerVoiceCommand(commandId: number): VoiceCommand | null {
    const cmd = BUILTIN_VOICE_COMMANDS.find(c => c.id === commandId);
    if (!cmd) return null;

    const confidence = Math.floor(92 + Math.random() * 7); // 92% to 98%
    this.state.isAwake = true;
    this.state.currentConfidence = confidence;
    this.state.lastRecognizedCommand = cmd;
    this.state.lastRawPacket = cmd.hexCode;

    // Trigger GPIO actions if configured
    if (cmd.actionGpio) {
      this.state.gpioStates[cmd.actionGpio.pin] = cmd.actionGpio.state;
    }

    // Generate Audio Spectrum burst
    this.state.audioSpectrum = Array.from({ length: 16 }, () => 0.3 + Math.random() * 0.7);

    // Append log
    const phrase = this.getPhraseForLang(cmd);
    const logEntry = `[CI1302_ASR] MATCH [0x${cmd.id.toString(16).padStart(2, '0').toUpperCase()}]: "${phrase}" (Confidence: ${confidence}%, Latency: 168ms)`;
    const rawEntry = `[CI1302_TX] RAW -> ${cmd.hexCode}`;
    
    this.state.terminalLogs = [...this.state.terminalLogs.slice(-40), logEntry, rawEntry];

    // Play Voice feedback via Web Audio synth
    this.playAudioFeedback(cmd.replyVoice);

    return cmd;
  }

  public getPhraseForLang(cmd: VoiceCommand): string {
    switch (this.state.selectedLanguage) {
      case 'zh': return cmd.phraseZh;
      case 'ja': return cmd.phraseJa;
      case 'ko': return cmd.phraseKo;
      case 'en':
      default:
        return cmd.phraseEn;
    }
  }

  public setLanguage(lang: 'en' | 'zh' | 'ja' | 'ko') {
    this.state.selectedLanguage = lang;
    this.state.terminalLogs.push(`[CI1302_CFG] Voice recognition model switched to language: ${lang.toUpperCase()}`);
  }

  public toggleDipSwitch(sw: keyof M5StackAsrTelemetry['dipSwitches']) {
    this.state.dipSwitches[sw] = !this.state.dipSwitches[sw];
    const val = this.state.dipSwitches[sw] ? 'ON' : 'OFF';
    this.state.terminalLogs.push(`[CI1302_HW] DIP Switch ${sw} set to ${val}`);
  }

  public toggleAec() {
    this.state.aecEnabled = !this.state.aecEnabled;
    this.state.snrDb = this.state.aecEnabled ? 28.5 : 12.2;
    this.state.terminalLogs.push(`[CI1302_DSP] Acoustic Echo Cancellation (AEC): ${this.state.aecEnabled ? 'ENABLED (SNR: 28.5dB)' : 'DISABLED (SNR: 12.2dB)'}`);
  }

  public setVolume(vol: number) {
    this.state.speakerVolume = Math.max(0, Math.min(1, vol));
  }

  public resetChip() {
    this.state.isAwake = false;
    this.state.currentConfidence = 0;
    this.state.gpioStates = { PA2: 0, PA4: 0, PA5: 0, PA6: 0 };
    this.state.terminalLogs.push('[CI1302_RST] Hardware Reset pin asserted. State machine reset.');
    this.playBeep(880, 0.1);
  }

  private initAudio() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
  }

  public playBeep(freq = 1200, duration = 0.08) {
    if (this.state.speakerMuted || typeof window === 'undefined') return;
    try {
      this.initAudio();
      if (!this.audioCtx) return;
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(0.15 * this.state.speakerVolume, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start();
      osc.stop(this.audioCtx.currentTime + duration);
    } catch {
      // Audio fallback
    }
  }

  public playAudioFeedback(text: string) {
    this.playBeep(1400, 0.06);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && !this.state.speakerMuted) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.15;
        utterance.pitch = 1.1;
        utterance.volume = this.state.speakerVolume;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback
      }
    }
  }
}
