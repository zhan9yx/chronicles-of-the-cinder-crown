/**
 * @file src/dev/showcase/showcasePortalDevFallback.js
 * Development-only metrics fallback for `preview-portal.html` when served via
 * `vite.config.js` without `showcaseIndexesPlugin()`. Dead-code-eliminated from
 * production `build:pages` bundles via `import.meta.env?.DEV`.
 */

import packManifest from '../../content/packs/manifest.json';
import { worldRegistry } from '../../content/world_registry/index.js';

const storyRawModules = import.meta.glob('../../../docs/quest_stories/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const worldBibleModules = import.meta.glob('../../../docs/world_bible/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const WORLD_BIBLE_EXCLUDED = new Set(['INDEX.md', 'REGISTRY_AND_SESSION3.md']);

function extractMarkdownTitle(raw, fallback) {
  const match = String(raw || '').match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function countMarkdownSections(raw) {
  return (String(raw || '').match(/^##\s+/gm) || []).length;
}

export function collectLivePortalMetrics() {
  const enabledPacks = (packManifest?.packs || []).filter((p) => p.enabled !== false);
  const domains = new Set(enabledPacks.map((p) => p.domain).filter(Boolean));

  const stories = Object.entries(storyRawModules).map(([pathKey, raw]) => {
    const cleanName = pathKey.split('/').pop()?.replace(/\.md$/i, '') || '未命名故事';
    return {
      pathKey,
      title: extractMarkdownTitle(raw, cleanName),
      sections: countMarkdownSections(raw),
    };
  });

  const bibleVolumes = Object.keys(worldBibleModules).filter((pathKey) => {
    const base = pathKey.split('/').pop() || '';
    return !WORLD_BIBLE_EXCLUDED.has(base);
  });

  const allCards = worldRegistry.all();
  const assetBoundCount = allCards.filter((card) => Array.isArray(card.asset) && card.asset.length === 2).length;

  return {
    packCount: enabledPacks.length,
    domainCount: domains.size,
    entryCount: 0,
    storyCount: stories.length,
    storySectionTotal: stories.reduce((sum, item) => sum + item.sections, 0),
    latestStoryTitle: stories[0]?.title || '',
    codexCount: allCards.length,
    assetBoundCount,
    worldBibleCount: bibleVolumes.length,
  };
}
