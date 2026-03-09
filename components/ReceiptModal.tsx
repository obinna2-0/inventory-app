
import React from 'react';
import { Sale } from '../types';

interface ReceiptModalProps {
  sale: Sale;
  onClose: () => void;
}

const ReceiptModal: React.FC<ReceiptModalProps> = ({ sale, onClose }) => {
  const businessName = "StockPilot POS";
  const date = new Date(sale.timestamp).toLocaleDateString();
  const time = new Date(sale.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[150] flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col my-8">
        <div className="p-8 bg-slate-50 border-b border-slate-100 flex-1 print:p-0 print:bg-white">
          <div id="receipt-content" className="bg-white p-6 border border-slate-200 rounded-xl shadow-sm font-mono text-sm print:border-none print:shadow-none">
            <div className="text-center mb-6">
              <h2 className="text-xl font-black uppercase tracking-tighter">{businessName}</h2>
              <p className="text-[10px] text-slate-400 mt-1">OFFICIAL SALES RECEIPT</p>
            </div>

            <div className="space-y-1 mb-6 text-[12px] border-b border-dashed border-slate-200 pb-4">
              <div className="flex justify-between">
                <span>Date:</span>
                <span className="font-bold">{date}</span>
              </div>
              <div className="flex justify-between">
                <span>Time:</span>
                <span className="font-bold">{time}</span>
              </div>
              <div className="flex justify-between">
                <span>Staff:</span>
                <span className="font-bold">{sale.sellerName || 'Admin'}</span>
              </div>
              <div className="flex justify-between">
                <span>Receipt ID:</span>
                <span className="font-bold">#{sale.id.slice(-6).toUpperCase()}</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {sale.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <p className="font-bold">{item.name}</p>
                    <p className="text-[10px] text-slate-400">{item.quantity} x ₦{item.sellingPrice.toLocaleString()}</p>
                  </div>
                  <span className="font-bold">₦{(item.quantity * item.sellingPrice).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-slate-200 pt-4 space-y-2">
              <div className="flex justify-between text-base font-black">
                <span>TOTAL:</span>
                <span>₦{sale.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[12px]">
                <span>Amount Paid:</span>
                <span>₦{sale.amountPaid.toLocaleString()}</span>
              </div>
              {sale.totalAmount - sale.amountPaid > 0 && (
                <div className="flex justify-between text-[12px] text-rose-600 font-bold">
                  <span>Balance Due:</span>
                  <span>₦{(sale.totalAmount - sale.amountPaid).toLocaleString()}</span>
                </div>
              )}
            </div>

            <div className="mt-8 text-center text-[10px] text-slate-400 italic">
              <p>Thank you for your patronage!</p>
              <p>Please keep this receipt for your records.</p>
            </div>
          </div>
        </div>

        <div className="p-6 bg-white border-t border-slate-100 flex flex-col gap-2 print:hidden">
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={handlePrint}
              className="bg-slate-900 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
            >
              <i className="fas fa-print"></i> Print
            </button>
            <button 
              onClick={handleDownloadPDF}
              className="bg-indigo-600 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all"
            >
              <i className="fas fa-file-pdf"></i> PDF
            </button>
          </div>
          <button 
            onClick={onClose}
            className="w-full bg-slate-100 text-slate-500 py-3 rounded-xl font-bold text-sm hover:bg-slate-200 transition-all"
          >
            Close
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #receipt-content, #receipt-content * {
            visibility: visible;
          }
          #receipt-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
          }
        }
      `}} />
    </div>
  );
};

export default ReceiptModal;
