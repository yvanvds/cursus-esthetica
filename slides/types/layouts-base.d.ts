/**
 * Attributes that layouts-base itself reads from the DOM, declared for
 * `npm run check:vue` (strictTemplates rejects an undeclared attribute binding,
 * even a `data-*` one). The build never sees this file.
 *
 * `data-magnify-source="i"` marks the element in a slide where image i of a
 * `magnify` layout stands in the overview; `parts/MagnifyLayer.vue` measures it
 * as the start and end point of the zoom (#170).
 *
 * Also the one compile-time constant layouts-base defines for itself,
 * `__LAYOUTS_BASE_DECK_ID__` (see the `declare global` below).
 */
import 'vue';

declare module 'vue' {
  interface HTMLAttributes {
    'data-magnify-source'?: number | string;
  }
}

declare global {
  /**
   * The deck's folder name under `slides/` (its theme-id), replaced at build
   * time by `define` in `theme/layouts-base/vite.config.ts`. Read through
   * `deckId()` in `theme/layouts-base/utils.ts`, which guards for a build
   * where it is missing (#179).
   */
  const __LAYOUTS_BASE_DECK_ID__: string | undefined;
}
