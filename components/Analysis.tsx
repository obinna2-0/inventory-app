
import React, { useState } from 'react';
import { Sale, UserRole, Product, LedgerEntry } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AnalysisProps {
  role: UserRole;
  sales: Sale[];
  products: Product[];
  ledger: LedgerEntry[];
  addManualTransaction: (type: 'MANUAL_INCOME' | 'MANUAL_EXPENSE', description: string, amount: number) => void;
  companyName: string;
}

const Analysis: React.FC<AnalysisProps> = ({ role, sales, products, ledger, addManualTransaction, companyName }) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'demand' | 'forecast'>('daily');
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().split('T')[0]);
  const [selectedWeekDate, setSelectedWeekDate] = useState(new Date().toISOString().split('T')[0]);
  const [showManualForm, setShowManualForm] = useState(false);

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

  const weekRange = getWeekRange(selectedWeekDate);

  // Daily Stats from Ledger
  const dailyLedger = ledger.filter(entry => entry.timestamp.startsWith(selectedDay));
  const dailyIncome = dailyLedger.filter(e => e.direction === 'IN').reduce((acc, e) => acc + e.amount, 0);
  const dailyExpense = dailyLedger.filter(e => e.direction === 'OUT').reduce((acc, e) => acc + e.amount, 0);
  const dailyNet = dailyIncome - dailyExpense;

  // Weekly Stats from Ledger
  const weeklyLedger = ledger.filter(entry => {
    const d = new Date(entry.timestamp);
    return d >= weekRange.start && d <= weekRange.end;
  });
  const weeklyIncome = weeklyLedger.filter(e => e.direction === 'IN').reduce((acc, e) => acc + e.amount, 0);
  const weeklyExpense = weeklyLedger.filter(e => e.direction === 'OUT').reduce((acc, e) => acc + e.amount, 0);
  const weeklyNet = weeklyIncome - weeklyExpense;

  // Product Demand Calculation
  const weeklySales = sales.filter(sale => {
    const d = new Date(sale.timestamp);
    return d >= weekRange.start && d <= weekRange.end;
  });

  const demandMap: Record<string, { name: string, quantity: number, revenue: number }> = {};
  weeklySales.forEach(sale => {
    sale.items.forEach(item => {
      if (!demandMap[item.productId]) {
        demandMap[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
      }
      demandMap[item.productId].quantity += item.quantity;
      demandMap[item.productId].revenue += item.quantity * item.sellingPrice;
    });
  });

  const demandData = Object.values(demandMap).sort((a, b) => b.quantity - a.quantity);
  const top5Demand = demandData.slice(0, 5);
  const slowMoving = demandData.filter(d => d.quantity < 3);

  // Demand Forecast Calculation
  const forecastStart = new Date(weekRange.start);
  forecastStart.setDate(forecastStart.getDate() - 21);
  const forecastEnd = new Date(weekRange.start);
  forecastEnd.setMilliseconds(-1);

  const historicalSales = sales.filter(sale => {
    const d = new Date(sale.timestamp);
    return d >= forecastStart && d <= forecastEnd;
  });

  const historicalDemandMap: Record<string, number> = {};
  historicalSales.forEach(sale => {
    sale.items.forEach(item => {
      historicalDemandMap[item.productId] = (historicalDemandMap[item.productId] || 0) + item.quantity;
    });
  });

  const forecastData = products.map(product => {
    const avgWeeklySales = (historicalDemandMap[product.id] || 0) / 3;
    const currentWeekSales = demandMap[product.id]?.quantity || 0;
    const recommendedRestock = Math.max(0, Math.ceil(avgWeeklySales - product.quantity));
    
    return {
      id: product.id,
      name: product.name,
      currentWeekSales,
      avgWeeklySales,
      currentStock: product.quantity,
      recommendedRestock,
      status: product.quantity >= avgWeeklySales ? 'Stock sufficient' : `Restock ${recommendedRestock} units`
    };
  }).sort((a, b) => b.avgWeeklySales - a.avgWeeklySales);

  const top5Forecast = forecastData.slice(0, 5);

  // Closing Balance (latest entry in the period or overall)
  const sortedLedger = [...ledger].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const overallBalance = sortedLedger.length > 0 ? sortedLedger[0].runningBalance : 0;
  
  // Weekly Chart Data
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyBreakdown = days.map((day, idx) => {
    const dayIncome = weeklyLedger
      .filter(e => new Date(e.timestamp).getDay() === idx && e.direction === 'IN')
      .reduce((acc, e) => acc + e.amount, 0);
    return { name: day, income: dayIncome };
  });

  const bestDay = [...weeklyBreakdown].sort((a, b) => b.income - a.income)[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Financial Analysis</h2>
          <p className="text-sm text-slate-500">Accounting & Ledger Summary</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {role === UserRole.ADMIN && (
            <button 
              onClick={() => setShowManualForm(true)}
              className="flex-1 sm:flex-none bg-emerald-600 text-white px-4 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:bg-emerald-700 transition-all active:scale-95"
            >
              <i className="fas fa-plus"></i> Entry
            </button>
          )}
        </div>
      </div>

      <div className="flex bg-slate-200/50 p-1 rounded-2xl">
        <button 
          onClick={() => setActiveTab('daily')}
          className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'daily' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Daily
        </button>
        <button 
          onClick={() => setActiveTab('weekly')}
          className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'weekly' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Weekly
        </button>
        <button 
          onClick={() => setActiveTab('demand')}
          className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'demand' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Demand
        </button>
        <button 
          onClick={() => setActiveTab('forecast')}
          className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'forecast' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Forecast
        </button>
      </div>

      {activeTab === 'daily' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex justify-between items-center">
             <p className="font-black text-slate-900 uppercase text-xs tracking-tight">Audit Day</p>
             <input 
               type="date"
               className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500"
               value={selectedDay}
               onChange={(e) => setSelectedDay(e.target.value)}
             />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <StatCard title="Income Today" value={`₦${dailyIncome.toLocaleString()}`} sub="Total cash in" icon="fa-arrow-down" color="bg-emerald-600" />
            <StatCard title="Expenses Today" value={`₦${dailyExpense.toLocaleString()}`} sub="Total cash out" icon="fa-arrow-up" color="bg-rose-600" />
            <StatCard title="Net Today" value={`₦${dailyNet.toLocaleString()}`} sub="Daily profit/loss" icon="fa-scale-balanced" color="bg-indigo-600" />
          </div>

          <div className="bg-indigo-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Current Business Balance</p>
              <p className="text-4xl font-black">₦{overallBalance.toLocaleString()}</p>
              <p className="text-xs mt-2 opacity-60 font-medium">Total liquidity across all periods</p>
            </div>
            <i className="fas fa-vault absolute -bottom-4 -right-4 text-8xl opacity-10 rotate-12"></i>
          </div>
        </div>
      )}

      {activeTab === 'weekly' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
           <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
             <div className="flex flex-col">
                <p className="font-black text-slate-900 uppercase text-xs tracking-tight">Audit Week</p>
                <p className="text-[10px] text-slate-400 font-bold">{weekRange.start.toLocaleDateString()} - {weekRange.end.toLocaleDateString()}</p>
             </div>
             <input 
               type="date"
               className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500"
               value={selectedWeekDate}
               onChange={(e) => setSelectedWeekDate(e.target.value)}
             />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <StatCard title="Weekly Income" value={`₦${weeklyIncome.toLocaleString()}`} sub="Cash in this week" icon="fa-arrow-down" color="bg-emerald-600" />
            <StatCard title="Weekly Expenses" value={`₦${weeklyExpense.toLocaleString()}`} sub="Cash out this week" icon="fa-arrow-up" color="bg-rose-600" />
            <StatCard title="Weekly Net" value={`₦${weeklyNet.toLocaleString()}`} sub="Weekly performance" icon="fa-chart-pie" color="bg-indigo-600" />
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="font-black text-slate-900 mb-6 uppercase text-xs tracking-widest">Weekly Income Flow</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="income" radius={[10, 10, 0, 0]}>
                    {weeklyBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.income === bestDay?.income && entry.income > 0 ? '#4f46e5' : '#e2e8f0'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'demand' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
             <div className="flex flex-col">
                <p className="font-black text-slate-900 uppercase text-xs tracking-tight">Demand Week</p>
                <p className="text-[10px] text-slate-400 font-bold">{weekRange.start.toLocaleDateString()} - {weekRange.end.toLocaleDateString()}</p>
             </div>
             <input 
               type="date"
               className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500"
               value={selectedWeekDate}
               onChange={(e) => setSelectedWeekDate(e.target.value)}
             />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="font-black text-slate-900 mb-6 uppercase text-xs tracking-widest">Top 5 Most Demanded</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={top5Demand}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                    <YAxis hide />
                    <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}
                    />
                    <Bar dataKey="quantity" fill="#4f46e5" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="font-black text-slate-900 mb-6 uppercase text-xs tracking-widest">Slow Moving Products</h3>
              <div className="space-y-3">
                {slowMoving.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">No slow moving products this week.</p>
                ) : (
                  slowMoving.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-rose-50 rounded-xl border border-rose-100">
                      <span className="text-sm font-bold text-slate-700">{item.name}</span>
                      <span className="text-xs font-black text-rose-600">{item.quantity} sold</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Full Demand Table</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider">Product Name</th>
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Quantity Sold</th>
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Total Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {demandData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold text-slate-900">{item.name}</td>
                      <td className="px-6 py-4 text-sm font-black text-slate-900 text-right">{item.quantity}</td>
                      <td className="px-6 py-4 text-sm font-black text-indigo-600 text-right">₦{item.revenue.toLocaleString()}</td>
                    </tr>
                  ))}
                  {demandData.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-slate-400 font-medium">
                        No sales recorded for this period
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'forecast' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
             <div className="flex flex-col">
                <p className="font-black text-slate-900 uppercase text-xs tracking-tight">Forecast Window</p>
                <p className="text-[10px] text-slate-400 font-bold">Based on 3 weeks prior to {weekRange.start.toLocaleDateString()}</p>
             </div>
             <input 
               type="date"
               className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500"
               value={selectedWeekDate}
               onChange={(e) => setSelectedWeekDate(e.target.value)}
             />
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="font-black text-slate-900 mb-6 uppercase text-xs tracking-widest">Top 5 Forecasted Demand</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={top5Forecast}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="avgWeeklySales" fill="#8b5cf6" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Demand Forecast & Restock Suggestions</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Sold This Week</th>
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Avg Weekly (3w)</th>
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Current Stock</th>
                    <th className="px-6 py-3 text-[10px] font-black text-slate-400 uppercase tracking-wider text-right">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {forecastData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-bold text-slate-900">{item.name}</td>
                      <td className="px-6 py-4 text-sm font-black text-slate-900 text-right">{item.currentWeekSales}</td>
                      <td className="px-6 py-4 text-sm font-black text-slate-900 text-right">{item.avgWeeklySales.toFixed(1)}</td>
                      <td className="px-6 py-4 text-sm font-black text-slate-900 text-right">{item.currentStock}</td>
                      <td className={`px-6 py-4 text-sm font-black text-right ${item.recommendedRestock > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {item.status}
                      </td>
                    </tr>
                  ))}
                  {forecastData.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-medium">
                        No products found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {showManualForm && (
        <ManualEntryForm 
          onSubmit={(type, desc, amount) => {
            addManualTransaction(type, desc, amount);
            setShowManualForm(false);
          }}
          onCancel={() => setShowManualForm(false)}
        />
      )}
    </div>
  );
};

const ManualEntryForm = ({ onSubmit, onCancel }: any) => {
  const [type, setType] = useState<'MANUAL_INCOME' | 'MANUAL_EXPENSE'>('MANUAL_EXPENSE');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
        <h3 className="text-xl font-bold mb-6 text-slate-900">Manual Ledger Entry</h3>
        <form onSubmit={e => { e.preventDefault(); onSubmit(type, description, parseFloat(amount)); }} className="space-y-4">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              type="button"
              onClick={() => setType('MANUAL_INCOME')}
              className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${type === 'MANUAL_INCOME' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500'}`}
            >
              Income
            </button>
            <button 
              type="button"
              onClick={() => setType('MANUAL_EXPENSE')}
              className={`flex-1 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-all ${type === 'MANUAL_EXPENSE' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-500'}`}
            >
              Expense
            </button>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-1">Description</label>
            <input 
              required 
              placeholder="e.g. Shop Rent, Electricity, Gift"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-1">Amount (₦)</label>
            <input 
              required 
              type="number" 
              placeholder="0.00"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
            />
          </div>
          <div className="pt-4 flex flex-col gap-2">
            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">Record Entry</button>
            <button type="button" onClick={onCancel} className="w-full bg-slate-100 text-slate-500 py-3 rounded-2xl font-bold text-sm">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, sub, icon, color }: any) => (
  <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4 transition-all hover:border-indigo-100">
    <div className={`${color} w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0`}>
      <i className={`fas ${icon} text-lg`}></i>
    </div>
    <div className="min-w-0">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight truncate">{title}</p>
      <p className="text-xl font-black text-slate-900 truncate">{value}</p>
      <p className="text-[10px] font-medium text-slate-500 truncate">{sub}</p>
    </div>
  </div>
);

export default Analysis;
