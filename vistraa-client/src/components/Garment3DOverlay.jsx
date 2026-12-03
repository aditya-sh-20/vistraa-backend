'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Layers, Camera, Sliders, MoveVertical } from 'lucide-react';

function buildGarmentGeometry(meshType) {
  const shape = new THREE.Shape();

  if (meshType === 'hoodie') {
    shape.moveTo(-0.52, 0.72);
    shape.lineTo(-0.32, 0.78);
    shape.quadraticCurveTo(0, 1.08, 0.32, 0.78);
    shape.lineTo(0.52, 0.72);
    shape.lineTo(1.22, 0.25);
    shape.lineTo(1.02, -0.05);
    shape.lineTo(0.62, 0.32);
    shape.lineTo(0.60, -0.82);
    shape.lineTo(-0.60, -0.82);
    shape.lineTo(-0.62, 0.32);
    shape.lineTo(-1.02, -0.05);
    shape.lineTo(-1.22, 0.25);
    shape.closePath();
  } else if (meshType === 'saree') {
    shape.moveTo(-0.48, 0.75);
    shape.lineTo(0.55, 0.72);
    shape.lineTo(0.68, -0.95);
    shape.lineTo(-0.68, -0.95);
    shape.lineTo(-0.55, 0.15);
    shape.lineTo(-0.88, 0.62);
    shape.closePath();
  } else {
    shape.moveTo(-0.48, 0.70);
    shape.quadraticCurveTo(0, 0.56, 0.48, 0.70);
    shape.lineTo(1.12, 0.36);
    shape.lineTo(0.95, 0.08);
    shape.lineTo(0.55, 0.30);
    shape.lineTo(0.54, -0.76);
    shape.lineTo(-0.54, -0.76);
    shape.lineTo(-0.55, 0.30);
    shape.lineTo(-0.95, 0.08);
    shape.lineTo(-1.12, 0.36);
    shape.closePath();
  }

  const geo = new THREE.ShapeGeometry(shape, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const arch = Math.max(0, 1 - (x * x) / 0.45) * 0.16;
    const pleat = meshType === 'saree' ? Math.sin(x * 16 + y * 4) * 0.03 : 0;
    pos.setZ(i, arch + pleat);
  }
  geo.computeVertexNormals();
  return geo;
}

