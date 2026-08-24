import { useState } from 'react';
import { Package2, Cpu, Battery, ChevronUp, ChevronDown, Monitor, Volume2, ToggleLeft, Disc, Sliders, Gauge, Radio, CircuitBoard } from 'lucide-react';
import { useStore } from '../../store';
import { findCleanSpawnPosition } from '../../utils/layoutManager';
import {
  generateBreadboard,
  generateDIPChip,
  generateLED,
  generateButton,
  generateToggleButton,
  generateDiode,
  generateResistor,
  generateCapacitor,
  generatePotentiometer,
  generateSpeaker,
  generatePowerModule,
  generateOLED
} from '../../utils';
import { createWaveshareEsp32s3Lcd169Instance } from '../../catalog/waveshareEsp32s3Lcd169/definition';
import { createMotorolaEdge40Instance } from '../../catalog/motorolaEdge40/definition';
import { createAllwinnerV851sInstance } from '../../catalog/allwinnerV851s/definition';
import { createLuckfoxPicoPlusInstance } from '../../catalog/luckfoxPicoPlus/definition';
import { createMilkvDuo256MInstance } from '../../catalog/milkvDuo256M/definition';
import { createTangNano4KInstance } from '../../catalog/tangNano4K/definition';
import { createWalnutPiPicoWInstance } from '../../catalog/walnutPiPicoW/definition';
import { createEbaz4205Instance } from '../../catalog/ebaz4205Board/definition';
import { createEbaz4206ShieldInstance } from '../../catalog/ebaz4206Shield/definition';
import { createCs42448BoardInstance } from '../../catalog/cs42448Board/definition';
import { createCh446qMatrixInstance } from '../../catalog/ch446qMatrix/definition';
import { createDac904ModuleInstance } from '../../catalog/dac904Module/definition';
import { createM5StackAsrInstance } from '../../catalog/m5stackAsrCi1302/definition';
import { createMx29lv640Instance } from '../../catalog/mx29lv640Flash/definition';
import {
  createArduinoUnoR3Instance,
  createL293dMotorShieldInstance,
  createKamasaDt830bInstance,
  createKmta1AnalogInstance,
  createProMiniCncSetupInstance
} from '../../catalog/labSetup/definition';
import { v4 as uuidv4 } from 'uuid';

