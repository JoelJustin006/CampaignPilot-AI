import { useEffect, useRef } from 'react';

/**
 * Lightweight 3D-projected orbital ribbon and particle canvas inspired by
 * Nectarline's floating atmospheric visual. Responds to scroll and pointer
 * movement and automatically respects `prefers-reduced-motion`.
 */
export function FloatingOrbCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let ctx;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return undefined;
    }
    if (!ctx) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollProgress = 0;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const particles = Array.from({ length: 56 }, (_, idx) => ({
      angle: (idx / 56) * Math.PI * 2,
      radius: 110 + (idx % 7) * 28,
      zOffset: ((idx % 11) - 5) * 22,
      speed: 0.0018 + (idx % 5) * 0.0005,
      size: 1.1 + (idx % 3) * 0.75,
      alpha: 0.24 + (idx % 4) * 0.14,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e) => {
      if (width === 0 || height === 0) return;
      pointer.targetX = (e.clientX / width - 0.5) * 2;
      pointer.targetY = (e.clientY / height - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onMotionChange = (e) => {
      reducedMotion = e.matches;
    };

    const drawFrame = (timeMs) => {
      const t = reducedMotion ? 0 : timeMs * 0.001;
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Mobile centers higher/softer; desktop shifts slightly right in hero and drifts on scroll
      const isMobile = width < 768;
      const baseCx = isMobile
        ? width * 0.5
        : width * (0.68 - scrollProgress * 0.24) + pointer.x * 26;
      const baseCy = isMobile
        ? height * 0.34 + scrollProgress * 60
        : height * (0.46 + Math.sin(scrollProgress * Math.PI) * 0.08) + pointer.y * 20;
      const scale = isMobile ? Math.min(width, height) / 520 : Math.min(width, height) / 680;

      // Ambient violet aura
      const aura = ctx.createRadialGradient(baseCx, baseCy, 12, baseCx, baseCy, 320 * scale);
      aura.addColorStop(0, 'rgba(141, 148, 255, 0.26)');
      aura.addColorStop(0.42, 'rgba(111, 120, 255, 0.12)');
      aura.addColorStop(0.75, 'rgba(72, 46, 178, 0.05)');
      aura.addColorStop(1, 'rgba(13, 8, 48, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(baseCx, baseCy, 320 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Secondary deep indigo halo
      const haloX = baseCx - 140 * scale - pointer.x * 16;
      const haloY = baseCy + 90 * scale - pointer.y * 14;
      const halo = ctx.createRadialGradient(haloX, haloY, 8, haloX, haloY, 210 * scale);
      halo.addColorStop(0, 'rgba(184, 152, 255, 0.14)');
      halo.addColorStop(1, 'rgba(13, 8, 48, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(haloX, haloY, 210 * scale, 0, Math.PI * 2);
      ctx.fill();

      // 3D-projected flowing ribbon loops (abstract koi-inspired motion)
      const tiltX = 0.48 + pointer.y * 0.14 + scrollProgress * 0.35;
      const tiltY = t * 0.35 + pointer.x * 0.22 + scrollProgress * 1.1;

      for (let ribbon = 0; ribbon < 3; ribbon += 1) {
        const phaseOffset = ribbon * 1.05;
        const segments = 64;
        ctx.beginPath();

        for (let i = 0; i <= segments; i += 1) {
          const u = (i / segments) * Math.PI * 2;
          const wave = Math.sin(u * 2 + t * 1.15 + phaseOffset) * 24;
          const r = (132 + ribbon * 26 + wave) * scale;
          const x3 = Math.cos(u + tiltY) * r;
          const y3 = Math.sin(u * 1.5 + t * 0.7 + phaseOffset) * (54 + ribbon * 12) * scale;
          const z3 = Math.sin(u + tiltY) * r;

          // Perspective projection
          const rotY = y3 * Math.cos(tiltX) - z3 * Math.sin(tiltX);
          const rotZ = y3 * Math.sin(tiltX) + z3 * Math.cos(tiltX);
          const fov = 560 / (560 + rotZ);
          const px = baseCx + x3 * fov;
          const py = baseCy + rotY * fov;

          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        const grad = ctx.createLinearGradient(
          baseCx - 180 * scale,
          baseCy - 120 * scale,
          baseCx + 180 * scale,
          baseCy + 120 * scale
        );
        grad.addColorStop(0, `rgba(111, 120, 255, ${0.32 - ribbon * 0.07})`);
        grad.addColorStop(0.5, `rgba(196, 178, 255, ${0.42 - ribbon * 0.08})`);
        grad.addColorStop(1, `rgba(141, 148, 255, ${0.18 - ribbon * 0.04})`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = (1.6 - ribbon * 0.3) * Math.max(0.85, scale);
        ctx.stroke();
      }

      // Luminous core sphere
      const core = ctx.createRadialGradient(
        baseCx - 12 * scale,
        baseCy - 12 * scale,
        2,
        baseCx,
        baseCy,
        56 * scale
      );
      core.addColorStop(0, 'rgba(244, 242, 255, 0.55)');
      core.addColorStop(0.35, 'rgba(141, 148, 255, 0.34)');
      core.addColorStop(1, 'rgba(111, 120, 255, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(baseCx, baseCy, 56 * scale, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting particles
      for (const p of particles) {
        const a = p.angle + t * (p.speed * 180) + scrollProgress * 0.9;
        const r = p.radius * scale;
        const x3 = Math.cos(a) * r;
        const z3 = Math.sin(a) * r;
        const y3 = p.zOffset * scale + Math.sin(a * 2 + t) * 14 * scale;
        const rotY = y3 * Math.cos(tiltX) - z3 * Math.sin(tiltX);
        const rotZ = y3 * Math.sin(tiltX) + z3 * Math.cos(tiltX);
        const fov = 560 / (560 + rotZ);

        const px = baseCx + x3 * fov;
        const py = baseCy + rotY * fov;
        const radius = Math.max(0.6, p.size * fov);

        ctx.fillStyle = `rgba(218, 212, 255, ${p.alpha * Math.min(1.2, fov)})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (timeMs) => {
      drawFrame(timeMs);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    resize();
    onScroll();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    motionQuery.addEventListener('change', onMotionChange);

    if (reducedMotion) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
