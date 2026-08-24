import { useEffect, useRef } from 'react';
import { useStore } from './store';
import * as THREE from 'three';

let audioCtx: AudioContext | null = null;

const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
};

/** Must be called from a UI gesture before the sequencer starts. */
export const unlockDrumAudio = () => {
  initAudio();
  if (audioCtx?.state === 'suspended') {
    void audioCtx.resume().catch(() => undefined);
  }
};

const playKick = () => {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
  gain.gain.setValueAtTime(0.9 * masterVolume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.5);
};

const playSnare = () => {
  if (!audioCtx) return;
  const noiseDuration = 0.2;
  const bufferSize = audioCtx.sampleRate * noiseDuration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = 'highpass';
  noiseFilter.frequency.value = 1000;
  const noiseEnv = audioCtx.createGain();
  noiseEnv.gain.setValueAtTime(0.8 * masterVolume, audioCtx.currentTime);
  noiseEnv.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + noiseDuration);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseEnv);
  noiseEnv.connect(audioCtx.destination);
  noise.start(audioCtx.currentTime);
  
  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  const oscEnv = audioCtx.createGain();
  osc.connect(oscEnv);
  oscEnv.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(250, audioCtx.currentTime);
  oscEnv.gain.setValueAtTime(0.55 * masterVolume, audioCtx.currentTime);
  oscEnv.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.2);
};

const playHihat = () => {
  if (!audioCtx) return;
  const noiseDuration = 0.05;
  const bufferSize = audioCtx.sampleRate * noiseDuration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = audioCtx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 10000;
  const noiseEnv = audioCtx.createGain();
  noiseEnv.gain.setValueAtTime(0.45 * masterVolume, audioCtx.currentTime);
  noiseEnv.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + noiseDuration);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseEnv);
  noiseEnv.connect(audioCtx.destination);
  noise.start(audioCtx.currentTime);
};

const playSynth = (freq: number) => {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  osc.type = 'sawtooth';
  const env = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 2, audioCtx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.3);
  osc.connect(filter);
  filter.connect(env);
  env.connect(audioCtx.destination);
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0.3 * masterVolume, audioCtx.currentTime);
  env.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.3);
};

// Global Firmware State
let seqTracks = [
  [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false], // Kick
  [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false], // Snare
  [true, true, false, true, true, true, false, true, true, true, false, true, true, true, false, true], // Hihat
  new Array(16).fill(false) // Synth
];
let activeTrack = 0;
let isPlaying = false;
let bpm = 120;
let currentStep = 0;
let timerAccum = 0;
let prevBtnStates = new Map<string, boolean>();
let masterVolume = 0.75;

