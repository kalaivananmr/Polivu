
import React, { useState, useEffect, useMemo } from 'react';
import { Category, Product, CartItem, OrderStatus } from './types';
import { PRODUCTS as INITIAL_PRODUCTS } from './constants';
import { getCleaningTip } from './services/geminiService';

// --- Local Storage Helper ---
const STORAGE_KEY = 'polivu_eco_products';

const getStoredProducts = (): Product[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : INITIAL_PRODUCTS;
};

const saveProductsToStorage = (products: Product[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
};

// --- Helper Components ---

const Header = ({ 
  cartCount, 
  onNavigate, 
  onOpenCart,
  isAdmin
}: { 
  cartCount: number; 
  onNavigate: (page: string) => void;
  onOpenCart: () => void;
  isAdmin: boolean;
}) => (
  <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div 
        className="flex items-center gap-2 cursor-pointer" 
        onClick={() => onNavigate('home')}
      >
        <span className="text-2xl font-brand text-emerald-800">Polivu<span className="text-stone-400 text-xs ml-1 align-top italic">ECO</span></span>
      </div>
      
      <nav className="hidden md:flex items-center gap-8 font-medium text-stone-600">
        <button onClick={() => onNavigate('home')} className="hover:text-emerald-700 transition-colors">Home</button>
        <button onClick={() => onNavigate('shop')} className="hover:text-emerald-700 transition-colors">Shop</button>
        <button onClick={() => onNavigate('track')} className="hover:text-emerald-700 transition-colors">Track Order</button>
        <button onClick={() => onNavigate('account')} className="hover:text-emerald-700 transition-colors flex items-center gap-2">
          {isAdmin && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>}
          {isAdmin ? 'Admin Dashboard' : 'My Account'}
        </button>
      </nav>

      <div className="flex items-center gap-4">
        {!isAdmin && (
          <button 
            onClick={onOpenCart}
            className="relative p-2 hover:bg-stone-100 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  </header>
);

const ProductCard: React.FC<{ 
  product: Product; 
  onAddToCart: (p: Product) => void; 
}> = ({ 
  product, 
  onAddToCart
}) => (
  <div className="group bg-white rounded-2xl border border-stone-200 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col h-full">
    <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
      <img 
        src={product.image} 
        alt={product.name} 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-emerald-800 border border-emerald-100">
        {product.category}
      </div>
    </div>
    <div className="p-5 flex flex-col flex-grow">
      <h3 className="font-bold text-lg text-stone-800 mb-1 group-hover:text-emerald-700 transition-colors">{product.name}</h3>
      <p className="text-sm text-stone-500 line-clamp-2 mb-4 leading-relaxed">{product.description}</p>
      <div className="flex items-center justify-between mt-auto">
        <div className="flex flex-col">
          <span className="text-xl font-bold text-stone-900">₹{product.price}</span>
          <a href={product.amazonUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-orange-600 font-bold hover:underline">View on Amazon</a>
        </div>
        <button 
          onClick={() => onAddToCart(product)}
          className="bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
        >
          Add to Cart
        </button>
      </div>
    </div>
  </div>
);

// --- Admin Section Components ---

const ProductForm = ({ 
  initialData, 
  onSubmit, 
  onCancel 
}: { 
  initialData?: Product; 
  onSubmit: (p: Product) => void; 
  onCancel: () => void;
}) => {
  const [formData, setFormData] = useState<Partial<Product>>(initialData || {
    category: Category.HOUSEHOLD,
    image: 'https://images.unsplash.com/photo-1584622781564-1d9876a13d00?auto=format&fit=crop&q=80&w=800',
    amazonUrl: 'https://amazon.com',
    features: ['Eco-friendly']
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;
    
    onSubmit({
      ...formData as Product,
      id: initialData?.id || `custom-${Date.now()}`,
      price: Number(formData.price),
    });
  };

  return (
    <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xl animate-fade-in">
      <h3 className="text-2xl font-bold text-stone-800 mb-6">{initialData ? 'Edit Product' : 'Add New Product'}</h3>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Product Name</label>
              <input 
                type="text" 
                required
                className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-emerald-500/20" 
                value={formData.name || ''} 
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Category</label>
              <select 
                className="w-full p-3 border rounded-xl"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value as Category})}
              >
                {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Price (₹)</label>
              <input 
                type="number" 
                required
                className="w-full p-3 border rounded-xl" 
                value={formData.price || ''}
                onChange={e => setFormData({...formData, price: Number(e.target.value)})}
              />
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Image URL</label>
              <input 
                type="text" 
                required
                className="w-full p-3 border rounded-xl" 
                value={formData.image || ''}
                onChange={e => setFormData({...formData, image: e.target.value})}
              />
              <div className="mt-2 text-[10px] text-stone-400">Use any image URL. Unsplash URLs work great!</div>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-400 uppercase mb-1">Description</label>
              <textarea 
                className="w-full p-3 border rounded-xl h-24"
                value={formData.description || ''}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </div>
        </div>
        <div className="flex gap-4 pt-4 border-t border-stone-100">
          <button type="submit" className="flex-1 bg-emerald-700 text-white py-3 rounded-xl font-bold hover:bg-emerald-800 transition-colors">
            {initialData ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={onCancel} className="flex-1 bg-stone-100 text-stone-600 py-3 rounded-xl font-bold hover:bg-stone-200 transition-colors">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

// --- Cart Component ---

// Added the missing CartDrawer component
const CartDrawer = ({ 
  isOpen, 
  items, 
  onClose, 
  onRemove, 
  onUpdateQty, 
  onCheckout 
}: { 
  isOpen: boolean; 
  items: CartItem[]; 
  onClose: () => void; 
  onRemove: (id: string) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onCheckout: () => void;
}) => {
  if (!isOpen) return null;

  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden">
      <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl animate-slide-in flex flex-col">
        <div className="p-6 border-b border-stone-100 flex items-center justify-between">
          <h2 className="text-2xl font-brand text-stone-800">Your Cart</h2>
          <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-4 text-stone-300">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <p className="text-stone-500">Your cart is empty.</p>
              <button onClick={onClose} className="text-emerald-700 font-bold mt-4 hover:underline">Continue Shopping</button>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="flex gap-4">
                <img src={item.image} className="w-20 h-20 rounded-xl object-cover bg-stone-100" alt={item.name} />
                <div className="flex-grow">
                  <h4 className="font-bold text-stone-800">{item.name}</h4>
                  <p className="text-emerald-700 font-bold text-sm">₹{item.price}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center border border-stone-200 rounded-lg">
                      <button onClick={() => onUpdateQty(item.id, -1)} className="px-2 py-1 hover:bg-stone-50 transition-colors border-r border-stone-200">-</button>
                      <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                      <button onClick={() => onUpdateQty(item.id, 1)} className="px-2 py-1 hover:bg-stone-50 transition-colors border-l border-stone-200">+</button>
                    </div>
                    <button onClick={() => onRemove(item.id)} className="text-xs text-stone-400 hover:text-red-500 font-bold uppercase tracking-wider">Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-stone-100 bg-stone-50 space-y-4">
            <div className="flex justify-between items-center text-lg font-bold text-stone-800">
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>
            <p className="text-xs text-stone-400">Shipping and taxes calculated at checkout.</p>
            <button 
              onClick={onCheckout}
              className="w-full bg-emerald-700 text-white py-4 rounded-2xl font-bold text-lg hover:bg-emerald-800 transition-all shadow-lg shadow-emerald-100"
            >
              Checkout Now
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Auth / Admin State
  const [isAdmin, setIsAdmin] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Load products on mount
  useEffect(() => {
    setProducts(getStoredProducts());
  }, []);

  // Sync products to storage whenever they change
  useEffect(() => {
    if (products.length > 0) {
      saveProductsToStorage(products);
    }
  }, [products]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple mock login: "admin@polivu.com" / "admin"
    if (loginForm.email === 'admin@polivu.com' && loginForm.password === 'admin') {
      setIsAdmin(true);
      setCurrentPage('account');
    } else {
      alert("Invalid credentials. Try admin@polivu.com / admin");
    }
  };

  const handleSaveProduct = (p: Product) => {
    if (editingProduct) {
      setProducts(prev => prev.map(item => item.id === p.id ? p : item));
      setEditingProduct(null);
    } else {
      setProducts(prev => [p, ...prev]);
      setShowAddForm(false);
    }
    alert(`Product ${editingProduct ? 'updated' : 'added'} successfully!`);
  };

  const deleteProduct = (id: string) => {
    if (confirm("Are you sure you want to permanently remove this product from inventory?")) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Header 
        cartCount={cart.reduce((sum, i) => sum + i.quantity, 0)} 
        onNavigate={setCurrentPage}
        onOpenCart={() => setIsCartOpen(true)}
        isAdmin={isAdmin}
      />

      <main className="flex-grow">
        {currentPage === 'home' && (
           <div className="max-w-7xl mx-auto py-20 px-4">
              <div className="text-center mb-16">
                <h1 className="text-7xl md:text-8xl font-brand text-emerald-900 mb-6 leading-tight">Polivu ECO</h1>
                <p className="text-xl text-stone-600 max-w-2xl mx-auto leading-relaxed">
                  Innovative, biodegradable cleaning solutions, specialized repellents, and high-performance agricultural boosters.
                </p>
                <div className="flex justify-center gap-4 mt-12">
                  <button 
                    onClick={() => setCurrentPage('shop')}
                    className="bg-emerald-700 text-white px-10 py-5 rounded-full font-bold text-lg hover:bg-emerald-800 transition-all shadow-xl shadow-emerald-100"
                  >
                    Browse Catalog
                  </button>
                  <button 
                    onClick={() => setCurrentPage('track')}
                    className="bg-white text-stone-700 border border-stone-200 px-10 py-5 rounded-full font-bold text-lg hover:bg-stone-50 transition-all"
                  >
                    Track Package
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                 <div className="group bg-white p-10 rounded-[2.5rem] border border-stone-100 shadow-sm hover:shadow-xl transition-all text-center">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    </div>
                    <h3 className="text-2xl font-brand mb-4">Potent Repellents</h3>
                    <p className="text-stone-500 leading-relaxed mb-8">Non-toxic, bio-derived formulas to deter snakes, lizards, and rodents from your property safely.</p>
                    <button onClick={() => setCurrentPage('shop')} className="text-emerald-700 font-bold hover:underline">See Products</button>
                 </div>
                 <div className="group bg-white p-10 rounded-[2.5rem] border border-stone-100 shadow-sm hover:shadow-xl transition-all text-center">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                    </div>
                    <h3 className="text-2xl font-brand mb-4">Household Hygiene</h3>
                    <p className="text-stone-500 leading-relaxed mb-8">Elevate your cleaning routine with floor, bathroom, and fabric washes that are kind to the earth.</p>
                    <button onClick={() => setCurrentPage('shop')} className="text-emerald-700 font-bold hover:underline">Explore More</button>
                 </div>
                 <div className="group bg-white p-10 rounded-[2.5rem] border border-stone-100 shadow-sm hover:shadow-xl transition-all text-center">
                    <div className="w-16 h-16 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <h3 className="text-2xl font-brand mb-4">Industrial Edge</h3>
                    <p className="text-stone-500 leading-relaxed mb-8">From poultry farm maintenance to advanced agricultural adjuvants, we power large-scale success.</p>
                    <button onClick={() => setCurrentPage('shop')} className="text-emerald-700 font-bold hover:underline">View Solutions</button>
                 </div>
              </div>
           </div>
        )}

        {currentPage === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <h2 className="text-4xl font-brand mb-12 text-center text-stone-800">Sustainable Solutions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.map(p => (
                <ProductCard key={p.id} product={p} onAddToCart={addToCart} />
              ))}
            </div>
          </div>
        )}

        {currentPage === 'account' && !isAdmin && (
          <div className="max-w-xl mx-auto py-24 px-4">
             <div className="text-center mb-12">
              <h1 className="text-5xl font-brand text-emerald-900 mb-4">Account Login</h1>
              <p className="text-stone-500">Access your order history or administrative panel.</p>
             </div>
             <form onSubmit={handleLogin} className="bg-white p-10 rounded-3xl border border-stone-100 shadow-2xl space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-400 mb-2">Email Address</label>
                  <input 
                    type="email" 
                    required
                    placeholder="e.g. admin@polivu.com" 
                    className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-emerald-500/20" 
                    value={loginForm.email}
                    onChange={e => setLoginForm({...loginForm, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-400 mb-2">Password</label>
                  <input 
                    type="password" 
                    required
                    placeholder="••••••••" 
                    className="w-full p-4 border rounded-2xl focus:ring-2 focus:ring-emerald-500/20" 
                    value={loginForm.password}
                    onChange={e => setLoginForm({...loginForm, password: e.target.value})}
                  />
                </div>
                <button className="w-full bg-emerald-700 text-white py-4 rounded-2xl font-bold text-lg hover:bg-emerald-800 transition-all">
                  Sign In
                </button>
                <div className="text-center text-sm text-stone-400 pt-4">
                  Default credentials for testing: <br/>
                  <code className="text-emerald-600 font-bold">admin@polivu.com / admin</code>
                </div>
             </form>
          </div>
        )}

        {currentPage === 'account' && isAdmin && (
          <div className="max-w-7xl mx-auto py-12 px-4">
            <div className="flex justify-between items-center mb-12">
              <div>
                <h1 className="text-4xl font-brand text-stone-800">Admin Dashboard</h1>
                <p className="text-stone-500">Manage products, inventory, and site content.</p>
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => setShowAddForm(true)}
                  className="bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold hover:bg-emerald-800 transition-all flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  Add Product
                </button>
                <button 
                  onClick={() => setIsAdmin(false)}
                  className="bg-stone-100 text-stone-600 px-6 py-3 rounded-xl font-bold hover:bg-stone-200 transition-all"
                >
                  Logout
                </button>
              </div>
            </div>

            {(showAddForm || editingProduct) && (
              <div className="mb-12">
                <ProductForm 
                  initialData={editingProduct || undefined} 
                  onSubmit={handleSaveProduct} 
                  onCancel={() => { setEditingProduct(null); setShowAddForm(false); }}
                />
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Sidebar Stats */}
              <div className="space-y-6">
                <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl shadow-emerald-100">
                  <h4 className="text-emerald-300 uppercase text-xs font-bold tracking-widest mb-2">Total Inventory</h4>
                  <p className="text-5xl font-brand">{products.length}</p>
                  <p className="text-emerald-400 text-sm mt-4">Active product listings</p>
                </div>
                <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm">
                  <h4 className="text-stone-400 uppercase text-xs font-bold tracking-widest mb-4">Categories</h4>
                  <div className="space-y-3">
                    {Object.values(Category).map(cat => (
                      <div key={cat} className="flex justify-between items-center">
                        <span className="text-stone-700 font-medium">{cat}</span>
                        <span className="bg-stone-50 text-stone-400 px-3 py-1 rounded-full text-xs font-bold border border-stone-100">
                          {products.filter(p => p.category === cat).length}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Product List Table */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
                    <h4 className="font-bold text-stone-800">Inventory List</h4>
                    <span className="text-xs text-stone-400">Manage all items from here</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-stone-100 text-stone-400 text-[10px] uppercase font-bold">
                          <th className="px-6 py-4">Product</th>
                          <th className="px-6 py-4">Category</th>
                          <th className="px-6 py-4">Price</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map(p => (
                          <tr key={p.id} className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-4">
                                <img src={p.image} className="w-12 h-12 rounded-xl object-cover" />
                                <span className="font-bold text-stone-800">{p.name}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">{p.category}</span>
                            </td>
                            <td className="px-6 py-4 font-bold text-stone-700">₹{p.price}</td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => { setEditingProduct(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                                  className="p-2 text-stone-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-all"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                </button>
                                <button 
                                  onClick={() => deleteProduct(p.id)}
                                  className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentPage === 'track' && (
          <div className="max-w-3xl mx-auto py-24 px-4 text-center">
            <h1 className="text-5xl font-brand mb-4 text-emerald-900">Track Your Shipment</h1>
            <p className="text-stone-500 mb-12">Enter your Order ID to find out where your Polivu ECO products are.</p>
            <div className="bg-white p-12 rounded-[2.5rem] border border-stone-200 shadow-xl max-w-xl mx-auto">
              <input type="text" placeholder="ECO-123456" className="w-full p-5 border-2 border-stone-100 rounded-2xl mb-6 text-xl text-center focus:border-emerald-500 transition-colors" />
              <button className="w-full bg-emerald-700 text-white py-5 rounded-2xl font-bold text-xl shadow-lg hover:bg-emerald-800 transition-all">
                Search Status
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-stone-900 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 border-b border-white/10 pb-12 mb-12">
           <div>
              <h3 className="text-2xl font-brand text-emerald-400 mb-6">Polivu ECO</h3>
              <p className="text-stone-400 max-w-sm">Biodegradable cleaning, specialized repellents, and agricultural excellence for a greener future.</p>
           </div>
           <div className="text-stone-400 text-sm">
              <p className="font-bold text-white mb-2">Manufacturing HQ:</p>
              <p>East Coast Organics Pvt. Ltd</p>
              <p>237/2, Vellivoyal Chavadi, Chennai - 600 103</p>
              <p>Tamil Nadu, India</p>
           </div>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-stone-600 text-xs">
           <p>© 2023 Polivu ECO. Trusted Eco-Friendly Solutions.</p>
           <div className="flex gap-6 mt-4 md:mt-0">
              <span className="hover:text-emerald-400 cursor-pointer">Privacy</span>
              <span className="hover:text-emerald-400 cursor-pointer">Terms</span>
              <span className="hover:text-emerald-400 cursor-pointer" onClick={() => setCurrentPage('account')}>Admin Portal</span>
           </div>
        </div>
      </footer>

      <CartDrawer 
        isOpen={isCartOpen} 
        items={cart} 
        onClose={() => setIsCartOpen(false)} 
        onRemove={id => setCart(c => c.filter(i => i.id !== id))}
        onUpdateQty={(id, d) => setCart(c => c.map(i => i.id === id ? {...i, quantity: Math.max(1, i.quantity + d)} : i))}
        onCheckout={() => { alert("Order placed successfully! This is a demo."); setCart([]); setIsCartOpen(false); }}
      />
      
      <style>{`
        @keyframes slide-in { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .animate-slide-in { animation: slide-in 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
      `}</style>
    </div>
  );
}
