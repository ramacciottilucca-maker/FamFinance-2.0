
import React, { useRef, useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { X, Camera, RefreshCw, Loader2, AlertCircle, Sparkles, Lightbulb, Info } from 'lucide-react';
import { Transaction, TransactionType, Account } from '../types';

interface CameraModalProps {
  onClose: () => void;
  onResult: (tx: Transaction) => void;
  userId: string;
}

const CameraModal: React.FC<CameraModalProps> = ({ onClose, onResult, userId }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userAccounts, setUserAccounts] = useState<Account[]>([]);
  const [showTips, setShowTips] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('famfinance_accounts');
    if (saved) {
      const allAccs: Account[] = JSON.parse(saved);
      setUserAccounts(allAccs.filter(a => a.userId === userId));
    }
    startCamera();
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const startCamera = async () => {
    setError(null);
    try {
      // focusMode is not part of the standard MediaTrackConstraints, so we cast to any to bypass TS checks
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment', 
          width: { ideal: 1920 }, 
          height: { ideal: 1080 },
          focusMode: 'continuous'
        } as any, 
        audio: false 
      });
      setStream(mediaStream);
    } catch (err) {
      setError("Impossibile accedere alla fotocamera. Assicurati di aver concesso i permessi nel browser.");
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || !stream) return;
    const context = canvasRef.current.getContext('2d');
    if (!context) return;

    // Cattura ad alta risoluzione
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    context.drawImage(videoRef.current, 0, 0);

    const base64Image = canvasRef.current.toDataURL('image/jpeg', 0.85).split(',')[1];
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
              { text: `Sei un esperto mondiale di analisi scontrini e documenti fiscali (OCR + Ragionamento). 
              Analizza questa immagine indipendentemente dalla lingua o dalla valuta.
              
              REGOLE DI ESTRAZIONE:
              1. MERCHANT: Identifica il nome dell'attività. Se il logo è sfocato, usa il contesto (es. indirizzo, articoli comprati).
              2. AMOUNT: Cerca il valore numerico del TOTALE. Ignora sconti parziali o totali intermedi. Se vedi più valute, usa quella principale.
              3. DATE: Trova la data di emissione (formato YYYY-MM-DD). Cerca parole come 'Data', 'Emesso il', 'Date'.
              4. CATEGORY: Scegli la più probabile tra: [Spesa, Casa, Svago, Istruzione, Salute, Bollette, Trasporti, Altro]. 
                 Esempi: Supermercati -> Spesa, Benzinaio -> Trasporti, Ristorante -> Svago, Farmacia -> Salute.
              
              IMPORTANTE: Se l'immagine è di bassa qualità, fai il tuo 'Best Guess' logico. Non restituire null se puoi dedurre il dato.
              Restituisci SOLO un oggetto JSON valido: {"merchant": string, "amount": number, "date": string, "category": string}` }
            ]
          }
        ],
        config: { responseMimeType: "application/json" }
      });

      const textOutput = response.text || '{}';
      const data = JSON.parse(textOutput);
      
      const defaultAccId = userAccounts.length > 0 ? userAccounts[0].id : 'acc_default';

      const newTx: Transaction = {
        id: 'tx_scan_' + Math.random().toString(36).substr(2, 9),
        userId,
        amount: Math.abs(parseFloat(data.amount) || 0),
        type: TransactionType.EXPENSE,
        category: data.category || 'Altro',
        accountId: defaultAccId,
        date: data.date || new Date().toISOString().split('T')[0],
        description: data.merchant ? `Scanner: ${data.merchant}` : 'Spesa da Scanner AI',
        merchant: data.merchant
      };

      stopCamera();
      onResult(newTx);
    } catch (err) {
      console.error("AI Analysis Error:", err);
      setError("L'AI non è riuscita a decifrare lo scontrino. Assicurati che il testo sia leggibile, ci sia molta luce e lo scontrino sia ben disteso.");
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950 z-[200] flex flex-col items-center justify-center p-4">
      <div className="absolute top-0 left-0 right-0 p-6 md:p-8 flex justify-between items-center z-10 bg-gradient-to-b from-slate-950/80 to-transparent">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-white font-black text-sm md:text-lg uppercase tracking-widest">Scanner AI Ultra-Gen</h3>
        </div>
        <button onClick={onClose} className="bg-white/10 p-3 rounded-full text-white backdrop-blur-md hover:bg-white/20 transition-all active:scale-90"><X className="w-6 h-6" /></button>
      </div>
      
      <div className="relative w-full max-w-lg aspect-[3/4] bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border-4 border-white/5 group">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-white bg-slate-900 z-30 animate-in fade-in">
            <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mb-6">
              <AlertCircle className="w-10 h-10 text-rose-500" />
            </div>
            <h4 className="font-black text-lg mb-2 uppercase tracking-tight">Lettura Fallita</h4>
            <p className="mb-8 text-sm text-slate-400 leading-relaxed">{error}</p>
            <button onClick={startCamera} className="bg-white text-slate-900 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl active:scale-95 transition-all">Prova Ancora</button>
          </div>
        ) : (
          <>
            <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity duration-700 ${isAnalyzing ? 'opacity-30' : 'opacity-100'}`} />
            
            {/* Overlay Guida */}
            {!isAnalyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="w-[85%] h-[75%] border-2 border-white/30 border-dashed rounded-[2rem] relative">
                  <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md px-4 py-1 rounded-full text-[10px] font-black text-white uppercase tracking-widest">Inquadra Scontrino</div>
                  {/* Corner Markers */}
                  <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-500 rounded-tl-2xl"></div>
                  <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-indigo-500 rounded-tr-2xl"></div>
                  <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-indigo-500 rounded-bl-2xl"></div>
                  <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-500 rounded-br-2xl"></div>
                </div>
              </div>
            )}

            {isAnalyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-slate-900/40 backdrop-blur-[2px] z-20 animate-in fade-in">
                <div className="relative mb-8">
                   <div className="w-20 h-20 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                   <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
                <div className="text-center">
                  <p className="font-black uppercase tracking-[0.4em] text-sm animate-pulse">Analisi Intelligente</p>
                  <p className="text-indigo-300 text-[10px] mt-2 font-bold uppercase tracking-widest">Addestramento in corso...</p>
                </div>
                {/* Scanner bar animation */}
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.8)] animate-[scan_2s_linear_infinite]"></div>
              </div>
            )}
          </>
        )}
      </div>

      {!isAnalyzing && !error && (
        <div className="mt-8 flex flex-col items-center gap-6 w-full max-w-sm">
          {showTips ? (
            <div className="bg-white/5 border border-white/10 p-4 rounded-3xl backdrop-blur-md flex items-start gap-4 animate-in slide-in-from-bottom-2">
              <div className="p-2 bg-amber-500/20 rounded-xl text-amber-500">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-white text-[10px] font-black uppercase tracking-widest mb-1">Consiglio per la scansione</p>
                <p className="text-slate-400 text-[11px] leading-snug">Appoggia lo scontrino su un piano scuro e assicurati che ci sia luce naturale o diffusa per evitare riflessi.</p>
              </div>
              <button onClick={() => setShowTips(false)} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
          ) : (
            <button onClick={() => setShowTips(true)} className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors">
              <Info className="w-3.5 h-3.5" /> Mostra consigli
            </button>
          )}

          <div className="flex items-center gap-8">
            <button onClick={captureAndAnalyze} className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(255,255,255,0.1)] active:scale-90 transition-all ring-[12px] ring-white/10 group">
              <div className="w-20 h-20 rounded-full border-4 border-slate-950 flex items-center justify-center">
                <div className="w-16 h-16 bg-slate-950 rounded-full flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
            </button>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          50% { transform: translateY(400px); }
          100% { transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default CameraModal;
