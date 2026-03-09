
import React from 'react';
import { 
  ShoppingCart, 
  Package, 
  Wallet, 
  BarChart2, 
  Users, 
  Settings, 
  ArrowRight,
  TrendingUp,
  CreditCard,
  PackageCheck
} from 'lucide-react';
import { View, UserRole, Product, Sale, LedgerEntry } from '../types';
import { motion } from 'framer-motion';

interface HomeProps {
  setCurrentView: (view: View) => void;
  permissions: View[];
  role: UserRole;
  products: Product[];
  sales: Sale[];
  ledger: LedgerEntry[];
}

const Home: React.FC<HomeProps> = ({ 
  setCurrentView, 
  permissions, 
  role,
  products,
  sales,
  ledger
}) => {
  const totalSales = sales.reduce((acc, s) => acc + s.totalAmount, 0);
  const totalProfit = sales.reduce((acc, s) => acc + s.totalProfit, 0);
  const lowStockCount = products.filter(p => p.quantity <= p.lowStockAlertLevel).length;
  const activeDebtors = sales.filter(s => s.paymentStatus === 'CREDIT' && s.totalAmount > s.amountPaid).length;

  const dashboardCards = [
    { 
      id: 'sales', 
      label: 'Sales', 
      icon: ShoppingCart, 
      color: 'bg-indigo-500', 
      show: permissions.includes('sales'),
      stats: `₦${totalSales.toLocaleString()}`,
      sub: 'Total Revenue'
    },
    { 
      id: 'inventory', 
      label: 'Inventory', 
      icon: Package, 
      color: 'bg-emerald-500', 
      show: permissions.includes('inventory'),
      stats: products.length.toString(),
      sub: `${lowStockCount} low stock alerts`
    },
    { 
      id: 'debtors', 
      label: 'Debtors', 
      icon: Wallet, 
      color: 'bg-rose-500', 
      show: permissions.includes('debtors'),
      stats: activeDebtors.toString(),
      sub: 'Pending collections'
    },
    { 
      id: 'analysis', 
      label: 'Statistics', 
      icon: BarChart2, 
      color: 'bg-amber-500', 
      show: permissions.includes('analysis'),
      stats: `₦${totalProfit.toLocaleString()}`,
      sub: 'Net Profit'
    },
    { 
      id: 'staff', 
      label: 'Staff', 
      icon: Users, 
      color: 'bg-violet-500', 
      show: permissions.includes('staff'),
      stats: 'Manage',
      sub: 'Permissions & Access'
    },
    { 
      id: 'settings', 
      label: 'Settings', 
      icon: Settings, 
      color: 'bg-slate-500', 
      show: permissions.includes('settings'),
      stats: 'Configure',
      sub: 'System Preferences'
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-500 font-medium">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button className="px-4 py-2 text-sm font-bold text-indigo-600 bg-indigo-50 rounded-lg">Today</button>
          <button className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-600 rounded-lg">Week</button>
          <button className="px-4 py-2 text-sm font-bold text-slate-400 hover:text-slate-600 rounded-lg">Month</button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Daily Revenue</p>
            <p className="text-2xl font-black text-slate-900">₦{totalSales.toLocaleString()}</p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <TrendingUp className="w-24 h-24" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600 group-hover:scale-110 transition-transform">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Active Debts</p>
            <p className="text-2xl font-black text-slate-900">{activeDebtors}</p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <CreditCard className="w-24 h-24" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4 relative overflow-hidden group">
          <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Inventory Health</p>
            <p className="text-2xl font-black text-slate-900">{products.length - lowStockCount} / {products.length}</p>
          </div>
          <div className="absolute -right-4 -bottom-4 opacity-5">
            <PackageCheck className="w-24 h-24" />
          </div>
        </div>
      </div>

      {/* Main Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {dashboardCards.filter(card => card.show).map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => setCurrentView(card.id as View)}
              className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-300 transition-all text-left group relative overflow-hidden"
            >
              <div className={`${card.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform`}>
                <Icon className="w-7 h-7" />
              </div>
              
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">{card.label}</h3>
                  <p className="text-sm font-bold text-slate-400">{card.sub}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-indigo-600">{card.stats}</p>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Open View <ArrowRight className="w-3 h-3" />
              </div>

              <div className="absolute -right-8 -top-8 w-32 h-32 bg-slate-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -z-10"></div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default Home;
