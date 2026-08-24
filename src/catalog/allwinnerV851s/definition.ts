import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number; // 3.3V, 1.8V, 0.9V core
  type: 'power' | 'gnd' | 'gpio' | 'analog' | 'special';
  supportedMux: string[];
}

export const ALLWINNER_V851S_VARIANT_ID = 'allwinner.v85x.v851s.qfn88_rev_a';

export const ALLWINNER_V851S_EVIDENCE_SOURCES = [
  {
    id: 'allwinner_v851s_ds',
    title: 'Allwinner V851s Datasheet & Technical Reference Manual (TRM)',
    url: 'https://www.allwinnertech.com',
    sourceType: 'datasheet' as const,
    claims: [
      'CPU: Single ARM Cortex-A7 32-bit @ 900MHz-1.0GHz (32KB L1 I-cache, 32KB L1 D-cache, 128KB L2 cache)',
      'RISC-V Co-processor: XuanTie E907 32-bit RV32IMAFCP core @ 600MHz for real-time RTOS tasks',
      'NPU: Allwinner AI NPU with 0.5 TOPS computing power (supports INT8/INT16 models)',
      'Memory: 64MB DDR2 System-in-Package (SiP)',
      'ISP & Codec: Allwinner HawkView 6.0 ISP (5M@25fps), H.264/H.265 video encoder',
      'Package: QFN-88 with Exposed Thermal Pad (EPAD) (9.0mm x 9.0mm, 0.35mm pitch)'
    ]
  },
  {
    id: 'aliexpress_listing_audit',
    title: 'AliExpress Listing Audit & Discrepancy Note',
    url: 'https://aliexpress.com',
    sourceType: 'listing' as const,
    claims: [
      'Discrepancy 1: Listing title says "QFN-44", reality is QFN-88 (88 perimeter leads + bottom ground EPAD)',
      'Discrepancy 2: Listing claims "5.0T NPU", reality is 0.5 TOPS (commercial 10x marketing inflation)',
      'Verification: Marking "Allwinner V851S N6084BA" confirms genuine V851s silicon'
    ]
  }
];

