export function initCustomCursor() {
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer || reduced) return;

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');

  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');

  const label = document.createElement('span');
  label.className = 'cursor-label';
  ring.appendChild(label);

  document.body.appendChild(dot);
  document.body.appendChild(ring);
  document.documentElement.classList.add('has-custom-cursor');

  let mx = -100;
  let my = -100;
  let lastY = -100;
  let rx = -100;
  let ry = -100;
  let activeMode = '';
  let scrubberTilt = 0;
  let currentRot = 0;

  function setMode(mode, text = '') {
    if (activeMode === mode && label.textContent === text) return;
    activeMode = mode;
    ring.className = `cursor-ring ${mode}`.trim();
    label.textContent = text;
    dot.classList.toggle(
      'is-hidden',
      mode === 'is-text' || mode === 'is-scrubber' || mode === 'is-terminal'
    );
  }

  document.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    const dy = lastY < 0 ? 0 : my - lastY;
    lastY = my;

    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;

    const target = e.target;
    if (!target || !(target instanceof Element)) return;

    if (target.closest('#scrubber-track, #trace-slider')) {
      scrubberTilt = Math.max(-14, Math.min(14, dy * 1.4));
      setMode('is-scrubber', '');
    } else if (target.closest('.veyl-terminal, #term-input')) {
      setMode('is-terminal', '');
    } else if (target.closest('a[target="_blank"]')) {
      setMode('is-external', '↗');
    } else if (target.closest('.execution-graph-svg, .pipeline-svg-wrap')) {
      setMode('is-branch', '');
    } else if (target.closest('.docs-prose p, .section-lead, #playground-editor')) {
      setMode('is-text', '');
    } else if (target.closest('a, button, .tab-pill, .tutorial-lesson-card, .magnetic-card')) {
      setMode('is-interactive', '');
    } else {
      setMode('', '');
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    dot.style.opacity = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('pointerenter', () => {
    dot.style.opacity = '1';
    ring.style.opacity = '1';
  });

  function loop() {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;

    const targetRot = activeMode === 'is-branch' ? 45 : activeMode === 'is-scrubber' ? scrubberTilt : 0;
    currentRot += (targetRot - currentRot) * 0.22;
    scrubberTilt *= 0.84;

    ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0) rotate(${currentRot.toFixed(2)}deg)`;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
