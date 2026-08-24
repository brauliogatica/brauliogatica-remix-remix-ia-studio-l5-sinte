import { ComponentDef, PinDef } from './store';
import { v4 as uuidv4 } from 'uuid';

export const generateEBAZ4206 = (position: [number, number, number]): ComponentDef => {
  const pitch = 0.254;
  const length = 34 * pitch;
  const pins: PinDef[] = [];
  
  // Create 20-pin IDC headers for DATA1, DATA2, DATA3
  const addIDC = (centerX: number, centerZ: number, prefix: string) => {
    for (let i = 0; i < 10; i++) {
      const x = centerX + (i - 4.5) * pitch;
      pins.push({ id: uuidv4(), name: `${prefix}_${i*2 + 1}`, position: [x, 0, centerZ - pitch/2] });
      pins.push({ id: uuidv4(), name: `${prefix}_${i*2 + 2}`, position: [x, 0, centerZ + pitch/2] });
    }
  };
  
  addIDC(11.15 * pitch, length/2 - 2.5 * pitch, "DATA1");
  addIDC(0.15 * pitch, length/2 - 2.5 * pitch, "DATA2");
  addIDC(-10.85 * pitch, length/2 - 2.5 * pitch, "DATA3");

  return { id: uuidv4(), type: 'fpga_board', position, pins, metadata: { name: 'EBAZ4206 Zynq-7020', price: 46.00 } };
};

export const generateDIPChip = (position: [number, number, number], name: string, pinCount: number): ComponentDef => {
  const pins: PinDef[] = [];
  const cols = pinCount / 2;
  const pitch = 0.254; 
  let width = 0.762;
  if (name.includes('ESP32') || name.includes('CD4514')) width = 1.524;
  for (let i = 0; i < cols; i++) {
    const x = (i - (cols - 1) / 2) * pitch;
    pins.push({ id: uuidv4(), name: `Pin ${i + 1}`, position: [x, 0, -width / 2] });
    pins.push({ id: uuidv4(), name: `Pin ${pinCount - i}`, position: [x, 0, width / 2] });
  }
  return { id: uuidv4(), type: 'chip', position, pins, metadata: { name, price: 0.50, rowSpacing: width, cols } };
};

export const generateBreadboard = (position: [number, number, number], idStr?: string, name?: string): ComponentDef => {
    const pins: PinDef[] = [];
    const columns = 63;
    const pitch = 0.254;
    for (let c = 0; c < columns; c++) {
        const x = (c - (columns - 1) / 2) * pitch;
        // Top power rails (+V and GND)
        pins.push({ id: uuidv4(), name: `Col ${c+1} Row TV`, position: [x, 0, -8.5 * pitch] });
        pins.push({ id: uuidv4(), name: `Col ${c+1} Row TG`, position: [x, 0, -7.5 * pitch] });
        // Terminal rows A-E
        for (let r = 0; r < 5; r++) {
            pins.push({ id: uuidv4(), name: `Col ${c+1} Row ${['A','B','C','D','E'][r]}`, position: [x, 0, (-5.5 + r) * pitch] });
        }
        // Terminal rows F-J
        for (let r = 0; r < 5; r++) {
            pins.push({ id: uuidv4(), name: `Col ${c+1} Row ${['F','G','H','I','J'][r]}`, position: [x, 0, (1.5 + r) * pitch] });
        }
        // Bottom power rails (+V and GND)
        pins.push({ id: uuidv4(), name: `Col ${c+1} Row BV`, position: [x, 0, 7.5 * pitch] });
        pins.push({ id: uuidv4(), name: `Col ${c+1} Row BG`, position: [x, 0, 8.5 * pitch] });
    }
    return { id: idStr || uuidv4(), type: 'breadboard', position, pins, metadata: { name: name || 'Protoboard MB102', price: 3.5 } };
};

export const generateLED = (position: [number, number, number], color: string): ComponentDef => {
  const pitch = 0.254;
  return { id: uuidv4(), type: 'led', position, pins: [ { id: uuidv4(), name: 'Anode', position: [-pitch/2, 0, 0] }, { id: uuidv4(), name: 'Cathode', position: [pitch/2, 0, 0] } ], metadata: { name: `LED ${color}`, price: 0.1, color } };
};

export const generateButton = (position: [number, number, number]): ComponentDef => {
  const pitch = 0.254;
  return { id: uuidv4(), type: 'button', position, pins: [ { id: uuidv4(), name: 'T1', position: [-pitch, 0, -pitch] }, { id: uuidv4(), name: 'T2', position: [pitch, 0, -pitch] }, { id: uuidv4(), name: 'T3', position: [-pitch, 0, pitch] }, { id: uuidv4(), name: 'T4', position: [pitch, 0, pitch] } ], metadata: { name: 'Push Button', price: 0.2 } };
};

