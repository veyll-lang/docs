import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroBird3D } from './heroBird3D.js';

gsap.registerPlugin(ScrollTrigger);

function splitHeadingWords(el) {
  if (el.dataset.splitDone) return [];
  el.dataset.splitDone = '1';
  const text = el.textContent.trim();
  const words = text.split(/\s+/);
  el.innerHTML = words
    .map((w) => `<span class="word-mask"><span class="word-inner">${w}</span></span>`)
    .join(' ');
  return Array.from(el.querySelectorAll('.word-inner'));
}

export function initChoreography() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const beats = Array.from(document.querySelectorAll('.beat-step'));
  const codeLines = Array.from(document.querySelectorAll('.scrolly-code .code-line'));
  const phaseBadge = document.getElementById('graph-phase-badge');

  const phaseLabels = [
    { text: 't=00 · Origin', cls: 'badge badge-amber tabular' },
    { text: 't=04 · NonNeg Plane', cls: 'badge badge-amber tabular' },
    { text: 't=08 · 1:2 Bifurcation', cls: 'badge badge-branch tabular' },
    { text: 't=12 · ● Verified / ✕ Pruned', cls: 'badge badge-valid tabular' },
  ];

  let prevBeat = -1;
  function setBeatState(beatIndex) {
    beats.forEach((el, idx) => el.classList.toggle('is-active', idx === beatIndex));
    codeLines.forEach((line) => {
      line.classList.toggle('is-highlighted', Number(line.dataset.codeBeat) === beatIndex);
    });
    if (phaseBadge && phaseLabels[beatIndex]) {
      phaseBadge.textContent = phaseLabels[beatIndex].text;
      phaseBadge.className = phaseLabels[beatIndex].cls;
    }
    if (beatIndex === 3 && prevBeat !== 3 && !prefersReducedMotion) {
      const pruned = document.getElementById('graph-pruned-group');
      pruned?.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-2px)' },
          { transform: 'translateX(2px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
    }
    prevBeat = beatIndex;
  }

  if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointermove', (e) => {
      const target = e.target.closest('.magnetic-card, .glass-panel, .code-panel');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      target.style.setProperty('--mx', `${x}px`);
      target.style.setProperty('--my', `${y}px`);
      if (target.classList.contains('magnetic-card')) {
        const rx = ((0.5 - y / Math.max(1, rect.height)) * 8).toFixed(2);
        const ry = ((x / Math.max(1, rect.width) - 0.5) * 8).toFixed(2);
        target.style.setProperty('--rx', `${rx}deg`);
        target.style.setProperty('--ry', `${ry}deg`);
      }
    }, { passive: true });

    document.querySelectorAll('.magnetic-card').forEach((card) => {
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  if (prefersReducedMotion) {
    gsap.set('#hero-ambient-grid', { opacity: 0.35 });
    gsap.set('#hero-seam', { opacity: 0 });
    gsap.set('#mobile-progress', { opacity: 1 });
    gsap.set('#glyph-core, #glyph-b1, #glyph-b2, #hero-word, .hero-chrome-top, #hero-chrome-bottom, #act-scrolly > .container, #act2-origin-node', {
      opacity: 1,
      clearProps: 'transform',
    });
    gsap.set('#graph-constraint-plane, #graph-branch-labels, #graph-pruned-group, #graph-verified-group, #loom-resolver-badge', { opacity: 1 });
    gsap.set('#graph-branch-01, #graph-branch-03, .draw-path, .cli-pipe-edge, .loom-pipe-edge, .loom-warp, .loom-weft, .spec-border-rect', { strokeDashoffset: 0 });
    gsap.set('#act-tutorial .lesson-workbench, #act-docs .docs-shell', { scale: 1, y: 0, opacity: 1 });
    setBeatState(3);
    return { getLenis: () => null };
  }

  const lenis = new Lenis({
    duration: 1.0,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  let currentSkew = 0;
  let targetSkew = 0;
  const skewTargets = [
    ...document.querySelectorAll('.svg-divider'),
    document.getElementById('spec-hash-ticker'),
  ].filter(Boolean);

  lenis.on('scroll', (e) => {
    ScrollTrigger.update();
    if (window.innerWidth >= 768) {
      targetSkew = Math.max(-1.2, Math.min(1.2, (e.velocity || 0) * 0.08));
    }
  });

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
    currentSkew += (targetSkew - currentSkew) * 0.14;
    targetSkew *= 0.85;
    if (Math.abs(currentSkew) > 0.005) {
      const val = `skewX(${currentSkew.toFixed(3)}deg)`;
      skewTargets.forEach((el) => { el.style.transform = val; });
    } else if (currentSkew !== 0) {
      currentSkew = 0;
      skewTargets.forEach((el) => { el.style.transform = 'skewX(0deg)'; });
    }
  });
  gsap.ticker.lagSmoothing(0);

  function getSeamTargetDelta() {
    const isMobile = window.innerWidth < 1024;
    const monument = document.getElementById('hero-logo-monument');
    if (!monument) {
      return {
        isMobile,
        dx: isMobile ? -80 : -54,
        dy: -12,
        rotation: isMobile ? 0 : 90,
        scaleX: 1,
        initialSpineScaleY: 0.14,
      };
    }
    const rect = monument.getBoundingClientRect();
    const pxPerUnit = Math.max(0.1, rect.width / 320);
    const seamX = rect.left + 48 * pxPerUnit;
    const seamY = rect.top + 41 * pxPerUnit;
    const targetX = isMobile ? 0 : 28;
    const targetY = 64;
    const seamPxLen = 60 * pxPerUnit;
    const spineEl = document.getElementById('timeline-spine');
    const spineH = spineEl ? Math.max(1, spineEl.offsetHeight) : Math.max(1, window.innerHeight - 64);
    const mobileTrackScaleX = Math.max(1, (window.innerWidth * 0.08) / Math.max(1, seamPxLen));
    return {
      isMobile,
      dx: (targetX - seamX) / pxPerUnit,
      dy: (targetY - seamY) / pxPerUnit,
      rotation: isMobile ? 0 : 90,
      scaleX: isMobile ? mobileTrackScaleX : 1,
      initialSpineScaleY: Math.min(0.45, seamPxLen / spineH),
    };
  }

  const heroLoadTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  if (window.scrollY < 5) {
    gsap.set('#glyph-core', { opacity: 0, x: -10, y: -18 });
    gsap.set('#hero-seam', { opacity: 0, scaleX: 0, transformOrigin: 'left center' });
    gsap.set('#glyph-b1', { opacity: 0, x: -8, y: 14 });
    gsap.set('#glyph-b2', { opacity: 0, x: -8, y: 14 });
    gsap.set('#hero-word', { opacity: 0, x: -12 });
    gsap.set('.hero-reveal', { opacity: 0, y: 12 });

    heroLoadTl
      .to('#glyph-core', { opacity: 1, x: 0, y: 0, duration: 0.38 }, 0)
      .to('#hero-seam', { opacity: 1, scaleX: 1, duration: 0.32 }, 0.22)
      .to('#glyph-b1', { opacity: 1, x: 0, y: 0, duration: 0.34 }, 0.42)
      .to('#glyph-b2', { opacity: 1, x: 0, y: 0, duration: 0.34 }, 0.52)
      .to('#hero-seam', { opacity: 0, duration: 0.26 }, 0.64)
      .to('#hero-word', { opacity: 1, x: 0, duration: 0.34 }, 0.68)
      .to('.hero-reveal', { opacity: 1, y: 0, stagger: 0.06, duration: 0.32 }, 0.78);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (window.scrollY < 5) heroLoadTl.play(0);
      });
    });
  }

  const birdCanvas = document.getElementById('hero-bird-canvas');
  const bird3D = initHeroBird3D();
  let inBirdMode = false;

  if (window.scrollY < 5) {
    gsap.set('#mobile-progress', { opacity: 0 });
  }

  const heroScrollTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#act-hero',
      start: 'top top',
      end: () => (window.innerWidth < 768 ? '+=175%' : '+=240%'),
      pin: true,
      pinSpacing: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (p <= 0.004) {
          if (inBirdMode) {
            inBirdMode = false;
            gsap.set(['#glyph-core', '#glyph-b1', '#glyph-b2'], { opacity: 1 });
          }
          if (birdCanvas) birdCanvas.style.visibility = 'hidden';
        } else {
          inBirdMode = true;
          if (heroLoadTl.isActive()) {
            heroLoadTl.progress(1).kill();
          }
          gsap.set(['#glyph-core', '#glyph-b1', '#glyph-b2'], { opacity: 0 });
          if (birdCanvas) birdCanvas.style.visibility = 'visible';
          const depth = Math.max(0, Math.min(1, p / 0.10));
          const morph = Math.max(0, Math.min(1, (p - 0.04) / 0.18));
          const flight = Math.max(0, Math.min(1, (p - 0.22) / 0.74));
          bird3D.setProgress({ depth, morph, flight });
        }
      },
      onLeaveBack: () => {
        inBirdMode = false;
        gsap.set(['#glyph-core', '#glyph-b1', '#glyph-b2', '#hero-word', '.hero-chrome-top', '#hero-chrome-bottom'], {
          opacity: 1,
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
        });
        if (birdCanvas) birdCanvas.style.visibility = 'hidden';
        bird3D.setProgress({ depth: 0, morph: 0, flight: 0 });
        gsap.set('#hero-seam', { opacity: 0, scaleX: 0, x: 0, y: 0, rotation: 0 });
        gsap.set('#timeline-spine', { opacity: 0, scaleY: 0 });
        gsap.set('#mobile-progress', { opacity: 0 });
      },
    },
  });

  ScrollTrigger.addEventListener('refresh', () => bird3D.resize());

  heroScrollTl

    .fromTo('#hero-word', { x: 0, y: 0, opacity: 1 }, {
      x: -24,
      y: 0,
      opacity: 0,
      ease: 'none',
      duration: 0.12,
      immediateRender: false,
    }, 0)
    .fromTo('.hero-chrome-top', { x: 0, y: 0, opacity: 1 }, {
      x: -24,
      y: -12,
      opacity: 0,
      ease: 'none',
      duration: 0.12,
      immediateRender: false,
    }, 0)
    .fromTo('#hero-chrome-bottom', { x: 0, y: 0, opacity: 1 }, {
      x: -24,
      y: 12,
      opacity: 0,
      ease: 'none',
      duration: 0.12,
      immediateRender: false,
    }, 0)
    .fromTo(
      '#hero-seam',
      { opacity: 0, scaleX: 0, x: 0, y: 0, rotation: 0, transformOrigin: 'left center' },
      { opacity: 1, scaleX: 1, ease: 'none', duration: 0.08, immediateRender: false },
      0
    )

    .to('#hero-seam', {
      rotation: () => getSeamTargetDelta().rotation,
      x: () => getSeamTargetDelta().dx,
      y: () => getSeamTargetDelta().dy,
      scaleX: () => getSeamTargetDelta().scaleX,
      transformOrigin: 'left center',
      ease: 'none',
      duration: 0.10,
      immediateRender: false,
    }, 0.08)
    .fromTo('#timeline-spine', { opacity: 1, scaleY: () => getSeamTargetDelta().initialSpineScaleY }, {
      opacity: 1,
      scaleY: 1,
      ease: 'none',
      duration: 0.16,
      immediateRender: false,
    }, 0.18)
    .fromTo('#mobile-progress', { opacity: 0 }, {
      opacity: 1,
      ease: 'none',
      duration: 0.04,
      immediateRender: false,
    }, 0.17)
    .to('#hero-seam', {
      opacity: 0,
      ease: 'none',
      duration: 0.03,
      immediateRender: false,
    }, 0.18)

    .fromTo('#hero-ambient-grid', { opacity: 0, yPercent: 0 }, {
      opacity: 0.30,
      ease: 'none',
      duration: 0.18,
      immediateRender: false,
    }, 0.06)

    .to('#hero-ambient-grid', {
      yPercent: -10,
      ease: 'none',
      duration: 0.55,
      immediateRender: false,
    }, 0.45);

  gsap.fromTo(
    '#act-scrolly > .container',
    { y: 32, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '#act-scrolly',
        start: 'top 95%',
        end: 'top 55%',
        scrub: true,
      },
    }
  );
  gsap.fromTo(
    '#act2-origin-node',
    { opacity: 0, scale: 0.6 },
    {
      opacity: 1,
      scale: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: '#act-scrolly',
        start: 'top 92%',
        end: 'top 60%',
        scrub: true,
      },
    }
  );

  const heroSection = document.getElementById('act-hero');
  const ambientGrid = document.getElementById('hero-ambient-grid');
  if (window.matchMedia('(pointer: fine)').matches) {
    heroSection?.addEventListener('pointermove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      if (ambientGrid) ambientGrid.style.transform = `translate3d(${(nx * 4).toFixed(2)}px, ${(ny * 4).toFixed(2)}px, 0)`;
    }, { passive: true });

    document.querySelectorAll('.hero-magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  document.querySelectorAll('.reveal-heading').forEach((el) => {
    const words = splitHeadingWords(el);
    if (words.length === 0) return;
    gsap.from(words, {
      yPercent: 110,
      opacity: 0,
      duration: 0.36,
      stagger: 0.025,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        toggleActions: 'play none none reverse',
      },
    });
  });

  gsap.to('.bloom-indigo', {
    yPercent: 15,
    ease: 'none',
    scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: true },
  });
  gsap.to('.bloom-mint', {
    yPercent: -35,
    ease: 'none',
    scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: true },
  });

  document.querySelectorAll('.tilt-entrance').forEach((el) => {
    gsap.fromTo(
      el,
      { transformPerspective: 1000, rotateX: 8, scale: 0.96, opacity: 0.85 },
      {
        rotateX: 0,
        scale: 1,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 48%', scrub: true },
      }
    );
  });

  document.querySelectorAll('.draw-path').forEach((path) => {
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 0.42,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: path,
        start: 'top 90%',
        toggleActions: 'play none none reverse',
      },
    });
  });

  document.querySelectorAll('.edge-pulse').forEach((pulse, idx) => {
    gsap.fromTo(
      pulse,
      { strokeDashoffset: 60 },
      {
        strokeDashoffset: -60,
        duration: 1.5,
        repeat: -1,
        delay: idx * 0.25,
        ease: 'none',
      }
    );
  });

  const graphTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#act-scrolly',
      start: 'top 60%',
      end: 'bottom 75%',
      scrub: 0.35,
      onUpdate: (self) => {
        const p = self.progress;
        setBeatState(p < 0.24 ? 0 : p < 0.5 ? 1 : p < 0.78 ? 2 : 3);
      },
    },
  });

  graphTl
    .to('#graph-constraint-plane', { opacity: 1, duration: 0.25 })
    .to('#graph-branch-01', { strokeDashoffset: 0, duration: 0.35 }, '+=0.05')
    .to('#graph-branch-03', { strokeDashoffset: 0, duration: 0.35 }, '<')
    .to('#graph-branch-labels', { opacity: 1, duration: 0.2 }, '-=0.15')
    .to('#graph-pruned-group', { opacity: 1, duration: 0.25 }, '+=0.05')
    .to('#graph-verified-group', { opacity: 1, duration: 0.25 }, '<0.08');

  const cliNodes = Array.from(document.querySelectorAll('.cli-pipe-node'));
  const cliPipeTl = gsap.timeline({
    scrollTrigger: {
      trigger: '#act-cli .pipeline-svg-wrap',
      start: 'top 84%',
      end: 'top 34%',
      scrub: true,
      onUpdate: (self) => {
        const litUpTo = Math.floor(self.progress * 4.99);
        cliNodes.forEach((n, idx) => n.classList.toggle('is-lit', idx <= litUpTo && self.progress > 0.02));
      },
    },
  });
  cliPipeTl.to('.cli-pipe-edge', { strokeDashoffset: 0, stagger: 0.22, ease: 'none' });

  gsap.fromTo(
    '#cli-matrix .cli-card',
    { clipPath: 'inset(100% 0 0 0)', y: 16, opacity: 0 },
    {
      clipPath: 'inset(0% 0 0 0)',
      y: 0,
      opacity: 1,
      stagger: 0.10,
      ease: 'none',
      scrollTrigger: { trigger: '#cli-matrix', start: 'top 86%', end: 'top 46%', scrub: true },
    }
  );

  gsap.fromTo(
    '#cli-replay-output .replay-line',
    { opacity: 0, y: 6 },
    {
      opacity: 1,
      y: 0,
      stagger: 0.08,
      ease: 'none',
      scrollTrigger: { trigger: '#cli-replay-output', start: 'top 88%', end: 'top 52%', scrub: true },
    }
  );

  gsap.to(['.loom-warp', '.loom-weft'], {
    strokeDashoffset: 0,
    ease: 'none',
    scrollTrigger: { trigger: '#act-loom .svg-divider', start: 'top 90%', end: 'top 55%', scrub: true },
  });

  gsap.fromTo(
    '#act-loom .taxonomy-card',
    { transformPerspective: 1100, rotateX: 8, scale: 0.96, opacity: 0.75 },
    {
      rotateX: 0,
      scale: 1,
      opacity: 1,
      stagger: 0.08,
      ease: 'none',
      scrollTrigger: { trigger: '#act-loom .taxonomy-card', start: 'top 88%', end: 'top 48%', scrub: true },
    }
  );

  const loomPipeTl = gsap.timeline({
    scrollTrigger: { trigger: '#act-loom .pipeline-svg-wrap', start: 'top 86%', end: 'top 40%', scrub: true },
  });
  loomPipeTl
    .to('.loom-pipe-edge', { strokeDashoffset: 0, stagger: 0.25, ease: 'none' })
    .fromTo('#loom-resolver-badge', { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, ease: 'none', duration: 0.25 }, 0.35);

  const tracePanel = document.querySelector('.trace-scrubber-panel');
  const traceScanline = document.getElementById('trace-scanline');
  ScrollTrigger.create({
    trigger: '#act-trace',
    start: 'top 70%',
    end: 'bottom 58%',
    scrub: true,
    onUpdate: (self) => {
      if (tracePanel && traceScanline) {
        const w = Math.max(0, tracePanel.clientWidth - 2);
        traceScanline.style.transform = `translateX(${(self.progress * w).toFixed(1)}px)`;
      }
      window.__veyllTraceScrub?.(Math.min(14, Math.max(0, Math.round(self.progress * 14))));
    },
  });

  gsap.fromTo(
    '#act-vscode .vscode-window',
    { transformPerspective: 1200, rotateX: 10, y: 28, scale: 0.95, opacity: 0.78 },
    {
      rotateX: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      ease: 'none',
      scrollTrigger: { trigger: '#act-vscode .vscode-window', start: 'top 88%', end: 'top 42%', scrub: true },
    }
  );

  gsap.fromTo(
    '.vscode-file-chip',
    { scale: 0.85, opacity: 0.15 },
    {
      scale: 1,
      opacity: 1,
      stagger: 0.04,
      ease: 'none',
      scrollTrigger: { trigger: '#vscode-file-grid', start: 'top 86%', end: 'top 50%', scrub: true },
    }
  );

  ScrollTrigger.create({
    trigger: '#act-vscode',
    start: 'top 62%',
    end: 'bottom 38%',
    scrub: true,
    onUpdate: (self) => {
      const p = self.progress;
      const pane = p < 0.34 ? 'editor' : p < 0.68 ? 'dag' : 'proof';
      window.__veyllVscodeScrub?.(pane);
    },
  });

  document.querySelectorAll('#act-spec .spec-border-rect').forEach((rect) => {
    gsap.to(rect, {
      strokeDashoffset: 0,
      ease: 'none',
      scrollTrigger: { trigger: rect.closest('.spec-card'), start: 'top 88%', end: 'top 46%', scrub: true },
    });
  });

  [
    { sec: '#act-tutorial', target: '#act-tutorial .lesson-workbench' },
    { sec: '#act-docs', target: '#act-docs .docs-shell' },
  ].forEach(({ sec, target }) => {
    gsap.fromTo(
      target,
      { scale: 0.91, y: 24, opacity: 0.72 },
      {
        scale: 1,
        y: 0,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top 92%', end: 'top 38%', scrub: true },
      }
    );
  });

  gsap.fromTo(
    '#spec-hash-ticker',
    { xPercent: 0 },
    {
      xPercent: -15,
      ease: 'none',
      scrollTrigger: { trigger: '#act-spec', start: 'top bottom', end: 'bottom top', scrub: true },
    }
  );

  gsap.to('#footer-pulse-left, #footer-pulse-right', {
    strokeDashoffset: 0,
    duration: 1.8,
    repeat: -1,
    ease: 'power1.inOut',
    scrollTrigger: { trigger: '#act-footer', start: 'top 92%' },
  });

  gsap.to('#footer-mint-halo', {
    scale: 1.35,
    opacity: 0.25,
    transformOrigin: 'center center',
    duration: 1.4,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut',
  });

  return { getLenis: () => lenis };
}