export function createFabricPatternDataUrl(palette, sentiment, patternScale = 2.2) {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const c1 = palette?.[0] || '#0077B6';
  const c2 = palette?.[1] || '#00B4D8';
  const c3 = palette?.[2] || '#90E0EF';

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.5, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.globalAlpha = 0.28;
  const step = Math.max(16, Math.round(56 / (patternScale / 2)));
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      ctx.fillStyle = (x + y) % (step * 2) === 0 ? c3 : c1;
      if (sentiment === 'ENERGETIC') {
        ctx.beginPath();
        ctx.moveTo(x + step / 2, y);
        ctx.lineTo(x + step, y + step / 2);
        ctx.lineTo(x + step / 2, y + step);
        ctx.lineTo(x, y + step / 2);
        ctx.closePath();
        ctx.fill();
      } else if (sentiment === 'MYSTERIOUS') {
        ctx.beginPath();
        ctx.arc(x + step / 2, y + step / 2, step * 0.34, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(x, y + step / 2);
        ctx.quadraticCurveTo(x + step / 2, y, x + step, y + step / 2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }

  ctx.globalAlpha = 0.14;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (let i = 0; i < 512; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  return canvas.toDataURL('image/png');
}

export default function Garment3DOverlay({
  activePalette,
  activeSentiment,
  selectedProduct,
  selectedSize,
  selectedFabric,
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
  const [fabricOpacity, setFabricOpacity] = useState(0.88);
  const [weaveGloss, setWeaveGloss] = useState(0.35);
  const [verticalOffset, setVerticalOffset] = useState(-0.42);
  const [meshScaleMult, setMeshScaleMult] = useState(1.15);

  const meshType = selectedProduct?.meshType || 'tshirt';
  const garmentName = selectedProduct?.name || 'Vistraa Custom Garment';
  const garmentPrice = selectedProduct?.price || 129.0;

  const generateFabricTexture = () => {
    const dataUrl = createFabricPatternDataUrl(activePalette, activeSentiment, patternScale);
    const img = new Image();
    img.src = dataUrl;
    const texture = new THREE.Texture(img);
    img.onload = () => {
      texture.needsUpdate = true;
    };
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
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

        const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
        scene.add(ambientLight);
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
        dirLight.position.set(1.5, 2.5, 4);
        scene.add(dirLight);

        const geometry = buildGarmentGeometry(meshType);
        const material = new THREE.MeshStandardMaterial({
          map: generateFabricTexture(),
          transparent: true,
          opacity: fabricOpacity,
          roughness: Math.max(0.15, 1 - weaveGloss),
          metalness: weaveGloss * 0.25,
          side: THREE.DoubleSide,
        });

        const garmentMesh = new THREE.Mesh(geometry, material);
        // Immediate visible placement on upper torso even before pose locks on
        garmentMesh.position.set(0, verticalOffset, 0);
        garmentMesh.scale.set(1.35 * meshScaleMult, 1.35 * meshScaleMult, 1);
        scene.add(garmentMesh);

        meshRef.current = garmentMesh;
        materialRef.current = material;

        // Optional MediaPipe Pose enhancement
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
              minDetectionConfidence: 0.5,
              minTrackingConfidence: 0.5,
            });
            poseInstance.onResults((results) => {
              if (results.poseLandmarks && meshRef.current) {
                const leftShoulder = results.poseLandmarks[11];
                const rightShoulder = results.poseLandmarks[12];
                const leftHip = results.poseLandmarks[23];
                const rightHip = results.poseLandmarks[24];

                if (leftShoulder && rightShoulder && leftShoulder.visibility > 0.4) {
                  poseDetectedRef.current = true;
                  const midX = (leftShoulder.x + rightShoulder.x) / 2;
                  const midY = (leftShoulder.y + rightShoulder.y) / 2;
                  const hipY =
                    leftHip && rightHip ? (leftHip.y + rightHip.y) / 2 : midY + 0.34;

                  const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
                  const torsoHeight = Math.abs(hipY - midY);

                  // Mirrored X coordinate so cloth moves naturally with your body
                  const worldX = -(midX - 0.5) * 3.1;
                  const worldY = -(midY - 0.5) * 2.35 - torsoHeight * 0.85;

                  meshRef.current.position.x += (worldX - meshRef.current.position.x) * 0.35;
                  meshRef.current.position.y += (worldY - meshRef.current.position.y) * 0.35;

                  const targetScaleX = Math.max(1.05, shoulderWidth * 3.4);
                  const targetScaleY = Math.max(1.05, torsoHeight * 2.9);
                  meshRef.current.scale.x += (targetScaleX - meshRef.current.scale.x) * 0.3;
                  meshRef.current.scale.y += (targetScaleY - meshRef.current.scale.y) * 0.3;

                  const angle = Math.atan2(
                    rightShoulder.y - leftShoulder.y,
                    rightShoulder.x - leftShoulder.x
                  );
                  meshRef.current.rotation.z = angle;
                }
              }
            });
          }
        } catch (mpErr) {
          console.warn('MediaPipe fallback active:', mpErr);
        }

        const renderLoop = async () => {
          if (!isMounted) return;
          if (!poseDetectedRef.current && meshRef.current) {
            meshRef.current.position.y = verticalOffset;
            meshRef.current.scale.set(1.35 * meshScaleMult, 1.35 * meshScaleMult, 1);
          }
          if (poseInstance && video.readyState >= 2) {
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
  }, [isCameraActive, meshType]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.map = generateFabricTexture();
      materialRef.current.opacity = fabricOpacity;
      materialRef.current.roughness = Math.max(0.15, 1 - weaveGloss);
      materialRef.current.metalness = weaveGloss * 0.25;
      materialRef.current.needsUpdate = true;
    }
  }, [activePalette, activeSentiment, patternScale, fabricOpacity, weaveGloss]);

  return (
    <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-teal-400" />
          <div>
            <h2 className="text-base font-bold text-slate-100">3D Virtual Try-On Studio</h2>
            <p className="text-[11px] text-teal-400/90">
              Active Silhouette: {garmentName} · Fit {selectedSize} · {selectedFabric}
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
            <p className="text-sm font-medium text-slate-300">
              3D {meshType.toUpperCase()} Mesh Ready
            </p>
            <p className="text-xs text-slate-500">
              Click &quot;Try On Live Camera&quot; to see your generated cloth draped live on your body.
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
            3D {meshType.toUpperCase()} OVERLAY · {selectedSize}
          </div>
        )}
      </div>

      {/* Fit & Material Controls */}
      <div className="p-4 bg-[#030712]/90 border border-slate-800 rounded-xl space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
          <Sliders className="w-3.5 h-3.5" />
          <span>3D FIT ALIGNMENT & MATERIAL FINISHES</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Cloth Opacity</span>
              <span className="text-slate-200">{Math.round(fabricOpacity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="1"
              step="0.05"
              value={fabricOpacity}
              onChange={(e) => setFabricOpacity(parseFloat(e.target.value))}
              className="w-full accent-teal-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-400 mb-1">
              <span>Pattern Density</span>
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
                <MoveVertical className="w-3 h-3" /> Chest Height Adjust
              </span>
              <span className="text-slate-200">{verticalOffset.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="-0.9"
              max="0.2"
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
              <span>Garment Width / Fit</span>
              <span className="text-slate-200">{meshScaleMult.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.7"
              max="1.7"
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
