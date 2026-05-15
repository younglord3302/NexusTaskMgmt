import { useState, useEffect, useRef } from 'react';

// Hook: apply magnetic effect to a button (subtle towards cursor)
export default function useMagnetic(strength = 0.3) {
  const ref = useRef(null);
  const [transform, setTransform] = useState('');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMouseMove = (e) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const deltaX = (e.clientX - centerX) * strength;
      const deltaY = (e.clientY - centerY) * strength;
      setTransform(`translate(${deltaX}px, ${deltaY}px)`);
    };

    const handleMouseLeave = () => {
      setTransform('');
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [strength]);

  return [ref, transform];
}

