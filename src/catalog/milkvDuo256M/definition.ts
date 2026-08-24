import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number; // 3.3V, 5.0V, GND
  type: 'power' | 'gnd' | 'gpio' | 'adc' | 'special';
  supportedMux: string[];
}

export const MILKV_DUO_256M_VARIANT_ID = 'milkv.sophgo.duo_256m.sg2002.rev_v1';

export const MILKV_DUO_256M_EVIDENCE_SOURCES = [
  {
    id: 'milkv_official_duo256m_wiki',
    title: 'Milk-V Duo 256M Official Documentation & Hardware Specification',
    url: 'https://milkv.io/duo-256m',
    sourceType: 'official_wiki' as const,
    claims: [
      'SoC: Sophgo SG2002 (Pin-to-pin compatible with CV1800B)',
      'Dual-Architecture Primary Core: Switchable between 64-bit RISC-V XuanTie C906 @ 1.0GHz OR 64-bit ARM Cortex-A53 @ 1.0GHz',
      'Secondary RTOS Core: 64-bit RISC-V XuanTie C906 @ 700MHz (FreeRTOS for fast boot/sensors)',
      'NPU / TPU Accelerator: 1.0 TOPS @ INT8 (Support for CV18XX TPU CVI-NN toolchain, YOLOv5/v8, MobileNet)',
      'Memory: 256MB SiP DDR3 SDRAM',
      'Storage: MicroSD Card slot + optional eMMC/SPI NAND footprint',
      'Camera Interface: 16-pin FPC MIPI CSI 2-lane (Supports up to 5MP image sensors)',
      'Networking: 10/100Mbps Ethernet PHY support (pins onboard)',
      'Form Factor: 51.0mm x 21.0mm DIP-40 (Raspberry Pi Pico pinout compatible)',
      'Operating System: Milk-V Buildroot Linux, Debian, FreeRTOS dual-OS AMP'
    ]
  },
  {
    id: 'sophgo_sg2002_datasheet',
    title: 'Sophgo SG2002 Technical Reference Manual (TRM)',
    url: 'https://github.com/sophgo/sophgo-doc',
    sourceType: 'datasheet' as const,
    claims: [
      'Core Boot Architecture: Bootloader dynamically vectors to either RV64 C906 or ARM64 A53 based on eFuse / boot config pin',
      'Audio & Video: 5M ISP with 3DNR, WDR, H.264/H.265 hardware video encoder @ 2K/30fps',
      'Peripherals: 2x I2C, 3x UART, 1x SPI, 4x PWM, 1x SDIO, 1x USB 2.0 OTG'
    ]
  }
];

