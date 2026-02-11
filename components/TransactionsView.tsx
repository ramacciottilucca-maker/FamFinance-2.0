
import React, { useState, useRef, useMemo } from 'react';
import { Transaction, User, TransactionType, Account } from '../types';
import { Plus, Camera, FileText, ArrowRightLeft, ArrowUpCircle, ArrowDownCircle, Search, Trash2, Filter, X, FileSpreadsheet, Loader2, RefreshCw, AlertCircle, Sparkles, Check, CreditCard, Wallet, ArrowUpRight, ArrowDownRight, Landmark, ArrowUpDown, ArrowDownLeft, ArrowUpRight as ArrowUpRightIcon, FileDown } from 'lucide-react';
import TransactionForm from './TransactionForm';
import CameraModal from './CameraModal';
import Papa from 'papaparse';
import { GoogleGenAI } from "@google/genai";

interface TransactionsViewProps {
  transactions: Transaction[];
  currentUser: User;
  users: User[];
  onAddTransaction: (tx: Transaction) => void;
  onUpdateTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  categories: string[];
  onAddCategory: (cat: string) => void;
  accounts: Account[];
  allFamilyAccounts: Account[];
  onAddAccount: (acc: Account) => void;
  learnedMappings: Record<string, string>;
  accountBalances: Record<string, number>;
}

type SortKey = 'date' | 'amount';
type SortDirection = 'asc' | 'desc';

