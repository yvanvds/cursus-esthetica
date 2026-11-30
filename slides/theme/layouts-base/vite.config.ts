import { basename } from 'node:path';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

/**
 * Vite-config van het addon zelf. Slidev laadt naast de `vite.config.ts` van
 * het deck ook die van elk thema en addon (`options.roots`), in dev én in de
 * build. Wat hier staat, geldt dus voor elk deck met `layouts-base` in zijn
 * `addons:` — precies de decks die de layouts hieronder kunnen gebruiken.
 *
 * `__LAYOUTS_BASE_DECK_ID__` is de mapnaam van het deck onder `slides/`, en
 * dus de theme-id (`slides/<theme-id>/slides.md`). Slidev zet de Vite-`root`
 * op die map, in `slidev` en in `slidev build`; `BASE_URL` kan dat niet
 * vervangen, want die is `/` in dev en `/cursus-esthetica/slides/<id>/` in de
 * build. `layout: stemming` bewaart zijn links per deck onder die id (#179).
 */
function deckIdPlugin(): Plugin {
  return {
    name: 'layouts-base:deck-id',
    config(config) {
      const root = config.root ?? process.cwd();
      return { define: { __LAYOUTS_BASE_DECK_ID__: JSON.stringify(basename(root)) } };
    },
  };
}

export default defineConfig({
  plugins: [deckIdPlugin()],
});
