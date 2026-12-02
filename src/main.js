import './styles/tokens.css';
import './styles/base.css';
import './sections/nav/style.css';
import './sections/hero/style.css';
import './sections/stats/style.css';
import './sections/brands/style.css';
import './sections/bench/style.css';
import './sections/services/style.css';
import './sections/damage/style.css';
import './sections/why/style.css';
import './sections/reviews/style.css';
import './sections/accessories/style.css';
import './sections/care/style.css';
import './sections/book/style.css';
import './sections/visit/style.css';
import './sections/footer/style.css';
import './sections/mobilebar/style.css';
import { init as init_nav } from './sections/nav/script.js';
import { init as init_hero } from './sections/hero/script.js';
import { init as init_stats } from './sections/stats/script.js';
import { init as init_brands } from './sections/brands/script.js';
import { init as init_bench } from './sections/bench/script.js';
import { init as init_services } from './sections/services/script.js';
import { init as init_damage } from './sections/damage/script.js';
import { init as init_why } from './sections/why/script.js';
import { init as init_reviews } from './sections/reviews/script.js';
import { init as init_accessories } from './sections/accessories/script.js';
import { init as init_care } from './sections/care/script.js';
import { init as init_book } from './sections/book/script.js';
import { init as init_visit } from './sections/visit/script.js';
import { init as init_footer } from './sections/footer/script.js';
import { init as init_mobilebar } from './sections/mobilebar/script.js';
import { initReveal } from './lib/motion.js';

const inits = [
  init_nav,
  init_hero,
  init_stats,
  init_brands,
  init_bench,
  init_services,
  init_damage,
  init_why,
  init_reviews,
  init_accessories,
  init_care,
  init_book,
  init_visit,
  init_footer,
  init_mobilebar,
];

function start() {
  // One broken section must never leave .reveal content hidden.
  inits.forEach((init) => {
    try {
      init();
    } catch (err) {
      console.error(err);
    }
  });
  try {
    initReveal();
    document.documentElement.classList.add('reveal-ready');
  } catch (err) {
    console.error(err);
    document.documentElement.classList.remove('js');
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
