
import React, { useRef, useEffect, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
}

interface ParticleSystemProps {
  isAttracting: boolean;
}

const ParticleSystem: React.FC<ParticleSystemProps> = ({ isAttracting }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const magnetPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const keys = useRef<{ [key: string]: boolean }>({});

  const PARTICLE_COUNT = 800;
  const MAGNET_SPEED = 12;
  const DAMPING = 0.98;
  const ATTRACTION_FORCE = 0.5;

  const initParticles = useCallback((width: number, height: number) => {
    const newParticles: Particle[] = [];
    const colors = ['#22d3ee', '#0ea5e9', '#38bdf8', '#818cf8', '#f472b6'];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      newParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: Math.random() * 2 + 1,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    particles.current = newParticles;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles(canvas.width, canvas.height);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
      if (e.code === 'Space') {
        initParticles(canvas.width, canvas.height);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    handleResize();

    let animationId: number;

    const render = () => {
      ctx.fillStyle = 'rgba(3, 7, 18, 0.2)'; // Trailing effect
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update Magnet Position
      if (keys.current['ArrowUp']) magnetPos.current.y -= MAGNET_SPEED;
      if (keys.current['ArrowDown']) magnetPos.current.y += MAGNET_SPEED;
      if (keys.current['ArrowLeft']) magnetPos.current.x -= MAGNET_SPEED;
      if (keys.current['ArrowRight']) magnetPos.current.x += MAGNET_SPEED;

      // Keep magnet in bounds
      magnetPos.current.x = Math.max(0, Math.min(canvas.width, magnetPos.current.x));
      magnetPos.current.y = Math.max(0, Math.min(canvas.height, magnetPos.current.y));

      // Draw Magnet indicator
      ctx.beginPath();
      ctx.arc(magnetPos.current.x, magnetPos.current.y, 10, 0, Math.PI * 2);
      ctx.fillStyle = isAttracting ? '#06b6d4' : '#ec4899';
      ctx.shadowBlur = 20;
      ctx.shadowColor = isAttracting ? '#06b6d4' : '#ec4899';
      ctx.fill();
      ctx.shadowBlur = 0;

      // Update and Draw Particles
      particles.current.forEach((p) => {
        const dx = magnetPos.current.x - p.x;
        const dy = magnetPos.current.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const force = ATTRACTION_FORCE / Math.max(10, dist / 20);

        if (dist < 800) {
          const fx = (dx / dist) * force * (isAttracting ? 1 : -1.5);
          const fy = (dy / dist) * force * (isAttracting ? 1 : -1.5);
          p.vx += fx;
          p.vy += fy;
        }

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= DAMPING;
        p.vy *= DAMPING;

        // Bounce boundaries
        if (p.x < 0 || p.x > canvas.width) p.vx *= -0.5;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -0.5;

        // Visual
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationId);
    };
  }, [initParticles, isAttracting]);

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full cursor-none"
    />
  );
};

export default ParticleSystem;
