import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number;
  type: 'power' | 'gnd' | 'analog' | 'digital' | 'control';
  description: string;
}

export const CH446Q_VARIANT_ID = 'wch.analog_switch.ch446q_lqfp44.rev_a';

export const CH446Q_EVIDENCE_SOURCES = [
  {
    id: 'wch_official_ch446_datasheet',
    title: 'WCH CH446Q 8x16 Matrix Analog Switch Array Chip Technical Datasheet',
    url: 'http://www.wch-ic.com/products/CH446.html',
    sourceType: 'datasheet' as const,
    claims: [
      'Matrix Architecture: 8x16 crossbar matrix array containing 128 independent bilateral analog switches',
      'Package: LQFP-44 (10mm x 10mm body, 0.8mm pitch)',
      'Power Supply: Single rail +4V to +12V (VDD-GND) or dual rail +5V/-7V (VDD-VEE) for bipolar audio/signals',
      'On-Resistance (Ron): 65Ω typical @ VDD-VEE=12V, 95Ω typical @ 5V supply, matched within 5Ω between channels',
      'Control Interfaces: 7-bit parallel address mode (AX0-AX3, AY0-AY2) or high-speed serial shift register mode (DAT, CS/CK, STB)',
      'Signal Bandwidth: > 45 MHz (-3dB cutoff), crosstalk isolation < -75 dB @ 10 kHz',
      'Master Reset (RST): Active HIGH hardware reset clearing all 128 internal latches simultaneously to OPEN state',
      'Bidirectional Transmission: Any X port can be dynamically connected to any Y port for analog audio, CV voltages or digital signals'
    ]
  },
  {
    id: 'lcsc_wch_ch446q_product_page',
    title: 'LCSC Electronics - WCH Nanjing Qinheng Microelectronics CH446Q',
    url: 'https://www.lcsc.com/product-detail/Analog-Switches-Multiplexers_WCH-Nanjing-Qinheng-Microelec-CH446Q_C79339.html',
    sourceType: 'vendor_catalog' as const,
    claims: [
      'Manufacturer Part Number: CH446Q',
      'Manufacturer: WCH (Nanjing Qinheng Microelectronics)',
      'Package / Case: LQFP-44 (10x10mm)',
      'Operating Temperature: -40°C to +85°C Industrial Grade',
      'Price Reference: $0.96 USD / unit (pack 5 pcs ~$4.779 CLP)'
    ]
  }
];

