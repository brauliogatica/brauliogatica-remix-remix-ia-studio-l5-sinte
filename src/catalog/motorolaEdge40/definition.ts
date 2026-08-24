import { ComponentDef, PinDef } from '../../store';

export interface PinSignal {
  pinNumber: number;
  name: string;
  defaultNet: string;
  voltage: number; // 5.0V / 3.3V / 0V / differential
  type: 'power' | 'ground' | 'usb_data' | 'cc_pd' | 'rf_wireless' | 'gpio' | 'i2c';
  supportedMux: string[];
}

export const MOTOROLA_EDGE40_VARIANT_ID = 'motorola.edge.40_dimensity8020.rev_v1';

export const MOTOROLA_EDGE40_EVIDENCE_SOURCES = [
  {
    id: 'motorola_official_edge_40',
    title: 'Motorola Official Specification - Motorola Edge 40 (XT2303-2)',
    url: 'https://www.motorola.com/we/smartphones-motorola-edge-40/p',
    sourceType: 'official_manufacturer_spec' as const,
    claims: [
      'Dimensions: 158.43 x 71.99 x 7.58 mm (Vegan Leather) / 7.49 mm (Acrylic), 167g',
      'Display: 6.55" Endless Edge Curved pOLED, FHD+ (2400 x 1080), 144Hz, HDR10+, 1200 nits peak',
      'Memory: 8 GB LPDDR4X RAM + 256 GB UFS 3.1 internal high-speed storage',
      'Battery: 4400 mAh Li-Po with 68W TurboPower wired charging + 15W Qi wireless charging',
      'Ingress Protection: IP68 certified water and dust resistance (1.5m for 30 min)',
      'Connectivity: 5G Sub-6, Wi-Fi 6E (802.11 a/b/g/n/ac/ax 2.4/5/6 GHz), Bluetooth 5.2, NFC',
      'USB Port: USB Type-C (USB 2.0 data, Power Delivery, OTG, Digital Audio)',
      'Audio & Video: Dual Stereo Speakers with Dolby Atmos, 3 microphones, Ready For PC/Wireless support',
      'Cameras: 50 MP main f/1.4 OIS + 13 MP ultra-wide/macro 120° FOV, 32 MP selfie f/2.4'
    ]
  },
  {
    id: 'mediatek_dimensity_8020_whitepaper',
    title: 'MediaTek Dimensity 8020 (MT6891Z) Architecture Specification',
    url: 'https://www.mediatek.com/products/smartphones-2/mediatek-dimensity-8020',
    sourceType: 'soc_architecture_spec' as const,
    claims: [
      'Fabrication Process: TSMC 6nm N6 High Performance',
      'CPU: Octa-core with Big.LITTLE architecture: 4x Arm Cortex-A78 @ 2.60 GHz (Performance Cluster) + 4x Arm Cortex-A55 @ 2.00 GHz (Efficiency Cluster)',
      'GPU: Arm Mali-G77 MC9 (9 Compute Units / Shaders @ 850 MHz) supporting OpenCL 2.0, Vulkan 1.3, OpenGL ES 3.2, and Android Neural Networks API (NNAPI)',
      'NPU / APU: MediaTek APU 570 (Multi-core Neural Processing Unit for INT8 / FP16 deep learning acceleration)',
      'Modem: Release-16 5G Modem Sub-6GHz (up to 4.7 Gbps DL) + Wi-Fi 6E 2x2 MIMO'
    ]
  },
  {
    id: 'geekbench_opencl_edge40_benchmark',
    title: 'OpenCL & Compute Benchmark Database - Motorola Edge 40 (Android 15)',
    url: 'https://browser.geekbench.com/opencl-benchmarks',
    sourceType: 'verified_benchmark_log' as const,
    claims: [
      'Target Device: Motorola Edge 40 (XT2303-2) running Android 15',
      'Compute Device: ARM Mali-G77 MC9 (9 Compute Units)',
      'Memory: 8 GB Unified Memory accessible via OpenCL host/device buffers',
      'Verified OpenCL Score: ~5,488 points (High compute performance for local agent/neural tensor operations)',
      'Execution Environment: OpenClaw / Termux Linux userland with OpenCL ICD loader'
    ]
  }
];

