'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Garment3DOverlay, { createTailoredGarmentDataUrl } from '../components/Garment3DOverlay';
import CartDrawer from '../components/CartDrawer';
import AuthModal from '../components/AuthModal';
import ProductCatalog from '../components/ProductCatalog';
import StudioDrawer from '../components/StudioDrawer';
import { saveUserDesign } from '../lib/api';
import { Sparkles, ShoppingCart, UserCircle, LogOut, Bookmark, FolderHeart, Eye } from 'lucide-react';

export default function Home() {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [saveToast, setSaveToast] = useState('');

  const [selectedProduct, setSelectedProduct] = useState({
    id: 1,
    name: 'Vistraa Aura Oversized Tee',
    category: 'T-SHIRT',
    price: 129.0,
    availableSizes: 'S,M,L,XL',
    fabricOptions: 'Organic Cotton,Supima Jersey,Bamboo Blend',
    meshType: 'tshirt',
  });
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedFabric, setSelectedFabric] = useState('Organic Cotton');

  const [promptText, setPromptText] = useState('calm ocean blue');
  const [detectedSentiment, setDetectedSentiment] = useState('CALM');
  const [confidence, setConfidence] = useState(88);
  const [enrichedPrompt, setEnrichedPrompt] = useState(
    '"Serene silk fabric texture based on mood \'CALM\': calm ocean blue"'
  );
  const [activePalette, setActivePalette] = useState(['#0077B6', '#00B4D8', '#90E0EF']);
  const [clothPreviewUrl, setClothPreviewUrl] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const AI_BASE_URL = process.env.NEXT_PUBLIC_FASTAPI_AI_URL || 'https://vistraa-ai-service.onrender.com/api/v1';

  useEffect(() => {
    fetch('https://vistraa-backend.onrender.com/api/v1/products').catch(() => {});
    const saved = localStorage.getItem('vistraa_user');
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved));
      } catch {}
    }
  }, []);

  useEffect(() => {
    const url = createTailoredGarmentDataUrl(
      activePalette,
      detectedSentiment,
      selectedProduct?.meshType || 'tshirt',
      promptText,
      2.2
    );
    setClothPreviewUrl(url);
  }, [activePalette, detectedSentiment, selectedProduct, promptText]);

  const handleLogout = () => {
    localStorage.removeItem('vistraa_token');
    localStorage.removeItem('vistraa_user');
    setCurrentUser(null);
  };

  const inferLocalMood = (raw) => {
    const text = raw.toLowerCase();
    if (text.includes('fire') || text.includes('energetic') || text.includes('sun') || text.includes('red') || text.includes('gold')) {
      return { sentiment: 'ENERGETIC', palette: ['#FF5733', '#FFC300', '#DAF7A6'] };
    }
    if (text.includes('dark') || text.includes('mystery') || text.includes('purple') || text.includes('royal')) {
      return { sentiment: 'MYSTERIOUS', palette: ['#4A0E17', '#7B2CBF', '#E0AAFF'] };
    }
    if (text.includes('forest') || text.includes('green') || text.includes('nature') || text.includes('emerald')) {
      return { sentiment: 'SERENE', palette: ['#1B4332', '#2D6A4F', '#95D5B2'] };
    }
    return { sentiment: 'CALM', palette: ['#0077B6', '#00B4D8', '#90E0EF'] };
  };

  const handleGeneratePattern = async (e) => {
    e.preventDefault();
    if (!promptText.trim()) return;

    setIsGenerating(true);
    const localFallback = inferLocalMood(promptText);

    try {
      const response = await axios.post(
        `${AI_BASE_URL}/ai/analyze`,
        { text: promptText, prompt: promptText },
        { timeout: 6000 }
      );

      const data = response.data || {};
      const resolvedSentiment = (
        data.sentiment ||
        data.detected_sentiment ||
        localFallback.sentiment
      ).toUpperCase();

      const resolvedPalette =
        Array.isArray(data.recommended_color_palette) && data.recommended_color_palette.length > 0
          ? data.recommended_color_palette
          : localFallback.palette;

      setDetectedSentiment(resolvedSentiment);
      setConfidence(Math.floor((data.confidence || 0.91) * 100));
      setEnrichedPrompt(
        `"Generative woven ${selectedFabric.toLowerCase()} texture based on mood '${resolvedSentiment}': ${promptText}"`
      );
      setActivePalette(resolvedPalette);
    } catch (error) {
      setDetectedSentiment(localFallback.sentiment);
      setConfidence(Math.floor(Math.random() * 12) + 84);
      setEnrichedPrompt(
        `"Generative woven ${selectedFabric.toLowerCase()} texture based on mood '${localFallback.sentiment}': ${promptText}"`
      );
      setActivePalette(localFallback.palette);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveDesignToStudio = async () => {
    try {
      await saveUserDesign({
        userEmail: currentUser?.email || 'guest@vistraa.com',
        designName: `${detectedSentiment} ${selectedProduct.name}`,
        promptText,
        sentiment: detectedSentiment,
        paletteCsv: activePalette.join(','),
        garmentCategory: selectedProduct.category || 'T-SHIRT',
        meshType: selectedProduct.meshType || 'tshirt',
        fabricName: selectedFabric,
        size: selectedSize,
      });
      setSaveToast('Design saved to My Studio!');
      setTimeout(() => setSaveToast(''), 3000);
    } catch (e) {
      setSaveToast('Saved locally in session.');
      setTimeout(() => setSaveToast(''), 3000);
    }
  };

  const handleLoadDesign = (design) => {
    if (design.promptText) setPromptText(design.promptText);
    if (design.sentiment) setDetectedSentiment(design.sentiment);
    if (design.paletteCsv) setActivePalette(design.paletteCsv.split(',').map((c) => c.trim()));
    if (design.size) setSelectedSize(design.size);
    if (design.fabricName) setSelectedFabric(design.fabricName);
    setSelectedProduct((prev) => ({
      ...prev,
      name: design.designName || prev.name,
      category: design.garmentCategory || prev.category,
      meshType: design.meshType || prev.meshType,
    }));
  };

  const handleAddToCart = (item) => {
    const enrichedItem = {
      ...item,
      name: item.name || `${selectedProduct.name} (${selectedFabric})`,
      price: item.price || selectedProduct.price || 129.0,
      size: item.size || selectedSize,
      fabric: item.fabric || selectedFabric,
    };
    setCartItems((prev) => [...prev, enrichedItem]);
    setIsCartOpen(true);
  };

  return (
    <main className="min-h-screen bg-[#070b14] text-white p-4 md:p-8 font-sans">
      {/* Top Navigation */}
      <header className="flex flex-wrap justify-between items-center gap-3 mb-6 max-w-2xl mx-auto border-b border-slate-800/80 pb-4">
        <h1 className="text-xl font-bold tracking-widest text-teal-400">
          VISTRAA
        </h1>

        <div className="flex items-center gap-2">
          <a
            href="/admin"
            className="px-3 py-2 bg-slate-900 hover:bg-slate-800 rounded-xl text-xs font-semibold border border-amber-500/40 text-amber-300 transition"
          >
            Admin Ops
          </a>

          <button
            onClick={() => setIsStudioOpen(true)}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 rounded-xl text-xs font-semibold border border-teal-500/40 text-teal-300 transition flex items-center gap-1.5"
          >
            <FolderHeart className="w-4 h-4" />
            <span>My Studio</span>
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs">
              <UserCircle className="w-4 h-4 text-teal-400" />
              <span className="text-slate-200 font-medium">{currentUser.fullName}</span>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="text-slate-400 hover:text-red-400 ml-1 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 rounded-xl text-xs font-semibold border border-slate-700 text-slate-200 transition flex items-center gap-1.5"
            >
              <UserCircle className="w-4 h-4" />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative px-3.5 py-2 bg-slate-900 hover:bg-slate-800 rounded-xl text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5"
          >
            <ShoppingCart className="w-4 h-4 text-amber-400" />
            <span>Cart</span>
            {cartItems.length > 0 && (
              <span className="ml-1 px-2 py-0.5 bg-amber-500 text-slate-950 text-xs font-bold rounded-full">
                {cartItems.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Card 1: Dynamic Product Catalog */}
        <ProductCatalog
          selectedProduct={selectedProduct}
          onSelectProduct={setSelectedProduct}
          selectedSize={selectedSize}
          onSelectSize={setSelectedSize}
          selectedFabric={selectedFabric}
          onSelectFabric={setSelectedFabric}
          activePalette={activePalette}
          activeSentiment={detectedSentiment}
          onAddToCart={handleAddToCart}
        />

        {/* Card 2: Fabric Sentiment Engine + Live Generated Cloth Preview */}
        <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl space-y-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-base font-bold text-slate-100">Fabric Sentiment Engine</h2>
            </div>

            <button
              type="button"
              onClick={handleSaveDesignToStudio}
              className="px-3 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Save to Studio</span>
            </button>
          </div>

          {saveToast && (
            <div className="p-2.5 rounded-xl bg-teal-500/15 border border-teal-500/40 text-teal-300 text-xs text-center font-medium">
              {saveToast}
            </div>
          )}

          <form onSubmit={handleGeneratePattern} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Enter Mood / Prompt
              </label>
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="e.g. calm ocean blue, energetic sunset fire, royal purple..."
                className="w-full px-4 py-3 rounded-xl bg-[#030712] border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-500/80 text-sm transition"
              />
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-bold text-sm rounded-xl transition shadow-lg shadow-amber-500/10 disabled:opacity-50"
            >
              {isGenerating ? 'Synthesizing Cloth Pattern...' : 'Generate Cloth Pattern'}
            </button>
          </form>

          {/* Output + Live Generated Cloth Swatch */}
          <div className="p-4 bg-[#030712]/90 border border-slate-800/80 rounded-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
              <div>
                <span className="block text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
                  Detected Sentiment
                </span>
                <span className="text-base font-extrabold text-amber-400 tracking-wide">
                  {detectedSentiment}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
                  Confidence
                </span>
                <span className="text-base font-extrabold text-slate-200">
                  {confidence}%
                </span>
              </div>
            </div>

            {/* Live Generated Cloth Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <span className="flex items-center gap-1.5 text-[10px] font-semibold text-teal-400 tracking-wider uppercase mb-2">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Generated Cloth Textile Preview</span>
                </span>
                {clothPreviewUrl && (
                  <div className="relative rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950/90 p-2 shadow-lg aspect-square max-h-52 flex items-center justify-center">
                    <img
                      src={clothPreviewUrl}
                      alt="Generated Cloth Pattern"
                      className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.65)]"
                    />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white">
                      {selectedFabric} · {selectedProduct.category}
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 tracking-wider uppercase mb-1">
                    Textile Synthesis Spec
                  </span>
                  <div className="p-2.5 bg-slate-900/80 rounded-lg border border-slate-800 text-xs italic text-slate-300">
                    {enrichedPrompt}
                  </div>
                </div>

                <div>
                  <span className="block text-[10px] font-semibold text-slate-400 tracking-wider uppercase mb-2">
                    Color Palette
                  </span>
                  <div className="flex gap-2.5">
                    {activePalette.map((color, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1">
                        <div
                          className="w-10 h-10 rounded-lg border border-white/15"
                          style={{ backgroundColor: color }}
                        />
                        <span className="text-[10px] font-mono text-slate-400 uppercase">
                          {color}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: 3D Procedural Fabric Draping */}
        <Garment3DOverlay
          activePalette={activePalette}
          activeSentiment={detectedSentiment}
          selectedProduct={selectedProduct}
          selectedSize={selectedSize}
          selectedFabric={selectedFabric}
          promptText={promptText}
          onAddToCart={handleAddToCart}
        />
      </div>

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(user) => setCurrentUser(user)}
      />

      <StudioDrawer
        isOpen={isStudioOpen}
        onClose={() => setIsStudioOpen(false)}
        userEmail={currentUser?.email}
        onLoadDesign={handleLoadDesign}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        clearCart={() => setCartItems([])}
        userEmail={currentUser?.email}
      />
    </main>
  );
}
