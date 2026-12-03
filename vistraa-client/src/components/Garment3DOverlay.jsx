'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Layers, Camera, Sliders, MoveVertical, Sparkles } from 'lucide-react';

function drawRichTextileArtwork(ctx, w, h, palette, sentiment, promptText = '', patternScale = 2.0) {
  const c1 = palette?.[0] || '#0077B6';
  const c2 = palette?.[1] || '#00B4D8';
  const c3 = palette?.[2] || '#90E0EF';
  const text = (promptText || '').toLowerCase();

  // Base rich gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.55, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft radial glow in chest center
  const radial = ctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.42, w * 0.55);
  radial.addColorStop(0, 'rgba(255,255,255,0.22)');
  radial.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, w, h);

  const density = Math.max(4, Math.round(6 * (patternScale / 2)));

  // Style 1: Mandala / Floral / Royal / Saree / Ethnic
  if (
    text.includes('royal') ||
    text.includes('mandala') ||
    text.includes('flower') ||
    text.includes('floral') ||
    text.includes('gold') ||
    text.includes('ethnic') ||
    sentiment === 'MYSTERIOUS'
  ) {
    ctx.save();
    ctx.translate(w * 0.5, h * 0.46);
    for (let ring = 1; ring <= 5; ring++) {
      const r = ring * (w * 0.068);
      const petals = ring * 8;
      ctx.strokeStyle = ring % 2 === 0 ? c3 : '#FDE68A';
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      for (let p = 0; p < petals; p++) {
        const ang = (p / petals) * Math.PI * 2;
        ctx.save();
        ctx.rotate(ang);
        ctx.fillStyle = p % 2 === 0 ? c3 : c1;
        ctx.globalAlpha = 0.42;
        ctx.beginPath();
        ctx.ellipse(r, 0, r * 0.16, r * 0.07, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // Style 2: Cyber / Neon / Fire / Geometric Streetwear
  else if (
    text.includes('fire') ||
    text.includes('cyber') ||
    text.includes('neon') ||
    text.includes('street') ||
    text.includes('energetic') ||
    sentiment === 'ENERGETIC'
  ) {
    for (let i = -w; i < w * 2; i += Math.round(w / density)) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = i % 2 === 0 ? c3 : '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.45, h * 0.5);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.restore();
    }
    // Bold chest emblem geometry
    ctx.save();
    ctx.translate(w * 0.5, h * 0.44);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.65;
    ctx.strokeRect(-w * 0.13, -w * 0.13, w * 0.26, w * 0.26);
    ctx.rotate(Math.PI / 6);
    ctx.strokeStyle = c3;
    ctx.strokeRect(-w * 0.11, -w * 0.11, w * 0.22, w * 0.22);
    ctx.restore();
  }
  // Style 3: Fluid Silk Waves / Ocean / Abstract Marble
  else {
    for (let row = 0; row < 18; row++) {
      const yBase = (row / 18) * h;
      ctx.beginPath();
      ctx.moveTo(0, yBase);
      for (let x = 0; x <= w; x += 16) {
        const wave =
          Math.sin(x * 0.022 * (patternScale / 2) + row * 0.65) * 18 +
          Math.cos(x * 0.01 - row) * 8;
        ctx.lineTo(x, yBase + wave);
      }
      ctx.strokeStyle = row % 2 === 0 ? '#FFFFFF' : c3;
      ctx.lineWidth = row % 3 === 0 ? 3 : 1.6;
      ctx.globalAlpha = 0.34;
      ctx.stroke();
    }
  }

  // Subtle woven fabric micro-grain
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = '#000000';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }
  ctx.globalAlpha = 1;
}

function traceGarmentSilhouettePath(ctx, w, h, meshType) {
  ctx.beginPath();
  if (meshType === 'hoodie') {
    // Hood + Shoulders + Long Sleeves + Ribbed Waist
    ctx.moveTo(w * 0.36, h * 0.13);
    ctx.quadraticCurveTo(w * 0.5, h * 0.02, w * 0.64, h * 0.13); // Hood top
    ctx.lineTo(w * 0.74, h * 0.18); // Right shoulder
    ctx.lineTo(w * 0.94, h * 0.56); // Right outer sleeve
    ctx.lineTo(w * 0.83, h * 0.60); // Right cuff
    ctx.lineTo(w * 0.72, h * 0.34); // Right underarm
    ctx.lineTo(w * 0.72, h * 0.90); // Right torso
    ctx.lineTo(w * 0.28, h * 0.90); // Bottom ribbed hem
    ctx.lineTo(w * 0.28, h * 0.34); // Left torso
    ctx.lineTo(w * 0.17, h * 0.60); // Left cuff
    ctx.lineTo(w * 0.06, h * 0.56); // Left outer sleeve
    ctx.lineTo(w * 0.26, h * 0.18); // Left shoulder
    ctx.closePath();
  } else if (meshType === 'saree') {
    // Asymmetric Saree Blouse + Diagonal Pleated Pallu Drape
    ctx.moveTo(w * 0.34, h * 0.12);
    ctx.quadraticCurveTo(w * 0.5, h * 0.22, w * 0.66, h * 0.12); // Neckline
    ctx.lineTo(w * 0.78, h * 0.18);
    ctx.lineTo(w * 0.86, h * 0.36);
    ctx.lineTo(w * 0.73, h * 0.38);
    ctx.lineTo(w * 0.76, h * 0.94); // Skirt drape right
    ctx.lineTo(w * 0.24, h * 0.94); // Skirt drape left
    ctx.lineTo(w * 0.30, h * 0.44);
    ctx.lineTo(w * 0.14, h * 0.22); // Flowing pallu shoulder
    ctx.lineTo(w * 0.26, h * 0.14);
    ctx.closePath();
  } else {
    // Tailored Crewneck Streetwear T-Shirt
    ctx.moveTo(w * 0.37, h * 0.12);
    ctx.quadraticCurveTo(w * 0.5, h * 0.23, w * 0.63, h * 0.12); // Crewneck scoop
    ctx.lineTo(w * 0.76, h * 0.17); // Right shoulder
    ctx.lineTo(w * 0.93, h * 0.38); // Right sleeve outer
    ctx.lineTo(w * 0.81, h * 0.45); // Right sleeve cuff
    ctx.lineTo(w * 0.71, h * 0.33); // Right underarm
    ctx.lineTo(w * 0.71, h * 0.90); // Right side seam
    ctx.lineTo(w * 0.29, h * 0.90); // Bottom hem
    ctx.lineTo(w * 0.29, h * 0.33); // Left side seam
    ctx.lineTo(w * 0.19, h * 0.45); // Left sleeve cuff
    ctx.lineTo(w * 0.07, h * 0.38); // Left sleeve outer
    ctx.lineTo(w * 0.24, h * 0.17); // Left shoulder
    ctx.closePath();
  }
}

function drawGarmentDetails(ctx, w, h, meshType, palette) {
  const accent = palette?.[2] || '#FFFFFF';
  ctx.save();

  // Realistic 3D torso cylinder shading (gives depth so it looks like real clothing, not flat)
  const bodyShade = ctx.createLinearGradient(w * 0.25, 0, w * 0.75, 0);
  bodyShade.addColorStop(0, 'rgba(0,0,0,0.32)');
  bodyShade.addColorStop(0.25, 'rgba(255,255,255,0.08)');
  bodyShade.addColorStop(0.5, 'rgba(255,255,255,0.16)');
  bodyShade.addColorStop(0.75, 'rgba(255,255,255,0.06)');
  bodyShade.addColorStop(1, 'rgba(0,0,0,0.34)');
  ctx.fillStyle = bodyShade;
  ctx.fillRect(0, 0, w, h);

  // Subtle fabric drape folds
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  [0.38, 0.5, 0.62].forEach((rx) => {
    ctx.beginPath();
    ctx.moveTo(w * rx, h * 0.28);
    ctx.quadraticCurveTo(w * (rx + 0.015), h * 0.58, w * (rx - 0.01), h * 0.86);
    ctx.stroke();
  });

  if (meshType === 'hoodie') {
    // Hood inner shadow + drawstrings + kangaroo pocket
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.15, w * 0.11, h * 0.05, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drawstrings
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.46, h * 0.19);
    ctx.lineTo(w * 0.45, h * 0.34);
    ctx.moveTo(w * 0.54, h * 0.19);
    ctx.lineTo(w * 0.55, h * 0.34);
    ctx.stroke();

    // Kangaroo pocket
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.36, h * 0.66);
    ctx.lineTo(w * 0.64, h * 0.66);
    ctx.lineTo(w * 0.67, h * 0.84);
    ctx.lineTo(w * 0.33, h * 0.84);
    ctx.closePath();
    ctx.stroke();
  } else if (meshType === 'saree') {
    // Golden Zari diagonal pallu border & pleats
    ctx.strokeStyle = '#FBBF24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.20, h * 0.18);
    ctx.lineTo(w * 0.74, h * 0.74);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 2;
    for (let px = 0.42; px <= 0.60; px += 0.045) {
      ctx.beginPath();
      ctx.moveTo(w * px, h * 0.52);
      ctx.lineTo(w * (px + 0.02), h * 0.93);
      ctx.stroke();
    }
  } else {
    // Ribbed crew collar band + sleeve stitch seams
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.37, h * 0.12);
    ctx.quadraticCurveTo(w * 0.5, h * 0.23, w * 0.63, h * 0.12);
    ctx.stroke();

    // Shoulder-to-armhole seams
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, h * 0.17);
    ctx.lineTo(w * 0.29, h * 0.33);
    ctx.moveTo(w * 0.76, h * 0.17);
    ctx.lineTo(w * 0.71, h * 0.33);
    ctx.stroke();
  }

  // Crisp outer garment outline
  traceGarmentSilhouettePath(ctx, w, h, meshType);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.75;
  ctx.stroke();
  ctx.restore();
}

