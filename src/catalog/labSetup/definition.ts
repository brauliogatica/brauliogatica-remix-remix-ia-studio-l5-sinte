import { ComponentDef, PinDef } from '../../store';

export interface MultimeterState {
  power: boolean;
  mode: 'OFF' | 'DCV' | 'ACV' | 'DCA' | 'OHM' | 'HFE' | 'DIODE';
  range: string;
  measuredValue: number;
  displayValue: string;
  leadRed: [number, number, number] | null;
  leadBlack: [number, number, number] | null;
}

export function createKamasaDt830bInstance(id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins: PinDef[] = [
    { id: `${id}-port-10a`, position: [-0.6, 1.15, 2.2], name: '10A DC Max (Unfused)', type: 'measurement' },
    { id: `${id}-port-v-ohm-ma`, position: [0.0, 1.15, 2.2], name: 'V-Ω-mA (Fused 200mA)', type: 'measurement' },
    { id: `${id}-port-com`, position: [0.6, 1.15, 2.2], name: 'COM Common Ground (-)', type: 'measurement' },
  ];

  return {
    id,
    type: 'kamasa_dt830b',
    position,
    pins,
    metadata: {
      name: 'Multímetro Digital KAMASA DT830B (KM-1268)',
      price: 12.50,
      description: 'Multímetro digital portátil con display LCD 3.5 dígitos, selector de 20 rangos (1000V DC, 750V AC, 10A, 2MΩ, hFE) y carcasa protectora naranja de alto impacto.',
      variantId: 'KAMASA-DT830B-KM1268-REV2'
    }
  };
}

export function createKmta1AnalogInstance(id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins: PinDef[] = [
    { id: `${id}-term-pos`, position: [-1.0, 1.6, 2.0], name: '(+) Terminal Positivo DCV/mA/Ω', type: 'measurement' },
    { id: `${id}-term-neg`, position: [1.0, 1.6, 2.0], name: '(-) Terminal Común COM / Negativo', type: 'measurement' },
  ];

  return {
    id,
    type: 'kmta1_analog',
    position,
    pins,
    metadata: {
      name: 'Multímetro Analógico MODEL KMTA1-09 (2kΩ/V)',
      price: 9.80,
      description: 'Tester analógico compacto con movimiento de bobina móvil galvanométrica de alta sensibilidad, escala de espejo de paralaje y rangos de 1000V AC/DC, 500mA y x1KΩ.',
      variantId: 'KMTA1-09-ANALOG-TESTER-REV1'
    }
  };
}

export function createArduinoUnoR3Instance(id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins: PinDef[] = [];
  
  // Digital Header (Pins 0 to 13, GND, AREF, SDA, SCL)
  const digitalNames = ['D0/RX', 'D1/TX', 'D2', 'D3~', 'D4', 'D5~', 'D6~', 'D7', 'D8', 'D9~', 'D10~', 'D11~', 'D12', 'D13/LED', 'GND_D', 'AREF', 'SDA', 'SCL'];
  digitalNames.forEach((name, i) => {
    pins.push({
      id: `${id}-pin-${name.toLowerCase().replace(/[\/~]/g, '_')}`,
      position: [-1.2 + i * 0.15, 0.2, -1.1],
      name: `UNO ${name}`,
      type: 'gpio'
    });
  });

  // Power & Analog Header
  const pwrAnalog = ['IOREF', 'RESET', '3V3', '5V', 'GND_1', 'GND_2', 'VIN', 'A0', 'A1', 'A2', 'A3', 'A4/SDA', 'A5/SCL'];
  pwrAnalog.forEach((name, i) => {
    pins.push({
      id: `${id}-pin-${name.toLowerCase().replace(/[\/~]/g, '_')}`,
      position: [-1.0 + i * 0.15, 0.2, 1.1],
      name: `UNO ${name}`,
      type: name.startsWith('A') ? 'analog' : 'power'
    });
  });

  // ICSP Header
  pins.push(
    { id: `${id}-icsp-miso`, position: [0.8, 0.2, -0.1], name: 'ICSP MISO', type: 'spi' },
    { id: `${id}-icsp-sck`, position: [0.8, 0.2, 0.0], name: 'ICSP SCK', type: 'spi' },
    { id: `${id}-icsp-reset`, position: [0.8, 0.2, 0.1], name: 'ICSP RESET', type: 'gpio' },
    { id: `${id}-icsp-vcc`, position: [0.95, 0.2, -0.1], name: 'ICSP +5V', type: 'power' },
    { id: `${id}-icsp-mosi`, position: [0.95, 0.2, 0.0], name: 'ICSP MOSI', type: 'spi' },
    { id: `${id}-icsp-gnd`, position: [0.95, 0.2, 0.1], name: 'ICSP GND', type: 'ground' }
  );

  return {
    id,
    type: 'arduino_uno_r3',
    position,
    pins,
    metadata: {
      name: 'Arduino UNO R3 (ATmega328P SMD + CH340)',
      price: 6.50,
      description: 'Placa de desarrollo microcontrolada clásica con microprocesador ATmega328P a 16MHz, 14 E/S digitales (6 PWM), 6 analógicas, regulador de 5V/3.3V y puerto USB-B.',
      variantId: 'ARDUINO-UNO-R3-SMD-CH340'
    }
  };
}

