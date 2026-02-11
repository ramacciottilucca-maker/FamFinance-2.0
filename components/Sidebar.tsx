
import React, { useRef } from 'react';
import { User } from '../types';
import { LayoutDashboard, Receipt, LogOut, Wallet, Settings, Download, Upload, X } from 'lucide-react';

interface SidebarProps {
  currentUser: User;
  activeView: 'dashboard' | 'transactions';
  onViewChange: (view: 'dashboard' | 'transactions') => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  onOpenGlobalSettings: () => void;
  onExportBackup: () => void;
  onImportBackup: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentUser, 
  activeView, 
  onViewChange, 
  onLogout, 
  onOpenSettings, 
  onOpenGlobalSettings,
  onExportBackup,
  onImportBackup,
  isMobileOpen,
  onCloseMobile
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userColorClass = {
    blue: 'ring-blue-500 shadow-blue-100',
    pink: 'ring-pink-500 shadow-pink-100',
    emerald: 'ring-emerald-500 shadow-emerald-100',
    purple: 'ring-purple-500 shadow-purple-100',
    amber: 'ring-amber-500 shadow-amber-100',
    rose: 'ring-rose-500 shadow-rose-100',
    indigo: 'ring-indigo-500 shadow-indigo-100',
  }[currentUser.color] || 'ring-indigo-500 shadow-indigo-100';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white">
      {/* Sezione Superiore */}
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-100">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">FamFinance</span>
        </div>
        {onCloseMobile && (
          <button onClick={onCloseMobile} className="md:hidden p-2 text-slate-400 hover:bg-slate-100 rounded-lg">
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col overflow-hidden">
        {/* Navigazione Visibile solo su Desktop */}
        <nav className="hidden md:block space-y-1 mb-8">
          <button
            onClick={() => onViewChange('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeView === 'dashboard' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard Famiglia
          </button>
          <button
            onClick={() => onViewChange('transactions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
              activeView === 'transactions' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <Receipt className="w-5 h-5" />
            Mie Transazioni
          </button>
        </nav>

        <div className="space-y-4">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Strumenti Condivisi</p>
          <button 
            onClick={onOpenGlobalSettings}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 transition-all"
          >
            <Settings className="w-5 h-5" />
            Impostazioni Famiglia
          </button>

          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4 mt-6">Sicurezza Dati</p>
          <button
            onClick={onExportBackup}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-tight text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-all"
          >
            <Download className="w-4 h-4" /> Esporta Backup
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-tight text-slate-500 hover:bg-slate-50 hover:text-indigo-600 transition-all"
          >
            <Upload className="w-4 h-4" /> Importa Backup
          </button>
          <input type="file" ref={fileInputRef} className="hidden" accept=".json" onChange={onImportBackup} />
        </div>
      </div>

      {/* Sezione Profilo in fondo */}
      <div className="p-4 space-y-2 border-t border-slate-50 bg-white">
        <button 
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-2xl transition-all border border-transparent hover:border-indigo-100 group text-left"
        >
          <div className="relative flex-shrink-0">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className={`w-10 h-10 rounded-full object-cover border-2 border-white shadow-md group-hover:scale-105 transition-transform ring-2 ${userColorClass}`} 
            />
          </div>
          <div className="flex flex-col overflow-hidden flex-1">
            <span className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-700 transition-colors">{currentUser.name}</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{currentUser.relation}</span>
          </div>
        </button>
        
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-500 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Esci / Cambia Profilo
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 border-r border-gray-200 flex-col h-screen sticky top-0 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <div className={`md:hidden fixed inset-0 z-[100] transition-opacity duration-300 ${isMobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onCloseMobile}></div>
        <div className={`absolute top-0 left-0 w-4/5 h-full transition-transform duration-300 transform ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {sidebarContent}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
