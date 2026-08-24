import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number;
  type: 'power' | 'gnd' | 'ac_mains' | 'analog' | 'control';
  description: string;
}

export const LAB_WORKBENCH_VARIANTS = {
  PHYSICAL_LAB_33X33CM: 'custom.lab.workbench_33x33cm_smps_buck.rev_1'
} as const;

export const LAB_WORKBENCH_EVIDENCE_SOURCES = [
  {
    id: 'lab_physical_board_33x33cm',
    title: 'Physical Electronic Workbench Test Base (33 x 33 cm Melamine & Cork Dual Surface)',
    url: 'local://lab-bench/evidence-image-1',
    sourceType: 'physical_sample' as const,
    claims: [
      'Base Platform: 330 mm x 330 mm (33 x 33 cm) x 15 mm white matte melamine workbench board',
      'Front Tool & Pinning Strip: 330 mm x 110 mm medium-grain brown agglomerate cork strip along the front bottom edge',
      'Central Component Mount Pad: 50 mm x 50 mm white high-density foam adhesive mounting zone on lower-right quadrant',
      'Safety and Isolation: Grounded metallic cage and physical isolation barrier between high voltage AC line and low voltage DC bus'
    ]
  },
  {
    id: 'lab_smps_power_supply',
    title: 'Industrial Caged Switch-Mode Power Supply (SMPS) with 9-Way Terminal Barrier Strip',
    url: 'local://lab-bench/evidence-image-2',
    sourceType: 'physical_sample' as const,
    claims: [
      'Input Voltage: 100-240V AC 50/60Hz via L (Phase/Brown), N (Neutral/Blue), and Earth Ground terminal',
      'DC Output: 12V / 24V DC high-power multi-rail output (COM, COM, COM, +V, +V, +V)',
      'Voltage Trimmer: +V ADJ precision multiturn potentiometer allowing ±10% output voltage calibration',
      'Enclosure: Perforated galvanized steel mesh chassis with yellow "CAUTION! HIGH VOLTAGE RISK" warning and "220V QC PASSED" labels',
      'Internal Protections: OVP (Over Voltage), OCP (Over Current), SCP (Short Circuit Protection) with auto-recovery'
    ]
  },
  {
    id: 'lab_buck_stepdown_converter',
    title: 'DC-DC Buck Step-Down Adjustable Converter (LM2596 / XL4015 3A-5A)',
    url: 'local://lab-bench/evidence-image-3',
    sourceType: 'physical_sample' as const,
    claims: [
      'Topology: High-efficiency non-isolated buck step-down regulator (LM2596S / XL4015 switching at 150kHz-180kHz)',
      'Input Filtering: 100uF 50V VT aluminum cylindrical SMD electrolytic capacitor',
      'Output Filtering: 220uF 35V VT aluminum cylindrical SMD electrolytic capacitor',
      'Power Inductor: Shielded 470 (47 uH) toroidal/SMD high-current power inductor',
      'Voltage Adjustment: 3296W blue multiturn trimmer potentiometer for continuous output regulation (1.25V to 35V DC)',
      'Indicator: Onboard SMD power LED displaying active step-down regulation'
    ]
  },
  {
    id: 'lab_spring_terminals',
    title: 'Dual Quick-Connect Spring-Loaded Terminal Distribution Blocks',
    url: 'local://lab-bench/evidence-image-3',
    sourceType: 'physical_sample' as const,
    claims: [
      'Block A (Vertical 4-Pole Dual Channel): Red/Black spring levers for instant tool-free insertion of wire leads',
      'Block B (Horizontal 4-Way Bus Strip): 4-channel horizontal spring clamp block for multi-board power distribution',
      'Mounting: Elevated shock-absorbing cork riser secured with hot-melt structural adhesive'
    ]
  }
];

