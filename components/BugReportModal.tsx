
import React, { useState } from 'react';
import { User, BugReport } from '../types';
import { X, Send, Bug, AlertTriangle, Layout, MessageSquare } from 'lucide-react';

interface BugReportModalProps {
  currentUser: User;
  currentView: string;
  onClose: () => void;
  onSubmit: (report: BugReport) => void;
}

const BugReportModal: React.FC<BugReportModalProps> = ({ currentUser, currentView, onClose, onSubmit }) => {
  const [description, setDescription] = useState('');
  const [type, setType] = useState<BugReport['type']>('AI_ERROR');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const report: BugReport = {
      id: 'bug_' + Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      userName: currentUser.name,
      view: currentView,
      timestamp: new Date().toLocaleString('it-IT'),
      description: description,
      type: type,
      status: 'OPEN'
    };

    onSubmit(report);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center p-4 z-[200] animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-amber-50/50">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 p-2.5 rounded-xl text-white shadow-lg shadow-amber-200">
              <Bug className="w-5 h-5" />
            </div>
            <h3 className="text-xl font-black text-slate-800 tracking-tight">Segnala Problema</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full text-slate-400 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-4">
            <div className="p-2 bg-white rounded-lg shadow-sm">
              <Layout className="w-4 h-4 text-slate-400" />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contesto Automatico</p>
              <p className="text-sm font-bold text-slate-700 capitalize">Vista: {currentView} • Utente: {currentUser.name}</p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tipo di Problema</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'AI_ERROR', label: 'Errore AI/Import' },
                { id: 'VISUAL', label: 'Errore Grafico' },
                { id: 'CALCULATION', label: 'Errore Calcoli' },
                { id: 'OTHER', label: 'Altro' }
              ].map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setType(t.id as any)}
                  className={`py-3 px-4 rounded-xl text-xs font-bold border-2 transition-all ${
                    type === t.id ? 'bg-amber-50 border-amber-400 text-amber-700' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descrizione del problema</label>
            <textarea
              required
              rows={4}
              placeholder="Cosa stavi facendo quando è successo? (Es: Ho importato il PDF e ha sbagliato la categoria...)"
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 ring-1 ring-slate-100 focus:ring-2 focus:ring-amber-400 outline-none font-medium text-slate-700 placeholder:text-slate-300 resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-4 font-bold text-slate-400 hover:bg-slate-100 rounded-[1.5rem] transition-all uppercase text-xs tracking-widest">Annulla</button>
            <button type="submit" className="flex-[2] bg-amber-500 text-white py-4 rounded-[1.5rem] font-black shadow-lg shadow-amber-200 hover:bg-amber-600 transition-all uppercase text-xs tracking-widest flex items-center justify-center gap-2">
              <Send className="w-4 h-4" /> Invia Segnalazione
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BugReportModal;
