
import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area } from 'recharts';
import { User, Account, CategoryBudget, Transaction, TransactionType, SavingGoal } from '../types';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Wallet, PieChart as PieIcon, ArrowUpCircle, ArrowDownCircle, Scale, Wallet2, Target, AlertCircle, FileDown, Activity, BarChart3, Clock, ArrowUpRight, ArrowDownLeft, Sparkles, BrainCircuit, PiggyBank, Plus, Trash2, Coins, ArrowRight, Loader2, X, Check } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface DashboardProps {
  stats: {
    totalIncome: number;
    totalExpense: number;
    totalInitialBalance: number;
    byUserMonthly: Record<string, { income: number, expense: number, initialBalance: number }>;
    byCategory: Record<string, number>;
    accountBalances: Record<string, number>;
  };
  users: User[];
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  currentUser: User;
  accounts: Account[];
  budgets: CategoryBudget[];
  savingGoals: SavingGoal[];
  showSavingGoals: boolean;
  onAddSavingGoal: (goal: SavingGoal) => void;
  onUpdateSavingGoal: (goal: SavingGoal) => void;
  onDeleteSavingGoal: (id: string) => void;
  onAddTransaction: (tx: Transaction) => void;
  transactions: Transaction[];
}

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#f43f5e', '#a855f7', '#06b6d4'];

const USER_RING_COLORS: Record<string, string> = {
  blue: 'ring-blue-500',
  pink: 'ring-pink-500',
  emerald: 'ring-emerald-500',
  purple: 'ring-purple-500',
  amber: 'ring-amber-500',
  rose: 'ring-rose-500',
  indigo: 'ring-indigo-500',
};

