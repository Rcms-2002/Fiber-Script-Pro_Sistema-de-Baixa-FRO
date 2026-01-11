
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Clipboard, 
  Trash2, 
  Send, 
  Save, 
  FileText, 
  History, 
  Share2, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  Check,
  Plus,
  Minus,
  Download,
  Copy,
  MessageCircle,
  StickyNote,
  Info,
  Navigation,
  Mic,
  MicOff,
  Calculator,
  Palette as PaletteIcon,
  Wrench,
  X
} from 'lucide-react';
import { FormData, ThemeKey, HistoryItem } from './types';
import { PALETTES, FIELD_CONFIG } from './constants';

const INITIAL_FORM: FormData = {
  chamadoInterno: '',
  osParceira: '',
  localPop: '',
  causaProblema: '',
  fibraUtilizada: [],
  fusoes: '',
  localizacao: '',
  acaoExecutada: '',
  observacoes: '',
  materialUtilizado: [],
  quantidadesMaterial: {},
  observacoesMaterial: {}
};

const QUICK_TEMPLATES = [
  "IDENTIFICADO ROMPIMENTO E REALIZADO FUSÃO DE FIBRA.",
  "READEQUAÇÃO DE RESERVA TÉCNICA EM POSTE.",
  "TROCA DE CAIXA DE EMENDA (CEO) DANIFICADA.",
  "SUBSTITUIÇÃO DE CABO ÓPTICO POR AVARIA.",
  "LIMPEZA DE CONECTORES E REESTABELECIMENTO DE SINAL."
];

const FIBER_COLORS = [
  { id: 1, name: "Verde", hex: "#22c55e" },
  { id: 2, name: "Amarelo", hex: "#eab308" },
  { id: 3, name: "Branco", hex: "#ffffff", border: true },
  { id: 4, name: "Azul", hex: "#3b82f6" },
  { id: 5, name: "Vermelho", hex: "#ef4444" },
  { id: 6, name: "Violeta", hex: "#a855f7" },
  { id: 7, name: "Marrom", hex: "#713f12" },
  { id: 8, name: "Rosa", hex: "#ec4899" },
  { id: 9, name: "Preto", hex: "#000000" },
  { id: 10, name: "Cinza", hex: "#9ca3af" },
  { id: 11, name: "Laranja", hex: "#f97316" },
  { id: 12, name: "Turquesa", hex: "#06b6d4" }
];

