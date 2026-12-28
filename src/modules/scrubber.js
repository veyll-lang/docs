import { ACT_SECTIONS, TIMELINE_TICKS } from '../data/docs.js';

export function initScrubber(getLenis) {
  const track = document.getElementById('scrubber-track');
  const ticksList = document.getElementById('scrubber-ticks');
  const playhead = document.getElementById('scrubber-playhead');
  const tooltip = document.getElementById('scrubber-tooltip');
  const telemetryText = document.getElementById('telemetry-text');
  const mobileProgress = document.getElementById('mobile-progress');
  const navContainer = document.getElementById('hud-nav');
  const navIndicator = document.getElementById('hud-nav-indicator');
  const navPills = Array.from(document.querySelectorAll('.hud-nav-pill'));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const majorSet = new Set([0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40]);

  if (ticksList) {
    const totalTicks = Math.max(1, TIMELINE_TICKS.length - 1);
    ticksList.innerHTML = TIMELINE_TICKS.map((item, idx) => {
      const isMajor = majorSet.has(item.tick);
      const padded = String(item.tick).padStart(2, '0');
      const topPct = ((idx / totalTicks) * 100).toFixed(4);
      return `<li class="scrubber-tick ${isMajor ? 'is-major' : ''}" data-tick="${item.tick}" style="top: ${topPct}%" title="${item.act} · t=${padded}">${isMajor ? `t=${padded}` : ''}</li>`;
    }).join('');
  }

  const tickEls = ticksList ? Array.from(ticksList.querySelectorAll('.scrubber-tick')) : [];
  let activeTick = -1;
  let isDragging = false;

  function moveNavIndicator(navKey) {
    if (!navContainer || !navIndicator) return;
    const activePill = navPills.find((p) => p.dataset.nav === navKey) || navPills[0];
    if (!activePill) return;
    navPills.forEach((p) => p.classList.toggle('is-active', p === activePill));
    navIndicator.style.width = `${activePill.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activePill.offsetLeft}px)`;
  }

  function scrollToTarget(targetSelector) {
    const lenis = getLenis?.();
    if (targetSelector === '#act-hero') {
      if (lenis) lenis.scrollTo(0, { duration: 0.9 });
      else window.scrollTo(0, 0);
      return;
    }
    const el = document.querySelector(targetSelector);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 0.9, offset: -72 });
    else el.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  document.querySelectorAll('[data-scroll-target]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTarget(link.dataset.scrollTarget);
    });
  });

  function computeSectionAlignedTick() {
    const scrollY = Math.max(0, window.scrollY);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const linearRatio = Math.max(0, Math.min(1, scrollY / maxScroll));

    if (scrollY <= 1) return { linearRatio: 0, tickFloat: 0, tickIdx: 0 };

    const footerEl = document.getElementById('act-footer');
    const footerVisible = Boolean(footerEl && window.getComputedStyle(footerEl).display !== 'none');

    if (footerVisible && scrollY >= maxScroll - 2) {
      const last = TIMELINE_TICKS.length - 1;
      return { linearRatio: 1, tickFloat: last, tickIdx: last };
    }

    const stops = [];
    let prevStartY = 0;
    for (let i = 0; i < ACT_SECTIONS.length; i += 1) {
      const sec = ACT_SECTIONS[i];
      const el = document.querySelector(sec.id);
      if (!el || window.getComputedStyle(el).display === 'none') continue;

      const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      const rawTop = Math.max(0, box.getBoundingClientRect().top + scrollY);
      const startY = stops.length === 0 ? 0 : Math.max(prevStartY, rawTop);
      prevStartY = startY;
      stops.push({ sec, startY });
    }

    if (stops.length === 0) return { linearRatio, tickFloat: 0, tickIdx: 0 };

    const probeY = Math.min(maxScroll, scrollY + window.innerHeight * 0.25);
    let idx = 0;
    for (let i = 0; i < stops.length; i += 1) {
      if (probeY >= stops[i].startY) idx = i;
      else break;
    }

    const current = stops[idx];
    const next = stops[idx + 1];
    const spanStart = current.startY;
    const spanEnd = next ? Math.max(spanStart + 1, next.startY) : Math.max(spanStart + 1, maxScroll);
    const localFrac = Math.max(0, Math.min(1, (probeY - spanStart) / (spanEnd - spanStart)));

    let effectiveFrac = localFrac;
    if (current.sec.id === '#act-docs') {
      const docsEl = document.getElementById('act-docs');
      if (docsEl) {
        const pageIdx = Number(docsEl.dataset.pageIdx || 0);
        const pageTotal = Math.max(1, Number(docsEl.dataset.pageTotal || 1));
        effectiveFrac = Math.max(0, Math.min(1, (pageIdx + localFrac) / pageTotal));
      }
    }

    const endTick = next ? next.sec.tickStart : (footerVisible ? TIMELINE_TICKS.length - 1 : current.sec.tickEnd);
    const rawTickFloat = current.sec.tickStart + effectiveFrac * (endTick - current.sec.tickStart);
    const maxTick = footerVisible ? TIMELINE_TICKS.length - 1 : TIMELINE_TICKS.length - 2;
    const tickFloat = Math.min(maxTick, Math.max(0, rawTickFloat));
    const tickIdx = Math.min(maxTick, Math.max(0, Math.round(tickFloat)));
    return { linearRatio, tickFloat, tickIdx };
  }

  function updateFromScroll() {
    const { linearRatio, tickFloat, tickIdx } = computeSectionAlignedTick();
    const continuousRatio = tickFloat / (TIMELINE_TICKS.length - 1);

    if (track && playhead) {
      const yPos = continuousRatio * track.clientHeight;
      playhead.style.transform = `translateY(${(yPos - 1.5).toFixed(2)}px)`;
      if (tooltip) {
        const meta = TIMELINE_TICKS[tickIdx] || TIMELINE_TICKS[0];
        tooltip.textContent = `${meta.act} · t=${String(meta.tick).padStart(2, '0')} · ${meta.slug}`;
        tooltip.style.transform = `translateY(${Math.max(0, yPos - 11).toFixed(2)}px)`;
      }
    }
    if (mobileProgress) mobileProgress.style.transform = `scaleX(${continuousRatio})`;

    if (tickIdx !== activeTick) {
      const dir = tickIdx > activeTick ? 1 : -1;
      activeTick = tickIdx;
      const meta = TIMELINE_TICKS[tickIdx];
      const padded = String(meta.tick).padStart(2, '0');

      if (telemetryText) {
        telemetryText.textContent = `${meta.act} · t=${padded} · ${meta.slug} · ${meta.hash}`;
        if (!prefersReduced) {
          telemetryText.animate(
            [
              { transform: `translateY(${dir * 7}px)`, opacity: 0.3 },
              { transform: 'translateY(0)', opacity: 1 },
            ],
            { duration: 190, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
          );
        }
      }

      if (track) track.setAttribute('aria-valuenow', String(meta.tick));
      tickEls.forEach((el, idx) => el.classList.toggle('is-active', idx === tickIdx));
      moveNavIndicator(meta.nav);
    }
  }

  function scrubToClientY(clientY) {
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const tickIdx = Math.min(TIMELINE_TICKS.length - 1, Math.round(ratio * (TIMELINE_TICKS.length - 1)));
    const targetSec = TIMELINE_TICKS[tickIdx];
    const lenis = getLenis?.();
    if (targetSec.target === '#act-hero') {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
      return;
    }
    const el = document.querySelector(targetSec.target);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { immediate: true, offset: -72 });
    else el.scrollIntoView({ behavior: 'auto', block: 'start' });
  }

  if (track) {
    track.addEventListener('pointerenter', () => track.classList.add('is-hovering'));
    track.addEventListener('pointerleave', () => {
      if (!isDragging) track.classList.remove('is-hovering');
    });
    track.addEventListener('pointerdown', (e) => {
      isDragging = true;
      track.classList.add('is-hovering');
      track.setPointerCapture(e.pointerId);
      scrubToClientY(e.clientY);
    });
    track.addEventListener('pointermove', (e) => { if (isDragging) scrubToClientY(e.clientY); });
    track.addEventListener('pointerup', (e) => {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('is-hovering');
      track.releasePointerCapture(e.pointerId);

      const meta = TIMELINE_TICKS[Math.max(0, activeTick)];
      const el = meta ? document.querySelector(meta.target) : null;
      const lenis = getLenis?.();
      if (el && lenis) lenis.scrollTo(el, { duration: 0.45, offset: -72 });
    });
  }

  window.addEventListener('scroll', updateFromScroll, { passive: true });
  window.addEventListener('resize', () => {
    updateFromScroll();
    const meta = TIMELINE_TICKS[Math.max(0, activeTick)];
    moveNavIndicator(meta.nav);
  }, { passive: true });

  updateFromScroll();
  requestAnimationFrame(() => {
    const meta = TIMELINE_TICKS[Math.max(0, activeTick)] || TIMELINE_TICKS[0];
    moveNavIndicator(meta.nav);
  });
}
