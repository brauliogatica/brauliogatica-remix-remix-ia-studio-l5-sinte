import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number;
  type: 'power' | 'gnd' | 'address' | 'data' | 'control';
  description: string;
}

export const MX29LV640_VARIANTS = {
  BOTTOM_BOOT: 'macronix.nor_flash.mx29lv640ebti_70g.rev_e',
  TOP_BOOT: 'macronix.nor_flash.mx29lv640etti_70g.rev_e'
} as const;

export const MX29LV640_EVIDENCE_SOURCES = [
  {
    id: 'macronix_mx29lv640e_datasheet',
    title: 'Macronix MX29LV640E T/B 64M-Bit [8Mx8 / 4Mx16] Single Voltage 3V Only Uniform Sector Flash Memory Datasheet',
    url: 'https://www.mxic.com.tw/Lists/Datasheet/Attachments/7808/MX29LV640E%20T-B,%203V,%2064Mb,%20v1.4.pdf',
    sourceType: 'datasheet' as const,
    claims: [
      'Memory Architecture: 64 Megabits organized as 8,388,608 bytes x 8-bit (Byte mode) or 4,194,304 words x 16-bit (Word mode)',
      'Sector Architecture: Bottom boot (MX29LV640EB) with eight 8KB boot sectors at lower addresses + 127 uniform 64KB sectors; Top boot (MX29LV640ET) with 127 uniform 64KB sectors + eight 8KB boot sectors at higher addresses',
      'Package: 48-Pin TSOP Type I (12mm x 20mm body, 0.5mm pitch lead-frame)',
      'Supply Voltage: Single +2.7V to +3.6V (VCC to GND) read, program, and erase operations',
      'Speed: 70ns random access time (tAA / tCE), 30ns page access time',
      'JEDEC Standard Autoselect: Manufacturer ID 0x00C2 (Macronix), Device ID 0x2249 (Bottom Boot) / 0x22C9 (Top Boot)',
      'Common Flash Interface (CFI): Compliant with CFI specification 1.1 with query strings (Q, R, Y) and full geometry reporting',
      'Status Polling: DQ7 (Data# Polling), DQ6 (Toggle Bit I), DQ5 (Exceeded Timing Limits), DQ3 (Sector Erase Timer), DQ2 (Toggle Bit II), RY/BY# (Hardware Ready/Busy open-drain output)',
      'Hardware Protection: WP#/ACC provides hardware write protection on outermost boot sectors and programming acceleration voltage (+11.5V to +12.5V)',
      'Hardware Reset: RESET# active low pin immediately terminates embedded operations and returns internal state machine to read array mode',
      'Endurance: 100,000 write/erase cycles minimum per sector, 20-year data retention at +125°C'
    ]
  },
  {
    id: 'jedec_standard_nor_tsop48',
    title: 'JEDEC Standard 48-Pin TSOP-I Pinout Specification for Parallel Flash Memories (JESD21-C)',
    url: 'https://www.jedec.org/standards-documents',
    sourceType: 'standard' as const,
    claims: [
      'Standard 48-TSOP pin assignment: Pins 1-24 left side, Pins 25-48 right side',
      'BYTE# pin 47 enables seamless hardware selection between 8-bit Byte mode (BYTE# = Low, DQ15 acts as address A-1) and 16-bit Word mode (BYTE# = High)'
    ]
  }
];

