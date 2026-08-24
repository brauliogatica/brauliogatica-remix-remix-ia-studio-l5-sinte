import { useEffect, useRef, useState } from 'react';
import { Activity } from 'lucide-react';
import { useStore } from '../../store';

export function Oscilloscope({ embedded = false }: { embedded?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isActive, setIsActive] = useState(true);
  const wires = useStore(state => state.wires);

  // If there are wires, we'll pretend the oscilloscope is reading a signal
  const hasSignal = wires.length > 0;

  useEffect(() => {
    if (!canvasRef.current || !isActive) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let offset = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw grid
      ctx.strokeStyle = '#166534'; // Dark green
      ctx.lineWidth = 1;
      const gridSize = 20;
      for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
      }
      for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
      }
      
      // Draw center crosshairs
      ctx.strokeStyle = '#22c55e'; // Light green
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(canvas.width/2, 0); ctx.lineTo(canvas.width/2, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, canvas.height/2); ctx.lineTo(canvas.width, canvas.height/2); ctx.stroke();
      ctx.setLineDash([]);

      // Draw signal
      if (hasSignal) {
        ctx.beginPath();
        ctx.strokeStyle = '#4ade80'; // Bright green trace
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#4ade80';

        const amplitude = canvas.height / 3;
        const frequency = 0.05;

        for (let x = 0; x < canvas.width; x++) {
          // Complex waveform (sine + some noise + higher harmonic)
          const y = canvas.height/2 
            + Math.sin((x + offset) * frequency) * amplitude
            + Math.sin((x + offset) * frequency * 3) * (amplitude * 0.3)
            + (Math.random() - 0.5) * 5; // Noise
          
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // Reset
      }

      offset += 2; // Scroll speed
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive, hasSignal]);

  return (
    <div className={`${embedded ? 'relative w-full' : 'absolute bottom-6 left-6 z-40 w-80'} flex flex-col overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900/90 shadow-2xl backdrop-blur-xl`}>
      <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950/80 px-4 py-2">
        <h2 className="flex items-center gap-2 text-[10px] font-semibold tracking-wider text-neutral-300 uppercase">
          <Activity className="h-3 w-3 text-emerald-400" />
          Osciloscopio Digital Múltiple
        </h2>
        <div className="flex gap-2">
          <button onClick={() => setIsActive(!isActive)} className={`h-2 w-2 rounded-full ${isActive ? 'bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]' : 'bg-neutral-600'}`} />
        </div>
      </div>
      
      <div className="p-3 bg-neutral-950 flex flex-col gap-2">
        <div className="relative rounded-lg border-2 border-neutral-800 overflow-hidden bg-black flex items-center justify-center h-32">
          {!isActive && <span className="text-neutral-600 font-mono text-xs uppercase">Standby</span>}
          {!hasSignal && isActive && <span className="text-neutral-600 font-mono text-xs uppercase absolute z-10">No Signal (Conecte sondas)</span>}
          <canvas 
            ref={canvasRef} 
            width={300} 
            height={120} 
            className={`w-full h-full ${!isActive || (!hasSignal && isActive) ? 'opacity-30' : 'opacity-100'}`}
          />
        </div>

        <div className="flex justify-between items-center text-[9px] font-mono text-emerald-500/70">
          <span>CH1: 2.00V/div</span>
          <span>TIME: 50.0ms/div</span>
          <span>{hasSignal ? 'TRIG: AUTO' : 'TRIG: WAIT'}</span>
        </div>
      </div>
    </div>
  );
}
