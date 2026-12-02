import { gsap, ScrollTrigger } from '../../lib/motion.js';

// Layer order front to back; index drives the explode spread.
const ORDER = ['glass', 'display', 'frame', 'board', 'battery', 'camera', 'back'];

const PROFILES = {
  desktop: { z: 84, y: 26, rotX: 10, rotY: -42, scale: 0.68, pin: '+=120%' },
  mobile: { z: 46, y: 18, rotX: 9, rotY: -40, scale: 0.8, pin: '+=80%' },
};

export function init() {
  const hero = document.querySelector('#top');
  const phone = hero?.querySelector('.phone');
  if (!phone) return;

  const body = phone.querySelector('.phone__body');
  const wrap = phone.querySelector('.phone__labels');
  const glow = phone.querySelector('.phone__glow');
  const flex = phone.querySelector('.disp__flex');
  const hint = hero.querySelector('.hero__hint');
  const layers = Object.fromEntries(ORDER.map((p) => [p, phone.querySelector(`[data-part=${p}]`)]));
  const labels = [...phone.querySelectorAll('.phone__label')];

  // Point each label's leader line at the projected edge of its layer.
  function placeLabels() {
    const base = wrap.getBoundingClientRect();
    const narrow = window.innerWidth < 768;
    const gap = (narrow ? 20 : 54);
    const pos = labels.map((label) => {
      const key = label.dataset.for === 'port' ? 'frame' : label.dataset.for;
      const r = layers[key].getBoundingClientRect();
      const left = label.dataset.side === 'left';
      const w = label.offsetWidth;
      const h = label.offsetHeight;
      const inset = r.width * (narrow ? 0.1 : 0.06);
      let x = left ? r.left - base.left + inset - w : r.right - base.left - inset;
      let y = r.top - base.top + r.height / 2 - h / 2;
      if (label.dataset.for === 'port') y = r.bottom - base.top - h / 2 - r.height * 0.02;
      x = Math.max(narrow ? 8 - base.left : -24, Math.min(x, base.width - w));
      return { label, x, y, side: label.dataset.side };
    });
    // Keep stacked labels on the same side from colliding.
    ['left', 'right'].forEach((side) => {
      const col = pos.filter((q) => q.side === side).sort((a, b) => a.y - b.y);
      col.forEach((q, i) => {
        if (i && q.y < col[i - 1].y + gap) q.y = col[i - 1].y + gap;
      });
    });
    pos.forEach(({ label, x, y }) => gsap.set(label, { x, y }));
  }

  function build(p) {
    const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    ORDER.forEach((part, i) => {
      tl.to(layers[part], { z: (ORDER.length - 1 - i) * p.z - 3 * p.z, y: (i - 3) * p.y, duration: 1 }, 0);
    });
    tl.to(body, { rotateX: p.rotX, rotateY: p.rotY, scale: p.scale, duration: 1 }, 0)
      .to(flex, { opacity: 0.9, duration: 0.3, ease: 'none' }, 0.08)
      .to(glow, { opacity: 1, scale: 1.12, duration: 1 }, 0)
      .to(labels, { opacity: 1, duration: 0.35, stagger: 0.06, ease: 'power1.out' }, 0.62);
    if (hint) tl.to(hint, { opacity: 0, duration: 0.15, ease: 'none' }, 0);
    // Hold the finished diagram for a beat before the pin releases.
    tl.to({}, { duration: 0.35 });
    tl.eventCallback('onUpdate', placeLabels);
    return tl;
  }

  const mm = gsap.matchMedia();

  const scrubbed = (profile) => () => {
    const p = PROFILES[profile];
    const tl = build(p);
    const st = ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: p.pin,
      pin: true,
      scrub: 0.6,
      animation: tl,
      invalidateOnRefresh: true,
      onRefresh: placeLabels,
    });
    window.addEventListener('resize', placeLabels);
    return () => {
      window.removeEventListener('resize', placeLabels);
      st.kill();
      tl.kill();
    };
  };

  mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', scrubbed('desktop'));
  mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', scrubbed('mobile'));

  // Reduced motion: a static, labelled exploded diagram. No pin, no scrub.
  mm.add('(prefers-reduced-motion: reduce)', () => {
    const p = window.innerWidth < 768 ? PROFILES.mobile : PROFILES.desktop;
    const tl = build(p).progress(1).pause();
    phone.classList.add('is-exploded');
    const settle = () => placeLabels();
    settle();
    window.addEventListener('resize', settle);
    if (document.fonts?.ready) document.fonts.ready.then(settle);
    return () => {
      window.removeEventListener('resize', settle);
      tl.kill();
      phone.classList.remove('is-exploded');
    };
  });
}
