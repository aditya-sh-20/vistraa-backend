'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Layers, Camera, Sliders, MoveVertical, Sparkles } from 'lucide-react';

export function resolveRichPaletteAndStyle(promptText = '', apiPalette = null, sentiment = 'CALM') {
  const t = (promptText || '').toLowerCase().trim();

  if (t.includes('red') || t.includes('crimson') || t.includes('maroon') || t.includes('blood')) {
    return { palette: ['#7F1D1D', '#DC2626', '#FBBF24'], style: 'ROYAL_MANDALA', sentiment: 'PASSIONATE' };
  }
  if (t.includes('black') || t.includes('dark') || t.includes('goth') || t.includes('shadow') || t.includes('midnight')) {
    return { palette: ['#090D16', '#312E81', '#38BDF8'], style: 'CYBER_GEOMETRIC', sentiment: 'MYSTERIOUS' };
  }
  if (t.includes('gold') || t.includes('royal') || t.includes('yellow') || t.includes('amber') || t.includes('diwali')) {
    return { palette: ['#78350F', '#D97706', '#FEF08A'], style: 'ROYAL_MANDALA', sentiment: 'REGAL' };
  }
  if (t.includes('purple') || t.includes('violet') || t.includes('lavender') || t.includes('galaxy') || t.includes('cosmic')) {
    return { palette: ['#3B0764', '#9333EA', '#F472B6'], style: 'GALAXY_NEBULA', sentiment: 'COSMIC' };
  }
  if (t.includes('pink') || t.includes('rose') || t.includes('magenta') || t.includes('floral') || t.includes('sakura')) {
    return { palette: ['#831843', '#EC4899', '#FBCFE8'], style: 'BOTANICAL_FLORAL', sentiment: 'ROMANTIC' };
  }
  if (t.includes('green') || t.includes('emerald') || t.includes('forest') || t.includes('nature') || t.includes('mint')) {
    return { palette: ['#064E3B', '#10B981', '#A7F3D0'], style: 'BOTANICAL_FLORAL', sentiment: 'SERENE' };
  }
  if (t.includes('fire') || t.includes('orange') || t.includes('sunset') || t.includes('neon') || t.includes('energetic')) {
    return { palette: ['#9A3412', '#F97316', '#FDE047'], style: 'CYBER_GEOMETRIC', sentiment: 'ENERGETIC' };
  }
  if (t.includes('white') || t.includes('silver') || t.includes('pearl') || t.includes('ivory')) {
    return { palette: ['#1E293B', '#94A3B8', '#F8FAFC'], style: 'SILK_WAVES', sentiment: 'MINIMAL' };
  }

  if (Array.isArray(apiPalette) && apiPalette.length >= 3 && !t.includes('ocean') && !t.includes('blue')) {
    return { palette: apiPalette, style: 'CYBER_GEOMETRIC', sentiment: sentiment || 'CUSTOM' };
  }

  return { palette: ['#0C4A6E', '#0284C7', '#7DD3FC'], style: 'SILK_WAVES', sentiment: 'CALM' };
}

