import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number; // in Volts, e.g., 3.3 or 5.0
  type: 'power' | 'gnd' | 'gpio' | 'adc' | 'nc';
  supportedMux: string[];
}

export interface LuckfoxEvidenceSource {
  id: string;
  title: string;
  url: string;
  sourceType: 'official_wiki' | 'datasheet' | 'schematic' | 'listing';
  claims: string[];
}

export const LUCKLFOX_PICO_PLUS_VARIANT_ID = 'luckfox.rv1103.pico_plus.rev_v1';

export const LUCKFOX_EVIDENCE_SOURCES: LuckfoxEvidenceSource[] = [
  {
    id: 'luckfox_wiki_plus',
    title: 'Luckfox Pico Plus Official Wiki & Pinout',
    url: 'https://wiki.luckfox.com/Luckfox-Pico/Luckfox-Pico-Plus',
    sourceType: 'official_wiki',
    claims: [
      'SoC: Rockchip RV1103 Cortex-A7 1.2GHz + RISC-V + 0.5TOPS NPU + 64MB DDR2',
      'Flash: 128MB SLC NAND Flash (W25N01KV)',
      'Dimensions: 72.00mm x 21.00mm, 2.54mm pin pitch, 17.78mm row spacing',
      'Ethernet: 100M RJ45 Port on-board',
      'Camera: MIPI CSI 2-lane connector (0.5mm FPC)',
      'USB: Type-C for power and USB 2.0 Host/Device'
    ]
  },
  {
    id: 'rockchip_rv1103_ds',
    title: 'Rockchip RV1103 Datasheet',
    url: 'https://www.rock-chips.com',
    sourceType: 'datasheet',
    claims: [
      'IO Voltage: 3.3V LVCMOS for GPIOs',
      'ADC: 2x 10-bit SARADC channels (0 - 1.8V / 3.3V reference)',
      'Core Power: 5V DC via VBUS / VSYS, internal buck to 3.3V, 1.8V, 0.9V'
    ]
  }
];

