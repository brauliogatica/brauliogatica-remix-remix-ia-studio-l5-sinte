import { ComponentDef, PinDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number; // 3.3V, 5.0V, 0V
  type: 'power' | 'ground' | 'gpio' | 'adc' | 'i2c' | 'uart' | 'spi' | 'special';
  supportedMux: string[];
  wireColor: string;
}

export const WAVESHARE_ESP32S3_LCD169_VARIANT_ID = 'waveshare.esp32_s3.lcd_1_69.rev_v1';

export const WAVESHARE_ESP32S3_LCD169_EVIDENCE_SOURCES = [
  {
    id: 'waveshare_wiki_esp32_s3_lcd_169',
    title: 'Waveshare ESP32-S3-LCD-1.69 Official Wiki & Hardware Manual',
    url: 'https://www.waveshare.com/wiki/ESP32-S3-LCD-1.69',
    sourceType: 'official_wiki' as const,
    claims: [
      'SoC: Espressif ESP32-S3R8 (Dual-core Xtensa 32-bit LX7 @ up to 240MHz with 8MB PSRAM integrated)',
      'Flash: 16MB NOR Flash (Winbond W25Q128JVSIQ)',
      'Display: 1.69" 240x280 IPS 262K Color LCD with ST7789V2 controller via SPI',
      'IMU: QMI8658 6-axis sensor (3-axis accelerometer + 3-axis gyroscope)',
      'RTC: PCF85063 Real-Time Clock with rechargeable battery SH1.0 connector',
      'PMIC: ETA6098 High-efficiency Lithium Battery Charge Manager with MX1.25 2P connector',
      'Buzzer: Onboard active sound transducer',
      'Buttons: PWR/PWM multifunction button, BOOT (GPIO0), RST (Reset)',
      'Expansion Header: 12-pin SH1.0 connector with GPIO18, 17, 16, 3, 2, SDA(11), SCL(10), U0TXD, U0RXD, 3.3V, GND, 5V'
    ]
  },
  {
    id: 'mci_electronics_product_10807',
    title: 'MCI Electronics Chile - Tarjeta de Desarrollo ESP32-S3 con Pantalla LCD 240x280 (SKU MCI10807)',
    url: 'https://mcielectronics.cl/shop/product/tarjeta-de-desarrollo-esp32-s3-con-pantalla-lcd-240x280-wifi-y-bluetooth/',
    sourceType: 'distributor_listing' as const,
    claims: [
      'SKU: MCI10807 (Waveshare 26618)',
      'Official Distributor in Chile with local stock and verified pricing ($22.990 CLP / ~$24.50 USD)',
      'Certified authentic Waveshare module with complete pinout and accessories'
    ]
  }
];

