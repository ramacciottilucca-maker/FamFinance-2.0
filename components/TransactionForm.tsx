
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, TransactionType, Account, User } from '../types';
import { X, Sparkles, Loader2, Trash2, AlertCircle, ArrowRightLeft } from 'lucide-react';

interface TransactionFormProps {
  onClose: () => void;
  onSubmit: (tx: Transaction) => void;
  onDelete?: (id: string) => void;
  userId: string;
  users: User[];
  initialData?: Transaction;
  categories: string[];
  onAddCategory?: (cat: string) => void;
  accounts: Account[];
  allFamilyAccounts: Account[];
}

const TransactionForm: React.FC<TransactionFormProps> = ({ 
  onClose, 
  onSubmit, 
  onDelete,
  userId, 
  users,
  initialData, 
  categories: globalCategories, 
  onAddCategory, 
  accounts,
  allFamilyAccounts
}) => {
  const [type, setType] = useState<TransactionType>(initialData?.type || TransactionType.EXPENSE);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [localCategories, setLocalCategories] = useState<string[]>(globalCategories);

  const [formData, setFormData] = useState({
    amount: initialData?.amount.toString() || '',
    category: initialData?.category || globalCategories[0] || 'Altro',
    accountId: initialData?.accountId || (accounts.length > 0 ? accounts[0].id : ''),
    targetAccountId: initialData?.targetAccountId || (allFamilyAccounts.length > 0 ? allFamilyAccounts[0].id : ''),
    date: initialData?.date || new Date().toISOString().split('T')[0],
    description: initialData?.description || '',
  });

  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const suggestCategory = async () => {
    if (!formData.description) return;
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analizza questa transazione finanziaria italiana: "${formData.description}". 
        Ecco l'elenco delle categorie esistenti: ${globalCategories.join(', ')}. 
        REGOLE:
        1. Se la descrizione rientra chiaramente in una delle categorie esistenti, DEVI usare quella.
        2. Altrimenti, crea una NUOVA categoria appropriata (prima lettera maiuscola, singola parola, max 15 caratteri).
        Restituisci SOLO un oggetto JSON: {"category": "NomeCategoria", "isNew": true/false}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: { category: { type: Type.STRING }, isNew: { type: Type.BOOLEAN } },
            required: ["category", "isNew"]
          }
        }
      });
      const res = JSON.parse(response.text || '{}');
      if (res.category) {
        const finalCat = res.category.trim();
        if (!localCategories.includes(finalCat)) {
          setLocalCategories(prev => [finalCat, ...prev]);
        }
        setFormData(prev => ({ ...prev, category: finalCat }));
      }
    } catch (err) { 
      console.error(err); 
    } finally { 
      setIsAiLoading(false); 
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.description || !formData.accountId) {
      setErrors({ amount: !formData.amount, description: !formData.description, accountId: !formData.accountId });
      return;
    }

    // Se la categoria usata non è tra quelle globali, la aggiungiamo (salvataggio come categoria predefinita)
    if (onAddCategory && !globalCategories.includes(formData.category) && type !== TransactionType.TRANSFER) {
      onAddCategory(formData.category);
    }

    const tx: Transaction = {
      id: initialData?.id || 'tx_' + Math.random().toString(36).substr(2, 9),
      userId,
      amount: Math.abs(parseFloat(formData.amount.replace(',', '.'))),
      type,
      category: type === TransactionType.TRANSFER ? 'Giroconto' : formData.category,
      accountId: formData.accountId,
      targetAccountId: type === TransactionType.TRANSFER ? formData.targetAccountId : undefined,
      date: formData.date,
      description: formData.description.trim(),
    };
    onSubmit(tx);
  };

  const getUserName = (accUserId: string) => {
    if (accUserId === userId) return 'Mio';
    return users.find(u => u.id === accUserId)?.name || 'Famiglia';
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[110] animate-in fade-in duration-200" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden flex flex-col relative animate-in zoom-in-95 duration-200">
        
        {showDeleteConfirm && (
          <div className="absolute inset-0 z-[120] bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-200">
            <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6"><AlertCircle className="w-10 h-10 text-rose-500" /></div>
            <h4 className="text-2xl font-black text-slate-800 mb-2">Elimina voce?</h4>
            <p className="text-slate-500 mb-8 font-medium">L'operazione è irreversibile.</p>
            <div className="flex gap-4 w-full max-w-xs">
              <button type="button" onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-4 font-bold text-slate-400">Annulla</button>
              <button type="button" onClick={() => initialData && onDelete?.(initialData.id)} className="flex-[1.5] bg-rose-500 text-white py-4 rounded-2xl font-black shadow-lg">Elimina</button>
            </div>
          </div>
        )}

        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Transazione</h3>
            {initialData && <button type="button" onClick={() => setShowDeleteConfirm(true)} className="p-2 text-rose-300 hover:text-rose-500 transition-all"><Trash2 className="w-5 h-5" /></button>}
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-800"><X className="w-6 h-6" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto max-h-[75vh]">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl">
            {[TransactionType.EXPENSE, TransactionType.INCOME, TransactionType.TRANSFER].map((t) => (
              <button key={t} type="button" onClick={() => setType(t)} className={`flex-1 py-3 text-[10px] font-black rounded-xl transition-all ${type === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>
                {t === TransactionType.EXPENSE ? 'USCITA' : t === TransactionType.INCOME ? 'ENTRATA' : 'GIROCONTO'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Importo (€)</label>
              <input required type="text" inputMode="decimal" className={`w-full px-5 py-4 rounded-2xl ring-1 outline-none text-lg font-bold transition-all ${errors.amount ? 'ring-rose-300 bg-rose-50' : 'ring-slate-100 bg-slate-50 focus:ring-indigo-500'}`} value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Data</label>
              <input required type="date" className="w-full px-5 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descrizione</label>
            <input required type="text" placeholder="Cena, Regalo, Stipendio..." className={`w-full px-5 py-4 rounded-2xl ring-1 outline-none font-bold transition-all ${errors.description ? 'ring-rose-300 bg-rose-50' : 'ring-slate-100 bg-slate-50 focus:ring-indigo-500'}`} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
          </div>

          {type !== TransactionType.TRANSFER ? (
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoria</label>
              <div className="relative flex gap-2">
                <select className="flex-1 px-5 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold text-slate-700 focus:ring-indigo-500 transition-all" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}>
                  {localCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
                <button type="button" onClick={suggestCategory} disabled={isAiLoading || !formData.description} className="flex-shrink-0 p-4 bg-indigo-50 text-indigo-600 rounded-2xl hover:bg-indigo-100 disabled:opacity-30 transition-all shadow-sm border border-indigo-100 flex items-center justify-center min-w-[56px]">
                  {isAiLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                </button>
              </div>
            </div>
          ) : (
             <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 border-dashed flex items-center gap-3 text-indigo-700">
               <ArrowRightLeft className="w-5 h-5" />
               <p className="text-[10px] font-bold leading-tight uppercase tracking-tight">I giroconti non influiscono sui grafici di spesa.</p>
             </div>
          )}

          <div className={`grid ${type === TransactionType.TRANSFER ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{type === TransactionType.TRANSFER ? 'Dal Mio Conto' : 'Conto'}</label>
              <select required className="w-full px-5 py-4 rounded-2xl ring-1 ring-slate-100 bg-slate-50 outline-none font-bold" value={formData.accountId} onChange={e => setFormData({ ...formData, accountId: e.target.value })}>
                {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
              </select>
            </div>
            {type === TransactionType.TRANSFER && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Al Conto</label>
                <select required className="w-full px-5 py-4 rounded-2xl ring-1 ring-indigo-200 bg-indigo-50/30 outline-none font-bold text-indigo-700" value={formData.targetAccountId} onChange={e => setFormData({ ...formData, targetAccountId: e.target.value })}>
                  {allFamilyAccounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({getUserName(acc.userId)})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex gap-4 pt-6">
            <button type="button" onClick={onClose} className="flex-1 py-4 font-bold text-slate-400 uppercase text-xs">Annulla</button>
            <button type="submit" className="flex-[2] bg-indigo-600 text-white py-4 rounded-[1.5rem] font-black shadow-lg hover:bg-indigo-700 transition-all uppercase text-xs tracking-widest">
              Salva {type === TransactionType.TRANSFER ? 'Giroconto' : 'Transazione'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionForm;