// Terminales y puntos de conexión del banco de laboratorio
export const LAB_WORKBENCH_PINS: PinSignal[] = [
  // 1. Entrada de Red Eléctrica AC (Fuente Conmutada)
  { pinNumber: 1, name: 'AC_L', defaultNet: 'AC_MAINS_L', voltage: 220.0, type: 'ac_mains', description: 'AC Mains Line / Phase (Brown Wire)' },
  { pinNumber: 2, name: 'AC_N', defaultNet: 'AC_MAINS_N', voltage: 0.0, type: 'ac_mains', description: 'AC Mains Neutral (Blue Wire)' },
  { pinNumber: 3, name: 'AC_EARTH', defaultNet: 'EARTH_GND', voltage: 0.0, type: 'gnd', description: 'Chassis Earth Ground (⏚)' },

  // 2. Salidas DC de la Fuente Conmutada (Tornillos M3)
  { pinNumber: 4, name: 'SMPS_COM_1', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'SMPS DC Common Ground (Terminal 4)' },
  { pinNumber: 5, name: 'SMPS_COM_2', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'SMPS DC Common Ground (Terminal 5 - Connected to Buck IN-)' },
  { pinNumber: 6, name: 'SMPS_COM_3', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'SMPS DC Common Ground (Terminal 6)' },
  { pinNumber: 7, name: 'SMPS_VPLUS_1', defaultNet: 'VCC_12V_MAIN', voltage: 12.0, type: 'power', description: 'SMPS DC +V Output (Terminal 7 - Connected to Buck IN+)' },
  { pinNumber: 8, name: 'SMPS_VPLUS_2', defaultNet: 'VCC_12V_MAIN', voltage: 12.0, type: 'power', description: 'SMPS DC +V Output (Terminal 8)' },
  { pinNumber: 9, name: 'SMPS_VPLUS_3', defaultNet: 'VCC_12V_MAIN', voltage: 12.0, type: 'power', description: 'SMPS DC +V Output (Terminal 9)' },
  { pinNumber: 10, name: 'SMPS_VADJ', defaultNet: 'VADJ_SENSE', voltage: 12.0, type: 'control', description: '+V ADJ Precision Output Voltage Calibration Trimmer' },

  // 3. Módulo Convertidor Buck DC-DC (LM2596)
  { pinNumber: 11, name: 'BUCK_IN_POS', defaultNet: 'VCC_12V_MAIN', voltage: 12.0, type: 'power', description: 'Buck Step-Down Input + (Red Wire from SMPS +V)' },
  { pinNumber: 12, name: 'BUCK_IN_NEG', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'Buck Step-Down Input - (Black Wire from SMPS COM)' },
  { pinNumber: 13, name: 'BUCK_OUT_POS', defaultNet: 'VCC_REGULATED_5V', voltage: 5.0, type: 'power', description: 'Buck Regulated Output + (Red Wire to Spring Terminal)' },
  { pinNumber: 14, name: 'BUCK_OUT_NEG', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'Buck Regulated Output - (Black Wire to Spring Terminal)' },

  // 4. Borneras de Conexión Rápida de Resorte (Distribución de Potencia al Laboratorio)
  { pinNumber: 15, name: 'SPRING_CH1_RED', defaultNet: 'VCC_REGULATED_5V', voltage: 5.0, type: 'power', description: 'Quick Spring Terminal Ch1 Positive (Red Lever)' },
  { pinNumber: 16, name: 'SPRING_CH1_BLK', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'Quick Spring Terminal Ch1 Negative (Black Lever)' },
  { pinNumber: 17, name: 'SPRING_CH2_RED', defaultNet: 'VCC_12V_MAIN', voltage: 12.0, type: 'power', description: 'Quick Spring Terminal Ch2 Positive (Direct 12V SMPS Rail)' },
  { pinNumber: 18, name: 'SPRING_CH2_BLK', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'Quick Spring Terminal Ch2 Negative (Common Ground)' },

  // 5. Regleta Horizontal de 4 Canales de Resorte
  { pinNumber: 19, name: 'BUS_TERM_1', defaultNet: 'VCC_REGULATED_5V', voltage: 5.0, type: 'power', description: 'Horizontal 4-Way Quick Terminal Channel 1 (+5V Aux)' },
  { pinNumber: 20, name: 'BUS_TERM_2', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'Horizontal 4-Way Quick Terminal Channel 2 (GND Aux)' },
  { pinNumber: 21, name: 'BUS_TERM_3', defaultNet: 'VCC_3V3_AUX', voltage: 3.3, type: 'power', description: 'Horizontal 4-Way Quick Terminal Channel 3 (+3.3V Logic Bus)' },
  { pinNumber: 22, name: 'BUS_TERM_4', defaultNet: 'DC_GND', voltage: 0.0, type: 'gnd', description: 'Horizontal 4-Way Quick Terminal Channel 4 (Ground Bus)' },

  // 6. Puntos de Prueba y Montaje de Laboratorio
  { pinNumber: 23, name: 'FOAM_MOUNT_PAD', defaultNet: 'NC', voltage: 0.0, type: 'analog', description: 'High-Density Foam Prototyping & AI Device Mounting Pad' },
  { pinNumber: 24, name: 'CORK_WORK_STRIP', defaultNet: 'NC', voltage: 0.0, type: 'analog', description: 'Brown Agglomerate Cork Anti-Static Prototyping Bed' }
];