export const WAVESHARE_ESP32S3_LCD169_PINS: PinSignal[] = [
  // 12-Pin Expansion Header (Header 14) matching physical ribbon harness color sequence
  { pinNumber: 1,  name: 'GPIO18',     defaultNet: 'GPIO18',     voltage: 3.3, type: 'gpio',   supportedMux: ['GPIO18', 'ADC2_7', 'PWM', 'SPI_MOSI', 'FSPI'], wireColor: '#18181b' }, // Negro
  { pinNumber: 2,  name: 'GPIO17',     defaultNet: 'GPIO17',     voltage: 3.3, type: 'gpio',   supportedMux: ['GPIO17', 'ADC2_6', 'PWM', 'SPI_MISO', 'FSPI'], wireColor: '#dc2626' }, // Rojo
  { pinNumber: 3,  name: 'GPIO16',     defaultNet: 'GPIO16',     voltage: 3.3, type: 'gpio',   supportedMux: ['GPIO16', 'ADC2_5', 'PWM', 'SPI_CLK', 'FSPI'],  wireColor: '#eab308' }, // Amarillo
  { pinNumber: 4,  name: 'GPIO3',      defaultNet: 'GPIO3',      voltage: 3.3, type: 'adc',    supportedMux: ['GPIO3', 'ADC1_2', 'TOUCH3', 'PWM'],            wireColor: '#16a34a' }, // Verde
  { pinNumber: 5,  name: 'GPIO2',      defaultNet: 'GPIO2',      voltage: 3.3, type: 'adc',    supportedMux: ['GPIO2', 'ADC1_1', 'TOUCH2', 'PWM'],            wireColor: '#ef4444' }, // Rojo/Café
  { pinNumber: 6,  name: 'SDA (GPIO11)', defaultNet: 'I2C_SDA',  voltage: 3.3, type: 'i2c',    supportedMux: ['GPIO11', 'I2C_SDA', 'ADC2_0'],                 wireColor: '#ea580c' }, // Naranja
  { pinNumber: 7,  name: 'SCL (GPIO10)', defaultNet: 'I2C_SCL',  voltage: 3.3, type: 'i2c',    supportedMux: ['GPIO10', 'I2C_SCL', 'ADC1_9'],                 wireColor: '#06b6d4' }, // Celeste/Cian
  { pinNumber: 8,  name: 'U0TXD',      defaultNet: 'UART0_TXD',  voltage: 3.3, type: 'uart',   supportedMux: ['GPIO43', 'U0TXD', 'JTAG'],                    wireColor: '#2563eb' }, // Azul
  { pinNumber: 9,  name: 'U0RXD',      defaultNet: 'UART0_RXD',  voltage: 3.3, type: 'uart',   supportedMux: ['GPIO44', 'U0RXD', 'JTAG'],                    wireColor: '#7c3aed' }, // Morado
  { pinNumber: 10, name: '3.3V',       defaultNet: '3V3_SYS',    voltage: 3.3, type: 'power',  supportedMux: ['3V3_OUT'],                                     wireColor: '#64748b' }, // Gris
  { pinNumber: 11, name: 'GND',        defaultNet: 'GND',        voltage: 0,   type: 'ground', supportedMux: ['GND'],                                         wireColor: '#f8fafc' }, // Blanco
  { pinNumber: 12, name: '5V',         defaultNet: 'VBUS_5V',    voltage: 5.0, type: 'power',  supportedMux: ['VBUS_IN_OUT'],                                 wireColor: '#94a3b8' }  // Plata/Gris claro
];

export const WAVESHARE_H14_BUS_COLORS = WAVESHARE_ESP32S3_LCD169_PINS.map(p => p.wireColor);

