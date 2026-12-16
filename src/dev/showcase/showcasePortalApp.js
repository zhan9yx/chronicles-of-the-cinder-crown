/**
 * @file src/dev/showcase/showcasePortalApp.js
 * Lightweight dynamic curator script for preview-portal.html (GitHub Pages root).
 * Reads real counts from pack manifest, world registry, quest stories, and world
 * bible without loading heavy 3D asset packs or open-world runtime bundles.
 */

import packManifest from '../../content/packs/manifest.json';
import { worldRegistry } from '../../content/world_registry/index.js';
import { initShowcaseHeader, formatCacheClearSummary } from './ShowcaseNav.js';
import { getShowcaseCacheManager } from './ShowcaseCacheManager.js';
import { AnnotationDock } from './AnnotationDock.js';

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

function collectPortalMetrics() {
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
    storyCount: stories.length,
    storySectionTotal: stories.reduce((sum, item) => sum + item.sections, 0),
    latestStoryTitle: stories[0]?.title || '',
    codexCount: allCards.length,
    assetBoundCount,
    worldBibleCount: bibleVolumes.length,
  };
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRecentStrip(cache) {
  const host = document.getElementById('portal-recent-section');
  const listEl = document.getElementById('portal-recent-list');
  if (!host || !listEl) return;

  const recent = cache.getRecentAssets();
  if (!recent.length) {
    host.hidden = true;
    listEl.innerHTML = '';
    return;
  }

  host.hidden = false;
  listEl.innerHTML = recent
    .slice(0, 6)
    .map((item) => {
      const packPart = item.packId ? `&pack=${encodeURIComponent(item.packId)}` : '';
      const href = `./asset-viewer.html?asset=${encodeURIComponent(item.id)}${packPart}&spin=0`;
      return `<a class="recent-link" href="${href}">${escapeHtml(item.name)}</a>`;
    })
    .join('');
}

function bootPortal() {
  const cache = getShowcaseCacheManager();
  initShowcaseHeader();

  const metrics = collectPortalMetrics();
  const cachedCatalog = cache.getCatalogSummary();

  const galleryMetaEl = document.getElementById('wing-gallery-meta');
  if (galleryMetaEl) {
    const entryPart =
      cachedCatalog?.entryCount > 0
        ? ` · ${cachedCatalog.entryCount.toLocaleString()} 件展品`
        : '';
    galleryMetaEl.textContent = `${metrics.packCount} 个素材包 · ${metrics.domainCount} 类工艺域${entryPart}`;
  }

  const storiesMetaEl = document.getElementById('wing-stories-meta');
  if (storiesMetaEl) {
    const titlePart = metrics.latestStoryTitle ? ` · ${metrics.latestStoryTitle}` : '';
    storiesMetaEl.textContent = `${metrics.storyCount} 篇原始初稿 · ${metrics.storySectionTotal} 节正文${titlePart}`;
  }

  const codexMetaEl = document.getElementById('wing-codex-meta');
  if (codexMetaEl) {
    codexMetaEl.textContent = `${metrics.codexCount} 条五层词条 · ${metrics.assetBoundCount} 件关联模型 · ${metrics.worldBibleCount} 篇世界志`;
  }

  renderRecentStrip(cache);

  const footerClearBtn = document.getElementById('portal-footer-clear-cache');
  const footerFeedback = document.getElementById('portal-footer-cache-note');
  if (footerClearBtn) {
    footerClearBtn.addEventListener('click', async () => {
      footerClearBtn.disabled = true;
      try {
        const result = await cache.clearAll();
        if (footerFeedback) {
          footerFeedback.textContent = formatCacheClearSummary(result);
        }
        renderRecentStrip(cache);
      } finally {
        footerClearBtn.disabled = false;
      }
    });
  }

  window.addEventListener('showcase-cache-cleared', () => {
    renderRecentStrip(cache);
  });

  new AnnotationDock({
    mode: 'portal',
    getTargetContext: () => ({
      targetType: 'page',
      targetId: 'preview-portal',
      targetName: '展馆首页',
      packId: 'showcase',
      category: '展馆门户',
      context: {
        url: './preview-portal.html',
        page: 'preview-portal',
        tab: '',
      },
    }),
  }).mount();
}

if (typeof document !== 'undefined') {
  bootPortal();
}
