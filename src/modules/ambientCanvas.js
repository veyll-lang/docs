export function initAmbientCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let visible = false;
  let rafId = null;
  let mouse = { x: -9999, y: -9999 };

  const nodes = Array.from({ length: 18 }, (_, idx) => ({
    x: Math.random(),
    y: Math.random(),
    dir: idx % 2 === 0 ? 1 : -1,
    speed: 0.00025 + Math.random() * 0.00025,
    flash: 0,
  }));

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  canvas.parentElement.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  }, { passive: true });

  canvas.parentElement.addEventListener('pointerleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  function draw() {
    if (!visible) { rafId = null; return; }
    ctx.clearRect(0, 0, width, height);

    const planeY = height * 0.5;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const baseColor = isLight ? 'rgba(62, 76, 224, 0.16)' : 'rgba(91, 107, 248, 0.22)';

    ctx.strokeStyle = isLight ? 'rgba(181, 120, 18, 0.16)' : 'rgba(229, 169, 60, 0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(0, planeY);
    ctx.lineTo(width, planeY);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const n of nodes) {
      const prevY = n.y;
      n.y += n.speed * n.dir;
      n.x += n.speed * 0.5 * n.dir;

      if (n.y > 1.05 || n.y < -0.05 || n.x > 1.05 || n.x < -0.05) {
        n.x = Math.random();
        n.y = n.dir > 0 ? -0.04 : 1.04;
      }

      if ((prevY < 0.5 && n.y >= 0.5) || (prevY > 0.5 && n.y <= 0.5)) {
        n.flash = 1;
      }
      if (n.flash > 0) n.flash = Math.max(0, n.flash - 0.03);

      let px = n.x * width;
      let py = n.y * height;

      const dx = px - mouse.x;
      const dy = py - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 110 && dist > 1) {
        const push = (1 - dist / 110) * 16;
        px += (dx / dist) * push;
        py += (dy / dist) * push;
      }

      ctx.strokeStyle = n.flash > 0.1 ? `rgba(229, 169, 60, ${n.flash * 0.55})` : baseColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px - 14 * n.dir, py - 28 * n.dir);
      ctx.lineTo(px, py);
      ctx.stroke();

      ctx.fillStyle = n.flash > 0.1 ? `rgba(229, 169, 60, ${0.35 + n.flash * 0.6})` : baseColor;
      ctx.beginPath();
      ctx.arc(px, py, n.flash > 0.1 ? 3 : 2, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? false;
    if (visible && !rafId) {
      resize();
      rafId = requestAnimationFrame(draw);
    }
  }, { threshold: 0.02 });

  window.addEventListener('resize', resize, { passive: true });
  observer.observe(canvas.parentElement);
}