// Key Pin signals mapped across the 4 sides of the QFN-88 package (22 pins per side)
export const ALLWINNER_V851S_KEY_PINS: PinSignal[] = [
  // Side 1 (Bottom, Pins 1-22): Power, Core, Reset, MIPI CSI
  { pinNumber: 1, name: 'VDD_CORE_1', defaultNet: '0V9_CORE', voltage: 0.9, type: 'power', supportedMux: ['VDD_CORE'] },
  { pinNumber: 2, name: 'GND_1', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 3, name: 'RESETN', defaultNet: 'RESET_N', voltage: 3.3, type: 'special', supportedMux: ['RESETN'] },
  { pinNumber: 4, name: 'MIPI_CLKP', defaultNet: 'CSI_CLK_P', voltage: 1.2, type: 'analog', supportedMux: ['MIPI_CLKP'] },
  { pinNumber: 5, name: 'MIPI_CLKN', defaultNet: 'CSI_CLK_N', voltage: 1.2, type: 'analog', supportedMux: ['MIPI_CLKN'] },
  { pinNumber: 6, name: 'MIPI_D0P', defaultNet: 'CSI_D0_P', voltage: 1.2, type: 'analog', supportedMux: ['MIPI_D0P'] },
  { pinNumber: 7, name: 'MIPI_D0N', defaultNet: 'CSI_D0_N', voltage: 1.2, type: 'analog', supportedMux: ['MIPI_D0N'] },
  { pinNumber: 8, name: 'MIPI_D1P', defaultNet: 'CSI_D1_P', voltage: 1.2, type: 'analog', supportedMux: ['MIPI_D1P'] },
  { pinNumber: 9, name: 'MIPI_D1N', defaultNet: 'CSI_D1_N', voltage: 1.2, type: 'analog', supportedMux: ['MIPI_D1N'] },
  { pinNumber: 10, name: 'VCC_IO_1', defaultNet: '3V3_IO', voltage: 3.3, type: 'power', supportedMux: ['VCC_IO'] },
  { pinNumber: 11, name: 'PE0', defaultNet: 'CSI_MCLK', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_MCLK', 'PWM0', 'PE0'] },
  { pinNumber: 12, name: 'PE1', defaultNet: 'TWI0_SCK', voltage: 3.3, type: 'gpio', supportedMux: ['TWI0_SCK', 'PE1'] },
  { pinNumber: 13, name: 'PE2', defaultNet: 'TWI0_SDA', voltage: 3.3, type: 'gpio', supportedMux: ['TWI0_SDA', 'PE2'] },
  { pinNumber: 14, name: 'PE3', defaultNet: 'CSI_PCLK', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_PCLK', 'PE3'] },
  { pinNumber: 15, name: 'PE4', defaultNet: 'CSI_HSYNC', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_HSYNC', 'PE4'] },
  { pinNumber: 16, name: 'PE5', defaultNet: 'CSI_VSYNC', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_VSYNC', 'PE5'] },
  { pinNumber: 17, name: 'PE6', defaultNet: 'CSI_D0', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_D0', 'PE6'] },
  { pinNumber: 18, name: 'PE7', defaultNet: 'CSI_D1', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_D1', 'PE7'] },
  { pinNumber: 19, name: 'PE8', defaultNet: 'CSI_D2', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_D2', 'PE8'] },
  { pinNumber: 20, name: 'PE9', defaultNet: 'CSI_D3', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_D3', 'PE9'] },
  { pinNumber: 21, name: 'PE10', defaultNet: 'CSI_D4', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_D4', 'PE10'] },
  { pinNumber: 22, name: 'PE11', defaultNet: 'CSI_D5', voltage: 3.3, type: 'gpio', supportedMux: ['CSI_D5', 'PE11'] },

  // Side 2 (Right, Pins 23-44): High Speed SDIO, SPI, EMAC Ethernet
  { pinNumber: 23, name: 'VCC_DRAM', defaultNet: '1V8_DRAM', voltage: 1.8, type: 'power', supportedMux: ['VCC_DRAM'] },
  { pinNumber: 24, name: 'PH0', defaultNet: 'UART0_TX', voltage: 3.3, type: 'gpio', supportedMux: ['UART0_TX', 'PWM1', 'PH0'] },
  { pinNumber: 25, name: 'PH1', defaultNet: 'UART0_RX', voltage: 3.3, type: 'gpio', supportedMux: ['UART0_RX', 'PWM2', 'PH1'] },
  { pinNumber: 26, name: 'PH2', defaultNet: 'UART2_TX', voltage: 3.3, type: 'gpio', supportedMux: ['UART2_TX', 'SPI1_CS', 'PH2'] },
  { pinNumber: 27, name: 'PH3', defaultNet: 'UART2_RX', voltage: 3.3, type: 'gpio', supportedMux: ['UART2_RX', 'SPI1_CLK', 'PH3'] },
  { pinNumber: 28, name: 'PH4', defaultNet: 'SPI1_MOSI', voltage: 3.3, type: 'gpio', supportedMux: ['SPI1_MOSI', 'PH4'] },
  { pinNumber: 29, name: 'PH5', defaultNet: 'SPI1_MISO', voltage: 3.3, type: 'gpio', supportedMux: ['SPI1_MISO', 'PH5'] },
  { pinNumber: 30, name: 'GND_2', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 31, name: 'PH9', defaultNet: 'EMAC_TXD0', voltage: 3.3, type: 'gpio', supportedMux: ['EMAC_TXD0', 'PH9'] },
  { pinNumber: 32, name: 'PH10', defaultNet: 'EMAC_TXD1', voltage: 3.3, type: 'gpio', supportedMux: ['EMAC_TXD1', 'PH10'] },
  { pinNumber: 33, name: 'PH11', defaultNet: 'EMAC_TXEN', voltage: 3.3, type: 'gpio', supportedMux: ['EMAC_TXEN', 'PH11'] },
  { pinNumber: 34, name: 'PH12', defaultNet: 'EMAC_RXD0', voltage: 3.3, type: 'gpio', supportedMux: ['EMAC_RXD0', 'PH12'] },
  { pinNumber: 35, name: 'PH13', defaultNet: 'EMAC_RXD1', voltage: 3.3, type: 'gpio', supportedMux: ['EMAC_RXD1', 'PH13'] },
  { pinNumber: 36, name: 'PH14', defaultNet: 'EMAC_RXER', voltage: 3.3, type: 'gpio', supportedMux: ['EMAC_RXER', 'PH14'] },
  { pinNumber: 37, name: 'PH15', defaultNet: 'EMAC_CLK', voltage: 3.3, type: 'gpio', supportedMux: ['EMAC_CLK', 'PH15'] },
  { pinNumber: 38, name: 'VCC_IO_2', defaultNet: '3V3_IO', voltage: 3.3, type: 'power', supportedMux: ['VCC_IO'] },
  { pinNumber: 39, name: 'PF0', defaultNet: 'SDC0_D1', voltage: 3.3, type: 'gpio', supportedMux: ['SDC0_D1', 'JTAG_MS', 'PF0'] },
  { pinNumber: 40, name: 'PF1', defaultNet: 'SDC0_D0', voltage: 3.3, type: 'gpio', supportedMux: ['SDC0_D0', 'JTAG_DI', 'PF1'] },
  { pinNumber: 41, name: 'PF2', defaultNet: 'SDC0_CLK', voltage: 3.3, type: 'gpio', supportedMux: ['SDC0_CLK', 'JTAG_DO', 'PF2'] },
  { pinNumber: 42, name: 'PF3', defaultNet: 'SDC0_CMD', voltage: 3.3, type: 'gpio', supportedMux: ['SDC0_CMD', 'JTAG_CK', 'PF3'] },
  { pinNumber: 43, name: 'PF4', defaultNet: 'SDC0_D3', voltage: 3.3, type: 'gpio', supportedMux: ['SDC0_D3', 'PWM3', 'PF4'] },
  { pinNumber: 44, name: 'PF5', defaultNet: 'SDC0_D2', voltage: 3.3, type: 'gpio', supportedMux: ['SDC0_D2', 'PWM4', 'PF5'] },

  // Side 3 (Top, Pins 45-66): USB, Crystal 24MHz, RTC, Audio Codec
  { pinNumber: 45, name: 'USB_DM', defaultNet: 'USB_DM', voltage: 3.3, type: 'analog', supportedMux: ['USB_DM'] },
  { pinNumber: 46, name: 'USB_DP', defaultNet: 'USB_DP', voltage: 3.3, type: 'analog', supportedMux: ['USB_DP'] },
  { pinNumber: 47, name: 'VCC_USB', defaultNet: '3V3_USB', voltage: 3.3, type: 'power', supportedMux: ['VCC_USB'] },
  { pinNumber: 48, name: 'HOSCI', defaultNet: 'OSC_24M_IN', voltage: 1.8, type: 'analog', supportedMux: ['HOSCI'] },
  { pinNumber: 49, name: 'HOSCO', defaultNet: 'OSC_24M_OUT', voltage: 1.8, type: 'analog', supportedMux: ['HOSCO'] },
  { pinNumber: 50, name: 'GND_3', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 51, name: 'VCC_RTC', defaultNet: '1V8_RTC', voltage: 1.8, type: 'power', supportedMux: ['VCC_RTC'] },
  { pinNumber: 52, name: 'LINEOUTP', defaultNet: 'AUDIO_OUT_P', voltage: 1.8, type: 'analog', supportedMux: ['LINEOUTP'] },
  { pinNumber: 53, name: 'LINEOUTN', defaultNet: 'AUDIO_OUT_N', voltage: 1.8, type: 'analog', supportedMux: ['LINEOUTN'] },
  { pinNumber: 54, name: 'MIC1P', defaultNet: 'MIC_IN_P', voltage: 1.8, type: 'analog', supportedMux: ['MIC1P'] },
  { pinNumber: 55, name: 'MIC1N', defaultNet: 'MIC_IN_N', voltage: 1.8, type: 'analog', supportedMux: ['MIC1N'] },
  { pinNumber: 56, name: 'VCC_AUDIO', defaultNet: '3V3_AUDIO', voltage: 3.3, type: 'power', supportedMux: ['VCC_AUDIO'] },
  { pinNumber: 57, name: 'PA0', defaultNet: 'PWM7', voltage: 3.3, type: 'gpio', supportedMux: ['PWM7', 'UART1_TX', 'PA0'] },
  { pinNumber: 58, name: 'PA1', defaultNet: 'PWM8', voltage: 3.3, type: 'gpio', supportedMux: ['PWM8', 'UART1_RX', 'PA1'] },
  { pinNumber: 59, name: 'PA2', defaultNet: 'TWI1_SCK', voltage: 3.3, type: 'gpio', supportedMux: ['TWI1_SCK', 'PA2'] },
  { pinNumber: 60, name: 'PA3', defaultNet: 'TWI1_SDA', voltage: 3.3, type: 'gpio', supportedMux: ['TWI1_SDA', 'PA3'] },
  { pinNumber: 61, name: 'PA4', defaultNet: 'SPI0_CS', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_CS', 'PA4'] },
  { pinNumber: 62, name: 'PA5', defaultNet: 'SPI0_CLK', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_CLK', 'PA5'] },
  { pinNumber: 63, name: 'PA6', defaultNet: 'SPI0_MOSI', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_MOSI', 'PA6'] },
  { pinNumber: 64, name: 'PA7', defaultNet: 'SPI0_MISO', voltage: 3.3, type: 'gpio', supportedMux: ['SPI0_MISO', 'PA7'] },
  { pinNumber: 65, name: 'PA8', defaultNet: 'I2S0_BCLK', voltage: 3.3, type: 'gpio', supportedMux: ['I2S0_BCLK', 'PA8'] },
  { pinNumber: 66, name: 'PA9', defaultNet: 'I2S0_LRCK', voltage: 3.3, type: 'gpio', supportedMux: ['I2S0_LRCK', 'PA9'] },

  // Side 4 (Left, Pins 67-88): RGB/LVDS Display, ADC, Core Power
  { pinNumber: 67, name: 'PD0', defaultNet: 'LCD_D2', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D2', 'LVDS0_V0P', 'PD0'] },
  { pinNumber: 68, name: 'PD1', defaultNet: 'LCD_D3', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D3', 'LVDS0_V0N', 'PD1'] },
  { pinNumber: 69, name: 'PD2', defaultNet: 'LCD_D4', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D4', 'LVDS0_V1P', 'PD2'] },
  { pinNumber: 70, name: 'PD3', defaultNet: 'LCD_D5', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D5', 'LVDS0_V1N', 'PD3'] },
  { pinNumber: 71, name: 'PD4', defaultNet: 'LCD_D6', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D6', 'LVDS0_V2P', 'PD4'] },
  { pinNumber: 72, name: 'PD5', defaultNet: 'LCD_D7', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D7', 'LVDS0_V2N', 'PD5'] },
  { pinNumber: 73, name: 'PD6', defaultNet: 'LCD_D10', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D10', 'LVDS0_CKP', 'PD6'] },
  { pinNumber: 74, name: 'PD7', defaultNet: 'LCD_D11', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D11', 'LVDS0_CKN', 'PD7'] },
  { pinNumber: 75, name: 'PD8', defaultNet: 'LCD_D12', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D12', 'LVDS0_V3P', 'PD8'] },
  { pinNumber: 76, name: 'PD9', defaultNet: 'LCD_D13', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_D13', 'LVDS0_V3N', 'PD9'] },
  { pinNumber: 77, name: 'PD18', defaultNet: 'LCD_CLK', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_CLK', 'PD18'] },
  { pinNumber: 78, name: 'PD19', defaultNet: 'LCD_DE', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_DE', 'PD19'] },
  { pinNumber: 79, name: 'PD20', defaultNet: 'LCD_HSYNC', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_HSYNC', 'PD20'] },
  { pinNumber: 80, name: 'PD21', defaultNet: 'LCD_VSYNC', voltage: 3.3, type: 'gpio', supportedMux: ['LCD_VSYNC', 'PD21'] },
  { pinNumber: 81, name: 'GPADC0', defaultNet: 'KEY_ADC0', voltage: 1.8, type: 'analog', supportedMux: ['GPADC0'] },
  { pinNumber: 82, name: 'GPADC1', defaultNet: 'KEY_ADC1', voltage: 1.8, type: 'analog', supportedMux: ['GPADC1'] },
  { pinNumber: 83, name: 'VCC_IO_3', defaultNet: '3V3_IO', voltage: 3.3, type: 'power', supportedMux: ['VCC_IO'] },
  { pinNumber: 84, name: 'GND_4', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 85, name: 'VDD_CORE_2', defaultNet: '0V9_CORE', voltage: 0.9, type: 'power', supportedMux: ['VDD_CORE'] },
  { pinNumber: 86, name: 'VDD_CORE_3', defaultNet: '0V9_CORE', voltage: 0.9, type: 'power', supportedMux: ['VDD_CORE'] },
  { pinNumber: 87, name: 'VCC_DRAM_2', defaultNet: '1V8_DRAM', voltage: 1.8, type: 'power', supportedMux: ['VCC_DRAM'] },
  { pinNumber: 88, name: 'GND_5', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] }
];

export const allwinnerV851sDefinition = {
  id: 'allwinner-v851s',
  variantId: ALLWINNER_V851S_VARIANT_ID,
  name: 'Allwinner V851s AI Vision SoC',
  category: 'ic',
  manufacturer: 'Allwinner Technology (珠海全志科技)',
  sku: 'V851S-N6084BA-QFN88',
  dimensions: {
    lengthMm: 9.0,
    widthMm: 9.0,
    heightMm: 0.85,
    pinPitchMm: 0.35,
    pinCount: 88
  },
  power: {
    coreVoltage: 0.9,
    dramVoltage: 1.8,
    ioVoltage: 3.3,
    typicalPowerMw: 380,
    maxPowerMw: 850
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'V851S',
    package: 'QFN-88 (9x9mm, 0.35mm pitch) with EPAD',
    estimatedPriceUsd: 8.50,
    evidenceSourceIds: ['allwinner_v851s_ds', 'aliexpress_listing_audit']
  },
  fidelityMatrix: [
    { capability: 'QFN-88 Geometry & Pinout Topology (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'Tina Linux 5.4 + E907 RISC-V AMP Firmware (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'HawkView 6.0 ISP & NPU 0.5T Pipeline (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'ARM Cortex-A7 QEMU Dual-Core Emulation (L2)', level: 'L2 emulado', status: 'pending_qemu' },
    { capability: 'Hardware-in-the-Loop FEL USB Flashing (L3)', level: 'L3 HIL', status: 'ready_for_fel' }
  ]
};

export const createAllwinnerV851sInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  // 9mm x 9mm chip scaled to 0.9 x 0.9 units (or DIP/SMD breakout footprint)
  const chipSize = 1.8;
  const half = chipSize / 2;
  const pinsPerSide = 22;

  const pins = ALLWINNER_V851S_KEY_PINS.map(p => {
    let x = 0;
    let z = 0;
    const num = p.pinNumber;

    if (num >= 1 && num <= 22) {
      // Bottom Side (+Z)
      const idx = num - 1;
      x = -half + (idx / (pinsPerSide - 1)) * chipSize;
      z = half;
    } else if (num >= 23 && num <= 44) {
      // Right Side (+X)
      const idx = num - 23;
      x = half;
      z = half - (idx / (pinsPerSide - 1)) * chipSize;
    } else if (num >= 45 && num <= 66) {
      // Top Side (-Z)
      const idx = num - 45;
      x = half - (idx / (pinsPerSide - 1)) * chipSize;
      z = -half;
    } else {
      // Left Side (-X)
      const idx = num - 67;
      x = -half;
      z = -half + (idx / (pinsPerSide - 1)) * chipSize;
    }

    return {
      id: `${id}-pin-${p.pinNumber}`,
      name: `${p.pinNumber}: ${p.name}`,
      position: [x, 0.05, z] as [number, number, number],
      voltage: p.voltage,
      type: p.type
    };
  });

  return {
    id,
    type: 'allwinner_v851s',
    position,
    pins,
    metadata: {
      name: 'Allwinner V851s AI SoC',
      price: 8.50,
      description: 'SoC de visión AI: Cortex-A7 @ 1GHz + XuanTie E907 RISC-V + NPU 0.5T + 64MB DDR2 SiP en QFN-88.',
      variantId: ALLWINNER_V851S_VARIANT_ID
    }
  };
};
