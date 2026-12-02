import { esc } from './lib/html.js';

const TITLE = 'HerTech | Cellphone Repairs — a division of iDigital Domain';
const DESCRIPTION =
  'Android and iPhone repairs by HerTech, a division of iDigital Domain. Cracked screens, batteries, water damage and more, with a repair warranty.';

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#3B0A6B"/><text x="32" y="46" font-family="Georgia,serif" font-size="40" font-style="italic" font-weight="700" fill="#fff" text-anchor="middle">H</text></svg>`;

export function renderHead(site) {
  const a = site.address;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MobilePhoneStore',
    name: site.name,
    description: DESCRIPTION,
    parentOrganization: { '@type': 'Organization', name: site.parent },
    telephone: site.phoneTel,
    address: {
      '@type': 'PostalAddress',
      streetAddress: a.street,
      addressLocality: a.city,
      postalCode: a.postcode,
      addressCountry: a.country,
    },
  };
  const fonts =
    'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@1,9..144,400..700&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@400..800&display=swap';

  return [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${esc(TITLE)}</title>`,
    `<meta name="description" content="${esc(DESCRIPTION)}">`,
    site.launch.noindex
      ? '<!-- Remove on launch day -->\n    <meta name="robots" content="noindex, nofollow">'
      : '',
    '<meta name="theme-color" content="#0B0710">',
    `<meta property="og:title" content="${esc(TITLE)}">`,
    `<meta property="og:description" content="${esc(DESCRIPTION)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:image" content="/img/og-1280.jpg">',
    `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(favicon)}">`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
    '<link rel="preconnect" href="https://fonts.googleapis.com">',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
    `<link rel="stylesheet" href="${fonts}">`,
  ]
    .filter(Boolean)
    .join('\n    ');
}
