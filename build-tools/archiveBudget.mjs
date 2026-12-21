import { gzipSync } from 'node:zlib';

import { build } from 'vite';

// Gzip bytes for a cold visit, including the app shell and shared imports.
const ARCHIVES = [
  { name: 'Academic', source: '/academic-music/index.ts', script: 355_000, css: 9_000 },
  { name: 'Japan', source: '/timeline/ui/JapaneseJazzSection.tsx', script: 280_000, css: 11_000 },
  { name: 'America', source: '/timeline/ui/AmericanJazzSection.tsx', script: 235_000, css: 7_000 },
  { name: 'World', source: '/timeline/ui/WorldJazzSection.tsx', script: 215_000, css: 6_000 },
];

const result = await build({ logLevel: 'silent', build: { write: false } });
const files = (Array.isArray(result) ? result : [result]).flatMap((bundle) => bundle.output);
const byName = new Map(files.map((file) => [file.fileName, file]));
const entry = files.find((file) => file.type === 'chunk' && file.isEntry);
if (entry === undefined) {
  throw new Error('Missing app entry');
}

const measureArchive = (source) => {
  const section = files.find(
    (file) => file.type === 'chunk' && file.isDynamicEntry && file.facadeModuleId?.endsWith(source)
  );
  if (section === undefined) {
    throw new Error(`Missing lazy archive entry for ${source}`);
  }

  const sizes = { script: 0, css: 0 };
  // Follow static imports only. Each response is compressed separately and fetched once.
  const requests = new Set([entry.fileName, section.fileName]);
  for (const name of requests) {
    const file = byName.get(name);
    if (file === undefined) {
      throw new Error(`Missing build output for ${name}`);
    }
    if (file.type === 'chunk') {
      sizes.script += gzipSync(file.code).length;
      for (const dependency of file.imports) {
        requests.add(dependency);
      }
      for (const stylesheet of file.viteMetadata.importedCss) {
        requests.add(stylesheet);
      }
    } else if (name.endsWith('.css')) {
      sizes.css += gzipSync(file.source).length;
    }
  }
  if (sizes.css === 0) {
    throw new Error(`Missing styles for ${source}`);
  }
  return sizes;
};

for (const archive of ARCHIVES) {
  const { script, css } = measureArchive(archive.source);
  process.stdout.write(
    `${archive.name} gzip bytes | JS ${script}/${archive.script} | CSS ${css}/${archive.css}\n`
  );
  if (script > archive.script || css > archive.css) {
    process.exitCode = 1;
  }
}
