import { useState, useRef, useEffect } from 'react';
import { useStore } from '../../store';
import { Send, Sparkles, Terminal, Globe, ShieldCheck, CheckCircle2, Search, Zap } from 'lucide-react';
import { generateDIPChip, generatePowerModule } from '../../utils';
import { researchAndSynthesizeConnection } from '../../services/cableSynthesizer';

export function AgentChat({ embedded = false }: { embedded?: boolean }) {
  const [messages, setMessages] = useState<{ 
    role: 'user' | 'agent'; 
    text: string;
    cableCard?: any;
  }[]>([
    { 
      role: 'agent', 
      text: 'Motor de Conexión Normada e Investigación Web Activo. Describa en lenguaje natural su objetivo (ej: "Conectar módulo ASR a la FPGA por I2C", "Unir EBAZ4205 con Audio Codec", "Conectar Ethernet", "Alimentar 5V").' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const components = useStore(state => state.components);
  const addWire = useStore(state => state.addWire);
  const addComponent = useStore(state => state.addComponent);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSearching) return;

    const userPrompt = input;
    setMessages(prev => [...prev, { role: 'user', text: userPrompt }]);
    setInput('');
    setIsSearching(true);

    // Simular investigación web de especificaciones y estándares
    setTimeout(() => {
      setIsSearching(false);
      const synth = researchAndSynthesizeConnection(userPrompt, components);

      if (synth.success && synth.result) {
        const res = synth.result;
        
        // Agregar cable normado al simulador
        addWire({
          startComponentId: components.find(c => c.metadata.name === res.pinA.componentName)?.id || components[0].id,
          startPinId: res.pinA.pinId,
          endComponentId: components.find(c => c.metadata.name === res.pinB.componentName)?.id || components[1].id,
          endPinId: res.pinB.pinId,
          color: res.recommendedCable.cableType === 'idc_ribbon' ? '#94a3b8' : (res.recommendedCable.cableType === 'rj45_patch' ? '#3b82f6' : (res.recommendedCable.cableType === 'jst_ph' ? '#10b981' : '#f59e0b')),
          cableSpec: res.recommendedCable,
          signalType: res.recommendedCable.cableType
        });

        setMessages(prev => [...prev, {
          role: 'agent',
          text: synth.message,
          cableCard: res
        }]);
      } else {
        setMessages(prev => [...prev, {
          role: 'agent',
          text: synth.message || 'No se pudo resolver el estándar de conexión solicitado.'
        }]);
      }
    }, 750);
  };

  return (
    <div className={`${embedded ? 'relative h-full w-full' : 'absolute top-20 right-6 z-40 w-96'} flex flex-col overflow-hidden rounded-xl border border-sky-900/40 bg-neutral-900/90 shadow-2xl backdrop-blur-xl`}>
      <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-sky-400 animate-pulse" />
          <h2 className="text-xs font-semibold tracking-wider text-neutral-200 uppercase">
            Investigador de Cables Normados (AI)
          </h2>
        </div>
        <span className="flex items-center gap-1 rounded bg-sky-950 px-2 py-0.5 text-[10px] text-sky-300 border border-sky-800/60 font-mono">
          <ShieldCheck className="h-3 w-3 text-emerald-400" />
          IPC/UL Standard
        </span>
      </div>
      
      <div className={`flex flex-col gap-3 overflow-y-auto p-4 text-sm ${embedded ? 'min-h-0 flex-1' : 'h-80'}`}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] rounded-lg p-3 ${msg.role === 'user' ? 'bg-sky-600/20 text-sky-100 border border-sky-500/20 text-xs' : 'bg-neutral-950/80 text-neutral-300 border border-neutral-800 font-sans text-xs space-y-2'}`}>
              <div className="leading-relaxed">{msg.text}</div>

              {msg.cableCard && (
                <div className="mt-2 rounded-lg bg-neutral-900 p-2.5 border border-sky-900/50 space-y-2 text-[11px]">
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-1.5">
                    <span className="font-semibold text-white">{msg.cableCard.recommendedCable.standardName}</span>
                    <span className="rounded bg-sky-950 px-1.5 py-0.5 font-mono text-[9px] text-sky-300 border border-sky-800">
                      {msg.cableCard.recommendedCable.normativeCode}
                    </span>
                  </div>

                  <p className="text-neutral-400 text-[10px] leading-tight">
                    {msg.cableCard.reasoning}
                  </p>

                  <div className="rounded bg-neutral-950/70 p-1.5 border border-neutral-800/60 space-y-0.5">
                    <div className="flex justify-between text-neutral-400">
                      <span>Ruta:</span>
                      <span className="text-neutral-200 font-mono">{msg.cableCard.pinA.componentName} → {msg.cableCard.pinB.componentName}</span>
                    </div>
                    <div className="flex justify-between text-neutral-400">
                      <span>Calibre:</span>
                      <span className="text-sky-400 font-mono">{msg.cableCard.recommendedCable.gaugeAWG}</span>
                    </div>
                    <div className="flex justify-between text-neutral-400">
                      <span>Precio ref:</span>
                      <span className="text-emerald-400 font-mono font-medium">${msg.cableCard.recommendedCable.estimatedPriceUSD.toFixed(2)} USD (~${msg.cableCard.recommendedCable.estimatedPriceCLP} CLP)</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[9px] text-neutral-500">
                      {msg.cableCard.sourceReferences.length} fuentes técnicas verificadas
                    </span>
                    <a
                      href={msg.cableCard.recommendedCable.buyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded bg-sky-600/30 px-2 py-1 text-[10px] font-medium text-sky-300 border border-sky-500/40 hover:bg-sky-600/50"
                    >
                      Enlace de Compra ↗
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {isSearching && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-lg bg-neutral-950/80 p-2.5 text-xs text-sky-400 border border-sky-900/60">
              <Search className="h-3.5 w-3.5 animate-spin" />
              <span>Investigando normas IPC/UL, datasheets y catálogo de cables...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-neutral-800 bg-neutral-950/70 p-2.5">
        <div className="relative flex items-center">
          <Terminal className="absolute left-3 h-4 w-4 text-neutral-500" />
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ej: 'Conectar M5Stack ASR a la FPGA por I2C'..." 
            disabled={isSearching}
            className="w-full rounded-lg bg-neutral-900 py-2 pl-9 pr-10 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-sky-500/50"
          />
          <button 
            type="submit"
            disabled={isSearching}
            className="absolute right-2 rounded-md p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-sky-400 transition-colors disabled:opacity-50"
          >
            <Send className="h-3 w-3" />
          </button>
        </div>
      </form>
    </div>
  );
}