export function createL293dMotorShieldInstance(id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins: PinDef[] = [
    // Terminales de tornillo de Motores
    { id: `${id}-term-m1-a`, position: [-1.2, 0.25, -1.0], name: 'M1 Motor Terminal A', type: 'motor_power' },
    { id: `${id}-term-m1-gnd`, position: [-1.0, 0.25, -1.0], name: 'M1/M2 GND Tierra Central', type: 'ground' },
    { id: `${id}-term-m1-b`, position: [-0.8, 0.25, -1.0], name: 'M1 Motor Terminal B', type: 'motor_power' },
    { id: `${id}-term-m2-a`, position: [-0.4, 0.25, -1.0], name: 'M2 Motor Terminal A', type: 'motor_power' },
    { id: `${id}-term-m2-b`, position: [-0.2, 0.25, -1.0], name: 'M2 Motor Terminal B', type: 'motor_power' },

    { id: `${id}-term-m3-a`, position: [-1.2, 0.25, 1.0], name: 'M3 Motor Terminal A', type: 'motor_power' },
    { id: `${id}-term-m3-gnd`, position: [-1.0, 0.25, 1.0], name: 'M3/M4 GND Tierra Central', type: 'ground' },
    { id: `${id}-term-m3-b`, position: [-0.8, 0.25, 1.0], name: 'M3 Motor Terminal B', type: 'motor_power' },
    { id: `${id}-term-m4-a`, position: [-0.4, 0.25, 1.0], name: 'M4 Motor Terminal A', type: 'motor_power' },
    { id: `${id}-term-m4-b`, position: [-0.2, 0.25, 1.0], name: 'M4 Motor Terminal B', type: 'motor_power' },

    // Alimentación Externa
    { id: `${id}-term-ext-pwr`, position: [0.6, 0.25, 1.0], name: 'EXT_PWR (+4.5V a +25V DC)', type: 'power' },
    { id: `${id}-term-ext-gnd`, position: [0.9, 0.25, 1.0], name: 'EXT_GND Tierra Alimentación Externa', type: 'ground' },

    // Conectores Servo
    { id: `${id}-servo1-sig`, position: [-1.2, 0.2, 0.0], name: 'SERVO_1 Señal (D9 PWM)', type: 'pwm' },
    { id: `${id}-servo1-vcc`, position: [-1.2, 0.2, 0.15], name: 'SERVO_1 +5V', type: 'power' },
    { id: `${id}-servo1-gnd`, position: [-1.2, 0.2, 0.3], name: 'SERVO_1 GND', type: 'ground' },

    { id: `${id}-servo2-sig`, position: [-1.0, 0.2, 0.0], name: 'SERVO_2 Señal (D10 PWM)', type: 'pwm' },
    { id: `${id}-servo2-vcc`, position: [-1.0, 0.2, 0.15], name: 'SERVO_2 +5V', type: 'power' },
    { id: `${id}-servo2-gnd`, position: [-1.0, 0.2, 0.3], name: 'SERVO_2 GND', type: 'ground' },
  ];

  return {
    id,
    type: 'l293d_shield',
    position,
    pins,
    metadata: {
      name: 'MH Electronics L293D Motor Drive Shield (4x DC / 2x Stepper)',
      price: 5.20,
      description: 'Shield de potencia para Arduino con 2 chips puente H dual L293D y registro 74HC595N capaz de controlar hasta 4 motores DC bidireccionales, 2 motores paso a paso y 2 servos.',
      variantId: 'MH-L293D-MOTOR-SHIELD-V1'
    }
  };
}

