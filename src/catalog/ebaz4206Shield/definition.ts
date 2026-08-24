import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  fpgaPin: string;
  voltage: number;
  type: 'power' | 'gnd' | 'gpio' | 'tmds' | 'uart' | 'special';
  description: string;
}

export const EBAZ4206_SHIELD_VARIANT_ID = 'ebaz4206.zynq7000.expansion_shield.rev_v1';

export const EBAZ4206_SHIELD_EVIDENCE_SOURCES = [
  {
    id: 'ebaz4206_expansion_board_schematic',
    title: 'EBAZ4206 Zynq-7000 Baseboard / Peripheral Expansion Shield Schematic',
    url: 'https://github.com/ebaz4206/expansion-board',
    sourceType: 'schematic' as const,
    claims: [
      'Dimensions: 100mm x 40mm (10cm x 4cm) compact form factor with 3x 2x10P header docks (H1, H2, H3) matching EBAZ4206 DATA1/DATA2/DATA3 ports',
      'Video Output: HDMI Type-A Female port driven directly by Zynq PL Bank 35 TMDS pairs with 49.9Ω pull-ups to 3.3V (CLK: F19/F20, D0: D19/D20, D1: C20/B20, D2: B19/A20)',
      'Display: 1.3-inch IPS Color LCD Screen (240x240 ST7789 SPI Controller) wired to PL IOs',
      'USB Interface: USB Type-C connector with WCH CH340C USB-to-UART bridge connected to Zynq UART pins H16 (RXD) / H17 (TXD) + 5V system power input',
      'Power Regulation: AMS1117-3.3 / HK1117C-3.3 Linear Regulator generating 3.3V rail from 5V USB/Header input with Power LED',
      'User Inputs: 5x Tactile pushbuttons arranged in 5-way D-Pad layout: K1 (T19), K2 (P19), K3 (U20), K4 (U19), K5 (V20)',
      'User Outputs: 3x Active-Low Blue/Green SMD LEDs: LED1 (E19), LED2 (K17), LED3 (H18) + 1x Electromagnetic Buzzer (D18)',
      'Expansion Header: 1x 2x10P Male Pin Header H4 for external breadboard / logic analyzer probing'
    ]
  }
];

export const EBAZ4206_SHIELD_H1_PINS: PinSignal[] = [
  { pinNumber: 1, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'System Ground' },
  { pinNumber: 2, name: '5V', fpgaPin: 'VCC_5V', voltage: 5.0, type: 'power', description: '5V Main Power' },
  { pinNumber: 3, name: 'A20', fpgaPin: 'A20 (IO_L2N_T0_AD8N_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Data2-' },
  { pinNumber: 4, name: 'H16', fpgaPin: 'H16 (IO_L13P_T2_MRCC_35)', voltage: 3.3, type: 'uart', description: 'CH340C UART RXD' },
  { pinNumber: 5, name: 'B19', fpgaPin: 'B19 (IO_L2P_T0_AD8P_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Data2+' },
  { pinNumber: 6, name: 'B20', fpgaPin: 'B20 (IO_L1N_T0_AD0N_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Data1-' },
  { pinNumber: 7, name: 'C20', fpgaPin: 'C20 (IO_L1P_T0_AD0P_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Data1+' },
  { pinNumber: 8, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'System Ground' },
  { pinNumber: 9, name: 'H17', fpgaPin: 'H17 (IO_L13N_T2_MRCC_35)', voltage: 3.3, type: 'uart', description: 'CH340C UART TXD' },
  { pinNumber: 10, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'System Ground' },
  { pinNumber: 11, name: 'D20', fpgaPin: 'D20 (IO_L4N_T0_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Data0-' },
  { pinNumber: 12, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'System Ground' },
  { pinNumber: 13, name: 'H18', fpgaPin: 'H18 (IO_L14N_T2_AD4N_SRCC_35)', voltage: 3.3, type: 'gpio', description: 'LED3 Active-Low' },
  { pinNumber: 14, name: 'D18', fpgaPin: 'D18 (IO_L3N_T0_DQS_AD1N_35)', voltage: 3.3, type: 'gpio', description: 'Buzzer Control PWM' },
  { pinNumber: 15, name: 'F20', fpgaPin: 'F20 (IO_L15N_T2_DQS_AD12N_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Clock-' },
  { pinNumber: 16, name: 'D19', fpgaPin: 'D19 (IO_L4P_T0_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Data0+' },
  { pinNumber: 17, name: 'F19', fpgaPin: 'F19 (IO_L15P_T2_DQS_AD12P_35)', voltage: 3.3, type: 'tmds', description: 'HDMI TMDS Clock+' },
  { pinNumber: 18, name: 'E19', fpgaPin: 'E19 (IO_L5N_T0_AD9N_35)', voltage: 3.3, type: 'gpio', description: 'LED1 Active-Low' },
  { pinNumber: 19, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'System Ground' },
  { pinNumber: 20, name: 'K17', fpgaPin: 'K17 (IO_L12P_T1_MRCC_35)', voltage: 3.3, type: 'gpio', description: 'LED2 Active-Low' }
];

