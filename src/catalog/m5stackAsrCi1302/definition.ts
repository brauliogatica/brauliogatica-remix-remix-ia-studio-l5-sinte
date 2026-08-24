import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number;
  type: 'power' | 'gnd' | 'gpio' | 'uart' | 'i2c' | 'special';
  supportedMux: string[];
}

export const M5STACK_ASR_CI1302_VARIANT_ID = 'm5stack.ci1302.asr_module.rev_v1';

export const M5STACK_ASR_EVIDENCE_SOURCES = [
  {
    id: 'm5stack_official_asr_module_doc',
    title: 'M5Stack ASR Offline Voice Recognition Module (CI1302) Documentation',
    url: 'https://docs.m5stack.com/en/module/asr',
    sourceType: 'official_wiki' as const,
    claims: [
      'ASR Chip: ChipIntelli CI1302 Brain-Inspired Neural Network Voice Recognition SoC',
      'Recognition vocabulary: 53 built-in common commands out of the box, expandable up to 300 command words',
      'Multi-language model support: Chinese, English, Japanese, Korean voice models',
      'Audio Hardware: Onboard high-sensitivity omnidirectional microphone + 8Ω @ 0.8W speaker with PAM7277 / NS4150 class D amplifier',
      'Dual-Mic AEC: Built-in Acoustic Echo Cancellation (AEC) & intelligent noise reduction algorithm (SNR > 85dB)',
      'Host Interface: UART serial communication (default 115200 baud, 8-N-1) + EXT.GPIO 2.54mm-8P header',
      'DIP Switch: 4-position hardware switch for routing UART signals between M-Bus (Core/Core2/CoreS3) and external header / CH340N',
      'USB Interface: USB Type-C interface connected to CH340N USB-to-UART bridge for firmware upgrade and PC direct debugging (Data only, not primary high-current power)',
      'Dimensions: 54mm x 54mm x 13mm (standard M5Stack stacking Module form factor)'
    ]
  },
  {
    id: 'chipintelli_ci1302_datasheet',
    title: 'ChipIntelli CI1302 Neural Voice Processor Datasheet & Command Protocol',
    url: 'https://www.chipintelli.com/product/CI1302.html',
    sourceType: 'datasheet' as const,
    claims: [
      'Core: 32-bit RISC core @ 160MHz + Deep Learning Brain Neural Processing Engine (BNPU)',
      'Voice Response Latency: < 200ms ultra-fast trigger recognition',
      'Recognition Rate: > 98% in quiet environments, > 92% under 75dB continuous background noise',
      'Protocol Packet: Fixed frame format Header 0xA5 0xFA, Command ID, Length, Payload, Checksum 0xFB'
    ]
  }
];

