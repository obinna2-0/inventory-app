
import React from 'react';
import { 
  Home, 
  ShoppingCart, 
  Package, 
  Users, 
  BarChart2, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  BookOpen,
  History,
  Wallet
} from 'lucide-react';
import { View, UserRole } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  permissions: View[];
  role: UserRole;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  onLogout: () => void;
  companyName: string;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  setCurrentView, 
  permissions, 
  role, 
  isCollapsed, 
  setIsCollapsed,
  onLogout,
  companyName
}) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, show: true },
    { id: 'sales', label: 'Sales', icon: ShoppingCart, show: permissions.includes('sales') },
    { id: 'inventory', label: 'Inventory', icon: Package, show: permissions.includes('inventory') },
    { id: 'debtors', label: 'Debtors', icon: Wallet, show: permissions.includes('debtors') },
    { id: 'analysis', label: 'Statistics', icon: BarChart2, show: permissions.includes('analysis') },
    { id: 'ledger', label: 'Ledger', icon: BookOpen, show: permissions.includes('ledger') },
    { id: 'history', label: 'History', icon: History, show: permissions.includes('history') },
    { id: 'staff', label: 'Staff', icon: Users, show: permissions.includes('staff') },
    { id: 'settings', label: 'Settings', icon: Settings, show: permissions.includes('settings') },
  ];

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? '80px' : '260px' }}
      className="h-full bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800"
    >
      {/* Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2 overflow-hidden"
            >
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-white truncate">{companyName}</span>
            </motion.div>
          )}
        </AnimatePresence>
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 overflow-y-auto no-scrollbar space-y-1 px-2">
        {menuItems.filter(item => item.show).map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as View)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all relative group ${
                isActive 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                  : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'group-hover:text-slate-200'}`} />
              
              <AnimatePresence mode="wait">
                {!isCollapsed && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="font-medium whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>

              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-6 bg-white rounded-r-full"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="p-2 border-t border-slate-800">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 transition-all group"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-medium whitespace-nowrap"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
