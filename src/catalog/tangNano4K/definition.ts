import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  bank: string;
  defaultNet: string;
  voltage: number; // IO Bank voltage: 3.3V, 2.5V, 1.8V, 1.2V
  type: 'power' | 'gnd' | 'gpio' | 'clock' | 'jtag' | 'special';
  supportedMux: string[];
}

export const TANG_NANO_4K_VARIANT_ID = 'sipeed.tang_nano.4k.gw1nsr_lv4c.rev_v1';

export const TANG_NANO_4K_EVIDENCE_SOURCES = [
  {
    id: 'sipeed_wiki_tang_nano_4k',
    title: 'Sipeed Tang Nano 4K Official Wiki',
    url: 'https://wiki.sipeed.com/hardware/en/tang/Tang-Nano-4K/Nano-4K.html',
    sourceType: 'official_wiki',
    claims: [
      'FPGA: Gowin GW1NSR-LV4C (GW1NSR-4C QFN48P package)',
      'Hard Core: ARM Cortex-M3 hard microprocessor embedded in FPGA fabric',
      'Memory: 64Mbit (8MB) Embedded PSRAM + 32Mbit (4MB) SPI NOR Flash (PUYA)',
      'Dimensions: 60.00mm x 22.86mm (23mm), 2.54mm pitch, 2x15 header pins',
      'Interfaces: Standard Type-A HDMI connector, DVP 24-pin FPC connector for OV2640 camera',
      'Debugger: Onboard USB-C BL702 / CH552 JTAG & UART interface'
    ]
  },
  {
    id: 'gowin_gw1nsr4c_ds',
    title: 'Gowin GW1NSR-4C Series Datasheet (DS861)',
    url: 'https://www.gowinsemi.com',
    sourceType: 'datasheet',
    claims: [
      'LUT4 logic units: 4608, Flip-Flops: 3456, Shadow SRAM: 180Kbits',
      '18x18 Multipliers: 16, PLLs: 2',
      'IO Banks: Bank 0 (3.3V), Bank 1 (3.3V), Bank 2 (2.5V/3.3V), Bank 3 (1.8V)',
      'Operating Core Voltage: 1.2V internal generated via DC-DC converter'
    ]
  }
];

