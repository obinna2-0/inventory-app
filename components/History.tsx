
import React from 'react';
import { Sale, UserRole } from '../types';

interface HistoryProps {
  role: UserRole;
  sales: Sale[];
}

const History: React.FC<HistoryProps> = ({ role, sales }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Sales History</h2>
        <p className="text-sm text-slate-500">All past transactions</p>
      </div>

      <div className="space-y-4">
        {sales.map(sale => (
          <div key={sale.id} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                    {new Date(sale.timestamp).toLocaleDateString()} @ {new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${sale.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {sale.paymentStatus}
                  </span>
                </div>
                <p className="text-lg font-black text-slate-900">₦{sale.totalAmount.toLocaleString()}</p>
                <div className="flex flex-col gap-0.5 mt-1">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Seller: {sale.sellerName}</p>
                  {sale.customerInfo && (
                    <p className="text-[10px] text-rose-500 font-bold uppercase">Customer: {sale.customerInfo.name}</p>
                  )}
                </div>
              </div>
              {role === UserRole.ADMIN && (
                <div className="text-right">
                  <p className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                    +₦{sale.totalProfit.toLocaleString()} profit
                  </p>
                  {sale.paymentStatus === 'CREDIT' && (
                    <p className="text-[9px] font-black text-rose-500 mt-1">
                      Owed: ₦{(sale.totalAmount - sale.amountPaid).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>
            
            <div className="border-t border-slate-50 pt-3 space-y-2">
              {sale.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 bg-slate-100 rounded flex items-center justify-center text-[10px] font-black text-slate-500">{item.quantity}</span>
                    <span className="text-slate-700 font-medium">{item.name}</span>
                  </div>
                  <span className="text-slate-400 font-bold">₦{(item.sellingPrice * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default History;