// Asignación completa de los 48 pines del encapsulado TSOP-48 del MX29LV640
export const MX29LV640_PINS: PinSignal[] = [
  // Lado Izquierdo (Pines 1 a 24)
  { pinNumber: 1, name: 'A15', defaultNet: 'ADDR_15', voltage: 3.3, type: 'address', description: 'Address Input A15' },
  { pinNumber: 2, name: 'A14', defaultNet: 'ADDR_14', voltage: 3.3, type: 'address', description: 'Address Input A14' },
  { pinNumber: 3, name: 'A13', defaultNet: 'ADDR_13', voltage: 3.3, type: 'address', description: 'Address Input A13' },
  { pinNumber: 4, name: 'A12', defaultNet: 'ADDR_12', voltage: 3.3, type: 'address', description: 'Address Input A12' },
  { pinNumber: 5, name: 'A11', defaultNet: 'ADDR_11', voltage: 3.3, type: 'address', description: 'Address Input A11' },
  { pinNumber: 6, name: 'A10', defaultNet: 'ADDR_10', voltage: 3.3, type: 'address', description: 'Address Input A10' },
  { pinNumber: 7, name: 'A9', defaultNet: 'ADDR_9', voltage: 3.3, type: 'address', description: 'Address Input A9' },
  { pinNumber: 8, name: 'A8', defaultNet: 'ADDR_8', voltage: 3.3, type: 'address', description: 'Address Input A8' },
  { pinNumber: 9, name: 'A19', defaultNet: 'ADDR_19', voltage: 3.3, type: 'address', description: 'Address Input A19' },
  { pinNumber: 10, name: 'A20', defaultNet: 'ADDR_20', voltage: 3.3, type: 'address', description: 'Address Input A20' },
  { pinNumber: 11, name: 'WE#', defaultNet: 'CTRL_WE_N', voltage: 3.3, type: 'control', description: 'Write Enable Input (Active Low)' },
  { pinNumber: 12, name: 'RESET#', defaultNet: 'CTRL_RESET_N', voltage: 3.3, type: 'control', description: 'Hardware Reset Input (Active Low)' },
  { pinNumber: 13, name: 'A21', defaultNet: 'ADDR_21', voltage: 3.3, type: 'address', description: 'Address Input A21 (MSB)' },
  { pinNumber: 14, name: 'WP#/ACC', defaultNet: 'CTRL_WP_ACC', voltage: 3.3, type: 'control', description: 'Hardware Write Protect / Acceleration Pin' },
  { pinNumber: 15, name: 'RY/BY#', defaultNet: 'STAT_RY_BY_N', voltage: 3.3, type: 'control', description: 'Ready / Busy# Status Output (Open Drain)' },
  { pinNumber: 16, name: 'A18', defaultNet: 'ADDR_18', voltage: 3.3, type: 'address', description: 'Address Input A18' },
  { pinNumber: 17, name: 'A17', defaultNet: 'ADDR_17', voltage: 3.3, type: 'address', description: 'Address Input A17' },
  { pinNumber: 18, name: 'A7', defaultNet: 'ADDR_7', voltage: 3.3, type: 'address', description: 'Address Input A7' },
  { pinNumber: 19, name: 'A6', defaultNet: 'ADDR_6', voltage: 3.3, type: 'address', description: 'Address Input A6' },
  { pinNumber: 20, name: 'A5', defaultNet: 'ADDR_5', voltage: 3.3, type: 'address', description: 'Address Input A5' },
  { pinNumber: 21, name: 'A4', defaultNet: 'ADDR_4', voltage: 3.3, type: 'address', description: 'Address Input A4' },
  { pinNumber: 22, name: 'A3', defaultNet: 'ADDR_3', voltage: 3.3, type: 'address', description: 'Address Input A3' },
  { pinNumber: 23, name: 'A2', defaultNet: 'ADDR_2', voltage: 3.3, type: 'address', description: 'Address Input A2' },
  { pinNumber: 24, name: 'A1', defaultNet: 'ADDR_1', voltage: 3.3, type: 'address', description: 'Address Input A1' },

  // Lado Derecho (Pines 25 a 48)
  { pinNumber: 25, name: 'A0', defaultNet: 'ADDR_0', voltage: 3.3, type: 'address', description: 'Address Input A0' },
  { pinNumber: 26, name: 'CE#', defaultNet: 'CTRL_CE_N', voltage: 3.3, type: 'control', description: 'Chip Enable Input (Active Low)' },
  { pinNumber: 27, name: 'GND_1', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Ground Power Reference (0V)' },
  { pinNumber: 28, name: 'OE#', defaultNet: 'CTRL_OE_N', voltage: 3.3, type: 'control', description: 'Output Enable Input (Active Low)' },
  { pinNumber: 29, name: 'DQ0', defaultNet: 'DATA_0', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ0' },
  { pinNumber: 30, name: 'DQ8', defaultNet: 'DATA_8', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ8' },
  { pinNumber: 31, name: 'DQ1', defaultNet: 'DATA_1', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ1' },
  { pinNumber: 32, name: 'DQ9', defaultNet: 'DATA_9', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ9' },
  { pinNumber: 33, name: 'DQ2', defaultNet: 'DATA_2', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ2' },
  { pinNumber: 34, name: 'DQ10', defaultNet: 'DATA_10', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ10' },
  { pinNumber: 35, name: 'DQ3', defaultNet: 'DATA_3', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ3' },
  { pinNumber: 36, name: 'DQ11', defaultNet: 'DATA_11', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ11' },
  { pinNumber: 37, name: 'VCC', defaultNet: 'VCC_3V3', voltage: 3.3, type: 'power', description: 'Device Power Supply (+2.7V to +3.6V)' },
  { pinNumber: 38, name: 'DQ4', defaultNet: 'DATA_4', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ4' },
  { pinNumber: 39, name: 'DQ12', defaultNet: 'DATA_12', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ12' },
  { pinNumber: 40, name: 'DQ5', defaultNet: 'DATA_5', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ5' },
  { pinNumber: 41, name: 'DQ13', defaultNet: 'DATA_13', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ13' },
  { pinNumber: 42, name: 'DQ6', defaultNet: 'DATA_6', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ6' },
  { pinNumber: 43, name: 'DQ14', defaultNet: 'DATA_14', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ14' },
  { pinNumber: 44, name: 'DQ7', defaultNet: 'DATA_7', voltage: 3.3, type: 'data', description: 'Data Input/Output DQ7' },
  { pinNumber: 45, name: 'DQ15_AM1', defaultNet: 'DATA_15', voltage: 3.3, type: 'data', description: 'Data DQ15 (Word mode) / LSB Address A-1 (Byte mode)' },
  { pinNumber: 46, name: 'GND_2', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Ground Power Reference (0V)' },
  { pinNumber: 47, name: 'BYTE#', defaultNet: 'CTRL_BYTE_N', voltage: 3.3, type: 'control', description: 'Byte/Word Configuration (High=16-bit Word, Low=8-bit Byte)' },
  { pinNumber: 48, name: 'GND_3', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Ground Power Reference (0V)' }
];

export function createMx29lv640Instance(
  id: string,
  position: [number, number, number] = [0, 0, 0],
  variant: 'BOTTOM_BOOT' | 'TOP_BOOT' = 'BOTTOM_BOOT'
): ComponentDef {
  const variantId = variant === 'TOP_BOOT' ? MX29LV640_VARIANTS.TOP_BOOT : MX29LV640_VARIANTS.BOTTOM_BOOT;
  const chipName = variant === 'TOP_BOOT' ? 'Macronix MX29LV640ETTI-70G (Top Boot)' : 'Macronix MX29LV640EBTI-70G (Bottom Boot)';

  // Generamos la geometría de pines para el layout 3D (adaptador TSOP48 a DIP48 con paso 2.54mm)
  const pinDefs = MX29LV640_PINS.map((pin) => {
    const isLeft = pin.pinNumber <= 24;
    const indexInSide = isLeft ? pin.pinNumber - 1 : 48 - pin.pinNumber; // 0 to 23
    
    // Distribución a lo largo del conector breakout
    const x = isLeft ? -1.6 : 1.6;
    const z = (indexInSide - 11.5) * 0.22;
    const y = 0.12;

    return {
      id: `${id}-p${pin.pinNumber}`,
      name: `Pin ${pin.pinNumber} (${pin.name})`,
      position: [x, y, z] as [number, number, number],
      voltage: pin.voltage,
      type: pin.type
    };
  });

  return {
    id,
    type: 'mx29lv640_flash',
    position,
    pins: pinDefs,
    metadata: {
      name: chipName,
      price: 6.00, // $6.000 CLP lote de 10 = $600 CLP / u ($0.65 USD)
      url: 'https://www.mxic.com.tw/en-us/products/NOR-Flash/Parallel-NOR-Flash/Pages/spec.aspx?p=MX29LV640E%20T/B',
      description: 'Macronix 64Mbit (8Mx8 / 4Mx16) 3.0V Parallel NOR Flash Memory en encapsulado TSOP-48 con 70ns de acceso, soporte CFI 1.1 y autoselect JEDEC.',
      variantId,
      cols: 48,
      role: 'flash_memory'
    }
  };
}