const Dashboard: React.FC<DashboardProps> = ({ 
  stats, 
  users, 
  currentMonth, 
  onMonthChange, 
  currentUser, 
  accounts, 
  budgets, 
  savingGoals,
  showSavingGoals,
  onAddSavingGoal,
  onUpdateSavingGoal,
  onDeleteSavingGoal,
  onAddTransaction,
  transactions 
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', target: '' });
  const [goalAmountToMove, setGoalAmountToMove] = useState<{id: string, val: string, accountId: string} | null>(null);

  // Added explicit type cast for Object.entries result to ensure numeric sorting works without TS errors
  const chartData = useMemo(() => (Object.entries(stats.byCategory) as [string, number][])
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => (b.value as number) - (a.value as number)), [stats.byCategory]);
  
  const userExpensesChart = useMemo(() => users.map(user => ({
    name: user.name,
    amount: stats.byUserMonthly[user.id]?.expense || 0,
    fill: ({ blue: '#3b82f6', pink: '#ec4899', emerald: '#10b981', purple: '#a855f7', amber: '#f59e0b', rose: '#f43f5e', indigo: '#6366f1' } as Record<string, string>)[user.color] || '#6366f1'
  })), [users, stats.byUserMonthly]);

  const userIncomesChart = useMemo(() => users.map(user => ({
    name: user.name,
    amount: stats.byUserMonthly[user.id]?.income || 0,
    fill: '#10b981'
  })), [users, stats.byUserMonthly]);

  const annualTrendData = useMemo(() => {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const monthLabel = d.toLocaleString('it-IT', { month: 'short' });
      const monthTxs = transactions.filter(tx => {
        const txDate = new Date(tx.date);
        return txDate.getMonth() === m && txDate.getFullYear() === y;
      });
      // Explicitly typed sum and casting both sides of + to number to fix arithmetic operation errors
      const income = monthTxs.reduce((sum: number, tx: Transaction) => tx.type === TransactionType.INCOME ? (sum as number) + (tx.amount as number) : sum, 0);
      const expense = monthTxs.reduce((sum: number, tx: Transaction) => tx.type === TransactionType.EXPENSE ? (sum as number) + (tx.amount as number) : sum, 0);
      months.push({ name: monthLabel, entrate: income, uscite: expense });
    }
    return months;
  }, [transactions]);

  const runAiAnalysis = async () => {
    setIsAiAnalyzing(true);
    setAiAnalysis(null);
    try {
      const last3MonthsTxs = transactions.filter(tx => {
        const d = new Date(tx.date);
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
        return d >= threeMonthsAgo;
      });

      const summary = last3MonthsTxs.map(t => `${t.date}: ${t.description} (${t.category}) ${t.type === 'EXPENSE' ? '-' : '+'}${t.amount}€`).join('\n');

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analizza queste transazioni degli ultimi 3 mesi di una famiglia e fornisci consigli pratici e personalizzati per risparmiare. Identifica sprechi o categorie con troppe uscite. Rispondi in italiano con un tono professionale e amichevole. Sii conciso.\n\nTransazioni:\n${summary}`
      });
      setAiAnalysis(response.text || "Non ho trovato dati sufficienti per un'analisi dettagliata.");
    } catch (err) {
      setAiAnalysis("Errore durante l'analisi AI. Riprova più tardi.");
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.target) return;
    const goal: SavingGoal = {
      id: 'goal_' + Date.now(),
      name: newGoal.name,
      targetAmount: parseFloat(newGoal.target),
      currentAmount: 0
    };
    onAddSavingGoal(goal);
    setNewGoal({ name: '', target: '' });
    setShowGoalForm(false);
  };

  const moveMoneyToGoal = (id: string, amount: number, accountId: string) => {
    const goal = savingGoals.find(g => g.id === id);
    if (goal && amount > 0 && accountId) {
      const updated = { ...goal, currentAmount: goal.currentAmount + amount };
      
      // Creazione automatica della transazione
      const tx: Transaction = {
        id: 'tx_savings_' + Date.now(),
        userId: currentUser.id,
        amount: amount,
        type: TransactionType.EXPENSE,
        category: 'Risparmio',
        accountId: accountId,
        date: new Date().toISOString().split('T')[0],
        description: `Accantonamento: ${goal.name}`,
      };
      
      onAddTransaction(tx);
      onUpdateSavingGoal(updated);
      setGoalAmountToMove(null);
    }
  };

  const monthLabel = currentMonth.toLocaleString('it-IT', { month: 'long', year: 'numeric' });
  // Explicitly cast Object.values to number[] and cast operands of + to number to prevent arithmetic type errors
  const totalLiquidity = (Object.values(stats.accountBalances) as number[]).reduce((acc: number, val: number) => (acc as number) + (val as number), 0);

  const handleDownloadReport = () => {
    const originalTitle = document.title;
    document.title = `Report_Mensile_${monthLabel.replace(' ', '_')}`;
    setTimeout(() => {
      window.print();
      document.title = originalTitle;
    }, 150);
  };

  return (
    <div className="animate-in fade-in duration-500 pb-12 space-y-12">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Analisi Famiglia</h2>
          <p className="text-slate-500 font-medium">Gestione intelligente del patrimonio familiare</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 no-print">
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
            <button onClick={() => onMonthChange(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><ChevronLeft className="w-5 h-5" /></button>
            <span className="font-bold text-slate-700 min-w-[140px] text-center capitalize">{monthLabel}</span>
            <button onClick={() => onMonthChange(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><ChevronRight className="w-5 h-5" /></button>
          </div>
          <button onClick={handleDownloadReport} className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-xl hover:bg-slate-800 transition-all text-[10px] font-black uppercase tracking-widest">
            <FileDown className="w-4 h-4" /> REPORT PDF
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-[2rem] relative overflow-hidden group break-inside-avoid">
          <TrendingUp className="absolute right-[-10px] bottom-[-10px] w-24 h-24 text-emerald-100 no-print" />
          <h3 className="text-emerald-700 font-black mb-2 text-[10px] uppercase tracking-[0.2em]">Entrate Mensili (Esterne)</h3>
          <p className="text-4xl font-black text-emerald-800">€{stats.totalIncome.toLocaleString()}</p>
        </div>
        <div className="bg-rose-50 border border-rose-100 p-6 rounded-[2rem] relative overflow-hidden group break-inside-avoid">
          <TrendingDown className="absolute right-[-10px] bottom-[-10px] w-24 h-24 text-rose-100 no-print" />
          <h3 className="text-rose-700 font-black mb-2 text-[10px] uppercase tracking-[0.2em]">Spese Mensili (Esterne)</h3>
          <p className="text-4xl font-black text-rose-800">€{stats.totalExpense.toLocaleString()}</p>
        </div>
        <div className="p-6 rounded-[2rem] relative overflow-hidden group border bg-white shadow-sm border-slate-100 break-inside-avoid">
          <Wallet className="absolute right-[-10px] bottom-[-10px] w-24 h-24 text-indigo-50 no-print" />
          <h3 className="text-indigo-600 font-black mb-2 text-[10px] uppercase tracking-[0.2em]">Liquidità Reale (Famiglia)</h3>
          <p className="text-4xl font-black text-slate-800">€{totalLiquidity.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-12">
        {/* Riepilogo Profili */}
        <section>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2 mb-4 no-print">RIEPILOGO PROFILI</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {users.map(user => {
              const uStats = stats.byUserMonthly[user.id] || { income: 0, expense: 0 };
              const userNet = uStats.income - uStats.expense;
              const userLiquidity = accounts
                .filter(acc => acc.userId === user.id)
                .reduce((sum, acc) => sum + (stats.accountBalances[acc.id] || 0), 0);
              
              return (
                <div key={user.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col gap-5 break-inside-avoid">
                  <div className="flex items-center gap-4">
                    <img src={user.avatar} className={`w-14 h-14 rounded-full object-cover ring-4 ${USER_RING_COLORS[user.color]} border-4 border-white shadow-lg`} alt={user.name} />
                    <div>
                      <p className="font-black text-slate-800 text-xl leading-none mb-1">{user.name}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{user.relation}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-emerald-50/50 rounded-2xl border border-emerald-100/30">
                      <div className="flex items-center gap-2 text-emerald-600"><ArrowUpCircle className="w-4 h-4" /><span className="text-[10px] font-black uppercase tracking-widest">Entrate</span></div>
                      <p className="font-black text-emerald-700">€{uStats.income.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-rose-50/50 rounded-2xl border border-rose-100/30">
                      <div className="flex items-center gap-2 text-rose-600"><ArrowDownCircle className="w-4 h-4" /><span className="text-[10px] font-black uppercase tracking-widest">Uscite</span></div>
                      <p className="font-black text-rose-700">€{uStats.expense.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-indigo-50 rounded-2xl border border-indigo-100/30">
                      <div className="flex items-center gap-2 text-indigo-600"><Scale className="w-4 h-4" /><span className="text-[10px] font-black uppercase tracking-widest">Netto</span></div>
                      <p className="font-black text-indigo-700">€{userNet.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-900 rounded-2xl shadow-lg">
                      <div className="flex items-center gap-2 text-indigo-400"><Wallet2 className="w-4 h-4" /><span className="text-[10px] font-black uppercase tracking-widest text-white/60">Saldo Totale</span></div>
                      <p className="font-black text-white">€{userLiquidity.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Obiettivi di Risparmio (Piggy Bank) - Condizionale */}
        {showSavingGoals && (
          <section className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
             <div className="flex items-center justify-between mb-8">
               <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 rounded-2xl">
                    <PiggyBank className="w-6 h-6 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">Obiettivi di Risparmio</h3>
                    <p className="text-slate-400 text-xs font-medium tracking-tight">Il salvadanaio digitale della famiglia</p>
                  </div>
               </div>
               <button onClick={() => setShowGoalForm(true)} className="p-3 bg-slate-900 text-white rounded-2xl shadow-xl hover:scale-110 active:scale-90 transition-all">
                  <Plus className="w-5 h-5" />
               </button>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {savingGoals.map(goal => {
                  const percent = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                  return (
                    <div key={goal.id} className="bg-slate-50 p-6 rounded-3xl border border-slate-100 group hover:shadow-xl hover:bg-white transition-all relative">
                      <button onClick={() => onDeleteSavingGoal(goal.id)} className="absolute top-4 right-4 p-2 text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">
                             <Coins className="w-5 h-5 text-amber-500" />
                          </div>
                          <h4 className="font-black text-slate-700 text-sm uppercase tracking-tighter">{goal.name}</h4>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Mancano</p>
                          <p className="text-sm font-black text-slate-800">€{(goal.targetAmount - goal.currentAmount).toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="space-y-2 mb-6">
                        <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden">
                           <div className="h-full bg-amber-500 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(245,158,11,0.5)]" style={{ width: `${percent}%` }} />
                        </div>
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                          <span>€{goal.currentAmount.toLocaleString()}</span>
                          <span>{Math.round(percent)}%</span>
                          <span>€{goal.targetAmount.toLocaleString()}</span>
                        </div>
                      </div>

                      {goalAmountToMove?.id === goal.id ? (
                        <div className="space-y-3 animate-in zoom-in-95">
                          <div className="flex gap-2">
                             <select 
                                className="flex-[2] px-4 py-2 bg-white rounded-xl border-none ring-1 ring-slate-200 outline-none font-bold text-xs"
                                value={goalAmountToMove.accountId}
                                onChange={(e) => setGoalAmountToMove({ ...goalAmountToMove, accountId: e.target.value })}
                             >
                               <option value="">Seleziona Conto...</option>
                               {accounts.filter(a => a.userId === currentUser.id).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                             </select>
                             <input 
                                autoFocus
                                type="number" 
                                placeholder="Euro..." 
                                className="flex-1 px-4 py-2 bg-white rounded-xl border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-amber-500 outline-none font-bold text-sm"
                                value={goalAmountToMove.val}
                                onChange={(e) => setGoalAmountToMove({ ...goalAmountToMove, val: e.target.value })}
                              />
                          </div>
                          <div className="flex gap-2">
                            <button 
                              disabled={!goalAmountToMove.accountId || !goalAmountToMove.val}
                              onClick={() => moveMoneyToGoal(goal.id, parseFloat(goalAmountToMove.val) || 0, goalAmountToMove.accountId)} 
                              className="flex-1 bg-amber-500 text-white py-2 rounded-xl shadow-lg font-black text-[10px] uppercase flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                              Conferma <Check className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => setGoalAmountToMove(null)} className="px-6 bg-slate-200 text-slate-600 py-2 rounded-xl font-black text-[10px] uppercase">Annulla</button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setGoalAmountToMove({ id: goal.id, val: '', accountId: accounts.filter(a => a.userId === currentUser.id)[0]?.id || '' })} className="w-full py-3 bg-white text-slate-800 rounded-2xl border border-slate-100 font-black text-[10px] uppercase tracking-[0.2em] shadow-sm hover:shadow-md hover:border-amber-200 transition-all flex items-center justify-center gap-2">
                           <ArrowUpRight className="w-3.5 h-3.5" /> Incrementa Risparmi
                        </button>
                      )}
                    </div>
                  );
                })}

                {savingGoals.length === 0 && !showGoalForm && (
                  <div className="col-span-2 py-10 flex flex-col items-center justify-center text-center opacity-30">
                    <PiggyBank className="w-16 h-16 mb-4" />
                    <p className="font-black uppercase tracking-widest text-sm">Nessun obiettivo attivo</p>
                    <p className="text-xs font-medium">Inizia a sognare! Crea il primo obiettivo di risparmio familiare.</p>
                  </div>
                )}
             </div>

             {showGoalForm && (
               <div className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                  <form onSubmit={handleCreateGoal} className="bg-white p-8 rounded-[3rem] shadow-2xl w-full max-w-sm border border-slate-100 animate-in zoom-in-95">
                    <h4 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight text-center">Nuovo Obiettivo</h4>
                    <div className="space-y-4 mb-8">
                      <input required type="text" placeholder="Nome (es. Vacanza 2026)" className="w-full px-6 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold" value={newGoal.name} onChange={e => setNewGoal({ ...newGoal, name: e.target.value })} />
                      <input required type="number" placeholder="Target (€)" className="w-full px-6 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 outline-none font-bold text-amber-600" value={newGoal.target} onChange={e => setNewGoal({ ...newGoal, target: e.target.value })} />
                    </div>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => setShowGoalForm(false)} className="flex-1 py-4 font-bold text-slate-400 uppercase text-xs">Annulla</button>
                      <button type="submit" className="flex-[2] bg-slate-900 text-white py-4 rounded-2xl font-black shadow-xl">CREA ORA</button>
                    </div>
                  </form>
               </div>
             )}
          </section>
        )}

        {/* Grafici */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 break-inside-avoid min-h-[450px]">
            <div className="flex items-center gap-3 mb-8"><BarChart3 className="w-5 h-5 text-indigo-600" /><h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">Uscite Per Membro</h3></div>
            <div className="h-[350px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={userExpensesChart}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} /><YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} /><Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '16px', border: 'none', fontWeight: 'bold' }} /><Bar dataKey="amount" radius={[10, 10, 4, 4]} barSize={35} isAnimationActive={false} /></BarChart></ResponsiveContainer></div>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 break-inside-avoid min-h-[450px]">
            <div className="flex items-center gap-3 mb-8"><PieIcon className="w-5 h-5 text-indigo-600" /><h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">Spese Per Categoria</h3></div>
            <div className="h-[350px]"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" isAnimationActive={false}>{chartData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: '16px', border: 'none', fontWeight: 'bold' }} /><Legend verticalAlign="bottom" align="center" layout="horizontal" iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '11px', fontWeight: '800' }} /></PieChart></ResponsiveContainer></div>
          </div>
        </div>

        {/* Trend e Entrate */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 break-inside-avoid min-h-[450px]">
            <div className="flex items-center gap-3 mb-8"><ArrowUpCircle className="w-5 h-5 text-emerald-600" /><h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">Entrate Per Membro</h3></div>
            <div className="h-[350px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={userIncomesChart}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} /><YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} /><Tooltip cursor={{ fill: '#f0fdf4' }} contentStyle={{ borderRadius: '16px', border: 'none', fontWeight: 'bold' }} /><Bar dataKey="amount" fill="#10b981" radius={[10, 10, 4, 4]} barSize={35} isAnimationActive={false} /></BarChart></ResponsiveContainer></div>
          </div>
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 break-inside-avoid min-h-[450px]">
            <div className="flex items-center gap-3 mb-8"><Activity className="w-5 h-5 text-indigo-600" /><h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">Andamento Annuale</h3></div>
            <div className="h-[350px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={annualTrendData}><defs><linearGradient id="colorEntrate" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient><linearGradient id="colorUscite" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/><stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} /><YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 800, fill: '#94a3b8'}} /><Tooltip contentStyle={{ borderRadius: '16px', border: 'none', fontWeight: 'bold' }} /><Legend verticalAlign="top" align="right" height={36}/><Area type="monotone" dataKey="entrate" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorEntrate)" isAnimationActive={false} /><Area type="monotone" dataKey="uscite" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorUscite)" isAnimationActive={false} /></AreaChart></ResponsiveContainer></div>
          </div>
        </div>

        {/* Analisi Predittiva AI - Spostata in fondo */}
        <section className="bg-gradient-to-br from-slate-900 to-indigo-900 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
          <Sparkles className="absolute top-[-20px] right-[-20px] w-48 h-48 text-indigo-500/20 blur-xl animate-pulse" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-500/20 rounded-2xl backdrop-blur-md">
                  <BrainCircuit className="w-6 h-6 text-indigo-300" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-wider">Analisi Predittiva AI</h3>
                  <p className="text-indigo-300 text-xs font-medium">Consulente finanziario intelligente</p>
                </div>
              </div>
              <button 
                onClick={runAiAnalysis}
                disabled={isAiAnalyzing}
                className="bg-white text-indigo-900 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:bg-indigo-50 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isAiAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {isAiAnalyzing ? 'Analizzando...' : "Chiedi all'Esperto"}
              </button>
            </div>

            {aiAnalysis ? (
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 animate-in fade-in slide-in-from-top-4 duration-500">
                <p className="text-white text-sm leading-relaxed font-medium whitespace-pre-wrap italic">"{aiAnalysis}"</p>
              </div>
            ) : (
              <div className="bg-white/5 border border-white/10 border-dashed p-10 rounded-3xl flex flex-col items-center justify-center text-center">
                <BrainCircuit className="w-12 h-12 text-white/20 mb-4" />
                <p className="text-white/40 text-xs font-bold uppercase tracking-widest">Premi il tasto sopra per analizzare le spese degli ultimi 3 mesi</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
