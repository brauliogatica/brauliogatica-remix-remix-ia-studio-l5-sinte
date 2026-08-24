import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  signalType: 'power' | 'gnd' | 'clock' | 'i2s_data' | 'i2c' | 'control';
  voltage: number;
  description: string;
}

export const CS42448_BOARD_VARIANT_ID = 'cirrus.cs42448.6in8out_codec_board.rev_v1';

export const CS42448_BOARD_EVIDENCE_SOURCES = [
  {
    id: 'cs42448_datasheet',
    title: 'Cirrus Logic CS42448: 108 dB, 192 kHz 6-In, 8-Out Multi-Channel Audio CODEC',
    url: 'https://www.cirrus.com/products/cs42448/',
    sourceType: 'datasheet' as const,
    claims: [
      '6 Multi-bit Delta-Sigma Analog-to-Digital Converters (ADCs) with 105 dB Dynamic Range and -98 dB THD+N',
      '8 Multi-bit Delta-Sigma Digital-to-Analog Converters (DACs) with 108 dB Dynamic Range and -98 dB THD+N',
      'Supports Sampling Rates from 32 kHz up to 192 kHz at 24-bit resolution',
      'Flexible Serial Audio Interfaces: TDM (Time Division Multiplexed), I2S, Left-Justified and Right-Justified formats',
      'Hardware control port via I2C or SPI (Software mode) / Stand-alone Hardware mode',
      'Integrated Analog Volume Control with soft-ramp zero-crossing transitions'
    ]
  },
  {
    id: 'deyin_6in8out_board_manual',
    title: 'Deyin Audio Interfaces 192kHz/24-Bit 6IN8OUT_CODEC Development Board (CS42448)',
    url: 'https://aliexpress.com/item/cs42448-6in-8out-audio-board',
    sourceType: 'manual' as const,
    claims: [
      'Physical Dimensions: 72mm x 73mm x 28mm, Weight: 30g, 4x Brass M3 Standoffs (12mm)',
      'Inputs: 3x 3.5mm Pink TRS Phone Jacks (Stereo pairs IN1/2, IN3/4, IN5/6 -> 6 Single-ended/Differential Analog Line Inputs)',
      'Outputs: 4x 3.5mm Green TRS Phone Jacks (Stereo pairs OUT1/2, OUT3/4, OUT5/6, OUT7/8 -> 8 Analog Line Outputs)',
      'Master Control Header: 10-Pin Shrouded IDC Box Header (2x5P, 2.54mm pitch) providing I2C (SDA, SCL), RESET, MCLK, GND, 3.3V',
      'Audio Expansion Edge Header: 28-Pin Single-Row 2.54mm Header breaking out all MCLK, BCLK, LRCK, and SDATA lines for ADAU1452 / STM32 / ESP32 / FPGA interfacing',
      'Power Supply: 5V DC via Micro-USB / USB-C port, or 2-pin screw/pin terminal (5V IN), onboard AMS1117-3.3 LDO regulator with filter capacitors'
    ]
  }
];

