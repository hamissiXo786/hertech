import { gsap, ScrollTrigger } from '../../lib/motion.js';

// Pivots in SVG user space (viewBox 0 0 600 600).
const ELBOW = '192 402';
const NECK = '392 286';
const EYES = '293.5 267.7';
const PINCH = '177 491';
const TIP = '194 530';
const PILL = '132 398';

export function init() {
  const hero = document.querySelector('#top');
  const svg = hero?.querySelector('svg[role=img]');
  if (!svg) return;
  const $ = (sel) => svg.querySelector(sel);
  const scene = $('#ht-scene');
  const head = $('#ht-head');
  const arm = $('#ht-arm-right');
  const driver = $('#ht-driver');
  const lids = $('#ht-eyelids');
  const screen = $('#ht-phone-screen');
  const glow = $('#ht-screen-glow');
  const pill = $('#ht-pill');
  const sparks = gsap.utils.toArray(svg.querySelectorAll('.ht-spark'));
  const decorWrap = gsap.utils.toArray(svg.querySelectorAll('.ht-dp'));
  const decorDrift = gsap.utils.toArray(svg.querySelectorAll('.ht-dd'));

  // Reduced motion keeps the static markup: screen on, pill and sparkles visible.
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const drifts = decorDrift.map((el, i) =>
      gsap.to(el, {
        y: i % 2 ? 6 : -6,
        rotation: i % 2 ? -4 : 4,
        transformOrigin: '50% 50%',
        duration: Number(el.dataset.dur) || 5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        paused: true,
      }),
    );

    // Start state of the loop: repair in progress.
    gsap.set(lids, { opacity: 1, scaleY: 0, svgOrigin: EYES });
    gsap.set([arm, head, driver], { rotation: 0 });
    gsap.set(screen, { opacity: 0 });
    gsap.set(glow, { opacity: 0 });
    gsap.set(pill, { opacity: 0, scale: 0.4, svgOrigin: PILL });
    gsap.set(sparks, { opacity: 0, scale: 0, svgOrigin: TIP });

    const tl = gsap.timeline({ repeat: -1, paused: true, defaults: { ease: 'sine.inOut' } });
    // Reset at the top of every cycle so the loop restarts cleanly.
    tl.set(screen, { opacity: 0 }, 0)
      .set(glow, { opacity: 0 }, 0)
      .set(pill, { opacity: 0, scale: 0.4 }, 0);

    // Work beats, seen from above: the forearm nudges about the elbow, the wrist twists the
    // tool about the pinch, the bowed head follows with a tiny nod, sparkles at the tip.
    const beats = [
      { t: 0.3, a: -2.4, d: 5 },
      { t: 1.3, a: 2, d: -4 },
      { t: 2.3, a: -2.8, d: 6 },
      { t: 3.5, a: 2.2, d: -5 },
      { t: 4.6, a: -2, d: 4 },
    ];
    beats.forEach(({ t, a, d }, i) => {
      tl.to(arm, { rotation: a, svgOrigin: ELBOW, duration: 0.5 }, t)
        .to(driver, { rotation: d, svgOrigin: PINCH, duration: 0.45 }, t + 0.05)
        .to(head, { rotation: i % 2 ? 1.1 : -1.3, svgOrigin: NECK, duration: 0.6 }, t)
        .fromTo(
          sparks,
          { opacity: 0, scale: 0.2, svgOrigin: TIP },
          { opacity: 1, scale: 1, svgOrigin: TIP, duration: 0.18, stagger: 0.07, ease: 'back.out(2)', immediateRender: false },
          t + 0.38,
        )
        .to(sparks, { opacity: 0, scale: 0.4, svgOrigin: TIP, duration: 0.3, stagger: 0.05, ease: 'power1.in' }, t + 0.62);
    });

    // Blinks.
    [2.7, 5.7].forEach((t) => {
      tl.to(lids, { scaleY: 1, svgOrigin: EYES, duration: 0.08, ease: 'power1.in' }, t).to(
        lids,
        { scaleY: 0, svgOrigin: EYES, duration: 0.12, ease: 'power1.out' },
        t + 0.1,
      );
    });

    // Finish: arm settles, screen glows on, pill pops up, holds, fades.
    tl.to(arm, { rotation: 0, svgOrigin: ELBOW, duration: 0.7 }, 5.4)
      .to(driver, { rotation: 0, svgOrigin: PINCH, duration: 0.7 }, 5.4)
      .to(head, { rotation: 0, svgOrigin: NECK, duration: 0.7 }, 5.4)
      .to(screen, { opacity: 1, duration: 0.5, ease: 'power1.out' }, 6.0)
      .to(glow, { opacity: 1, duration: 0.6, ease: 'power1.out' }, 6.0)
      .to(pill, { opacity: 1, scale: 1, svgOrigin: PILL, duration: 0.7, ease: 'elastic.out(1, 0.5)' }, 6.25)
      .to(pill, { opacity: 0, scale: 0.9, svgOrigin: PILL, duration: 0.35, ease: 'power1.in' }, 7.45)
      .to([screen, glow], { opacity: 0, duration: 0.3, ease: 'power1.in' }, 7.7)
      .to({}, { duration: 0.01 }, 7.99);

    // Run only while the hero is on screen and the tab is visible.
    let onScreen = true;
    const sync = () => {
      const run = onScreen && !document.hidden;
      [tl, ...drifts].forEach((a) => (run ? a.play() : a.pause()));
    };
    const vis = ScrollTrigger.create({
      trigger: hero,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => {
        onScreen = self.isActive;
        sync();
      },
    });
    document.addEventListener('visibilitychange', sync);
    sync();

    // Gentle parallax, no pin: the scene drifts up, the décor at different rates.
    const par = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 },
      defaults: { ease: 'none' },
    });
    par.to(scene, { y: -40 }, 0);
    decorWrap.forEach((el) => par.to(el, { y: -26 * (Number(el.dataset.depth) || 1) }, 0));

    return () => {
      document.removeEventListener('visibilitychange', sync);
      vis.kill();
      par.scrollTrigger?.kill();
      par.kill();
      tl.kill();
      drifts.forEach((d) => d.kill());
      gsap.set([scene, arm, head, driver, lids, screen, glow, pill, ...sparks, ...decorWrap, ...decorDrift], { clearProps: 'all' });
    };
  });
}