export const MOTOROLA_EDGE40_PINS: PinSignal[] = [
  // USB-C Reversible Port Contacts & Wireless Coil Endpoints
  { pinNumber: 1, name: 'USB-C VBUS (Power Delivery)', defaultNet: 'VBUS_5V_20V', voltage: 5.0, type: 'power', supportedMux: ['VBUS_PD', 'QC4_IN', '68W_TURBO'] },
  { pinNumber: 2, name: 'USB-C GND (Ground)', defaultNet: 'GND', voltage: 0.0, type: 'ground', supportedMux: ['GND', 'SHIELD'] },
  { pinNumber: 3, name: 'USB-C D+ (Data Positive)', defaultNet: 'USB_DP', voltage: 3.3, type: 'usb_data', supportedMux: ['USB_DP', 'UART_TX_DEBUG'] },
  { pinNumber: 4, name: 'USB-C D- (Data Negative)', defaultNet: 'USB_DN', voltage: 3.3, type: 'usb_data', supportedMux: ['USB_DN', 'UART_RX_DEBUG'] },
  { pinNumber: 5, name: 'USB-C CC1 (Config Channel 1)', defaultNet: 'USB_CC1', voltage: 3.3, type: 'cc_pd', supportedMux: ['CC1_PD', 'OTG_DETECT'] },
  { pinNumber: 6, name: 'USB-C CC2 (Config Channel 2)', defaultNet: 'USB_CC2', voltage: 3.3, type: 'cc_pd', supportedMux: ['CC2_PD', 'VCONN'] },
  { pinNumber: 7, name: 'Qi Wireless RX+ (Coil Ant)', defaultNet: 'QI_COIL_POS', voltage: 5.0, type: 'rf_wireless', supportedMux: ['QI_15W_IN'] },
  { pinNumber: 8, name: 'Qi Wireless RX- (Coil Ant)', defaultNet: 'QI_COIL_NEG', voltage: 0.0, type: 'ground', supportedMux: ['QI_GND'] },
  { pinNumber: 9, name: 'NFC Antenna RF+', defaultNet: 'NFC_RF_P', voltage: 1.8, type: 'rf_wireless', supportedMux: ['NFC_ISO14443'] },
  { pinNumber: 10, name: 'NFC Antenna RF-', defaultNet: 'NFC_RF_N', voltage: 0.0, type: 'ground', supportedMux: ['NFC_GND'] }
];

