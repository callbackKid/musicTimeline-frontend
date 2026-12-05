import fsd from '@feature-sliced/steiger-plugin';
import { defineConfig } from 'steiger';

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Single-page app: slices in features/widgets are structured for upcoming pages.
    rules: {
      'fsd/insignificant-slice': 'off',
    },
  },
]);
