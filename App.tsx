
import React, { useState, useEffect } from 'react';
import { UserRole, Product, Sale, View, Company, StaffMember, PaymentEvent, LedgerEntry, LedgerEntryType, LedgerDirection, Category } from './types';
import { exportToCSV } from './src/utils/csv';
import InventoryView from './components/Inventory';
import SalesView from './components/Sales';
import HistoryView from './components/History';
import AnalysisView from './components/Analysis';
import StaffManagerView from './components/StaffManager';
import DebtorsView from './components/Debtors';
import LedgerView from './components/Ledger';
import SettingsView from './components/Settings';
import AuthView from './components/Auth';
import AppLayout from './components/layout/AppLayout';
import HomeView from './components/Home';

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
    if (!saved) return [];
    try {
      const parsed: StaffMember[] = JSON.parse(saved);
      // Migration: Ensure all users have required permissions
      return parsed.map(s => {
        let updatedPerms = [...s.permissions];
        let changed = false;
        
        if (!updatedPerms.includes('settings')) {
          updatedPerms.push('settings');
          changed = true;
        }
        
        // Ensure admins have ledger permission
        if (s.role === UserRole.ADMIN && !updatedPerms.includes('ledger')) {
          updatedPerms.push('ledger');
          changed = true;
        }
        
        return changed ? { ...s, permissions: updatedPerms as View[] } : s;
      });
    } catch (e) {
      return [];
    }
  });

  const [currentUser, setCurrentUser] = useState<StaffMember | null>(() => {
    const savedUserId = localStorage.getItem('sk_current_user_id');
    const savedStaff = localStorage.getItem('sk_staff');
    if (savedUserId && savedStaff) {
      try {
        const list: StaffMember[] = JSON.parse(savedStaff);
        const user = list.find(s => s.id === savedUserId);
        if (user) {
          // Migration: Ensure all users have required permissions
          let updatedPerms = [...user.permissions];
          let changed = false;
          
          if (!updatedPerms.includes('settings')) {
            updatedPerms.push('settings');
            changed = true;
          }
          
          if (user.role === UserRole.ADMIN && !updatedPerms.includes('ledger')) {
            updatedPerms.push('ledger');
            changed = true;
          }
          
          if (changed) {
            return { ...user, permissions: updatedPerms as View[] };
          }
          return user;
        }
        return null;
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

  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    const saved = localStorage.getItem('sk_ledger');
    return saved ? JSON.parse(saved) : [];
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('sk_categories');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [currentView, setCurrentView] = useState<View>('home');

  useEffect(() => {
    if (company) localStorage.setItem('sk_company', JSON.stringify(company));
    localStorage.setItem('sk_staff', JSON.stringify(staffList));
    localStorage.setItem('sk_products', JSON.stringify(products));
    localStorage.setItem('sk_sales', JSON.stringify(sales));
    localStorage.setItem('sk_ledger', JSON.stringify(ledger));
    localStorage.setItem('sk_categories', JSON.stringify(categories));
    
    if (currentUser) {
      localStorage.setItem('sk_current_user_id', currentUser.id);
    } else {
      localStorage.removeItem('sk_current_user_id');
    }
  }, [company, staffList, products, sales, ledger, categories, currentUser]);

  const handleRegister = (name: string, pass: string) => {
    const newCompany = { name, adminPassword: pass, isRegistered: true };
    setCompany(newCompany);
    const adminStaff: StaffMember = {
      id: 'admin',
      name: 'Administrator',
      password: pass,
      role: UserRole.ADMIN,
      permissions: ['inventory', 'sales', 'history', 'analysis', 'staff', 'debtors', 'ledger', 'settings']
    };
    setStaffList([adminStaff]);
    setCurrentUser(adminStaff);
  };

  const handleLogin = (userId: string, pass: string) => {
    const user = staffList.find(s => s.id === userId);
    if (user && user.password === pass) {
      setCurrentUser(user);
      setCurrentView('home');
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('sk_current_user_id');
  };

  const addStaff = (name: string, role: UserRole) => {
    const allViews: View[] = ['inventory', 'sales', 'history', 'analysis', 'staff', 'debtors', 'ledger', 'settings', 'manual_entry'];
    const newStaff: StaffMember = {
      id: Date.now().toString(),
      name,
      password: '1234',
      role,
      permissions: role === UserRole.ADMIN ? allViews : ['sales', 'settings']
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

  const changePassword = (id: string, newPass: string) => {
    setStaffList(prev => {
      const newList = prev.map(s => s.id === id ? { ...s, password: newPass, passwordChanged: true } : s);
      if (currentUser && currentUser.id === id) {
        setCurrentUser({ ...currentUser, password: newPass, passwordChanged: true });
      }
      return newList;
    });
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    setProducts(prev => [...prev, { ...product, id: Date.now().toString() }]);
  };

  const addCategory = (name: string) => {
    const newCategory: Category = {
      id: Date.now().toString(),
      categoryName: name,
      createdAt: new Date().toISOString()
    };
    setCategories(prev => [...prev, newCategory]);
    return newCategory;
  };

  const restockProduct = (id: string, quantity: number, cost: number) => {
    const product = products.find(p => p.id === id);
    if (!product) return;

    setProducts(prev => prev.map(p => p.id === id ? { ...p, quantity: p.quantity + quantity } : p));
    
    addLedgerEntry({
      timestamp: new Date().toISOString(),
      type: 'RESTOCK',
      description: `Restock: ${product.name} (+${quantity})`,
      amount: cost,
      direction: 'OUT'
    });
  };

  const addLedgerEntry = (entry: Omit<LedgerEntry, 'id' | 'runningBalance'>) => {
    setLedger(prev => {
      const lastBalance = prev.length > 0 ? prev[0].runningBalance : 0;
      const amount = entry.direction === 'IN' ? entry.amount : -entry.amount;
      const newEntry: LedgerEntry = {
        ...entry,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        runningBalance: lastBalance + amount
      };
      return [newEntry, ...prev];
    });
  };

  const addManualTransaction = (type: 'MANUAL_INCOME' | 'MANUAL_EXPENSE', description: string, amount: number) => {
    addLedgerEntry({
      timestamp: new Date().toISOString(),
      type,
      description,
      amount,
      direction: type === 'MANUAL_INCOME' ? 'IN' : 'OUT'
    });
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
    
    if (!sale.isManual) {
      setProducts(prev => prev.map(p => {
        const item = sale.items.find(si => si.productId === p.id);
        return item ? { ...p, quantity: Math.max(0, p.quantity - item.quantity) } : p;
      }));
    }

    // Ledger entry for cash paid
    if (sale.amountPaid > 0) {
      addLedgerEntry({
        timestamp: sale.timestamp,
        type: 'SALE',
        description: `Sale: ${sale.items.map(i => i.name).join(', ')}`,
        amount: sale.amountPaid,
        direction: 'IN'
      });
    }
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

    // Add ledger entry
    addLedgerEntry({
      timestamp: new Date().toISOString(),
      type: 'DEBTOR_PAYMENT',
      description: `Payment from ${customerName}`,
      amount: amount,
      direction: 'IN'
    });
  };

  const importData = (data: any) => {
    if (data.inventory) setProducts(data.inventory);
    if (data.sales) setSales(data.sales);
    if (data.ledger) setLedger(data.ledger);
    if (data.staff) setStaffList(data.staff);
    if (data.company) setCompany(data.company);
    alert('Data imported successfully!');
  };

  const exportData = () => {
    return exportToCSV(company, staffList, products, sales, ledger);
  };

  const clearAllData = () => {
    if (confirm('Are you sure you want to clear ALL data? This cannot be undone. Inventory, Sales, and Ledger will be reset.')) {
      setProducts(INITIAL_PRODUCTS);
      setSales([]);
      setLedger([]);
      alert('All data cleared.');
    }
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
    <AppLayout
      currentView={currentView}
      setCurrentView={setCurrentView}
      permissions={currentUser.permissions}
      role={currentUser.role}
      company={company}
      currentUser={currentUser}
      onLogout={logout}
    >
      {currentView === 'home' && (
        <HomeView 
          setCurrentView={setCurrentView} 
          permissions={currentUser.permissions} 
          role={currentUser.role} 
          products={products}
          sales={sales}
          ledger={ledger}
        />
      )}
      {currentView === 'sales' && (
        <SalesView 
          role={currentUser.role} 
          permissions={currentUser.permissions} 
          products={products} 
          categories={categories}
          recordSale={recordSale} 
        />
      )}
      {currentView === 'inventory' && (
        <InventoryView 
          role={currentUser.role} 
          products={products} 
          categories={categories}
          addProduct={addProduct}
          addCategory={addCategory}
          updateProduct={updateProduct}
          deleteProduct={deleteProduct}
          restockProduct={restockProduct}
        />
      )}
      {currentView === 'history' && <HistoryView role={currentUser.role} sales={sales} />}
      {currentView === 'analysis' && (
        <AnalysisView 
          role={currentUser.role} 
          sales={sales} 
          products={products} 
          ledger={ledger}
          addManualTransaction={addManualTransaction}
          companyName={company?.name || 'MyBusiness'} 
        />
      )}
      {currentView === 'ledger' && (
        <LedgerView 
          ledger={ledger} 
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
      {currentView === 'settings' && (
        <SettingsView 
          user={currentUser}
          importData={importData}
          exportData={exportData}
          clearAllData={clearAllData}
          onChangePassword={changePassword}
        />
      )}
    </AppLayout>
  );
};

export default App;