export const EBAZ4206_SHIELD_BUTTONS = [
  { id: 'K1', name: 'Key 1 (Right)', pin: 'T19', activeLevel: 'LOW' },
  { id: 'K2', name: 'Key 2 (Down)', pin: 'P19', activeLevel: 'LOW' },
  { id: 'K3', name: 'Key 3 (Center/OK)', pin: 'U20', activeLevel: 'LOW' },
  { id: 'K4', name: 'Key 4 (Left)', pin: 'U19', activeLevel: 'LOW' },
  { id: 'K5', name: 'Key 5 (Up)', pin: 'V20', activeLevel: 'LOW' }
];

export const ebaz4206ShieldDefinition = {
  id: 'ebaz4206-expansion-shield',
  variantId: EBAZ4206_SHIELD_VARIANT_ID,
  name: 'EBAZ4206 FPGA Expansion Shield (HDMI, IPS LCD, USB-UART, 5-Keys, Buzzer)',
  category: 'fpga_expansion',
  manufacturer: 'OpenSource / Mining Hardware Mod Community',
  sku: 'EBAZ-EXP-SHIELD-V1',
  dimensions: {
    lengthMm: 100.0,
    widthMm: 40.0,
    heightMm: 12.0,
    pinPitchMm: 2.54,
    pinCount: 60 // 3x 20P female docks + 20P male header
  },
  power: {
    inputVoltageRange: [4.75, 5.25],
    operatingVoltage: 3.3,
    typicalCurrentMa: 180,
    maxCurrentMa: 650
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'EBAZ4206-SHIELD',
    package: '100x40mm FR4 Dual-Layer PCB',
    estimatedPriceUsd: 14.80,
    evidenceSourceIds: ['ebaz4206_expansion_board_schematic']
  },
  fidelityMatrix: [
    { capability: '100x40mm PCB Form Factor & H1/H2/H3 20P Header Alignment (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'HDMI Type-A Direct TMDS Video Engine (720p/1080p DVO test patterns) (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: '1.3-inch IPS Color LCD (240x240 ST7789 Framebuffer simulator) (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'CH340C USB Type-C Virtual Terminal & 115200 Baud Console (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: '5-Way Tactile Keys (T19, P19, U20, U19, V20) & Tri-LED Indicator + Buzzer (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Verilog / VHDL Framebuffer IP Core Bitstream Execution (L2)', level: 'L2 emulado', status: 'pending_binary' },
    { capability: 'Hardware-in-the-Loop WebSerial USB UART Bridge (L3)', level: 'L3 HIL', status: 'ready_for_serial' }
  ]
};

export const createEbaz4206ShieldInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  // Generate Pin Defs for H1, H2, H3 and H4
  const pins = [
    // H1 Connector (Left 20-Pin Female Header Dock, along top edge)
    ...EBAZ4206_SHIELD_H1_PINS.map((p, idx) => {
      const col = Math.floor(idx / 2);
      const row = idx % 2;
      const x = -3.8 + col * 0.254 * 2.2;
      const z = -1.6 + row * 0.254 * 2.0;
      return {
        id: `${id}-h1-pin-${p.pinNumber}`,
        name: `H1.${p.pinNumber}: ${p.name} (${p.fpgaPin})`,
        position: [x, 0.35, z] as [number, number, number],
        voltage: p.voltage,
        type: p.type
      };
    }),

    // H4 Expansion Header (2x10 male pin header on bottom left)
    ...Array.from({ length: 20 }, (_, idx) => {
      const pinNum = idx + 1;
      const col = Math.floor(idx / 2);
      const row = idx % 2;
      const x = -3.6 + col * 0.254 * 2.2;
      const z = 1.4 + row * 0.254 * 2.0;
      return {
        id: `${id}-h4-pin-${pinNum}`,
        name: `H4.${pinNum} (Ext Header)`,
        position: [x, 0.45, z] as [number, number, number],
        voltage: 3.3,
        type: 'gpio'
      };
    })
  ];

  return {
    id,
    type: 'ebaz4206_shield',
    position,
    pins,
    metadata: {
      name: 'EBAZ4206 FPGA Expansion Shield',
      price: 14.80,
      description: 'Shield de expansión para placa Zynq-7000 EBAZ4206 con puerto HDMI Type-A, pantalla IPS Color 1.3", USB Type-C con CH340C, 5 teclas táctiles, 3 LEDs de usuario y buzzer piezo.',
      variantId: EBAZ4206_SHIELD_VARIANT_ID
    }
  };
};