function drawRichTextileArtwork(ctx, w, h, palette, style, patternScale = 2.2) {
  const c1 = palette?.[0] || '#0C4A6E';
  const c2 = palette?.[1] || '#0284C7';
  const c3 = palette?.[2] || '#7DD3FC';

  // Rich multi-stop base fabric dye
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.5, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const scaleFactor = Math.max(0.6, patternScale / 2.2);

  if (style === 'ROYAL_MANDALA') {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.48);
    for (let ring = 1; ring <= 6; ring++) {
      const r = ring * (w * 0.058) * scaleFactor;
      const petals = ring * 10;
      ctx.strokeStyle = ring % 2 === 0 ? '#FDE047' : c3;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      for (let p = 0; p < petals; p++) {
        const ang = (p / petals) * Math.PI * 2;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = p % 2 === 0 ? c3 : '#FFFFFF';
        ctx.globalAlpha = 0.52;
        ctx.beginPath();
        ctx.ellipse(r, 0, r * 0.15, r * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  } else if (style === 'CYBER_GEOMETRIC') {
    // Diagonal streetwear stripes + bold central diamond crest
    const step = Math.round(44 / scaleFactor);
    for (let i = -w; i < w * 2; i += step) {
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.strokeStyle = (i / step) % 2 === 0 ? c3 : '#FFFFFF';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.42, h * 0.5);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(w * 0.5, h * 0.46);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.8;
    ctx.strokeRect(-w * 0.12, -w * 0.12, w * 0.24, w * 0.24);
    ctx.fillStyle = c1;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(-w * 0.09, -w * 0.09, w * 0.18, w * 0.18);
    ctx.restore();
  } else if (style === 'BOTANICAL_FLORAL' || style === 'GALAXY_NEBULA') {
    const count = Math.round(28 * scaleFactor);
    for (let i = 0; i < count; i++) {
      const cx = ((i * 137) % 100) / 100 * w;
      const cy = ((i * 251) % 100) / 100 * h;
      const rad = (18 + (i % 5) * 9) * scaleFactor;
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.45, c3);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Rich multi-tone silk wave ribbons
    for (let row = 0; row < 20; row++) {
      const yBase = (row / 20) * h;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= w; x += 14) {
        const wave = Math.sin(x * 0.024 * scaleFactor + row * 0.7) * 20;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle = row % 2 === 0 ? '#FFFFFF' : c3;
      ctx.lineWidth = row % 3 === 0 ? 3.5 : 2;
      ctx.globalAlpha = 0.45;
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
}

function traceGarmentSilhouettePath(ctx, w, h, meshType) {
  ctx.beginPath();
  if (meshType === 'hoodie') {
    ctx.moveTo(w * 0.36, h * 0.10);
    ctx.quadraticCurveTo(w * 0.5, h * 0.01, w * 0.64, h * 0.10);
    ctx.lineTo(w * 0.75, h * 0.15);
    ctx.lineTo(w * 0.95, h * 0.56);
    ctx.lineTo(w * 0.83, h * 0.61);
    ctx.lineTo(w * 0.72, h * 0.33);
    ctx.lineTo(w * 0.72, h * 0.92);
    ctx.lineTo(w * 0.28, h * 0.92);
    ctx.lineTo(w * 0.28, h * 0.33);
    ctx.lineTo(w * 0.17, h * 0.61);
    ctx.lineTo(w * 0.05, h * 0.56);
    ctx.lineTo(w * 0.25, h * 0.15);
    ctx.closePath();
  } else if (meshType === 'saree') {
    ctx.moveTo(w * 0.34, h * 0.10);
    ctx.quadraticCurveTo(w * 0.5, h * 0.21, w * 0.66, h * 0.10);
    ctx.lineTo(w * 0.78, h * 0.16);
    ctx.lineTo(w * 0.86, h * 0.36);
    ctx.lineTo(w * 0.73, h * 0.38);
    ctx.lineTo(w * 0.76, h * 0.95);
    ctx.lineTo(w * 0.24, h * 0.95);
    ctx.lineTo(w * 0.30, h * 0.44);
    ctx.lineTo(w * 0.14, h * 0.20);
    ctx.lineTo(w * 0.26, h * 0.12);
    ctx.closePath();
  } else {
    ctx.moveTo(w * 0.36, h * 0.10);
    ctx.quadraticCurveTo(w * 0.5, h * 0.22, w * 0.64, h * 0.10);
    ctx.lineTo(w * 0.77, h * 0.15);
    ctx.lineTo(w * 0.94, h * 0.38);
    ctx.lineTo(w * 0.81, h * 0.45);
    ctx.lineTo(w * 0.71, h * 0.32);
    ctx.lineTo(w * 0.71, h * 0.92);
    ctx.lineTo(w * 0.29, h * 0.92);
    ctx.lineTo(w * 0.29, h * 0.32);
    ctx.lineTo(w * 0.19, h * 0.45);
    ctx.lineTo(w * 0.06, h * 0.38);
    ctx.lineTo(w * 0.23, h * 0.15);
    ctx.closePath();
  }
}

function drawGarmentDetails(ctx, w, h, meshType, palette) {
  const accent = palette?.[2] || '#FFFFFF';
  ctx.save();

  // 3D cylindrical torso shading
  const bodyShade = ctx.createLinearGradient(w * 0.24, 0, w * 0.76, 0);
  bodyShade.addColorStop(0, 'rgba(0,0,0,0.34)');
  bodyShade.addColorStop(0.25, 'rgba(255,255,255,0.06)');
  bodyShade.addColorStop(0.5, 'rgba(255,255,255,0.14)');
  bodyShade.addColorStop(0.75, 'rgba(255,255,255,0.05)');
  bodyShade.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = bodyShade;
  ctx.fillRect(0, 0, w, h);

  if (meshType === 'hoodie') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.13, w * 0.11, h * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.17);
    ctx.lineTo(w * 0.45, h * 0.33);
    ctx.moveTo(w * 0.54, h * 0.17);
    ctx.lineTo(w * 0.55, h * 0.33);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.36, h * 0.66);
    ctx.lineTo(w * 0.64, h * 0.66);
    ctx.lineTo(w * 0.67, h * 0.85);
    ctx.lineTo(w * 0.33, h * 0.85);
    ctx.closePath();
    ctx.stroke();
  } else if (meshType === 'saree') {
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(w * 0.20, h * 0.16);
    ctx.lineTo(w * 0.74, h * 0.74);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.36, h * 0.10);
    ctx.quadraticCurveTo(w * 0.5, h * 0.22, w * 0.64, h * 0.10);
    ctx.stroke();
  }

  traceGarmentSilhouettePath(ctx, w, h, meshType);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.85;
  ctx.stroke();
  ctx.restore();
}