// Asignación de los 44 pines de encapsulado LQFP-44 del CH446Q
export const CH446Q_PINS: PinSignal[] = [
  // Lado 1 (Pines 1 a 11) - X0 a X7 y canales analógicos
  { pinNumber: 1, name: 'X0', defaultNet: 'ANALOG_X0', voltage: 5.0, type: 'analog', description: 'Canal Analógico X0 (Matriz Columna 0)' },
  { pinNumber: 2, name: 'X1', defaultNet: 'ANALOG_X1', voltage: 5.0, type: 'analog', description: 'Canal Analógico X1 (Matriz Columna 1)' },
  { pinNumber: 3, name: 'X2', defaultNet: 'ANALOG_X2', voltage: 5.0, type: 'analog', description: 'Canal Analógico X2 (Matriz Columna 2)' },
  { pinNumber: 4, name: 'X3', defaultNet: 'ANALOG_X3', voltage: 5.0, type: 'analog', description: 'Canal Analógico X3 (Matriz Columna 3)' },
  { pinNumber: 5, name: 'X4', defaultNet: 'ANALOG_X4', voltage: 5.0, type: 'analog', description: 'Canal Analógico X4 (Matriz Columna 4)' },
  { pinNumber: 6, name: 'X5', defaultNet: 'ANALOG_X5', voltage: 5.0, type: 'analog', description: 'Canal Analógico X5 (Matriz Columna 5)' },
  { pinNumber: 7, name: 'X6', defaultNet: 'ANALOG_X6', voltage: 5.0, type: 'analog', description: 'Canal Analógico X6 (Matriz Columna 6)' },
  { pinNumber: 8, name: 'X7', defaultNet: 'ANALOG_X7', voltage: 5.0, type: 'analog', description: 'Canal Analógico X7 (Matriz Columna 7)' },
  { pinNumber: 9, name: 'NC_1', defaultNet: 'NC', voltage: 0, type: 'control', description: 'Sin conexión interna (No Connect)' },
  { pinNumber: 10, name: 'AY0', defaultNet: 'ADDR_AY0', voltage: 3.3, type: 'digital', description: 'Dirección Paralela Fila AY0' },
  { pinNumber: 11, name: 'Y0', defaultNet: 'ANALOG_Y0', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y0 (Matriz Fila 0)' },

  // Lado 2 (Pines 12 a 22) - Alimentación, Strobe, VEE y Canales Y
  { pinNumber: 12, name: 'GND', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Tierra Digital y Analógica de Referencia (0V)' },
  { pinNumber: 13, name: 'Y1', defaultNet: 'ANALOG_Y1', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y1 (Matriz Fila 1)' },
  { pinNumber: 14, name: 'STB', defaultNet: 'STROBE', voltage: 3.3, type: 'digital', description: 'Pulso de Activación / Latch Strobe (Activo Alto)' },
  { pinNumber: 15, name: 'Y2', defaultNet: 'ANALOG_Y2', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y2 (Matriz Fila 2)' },
  { pinNumber: 16, name: 'VEE', defaultNet: 'VEE_NEG', voltage: 0, type: 'power', description: 'Alimentación Negativa Analógica (0V a -7V)' },
  { pinNumber: 17, name: 'Y3', defaultNet: 'ANALOG_Y3', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y3 (Matriz Fila 3)' },
  { pinNumber: 18, name: 'AY1', defaultNet: 'ADDR_AY1', voltage: 3.3, type: 'digital', description: 'Dirección Paralela Fila AY1' },
  { pinNumber: 19, name: 'AY2', defaultNet: 'ADDR_AY2', voltage: 3.3, type: 'digital', description: 'Dirección Paralela Fila AY2' },
  { pinNumber: 20, name: 'AX0', defaultNet: 'ADDR_AX0', voltage: 3.3, type: 'digital', description: 'Dirección Paralela Columna AX0' },
  { pinNumber: 21, name: 'AX1', defaultNet: 'ADDR_AX1', voltage: 3.3, type: 'digital', description: 'Dirección Paralela Columna AX1' },
  { pinNumber: 22, name: 'AX2', defaultNet: 'ADDR_AX2', voltage: 3.3, type: 'digital', description: 'Dirección Paralela Columna AX2' },

  // Lado 3 (Pines 23 a 33) - X8 a X15 y canales Y
  { pinNumber: 23, name: 'AX3', defaultNet: 'ADDR_AX3', voltage: 3.3, type: 'digital', description: 'Dirección Paralela Columna AX3' },
  { pinNumber: 24, name: 'X8', defaultNet: 'ANALOG_X8', voltage: 5.0, type: 'analog', description: 'Canal Analógico X8 (Matriz Columna 8)' },
  { pinNumber: 25, name: 'X9', defaultNet: 'ANALOG_X9', voltage: 5.0, type: 'analog', description: 'Canal Analógico X9 (Matriz Columna 9)' },
  { pinNumber: 26, name: 'X10', defaultNet: 'ANALOG_X10', voltage: 5.0, type: 'analog', description: 'Canal Analógico X10 (Matriz Columna 10)' },
  { pinNumber: 27, name: 'X11', defaultNet: 'ANALOG_X11', voltage: 5.0, type: 'analog', description: 'Canal Analógico X11 (Matriz Columna 11)' },
  { pinNumber: 28, name: 'X12', defaultNet: 'ANALOG_X12', voltage: 5.0, type: 'analog', description: 'Canal Analógico X12 (Matriz Columna 12)' },
  { pinNumber: 29, name: 'X13', defaultNet: 'ANALOG_X13', voltage: 5.0, type: 'analog', description: 'Canal Analógico X13 (Matriz Columna 13)' },
  { pinNumber: 30, name: 'X14', defaultNet: 'ANALOG_X14', voltage: 5.0, type: 'analog', description: 'Canal Analógico X14 (Matriz Columna 14)' },
  { pinNumber: 31, name: 'X15', defaultNet: 'ANALOG_X15', voltage: 5.0, type: 'analog', description: 'Canal Analógico X15 (Matriz Columna 15)' },
  { pinNumber: 32, name: 'NC_2', defaultNet: 'NC', voltage: 0, type: 'control', description: 'Sin conexión interna' },
  { pinNumber: 33, name: 'Y4', defaultNet: 'ANALOG_Y4', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y4 (Matriz Fila 4)' },

  // Lado 4 (Pines 34 a 44) - Control Serial, VDD, Reset y Canales Y
  { pinNumber: 34, name: 'CS_CK', defaultNet: 'SPI_SCK', voltage: 3.3, type: 'digital', description: 'Chip Select (Modo Paralelo) / Serial Clock CK (Modo Serial)' },
  { pinNumber: 35, name: 'Y5', defaultNet: 'ANALOG_Y5', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y5 (Matriz Fila 5)' },
  { pinNumber: 36, name: 'DAT', defaultNet: 'SPI_MOSI', voltage: 3.3, type: 'digital', description: 'Entrada Serial de Datos / Estado ON-OFF del Switch' },
  { pinNumber: 37, name: 'Y6', defaultNet: 'ANALOG_Y6', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y6 (Matriz Fila 6)' },
  { pinNumber: 38, name: 'VDD', defaultNet: 'VCC_5V', voltage: 5.0, type: 'power', description: 'Alimentación Positiva Principal (+4.0V a +12.0V)' },
  { pinNumber: 39, name: 'Y7', defaultNet: 'ANALOG_Y7', voltage: 5.0, type: 'analog', description: 'Canal Analógico Y7 (Matriz Fila 7)' },
  { pinNumber: 40, name: 'NC_3', defaultNet: 'NC', voltage: 0, type: 'control', description: 'Sin conexión interna' },
  { pinNumber: 41, name: 'RST', defaultNet: 'MASTER_RESET', voltage: 3.3, type: 'digital', description: 'Reset General de Hardware (Activo Alto, apaga los 128 switches)' },
  { pinNumber: 42, name: 'NC_4', defaultNet: 'NC', voltage: 0, type: 'control', description: 'Sin conexión interna' },
  { pinNumber: 43, name: 'NC_5', defaultNet: 'NC', voltage: 0, type: 'control', description: 'Sin conexión interna' },
  { pinNumber: 44, name: 'NC_6', defaultNet: 'NC', voltage: 0, type: 'control', description: 'Sin conexión interna' }
];

export function createCh446qMatrixInstance(id: string, position: [number, number, number]): ComponentDef {
  const pins = [];
  
  // Geometría del breakout board para protoboard/cables normados (dimensiones 38.0mm x 38.0mm)
  // Generamos los pines perimetrales del breakout board (4 cabezales de 11 pines paso 2.54mm normados)
  const pinStep = 0.3; // espaciado 3D para la visualización del conector
  
  // Cabezal Izquierdo (X0..X7, AY0, Y0, NC)
  for (let i = 0; i < 11; i++) {
    const pin = CH446Q_PINS[i];
    pins.push({
      id: `${id}_pin_${pin.pinNumber}`,
      name: `P${pin.pinNumber}: ${pin.name}`,
      position: [-1.6, 0.1, (i - 5) * pinStep] as [number, number, number],
      voltage: pin.voltage,
      type: pin.type
    });
  }

  // Cabezal Inferior (GND, Y1, STB, Y2, VEE, Y3, AY1..AX2)
  for (let i = 0; i < 11; i++) {
    const pin = CH446Q_PINS[11 + i];
    pins.push({
      id: `${id}_pin_${pin.pinNumber}`,
      name: `P${pin.pinNumber}: ${pin.name}`,
      position: [(i - 5) * pinStep, 0.1, 1.6] as [number, number, number],
      voltage: pin.voltage,
      type: pin.type
    });
  }

  // Cabezal Derecho (AX3, X8..X15, NC, Y4)
  for (let i = 0; i < 11; i++) {
    const pin = CH446Q_PINS[22 + i];
    pins.push({
      id: `${id}_pin_${pin.pinNumber}`,
      name: `P${pin.pinNumber}: ${pin.name}`,
      position: [1.6, 0.1, (5 - i) * pinStep] as [number, number, number],
      voltage: pin.voltage,
      type: pin.type
    });
  }

  // Cabezal Superior (CS_CK, Y5, DAT, Y6, VDD, Y7, RST...)
  for (let i = 0; i < 11; i++) {
    const pin = CH446Q_PINS[33 + i];
    pins.push({
      id: `${id}_pin_${pin.pinNumber}`,
      name: `P${pin.pinNumber}: ${pin.name}`,
      position: [(5 - i) * pinStep, 0.1, -1.6] as [number, number, number],
      voltage: pin.voltage,
      type: pin.type
    });
  }

  return {
    id,
    type: 'ch446q_matrix' as any,
    position,
    pins,
    metadata: {
      name: 'WCH CH446Q 8x16 Matrix Switch',
      price: 0.96, // $0.96 USD (~$956 CLP)
      url: 'https://www.aliexpress.com/item/1005006034637651.html',
      description: 'WCH CH446Q Matriz de Conmutación Analógica 8×16 (128 Switches Cruzados Bilaterales) con interfaz serie/paralela y Ron=65Ω.',
      variantId: CH446Q_VARIANT_ID
    }
  };
}
