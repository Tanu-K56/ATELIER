import React, { useState } from 'react';
import { BarChart3, Box, Plus, Search, Users } from 'lucide-react';
import { useAtelier } from '../context/AtelierContext';
import { ATELIER_COLORS, formatINR, GARMENT_MODEL_IMAGES } from '../data/atelierData';
import type { CategoryId, GarmentType, OrderStage, Product } from '../types/atelier';

const MONTHLY_REVENUE = [
  { month: 'Jul', value: 168000 },
  { month: 'Aug', value: 196000 },
  { month: 'Sep', value: 224000 },
  { month: 'Oct', value: 268000 },
  { month: 'Nov', value: 312000 },
  { month: 'Dec', value: 345000 },
];

export function AdminPage() {
  const {
    isAdmin,
    user,
    signInWithGoogle,
    firestoreCatalogSynced,
    seedCatalogToFirestore,
    products,
    addProduct,
    updateProductStock,
    updateProductPrice,
    orders,
    updateOrderStage,
    customers,
  } = useAtelier();

  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'customers'>('analytics');
  const [prodSearch, setProdSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<CategoryId>('western');
  const [newGarment, setNewGarment] = useState<GarmentType>('evening-gown');
  const [newPrice, setNewPrice] = useState(3299);
  const [newStock, setNewStock] = useState(10);

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0) + 345000;
  const lowStockCount = products.filter((p) => p.stock <= 7).length;

  const filteredProducts = products.filter((p) =>
    prodSearch.trim()
      ? `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(prodSearch.trim().toLowerCase())
      : true,
  );

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item: Product = {
      id: `prod-custom-${Date.now()}`,
      sku: `ATL-ADM-${Math.floor(10 + Math.random() * 89)}`,
      name: newTitle.trim(),
      subtitle: 'Sample Admin Addition · Mulberry Silk',
      category: newCategory,
      garmentType: newGarment,
      price: Number(newPrice) || 2999,
      image: GARMENT_MODEL_IMAGES[newGarment],
      illustrationVariant: newGarment,
      defaultColor: 'Maroon',
      colors: [ATELIER_COLORS[0], ATELIER_COLORS[1], ATELIER_COLORS[2]],
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      fabricId: 'mulberry-silk',
      rating: 5.0,
      reviewCount: 0,
      stock: Number(newStock) || 10,
      isNewArrival: true,
      description: 'Added via ATELIER prototype admin inventory console.',
      craftDetails: ['Pure mulberry silk shell', 'Made-to-order tailoring supported'],
      reviews: [],
    };
    addProduct(item);
    setNewTitle('');
    setShowAddModal(false);
  };

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-6 py-20 text-center">
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-10 space-y-4">
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium">
            Administrator Access Required
          </p>
          <h1 className="font-editorial text-4xl font-normal">ATELIER Operations Console</h1>
          <p className="text-xs text-[#6E625B] leading-relaxed">
            {user
              ? `Signed in as ${user.email}. Admin inventory, catalog seeding, and order stage controls require verification as the workspace owner.`
              : 'Sign in with Google using the authorized administrator account to manage live Firestore inventory and fulfillment stages.'}
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="px-6 py-3 bg-[#752230] text-[#FAF7F2] text-xs font-medium hover:bg-[#5B1925]"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E6DDD1]">
        <div>
          <p className="text-xs tracking-[0.16em] uppercase text-[#752230] font-medium mb-1">
            Cloud Connected Operations Console
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-normal">ATELIER Admin Dashboard</h1>
          <p className="text-xs text-[#6E625B] mt-1">
            Catalog edits, inventory counts, and order stages sync directly with Firestore.
          </p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-[#F2ECE3] border border-[#E6DDD1]">
          {(
            [
              ['analytics', 'Sales Analytics', BarChart3],
              ['products', 'Products & Inventory', Box],
              ['orders', 'Orders Queue', Box],
              ['customers', 'Clients', Users],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                activeTab === id ? 'bg-[#2A2220] text-[#FAF7F2]' : 'text-[#6E625B] hover:text-[#2A2220]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-5">
          <div className="text-xs text-[#6E625B]">Sample Monthly Revenue</div>
          <div className="font-editorial text-3xl font-medium mt-1 tabular-nums">
            {formatINR(totalRevenue)}
          </div>
          <div className="text-xs text-[#752230] mt-1">+14.2% vs Nov (Sample)</div>
        </div>
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-5">
          <div className="text-xs text-[#6E625B]">Active Commissions</div>
          <div className="font-editorial text-3xl font-medium mt-1 tabular-nums">{orders.length}</div>
          <div className="text-xs text-[#6E625B] mt-1">Including live prototype orders</div>
        </div>
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-5">
          <div className="text-xs text-[#6E625B]">Catalog SKUs</div>
          <div className="font-editorial text-3xl font-medium mt-1 tabular-nums">{products.length}</div>
          <div className="text-xs text-[#752230] mt-1 tabular-nums">{lowStockCount} low stock alerts</div>
        </div>
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-5">
          <div className="text-xs text-[#6E625B]">Registered Sample Clients</div>
          <div className="font-editorial text-3xl font-medium mt-1 tabular-nums">{customers.length}</div>
          <div className="text-xs text-[#6E625B] mt-1">Avg. Order Value ₹3,780</div>
        </div>
      </div>

      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-medium">6-Month Sample Revenue Curve</h2>
              <span className="text-xs text-[#6E625B]">Jul–Dec 2026 (INR)</span>
            </div>
            <div className="h-64 flex items-end gap-4 pt-6 border-t border-[#E6DDD1]">
              {MONTHLY_REVENUE.map((m) => {
                const heightPct = Math.round((m.value / 400000) * 100);
                return (
                  <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[11px] text-[#6E625B] tabular-nums">
                      ₹{(m.value / 100000).toFixed(2)}L
                    </span>
                    <div
                      className="w-full max-w-[54px] bg-[#752230] transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-xs font-medium">{m.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-medium">Category Mix (Sample)</h2>
            <div className="space-y-4 pt-2 border-t border-[#E6DDD1]">
              {[
                { label: 'AI Studio Custom Commissions', pct: 34 },
                { label: 'Traditional & Heritage', pct: 28 },
                { label: 'Western Eveningwear', pct: 21 },
                { label: 'Indo-Western & Party', pct: 17 },
              ].map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span>{row.label}</span>
                    <span className="tabular-nums font-medium">{row.pct}%</span>
                  </div>
                  <div className="h-2 bg-[#EFE9DF]">
                    <div className="h-full bg-[#2A2220]" style={{ width: `${row.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#6E625B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                placeholder="Filter SKU or garment..."
                className="w-full bg-[#FAF7F2] border border-[#E6DDD1] pl-8 pr-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              {!firestoreCatalogSynced && (
                <button
                  type="button"
                  onClick={() => void seedCatalogToFirestore()}
                  className="px-4 py-2 border border-[#2A2220] text-[#2A2220] text-xs font-medium hover:bg-[#2A2220] hover:text-[#FAF7F2]"
                >
                  Sync Baseline Catalog to Firestore
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-[#752230] text-[#FAF7F2] text-xs font-medium flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Product
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E6DDD1] text-[#6E625B]">
                  <th className="py-3 pr-4">SKU</th>
                  <th className="py-3 pr-4">Garment</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Price (₹)</th>
                  <th className="py-3 pr-4">Inventory</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDD1]/70 tabular-nums">
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-mono">{p.sku}</td>
                    <td className="py-3 pr-4 font-medium text-[#2A2220]">{p.name}</td>
                    <td className="py-3 pr-4 capitalize text-[#6E625B]">{p.category}</td>
                    <td className="py-3 pr-4">
                      <input
                        type="number"
                        value={p.price}
                        onChange={(e) => updateProductPrice(p.id, Number(e.target.value))}
                        className="w-24 bg-[#FAF7F2] border border-[#E6DDD1] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <input
                        type="number"
                        value={p.stock}
                        onChange={(e) => updateProductStock(p.id, Number(e.target.value))}
                        className="w-16 bg-[#FAF7F2] border border-[#E6DDD1] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="py-3">
                      <span className={p.stock <= 7 ? 'text-[#752230] font-medium' : 'text-[#2F6B4A]'}>
                        {p.stock <= 7 ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E6DDD1] text-[#6E625B]">
                <th className="py-3 pr-4">Order ID</th>
                <th className="py-3 pr-4">Client</th>
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3">Tailoring Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD1]/70 tabular-nums">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3.5 pr-4 font-mono font-medium">{o.id}</td>
                  <td className="py-3.5 pr-4">{o.customerName}</td>
                  <td className="py-3.5 pr-4 text-[#6E625B]">{o.createdAt}</td>
                  <td className="py-3.5 pr-4 font-semibold">{formatINR(o.total)}</td>
                  <td className="py-3.5">
                    <select
                      value={o.stage}
                      onChange={(e) => updateOrderStage(o.id, e.target.value as OrderStage)}
                      className="bg-[#FAF7F2] border border-[#E6DDD1] px-2.5 py-1.5 text-xs"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="pattern-cut">Pattern Cut</option>
                      <option value="hand-craft">Hand Craft</option>
                      <option value="atelier-qa">Atelier QA</option>
                      <option value="dispatched">Dispatched</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="bg-[#FDFBF8] border border-[#E6DDD1] p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E6DDD1] text-[#6E625B]">
                <th className="py-3 pr-4">Client</th>
                <th className="py-3 pr-4">City</th>
                <th className="py-3 pr-4">Tier</th>
                <th className="py-3 pr-4">Saved Fit (B/W/H)</th>
                <th className="py-3 pr-4">Orders</th>
                <th className="py-3">Sample Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDD1]/70 tabular-nums">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5 pr-4">
                    <div className="font-medium text-[#2A2220]">{c.name}</div>
                    <div className="text-[#6E625B]">{c.email}</div>
                  </td>
                  <td className="py-3.5 pr-4">{c.city}</td>
                  <td className="py-3.5 pr-4 text-[#752230]">{c.tier}</td>
                  <td className="py-3.5 pr-4">
                    {c.measurements.bust}/{c.measurements.waist}/{c.measurements.hip} {c.measurements.unit}
                  </td>
                  <td className="py-3.5 pr-4">{c.ordersCount}</td>
                  <td className="py-3.5 font-semibold">{formatINR(c.totalSpend)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/45" onClick={() => setShowAddModal(false)} />
          <form
            onSubmit={handleCreateProduct}
            className="relative bg-[#FAF7F2] border border-[#E6DDD1] max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h2 className="font-editorial text-2xl font-medium">Add Sample Product</h2>
            <div>
              <label className="block text-xs text-[#6E625B] mb-1">Garment Name</label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Ivory Silk Column Dress"
                className="w-full bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#6E625B] mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as CategoryId)}
                  className="w-full bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-2 text-xs"
                >
                  <option value="traditional">Traditional</option>
                  <option value="western">Western</option>
                  <option value="indo-western">Indo-Western</option>
                  <option value="party">Party</option>
                  <option value="casual">Casual</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#6E625B] mb-1">Silhouette</label>
                <select
                  value={newGarment}
                  onChange={(e) => setNewGarment(e.target.value as GarmentType)}
                  className="w-full bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-2 text-xs"
                >
                  <option value="evening-gown">Evening Gown</option>
                  <option value="anarkali">Anarkali</option>
                  <option value="cape-fusion">Cape Fusion</option>
                  <option value="saree-gown">Saree Gown</option>
                  <option value="cocktail-midi">Cocktail Midi</option>
                  <option value="kurti-set">Kurti Set</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#6E625B] mb-1">Price (₹)</label>
                <input
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  className="w-full bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6E625B] mb-1">Stock Qty</label>
                <input
                  type="number"
                  value={newStock}
                  onChange={(e) => setNewStock(Number(e.target.value))}
                  className="w-full bg-[#FDFBF8] border border-[#E6DDD1] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 border border-[#E6DDD1] text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 bg-[#752230] text-[#FAF7F2] text-xs font-medium">
                Save to Catalog
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
