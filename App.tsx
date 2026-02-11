
import React, { useState, useMemo, useEffect } from 'react';
import { INITIAL_TRANSACTIONS, INITIAL_CATEGORIES, INITIAL_ACCOUNTS, USERS } from './constants';
import { User, Transaction, TransactionType, Account, CategoryBudget, SavingGoal } from './types';
import Login from './components/Login';
import MasterLogin from './components/MasterLogin';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TransactionsView from './components/TransactionsView';
import ProfileSettingsModal from './components/ProfileSettingsModal';
import CreateProfileModal from './components/CreateProfileModal';
import GlobalSettingsModal from './components/GlobalSettingsModal';
import TransactionForm from './components/TransactionForm';
import { CheckCircle2, AlertCircle, X, Menu, LayoutDashboard, Receipt, Wallet, Plus } from 'lucide-react';

const App: React.FC = () => {
  const [isMasterAuthenticated, setIsMasterAuthenticated] = useState<boolean>(() => {
    // Session-based authentication status (could be reset on browser close)
    return sessionStorage.getItem('famfinance_session_active') === 'true';
  });

  const [usersList, setUsersList] = useState<User[]>(() => {
    const saved = localStorage.getItem('famfinance_users');
    return saved ? JSON.parse(saved) : USERS; 
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showGlobalSettings, setShowGlobalSettings] = useState(false);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const [showGlobalAddForm, setShowGlobalAddForm] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [view, setView] = useState<'dashboard' | 'transactions'>('dashboard');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [toasts, setToasts] = useState<{id: string, message: string, type: 'success' | 'error'}[]>([]);

  const [categories, setCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem('famfinance_categories');
    return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
  });

  const [budgets, setBudgets] = useState<CategoryBudget[]>(() => {
    const saved = localStorage.getItem('famfinance_budgets');
    return saved ? JSON.parse(saved) : [];
  });

  const [savingGoals, setSavingGoals] = useState<SavingGoal[]>(() => {
    const saved = localStorage.getItem('famfinance_saving_goals');
    return saved ? JSON.parse(saved) : [];
  });

  const [showSavingGoals, setShowSavingGoals] = useState<boolean>(() => {
    const saved = localStorage.getItem('famfinance_show_saving_goals');
    return saved ? JSON.parse(saved) : false;
  });

  const [accounts, setAccounts] = useState<Account[]>(() => {
    const saved = localStorage.getItem('famfinance_accounts');
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('famfinance_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [learnedMappings, setLearnedMappings] = useState<Record<string, string>>(() => {
    const saved = localStorage.getItem('famfinance_learned_mappings');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('famfinance_transactions', JSON.stringify(transactions));
    localStorage.setItem('famfinance_users', JSON.stringify(usersList));
    localStorage.setItem('famfinance_categories', JSON.stringify(categories));
    localStorage.setItem('famfinance_budgets', JSON.stringify(budgets));
    localStorage.setItem('famfinance_saving_goals', JSON.stringify(savingGoals));
    localStorage.setItem('famfinance_show_saving_goals', JSON.stringify(showSavingGoals));
    localStorage.setItem('famfinance_accounts', JSON.stringify(accounts));
    localStorage.setItem('famfinance_learned_mappings', JSON.stringify(learnedMappings));
  }, [transactions, usersList, categories, accounts, learnedMappings, budgets, savingGoals, showSavingGoals]);

  const addToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const exportBackup = () => {
    const data = {
      transactions,
      users: usersList,
      categories,
      budgets,
      savingGoals,
      showSavingGoals,
      accounts,
      learnedMappings,
      version: '1.3'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FamFinance_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    addToast("Backup esportato correttamente!");
    setIsMobileMenuOpen(false);
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.users && data.accounts && data.transactions) {
          setUsersList(data.users);
          setAccounts(data.accounts);
          setTransactions(data.transactions);
          setCategories(data.categories || INITIAL_CATEGORIES);
          setBudgets(data.budgets || []);
          setSavingGoals(data.savingGoals || []);
          setShowSavingGoals(data.showSavingGoals || false);
          setLearnedMappings(data.learnedMappings || {});
          addToast("Dati importati con successo!");
          setIsMobileMenuOpen(false);
          setTimeout(() => window.location.reload(), 1000);
        }
      } catch (err) {
        addToast("Errore: file backup non valido.", "error");
      }
    };
    reader.readAsText(file);
  };

  const handleMasterAuth = (email: string) => {
    setIsMasterAuthenticated(true);
    sessionStorage.setItem('famfinance_session_active', 'true');
    addToast(`Accesso Account Famiglia effettuato`, "success");
  };

  const handleMasterLogout = () => {
    setIsMasterAuthenticated(false);
    setCurrentUser(null);
    sessionStorage.removeItem('famfinance_session_active');
  };

  const addTransaction = (newTx: Transaction) => {
    setTransactions(prev => [newTx, ...prev]);
    addToast("Transazione salvata!");
  };

  const updateTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(tx => tx.id === updatedTx.id ? updatedTx : tx));
    addToast("Transazione aggiornata!");
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
    addToast("Transazione eliminata.");
  };
  
  const deleteAccount = (accountId: string) => {
    setAccounts(prev => prev.filter(a => a.id !== accountId));
    setTransactions(prev => prev.filter(tx => tx.accountId !== accountId && tx.targetAccountId !== accountId));
    addToast("Conto rimosso.");
  };

  const updateAccount = (updatedAcc: Account) => {
    setAccounts(prev => prev.map(a => a.id === updatedAcc.id ? updatedAcc : a));
    addToast("Conto aggiornato.");
  };

  const handleSaveProfile = (newUser: User, initialAccounts: Account[]) => {
    setUsersList(prev => [...prev, newUser]);
    setAccounts(prev => [...prev, ...initialAccounts]);
    setShowCreateModal(false);
    addToast(`Benvenuto, ${newUser.name}!`);
  };

  const updateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    setUsersList(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    addToast("Profilo aggiornato.");
  };

  const deleteProfile = (userId: string) => {
    setUsersList(prev => prev.filter(u => u.id !== userId));
    setAccounts(prev => prev.filter(a => a.userId !== userId));
    setTransactions(prev => prev.filter(tx => tx.userId !== userId));
    setCurrentUser(null);
    setShowProfileSettings(false);
    addToast("Profilo eliminato.");
  };

  const handleAddCategory = (newCat: string) => {
    if (!categories.includes(newCat)) setCategories(prev => [...prev, newCat]);
  };

  const handleAddAccount = (newAcc: Account) => {
    setAccounts(prev => [...prev, newAcc]);
    addToast("Nuovo conto creato!");
  };

  const handleUpdateSavingGoal = (goal: SavingGoal) => {
    setSavingGoals(prev => prev.map(g => g.id === goal.id ? goal : g));
  };

  const handleAddSavingGoal = (goal: SavingGoal) => {
    setSavingGoals(prev => [...prev, goal]);
    addToast("Nuovo obiettivo creato!");
  };

  const handleDeleteSavingGoal = (id: string) => {
    setSavingGoals(prev => prev.filter(g => g.id !== id));
    addToast("Obiettivo rimosso.");
  };

  const monthlyTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const txDate = new Date(tx.date);
      return txDate.getMonth() === currentMonth.getMonth() &&
             txDate.getFullYear() === currentMonth.getFullYear();
    });
  }, [transactions, currentMonth]);

  const familyStats = useMemo(() => {
    const stats = {
      totalIncome: 0,
      totalExpense: 0,
      totalInitialBalance: 0,
      byUserMonthly: {} as Record<string, { income: number, expense: number, initialBalance: number }>,
      byCategory: {} as Record<string, number>,
      accountBalances: {} as Record<string, number>,
    };
    
    accounts.forEach(acc => {
      stats.accountBalances[acc.id] = acc.initialBalance || 0;
      stats.totalInitialBalance += (acc.initialBalance || 0);
      
      if (!stats.byUserMonthly[acc.userId]) {
        stats.byUserMonthly[acc.userId] = { income: 0, expense: 0, initialBalance: 0 };
      }
      stats.byUserMonthly[acc.userId].initialBalance += (acc.initialBalance || 0);
    });

    transactions.forEach(tx => {
      const amount = tx.amount;
      if (tx.type === TransactionType.INCOME) {
        stats.accountBalances[tx.accountId] = (stats.accountBalances[tx.accountId] || 0) + amount;
      } else if (tx.type === TransactionType.EXPENSE) {
        stats.accountBalances[tx.accountId] = (stats.accountBalances[tx.accountId] || 0) - amount;
      } else if (tx.type === TransactionType.TRANSFER) {
        stats.accountBalances[tx.accountId] = (stats.accountBalances[tx.accountId] || 0) - amount;
        if (tx.targetAccountId) {
          stats.accountBalances[tx.targetAccountId] = (stats.accountBalances[tx.targetAccountId] || 0) + amount;
        }
      }
    });

    monthlyTransactions.forEach(tx => {
      const uId = tx.userId;
      if (!stats.byUserMonthly[uId]) stats.byUserMonthly[uId] = { income: 0, expense: 0, initialBalance: 0 };

      if (tx.type === TransactionType.INCOME) {
        stats.totalIncome += tx.amount;
        stats.byUserMonthly[uId].income += tx.amount;
      } else if (tx.type === TransactionType.EXPENSE) {
        stats.totalExpense += tx.amount;
        stats.byUserMonthly[uId].expense += tx.amount;
        stats.byCategory[tx.category] = (stats.byCategory[tx.category] || 0) + tx.amount;
      } else if (tx.type === TransactionType.TRANSFER) {
        stats.byUserMonthly[uId].expense += tx.amount;
        if (tx.targetAccountId) {
          const targetAcc = accounts.find(a => a.id === tx.targetAccountId);
          if (targetAcc) {
            const receiverId = targetAcc.userId;
            if (!stats.byUserMonthly[receiverId]) {
              stats.byUserMonthly[receiverId] = { income: 0, expense: 0, initialBalance: 0 };
            }
            stats.byUserMonthly[receiverId].income += tx.amount;
          }
        }
      }
    });
    return stats;
  }, [monthlyTransactions, transactions, accounts]);

  const myTransactions = useMemo(() => {
    if (!currentUser) return [];
    const myAccIds = accounts.filter(a => a.userId === currentUser.id).map(a => a.id);
    return monthlyTransactions.filter(tx => 
      tx.userId === currentUser.id || 
      (tx.type === TransactionType.TRANSFER && tx.targetAccountId && myAccIds.includes(tx.targetAccountId))
    );
  }, [monthlyTransactions, currentUser, accounts]);

  // LIVELLO 1: Autenticazione Master (Account Famiglia Globale)
  if (!isMasterAuthenticated) {
    return <MasterLogin onAuthenticated={handleMasterAuth} />;
  }

  // LIVELLO 2: Autenticazione Profilo (Accesso Netflix-style)
  if (!currentUser) {
    return (
      <>
        <Login 
          users={usersList} 
          onLogin={setCurrentUser} 
          onCreateClick={() => setShowCreateModal(true)} 
        />
        {showCreateModal && <CreateProfileModal onClose={() => setShowCreateModal(false)} onSave={handleSaveProfile} />}
      </>
    );
  }

  return (
    <div className={`flex min-h-screen bg-gray-50 flex-col md:flex-row theme-${currentUser.color}`}>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg shadow-md">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <span className="font-black text-slate-800 tracking-tight">FamFinance</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <Menu className="w-6 h-6 text-slate-600" />
        </button>
      </div>

      {/* Sidebar (Desktop & Mobile Drawer) */}
      <Sidebar 
        currentUser={currentUser} 
        activeView={view} 
        onViewChange={(v) => { setView(v); setIsMobileMenuOpen(false); }} 
        onLogout={() => setCurrentUser(null)} 
        onOpenSettings={() => { setShowProfileSettings(true); setIsMobileMenuOpen(false); }}
        onOpenGlobalSettings={() => { setShowGlobalSettings(true); setIsMobileMenuOpen(false); }}
        onExportBackup={exportBackup}
        onImportBackup={importBackup}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />
      
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full relative print-container pb-24 md:pb-8">
        {view === 'dashboard' && (
          <Dashboard 
            stats={familyStats} 
            users={usersList} 
            currentMonth={currentMonth} 
            onMonthChange={setCurrentMonth}
            currentUser={currentUser}
            accounts={accounts}
            budgets={budgets}
            savingGoals={savingGoals}
            showSavingGoals={showSavingGoals}
            onAddSavingGoal={handleAddSavingGoal}
            onUpdateSavingGoal={handleUpdateSavingGoal}
            onDeleteSavingGoal={handleDeleteSavingGoal}
            onAddTransaction={addTransaction}
            transactions={transactions}
          />
        )}
        {view === 'transactions' && (
          <TransactionsView 
            transactions={myTransactions} 
            currentUser={currentUser} 
            users={usersList}
            onAddTransaction={addTransaction}
            onUpdateTransaction={updateTransaction}
            onDeleteTransaction={deleteTransaction}
            categories={categories}
            onAddCategory={handleAddCategory}
            accounts={accounts.filter(a => a.userId === currentUser.id)}
            allFamilyAccounts={accounts}
            onAddAccount={handleAddAccount}
            learnedMappings={learnedMappings}
            accountBalances={familyStats.accountBalances}
          />
        )}

        {/* Notifiche Toast */}
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 flex flex-col gap-2 z-[999] no-print">
          {toasts.map(t => (
            <div key={t.id} className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4 duration-300 border backdrop-blur-md ${t.type === 'success' ? 'bg-white/90 border-emerald-100 text-emerald-700' : 'bg-rose-50 border-rose-100 text-rose-700'}`}>
              {t.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertCircle className="w-5 h-5 text-rose-500" />}
              <span className="font-black text-xs uppercase tracking-widest">{t.message}</span>
              <button onClick={() => setToasts(prev => prev.filter(toast => toast.id !== t.id))} className="ml-2 p-1 hover:bg-black/5 rounded-lg"><X className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </main>

      {/* Bottom Nav (Instagram-style) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-20 bg-white border-t flex items-center justify-between px-8 z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] no-print">
        <button 
          onClick={() => setView('dashboard')}
          className={`flex flex-col items-center gap-1 transition-all ${view === 'dashboard' ? 'text-indigo-600 scale-105' : 'text-slate-400'}`}
        >
          <LayoutDashboard className="w-6 h-6" />
          <span className="text-[10px] font-black uppercase tracking-tighter">Home</span>
        </button>

        {/* TASTO PIÙ CENTRALE FISSO */}
        <div className="absolute left-1/2 -translate-x-1/2 -top-10">
          <button 
            onClick={() => setShowGlobalAddForm(true)}
            className="w-20 h-20 bg-indigo-600 text-white rounded-full shadow-[0_10px_30px_rgba(79,70,229,0.5)] flex items-center justify-center border-4 border-white active:scale-90 transition-all group"
          >
            <Plus className="w-10 h-10 group-hover:rotate-90 transition-transform" />
          </button>
        </div>

        <button 
          onClick={() => setView('transactions')}
          className={`flex flex-col items-center gap-1 transition-all ${view === 'transactions' ? 'text-indigo-600 scale-105' : 'text-slate-400'}`}
        >
          <Receipt className="w-6 h-6" />
          <span className="text-[10px] font-black uppercase tracking-tighter">Transazioni</span>
        </button>
      </nav>

      {showProfileSettings && (
        <ProfileSettingsModal 
          user={currentUser} 
          onClose={() => setShowProfileSettings(false)} 
          onSave={updateProfile}
          onDelete={deleteProfile}
          accounts={accounts}
          onDeleteAccount={deleteAccount}
          onUpdateAccount={updateAccount}
          onAddAccount={handleAddAccount}
        />
      )}

      {showGlobalSettings && (
        <GlobalSettingsModal 
          categories={categories} 
          setCategories={setCategories}
          budgets={budgets}
          setBudgets={setBudgets}
          showSavingGoals={showSavingGoals}
          setShowSavingGoals={setShowSavingGoals}
          onClose={() => setShowGlobalSettings(false)}
          onMasterLogout={handleMasterLogout}
        />
      )}

      {showGlobalAddForm && (
        <TransactionForm 
          onClose={() => setShowGlobalAddForm(false)} 
          onSubmit={(tx) => { addTransaction(tx); setShowGlobalAddForm(false); }} 
          userId={currentUser.id} 
          users={usersList} 
          categories={categories} 
          onAddCategory={handleAddCategory} 
          accounts={accounts.filter(a => a.userId === currentUser.id)} 
          allFamilyAccounts={accounts} 
        />
      )}

      <style>{`
        .theme-blue { --theme-primary: #3b82f6; --theme-light: #eff6ff; }
        .theme-pink { --theme-primary: #ec4899; --theme-light: #fdf2f8; }
        .theme-emerald { --theme-primary: #10b981; --theme-light: #ecfdf5; }
        .theme-purple { --theme-primary: #a855f7; --theme-light: #f5f3ff; }
        .theme-amber { --theme-primary: #f59e0b; --theme-light: #fffbeb; }
        .theme-rose { --theme-primary: #f43f5e; --theme-light: #fff1f2; }
        .theme-indigo { --theme-primary: #6366f1; --theme-light: #eef2ff; }

        @media print {
          html, body {
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            margin: 0 !important;
            padding: 0 !important;
            background-color: white !important;
          }
          #root {
            height: auto !important;
            overflow: visible !important;
            display: block !important;
          }
          .flex, .md\\:flex-row {
            display: block !important;
          }
          main {
            display: block !important;
            position: static !important;
            overflow: visible !important;
            height: auto !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 1cm !important;
            background-color: white !important;
          }
          aside, .no-print, .fixed, button, select, input, .camera-scanner, .lucide-trash2, .lucide-plus, nav {
            display: none !important;
          }
          .shadow-xl, .shadow-2xl, .shadow-md, .shadow-sm {
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
          }
          .rounded-[2.5rem], .rounded-[3rem], .rounded-[2rem], .rounded-3xl {
            border-radius: 12px !important;
          }
          .break-inside-avoid {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            margin: 1.5cm;
          }
        }
      `}</style>
    </div>
  );
};

export default App;
