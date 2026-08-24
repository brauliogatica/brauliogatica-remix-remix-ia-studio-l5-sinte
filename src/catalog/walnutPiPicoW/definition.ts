import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number; // 3.3V, 5.0V, GND
  type: 'power' | 'gnd' | 'gpio' | 'adc' | 'special';
  supportedMux: string[];
}

export const WALNUT_PI_PICOW_VARIANT_ID = 'walnutpi.esp32_s3.picow.rev_v1';

export const WALNUT_PI_PICOW_EVIDENCE_SOURCES = [
  {
    id: 'walnutpi_wiki_picow',
    title: 'WalnutPi PicoW (核桃派 PicoW) Official Documentation & Pinout',
    url: 'https://walnutpi.com',
    sourceType: 'official_wiki' as const,
    claims: [
      'SoC: Espressif ESP32-S3 (Dual-core Xtensa 32-bit LX7 @ up to 240MHz with vector instructions for AI)',
      'Memory: 8MB Flash (Winbond 25Q64JV) + 8MB Octal PSRAM',
      'Wireless: 2.4 GHz Wi-Fi (802.11 b/g/n) + Bluetooth 5.0 (LE)',
      'Dimensions: 51.0mm x 21.0mm (Standard Raspberry Pi Pico DIP-40 Form Factor)',
      'Peripherals: Onboard User LED (GP46), User/BOOT KEY (GP0), Reset Button (RST), USB Type-C',
      'Operating System: Native MicroPython, CircuitPython, Arduino, ESP-IDF'
    ]
  },
  {
    id: 'aliexpress_listing_audit_walnutpi',
    title: 'AliExpress SEO Spam Audit',
    url: 'https://aliexpress.com',
    sourceType: 'listing' as const,
    claims: [
      'Discrepancy 1: Listing title says "Rockchip RK3588", reality is Espressif ESP32-S3',
      'Discrepancy 2: Listing claims "6Tops computing power", which belongs to RK3588 NPU, not ESP32-S3 (ESP32-S3 provides Xtensa AI vector instructions)',
      'Verification: Silkscreen "Walnut Pi Pico W" (核桃派) and PCB layout confirms authentic WalnutPi PicoW'
    ]
  }
];

