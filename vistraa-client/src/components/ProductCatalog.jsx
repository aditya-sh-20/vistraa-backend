'use client';

import React, { useEffect, useState } from 'react';
import { fetchProducts } from '../lib/api';
import { Shirt, Check, ShoppingBag } from 'lucide-react';

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: 'Vistraa Aura Oversized Tee',
    description: 'AI-dyed breathable streetwear t-shirt adapted to your emotional palette.',
    category: 'T-SHIRT',
    price: 129.0,
    availableSizes: 'S,M,L,XL',
    fabricOptions: 'Organic Cotton,Supima Jersey,Bamboo Blend',
    meshType: 'tshirt',
  },
  {
    id: 2,
    name: 'Vistraa Nebula Heavyweight Hoodie',
    description: '450 GSM luxury French terry hoodie with dynamic generative back-print.',
    category: 'HOODIE',
    price: 189.0,
    availableSizes: 'S,M,L,XL',
    fabricOptions: 'Heavy Fleece,Brushed Cotton,Recycled Poly-Cotton',
    meshType: 'hoodie',
  },
  {
    id: 3,
    name: 'Vistraa Ethereal Drape Saree',
    description: 'Bespoke 6-yard fluid drape synthesized with affective color gradients.',
    category: 'SAREE',
    price: 249.0,
    availableSizes: 'Free Size',
    fabricOptions: 'Mulberry Silk,Chanderi Georgette,Organza Weave',
    meshType: 'saree',
  },
];

export default function ProductCatalog({
  selectedProduct,
  onSelectProduct,
  selectedSize,
  onSelectSize,
  selectedFabric,
  onSelectFabric,
  activePalette,
  activeSentiment,
  onAddToCart,
}) {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetchProducts()
      .then((data) => {
        if (mounted && Array.isArray(data) && data.length > 0) {
          setProducts(data);
          onSelectProduct(data[0]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  const current = selectedProduct || products[0];
  const sizes = (current.availableSizes || 'S,M,L,XL').split(',').map((s) => s.trim());
  const fabrics = (current.fabricOptions || 'Organic Cotton,Mulberry Silk').split(',').map((f) => f.trim());

  const handleCardSelect = (prod) => {
    onSelectProduct(prod);
    const prodSizes = (prod.availableSizes || 'M').split(',');
    const prodFabrics = (prod.fabricOptions || 'Organic Cotton').split(',');
    onSelectSize(prodSizes[0].trim());
    onSelectFabric(prodFabrics[0].trim());
  };

  return (
    <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <Shirt className="w-5 h-5 text-teal-400" />
          <h2 className="text-base font-bold text-slate-100">Vistraa Garment Studio Catalog</h2>
        </div>
        <span className="text-[11px] px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30 font-medium">
          {loading ? 'Syncing Catalog...' : 'Live Studio Inventory'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {products.map((prod) => {
          const isSelected = current.id === prod.id || current.name === prod.name;
          return (
            <button
              key={prod.id || prod.name}
              type="button"
              onClick={() => handleCardSelect(prod)}
              className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-teal-500/10 border-teal-400 shadow-lg shadow-teal-500/10'
                  : 'bg-[#030712]/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-amber-400">
                    {prod.category || 'APPAREL'}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-teal-400" />}
                </div>
                <h3 className="text-sm font-bold text-slate-100 leading-snug">{prod.name}</h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{prod.description}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-800/80 flex justify-between items-center">
                <span className="text-sm font-extrabold text-teal-400">${Number(prod.price).toFixed(2)}</span>
                <span className="text-[10px] text-slate-500 uppercase">{prod.meshType || '3D Ready'}</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#030712]/90 border border-slate-800/80 rounded-xl">
        <div>
          <span className="block text-[10px] font-semibold text-slate-400 tracking-wider uppercase mb-2">
            Select Fit Size
          </span>
          <div className="flex flex-wrap gap-2">
            {sizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onSelectSize(sz)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition ${
                  selectedSize === sz
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-[10px] font-semibold text-slate-400 tracking-wider uppercase mb-2">
            Select Weave / Fabric
          </span>
          <div className="flex flex-wrap gap-2">
            {fabrics.map((fab) => (
              <button
                key={fab}
                type="button"
                onClick={() => onSelectFabric(fab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                  selectedFabric === fab
                    ? 'bg-teal-500/20 text-teal-300 border-teal-400'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                {fab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          onAddToCart({
            id: current.id,
            name: `${current.name} (${selectedFabric})`,
            price: Number(current.price),
            size: selectedSize,
            fabric: selectedFabric,
            sentiment: activeSentiment,
            palette: activePalette,
            quantity: 1,
          })
        }
        className="w-full py-3 bg-slate-800 hover:bg-slate-700 border border-teal-500/40 text-teal-300 font-bold text-xs tracking-wider uppercase rounded-xl transition flex items-center justify-center gap-2"
      >
        <ShoppingBag className="w-4 h-4" />
        <span>
          Add {current.name} ({selectedSize} · {selectedFabric}) — ${Number(current.price).toFixed(2)}
        </span>
      </button>
    </div>
  );
}
