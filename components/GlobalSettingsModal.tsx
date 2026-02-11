
import React, { useState } from 'react';
import { Tag, X, Plus, Target, Save, Info, PiggyBank, LogOut, ShieldAlert } from 'lucide-react';
import { CategoryBudget } from '../types';

interface GlobalSettingsModalProps {
  categories: string[];
  setCategories: React.Dispatch<React.SetStateAction<string[]>>;
  budgets: CategoryBudget[];
  setBudgets: React.Dispatch<React.SetStateAction<CategoryBudget[]>>;
  showSavingGoals: boolean;
  setShowSavingGoals: (val: boolean) => void;
  onClose: () => void;
  onMasterLogout: () => void;
}

const GlobalSettingsModal: React.FC<GlobalSettingsModalProps> = ({ 
  categories, 
  setCategories, 
  budgets, 
  setBudgets, 
  showSavingGoals,
  setShowSavingGoals,
  onClose,
  onMasterLogout
}) => {
  const [newCategory, setNewCategory] = useState('');
  const [activeTab, setActiveTab] = useState<'categories' | 'budgets' | 'general'>('categories');

  const addCategory = () => {
    if (newCategory && !categories.includes(newCategory)) {
      setCategories([...categories, newCategory]);
      setNewCategory('');
    }
  };

  const removeCategory = (cat: string) => {
    if (categories.length > 1) {
      setCategories(categories.filter(c => c !== cat));
      setBudgets(budgets.filter(b => b.category !== cat));
    }
  };

  const updateBudget = (category: string, amount: string) => {
    const val = parseFloat(amount) || 0;
    setBudgets(prev => {
      const existing = prev.find(b => b.category === category);
      if (existing) {
        return prev.map(b => b.category === category ? { ...b, amount: val } : b);
      } else {
        return [...prev, { category, amount: val }];
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[150] animate-in fade-in duration-300" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-indigo-50/30">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-lg">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight">Configurazione Famiglia</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex bg-slate-50 border-b border-slate-100 p-1">
          <button 
            onClick={() => setActiveTab('categories')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'categories' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Tag className="w-4 h-4" /> Categorie
          </button>
          <button 
            onClick={() => setActiveTab('budgets')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'budgets' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <Target className="w-4 h-4" /> Budget
          </button>
          <button 
            onClick={() => setActiveTab('general')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'general' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
          >
            <PiggyBank className="w-4 h-4" /> Funzioni
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8 py-8">
          {activeTab === 'categories' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
              <div className="flex items-center gap-2 mb-2">
                <Tag className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">Gestione Categorie</h4>
              </div>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Le categorie create qui saranno disponibili per **tutti** i membri della famiglia. 
              </p>

              <div className="flex flex-wrap gap-2 py-4">
                {categories.map(cat => (
                  <div key={cat} className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-full text-xs font-bold text-slate-600 group hover:border-indigo-200 transition-all">
                    {cat}
                    <button onClick={() => removeCategory(cat)} className="text-slate-300 hover:text-rose-500 transition-colors">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 p-2 bg-slate-50 rounded-2xl border border-slate-100 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
                <input 
                  type="text" 
                  placeholder="Nuova categoria (Animali, Hobby...)" 
                  className="flex-1 px-4 py-2 bg-transparent border-none outline-none text-sm font-bold"
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCategory()}
                />
                <button 
                  onClick={addCategory}
                  className="bg-indigo-600 text-white p-2.5 rounded-xl shadow-lg hover:bg-indigo-700 active:scale-95 transition-all"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'budgets' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">Budget Mensili Familiari</h4>
              </div>
              
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex gap-3 text-amber-700">
                <Info className="w-5 h-5 flex-shrink-0" />
                <p className="text-xs font-bold leading-relaxed">
                  Imposta una soglia di spesa mensile per ogni categoria. La dashboard ti avviserà visivamente se superi il limite stabilito.
                </p>
              </div>

              <div className="space-y-3">
                {categories.filter(c => c !== 'Stipendio' && c !== 'Giroconto' && c !== 'Risparmio').map(cat => {
                  const budget = budgets.find(b => b.category === cat)?.amount || 0;
                  return (
                    <div key={cat} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-all">
                      <span className="font-bold text-slate-700">{cat}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Max (€)</span>
                        <input 
                          type="number" 
                          placeholder="0.00"
                          className="w-24 px-3 py-2 bg-slate-50 border-none ring-1 ring-slate-100 rounded-xl font-black text-indigo-600 outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-right"
                          value={budget || ''}
                          onChange={(e) => updateBudget(cat, e.target.value)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="space-y-8 animate-in fade-in duration-300">
               <div className="flex items-center gap-2 mb-2">
                <PiggyBank className="w-4 h-4 text-indigo-600" />
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">Opzioni Funzionalità</h4>
              </div>

              <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 flex items-center justify-between mb-8">
                <div>
                  <h5 className="font-black text-slate-800 text-sm uppercase tracking-tight">Obiettivi di Risparmio</h5>
                  <p className="text-xs text-slate-500 font-medium leading-tight">Attiva il salvadanaio digitale (Piggy Bank) nella dashboard.</p>
                </div>
                <button 
                  onClick={() => setShowSavingGoals(!showSavingGoals)}
                  className={`w-14 h-7 rounded-full transition-all relative ${showSavingGoals ? 'bg-indigo-600 shadow-lg shadow-indigo-100' : 'bg-slate-200 shadow-inner'}`}
                >
                  <div className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow transition-all ${showSavingGoals ? 'left-8' : 'left-1'}`} />
                </button>
              </div>

              <div className="p-6 bg-rose-50/50 rounded-[2rem] border border-rose-100 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="w-6 h-6 text-rose-600" />
                  <h5 className="font-black text-rose-800 text-sm uppercase tracking-tight">Sicurezza Globale</h5>
                </div>
                <p className="text-xs text-rose-600 font-medium leading-tight">Disconnettiti completamente dall'account di famiglia. Dovrai reinserire la Master Password al prossimo accesso.</p>
                <button 
                  onClick={onMasterLogout}
                  className="w-full flex items-center justify-center gap-2 bg-rose-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-rose-100 hover:bg-rose-700 transition-all active:scale-95"
                >
                  <LogOut className="w-4 h-4" /> Logout Totale Famiglia
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 text-center flex items-center justify-center gap-4">
          <button 
            onClick={onClose}
            className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl"
          >
            <Save className="w-4 h-4" /> Salva ed Esci
          </button>
        </div>
      </div>
    </div>
  );
};

export default GlobalSettingsModal;