const TransactionsView: React.FC<TransactionsViewProps> = ({ 
  transactions, 
  currentUser, 
  users,
  onAddTransaction, 
  onUpdateTransaction, 
  onDeleteTransaction,
  categories,
  onAddCategory,
  accounts,
  allFamilyAccounts,
  learnedMappings,
  accountBalances
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [idToDelete, setIdToDelete] = useState<string | null>(null);
  const [targetAccountForImport, setTargetAccountForImport] = useState<string>(accounts[0]?.id || '');
  const [showAccountSelector, setShowAccountSelector] = useState<'CSV' | 'PDF' | null>(null);

  const csvInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const [sortConfig, setSortConfig] = useState<{key: SortKey, direction: SortDirection}>({
    key: 'date',
    direction: 'desc'
  });

  const [appliedFilters, setAppliedFilters] = useState({
    type: 'ALL' as TransactionType | 'ALL',
    accountId: 'ALL' as string,
    start: '',
    end: '',
    category: 'ALL' as string
  });

  const filteredAndSortedTransactions = useMemo(() => {
    const filtered = transactions.filter(tx => {
      const matchesType = appliedFilters.type === 'ALL' || tx.type === appliedFilters.type;
      const matchesAccount = appliedFilters.accountId === 'ALL' || tx.accountId === appliedFilters.accountId;
      const matchesCategory = appliedFilters.category === 'ALL' || tx.category === appliedFilters.category;
      const txDate = new Date(tx.date);
      const start = appliedFilters.start ? new Date(appliedFilters.start) : null;
      const end = appliedFilters.end ? new Date(appliedFilters.end) : null;
      const matchesDate = (!start || txDate >= start) && (!end || txDate <= end);
      const matchesSearch = tx.description.toLowerCase().includes(searchTerm.toLowerCase()) || tx.category.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesType && matchesAccount && matchesCategory && matchesDate && matchesSearch;
    });
    return [...filtered].sort((a, b) => {
      let valA: any = a[sortConfig.key];
      let valB: any = b[sortConfig.key];
      if (sortConfig.key === 'date') {
        valA = new Date(a.date).getTime();
        valB = new Date(b.date).getTime();
      }
      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [transactions, appliedFilters, searchTerm, sortConfig]);

  const handleExportPDF = () => {
    const originalTitle = document.title;
    const date = new Date().toLocaleDateString('it-IT').replace(/\//g, '-');
    document.title = `Transazioni_${currentUser.name}_${date}`;
    setTimeout(() => { window.print(); document.title = originalTitle; }, 150);
  };

  const processCsv = (file: File) => {
    setIsImporting(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        results.data.forEach((row: any) => {
          const description = row.Descrizione || row.Description || row.Causale || row.Beneficiario || '';
          const amountStr = (row.Importo || row.Amount || row.Valore || '0').toString().replace(',', '.');
          const amount = parseFloat(amountStr);
          const date = row.Data || row.Date || row['Data Operazione'] || new Date().toISOString().split('T')[0];
          if (description && !isNaN(amount)) {
            const mappingKey = description.toLowerCase().trim();
            const category = learnedMappings[mappingKey] || 'Altro';
            onAddTransaction({
              id: 'tx_csv_' + Math.random().toString(36).substr(2, 9),
              userId: currentUser.id,
              amount: Math.abs(amount),
              type: amount >= 0 ? TransactionType.INCOME : TransactionType.EXPENSE,
              category,
              accountId: targetAccountForImport,
              date,
              description: description.trim(),
            });
          }
        });
        setIsImporting(false);
        if (csvInputRef.current) csvInputRef.current.value = '';
      },
      error: () => { setIsImporting(false); alert("Errore lettura CSV."); }
    });
  };

  const processPdf = async (file: File) => {
    setIsImporting(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: [{
            parts: [
              { inlineData: { mimeType: 'application/pdf', data: base64Data } },
              { text: "Estrai transazioni da questo PDF. Restituisci SOLO un array JSON di oggetti: {'descrizione', 'importo' (NEGATIVO per spese, POSITIVO per entrate), 'data' (YYYY-MM-DD)}. Non aggiungere testo extra." }
            ]
          }],
          config: { responseMimeType: "application/json" }
        });
        const txs = JSON.parse(response.text || '[]');
        if (Array.isArray(txs)) {
          txs.forEach((t: any) => {
            const amount = parseFloat(t.importo || '0');
            const description = t.descrizione || 'Transazione PDF';
            const category = learnedMappings[description.toLowerCase().trim()] || 'Altro';
            onAddTransaction({
              id: 'tx_pdf_' + Math.random().toString(36).substr(2, 9),
              userId: currentUser.id,
              amount: Math.abs(amount),
              type: amount >= 0 ? TransactionType.INCOME : TransactionType.EXPENSE,
              category,
              accountId: targetAccountForImport,
              date: t.data || new Date().toISOString().split('T')[0],
              description: description.trim(),
            });
          });
        }
        setIsImporting(false);
      }
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setIsImporting(false);
    } finally {
      if (pdfInputRef.current) pdfInputRef.current.value = '';
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setShowAccountSelector('CSV'); }
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { setShowAccountSelector('PDF'); }
  };

  const confirmImport = () => {
    if (showAccountSelector === 'CSV' && csvInputRef.current?.files?.[0]) {
      processCsv(csvInputRef.current.files[0]);
    } else if (showAccountSelector === 'PDF' && pdfInputRef.current?.files?.[0]) {
      processPdf(pdfInputRef.current.files[0]);
    }
    setShowAccountSelector(null);
  };

  const confirmDelete = () => { if (idToDelete) { onDeleteTransaction(idToDelete); setIdToDelete(null); } };
  const getAccountName = (id: string) => allFamilyAccounts.find(a => a.id === id)?.name || 'Conto';
  const getTransferType = (tx: Transaction) => {
    if (tx.type !== TransactionType.TRANSFER) return null;
    return tx.targetAccountId && accounts.map(a => a.id).includes(tx.targetAccountId) ? 'INCOMING' : 'OUTGOING';
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 pb-32 relative">
      {/* Account Selector Modal per Import */}
      {showAccountSelector && (
        <div className="fixed inset-0 z-[550] flex items-center justify-center p-4 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowAccountSelector(null)}></div>
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl relative z-[560] text-center border border-slate-100">
            <h4 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight">Su quale conto?</h4>
            <select 
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold text-slate-700 mb-8"
              value={targetAccountForImport}
              onChange={(e) => setTargetAccountForImport(e.target.value)}
            >
              {accounts.map(acc => <option key={acc.id} value={acc.id}>{acc.name}</option>)}
            </select>
            <div className="flex flex-col gap-3">
              <button onClick={confirmImport} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black shadow-lg">CARICA ORA</button>
              <button onClick={() => setShowAccountSelector(null)} className="w-full py-4 text-slate-400 font-bold text-xs uppercase">Annulla</button>
            </div>
          </div>
        </div>
      )}

      {idToDelete && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 animate-in fade-in duration-300 no-print">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl" onClick={() => setIdToDelete(null)}></div>
          <div className="bg-white w-full max-w-sm rounded-[3rem] p-10 shadow-2xl relative z-[510] text-center border border-white/20">
            <div className="w-24 h-24 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"><AlertCircle className="w-12 h-12 text-rose-500" /></div>
            <h4 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">Sicuro?</h4>
            <p className="text-slate-500 font-medium mb-10 leading-relaxed px-2">Questa transazione verrà rimossa permanentemente.</p>
            <div className="flex flex-col gap-4">
              <button onClick={confirmDelete} className="w-full bg-rose-500 text-white py-5 rounded-2xl font-black shadow-xl hover:bg-rose-600 active:scale-95 transition-all uppercase text-xs tracking-[0.2em]">Elimina</button>
              <button onClick={() => setIdToDelete(null)} className="w-full py-4 text-slate-400 font-bold hover:text-slate-600 transition-colors uppercase text-[10px] tracking-[0.3em]">Annulla</button>
            </div>
          </div>
        </div>
      )}

      {isImporting && (
        <div className="fixed inset-0 z-[600] flex items-center justify-center bg-white/60 backdrop-blur-md no-print">
          <div className="flex flex-col items-center gap-6 bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-indigo-600 animate-pulse" />
            </div>
            <div className="text-center">
              <p className="font-black text-slate-800 uppercase tracking-widest text-sm mb-1">Analisi AI in corso...</p>
              <p className="text-xs text-slate-400 font-bold">Stiamo organizzando i tuoi dati</p>
            </div>
          </div>
        </div>
      )}

      <header className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-6">
        <div><h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Mie Transazioni</h2><p className="text-slate-500 font-medium">Gestione entrate, uscite e trasferimenti familiari</p></div>
        <div className="flex flex-wrap items-center gap-3 no-print">
          <button onClick={() => setShowCamera(true)} className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-full shadow-xl hover:bg-indigo-700 transition-all text-[10px] font-black uppercase tracking-widest"><Camera className="w-4 h-4" /> SCANNER AI</button>
          <button onClick={() => csvInputRef.current?.click()} className="flex items-center gap-2 bg-white text-slate-700 border border-slate-100 px-5 py-3 rounded-full shadow-md hover:bg-slate-50 transition-all text-[10px] font-black uppercase tracking-widest"><FileSpreadsheet className="w-4 h-4 text-emerald-500" /> IMPORTA CSV</button>
          <input type="file" ref={csvInputRef} className="hidden" accept=".csv" onChange={handleCsvUpload} />
          <button onClick={() => pdfInputRef.current?.click()} className="flex items-center gap-2 bg-white text-slate-700 border border-slate-100 px-5 py-3 rounded-full shadow-md hover:bg-slate-50 transition-all text-[10px] font-black uppercase tracking-widest"><FileText className="w-4 h-4 text-rose-500" /> IMPORTA PDF</button>
          <input type="file" ref={pdfInputRef} className="hidden" accept=".pdf" onChange={handlePdfUpload} />
          <button onClick={handleExportPDF} className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-full shadow-xl hover:bg-slate-800 transition-all text-[10px] font-black uppercase tracking-widest"><FileDown className="w-4 h-4" /> ESPORTA PDF</button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
        {accounts.map((acc) => {
          const accIncome = transactions.reduce((sum, tx) => (tx.accountId === acc.id && tx.type === TransactionType.INCOME) || (tx.targetAccountId === acc.id && tx.type === TransactionType.TRANSFER) ? sum + tx.amount : sum, 0);
          const accExpense = transactions.reduce((sum, tx) => (tx.accountId === acc.id && tx.type === TransactionType.EXPENSE) || (tx.accountId === acc.id && tx.type === TransactionType.TRANSFER) ? sum + tx.amount : sum, 0);
          return (
            <div key={acc.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col gap-4 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300 break-inside-avoid">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-indigo-500 opacity-20 group-hover:opacity-100 transition-opacity no-print"></div>
              <div className="flex items-center justify-between mb-1">
                <div className={`p-3 rounded-2xl ${acc.type === 'CASH' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'} shadow-sm`}>{acc.type === 'CASH' ? <Wallet className="w-6 h-6" /> : <CreditCard className="w-6 h-6" />}</div>
                <div className="text-right"><h3 className="text-slate-800 font-black text-xl uppercase tracking-tight mb-0.5 truncate max-w-[140px]">{acc.name}</h3><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">S. Iniziale: €{acc.initialBalance}</span></div>
              </div>
              <div className="flex items-center gap-3 py-3 border-y border-slate-50">
                <div className="flex-1 flex flex-col"><div className="flex items-center gap-1 text-emerald-500 mb-0.5"><ArrowUpRight className="w-3 h-3" /><span className="text-[8px] font-black uppercase tracking-tighter">Entrate</span></div><p className="text-xs font-black text-slate-700">€{accIncome.toLocaleString('it-IT')}</p></div>
                <div className="w-px h-6 bg-slate-100"></div>
                <div className="flex-1 flex flex-col text-right"><div className="flex items-center gap-1 text-rose-500 mb-0.5 justify-end"><span className="text-[8px] font-black uppercase tracking-tighter">Uscite</span><ArrowDownRight className="w-3 h-3" /></div><p className="text-xs font-black text-slate-700">€{accExpense.toLocaleString('it-IT')}</p></div>
              </div>
              <div className="pt-1"><div className="flex items-center gap-1.5 text-slate-400 mb-1"><Landmark className="w-3.5 h-3.5" /><p className="text-[10px] font-black uppercase tracking-widest">Saldo Attuale</p></div><p className="text-3xl font-black text-indigo-600 tracking-tight leading-none">€{(accountBalances[acc.id] || 0).toLocaleString('it-IT')}</p></div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4 bg-white p-2 rounded-[2rem] shadow-sm border border-slate-100 mb-8 no-print">
        <div className="relative flex-1"><Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" /><input type="text" placeholder="Cerca tra le tue spese..." className="w-full pl-14 pr-6 py-4 rounded-[1.5rem] bg-slate-50/50 outline-none font-bold text-slate-700 focus:bg-white transition-all placeholder:text-slate-300" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
        <div className="flex items-center gap-2 px-2">
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-[1.5rem] border border-slate-100">
            <div className="p-2 text-slate-400"><ArrowUpDown className="w-4 h-4" /></div>
            <select className="bg-transparent border-none outline-none font-black text-[10px] uppercase tracking-widest text-slate-600 pr-4" value={`${sortConfig.key}-${sortConfig.direction}`} onChange={(e) => { const [key, direction] = e.target.value.split('-') as [SortKey, SortDirection]; setSortConfig({ key, direction }); }}>
              <option value="date-desc">Data: Più Recenti</option>
              <option value="date-asc">Data: Meno Recenti</option>
              <option value="amount-desc">Importo: Alto</option>
              <option value="amount-asc">Importo: Basso</option>
            </select>
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)} 
            className={`flex items-center gap-2 px-4 py-2.5 sm:px-8 sm:py-4 rounded-[1.2rem] sm:rounded-[1.5rem] font-black text-[10px] sm:text-xs uppercase tracking-widest transition-all bg-indigo-600 text-white hover:bg-indigo-700 shadow-md whitespace-nowrap`}
          >
            <Filter className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Filtri
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {filteredAndSortedTransactions.map((tx) => {
          const transferType = getTransferType(tx);
          const isIncomingTransfer = transferType === 'INCOMING';
          const canManage = tx.userId === currentUser.id;
          return (
            <div key={tx.id} className="flex items-stretch bg-white rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden break-inside-avoid">
              <div onClick={() => { if (canManage) { setEditingTransaction(tx); setShowForm(true); } }} className={`flex items-center gap-3 sm:gap-6 flex-1 py-4 px-4 sm:py-6 sm:pl-8 sm:pr-4 min-w-0 ${canManage ? 'cursor-pointer' : 'cursor-default'}`}>
                <div className={`p-2.5 sm:p-4 rounded-xl sm:rounded-2xl flex-shrink-0 ${isIncomingTransfer ? 'bg-indigo-50 text-indigo-600' : tx.type === TransactionType.INCOME ? 'bg-emerald-50 text-emerald-600' : tx.type === TransactionType.EXPENSE ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'}`}>{isIncomingTransfer ? <ArrowDownLeft className="w-5 h-5 sm:w-6 sm:h-6" /> : tx.type === TransactionType.INCOME ? <ArrowUpCircle className="w-5 h-5 sm:w-6 sm:h-6" /> : tx.type === TransactionType.EXPENSE ? <ArrowDownCircle className="w-5 h-5 sm:w-6 sm:h-6" /> : <ArrowUpRightIcon className="w-5 h-5 sm:w-6 sm:h-6" />}</div>
                
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
                    <h4 className="font-black text-slate-800 text-sm sm:text-lg leading-tight truncate capitalize">{isIncomingTransfer ? `Ricevuto: ${tx.description}` : tx.description}</h4>
                  </div>
                  <div className="flex flex-col mt-1 sm:mt-1.5">
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] sm:text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 border border-slate-200/50 truncate max-w-[120px] sm:max-w-none">
                         {isIncomingTransfer ? 'Giroconto' : tx.category}
                       </span>
                       {tx.type === TransactionType.TRANSFER && (
                        <span className="text-[8px] sm:text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-md">
                          {isIncomingTransfer ? 'Entrata' : 'Uscita'}
                        </span>
                       )}
                    </div>
                    <span className="text-[9px] sm:text-[11px] font-bold text-slate-400 mt-1 ml-1 whitespace-nowrap">{tx.date}</span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 flex flex-col justify-center min-w-[70px] sm:min-w-[120px]">
                  <p className={`text-base sm:text-2xl font-black whitespace-nowrap ${isIncomingTransfer || tx.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {isIncomingTransfer || tx.type === TransactionType.INCOME ? '+' : '-'}{tx.amount.toLocaleString('it-IT')}€
                  </p>
                  <p className="text-[8px] sm:text-[10px] font-black text-slate-300 uppercase tracking-widest truncate max-w-[70px] sm:max-w-none">
                    {isIncomingTransfer ? getAccountName(tx.targetAccountId!) : getAccountName(tx.accountId)}
                  </p>
                </div>
              </div>
              
              {canManage && (
                <div className="bg-slate-50/50 flex items-center justify-center border-l border-slate-50 px-2 sm:px-6 relative z-40 no-print">
                  <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIdToDelete(tx.id); }} className="w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center text-slate-300 hover:text-rose-600 hover:bg-rose-100/50 rounded-xl sm:rounded-2xl transition-all">
                    <Trash2 className="w-5 h-5 sm:w-7 sm:h-7" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Tasto fluttuante visibile solo su desktop */}
      <button 
        onClick={() => { setEditingTransaction(null); setShowForm(true); }} 
        className="hidden md:flex fixed bottom-12 right-12 w-20 h-20 bg-indigo-600 text-white rounded-full shadow-2xl items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group no-print"
      >
        <Plus className="w-10 h-10 group-hover:rotate-90 transition-transform" />
      </button>

      {showForm && <TransactionForm onClose={() => setShowForm(false)} onSubmit={(tx) => { editingTransaction ? onUpdateTransaction(tx) : onAddTransaction(tx); setShowForm(false); }} onDelete={(id) => { setIdToDelete(id); setShowForm(false); }} userId={currentUser.id} users={users} initialData={editingTransaction || undefined} categories={categories} onAddCategory={onAddCategory} accounts={accounts} allFamilyAccounts={allFamilyAccounts} />}
      {showCamera && <CameraModal onClose={() => setShowCamera(false)} onResult={(tx) => { onAddTransaction(tx); setShowCamera(false); }} userId={currentUser.id} />}
    </div>
  );
};

export default TransactionsView;
