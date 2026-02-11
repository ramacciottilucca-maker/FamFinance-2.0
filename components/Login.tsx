
import React, { useState } from 'react';
import { User } from '../types';
import { Plus, UserPlus, ShieldCheck, Lock, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
  onCreateClick: () => void;
}

const Login: React.FC<LoginProps> = ({ users, onLogin, onCreateClick }) => {
  const [authTarget, setAuthTarget] = useState<User | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState(false);

  const canCreateMore = users.length < 10;
  const isFirstAccess = users.length === 0;

  const handleProfileClick = (user: User) => {
    if (user.password) {
      setAuthTarget(user);
      setPasswordInput('');
      setAuthError(false);
    } else {
      onLogin(user);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authTarget && passwordInput === authTarget.password) {
      onLogin(authTarget);
    } else {
      setAuthError(true);
      setTimeout(() => setAuthError(false), 500);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-600 via-indigo-500 to-slate-800 p-6">
      <div className="bg-white rounded-[2.5rem] shadow-2xl p-8 md:p-12 max-w-2xl w-full text-center animate-in zoom-in-95 duration-500 relative overflow-hidden">
        
        {/* Overlay Autenticazione Password */}
        {authTarget && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-8 animate-in fade-in duration-300">
            <div className="mb-6 relative">
              <img 
                src={authTarget.avatar} 
                className="w-24 h-24 rounded-full object-cover ring-4 ring-indigo-100 shadow-xl" 
                alt={authTarget.name}
              />
              <div className="absolute -bottom-2 -right-2 bg-indigo-600 p-2 rounded-full text-white shadow-lg">
                <Lock className="w-4 h-4" />
              </div>
            </div>
            <h2 className="text-2xl font-black text-slate-800 mb-1">Area Protetta</h2>
            <p className="text-slate-500 mb-8 font-medium">Inserisci la password per {authTarget.name}</p>
            
            <form onSubmit={handleAuthSubmit} className="w-full max-w-xs space-y-4">
              <div className="relative group">
                <input 
                  type={showPass ? "text" : "password"}
                  autoFocus
                  className={`w-full px-6 py-4 rounded-2xl bg-slate-50 border-2 outline-none transition-all text-center font-bold text-xl tracking-widest ${
                    authError ? 'border-rose-400 animate-shake' : 'border-slate-100 focus:border-indigo-400 focus:bg-white'
                  }`}
                  placeholder="••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setAuthTarget(null)}
                  className="flex-1 py-4 font-bold text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Indietro
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all"
                >
                  Entra <ArrowRight className="w-5 h-5" />
                </button>
              </div>
              {authError && <p className="text-rose-500 text-xs font-bold animate-pulse mt-2">Password errata!</p>}
            </form>
          </div>
        )}

        <div className="flex justify-center mb-6">
          <div className="bg-indigo-600 p-4 rounded-3xl shadow-xl shadow-indigo-100">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">FamFinance</h1>
        <p className="text-slate-500 mb-10 text-lg font-medium px-4">
          {isFirstAccess 
            ? "Benvenuto! Inizia creando il tuo primo profilo familiare." 
            : "Scegli il tuo profilo per accedere alla dashboard"}
        </p>
        
        <div className={`${isFirstAccess ? 'flex justify-center py-4' : 'grid grid-cols-2 sm:grid-cols-3 gap-6'}`}>
          {/* Lista Profili Esistenti */}
          {!isFirstAccess && users.map((user) => (
            <button
              key={user.id}
              onClick={() => handleProfileClick(user)}
              className="group flex flex-col items-center p-4 rounded-3xl hover:bg-slate-50 transition-all duration-300 border border-transparent hover:border-slate-100 hover:shadow-lg hover:shadow-slate-100"
            >
              <div className="relative mb-4">
                <img 
                  src={user.avatar} 
                  alt={user.name} 
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-white shadow-xl group-hover:scale-110 transition-transform duration-300"
                />
                <div className={`absolute bottom-0 right-0 w-6 h-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${
                  user.color === 'blue' ? 'bg-blue-500' : 
                  user.color === 'pink' ? 'bg-pink-500' :
                  user.color === 'emerald' ? 'bg-emerald-500' : 
                  user.color === 'purple' ? 'bg-purple-500' : 
                  user.color === 'amber' ? 'bg-amber-500' : 
                  user.color === 'rose' ? 'bg-rose-500' : 'bg-indigo-500'
                }`}>
                  {user.password && <Lock className="w-2.5 h-2.5 text-white" />}
                </div>
              </div>
              <span className="font-bold text-slate-800 text-lg group-hover:text-indigo-600 transition-colors">{user.name}</span>
              <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">{user.relation}</span>
            </button>
          ))}

          {/* Tasto Crea Profilo (Dinamico) */}
          {canCreateMore && (
            <button
              onClick={onCreateClick}
              className={`group flex flex-col items-center justify-center p-6 transition-all duration-300 ${
                isFirstAccess 
                  ? 'w-full max-w-sm bg-indigo-50 rounded-[2rem] border-4 border-dashed border-indigo-200 hover:bg-indigo-100 hover:border-indigo-400 py-12 shadow-inner' 
                  : 'rounded-3xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'
              }`}
            >
              <div className={`rounded-full bg-white flex items-center justify-center mb-4 shadow-sm transition-all group-hover:scale-110 ${
                isFirstAccess ? 'w-24 h-24 ring-8 ring-indigo-50 group-hover:ring-indigo-200' : 'w-20 h-20 sm:w-24 sm:h-24'
              }`}>
                <UserPlus className={`text-slate-300 group-hover:text-indigo-500 ${isFirstAccess ? 'w-12 h-12' : 'w-10 h-10'}`} />
              </div>
              <div className="text-center">
                <span className={`font-black uppercase tracking-widest block transition-colors ${
                  isFirstAccess ? 'text-indigo-600 text-lg mb-1' : 'text-slate-400 group-hover:text-indigo-600 text-sm'
                }`}>
                  {isFirstAccess ? "Inizia Qui" : "Nuovo Profilo"}
                </span>
                <div className="flex items-center justify-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">
                    {users.length}/10 Slot Occupati
                  </span>
                  {isFirstAccess && <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />}
                </div>
              </div>
            </button>
          )}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-100">
          <p className="text-xs text-slate-400 font-medium italic">
            Privacy Garantita: ogni membro può proteggere i propri dettagli con una password.
          </p>
        </div>
      </div>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.2s ease-in-out 0s 2; }
      `}</style>
    </div>
  );
};

export default Login;
