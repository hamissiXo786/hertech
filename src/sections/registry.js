import render_nav from './nav/template.js';
import render_hero from './hero/template.js';
import render_stats from './stats/template.js';
import render_brands from './brands/template.js';
import render_bench from './bench/template.js';
import render_services from './services/template.js';
import render_damage from './damage/template.js';
import render_why from './why/template.js';
import render_reviews from './reviews/template.js';
import render_accessories from './accessories/template.js';
import render_care from './care/template.js';
import render_book from './book/template.js';
import render_visit from './visit/template.js';
import render_footer from './footer/template.js';
import render_mobilebar from './mobilebar/template.js';

export const sections = [
  { name: 'nav', render: render_nav },
  { name: 'hero', render: render_hero },
  { name: 'stats', render: render_stats },
  { name: 'brands', render: render_brands },
  { name: 'bench', render: render_bench },
  { name: 'services', render: render_services },
  { name: 'damage', render: render_damage },
  { name: 'why', render: render_why },
  { name: 'reviews', render: render_reviews },
  { name: 'accessories', render: render_accessories },
  { name: 'care', render: render_care },
  { name: 'book', render: render_book },
  { name: 'visit', render: render_visit },
  { name: 'footer', render: render_footer },
  { name: 'mobilebar', render: render_mobilebar },
];
