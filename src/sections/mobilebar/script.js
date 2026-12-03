// The Call / Book bar stays hidden on first view and slides in after the
// visitor's first scroll, then stays. Without JS the CSS shows it straight away.
const THRESHOLD = 24; // px scrolled before the bar appears

export function init() {
  const bar = document.querySelector('.mobilebar');
  if (!bar) return;
  const show = () => {
    bar.classList.add('is-shown');
    window.removeEventListener('scroll', onScroll);
  };
  const onScroll = () => {
    if (window.scrollY > THRESHOLD) show();
  };
  if (window.scrollY > THRESHOLD) show();
  else window.addEventListener('scroll', onScroll, { passive: true });
}
