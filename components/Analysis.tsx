
import React, { useState } from 'react';
import { Sale, UserRole, Product } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AnalysisProps {
  role: UserRole;
  sales: Sale[];
  products: Product[];
  companyName: string;
}

const Analysis: React.FC<AnalysisProps> = ({ role, sales, products, companyName }) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly'>('daily');
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().split('T')[0]);

  const now = new Date();
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  // Calculate Daily Stats based on actual PAYMENTS made on that day
  const dailyPaymentEvents = sales.flatMap(s => 
    s.payments
      .filter(p => p.timestamp.split('T')[0] === selectedDay)
      .map(p => ({ 
        amount: p.amount, 
        profit: (p.amount / s.totalAmount) * s.totalProfit 
      }))
  );

  const dailyStats = {
    revenue: dailyPaymentEvents.reduce((acc, p) => acc + p.amount, 0),
    profit: dailyPaymentEvents.reduce((acc, p) => acc + p.profit, 0),
    count: dailyPaymentEvents.length
  };

  // Calculate Weekly Stats (last 7 days of PAYMENTS)
  const weeklyPaymentEvents = sales.flatMap(s => 
    s.payments
      .filter(p => new Date(p.timestamp) >= weekStart)
      .map(p => ({ 
        amount: p.amount, 
        profit: (p.amount / s.totalAmount) * s.totalProfit,
        day: new Date(p.timestamp).getDay()
      }))
  );

  const weeklyTotalRevenue = weeklyPaymentEvents.reduce((acc, p) => acc + p.amount, 0);
  const weeklyTotalProfit = weeklyPaymentEvents.reduce((acc, p) => acc + p.profit, 0);

  const totalOutstanding = sales.filter(s => s.paymentStatus === 'CREDIT').reduce((acc, s) => acc + (s.totalAmount - s.amountPaid), 0);

  // Weekly Chart and Contribution Data
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dailyBreakdown = days.map((day, idx) => {
    const revenue = weeklyPaymentEvents.filter(p => p.day === idx).reduce((acc, p) => acc + p.amount, 0);
    return { 
      name: day, 
      revenue, 
      percentage: weeklyTotalRevenue > 0 ? (revenue / weeklyTotalRevenue) * 100 : 0 
    };
  });

  const bestDay = [...dailyBreakdown].sort((a, b) => b.revenue - a.revenue)[0];

  const exportToJson = () => {
    const dataToExport = {
      companyName,
      exportDate: new Date().toISOString(),
      inventory: products,
      sales: sales,
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${companyName.replace(/\s+/g, '_')}_Records.json`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Finance Analysis</h2>
          <p className="text-sm text-slate-500">Based on actual cash flow (Payments)</p>
        </div>
        {role === UserRole.ADMIN && (
          <button 
            onClick={exportToJson}
            className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 border border-indigo-100 hover:bg-indigo-100 transition-all active:scale-95 shadow-sm"
          >
            <i className="fas fa-file-export"></i> Export
          </button>
        )}
      </div>

      <div className="flex bg-slate-200/50 p-1 rounded-2xl">
        <button 
          onClick={() => setActiveTab('daily')}
          className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'daily' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Daily Cash
        </button>
        <button 
          onClick={() => setActiveTab('weekly')}
          className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${activeTab === 'weekly' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Weekly Cash
        </button>
      </div>

      {activeTab === 'daily' ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex justify-between items-center">
             <p className="font-black text-slate-900 uppercase text-xs tracking-tight">Select Audit Day</p>
             <input 
               type="date"
               className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500"
               value={selectedDay}
               onChange={(e) => setSelectedDay(e.target.value)}
             />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <StatCard title="Cash Revenue" value={`₦${dailyStats.revenue.toLocaleString()}`} sub={`${dailyStats.count} Payments Today`} icon="fa-money-bill-wave" color="bg-indigo-600" />
            <StatCard title="Pro-rata Profit" value={`₦${dailyStats.profit.toLocaleString(undefined, {maximumFractionDigits: 0})}`} sub="Earnings from payments" icon="fa-coins" color="bg-emerald-600" />
            <StatCard title="Total Unpaid" value={`₦${totalOutstanding.toLocaleString()}`} sub="Credit outside" icon="fa-hand-holding-dollar" color="bg-rose-600" />
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
            <h3 className="font-black text-slate-900 mb-6 uppercase text-xs tracking-widest">Revenue Flow (Last 7 Days)</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="revenue" radius={[10, 10, 0, 0]}>
                    {dailyBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.revenue === bestDay?.revenue ? '#4f46e5' : '#e2e8f0'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-indigo-600 text-white rounded-3xl p-6 shadow-lg shadow-indigo-200">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Weekly Cash-In</p>
                <p className="text-3xl font-black">₦{weeklyTotalRevenue.toLocaleString()}</p>
                <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center">
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Best Day</p>
                      <p className="font-bold">{bestDay?.name} (₦{bestDay?.revenue.toLocaleString()})</p>
                   </div>
                   <i className="fas fa-chart-line text-2xl opacity-40"></i>
                </div>
              </div>
              <div className="bg-emerald-600 text-white rounded-3xl p-6 shadow-lg shadow-emerald-200">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">Weekly Earnings</p>
                <p className="text-3xl font-black">₦{weeklyTotalProfit.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
                <div className="mt-4 pt-4 border-t border-white/10 flex justify-between items-center">
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Daily Avg</p>
                      <p className="font-bold">₦{(weeklyTotalProfit / 7).toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
                   </div>
                   <i className="fas fa-arrow-trend-up text-2xl opacity-40"></i>
                </div>
              </div>
           </div>

           <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
             <h3 className="font-black text-slate-900 mb-6 uppercase text-xs tracking-widest">Revenue Contribution %</h3>
             <div className="space-y-4">
                {dailyBreakdown.map((day) => (
                  <div key={day.name} className="space-y-1">
                    <div className="flex justify-between items-end text-xs font-bold">
                       <span className="text-slate-600">{day.name}</span>
                       <span className="text-slate-900">{day.percentage.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-indigo-500 rounded-full transition-all duration-1000" 
                         style={{ width: `${day.percentage}%` }}
                       ></div>
                    </div>
                  </div>
                ))}
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ title, value, sub, icon, color }: any) => (
  <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4 transition-all hover:border-indigo-100">
    <div className={`${color} w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg`}>
      <i className={`fas ${icon} text-lg`}></i>
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">{title}</p>
      <p className="text-xl font-black text-slate-900">{value}</p>
      <p className="text-xs font-medium text-slate-500">{sub}</p>
    </div>
  </div>
);

export default Analysis;
