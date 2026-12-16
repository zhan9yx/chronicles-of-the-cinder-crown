/**
 * @file src/dev/worldChronicleApp.js
 * Story Drafts & World Codex Chronicle application (world-chronicle.html).
 * - #stories: Auto-discovers pure story drafts in docs/quest_stories/ (.md + .world.json)
 * - #codex:   Live 5-tier universal world registry (246+ entries, provenance chains, 3D gallery jumps)
 * - #world:   Auto-discovers core world lore & regional chronicles in docs/world_bible/
 */

import { worldLayers, worldRegistry } from '../content/world_registry/index.js';
import { initShowcaseHeader } from './showcase/ShowcaseNav.js';
import { getShowcaseCacheManager } from './showcase/ShowcaseCacheManager.js';
import { AnnotationDock } from './showcase/AnnotationDock.js';

const storyRawModules = import.meta.glob('../../docs/quest_stories/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const storyWorldModules = import.meta.glob('../../docs/quest_stories/**/*.world.json', {
  import: 'default',
  eager: true,
});

const worldBibleRawModules = import.meta.glob('../../docs/world_bible/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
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

function renderInlineMarkdown(raw, resolveDocLink = null) {
  let html = escapeHtml(raw);

  // Links: [label](href)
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

  // Bold **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Inline code `text` (rendered in clean tabular sans accent, avoiding 3rd font family)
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

    // Markdown table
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

    // Unordered list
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

    // Ordered list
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

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(`<blockquote class="md-quote">${renderInlineMarkdown(quoteLines.join(' '), resolveDocLink)}</blockquote>`);
      continue;
    }

    // Paragraph (join contiguous plain lines)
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

function loadStoriesCatalog() {
  const entries = Object.entries(storyRawModules).map(([pathKey, raw]) => {
    const rel = pathKey.replace(/^.*docs\/quest_stories\//, '');
    const segments = rel.split('/');
    const fileName = segments.pop() || rel;
    const regionGroup = segments.join(' / ') || '未分组';
    const baseName = fileName.replace(/\.md$/i, '');
    const id = rel.replace(/\.md$/i, '');

    const worldJsonKey = pathKey.replace(/\.md$/i, '.world.json');
    const worldMeta = storyWorldModules[worldJsonKey] || null;

    const parsed = parseMarkdownDocument(raw, { stripTopH1: true });
    const plainChars = String(raw || '')
      .replace(/^#.*$/gm, '')
      .replace(/\s+/g, '').length;

    return {
      id,
      regionGroup,
      fileName,
      title: parsed.title || baseName,
      headings: parsed.headings,
      html: parsed.html,
      charCount: plainChars,
      worldMeta,
    };
  });

  return entries.sort((a, b) => a.id.localeCompare(b.id, 'zh-CN'));
}

function loadWorldBibleCatalog() {
  const rawList = Object.entries(worldBibleRawModules).map(([pathKey, raw]) => {
    const rel = pathKey.replace(/^.*docs\/world_bible\//, '');
    const baseName = rel.split('/').pop() || rel;
    const isAppendix = APPENDIX_FILES.has(baseName);
    const isRegion = rel.startsWith('regions/');
    return { rel, baseName, isAppendix, isRegion, raw };
  });

  const byRel = new Map(rawList.map((item) => [item.rel, item]));
  const byBase = new Map(rawList.map((item) => [item.baseName, item]));

  const resolveLink = (href) => {
    const clean = href.replace(/^\.\//, '');
    if (byRel.has(clean)) return clean;
    const base = clean.split('/').pop() || '';
    if (byBase.has(base)) return byBase.get(base).rel;
    return null;
  };

  const docs = rawList.map((item) => {
    const parsed = parseMarkdownDocument(item.raw, {
      resolveDocLink: resolveLink,
      stripTopH1: true,
    });
    const cleanTitle = (parsed.title || item.baseName.replace(/\.md$/i, ''))
      .replace(/^地区设定：/, '')
      .replace(/^《烬冠之门》/, '');
    return {
      id: item.rel,
      rel: item.rel,
      baseName: item.baseName,
      isAppendix: item.isAppendix,
      isRegion: item.isRegion,
      title: cleanTitle,
      fullTitle: parsed.title || cleanTitle,
      headings: parsed.headings,
      html: parsed.html,
    };
  });

  const orderWeight = (doc) => {
    if (doc.baseName === '00_CORE_WORLD_LORE.md') return 0;
    const m = doc.baseName.match(/^(\d+)_/);
    if (m) return Number(m[1]) + (doc.isRegion ? 1 : 20);
    return doc.isAppendix ? 100 : 50;
  };

  return docs.sort((a, b) => orderWeight(a) - orderWeight(b) || a.rel.localeCompare(b.rel));
}

function buildCodexIndex() {
  const layerGroupByLayerName = {};
  for (const meta of LAYER_META) {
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
    if (!reverseRefs.has(targetId)) reverseRefs.set(targetId, new Map());
    reverseRefs.get(targetId).set(sourceCard.id, sourceCard);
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

  return { cards, cardById, reverseRefs };
}

class WorldChronicleApp {
  constructor() {
    this.cache = getShowcaseCacheManager();
    this.stories = loadStoriesCatalog();
    this.bibleDocs = loadWorldBibleCatalog();
    this.codex = buildCodexIndex();

    const savedPrefs = this.cache.getFilterPrefs('chronicle', {}) || {};
    this.activeTab = 'stories';
    this.activeStoryId = this.stories[0]?.id || null;
    this.activeBibleId = this.bibleDocs.find((d) => !d.isAppendix)?.id || this.bibleDocs[0]?.id || null;
    this.fontScale = ['standard', 'comfortable', 'large'].includes(savedPrefs.fontScale)
      ? savedPrefs.fontScale
      : 'comfortable';

    this.codexLayer = savedPrefs.codexLayer || 'all';
    this.codexFilterMode = savedPrefs.codexFilterMode || 'all';
    this.codexSearch = '';
    this.expandedCardId = null;
    this._scrollSaveTimer = null;
    this.annotationDock = null;

    initShowcaseHeader();
    this._syncCounts();
    this._bindEvents();
    this._applyFontScale();
    this._applyHashRoute(true);
    this._mountAnnotationDock();
    window.addEventListener('hashchange', () => this._applyHashRoute(false));
  }

  _mountAnnotationDock() {
    if (typeof document === 'undefined' || this.annotationDock) return;
    this.annotationDock = new AnnotationDock({
      mode: 'chronicle',
      getTargetContext: () => this._getAnnotationContext(),
      onJumpToRecord: (rec) => {
        if (!rec) return false;
        if (rec.targetType === 'story' && this.stories.some((s) => s.id === rec.targetId)) {
          this.switchMainTab('stories', false);
          this.selectStory(rec.targetId, true);
          return true;
        }
        if (rec.targetType === 'world_card' && this.codex.cardById.has(rec.targetId)) {
          this.openCodexCard(rec.targetId);
          return true;
        }
        if (rec.targetType === 'lore' && this.bibleDocs.some((d) => d.id === rec.targetId)) {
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
      const story = this.stories.find((s) => s.id === this.activeStoryId) || this.stories[0];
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
      const card = this.expandedCardId ? this.codex.cardById.get(this.expandedCardId) : null;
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

    const doc = this.bibleDocs.find((d) => d.id === this.activeBibleId) || this.bibleDocs[0];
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
    if (codexCountEl) codexCountEl.textContent = String(this.codex.cards.length);
    if (worldCountEl) {
      const mainCount = this.bibleDocs.filter((d) => !d.isAppendix).length;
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

    const storySelect = document.getElementById('mobile-story-select');
    if (storySelect) {
      storySelect.addEventListener('change', (e) => {
        this.selectStory(e.target.value, true);
      });
    }

    const bibleSelect = document.getElementById('mobile-bible-select');
    if (bibleSelect) {
      bibleSelect.addEventListener('change', (e) => {
        this.selectBibleDoc(e.target.value, true);
      });
    }

    const codexSearchEl = document.getElementById('codex-search-input');
    if (codexSearchEl) {
      codexSearchEl.addEventListener('input', (e) => {
        this.codexSearch = String(e.target.value || '').trim().toLowerCase();
        this._renderCodexList();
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
        this._updateStoryReadingProgress();
      },
      { passive: true }
    );

    window.addEventListener('showcase-cache-cleared', () => {
      const progressBar = document.getElementById('reading-progress-fill');
      if (progressBar) progressBar.style.width = '0%';
      const resumeNote = document.getElementById('story-resume-note');
      if (resumeNote) resumeNote.hidden = true;
    });
  }

  _applyFontScale() {
    const body = document.body;
    body.dataset.readingScale = this.fontScale;
    document.querySelectorAll('[data-font-scale]').forEach((btn) => {
      const active = btn.dataset.fontScale === this.fontScale;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('is-active', active);
    });
  }

  _applyHashRoute(initial = false) {
    const rawHash = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
    const [section, ...rest] = rawHash.split('/');
    const targetKey = rest.join('/');

    if (section === 'codex') {
      this.switchMainTab('codex', false);
      if (targetKey) {
        const card = worldRegistry.get(targetKey);
        if (card) {
          this.codexLayer = 'all';
          this.codexFilterMode = 'all';
          this.codexSearch = '';
          const searchEl = document.getElementById('codex-search-input');
          if (searchEl) searchEl.value = '';
          const modeEl = document.getElementById('codex-mode-select');
          if (modeEl) modeEl.value = 'all';
          this.expandedCardId = card.id;
          this._renderCodexSection();
          requestAnimationFrame(() => {
            const el = document.getElementById(`codex-card-${card.id}`);
            if (el) el.scrollIntoView({ behavior: initial ? 'auto' : 'smooth', block: 'center' });
          });
          return;
        }
      }
      this._renderCodexSection();
      return;
    }

    if (section === 'world') {
      this.switchMainTab('world', false);
      if (targetKey && this.bibleDocs.some((d) => d.id === targetKey)) {
        this.activeBibleId = targetKey;
      }
      this._renderWorldBibleSection();
      return;
    }

    this.switchMainTab('stories', false);
    if (targetKey && this.stories.some((s) => s.id === targetKey)) {
      this.activeStoryId = targetKey;
    }
    this._renderStoriesSection();
  }

  switchMainTab(tabId, updateHash = true) {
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

    if (valid === 'stories') this._renderStoriesSection();
    else if (valid === 'codex') this._renderCodexSection();
    else if (valid === 'world') this._renderWorldBibleSection();

    if (updateHash) {
      try {
        window.history.replaceState(null, '', `#${valid}`);
      } catch {
        // Ignore history restriction.
      }
    }
    this.annotationDock?.refreshContext();
  }

  // --- Stories Tab (#stories) ---

  selectStory(storyId, updateHash = false) {
    if (!this.stories.some((s) => s.id === storyId)) return;
    this.activeStoryId = storyId;
    this._renderStoriesSection();
    if (updateHash) {
      try {
        window.history.replaceState(null, '', `#stories/${encodeURIComponent(storyId)}`);
      } catch {
        // Ignore history restriction.
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  _renderStoriesSection() {
    const listEl = document.getElementById('story-nav-list');
    const mobileSelect = document.getElementById('mobile-story-select');
    const outlineEl = document.getElementById('story-outline-list');
    const articleEl = document.getElementById('story-article');
    if (!articleEl) return;

    if (!this.stories.length) {
      articleEl.innerHTML = '<p class="empty-note">当前尚未收录故事初稿。</p>';
      return;
    }

    const activeStory = this.stories.find((s) => s.id === this.activeStoryId) || this.stories[0];
    this.activeStoryId = activeStory.id;

    if (listEl) {
      listEl.innerHTML = this.stories
        .map(
          (story) => `
          <button class="rail-item ${story.id === activeStory.id ? 'is-active' : ''}" type="button" data-story-id="${escapeHtml(story.id)}">
            <span class="rail-item-title">${escapeHtml(story.title)}</span>
            <span class="rail-item-meta">${escapeHtml(story.regionGroup)} · ${story.charCount.toLocaleString()} 字</span>
          </button>`
        )
        .join('');
      listEl.querySelectorAll('[data-story-id]').forEach((btn) => {
        btn.addEventListener('click', () => this.selectStory(btn.dataset.storyId, true));
      });
    }

    if (mobileSelect) {
      mobileSelect.innerHTML = this.stories
        .map(
          (story) =>
            `<option value="${escapeHtml(story.id)}" ${story.id === activeStory.id ? 'selected' : ''}>${escapeHtml(story.regionGroup)} / ${escapeHtml(story.title)}</option>`
        )
        .join('');
    }

    if (outlineEl) {
      if (activeStory.headings.length > 0) {
        outlineEl.innerHTML = activeStory.headings
          .map(
            (h) =>
              `<a class="outline-link" href="#${escapeHtml(h.id)}" data-jump-heading="${escapeHtml(h.id)}">${escapeHtml(h.text)}</a>`
          )
          .join('');
        outlineEl.querySelectorAll('[data-jump-heading]').forEach((link) => {
          link.addEventListener('click', (event) => {
            event.preventDefault();
            const target = document.getElementById(link.dataset.jumpHeading || '');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        });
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
    const termButtonsHtml = terms
      .map((term) => {
        const matched = worldRegistry.get(term);
        if (matched) {
          return `<button class="term-jump-btn" type="button" data-jump-codex="${escapeHtml(matched.id)}">${escapeHtml(term)}</button>`;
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
    const routeText = Array.isArray(activeStory.worldMeta?.route) ? activeStory.worldMeta.route.join(' → ') : '';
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
        <p class="story-byline">${escapeHtml(activeStory.regionGroup)} · 原始纯故事初稿 · <span class="mg-num">${activeStory.charCount.toLocaleString()}</span> 字</p>
        ${resumeHtml}
        ${chapterStripHtml}
      </header>
      <div class="story-prose">${activeStory.html}</div>
      ${relatedTermsSection}
      ${metaAppendix}
    `;

    articleEl.querySelectorAll('[data-jump-codex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.openCodexCard(btn.dataset.jumpCodex);
      });
    });

    articleEl.querySelectorAll('[data-jump-heading]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.jumpHeading || '');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    const resumeBtn = document.getElementById('btn-resume-story');
    if (resumeBtn && savedProgress) {
      resumeBtn.addEventListener('click', () => {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: Math.round(docH * savedProgress.scrollRatio), behavior: 'smooth' });
      });
    }

    this._updateStoryReadingProgress(false);
    this.annotationDock?.refreshContext();
  }

  _updateStoryReadingProgress(persist = true) {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / docH));
    const fillEl = document.getElementById('reading-progress-fill');
    if (fillEl) {
      fillEl.style.width = `${(ratio * 100).toFixed(1)}%`;
    }
    if (!persist || !this.activeStoryId) return;
    if (this._scrollSaveTimer) clearTimeout(this._scrollSaveTimer);
    this._scrollSaveTimer = setTimeout(() => {
      this.cache.saveReadingProgress(this.activeStoryId, { scrollRatio: ratio });
    }, 240);
  }

  // --- World Codex Tab (#codex) ---

  openCodexCard(cardId) {
    if (!cardId || !this.codex.cardById.has(cardId)) return;
    this.codexLayer = 'all';
    this.codexFilterMode = 'all';
    this.codexSearch = '';
    const searchEl = document.getElementById('codex-search-input');
    if (searchEl) searchEl.value = '';
    const modeEl = document.getElementById('codex-mode-select');
    if (modeEl) modeEl.value = 'all';
    this.expandedCardId = cardId;
    this.switchMainTab('codex', false);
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

  _renderCodexSection() {
    const layerBar = document.getElementById('codex-layer-tabs');
    if (layerBar) {
      layerBar.innerHTML = LAYER_META.map((meta) => {
        const count =
          meta.id === 'all'
            ? this.codex.cards.length
            : this.codex.cards.filter((c) => c.layerGroupId === meta.id).length;
        const active = this.codexLayer === meta.id;
        return `<button class="mg-segmented-item ${active ? 'is-active' : ''}" type="button" role="tab" aria-selected="${active}" data-layer-group="${meta.id}">
          <span>${escapeHtml(meta.label)}</span>
          <span class="mg-num tab-subcount">${count}</span>
        </button>`;
      }).join('');

      layerBar.querySelectorAll('[data-layer-group]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.codexLayer = btn.dataset.layerGroup || 'all';
          this._persistPrefs();
          this._renderCodexSection();
        });
      });
    }

    this._renderCodexList();
  }

  _renderCodexList() {
    const host = document.getElementById('codex-list');
    const summaryEl = document.getElementById('codex-result-summary');
    if (!host) return;

    const filtered = this.codex.cards.filter((card) => {
      if (this.codexLayer !== 'all' && card.layerGroupId !== this.codexLayer) return false;
      if (this.codexFilterMode === 'with_asset' && !card.hasAsset) return false;
      if (this.codexFilterMode === 'with_sources' && !card.hasSources) return false;
      if (this.codexSearch && !card.searchText.includes(this.codexSearch)) return false;
      return true;
    });

    if (summaryEl) {
      const assetCount = filtered.filter((c) => c.hasAsset).length;
      summaryEl.textContent = `显示 ${filtered.length} 条设定 · 其中 ${assetCount} 条已关联 3D 展品`;
    }

    if (!filtered.length) {
      host.innerHTML = '<p class="empty-note">未找到匹配的世界词条，可尝试切换层级或清空关键词。</p>';
      return;
    }

    host.innerHTML = filtered.map((card) => this._renderCodexRowHtml(card)).join('');

    host.querySelectorAll('[data-toggle-card]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleCard;
        this.expandedCardId = this.expandedCardId === id ? null : id;
        this._renderCodexList();
        this.annotationDock?.refreshContext();
      });
    });

    host.querySelectorAll('[data-jump-codex]').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        this.openCodexCard(btn.dataset.jumpCodex);
      });
    });
    this.annotationDock?.refreshContext();
  }

  _renderCardRefLink(refId) {
    const card = this.codex.cardById.get(refId);
    if (!card) return `<span class="ref-plain">${escapeHtml(refId)}</span>`;
    return `<button class="ref-link-btn" type="button" data-jump-codex="${escapeHtml(card.id)}">${escapeHtml(card.nameZh)}</button>`;
  }

  _renderCodexRowHtml(card) {
    const isOpen = this.expandedCardId === card.id;
    const subParts = [card.layerGroupLabel, card.kindLabel];
    if (card.hasAsset) subParts.push('含 3D 展品');
    else if (card.hasSources) subParts.push(`${card.sources.length} 条来源`);

    let detailHtml = '';
    if (isOpen) {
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
            const whereHtml = src.where ? ` · 地点：${this._renderCardRefLink(src.where)}` : '';
            const eventHtml = src.event ? ` · 契机：${this._renderCardRefLink(src.event)}` : '';
            const condHtml =
              Array.isArray(src.conditions) && src.conditions.length
                ? ` · 条件：${src.conditions.map((c) => this._renderCardRefLink(c)).join('、')}`
                : '';
            return `<li class="source-chain-item">
              <div class="source-chain-head"><strong>${escapeHtml(viaLabel)}</strong>：${fromHtml}${whereHtml}${eventHtml}${condHtml}</div>
              <p class="source-chain-how">${escapeHtml(src.howZh)}</p>
            </li>`;
          })
          .join('');
        sourcesRow = `<div class="codex-detail-row"><span class="detail-key">获取来源链</span><ul class="source-chain-list">${items}</ul></div>`;
      }

      const revMap = this.codex.reverseRefs.get(card.id);
      const revList = revMap ? Array.from(revMap.values()).slice(0, 14) : [];
      const reverseRow =
        revList.length > 0
          ? `<div class="codex-detail-row"><span class="detail-key">关联衍生</span><div class="detail-val detail-links">${revList.map((c) => this._renderCardRefLink(c.id)).join('')}</div></div>`
          : '';

      const assetRow = card.hasAsset
        ? `<div class="codex-asset-bar">
            <a class="codex-3d-link" href="./asset-viewer.html?asset=${encodeURIComponent(card.asset[1])}&amp;pack=${encodeURIComponent(card.asset[0])}&amp;spin=0">
              在 3D 画廊查看此展品 →
            </a>
          </div>`
        : '';

      detailHtml = `<div class="codex-detail">
        ${aliasRow}
        ${habitatRow}
        ${requiresRow}
        ${sourcesRow}
        ${reverseRow}
        ${assetRow}
      </div>`;
    }

    return `<article id="codex-card-${escapeHtml(card.id)}" class="codex-row ${isOpen ? 'is-open' : ''}">
      <button class="codex-row-trigger" type="button" aria-expanded="${isOpen}" data-toggle-card="${escapeHtml(card.id)}">
        <div class="codex-row-head">
          <h3 class="codex-row-title">${escapeHtml(card.nameZh)}</h3>
          <span class="codex-row-meta">${escapeHtml(subParts.join(' · '))}</span>
        </div>
        <p class="codex-row-summary">${escapeHtml(card.summaryZh)}</p>
      </button>
      ${detailHtml}
    </article>`;
  }

  // --- World Bible & Regions Tab (#world) ---

  selectBibleDoc(docId, updateHash = false) {
    if (!this.bibleDocs.some((d) => d.id === docId)) return;
    this.activeBibleId = docId;
    this._renderWorldBibleSection();
    if (updateHash) {
      try {
        window.history.replaceState(null, '', `#world/${encodeURIComponent(docId)}`);
      } catch {
        // Ignore history restriction.
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  _renderWorldBibleSection() {
    const mainListEl = document.getElementById('world-main-list');
    const appendixListEl = document.getElementById('world-appendix-list');
    const mobileSelect = document.getElementById('mobile-bible-select');
    const articleEl = document.getElementById('world-bible-article');
    if (!articleEl) return;

    const mainDocs = this.bibleDocs.filter((d) => !d.isAppendix);
    const appendixDocs = this.bibleDocs.filter((d) => d.isAppendix);
    const activeDoc = this.bibleDocs.find((d) => d.id === this.activeBibleId) || mainDocs[0] || this.bibleDocs[0];
    if (!activeDoc) return;
    this.activeBibleId = activeDoc.id;

    if (mainListEl) {
      mainListEl.innerHTML = mainDocs
        .map(
          (doc) => `<button class="rail-item ${doc.id === activeDoc.id ? 'is-active' : ''}" type="button" data-bible-id="${escapeHtml(doc.id)}">
            <span class="rail-item-title">${escapeHtml(doc.title)}</span>
            <span class="rail-item-meta">${doc.isRegion ? '地区志' : '世界总览'}</span>
          </button>`
        )
        .join('');
      mainListEl.querySelectorAll('[data-bible-id]').forEach((btn) => {
        btn.addEventListener('click', () => this.selectBibleDoc(btn.dataset.bibleId, true));
      });
    }

    if (appendixListEl) {
      appendixListEl.innerHTML = appendixDocs
        .map(
          (doc) => `<button class="rail-item ${doc.id === activeDoc.id ? 'is-active' : ''}" type="button" data-bible-id="${escapeHtml(doc.id)}">
            <span class="rail-item-title">${escapeHtml(doc.title)}</span>
            <span class="rail-item-meta">编撰规范</span>
          </button>`
        )
        .join('');
      appendixListEl.querySelectorAll('[data-bible-id]').forEach((btn) => {
        btn.addEventListener('click', () => this.selectBibleDoc(btn.dataset.bibleId, true));
      });
    }

    if (mobileSelect) {
      const mainOptions = mainDocs
        .map(
          (doc) =>
            `<option value="${escapeHtml(doc.id)}" ${doc.id === activeDoc.id ? 'selected' : ''}>${escapeHtml(doc.title)}</option>`
        )
        .join('');
      const appOptions = appendixDocs
        .map(
          (doc) =>
            `<option value="${escapeHtml(doc.id)}" ${doc.id === activeDoc.id ? 'selected' : ''}>[附录] ${escapeHtml(doc.title)}</option>`
        )
        .join('');
      mobileSelect.innerHTML = `<optgroup label="世界观与地区志">${mainOptions}</optgroup><optgroup label="编撰附录">${appOptions}</optgroup>`;
    }

    const chapterStrip =
      activeDoc.headings.filter((h) => h.level === 2).length > 0
        ? `<nav class="story-mobile-chapters" aria-label="章节跳转">${activeDoc.headings
            .filter((h) => h.level === 2)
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

    articleEl.querySelectorAll('[data-open-bible]').forEach((btn) => {
      btn.addEventListener('click', () => this.selectBibleDoc(btn.dataset.openBible, true));
    });

    articleEl.querySelectorAll('[data-jump-heading]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.jumpHeading || '');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
    this.annotationDock?.refreshContext();
  }
}

if (typeof document !== 'undefined') {
  new WorldChronicleApp();
}
