// Inline Lucide icons. Only the names below are bundled; add to the list to use more.
const raw = import.meta.glob(
  '/node_modules/lucide-static/icons/{smartphone,layers,battery-charging,plug-zap,droplets,camera,mic,settings,shield-check,gem,stethoscope,heart-handshake,shield,battery-full,cable,plug,headphones,earbuds,package-search,sparkles,star,phone,message-circle,map-pin,menu,x,chevron-down,chevron-right,chevron-up,arrow-right,arrow-up-right,arrow-down,clock,check,badge-check,wrench,zap,clipboard-check,package,heart,send,calendar,navigation,mail,plus,minus,user,quote,circle-check,info}.svg',
  { query: '?raw', import: 'default', eager: true },
);

const icons = Object.fromEntries(
  Object.entries(raw).map(([path, svg]) => [path.split('/').pop().replace('.svg', ''), svg]),
);

export function icon(name, { size = 24, className = '' } = {}) {
  const svg = icons[name];
  if (!svg) throw new Error(`Unknown icon: ${name}`);
  const cls = `lucide lucide-${name}${className ? ` ${className}` : ''}`;
  return svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg[\s\S]*?>/, (open) =>
      open
        .replace(/\sclass="[^"]*"/, '')
        .replace(/\swidth="[^"]*"/, '')
        .replace(/\sheight="[^"]*"/, '')
        .replace('<svg', `<svg class="${cls}" width="${size}" height="${size}" aria-hidden="true" focusable="false"`),
    )
    .trim();
}