export const WALNUT_PI_PICOW_PINS: PinSignal[] = [
  // Left Side (Pins 1 to 20)
  { pinNumber: 1, name: 'GP13', defaultNet: 'GPIO13', voltage: 3.3, type: 'adc', supportedMux: ['GPIO13', 'ADC2_2', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 2, name: 'GP14', defaultNet: 'GPIO14', voltage: 3.3, type: 'adc', supportedMux: ['GPIO14', 'ADC2_3', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 3, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 4, name: 'GP15', defaultNet: 'GPIO15', voltage: 3.3, type: 'adc', supportedMux: ['GPIO15', 'ADC2_4', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 5, name: 'GP16', defaultNet: 'GPIO16', voltage: 3.3, type: 'adc', supportedMux: ['GPIO16', 'ADC2_5', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 6, name: 'GP17', defaultNet: 'GPIO17', voltage: 3.3, type: 'adc', supportedMux: ['GPIO17', 'ADC2_6', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 7, name: 'GP18', defaultNet: 'GPIO18', voltage: 3.3, type: 'adc', supportedMux: ['GPIO18', 'ADC2_7', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 8, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 9, name: 'GP21', defaultNet: 'GPIO21', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO21', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 10, name: 'GP34', defaultNet: 'GPIO34', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO34', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 11, name: 'GP35', defaultNet: 'GPIO35', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO35', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 12, name: 'GP36', defaultNet: 'GPIO36', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO36', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 13, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 14, name: 'GP37', defaultNet: 'GPIO37', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO37', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 15, name: 'GP38', defaultNet: 'GPIO38', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO38', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 16, name: 'GP39', defaultNet: 'GPIO39', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO39', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 17, name: 'GP40', defaultNet: 'GPIO40', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO40', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 18, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 19, name: 'GP41', defaultNet: 'GPIO41', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO41', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 20, name: 'GP42', defaultNet: 'GPIO42', voltage: 3.3, type: 'gpio', supportedMux: ['GPIO42', 'PWM', 'UART', 'SPI', 'I2C'] },

  // Right Side (Pins 21 to 40)
  { pinNumber: 21, name: 'GP1', defaultNet: 'GPIO1', voltage: 3.3, type: 'adc', supportedMux: ['GPIO1', 'ADC1_0', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 22, name: 'GP2', defaultNet: 'GPIO2', voltage: 3.3, type: 'adc', supportedMux: ['GPIO2', 'ADC1_1', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 23, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 24, name: 'GP4', defaultNet: 'GPIO4', voltage: 3.3, type: 'adc', supportedMux: ['GPIO4', 'ADC1_3', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 25, name: 'GP5', defaultNet: 'GPIO5', voltage: 3.3, type: 'adc', supportedMux: ['GPIO5', 'ADC1_4', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 26, name: 'GP6', defaultNet: 'GPIO6', voltage: 3.3, type: 'adc', supportedMux: ['GPIO6', 'ADC1_5', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 27, name: 'GP7', defaultNet: 'GPIO7', voltage: 3.3, type: 'adc', supportedMux: ['GPIO7', 'ADC1_6', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 28, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 29, name: 'GP8', defaultNet: 'GPIO8', voltage: 3.3, type: 'adc', supportedMux: ['GPIO8', 'ADC1_7', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 30, name: 'RST', defaultNet: 'CHIP_PU', voltage: 3.3, type: 'special', supportedMux: ['RESET', 'CHIP_PU'] },
  { pinNumber: 31, name: 'GP9', defaultNet: 'GPIO9', voltage: 3.3, type: 'adc', supportedMux: ['GPIO9', 'ADC1_8', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 32, name: 'GP10', defaultNet: 'GPIO10', voltage: 3.3, type: 'adc', supportedMux: ['GPIO10', 'ADC1_9', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 33, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 34, name: 'GP11', defaultNet: 'GPIO11', voltage: 3.3, type: 'adc', supportedMux: ['GPIO11', 'ADC2_0', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 35, name: 'GP12', defaultNet: 'GPIO12', voltage: 3.3, type: 'adc', supportedMux: ['GPIO12', 'ADC2_1', 'PWM', 'UART', 'SPI', 'I2C'] },
  { pinNumber: 36, name: '3V3(OUT)', defaultNet: '3V3_SYS', voltage: 3.3, type: 'power', supportedMux: ['3V3_OUT'] },
  { pinNumber: 37, name: '3V3_EN', defaultNet: 'LDO_EN', voltage: 3.3, type: 'special', supportedMux: ['3V3_EN'] },
  { pinNumber: 38, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 39, name: 'VSYS', defaultNet: 'VSYS_PWR', voltage: 4.2, type: 'power', supportedMux: ['VSYS'] },
  { pinNumber: 40, name: 'VBUS(5V)', defaultNet: 'VBUS_5V', voltage: 5.0, type: 'power', supportedMux: ['VBUS'] }
];

export const walnutPiPicoWDefinition = {
  id: 'walnutpi-picow',
  variantId: WALNUT_PI_PICOW_VARIANT_ID,
  name: 'WalnutPi PicoW (ESP32-S3)',
  category: 'mcu',
  manufacturer: 'WalnutPi (核桃派) / Espressif',
  sku: 'WALNUTPI-PICOW-ESP32S3-8M',
  dimensions: {
    lengthMm: 51.0,
    widthMm: 21.0,
    heightMm: 4.2,
    pinPitchMm: 2.54,
    rowSpacingMm: 17.78,
    pinCount: 40
  },
  power: {
    inputVoltageRange: [4.5, 5.5],
    operatingVoltage: 3.3,
    typicalCurrentMa: 65,
    maxCurrentMa: 320
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'WALNUTPI-PICOW-S3',
    package: 'Raspberry Pi Pico DIP-40 Form Factor (51x21mm)',
    estimatedPriceUsd: 15.20,
    evidenceSourceIds: ['walnutpi_wiki_picow', 'aliexpress_listing_audit_walnutpi']
  },
  fidelityMatrix: [
    { capability: 'DIP-40 Raspberry Pi Pico Form Factor & Pinout (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'MicroPython v1.22 Runtime + Vector AI Engine (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Wi-Fi 802.11 b/g/n & WebREPL Network Stack (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Xtensa Dual-Core QEMU Emulation (L2)', level: 'L2 emulado', status: 'pending_qemu' },
    { capability: 'Hardware-in-the-Loop WebSerial MicroPython Flasher (L3)', level: 'L3 HIL', status: 'ready_for_webserial' }
  ]
};

export const createWalnutPiPicoWInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  const pins = WALNUT_PI_PICOW_PINS.map(p => {
    const isLeft = p.pinNumber <= 20;
    const indexInColumn = isLeft ? p.pinNumber - 1 : p.pinNumber - 21;
    
    const xOffset = isLeft ? -0.889 : 0.889; // 17.78mm / 2 = 8.89mm
    const zOffset = (indexInColumn - 9.5) * 0.254; // 20 pins centered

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
    type: 'walnutpi_picow',
    position,
    pins,
    metadata: {
      name: 'WalnutPi PicoW (ESP32-S3)',
      price: 15.20,
      description: 'Placa de desarrollo ESP32-S3 Dual-Core 240MHz con 8MB Flash, Wi-Fi/BLE, LED GP46 y factor de forma Pico DIP-40.',
      variantId: WALNUT_PI_PICOW_VARIANT_ID
    }
  };
};
