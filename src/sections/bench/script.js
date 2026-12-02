import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/motion.js';

const TOTAL_HOURS = 3;
const DURATION = 6.5; // seconds for the full 0h to 3h run

export function init() {
  const root = document.querySelector('#process .bench');
  if (!root) return;
  const playhead = root.querySelector('.bench__playhead');
  const timer = root.querySelector('.bench__timer');
  const btn = root.querySelector('.bench__toggle');
  const stages = [...root.querySelectorAll('.bench__stage')];
  const marks = [...root.querySelectorAll('.bench__mark')];
  const starts = stages.map((s) => Number(s.dataset.start));

  let lastMin = -1;
  let lastReached = -1;
  function render(p) {
    // Playhead is as wide as the track, so a % translate maps 0..1 onto the axis.
    playhead.style.transform = `translate3d(${(p * 100).toFixed(3)}%,0,0)`;
    const mins = Math.round(p * TOTAL_HOURS * 60);
    if (mins !== lastMin) {
      lastMin = mins;
      timer.textContent = `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;
    }
    const hours = p * TOTAL_HOURS;
    let reached = -1;
    starts.forEach((s, i) => { if (hours >= s - 1e-6) reached = i; });
    if (reached !== lastReached) {
      lastReached = reached;
      stages.forEach((el, i) => el.classList.toggle('is-reached', i <= reached));
      marks.forEach((el, i) => el.classList.toggle('is-reached', i <= reached));
    }
  }

  function setPlaying(on) {
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Pause repair timeline' : 'Play repair timeline');
  }

  if (prefersReducedMotion()) {
    stages.forEach((el) => el.classList.add('is-reached'));
    marks.forEach((el) => el.classList.add('is-reached'));
    render(1);
    root.classList.add('is-done');
    btn.hidden = true;
    return;
  }

  root.classList.add('is-armed');
  const state = { p: 0 };
  const tween = gsap.to(state, {
    p: 1,
    duration: DURATION,
    ease: 'none',
    paused: true,
    onUpdate: () => render(state.p),
    onComplete: () => {
      render(1);
      root.classList.add('is-done');
      setPlaying(false);
    },
  });
  render(0);

  function play() {
    if (tween.progress() >= 1) {
      root.classList.remove('is-done');
      tween.restart();
    } else {
      tween.play();
    }
    setPlaying(true);
  }

  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') {
      tween.pause();
      setPlaying(false);
    } else {
      play();
    }
  });

  ScrollTrigger.create({
    trigger: root.querySelector('.bench__panel'),
    start: 'top 75%',
    once: true,
    onEnter: play,
  });
}
