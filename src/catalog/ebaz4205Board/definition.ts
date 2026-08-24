import { ComponentDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  fpgaPin: string;
  voltage: number;
  type: 'power' | 'gnd' | 'gpio' | 'tmds' | 'uart' | 'jtag' | 'special';
  description: string;
}

export const EBAZ4205_VARIANT_ID = 'xilinx.zynq7000.ebaz4205_xc7z010.rev_mod';

export const EBAZ4205_EVIDENCE_SOURCES = [
  {
    id: 'ebaz4205_xc7z010_listing_evidence',
    title: 'EBAZ4205 XC7Z010 Zynq-7000 Development Board with Welded Parts',
    url: 'https://github.com/lemariva/uPyZynq / AliExpress Listing',
    sourceType: 'datasheet_and_listing' as const,
    claims: [
      'SoC: Xilinx Zynq-7000 XC7Z010-1CLG400 (Dual ARM Cortex-A9 @ 667MHz + 28K Logic Cells Artix-7 FPGA fabric)',
      'RAM: 256MB (or 512MB) Winbond DDR3 SDRAM (16-bit wide bus, 1066 MT/s)',
      'Storage: 128MB SLC NAND Flash (MT29F1G08) + Welded MicroSD / TF Card Slot for standalone boot',
      'Clock: Welded 33.333MHz canned active crystal oscillator replacing/adding PS clock for independent boot',
      'Connectors: RJ45 10/100M Ethernet (IP101GR PHY), 3x 20-pin (2x10P) IDC expansion headers (DATA1, DATA2, DATA3)',
      'Welded Headers: J1 4-Pin UART Console header + J2 14-Pin (2x7P) JTAG Programming header',
      'Power Mod: Welded D2/D3 diodes enabling 5V to 12V direct DC input via terminal/jack without miner backplane',
      'PCB Dimensions: 85mm x 85mm (3.35 in x 3.35 in) 4-layer FR4 PCB with mounting holes in 4 corners'
    ]
  }
];

export const EBAZ4205_DATA1_PINS: PinSignal[] = [
  { pinNumber: 1, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 2, name: '5V', fpgaPin: 'VCC_5V', voltage: 5.0, type: 'power', description: '5V Input/Output Rail' },
  { pinNumber: 3, name: 'A20', fpgaPin: 'A20 (IO_L2N_T0_AD8N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS D2-' },
  { pinNumber: 4, name: 'H16', fpgaPin: 'H16 (IO_L13P_T2_MRCC_35)', voltage: 3.3, type: 'uart', description: 'Bank 35 PL IO / UART RX' },
  { pinNumber: 5, name: 'B19', fpgaPin: 'B19 (IO_L2P_T0_AD8P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS D2+' },
  { pinNumber: 6, name: 'B20', fpgaPin: 'B20 (IO_L1N_T0_AD0N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS D1-' },
  { pinNumber: 7, name: 'C20', fpgaPin: 'C20 (IO_L1P_T0_AD0P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS D1+' },
  { pinNumber: 8, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 9, name: 'H17', fpgaPin: 'H17 (IO_L13N_T2_MRCC_35)', voltage: 3.3, type: 'uart', description: 'Bank 35 PL IO / UART TX' },
  { pinNumber: 10, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 11, name: 'D20', fpgaPin: 'D20 (IO_L4N_T0_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS D0-' },
  { pinNumber: 12, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 13, name: 'H18', fpgaPin: 'H18 (IO_L14N_T2_AD4N_SRCC_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / User LED' },
  { pinNumber: 14, name: 'D18', fpgaPin: 'D18 (IO_L3N_T0_DQS_AD1N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / PWM' },
  { pinNumber: 15, name: 'F20', fpgaPin: 'F20 (IO_L15N_T2_DQS_AD12N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS CLK-' },
  { pinNumber: 16, name: 'D19', fpgaPin: 'D19 (IO_L4P_T0_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS D0+' },
  { pinNumber: 17, name: 'F19', fpgaPin: 'F19 (IO_L15P_T2_DQS_AD12P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / TMDS CLK+' },
  { pinNumber: 18, name: 'E19', fpgaPin: 'E19 (IO_L5N_T0_AD9N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO / User LED' },
  { pinNumber: 19, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 20, name: 'K17', fpgaPin: 'K17 (IO_L12P_T1_MRCC_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' }
];