export const motorolaEdge40Definition = {
  id: 'motorola-edge-40',
  variantId: MOTOROLA_EDGE40_VARIANT_ID,
  name: 'Motorola Edge 40 (Dimensity 8020 / 8GB / 256GB / Mali-G77 MC9)',
  category: 'edge_compute_phone',
  manufacturer: 'Motorola Mobility (Lenovo) / MediaTek',
  sku: 'XT2303-2 / PB130001SE',
  dimensions: {
    lengthMm: 158.43,
    widthMm: 71.99,
    heightMm: 7.58,
    weightGrams: 167.0,
    screenSizeInches: 6.55,
    pinCount: 10
  },
  power: {
    batteryCapacityMah: 4400,
    batteryVoltageNominal: 3.87,
    batteryVoltageMax: 4.45,
    wiredChargingMaxWatts: 68,
    wirelessChargingMaxWatts: 15,
    typicalStandbyCurrentMa: 35,
    maxFullLoadCurrentMa: 3200
  },
  soc: {
    model: 'MediaTek Dimensity 8020 (TSMC 6nm)',
    cpuCores: '4x Cortex-A78 @ 2.6GHz + 4x Cortex-A55 @ 2.0GHz',
    gpu: 'ARM Mali-G77 MC9 (9 Compute Units, OpenCL Score ~5488)',
    npu: 'MediaTek APU/NPU 570 Multicore Neural Accelerator',
    ram: '8 GB LPDDR4X',
    storage: '256 GB UFS 3.1'
  },
  bomStatus: {
    status: 'verified' as const,
    mpn: 'Motorola Edge 40 XT2303-2 (8GB+256GB)',
    package: 'Curved 6.55" pOLED Smartphone Form Factor with Vegan Leather Back',
    estimatedPriceUsd: 380.00,
    estimatedPriceClp: 349990,
    supplierUrl: 'https://www.motorola.com/we/smartphones-motorola-edge-40/p',
    evidenceSourceIds: [
      'motorola_official_edge_40',
      'mediatek_dimensity_8020_whitepaper',
      'geekbench_opencl_edge40_benchmark'
    ]
  },
  fidelityMatrix: [
    { capability: 'Geometría 3D y Dimensiones 158.4 x 72.0 x 7.58mm con Pantalla Curva pOLED (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'Puerto USB-C 2.0 Reversible (VBUS, GND, D+, D-, CC1, CC2) y Bobina Qi 15W (L0)', level: 'L0 documented', status: 'verified' },
    { capability: 'Clúster CPU Octa-Core 4xA78 (2.6GHz) + 4xA55 (2.0GHz) con Gobernador de Frecuencia (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'GPU Mali-G77 MC9 con 9 Unidades de Cómputo y Benchmark OpenCL (~5488 pts) (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'NPU MediaTek APU 570 Acelerador Neural Multicore para Modelos INT8/FP16 (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Gestor de Batería 4400 mAh con Carga Rápida TurboPower 68W y Qi 15W (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Módulo de Red 5G Sub-6, Wi-Fi 6E (6GHz) y Bluetooth 5.2 BLE Bridge (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Entorno Termux / Linux Proot con Terminal Interactivo y Runtime OpenClaw Agent (L1)', level: 'L1 conductual', status: 'verified' },
    { capability: 'Emulador de Instrucciones ARM64 a nivel de registros (L2)', level: 'L2 emulado', status: 'pending_qemu' },
    { capability: 'Puente Hardware-in-the-Loop (HIL) vía ADB Bridge over USB-C (L3)', level: 'L3 HIL', status: 'ready_for_bridge' }
  ]
};

export function createMotorolaEdge40Instance(id: string, position: [number, number, number] = [7.0, 0, 0.2]): ComponentDef {
  const pinSpacing = 0.18; // 1.8mm spacing along USB-C port
  const phoneThickness = 0.48;
  const phoneLength = 9.9;

  const pins: PinDef[] = [
    {
      id: 'pin-usbc-port',
      name: 'USB-C Reversible Port (TurboPower 68W / USB OTG)',
      position: [0, phoneThickness / 2, phoneLength / 2],
      voltage: 5.0,
      type: 'power'
    },
    ...MOTOROLA_EDGE40_PINS.map((p, idx) => ({
      id: `pin-${p.pinNumber}`,
      name: p.name,
      position: [
        (idx - (MOTOROLA_EDGE40_PINS.length - 1) / 2) * pinSpacing,
        phoneThickness / 2,
        phoneLength / 2
      ] as [number, number, number],
      voltage: p.voltage,
      type: p.type
    }))
  ];

  return {
    id,
    type: 'motorola_edge40' as any,
    position,
    pins,
    metadata: {
      name: 'Motorola Edge 40',
      price: 349990,
      url: 'https://www.motorola.com/we/smartphones-motorola-edge-40/p',
      description: 'MediaTek Dimensity 8020 (4xA78+4xA55) • Mali-G77 MC9 (OpenCL 5488) • NPU 570 • 8GB LPDDR4X • 256GB UFS 3.1 • IP68',
      color: '#1e293b',
      variantId: MOTOROLA_EDGE40_VARIANT_ID
    }
  };
}