export function createLabWorkbenchInstance(instanceId: string, position: [number, number, number] = [0, 0, -18]): ComponentDef {
  const pins = LAB_WORKBENCH_PINS.map(pin => {
    let px = 0;
    let py = 0.5;
    let pz = 0;

    // Coordenadas relativas al centro del tablero de 33x33 cm (ancho X: -7.5 a +7.5, profundidad Z: -7.5 a +7.5)
    if (pin.pinNumber >= 1 && pin.pinNumber <= 3) {
      // Entrada AC en la parte izquierda de la bornera de la fuente (X ~ 1.5, Z ~ -6.0)
      px = 1.6 + (pin.pinNumber - 1) * 0.4;
      py = 1.8;
      pz = -6.2;
    } else if (pin.pinNumber >= 4 && pin.pinNumber <= 6) {
      // COM 1..3 en la bornera de la fuente (X ~ 2.8 a 3.6, Z ~ -6.2)
      px = 2.8 + (pin.pinNumber - 4) * 0.4;
      py = 1.8;
      pz = -6.2;
    } else if (pin.pinNumber >= 7 && pin.pinNumber <= 9) {
      // +V 1..3 en la bornera de la fuente (X ~ 4.0 a 4.8, Z ~ -6.2)
      px = 4.0 + (pin.pinNumber - 7) * 0.4;
      py = 1.8;
      pz = -6.2;
    } else if (pin.pinNumber === 10) {
      // Potenciómetro +V ADJ (X ~ 5.3, Z ~ -6.2)
      px = 5.3;
      py = 1.8;
      pz = -6.2;
    } else if (pin.pinNumber === 11 || pin.pinNumber === 12) {
      // Buck IN+ / IN- (X ~ -1.0, Z ~ -6.0)
      px = -1.2 + (pin.pinNumber === 11 ? 0.3 : -0.3);
      py = 1.2;
      pz = -5.8;
    } else if (pin.pinNumber === 13 || pin.pinNumber === 14) {
      // Buck OUT+ / OUT- (X ~ -2.5, Z ~ -6.0)
      px = -2.6 + (pin.pinNumber === 13 ? 0.3 : -0.3);
      py = 1.2;
      pz = -5.8;
    } else if (pin.pinNumber >= 15 && pin.pinNumber <= 18) {
      // Bornera Vertical de 4 Polos (X ~ -5.2 a -4.2, Z ~ -5.8 a -5.0)
      const col = (pin.pinNumber - 15) % 2;
      const row = Math.floor((pin.pinNumber - 15) / 2);
      px = -5.2 + col * 0.7;
      py = 1.4;
      pz = -5.8 + row * 0.7;
    } else if (pin.pinNumber >= 19 && pin.pinNumber <= 22) {
      // Regleta Horizontal de 4 Vías (X ~ -3.5 a -1.5, Z ~ -4.6)
      px = -3.8 + (pin.pinNumber - 19) * 0.7;
      py = 1.0;
      pz = -4.6;
    } else if (pin.pinNumber === 23) {
      // Foam Mount Pad (centro-derecha: X ~ 2.5, Z ~ 1.0)
      px = 2.5;
      py = 0.3;
      pz = 1.0;
    } else {
      // Cork strip (zona inferior: X ~ 0, Z ~ 5.0)
      px = 0.0;
      py = 0.3;
      pz = 5.0;
    }

    return {
      id: `${instanceId}-pin-${pin.pinNumber}`,
      name: `Pin ${pin.pinNumber}: ${pin.name}`,
      voltage: pin.voltage,
      type: pin.type,
      position: [px, py, pz] as [number, number, number]
    };
  });

  return {
    id: instanceId,
    type: 'lab_workbench',
    position,
    pins,
    metadata: {
      name: 'Laboratorio Físico 33x33 cm (Fuente + Buck + Bornes)',
      price: 45.00,
      url: 'local://lab-bench/physical-digital-twin',
      description: 'Gemelo digital de banco de pruebas de 33x33 cm: Fuente conmutada industrial tipo rejilla con salida 12V/24V +V ADJ, convertidor reductor Buck LM2596 ajustable con filtro LC, borneras de conexión rápida por resorte y área de prototipado con banda de corcho.',
      variantId: LAB_WORKBENCH_VARIANTS.PHYSICAL_LAB_33X33CM,
      role: 'lab_power_and_prototyping_bench'
    }
  };
}
