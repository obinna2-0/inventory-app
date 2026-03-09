
import React, { useState } from 'react';
import { Sale, UserRole } from '../types';
import { downloadCSV } from '../src/utils/csv';
import ReceiptModal from './ReceiptModal';

interface HistoryProps {
  role: UserRole;
  sales: Sale[];
}

const History: React.FC<HistoryProps> = ({ role, sales }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewingReceiptSale, setViewingReceiptSale] = useState<Sale | null>(null);

  // Flat list of payment events that happened on the selected date
  const paymentEntries = sales.flatMap(sale => 
    sale.payments
      .filter(p => p.timestamp.split('T')[0] === selectedDate)
      .map(p => ({ sale, payment: p }))
  );

  const exportSalesToCSV = () => {
    const headers = ['Date', 'Time', 'Items Sold', 'Quantity', 'Total Amount', 'Customer Details', 'Payment Status', 'Seller'];
    const rows = sales.map(sale => {
      const date = new Date(sale.timestamp);
      return [
        date.toLocaleDateString(),
        date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sale.items.map(i => i.name).join('; '),
        sale.items.reduce((sum, i) => sum + i.quantity, 0).toString(),
        sale.totalAmount.toString(),
        sale.customerInfo ? `${sale.customerInfo.name} (${sale.customerInfo.phone || 'N/A'})` : 'N/A',
        sale.paymentStatus,
        sale.sellerName || 'System'
      ];
    });
    downloadCSV(`sales_export_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-800">Cash Flow History</h2>
            <button 
              onClick={exportSalesToCSV}
              className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border border-emerald-100 hover:bg-emerald-100 transition-all flex items-center gap-2"
            >
              <i className="fas fa-file-csv"></i> Export Sales to CSV
            </button>
          </div>
          <p className="text-sm text-slate-500">Payments received on this day</p>
        </div>
        <div className="relative">
          <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Select Day</label>
          <input 
            type="date"
            className="bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        {paymentEntries.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-slate-400 italic">
            No cash received on this day.
          </div>
        ) : (
          paymentEntries.map(({ sale, payment }) => {
            const isPartial = payment.amount < sale.totalAmount;
            const isDebtPay = sale.paymentStatus === 'PAID' && payment.timestamp !== sale.timestamp;
            const isDebtPartial = sale.paymentStatus === 'CREDIT' || isDebtPay;

            return (
              <div key={payment.id} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-indigo-50 px-3 py-1 rounded-bl-xl text-[8px] font-black uppercase text-indigo-500 tracking-tighter">
                  {isDebtPartial ? 'Debt Payment' : 'Full Payment'}
                </div>
                
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                        {new Date(payment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {sale.isManual && <span className="text-[8px] bg-slate-100 px-1.5 rounded uppercase font-black text-slate-400">Manual</span>}
                    </div>
                    <p className="text-lg font-black text-slate-900">₦{payment.amount.toLocaleString()}</p>
                    {isPartial && (
                      <p className="text-[10px] text-slate-400 font-bold">of ₦{sale.totalAmount.toLocaleString()} total</p>
                    )}
                    <div className="flex flex-col gap-0.5 mt-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Seller: {sale.sellerName || 'System'}</p>
                      {sale.customerInfo && (
                        <p className="text-[10px] text-indigo-500 font-bold uppercase">
                          Customer: {sale.customerInfo.name}
                        </p>
                      )}
                    </div>
                  </div>
                  {role === UserRole.ADMIN && (
                    <div className="text-right">
                      <p className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                        +₦{((payment.amount / sale.totalAmount) * sale.totalProfit).toLocaleString(undefined, {maximumFractionDigits: 0})} profit
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="border-t border-slate-50 pt-3 space-y-2">
                  <p className="text-[9px] font-black text-slate-300 uppercase mb-1">Items in this Sale</p>
                  {sale.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-700 font-medium">{item.name}</span>
                        <span className="text-[10px] text-slate-400">x{item.quantity}</span>
                      </div>
                      <span className="text-slate-400 font-bold">₦{item.sellingPrice.toLocaleString()}</span>
                    </div>
                  ))}
                  
                  <div className="pt-2 flex justify-end">
                    <button 
                      onClick={() => setViewingReceiptSale(sale)}
                      className="text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-all flex items-center gap-2"
                    >
                      <i className="fas fa-file-invoice"></i> View Receipt
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {viewingReceiptSale && (
        <ReceiptModal 
          sale={viewingReceiptSale} 
          onClose={() => setViewingReceiptSale(null)} 
        />
      )}
    </div>
  );
};

export default History;
