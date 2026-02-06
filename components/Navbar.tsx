
import React from 'react';
import { View } from '../types';

interface NavbarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
  permissions: View[];
}

const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView, permissions }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-2 py-1 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50">
      <div className="max-w-4xl mx-auto flex justify-around items-center h-16">
        {permissions.includes('sales') && (
          <NavButton 
            active={currentView === 'sales'} 
            onClick={() => setCurrentView('sales')}
            icon="fa-cart-shopping"
            label="Sales"
          />
        )}
        {permissions.includes('inventory') && (
          <NavButton 
            active={currentView === 'inventory'} 
            onClick={() => setCurrentView('inventory')}
            icon="fa-boxes-stacked"
            label="Inventory"
          />
        )}
        {permissions.includes('debtors') && (
          <NavButton 
            active={currentView === 'debtors'} 
            onClick={() => setCurrentView('debtors')}
            icon="fa-address-book"
            label="Debtors"
          />
        )}
        {permissions.includes('history') && (
          <NavButton 
            active={currentView === 'history'} 
            onClick={() => setCurrentView('history')}
            icon="fa-clock-rotate-left"
            label="History"
          />
        )}
        {permissions.includes('analysis') && (
          <NavButton 
            active={currentView === 'analysis'} 
            onClick={() => setCurrentView('analysis')}
            icon="fa-chart-line"
            label="Stats"
          />
        )}
        {permissions.includes('staff') && (
          <NavButton 
            active={currentView === 'staff'} 
            onClick={() => setCurrentView('staff')}
            icon="fa-users-cog"
            label="Staff"
          />
        )}
      </div>
    </nav>
  );
};

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: string;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors ${active ? 'text-indigo-600' : 'text-slate-400'}`}
  >
    <i className={`fas ${icon} text-lg mb-1`}></i>
    <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
  </button>
);

export default Navbar;
