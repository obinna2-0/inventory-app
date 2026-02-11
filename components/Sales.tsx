
import React, { useState } from 'react';
import { Product, Sale, SaleItem, PaymentStatus, UserRole, PaymentEvent } from '../types';

interface SalesProps {
  products: Product[];
  recordSale: (sale: Sale) => void;
  role: UserRole;
}

const Sales: React.FC<SalesProps> = ({ products, recordSale, role }) => {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [showReview, setShowReview] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  
  const [paymentType, setPaymentType] = useState<PaymentStatus>('PAID');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');

  const [manualDesc, setManualDesc] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualCost, setManualCost] = useState('');
  const [manualDate, setManualDate] = useState(new Date().toISOString().split('T')[0]);
  const [manualTime, setManualTime] = useState(new Date().toTimeString().slice(0, 5));

  const cartItemsCount = (Object.values(cart) as number[]).reduce((sum, q) => sum + q, 0);
  
  const addToCart = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product || product.quantity <= (cart[productId] || 0)) return;
    setCart(prev => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const newCart = { ...prev };
      const currentQty = (newCart[productId] as number) || 0;
      if (currentQty > 1) newCart[productId] = currentQty - 1;
      else delete newCart[productId];
      return newCart;
    });
  };

  const clearCart = () => {
    setCart({});
    setPaymentType('PAID');
    setCustName('');
    setCustPhone('');
  };

  const cartTotal = (Object.entries(cart) as [string, number][]).reduce((sum, [id, qty]) => {
    const p = products.find(prod => prod.id === id);
    return sum + (p ? p.sellingPrice * qty : 0);
  }, 0);

  const handleFinalConfirm = () => {
    if (paymentType === 'CREDIT' && !custName.trim()) {
      alert("Customer name is required for credit sales.");
      return;
    }

    const saleItems: SaleItem[] = (Object.entries(cart) as [string, number][]).map(([id, qty]) => {
      const p = products.find(prod => prod.id === id)!;
      return {
        productId: id,
        name: p.name,
        quantity: qty,
        sellingPrice: p.sellingPrice,
        costPrice: p.costPrice
      };
    });

    const totalProfit = saleItems.reduce((acc, item) => acc + (item.quantity * (item.sellingPrice - item.costPrice)), 0);
    const now = new Date().toISOString();
    
    // In this business model, "Credit" implies 0 initial payment unless we want to add a "Down Payment" field later.
    // For now, PAID = full amount, CREDIT = 0 amount.
    const initialPayment: PaymentEvent[] = paymentType === 'PAID' ? [{
      id: `init-${Date.now()}`,
      amount: cartTotal,
      timestamp: now
    }] : [];

    const sale: Sale = {
      id: Date.now().toString(),
      timestamp: now,
      items: saleItems,
      totalAmount: cartTotal,
      totalProfit: totalProfit,
      sellerName: '',
      paymentStatus: paymentType,
      customerInfo: custName.trim() ? { name: custName, phone: custPhone } : undefined,
      amountPaid: paymentType === 'PAID' ? cartTotal : 0,
      payments: initialPayment
    };

    recordSale(sale);
    clearCart();
    setShowReview(false);
  };

  const handleManualSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(manualAmount);
    const cost = parseFloat(manualCost) || 0;
    if (isNaN(amount) || !manualDesc.trim()) return;

    const timestamp = new Date(`${manualDate}T${manualTime}`).toISOString();

    const sale: Sale = {
      id: `manual-${Date.now()}`,
      timestamp,
      isManual: true,
      items: [{
        productId: 'manual',
        name: manualDesc,
        quantity: 1,
        sellingPrice: amount,
        costPrice: cost
      }],
      totalAmount: amount,
      totalProfit: amount - cost,
      sellerName: '',
      paymentStatus: 'PAID',
      amountPaid: amount,
      payments: [{
        id: `manual-p-${Date.now()}`,
        amount: amount,
        timestamp: timestamp
      }]
    };

    recordSale(sale);
    setShowManualForm(false);
    setManualDesc('');
    setManualAmount('');
    setManualCost('');
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">New Sale</h2>
          <p className="text-sm text-slate-500">Scan or select items</p>
        </div>
        {role === UserRole.ADMIN && (
          <button 
            onClick={() => setShowManualForm(true)}
            className="text-xs font-black bg-slate-800 text-white px-3 py-2 rounded-xl flex items-center gap-2 hover:bg-slate-700 transition-colors shadow-sm"
          >
            <i className="fas fa-keyboard"></i> Manual Entry
          </button>
        )}
      </div>

      <div className="relative">
        <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
        <input 
          type="text"
          placeholder="Search items..."
          className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm text-slate-900 font-semibold"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-3">
        {filteredProducts.map(p => {
          const inCart = (cart[p.id] as number) || 0;
          const isOut = p.quantity <= inCart;
          return (
            <div 
              key={p.id} 
              onClick={() => !isOut && addToCart(p.id)}
              className={`bg-white border border-slate-200 rounded-2xl p-4 flex justify-between items-center transition-all active:scale-95 cursor-pointer shadow-sm ${isOut ? 'opacity-50 grayscale' : 'hover:border-indigo-300'}`}
            >
              <div className="flex-1">
                <h3 className="font-bold text-slate-900">{p.name}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-indigo-600 font-black">₦{p.sellingPrice.toLocaleString()}</span>
                  <span className={`text-[10px] uppercase font-bold ${p.quantity <= p.lowStockAlertLevel ? 'text-rose-500' : 'text-slate-400'}`}>Stock: {p.quantity}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {inCart > 0 && (
                  <>
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeFromCart(p.id); }}
                      className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-200"
                    >
                      <i className="fas fa-minus"></i>
                    </button>
                    <span className="font-black text-lg w-4 text-center">{inCart}</span>
                  </>
                )}
                <button 
                  disabled={isOut}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${isOut ? 'bg-slate-300' : 'bg-indigo-600 shadow-md'}`}
                >
                  <i className="fas fa-plus"></i>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {cartItemsCount > 0 && (
        <div className="fixed bottom-24 left-4 right-4 animate-in slide-in-from-bottom duration-500 z-40">
          <div className="max-w-4xl mx-auto bg-slate-900 text-white rounded-3xl p-5 shadow-2xl border border-slate-700 flex justify-between items-center gap-4">
            <div>
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-0.5">{cartItemsCount} Items</p>
              <p className="text-2xl font-black">₦{cartTotal.toLocaleString()}</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={clearCart}
                className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-700 hover:bg-slate-700"
              >
                <i className="fas fa-trash"></i>
              </button>
              <button 
                onClick={() => setShowReview(true)}
                className="bg-indigo-500 text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-2"
              >
                Checkout <i className="fas fa-chevron-right text-xs"></i>
              </button>
            </div>
          </div>
        </div>
      )}

      {showReview && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4 text-slate-900">Final Review</h3>
            
            <div className="space-y-3 mb-6">
              {(Object.entries(cart) as [string, number][]).map(([id, qty]) => {
                const p = products.find(prod => prod.id === id)!;
                return (
                  <div key={id} className="flex justify-between items-center text-sm">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center font-black text-indigo-600">{qty}</span>
                      <span className="text-slate-700 font-bold">{p.name}</span>
                    </div>
                    <span className="font-bold">₦{(p.sellingPrice * qty).toLocaleString()}</span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-4 mb-6">
              <div className="flex justify-between items-center mb-6">
                <span className="text-slate-400 font-bold uppercase text-xs">Total Amount</span>
                <span className="text-2xl font-black text-slate-900">₦{cartTotal.toLocaleString()}</span>
              </div>

              <div className="space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer Details (Optional)</p>
                <div className="grid grid-cols-1 gap-3">
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Customer Name"
                    value={custName}
                    onChange={e => setCustName(e.target.value)}
                  />
                  <input 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Phone Number"
                    value={custPhone}
                    onChange={e => setCustPhone(e.target.value)}
                  />
                </div>

                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">Payment Method</p>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => setPaymentType('PAID')}
                    className={`py-3 rounded-xl font-bold text-sm border transition-all ${paymentType === 'PAID' ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                  >
                    Paid in Full
                  </button>
                  <button 
                    onClick={() => setPaymentType('CREDIT')}
                    className={`py-3 rounded-xl font-bold text-sm border transition-all ${paymentType === 'CREDIT' ? 'bg-rose-600 border-rose-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                  >
                    On Credit
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button 
                onClick={handleFinalConfirm}
                className={`w-full text-white py-4 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all ${paymentType === 'PAID' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'}`}
              >
                {paymentType === 'PAID' ? 'Confirm Sale' : 'Add to Debtors'}
              </button>
              <button 
                onClick={() => setShowReview(false)}
                className="w-full bg-slate-100 text-slate-500 py-3 rounded-2xl font-bold text-sm"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      )}

      {showManualForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
            <h3 className="text-xl font-bold mb-6 text-slate-900">Manual Entry</h3>
            <form onSubmit={handleManualSaleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Description</label>
                <input 
                  required
                  placeholder="e.g. Special repair service"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:ring-2 focus:ring-slate-900 outline-none"
                  value={manualDesc}
                  onChange={e => setManualDesc(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Sale Amount (₦)</label>
                  <input 
                    required
                    type="number"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:ring-2 focus:ring-slate-900 outline-none"
                    value={manualAmount}
                    onChange={e => setManualAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Cost (Optional ₦)</label>
                  <input 
                    type="number"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:ring-2 focus:ring-slate-900 outline-none"
                    value={manualCost}
                    onChange={e => setManualCost(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Date</label>
                  <input 
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:ring-2 focus:ring-slate-900 outline-none"
                    value={manualDate}
                    onChange={e => setManualDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase mb-1">Time</label>
                  <input 
                    type="time"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 font-bold focus:ring-2 focus:ring-slate-900 outline-none"
                    value={manualTime}
                    onChange={e => setManualTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="pt-4 flex flex-col gap-2">
                <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg shadow-lg active:scale-95 transition-all">
                  Record Transaction
                </button>
                <button type="button" onClick={() => setShowManualForm(false)} className="w-full bg-slate-100 text-slate-500 py-3 rounded-2xl font-bold text-sm">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