// 2x15 Headers (Pins 1-15 on Left/Top, Pins 16-30 on Right/Bottom)
export const TANG_NANO_4K_PINS: PinSignal[] = [
  // Left Header (Pins 1 to 15)
  { pinNumber: 1, name: '1V8', bank: 'PWR', defaultNet: '1V8_OUT', voltage: 1.8, type: 'power', supportedMux: ['1V8'] },
  { pinNumber: 2, name: 'GND', bank: 'PWR', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 3, name: 'GND', bank: 'PWR', defaultNet: 'GND', voltage: 0, type: 'gnd', supportedMux: ['GND'] },
  { pinNumber: 4, name: '5V', bank: 'PWR', defaultNet: 'VBUS_5V', voltage: 5.0, type: 'power', supportedMux: ['5V_IN'] },
  { pinNumber: 5, name: 'IOT85A', bank: 'BANK1', defaultNet: 'USR_KEY2', voltage: 3.3, type: 'gpio', supportedMux: ['USR_KEY2', 'IOT85A'] },
  { pinNumber: 6, name: 'IOT13A', bank: 'BANK0', defaultNet: 'FLASH_CS', voltage: 3.3, type: 'gpio', supportedMux: ['FLASH_CS', 'MSPI_CS', 'IOT13A'] },
  { pinNumber: 7, name: 'IOR9B', bank: 'BANK1', defaultNet: 'DVP_XCLK', voltage: 3.3, type: 'clock', supportedMux: ['DVP_XCLK', 'GCLKT_2', 'IOR9B'] },
  { pinNumber: 8, name: 'IOT5B', bank: 'BANK0', defaultNet: 'DONE_LED', voltage: 3.3, type: 'special', supportedMux: ['DONE', 'JTAGSEL', 'IOT5B'] },
  { pinNumber: 9, name: 'IOT58', bank: 'BANK0', defaultNet: 'FLASH_HOLD', voltage: 3.3, type: 'gpio', supportedMux: ['FLASH_HOLD', 'IOT58'] },
  { pinNumber: 10, name: 'IOB4A', bank: 'BANK2', defaultNet: 'PIXDATA6', voltage: 2.5, type: 'gpio', supportedMux: ['PIXDATA6', 'IOB4A'] },
  { pinNumber: 11, name: 'IOB6B', bank: 'BANK2', defaultNet: 'PIXDATA7', voltage: 2.5, type: 'gpio', supportedMux: ['PIXDATA7', 'IOB6B'] },
  { pinNumber: 12, name: 'IOB13A', bank: 'BANK2', defaultNet: 'PIXDATA2', voltage: 2.5, type: 'gpio', supportedMux: ['PIXDATA2', 'IOB13A'] },
  { pinNumber: 13, name: 'IOB13B', bank: 'BANK2', defaultNet: 'PIXDATA3', voltage: 2.5, type: 'gpio', supportedMux: ['PIXDATA3', 'IOB13B'] },
  { pinNumber: 14, name: 'IOB16A', bank: 'BANK2', defaultNet: 'PIXDATA4', voltage: 2.5, type: 'gpio', supportedMux: ['PIXDATA4', 'GCLKT_5', 'IOB16A'] },
  { pinNumber: 15, name: 'IOB16B', bank: 'BANK2', defaultNet: 'PIXDATA5', voltage: 2.5, type: 'gpio', supportedMux: ['PIXDATA5', 'GCLKC_5', 'IOB16B'] },

  // Right Header (Pins 16 to 30)
  { pinNumber: 16, name: 'IOB4B', bank: 'BANK2', defaultNet: 'USR_KEY1', voltage: 3.3, type: 'gpio', supportedMux: ['USR_KEY1', 'IOB4B'] },
  { pinNumber: 17, name: 'IOT3B', bank: 'BANK0', defaultNet: 'JTAG_TCK', voltage: 3.3, type: 'jtag', supportedMux: ['JTAG_TCK', 'IOT3B'] },
  { pinNumber: 18, name: 'IOT2B', bank: 'BANK0', defaultNet: 'JTAG_TDO', voltage: 3.3, type: 'jtag', supportedMux: ['JTAG_TDO', 'IOT2B'] },
  { pinNumber: 19, name: 'IOT2A', bank: 'BANK0', defaultNet: 'JTAG_TDI', voltage: 3.3, type: 'jtag', supportedMux: ['JTAG_TDI', 'IOT2A'] },
  { pinNumber: 20, name: 'IOT3A', bank: 'BANK0', defaultNet: 'JTAG_TMS', voltage: 3.3, type: 'jtag', supportedMux: ['JTAG_TMS', 'IOT3A'] },
  { pinNumber: 21, name: '3V3', bank: 'PWR', defaultNet: '3V3_OUT', voltage: 3.3, type: 'power', supportedMux: ['3V3'] },
  { pinNumber: 22, name: '2V5', bank: 'PWR', defaultNet: '2V5_OUT', voltage: 2.5, type: 'power', supportedMux: ['2V5'] },
  { pinNumber: 23, name: 'IOT16B', bank: 'BANK0', defaultNet: 'CAM_SCL', voltage: 3.3, type: 'gpio', supportedMux: ['CAM_SCL', 'GCLKC_0', 'IOT16B'] },
  { pinNumber: 24, name: 'IOT13B', bank: 'BANK0', defaultNet: 'CAM_SDA', voltage: 3.3, type: 'gpio', supportedMux: ['CAM_SDA', 'LPLL_C_IN', 'IOT13B'] },
  { pinNumber: 25, name: 'IOT10A', bank: 'BANK0', defaultNet: 'FLASH_CLK', voltage: 3.3, type: 'clock', supportedMux: ['FLASH_CLK', 'MCLK', 'IOT10A'] },
  { pinNumber: 26, name: 'IOT11A', bank: 'BANK0', defaultNet: 'FLASH_DI', voltage: 3.3, type: 'gpio', supportedMux: ['FLASH_DI', 'MDI', 'IOT11A'] },
  { pinNumber: 27, name: 'IOT11B', bank: 'BANK0', defaultNet: 'FLASH_DO', voltage: 3.3, type: 'gpio', supportedMux: ['FLASH_DO', 'MDO', 'IOT11B'] },
  { pinNumber: 28, name: 'IOT17A', bank: 'BANK0', defaultNet: 'DVP_VSYNC', voltage: 3.3, type: 'gpio', supportedMux: ['DVP_VSYNC', 'GCLKT_0', 'IOT17A'] },
  { pinNumber: 29, name: 'IOT20B', bank: 'BANK0', defaultNet: 'DVP_HSYNC', voltage: 3.3, type: 'gpio', supportedMux: ['DVP_HSYNC', 'GCLKC_1', 'IOT20B'] },
  { pinNumber: 30, name: 'IOT20A', bank: 'BANK0', defaultNet: 'DVP_PCLK', voltage: 3.3, type: 'clock', supportedMux: ['DVP_PCLK', 'GCLKT_1', 'IOT20A'] }
];