export const generateToggleButton = (position: [number, number, number]): ComponentDef => {
  const pitch = 0.254;
  return { id: uuidv4(), type: 'toggle', position, pins: [ { id: uuidv4(), name: 'T1', position: [-pitch, 0, -pitch] }, { id: uuidv4(), name: 'T2', position: [pitch, 0, -pitch] }, { id: uuidv4(), name: 'T3', position: [-pitch, 0, pitch] }, { id: uuidv4(), name: 'T4', position: [pitch, 0, pitch] } ], metadata: { name: 'Toggle Switch', price: 0.5 } };
};

export const generateDiode = (position: [number, number, number], spanCols: number = 2): ComponentDef => {
  const length = spanCols * 0.254;
  return { id: uuidv4(), type: 'diode', position, pins: [ { id: uuidv4(), name: 'Anode', position: [-length/2, 0, 0] }, { id: uuidv4(), name: 'Cathode', position: [length/2, 0, 0] } ], metadata: { name: `1N4148 Diode`, price: 0.05 } };
};

export const generateResistor = (position: [number, number, number], value: string, spanCols: number = 2): ComponentDef => {
  const length = spanCols * 0.254;
  return { id: uuidv4(), type: 'resistor', position, pins: [ { id: uuidv4(), name: 'P1', position: [-length/2, 0, 0] }, { id: uuidv4(), name: 'P2', position: [length/2, 0, 0] } ], metadata: { name: `Resistor ${value}`, price: 0.05, value } };
};

export const generateCapacitor = (position: [number, number, number], value: string): ComponentDef => {
  const pitch = 0.254;
  return { id: uuidv4(), type: 'capacitor', position, pins: [ { id: uuidv4(), name: 'P1', position: [-pitch/2, 0, 0] }, { id: uuidv4(), name: 'P2', position: [pitch/2, 0, 0] } ], metadata: { name: `Capacitor ${value}`, price: 0.1, value } };
};

export const generatePotentiometer = (position: [number, number, number], value: string): ComponentDef => {
  const pitch = 0.254;
  return { id: uuidv4(), type: 'potentiometer', position, pins: [ { id: uuidv4(), name: 'Pin 1', position: [-pitch, 0, 0] }, { id: uuidv4(), name: 'Wiper', position: [0, 0, 0] }, { id: uuidv4(), name: 'Pin 3', position: [pitch, 0, 0] } ], metadata: { name: `Potentiometer ${value}`, price: 0.5, value } };
};

export const generateSpeaker = (position: [number, number, number]): ComponentDef => {
  const pitch = 0.254;
  return { id: uuidv4(), type: 'speaker', position, pins: [ { id: uuidv4(), name: 'Positive', position: [-pitch, 0, 0] }, { id: uuidv4(), name: 'Negative', position: [pitch, 0, 0] } ], metadata: { name: 'Mini Speaker 8Ω', price: 1.5 } };
};

export const generatePowerModule = (position: [number, number, number]): ComponentDef => {
  const pins: PinDef[] = [
    { id: uuidv4(), name: 'OUT1_3V3', position: [-0.5, 0.1, -0.2] }, { id: uuidv4(), name: 'OUT1_GND', position: [-0.5, 0.1, 0.2] },
    { id: uuidv4(), name: 'OUT2_5V', position: [0.5, 0.1, -0.2] }, { id: uuidv4(), name: 'OUT2_GND', position: [0.5, 0.1, 0.2] },
  ];
  return { id: uuidv4(), type: 'power', position, pins, metadata: { name: 'MB102 Power Supply', price: 1.2 } }
}

export const generateOLED = (position: [number, number, number]): ComponentDef => {
  const pitch = 0.254;
  return {
    id: uuidv4(), type: 'oled', position,
    pins: [
      { id: uuidv4(), name: 'GND', position: [-1.5 * pitch, 0, -0.4] },
      { id: uuidv4(), name: 'VCC', position: [-0.5 * pitch, 0, -0.4] },
      { id: uuidv4(), name: 'SCL', position: [0.5 * pitch, 0, -0.4] },
      { id: uuidv4(), name: 'SDA', position: [1.5 * pitch, 0, -0.4] }
    ],
    metadata: { name: 'OLED Display 0.96"', price: 4.5 }
  };
};
