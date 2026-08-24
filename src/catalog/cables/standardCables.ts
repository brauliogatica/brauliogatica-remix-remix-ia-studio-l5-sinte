// Catálogo de cables estandarizados y comerciales según normas industriales y electrónicas
// (UL1007, IPC/WHMA-A-620, DIN, JST-PH, Molex, DuPont 2.54mm, IDC Ribbon 2.0/2.54mm, Grove, Qwiic/STEMMA QT, SMA, etc.)

export interface StandardCableSpec {
  cableId: string;
  standardName: string;            // Ej: "DuPont 2.54mm Hembra-Hembra (24 AWG)"
  normativeCode: string;           // Ej: "UL1007 / IPC-620"
  cableType: 'dupont' | 'jst_ph' | 'jst_xh' | 'idc_ribbon' | 'grove' | 'qwiic_stemma' | 'molex' | 'rj45_patch' | 'usb_c' | 'sma_coax' | 'terminal_screw';
  connectorA: string;              // Ej: "DuPont 2.54mm 1P Female"
  connectorB: string;              // Ej: "DuPont 2.54mm 1P Male"
  pitchMm: number;                 // 2.54, 2.0, 1.0, 1.25, etc.
  pinCount: number;                // 1, 2, 4, 10, 20
  gaugeAWG: string;                // "24 AWG", "28 AWG Ribbon", "26 AWG Shielded"
  maxVoltageV: number;             // 300V UL1007, 30V USB/I2C
  maxCurrentA: number;             // 2A, 1A, 0.5A
  lengthCm: number;                // 20cm, 30cm, 100cm
  signalIntegrityRating: string;   // "Baja Frecuencia (<10MHz)", "Diferencial LVDS/I2S", "RF 50 Ohm"
  estimatedPriceUSD: number;       // $0.25, $1.50
  estimatedPriceCLP: number;       // $250, $1.500
  buyUrl: string;                  // Enlace comercial o distribuidor Mouser/DigiKey/AliExpress
  vendorPartNumber: string;        // SKU / P/N
  colorCodeStandard: string;       // "EIA/TIA-568B" | "DuPont Color Coded" | "Power Red/Black"
  description: string;
}

