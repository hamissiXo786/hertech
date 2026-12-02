import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Fades and lifts every .reveal element in as it scrolls into view.
// CSS only hides .reveal under html.js, so no-JS visitors always see content.
export function initReveal() {
  const els = gsap.utils.toArray('.reveal');
  if (prefersReducedMotion()) {
    gsap.set(els, { clearProps: 'all' });
    return;
  }
  els.forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        // Inline transforms would beat CSS :hover rules, so hand control back to CSS.
        onComplete: () => {
          el.classList.add('is-revealed');
          gsap.set(el, { clearProps: 'transform,translate,rotate,scale,opacity' });
        },
      },
    );
  });
}
