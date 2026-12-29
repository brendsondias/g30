import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const HeroEmblem3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 365;
    const height = container.clientHeight || 365;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const gl = renderer.getContext();
    const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info');
    const glRenderer = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '') : '';
    const isSoftwareWebGL = /swiftshader|llvmpipe|software/i.test(glRenderer);

    renderer.setPixelRatio(isSoftwareWebGL ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.setAttribute('data-engine', 'three.js r187');
    renderer.domElement.className = 'h-full w-full cursor-grab active:cursor-grabbing touch-none';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting for metallic chrome + glossy dark emblem
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5ec, 2.8);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const rimGold = new THREE.PointLight(0xfcba25, 5.5, 14);
    rimGold.position.set(-3.2, -1.6, 2.8);
    scene.add(rimGold);

    const rimWarm = new THREE.PointLight(0xd1c0a6, 3.2, 14);
    rimWarm.position.set(3.2, 2.2, 2.4);
    scene.add(rimWarm);

    const emblemGroup = new THREE.Group();
    scene.add(emblemGroup);

    // Outer chrome cylinder body
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd9d9dc,
      metalness: 0.92,
      roughness: 0.18,
    });
    const bodyGeo = new THREE.CylinderGeometry(1.42, 1.42, 0.2, 48);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, chromeMat);
    emblemGroup.add(bodyMesh);

    // Outer beveled chrome torus rim (front & back)
    const rimGeo = new THREE.TorusGeometry(1.41, 0.065, 16, 64);
    const frontRim = new THREE.Mesh(rimGeo, chromeMat);
    frontRim.position.z = 0.095;
    emblemGroup.add(frontRim);

    const backRim = new THREE.Mesh(rimGeo, chromeMat);
    backRim.position.z = -0.095;
    emblemGroup.add(backRim);

    // Gold inner accent ring
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfcba25,
      metalness: 0.65,
      roughness: 0.25,
      emissive: 0x3a2804,
      emissiveIntensity: 0.45,
    });
    const innerRingGeo = new THREE.TorusGeometry(1.26, 0.022, 12, 64);
    const frontGoldRing = new THREE.Mesh(innerRingGeo, goldMat);
    frontGoldRing.position.z = 0.106;
    emblemGroup.add(frontGoldRing);

    const backGoldRing = new THREE.Mesh(innerRingGeo, goldMat);
    backGoldRing.position.z = -0.106;
    emblemGroup.add(backGoldRing);

    // Canvas-generated Junin 85 emblem texture (512x512 for fast WebGL upload)
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 512;
    texCanvas.height = 512;
    const ctx = texCanvas.getContext('2d');
    if (ctx) {
      ctx.scale(0.5, 0.5);
      const grad = ctx.createRadialGradient(512, 460, 40, 512, 512, 512);
      grad.addColorStop(0, '#1e1a12');
      grad.addColorStop(0.65, '#0c0b09');
      grad.addColorStop(1, '#050505');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1024, 1024);

      ctx.strokeStyle = 'rgba(252, 186, 37, 0.35)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(512, 512, 430, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 241, 234, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(512, 512, 395, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#D1C0A6';
      ctx.font = '600 32px "JetBrains Mono", monospace';
      ctx.fillText('ESTÉTICA AUTOMOTIVA', 512, 330);

      ctx.fillStyle = '#FCBA25';
      ctx.font = '900 220px "Inter", "Arial Black", sans-serif';
      ctx.fillText('G30', 512, 505);

      ctx.fillStyle = '#F5F1EA';
      ctx.font = '800 54px "JetBrains Mono", monospace';
      ctx.fillText('SETOR BUENO', 512, 650);

      ctx.fillStyle = 'rgba(252, 186, 37, 0.8)';
      ctx.font = '600 26px "JetBrains Mono", monospace';
      ctx.fillText('★ AUTORIDADE · GOIÂNIA ★', 512, 745);
    }

    const logoTexture = new THREE.CanvasTexture(texCanvas);
    logoTexture.colorSpace = THREE.SRGBColorSpace;
    logoTexture.anisotropy = 8;

    const faceMat = new THREE.MeshStandardMaterial({
      map: logoTexture,
      metalness: 0.25,
      roughness: 0.28,
    });

    const faceGeo = new THREE.CircleGeometry(1.33, 72);
    const frontFace = new THREE.Mesh(faceGeo, faceMat);
    frontFace.position.z = 0.102;
    emblemGroup.add(frontFace);

    const backFace = new THREE.Mesh(faceGeo, faceMat);
    backFace.rotation.y = Math.PI;
    backFace.position.z = -0.102;
    emblemGroup.add(backFace);

    // Pointer interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0.0045;
    let velY = 0;
    let targetRotX = 0.06;
    let targetRotY = -0.22;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      velX = dx * 0.008;
      velY = dy * 0.008;
      targetRotY += velX;
      targetRotX = Math.max(-0.7, Math.min(0.7, targetRotX + velY));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const canvas = renderer.domElement;
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 365;
      const h = container.clientHeight || 365;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    let isVisible = true;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isVisible || document.hidden) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        velX *= 0.94;
        targetRotY += velX + Math.sin(t * 0.9) * 0.0022;
        targetRotX += (Math.sin(t * 0.7) * 0.09 - targetRotX) * 0.03;
      }

      emblemGroup.rotation.y += (targetRotY - emblemGroup.rotation.y) * 0.14;
      emblemGroup.rotation.x += (targetRotX - emblemGroup.rotation.x) * 0.14;
      emblemGroup.position.y = Math.sin(t * 1.4) * 0.05;

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (isSoftwareWebGL && !isDragging) return;
      if (!raf && isVisible && !document.hidden) {
        raf = requestAnimationFrame(animate);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden && isVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    animate();
    if (isSoftwareWebGL) {
      cancelAnimationFrame(raf);
      raf = 0;
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center">
      {/* Pulsing double hexagon frame */}
      <div className="relative flex h-[220px] w-[220px] items-center justify-center sm:h-[310px] sm:w-[310px] lg:h-[365px] lg:w-[365px]">
        <svg
          aria-hidden="true"
          viewBox="0 0 360 360"
          className="g30-hex-led-pulse pointer-events-none absolute inset-0 h-full w-full"
        >
          <polygon
            points="180,14 324,97 324,263 180,346 36,263 36,97"
            fill="none"
            stroke="rgba(245,241,234,0.2)"
            strokeWidth="1"
          />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 360 360"
          className="g30-hex-led-pulse-alt pointer-events-none absolute inset-0 h-full w-full"
        >
          <polygon
            points="180,34 306,107 306,253 180,326 54,253 54,107"
            fill="none"
            stroke="rgba(252,186,37,0.48)"
            strokeWidth="1"
          />
        </svg>

        <div ref={containerRef} className="relative z-10 h-full w-full" />
      </div>

      <p className="mt-2 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.22em] text-[#A89F95]">
        Arraste ou toque para girar em 3D
      </p>
    </div>
  );
};
