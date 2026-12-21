import { worldJazzScenes } from '@/entities/world-jazz-scenes';

const normalizeSearch = (value: string): string =>
  value.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase().trim();

export const filterWorldJazz = (country: string, search: string) => {
  const query = normalizeSearch(search);
  return worldJazzScenes
    .filter((scene) => country.length === 0 || scene.country === country)
    .map((scene) => {
      if (query.length === 0 || normalizeSearch(scene.country).includes(query)) {
        return scene;
      }
      const artists = scene.artists.filter((artist) =>
        [
          artist.name,
          artist.credit ?? '',
          ...artist.recordings.map((recording) => recording.title),
        ].some((value) => normalizeSearch(value).includes(query))
      );
      return { country: scene.country, artists };
    })
    .filter((scene) => scene.artists.length > 0);
};
