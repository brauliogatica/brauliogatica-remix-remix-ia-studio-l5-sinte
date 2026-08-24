import {
  generateBreadboard,
  generatePowerModule,
  generateDIPChip,
  generateButton,
  generatePotentiometer,
  generateSpeaker,
  generateOLED,
  generateLED,
  generateResistor,
  generateCapacitor
} from './utils';
import { createWaveshareEsp32s3Lcd169Instance } from './catalog/waveshareEsp32s3Lcd169/definition';
import { createMotorolaEdge40Instance } from './catalog/motorolaEdge40/definition';
import { STANDARD_CABLE_CATALOG } from './catalog/cables/standardCables';
import { ComponentDef, WireDef } from './store';
import { v4 as uuidv4 } from 'uuid';

export const DRUM_VARIANT_ID = 'l5-electronic-drum-v1';

export const build555Circuit = (): { components: ComponentDef[], wires: WireDef[] } => {
  const pitch = 0.254;
  const getColX = (col: number) => (col - 32) * pitch; 
  
  const getRowZ = (row: string) => {
    switch (row) {
      case '0': return 0;
      case 'A': return -5.5 * pitch; case 'B': return -4.5 * pitch; case 'C': return -3.5 * pitch;
      case 'D': return -2.5 * pitch; case 'E': return -1.5 * pitch; case 'F': return 1.5 * pitch; 
      case 'G': return 2.5 * pitch;  case 'H': return 3.5 * pitch;  case 'I': return 4.5 * pitch; case 'J': return 5.5 * pitch;
      case 'TV': return -8.5 * pitch; case 'TG': return -7.5 * pitch; case 'BV': return 7.5 * pitch; case 'BG': return 8.5 * pitch;
      default: return 0;
    }
  };
  
  const getPos = (bbPos: [number, number, number], col: number, row: string): [number, number, number] => [
    bbPos[0] + getColX(col),
    bbPos[1],
    bbPos[2] + getRowZ(row)
  ];

  const components: ComponentDef[] = [];
  const wires: WireDef[] = [];
  const dupontSpec = STANDARD_CABLE_CATALOG[0];

  const getBbPin = (bb: ComponentDef, col: number, row: string) => {
    const name = `Col ${col} Row ${row}`;
    return bb.pins.find(p => p.name === name)?.id;
  };

  const doWire = (bbA: ComponentDef, c1: number, r1: string, bbB: ComponentDef, c2: number, r2: string, color: string, signalType?: string, netName?: string) => {
    const p1 = getBbPin(bbA, c1, r1);
    const p2 = getBbPin(bbB, c2, r2);
    if (p1 && p2) {
      wires.push({
        id: uuidv4(),
        startComponentId: bbA.id,
        startPinId: p1,
        endComponentId: bbB.id,
        endPinId: p2,
        color,
        cableSpec: dupontSpec,
        signalType: signalType || 'gpio',
        netName: netName || `NET_${c1}${r1}_${c2}${r2}`
      });
    }
  };

  const connectPartToBoard = (
    part: ComponentDef,
    partPinIndex: number,
    board: ComponentDef,
    column: number,
    row: string,
    color: string,
    signalType: string,
    netName: string
  ) => {
    const partPin = part.pins[partPinIndex]?.id;
    const boardPin = getBbPin(board, column, row);
    if (partPin && boardPin) {
      wires.push({
        id: uuidv4(),
        startComponentId: part.id,
        startPinId: partPin,
        endComponentId: board.id,
        endPinId: boardPin,
        color,
        cableSpec: dupontSpec,
        signalType,
        netName
      });
    }
  };

  // =========================================================================
  // 1. PCB 1: Protoboard Principal MB102 (Bus de Expansión & GPIO ESP32-S3)
  // =========================================================================
  const bbMain = generateBreadboard([0, 0, 1.4], 'bb_main', 'Protoboard MB102 (Bus Principal & GPIO)');
  const pwrMain = generatePowerModule([-7.6, 0, 1.4]);
  components.push(bbMain, pwrMain);

  // Alimentación desde Fuente MB102 a Rieles de bbMain
  const pwrOut5V = pwrMain.pins.find(p => p.name.includes('OUT2_5V'))?.id;
  const pwrOutGnd = pwrMain.pins.find(p => p.name.includes('OUT2_GND'))?.id;
  const bbMainTv1 = getBbPin(bbMain, 1, 'TV');
  const bbMainTg1 = getBbPin(bbMain, 1, 'TG');

  if (pwrOut5V && bbMainTv1) {
    wires.push({ id: uuidv4(), startComponentId: pwrMain.id, startPinId: pwrOut5V, endComponentId: bbMain.id, endPinId: bbMainTv1, color: '#ef4444', cableSpec: dupontSpec, signalType: 'power', netName: 'VCC_5V_MAIN' });
  }
  if (pwrOutGnd && bbMainTg1) {
    wires.push({ id: uuidv4(), startComponentId: pwrMain.id, startPinId: pwrOutGnd, endComponentId: bbMain.id, endPinId: bbMainTg1, color: '#18181b', cableSpec: dupontSpec, signalType: 'ground', netName: 'GND_MAIN' });
  }

  // Puente Riel Superior a Riel Inferior
  doWire(bbMain, 3, 'TV', bbMain, 3, 'BV', '#ef4444', 'power', 'VCC_5V_BUS');
  doWire(bbMain, 3, 'TG', bbMain, 3, 'BG', '#18181b', 'ground', 'GND_BUS');

  // =========================================================================
  // 2. Waveshare ESP32-S3 LCD 1.69" 240x280 IPS Development Board
  // =========================================================================
  const wsDisplay = createWaveshareEsp32s3Lcd169Instance('ws-esp32s3-lcd-main', [0, 0, -2.4]);
  components.push(wsDisplay);

  // Arnés de Cinta 12 Conductores SH1.0 directo a las columnas 26 a 37 (Fila A)
  const sh10BusSpec = STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-SH10-12P-EXP-HARNESS-20CM') || dupontSpec;

  const busChannelDefinitions = [
    { pinNum: 1,  col: 26, name: 'GPIO18',     color: '#18181b', net: 'GPIO18_FSPI_MOSI' }, // Negro
    { pinNum: 2,  col: 27, name: 'GPIO17',     color: '#dc2626', net: 'GPIO17_FSPI_MISO' }, // Rojo
    { pinNum: 3,  col: 28, name: 'GPIO16',     color: '#eab308', net: 'GPIO16_FSPI_CLK'  }, // Amarillo
    { pinNum: 4,  col: 29, name: 'GPIO3',      color: '#16a34a', net: 'GPIO3_ADC1_CH2'   }, // Verde
    { pinNum: 5,  col: 30, name: 'GPIO2',      color: '#ef4444', net: 'GPIO2_ADC1_CH1'   }, // Rojo/Café
    { pinNum: 6,  col: 31, name: 'SDA_11',     color: '#ea580c', net: 'I2C_SDA_BUS'      }, // Naranja
    { pinNum: 7,  col: 32, name: 'SCL_10',     color: '#06b6d4', net: 'I2C_SCL_BUS'      }, // Celeste/Cian
    { pinNum: 8,  col: 33, name: 'U0TXD',      color: '#2563eb', net: 'UART0_TXD'        }, // Azul
    { pinNum: 9,  col: 34, name: 'U0RXD',      color: '#7c3aed', net: 'UART0_RXD'        }, // Morado
    { pinNum: 10, col: 35, name: '3V3_SYS',    color: '#64748b', net: '3V3_SYS_POWER'    }, // Gris
    { pinNum: 11, col: 36, name: 'GND_SYS',    color: '#f8fafc', net: 'GND_SYSTEM'       }, // Blanco
    { pinNum: 12, col: 37, name: '5V_VBUS',    color: '#94a3b8', net: 'VBUS_5V_IN'       }  // Plata/Gris claro
  ];

  busChannelDefinitions.forEach(ch => {
    const wsPinId = wsDisplay.pins.find(p => p.id === `${wsDisplay.id}-pin-${ch.pinNum}`)?.id;
    const bbPinId = getBbPin(bbMain, ch.col, 'A');

    if (wsPinId && bbPinId) {
      wires.push({
        id: uuidv4(),
        startComponentId: wsDisplay.id,
        startPinId: wsPinId,
        endComponentId: bbMain.id,
        endPinId: bbPinId,
        color: ch.color,
        cableSpec: sh10BusSpec,
        signalType: ch.pinNum >= 10 ? 'power' : 'gpio',
        netName: ch.net
      });
    }
  });

  // Jumpers de distribución para Rieles de Alimentación
  doWire(bbMain, 35, 'C', bbMain, 35, 'TV', '#64748b', 'power', '3V3_RAIL');
  doWire(bbMain, 36, 'C', bbMain, 36, 'TG', '#f8fafc', 'ground', 'GND_RAIL');
  doWire(bbMain, 37, 'H', bbMain, 37, 'BV', '#94a3b8', 'power', '5V_RAIL');
  doWire(bbMain, 36, 'H', bbMain, 36, 'BG', '#f8fafc', 'ground', 'GND_RAIL');

  // =========================================================================
  // 3. Motorola Edge 40 Smartphone (Dimensity 8020 / Mali-G77)
  // =========================================================================
  const motoPhone = createMotorolaEdge40Instance('motorola-edge40-main', [11.5, 0, 0.0]);
  components.push(motoPhone);

  const usbcSpec = STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-USB-C-TO-C-PD-1M') || dupontSpec;
  const motoUsbCPin = motoPhone.pins.find(p => p.id === 'pin-usbc-port')?.id || motoPhone.pins[0]?.id;
  const wsUsbcPortPin = wsDisplay.pins.find(p => p.id.includes('usbc-port'))?.id || wsDisplay.pins.find(p => p.name.includes('USB-C'))?.id;

  if (motoUsbCPin && wsUsbcPortPin) {
    wires.push({
      id: uuidv4(),
      startComponentId: motoPhone.id,
      startPinId: motoUsbCPin,
      endComponentId: wsDisplay.id,
      endPinId: wsUsbcPortPin,
      color: '#0f172a',
      cableSpec: usbcSpec,
      signalType: 'power',
      netName: 'USB_C_PD_CDC_BUS'
    });
  }

  // =========================================================================
  // 4. PCB 2: Protoboard MB102 de Control, Audio & Sintetizador NE555
  // =========================================================================
  const bbCtrlPos: [number, number, number] = [-14.5, 0, 1.4];
  const bbCtrl = generateBreadboard(bbCtrlPos, 'bb_ctrl', 'Protoboard MB102 (Sintetizador NE555 & Lógica)');
  const pwrCtrl = generatePowerModule([-22.1, 0, 1.4]);
  components.push(bbCtrl, pwrCtrl);

  // Alimentación bbCtrl
  const pwrCtrl5V = pwrCtrl.pins.find(p => p.name.includes('OUT2_5V'))?.id;
  const pwrCtrlGnd = pwrCtrl.pins.find(p => p.name.includes('OUT2_GND'))?.id;
  const bbCtrlTv1 = getBbPin(bbCtrl, 1, 'TV');
  const bbCtrlTg1 = getBbPin(bbCtrl, 1, 'TG');

  if (pwrCtrl5V && bbCtrlTv1) {
    wires.push({ id: uuidv4(), startComponentId: pwrCtrl.id, startPinId: pwrCtrl5V, endComponentId: bbCtrl.id, endPinId: bbCtrlTv1, color: '#ef4444', cableSpec: dupontSpec, signalType: 'power', netName: 'VCC_5V_CTRL' });
  }
  if (pwrCtrlGnd && bbCtrlTg1) {
    wires.push({ id: uuidv4(), startComponentId: pwrCtrl.id, startPinId: pwrCtrlGnd, endComponentId: bbCtrl.id, endPinId: bbCtrlTg1, color: '#18181b', cableSpec: dupontSpec, signalType: 'ground', netName: 'GND_CTRL' });
  }

  doWire(bbCtrl, 3, 'TV', bbCtrl, 3, 'BV', '#ef4444', 'power', 'VCC_5V_CTRL_BUS');
  doWire(bbCtrl, 3, 'TG', bbCtrl, 3, 'BG', '#18181b', 'ground', 'GND_CTRL_BUS');

  // Integrados en bbCtrl:
  // Timer NE555 (Astable) en Columna 10
  const ic555 = generateDIPChip(getPos(bbCtrlPos, 10, '0'), 'Timer NE555', 8);
  // CD4520 Contador Dual BCD en Columna 24
  const ic4520 = generateDIPChip(getPos(bbCtrlPos, 24, '0'), 'CD4520 Contador Dual', 16);
  // CD4514 Decodificador 1-a-16 en Columna 42
  const ic4514 = generateDIPChip(getPos(bbCtrlPos, 42, '0'), 'CD4514 Decodificador 16ch', 24);
  // OLED SSD1306 0.96" I2C en Columna 56
  const oledDisplay = generateOLED(getPos(bbCtrlPos, 56, '0'));
  // Potenciómetro de Frecuencia 10kΩ
  const potFreq = generatePotentiometer(getPos(bbCtrlPos, 4, 'B'), '10kΩ');
  // Altavoz / Piezo Buzzer 8Ω
  const speaker = generateSpeaker(getPos(bbCtrlPos, 16, 'H'));
  // Capacitores y Resistencias del oscilador 555
  const capTiming = generateCapacitor(getPos(bbCtrlPos, 7, 'C'), '100nF');
  const resTiming = generateResistor(getPos(bbCtrlPos, 12, 'C'), '10kΩ', 2);
  // LED Indicador de Pulso
  const ledPulse = generateLED(getPos(bbCtrlPos, 18, 'C'), '#ef4444');

  // Controles físicos del secuenciador de batería.
  potFreq.metadata = { ...potFreq.metadata, name: 'Tempo 10k', role: 'pot_tempo' };
  const potMaster = generatePotentiometer(getPos(bbCtrlPos, 4, 'H'), '10k');
  potMaster.metadata = { ...potMaster.metadata, name: 'Master Volume 10k', role: 'pot_master' };

  const playButton = generateButton(getPos(bbCtrlPos, 23, 'B'));
  playButton.metadata = { ...playButton.metadata, name: 'START / STOP', role: 'btn_play' };
  const playLed = generateLED(getPos(bbCtrlPos, 27, 'B'), '#10b981');
  playLed.metadata = { ...playLed.metadata, name: 'RUN / CLOCK LED', role: 'led_play', color: '#10b981' };

  const channelDefinitions = [
    { name: 'KICK', ch: 0, color: '#ef4444', col: 33 },
    { name: 'SNARE', ch: 1, color: '#f97316', col: 39 },
    { name: 'HI-HAT', ch: 2, color: '#eab308', col: 45 },
    { name: 'SYNTH', ch: 3, color: '#a855f7', col: 51 }
  ];
  const channelControls = channelDefinitions.flatMap(({ name, ch, color, col }) => {
    const button = generateButton(getPos(bbCtrlPos, col, 'B'));
    button.metadata = { ...button.metadata, name: `CANAL ${name}`, role: 'btn_ch', ch };
    const led = generateLED(getPos(bbCtrlPos, col, 'D'), color);
    led.metadata = { ...led.metadata, name: `${name} SELECT`, role: 'led_ch', ch, color };
    return [button, led];
  });

  components.push(
    ic555, ic4520, ic4514, oledDisplay, potFreq, potMaster, speaker,
    capTiming, resTiming, ledPulse, playButton, playLed, ...channelControls
  );

  // Jumpers funcionales del circuito 555 en bbCtrl
  // Pin 1 (GND) Col 8.5 -> TG
  doWire(bbCtrl, 9, 'E', bbCtrl, 9, 'TG', '#18181b', 'ground', '555_GND');
  // Pin 8 (VCC) Col 8.5 -> TV
  doWire(bbCtrl, 9, 'F', bbCtrl, 9, 'TV', '#ef4444', 'power', '555_VCC');
  // Pin 4 (RESET) Col 11.5 -> TV
  doWire(bbCtrl, 12, 'F', bbCtrl, 12, 'TV', '#ef4444', 'power', '555_RESET');
  // Pin 2 (TRIG) a Pin 6 (THRESH)
  doWire(bbCtrl, 10, 'D', bbCtrl, 11, 'G', '#3b82f6', 'analog', '555_TRIG_THRESH');
  // Pin 3 (OUT) a LED de pulso y Reloj del CD4520 (Col 11 -> Col 21)
  doWire(bbCtrl, 11, 'E', bbCtrl, 21, 'E', '#10b981', 'gpio', 'CLK_PULSE_NET');

  connectPartToBoard(playButton, 0, bbCtrl, 23, 'C', '#10b981', 'gpio', 'DRUM_TRANSPORT_GATE');
  connectPartToBoard(playButton, 1, bbCtrl, 23, 'TG', '#18181b', 'ground', 'DRUM_TRANSPORT_GND');
  connectPartToBoard(playLed, 0, bbCtrl, 27, 'C', '#10b981', 'gpio', 'DRUM_RUN_LED');
  connectPartToBoard(playLed, 1, bbCtrl, 27, 'TG', '#18181b', 'ground', 'DRUM_RUN_LED_GND');
  connectPartToBoard(potFreq, 1, bbCtrl, 4, 'C', '#38bdf8', 'analog', 'DRUM_TEMPO_CV');
  connectPartToBoard(potMaster, 1, bbCtrl, 4, 'G', '#a855f7', 'analog', 'DRUM_MASTER_CV');
  channelDefinitions.forEach(({ name, col }) => {
    const button = channelControls.find(c => c.metadata.role === 'btn_ch' && c.metadata.name === `CANAL ${name}`)!;
    const led = channelControls.find(c => c.metadata.role === 'led_ch' && c.metadata.name === `${name} SELECT`)!;
    connectPartToBoard(button, 0, bbCtrl, col, 'C', '#f97316', 'gpio', `DRUM_${name}_SELECT`);
    connectPartToBoard(button, 1, bbCtrl, col, 'TG', '#18181b', 'ground', `DRUM_${name}_SELECT_GND`);
    connectPartToBoard(led, 0, bbCtrl, col, 'E', '#facc15', 'gpio', `DRUM_${name}_STATUS`);
    connectPartToBoard(led, 1, bbCtrl, col, 'TG', '#18181b', 'ground', `DRUM_${name}_STATUS_GND`);
  });

  // =========================================================================
  // 5. PCB 3: Protoboard MB102 de Matriz de Pasos 16-Step Sequencer
  // =========================================================================
  const bbStepsPos: [number, number, number] = [-14.5, 0, 7.5];
  const bbSteps = generateBreadboard(bbStepsPos, 'bb_steps', 'Protoboard MB102 (Matriz 16 Pasos LED)');
  components.push(bbSteps);

  // Alimentación y tierra compartida entre bbCtrl y bbSteps
  doWire(bbCtrl, 60, 'BV', bbSteps, 60, 'TV', '#ef4444', 'power', 'VCC_INTER_BOARD');
  doWire(bbCtrl, 60, 'BG', bbSteps, 60, 'TG', '#18181b', 'ground', 'GND_INTER_BOARD');

  // Matriz física de 16 pasos: botón de programación + LED de estado por paso.
  const stepColors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'];
  for (let s = 0; s < 16; s++) {
    const col = 10 + s * 3;
    const led = generateLED(getPos(bbStepsPos, col, 'C'), stepColors[s % 4]);
    led.metadata = { ...led.metadata, name: `STEP ${s + 1} LED`, role: 'led_step', step: s, color: stepColors[s % 4] };
    const button = generateButton(getPos(bbStepsPos, col, 'H'));
    button.metadata = { ...button.metadata, name: `STEP ${s + 1} PROGRAM`, role: 'btn_step', step: s };
    components.push(led, button);

    connectPartToBoard(button, 0, bbSteps, col, 'I', '#22c55e', 'gpio', `STEP_${s + 1}_PROGRAM`);
    connectPartToBoard(button, 1, bbSteps, col, 'TG', '#18181b', 'ground', `STEP_${s + 1}_PROGRAM_GND`);
    connectPartToBoard(led, 0, bbSteps, col, 'B', stepColors[s % 4], 'gpio', `STEP_${s + 1}_LED`);
    doWire(bbSteps, col, 'D', bbSteps, col, 'TG', '#64748b', 'ground', `LED_R_${s + 1}`);
  }

  // Bus de Datos y Control Inter-Placas (bbCtrl -> bbMain / ESP32-S3)
  // Conectar I2C SDA (Col 56 bbCtrl) al bus ESP32 (Col 31 bbMain)
  doWire(bbCtrl, 56, 'BV', bbMain, 31, 'BV', '#ea580c', 'i2c', 'I2C_SDA_INTERCONNECT');
  // Conectar I2C SCL (Col 55 bbCtrl) al bus ESP32 (Col 32 bbMain)
  doWire(bbCtrl, 55, 'BV', bbMain, 32, 'BV', '#06b6d4', 'i2c', 'I2C_SCL_INTERCONNECT');
  // Conectar Señal de Sincronización GPIO3 (Col 29 bbMain) con el Reloj 555 (Col 11 bbCtrl)
  doWire(bbMain, 29, 'BV', bbCtrl, 11, 'BV', '#16a34a', 'gpio', 'ESP32_SYNC_TRIG');

  components.forEach(component => {
    component.metadata = { ...component.metadata, variantId: DRUM_VARIANT_ID };
  });

  return { components, wires };
};
