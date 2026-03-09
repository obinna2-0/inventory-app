
import React, { useState } from 'react';
import { LedgerEntry } from '../types';
import { downloadCSV } from '../src/utils/csv';

interface LedgerProps {
  ledger: LedgerEntry[];
}

const Ledger: React.FC<LedgerProps> = ({ ledger }) => {
  const [filterType, setFilterType] = useState<'date' | 'week' | 'all'>('all');
  const [filterDate, setFilterDate] = useState('');
  const [filterWeekDate, setFilterWeekDate] = useState(new Date().toISOString().split('T')[0]);

  const getWeekRange = (dateStr: string) => {
    const date = new Date(dateStr);
    const start = new Date(date);
    start.setDate(date.getDate() - date.getDay()); // Sunday
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(start);
    end.setDate(start.getDate() + 6); // Saturday
    end.setHours(23, 59, 59, 999);
    
    return { start, end };
  };

  const filteredLedger = ledger.filter(entry => {
    if (filterType === 'all') return true;
    if (filterType === 'date') {
      if (!filterDate) return true;
      return entry.timestamp.startsWith(filterDate);
    }
    if (filterType === 'week') {
      const { start, end } = getWeekRange(filterWeekDate);
      const d = new Date(entry.timestamp);
      return d >= start && d <= end;
    }
    return true;
  });

  const weekRange = getWeekRange(filterWeekDate);

  const exportToCSV = () => {
    const headers = ['Date', 'Time', 'Type', 'Description', 'Amount', 'Direction', 'Balance'];
    const rows = filteredLedger.map(entry => {
      const date = new Date(entry.timestamp);
      return [
        date.toLocaleDateString(),
        date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        entry.type.replace('_', ' '),
        entry.description,
        entry.amount.toString(),
        entry.direction,
        entry.runningBalance.toString()
      ];
    });
    downloadCSV(`ledger_export_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-800">Financial Ledger</h2>
            <button 
              onClick={exportToCSV}
              className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border border-emerald-100 hover:bg-emerald-100 transition-all flex items-center gap-2"
            >
              <i className="fas fa-file-csv"></i> Export Ledger to CSV
            </button>
          </div>
          <p className="text-sm text-slate-500">Track all money movements</p>
        </div>
        <div className="w-full sm:w-auto flex flex-col gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl text-[10px] font-bold uppercase tracking-wider">
            <button onClick={() => setFilterType('all')} className={`flex-1 py-1.5 rounded-lg transition-all ${filterType === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>All</button>
            <button onClick={() => setFilterType('date')} className={`flex-1 py-1.5 rounded-lg transition-all ${filterType === 'date' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>Date</button>
            <button onClick={() => setFilterType('week')} className={`flex-1 py-1.5 rounded-lg transition-all ${filterType === 'week' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}>Week</button>
          </div>
          
          {filterType === 'date' && (
            <input 
              type="date" 
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          )}
          
          {filterType === 'week' && (
            <div className="flex flex-col gap-1">
              <input 
                type="date" 
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                value={filterWeekDate}
                onChange={(e) => setFilterWeekDate(e.target.value)}
              />
              <p className="text-[9px] text-slate-400 font-bold px-1">
                {weekRange.start.toLocaleDateString()} - {weekRange.end.toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider">Date & Time</th>
                <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Amount</th>
                <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLedger.map(entry => {
                const date = new Date(entry.timestamp);
                return (
                  <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-slate-900">{date.toLocaleDateString()}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${entry.direction === 'IN' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                        <div>
                          <p className="text-xs font-bold text-slate-900 line-clamp-1">{entry.description}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">{entry.type.replace('_', ' ')}</p>
                        </div>
                      </div>
                    </td>
                    <td className={`px-4 py-3 text-right font-black text-sm whitespace-nowrap ${entry.direction === 'IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {entry.direction === 'IN' ? '+' : '-'}₦{entry.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 text-sm whitespace-nowrap">
                      ₦{entry.runningBalance.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
              {filteredLedger.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-slate-400 font-medium">
                    No transactions found for this period
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Ledger;