export const tangNano4KDefinition = {
  id: 'tang-nano-4k',
  variantId: TANG_NANO_4K_VARIANT_ID,
  name: 'Sipeed Tang Nano 4K (GW1NSR-LV4C)',
  category: 'fpga',
  manufacturer: 'Sipeed / Gowin Semiconductor',
  sku: 'SIPEED-TANG-NANO-4K-OV2640',
  dimensions: {
    lengthMm: 60.0,
    widthMm: 22.86,
    heightMm: 7.5,
    pinPitchMm: 2.54,
    rowSpacingMm: 17.78
  },
  power: {
    inputVoltageRange: [4.5, 5.5],
    typicalCurrentMa: 110,
    maxCurrentMa: 350,
    logicLevelV: 3.3
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'TANG-NANO-4K-OV2640',
    matingHeader: '2.54mm Pitch 1x15 Male/Female Pin Headers (DIP-30 spaced 17.78mm)',
    estimatedPriceUsd: 15.20,
    evidenceSourceIds: ['sipeed_wiki_tang_nano_4k', 'gowin_gw1nsr4c_ds']
  },
  fidelityMatrix: [
    { capability: 'Pinout & Electrical Banks (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'Bitstream Flash & Cortex-M3 Boot (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'HDMI TMDS Output & OV2640 Video (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Gowin Gate-level Verilog/VHDL Synthesis (L2)', level: 'L2 emulado', status: 'ready_for_yosys_nextpnr' },
    { capability: 'Hardware-in-the-Loop openFPGALoader/WebUSB (L3)', level: 'L3 HIL', status: 'ready_for_bridge' }
  ]
};

export const createTangNano4KInstance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  return {
    id,
    type: 'tang_nano_4k',
    position,
    pins: TANG_NANO_4K_PINS.map(p => {
      const isLeft = p.pinNumber <= 15;
      const indexInColumn = isLeft ? p.pinNumber - 1 : p.pinNumber - 16;
      
      const xOffset = isLeft ? -0.889 : 0.889; // 17.78mm / 2 = 8.89mm
      const zOffset = (indexInColumn - 7) * 0.254; // 15 pins centered

      return {
        id: `${id}-pin-${p.pinNumber}`,
        name: `${p.pinNumber}: ${p.name}`,
        position: [xOffset, 0, zOffset],
        voltage: p.voltage,
        type: p.type
      };
    }),
    metadata: {
      name: 'Sipeed Tang Nano 4K',
      price: 15.20,
      description: 'Gowin GW1NSR-LV4C FPGA + Cortex-M3 + 64Mbit PSRAM + HDMI + Cámara OV2640.',
      variantId: TANG_NANO_4K_VARIANT_ID
    }
  };
};
