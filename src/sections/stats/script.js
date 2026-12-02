import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/motion.js';

// Counts each number up from zero once it scrolls into view.
// Final values are always in the HTML; reduced motion leaves them untouched.
export function init() {
  if (prefersReducedMotion()) return;
  document.querySelectorAll('#stats .stats__value').forEach((el) => {
    const final = el.dataset.final || '';
    const m = final.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const target = parseFloat(num.replace(/,/g, ''));
    const decimals = (num.split('.')[1] || '').length;
    const commas = num.includes(',');
    const fmt = (v) => {
      const s = v.toFixed(decimals);
      return pre + (commas ? Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals }) : s) + post;
    };
    const state = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        // Only now does the number drop to zero, so a trigger that never fires leaves the final value.
        el.textContent = fmt(0);
        gsap.to(state, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => { el.textContent = fmt(state.v); },
          onComplete: () => { el.textContent = final; },
          onInterrupt: () => { el.textContent = final; },
        });
      },
    });
  });
}