export const STANDARD_CABLE_CATALOG: StandardCableSpec[] = [
  {
    cableId: 'CBL-DUPONT-FF-24AWG-20CM',
    standardName: 'Cable DuPont 2.54mm Hembra-Hembra 20cm',
    normativeCode: 'UL1007 / IPC-620A Clase 2',
    cableType: 'dupont',
    connectorA: 'DuPont 2.54mm 1P Hembra',
    connectorB: 'DuPont 2.54mm 1P Hembra',
    pitchMm: 2.54,
    pinCount: 1,
    gaugeAWG: '24 AWG Multifilar Cobre Estañado',
    maxVoltageV: 300,
    maxCurrentA: 2.0,
    lengthCm: 20,
    signalIntegrityRating: 'Baja Frecuencia / GPIO / TTL (< 10 MHz)',
    estimatedPriceUSD: 0.15,
    estimatedPriceCLP: 150,
    buyUrl: 'https://www.aliexpress.com/item/32861284762.html',
    vendorPartNumber: 'DUPONT-1P-FF-200MM',
    colorCodeStandard: 'Norma DIN 47100 / Codificación Color Señal',
    description: 'Jumper normado desmontable para interconexión de pines macho 2.54mm de placas de desarrollo y módulos de sensores.'
  },
  {
    cableId: 'CBL-DUPONT-FM-24AWG-20CM',
    standardName: 'Cable DuPont 2.54mm Hembra-Macho 20cm',
    normativeCode: 'UL1007 / IPC-620A Clase 2',
    cableType: 'dupont',
    connectorA: 'DuPont 2.54mm 1P Hembra',
    connectorB: 'DuPont 2.54mm 1P Macho',
    pitchMm: 2.54,
    pinCount: 1,
    gaugeAWG: '24 AWG Multifilar Cobre Estañado',
    maxVoltageV: 300,
    maxCurrentA: 2.0,
    lengthCm: 20,
    signalIntegrityRating: 'Baja Frecuencia / GPIO / Breadboard (< 10 MHz)',
    estimatedPriceUSD: 0.15,
    estimatedPriceCLP: 150,
    buyUrl: 'https://www.aliexpress.com/item/32861284762.html',
    vendorPartNumber: 'DUPONT-1P-FM-200MM',
    colorCodeStandard: 'Norma DIN 47100 / Codificación Color Señal',
    description: 'Jumper normado para conectar pines de placa a protoboard o sockets hembra sin soldaduras directas.'
  },
  {
    cableId: 'CBL-DUPONT-MM-24AWG-20CM',
    standardName: 'Cable DuPont 2.54mm Macho-Macho 20cm',
    normativeCode: 'UL1007 / IPC-620A Clase 2',
    cableType: 'dupont',
    connectorA: 'DuPont 2.54mm 1P Macho',
    connectorB: 'DuPont 2.54mm 1P Macho',
    pitchMm: 2.54,
    pinCount: 1,
    gaugeAWG: '24 AWG Multifilar Cobre Estañado',
    maxVoltageV: 300,
    maxCurrentA: 2.0,
    lengthCm: 20,
    signalIntegrityRating: 'Interconexión Protoboard / Rieles de Poder',
    estimatedPriceUSD: 0.12,
    estimatedPriceCLP: 120,
    buyUrl: 'https://www.aliexpress.com/item/32861284762.html',
    vendorPartNumber: 'DUPONT-1P-MM-200MM',
    colorCodeStandard: 'Rojo=+V, Negro=GND, Azul=Señal, Verde=Clock',
    description: 'Cable de parcheo para orificios de protoboard con terminal estañado y crimpado normado.'
  },
  {
    cableId: 'CBL-IDC-20P-2MM-RIBBON',
    standardName: 'Cable Plano IDC Cinta 20 Pines (2x10P) Paso 2.0mm',
    normativeCode: 'UL2651 / MIL-DTL-83503',
    cableType: 'idc_ribbon',
    connectorA: 'IDC 20P 2x10 Hembra con pestaña polarizada (Paso 2.00mm)',
    connectorB: 'IDC 20P 2x10 Hembra con pestaña polarizada (Paso 2.00mm)',
    pitchMm: 2.00,
    pinCount: 20,
    gaugeAWG: '28 AWG Cinta Plana Multifilar',
    maxVoltageV: 150,
    maxCurrentA: 1.0,
    lengthCm: 20,
    signalIntegrityRating: 'Bus Paralelo / I2S / LVCMOS 3.3V (hasta 50 MHz)',
    estimatedPriceUSD: 1.80,
    estimatedPriceCLP: 1800,
    buyUrl: 'https://www.aliexpress.com/item/1005003112839210.html',
    vendorPartNumber: 'IDC-20P-2.0MM-20CM-REV2',
    colorCodeStandard: 'Gris con línea roja en Pin 1 (VCC/Orientación)',
    description: 'Cable plano de cinta normado para puertos de expansión DATA1/DATA2/DATA3 de placas FPGA EBAZ4205 / Shields.'
  },
  {
    cableId: 'CBL-JST-PH-4P-I2C-UART',
    standardName: 'Cable Arnés JST-PH 2.0mm 4 Pines (I2C / UART / Grove)',
    normativeCode: 'JST Standard / UL1061',
    cableType: 'jst_ph',
    connectorA: 'JST-PH 2.0mm 4P Macho con Traba de Seguridad',
    connectorB: 'DuPont 2.54mm 4P Hembra (o JST-PH 4P)',
    pitchMm: 2.00,
    pinCount: 4,
    gaugeAWG: '26 AWG Aislación PVC Retardante',
    maxVoltageV: 100,
    maxCurrentA: 2.0,
    lengthCm: 20,
    signalIntegrityRating: 'Bus I2C (400kHz - 1MHz) / UART Serial (921600 baud)',
    estimatedPriceUSD: 0.85,
    estimatedPriceCLP: 850,
    buyUrl: 'https://www.seeedstudio.com/Grove-Universal-4-Pin-20cm-Unbuckled-Cable-5-PCs-Pack-p-749.html',
    vendorPartNumber: 'JST-PH-4P-200MM-WIRE',
    colorCodeStandard: 'Amarillo=SCL/RX, Blanco=SDA/TX, Rojo=VCC, Negro=GND',
    description: 'Cable normado con pestillo de retención anti-vibración para módulos I2C/UART como M5Stack ASR Voice o sensores inteligentes.'
  },
  {
    cableId: 'CBL-QWIIC-STEMMA-QT-4P',
    standardName: 'Cable SparkFun Qwiic / Adafruit STEMMA QT JST-SH 1.0mm 4-Pin',
    normativeCode: 'JST-SH Standard / RoHS / UL1571',
    cableType: 'qwiic_stemma',
    connectorA: 'JST-SH 1.00mm 4-Pin Polarizado',
    connectorB: 'JST-SH 1.00mm 4-Pin Polarizado',
    pitchMm: 1.00,
    pinCount: 4,
    gaugeAWG: '28 AWG Ultra-Flexible',
    maxVoltageV: 50,
    maxCurrentA: 1.0,
    lengthCm: 10,
    signalIntegrityRating: 'I2C Plug-and-Play (3.3V Logic)',
    estimatedPriceUSD: 1.25,
    estimatedPriceCLP: 1250,
    buyUrl: 'https://www.adafruit.com/product/4210',
    vendorPartNumber: 'STEMMA-QT-100MM',
    colorCodeStandard: 'Negro=GND, Rojo=3.3V, Azul=SDA, Amarillo=SCL',
    description: 'Estándar industrial plug-and-play para encadenamiento de sensores I2C de ultra bajo perfil sin herramientas ni soldaduras.'
  },
  {
    cableId: 'CBL-RJ45-CAT6-UTP-1M',
    standardName: 'Cable de Parcheo Ethernet RJ45 UTP Cat6 (1 Metro)',
    normativeCode: 'ANSI/TIA-568-C.2 / ISO/IEC 11801 / UL Verified',
    cableType: 'rj45_patch',
    connectorA: 'RJ45 8P8C Macho con Bota Protectora y Contactos Bañados en Oro 50µ"',
    connectorB: 'RJ45 8P8C Macho con Bota Protectora y Contactos Bañados en Oro 50µ"',
    pitchMm: 1.02,
    pinCount: 8,
    gaugeAWG: '24 AWG 4 Pares Trenzados UTP Cobre Puro',
    maxVoltageV: 60,
    maxCurrentA: 1.5,
    lengthCm: 100,
    signalIntegrityRating: 'Gigabit Ethernet 1000BASE-T / Fast Ethernet 100BASE-TX (250 MHz)',
    estimatedPriceUSD: 2.50,
    estimatedPriceCLP: 2500,
    buyUrl: 'https://www.mouser.com/ProductDetail/Molex/C-RJ45-CAT6',
    vendorPartNumber: 'CAT6-UTP-MOLD-1M',
    colorCodeStandard: 'T568B (Blanco/Naranja, Naranja, Blanco/Verde, Azul, Blanco/Azul, Verde, Blanco/Marrón, Marrón)',
    description: 'Cable de red estructurado normado para conexión Ethernet IP de EBAZ4205, Milk-V Duo, Luckfox Pico Plus o Switches de laboratorio.'
  },
  {
    cableId: 'CBL-USB-C-TO-A-PD-1M',
    standardName: 'Cable USB Tipo-C a USB-A 3.0 / Alta Corriente 3A (1 Metro)',
    normativeCode: 'USB-IF Compliant / TID 5200000 / UL9990',
    cableType: 'usb_c',
    connectorA: 'USB Type-C Reversible Macho',
    connectorB: 'USB Type-A 3.0 Macho',
    pitchMm: 0.5,
    pinCount: 24,
    gaugeAWG: 'Power 20 AWG + Data 28 AWG con Doble Blindaje Trenzado',
    maxVoltageV: 20,
    maxCurrentA: 3.0,
    lengthCm: 100,
    signalIntegrityRating: 'High-Speed USB 2.0 (480 Mbps) / SuperSpeed 5Gbps',
    estimatedPriceUSD: 3.20,
    estimatedPriceCLP: 3200,
    buyUrl: 'https://www.digikey.com/en/products/detail/adafruit/4175',
    vendorPartNumber: 'USBC-PD3A-1M-SHIELD',
    colorCodeStandard: 'Rojo=VBUS (+5V), Negro=GND, Blanco=D-, Verde=D+, Blindaje=Chassis',
    description: 'Cable normado para alimentación y depuración USB/RNDIS/CDC de WalnutPi, Luckfox Pico y Milk-V Duo.'
  },
  {
    cableId: 'CBL-USB-C-TO-C-PD-1M',
    standardName: 'Cable USB Tipo-C a Tipo-C PD 100W / USB 2.0-3.2 (1 Metro)',
    normativeCode: 'USB-IF Compliant / TID 5420001 / UL9990 E-Marker',
    cableType: 'usb_c',
    connectorA: 'USB Type-C Reversible Macho (E-Marker Chip)',
    connectorB: 'USB Type-C Reversible Macho',
    pitchMm: 0.5,
    pinCount: 24,
    gaugeAWG: 'Power 20 AWG + Data 30 AWG con Malla Blindada',
    maxVoltageV: 20,
    maxCurrentA: 5.0,
    lengthCm: 100,
    signalIntegrityRating: 'High-Speed USB 2.0 / USB-PD 3.0 (480 Mbps / 100W)',
    estimatedPriceUSD: 4.50,
    estimatedPriceCLP: 4500,
    buyUrl: 'https://www.digikey.com/en/products/detail/adafruit/4222',
    vendorPartNumber: 'USBC-CC-PD100W-1M',
    colorCodeStandard: 'Rojo=VBUS (+5V/+20V), Negro=GND, Verde=D+, Blanco=D-, Azul=CC1/CC2',
    description: 'Cable normado USB-C a USB-C de alta velocidad para interconexión directa entre smartphone Motorola Edge 40 y placa Waveshare ESP32-S3 / SoC.'
  },
  {
    cableId: 'CBL-SH10-12P-EXP-HARNESS-20CM',
    standardName: 'Cable Arnés Cinta SH1.0 12-Pin a DuPont/Breadboard 20cm (ESP32-S3 LCD 1.69 Bus)',
    normativeCode: 'JST-SH 1.0mm / UL1571 / IPC-WHMA-A-620',
    cableType: 'idc_ribbon',
    connectorA: 'Conector JST-SH 1.00mm 12-Pin Hembra Polarizado con Traba',
    connectorB: 'Terminales DuPont 2.54mm Macho 12P / Breadboard Headers',
    pitchMm: 1.00,
    pinCount: 12,
    gaugeAWG: '28 AWG Cinta Flexible Multi-Conductora (12 Vías)',
    maxVoltageV: 50,
    maxCurrentA: 1.0,
    lengthCm: 20,
    signalIntegrityRating: 'Bus Multipropósito: I2C (400kHz), UART (921.6kbps), ADC, GPIO, 3.3V/5V/GND',
    estimatedPriceUSD: 1.80,
    estimatedPriceCLP: 1800,
    buyUrl: 'https://www.waveshare.com/wiki/ESP32-S3-LCD-1.69',
    vendorPartNumber: 'WS-SH10-12P-CABLE-20CM',
    colorCodeStandard: 'Norma Waveshare H14 (1:Negro, 2:Rojo, 3:Turquesa, 4:Amarillo, 5:Negro, 6:Naranja, 7:Marrón, 8:Melocotón, 9:Cian, 10:Azul, 11:Violeta, 12:Gris)',
    description: 'Arnés plano de 12 conductores con código de color oficial para expansión del bus GPIO/I2C/UART/Alimentación desde el conector SH1.0 hacia la protoboard de desarrollo.'
  }
];