export function renderGarmentToCanvas(canvas, palette, style, meshType = 'tshirt', patternScale = 2.2) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  traceGarmentSilhouettePath(ctx, w, h, meshType);
  ctx.clip();
  drawRichTextileArtwork(ctx, w, h, palette, style, patternScale);
  drawGarmentDetails(ctx, w, h, meshType, palette);
  ctx.restore();
  return canvas;
}

export function createTailoredGarmentDataUrl(
  palette,
  sentiment,
  meshType = 'tshirt',
  promptText = '',
  patternScale = 2.2
) {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 640;
  const resolved = resolveRichPaletteAndStyle(promptText, palette, sentiment);
  renderGarmentToCanvas(canvas, resolved.palette, resolved.style, meshType, patternScale);
  return canvas.toDataURL('image/png');
}

export default function Garment3DOverlay({
  activePalette,
  activeSentiment,
  selectedProduct,
  selectedSize,
  selectedFabric,
  promptText = '',
  onAddToCart,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const meshRef = useRef(null);
  const materialRef = useRef(null);
  const textureCanvasRef = useRef(null);
  const poseDetectedRef = useRef(false);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [patternScale, setPatternScale] = useState(2.2);
  const [fabricOpacity, setFabricOpacity] = useState(0.95);
  const [verticalOffset, setVerticalOffset] = useState(-0.48);
  const [meshScaleMult, setMeshScaleMult] = useState(1.32);

  const meshType = selectedProduct?.meshType || 'tshirt';
  const garmentName = selectedProduct?.name || 'Vistraa Custom Garment';
  const garmentPrice = selectedProduct?.price || 129.0;

  const createSyncCanvasTexture = () => {
    const texCanvas = textureCanvasRef.current || document.createElement('canvas');
    texCanvas.width = 640;
    texCanvas.height = 640;
    textureCanvasRef.current = texCanvas;

    const resolved = resolveRichPaletteAndStyle(promptText, activePalette, activeSentiment);
    renderGarmentToCanvas(texCanvas, resolved.palette, resolved.style, meshType, patternScale);

    const texture = new THREE.CanvasTexture(texCanvas);
    texture.needsUpdate = true;
    return texture;
  };

  useEffect(() => {
    if (!isCameraActive) return;

    let animationFrameId;
    let stream;
    let poseInstance;
    let isMounted = true;

    const initTryOn = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        });

        if (!isMounted) return;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        const canvas = canvasRef.current;
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setSize(640, 480);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, 640 / 480, 0.1, 100);
        camera.position.z = 3.2;

        const geometry = new THREE.PlaneGeometry(1.9, 1.9, 24, 24);
        const pos = geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const curveZ = Math.max(0, 1 - (x * x) / 0.9) * 0.18;
          pos.setZ(i, curveZ);
        }
        geometry.computeVertexNormals();

        const material = new THREE.MeshBasicMaterial({
          map: createSyncCanvasTexture(),
          transparent: true,
          opacity: fabricOpacity,
          depthWrite: false,
          side: THREE.DoubleSide,
        });

        const garmentMesh = new THREE.Mesh(geometry, material);
        garmentMesh.position.set(0, verticalOffset, 0);
        garmentMesh.scale.set(meshScaleMult, meshScaleMult, 1);
        scene.add(garmentMesh);

        meshRef.current = garmentMesh;
        materialRef.current = material;

        // Shoulder-Only Pose Anchoring (uses ONLY shoulders 11 & 12 so out-of-frame hips NEVER pull garment down!)
        try {
          const mpPose = await import('@mediapipe/pose');
          const PoseConstructor = mpPose.Pose || window.Pose;
          if (PoseConstructor) {
            poseInstance = new PoseConstructor({
              locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`,
            });
            poseInstance.setOptions({
              modelComplexity: 1,
              smoothLandmarks: true,
              minDetectionConfidence: 0.6,
              minTrackingConfidence: 0.6,
            });
            poseInstance.onResults((results) => {
              if (results.poseLandmarks && meshRef.current) {
                const leftShoulder = results.poseLandmarks[11];
                const rightShoulder = results.poseLandmarks[12];

                if (
                  leftShoulder &&
                  rightShoulder &&
                  leftShoulder.visibility > 0.55 &&
                  rightShoulder.visibility > 0.55
                ) {
                  poseDetectedRef.current = true;
                  const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
                  const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;
                  const shoulderWidth = Math.max(0.22, Math.abs(leftShoulder.x - rightShoulder.x));

                  // Convert normalized shoulder center into Three.js world space
                  const worldX = -(shoulderMidX - 0.5) * 3.0;
                  const shoulderWorldY = -(shoulderMidY - 0.5) * 2.35;

                  // Proportional garment size purely from shoulder span (immune to cut-off hips)
                  const scaleBase = Math.max(1.25, Math.min(2.1, shoulderWidth * 3.85)) * (meshScaleMult / 1.32);

                  // Top collar of garment sits at +0.38 of mesh height -> place mesh center 0.38 * scaleBase below shoulders
                  const worldY = shoulderWorldY - scaleBase * 0.42;

                  meshRef.current.position.x += (worldX - meshRef.current.position.x) * 0.35;
                  meshRef.current.position.y += (worldY - meshRef.current.position.y) * 0.35;
                  meshRef.current.scale.x += (scaleBase - meshRef.current.scale.x) * 0.3;
                  meshRef.current.scale.y += (scaleBase - meshRef.current.scale.y) * 0.3;

                  // Keep garment upright & natural (clamp slight shoulder lean to +-8 deg)
                  const rawSlope = (rightShoulder.y - leftShoulder.y) / Math.max(0.15, shoulderWidth);
                  meshRef.current.rotation.z = Math.max(-0.14, Math.min(0.14, rawSlope * 0.35));
                }
              }
            });
          }
        } catch {}

        let frameCounter = 0;
        const renderLoop = async () => {
          if (!isMounted) return;
          frameCounter++;
          if (!poseDetectedRef.current && meshRef.current) {
            meshRef.current.position.y = verticalOffset;
            meshRef.current.scale.set(meshScaleMult, meshScaleMult, 1);
          }
          if (poseInstance && video.readyState >= 2 && frameCounter % 3 === 0) {
            try {
              await poseInstance.send({ image: video });
            } catch {}
          }
          renderer.render(scene, camera);
          animationFrameId = requestAnimationFrame(renderLoop);
        };

        renderLoop();
      } catch (err) {
        setCameraError('Camera access denied or unavailable. Please allow webcam permissions.');
        setIsCameraActive(false);
      }
    };

    initTryOn();

    return () => {
      isMounted = false;
      poseDetectedRef.current = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (poseInstance && poseInstance.close) {
        try {
          poseInstance.close();
        } catch {}
      }
    };
  }, [isCameraActive]);

  // Synchronous zero-delay texture re-render whenever color, prompt, garment, or sliders change!
  useEffect(() => {
    if (materialRef.current) {
      const tex = createSyncCanvasTexture();
      materialRef.current.map = tex;
      materialRef.current.opacity = fabricOpacity;
      materialRef.current.needsUpdate = true;
    }
  }, [activePalette, activeSentiment, meshType, promptText, patternScale, fabricOpacity]);

  return (
    <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-teal-400" />
          <div>
            <h2 className="text-base font-bold text-slate-100">3D Virtual Try-On Studio</h2>
            <p className="text-[11px] text-teal-400/90">
              {garmentName} · Fit {selectedSize} · {selectedFabric}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setCameraError('');
            setIsCameraActive(!isCameraActive);
          }}
          className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
            isCameraActive
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-teal-500 hover:bg-teal-400 text-slate-950'
          }`}
        >
          <Camera className="w-4 h-4" />
          {isCameraActive ? 'Stop 3D Try-On' : 'Try On Live Camera'}
        </button>
      </div>

      {cameraError && (
        <div className="p-3 bg-red-500/10 border border-red-500/40 rounded-xl text-xs text-red-300">
          {cameraError}
        </div>
      )}

      {/* Viewport */}
      <div className="relative w-full aspect-[4/3] max-w-lg mx-auto bg-[#030712] rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center">
        {!isCameraActive && (
          <div className="text-center p-6 space-y-2">
            <Sparkles className="w-7 h-7 text-teal-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-200">
              Tailored {meshType.toUpperCase()} Ready for Live Fitting
            </p>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Click &quot;Try On Live Camera&quot; to wear your custom designed {meshType} live.
            </p>
          </div>
        )}

        <video
          ref={videoRef}
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
            isCameraActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          playsInline
          muted
        />

        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className={`absolute inset-0 w-full h-full pointer-events-none ${
            isCameraActive ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {isCameraActive && (
          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-950/85 border border-teal-500/40 text-[11px] text-teal-300 font-semibold">
            {meshType.toUpperCase()} LIVE FIT · {selectedSize}
          </div>
        )}
      </div>

      {/* Fit & Material Controls */}
      <div className="p-4 bg-[#030712]/90 border border-slate-800 rounded-xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
          <Sliders className="w-3.5 h-3.5" />
          <span>FIT ALIGNMENT & PRINT DENSITY</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Fabric Opacity</span>
              <span className="text-slate-200">{Math.round(fabricOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1"
              step="0.04"
              value={fabricOpacity}
              onChange={(e) => setFabricOpacity(parseFloat(e.target.value))}
              className="w-full accent-teal-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Print Motif Scale</span>
              <span className="text-slate-200">{patternScale.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="1"
              max="4"
              step="0.2"
              value={patternScale}
              onChange={(e) => setPatternScale(parseFloat(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span className="flex items-center gap-1">
                <MoveVertical className="w-3 h-3" /> Collar / Chest Drop
              </span>
              <span className="text-slate-200">{verticalOffset.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="-1.10"
              max="-0.15"
              step="0.04"
              value={verticalOffset}
              onChange={(e) => {
                poseDetectedRef.current = false;
                setVerticalOffset(parseFloat(e.target.value));
              }}
              className="w-full accent-teal-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Shoulder Width / Fit</span>
              <span className="text-slate-200">{meshScaleMult.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.9"
              max="1.9"
              step="0.05"
              value={meshScaleMult}
              onChange={(e) => {
                poseDetectedRef.current = false;
                setMeshScaleMult(parseFloat(e.target.value));
              }}
              className="w-full accent-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Add to Cart Button */}
      <button
        type="button"
        onClick={() =>
          onAddToCart({
            name: `${garmentName} (${selectedFabric})`,
            price: garmentPrice,
            size: selectedSize,
            fabric: selectedFabric,
            sentiment: activeSentiment,
            palette: activePalette,
          })
        }
        className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm rounded-xl transition"
      >
        Add {garmentName} ({selectedSize}) — ${Number(garmentPrice).toFixed(2)} USD
      </button>
    </div>
  );
}
