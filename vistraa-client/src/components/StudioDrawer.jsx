'use client';

import React, { useEffect, useState } from 'react';
import { fetchUserDesigns, deleteUserDesign, fetchUserOrders } from '../lib/api';
import { X, Sparkles, Package, Trash2, Play, Layers } from 'lucide-react';

export default function StudioDrawer({ isOpen, onClose, userEmail, onLoadDesign }) {
  const [activeTab, setActiveTab] = useState('designs');
  const [designs, setDesigns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const effectiveEmail = userEmail || 'guest@vistraa.com';

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);

    Promise.all([
      fetchUserDesigns(effectiveEmail).catch(() => []),
      fetchUserOrders(effectiveEmail).catch(() => []),
    ])
      .then(([designList, orderList]) => {
        setDesigns(Array.isArray(designList) ? designList : []);
        const localOrds = JSON.parse(localStorage.getItem('vistraa_local_orders') || '[]');
        const remoteOrds = Array.isArray(orderList) ? orderList : [];
        const merged = [...localOrds, ...remoteOrds.filter(r => !localOrds.some(l => l.transactionOrderId === r.transactionOrderId))];
        setOrders(merged);
      })
      .finally(() => setLoading(false));
  }, [isOpen, effectiveEmail]);

  if (!isOpen) return null;

  const handleDelete = async (id) => {
    try {
      await deleteUserDesign(id);
      setDesigns((prev) => prev.filter((d) => d.id !== id));
    } catch (e) {
      console.error('Delete failed', e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 text-white h-full p-6 flex flex-col justify-between shadow-2xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-teal-400" />
              <div>
                <h2 className="text-lg font-bold tracking-wide">MY VISTRAA STUDIO</h2>
                <p className="text-[11px] text-slate-400">{effectiveEmail}</p>
              </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-2 mt-4 p-1 bg-[#030712] rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('designs')}
              className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'designs'
                  ? 'bg-teal-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Saved Designs ({designs.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-2 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>Order History ({orders.length})</span>
            </button>
          </div>

          {/* Content List */}
          <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1">
            {loading ? (
              <p className="text-center text-xs text-slate-400 py-10">Syncing with Vistraa Cloud...</p>
            ) : activeTab === 'designs' ? (
              designs.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <p className="text-sm text-slate-400">No saved AI designs yet.</p>
                  <p className="text-xs text-slate-500">
                    Generate a sentiment palette and click &quot;Save to Studio&quot;.
                  </p>
                </div>
              ) : (
                designs.map((d) => {
                  const colors = (d.paletteCsv || '#0077B6,#00B4D8,#90E0EF').split(',');
                  return (
                    <div
                      key={d.id}
                      className="p-4 bg-[#030712]/90 border border-slate-800 rounded-xl space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                            {d.sentiment} · {d.garmentCategory || 'APPAREL'}
                          </span>
                          <h4 className="text-sm font-bold text-slate-100">{d.designName}</h4>
                          <p className="text-[11px] text-slate-400 italic">&quot;{d.promptText}&quot;</p>
                        </div>
                        <button
                          onClick={() => handleDelete(d.id)}
                          className="text-slate-500 hover:text-red-400 transition"
                          title="Delete Design"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <div className="flex gap-1.5">
                          {colors.map((c, idx) => (
                            <span
                              key={idx}
                              className="w-5 h-5 rounded-full border border-white/15"
                              style={{ backgroundColor: c.trim() }}
                            />
                          ))}
                        </div>
                        <button
                          onClick={() => {
                            onLoadDesign(d);
                            onClose();
                          }}
                          className="px-3 py-1.5 bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/50 text-teal-300 rounded-lg text-xs font-bold flex items-center gap-1 transition"
                        >
                          <Play className="w-3 h-3" />
                          <span>Load in 3D</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )
            ) : orders.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <p className="text-sm text-slate-400">No orders placed under {effectiveEmail}.</p>
                <p className="text-xs text-slate-500">
                  Checkout any custom garment from your cart to track fulfillment here.
                </p>
              </div>
            ) : (
              orders.map((ord) => (
                <div
                  key={ord.id || ord.transactionOrderId}
                  className="p-4 bg-[#030712]/90 border border-slate-800 rounded-xl space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-mono font-bold text-teal-400">
                      {ord.transactionOrderId}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {ord.status || 'CONFIRMED'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Items: {ord.itemCount || 1}</span>
                    <span className="text-sm font-extrabold text-white">
                      ${Number(ord.totalAmount || 129).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