export const M5STACK_ASR_EXT_PINS: PinSignal[] = [
  { pinNumber: 1, name: '5V', defaultNet: 'VCC_5V', voltage: 5.0, type: 'power', supportedMux: ['5V_IN'] },
  { pinNumber: 2, name: '3.3V', defaultNet: 'VCC_3V3', voltage: 3.3, type: 'power', supportedMux: ['3V3_OUT'] },
  { pinNumber: 3, name: 'PA4', defaultNet: 'CI1302_PA4 / GPIO', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO_PA4', 'PWM0'] },
  { pinNumber: 4, name: 'PA5', defaultNet: 'CI1302_PA5 / GPIO', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO_PA5', 'PWM1'] },
  { pinNumber: 5, name: 'PA6', defaultNet: 'CI1302_PA6 / GPIO', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO_PA6', 'INT_OUT'] },
  { pinNumber: 6, name: 'PA2', defaultNet: 'CI1302_PA2 / GPIO', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO_PA2', 'WAKE_EVENT'] },
  { pinNumber: 7, name: 'TXD', defaultNet: 'UART_TXD (CI1302 TX)', voltage: 3.3, type: 'uart', supportedMux: ['UART_TXD'] },
  { pinNumber: 8, name: 'RXD', defaultNet: 'UART_RXD (CI1302 RX)', voltage: 3.3, type: 'uart', supportedMux: ['UART_RXD'] }
];

export const M5STACK_ASR_MBUS_PINS: PinSignal[] = [
  // Left Row (15 pins)
  { pinNumber: 1, name: 'GND_1', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 2, name: 'M-BUS_G23', defaultNet: 'MOSI / G23', voltage: 3.3, type: 'gpio', supportedMux: ['SPI_MOSI', 'GPIO23'] },
  { pinNumber: 3, name: 'M-BUS_G19', defaultNet: 'MISO / G19', voltage: 3.3, type: 'gpio', supportedMux: ['SPI_MISO', 'GPIO19'] },
  { pinNumber: 4, name: 'M-BUS_G18', defaultNet: 'SCK / G18', voltage: 3.3, type: 'gpio', supportedMux: ['SPI_SCK', 'GPIO18'] },
  { pinNumber: 5, name: 'M-BUS_G3', defaultNet: 'RXD0 / G3', voltage: 3.3, type: 'uart', supportedMux: ['UART0_RX', 'GPIO3'] },
  { pinNumber: 6, name: 'M-BUS_G1', defaultNet: 'TXD0 / G1', voltage: 3.3, type: 'uart', supportedMux: ['UART0_TX', 'GPIO1'] },
  { pinNumber: 7, name: 'M-BUS_G16', defaultNet: 'RXD2 / G16 (ASR RX default)', voltage: 3.3, type: 'uart', supportedMux: ['UART2_RX', 'GPIO16'] },
  { pinNumber: 8, name: 'M-BUS_G17', defaultNet: 'TXD2 / G17 (ASR TX default)', voltage: 3.3, type: 'uart', supportedMux: ['UART2_TX', 'GPIO17'] },
  { pinNumber: 9, name: 'M-BUS_G21', defaultNet: 'SDA / G21', voltage: 3.3, type: 'i2c', supportedMux: ['I2C_SDA', 'GPIO21'] },
  { pinNumber: 10, name: 'M-BUS_G22', defaultNet: 'SCL / G22', voltage: 3.3, type: 'i2c', supportedMux: ['I2C_SCL', 'GPIO22'] },
  { pinNumber: 11, name: 'M-BUS_G2', defaultNet: 'GPIO2', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO2'] },
  { pinNumber: 12, name: 'M-BUS_G5', defaultNet: 'CS / G5', voltage: 3.3, type: 'gpio', supportedMux: ['SPI_CS', 'GPIO5'] },
  { pinNumber: 13, name: 'M-BUS_G13', defaultNet: 'GPIO13', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO13'] },
  { pinNumber: 14, name: 'M-BUS_G12', defaultNet: 'GPIO12', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO12'] },
  { pinNumber: 15, name: 'M-BUS_G35', defaultNet: 'ADC / G35', voltage: 3.3, type: 'gpio', supportedMux: ['ADC1_CH7'] },

  // Right Row (15 pins)
  { pinNumber: 16, name: 'M-BUS_G36', defaultNet: 'ADC / G36', voltage: 3.3, type: 'gpio', supportedMux: ['ADC1_CH0'] },
  { pinNumber: 17, name: 'M-BUS_G26', defaultNet: 'DAC / G26', voltage: 3.3, type: 'gpio', supportedMux: ['DAC2', 'GPIO26'] },
  { pinNumber: 18, name: 'M-BUS_G25', defaultNet: 'DAC / G25', voltage: 3.3, type: 'gpio', supportedMux: ['DAC1', 'GPIO25'] },
  { pinNumber: 19, name: 'M-BUS_G34', defaultNet: 'ADC / G34', voltage: 3.3, type: 'gpio', supportedMux: ['ADC1_CH6'] },
  { pinNumber: 20, name: 'M-BUS_G0', defaultNet: 'BOOT / G0', voltage: 3.3, type: 'special', supportedMux: ['BOOT0'] },
  { pinNumber: 21, name: 'M-BUS_G33', defaultNet: 'GPIO33', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO33'] },
  { pinNumber: 22, name: 'M-BUS_G32', defaultNet: 'GPIO32', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO32'] },
  { pinNumber: 23, name: 'M-BUS_RST', defaultNet: 'RESET', voltage: 3.3, type: 'special', supportedMux: ['CHIP_PU'] },
  { pinNumber: 24, name: 'M-BUS_BAT', defaultNet: 'BATTERY_PWR', voltage: 3.7, type: 'power', supportedMux: ['VBAT'] },
  { pinNumber: 25, name: 'M-BUS_3V3', defaultNet: '3V3_POWER', voltage: 3.3, type: 'power', supportedMux: ['3V3'] },
  { pinNumber: 26, name: 'M-BUS_5V', defaultNet: '5V_BUS', voltage: 5.0, type: 'power', supportedMux: ['5V_IN'] },
  { pinNumber: 27, name: 'M-BUS_SPK_P', defaultNet: 'HP_OUT_L', voltage: 2.5, type: 'special', supportedMux: ['AUDIO_L'] },
  { pinNumber: 28, name: 'M-BUS_SPK_N', defaultNet: 'HP_OUT_R', voltage: 2.5, type: 'special', supportedMux: ['AUDIO_R'] },
  { pinNumber: 29, name: 'GND_2', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 30, name: 'GND_3', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] }
];

export const m5stackAsrDefinition = {
  id: 'm5stack-asr-ci1302',
  variantId: M5STACK_ASR_CI1302_VARIANT_ID,
  name: 'M5Stack ASR Module (ChipIntelli CI1302)',
  category: 'audio_npu',
  manufacturer: 'M5Stack / ChipIntelli',
  sku: 'M038-ASR-CI1302',
  dimensions: {
    lengthMm: 54.0,
    widthMm: 54.0,
    heightMm: 13.0,
    pinPitchMm: 2.54,
    pinCount: 38 // 8 EXT.GPIO + 30 M-BUS
  },
  power: {
    inputVoltageRange: [4.8, 5.5],
    operatingVoltage: 5.0,
    typicalCurrentMa: 95,
    maxCurrentMa: 320
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'M038-ASR',
    package: 'M5Stack 54x54mm Stackable Module Case',
    estimatedPriceUsd: 13.50,
    evidenceSourceIds: ['m5stack_official_asr_module_doc', 'chipintelli_ci1302_datasheet']
  },
  fidelityMatrix: [
    { capability: 'M5Stack Module Form Factor & 30-Pin M-Bus + 8P EXT Header (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'CI1302 Neural Acoustic Voice Keyword Engine (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Hardware DIP-Switch Bus Router (M-Bus / EXT / USB-C CH340N) (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'PAM Audio Amp & 8Ω/0.8W Voice Synthesis Feedback (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'CI1302 32-bit RISC Instruction Set Emulation (L2)', level: 'L2 emulado', status: 'pending_binary' },
    { capability: 'Physical UART Loopback / PC USB-C Serial Bridge (L3)', level: 'L3 HIL', status: 'ready_for_serial' }
  ]
};

export const createM5StackAsrInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  const pins = [
    // 1. EXT.GPIO 8-Pin Header on top edge (x: -1.75 to +1.75, z: -2.4)
    ...M5STACK_ASR_EXT_PINS.map(p => {
      const x = (p.pinNumber - 4.5) * 0.254 * 2.0; // 8 pins across ~35mm
      return {
        id: `${id}-ext-${p.pinNumber}`,
        name: `EXT ${p.pinNumber}: ${p.name}`,
        position: [x, 0.45, -2.3] as [number, number, number],
        voltage: p.voltage,
        type: p.type
      };
    }),

    // 2. M-Bus 30-Pin Header on bottom/sides (2 rows of 15 pins)
    ...M5STACK_ASR_MBUS_PINS.map(p => {
      const isLeft = p.pinNumber <= 15;
      const index = isLeft ? p.pinNumber - 1 : p.pinNumber - 16;
      const x = isLeft ? -2.3 : 2.3;
      const z = (index - 7) * 0.254 * 1.2;

      return {
        id: `${id}-mbus-${p.pinNumber}`,
        name: `M-BUS ${p.pinNumber}: ${p.name}`,
        position: [x, -0.4, z] as [number, number, number],
        voltage: p.voltage,
        type: p.type
      };
    })
  ];

  return {
    id,
    type: 'm5stack_asr_ci1302',
    position,
    pins,
    metadata: {
      name: 'M5Stack ASR Voice Module (CI1302)',
      price: 13.50,
      description: 'Módulo de Reconocimiento de Voz Offline IA con SoC ChipIntelli CI1302, 53 comandos integrados, cancelación de eco AEC, altavoz 8Ω 0.8W y conmutador DIP.',
      variantId: M5STACK_ASR_CI1302_VARIANT_ID
    }
  };
};