export const LUCKFOX_PICO_PLUS_PINS: PinSignal[] = [
  // Left Header: Pins 1 to 20
  { pinNumber: 1, name: 'GPIO1_B2_d', defaultNet: 'UART2_TX_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART2_TX_M1', 'GPIO1_B2'] },
  { pinNumber: 2, name: 'GPIO1_B3_u', defaultNet: 'UART2_RX_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART2_RX_M1', 'GPIO1_B3'] },
  { pinNumber: 3, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 4, name: 'GPIO1_C7_d', defaultNet: 'UART4_CTS_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART4_CTS_M1', 'PWM11_IR_M1', 'GPIO1_C7'] },
  { pinNumber: 5, name: 'GPIO1_C6_d', defaultNet: 'UART4_RTS_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART4_RTS_M1', 'PWM10_M1', 'GPIO1_C6'] },
  { pinNumber: 6, name: 'GPIO1_C5_d', defaultNet: 'UART4_TX_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART4_TX_M1', 'PWM9_M1', 'GPIO1_C5'] },
  { pinNumber: 7, name: 'GPIO1_C4_d', defaultNet: 'UART4_RX_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART4_RX_M1', 'PWM8_M1', 'GPIO1_C4'] },
  { pinNumber: 8, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 9, name: 'GPIO1_D2_d', defaultNet: 'I2C3_SDA_M1', voltage: 3.3, type: 'gpio', supportedMux: ['I2C3_SDA_M1', 'SPI0_CS1_M0', 'PWM0_M1', 'GPIO1_D2'] },
  { pinNumber: 10, name: 'GPIO1_D3_d', defaultNet: 'I2C3_SCL_M1', voltage: 3.3, type: 'gpio', supportedMux: ['I2C3_SCL_M1', 'PWM11_IR_M2', 'GPIO1_D3'] },
  { pinNumber: 11, name: 'GPIO1_A2_d', defaultNet: 'GPIO1_A2', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO1_A2', 'PWM0_M2'] },
  { pinNumber: 12, name: 'GPIO1_C0_d', defaultNet: 'SPI0_CS0_M0', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_CS0_M0', 'PWM2_M2', 'GPIO1_C0'] },
  { pinNumber: 13, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 14, name: 'GPIO1_C1_d', defaultNet: 'SPI0_CLK_M0', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_CLK_M0', 'PWM4_M2', 'GPIO1_C1'] },
  { pinNumber: 15, name: 'GPIO1_C2_d', defaultNet: 'SPI0_MOSI_M0', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_MOSI_M0', 'PWM5_M2', 'GPIO1_C2'] },
  { pinNumber: 16, name: 'GPIO1_C3_d', defaultNet: 'SPI0_MISO_M0', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_MISO_M0', 'PWM6_M2', 'GPIO1_C3'] },
  { pinNumber: 17, name: 'GPIO0_A4_d', defaultNet: 'PWM1_M0', voltage: 3.3, type: 'gpio', supportedMux: ['PWM1_M0', 'GPIO0_A4'] },
  { pinNumber: 18, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 19, name: 'GPIO1_D0_d', defaultNet: 'UART3_TX_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART3_TX_M1', 'PWM3_IR_M2', 'GPIO1_D0'] },
  { pinNumber: 20, name: 'GPIO1_D1_d', defaultNet: 'UART3_RX_M1', voltage: 3.3, type: 'gpio', supportedMux: ['UART3_RX_M1', 'PWM10_M2', 'GPIO1_D1'] },

  // Right Header: Pins 21 to 40 (from bottom to top)
  { pinNumber: 21, name: 'GPIO4_B1_d', defaultNet: 'FSPI_CLK', voltage: 3.3, type: 'gpio', supportedMux: ['FSPI_CLK', 'GPIO4_B1'] },
  { pinNumber: 22, name: 'GPIO4_B0_d', defaultNet: 'FSPI_CS', voltage: 3.3, type: 'gpio', supportedMux: ['FSPI_CS', 'GPIO4_B0'] },
  { pinNumber: 23, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 24, name: 'GPIO4_A6_d', defaultNet: 'FSPI_D3', voltage: 3.3, type: 'gpio', supportedMux: ['FSPI_D3', 'GPIO4_A6'] },
  { pinNumber: 25, name: 'GPIO4_A2_d', defaultNet: 'FSPI_D2', voltage: 3.3, type: 'gpio', supportedMux: ['FSPI_D2', 'GPIO4_A2'] },
  { pinNumber: 26, name: 'GPIO4_A3_d', defaultNet: 'FSPI_D1', voltage: 3.3, type: 'gpio', supportedMux: ['FSPI_D1', 'GPIO4_A3'] },
  { pinNumber: 27, name: 'GPIO4_A4_d', defaultNet: 'FSPI_D0', voltage: 3.3, type: 'gpio', supportedMux: ['FSPI_D0', 'GPIO4_A4'] },
  { pinNumber: 28, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 29, name: 'NC_29', defaultNet: 'NC', voltage: 0, type: 'nc', supportedMux: ['NC'] },
  { pinNumber: 30, name: 'NC_30', defaultNet: 'NC', voltage: 0, type: 'nc', supportedMux: ['NC'] },
  { pinNumber: 31, name: 'GPIO4_C0_z', defaultNet: 'SARADC_IN0', voltage: 1.8, type: 'adc', supportedMux: ['SARADC_IN0', 'GPIO4_C0'] },
  { pinNumber: 32, name: 'GPIO4_C1_z', defaultNet: 'SARADC_IN1', voltage: 1.8, type: 'adc', supportedMux: ['SARADC_IN1', 'GPIO4_C1'] },
  { pinNumber: 33, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 34, name: 'NC_34', defaultNet: 'NC', voltage: 0, type: 'nc', supportedMux: ['NC'] },
  { pinNumber: 35, name: 'NC_35', defaultNet: 'NC', voltage: 0, type: 'nc', supportedMux: ['NC'] },
  { pinNumber: 36, name: '3V3_OUT', defaultNet: '3V3', voltage: 3.3, type: 'power', supportedMux: ['3V3_OUT'] },
  { pinNumber: 37, name: '3V3_EN', defaultNet: '3V3_EN', voltage: 3.3, type: 'gpio', supportedMux: ['3V3_EN'] },
  { pinNumber: 38, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 39, name: 'VSYS', defaultNet: 'VSYS_5V', voltage: 5.0, type: 'power', supportedMux: ['VSYS'] },
  { pinNumber: 40, name: 'VBUS', defaultNet: 'VBUS_5V', voltage: 5.0, type: 'power', supportedMux: ['VBUS'] }
];

export const luckfoxPicoPlusDefinition = {
  id: 'luckfox-pico-plus',
  variantId: LUCKLFOX_PICO_PLUS_VARIANT_ID,
  name: 'Luckfox Pico Plus (RV1103)',
  category: 'sbc',
  manufacturer: 'Luckfox / Waveshare',
  sku: 'RV1103G-ETH-NAND',
  dimensions: {
    lengthMm: 72.0,
    widthMm: 21.0,
    heightMm: 14.5, // with Ethernet RJ45 jack
    pinPitchMm: 2.54,
    rowSpacingMm: 17.78
  },
  power: {
    inputVoltageRange: [4.5, 5.5],
    typicalCurrentMa: 160,
    maxCurrentMa: 500,
    logicLevelV: 3.3
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'LUCKFOX-PICO-PLUS-128M',
    matingHeader: '2.54mm Pitch 1x20 Male/Female Pin Headers (DIP-40 spaced 17.78mm)',
    estimatedPriceUsd: 18.00,
    evidenceSourceIds: ['luckfox_wiki_plus', 'rockchip_rv1103_ds']
  },
  fidelityMatrix: [
    { capability: 'Pinout & Electrical Rules (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'Linux Boot & Telemetry (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'NPU Inference Model / RTSP (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'ARM Cortex-A7 Execution (L2)', level: 'L2 emulado', status: 'pending_qemu' },
    { capability: 'Hardware-in-the-Loop WebSerial/ADB (L3)', level: 'L3 HIL', status: 'ready_for_bridge' }
  ]
};

export const createLuckfoxPicoPlusInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  return {
    id,
    type: 'luckfox_pico_plus',
    position,
    pins: LUCKFOX_PICO_PLUS_PINS.map(p => {
      // Calculate 3D relative positions for all 40 pins
      // Breadboard scale: 1 pin pitch = 0.254 units in 3D scene (or 0.25 cm)
      const isLeft = p.pinNumber <= 20;
      const indexInColumn = isLeft ? p.pinNumber - 1 : 40 - p.pinNumber; // 0 to 19
      
      const xOffset = isLeft ? -0.889 : 0.889; // 17.78mm / 2 = 8.89mm = ~0.889 3D units
      // 20 pins along length (72mm): center at 0
      const zOffset = (indexInColumn - 9.5) * 0.254;

      return {
        id: `${id}-pin-${p.pinNumber}`,
        name: `${p.pinNumber}: ${p.name}`,
        position: [xOffset, 0, zOffset],
        voltage: p.voltage,
        type: p.type
      };
    }),
    metadata: {
      name: 'Luckfox Pico Plus (RV1103)',
      price: 18.00,
      description: 'Placa micro Linux Rockchip RV1103 Cortex-A7 + NPU + RJ45 Ethernet + MIPI CSI.',
      variantId: LUCKLFOX_PICO_PLUS_VARIANT_ID
    }
  };
};
