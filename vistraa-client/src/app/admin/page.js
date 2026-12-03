'use client';

import React, { useEffect, useState } from 'react';
import {
  fetchAdminStats,
  fetchAdminOrders,
  updateAdminOrderStatus,
  fetchProducts,
  createAdminProduct,
  deleteAdminProduct,
} from '../../lib/api';
import {
  LayoutDashboard,
  DollarSign,
  PackageCheck,
  Sparkles,
  Shirt,
  ArrowLeft,
  Plus,
  Trash2,
  RefreshCw,
} from 'lucide-react';

const FULFILLMENT_STAGES = [
  'PAID',
  'DISPATCHED_TO_VENDOR',
  'PRINTING_FABRIC',
  'QUALITY_CHECK',
  'SHIPPED',
  'DELIVERED',
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    activeDispatches: 0,
    totalProducts: 3,
    totalDesigns: 0,
  });
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  // New Product Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('T-SHIRT');
  const [meshType, setMeshType] = useState('tshirt');
  const [price, setPrice] = useState('149.00');
  const [availableSizes, setAvailableSizes] = useState('S,M,L,XL');
  const [fabricOptions, setFabricOptions] = useState('Organic Cotton,Mulberry Silk');
  const [description, setDescription] = useState('');

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [s, o, p] = await Promise.all([
        fetchAdminStats().catch(() => null),
        fetchAdminOrders().catch(() => []),
        fetchProducts().catch(() => []),
      ]);
      if (s) setStats(s);
      const localOrds = JSON.parse(localStorage.getItem('vistraa_local_orders') || '[]');
      const remoteOrds = Array.isArray(o) ? o : [];
      const mergedOrds = [...localOrds, ...remoteOrds.filter(r => !localOrds.some(l => l.transactionOrderId === r.transactionOrderId))];
      setOrders(mergedOrds);
      if (mergedOrds.length > 0 && (!s || !s.totalOrders)) {
        const rev = mergedOrds.reduce((acc, item) => acc + Number(item.totalAmount || 0), 0);
        setStats(prev => ({ ...prev, totalRevenue: rev, totalOrders: mergedOrds.length }));
      }
      setProducts(Array.isArray(p) ? p : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await updateAdminOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (e) {
      console.error('Status update failed', e);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const created = await createAdminProduct({
        name,
        category,
        meshType,
        price: parseFloat(price) || 129.0,
        availableSizes,
        fabricOptions,
        description: description || 'Custom AI-synthesized Vistraa studio silhouette.',
      });
      setProducts((prev) => [...prev, created]);
      setName('');
      setDescription('');
    } catch (e) {
      console.error('Create product failed', e);
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await deleteAdminProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      console.error('Delete product failed', e);
    }
  };

  return (
    <main className="min-h-screen bg-[#070b14] text-white p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="w-6 h-6 text-amber-400" />
            <div>
              <h1 className="text-xl font-bold tracking-wider text-white">
                VISTRAA OPERATIONS CONSOLE
              </h1>
              <p className="text-xs text-slate-400">
                Blind-Vendor Fulfillment Pipeline & Live Catalog Control
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadAllData}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
              <span>Refresh</span>
            </button>
            <a
              href="/"
              className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Studio</span>
            </a>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl">
            <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
              <span>Total GMV Revenue</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-2xl font-extrabold text-emerald-400">
              ${Number(stats.totalRevenue || 0).toFixed(2)}
            </p>
          </div>

          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl">
            <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
              <span>Fulfillment Orders</span>
              <PackageCheck className="w-4 h-4 text-teal-400" />
            </div>
            <p className="text-2xl font-extrabold text-white">{stats.totalOrders || orders.length}</p>
          </div>

          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl">
            <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
              <span>Saved AI Patterns</span>
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-2xl font-extrabold text-amber-400">{stats.totalDesigns || 0}</p>
          </div>

          <div className="p-4 bg-slate-900/90 border border-slate-800 rounded-2xl">
            <div className="flex justify-between items-center text-slate-400 text-xs mb-1">
              <span>Active Silhouettes</span>
              <Shirt className="w-4 h-4 text-cyan-400" />
            </div>
            <p className="text-2xl font-extrabold text-cyan-400">
              {products.length || stats.totalProducts || 3}
            </p>
          </div>
        </div>

        {/* Blind-Vendor Fulfillment Orders Table */}
        <section className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-bold text-slate-100">
              Blind-Vendor Fulfillment Queue
            </h2>
            <span className="text-xs text-slate-400">{orders.length} total orders</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-2">Order ID</th>
                  <th className="py-3 px-2">Customer</th>
                  <th className="py-3 px-2">Amount</th>
                  <th className="py-3 px-2">Vendor Pipeline Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500">
                      No orders in queue yet. Complete a checkout in the Studio to see live dispatch tracking.
                    </td>
                  </tr>
                ) : (
                  orders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-800/30">
                      <td className="py-3 px-2 font-mono font-bold text-teal-400">
                        {ord.transactionOrderId}
                      </td>
                      <td className="py-3 px-2 text-slate-300">{ord.customerEmail}</td>
                      <td className="py-3 px-2 font-bold text-white">
                        ${Number(ord.totalAmount || 129).toFixed(2)}
                      </td>
                      <td className="py-3 px-2">
                        <select
                          value={ord.status}
                          disabled={updatingId === ord.id}
                          onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                          className="px-3 py-1.5 rounded-lg bg-[#030712] border border-slate-700 text-amber-300 font-semibold focus:outline-none focus:border-teal-400"
                        >
                          {FULFILLMENT_STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Catalog Inventory & 3D Silhouette Manager */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Add New Garment Form */}
          <form
            onSubmit={handleCreateProduct}
            className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-3.5"
          >
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-400" />
              <span>Add Studio Garment Silhouette</span>
            </h2>

            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Garment Name (e.g. Vistraa Silk Bomber)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-xs text-white"
            />

            <div className="grid grid-cols-3 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-xs text-white"
              >
                <option value="T-SHIRT">T-SHIRT</option>
                <option value="HOODIE">HOODIE</option>
                <option value="SAREE">SAREE</option>
              </select>

              <select
                value={meshType}
                onChange={(e) => setMeshType(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-xs text-white"
              >
                <option value="tshirt">3D Mesh: tshirt</option>
                <option value="hoodie">3D Mesh: hoodie</option>
                <option value="saree">3D Mesh: saree</option>
              </select>

              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price ($)"
                className="px-3 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-xs text-white"
              />
            </div>

            <input
              type="text"
              value={fabricOptions}
              onChange={(e) => setFabricOptions(e.target.value)}
              placeholder="Fabrics CSV (e.g. Organic Cotton,Mulberry Silk)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-xs text-white"
            />

            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short garment description"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#030712] border border-slate-800 text-xs text-white"
            />

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition"
            >
              Publish to Live Catalog
            </button>
          </form>

          {/* Existing Products List */}
          <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl space-y-3">
            <h2 className="text-base font-bold text-slate-100">Live Studio Inventory</h2>
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-[#030712]/90 border border-slate-800 flex justify-between items-center"
                >
                  <div>
                    <span className="text-[10px] font-bold text-amber-400 uppercase">
                      {p.category} · Mesh: {p.meshType}
                    </span>
                    <h4 className="text-sm font-bold text-white">{p.name}</h4>
                    <p className="text-[11px] text-slate-400">
                      ${Number(p.price).toFixed(2)} · {p.fabricOptions}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteProduct(p.id)}
                    className="text-slate-500 hover:text-red-400 transition p-1.5"
                    title="Delete Product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