export const waveshareEsp32s3Lcd169Definition = {
  id: 'waveshare-esp32-s3-lcd-169',
  variantId: WAVESHARE_ESP32S3_LCD169_VARIANT_ID,
  name: 'Waveshare ESP32-S3 con Pantalla LCD 1.69" 240x280 (MCI10807)',
  category: 'mcu_display',
  manufacturer: 'Waveshare Electronics / Espressif',
  sku: 'MCI10807 / Waveshare 26618',
  dimensions: {
    lengthMm: 38.0,
    widthMm: 31.5,
    heightMm: 8.5,
    mountingHoleSpacingX: 25.0,
    mountingHoleSpacingZ: 31.0,
    pinCount: 12
  },
  power: {
    inputVoltageRange: [3.7, 5.5],
    operatingVoltage: 3.3,
    typicalCurrentMa: 95,
    maxCurrentMa: 450,
    batteryType: '3.7V Lithium Polymer (MX1.25 2P)'
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'ESP32-S3-LCD-1.69',
    package: 'Compact Display Module with Integrated Acrylic Frame (38x31.5mm)',
    estimatedPriceUsd: 24.50,
    estimatedPriceClp: 22990,
    supplierUrl: 'https://mcielectronics.cl/shop/product/tarjeta-de-desarrollo-esp32-s3-con-pantalla-lcd-240x280-wifi-y-bluetooth/',
    evidenceSourceIds: ['waveshare_wiki_esp32_s3_lcd_169', 'mci_electronics_product_10807']
  },
  fidelityMatrix: [
    { capability: 'Geometría, Conectores MX1.25 / SH1.0 / USB-C y Pinout 12-Pin (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'Controlador de Pantalla ST7789V2 240x280 IPS con Renderizado Gráfico (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Sensor IMU QMI8658 6-Ejes con Telemetría de Acelerómetro y Giroscopio (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'RTC PCF85063 con Conteo de Tiempo Real y Calendario I2C (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Gestor de Batería LiPo ETA6098 y Sensor de Carga (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Zumbador Activo con Tono Acústico Web Audio (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Pila de Red Wi-Fi 802.11 b/g/n y Bluetooth 5 LE (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Emulador de CPU Xtensa Dual-Core 240MHz (L2)', level: 'L2 emulado', status: 'pending_qemu' },
    { capability: 'Bridge WebSerial MicroPython & ESP-IDF (L3 HIL)', level: 'L3 HIL', status: 'ready_for_webserial' }
  ]
};

export const createWaveshareEsp32s3Lcd169Instance = (
  id: string,
  position: [number, number, number] = [0, 0, 0]
): ComponentDef => {
  const pins: PinDef[] = [
    // 12-Pin Expansion Header along bottom edge (clear of LCD panel)
    ...WAVESHARE_ESP32S3_LCD169_PINS.map((p, idx) => {
      // 12 pins centered across width of 1.8 units (-0.825 to +0.825) along bottom edge (Z = 1.60)
      const xOffset = -0.825 + idx * 0.15;
      const zOffset = 1.60; // Front/bottom edge connector outside LCD glass
      return {
        id: `${id}-pin-${p.pinNumber}`,
        name: `H14.${p.pinNumber}: ${p.name}`,
        position: [xOffset, 0.08, zOffset] as [number, number, number],
        voltage: p.voltage,
        type: p.type
      };
    }),

    // Battery Connector (MX1.25 2P) on right edge
    {
      id: `${id}-bat-pos`,
      name: 'BAT+ (LiPo 3.7V)',
      position: [1.1, 0.08, -0.65],
      voltage: 3.7,
      type: 'power'
    },
    {
      id: `${id}-bat-neg`,
      name: 'BAT- (GND)',
      position: [1.1, 0.08, -0.45],
      voltage: 0,
      type: 'ground'
    },

    // RTC Battery Connector (SH1.0 2P) on bottom-left
    {
      id: `${id}-rtc-bat-pos`,
      name: 'RTC VCC (3.0V)',
      position: [-0.65, 0.08, 1.15],
      voltage: 3.0,
      type: 'power'
    },
    {
      id: `${id}-rtc-bat-neg`,
      name: 'RTC GND',
      position: [-0.45, 0.08, 1.15],
      voltage: 0,
      type: 'ground'
    },

    // USB-C Reversible Port on RIGHT SIDE edge (X = +1.38, Y = 0.08, Z = 0.10)
    {
      id: `${id}-usbc-port`,
      name: 'USB-C Reversible Port (5V/CDC)',
      position: [1.38, 0.08, 0.10],
      voltage: 5.0,
      type: 'power'
    },
    {
      id: `${id}-usbc-vbus`,
      name: 'USB-C VBUS (5V)',
      position: [1.38, 0.08, 0.10],
      voltage: 5.0,
      type: 'power'
    },
    {
      id: `${id}-usbc-gnd`,
      name: 'USB-C GND (Ground)',
      position: [1.38, 0.08, 0.10],
      voltage: 0.0,
      type: 'ground'
    },
    {
      id: `${id}-usbc-dp`,
      name: 'USB-C D+ (USB OTG/CDC)',
      position: [1.38, 0.08, 0.10],
      voltage: 3.3,
      type: 'usb_data'
    },
    {
      id: `${id}-usbc-dn`,
      name: 'USB-C D- (USB OTG/CDC)',
      position: [1.38, 0.08, 0.10],
      voltage: 3.3,
      type: 'usb_data'
    },
    {
      id: `${id}-usbc-cc`,
      name: 'USB-C CC (Config Channel)',
      position: [1.38, 0.08, 0.10],
      voltage: 3.3,
      type: 'cc_pd'
    }
  ];

  return {
    id,
    type: 'waveshare_esp32_display',
    position,
    pins,
    metadata: {
      name: 'Waveshare ESP32-S3 Pantalla LCD 1.69" 240x280 (MCI10807)',
      price: 24.50,
      description: 'Placa de desarrollo con ESP32-S3R8 Dual-Core 240MHz, pantalla LCD 1.69" 240x280 IPS (ST7789V2), sensor IMU QMI8658 6-ejes, RTC PCF85063, zumbador y cargador LiPo ETA6098.',
      variantId: WAVESHARE_ESP32S3_LCD169_VARIANT_ID
    }
  };
};
