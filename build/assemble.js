import { site } from '../src/config.js';
import { renderHead } from '../src/head.js';
import { sections } from '../src/sections/registry.js';

export function assemble() {
  return {
    name: 'hertech-assemble',
    transformIndexHtml: {
      order: 'pre',
      handler(source) {
        return source
          .replace('<!-- head -->', () => renderHead(site))
          .replace(/<!-- section:([\w-]+) -->/g, (_, name) => {
            const section = sections.find((s) => s.name === name);
            if (!section) throw new Error(`Unknown section: ${name}`);
            return section.render(site);
          });
      },
    },
  };
}