export const CS42448_BUS_PINS: PinSignal[] = [
  { pinNumber: 1, name: '+5V', signalType: 'power', voltage: 5.0, description: 'Main 5V DC Power Input' },
  { pinNumber: 2, name: 'GND', signalType: 'gnd', voltage: 0, description: 'System Ground' },
  { pinNumber: 3, name: 'NC', signalType: 'control', voltage: 0, description: 'No Connect' },
  { pinNumber: 4, name: 'MCLK_OUT', signalType: 'clock', voltage: 3.3, description: 'Master Clock Output / Loop (24.576MHz / 12.288MHz)' },
  { pinNumber: 5, name: 'LRCK_DO', signalType: 'clock', voltage: 3.3, description: 'DAC Word Clock (Frame Sync, 48k-192kHz)' },
  { pinNumber: 6, name: 'BCLK_DO', signalType: 'clock', voltage: 3.3, description: 'DAC Bit Clock (64x Fs)' },
  { pinNumber: 7, name: 'SD_OUT0', signalType: 'i2s_data', voltage: 3.3, description: 'DAC Serial Data 1 (Channels OUT1/OUT2)' },
  { pinNumber: 8, name: 'LRCK_D1', signalType: 'clock', voltage: 3.3, description: 'DAC1 Frame Clock' },
  { pinNumber: 9, name: 'BCLK_D1', signalType: 'clock', voltage: 3.3, description: 'DAC1 Bit Clock' },
  { pinNumber: 10, name: 'SD_D1', signalType: 'i2s_data', voltage: 3.3, description: 'DAC Serial Data 2 (Channels OUT3/OUT4)' },
  { pinNumber: 11, name: 'LRCK_D2', signalType: 'clock', voltage: 3.3, description: 'DAC2 Frame Clock' },
  { pinNumber: 12, name: 'BCLK_D2', signalType: 'clock', voltage: 3.3, description: 'DAC2 Bit Clock' },
  { pinNumber: 13, name: 'SD_D2', signalType: 'i2s_data', voltage: 3.3, description: 'DAC Serial Data 3 (Channels OUT5/OUT6)' },
  { pinNumber: 14, name: 'LRCK_D3', signalType: 'clock', voltage: 3.3, description: 'DAC3 Frame Clock' },
  { pinNumber: 15, name: 'BCLK_D3', signalType: 'clock', voltage: 3.3, description: 'DAC3 Bit Clock' },
  { pinNumber: 16, name: 'SD_D3', signalType: 'i2s_data', voltage: 3.3, description: 'DAC Serial Data 4 (Channels OUT7/OUT8)' },
  { pinNumber: 17, name: 'LRCK_IND', signalType: 'clock', voltage: 3.3, description: 'ADC Frame Sync Clock (Input)' },
  { pinNumber: 18, name: 'BCLK_IND', signalType: 'clock', voltage: 3.3, description: 'ADC Bit Clock (Input)' },
  { pinNumber: 19, name: 'SD_IND', signalType: 'i2s_data', voltage: 3.3, description: 'ADC Serial Data (TDM / Channel 1-6 Multiplex)' },
  { pinNumber: 20, name: 'BCLK_IN1', signalType: 'clock', voltage: 3.3, description: 'ADC Bit Clock 1' },
  { pinNumber: 21, name: 'SD_IN1', signalType: 'i2s_data', voltage: 3.3, description: 'ADC Serial Data 1 (IN1/IN2)' },
  { pinNumber: 22, name: 'BCLK_IN2', signalType: 'clock', voltage: 3.3, description: 'ADC Bit Clock 2' },
  { pinNumber: 23, name: 'SD_IN2', signalType: 'i2s_data', voltage: 3.3, description: 'ADC Serial Data 2 (IN3/IN4)' },
  { pinNumber: 24, name: 'BCLK_IN3', signalType: 'clock', voltage: 3.3, description: 'ADC Bit Clock 3' },
  { pinNumber: 25, name: 'SD_IN3', signalType: 'i2s_data', voltage: 3.3, description: 'ADC Serial Data 3 (IN5/IN6)' },
  { pinNumber: 26, name: 'LRCK_IN3', signalType: 'clock', voltage: 3.3, description: 'ADC Frame Clock 3' },
  { pinNumber: 27, name: '3V3', signalType: 'power', voltage: 3.3, description: 'Regulated 3.3V Output / Reference' },
  { pinNumber: 28, name: 'GND', signalType: 'gnd', voltage: 0, description: 'System Ground' }
];

