export class AudioEngine {
  ctx: AudioContext | null = null;
  osc: OscillatorNode | null = null;
  gain: GainNode | null = null;
  isPlaying = false;

  start() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    if (this.osc) this.stop();
    
    this.osc = this.ctx.createOscillator();
    this.gain = this.ctx.createGain();
    
    this.osc.type = 'square';
    this.osc.connect(this.gain);
    this.gain.connect(this.ctx.destination);
    
    // Start silent
    this.gain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.osc.start();
    this.isPlaying = true;
  }

  setParams(freq: number, volume: number) {
    if (this.osc && this.ctx) {
      this.osc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);
    }
    if (this.gain && this.ctx) {
      // Convert linear volume (0-1) to exponential for better audio feel, map to a safe max gain (0.2)
      const maxVolume = 0.2;
      const safeVol = Math.max(0.001, volume * maxVolume);
      this.gain.gain.setTargetAtTime(safeVol, this.ctx.currentTime, 0.05);
    }
  }

  stop() {
    if (this.osc) {
      this.osc.stop();
      this.osc.disconnect();
      this.osc = null;
    }
    if (this.gain) {
      this.gain.disconnect();
      this.gain = null;
    }
    this.isPlaying = false;
  }
}

// Singleton instance for the app
export const audio = new AudioEngine();