export const MILKV_DUO_256M_PINS: PinSignal[] = [
  // Left Side (Pins 1 to 20)
  { pinNumber: 1, name: 'GP0', defaultNet: 'GPIO0 / UART0_TX', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO0', 'UART0_TX', 'PWM0', 'I2C0_SDA'] },
  { pinNumber: 2, name: 'GP1', defaultNet: 'GPIO1 / UART0_RX', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO1', 'UART0_RX', 'PWM1', 'I2C0_SCL'] },
  { pinNumber: 3, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 4, name: 'GP2', defaultNet: 'GPIO2 / I2C1_SDA', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO2', 'I2C1_SDA', 'PWM2', 'SPI1_CS'] },
  { pinNumber: 5, name: 'GP3', defaultNet: 'GPIO3 / I2C1_SCL', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO3', 'I2C1_SCL', 'PWM3', 'SPI1_SCK'] },
  { pinNumber: 6, name: 'GP4', defaultNet: 'GPIO4 / SPI1_MOSI', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO4', 'SPI1_MOSI', 'UART1_TX'] },
  { pinNumber: 7, name: 'GP5', defaultNet: 'GPIO5 / SPI1_MISO', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO5', 'SPI1_MISO', 'UART1_RX'] },
  { pinNumber: 8, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 9, name: 'GP6', defaultNet: 'GPIO6 / PWM4', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO6', 'PWM4', 'SDIO1_D0'] },
  { pinNumber: 10, name: 'GP7', defaultNet: 'GPIO7 / PWM5', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO7', 'PWM5', 'SDIO1_D1'] },
  { pinNumber: 11, name: 'GP8', defaultNet: 'GPIO8 / UART2_TX', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO8', 'UART2_TX', 'ETH_TXD0'] },
  { pinNumber: 12, name: 'GP9', defaultNet: 'GPIO9 / UART2_RX', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO9', 'UART2_RX', 'ETH_TXD1'] },
  { pinNumber: 13, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 14, name: 'GP10', defaultNet: 'GPIO10 / ETH_TXEN', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO10', 'ETH_TXEN', 'I2C2_SDA'] },
  { pinNumber: 15, name: 'GP11', defaultNet: 'GPIO11 / ETH_RXD0', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO11', 'ETH_RXD0', 'I2C2_SCL'] },
  { pinNumber: 16, name: 'GP12', defaultNet: 'GPIO12 / ETH_RXD1', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO12', 'ETH_RXD1', 'PWM6'] },
  { pinNumber: 17, name: 'GP13', defaultNet: 'GPIO13 / ETH_RXERR', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO13', 'ETH_RXERR', 'PWM7'] },
  { pinNumber: 18, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 19, name: 'GP14', defaultNet: 'GPIO14 / ETH_CLK', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO14', 'ETH_CLK', 'UART3_TX'] },
  { pinNumber: 20, name: 'GP15', defaultNet: 'GPIO15 / ETH_MDC', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO15', 'ETH_MDC', 'UART3_RX'] },

  // Right Side (Pins 21 to 40)
  { pinNumber: 21, name: 'GP16', defaultNet: 'GPIO16 / ETH_MDIO', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO16', 'ETH_MDIO', 'SPI2_CS'] },
  { pinNumber: 22, name: 'GP17', defaultNet: 'GPIO17 / SPI2_SCK', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO17', 'SPI2_SCK', 'PWM8'] },
  { pinNumber: 23, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 24, name: 'GP18', defaultNet: 'GPIO18 / SPI2_MOSI', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO18', 'SPI2_MOSI', 'PWM9'] },
  { pinNumber: 25, name: 'GP19', defaultNet: 'GPIO19 / SPI2_MISO', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO19', 'SPI2_MISO', 'PWM10'] },
  { pinNumber: 26, name: 'GP20', defaultNet: 'GPIO20 / ADC1', voltage: 3.3, type: 'adc', supportedMux: ['GPIO20', 'ADC_CH1', 'PWM11'] },
  { pinNumber: 27, name: 'GP21', defaultNet: 'GPIO21 / ADC2', voltage: 3.3, type: 'adc', supportedMux: ['GPIO21', 'ADC_CH2', 'PWM12'] },
  { pinNumber: 28, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 29, name: 'GP22', defaultNet: 'GPIO22 / ADC3', voltage: 3.3, type: 'adc', supportedMux: ['GPIO22', 'ADC_CH3', 'PWM13'] },
  { pinNumber: 30, name: 'RUN', defaultNet: 'RESET / RUN', voltage: 3.3, type: 'special', supportedMux: ['RESET', 'CHIP_RST'] },
  { pinNumber: 31, name: 'GP26_ADC0', defaultNet: 'GPIO26 / ADC0', voltage: 3.3, type: 'adc', supportedMux: ['GPIO26', 'ADC_CH0'] },
  { pinNumber: 32, name: 'GP27', defaultNet: 'GPIO27 / I2S_MCLK', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO27', 'I2S_MCLK', 'PWM14'] },
  { pinNumber: 33, name: 'AGND', defaultNet: 'ANALOG_GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 34, name: 'GP28', defaultNet: 'GPIO28 / I2S_BCLK', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO28', 'I2S_BCLK', 'PWM15'] },
  { pinNumber: 35, name: 'ADC_VREF', defaultNet: 'ADC_REF_1V8', voltage: 1.8, type: 'power', supportedMux: ['ADC_VREF'] },
  { pinNumber: 36, name: '3V3(OUT)', defaultNet: '3V3_SYS', voltage: 3.3, type: 'power', supportedMux: ['3V3_OUT'] },
  { pinNumber: 37, name: '3V3_EN', defaultNet: 'POWER_EN', voltage: 3.3, type: 'special', supportedMux: ['3V3_EN'] },
  { pinNumber: 38, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 39, name: 'VSYS', defaultNet: 'VSYS_PWR', voltage: 4.2, type: 'power', supportedMux: ['VSYS'] },
  { pinNumber: 40, name: 'VBUS(5V)', defaultNet: 'VBUS_5V', voltage: 5.0, type: 'power', supportedMux: ['VBUS'] }
];

export const milkvDuo256MDefinition = {
  id: 'milkv-duo-256m',
  variantId: MILKV_DUO_256M_VARIANT_ID,
  name: 'Milk-V Duo 256M (Sophgo SG2002)',
  category: 'sbc',
  manufacturer: 'Milk-V / Sophgo',
  sku: 'MILKV-DUO-256M-SG2002',
  dimensions: {
    lengthMm: 51.0,
    widthMm: 21.0,
    heightMm: 4.5,
    pinPitchMm: 2.54,
    rowSpacingMm: 17.78,
    pinCount: 40
  },
  power: {
    inputVoltageRange: [4.5, 5.5],
    operatingVoltage: 3.3,
    typicalCurrentMa: 140,
    maxCurrentMa: 580
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'MILKV-DUO-256M',
    package: 'Raspberry Pi Pico DIP-40 Form Factor (51x21mm)',
    estimatedPriceUsd: 25.00,
    evidenceSourceIds: ['milkv_official_duo256m_wiki', 'sophgo_sg2002_datasheet']
  },
  fidelityMatrix: [
    { capability: 'DIP-40 Raspberry Pi Pico Form Factor & 40-Pin Header (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'Heterogeneous Dual-Architecture Primary Core Switcher (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Secondary XuanTie C906 @ 700MHz FreeRTOS Coprocessor (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: '1.0 TOPS TPU Hardware Accelerator Pipeline (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: '64-bit RISC-V / ARM64 QEMU Emulation (L2)', level: 'L2 emulado', status: 'pending_qemu' },
    { capability: 'Hardware-in-the-Loop RNDIS USB Ethernet SSH Bridge (L3)', level: 'L3 HIL', status: 'ready_for_ssh' }
  ]
};

export const createMilkvDuo256MInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  const pins = MILKV_DUO_256M_PINS.map(p => {
    const isLeft = p.pinNumber <= 20;
    const indexInColumn = isLeft ? p.pinNumber - 1 : p.pinNumber - 21;
    
    const xOffset = isLeft ? -0.889 : 0.889; // 17.78mm / 2 = 8.89mm (0.889 units)
    const zOffset = (indexInColumn - 9.5) * 0.254; // 20 pins spaced at 2.54mm

    return {
      id: `${id}-pin-${p.pinNumber}`,
      name: `${p.pinNumber}: ${p.name}`,
      position: [xOffset, 0, zOffset] as [number, number, number],
      voltage: p.voltage,
      type: p.type
    };
  });

  return {
    id,
    type: 'milkv_duo_256m',
    position,
    pins,
    metadata: {
      name: 'Milk-V Duo 256M (SG2002)',
      price: 25.00,
      description: 'SBC Linux con SoC Sophgo SG2002 híbrido (RISC-V C906 1GHz / ARM A53 1GHz) + Coprocesador RTOS 700MHz + 1.0T TPU + 256MB DDR3 SiP.',
      variantId: MILKV_DUO_256M_VARIANT_ID
    }
  };
};
