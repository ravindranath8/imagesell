"use client";

import { useEffect, useRef, useCallback } from "react";

// ─── Configuration ──────────────────────────────────────────
const PARTICLE_COUNT_DESKTOP = 55;
const PARTICLE_COUNT_MOBILE = 25;
const ORB_COUNT = 4;
const CONNECTION_DISTANCE = 150;
const MOUSE_INFLUENCE_RADIUS = 220;
const GRADIENT_FPS = 30;

// ─── Types ──────────────────────────────────────────────────
interface Particle {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  radius: number;
  glowRadius: number;
  phase: number;       // for breathing/pulsing
  phaseSpeed: number;
  depth: number;       // 0-1 for parallax depth
}

interface DepthOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hueOffset: number;
  opacity: number;
  phase: number;
  phaseSpeed: number;
}

interface GradientNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  hueSpeed: number;
}

export default function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);

  const setup = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // ── Reduced motion check ──
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;

    // ── Mouse state ──
    const mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      active: false,
    };

    // ── Create particles ──
    const particles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      const px = Math.random() * width;
      const py = Math.random() * height;
      particles.push({
        x: px,
        y: py,
        baseX: px,
        baseY: py,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        radius: Math.random() * 2 + 0.8,
        glowRadius: Math.random() * 8 + 6,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.008 + Math.random() * 0.015,
        depth: 0.3 + Math.random() * 0.7,
      });
    }

    // ── Create depth orbs (bokeh) ──
    const orbs: DepthOrb[] = [];
    for (let i = 0; i < ORB_COUNT; i++) {
      orbs.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.15,
        radius: 80 + Math.random() * 180,
        hueOffset: Math.random() * 60,
        opacity: 0.03 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.003 + Math.random() * 0.005,
      });
    }

    // ── Create gradient mesh nodes ──
    const gradientNodes: GradientNode[] = [];
    for (let i = 0; i < 3; i++) {
      gradientNodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.max(width, height) * (0.3 + Math.random() * 0.4),
        hue: 220 + i * 40, // indigo → violet → cyan spread
        hueSpeed: 0.05 + Math.random() * 0.08,
      });
    }

    // ── Event handlers ──
    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.targetX = e.touches[0].clientX;
        mouse.targetY = e.touches[0].clientY;
        mouse.active = true;
      }
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("resize", handleResize);

    // ── Color helpers ──
    const isDarkMode = () => document.documentElement.classList.contains("dark");

    let time = 0;
    let lastGradientFrame = 0;

    // ────────────────────────────────────────────────────────
    // MAIN DRAW LOOP
    // ────────────────────────────────────────────────────────
    const draw = (timestamp: number) => {
      ctx.clearRect(0, 0, width, height);
      time += 0.016; // ~60fps time step

      // Smooth mouse easing
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      const dark = isDarkMode();

      // ─── LAYER 1: Animated Gradient Mesh (~30fps) ───
      const shouldDrawGradient = timestamp - lastGradientFrame > 1000 / GRADIENT_FPS;
      if (shouldDrawGradient && !prefersReduced) {
        lastGradientFrame = timestamp;
      }

      if (!prefersReduced) {
        ctx.globalCompositeOperation = "source-over";

        gradientNodes.forEach((node) => {
          // Drift
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < -node.radius || node.x > width + node.radius) node.vx *= -1;
          if (node.y < -node.radius || node.y > height + node.radius) node.vy *= -1;

          // Cycle hue
          node.hue += node.hueSpeed;
          if (node.hue > 360) node.hue -= 360;

          const gradient = ctx.createRadialGradient(
            node.x, node.y, 0,
            node.x, node.y, node.radius
          );

          if (dark) {
            gradient.addColorStop(0, `hsla(${node.hue}, 70%, 25%, 0.06)`);
            gradient.addColorStop(0.5, `hsla(${node.hue + 30}, 60%, 15%, 0.03)`);
            gradient.addColorStop(1, "hsla(0, 0%, 0%, 0)");
          } else {
            gradient.addColorStop(0, `hsla(${node.hue}, 60%, 75%, 0.08)`);
            gradient.addColorStop(0.5, `hsla(${node.hue + 30}, 50%, 85%, 0.04)`);
            gradient.addColorStop(1, "hsla(0, 0%, 100%, 0)");
          }

          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, width, height);
        });
      }

      // ─── LAYER 2: Depth Orbs (Bokeh) ───
      if (!prefersReduced) {
        ctx.globalCompositeOperation = "lighter";

        orbs.forEach((orb) => {
          orb.x += orb.vx;
          orb.y += orb.vy;
          orb.phase += orb.phaseSpeed;

          if (orb.x < -orb.radius) orb.x = width + orb.radius;
          if (orb.x > width + orb.radius) orb.x = -orb.radius;
          if (orb.y < -orb.radius) orb.y = height + orb.radius;
          if (orb.y > height + orb.radius) orb.y = -orb.radius;

          const breathe = orb.opacity + Math.sin(orb.phase) * 0.015;
          const hue = 240 + orb.hueOffset + Math.sin(time * 0.2) * 20;

          const orbGrad = ctx.createRadialGradient(
            orb.x, orb.y, 0,
            orb.x, orb.y, orb.radius
          );

          if (dark) {
            orbGrad.addColorStop(0, `hsla(${hue}, 80%, 50%, ${breathe})`);
            orbGrad.addColorStop(0.4, `hsla(${hue + 20}, 70%, 35%, ${breathe * 0.5})`);
            orbGrad.addColorStop(1, "hsla(0, 0%, 0%, 0)");
          } else {
            orbGrad.addColorStop(0, `hsla(${hue}, 60%, 70%, ${breathe * 0.7})`);
            orbGrad.addColorStop(0.4, `hsla(${hue + 20}, 50%, 80%, ${breathe * 0.3})`);
            orbGrad.addColorStop(1, "hsla(0, 0%, 100%, 0)");
          }

          ctx.fillStyle = orbGrad;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // ─── LAYER 3: Particle System + Neural Connections ───
      ctx.globalCompositeOperation = "lighter";

      // Draw connections first
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DISTANCE) {
            const alpha = (1 - dist / CONNECTION_DISTANCE) * 0.35;
            const avgDepth = (p1.depth + p2.depth) / 2;

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);

            if (dark) {
              ctx.strokeStyle = `hsla(250, 80%, 70%, ${alpha * avgDepth})`;
            } else {
              ctx.strokeStyle = `hsla(220, 60%, 60%, ${alpha * avgDepth * 0.5})`;
            }
            ctx.lineWidth = 0.5 * avgDepth;
            ctx.stroke();
          }
        }
      }

      // Draw and update particles
      particles.forEach((p) => {
        // Organic drift
        if (!prefersReduced) {
          p.baseX += p.vx;
          p.baseY += p.vy;
          p.phase += p.phaseSpeed;
        }

        // Wrap around edges
        if (p.baseX < -20) p.baseX = width + 20;
        if (p.baseX > width + 20) p.baseX = -20;
        if (p.baseY < -20) p.baseY = height + 20;
        if (p.baseY > height + 20) p.baseY = -20;

        // Mouse parallax interaction
        let targetX = p.baseX;
        let targetY = p.baseY;

        if (mouse.active && !prefersReduced) {
          const dx = mouse.x - p.baseX;
          const dy = mouse.y - p.baseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const force = Math.max(0, MOUSE_INFLUENCE_RADIUS - dist) / MOUSE_INFLUENCE_RADIUS;

          // Depth-based parallax: closer particles move more
          const parallaxStrength = force * p.depth * 0.2;
          targetX += dx * parallaxStrength;
          targetY += dy * parallaxStrength;
        }

        // Smooth snap
        p.x += (targetX - p.x) * 0.08;
        p.y += (targetY - p.y) * 0.08;

        // Breathing pulse
        const breathe = 0.5 + Math.sin(p.phase) * 0.5;
        const currentRadius = p.radius * (0.8 + breathe * 0.4);

        // Draw glow halo
        const glowGrad = ctx.createRadialGradient(
          p.x, p.y, 0,
          p.x, p.y, p.glowRadius * (0.8 + breathe * 0.3)
        );

        if (dark) {
          glowGrad.addColorStop(0, `hsla(250, 90%, 75%, ${0.15 * breathe * p.depth})`);
          glowGrad.addColorStop(0.5, `hsla(270, 80%, 60%, ${0.05 * breathe * p.depth})`);
          glowGrad.addColorStop(1, "hsla(0, 0%, 0%, 0)");
        } else {
          glowGrad.addColorStop(0, `hsla(220, 80%, 60%, ${0.1 * breathe * p.depth})`);
          glowGrad.addColorStop(0.5, `hsla(240, 60%, 70%, ${0.03 * breathe * p.depth})`);
          glowGrad.addColorStop(1, "hsla(0, 0%, 100%, 0)");
        }

        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.glowRadius * (0.8 + breathe * 0.3), 0, Math.PI * 2);
        ctx.fill();

        // Draw core particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        if (dark) {
          ctx.fillStyle = `hsla(240, 85%, 75%, ${0.5 + breathe * 0.3})`;
        } else {
          ctx.fillStyle = `hsla(220, 70%, 55%, ${0.3 + breathe * 0.2})`;
        }
        ctx.fill();
      });

      // Reset composite operation
      ctx.globalCompositeOperation = "source-over";

      animFrameRef.current = requestAnimationFrame(draw);
    };

    animFrameRef.current = requestAnimationFrame(draw);

    // ── Cleanup ──
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const cleanup = setup();
    return cleanup;
  }, [setup]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 w-full h-full block transition-colors duration-500"
      style={{ willChange: "transform" }}
    />
  );
}
