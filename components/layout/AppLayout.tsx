
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { View, UserRole, Company, StaffMember } from '../../types';
import { Bell, Search, User as UserIcon, Menu, X } from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  currentView: View;
  setCurrentView: (view: View) => void;
  permissions: View[];
  role: UserRole;
  company: Company | null;
  currentUser: StaffMember | null;
  onLogout: () => void;
}

const AppLayout: React.FC<AppLayoutProps> = ({ 
  children, 
  currentView, 
  setCurrentView, 
  permissions, 
  role,
  company,
  currentUser,
  onLogout
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-hidden">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[60] lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className={`
        fixed inset-y-0 left-0 z-[70] transition-transform duration-300 transform lg:relative lg:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <Sidebar 
          currentView={currentView}
          setCurrentView={(view) => {
            setCurrentView(view);
            setIsMobileMenuOpen(false);
          }}
          permissions={permissions}
          role={role}
          isCollapsed={isCollapsed}
          setIsCollapsed={setIsCollapsed}
          onLogout={onLogout}
          companyName={company?.name || 'Ledger Pro'}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-4 flex-1">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl lg:hidden transition-all"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="relative max-w-md w-full hidden md:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search everything..." 
                className="w-full bg-slate-100 border-none rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="h-8 w-px bg-slate-200 mx-1 sm:mx-2"></div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 leading-none">{currentUser?.name}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">{currentUser?.role}</p>
              </div>
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-200">
                <UserIcon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-4 sm:p-6 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