// Asistente para seleccionar el cable normado ideal según los tipos de pines y protocolos
export function resolveStandardCable(
  signalType: string,
  startPinName: string,
  endPinName: string,
  startCompType: string,
  endCompType: string
): StandardCableSpec {
  const signalLower = signalType.toLowerCase();
  const sName = startPinName.toLowerCase();
  const eName = endPinName.toLowerCase();

  // Si es bus de 12 pines SH1.0 desde la placa Waveshare ESP32-S3 hacia la protoboard
  if ((startCompType === 'waveshare_esp32_display' && endCompType === 'breadboard') ||
      (startCompType === 'breadboard' && endCompType === 'waveshare_esp32_display') ||
      sName.includes('h14.') || eName.includes('h14.')) {
    return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-SH10-12P-EXP-HARNESS-20CM') || STANDARD_CABLE_CATALOG[0];
  }

  // Si es conexión directa USB-C a USB-C entre Motorola y ESP32 u otro dispositivo
  if ((sName.includes('usb-c') || sName.includes('vbus') || sName.includes('d+') || sName.includes('d-') || sName.includes('cc')) &&
      (eName.includes('usb-c') || eName.includes('vbus') || eName.includes('d+') || eName.includes('d-') || eName.includes('cc')) &&
      (startCompType === 'motorola_edge40' || endCompType === 'motorola_edge40' || startCompType === 'waveshare_esp32_display' || endCompType === 'waveshare_esp32_display')) {
    return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-USB-C-TO-C-PD-1M')!;
  }

  // Si es conexión de red RJ45
  if (sName.includes('eth') || sName.includes('rj45') || eName.includes('eth') || eName.includes('rj45')) {
    return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-RJ45-CAT6-UTP-1M')!;
  }

  // Si es bus de 20 pines IDC (EBAZ / Shield / CS42448 Data)
  if (sName.includes('data1') || sName.includes('data2') || sName.includes('data3') || sName.includes('j3') || sName.includes('j4') || (startCompType === 'ebaz4205_fpga' && endCompType === 'ebaz4206_shield')) {
    return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-IDC-20P-2MM-RIBBON')!;
  }

  // Si es I2C de 4 pines tipo M5Stack / Grove / Qwiic
  if (startCompType === 'm5stack_asr_ci1302' || endCompType === 'm5stack_asr_ci1302' || (sName.includes('sda') && sName.includes('scl'))) {
    return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-JST-PH-4P-I2C-UART')!;
  }

  // Si es alimentación USB
  if (sName.includes('usb') || eName.includes('usb')) {
    return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-USB-C-TO-A-PD-1M')!;
  }

  // Si es conector macho a hembra (ej. de placa a protoboard)
  if (startCompType === 'breadboard' || endCompType === 'breadboard') {
    return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-DUPONT-FM-24AWG-20CM')!;
  }

  // Por defecto: DuPont Hembra-Hembra normado UL1007
  return STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-DUPONT-FF-24AWG-20CM')!;
}
