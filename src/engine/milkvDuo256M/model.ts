export type ArchType = 'riscv_c906' | 'arm_cortex_a53';

export interface MilkvDuo256MState {
  powerOn: boolean;
  activeArch: ArchType;
  primaryFrequencyMhz: number; // 1000 MHz
  secondaryFrequencyMhz: number; // 700 MHz
  rtosRunning: boolean;
  tpuActive: boolean;
  tpuModel: 'yolov8n' | 'mobilenet_v2' | 'face_retina' | 'resnet18';
  tpuFps: number;
  tpuInferenceLatencyMs: number;
  ddr3TotalMb: number; // 256
  ddr3UsedMb: number;
  temperatureC: number;
  onboardLedState: boolean; // GP25
  mipiCameraActive: boolean;
  mipiSensor: 'GC2053_2MP' | 'OV5647_5MP';
  ipAddress: string;
  linuxConsole: string[];
}

export const initialMilkvDuo256MState: MilkvDuo256MState = {
  powerOn: true,
  activeArch: 'riscv_c906',
  primaryFrequencyMhz: 1000,
  secondaryFrequencyMhz: 700,
  rtosRunning: true,
  tpuActive: true,
  tpuModel: 'yolov8n',
  tpuFps: 35.7,
  tpuInferenceLatencyMs: 28.0,
  ddr3TotalMb: 256,
  ddr3UsedMb: 68,
  temperatureC: 44.5,
  onboardLedState: true,
  mipiCameraActive: true,
  mipiSensor: 'GC2053_2MP',
  ipAddress: '192.168.42.1 (usb0 RNDIS)',
  linuxConsole: [
    '[    0.000000] Linux version 5.10.4-tag-v1.1.0 (root@milkv-builder) (riscv64-unknown-linux-musl-gcc)',
    '[    0.000000] Sophgo SG2002 Dual-Architecture SoC Initialized',
    '[    0.000000] CPU0: T-Head XuanTie C906 RV64IMAFDCV @ 1.0 GHz (Vector Spec 0.7.1)',
    '[    0.001200] CPU1 (Mailbox AMP): XuanTie C906 @ 700 MHz [FreeRTOS v10.4.3 Running]',
    '[    0.084120] Memory: 256MB DDR3 SiP detected (188MB available for Linux, 64MB for TPU/ION)',
    '[    0.210540] cvi-tpu: Sophgo 1.0 TOPS TPU Engine registered /dev/cvi-tpu',
    '[    0.342110] cvi-camera: MIPI CSI 2-Lane GC2053 1080P30 sensor probing ok',
    '[    0.410980] g_ether gadget: USB RNDIS Ethernet Network Interface usb0 up (IP: 192.168.42.1)',
    '[    0.510000] [OK] Reached target Multi-User System.',
    'milkv-duo login: root (automatic login)',
    '# duort-cli --model /models/yolov8n.cvimodel --sensor /dev/video0',
    'YOLOv8n TPU Inference started: 35.7 FPS, Latency: 28.0ms'
  ]
};

export function switchArchitecture(state: MilkvDuo256MState, targetArch: ArchType): MilkvDuo256MState {
  const newConsole = [
    ...state.linuxConsole,
    `[ REBOOT ] Initiating hardware core vector switch to: ${targetArch === 'riscv_c906' ? 'RISC-V 64-bit XuanTie C906' : 'ARM 64-bit Cortex-A53'}`,
    '[  BOOT  ] SG2002 BootROM reading pin boot strapping...',
    `[  BOOT  ] Primary Core switch OK: CPU0 is now ${targetArch === 'riscv_c906' ? 'RV64 C906 @ 1.0GHz' : 'ARM64 Cortex-A53 @ 1.0GHz'}`,
    `[  BOOT  ] Secondary Core: RV64 C906 @ 700MHz RTOS AMP linked.`,
    '[  OK    ] Linux 5.10 boot sequence finished.'
  ];

  return {
    ...state,
    activeArch: targetArch,
    linuxConsole: newConsole.slice(-15)
  };
}

export function updateTpuModel(state: MilkvDuo256MState, model: 'yolov8n' | 'mobilenet_v2' | 'face_retina' | 'resnet18'): MilkvDuo256MState {
  const metrics: Record<string, { fps: number; latency: number }> = {
    yolov8n: { fps: 35.7, latency: 28.0 },
    mobilenet_v2: { fps: 110.2, latency: 9.1 },
    face_retina: { fps: 83.4, latency: 12.0 },
    resnet18: { fps: 66.5, latency: 15.0 }
  };

  const metric = metrics[model] || { fps: 30, latency: 33 };

  return {
    ...state,
    tpuModel: model,
    tpuFps: metric.fps,
    tpuInferenceLatencyMs: metric.latency,
    linuxConsole: [
      ...state.linuxConsole,
      `# cvi-nn-run --model ${model}.cvimodel => ${metric.fps} FPS (${metric.latency}ms)`
    ].slice(-15)
  };
}