export function createProMiniCncSetupInstance(id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins: PinDef[] = [
    // Rieles de Alimentación de la Protoboard
    { id: `${id}-rail-vcc-top`, position: [-2.0, 0.1, -1.2], name: 'Protoboard Riel Superior (+5.0V)', type: 'power' },
    { id: `${id}-rail-gnd-top`, position: [-2.0, 0.1, -1.0], name: 'Protoboard Riel Superior (GND)', type: 'ground' },
    { id: `${id}-rail-vcc-bot`, position: [-2.0, 0.1, 1.0], name: 'Protoboard Riel Inferior (+5.0V)', type: 'power' },
    { id: `${id}-rail-gnd-bot`, position: [-2.0, 0.1, 1.2], name: 'Protoboard Riel Inferior (GND)', type: 'ground' },

    // Driver A4988 Eje 1 (Superior) - Salidas de Motor Bipolar (1A, 1B, 2A, 2B)
    { id: `${id}-a4988-1-1a`, position: [0.0, 0.2, -1.0], name: 'Stepper1 1A (Bobina A+)', type: 'motor_coil' },
    { id: `${id}-a4988-1-1b`, position: [0.2, 0.2, -1.0], name: 'Stepper1 1B (Bobina A-)', type: 'motor_coil' },
    { id: `${id}-a4988-1-2a`, position: [0.4, 0.2, -1.0], name: 'Stepper1 2A (Bobina B+)', type: 'motor_coil' },
    { id: `${id}-a4988-1-2b`, position: [0.6, 0.2, -1.0], name: 'Stepper1 2B (Bobina B-)', type: 'motor_coil' },

    // Driver A4988 Eje 2 (Medio) - Salidas de Motor Bipolar
    { id: `${id}-a4988-2-1a`, position: [0.0, 0.2, 0.0], name: 'Stepper2 1A (Bobina A+)', type: 'motor_coil' },
    { id: `${id}-a4988-2-1b`, position: [0.2, 0.2, 0.0], name: 'Stepper2 1B (Bobina A-)', type: 'motor_coil' },
    { id: `${id}-a4988-2-2a`, position: [0.4, 0.2, 0.0], name: 'Stepper2 2A (Bobina B+)', type: 'motor_coil' },
    { id: `${id}-a4988-2-2b`, position: [0.6, 0.2, 0.0], name: 'Stepper2 2B (Bobina B-)', type: 'motor_coil' },

    // Programador FTDI Basic Olimex
    { id: `${id}-ftdi-usb-dtr`, position: [2.2, 0.15, 0.4], name: 'FTDI Olimex DTR (Auto-Reset)', type: 'uart' },
    { id: `${id}-ftdi-usb-rxd`, position: [2.2, 0.15, 0.6], name: 'FTDI Olimex RXD', type: 'uart' },
    { id: `${id}-ftdi-usb-txd`, position: [2.2, 0.15, 0.8], name: 'FTDI Olimex TXD', type: 'uart' },
  ];

  return {
    id,
    type: 'pro_mini_cnc',
    position,
    pins,
    metadata: {
      name: 'Subsistema Pro Mini CNC (Arduino Pro Mini + 2x A4988 + Olimex FTDI)',
      price: 18.90,
      description: 'Ensamblaje sobre protoboard de 830 puntos con Arduino Pro Mini 5V/16MHz (ATmega328P), convertidor USB-UART Olimex FTDI Basic (MCI-TDD-00580) y 2 módulos controladores microstepping A4988 con puenteado de señales de paso/dirección.',
      variantId: 'PRO-MINI-DUAL-A4988-CNC-PROTOTYPE'
    }
  };
}