export default function App() {
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [theme, setTheme] = useState<ThemeKey>('Minimal Elegant');
  const [script, setScript] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const [calcInput, setCalcInput] = useState({ p1: '', p2: '' });
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('fiber_script_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedDraft = localStorage.getItem('fiber_script_draft');
    if (savedDraft) {
      const draft = JSON.parse(savedDraft);
      if (!draft.observacoesMaterial) draft.observacoesMaterial = {};
      setFormData(draft);
    }

    const savedTheme = localStorage.getItem('fiber_script_theme') as ThemeKey;
    if (savedTheme && PALETTES[savedTheme]) setTheme(savedTheme);

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = 'pt-BR';
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setFormData(prev => ({
          ...prev,
          acaoExecutada: (prev.acaoExecutada + ' ' + transcript).trim()
        }));
        setIsListening(false);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      localStorage.setItem('fiber_script_draft', JSON.stringify(formData));
      localStorage.setItem('fiber_script_theme', theme);
    }, 1000);
    return () => clearTimeout(timeout);
  }, [formData, theme]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        showToast("Voz não suportada", "error");
        return;
      }
      setIsListening(true);
      recognitionRef.current.start();
    }
  };

  const toggleCheckboxValue = (field: 'fibraUtilizada' | 'materialUtilizado', value: string) => {
    setFormData(prev => {
      const current = prev[field] as string[];
      const isSelected = current.includes(value);
      const next = isSelected 
        ? current.filter(v => v !== value)
        : [...current, value];
      
      const nextQuants = { ...prev.quantidadesMaterial };
      const nextObs = { ...prev.observacoesMaterial };
      
      if (isSelected) {
        delete nextQuants[value];
        delete nextObs[value];
      } else {
        nextQuants[value] = '1';
      }

      return { ...prev, [field]: next, quantidadesMaterial: nextQuants, observacoesMaterial: nextObs };
    });
  };

  const adjustQuantity = (item: string, delta: number) => {
    const currentStr = formData.quantidadesMaterial[item];
    const current = currentStr ? parseInt(currentStr, 10) : 1;
    const next = Math.max(0, current + delta);
    setFormData(prev => ({
      ...prev,
      quantidadesMaterial: { ...prev.quantidadesMaterial, [item]: next.toString() }
    }));
  };

  const updateItemObservation = (item: string, val: string) => {
    setFormData(prev => ({
      ...prev,
      observacoesMaterial: { ...prev.observacoesMaterial, [item]: val }
    }));
  };

  const formatCurrentDateTime = () => {
    const now = new Date();
    const date = now.toLocaleDateString('pt-BR');
    const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const weekday = now.toLocaleDateString('pt-BR', { weekday: 'long' });
    return `${date} ${time} (${weekday.charAt(0).toUpperCase() + weekday.slice(1)})`;
  };

  const getCurrentLocation = () => {
    setIsLocating(true);
    if (!navigator.geolocation) {
      showToast("GPS não suportado", "error");
      setIsLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        handleInputChange('localizacao', `https://www.google.com/maps?q=${latitude},${longitude}`);
        showToast("GPS Capturado!");
        setIsLocating(false);
      },
      (error) => {
        showToast("Erro GPS: " + error.message, "error");
        setIsLocating(false);
      }
    );
  };

  const generateScript = useCallback(() => {
    if (!formData.chamadoInterno || !formData.localPop) {
      showToast("Campos obrigatórios faltando!", "error");
      return;
    }

    let output = 'RFO/BAIXA DO EVENTO!\n\n';
    output += `📌 DATA E HORA: ${formatCurrentDateTime().toUpperCase()}\n`;

    Object.entries(FIELD_CONFIG).forEach(([key, config]) => {
      const value = formData[key as keyof FormData];
      
      if (key === 'observacoes' && (!value || (typeof value === 'string' && value.trim() === ""))) return;

      let displayValue = '';
      if (key === 'materialUtilizado' || key === 'fibraUtilizada') {
        const selected = formData[key as 'materialUtilizado' | 'fibraUtilizada'];
        displayValue = selected.length > 0 ? selected.map(m => {
          const qty = formData.quantidadesMaterial[m] || '1';
          const obs = formData.observacoesMaterial[m];
          const mUpper = m.toUpperCase();
          const obsUpper = obs ? ` [${obs.toUpperCase()}]` : '';
          return `${mUpper} (${qty})${obsUpper}`;
        }).join(", ") : "NENHUM";
      } else {
        displayValue = value ? String(value).toUpperCase() : 'N/A';
      }
      output += `📌 ${config.label.toUpperCase()}: ${displayValue}\n`;
    });

    setScript(output);
    
    const newHistoryItem: HistoryItem = {
      ...formData,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };
    const newHistory = [newHistoryItem, ...history.slice(0, 19)];
    setHistory(newHistory);
    localStorage.setItem('fiber_script_history', JSON.stringify(newHistory));

    showToast("Script gerado!");
  }, [formData, history]);

  const currentPalette = PALETTES[theme];
  const calculatedLoss = (parseFloat(calcInput.p1) - parseFloat(calcInput.p2)).toFixed(2);

  return (
    <div className={`min-h-screen ${currentPalette.bg} ${currentPalette.text} p-4 md:p-8 transition-colors duration-500`}>
      
      {toast && (
        <div className={`fixed top-4 right-4 z-[100] flex items-center gap-2 px-6 py-3 rounded-lg shadow-2xl animate-bounce ${toast.type === 'success' ? 'bg-green-500' : 'bg-red-500'} text-white font-bold`}>
          {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          {toast.message}
        </div>
      )}

      <div className="max-w-6xl mx-auto space-y-6">
        <header className={`${currentPalette.card} rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-center gap-4 border border-white/5`}>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl shadow-lg" style={{ backgroundColor: currentPalette.accent1 }}>
              <FileText className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight uppercase">Fiber Script Pro</h1>
              <p className="opacity-70 text-sm font-medium">GESTÃO DE CAMPO • VERSÃO 3.1</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
             <button onClick={() => setShowTools(true)} className="p-3 rounded-xl bg-blue-500/10 text-blue-500 hover:bg-blue-500/20 transition-all flex items-center gap-2 font-bold text-xs uppercase">
                <Wrench size={18} /> <span className="hidden sm:inline">Ferramentas</span>
             </button>
             <button onClick={() => setShowHistory(!showHistory)} className="p-3 rounded-xl bg-black/5 hover:bg-black/10 transition-colors relative">
              <History size={20} />
              {history.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>}
            </button>
            <select value={theme} onChange={(e) => setTheme(e.target.value as ThemeKey)} className={`${currentPalette.inputBg} ${currentPalette.inputText} border-none rounded-xl px-4 py-2 text-sm font-bold focus:ring-2 outline-none cursor-pointer`} style={{ borderLeft: `4px solid ${currentPalette.accent1}` }}>
              {Object.keys(PALETTES).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className={`${currentPalette.card} rounded-2xl p-6 shadow-xl space-y-6 border border-white/5`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-6 rounded-full" style={{ backgroundColor: currentPalette.accent1 }}></span>
                Formulário de Baixa
              </h2>
              <button onClick={() => setFormData(INITIAL_FORM)} className="text-[10px] font-black opacity-40 hover:opacity-100 uppercase flex items-center gap-1"><Trash2 size={12}/> Limpar</button>
            </div>

            <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
              {Object.entries(FIELD_CONFIG).map(([key, config]) => {
                const value = formData[key as keyof FormData];
                return (
                  <div key={key} className="space-y-2">
                    <label className="text-[10px] font-black opacity-50 uppercase tracking-[0.2em] flex items-center gap-2">
                      {config.label}
                      {config.tooltip && (
                        <div className="group relative">
                          <Info size={12} className="cursor-help" />
                          <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 rounded-lg text-[10px] shadow-2xl invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all z-50 ${currentPalette.card} border border-white/10`}>
                            {config.tooltip}
                          </div>
                        </div>
                      )}
                    </label>

                    {key === 'localizacao' ? (
                      <div className="flex gap-2">
                        <input type="text" value={value as string} onChange={(e) => handleInputChange(key as keyof FormData, e.target.value)} className={`w-full ${currentPalette.inputBg} ${currentPalette.inputText} rounded-xl px-4 py-3 text-sm border border-white/5 uppercase`} placeholder="Link Google Maps..." />
                        <button onClick={getCurrentLocation} className={`p-3 rounded-xl bg-black/5 hover:bg-black/10 ${isLocating ? 'animate-pulse' : ''}`}><Navigation size={20} className={isLocating ? 'text-blue-500' : 'opacity-40'} /></button>
                      </div>
                    ) : key === 'acaoExecutada' ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap gap-2">
                          {QUICK_TEMPLATES.map((t, i) => (
                            <button key={i} onClick={() => handleInputChange('acaoExecutada', t)} className="text-[9px] px-2 py-1 rounded bg-black/10 border border-white/5 font-bold opacity-60 hover:opacity-100">MOD {i+1}</button>
                          ))}
                        </div>
                        <div className="relative">
                          <textarea value={value as string} onChange={(e) => handleInputChange(key as keyof FormData, e.target.value)} rows={3} className={`w-full ${currentPalette.inputBg} ${currentPalette.inputText} rounded-xl px-4 py-3 text-sm border border-white/5 resize-none uppercase`} placeholder="O que foi feito?..." />
                          <button onClick={toggleVoiceInput} className={`absolute bottom-3 right-3 p-2 rounded-full transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-black/10 opacity-40 hover:opacity-100'}`}>
                            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                          </button>
                        </div>
                      </div>
                    ) : config.type === 'text' ? (
                      <input type="text" value={value as string} onChange={(e) => handleInputChange(key as keyof FormData, e.target.value)} className={`w-full ${currentPalette.inputBg} ${currentPalette.inputText} rounded-xl px-4 py-3 text-sm border border-white/5 uppercase`} />
                    ) : config.type === 'select' ? (
                      <select value={value as string} onChange={(e) => handleInputChange(key as keyof FormData, e.target.value)} className={`w-full ${currentPalette.inputBg} ${currentPalette.inputText} rounded-xl px-4 py-3 text-sm border border-white/5 appearance-none uppercase`}>
                        <option value="">SELECIONE...</option>
                        {config.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    ) : config.type === 'checkbox' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {config.options?.map(opt => {
                          const isSelected = (value as string[]).includes(opt);
                          return (
                            <div key={opt} className="flex flex-col gap-2">
                              <button onClick={() => toggleCheckboxValue(key as any, opt)} className={`p-3 rounded-lg border text-[10px] font-bold flex justify-between items-center transition-all ${isSelected ? 'border-transparent text-white shadow-lg' : 'border-white/10 bg-black/5 opacity-60'}`} style={{ backgroundColor: isSelected ? currentPalette.accent1 : undefined }}>
                                {opt} {isSelected && <Check size={12} />}
                              </button>
                              {isSelected && (key === 'materialUtilizado' || key === 'fibraUtilizada') && (
                                <div className="space-y-2 p-2 bg-black/5 rounded-xl border border-white/5 animate-in slide-in-from-top-2">
                                  <div className="flex items-center justify-between">
                                    <button onClick={() => adjustQuantity(opt, -1)} className="p-1 hover:text-red-500"><Minus size={14}/></button>
                                    <span className="text-xs font-black">{formData.quantidadesMaterial[opt] || '1'}</span>
                                    <button onClick={() => adjustQuantity(opt, 1)} className="p-1 hover:text-green-500"><Plus size={14}/></button>
                                  </div>
                                  <input type="text" value={formData.observacoesMaterial[opt] || ''} onChange={(e) => updateItemObservation(opt, e.target.value)} placeholder="Obs..." className="w-full bg-transparent text-[9px] font-bold border-b border-white/10 outline-none p-1 uppercase" />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <button onClick={generateScript} className="w-full py-4 rounded-xl font-black text-white uppercase tracking-widest shadow-xl transform active:scale-95 transition-all flex items-center justify-center gap-2" style={{ background: `linear-gradient(135deg, ${currentPalette.accent1}, ${currentPalette.accent2})` }}>
              <Send size={20} /> Gerar Script Final
            </button>
          </section>

          <section className="flex flex-col gap-6">
            <div className={`${currentPalette.card} rounded-2xl p-6 shadow-xl border border-white/5 flex-grow flex flex-col`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold uppercase tracking-wider flex items-center gap-2">
                  <span className="w-2 h-6 rounded-full" style={{ backgroundColor: currentPalette.accent2 }}></span>
                  Preview do Script
                </h2>
                <div className="flex gap-2">
                   <button onClick={() => navigator.clipboard.writeText(script)} className="p-2 rounded-lg bg-black/5 hover:bg-black/10"><Clipboard size={18} /></button>
                   <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(script)}`)} className="p-2 rounded-lg bg-green-500/20 text-green-500"><MessageCircle size={18} /></button>
                </div>
              </div>
              <textarea readOnly value={script} className={`flex-grow w-full min-h-[400px] ${currentPalette.inputBg} ${currentPalette.inputText} rounded-xl p-6 font-mono text-xs leading-relaxed border border-white/5 resize-none shadow-inner uppercase`} placeholder="Gere o script para ver o resultado..." />
              
              <div className="grid grid-cols-2 gap-3 mt-6">
                 <button onClick={() => navigator.clipboard.writeText(script)} className="py-3 rounded-xl font-bold text-xs uppercase bg-black/10 border border-white/5 flex items-center justify-center gap-2 hover:bg-black/20 transition-all"><Copy size={14} /> Copiar Texto</button>
                 <button onClick={() => {
                   const blob = new Blob([script], { type: 'text/plain' });
                   const url = URL.createObjectURL(blob);
                   const link = document.createElement('a');
                   link.href = url;
                   link.download = `baixa_${formData.chamadoInterno || 'evento'}.txt`;
                   link.click();
                 }} className="py-3 rounded-xl font-bold text-xs uppercase bg-black/10 border border-white/5 flex items-center justify-center gap-2 hover:bg-black/20 transition-all"><Download size={14} /> Salvar Arquivo</button>
              </div>
            </div>
          </section>
        </main>

        {showTools && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className={`w-full max-w-2xl ${currentPalette.card} rounded-3xl p-8 shadow-2xl relative border border-white/10 animate-in zoom-in-95 duration-200`}>
              <button onClick={() => setShowTools(false)} className="absolute top-6 right-6 p-2 hover:bg-black/10 rounded-full"><X size={24} /></button>
              
              <div className="flex items-center gap-3 mb-8">
                <div className="p-3 rounded-2xl bg-blue-500/20 text-blue-500"><Wrench size={28} /></div>
                <h2 className="text-2xl font-black uppercase tracking-tight">Toolkit do Técnico</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-black uppercase opacity-60"><PaletteIcon size={14} /> Tabela de Cores (Fibras)</div>
                  <div className="grid grid-cols-2 gap-2">
                    {FIBER_COLORS.map(color => (
                      <div key={color.id} className="flex items-center gap-3 p-2 rounded-lg bg-black/5 border border-white/5">
                        <div className={`w-6 h-6 rounded-full shadow-inner ${color.border ? 'border border-gray-300' : ''}`} style={{ backgroundColor: color.hex }}></div>
                        <span className="text-[10px] font-black uppercase">{color.id}. {color.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-xs font-black uppercase opacity-60"><Calculator size={14} /> Cálculo de Atenuação (dB)</div>
                  <div className="p-5 rounded-2xl bg-black/10 border border-white/5 space-y-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold uppercase opacity-40">Potência Inicial (dBm)</label>
                      <input type="number" value={calcInput.p1} onChange={e => setCalcInput({...calcInput, p1: e.target.value})} className={`w-full ${currentPalette.inputBg} rounded-lg p-2 text-sm border border-white/5`} placeholder="Ex: -3.5" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-bold uppercase opacity-40">Potência Final (dBm)</label>
                      <input type="number" value={calcInput.p2} onChange={e => setCalcInput({...calcInput, p2: e.target.value})} className={`w-full ${currentPalette.inputBg} rounded-lg p-2 text-sm border border-white/5`} placeholder="Ex: -12.2" />
                    </div>
                    <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                      <span className="text-xs font-black uppercase">Perda Total:</span>
                      <span className={`text-lg font-black ${parseFloat(calculatedLoss) > 5 ? 'text-red-500' : 'text-green-500'}`}>{isNaN(parseFloat(calculatedLoss)) ? '0.00' : calculatedLoss} dB</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showHistory && (
          <div className="fixed inset-0 z-[150] flex justify-end bg-black/40 backdrop-blur-sm" onClick={() => setShowHistory(false)}>
            <div className={`w-full max-w-md ${currentPalette.card} h-full p-8 shadow-2xl animate-slide-in overflow-y-auto`} onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-black uppercase tracking-widest flex items-center gap-2"><History size={24} /> Registros</h2>
                <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-black/10 rounded-full"><X size={24} /></button>
              </div>
              <div className="space-y-4">
                {history.length === 0 ? <p className="text-center opacity-30 text-xs font-bold uppercase">Sem registros</p> : history.map(item => (
                  <div key={item.id} className="p-4 rounded-xl bg-black/5 border border-white/5 cursor-pointer hover:border-white/20 transition-all" onClick={() => { setFormData(item); setShowHistory(false); showToast("Restaurado!"); }}>
                    <div className="flex justify-between font-black text-[10px] mb-1"><span style={{ color: currentPalette.accent1 }}>{item.chamadoInterno}</span><span className="opacity-40">{new Date(item.timestamp).toLocaleTimeString()}</span></div>
                    <p className="text-[9px] opacity-60 line-clamp-1 italic uppercase">{item.acaoExecutada}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slide-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-slide-in { animation: slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(128,128,128,0.2); border-radius: 10px; }
      `}</style>
    </div>
  );
}