// Generates a transparent PNG of the tailored garment with the AI textile print inside!
export function createTailoredGarmentDataUrl(
  palette,
  sentiment,
  meshType = 'tshirt',
  promptText = '',
  patternScale = 2.2
) {
  if (typeof document === 'undefined') return '';
  const w = 640;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  traceGarmentSilhouettePath(ctx, w, h, meshType);
  ctx.clip();

  drawRichTextileArtwork(ctx, w, h, palette, sentiment, promptText, patternScale);
  drawGarmentDetails(ctx, w, h, meshType, palette);
  ctx.restore();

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
  const poseDetectedRef = useRef(false);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [patternScale, setPatternScale] = useState(2.2);
  const [fabricOpacity, setFabricOpacity] = useState(0.92);
  // Positioned cleanly below chin/neck on upper chest by default!
  const [verticalOffset, setVerticalOffset] = useState(-0.56);
  const [meshScaleMult, setMeshScaleMult] = useState(1.25);

  const meshType = selectedProduct?.meshType || 'tshirt';
  const garmentName = selectedProduct?.name || 'Vistraa Custom Garment';
  const garmentPrice = selectedProduct?.price || 129.0;

  const buildGarmentTexture = () => {
    const dataUrl = createTailoredGarmentDataUrl(
      activePalette,
      activeSentiment,
      meshType,
      promptText,
      patternScale
    );
    const img = new Image();
    img.src = dataUrl;
    const texture = new THREE.Texture(img);
    img.onload = () => {
      texture.needsUpdate = true;
    };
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

        // Curved torso plane so garment wraps naturally around chest
        const geometry = new THREE.PlaneGeometry(1.85, 1.85, 24, 24);
        const pos = geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const curveZ = Math.max(0, 1 - (x * x) / 0.85) * 0.18;
          pos.setZ(i, curveZ);
        }
        geometry.computeVertexNormals();

        const material = new THREE.MeshBasicMaterial({
          map: buildGarmentTexture(),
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

        // Live MediaPipe Pose Shoulder Anchoring (collar sits strictly BELOW neck/chin)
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
              minDetectionConfidence: 0.55,
              minTrackingConfidence: 0.55,
            });
            poseInstance.onResults((results) => {
              if (results.poseLandmarks && meshRef.current) {
                const leftShoulder = results.poseLandmarks[11];
                const rightShoulder = results.poseLandmarks[12];
                const leftHip = results.poseLandmarks[23];
                const rightHip = results.poseLandmarks[24];

                if (leftShoulder && rightShoulder && leftShoulder.visibility > 0.5) {
                  poseDetectedRef.current = true;
                  const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
                  const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;
                  const hipMidY =
                    leftHip && rightHip && leftHip.visibility > 0.4
                      ? (leftHip.y + rightHip.y) / 2
                      : shoulderMidY + 0.42;

                  const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
                  const torsoHeight = Math.max(0.28, Math.abs(hipMidY - shoulderMidY));

                  // Anchor top collar (y = +0.36 of texture) right at shoulderMidY so head/face stay 100% uncovered
                  const worldX = -(shoulderMidX - 0.5) * 3.0;
                  const shoulderWorldY = -(shoulderMidY - 0.5) * 2.35;
                  const targetScaleX = Math.max(1.25, shoulderWidth * 4.5) * (meshScaleMult / 1.25);
                  const targetScaleY = Math.max(1.25, torsoHeight * 3.4) * (meshScaleMult / 1.25);
                  const worldY = shoulderWorldY - targetScaleY * 0.34;

                  meshRef.current.position.x += (worldX - meshRef.current.position.x) * 0.35;
                  meshRef.current.position.y += (worldY - meshRef.current.position.y) * 0.35;
                  meshRef.current.scale.x += (targetScaleX - meshRef.current.scale.x) * 0.3;
                  meshRef.current.scale.y += (targetScaleY - meshRef.current.scale.y) * 0.3;

                  const tilt = Math.atan2(
                    rightShoulder.y - leftShoulder.y,
                    rightShoulder.x - leftShoulder.x
                  );
                  // Keep tilt gentle
                  meshRef.current.rotation.z = Math.max(-0.22, Math.min(0.22, -tilt * 0.6));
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

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.map = buildGarmentTexture();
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
              Click &quot;Try On Live Camera&quot; to drape your custom designed {meshType} onto your shoulders.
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
              min="-1.25"
              max="-0.25"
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
              min="0.8"
              max="1.8"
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