export function createWaveshareEsp32DisplayInstance(id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins: PinDef[] = [
    // Arnés plano de cables que sale del conector frontal
    { id: `${id}-wire-red`, position: [-0.6, 0.1, 1.8], name: 'Cable VDD (+5V / +3.3V DC)', type: 'power' },
    { id: `${id}-wire-black`, position: [-0.4, 0.1, 1.8], name: 'Cable GND (Tierra)', type: 'ground' },
    { id: `${id}-wire-blue`, position: [-0.2, 0.1, 1.8], name: 'Cable SPI MOSI / SDA', type: 'spi' },
    { id: `${id}-wire-green`, position: [0.0, 0.1, 1.8], name: 'Cable SPI SCK / SCL', type: 'spi' },
    { id: `${id}-wire-yellow`, position: [0.2, 0.1, 1.8], name: 'Cable Touch IRQ / TP_INT', type: 'gpio' },
    { id: `${id}-wire-orange`, position: [0.4, 0.1, 1.8], name: 'Cable Display CS (Chip Select)', type: 'gpio' },
    { id: `${id}-wire-purple`, position: [0.6, 0.1, 1.8], name: 'Cable Display DC / RS (Data/Command)', type: 'gpio' },
    { id: `${id}-wire-gray`, position: [0.8, 0.1, 1.8], name: 'Cable Display RESET', type: 'gpio' },
    
    // Conector de Batería JST
    { id: `${id}-batt-pos`, position: [0.7, 0.2, -0.6], name: 'Batería LiPo (+) 3.7V', type: 'power' },
    { id: `${id}-batt-neg`, position: [0.9, 0.2, -0.6], name: 'Batería LiPo (-) GND', type: 'ground' },
  ];

  return {
    id,
    type: 'waveshare_esp32_display',
    position,
    pins,
    metadata: {
      name: 'Waveshare ESP32 Pantalla Touch Inteligente (V2)',
      price: 24.50,
      description: 'Módulo inteligente con SoC ESP32-S3 con display táctil capacitivo en chasis acrílico, botones SMD de función (PWR, BOOT, RST, RTC), USB-C y conector plano con mazo de cables DuPont.',
      variantId: 'WAVESHARE-ESP32-TOUCH-DISPLAY-V2'
    }
  };
}

export function createMiniBreadboard170Instance(id: string, position: [number, number, number] = [0, 0, 0]): ComponentDef {
  const pins: PinDef[] = [];
  for (let col = 1; col <= 17; col++) {
    pins.push(
      { id: `${id}-pin-t-${col}`, position: [-1.2 + col * 0.14, 0.1, -0.4], name: `MiniBB Col ${col} Top (A-E)`, type: 'tie_point' },
      { id: `${id}-pin-b-${col}`, position: [-1.2 + col * 0.14, 0.1, 0.4], name: `MiniBB Col ${col} Bot (F-J)`, type: 'tie_point' }
    );
  }

  return {
    id,
    type: 'mini_breadboard_170',
    position,
    pins,
    metadata: {
      name: 'Mini Protoboard Blanca SYB-170 (170 Puntos)',
      price: 1.20,
      description: 'Protoboard compacta de 170 puntos de inserción con tira adhesiva inferior para prototipado rápido de sensores o circuitos discretos.',
      variantId: 'MINI-PROTOBOARD-SYB170-WHITE'
    }
  };
}
