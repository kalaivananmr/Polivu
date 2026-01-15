
import React, { useState, useEffect, useMemo } from 'react';
import { Category, Product, CartItem, Vendor, VendorOrder, VendorPayment, Location } from './types';
import { PRODUCTS as INITIAL_PRODUCTS, LOCATIONS as INITIAL_LOCATIONS } from './constants';
import { syncToGoogleSheets } from './services/googleSheetSync';

// --- Storage Keys ---
const PRODUCTS_KEY = 'polivu_eco_products_v3';
const VENDORS_KEY = 'polivu_eco_vendors';
const ORDERS_KEY = 'polivu_eco_vendor_orders';
const PAYMENTS_KEY = 'polivu_eco_vendor_payments';
const LOCATIONS_KEY = 'polivu_eco_locations_v1';

const load = (key: string, def: any) => {
  const s = localStorage.getItem(key);
  return s ? JSON.parse(s) : def;
};

// --- Sub Components ---

const Header = ({ onNavigate, isAdmin, cartCount, onOpenCart }: any) => (
  <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-stone-200">
    <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('home')}>
        <span className="text-2xl font-brand text-emerald-800">Polivu<span className="text-stone-400 text-xs ml-1 align-top italic">ECO</span></span>
      </div>
      <nav className="hidden md:flex items-center gap-8 font-medium text-stone-600">
        <button onClick={() => onNavigate('home')} className="hover:text-emerald-700">Home</button>
        <button onClick={() => onNavigate('shop')} className="hover:text-emerald-700">Shop</button>
        <button onClick={() => onNavigate('account')} className="hover:text-emerald-700 flex items-center gap-2">
          {isAdmin ? <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] uppercase font-bold">Admin Panel</span> : 'Account'}
        </button>
      </nav>
      <div className="flex items-center gap-4">
        {!isAdmin && (
          <button onClick={onOpenCart} className="relative p-2 hover:bg-stone-100 rounded-full">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
            {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">{cartCount}</span>}
          </button>
        )}
      </div>
    </div>
  </header>
);

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Data State
  const [products, setProducts] = useState<Product[]>(() => load(PRODUCTS_KEY, INITIAL_PRODUCTS));
  const [vendors, setVendors] = useState<Vendor[]>(() => load(VENDORS_KEY, []));
  const [vendorOrders, setVendorOrders] = useState<VendorOrder[]>(() => load(ORDERS_KEY, []));
  const [vendorPayments, setVendorPayments] = useState<VendorPayment[]>(() => load(PAYMENTS_KEY, []));
  const [locations, setLocations] = useState<Location[]>(() => load(LOCATIONS_KEY, INITIAL_LOCATIONS));
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Filter State
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  // View States
  const [viewMode, setViewMode] = useState<'VENDORS' | 'INVENTORY' | 'VENDOR_DETAIL'>('VENDORS');
  const [showVendorForm, setShowVendorForm] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Sync to Storage
  useEffect(() => localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem(VENDORS_KEY, JSON.stringify(vendors)), [vendors]);
  useEffect(() => localStorage.setItem(ORDERS_KEY, JSON.stringify(vendorOrders)), [vendorOrders]);
  useEffect(() => localStorage.setItem(PAYMENTS_KEY, JSON.stringify(vendorPayments)), [vendorPayments]);
  useEffect(() => localStorage.setItem(LOCATIONS_KEY, JSON.stringify(locations)), [locations]);

  // Derived Values
  const availableAreas = useMemo(() => locations.find(l => l.city === selectedCity)?.areas || [], [locations, selectedCity]);
  
  const filteredVendors = useMemo(() => {
    return vendors.filter(v => {
      const cityMatch = selectedCity ? v.city === selectedCity : true;
      const areaMatch = selectedArea ? v.area === selectedArea : true;
      return cityMatch && areaMatch;
    });
  }, [vendors, selectedCity, selectedArea]);

  const vendorBalance = (vid: string) => {
    const ordersTotal = vendorOrders.filter(o => o.vendorId === vid).reduce((s, o) => s + o.grandTotal, 0);
    const paymentsTotal = vendorPayments.filter(p => p.vendorId === vid).reduce((s, p) => s + p.amount, 0);
    return ordersTotal - paymentsTotal;
  };

  // Actions
  const handleAddVendor = (v: Partial<Vendor> & { newArea?: string }) => {
    let finalArea = v.area!;
    if (v.newArea) {
      finalArea = v.newArea;
      // Add new area to local locations state
      setLocations(prev => prev.map(loc => 
        loc.city === v.city ? { ...loc, areas: Array.from(new Set([...loc.areas, v.newArea!])) } : loc
      ));
    }

    const newV: Vendor = {
      id: `v-${Date.now()}`,
      name: v.name!,
      city: v.city!,
      area: finalArea,
      mobile: v.mobile!,
      contact: v.contact || '',
      balance: 0,
      createdAt: new Date().toISOString()
    };
    setVendors(prev => [...prev, newV]);
    syncToGoogleSheets('VENDOR', newV);
    setShowVendorForm(false);
  };

  const handleSaveProduct = (p: Product) => {
    if (editingProduct) {
      setProducts(prev => prev.map(item => item.id === p.id ? p : item));
      setEditingProduct(null);
    } else {
      setProducts(prev => [p, ...prev]);
    }
    setShowProductForm(false);
  };

  const handleAddOrder = (order: Partial<VendorOrder>) => {
    const newOrder: VendorOrder = {
      id: `ord-${Date.now()}`,
      vendorId: selectedVendor!.id,
      date: new Date().toISOString(),
      items: order.items!,
      subTotal: order.subTotal!,
      gstTotal: order.gstTotal!,
      grandTotal: order.grandTotal!,
      followUpDate: order.followUpDate
    };
    setVendorOrders(prev => [...prev, newOrder]);
    
    // Update inventory stock
    setProducts(prev => prev.map(p => {
      const item = newOrder.items.find(i => i.productId === p.id);
      return item ? { ...p, stock: p.stock - item.quantity } : p;
    }));

    syncToGoogleSheets('ORDER', newOrder);
    setShowOrderForm(false);
  };

  const handleAddPayment = (pay: Partial<VendorPayment>) => {
    const newPay: VendorPayment = {
      id: `pay-${Date.now()}`,
      vendorId: selectedVendor!.id,
      date: new Date().toISOString(),
      amount: Number(pay.amount),
      method: pay.method || 'Transfer',
      reference: pay.reference || '',
      followUpDate: pay.followUpDate
    };
    setVendorPayments(prev => [...prev, newPay]);
    syncToGoogleSheets('PAYMENT', newPay);
    setShowPaymentForm(false);
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col font-sans">
      <Header 
        isAdmin={isAdmin} 
        onNavigate={setCurrentPage} 
        cartCount={cart.length} 
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-grow">
        {currentPage === 'home' && (
          <div className="max-w-7xl mx-auto py-24 px-4 text-center">
            <h1 className="text-8xl font-brand text-emerald-900 mb-8 animate-fade-in">Polivu ECO</h1>
            <p className="text-xl text-stone-500 max-w-2xl mx-auto mb-12">Premier B2B Distributor of Sustainable Hygiene & Agricultural Products.</p>
            <div className="flex justify-center gap-4">
              <button onClick={() => setCurrentPage('shop')} className="bg-emerald-700 text-white px-10 py-4 rounded-full font-bold shadow-xl hover:bg-emerald-800 transition-all">Shop Online</button>
              <button onClick={() => { setIsAdmin(true); setCurrentPage('account'); }} className="bg-white border-2 border-stone-100 text-stone-600 px-10 py-4 rounded-full font-bold hover:bg-stone-50">Admin Console</button>
            </div>
          </div>
        )}

        {currentPage === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 py-12">
            <div className="flex justify-between items-center mb-12">
              <h2 className="text-4xl font-brand text-stone-800">Consumer Shop</h2>
              <div className="text-xs text-stone-400 bg-white px-4 py-2 rounded-full border border-stone-100">Inventory synced with B2B Channel</div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {products.map(p => (
                <div key={p.id} className="bg-white rounded-2xl border p-4 shadow-sm hover:shadow-md transition-all">
                  <img src={p.image} className="w-full aspect-video object-cover rounded-xl mb-4" />
                  <h3 className="font-bold text-lg mb-1">{p.name}</h3>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-emerald-700">₹{p.price}</span>
                    <span className={`text-[10px] font-bold ${p.stock < 10 ? 'text-red-500' : 'text-stone-400'}`}>{p.stock} in stock</span>
                  </div>
                  <button 
                    disabled={p.stock <= 0}
                    onClick={() => setCart([...cart, { ...p, quantity: 1 }])}
                    className="w-full mt-4 bg-emerald-700 text-white py-2 rounded-lg font-bold text-sm disabled:bg-stone-100 disabled:text-stone-400"
                  >
                    {p.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentPage === 'account' && isAdmin && (
          <div className="max-w-7xl mx-auto py-12 px-4">
            {/* Dashboard Controls */}
            <div className="flex flex-col md:flex-row gap-6 mb-12 items-end">
              <div className="flex-1 space-y-4">
                <h2 className="text-3xl font-brand text-stone-800">B2B Control Center</h2>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Step 1: Select City</label>
                    <select 
                      className="w-full p-4 bg-white border rounded-xl"
                      value={selectedCity}
                      onChange={e => { setSelectedCity(e.target.value); setSelectedArea(''); }}
                    >
                      <option value="">All Cities</option>
                      {locations.map(l => <option key={l.city} value={l.city}>{l.city}</option>)}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Step 2: Filter Area</label>
                    <select 
                      className="w-full p-4 bg-white border rounded-xl"
                      value={selectedArea}
                      onChange={e => setSelectedArea(e.target.value)}
                      disabled={!selectedCity}
                    >
                      <option value="">All Areas</option>
                      {availableAreas.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setViewMode('VENDORS')} className={`px-6 py-4 rounded-xl font-bold border-2 transition-all ${viewMode === 'VENDORS' ? 'bg-emerald-900 border-emerald-900 text-white' : 'bg-white border-stone-100 text-stone-400'}`}>Vendors</button>
                <button onClick={() => setViewMode('INVENTORY')} className={`px-6 py-4 rounded-xl font-bold border-2 transition-all ${viewMode === 'INVENTORY' ? 'bg-emerald-900 border-emerald-900 text-white' : 'bg-white border-stone-100 text-stone-400'}`}>Inventory</button>
                <button onClick={() => setShowVendorForm(true)} className="px-6 py-4 rounded-xl font-bold bg-emerald-700 text-white hover:bg-emerald-800">+ New Vendor</button>
                <button onClick={() => setIsAdmin(false)} className="px-6 py-4 rounded-xl font-bold text-stone-400 hover:text-red-500">Logout</button>
              </div>
            </div>

            {/* View Switching */}
            {viewMode === 'VENDORS' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                {filteredVendors.map(v => (
                  <div 
                    key={v.id} 
                    onClick={() => { setSelectedVendor(v); setViewMode('VENDOR_DETAIL'); }}
                    className="bg-white p-6 rounded-3xl border hover:border-emerald-500 cursor-pointer shadow-sm hover:shadow-xl transition-all group"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="bg-stone-50 p-3 rounded-2xl text-emerald-800 group-hover:bg-emerald-50 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                      </div>
                      <span className="text-xs font-bold px-3 py-1 bg-stone-100 rounded-full text-stone-400">{v.area}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-1">{v.name}</h3>
                    <p className="text-sm text-stone-400 mb-6">{v.mobile || v.contact}</p>
                    <div className="flex justify-between items-end border-t border-stone-50 pt-4">
                      <div>
                        <p className="text-[10px] uppercase font-bold text-stone-400">Ledger Balance</p>
                        <p className={`text-2xl font-brand ${vendorBalance(v.id) > 0 ? 'text-red-500' : 'text-emerald-700'}`}>₹{vendorBalance(v.id).toFixed(2)}</p>
                      </div>
                      <div className="text-[10px] font-bold text-emerald-600 underline">View Full Ledger →</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {viewMode === 'INVENTORY' && (
              <div className="animate-fade-in space-y-6">
                <div className="flex justify-between items-center bg-white p-6 rounded-2xl border">
                  <h3 className="text-2xl font-brand">Stock Management</h3>
                  <button onClick={() => setShowProductForm(true)} className="bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold">+ Add Product</button>
                </div>
                <div className="bg-white rounded-3xl border overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-400 border-b">
                      <tr>
                        <th className="px-6 py-4">Image</th>
                        <th className="px-6 py-4">Product Name</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Stock</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(p => (
                        <tr key={p.id} className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                          <td className="px-6 py-4"><img src={p.image} className="w-12 h-12 rounded-lg object-cover bg-stone-100" /></td>
                          <td className="px-6 py-4 font-bold text-stone-800">{p.name}</td>
                          <td className="px-6 py-4 text-xs font-medium text-stone-500">{p.category}</td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.stock < 10 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
                              {p.stock} units
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold">₹{p.price}</td>
                          <td className="px-6 py-4 text-right">
                            <button onClick={() => { setEditingProduct(p); setShowProductForm(true); }} className="text-emerald-600 font-bold hover:underline">Edit</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {viewMode === 'VENDOR_DETAIL' && selectedVendor && (
              <div className="animate-fade-in">
                <button onClick={() => setViewMode('VENDORS')} className="flex items-center gap-2 text-stone-400 font-bold mb-8 hover:text-emerald-700">← Back to Vendor List</button>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-1 space-y-6">
                    <div className="bg-stone-900 text-white p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
                      <h4 className="text-emerald-400 uppercase text-xs font-bold tracking-widest mb-4">Vendor Profile</h4>
                      <h2 className="text-3xl font-brand mb-2">{selectedVendor.name}</h2>
                      <p className="opacity-60 text-sm mb-1">{selectedVendor.area}, {selectedVendor.city}</p>
                      <p className="text-emerald-400 font-bold text-sm mb-8">{selectedVendor.mobile}</p>
                      <div className="space-y-4">
                         <div className="flex justify-between border-b border-white/10 pb-2">
                           <span className="opacity-50 text-xs">Ledger Balance</span>
                           <span className={`text-xl font-bold ${vendorBalance(selectedVendor.id) > 0 ? 'text-orange-400' : 'text-emerald-400'}`}>₹{vendorBalance(selectedVendor.id).toFixed(2)}</span>
                         </div>
                      </div>
                    </div>
                    <div className="bg-white p-6 rounded-[2rem] border space-y-4">
                      <button onClick={() => setShowOrderForm(true)} className="w-full bg-emerald-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-100">+ Capture New Order</button>
                      <button onClick={() => setShowPaymentForm(true)} className="w-full bg-white border-2 border-emerald-700 text-emerald-700 py-4 rounded-2xl font-bold">+ Log Payment</button>
                    </div>
                  </div>

                  <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white rounded-[2rem] border overflow-hidden">
                      <div className="p-6 bg-stone-50 border-b flex justify-between items-center">
                        <h4 className="font-bold">Transaction Ledger</h4>
                      </div>
                      <div className="p-6 space-y-4">
                         {[...vendorOrders.filter(o => o.vendorId === selectedVendor.id), ...vendorPayments.filter(p => p.vendorId === selectedVendor.id)]
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map((item: any) => (
                            <div key={item.id} className="flex items-center justify-between p-4 border-b border-stone-50 hover:bg-stone-50 transition-colors rounded-xl">
                              <div className="flex items-center gap-4">
                                <div className={`p-2 rounded-lg ${'grandTotal' in item ? 'bg-orange-50 text-orange-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                  {'grandTotal' in item ? 
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg> : 
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                  }
                                </div>
                                <div>
                                  <p className="font-bold text-stone-800">{'grandTotal' in item ? `Invoice #${item.id.slice(-4)}` : `${item.method} Payment`}</p>
                                  <p className="text-[10px] text-stone-400 uppercase font-bold">{item.date.split('T')[0]} {item.reference && `• Ref: ${item.reference}`}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className={`font-bold ${'grandTotal' in item ? 'text-red-500' : 'text-emerald-700'}`}>
                                  {'grandTotal' in item ? `- ₹${item.grandTotal.toFixed(2)}` : `+ ₹${item.amount.toFixed(2)}`}
                                </p>
                                {item.followUpDate && <p className="text-[10px] font-bold text-orange-500 italic">Follow-up: {item.followUpDate}</p>}
                              </div>
                            </div>
                         ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* --- MODALS --- */}

      {/* Register New Vendor Modal */}
      {showVendorForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={() => setShowVendorForm(false)} />
           <div className="relative bg-white w-full max-w-md p-8 rounded-[2rem] shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-brand mb-6">Register New Vendor</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                handleAddVendor({
                  name: fd.get('name') as string,
                  city: fd.get('city') as string,
                  area: fd.get('area') as string,
                  newArea: fd.get('newArea') as string,
                  mobile: fd.get('mobile') as string,
                  contact: fd.get('contact') as string
                });
              }} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Business Name *</label>
                  <input name="name" required placeholder="Shop/Store Name" className="w-full p-4 border rounded-xl" />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Mobile Number *</label>
                  <input name="mobile" required placeholder="+91 XXXXXXXXXX" className="w-full p-4 border rounded-xl" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">City *</label>
                    <select name="city" required className="w-full p-4 border rounded-xl" onChange={(e) => { setSelectedCity(e.target.value); }}>
                      <option value="">Select City</option>
                      {locations.map(l => <option key={l.city} value={l.city}>{l.city}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Existing Area</label>
                    <select name="area" className="w-full p-4 border rounded-xl" disabled={!selectedCity}>
                      <option value="">Select Existing...</option>
                      {availableAreas.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">OR Add New Area</label>
                  <input name="newArea" placeholder="Type new area name here..." className="w-full p-4 border rounded-xl bg-emerald-50/50 border-emerald-100" />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Other Contact (Optional)</label>
                  <input name="contact" placeholder="Email or alternate contact" className="w-full p-4 border rounded-xl" />
                </div>
                <button type="submit" className="w-full bg-emerald-700 text-white py-4 rounded-xl font-bold text-lg mt-6 shadow-xl shadow-emerald-100">Create Vendor Account</button>
              </form>
           </div>
        </div>
      )}

      {/* Capture B2B Order Modal */}
      {showOrderForm && selectedVendor && (
        <OrderForm 
          products={products} 
          onCancel={() => setShowOrderForm(false)} 
          onSubmit={handleAddOrder}
        />
      )}

      {/* Log Payment Modal */}
      {showPaymentForm && selectedVendor && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={() => setShowPaymentForm(false)} />
           <div className="relative bg-white w-full max-w-md p-8 rounded-[2rem] shadow-2xl animate-fade-in">
              <h2 className="text-2xl font-brand mb-6 text-emerald-900">Record Payment</h2>
              <p className="text-sm text-stone-500 mb-6">Payment from <span className="font-bold">{selectedVendor.name}</span></p>
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                handleAddPayment({
                  amount: Number(fd.get('amount')),
                  method: fd.get('method') as any,
                  reference: fd.get('reference') as string,
                  followUpDate: fd.get('followUpDate') as string
                });
              }} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Amount Paid (₹) *</label>
                  <input name="amount" type="number" required placeholder="0.00" className="w-full p-4 border rounded-xl text-2xl font-bold text-emerald-800" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Method</label>
                     <select name="method" required className="w-full p-4 border rounded-xl">
                       <option value="Transfer">Bank Transfer</option>
                       <option value="Cheque">Cheque</option>
                       <option value="Cash">Cash</option>
                     </select>
                   </div>
                   <div>
                     <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Reference #</label>
                     <input name="reference" placeholder="Chq # / Tx ID" className="w-full p-4 border rounded-xl" />
                   </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Payment Follow-up (If partial)</label>
                  <input name="followUpDate" type="date" className="w-full p-4 border rounded-xl" />
                </div>
                <button type="submit" className="w-full bg-emerald-700 text-white py-4 rounded-xl font-bold text-lg mt-4">Save to Ledger</button>
              </form>
           </div>
        </div>
      )}

      {/* Product Management Modal */}
      {showProductForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={() => { setShowProductForm(false); setEditingProduct(null); }} />
           <div className="relative bg-white w-full max-w-lg p-8 rounded-[2rem] shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-brand mb-6">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <form onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                handleSaveProduct({
                  id: editingProduct?.id || `p-${Date.now()}`,
                  name: fd.get('name') as string,
                  category: fd.get('category') as Category,
                  price: Number(fd.get('price')),
                  description: fd.get('description') as string,
                  image: fd.get('image') as string,
                  stock: Number(fd.get('stock')),
                  amazonUrl: fd.get('amazonUrl') as string,
                  features: []
                });
              }} className="space-y-4">
                <input name="name" defaultValue={editingProduct?.name} required placeholder="Product Name" className="w-full p-3 border rounded-xl" />
                <div className="grid grid-cols-2 gap-4">
                  <select name="category" defaultValue={editingProduct?.category} required className="p-3 border rounded-xl">
                    {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input name="stock" type="number" defaultValue={editingProduct?.stock || 0} required placeholder="Stock Level" className="p-3 border rounded-xl" />
                </div>
                <input name="price" type="number" defaultValue={editingProduct?.price} required placeholder="Price (₹)" className="w-full p-3 border rounded-xl" />
                <input name="image" defaultValue={editingProduct?.image} placeholder="Image URL (Unsplash/Imgur)" className="w-full p-3 border rounded-xl" />
                <textarea name="description" defaultValue={editingProduct?.description} placeholder="Description" className="w-full p-3 border rounded-xl h-24" />
                <input name="amazonUrl" defaultValue={editingProduct?.amazonUrl} placeholder="Amazon Link (Optional)" className="w-full p-3 border rounded-xl" />
                <div className="flex gap-4 mt-6">
                  <button type="submit" className="flex-1 bg-emerald-700 text-white py-3 rounded-xl font-bold">Save Changes</button>
                  <button type="button" onClick={() => { setShowProductForm(false); setEditingProduct(null); }} className="flex-1 bg-stone-100 py-3 rounded-xl font-bold">Cancel</button>
                </div>
              </form>
           </div>
        </div>
      )}

      <footer className="bg-stone-900 text-white/50 py-12 text-center text-xs">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2023 Polivu ECO Distribution Hub. Area-based Vendor Ledger Management.</p>
        </div>
      </footer>
      
      <style>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
      `}</style>
    </div>
  );
}

// --- Order Form Modal Component ---

const OrderForm = ({ products, onCancel, onSubmit }: any) => {
  const [items, setItems] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);
  const [gst, setGst] = useState(18);
  const [followUp, setFollowUp] = useState('');

  const subTotal = items.reduce((s, i) => s + (i.rate * i.quantity), 0);
  const gstTotal = items.reduce((s, i) => s + ((i.rate * i.quantity) * (i.gstPercent / 100)), 0);
  const grandTotal = subTotal + gstTotal;

  const addItem = () => {
    if (!selectedProduct) return;
    setItems([...items, {
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      quantity: qty,
      mrp: selectedProduct.price,
      rate: selectedProduct.price * 0.8, // Wholesale rate default
      gstPercent: gst
    }]);
    setSelectedProduct(null);
    setQty(1);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white w-full max-w-4xl p-8 rounded-[2rem] shadow-2xl animate-fade-in flex flex-col max-h-[90vh]">
        <h2 className="text-2xl font-brand mb-6">Capture B2B Order</h2>
        
        <div className="flex gap-4 mb-8 bg-stone-50 p-6 rounded-2xl items-end">
          <div className="flex-1">
             <label className="text-[10px] font-bold text-stone-400 block mb-1">Select Product</label>
             <select 
               className="w-full p-3 border rounded-lg bg-white"
               onChange={(e) => setSelectedProduct(products.find((p: any) => p.id === e.target.value))}
               value={selectedProduct?.id || ''}
             >
               <option value="">Select Product...</option>
               {products.map((p: any) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
             </select>
          </div>
          <div className="w-24">
             <label className="text-[10px] font-bold text-stone-400 block mb-1">Qty</label>
             <input type="number" className="w-full p-3 border rounded-lg bg-white" value={qty} onChange={e => setQty(Number(e.target.value))} />
          </div>
          <div className="w-24">
             <label className="text-[10px] font-bold text-stone-400 block mb-1">GST %</label>
             <input type="number" className="w-full p-3 border rounded-lg bg-white" value={gst} onChange={e => setGst(Number(e.target.value))} />
          </div>
          <button onClick={addItem} className="bg-emerald-700 text-white px-6 py-3 rounded-lg font-bold">Add Item</button>
        </div>

        <div className="flex-grow overflow-y-auto mb-8">
           <table className="w-full text-left">
             <thead className="text-[10px] uppercase font-bold text-stone-400 border-b">
               <tr>
                 <th className="py-2">Item</th>
                 <th className="py-2">MRP</th>
                 <th className="py-2">Wholesale Rate</th>
                 <th className="py-2">Qty</th>
                 <th className="py-2">GST %</th>
                 <th className="py-2 text-right">Total</th>
               </tr>
             </thead>
             <tbody>
               {items.map((i, idx) => (
                 <tr key={idx} className="border-b text-sm">
                   <td className="py-4 font-bold">{i.productName}</td>
                   <td className="py-4">₹{i.mrp.toFixed(2)}</td>
                   <td className="py-4 text-emerald-700 font-bold">₹{i.rate.toFixed(2)}</td>
                   <td className="py-4">{i.quantity}</td>
                   <td className="py-4">{i.gstPercent}%</td>
                   <td className="py-4 text-right font-bold">₹{(i.rate * i.quantity * (1 + i.gstPercent/100)).toFixed(2)}</td>
                 </tr>
               ))}
             </tbody>
           </table>
        </div>

        <div className="border-t pt-6 grid grid-cols-2 gap-8 items-end">
           <div>
              <label className="text-[10px] uppercase font-bold text-stone-400 mb-1 block">Expected Payment Follow-up Date</label>
              <input type="date" className="w-full p-4 border rounded-xl" value={followUp} onChange={e => setFollowUp(e.target.value)} />
           </div>
           <div className="text-right space-y-1">
              <p className="text-stone-400 text-sm">Subtotal: <span className="text-stone-800 font-bold">₹{subTotal.toFixed(2)}</span></p>
              <p className="text-stone-400 text-sm">GST Total: <span className="text-stone-800 font-bold">₹{gstTotal.toFixed(2)}</span></p>
              <p className="text-3xl font-brand text-emerald-900 mt-2">Total: ₹{grandTotal.toFixed(2)}</p>
              <button 
                onClick={() => onSubmit({ items, subTotal, gstTotal, grandTotal, followUpDate: followUp })}
                disabled={items.length === 0}
                className="mt-6 bg-emerald-700 text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-emerald-800 disabled:bg-stone-200"
              >
                Confirm & Record Order
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
