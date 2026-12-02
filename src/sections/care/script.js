export function init() {
  const root = document.getElementById('care');
  if (!root) return;
  root.setAttribute('data-js', '');
  const items = [...root.querySelectorAll('.care__item')];
  const set = (item, open) => {
    item.classList.toggle('is-open', open);
    item.querySelector('.care__btn').setAttribute('aria-expanded', String(open));
  };
  items.forEach((item) => {
    item.querySelector('.care__btn').addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((o) => o !== item && set(o, false));
      set(item, willOpen);
    });
  });
}
