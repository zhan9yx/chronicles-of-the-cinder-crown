/**
 * @file src/dev/worldChronicleApp.js
 * Story Drafts & World Codex Chronicle application (world-chronicle.html).
 * - #stories: Loads build-time story index immediately and fetches/parses each
 *   `.md` + `.world.json` draft strictly on demand via lazy Vite globs.
 * - #codex:   Lazily imports the 5-tier world registry only when the user opens
 *   the codex tab or jumps to a referenced card, with incremental card toggling
 *   and `content-visibility: auto` rows.
 * - #world:   Loads build-time world-bible index immediately and fetches/parses
 *   each markdown volume strictly on demand.
 */

import { initShowcaseHeader } from './showcase/ShowcaseNav.js';
import { getShowcaseCacheManager } from './showcase/ShowcaseCacheManager.js';
import { AnnotationDock } from './showcase/AnnotationDock.js';

const storyRawLoaders = import.meta.glob('../../docs/quest_stories/**/*.md', {
  query: '?raw',
  import: 'default',
});

const storyWorldLoaders = import.meta.glob('../../docs/quest_stories/**/*.world.json', {
  import: 'default',
});

const worldBibleRawLoaders = import.meta.glob('../../docs/world_bible/**/*.md', {
  query: '?raw',
  import: 'default',
});

const APPENDIX_FILES = new Set(['INDEX.md', 'REGISTRY_AND_SESSION3.md']);

const LAYER_META = Object.freeze([
  { id: 'all', label: '全部词条', layers: ['common', 'terrain', 'species', 'materials', 'supplies', 'places', 'quests'] },
  { id: '00_foundation', label: '共通常识', layers: ['common'] },
  { id: '10_habitats', label: '地貌栖地', layers: ['terrain'] },
  { id: '20_ecology', label: '通用生物', layers: ['species'] },
  { id: '30_goods', label: '材料与常备物', layers: ['materials', 'supplies'] },
  { id: '40_local', label: '地方参考', layers: ['places', 'quests'] },
]);

const KIND_LABELS_ZH = Object.freeze({
  rule: '规则常识',
  group: '组织势力',
  role: '行当身份',
  place: '地点场所',
  habitat: '地貌栖地',
  creature: '生态生物',
  material: '原料素材',
  item: '常备物品',
  prop: '场景器物',
});

const SOURCE_VIA_ZH = Object.freeze({
  drop: '生物掉落',
  gather: '野外采集',
  craft: '加工制作',
  trade: '市集交易',
  issue: '机构签发',
  scene: '场景拾取',
  reward: '委托报酬',
});

