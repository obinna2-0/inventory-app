
import React, { useState } from 'react';
import { Sale, UserRole } from '../types';

interface DebtorsProps {
  sales: Sale[];
  onRecordPayment: (customerName: string, amount: number) => void;
  role: UserRole;
}

interface GroupedDebt {
  customerName: string;
  phone?: string;
  totalOwed: number;
  totalPaid: number;
  sales: Sale[];
}

const DebtorsView: React.FC<DebtorsProps> = ({ sales, onRecordPayment, role }) => {
  const [selectedCustomer, setSelectedCustomer] = useState<GroupedDebt | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  // Group credit sales by customer
  const groupedDebts = sales.reduce((acc, sale) => {
    if (sale.customerInfo) {
      const name = sale.customerInfo.name;
      if (!acc[name]) {
        acc[name] = {
          customerName: name,
          phone: sale.customerInfo.phone,
          totalOwed: 0,
          totalPaid: 0,
          sales: []
        };
      }
      acc[name].totalOwed += sale.totalAmount;
      acc[name].totalPaid += sale.amountPaid;
      acc[name].sales.push(sale);
    }
    return acc;
  }, {} as Record<string, GroupedDebt>);

  // Fix: Explicitly cast Object.values to GroupedDebt[] to avoid 'unknown' type errors during filtering and mapping
  const debtors = (Object.values(groupedDebts) as GroupedDebt[]).filter(d => d.totalOwed > d.totalPaid);

  const handleRecordPayment = () => {
    const amount = parseFloat(paymentAmount);
    if (selectedCustomer && !isNaN(amount) && amount > 0) {
      onRecordPayment(selectedCustomer.customerName, amount);
      setPaymentAmount('');
      setSelectedCustomer(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Debtors Management</h2>
        <p className="text-sm text-slate-500">Track and collect payments from customers</p>
      </div>

      <div className="space-y-4">
        {debtors.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center">
            <i className="fas fa-check-circle text-emerald-500 text-4xl mb-4"></i>
            <p className="text-slate-500 font-bold">No active debtors. Everyone is paid up!</p>
          </div>
        ) : (
          debtors.map(debtor => (
            <div 
              key={debtor.customerName}
              onClick={() => setSelectedCustomer(debtor)}
              className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm active:scale-95 cursor-pointer hover:border-rose-300 transition-all"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-black text-slate-900">{debtor.customerName}</h3>
                  {debtor.phone && <p className="text-xs text-slate-400 font-bold">{debtor.phone}</p>}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Balance Owed</p>
                  <p className="text-xl font-black text-rose-600">₦{(debtor.totalOwed - debtor.totalPaid).toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase">
                  {debtor.sales.filter(s => s.paymentStatus === 'CREDIT').length} Credit Sales
                </span>
                <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                <span className="text-[10px] font-bold text-emerald-600 uppercase">
                  Already Paid: ₦{debtor.totalPaid.toLocaleString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-slate-900">Manage {selectedCustomer.customerName}</h3>
              <button onClick={() => setSelectedCustomer(null)} className="text-slate-400 hover:text-slate-600"><i className="fas fa-times text-xl"></i></button>
            </div>

            <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl mb-6">
              <p className="text-xs font-black text-rose-500 uppercase mb-1">Total Outstanding Debt</p>
              <p className="text-3xl font-black text-rose-600">₦{(selectedCustomer.totalOwed - selectedCustomer.totalPaid).toLocaleString()}</p>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-3 mb-6">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Transaction History</p>
              {selectedCustomer.sales.map(sale => (
                <div key={sale.id} className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500">{new Date(sale.timestamp).toLocaleDateString()}</p>
                    <p className="text-sm font-bold text-slate-800">₦{sale.totalAmount.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${sale.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {sale.paymentStatus}
                    </span>
                    <p className="text-[9px] font-bold text-slate-400 mt-1">Bal: ₦{(sale.totalAmount - sale.amountPaid).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase mb-2">Record New Payment (₦)</label>
                <input 
                  type="number"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Enter amount customer paid"
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value)}
                />
              </div>
              <button 
                onClick={handleRecordPayment}
                className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all"
              >
                Save Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DebtorsView;
