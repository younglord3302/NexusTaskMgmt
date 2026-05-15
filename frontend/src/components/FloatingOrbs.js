import React, { useRef, useEffect } from 'react';
import './FloatingOrbs.css';

function FloatingOrbs() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;
    let mouse = { x: -1000, y: -1000 };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const orbColors = [
      { r: 120, g: 80, b: 255 },   // purple
      { r: 255, g: 100, b: 180 },   // pink
      { r: 80, g: 200, b: 255 },    // blue
      { r: 74, g: 222, b: 128 },    // green
      { r: 251, g: 191, b: 36 },    // amber
    ];

    const orbs = [];
    for (let i = 0; i < 8; i++) {
      const color = orbColors[i % orbColors.length];
      orbs.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        baseRadius: 100 + Math.random() * 140,
        radius: 100 + Math.random() * 140,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        color,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.003 + Math.random() * 0.005,
      });
    }

    const handleMouse = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };
    window.addEventListener('mousemove', handleMouse);
    window.addEventListener('mouseleave', handleMouseLeave);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      // Use screen blend mode for ethereal glow
      ctx.globalCompositeOperation = 'screen';

      orbs.forEach(orb => {
        // Pulse
        orb.pulsePhase += orb.pulseSpeed;
        orb.radius = orb.baseRadius + Math.sin(orb.pulsePhase) * 20;

        // Mouse repulsion
        const dx = orb.x - mouse.x;
        const dy = orb.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          const force = (200 - dist) / 200;
          orb.vx += (dx / dist) * force * 0.3;
          orb.vy += (dy / dist) * force * 0.3;
        }

        // Move
        orb.x += orb.vx;
        orb.y += orb.vy;

        // Damping
        orb.vx *= 0.99;
        orb.vy *= 0.99;

        // Wrap around
        if (orb.x < -orb.radius) orb.x = canvas.width + orb.radius;
        if (orb.x > canvas.width + orb.radius) orb.x = -orb.radius;
        if (orb.y < -orb.radius) orb.y = canvas.height + orb.radius;
        if (orb.y > canvas.height + orb.radius) orb.y = -orb.radius;

        // Draw
        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        const { r, g, b } = orb.color;
        grad.addColorStop(0, `rgba(${r},${g},${b},0.08)`);
        grad.addColorStop(0.5, `rgba(${r},${g},${b},0.03)`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="floating-orbs-canvas" />;
}

export default FloatingOrbs;
