import { Html } from '@react-three/drei';
import React from 'react';

interface HtmlTooltipProps {
  text: string;
  subText?: string;
  visible: boolean;
  position?: [number, number, number];
  offsetY?: number;
}

export function HtmlTooltip({ text, subText, visible, position = [0, 0, 0], offsetY = 1 }: HtmlTooltipProps) {
  if (!visible) return null;

  return (
    <Html position={position} center style={{ pointerEvents: 'none', zIndex: 100 }}>
      <div 
        className="relative flex items-center justify-center animate-in fade-in duration-200"
        style={{ transform: `translateY(-${offsetY * 50}px)` }}
      >
        {/* Línea directriz (Leader Line) */}
        <svg className="absolute top-full left-1/2 -translate-x-1/2 h-16 w-px overflow-visible">
          <line x1="0" y1="0" x2="0" y2="64" stroke="#10b981" strokeWidth="1.5" strokeOpacity="0.5" strokeDasharray="2 2" />
          {/* Círculo de anclaje en el origen 3D */}
          <circle cx="0" cy="64" r="3" fill="#10b981" />
        </svg>

        {/* Caja de Tooltip (Lejos del componente para no bloquear interacciones) */}
        <div className="bg-neutral-900/95 border border-emerald-500/50 text-emerald-400 px-3 py-2 rounded-lg backdrop-blur-md whitespace-nowrap shadow-[0_4px_20px_rgba(16,185,129,0.15)] flex flex-col gap-0.5">
          <span className="text-sm font-semibold tracking-wide">{text}</span>
          {subText && <span className="text-[10px] text-neutral-400 font-medium">{subText}</span>}
        </div>
      </div>
    </Html>
  );
}
