
import React, { useState } from 'react';
import { UserRole, Product, Category } from '../types';
import { downloadCSV } from '../src/utils/csv';

interface InventoryProps {
  role: UserRole;
  products: Product[];
  categories: Category[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  addCategory: (name: string) => Category;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  restockProduct: (id: string, quantity: number, cost: number) => void;
}

const Inventory: React.FC<InventoryProps> = ({ role, products, categories, addProduct, addCategory, updateProduct, deleteProduct, restockProduct }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [restockId, setRestockId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const isAdmin = role === UserRole.ADMIN;

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(p => p.categoryId === selectedCategory);

  const totalValue = filteredProducts.reduce((acc, p) => acc + (p.quantity * p.costPrice), 0);
  const totalPotentialSales = filteredProducts.reduce((acc, p) => acc + (p.quantity * p.sellingPrice), 0);

  const exportInventoryToCSV = () => {
    const headers = ['Product Name', 'Category', 'Quantity', 'Cost Price', 'Selling Price', 'Low Stock Level', 'Total Value (Cost)', 'Total Value (Selling)'];
    const rows = products.map(p => {
      const cat = categories.find(c => c.id === p.categoryId);
      return [
        p.name,
        cat?.categoryName || 'Uncategorized',
        p.quantity.toString(),
        p.costPrice.toString(),
        p.sellingPrice.toString(),
        p.lowStockAlertLevel.toString(),
        (p.quantity * p.costPrice).toString(),
        (p.quantity * p.sellingPrice).toString()
      ];
    });
    downloadCSV(`inventory_export_${new Date().toISOString().split('T')[0]}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-800">Inventory</h2>
            <button 
              onClick={exportInventoryToCSV}
              className="bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border border-emerald-100 hover:bg-emerald-100 transition-all flex items-center gap-2"
            >
              <i className="fas fa-file-csv"></i> Export Inventory to CSV
            </button>
          </div>
          <p className="text-sm text-slate-500">Manage products and stock</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold shadow-sm hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2"
          >
            <i className="fas fa-plus"></i> New
          </button>
        )}
      </div>

      {isAdmin && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl">
            <p className="text-xs font-bold text-indigo-600 uppercase mb-1">Stock Value</p>
            <p className="text-xl font-black text-indigo-900">₦{totalValue.toLocaleString()}</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl">
            <p className="text-xs font-bold text-emerald-600 uppercase mb-1">Potential</p>
            <p className="text-xl font-black text-emerald-900">₦{totalPotentialSales.toLocaleString()}</p>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
        <i className="fas fa-filter text-slate-400 text-sm"></i>
        <select 
          className="flex-1 bg-transparent outline-none text-sm font-bold text-slate-700"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filteredProducts.map(product => {
          const isLowStock = product.quantity <= product.lowStockAlertLevel;
          const category = categories.find(c => c.id === product.categoryId);
          
          return (
            <div key={product.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm relative transition-all hover:shadow-md">
              {isLowStock && (
                <span className="absolute -top-2 -right-1 bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md uppercase z-10 animate-pulse">
                  Low Stock
                </span>
              )}
              
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-lg">{product.name}</h3>
                    {category && (
                      <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-2 py-0.5 rounded-lg uppercase border border-indigo-100">
                        {category.categoryName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-sm font-bold px-2 py-0.5 rounded-lg ${isLowStock ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                      {product.quantity} in stock
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Alert at: {product.lowStockAlertLevel}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-slate-900">₦{product.sellingPrice.toLocaleString()}</p>
                  {isAdmin && (
                    <p className="text-xs font-bold text-emerald-600">
                      +₦{(product.sellingPrice - product.costPrice).toLocaleString()} profit
                    </p>
                  )}
                </div>
              </div>

              {isAdmin && (
                <div className="flex gap-2 border-t border-slate-100 pt-3 mt-1">
                  <button 
                    onClick={() => setEditingId(product.id)}
                    className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-200"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => setRestockId(product.id)}
                    className="flex-1 bg-indigo-50 text-indigo-700 py-2 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-indigo-100"
                  >
                    Restock
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {isAdding && (
        <ProductForm 
          title="Add New Product"
          categories={categories}
          addCategory={addCategory}
          onSubmit={(data: Omit<Product, 'id'>) => { addProduct(data); setIsAdding(false); }}
          onCancel={() => setIsAdding(false)}
        />
      )}

      {editingId && (
        <ProductForm 
          title="Edit Product"
          categories={categories}
          addCategory={addCategory}
          initialData={products.find(p => p.id === editingId)}
          onSubmit={(data: Omit<Product, 'id'>) => { updateProduct(editingId, data); setEditingId(null); }}
          onDelete={() => { if (confirm('Delete this product?')) { deleteProduct(editingId); setEditingId(null); } }}
          onCancel={() => setEditingId(null)}
        />
      )}

      {restockId && (
        <RestockModal 
          product={products.find(p => p.id === restockId)!}
          onSubmit={(qty: number, cost: number) => {
            restockProduct(restockId, qty, cost);
            setRestockId(null);
          }}
          onCancel={() => setRestockId(null)}
        />
      )}
    </div>
  );
};

const RestockModal = ({ product, onSubmit, onCancel }: any) => {
  const [qty, setQty] = useState('10');
  const [cost, setCost] = useState((10 * product.costPrice).toString());

  // Update cost when qty changes
  const handleQtyChange = (val: string) => {
    setQty(val);
    const n = parseInt(val);
    if (!isNaN(n)) {
      setCost((n * product.costPrice).toString());
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl">
        <h3 className="text-xl font-bold mb-2 text-slate-900">Restock Product</h3>
        <p className="text-sm text-slate-500 mb-6">{product.name}</p>
        
        <form onSubmit={e => { e.preventDefault(); onSubmit(parseInt(qty), parseFloat(cost)); }} className="space-y-4">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-1">Quantity to Add</label>
            <input 
              required 
              type="number"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
              value={qty} 
              onChange={e => handleQtyChange(e.target.value)} 
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-1">Total Cost (₦)</label>
            <input 
              required 
              type="number"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
              value={cost} 
              onChange={e => setCost(e.target.value)} 
            />
            <p className="text-[10px] text-slate-400 mt-1 font-medium italic">Default cost based on current unit cost: ₦{product.costPrice.toLocaleString()}</p>
          </div>
          
          <div className="pt-4 flex flex-col gap-2">
            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">Confirm Restock</button>
            <button type="button" onClick={onCancel} className="w-full bg-slate-100 text-slate-500 py-3 rounded-2xl font-bold text-sm">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ProductForm = ({ title, initialData, categories, addCategory, onSubmit, onCancel, onDelete }: any) => {
  const [name, setName] = useState(initialData?.name || '');
  const [quantity, setQuantity] = useState(initialData?.quantity?.toString() || '0');
  const [costPrice, setCostPrice] = useState(initialData?.costPrice?.toString() || '0');
  const [sellingPrice, setSellingPrice] = useState(initialData?.sellingPrice?.toString() || '0');
  const [lowStockAlertLevel, setLowStockAlertLevel] = useState(initialData?.lowStockAlertLevel?.toString() || '5');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || '');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleCreateCategory = () => {
    if (!newCategoryName.trim()) return;
    const newCat = addCategory(newCategoryName.trim());
    setCategoryId(newCat.id);
    setIsCreatingCategory(false);
    setNewCategoryName('');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[95vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-6 text-slate-900">{title}</h3>
        <form onSubmit={e => { e.preventDefault(); onSubmit({ 
          name, 
          quantity: parseInt(quantity), 
          costPrice: parseFloat(costPrice), 
          sellingPrice: parseFloat(sellingPrice),
          lowStockAlertLevel: parseInt(lowStockAlertLevel),
          categoryId: categoryId || undefined
        }); }} className="space-y-4">
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-1">Product Name</label>
            <input 
              required 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
              value={name} 
              onChange={e => setName(e.target.value)} 
            />
          </div>

          <div>
            <label className="block text-xs font-black text-slate-400 uppercase mb-1">Category</label>
            {!isCreatingCategory ? (
              <div className="flex gap-2">
                <select 
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.categoryName}</option>
                  ))}
                </select>
                <button 
                  type="button"
                  onClick={() => setIsCreatingCategory(true)}
                  className="bg-indigo-50 text-indigo-600 px-4 rounded-xl font-bold hover:bg-indigo-100 transition-colors"
                >
                  New
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input 
                  autoFocus
                  placeholder="Category Name"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                />
                <button 
                  type="button"
                  onClick={handleCreateCategory}
                  className="bg-emerald-600 text-white px-4 rounded-xl font-bold hover:bg-emerald-700 transition-colors"
                >
                  Add
                </button>
                <button 
                  type="button"
                  onClick={() => setIsCreatingCategory(false)}
                  className="bg-slate-100 text-slate-500 px-4 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Stock Quantity</label>
              <input 
                required 
                type="number" 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
                value={quantity} 
                onChange={e => setQuantity(e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Low Stock Alert Level</label>
              <input 
                required 
                type="number" 
                className="w-full bg-rose-50 border border-rose-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-rose-500 outline-none text-rose-900 font-bold" 
                value={lowStockAlertLevel} 
                onChange={e => setLowStockAlertLevel(e.target.value)} 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Cost Price (₦)</label>
              <input 
                required 
                type="number" 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
                value={costPrice} 
                onChange={e => setCostPrice(e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-400 uppercase mb-1">Selling Price (₦)</label>
              <input 
                required 
                type="number" 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-900 font-semibold" 
                value={sellingPrice} 
                onChange={e => setSellingPrice(e.target.value)} 
              />
            </div>
          </div>
          <div className="pt-4 flex flex-col gap-2">
            <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">Save Product</button>
            {onDelete && <button type="button" onClick={onDelete} className="w-full bg-rose-50 text-rose-600 py-3 rounded-2xl font-bold text-sm hover:bg-rose-100 transition-colors">Delete Product</button>}
            <button type="button" onClick={onCancel} className="w-full bg-slate-100 text-slate-500 py-3 rounded-2xl font-bold text-sm">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Inventory;
