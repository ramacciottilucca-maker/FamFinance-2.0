
import React, { useState } from 'react';
import { Account, AccountType } from '../types';
import { Plus, Trash2, CreditCard, Wallet, Tag, X, ChevronRight } from 'lucide-react';

interface GeneralSettingsProps {
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
  accounts: Account[];
  setAccounts: React.Dispatch<React.SetStateAction<Account[]>>;
  // Added userId to satisfy the Account interface requirement
  userId: string;
}

const GeneralSettings: React.FC<GeneralSettingsProps> = ({ categories, setCategories, accounts, setAccounts, userId }) => {
  const [newCategory, setNewCategory] = useState('');
  const [newAccountName, setNewAccountName] = useState('');
  const [newAccountType, setNewAccountType] = useState<AccountType>('BANK');
  // Added state for initial balance for new accounts
  const [newAccountBalance, setNewAccountBalance] = useState('');

  const addCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      setNewCategory('');
    }
  };

  const removeCategory = (cat: string) => {
    setCategories(categories.filter(c => c !== cat));
  };

  const addAccount = () => {
    if (newAccountName) {
      // Fix: Added missing 'initialBalance' property required by the Account interface
      const newAcc: Account = {
        id: 'acc_' + Date.now(),
        userId: userId,
        name: newAccountName,
        type: newAccountType,
        initialBalance: parseFloat(newAccountBalance) || 0
      };
      setAccounts([...accounts, newAcc]);
      setNewAccountName('');
      setNewAccountBalance('');
    }
  };

  const removeAccount = (id: string) => {
    if (accounts.length > 1) {
      setAccounts(accounts.filter(a => a.id !== id));
    } else {
      alert("Devi avere almeno un conto configurato.");
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <header className="mb-8">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Configurazione Famiglia</h2>
        <p className="text-slate-500 font-medium">Gestisci i conti bancari e le categorie di spesa personalizzate.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Gestione Conti */}
        <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
              <CreditCard className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">Conti & Portafogli</h3>
          </div>

          <div className="space-y-4 mb-8">
            {accounts.map(acc => (
              <div key={acc.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-blue-200 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl ${acc.type === 'BANK' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    {acc.type === 'BANK' ? <CreditCard className="w-5 h-5" /> : <Wallet className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{acc.name}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{acc.type === 'BANK' ? 'Banca' : 'Contanti'}</p>
                  </div>
                </div>
                <button onClick={() => removeAccount(acc.id)} className="p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-3 p-4 bg-indigo-50/50 rounded-[2rem] border border-dashed border-indigo-200">
            <input 
              type="text" 
              placeholder="Nome del conto..." 
              className="w-full px-4 py-3 rounded-xl border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold"
              value={newAccountName}
              onChange={e => setNewAccountName(e.target.value)}
            />
            {/* Added input for initial balance to support Account type requirement */}
            <input 
              type="number" 
              placeholder="Saldo iniziale (€)" 
              className="w-full px-4 py-3 rounded-xl border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-emerald-600"
              value={newAccountBalance}
              onChange={e => setNewAccountBalance(e.target.value)}
            />
            <div className="flex gap-2">
              <button 
                onClick={() => setNewAccountType('BANK')}
                className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all ${newAccountType === 'BANK' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-400'}`}
              >BANCA</button>
              <button 
                onClick={() => setNewAccountType('CASH')}
                className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all ${newAccountType === 'CASH' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-400'}`}
              >CONTANTI</button>
            </div>
            <button 
              onClick={addAccount}
              className="w-full py-3 bg-white text-indigo-600 rounded-xl font-black text-xs uppercase tracking-widest shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Aggiungi Conto
            </button>
          </div>
        </section>

        {/* Gestione Categorie */}
        <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-purple-50 p-3 rounded-2xl text-purple-600">
              <Tag className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-widest">Categorie Spesa</h3>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map(cat => (
              <div key={cat} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-full text-xs font-bold text-slate-600 group hover:border-purple-200 transition-all">
                {cat}
                <button onClick={() => removeCategory(cat)} className="hover:text-rose-500 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 p-2 bg-slate-50 rounded-2xl border border-slate-100">
            <input 
              type="text" 
              placeholder="Nuova categoria..." 
              className="flex-1 px-4 py-2 bg-transparent border-none outline-none text-sm font-bold"
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCategory()}
            />
            <button onClick={addCategory} className="bg-indigo-600 text-white p-2 rounded-xl shadow-lg hover:bg-indigo-700 transition-all">
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <p className="mt-4 text-[10px] text-slate-400 font-bold uppercase tracking-tighter italic">L'IA utilizzerà queste categorie per classificare i tuoi scontrini.</p>
        </section>
      </div>
    </div>
  );
};

export default GeneralSettings;
