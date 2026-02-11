
import React, { useState, useRef } from 'react';
import { User, Account, AccountType } from '../types';
import { RELATIONS } from '../constants';
import { X, Camera, Save, User as UserIcon, CreditCard, Wallet, Plus, Trash2, AlertCircle, Palette, Check } from 'lucide-react';

interface ProfileSettingsModalProps {
  user: User;
  onClose: () => void;
  onSave: (updatedUser: User) => void;
  onDelete: (userId: string) => void;
  accounts: Account[];
  onDeleteAccount: (id: string) => void;
  onUpdateAccount: (acc: Account) => void;
  onAddAccount: (acc: Account) => void;
}

const COLORS = ['blue', 'pink', 'emerald', 'purple', 'amber', 'rose', 'indigo'];

const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({ 
  user, 
  onClose, 
  onSave, 
  onDelete, 
  accounts, 
  onDeleteAccount,
  onUpdateAccount,
  onAddAccount
}) => {
  const [formData, setFormData] = useState<any>({ 
    ...user,
    password: user.password || '',
    confirmPassword: user.password || '',
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    birthDate: user.birthDate || '',
    email: user.email || '',
    phone: user.phone || ''
  });

  const [newAccName, setNewAccName] = useState('');
  const [newAccBalance, setNewAccBalance] = useState('');
  const [newAccType, setNewAccType] = useState<AccountType>('BANK');
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [accountToDelete, setAccountToDelete] = useState<string | null>(null);
  
  const userAccounts = accounts.filter(a => a.userId === user.id);

  const [isPasswordProtected, setIsPasswordProtected] = useState(!!user.password);
  const [previewImage, setPreviewImage] = useState<string>(user.avatar);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);

  const handleAddAccount = () => {
    if (!newAccName) {
      setErrors(prev => ({ ...prev, newAccount: "Inserisci un nome" }));
      return;
    }

    const newAcc: Account = {
      id: 'acc_' + Date.now(),
      userId: user.id,
      name: capitalize(newAccName),
      type: newAccType,
      initialBalance: parseFloat(newAccBalance) || 0
    };
    onAddAccount(newAcc);
    setNewAccName('');
    setNewAccBalance('');
    setErrors(prev => { const n = {...prev}; delete n.newAccount; return n; });
  };

  const handleUpdateBalance = (id: string, newBalance: string) => {
    const acc = accounts.find(a => a.id === id);
    if (acc) {
      onUpdateAccount({ ...acc, initialBalance: parseFloat(newBalance) || 0 });
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'name' && value.length > 8) return;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => { const n = {...prev}; delete n[name]; return n; });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!formData.name) newErrors.name = "Nickname obbligatorio.";
    if (isPasswordProtected) {
      if (!formData.password) newErrors.password = "Inserisci una password.";
      else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Le password non coincidono!";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    const updatedUser = { ...formData, password: isPasswordProtected ? formData.password : undefined };
    delete updatedUser.confirmPassword;
    onSave(updatedUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[90] animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-5xl rounded-[3rem] shadow-2xl overflow-y-auto flex flex-col md:flex-row max-h-[95vh] animate-in zoom-in-95 duration-300">
        
        {/* Sinistra: Profilo */}
        <div className="flex-1 p-8 md:p-10 flex flex-col border-r border-slate-100 bg-white">
          <div className="flex items-center gap-4 mb-10">
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-lg shadow-indigo-100"><UserIcon className="w-6 h-6" /></div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">Modifica Profilo</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">DATI & IDENTITÀ</p>
            </div>
          </div>

          <div className="space-y-8 flex-grow">
            <div className="bg-slate-50/50 p-8 rounded-[2.5rem] border border-slate-100 flex flex-col items-center">
              <div className="relative group cursor-pointer mb-6" onClick={() => fileInputRef.current?.click()}>
                <img src={previewImage} className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-2xl ring-4 ring-indigo-50 group-hover:scale-105 transition-all" alt="Avatar" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><Camera className="w-6 h-6 text-white" /></div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const base64 = reader.result as string;
                      setPreviewImage(base64);
                      setFormData((p: any) => ({ ...p, avatar: base64 }));
                    };
                    reader.readAsDataURL(file);
                  }
                }} />
              </div>
              
              <div className="space-y-3 w-full">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Palette className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Colore Profilo</span>
                </div>
                <div className="flex gap-3 justify-center">
                  {COLORS.map(c => (
                    <button 
                      key={c} 
                      type="button" 
                      onClick={() => setFormData((p:any) => ({ ...p, color: c }))} 
                      className={`w-8 h-8 rounded-full border-4 transition-all duration-300 ${formData.color === c ? 'border-slate-800 scale-125 shadow-xl' : 'border-white hover:scale-110 shadow-sm'} ${
                        c === 'blue' ? 'bg-blue-500' : c === 'pink' ? 'bg-pink-500' : c === 'emerald' ? 'bg-emerald-500' : c === 'purple' ? 'bg-purple-500' : c === 'amber' ? 'bg-amber-500' : c === 'rose' ? 'bg-rose-500' : 'bg-indigo-500'
                      }`} 
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">NICKNAME (MAX 8 CAR.)</label>
                <input required maxLength={8} type="text" name="name" className={`w-full px-6 py-4 rounded-2xl ring-1 outline-none font-black text-lg ${errors.name ? 'ring-rose-300 bg-rose-50' : 'ring-slate-100 bg-slate-50 focus:ring-indigo-500 focus:bg-white focus:shadow-xl focus:shadow-indigo-50/50'} transition-all`} value={formData.name} onChange={handleChange} />
              </div>
              
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">RELAZIONE</label>
                  <select name="relation" className="w-full px-5 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold text-slate-700" value={formData.relation} onChange={handleChange}>
                    {RELATIONS.map(rel => <option key={rel} value={rel}>{rel}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-2 block">DATA NASCITA</label>
                  <input type="date" name="birthDate" className="w-full px-5 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold text-slate-700" value={formData.birthDate} onChange={handleChange} />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-xs font-black text-slate-700 uppercase tracking-wider">Protezione Password</label>
                  <button type="button" onClick={() => setIsPasswordProtected(!isPasswordProtected)} className={`w-14 h-7 rounded-full transition-all duration-300 ${isPasswordProtected ? 'bg-indigo-600 shadow-lg shadow-indigo-100' : 'bg-slate-200 shadow-inner'} relative`}>
                    <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ${isPasswordProtected ? 'left-8' : 'left-1'}`} />
                  </button>
                </div>
                {isPasswordProtected && (
                  <div className="grid grid-cols-2 gap-4 animate-in slide-in-from-top-2 duration-300">
                    <input type="password" name="password" className={`w-full px-5 py-3 rounded-xl ring-1 outline-none font-bold ${errors.password ? 'ring-rose-300' : 'ring-slate-100 bg-slate-50 focus:ring-indigo-500'}`} placeholder="Password" value={formData.password} onChange={handleChange} />
                    <input type="password" name="confirmPassword" className={`w-full px-5 py-3 rounded-xl ring-1 outline-none font-bold ${errors.confirmPassword ? 'ring-rose-300' : 'ring-slate-100 bg-slate-50 focus:ring-indigo-500'}`} placeholder="Conferma" value={formData.confirmPassword} onChange={handleChange} />
                  </div>
                )}
              </div>
            </div>

            {!showDeleteConfirmation ? (
              <button 
                type="button" 
                onClick={() => setShowDeleteConfirmation(true)}
                className="w-full py-4 mt-8 rounded-2xl border-2 border-rose-600 text-rose-600 font-black uppercase text-xs tracking-[0.2em] hover:bg-rose-50 transition-all active:scale-95"
              >
                ELIMINA PROFILO
              </button>
            ) : (
              <div className="p-6 bg-rose-50 rounded-[2rem] border border-rose-200 animate-in zoom-in-95">
                <p className="text-rose-700 font-bold text-sm text-center mb-4">Sei sicuro di voler eliminare definitivamente il profilo di {user.name}?</p>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowDeleteConfirmation(false)} className="flex-1 py-3 bg-white border border-rose-200 text-rose-600 rounded-xl font-black text-[10px] uppercase">Annulla</button>
                  <button type="button" onClick={() => onDelete(user.id)} className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-black text-[10px] uppercase shadow-lg shadow-rose-100">Sì, Elimina</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Destra: Conti & Saldi Iniziali */}
        <div className="flex-1 p-8 md:p-10 bg-slate-50/50 flex flex-col relative">
          <div className="flex items-center gap-4 mb-10">
            <div className="p-3 bg-slate-900 rounded-2xl text-white shadow-xl shadow-slate-200"><CreditCard className="w-6 h-6" /></div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">Conti & Liquidità</h3>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">SALDO INIZIALE</p>
            </div>
          </div>

          <div className="space-y-5 mb-10">
            {userAccounts.map(acc => (
              <div key={acc.id} className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:shadow-xl hover:shadow-indigo-100/30 transition-all duration-300 relative">
                {accountToDelete === acc.id ? (
                  <div className="absolute inset-0 bg-rose-50/95 backdrop-blur-sm z-20 rounded-[2.5rem] flex items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-200">
                    <div className="w-full">
                      <p className="text-rose-600 font-black text-[10px] uppercase tracking-widest mb-3">Eliminare il conto {acc.name}?</p>
                      <div className="flex gap-2">
                        <button onClick={() => setAccountToDelete(null)} className="flex-1 py-3 bg-white text-slate-400 rounded-xl font-black text-[9px] uppercase tracking-widest border border-slate-100">No</button>
                        <button onClick={() => { onDeleteAccount(acc.id); setAccountToDelete(null); }} className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-black text-[9px] uppercase tracking-widest shadow-lg">Sì, Elimina</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-2xl ${acc.type === 'BANK' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'} shadow-sm`}>
                          {acc.type === 'BANK' ? <CreditCard className="w-5 h-5" /> : <Wallet className="w-5 h-5" />}
                        </div>
                        <span className="font-black text-slate-800 tracking-tight">{acc.name}</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setAccountToDelete(acc.id)} 
                        className="p-3 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">MODIFICA SALDO INIZIALE (€)</label>
                      <input 
                        type="number" 
                        className="w-full px-5 py-4 rounded-xl bg-slate-50/50 border-none ring-1 ring-slate-100 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none font-black text-indigo-600 text-lg transition-all" 
                        value={acc.initialBalance} 
                        onChange={e => handleUpdateBalance(acc.id, e.target.value)} 
                      />
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-2xl shadow-indigo-100/50 space-y-5">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest border-b border-slate-50 pb-4">AGGIUNGI NUOVO CONTO</h4>
            <div className="space-y-4">
              <input type="text" placeholder="Nome (es. N26 Leo)" className="w-full px-6 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" value={newAccName} onChange={e => setNewAccName(e.target.value)} />
              <input type="number" placeholder="Saldo Iniziale (€)" className="w-full px-6 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-black text-emerald-600 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all" value={newAccBalance} onChange={e => setNewAccBalance(e.target.value)} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setNewAccType('BANK')} className={`flex-1 py-4 text-[10px] font-black rounded-2xl transition-all ${newAccType === 'BANK' ? 'bg-slate-900 text-white shadow-xl shadow-slate-300' : 'bg-slate-100 text-slate-400'}`}>BANCA</button>
                <button type="button" onClick={() => setNewAccType('CASH')} className={`flex-1 py-4 text-[10px] font-black rounded-2xl transition-all ${newAccType === 'CASH' ? 'bg-slate-900 text-white shadow-xl shadow-slate-300' : 'bg-slate-100 text-slate-400'}`}>CONTANTI</button>
              </div>
              <button type="button" onClick={handleAddAccount} className="w-full py-5 bg-indigo-50 text-indigo-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-100 transition-all flex items-center justify-center gap-2 border border-indigo-100">
                <Plus className="w-4 h-4" /> Crea Conto
              </button>
            </div>
          </div>

          <div className="mt-12 flex gap-4">
            <button type="button" onClick={onClose} className="flex-1 py-5 font-bold text-slate-400 hover:text-slate-600 transition-all uppercase text-[10px] tracking-[0.3em]">Annulla</button>
            <button type="button" onClick={handleSubmit} className="flex-[2] bg-indigo-600 text-white py-5 rounded-[1.5rem] font-black shadow-2xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all uppercase text-xs tracking-widest flex items-center justify-center gap-2">
              <Save className="w-5 h-5" /> Salva Modifiche
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsModal;
