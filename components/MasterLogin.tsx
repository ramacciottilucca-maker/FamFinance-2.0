
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Mail, Lock, Chrome, ArrowRight, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface MasterLoginProps {
  onAuthenticated: (masterEmail: string) => void;
}

const MasterLogin: React.FC<MasterLoginProps> = ({ onAuthenticated }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Controlliamo se esiste già un account master configurato
  const hasMasterAccount = !!localStorage.getItem('famfinance_master_user');

  useEffect(() => {
    if (!hasMasterAccount) {
      setIsRegistering(true);
    }
  }, [hasMasterAccount]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // Simuliamo un ritardo di rete per l'autenticazione
    await new Promise(resolve => setTimeout(resolve, 1500));

    if (isRegistering) {
      // Registrazione Master
      localStorage.setItem('famfinance_master_user', JSON.stringify({ email, password }));
      onAuthenticated(email);
    } else {
      // Login Master
      const saved = localStorage.getItem('famfinance_master_user');
      if (saved) {
        const { email: savedEmail, password: savedPassword } = JSON.parse(saved);
        if (email === savedEmail && password === savedPassword) {
          onAuthenticated(email);
        } else {
          setError("Credenziali non valide. Riprova.");
        }
      }
    }
    setIsLoading(false);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    // Simulazione Google Auth Flow
    await new Promise(resolve => setTimeout(resolve, 2000));
    const simulatedEmail = "famiglia.rossi@gmail.com";
    if (!localStorage.getItem('famfinance_master_user')) {
      localStorage.setItem('famfinance_master_user', JSON.stringify({ email: simulatedEmail, google: true }));
    }
    onAuthenticated(simulatedEmail);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-6 overflow-hidden relative">
      {/* Background decorativo */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 blur-[120px] rounded-full"></div>

      <div className="bg-white rounded-[3rem] shadow-2xl p-8 md:p-14 max-w-md w-full relative z-10 animate-in zoom-in-95 duration-500 border border-white/20">
        <div className="text-center mb-10">
          <div className="inline-flex p-5 bg-indigo-600 rounded-[2rem] shadow-xl shadow-indigo-200 mb-6">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight mb-2">FamFinance</h1>
          <p className="text-slate-500 font-medium">
            {isRegistering 
              ? "Configura l'Account Famiglia per iniziare" 
              : "Accesso sicuro al caveau familiare"}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="relative group">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
              <Mail className="w-5 h-5" />
            </div>
            <input 
              required
              type="email" 
              placeholder="Email di Famiglia" 
              className="w-full pl-14 pr-6 py-4 rounded-2xl bg-slate-50 border-2 border-slate-50 outline-none focus:border-indigo-200 focus:bg-white transition-all font-bold text-slate-700"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="relative group">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors">
              <Lock className="w-5 h-5" />
            </div>
            <input 
              required
              type="password" 
              placeholder="Master Password" 
              className="w-full pl-14 pr-6 py-4 rounded-2xl bg-slate-50 border-2 border-slate-50 outline-none focus:border-indigo-200 focus:bg-white transition-all font-bold text-slate-700"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="bg-rose-50 text-rose-600 p-4 rounded-xl text-xs font-black uppercase tracking-widest text-center animate-in shake duration-300">
              {error}
            </div>
          )}

          <button 
            disabled={isLoading}
            type="submit" 
            className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black shadow-xl shadow-slate-200 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-3 uppercase text-xs tracking-[0.2em] relative overflow-hidden"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {isRegistering ? "Configura Account" : "Entra nel Caveau"}
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>

        <div className="my-8 flex items-center gap-4">
          <div className="h-px bg-slate-100 flex-1"></div>
          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Oppure</span>
          <div className="h-px bg-slate-100 flex-1"></div>
        </div>

        <button 
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full bg-white border-2 border-slate-100 py-4 rounded-2xl font-black text-slate-700 flex items-center justify-center gap-3 hover:bg-slate-50 transition-all active:scale-95 text-xs uppercase tracking-widest"
        >
          <div className="p-1 bg-white rounded-md shadow-sm border border-slate-100">
            <Chrome className="w-4 h-4 text-blue-500" />
          </div>
          Accedi con Google
        </button>

        <div className="mt-10 text-center">
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
          >
            {isRegistering 
              ? "Hai già un account? Accedi" 
              : "Non hai un account? Registra la famiglia"}
          </button>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-50 flex items-center justify-center gap-2 text-slate-400">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <p className="text-[10px] font-bold uppercase tracking-tighter">Sicurezza di Grado Bancario attiva</p>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out; }
      `}</style>
    </div>
  );
};

export default MasterLogin;