export const cs42448BoardDefinition = {
  id: 'cs42448-6in8out-codec-board',
  variantId: CS42448_BOARD_VARIANT_ID,
  name: 'CS42448 6-In / 8-Out 192kHz/24-Bit Multi-Channel Audio CODEC Board',
  category: 'audio_codec',
  manufacturer: 'Cirrus Logic / Deyin Audio Interfaces',
  sku: 'CS42448-6IN8OUT-V1',
  dimensions: {
    lengthMm: 72.0,
    widthMm: 73.0,
    heightMm: 28.0,
    pinPitchMm: 2.54,
    pinCount: 38 // 28P edge bus + 10P IDC header
  },
  power: {
    inputVoltageRange: [4.75, 5.25],
    operatingVoltage: 3.3,
    typicalCurrentMa: 160,
    maxCurrentMa: 320
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'CS42448-CQZ',
    package: 'LQFP-64 on 72x73mm FR4 PCB',
    estimatedPriceUsd: 16.50,
    evidenceSourceIds: ['cs42448_datasheet', 'deyin_6in8out_board_manual']
  },
  fidelityMatrix: [
    { capability: '72x73mm PCB & 3x Pink IN + 4x Green OUT 3.5mm Jacks Geometry (L0)', level: 'L0 documented', status: 'verified' },
    { capability: '6-Ch ADC & 8-Ch DAC Routing Matrix (48kHz/96kHz/192kHz 24-Bit) (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Web Audio API Multi-Tone / Sine / Pink Noise Synthesis + Mic Passthrough (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'TDM / I2S Multi-Stream Frame Engine & Real-time VU Meters (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'I2C Control Port Register Map (Reg 0x01-0x1F Volume / Mode / Clocking) (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'DSP Audio Core Execution with ADAU1452 SigmaDSP / FreeDSP (L2)', level: 'L2 emulado', status: 'pending_binary' },
    { capability: 'WebSerial Hardware-in-the-Loop Real-Time I2C Tuning & Audio Stream (L3)', level: 'L3 HIL', status: 'ready_for_serial' }
  ]
};

export const createCs42448BoardInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  // Generate pin coordinates along the bottom edge (28-pin single row header)
  const busPins = CS42448_BUS_PINS.map((p, idx) => {
    // 28 pins distributed along the bottom edge: x from -3.4 to +3.4, z = +3.3
    const x = -3.4 + idx * (6.8 / 27);
    const z = 3.3;
    return {
      id: `${id}-bus-pin-${p.pinNumber}`,
      name: `P${p.pinNumber}: ${p.name} (${p.description})`,
      position: [x, 0.25, z] as [number, number, number],
      voltage: p.voltage,
      type: p.signalType === 'power' ? 'power' : p.signalType === 'gnd' ? 'gnd' : 'gpio'
    };
  });

  // 10-pin Master Control IDC Box Header (x = -2.3, z = 1.6)
  const idcPins = [
    { pin: 1, name: 'SDA (I2C Data)', type: 'gpio', voltage: 3.3 },
    { pin: 2, name: 'SCL (I2C Clock)', type: 'gpio', voltage: 3.3 },
    { pin: 3, name: 'RST (Active Low)', type: 'gpio', voltage: 3.3 },
    { pin: 4, name: 'MCLK_IN', type: 'gpio', voltage: 3.3 },
    { pin: 5, name: 'GND', type: 'gnd', voltage: 0 },
    { pin: 6, name: '+3.3V', type: 'power', voltage: 3.3 },
    { pin: 7, name: 'MUTEC', type: 'gpio', voltage: 3.3 },
    { pin: 8, name: 'INT / ERR', type: 'gpio', voltage: 3.3 },
    { pin: 9, name: 'GND', type: 'gnd', voltage: 0 },
    { pin: 10, name: '+5V_IN', type: 'power', voltage: 5.0 }
  ].map((p, idx) => {
    const col = Math.floor(idx / 2);
    const row = idx % 2;
    const x = -2.8 + col * 0.25;
    const z = 1.4 + row * 0.25;
    return {
      id: `${id}-idc-pin-${p.pin}`,
      name: `IDC.${p.pin}: ${p.name}`,
      position: [x, 0.45, z] as [number, number, number],
      voltage: p.voltage,
      type: p.type
    };
  });

  return {
    id,
    type: 'cs42448_audio_codec',
    position,
    pins: [...busPins, ...idcPins],
    metadata: {
      name: 'CS42448 6-In/8-Out 192kHz Multi-Channel CODEC Board',
      price: 16.50,
      description: 'Placa de decodificación y adquisición de audio multicanal de 192kHz/24-Bit con 6 entradas analógicas (3x jacks rosa TRS) y 8 salidas analógicas (4x jacks verde TRS), interfaz I2S/TDM e I2C.',
      variantId: CS42448_BOARD_VARIANT_ID
    }
  };
};
