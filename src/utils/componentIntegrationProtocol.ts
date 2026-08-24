import { ComponentDef, WireDef } from '../store';
import { STANDARD_CABLE_CATALOG } from '../catalog/cables/standardCables';
import { v4 as uuidv4 } from 'uuid';

export interface ValidationReport {
  timestamp: number;
  totalComponents: number;
  totalWires: number;
  fixedOrphans: number;
  fixedBusWires: number;
  actionsTaken: string[];
  warnings: string[];
}

/**
 * Protocolo No-Destructivo de Integración y Saneamiento de Componentes
 * Garantiza la integridad del circuito, repara cables rotos o huérfanos,
 * y preserva fielmente todas las placas (PCBs), módulos y componentes del usuario con total persistencia.
 */
export function validateAndSanitizeCircuit(
  components: ComponentDef[], 
  wires: WireDef[]
): { components: ComponentDef[]; wires: WireDef[]; report: ValidationReport } {
  const report: ValidationReport = {
    timestamp: Date.now(),
    totalComponents: components.length,
    totalWires: wires.length,
    fixedOrphans: 0,
    fixedBusWires: 0,
    actionsTaken: [],
    warnings: []
  };

  // Preservar todos los componentes intactos (sin filtros restrictivos de tipos o posición)
  let sanitizedComponents = [...components];
  let sanitizedWires = [...wires];

  // 1. Verificar Bus de 12 Canales si existen el ESP32-S3 y la Protoboard Principal
  const esp32 = sanitizedComponents.find(c => c.type === 'waveshare_esp32_display');
  const mainBb = sanitizedComponents.find(c => c.id === 'bb_main' || c.metadata?.name?.includes('Principal')) || 
                 sanitizedComponents.find(c => c.type === 'breadboard');

  if (esp32 && mainBb) {
    const existingBusWires = sanitizedWires.filter(w => 
      (w.startComponentId === esp32.id && w.endComponentId === mainBb.id) ||
      (w.startComponentId === mainBb.id && w.endComponentId === esp32.id)
    );

    // Si el bus de 12 canales no está completo o se desvinculó, restaurar los 12 canales normados
    if (existingBusWires.length < 12) {
      const sh10BusSpec = STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-SH10-12P-EXP-HARNESS-20CM') || STANDARD_CABLE_CATALOG[0];
      const busDefs = [
        { pinNum: 1,  col: 26, name: 'GPIO18',     color: '#18181b', net: 'GPIO18_FSPI_MOSI' },
        { pinNum: 2,  col: 27, name: 'GPIO17',     color: '#dc2626', net: 'GPIO17_FSPI_MISO' },
        { pinNum: 3,  col: 28, name: 'GPIO16',     color: '#eab308', net: 'GPIO16_FSPI_CLK'  },
        { pinNum: 4,  col: 29, name: 'GPIO3',      color: '#16a34a', net: 'GPIO3_ADC1_CH2'   },
        { pinNum: 5,  col: 30, name: 'GPIO2',      color: '#ef4444', net: 'GPIO2_ADC1_CH1'   },
        { pinNum: 6,  col: 31, name: 'SDA_11',     color: '#ea580c', net: 'I2C_SDA_BUS'      },
        { pinNum: 7,  col: 32, name: 'SCL_10',     color: '#06b6d4', net: 'I2C_SCL_BUS'      },
        { pinNum: 8,  col: 33, name: 'U0TXD',      color: '#2563eb', net: 'UART0_TXD'        },
        { pinNum: 9,  col: 34, name: 'U0RXD',      color: '#7c3aed', net: 'UART0_RXD'        },
        { pinNum: 10, col: 35, name: '3V3_SYS',    color: '#64748b', net: '3V3_SYS_POWER'    },
        { pinNum: 11, col: 36, name: 'GND_SYS',    color: '#f8fafc', net: 'GND_SYSTEM'       },
        { pinNum: 12, col: 37, name: '5V_VBUS',    color: '#94a3b8', net: 'VBUS_5V_IN'       }
      ];

      // Eliminar cables bus previos rotos
      sanitizedWires = sanitizedWires.filter(w => 
        !(w.startComponentId === esp32.id && w.endComponentId === mainBb.id) &&
        !(w.startComponentId === mainBb.id && w.endComponentId === esp32.id)
      );

      busDefs.forEach(ch => {
        const wsPinId = esp32.pins.find(p => p.id === `${esp32.id}-pin-${ch.pinNum}`)?.id || esp32.pins[ch.pinNum - 1]?.id;
        const bbPinName = `Col ${ch.col} Row A`;
        const bbPinId = mainBb.pins.find(p => p.name === bbPinName)?.id;

        if (wsPinId && bbPinId) {
          sanitizedWires.push({
            id: uuidv4(),
            startComponentId: esp32.id,
            startPinId: wsPinId,
            endComponentId: mainBb.id,
            endPinId: bbPinId,
            color: ch.color,
            cableSpec: sh10BusSpec,
            signalType: ch.pinNum >= 10 ? 'power' : 'gpio',
            netName: ch.net
          });
        }
      });

      report.fixedBusWires = 12;
      report.actionsTaken.push(`Arnés SH1.0 de 12 canales restaurado hacia la Protoboard.`);
    }
  }

  // 2. Verificar Enlace USB-C Motorola Edge 40 <-> ESP32-S3 si ambos están en la escena
  const moto = sanitizedComponents.find(c => c.type === 'motorola_edge40');
  if (moto && esp32) {
    const hasUsbCLink = sanitizedWires.some(w => 
      ((w.startComponentId === moto.id && w.endComponentId === esp32.id) ||
       (w.startComponentId === esp32.id && w.endComponentId === moto.id)) &&
      (w.cableSpec?.cableType === 'usb_c' || w.netName?.includes('USB_C'))
    );

    if (!hasUsbCLink) {
      const usbcSpec = STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-USB-C-TO-C-PD-1M') || STANDARD_CABLE_CATALOG[0];
      const motoPin = moto.pins.find(p => p.id === 'pin-usbc-port')?.id || moto.pins[0]?.id;
      const espPin = esp32.pins.find(p => p.id.includes('usbc-port'))?.id || esp32.pins.find(p => p.name.includes('USB-C'))?.id;

      if (motoPin && espPin) {
        sanitizedWires.push({
          id: uuidv4(),
          startComponentId: moto.id,
          startPinId: motoPin,
          endComponentId: esp32.id,
          endPinId: espPin,
          color: '#0f172a',
          cableSpec: usbcSpec,
          signalType: 'power',
          netName: 'USB_C_PD_CDC_BUS'
        });
        report.actionsTaken.push(`Enlace USB-C Motorola Edge 40 <-> ESP32-S3 restaurado.`);
      }
    }
  }

  // 3. Limpieza de cables verdaderamente huérfanos (componentes que el usuario eliminó)
  const initialWireCount = sanitizedWires.length;
  sanitizedWires = sanitizedWires.filter(w => {
    const startC = sanitizedComponents.find(c => c.id === w.startComponentId);
    const endC = sanitizedComponents.find(c => c.id === w.endComponentId);
    if (!startC || !endC) return false;
    const startP = startC.pins.some(p => p.id === w.startPinId);
    const endP = endC.pins.some(p => p.id === w.endPinId);
    return startP && endP;
  });

  if (sanitizedWires.length < initialWireCount) {
    report.fixedOrphans = initialWireCount - sanitizedWires.length;
    report.actionsTaken.push(`Depuración de ${report.fixedOrphans} conexiones huérfanas.`);
  }

  report.totalComponents = sanitizedComponents.length;
  report.totalWires = sanitizedWires.length;

  return {
    components: sanitizedComponents,
    wires: sanitizedWires,
    report
  };
}
