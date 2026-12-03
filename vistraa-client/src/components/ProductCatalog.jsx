'use client';

import React, { useEffect, useState } from 'react';
import { fetchProducts } from '../lib/api';
import { Shirt, Check, ShoppingBag } from 'lucide-react';

const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: 'Vistraa Aura Oversized Tee',
    category: 'T-SHIRT',
    price: 129.0,
    description: 'AI-dyed breathable streetwear t-shirt adapted to your emotional palette.',
    availableSizes: 'S,M,L,XL',
    fabricOptions: 'Organic Cotton,Supima Jersey,Bamboo Blend',
    meshType: 'tshirt',
  },
  {
    id: 2,
    name: 'Vistraa Nebula Heavyweight Hoodie',
    category: 'HOODIE',
    price: 189.0,
    description: '450 GSM luxury French terry hoodie with dynamic generative weave.',
    availableSizes: 'S,M,L,XL',
    fabricOptions: 'Heavy Fleece,Brushed Cotton,Recycled Poly-Cotton',
    meshType: 'hoodie',
  },
  {
    id: 3,
    name: 'Vistraa Ethereal Drape Saree',
    category: 'SAREE',
    price: 249.0,
    description: 'Bespoke 6-yard fluid drape synthesized with affective color gradients.',
    availableSizes: 'FREE SIZE',
    fabricOptions: 'Mulberry Silk,Georgette Crepe,Organza Weave',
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
  const [catalogStatus, setCatalogStatus] = useState('Studio Catalog Ready');

  useEffect(() => {
    let mounted = true;
    fetchProducts()
      .then((data) => {
        if (mounted && Array.isArray(data) && data.length > 0) {
          setProducts(data);
          setCatalogStatus('Live Cloud Synced');
        }
      })
      .catch(() => {
        if (mounted) setCatalogStatus('Studio Catalog Ready');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const current = selectedProduct || products[0];
  const sizes = (current.availableSizes || 'S,M,L,XL').split(',').map((s) => s.trim());
  const fabrics = (current.fabricOptions || 'Organic Cotton,Mulberry Silk').split(',').map((f) => f.trim());

  const handleCardSelect = (prod) => {
    onSelectProduct(prod);
    const nextSizes = (prod.availableSizes || 'M').split(',').map((s) => s.trim());
    const nextFabrics = (prod.fabricOptions || 'Organic Cotton').split(',').map((f) => f.trim());
    onSelectSize(nextSizes.includes('M') ? 'M' : nextSizes[0]);
    onSelectFabric(nextFabrics[0]);
  };

  return (
    <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl space-y-5">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <Shirt className="w-5 h-5 text-teal-400" />
          <h2 className="text-base font-bold text-slate-100">Vistraa Garment Studio Catalog</h2>
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/30">
          {catalogStatus}
        </span>
      </div>

      {/* Silhouette Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {products.map((prod) => {
          const isSelected = current.id === prod.id;
          return (
            <button
              key={prod.id}
              type="button"
              onClick={() => handleCardSelect(prod)}
              className={`text-left p-4 rounded-xl border transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-teal-500/10 border-teal-400 shadow-lg shadow-teal-500/10'
                  : 'bg-[#030712]/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-amber-400">
                    {prod.category}
                  </span>
                  {isSelected && <Check className="w-4 h-4 text-teal-400" />}
                </div>
                <h3 className="text-sm font-bold text-slate-100 leading-snug">{prod.name}</h3>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{prod.description}</p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800/80 flex justify-between items-center">
                <span className="text-sm font-extrabold text-teal-400">
                  ${Number(prod.price).toFixed(2)}
                </span>
                <span className="text-[10px] text-slate-500 uppercase">{prod.meshType}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Size & Fabric Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#030712]/90 border border-slate-800 rounded-xl">
        <div>
          <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Select Fit Size
          </label>
          <div className="flex flex-wrap gap-2">
            {sizes.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onSelectSize(sz)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                  selectedSize === sz
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Select Weave / Fabric
          </label>
          <div className="flex flex-wrap gap-2">
            {fabrics.map((fab) => (
              <button
                key={fab}
                type="button"
                onClick={() => onSelectFabric(fab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                  selectedFabric === fab
                    ? 'bg-teal-500/20 text-teal-300 border-teal-400'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {fab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Add */}
      <button
        type="button"
        onClick={() =>
          onAddToCart({
            name: `${current.name} (${selectedFabric})`,
            price: current.price,
            size: selectedSize,
            fabric: selectedFabric,
            sentiment: activeSentiment,
            palette: activePalette,
          })
        }
        className="w-full py-3 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition"
      >
        <ShoppingBag className="w-4 h-4" />
        <span>
          Add {current.name} ({selectedSize} · {selectedFabric}) — ${Number(current.price).toFixed(2)}
        </span>
      </button>
    </div>
  );
}
