
import React, { useState, useRef, useMemo } from 'react';
import { User, Account, AccountType } from '../types';
import { RELATIONS } from '../constants';
import { X, Camera, UserPlus, CreditCard, Wallet, Plus, Trash2, Save, Mail, Phone, AlertCircle, Palette } from 'lucide-react';

interface CreateProfileModalProps {
  onClose: () => void;
  onSave: (newUser: User, initialAccounts: Account[]) => void;
}

const COLORS = ['blue', 'pink', 'emerald', 'purple', 'amber', 'rose', 'indigo'];

const CreateProfileModal: React.FC<CreateProfileModalProps> = ({ onClose, onSave }) => {
  const tempUserId = useMemo(() => 'u_' + Math.random().toString(36).substr(2, 9), []);

  const [formData, setFormData] = useState({
    name: '',
    relation: RELATIONS[0],
    color: COLORS[0],
    avatar: `https://picsum.photos/seed/${tempUserId}/150`,
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    birthDate: '',
    email: '',
    phone: ''
  });

  const [localAccounts, setLocalAccounts] = useState<Account[]>([]);
  const [newAccName, setNewAccName] = useState('');
  const [newAccBalance, setNewAccBalance] = useState('');
  const [newAccType, setNewAccType] = useState<AccountType>('BANK');
  const [isPasswordProtected, setIsPasswordProtected] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'name' && value.length > 8) return;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const addLocalAccount = () => {
    if (!newAccName) {
      setErrors(prev => ({ ...prev, newAccount: "Inserisci un nome" }));
      return;
    }
    const acc: Account = {
      id: 'acc_' + Math.random().toString(36).substr(2, 9),
      userId: tempUserId,
      name: capitalize(newAccName),
      type: newAccType,
      initialBalance: parseFloat(newAccBalance) || 0
    };
    setLocalAccounts([...localAccounts, acc]);
    setNewAccName('');
    setNewAccBalance('');
    setErrors(prev => {
      const newErrs = { ...prev };
      delete newErrs.accounts;
      delete newErrs.newAccount;
      return newErrs;
    });
  };

  const removeLocalAccount = (id: string) => {
    setLocalAccounts(localAccounts.filter(a => a.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!formData.name) newErrors.name = "Nickname obbligatorio.";
    if (localAccounts.length === 0) newErrors.accounts = "Aggiungi almeno un conto.";

    if (isPasswordProtected) {
      if (!formData.password) newErrors.password = "Imposta una password.";
      else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Le password non coincidono!";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newUser: User = {
      id: tempUserId,
      name: formData.name,
      role: 'Other',
      relation: formData.relation,
      avatar: formData.avatar,
      color: formData.color,
      password: isPasswordProtected ? formData.password : undefined,
      firstName: formData.firstName,
      lastName: formData.lastName,
      birthDate: formData.birthDate,
      email: formData.email,
      phone: formData.phone,
    };

    onSave(newUser, localAccounts);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-[100] animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-y-auto flex flex-col md:flex-row max-h-[95vh] animate-in zoom-in-95 duration-300">
        <div className="flex-1 p-8 md:p-10 border-r border-slate-100 bg-white">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg"><UserPlus className="w-6 h-6" /></div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Nuovo Profilo</h3>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Identità Familiare</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col items-center mb-8 bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
              <div className="relative group cursor-pointer mb-6" onClick={() => fileInputRef.current?.click()}>
                <img src={formData.avatar} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-xl ring-4 ring-slate-100 transition-all group-hover:scale-105" alt="Avatar" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="w-6 h-6 text-white" /></div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setFormData(p => ({ ...p, avatar: reader.result as string }));
                    reader.readAsDataURL(file);
                  }
                }} />
              </div>

              <div className="space-y-3 w-full">
                <div className="flex items-center justify-center gap-2">
                  <Palette className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Scegli Colore Profilo</span>
                </div>
                <div className="flex gap-3 justify-center">
                  {COLORS.map(c => (
                    <button 
                      key={c} 
                      type="button" 
                      onClick={() => setFormData(p => ({ ...p, color: c }))} 
                      className={`w-8 h-8 rounded-full border-4 transition-all duration-300 ${formData.color === c ? 'border-slate-800 scale-125 shadow-xl' : 'border-white hover:scale-110 shadow-sm'} ${
                        c === 'blue' ? 'bg-blue-500' : c === 'pink' ? 'bg-pink-500' : c === 'emerald' ? 'bg-emerald-500' : c === 'purple' ? 'bg-purple-500' : c === 'amber' ? 'bg-amber-500' : c === 'rose' ? 'bg-rose-500' : 'bg-indigo-500'
                      }`} 
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nickname (Eduard, Mamma...)</label>
                <input required maxLength={8} type="text" name="name" className={`w-full px-5 py-4 rounded-2xl ring-1 outline-none font-bold ${errors.name ? 'ring-rose-300 bg-rose-50' : 'ring-slate-100 bg-slate-50 focus:ring-indigo-500'}`} value={formData.name} onChange={handleChange} />
              </div>
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Relazione</label>
                <select name="relation" className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none ring-1 ring-slate-100 font-bold" value={formData.relation} onChange={handleChange}>
                  {RELATIONS.map(rel => <option key={rel} value={rel}>{rel}</option>)}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
               <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold text-slate-700">Protezione Password</label>
                <button type="button" onClick={() => setIsPasswordProtected(!isPasswordProtected)} className={`w-10 h-5 rounded-full transition-colors ${isPasswordProtected ? 'bg-indigo-600' : 'bg-slate-200'} relative`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${isPasswordProtected ? 'left-5.5' : 'left-0.5'}`} />
                </button>
              </div>
              {isPasswordProtected && (
                <div className="flex gap-2 animate-in slide-in-from-top-2">
                  <input type="password" name="password" className="w-1/2 px-4 py-2.5 rounded-xl bg-slate-50 ring-1 ring-slate-100 outline-none" placeholder="Password" value={formData.password} onChange={handleChange} />
                  <input type="password" name="confirmPassword" className="w-1/2 px-4 py-2.5 rounded-xl bg-slate-50 ring-1 ring-slate-100 outline-none" placeholder="Conferma" value={formData.confirmPassword} onChange={handleChange} />
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 p-8 md:p-10 bg-slate-50/50 flex flex-col">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 bg-slate-800 rounded-2xl text-white shadow-lg"><CreditCard className="w-6 h-6" /></div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">I Tuoi Conti</h3>
              <p className={`text-sm font-bold uppercase tracking-widest ${errors.accounts ? 'text-rose-500' : 'text-slate-400'}`}>* Almeno uno richiesto</p>
            </div>
          </div>

          <div className="space-y-3 flex-1 mb-8">
            {localAccounts.map(acc => (
              <div key={acc.id} className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-between shadow-sm animate-in slide-in-from-right-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${acc.type === 'BANK' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {acc.type === 'BANK' ? <CreditCard className="w-5 h-5" /> : <Wallet className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{acc.name}</p>
                    <p className="text-[9px] font-black text-slate-400 uppercase">Saldo: €{acc.initialBalance}</p>
                  </div>
                </div>
                <button type="button" onClick={() => removeLocalAccount(acc.id)} className="text-slate-300 hover:text-rose-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>

          <div className="bg-white p-5 rounded-[2rem] border border-slate-100 space-y-4 shadow-sm">
            <input type="text" placeholder="Nome Conto (es. BPER)" className="w-full px-4 py-3 rounded-xl ring-1 ring-slate-100 outline-none font-bold" value={newAccName} onChange={e => setNewAccName(e.target.value)} />
            <input type="number" placeholder="Saldo Iniziale (€)" className="w-full px-4 py-3 rounded-xl ring-1 ring-slate-100 outline-none font-bold text-emerald-600" value={newAccBalance} onChange={e => setNewAccBalance(e.target.value)} />
            <div className="flex gap-2">
              <button type="button" onClick={() => setNewAccType('BANK')} className={`flex-1 py-2 text-[10px] font-black rounded-lg ${newAccType === 'BANK' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'}`}>BANCA</button>
              <button type="button" onClick={() => setNewAccType('CASH')} className={`flex-1 py-2 text-[10px] font-black rounded-lg ${newAccType === 'CASH' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-400'}`}>CONTANTI</button>
            </div>
            <button type="button" onClick={addLocalAccount} className="w-full py-3 bg-indigo-50 text-indigo-600 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Aggiungi Conto
            </button>
          </div>

          <div className="flex gap-4 mt-8">
            <button type="button" onClick={onClose} className="flex-1 py-4 font-bold text-slate-400 uppercase text-xs tracking-widest">Annulla</button>
            <button type="button" onClick={handleSubmit} className="flex-[2] bg-indigo-600 text-white py-4 rounded-[1.5rem] font-black shadow-lg hover:bg-indigo-700 transition-all uppercase text-xs tracking-widest flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> Crea Profilo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateProfileModal;
