'use client';
import { useEffect, useRef } from 'react';

export default function Sky() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stars = [], shot = null, frame, mx = 0;
    const size = () => {
      c.width = innerWidth; c.height = innerHeight;
      stars = Array.from({ length: Math.min(900, innerWidth * innerHeight / 1400) }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, z: Math.random() }));
    };
    const move = e => { mx = e.clientX / innerWidth - 0.5; };
    const draw = t => {
      x.clearRect(0, 0, c.width, c.height);
      x.fillStyle = '#fff';
      for (const s of stars) {
        if (!still) s.x = (s.x - 0.02 - s.z * 0.2 + c.width) % c.width;
        x.globalAlpha = 0.25 + s.z * 0.5 + Math.sin(t / 600 + s.y) * 0.2;
        x.fillRect(s.x - mx * s.z * 30, s.y, s.z * 2, s.z * 2);
      }
      if (!still && !shot && Math.random() < 0.004) shot = { x: Math.random() * c.width, y: Math.random() * c.height / 2, l: 1 };
      if (shot) {
        x.globalAlpha = Math.max(0, shot.l); x.strokeStyle = '#bfe9ff';
        x.beginPath(); x.moveTo(shot.x, shot.y); x.lineTo(shot.x + 90, shot.y - 36); x.stroke();
        shot.x -= 11; shot.y += 4.4; shot.l -= 0.02;
        if (shot.l <= 0) shot = null;
      }
      frame = requestAnimationFrame(draw);
    };
    size(); frame = requestAnimationFrame(draw);
    addEventListener('resize', size); addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', size); removeEventListener('pointermove', move); };
  }, []);
  return <canvas ref={ref} className="sky" />;
}
