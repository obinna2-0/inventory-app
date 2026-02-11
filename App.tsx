
import React, { useState, useEffect } from 'react';
import { UserRole, Product, Sale, View, Company, StaffMember, PaymentEvent } from './types';
import InventoryView from './components/Inventory';
import SalesView from './components/Sales';
import HistoryView from './components/History';
import AnalysisView from './components/Analysis';
import StaffManagerView from './components/StaffManager';
import DebtorsView from './components/Debtors';
import AuthView from './components/Auth';
import Navbar from './components/Navbar';

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Original Espresso Beans', quantity: 20, costPrice: 12500, sellingPrice: 24999, lowStockAlertLevel: 5 },
  { id: '2', name: 'Oat Milk (1L)', quantity: 4, costPrice: 1200, sellingPrice: 3500, lowStockAlertLevel: 10 },
];

const App: React.FC = () => {
  const [company, setCompany] = useState<Company | null>(() => {
    const saved = localStorage.getItem('sk_company');
    return saved ? JSON.parse(saved) : null;
  });

  const [staffList, setStaffList] = useState<StaffMember[]>(() => {
    const saved = localStorage.getItem('sk_staff');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<StaffMember | null>(() => {
    const savedUserId = localStorage.getItem('sk_current_user_id');
    const savedStaff = localStorage.getItem('sk_staff');
    if (savedUserId && savedStaff) {
      try {
        const list: StaffMember[] = JSON.parse(savedStaff);
        return list.find(s => s.id === savedUserId) || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('sk_products');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map((p: any) => ({
        ...p,
        lowStockAlertLevel: p.lowStockAlertLevel ?? 5
      }));
    }
    return INITIAL_PRODUCTS;
  });
  
  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem('sk_sales');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    // Migration for older sales without payments array
    return parsed.map((s: any) => {
      if (!s.payments) {
        return {
          ...s,
          payments: s.amountPaid > 0 ? [{ id: `init-${s.id}`, amount: s.amountPaid, timestamp: s.timestamp }] : []
        };
      }
      return s;
    });
  });
  
  const [currentView, setCurrentView] = useState<View>('sales');

  useEffect(() => {
    if (company) localStorage.setItem('sk_company', JSON.stringify(company));
    localStorage.setItem('sk_staff', JSON.stringify(staffList));
    localStorage.setItem('sk_products', JSON.stringify(products));
    localStorage.setItem('sk_sales', JSON.stringify(sales));
    
    if (currentUser) {
      localStorage.setItem('sk_current_user_id', currentUser.id);
    } else {
      localStorage.removeItem('sk_current_user_id');
    }
  }, [company, staffList, products, sales, currentUser]);

  const handleRegister = (name: string, pass: string) => {
    const newCompany = { name, adminPassword: pass, isRegistered: true };
    setCompany(newCompany);
    const adminStaff: StaffMember = {
      id: 'admin',
      name: 'Administrator',
      password: pass,
      role: UserRole.ADMIN,
      permissions: ['inventory', 'sales', 'history', 'analysis', 'staff', 'debtors']
    };
    setStaffList([adminStaff]);
    setCurrentUser(adminStaff);
  };

  const handleLogin = (userId: string, pass: string) => {
    const user = staffList.find(s => s.id === userId);
    if (user && user.password === pass) {
      setCurrentUser(user);
      setCurrentView('sales');
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sk_current_user_id');
  };

  const addStaff = (name: string) => {
    const newStaff: StaffMember = {
      id: Date.now().toString(),
      name,
      password: '1234',
      role: UserRole.EMPLOYEE,
      permissions: ['sales']
    };
    setStaffList([...staffList, newStaff]);
  };

  const updateStaffPermissions = (id: string, perms: View[]) => {
    setStaffList(prev => {
      const newList = prev.map(s => s.id === id ? { ...s, permissions: perms } : s);
      if (currentUser && currentUser.id === id) {
        setCurrentUser({ ...currentUser, permissions: perms });
      }
      return newList;
    });
  };

  const deleteStaff = (id: string) => {
    if (id === 'admin') return;
    setStaffList(prev => prev.filter(s => s.id !== id));
    if (currentUser && currentUser.id === id) {
      logout();
    }
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    setProducts(prev => [...prev, { ...product, id: Date.now().toString() }]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const recordSale = (sale: Sale) => {
    const finalSale = { ...sale, sellerName: currentUser?.name || 'Unknown' };
    setSales(prev => [finalSale, ...prev]);
    setProducts(prev => prev.map(p => {
      const item = sale.items.find(si => si.productId === p.id);
      return item ? { ...p, quantity: Math.max(0, p.quantity - item.quantity) } : p;
    }));
  };

  const recordDebtPayment = (customerName: string, amount: number) => {
    setSales(prev => {
      let remainingToRecord = amount;
      const now = new Date().toISOString();

      return prev.map(sale => {
        if (sale.customerInfo?.name === customerName && sale.paymentStatus === 'CREDIT' && remainingToRecord > 0) {
          const balance = sale.totalAmount - sale.amountPaid;
          if (balance > 0) {
            const paymentToApply = Math.min(balance, remainingToRecord);
            remainingToRecord -= paymentToApply;
            
            const newPaymentEvent: PaymentEvent = {
              id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
              amount: paymentToApply,
              timestamp: now
            };

            const newAmountPaid = sale.amountPaid + paymentToApply;
            return {
              ...sale,
              amountPaid: newAmountPaid,
              payments: [...sale.payments, newPaymentEvent],
              paymentStatus: newAmountPaid >= sale.totalAmount ? 'PAID' : 'CREDIT'
            };
          }
        }
        return sale;
      });
    });
  };

  if (!currentUser) {
    return (
      <AuthView 
        company={company} 
        staffList={staffList} 
        onRegister={handleRegister} 
        onLogin={handleLogin} 
      />
    );
  }

  return (
    <div className="flex flex-col min-h-screen font-sans bg-slate-50">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 py-3 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg shadow-md">
            <i className="fas fa-store text-white text-lg"></i>
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-slate-900 leading-none">{company?.name}</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{currentUser.name}</p>
          </div>
        </div>
        <button onClick={logout} className="text-slate-400 p-2 hover:text-rose-500 transition-colors active:scale-90">
          <i className="fas fa-sign-out-alt text-xl"></i>
        </button>
      </header>

      <main className="flex-1 pb-24 overflow-x-hidden">
        <div className="max-w-4xl mx-auto p-4">
          {currentView === 'sales' && <SalesView role={currentUser.role} products={products} recordSale={recordSale} />}
          {currentView === 'inventory' && (
            <InventoryView 
              role={currentUser.role} 
              products={products} 
              addProduct={addProduct}
              updateProduct={updateProduct}
              deleteProduct={deleteProduct}
            />
          )}
          {currentView === 'history' && <HistoryView role={currentUser.role} sales={sales} />}
          {currentView === 'analysis' && (
            <AnalysisView 
              role={currentUser.role} 
              sales={sales} 
              products={products} 
              companyName={company?.name || 'MyBusiness'} 
            />
          )}
          {currentView === 'staff' && (
            <StaffManagerView 
              staffList={staffList} 
              addStaff={addStaff} 
              updateStaffPermissions={updateStaffPermissions}
              deleteStaff={deleteStaff}
            />
          )}
          {currentView === 'debtors' && (
            <DebtorsView 
              sales={sales} 
              onRecordPayment={recordDebtPayment}
              role={currentUser.role}
            />
          )}
        </div>
      </main>

      <Navbar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        permissions={currentUser.permissions}
      />
    </div>
  );
};

export default App;
