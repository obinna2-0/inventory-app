
import React from 'react';
import { Sale, UserRole, Product } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AnalysisProps {
  role: UserRole;
  sales: Sale[];
  products: Product[];
  companyName: string;
}

const Analysis: React.FC<AnalysisProps> = ({ role, sales, products, companyName }) => {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).getTime();

  const salesToday = sales.filter(s => new Date(s.timestamp).getTime() >= todayStart);
  const salesThisWeek = sales.filter(s => new Date(s.timestamp).getTime() >= weekStart);

  const statsToday = {
    revenue: salesToday.reduce((acc, s) => acc + s.totalAmount, 0),
    profit: salesToday.reduce((acc, s) => acc + s.totalProfit, 0),
    count: salesToday.length
  };

  const totalPaid = sales.filter(s => s.paymentStatus === 'PAID').reduce((acc, s) => acc + s.totalAmount, 0);
  const totalCredit = sales.filter(s => s.paymentStatus === 'CREDIT').reduce((acc, s) => acc + s.totalAmount, 0);
  const totalOutstanding = sales.filter(s => s.paymentStatus === 'CREDIT').reduce((acc, s) => acc + (s.totalAmount - s.amountPaid), 0);

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dailyBreakdown = days.map((day, idx) => {
    const daySales = salesThisWeek.filter(s => new Date(s.timestamp).getDay() === idx);
    return { name: day, revenue: daySales.reduce((acc, s) => acc + s.totalAmount, 0) };
  });

  const bestDay = [...dailyBreakdown].sort((a, b) => b.revenue - a.revenue)[0];

  const exportToJson = () => {
    const dataToExport = {
      companyName,
      exportDate: new Date().toISOString(),
      inventory: products,
      sales: sales,
      analysisSummary: {
        totalOutstanding,
        totalCreditSales: totalCredit,
        totalPaidSales: totalPaid
      }
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${companyName.replace(/\s+/g, '_')}_Records_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Analysis</h2>
          <p className="text-sm text-slate-500">Track performance</p>
        </div>
        {role === UserRole.ADMIN && (
          <button 
            onClick={exportToJson}
            className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl font-bold text-sm flex items-center gap-2 border border-indigo-100 hover:bg-indigo-100 transition-all active:scale-95"
          >
            <i className="fas fa-file-export"></i> Export JSON
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatCard title="Total Cash Paid" value={`₦${totalPaid.toLocaleString()}`} sub="Lifetime" icon="fa-money-bill-wave" color="bg-indigo-600" />
        <StatCard title="Debt Owed to You" value={`₦${totalOutstanding.toLocaleString()}`} sub={`${sales.filter(s => s.paymentStatus === 'CREDIT').length} pending debts`} icon="fa-hand-holding-dollar" color="bg-rose-600" />
        <StatCard title="Today's Profit" value={`₦${statsToday.profit.toLocaleString()}`} sub={`${statsToday.count} orders`} icon="fa-coins" color="bg-emerald-600" />
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-900 mb-6 flex justify-between items-center">
          Weekly Revenue 
          <span className="text-xs font-black bg-indigo-50 text-indigo-600 px-2 py-1 rounded-lg">Best: {bestDay?.name}</span>
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyBreakdown}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
              <YAxis hide />
              <Tooltip 
                cursor={{fill: '#f8fafc'}}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                {dailyBreakdown.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.revenue === bestDay?.revenue ? '#4f46e5' : '#cbd5e1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, sub, icon, color }: any) => (
  <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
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