const SCALE_LABELS_ZH = Object.freeze({
  micro: '微型故事',
  short: '短篇故事',
  medium: '中篇故事',
  long: '长篇故事',
});

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugifyHeading(text, index) {
  const clean = String(text || '')
    .trim()
    .replace(/[^\u4e00-\u9fffA-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean ? `sec-${index}-${clean}` : `sec-${index}`;
}

function extractMarkdownTitle(raw, fallback) {
  const match = String(raw || '').match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function bibleOrderWeight(doc) {
  if (doc.baseName === '00_CORE_WORLD_LORE.md') return 0;
  const m = doc.baseName.match(/^(\d+)_/);
  if (m) return Number(m[1]) + (doc.isRegion ? 1 : 20);
  return doc.isAppendix ? 100 : 50;
}

function renderInlineMarkdown(raw, resolveDocLink = null) {
  let html = escapeHtml(raw);

  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
    const cleanHref = String(href || '').trim();
    if (resolveDocLink && cleanHref.endsWith('.md')) {
      const targetId = resolveDocLink(cleanHref);
      if (targetId) {
        return `<button class="md-doc-link" type="button" data-open-bible="${escapeHtml(targetId)}">${label}</button>`;
      }
    }
    if (/^https?:\/\//i.test(cleanHref)) {
      return `<a class="md-ext-link" href="${escapeHtml(cleanHref)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    }
    return `<span class="md-inline-ref">${label}</span>`;
  });

  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/`([^`]+)`/g, '<span class="md-code">$1</span>');
  return html;
}

function parseMarkdownDocument(raw, options = {}) {
  const { resolveDocLink = null, stripTopH1 = false } = options;
  const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  const headings = [];
  let title = '';
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      blocks.push('<hr class="md-hr" />');
      i += 1;
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      const text = hMatch[2].trim();
      if (level === 1 && !title) {
        title = text;
        if (stripTopH1) {
          i += 1;
          continue;
        }
      }
      const id = slugifyHeading(text, headings.length + 1);
      if (level === 2 || level === 3) {
        headings.push({ id, level, text });
      }
      const tag = level === 1 ? 'h2' : level === 2 ? 'h3' : 'h4';
      blocks.push(`<${tag} id="${id}" class="md-h md-h--${level}">${renderInlineMarkdown(text, resolveDocLink)}</${tag}>`);
      i += 1;
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|\s*[-:]+/.test(lines[i + 1].trim())) {
      const parseCells = (row) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseCells(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseCells(lines[i]));
        i += 1;
      }
      const headHtml = headers.map((cell) => `<th>${renderInlineMarkdown(cell, resolveDocLink)}</th>`).join('');
      const bodyHtml = rows
        .map(
          (cells) =>
            `<tr>${cells.map((cell) => `<td>${renderInlineMarkdown(cell, resolveDocLink)}</td>`).join('')}</tr>`
        )
        .join('');
      blocks.push(
        `<div class="md-table-wrap"><table class="md-table"><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const content = lines[i].replace(/^\s*[-*]\s+/, '').trim();
        items.push(`<li>${renderInlineMarkdown(content, resolveDocLink)}</li>`);
        i += 1;
      }
      blocks.push(`<ul class="md-list">${items.join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const content = lines[i].replace(/^\s*\d+\.\s+/, '').trim();
        items.push(`<li>${renderInlineMarkdown(content, resolveDocLink)}</li>`);
        i += 1;
      }
      blocks.push(`<ol class="md-list md-list--ordered">${items.join('')}</ol>`);
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(`<blockquote class="md-quote">${renderInlineMarkdown(quoteLines.join(' '), resolveDocLink)}</blockquote>`);
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('|') &&
      !lines[i].trim().startsWith('>')
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(`<p class="md-p">${renderInlineMarkdown(paraLines.join(''), resolveDocLink)}</p>`);
  }

  return {
    title,
    headings,
    html: blocks.join('\n'),
  };
}

function buildCodexIndex(worldLayers, worldRegistry) {
  const layerGroupByLayerName = {};
  const layerCounts = { all: 0 };
  for (const meta of LAYER_META) {
    layerCounts[meta.id] = 0;
    if (meta.id === 'all') continue;
    for (const layerName of meta.layers) {
      layerGroupByLayerName[layerName] = meta;
    }
  }

  const cards = [];
  const cardById = new Map();
  const reverseRefs = new Map();

  const addReverseRef = (targetId, sourceCard) => {
    if (!targetId || targetId === sourceCard.id) return;
    let bucket = reverseRefs.get(targetId);
    if (!bucket) {
      bucket = new Map();
      reverseRefs.set(targetId, bucket);
    }
    bucket.set(sourceCard.id, sourceCard);
  };

  for (const [layerName, rows] of Object.entries(worldLayers)) {
    const groupMeta = layerGroupByLayerName[layerName] || LAYER_META[1];
    for (const raw of rows) {
      const liveCard = worldRegistry.get(raw.id) || raw;
      const entry = {
        ...liveCard,
        layerName,
        layerGroupId: groupMeta.id,
        layerGroupLabel: groupMeta.label,
        kindLabel: KIND_LABELS_ZH[liveCard.kind] || liveCard.kind,
        hasAsset: Array.isArray(liveCard.asset) && liveCard.asset.length === 2,
        hasSources: Array.isArray(liveCard.sources) && liveCard.sources.length > 0,
        searchText: [
          liveCard.nameZh,
          ...(liveCard.aliases || []),
          liveCard.summaryZh,
          liveCard.id,
          KIND_LABELS_ZH[liveCard.kind] || '',
          groupMeta.label,
        ]
          .join(' ')
          .toLowerCase(),
      };
      cards.push(entry);
      cardById.set(entry.id, entry);
      layerCounts.all += 1;
      layerCounts[groupMeta.id] = (layerCounts[groupMeta.id] || 0) + 1;
    }
  }

  for (const card of cards) {
    for (const dep of card.requires || []) addReverseRef(dep, card);
    for (const hab of card.habitats || []) addReverseRef(hab, card);
    for (const src of card.sources || []) {
      for (const ref of src.from || []) {
        if (cardById.has(ref)) addReverseRef(ref, card);
      }
      if (src.where && cardById.has(src.where)) addReverseRef(src.where, card);
      if (src.event && cardById.has(src.event)) addReverseRef(src.event, card);
      for (const cond of src.conditions || []) {
        if (cardById.has(cond)) addReverseRef(cond, card);
      }
    }
  }

  return { cards, cardById, reverseRefs, layerCounts, registry: worldRegistry };
}

async function readPrebuiltChronicleIndex(cache) {
  if (typeof document === 'undefined') return null;
  const inlineEl = document.getElementById('cc-chronicle-index');
  if (inlineEl && inlineEl.textContent) {
    try {
      const parsed = JSON.parse(inlineEl.textContent);
      if (parsed && Array.isArray(parsed.stories) && Array.isArray(parsed.bibleDocs)) {
        return parsed;
      }
    } catch {
      // Fall through to meta URL or dev scan.
    }
  }

  const metaUrl = document.querySelector('meta[name="cc-chronicle-index"]')?.getAttribute('content');
  if (metaUrl) {
    try {
      const resolvedUrl = new URL(metaUrl, window.location.href).href;
      if (cache && typeof cache.fetchCachedJson === 'function') {
        const parsed = await cache.fetchCachedJson(resolvedUrl, {
          prunePrefix: 'showcase-chronicle-index-',
        });
        if (parsed && Array.isArray(parsed.stories) && Array.isArray(parsed.bibleDocs)) {
          return parsed;
        }
      } else {
        const resp = await fetch(resolvedUrl);
        if (resp.ok) {
          const parsed = await resp.json();
          if (parsed && Array.isArray(parsed.stories) && Array.isArray(parsed.bibleDocs)) {
            return parsed;
          }
        }
      }
    } catch (err) {
      console.warn('[WorldChronicleApp] Failed to fetch chronicle index:', err);
    }
  }
  return null;
}

async function buildDevChronicleIndex() {
  const storyEntries = await Promise.all(
    Object.entries(storyRawLoaders).map(async ([pathKey, loadRaw]) => {
      const raw = await loadRaw();
      const rel = pathKey.replace(/^.*docs\/quest_stories\//, '');
      const segments = rel.split('/');
      const fileName = segments.pop() || rel;
      const regionGroup = segments.join(' / ') || '未分组';
      const baseName = fileName.replace(/\.md$/i, '');
      const id = rel.replace(/\.md$/i, '');
      const title = extractMarkdownTitle(raw, baseName);
      const charCount = String(raw || '').replace(/^#.*$/gm, '').replace(/\s+/g, '').length;
      return { id, rel, regionGroup, fileName, title, charCount, _raw: raw };
    })
  );
  storyEntries.sort((a, b) => a.id.localeCompare(b.id, 'zh-CN'));

  const bibleDocs = await Promise.all(
    Object.entries(worldBibleRawLoaders).map(async ([pathKey, loadRaw]) => {
      const raw = await loadRaw();
      const rel = pathKey.replace(/^.*docs\/world_bible\//, '');
      const baseName = rel.split('/').pop() || rel;
      const isAppendix = APPENDIX_FILES.has(baseName);
      const isRegion = rel.startsWith('regions/');
      const fullTitle = extractMarkdownTitle(raw, baseName.replace(/\.md$/i, ''));
      const title = fullTitle.replace(/^地区设定：/, '').replace(/^《烬冠之门》/, '');
      return { id: rel, rel, baseName, isAppendix, isRegion, title, fullTitle, _raw: raw };
    })
  );
  bibleDocs.sort((a, b) => bibleOrderWeight(a) - bibleOrderWeight(b) || a.rel.localeCompare(b.rel));

  const regMod = await import('../content/world_registry/index.js');
  return {
    stories: storyEntries,
    bibleDocs,
    codexCount: regMod.worldRegistry.all().length,
    regMod,
  };
}

class WorldChronicleApp {
  constructor() {
    this.cache = getShowcaseCacheManager();
    this.stories = [];
    this.storyById = new Map();
    this.bibleDocs = [];
    this.bibleById = new Map();
    this.bibleByBase = new Map();
    this.codexCount = 0;
    this.codex = null;
    this._codexPromise = null;

    const savedPrefs = this.cache.getFilterPrefs('chronicle', {}) || {};
    this.activeTab = 'stories';
    this.activeStoryId = null;
    this.activeBibleId = null;
    this.fontScale = ['standard', 'comfortable', 'large'].includes(savedPrefs.fontScale)
      ? savedPrefs.fontScale
      : 'comfortable';

    this.codexLayer = savedPrefs.codexLayer || 'all';
    this.codexFilterMode = savedPrefs.codexFilterMode || 'all';
    this.codexSearch = '';
    this._codexSearchTimer = null;
    this._codexComposing = false;
    this.expandedCardId = null;
    this._renderedCodexFilterKey = '';
    this._storyNavBuilt = false;
    this._bibleNavBuilt = false;
    this._codexLayerTabsBuilt = false;
    this._renderedStoryId = null;
    this._renderedBibleId = null;
    this._storyLoadToken = 0;
    this._bibleLoadToken = 0;
    this._scrollSaveTimer = null;
    this._scrollRafId = 0;
    this.annotationDock = null;

    initShowcaseHeader();
    this._bindEvents();
    this._applyFontScale();
    this._mountAnnotationDock();
    this._boot();
  }

  async _boot() {
    const prebuilt = await readPrebuiltChronicleIndex(this.cache);
    if (prebuilt) {
      this._hydrateDirectory(prebuilt.stories, prebuilt.bibleDocs, prebuilt.codexCount);
    } else {
      const devData = await buildDevChronicleIndex();
      if (devData.regMod) {
        this.codex = buildCodexIndex(devData.regMod.worldLayers, devData.regMod.worldRegistry);
      }
      this._hydrateDirectory(devData.stories, devData.bibleDocs, devData.codexCount);
    }

    this._syncCounts();
    await this._applyHashRoute(true);
    window.addEventListener('hashchange', () => {
      this._applyHashRoute(false);
    });
  }

  _hydrateDirectory(stories, bibleDocs, codexCount) {
    this.stories = stories.map((s) => ({
      ...s,
      headings: null,
      html: null,
      worldMeta: undefined,
    }));
    this.storyById = new Map(this.stories.map((s) => [s.id, s]));

    this.bibleDocs = bibleDocs.map((d) => ({
      ...d,
      headings: null,
      html: null,
    }));
    this.bibleById = new Map(this.bibleDocs.map((d) => [d.id, d]));
    this.bibleByBase = new Map(this.bibleDocs.map((d) => [d.baseName, d]));

    this.codexCount = Number(codexCount) || this.codex?.cards?.length || 0;
    this.activeStoryId = this.stories[0]?.id || null;
    this.activeBibleId = this.bibleDocs.find((d) => !d.isAppendix)?.id || this.bibleDocs[0]?.id || null;
  }

  async _ensureCodexLoaded() {
    if (this.codex) return this.codex;
    if (!this._codexPromise) {
      this._codexPromise = import('../content/world_registry/index.js').then((mod) => {
        this.codex = buildCodexIndex(mod.worldLayers, mod.worldRegistry);
        this.codexCount = this.codex.cards.length;
        this._syncCounts();
        return this.codex;
      });
    }
    return this._codexPromise;
  }

  async _ensureStoryLoaded(story) {
    if (!story) return null;
    if (story.html !== null) return story;
    if (story._loadPromise) return story._loadPromise;

    story._loadPromise = (async () => {
      const rawKey = `../../docs/quest_stories/${story.rel}`;
      const worldKey = `../../docs/quest_stories/${story.rel.replace(/\.md$/i, '.world.json')}`;
      const loadRaw = storyRawLoaders[rawKey];
      const loadWorld = storyWorldLoaders[worldKey];

      const [raw, worldMeta] = await Promise.all([
        story._raw !== undefined ? story._raw : loadRaw ? loadRaw() : '',
        loadWorld ? loadWorld().catch(() => null) : null,
      ]);

      const parsed = parseMarkdownDocument(raw, { stripTopH1: true });
      story.html = parsed.html;
      story.headings = parsed.headings;
      story.worldMeta = worldMeta || null;
      if (parsed.title) story.title = parsed.title;
      delete story._raw;
      return story;
    })().finally(() => {
      story._loadPromise = null;
    });

    return story._loadPromise;
  }

  _resolveBibleLink(href) {
    const clean = String(href || '').replace(/^\.\//, '');
    if (this.bibleById.has(clean)) return clean;
    const base = clean.split('/').pop() || '';
    if (this.bibleByBase.has(base)) return this.bibleByBase.get(base).rel;
    return null;
  }

  async _ensureBibleDocLoaded(doc) {
    if (!doc) return null;
    if (doc.html !== null) return doc;
    if (doc._loadPromise) return doc._loadPromise;

    doc._loadPromise = (async () => {
      const rawKey = `../../docs/world_bible/${doc.rel}`;
      const loadRaw = worldBibleRawLoaders[rawKey];
      const raw = doc._raw !== undefined ? doc._raw : loadRaw ? await loadRaw() : '';
      const parsed = parseMarkdownDocument(raw, {
        resolveDocLink: (href) => this._resolveBibleLink(href),
        stripTopH1: true,
      });
      doc.html = parsed.html;
      doc.headings = parsed.headings;
      if (parsed.title) {
        doc.fullTitle = parsed.title;
        doc.title = parsed.title.replace(/^地区设定：/, '').replace(/^《烬冠之门》/, '');
      }
      delete doc._raw;
      return doc;
    })().finally(() => {
      doc._loadPromise = null;
    });

    return doc._loadPromise;
  }

  _mountAnnotationDock() {
    if (typeof document === 'undefined' || this.annotationDock) return;
    this.annotationDock = new AnnotationDock({
      mode: 'chronicle',
      getTargetContext: () => this._getAnnotationContext(),
      onJumpToRecord: (rec) => {
        if (!rec) return false;
        if (rec.targetType === 'story' && this.storyById.has(rec.targetId)) {
          this.switchMainTab('stories', false);
          this.selectStory(rec.targetId, true);
          return true;
        }
        if (rec.targetType === 'world_card' && rec.targetId) {
          this.openCodexCard(rec.targetId);
          return true;
        }
        if (rec.targetType === 'lore' && this.bibleById.has(rec.targetId)) {
          this.switchMainTab('world', false);
          this.selectBibleDoc(rec.targetId, true);
          return true;
        }
        return false;
      },
    }).mount();
  }

  _getAnnotationContext() {
    if (this.activeTab === 'stories') {
      const story = this.storyById.get(this.activeStoryId) || this.stories[0];
      if (story) {
        return {
          targetType: 'story',
          targetId: story.id,
          targetName: story.title,
          packId: story.regionGroup,
          category: '故事初稿',
          context: {
            url: `./world-chronicle.html#stories/${encodeURIComponent(story.id)}`,
            page: 'world-chronicle',
            tab: 'stories',
          },
        };
      }
    }

    if (this.activeTab === 'codex') {
      const card = this.expandedCardId && this.codex ? this.codex.cardById.get(this.expandedCardId) : null;
      if (card) {
        return {
          targetType: 'world_card',
          targetId: card.id,
          targetName: card.nameZh,
          packId: card.layerGroupLabel,
          category: card.kindLabel,
          context: {
            url: `./world-chronicle.html#codex/${encodeURIComponent(card.id)}`,
            page: 'world-chronicle',
            tab: 'codex',
          },
        };
      }
      const layerMeta = LAYER_META.find((m) => m.id === this.codexLayer) || LAYER_META[0];
      return {
        targetType: 'world_card',
        targetId: `codex:${layerMeta.id}`,
        targetName: `世界词条库 (${layerMeta.label})`,
        packId: layerMeta.label,
        category: '世界词条',
        context: {
          url: './world-chronicle.html#codex',
          page: 'world-chronicle',
          tab: 'codex',
        },
      };
    }

    const doc = this.bibleById.get(this.activeBibleId) || this.bibleDocs[0];
    if (doc) {
      return {
        targetType: 'lore',
        targetId: doc.id,
        targetName: doc.title,
        packId: doc.isAppendix ? '编撰附录' : doc.isRegion ? '地区志' : '核心世界观',
        category: '世界观文档',
        context: {
          url: `./world-chronicle.html#world/${encodeURIComponent(doc.id)}`,
          page: 'world-chronicle',
          tab: 'world',
        },
      };
    }

    return {
      targetType: 'page',
      targetId: 'world-chronicle',
      targetName: '故事与世界典藏',
      packId: 'chronicle',
      category: '展馆页面',
      context: {
        url: './world-chronicle.html',
        page: 'world-chronicle',
        tab: this.activeTab,
      },
    };
  }

  _syncCounts() {
    const storyCountEl = document.getElementById('tab-count-stories');
    const codexCountEl = document.getElementById('tab-count-codex');
    const worldCountEl = document.getElementById('tab-count-world');

    if (storyCountEl) storyCountEl.textContent = String(this.stories.length);
    if (codexCountEl) codexCountEl.textContent = String(this.codexCount);
    if (worldCountEl) {
      let mainCount = 0;
      for (const d of this.bibleDocs) {
        if (!d.isAppendix) mainCount += 1;
      }
      worldCountEl.textContent = String(mainCount);
    }
  }

  _persistPrefs() {
    this.cache.saveFilterPrefs('chronicle', {
      fontScale: this.fontScale,
      codexLayer: this.codexLayer,
      codexFilterMode: this.codexFilterMode,
    });
  }

  _bindEvents() {
    document.querySelectorAll('[data-main-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.mainTab || 'stories';
        this.switchMainTab(next, true);
      });
    });

    document.querySelectorAll('[data-font-scale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.fontScale = btn.dataset.fontScale || 'comfortable';
        this._applyFontScale();
        this._persistPrefs();
      });
    });

    // Delegated clicks for navigation rails, outlines, articles, and codex list.
    document.getElementById('story-nav-list')?.addEventListener('click', (event) => {
      const btn = event.target?.closest?.('[data-story-id]');
      if (btn?.dataset?.storyId) this.selectStory(btn.dataset.storyId, true);
    });

    document.getElementById('story-outline-list')?.addEventListener('click', (event) => {
      const link = event.target?.closest?.('[data-jump-heading]');
      if (!link) return;
      event.preventDefault();
      const target = document.getElementById(link.dataset.jumpHeading || '');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.getElementById('story-article')?.addEventListener('click', (event) => {
      const codexBtn = event.target?.closest?.('[data-jump-codex]');
      if (codexBtn?.dataset?.jumpCodex) {
        this.openCodexCard(codexBtn.dataset.jumpCodex);
        return;
      }
      const headBtn = event.target?.closest?.('[data-jump-heading]');
      if (headBtn?.dataset?.jumpHeading) {
        const target = document.getElementById(headBtn.dataset.jumpHeading);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const resumeBtn = event.target?.closest?.('#btn-resume-story');
      if (resumeBtn && this.activeStoryId) {
        const saved = this.cache.getReadingProgress(this.activeStoryId);
        if (saved) {
          const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(docH * saved.scrollRatio), behavior: 'smooth' });
        }
      }
    });

    const onBibleRailClick = (event) => {
      const btn = event.target?.closest?.('[data-bible-id]');
      if (btn?.dataset?.bibleId) this.selectBibleDoc(btn.dataset.bibleId, true);
    };
    document.getElementById('world-main-list')?.addEventListener('click', onBibleRailClick);
    document.getElementById('world-appendix-list')?.addEventListener('click', onBibleRailClick);

    document.getElementById('world-bible-article')?.addEventListener('click', (event) => {
      const openBtn = event.target?.closest?.('[data-open-bible]');
      if (openBtn?.dataset?.openBible) {
        this.selectBibleDoc(openBtn.dataset.openBible, true);
        return;
      }
      const headBtn = event.target?.closest?.('[data-jump-heading]');
      if (headBtn?.dataset?.jumpHeading) {
        const target = document.getElementById(headBtn.dataset.jumpHeading);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    document.getElementById('codex-layer-tabs')?.addEventListener('click', (event) => {
      const btn = event.target?.closest?.('[data-layer-group]');
      if (!btn) return;
      this.codexLayer = btn.dataset.layerGroup || 'all';
      this._persistPrefs();
      this._syncCodexLayerTabSelection();
      this._renderCodexList();
    });

    document.getElementById('codex-list')?.addEventListener('click', (event) => {
      const jumpBtn = event.target?.closest?.('[data-jump-codex]');
      if (jumpBtn?.dataset?.jumpCodex) {
        event.stopPropagation();
        this.openCodexCard(jumpBtn.dataset.jumpCodex);
        return;
      }
      const toggleBtn = event.target?.closest?.('[data-toggle-card]');
      if (toggleBtn?.dataset?.toggleCard) {
        this._toggleCodexCardInPlace(toggleBtn.dataset.toggleCard);
      }
    });

    document.getElementById('mobile-story-select')?.addEventListener('change', (e) => {
      this.selectStory(e.target.value, true);
    });

    document.getElementById('mobile-bible-select')?.addEventListener('change', (e) => {
      this.selectBibleDoc(e.target.value, true);
    });

    const codexSearchEl = document.getElementById('codex-search-input');
    if (codexSearchEl) {
      const applySearch = (val) => {
        const next = String(val || '').trim().toLowerCase();
        if (next === this.codexSearch) return;
        this.codexSearch = next;
        this._renderCodexList();
      };
      codexSearchEl.addEventListener('compositionstart', () => {
        this._codexComposing = true;
      });
      codexSearchEl.addEventListener('compositionend', (e) => {
        this._codexComposing = false;
        if (this._codexSearchTimer) clearTimeout(this._codexSearchTimer);
        applySearch(e.target.value);
      });
      codexSearchEl.addEventListener('input', (e) => {
        if (this._codexComposing) return;
        const val = String(e.target.value || '');
        if (this._codexSearchTimer) clearTimeout(this._codexSearchTimer);
        if (!val.trim()) {
          applySearch('');
          return;
        }
        this._codexSearchTimer = setTimeout(() => applySearch(val), 100);
      });
    }

    const codexModeEl = document.getElementById('codex-mode-select');
    if (codexModeEl) {
      codexModeEl.value = this.codexFilterMode;
      codexModeEl.addEventListener('change', (e) => {
        this.codexFilterMode = e.target.value || 'all';
        this._persistPrefs();
        this._renderCodexList();
      });
    }

    window.addEventListener(
      'scroll',
      () => {
        if (this.activeTab !== 'stories' || !this.activeStoryId) return;
        if (this._scrollRafId) return;
        this._scrollRafId = requestAnimationFrame(() => {
          this._scrollRafId = 0;
          this._updateStoryReadingProgress(true);
        });
      },
      { passive: true }
    );

    window.addEventListener('showcase-cache-cleared', () => {
      const progressBar = document.getElementById('reading-progress-fill');
      if (progressBar) progressBar.style.transform = 'scaleX(0)';
      const resumeNote = document.getElementById('story-resume-note');
      if (resumeNote) resumeNote.hidden = true;
    });
  }

  _applyFontScale() {
    document.body.dataset.readingScale = this.fontScale;
    document.querySelectorAll('[data-font-scale]').forEach((btn) => {
      const active = btn.dataset.fontScale === this.fontScale;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('is-active', active);
    });
  }

  async _applyHashRoute(initial = false) {
    let rawHash = '';
    try {
      rawHash = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
    } catch {
      rawHash = (window.location.hash || '').replace(/^#/, '');
    }
    const [section, ...rest] = rawHash.split('/');
    const targetKey = rest.join('/');

    if (section === 'codex') {
      await this.switchMainTab('codex', false);
      if (targetKey) {
        const codex = await this._ensureCodexLoaded();
        const card = codex.registry.get(targetKey);
        if (card) {
          this.codexLayer = 'all';
          this.codexFilterMode = 'all';
          this.codexSearch = '';
          const searchEl = document.getElementById('codex-search-input');
          if (searchEl) searchEl.value = '';
          const modeEl = document.getElementById('codex-mode-select');
          if (modeEl) modeEl.value = 'all';
          this.expandedCardId = card.id;
          this._syncCodexLayerTabSelection();
          this._renderCodexList(true);
          requestAnimationFrame(() => {
            const el = document.getElementById(`codex-card-${card.id}`);
            if (el) el.scrollIntoView({ behavior: initial ? 'auto' : 'smooth', block: 'center' });
          });
          return;
        }
      }
      return;
    }

    if (section === 'world') {
      if (targetKey && this.bibleById.has(targetKey)) {
        this.activeBibleId = targetKey;
      }
      await this.switchMainTab('world', false);
      return;
    }

    if (targetKey && this.storyById.has(targetKey)) {
      this.activeStoryId = targetKey;
    }
    await this.switchMainTab('stories', false);
  }

  async switchMainTab(tabId, updateHash = true) {
    const valid = ['stories', 'codex', 'world'].includes(tabId) ? tabId : 'stories';
    this.activeTab = valid;

    document.querySelectorAll('[data-main-tab]').forEach((btn) => {
      const active = btn.dataset.mainTab === valid;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('is-active', active);
    });

    document.querySelectorAll('[data-main-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.mainPanel !== valid;
    });

    const progressTrack = document.getElementById('reading-progress-track');
    if (progressTrack) {
      progressTrack.hidden = valid !== 'stories';
    }

    if (updateHash) {
      try {
        window.history.replaceState(null, '', `#${valid}`);
      } catch {
        // Ignore history restriction.
      }
    }

    if (valid === 'stories') await this._renderStoriesSection();
    else if (valid === 'codex') await this._renderCodexSection();
    else if (valid === 'world') await this._renderWorldBibleSection();

    this.annotationDock?.refreshContext();
  }

  // --- Stories Tab (#stories) ---

  selectStory(storyId, updateHash = false) {
    if (!this.storyById.has(storyId)) return;
    this.activeStoryId = storyId;
    if (updateHash) {
      try {
        window.history.replaceState(null, '', `#stories/${encodeURIComponent(storyId)}`);
      } catch {
        // Ignore history restriction.
      }
    }
    this._renderStoriesSection();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  _ensureStoryNavBuilt() {
    if (this._storyNavBuilt) return;
    this._storyNavBuilt = true;
    const listEl = document.getElementById('story-nav-list');
    const mobileSelect = document.getElementById('mobile-story-select');

    if (listEl) {
      listEl.innerHTML = this.stories
        .map(
          (story) => `
          <button class="rail-item" type="button" data-story-id="${escapeHtml(story.id)}">
            <span class="rail-item-title">${escapeHtml(story.title)}</span>
            <span class="rail-item-meta">${escapeHtml(story.regionGroup)} | ${story.charCount.toLocaleString()} 字</span>
          </button>`
        )
        .join('');
    }
    if (mobileSelect) {
      mobileSelect.innerHTML = this.stories
        .map(
          (story) =>
            `<option value="${escapeHtml(story.id)}">${escapeHtml(story.regionGroup)} / ${escapeHtml(story.title)}</option>`
        )
        .join('');
    }
  }

  _syncStoryNavSelection(activeId) {
    const listEl = document.getElementById('story-nav-list');
    if (listEl) {
      listEl.querySelectorAll('.rail-item.is-active').forEach((n) => n.classList.remove('is-active'));
      const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(activeId) : activeId;
      const activeBtn = listEl.querySelector(`.rail-item[data-story-id="${escaped}"]`);
      if (activeBtn) activeBtn.classList.add('is-active');
    }
    const mobileSelect = document.getElementById('mobile-story-select');
    if (mobileSelect && mobileSelect.value !== activeId) {
      mobileSelect.value = activeId;
    }
  }

  async _renderStoriesSection() {
    const outlineEl = document.getElementById('story-outline-list');
    const articleEl = document.getElementById('story-article');
    if (!articleEl) return;

    if (!this.stories.length) {
      articleEl.innerHTML = '<p class="empty-note">当前尚未收录故事初稿。</p>';
      return;
    }

    const activeStory = this.storyById.get(this.activeStoryId) || this.stories[0];
    this.activeStoryId = activeStory.id;

    this._ensureStoryNavBuilt();
    this._syncStoryNavSelection(activeStory.id);
    if (this._renderedStoryId === activeStory.id && activeStory.html !== null) {
      this._updateStoryReadingProgress(false);
      this.annotationDock?.refreshContext();
      return;
    }

    const token = ++this._storyLoadToken;
    if (activeStory.html === null) {
      articleEl.innerHTML = `<header class="story-header"><h2 class="story-title">${escapeHtml(activeStory.title)}</h2><p class="story-byline">正在读取正文...</p></header>`;
      if (outlineEl) outlineEl.innerHTML = '<span class="outline-empty">读取章节中...</span>';
    }

    await this._ensureStoryLoaded(activeStory);
    if (token !== this._storyLoadToken || this.activeStoryId !== activeStory.id) return;
    this._renderedStoryId = activeStory.id;

    if (outlineEl) {
      if (activeStory.headings.length > 0) {
        outlineEl.innerHTML = activeStory.headings
          .map(
            (h) =>
              `<a class="outline-link" href="#${escapeHtml(h.id)}" data-jump-heading="${escapeHtml(h.id)}">${escapeHtml(h.text)}</a>`
          )
          .join('');
      } else {
        outlineEl.innerHTML = '<span class="outline-empty">单节短篇</span>';
      }
    }

    const savedProgress = this.cache.getReadingProgress(activeStory.id);
    const resumeHtml =
      savedProgress && savedProgress.scrollRatio > 0.08
        ? `<div id="story-resume-note" class="resume-bar">
            <span>上次读至约 <span class="mg-num">${Math.round(savedProgress.scrollRatio * 100)}%</span></span>
            <button id="btn-resume-story" class="inline-action-btn" type="button">继续上次位置</button>
          </div>`
        : '<div id="story-resume-note" class="resume-bar" hidden></div>';

    const terms = Array.isArray(activeStory.worldMeta?.terms) ? activeStory.worldMeta.terms : [];
    const termMap = activeStory.resolvedTerms || null;
    const termButtonsHtml = terms
      .map((term) => {
        const matchedId =
          (termMap && termMap[term]) ||
          (this.codex ? this.codex.registry.get(term)?.id : null);
        if (matchedId) {
          return `<button class="term-jump-btn" type="button" data-jump-codex="${escapeHtml(matchedId)}">${escapeHtml(term)}</button>`;
        }
        return `<span class="term-plain">${escapeHtml(term)}</span>`;
      })
      .join('');

    const relatedTermsSection =
      terms.length > 0
        ? `<section class="story-terms-section" aria-label="本篇关联设定">
            <h3 class="story-terms-title">文中关联的世界词条</h3>
            <div class="story-terms-row">${termButtonsHtml}</div>
          </section>`
        : '';

    const scaleText = activeStory.worldMeta?.scale
      ? SCALE_LABELS_ZH[activeStory.worldMeta.scale] || activeStory.worldMeta.scale
      : '';
    const routeText = Array.isArray(activeStory.worldMeta?.route) ? activeStory.worldMeta.route.join(' -> ') : '';
    const metaAppendix =
      scaleText || routeText
        ? `<details class="story-archive-meta">
            <summary>稿件归档信息</summary>
            <div class="story-archive-body">
              ${scaleText ? `<div>体量：${escapeHtml(scaleText)}</div>` : ''}
              ${routeText ? `<div>脉络：${escapeHtml(routeText)}</div>` : ''}
              <div>路径：docs/quest_stories/${escapeHtml(activeStory.id)}.md</div>
            </div>
          </details>`
        : '';

    const chapterStripHtml =
      activeStory.headings.length > 0
        ? `<nav class="story-mobile-chapters" aria-label="章节跳转">${activeStory.headings
            .map(
              (h) =>
                `<button class="chapter-jump-link" type="button" data-jump-heading="${escapeHtml(h.id)}">${escapeHtml(h.text)}</button>`
            )
            .join('')}</nav>`
        : '';

    articleEl.innerHTML = `
      <header class="story-header">
        <h2 class="story-title">${escapeHtml(activeStory.title)}</h2>
        <p class="story-byline">${escapeHtml(activeStory.regionGroup)} | 原始纯故事初稿 | <span class="mg-num">${activeStory.charCount.toLocaleString()}</span> 字</p>
        ${resumeHtml}
        ${chapterStripHtml}
      </header>
      <div class="story-prose">${activeStory.html}</div>
      ${relatedTermsSection}
      ${metaAppendix}
    `;

    this._updateStoryReadingProgress(false);
    this.annotationDock?.refreshContext();
  }

  _updateStoryReadingProgress(persist = true) {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / docH));
    const fillEl = document.getElementById('reading-progress-fill');
    if (fillEl) {
      fillEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (!persist || !this.activeStoryId) return;
    if (this._scrollSaveTimer) clearTimeout(this._scrollSaveTimer);
    this._scrollSaveTimer = setTimeout(() => {
      this.cache.saveReadingProgress(this.activeStoryId, { scrollRatio: ratio });
    }, 240);
  }

  // --- World Codex Tab (#codex) ---

  async openCodexCard(cardId) {
    if (!cardId) return;
    const codex = await this._ensureCodexLoaded();
    if (!codex.cardById.has(cardId)) return;
    this.codexLayer = 'all';
    this.codexFilterMode = 'all';
    this.codexSearch = '';
    const searchEl = document.getElementById('codex-search-input');
    if (searchEl) searchEl.value = '';
    const modeEl = document.getElementById('codex-mode-select');
    if (modeEl) modeEl.value = 'all';
    this.expandedCardId = cardId;
    await this.switchMainTab('codex', false);
    this._syncCodexLayerTabSelection();
    this._renderCodexList(true);
    try {
      window.history.replaceState(null, '', `#codex/${encodeURIComponent(cardId)}`);
    } catch {
      // Ignore history restriction.
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(`codex-card-${cardId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  _ensureCodexLayerTabsBuilt() {
    if (this._codexLayerTabsBuilt || !this.codex) return;
    this._codexLayerTabsBuilt = true;
    const layerBar = document.getElementById('codex-layer-tabs');
    if (!layerBar) return;
    layerBar.innerHTML = LAYER_META.map((meta) => {
      const count = this.codex.layerCounts[meta.id] || 0;
      const active = this.codexLayer === meta.id;
      return `<button class="mg-segmented-item ${active ? 'is-active' : ''}" type="button" role="tab" aria-selected="${active}" data-layer-group="${meta.id}">
        <span>${escapeHtml(meta.label)}</span>
        <span class="mg-num tab-subcount">${count}</span>
      </button>`;
    }).join('');
  }

  _syncCodexLayerTabSelection() {
    const layerBar = document.getElementById('codex-layer-tabs');
    if (!layerBar) return;
    layerBar.querySelectorAll('[data-layer-group]').forEach((btn) => {
      const active = btn.dataset.layerGroup === this.codexLayer;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  async _renderCodexSection() {
    if (!this.codex) {
      const host = document.getElementById('codex-list');
      if (host && !host.childElementCount) {
        host.innerHTML = '<p class="empty-note">正在读取世界词条库...</p>';
      }
      await this._ensureCodexLoaded();
      if (this.activeTab !== 'codex') return;
    }
    this._ensureCodexLayerTabsBuilt();
    this._syncCodexLayerTabSelection();
    this._renderCodexList();
  }

  _toggleCodexCardInPlace(cardId) {
    if (!this.codex) return;
    const prevId = this.expandedCardId;
    const nextId = prevId === cardId ? null : cardId;
    this.expandedCardId = nextId;

    const patchRow = (id, open) => {
      if (!id) return;
      const el = document.getElementById(`codex-card-${id}`);
      const card = this.codex.cardById.get(id);
      if (!el || !card) return;
      el.classList.toggle('is-open', open);
      const trigger = el.querySelector('.codex-row-trigger');
      if (trigger) trigger.setAttribute('aria-expanded', String(open));
      const existingDetail = el.querySelector('.codex-detail');
      if (open && !existingDetail) {
        el.insertAdjacentHTML('beforeend', this._renderCodexDetailHtml(card));
      } else if (!open && existingDetail) {
        existingDetail.remove();
      }
    };

    if (prevId && prevId !== nextId) patchRow(prevId, false);
    if (nextId) patchRow(nextId, true);
    this.annotationDock?.refreshContext();
  }

  _renderCodexList(force = false) {
    const host = document.getElementById('codex-list');
    const summaryEl = document.getElementById('codex-result-summary');
    if (!host || !this.codex) return;

    const filterKey = `${this.codexLayer}|${this.codexFilterMode}|${this.codexSearch}`;
    if (!force && filterKey === this._renderedCodexFilterKey && host.childElementCount > 0) {
      return;
    }
    this._renderedCodexFilterKey = filterKey;

    const filtered = [];
    let assetCount = 0;
    for (const card of this.codex.cards) {
      if (this.codexLayer !== 'all' && card.layerGroupId !== this.codexLayer) continue;
      if (this.codexFilterMode === 'with_asset' && !card.hasAsset) continue;
      if (this.codexFilterMode === 'with_sources' && !card.hasSources) continue;
      if (this.codexSearch && !card.searchText.includes(this.codexSearch)) continue;
      filtered.push(card);
      if (card.hasAsset) assetCount += 1;
    }

    if (summaryEl) {
      summaryEl.textContent = `显示 ${filtered.length} 条设定 | 其中 ${assetCount} 条已关联 3D 展品`;
    }

    if (!filtered.length) {
      host.innerHTML = '<p class="empty-note">未找到匹配的世界词条，可尝试切换层级或清空关键词。</p>';
      return;
    }

    host.innerHTML = filtered.map((card) => this._renderCodexRowHtml(card)).join('');
    this.annotationDock?.refreshContext();
  }

  _renderCardRefLink(refId) {
    const card = this.codex?.cardById.get(refId);
    if (!card) return `<span class="ref-plain">${escapeHtml(refId)}</span>`;
    return `<button class="ref-link-btn" type="button" data-jump-codex="${escapeHtml(card.id)}">${escapeHtml(card.nameZh)}</button>`;
  }

  _renderCodexDetailHtml(card) {
    const aliasRow =
      Array.isArray(card.aliases) && card.aliases.length > 0
        ? `<div class="codex-detail-row"><span class="detail-key">别名</span><div class="detail-val">${escapeHtml(card.aliases.join('、'))}</div></div>`
        : '';

    const habitatRow =
      Array.isArray(card.habitats) && card.habitats.length > 0
        ? `<div class="codex-detail-row"><span class="detail-key">常见栖地</span><div class="detail-val detail-links">${card.habitats.map((id) => this._renderCardRefLink(id)).join('')}</div></div>`
        : '';

    const requiresRow =
      Array.isArray(card.requires) && card.requires.length > 0
        ? `<div class="codex-detail-row"><span class="detail-key">前置依赖</span><div class="detail-val detail-links">${card.requires.map((id) => this._renderCardRefLink(id)).join('')}</div></div>`
        : '';

    let sourcesRow = '';
    if (card.hasSources) {
      const items = card.sources
        .map((src) => {
          const viaLabel = SOURCE_VIA_ZH[src.via] || src.via;
          const fromHtml = (src.from || []).map((ref) => this._renderCardRefLink(ref)).join(' + ');
          const whereHtml = src.where ? ` | 地点：${this._renderCardRefLink(src.where)}` : '';
          const eventHtml = src.event ? ` | 契机：${this._renderCardRefLink(src.event)}` : '';
          const condHtml =
            Array.isArray(src.conditions) && src.conditions.length
              ? ` | 条件：${src.conditions.map((c) => this._renderCardRefLink(c)).join('、')}`
              : '';
          return `<li class="source-chain-item">
            <div class="source-chain-head"><strong>${escapeHtml(viaLabel)}</strong>：${fromHtml}${whereHtml}${eventHtml}${condHtml}</div>
            <p class="source-chain-how">${escapeHtml(src.howZh)}</p>
          </li>`;
        })
        .join('');
      sourcesRow = `<div class="codex-detail-row"><span class="detail-key">获取来源链</span><ul class="source-chain-list">${items}</ul></div>`;
    }

    const revMap = this.codex?.reverseRefs.get(card.id);
    const revList = revMap ? Array.from(revMap.values()).slice(0, 14) : [];
    const reverseRow =
      revList.length > 0
        ? `<div class="codex-detail-row"><span class="detail-key">关联衍生</span><div class="detail-val detail-links">${revList.map((c) => this._renderCardRefLink(c.id)).join('')}</div></div>`
        : '';

    const assetRow = card.hasAsset
      ? `<div class="codex-asset-bar">
          <a class="codex-3d-link" href="./asset-viewer.html?asset=${encodeURIComponent(card.asset[1])}&amp;pack=${encodeURIComponent(card.asset[0])}&amp;spin=0">
            在 3D 画廊查看此展品 ->
          </a>
        </div>`
      : '';

    return `<div class="codex-detail">
      ${aliasRow}
      ${habitatRow}
      ${requiresRow}
      ${sourcesRow}
      ${reverseRow}
      ${assetRow}
    </div>`;
  }

  _renderCodexRowHtml(card) {
    const isOpen = this.expandedCardId === card.id;
    const subParts = [card.layerGroupLabel, card.kindLabel];
    if (card.hasAsset) subParts.push('含 3D 展品');
    else if (card.hasSources) subParts.push(`${card.sources.length} 条来源`);

    return `<article id="codex-card-${escapeHtml(card.id)}" class="codex-row ${isOpen ? 'is-open' : ''}">
      <button class="codex-row-trigger" type="button" aria-expanded="${isOpen}" data-toggle-card="${escapeHtml(card.id)}">
        <div class="codex-row-head">
          <h3 class="codex-row-title">${escapeHtml(card.nameZh)}</h3>
          <span class="codex-row-meta">${escapeHtml(subParts.join(' | '))}</span>
        </div>
        <p class="codex-row-summary">${escapeHtml(card.summaryZh)}</p>
      </button>
      ${isOpen ? this._renderCodexDetailHtml(card) : ''}
    </article>`;
  }

  // --- World Bible & Regions Tab (#world) ---

  selectBibleDoc(docId, updateHash = false) {
    if (!this.bibleById.has(docId)) return;
    this.activeBibleId = docId;
    if (updateHash) {
      try {
        window.history.replaceState(null, '', `#world/${encodeURIComponent(docId)}`);
      } catch {
        // Ignore history restriction.
      }
    }
    this._renderWorldBibleSection();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  _ensureBibleNavBuilt() {
    if (this._bibleNavBuilt) return;
    this._bibleNavBuilt = true;
    const mainListEl = document.getElementById('world-main-list');
    const appendixListEl = document.getElementById('world-appendix-list');
    const mobileSelect = document.getElementById('mobile-bible-select');

    const mainDocs = this.bibleDocs.filter((d) => !d.isAppendix);
    const appendixDocs = this.bibleDocs.filter((d) => d.isAppendix);

    if (mainListEl) {
      mainListEl.innerHTML = mainDocs
        .map(
          (doc) => `<button class="rail-item" type="button" data-bible-id="${escapeHtml(doc.id)}">
            <span class="rail-item-title">${escapeHtml(doc.title)}</span>
            <span class="rail-item-meta">${doc.isRegion ? '地区志' : '世界总览'}</span>
          </button>`
        )
        .join('');
    }
    if (appendixListEl) {
      appendixListEl.innerHTML = appendixDocs
        .map(
          (doc) => `<button class="rail-item" type="button" data-bible-id="${escapeHtml(doc.id)}">
            <span class="rail-item-title">${escapeHtml(doc.title)}</span>
            <span class="rail-item-meta">编撰规范</span>
          </button>`
        )
        .join('');
    }
    if (mobileSelect) {
      const mainOptions = mainDocs
        .map((doc) => `<option value="${escapeHtml(doc.id)}">${escapeHtml(doc.title)}</option>`)
        .join('');
      const appOptions = appendixDocs
        .map((doc) => `<option value="${escapeHtml(doc.id)}">[附录] ${escapeHtml(doc.title)}</option>`)
        .join('');
      mobileSelect.innerHTML = `<optgroup label="世界观与地区志">${mainOptions}</optgroup><optgroup label="编撰附录">${appOptions}</optgroup>`;
    }
  }

  _syncBibleNavSelection(activeId) {
    const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(activeId) : activeId;
    for (const listId of ['world-main-list', 'world-appendix-list']) {
      const el = document.getElementById(listId);
      if (!el) continue;
      el.querySelectorAll('.rail-item.is-active').forEach((n) => n.classList.remove('is-active'));
      const btn = el.querySelector(`.rail-item[data-bible-id="${escaped}"]`);
      if (btn) btn.classList.add('is-active');
    }
    const mobileSelect = document.getElementById('mobile-bible-select');
    if (mobileSelect && mobileSelect.value !== activeId) {
      mobileSelect.value = activeId;
    }
  }

  async _renderWorldBibleSection() {
    const articleEl = document.getElementById('world-bible-article');
    if (!articleEl) return;

    const activeDoc = this.bibleById.get(this.activeBibleId) || this.bibleDocs[0];
    if (!activeDoc) return;
    this.activeBibleId = activeDoc.id;

    this._ensureBibleNavBuilt();
    this._syncBibleNavSelection(activeDoc.id);
    if (this._renderedBibleId === activeDoc.id && activeDoc.html !== null) {
      this.annotationDock?.refreshContext();
      return;
    }

    const token = ++this._bibleLoadToken;
    if (activeDoc.html === null) {
      articleEl.innerHTML = `<header class="story-header"><h2 class="story-title">${escapeHtml(activeDoc.fullTitle)}</h2><p class="story-byline">正在读取卷目正文...</p></header>`;
    }

    await this._ensureBibleDocLoaded(activeDoc);
    if (token !== this._bibleLoadToken || this.activeBibleId !== activeDoc.id) return;
    this._renderedBibleId = activeDoc.id;

    const h2s = activeDoc.headings.filter((h) => h.level === 2);
    const chapterStrip =
      h2s.length > 0
        ? `<nav class="story-mobile-chapters" aria-label="章节跳转">${h2s
            .map(
              (h) =>
                `<button class="chapter-jump-link" type="button" data-jump-heading="${escapeHtml(h.id)}">${escapeHtml(h.text)}</button>`
            )
            .join('')}</nav>`
        : '';

    articleEl.innerHTML = `
      <header class="story-header">
        <h2 class="story-title">${escapeHtml(activeDoc.fullTitle)}</h2>
        <p class="story-byline">${activeDoc.isAppendix ? '编写与入包参考附录' : activeDoc.isRegion ? '四国大陆地区志' : '核心世界观总览'}</p>
        ${chapterStrip}
      </header>
      <div class="bible-prose">${activeDoc.html}</div>
    `;

    this.annotationDock?.refreshContext();
  }
}

if (typeof document !== 'undefined') {
  new WorldChronicleApp();
}
