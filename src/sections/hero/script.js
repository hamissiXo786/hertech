import { gsap, ScrollTrigger } from '../../lib/motion.js';

// Static markup is the finished frame (pill and sparkles visible), so no-JS and
// reduced-motion visitors need nothing from here. Only transform and opacity animate.
export function init() {
  const hero = document.querySelector('#top');
  const scene = hero?.querySelector('#ht-scene');
  if (!scene) return;
  const photo = scene.querySelector('.hero__photo');
  const glow = scene.querySelector('#ht-screen-glow');
  const pill = scene.querySelector('#ht-pill');
  const sparks = gsap.utils.toArray(scene.querySelectorAll('.ht-spark'));
  const decorWrap = gsap.utils.toArray(scene.querySelectorAll('.ht-dp'));
  const decorDrift = gsap.utils.toArray(scene.querySelectorAll('.ht-dd'));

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
    const breathe = gsap.to(photo, { y: -3, scale: 1.006, transformOrigin: '50% 60%', duration: 3, ease: 'sine.inOut', repeat: -1, yoyo: true, paused: true });

    gsap.set(pill, { opacity: 0, scale: 0.5 });
    gsap.set(glow, { opacity: 0.35, transformOrigin: '50% 50%' });
    gsap.set(sparks, { opacity: 0, scale: 0 });

    // 6s loop.
    const tl = gsap.timeline({ repeat: -1, paused: true });
    sparks.forEach((s, i) => {
      [0.3, 2.6, 4.3].forEach((t, k) => {
        const at = t + i * 0.12 + k * 0.05;
        tl.fromTo(s, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'back.out(2)', immediateRender: false }, at).to(
          s,
          { opacity: 0, scale: 0.3, duration: 0.35, ease: 'power1.in' },
          at + 0.22,
        );
      });
    });
    tl.to(glow, { opacity: 0.85, scale: 1.08, duration: 1.5, ease: 'sine.inOut' }, 0)
      .to(glow, { opacity: 0.35, scale: 1, duration: 1.5, ease: 'sine.inOut' }, 1.5)
      .to(glow, { opacity: 0.85, scale: 1.08, duration: 1.5, ease: 'sine.inOut' }, 3)
      .to(glow, { opacity: 0.35, scale: 1, duration: 1.5, ease: 'sine.inOut' }, 4.5)
      .fromTo(pill, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.7)', immediateRender: false }, 1.2)
      .to(pill, { opacity: 0, scale: 0.9, duration: 0.4, ease: 'power1.in' }, 4.3)
      .to({}, { duration: 0.01 }, 5.99);

    let onScreen = true;
    const all = [tl, breathe, ...drifts];
    const sync = () => {
      const run = onScreen && !document.hidden;
      all.forEach((a) => (run ? a.play() : a.pause()));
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

    // Gentle scrub parallax, no pin.
    const par = gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 },
      defaults: { ease: 'none' },
    });
    par.to(scene, { y: -30 }, 0);
    decorWrap.forEach((el) => par.to(el, { y: -26 * (Number(el.dataset.depth) || 1) }, 0));

    return () => {
      document.removeEventListener('visibilitychange', sync);
      vis.kill();
      par.scrollTrigger?.kill();
      par.kill();
      all.forEach((a) => a.kill());
      gsap.set([scene, photo, glow, pill, ...sparks, ...decorWrap, ...decorDrift], { clearProps: 'all' });
    };
  });
}
