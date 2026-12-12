import { migrateCustomLinkKeys } from '@/shared/lib/customLinks';

import type { Artist } from '../model/types';

export const migrateJazzCustomLinks = (artists: readonly Artist[]): void => {
  const aliases = new Map<string, string>();
  for (const artist of artists) {
    for (const { id, legacyKey } of artist.albums) {
      if (legacyKey !== undefined) {
        aliases.set(`jazz:${legacyKey}`, `jazz:${id}`);
      }
    }
  }
  migrateCustomLinkKeys(aliases);
};