export const EBAZ4205_DATA2_PINS: PinSignal[] = [
  { pinNumber: 1, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 2, name: '5V', fpgaPin: 'VCC_5V', voltage: 5.0, type: 'power', description: '5V Input/Output Rail' },
  { pinNumber: 3, name: 'G20', fpgaPin: 'G20 (IO_L22N_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 4, name: 'J18', fpgaPin: 'J18 (IO_L14P_T2_AD4P_SRCC_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 5, name: 'G19', fpgaPin: 'G19 (IO_L22P_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 6, name: 'H20', fpgaPin: 'H20 (IO_L17N_T2_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 7, name: 'J19', fpgaPin: 'J19 (IO_L10N_T1_AD11N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 8, name: 'K18', fpgaPin: 'K18 (IO_L12N_T1_MRCC_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 9, name: 'K19', fpgaPin: 'K19 (IO_L10P_T1_AD11P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 10, name: 'J20', fpgaPin: 'J20 (IO_L17P_T2_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 11, name: 'L16', fpgaPin: 'L16 (IO_L11P_T1_SRCC_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 12, name: 'L19', fpgaPin: 'L19 (IO_L9P_T1_DQS_AD3P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 13, name: 'M17', fpgaPin: 'M17 (IO_L8P_T1_AD10P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 14, name: 'L20', fpgaPin: 'L20 (IO_L9N_T1_DQS_AD3N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 15, name: 'M18', fpgaPin: 'M18 (IO_L8N_T1_AD10N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 16, name: 'L17', fpgaPin: 'L17 (IO_L11N_T1_SRCC_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 17, name: 'M19', fpgaPin: 'M19 (IO_L7P_T1_AD2P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 18, name: 'M20', fpgaPin: 'M20 (IO_L7N_T1_AD2N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 19, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 20, name: 'K14', fpgaPin: 'K14 (IO_L20P_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' }
];

export const EBAZ4205_DATA3_PINS: PinSignal[] = [
  { pinNumber: 1, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 2, name: '5V', fpgaPin: 'VCC_5V', voltage: 5.0, type: 'power', description: '5V Input/Output Rail' },
  { pinNumber: 3, name: 'A19', fpgaPin: 'A19 (IO_L24P_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 4, name: 'N17', fpgaPin: 'N17 (IO_L21P_T3_DQS_AD14P_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 5, name: 'B18', fpgaPin: 'B18 (IO_L24N_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 6, name: 'P18', fpgaPin: 'P18 (IO_L23N_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 7, name: 'N20', fpgaPin: 'N20 (IO_L18N_T2_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 8, name: 'N18', fpgaPin: 'N18 (IO_L21N_T3_DQS_AD14N_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 9, name: 'P20', fpgaPin: 'P20 (IO_L18P_T2_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 10, name: 'P19', fpgaPin: 'P19 (IO_L23P_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 11, name: 'R19', fpgaPin: 'R19 (IO_L19P_T3_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 12, name: 'T20', fpgaPin: 'T20 (IO_L16N_T2_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 13, name: 'T19', fpgaPin: 'T19 (IO_L19N_T3_VREF_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 14, name: 'U20', fpgaPin: 'U20 (IO_L16P_T2_35)', voltage: 3.3, type: 'gpio', description: 'Bank 35 PL IO' },
  { pinNumber: 15, name: 'V20', fpgaPin: 'V20 (IO_L14P_T2_SRCC_34)', voltage: 3.3, type: 'gpio', description: 'Bank 34 PL IO' },
  { pinNumber: 16, name: 'W20', fpgaPin: 'W20 (IO_L16N_T2_34)', voltage: 3.3, type: 'gpio', description: 'Bank 34 PL IO' },
  { pinNumber: 17, name: 'W19', fpgaPin: 'W19 (IO_L16P_T2_34)', voltage: 3.3, type: 'gpio', description: 'Bank 34 PL IO' },
  { pinNumber: 18, name: 'Y19', fpgaPin: 'Y19 (IO_L17N_T2_34)', voltage: 3.3, type: 'gpio', description: 'Bank 34 PL IO' },
  { pinNumber: 19, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Power Ground' },
  { pinNumber: 20, name: 'Y18', fpgaPin: 'Y18 (IO_L17P_T2_34)', voltage: 3.3, type: 'gpio', description: 'Bank 34 PL IO' }
];

export const EBAZ4205_J1_UART_PINS: PinSignal[] = [
  { pinNumber: 1, name: '3V3', fpgaPin: 'VCC_3V3', voltage: 3.3, type: 'power', description: '3.3V Power' },
  { pinNumber: 2, name: 'RX', fpgaPin: 'UART1_RX (PS MIO 25 / PL H16)', voltage: 3.3, type: 'uart', description: 'UART Console RX' },
  { pinNumber: 3, name: 'TX', fpgaPin: 'UART1_TX (PS MIO 24 / PL H17)', voltage: 3.3, type: 'uart', description: 'UART Console TX' },
  { pinNumber: 4, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' }
];

export const EBAZ4205_J2_JTAG_PINS: PinSignal[] = [
  { pinNumber: 1, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' },
  { pinNumber: 2, name: 'VREF', fpgaPin: 'VCC_3V3', voltage: 3.3, type: 'power', description: 'JTAG VREF 3.3V' },
  { pinNumber: 3, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' },
  { pinNumber: 4, name: 'TMS', fpgaPin: 'PS_TMS', voltage: 3.3, type: 'jtag', description: 'JTAG Test Mode Select' },
  { pinNumber: 5, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' },
  { pinNumber: 6, name: 'TCK', fpgaPin: 'PS_TCK', voltage: 3.3, type: 'jtag', description: 'JTAG Test Clock' },
  { pinNumber: 7, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' },
  { pinNumber: 8, name: 'TDO', fpgaPin: 'PS_TDO', voltage: 3.3, type: 'jtag', description: 'JTAG Test Data Out' },
  { pinNumber: 9, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' },
  { pinNumber: 10, name: 'TDI', fpgaPin: 'PS_TDI', voltage: 3.3, type: 'jtag', description: 'JTAG Test Data In' },
  { pinNumber: 11, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' },
  { pinNumber: 12, name: 'NC', fpgaPin: 'NC', voltage: 0, type: 'special', description: 'No Connect' },
  { pinNumber: 13, name: 'GND', fpgaPin: 'GND', voltage: 0, type: 'gnd', description: 'Ground' },
  { pinNumber: 14, name: 'SRST_B', fpgaPin: 'PS_SRST_B', voltage: 3.3, type: 'special', description: 'System Reset Input' }
];

export const createEbaz4205Instance = (id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef => {
  const pitch = 0.254;
  const boardWidth = 33.5 * pitch; // ~85mm
  const boardLength = 33.5 * pitch; // ~85mm
  const pins: any[] = [];

  // Helper for IDC 20-pin headers on bottom edge
  const addIDC = (centerX: number, centerZ: number, prefix: string, pinSignals: PinSignal[]) => {
    for (let i = 0; i < 10; i++) {
      const x = centerX + (i - 4.5) * pitch;
      const sig1: PinSignal = pinSignals[i * 2] || { pinNumber: i * 2 + 1, name: `${prefix}_${i * 2 + 1}`, fpgaPin: 'IO', voltage: 3.3, type: 'gpio', description: '' };
      const sig2: PinSignal = pinSignals[i * 2 + 1] || { pinNumber: i * 2 + 2, name: `${prefix}_${i * 2 + 2}`, fpgaPin: 'IO', voltage: 3.3, type: 'gpio', description: '' };

      pins.push({
        id: `${id}_${prefix}_${i * 2 + 1}`,
        name: `${prefix}.${i * 2 + 1}: ${sig1.name}`,
        voltage: sig1.voltage ?? 3.3,
        type: sig1.type ?? 'gpio',
        position: [x, 0.2, centerZ - pitch / 2]
      });
      pins.push({
        id: `${id}_${prefix}_${i * 2 + 2}`,
        name: `${prefix}.${i * 2 + 2}: ${sig2.name}`,
        voltage: sig2.voltage ?? 3.3,
        type: sig2.type ?? 'gpio',
        position: [x, 0.2, centerZ + pitch / 2]
      });
    }
  };

  // Add DATA1, DATA2, DATA3 headers along the bottom edge (Z = +14.25 * pitch)
  addIDC(11.15 * pitch, boardLength / 2 - 2.5 * pitch, 'DATA1', EBAZ4205_DATA1_PINS);
  addIDC(0.15 * pitch, boardLength / 2 - 2.5 * pitch, 'DATA2', EBAZ4205_DATA2_PINS);
  addIDC(-10.85 * pitch, boardLength / 2 - 2.5 * pitch, 'DATA3', EBAZ4205_DATA3_PINS);

  // Add J1 UART Header (4 pins) next to RJ45 on top edge
  for (let i = 0; i < 4; i++) {
    const sig = EBAZ4205_J1_UART_PINS[i];
    pins.push({
      id: `${id}_J1_${i + 1}`,
      name: `J1.${i + 1}: ${sig.name}`,
      voltage: sig.voltage,
      type: sig.type,
      position: [(-7.5 + i * 1.0) * pitch, 0.2, -boardLength / 2 + 3.0 * pitch]
    });
  }

  // Add J2 JTAG Header (14 pins - 2x7)
  for (let r = 0; r < 7; r++) {
    const sig1 = EBAZ4205_J2_JTAG_PINS[r * 2];
    const sig2 = EBAZ4205_J2_JTAG_PINS[r * 2 + 1];
    pins.push({
      id: `${id}_J2_${r * 2 + 1}`,
      name: `J2.${r * 2 + 1}: ${sig1.name}`,
      voltage: sig1.voltage,
      type: sig1.type,
      position: [6.0 * pitch, 0.2, (-2.5 + r * 1.0) * pitch]
    });
    pins.push({
      id: `${id}_J2_${r * 2 + 2}`,
      name: `J2.${r * 2 + 2}: ${sig2.name}`,
      voltage: sig2.voltage,
      type: sig2.type,
      position: [7.0 * pitch, 0.2, (-2.5 + r * 1.0) * pitch]
    });
  }

  // Add Power Input Terminal (4 pins on top right)
  pins.push({
    id: `${id}_PWR_1`,
    name: 'PWR: +5V_IN',
    voltage: 5.0,
    type: 'power',
    position: [12.0 * pitch, 0.2, -boardLength / 2 + 1.5 * pitch]
  });
  pins.push({
    id: `${id}_PWR_2`,
    name: 'PWR: GND',
    voltage: 0.0,
    type: 'gnd',
    position: [13.0 * pitch, 0.2, -boardLength / 2 + 1.5 * pitch]
  });

  return {
    id,
    type: 'ebaz4205_fpga',
    position,
    pins,
    metadata: {
      name: 'EBAZ4205 Zynq-7010 FPGA Board (Welded Mod)',
      price: 18.00,
      description: 'Xilinx Zynq-7000 XC7Z010 FPGA board with welded 33.333MHz crystal, MicroSD slot, UART & JTAG headers, and power diode mod',
      variantId: EBAZ4205_VARIANT_ID,
      url: 'https://github.com/lemariva/uPyZynq'
    }
  };
};