export function useSimulator() {
  const frameRef = useRef<number>(0);

  useEffect(() => {
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = time - lastTime;
      lastTime = time;

      const state = useStore.getState();
      const { components, simulationState } = state;
      const updates: Record<string, any> = {};
      let changed = false;

      // Read Tempo Pot
      const tempoPot = components.find(c => c.metadata.role === 'pot_tempo');
      if (tempoPot) {
         bpm = Math.floor(60 + (simulationState[tempoPot.id]?.value || 0.5) * 140);
      }

      const masterPot = components.find(c => c.metadata.role === 'pot_master');
      if (masterPot) {
        masterVolume = 0.08 + (simulationState[masterPot.id]?.value ?? 0.75) * 0.92;
      }

      // Read Play Button
      const playBtn = components.find(c => c.metadata.role === 'btn_play');
      if (playBtn) {
         const isPressed = simulationState[playBtn.id]?.pressed || false;
         const wasPressed = prevBtnStates.get(playBtn.id) || false;
         if (isPressed && !wasPressed) {
            initAudio();
            isPlaying = !isPlaying;
            if (isPlaying) {
               currentStep = 0;
               timerAccum = 0;
            }
         }
         prevBtnStates.set(playBtn.id, isPressed);
      }
      
      const playLed = components.find(c => c.metadata.role === 'led_play');
      if (playLed && simulationState[playLed.id]?.on !== isPlaying) {
         updates[playLed.id] = { on: isPlaying };
         changed = true;
      }

      // Read Channel Buttons
      const chBtns = components.filter(c => c.metadata.role === 'btn_ch');
      chBtns.forEach(btn => {
         const isPressed = simulationState[btn.id]?.pressed || false;
         const wasPressed = prevBtnStates.get(btn.id) || false;
         if (isPressed && !wasPressed) {
            initAudio();
            activeTrack = btn.metadata.ch as number;
         }
         prevBtnStates.set(btn.id, isPressed);
      });

      // Read Step Buttons
      const stepBtns = components.filter(c => c.metadata.role === 'btn_step');
      stepBtns.forEach(btn => {
         const isPressed = simulationState[btn.id]?.pressed || false;
         const wasPressed = prevBtnStates.get(btn.id) || false;
         if (isPressed && !wasPressed) {
            initAudio();
            const step = btn.metadata.step as number;
            seqTracks[activeTrack][step] = !seqTracks[activeTrack][step];
         }
         prevBtnStates.set(btn.id, isPressed);
      });

      // Update OLED
      const oled = components.find(c => c.type === 'oled');
      if (oled) {
         const chNames = ['KICK', 'SNARE', 'HIHAT', 'SYNTH'];
         const camStatus = isPlaying ? '[OV5640] REC 🔴' : '[OV5640] IDLE';
         const text = `TEMPO: ${bpm}\nCH: ${chNames[activeTrack]}\n${camStatus}`;
         if (simulationState[oled.id]?.text !== text) {
            updates[oled.id] = { text };
            changed = true;
         }
      }

      // Update Channel LEDs
      components.filter(c => c.metadata.role === 'led_ch').forEach(led => {
         const on = led.metadata.ch === activeTrack;
         if (simulationState[led.id]?.on !== on) {
            updates[led.id] = { on };
            changed = true;
         }
      });

      // Sequence Advance
      if (isPlaying) {
         const msPerBeat = 60000 / bpm;
         const msPerStep = msPerBeat / 4; // 16th notes
         timerAccum += dt;
         
         if (timerAccum >= msPerStep) {
            timerAccum = 0;
            
            // Audio Trigger
            if (seqTracks[0][currentStep]) playKick();
            if (seqTracks[1][currentStep]) playSnare();
            if (seqTracks[2][currentStep]) playHihat();
            if (seqTracks[3][currentStep]) {
               const pot = components.find(c => c.metadata.role === 'pot_step' && c.metadata.step === currentStep);
               const val = pot ? (simulationState[pot.id]?.value || 0.5) : 0.5;
               const freq = 50 + (val * 950);
               playSynth(freq);
            }

            currentStep = (currentStep + 1) % 16;
         }
      }

      // Update FPGA LEDs (Heartbeat and Beat Indicator)
      const fpga = components.find(c => c.type === 'fpga_board');
      if (fpga) {
         const fpgaUpdates: any = {};
         const beat = currentStep % 4 === 0; // Flash led1 on the beat
         if (simulationState[fpga.id]?.led1 !== beat) {
            fpgaUpdates.led1 = beat;
            changed = true;
         }
         if (simulationState[fpga.id]?.led2 !== isPlaying) {
            fpgaUpdates.led2 = isPlaying;
            changed = true;
         }
         if (changed && Object.keys(fpgaUpdates).length > 0) {
            updates[fpga.id] = { ...(simulationState[fpga.id] || {}), ...fpgaUpdates };
         }
      }

      // Update Step LEDs
      components.filter(c => c.metadata.role === 'led_step').forEach(led => {
         const step = led.metadata.step as number;
         const isActive = seqTracks[activeTrack][step];
         const isPlayhead = isPlaying && currentStep === step;
         
         let targetColor = led.metadata.color || '#ff0000';
         let on = false;

         if (isPlayhead) {
            on = true;
            targetColor = '#00ff00'; // Green playhead
         } else if (isActive) {
            on = true;
         }

         if (simulationState[led.id]?.on !== on || simulationState[led.id]?.color !== targetColor) {
            updates[led.id] = { on, color: targetColor };
            changed = true;
         }
      });

      const previousDrum = simulationState['drum-machine'] || {};
      const nextTracks = seqTracks.map(track => [...track]);
      if (
        previousDrum.isPlaying !== isPlaying ||
        previousDrum.bpm !== bpm ||
        previousDrum.currentStep !== currentStep ||
        previousDrum.activeTrack !== activeTrack ||
        previousDrum.masterVolume !== masterVolume ||
        JSON.stringify(previousDrum.tracks || []) !== JSON.stringify(nextTracks)
      ) {
        updates['drum-machine'] = {
          isPlaying,
          bpm,
          currentStep,
          activeTrack,
          masterVolume,
          tracks: nextTracks
        };
        changed = true;
      }

      if (changed) {
        state.setSimulationState(updates);
      }

      frameRef.current = requestAnimationFrame(loop);
    };

    frameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameRef.current!);
  }, []);
}
