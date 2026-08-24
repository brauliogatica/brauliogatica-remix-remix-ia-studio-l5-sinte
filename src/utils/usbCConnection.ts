import { ComponentDef, WireDef } from '../store';
import { STANDARD_CABLE_CATALOG, StandardCableSpec } from '../catalog/cables/standardCables';
import { v4 as uuidv4 } from 'uuid';

export const USBC_CABLE_SPEC: StandardCableSpec = 
  STANDARD_CABLE_CATALOG.find(c => c.cableId === 'CBL-USB-C-TO-C-PD-1M') || {
    cableId: 'CBL-USB-C-TO-C-PD-1M',
    standardName: 'Cable USB Tipo-C a Tipo-C PD 100W / High-Speed',
    normativeCode: 'USB-IF Compliant / TID 5420001 / UL9990',
    cableType: 'usb_c',
    connectorA: 'USB Type-C Reversible Macho (E-Marker)',
    connectorB: 'USB Type-C Reversible Macho',
    pitchMm: 0.5,
    pinCount: 24,
    gaugeAWG: 'Power 20 AWG + Data 30 AWG con Malla Blindada',
    maxVoltageV: 20,
    maxCurrentA: 5.0,
    lengthCm: 100,
    signalIntegrityRating: 'High-Speed USB 2.0 / USB-PD 3.0 (480 Mbps / 100W)',
    estimatedPriceUSD: 4.50,
    estimatedPriceCLP: 4500,
    buyUrl: 'https://www.digikey.com/en/products/detail/adafruit/4222',
    vendorPartNumber: 'USBC-CC-PD100W-1M',
    colorCodeStandard: 'Rojo=VBUS (+5V/+20V), Negro=GND, Verde=D+, Blanco=D-, Azul=CC1/CC2',
    description: 'Cable normado USB-C a USB-C de alta velocidad para interconexión directa entre smartphone Motorola Edge 40 y placa Waveshare ESP32-S3.'
  };

export interface UsbCLinkStatus {
  isConnected: boolean;
  phoneInstance?: ComponentDef;
  esp32Instance?: ComponentDef;
  wireCount: number;
  wireIds: string[];
}

/**
 * Checks whether Motorola Edge 40 and Waveshare ESP32-S3 are connected via USB-C.
 */
export function checkUsbCLink(components: ComponentDef[], wires: WireDef[]): UsbCLinkStatus {
  const phone = components.find(c => c.type === 'motorola_edge40');
  const esp32 = components.find(c => c.type === 'waveshare_esp32_display');

  if (!phone || !esp32) {
    return { isConnected: false, wireCount: 0, wireIds: [] };
  }

  const usbcWires = wires.filter(w => 
    (w.startComponentId === phone.id && w.endComponentId === esp32.id) ||
    (w.startComponentId === esp32.id && w.endComponentId === phone.id)
  );

  // A valid standardized USB-C link is strictly 1 norm-compliant commercial cable assembly
  const isNormedSingleLink = usbcWires.length === 1 && usbcWires[0].cableSpec?.cableType === 'usb_c';

  return {
    isConnected: isNormedSingleLink,
    phoneInstance: phone,
    esp32Instance: esp32,
    wireCount: usbcWires.length,
    wireIds: usbcWires.map(w => w.id)
  };
}

/**
 * Connects Motorola Edge 40 to Waveshare ESP32-S3 using the standard USB-C to USB-C cable.
 */
export function connectMotorolaToEsp32UsbC(
  components: ComponentDef[],
  existingWires: WireDef[]
): { updatedWires: WireDef[]; success: boolean; message: string } {
  const phone = components.find(c => c.type === 'motorola_edge40');
  const esp32 = components.find(c => c.type === 'waveshare_esp32_display');

  if (!phone || !esp32) {
    return {
      updatedWires: existingWires,
      success: false,
      message: 'No se encontraron ambas placas (Motorola Edge 40 y Waveshare ESP32-S3) en el circuito.'
    };
  }

  // Find primary USB-C port pins on Motorola Edge 40
  const motoUsbCPin = 
    phone.pins.find(p => p.id === 'pin-usbc-port')?.id ||
    phone.pins.find(p => p.name.includes('USB-C') || p.name.includes('VBUS'))?.id ||
    phone.pins[0]?.id;

  // Find primary USB-C port pins on Waveshare ESP32-S3 (Right Edge)
  const wsUsbCPin = 
    esp32.pins.find(p => p.id.includes('usbc-port'))?.id ||
    esp32.pins.find(p => p.id.includes('usbc-vbus'))?.id ||
    esp32.pins.find(p => p.name.includes('USB-C'))?.id;

  if (!motoUsbCPin || !wsUsbCPin) {
    return {
      updatedWires: existingWires,
      success: false,
      message: 'No se encontraron los puertos USB-C físicos en los dispositivos.'
    };
  }

  // Filter out any old wires between these two devices
  const remainingWires = existingWires.filter(w => 
    !(w.startComponentId === phone.id && w.endComponentId === esp32.id) &&
    !(w.startComponentId === esp32.id && w.endComponentId === phone.id)
  );

  // Single norm-compliant commercial USB-C to USB-C cable assembly (CBL-USB-C-TO-C-PD-1M)
  // Encapsulates 100W PD (5V/20V 5A) + USB 2.0 / CDC High-Speed 480Mbps + CC E-Marker
  const singleUsbCCable: WireDef = {
    id: uuidv4(),
    startComponentId: phone.id,
    startPinId: motoUsbCPin,
    endComponentId: esp32.id,
    endPinId: wsUsbCPin,
    color: '#0f172a', // Deep obsidian black braided cable sheath
    cableSpec: USBC_CABLE_SPEC,
    signalType: 'power',
    netName: 'USB_C_PD_CDC_BUS'
  };

  return {
    updatedWires: [...remainingWires, singleUsbCCable],
    success: true,
    message: 'Cable USB-C a USB-C normado (CBL-USB-C-TO-C-PD-1M) conectado exitosamente (PD 100W + CDC Serial UART 480Mbps).'
  };
}
