import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number;
  type: 'power' | 'gnd' | 'data' | 'clock' | 'control' | 'analog' | 'rf';
  description: string;
}

export const DAC904_VARIANTS = {
  ELECDEMO_MODULE: 'elecdemo.module.dac904_14bit_165msps.rev_a',
  TI_IC_TSSOP28: 'ti.dac.dac904e.tssop28.rev_c'
} as const;

export const DAC904_EVIDENCE_SOURCES = [
  {
    id: 'elecdemo_dac904_module_spec',
    title: 'ElecDemo DAC904 High-Speed 14-Bit 165MSPS Waveform Generator Module Technical Specification',
    url: 'https://elecdemo.aliexpress.com',
    sourceType: 'datasheet' as const,
    claims: [
      'Resolution: 14-bit parallel CMOS digital input (D0 to D13)',
      'Update Rate: 165 MSPS maximum sampling rate (tested to 200 MSPS)',
      '-3dB Analog Bandwidth: 40 MHz with onboard 5th-order reconstruction LC filter',
      'Sinusoidal / Waveform Output Range: DC to 55 MHz (55MHz @ 165MSPS)',
      'Output Voltage Range: ±0.4Vpp to ±5.0Vpp (±5Vpp @ High-Z; ±2.5Vpp @ 50-ohm termination)',
      'Output Stage: High-speed low-distortion op-amp buffer with 50mA current driving capability',
      'Reference Voltage: 1.24V internal bandgap reference with jumper selector for external reference',
      'Power Supply: Single +5V DC input via screw terminal or 2.54mm pin header (consumes ~66mA idle, 330mW)',
      'Digital Logic Level: 3.3V / 5.0V TTL/CMOS compatible',
      'Physical Connectors: 2x10 XH2.54 header (data + clk), 2-pin screw terminal (+5V/GND), gold SMA female jack, 2-pin XH2.54 analog header (OUT/GND)',
      'Board Dimensions: 56mm x 39mm x 23mm, FR4 4-layer black core PCB, weight 22g'
    ]
  },
  {
    id: 'ti_dac904_datasheet',
    title: 'Texas Instruments / Burr-Brown DAC904 14-Bit, 165MSPS SpeedPlus Digital-to-Analog Converter Datasheet (SBAS095)',
    url: 'https://www.ti.com/lit/ds/symlink/dac904.pdf',
    sourceType: 'datasheet' as const,
    claims: [
      'Advanced segmented current-source DAC architecture for high SFDR (>68dBc @ 20.2MHz)',
      'Glitch Energy: 3 pV-s ultra-low glitch impulse',
      'Differential Current Outputs (IOUT1, IOUT2): 2mA to 20mA full-scale range set by RSET',
      'Single Supply Operation: +2.7V to +5.5V',
      'Input Latches: Edge-triggered on positive CLK edge with 1.5ns setup time and 0.5ns hold time',
      'Power Down Mode: PD pin reduces current consumption to < 1mA in sleep state'
    ]
  }
];