export function ComponentLibrary({ embedded = false }: { embedded?: boolean }) {
  const [isOpen, setIsOpen] = useState(true);
  const addComponent = useStore(state => state.addComponent);

  const getSpawnPos = (type: string = 'chip'): [number, number, number] => {
    const existing = useStore.getState().components;
    return findCleanSpawnPosition(type, existing);
  };

  const library = [
    // Tarjetas de Desarrollo, Edge Compute y Pantallas HMI
    { 
      name: 'Motorola Edge 40 (Dimensity 8020 / Mali-G77)', 
      category: 'Tarjetas y Dispositivos',
      icon: <Monitor className="h-4 w-4 text-emerald-400" />, 
      action: () => addComponent(createMotorolaEdge40Instance(`motorola-edge40-${uuidv4().slice(0, 6)}`, getSpawnPos('motorola_edge40'))) 
    },
    { 
      name: 'Waveshare ESP32-S3 LCD 1.69" 240x280 (MCI10807)', 
      category: 'Tarjetas y Dispositivos',
      icon: <Monitor className="h-4 w-4 text-sky-400" />, 
      action: () => addComponent(createWaveshareEsp32s3Lcd169Instance(`esp32s3-lcd-${uuidv4().slice(0, 6)}`, getSpawnPos('waveshare_esp32_display'))) 
    },
    {
      name: 'Arduino UNO R3 (ATmega328P SMD)',
      category: 'Tarjetas y Dispositivos',
      icon: <Cpu className="h-4 w-4 text-teal-400" />,
      action: () => addComponent(createArduinoUnoR3Instance(`uno-r3-${uuidv4().slice(0, 6)}`, getSpawnPos('arduino_uno_r3')))
    },
    {
      name: 'Luckfox Pico Plus (RV1103 RISC-V)',
      category: 'Tarjetas y Dispositivos',
      icon: <Cpu className="h-4 w-4 text-indigo-400" />,
      action: () => addComponent(createLuckfoxPicoPlusInstance(`luckfox-${uuidv4().slice(0, 6)}`, getSpawnPos('luckfox_pico_plus')))
    },
    {
      name: 'Milk-V Duo 256M (CV1811H RISC-V)',
      category: 'Tarjetas y Dispositivos',
      icon: <Cpu className="h-4 w-4 text-violet-400" />,
      action: () => addComponent(createMilkvDuo256MInstance(`milkv-duo-${uuidv4().slice(0, 6)}`, getSpawnPos('milkv_duo_256m')))
    },
    {
      name: 'Sipeed Tang Nano 4K (Gowin GW1NSR)',
      category: 'Tarjetas y Dispositivos',
      icon: <CircuitBoard className="h-4 w-4 text-amber-400" />,
      action: () => addComponent(createTangNano4KInstance(`tang-nano-${uuidv4().slice(0, 6)}`, getSpawnPos('tang_nano_4k')))
    },
    {
      name: 'Allwinner V851s AI Vision Board (QFN-88)',
      category: 'Tarjetas y Dispositivos',
      icon: <Cpu className="h-4 w-4 text-rose-400" />,
      action: () => addComponent(createAllwinnerV851sInstance(`v851s-${uuidv4().slice(0, 6)}`, getSpawnPos('allwinner_v851s')))
    },
    {
      name: 'WalnutPi PicoW (Allwinner H616/RISC-V)',
      category: 'Tarjetas y Dispositivos',
      icon: <Radio className="h-4 w-4 text-orange-400" />,
      action: () => addComponent(createWalnutPiPicoWInstance(`walnutpi-${uuidv4().slice(0, 6)}`, getSpawnPos('walnutpi_picow')))
    },
    {
      name: 'EBAZ4205 Zynq-7010 FPGA Mining Board',
      category: 'Tarjetas y Dispositivos',
      icon: <CircuitBoard className="h-4 w-4 text-green-400" />,
      action: () => addComponent(createEbaz4205Instance(`ebaz4205-${uuidv4().slice(0, 6)}`, getSpawnPos('ebaz4205_fpga')))
    },

    // Instrumentación y Multímetros
    {
      name: 'Multímetro Digital KAMASA DT830B (KM-1268)',
      category: 'Instrumentación',
      icon: <Gauge className="h-4 w-4 text-orange-500" />,
      action: () => addComponent(createKamasaDt830bInstance(`dt830b-${uuidv4().slice(0, 6)}`, getSpawnPos('kamasa_dt830b')))
    },
    {
      name: 'Multímetro Analógico KMTA1-09 (Bobina Móvil)',
      category: 'Instrumentación',
      icon: <Gauge className="h-4 w-4 text-amber-500" />,
      action: () => addComponent(createKmta1AnalogInstance(`kmta1-${uuidv4().slice(0, 6)}`, getSpawnPos('kmta1_analog')))
    },

    // Shields y Módulos de Potencia / Expansión
    {
      name: 'MH L293D Motor Drive Shield (4x DC)',
      category: 'Shields y Módulos',
      icon: <CircuitBoard className="h-4 w-4 text-blue-500" />,
      action: () => addComponent(createL293dMotorShieldInstance(`l293d-${uuidv4().slice(0, 6)}`, getSpawnPos('l293d_shield')))
    },
    {
      name: 'CNC Pro Mini Setup (A4988 Drivers)',
      category: 'Shields y Módulos',
      icon: <CircuitBoard className="h-4 w-4 text-emerald-500" />,
      action: () => addComponent(createProMiniCncSetupInstance(`cnc-${uuidv4().slice(0, 6)}`, getSpawnPos('pro_mini_cnc')))
    },
    {
      name: 'EBAZ4206 Expansion Shield (IDC20 / PHY)',
      category: 'Shields y Módulos',
      icon: <CircuitBoard className="h-4 w-4 text-teal-400" />,
      action: () => addComponent(createEbaz4206ShieldInstance(`ebaz-shield-${uuidv4().slice(0, 6)}`, getSpawnPos('ebaz4206_shield')))
    },
    {
      name: 'CS42448 6-In/8-Out 24-bit Audio Codec',
      category: 'Shields y Módulos',
      icon: <Volume2 className="h-4 w-4 text-purple-400" />,
      action: () => addComponent(createCs42448BoardInstance(`cs42448-${uuidv4().slice(0, 6)}`, getSpawnPos('cs42448_audio_codec')))
    },
    {
      name: 'CH446Q 16x8 Crosspoint Analog Matrix',
      category: 'Shields y Módulos',
      icon: <CircuitBoard className="h-4 w-4 text-yellow-400" />,
      action: () => addComponent(createCh446qMatrixInstance(`ch446q-${uuidv4().slice(0, 6)}`, getSpawnPos('ch446q_matrix')))
    },
    {
      name: 'DAC904 14-bit 165MSPS High-Speed DAC',
      category: 'Shields y Módulos',
      icon: <CircuitBoard className="h-4 w-4 text-sky-400" />,
      action: () => addComponent(createDac904ModuleInstance(`dac904-${uuidv4().slice(0, 6)}`, getSpawnPos('dac904_module')))
    },
    {
      name: 'M5Stack ASR Voice Recognition (CI1302)',
      category: 'Shields y Módulos',
      icon: <Volume2 className="h-4 w-4 text-rose-400" />,
      action: () => addComponent(createM5StackAsrInstance(`m5asr-${uuidv4().slice(0, 6)}`, getSpawnPos('m5stack_asr_ci1302')))
    },

    // Protoboards y Fuentes
    { 
      name: 'Protoboard MB-102 (830 pts)', 
      category: 'Bases y Alimentación',
      icon: <Disc className="h-4 w-4 text-emerald-400" />, 
      action: () => addComponent(generateBreadboard(getSpawnPos('breadboard'), `bb-${uuidv4().slice(0, 6)}`, 'Protoboard MB102')) 
    },
    { 
      name: 'Módulo de Fuente MB102 (3.3V/5V)', 
      category: 'Bases y Alimentación',
      icon: <Battery className="h-4 w-4 text-amber-400" />, 
      action: () => addComponent(generatePowerModule(getSpawnPos('power'))) 
    },
    
    // Circuitos Integrados DIP
    { name: 'Macronix MX29LV640 NOR Flash (DIP48)', category: 'Integrados DIP', icon: <Cpu className="h-4 w-4 text-rose-500" />, action: () => addComponent(createMx29lv640Instance(`mx29lv640-${uuidv4().slice(0, 6)}`, getSpawnPos('mx29lv640_flash'))) },
    { name: 'Timer NE555 (Astable/Mono)', category: 'Integrados DIP', icon: <Cpu className="h-4 w-4 text-sky-400" />, action: () => addComponent(generateDIPChip(getSpawnPos('chip'), 'Timer NE555', 8)) },
    { name: 'CD4520 Contador Dual BCD', category: 'Integrados DIP', icon: <Cpu className="h-4 w-4 text-indigo-400" />, action: () => addComponent(generateDIPChip(getSpawnPos('chip'), 'CD4520', 16)) },
    { name: 'CD4514 Decodificador 1-a-16', category: 'Integrados DIP', icon: <Cpu className="h-4 w-4 text-purple-400" />, action: () => addComponent(generateDIPChip(getSpawnPos('chip'), 'CD4514', 24)) },
    { name: 'LM358 Dual Op-Amp (DIP-8)', category: 'Integrados DIP', icon: <Cpu className="h-4 w-4 text-blue-400" />, action: () => addComponent(generateDIPChip(getSpawnPos('chip'), 'LM358 Dual Op-Amp', 8)) },
    { name: '74HC595 Shift Register (DIP-16)', category: 'Integrados DIP', icon: <Cpu className="h-4 w-4 text-cyan-400" />, action: () => addComponent(generateDIPChip(getSpawnPos('chip'), '74HC595 Shift Reg', 16)) },
    { name: 'ESP32-P4 SoC DIP Carrier', category: 'Integrados DIP', icon: <Cpu className="h-4 w-4 text-emerald-400" />, action: () => addComponent(generateDIPChip(getSpawnPos('chip'), 'ESP32-P4 DIP', 40)) },
    
    // Displays e Indicadores
    { name: 'Pantalla OLED 0.96" I2C SSD1306', category: 'Componentes', icon: <Monitor className="h-4 w-4 text-sky-300" />, action: () => addComponent(generateOLED(getSpawnPos('oled'))) },
    { name: 'LED Difuso Rojo (5mm)', category: 'Componentes', icon: <Package2 className="h-4 w-4 text-rose-500" />, action: () => addComponent(generateLED(getSpawnPos('led'), '#ef4444')) },
    { name: 'LED Difuso Verde (5mm)', category: 'Componentes', icon: <Package2 className="h-4 w-4 text-emerald-500" />, action: () => addComponent(generateLED(getSpawnPos('led'), '#10b981')) },
    { name: 'LED Difuso Azul (5mm)', category: 'Componentes', icon: <Package2 className="h-4 w-4 text-blue-500" />, action: () => addComponent(generateLED(getSpawnPos('led'), '#3b82f6')) },
    { name: 'LED Difuso Amarillo (5mm)', category: 'Componentes', icon: <Package2 className="h-4 w-4 text-amber-500" />, action: () => addComponent(generateLED(getSpawnPos('led'), '#f59e0b')) },
    
    // Controles y Pulsadores
    { name: 'Pulsador Táctil (Push Button)', category: 'Componentes', icon: <ToggleLeft className="h-4 w-4 text-neutral-300" />, action: () => addComponent(generateButton(getSpawnPos('button'))) },
    { name: 'Interruptor Deslizante (Toggle)', category: 'Componentes', icon: <ToggleLeft className="h-4 w-4 text-neutral-400" />, action: () => addComponent(generateToggleButton(getSpawnPos('toggle'))) },
    { name: 'Potenciómetro Lineal 10kΩ', category: 'Componentes', icon: <Sliders className="h-4 w-4 text-sky-400" />, action: () => addComponent(generatePotentiometer(getSpawnPos('potentiometer'), '10kΩ')) },
    { name: 'Potenciómetro Lineal 100kΩ', category: 'Componentes', icon: <Sliders className="h-4 w-4 text-sky-400" />, action: () => addComponent(generatePotentiometer(getSpawnPos('potentiometer'), '100kΩ')) },
    
    // Componentes Pasivos
    { name: 'Resistor 1kΩ (1/4W)', category: 'Pasivos', icon: <Package2 className="h-4 w-4 text-amber-600" />, action: () => addComponent(generateResistor(getSpawnPos('resistor'), '1kΩ', 2)) },
    { name: 'Resistor 10kΩ (1/4W)', category: 'Pasivos', icon: <Package2 className="h-4 w-4 text-amber-600" />, action: () => addComponent(generateResistor(getSpawnPos('resistor'), '10kΩ', 2)) },
    { name: 'Resistor 47kΩ (1/4W)', category: 'Pasivos', icon: <Package2 className="h-4 w-4 text-amber-600" />, action: () => addComponent(generateResistor(getSpawnPos('resistor'), '47kΩ', 2)) },
    { name: 'Capacitor Cerámico 100nF', category: 'Pasivos', icon: <Package2 className="h-4 w-4 text-blue-400" />, action: () => addComponent(generateCapacitor(getSpawnPos('capacitor'), '100nF')) },
    { name: 'Capacitor Electrolítico 10µF', category: 'Pasivos', icon: <Package2 className="h-4 w-4 text-blue-500" />, action: () => addComponent(generateCapacitor(getSpawnPos('capacitor'), '10µF')) },
    { name: 'Diodo de Señal 1N4148', category: 'Pasivos', icon: <Package2 className="h-4 w-4 text-orange-400" />, action: () => addComponent(generateDiode(getSpawnPos('diode'), 2)) },
    
    // Audio / Salidas
    { name: 'Mini Altavoz / Piezo 8Ω', category: 'Audio', icon: <Volume2 className="h-4 w-4 text-emerald-400" />, action: () => addComponent(generateSpeaker(getSpawnPos('speaker'))) },
  ];

  return (
    <div className={`${embedded ? 'relative h-full w-full' : 'absolute top-[340px] left-6 z-30 w-80'} rounded-xl border border-neutral-800 bg-neutral-900/90 shadow-2xl backdrop-blur-xl flex flex-col pointer-events-auto`}>
      <div 
        className="flex cursor-pointer items-center justify-between border-b border-neutral-800 p-3 hover:bg-neutral-800/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-emerald-400">
          <Package2 className="h-4 w-4" />
          CATÁLOGO COMPLETO DE DISPOSITIVOS & PCBS
        </div>
        {isOpen ? <ChevronUp className="h-4 w-4 text-neutral-500" /> : <ChevronDown className="h-4 w-4 text-neutral-500" />}
      </div>
      
      {isOpen && (
        <div className={`flex-1 overflow-y-auto p-2 space-y-1 ${embedded ? 'min-h-0' : 'max-h-[52vh]'}`}>
          {library.map((item, idx) => (
            <div 
              key={idx}
              className="group flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-xs text-neutral-300 hover:bg-neutral-800/80 transition-colors"
              onClick={item.action}
            >
              <div className="flex items-center gap-2.5 truncate">
                {item.icon}
                <span className="truncate font-mono">{item.name}</span>
              </div>
              <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-neutral-700/60 text-emerald-400 px-1.5 py-0.5 rounded text-[10px]">
                + Añadir
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