// Asignación de pines de la interfaz de datos y control de la placa (J1 2x10 + Bloques de potencia y salida)
export const DAC904_MODULE_PINS: PinSignal[] = [
  // J1 Conector Principal 2x10 (Paso 2.54mm)
  { pinNumber: 1, name: 'D0', defaultNet: 'DAC_D0', voltage: 3.3, type: 'data', description: 'Data Bit 0 (LSB)' },
  { pinNumber: 2, name: 'D1', defaultNet: 'DAC_D1', voltage: 3.3, type: 'data', description: 'Data Bit 1' },
  { pinNumber: 3, name: 'D2', defaultNet: 'DAC_D2', voltage: 3.3, type: 'data', description: 'Data Bit 2' },
  { pinNumber: 4, name: 'D3', defaultNet: 'DAC_D3', voltage: 3.3, type: 'data', description: 'Data Bit 3' },
  { pinNumber: 5, name: 'D4', defaultNet: 'DAC_D4', voltage: 3.3, type: 'data', description: 'Data Bit 4' },
  { pinNumber: 6, name: 'D5', defaultNet: 'DAC_D5', voltage: 3.3, type: 'data', description: 'Data Bit 5' },
  { pinNumber: 7, name: 'D6', defaultNet: 'DAC_D6', voltage: 3.3, type: 'data', description: 'Data Bit 6' },
  { pinNumber: 8, name: 'D7', defaultNet: 'DAC_D7', voltage: 3.3, type: 'data', description: 'Data Bit 7' },
  { pinNumber: 9, name: 'D8', defaultNet: 'DAC_D8', voltage: 3.3, type: 'data', description: 'Data Bit 8' },
  { pinNumber: 10, name: 'D9', defaultNet: 'DAC_D9', voltage: 3.3, type: 'data', description: 'Data Bit 9' },
  { pinNumber: 11, name: 'D10', defaultNet: 'DAC_D10', voltage: 3.3, type: 'data', description: 'Data Bit 10' },
  { pinNumber: 12, name: 'D11', defaultNet: 'DAC_D11', voltage: 3.3, type: 'data', description: 'Data Bit 11' },
  { pinNumber: 13, name: 'D12', defaultNet: 'DAC_D12', voltage: 3.3, type: 'data', description: 'Data Bit 12' },
  { pinNumber: 14, name: 'D13', defaultNet: 'DAC_D13', voltage: 3.3, type: 'data', description: 'Data Bit 13 (MSB)' },
  { pinNumber: 15, name: 'CLK', defaultNet: 'DAC_CLK', voltage: 3.3, type: 'clock', description: 'Clock Input (Pos Edge Trigger, up to 165MSPS)' },
  { pinNumber: 16, name: 'GND_1', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Digital Ground' },
  { pinNumber: 17, name: 'GND_2', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Digital Ground' },
  { pinNumber: 18, name: 'GND_3', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Digital Ground' },
  { pinNumber: 19, name: '+5V_HDR', defaultNet: 'VCC_5V', voltage: 5.0, type: 'power', description: '+5V Power Input (Header)' },
  { pinNumber: 20, name: 'GND_4', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Digital Ground' },

  // Bloque de terminales de tornillo (P2)
  { pinNumber: 21, name: 'PWR_+5V', defaultNet: 'VCC_5V', voltage: 5.0, type: 'power', description: '+5V DC Main Power Terminal' },
  { pinNumber: 22, name: 'PWR_GND', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Power Return / Ground Terminal' },

  // Salidas Analógicas (Conector SMA + Header XH2.54)
  { pinNumber: 23, name: 'SMA_OUT', defaultNet: 'DAC_ANALOG_OUT', voltage: 5.0, type: 'rf', description: 'SMA RF Analog Output (±5Vpp Max / 50Ω)' },
  { pinNumber: 24, name: 'SMA_GND', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'SMA RF Ground Shield' },
  { pinNumber: 25, name: 'HEADER_OUT', defaultNet: 'DAC_ANALOG_OUT', voltage: 5.0, type: 'analog', description: 'Analog Output Pin (XH2.54)' },
  { pinNumber: 26, name: 'HEADER_GND', defaultNet: 'GND', voltage: 0, type: 'gnd', description: 'Analog Ground Pin (XH2.54)' },

  // Control y Referencia (Jumpers)
  { pinNumber: 27, name: 'PD', defaultNet: 'DAC_PD', voltage: 3.3, type: 'control', description: 'Power Down Control (High = Sleep, Low = Active)' },
  { pinNumber: 28, name: 'EXT_VREF', defaultNet: 'EXT_VREF', voltage: 1.24, type: 'analog', description: 'External Voltage Reference Input Pad' }
];

export function createDac904ModuleInstance(instanceId: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins = DAC904_MODULE_PINS.map(pin => {
    let px = 0;
    let py = 0.2;
    let pz = 0;

    if (pin.pinNumber <= 20) {
      // Conector 2x10 a la izquierda
      const row = (pin.pinNumber - 1) % 2; // 0 o 1
      const col = Math.floor((pin.pinNumber - 1) / 2); // 0 a 9
      px = -2.2 + row * 0.254;
      pz = -1.5 + col * 0.32;
    } else if (pin.pinNumber === 21) {
      // Terminal Tornillo +5V (arriba izquierda)
      px = -0.7;
      pz = -1.6;
    } else if (pin.pinNumber === 22) {
      // Terminal Tornillo GND (arriba izquierda)
      px = -1.2;
      pz = -1.6;
    } else if (pin.pinNumber === 23 || pin.pinNumber === 24) {
      // Conector SMA a la derecha
      px = 2.7;
      pz = 0.2 + (pin.pinNumber === 23 ? 0 : 0.2);
    } else if (pin.pinNumber === 25 || pin.pinNumber === 26) {
      // Header XH2.54 de salida
      px = 2.0;
      pz = -0.8 + (pin.pinNumber === 25 ? 0 : 0.254);
    } else if (pin.pinNumber === 27) {
      // Jumper PD
      px = -0.4;
      pz = 0.8;
    } else {
      // Pad EXT_VREF
      px = -0.6;
      pz = 1.4;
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
    type: 'dac904_module',
    position,
    pins,
    metadata: {
      name: 'ElecDemo DAC904 14-Bit 165MSPS High-Speed DAC',
      price: 14.50,
      url: 'https://elecdemo.aliexpress.com',
      description: 'Generador de formas de onda DAC de alta velocidad de 14 bits (165 MSPS) con filtro LC de reconstrucción de 40MHz, etapa de acondicionamiento analógico de ±5Vpp / 50mA y salida coaxial SMA.',
      variantId: DAC904_VARIANTS.ELECDEMO_MODULE,
      role: 'high_speed_dac'
    }
  };
}
