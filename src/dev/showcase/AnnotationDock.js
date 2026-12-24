/**
 * @file src/dev/showcase/AnnotationDock.js
 * Bottom-anchored thumb-zone annotation dock and native <dialog> composer/ledger
 * sheet for preview-portal.html, asset-viewer.html, and world-chronicle.html.
 * Designed for one-handed iPhone Safari review with visualViewport keyboard
 * awareness, zero-typing tag chips, and one-tap Agent Markdown/JSON handoff.
 */

import {
  formatCraftTierLabel,
  formatPackDisplayName,
} from './PreviewCapabilities.js';
import {
  SEVERITY_BY_ID,
  SEVERITY_OPTIONS,
  TARGET_TYPE_LABELS,
  buildExportFilename,
  formatForAgentMarkdown,
  getAnnotationStore,
  getTagsForTargetType,
  isAnnotationDispatched,
  summarizeAnnotations,
} from './AnnotationStore.js';
import {
  inferSeverityFromPresets,
  resolveAnnotationPresets,
  resolveIssueCodes,
} from './AnnotationCategoryPresets.js';

const SVG_PENCIL = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.3 2.3a1.6 1.6 0 0 1 2.3 2.3L5.4 12.8l-3.1.8.8-3.1 8.2-8.2z"/></svg>`;
const SVG_BOOK = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 2.5h8.5a1.5 1.5 0 0 1 1.5 1.5v9.5H4.5A1.5 1.5 0 0 1 3 12V2.5z"/><path d="M5.5 5.5h5M5.5 8.5h4"/></svg>`;
const SVG_PREV = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5L5.5 8 10 12.5"/></svg>`;
const SVG_NEXT = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5L10.5 8 6 12.5"/></svg>`;
const SVG_CLOSE = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12"/></svg>`;
const SVG_COPY = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V3.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/></svg>`;
const SVG_CHECK = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3.1 3.1 6.5-6.8"/></svg>`;

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatShortTime(iso) {
  const ts = Date.parse(iso || '');
  if (Number.isNaN(ts)) return '';
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const CRAFT_TIER_ALIASES = Object.freeze({
  v3: 'v3_mastercraft',
  v3_mastercraft: 'v3_mastercraft',
  v2: 'v2_sculpted',
  v2_sculpted: 'v2_sculpted',
  v1: 'v1_legacy',
  v1_legacy: 'v1_legacy',
});

function formatCraftLabel(craft) {
  const raw = String(craft || '').trim();
  if (!raw) return '';
  const key = raw.toLowerCase();
  const normalized = Object.prototype.hasOwnProperty.call(CRAFT_TIER_ALIASES, key)
    ? CRAFT_TIER_ALIASES[key]
    : raw;
  return formatCraftTierLabel(normalized);
}

function formatStyleVariantLabel(variant) {
  const val = String(variant || '').trim().toLowerCase();
  if (val === 'v1' || val === 'varianta') return '主风格';
  if (val === 'v2' || val === 'variantb') return '风格变体';
  return '';
}

function buildContextSummaryParts(target) {
  const parts = [];
  const packLabel = formatPackDisplayName(target?.packId);
  if (packLabel) parts.push(packLabel);
  const craftLabel = formatCraftLabel(target?.context?.craft);
  if (craftLabel) parts.push(craftLabel);
  const variantLabel = formatStyleVariantLabel(
    target?.activeStyleVariant || target?.context?.activeStyleVariant
  );
  if (variantLabel) parts.push(variantLabel);
  if (target?.context?.lighting) parts.push(target.context.lighting);
  const viewPreset = String(target?.context?.viewPreset || '').trim();
  if (viewPreset) parts.push(viewPreset);
  const motionClip = String(
    target?.activeMotionClip || target?.context?.activeMotionClip || ''
  ).trim();
  if (motionClip) {
    const motionLabel = String(target?.context?.activeMotionLabel || '').trim();
    if (motionLabel && motionLabel !== viewPreset) {
      parts.push(`动作: ${motionLabel} [${motionClip}]`);
    } else {
      parts.push(`动作: ${motionClip}`);
    }
  }
  if (!packLabel && target?.category) parts.push(target.category);
  return parts;
}

async function copyTextWithFallback(text, hostElement = null) {
  const value = String(text || '');
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback (important on iOS Safari WebViews/http).
    }
  }
  if (typeof document === 'undefined') return false;
  const container = hostElement && hostElement.isConnected ? hostElement : document.body;
  if (!container) return false;
  const ta = document.createElement('textarea');
  ta.value = value;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '0';
  ta.style.left = '-9999px';
  ta.style.fontSize = '16px';
  ta.style.opacity = '0';
  container.appendChild(ta);
  try {
    ta.focus({ preventScroll: true });
    ta.select();
    ta.setSelectionRange(0, value.length);
    return Boolean(document.execCommand && document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    ta.remove();
  }
}

function downloadJsonFile(jsonText, filename) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}

export class AnnotationDock {
  constructor(options = {}) {
    this.mode = ['asset', 'chronicle', 'portal'].includes(options.mode) ? options.mode : 'portal';
    this.store = options.store || getAnnotationStore();
    this.getTargetContext = typeof options.getTargetContext === 'function' ? options.getTargetContext : () => ({});
    this.onPrev = typeof options.onPrev === 'function' ? options.onPrev : null;
    this.onNext = typeof options.onNext === 'function' ? options.onNext : null;
    this.onOpenCatalog = typeof options.onOpenCatalog === 'function' ? options.onOpenCatalog : null;
    this.onJumpToRecord = typeof options.onJumpToRecord === 'function' ? options.onJumpToRecord : null;

    this.activeTab = 'compose';
    this.draftSeverity = 'P1';
    this._severityUserPinned = false;
    this.draftTags = new Set();
    this.draftIssueCodes = new Set();
    this.draftNote = '';
    this._generalTagsExpanded = false;
    this._activePresetGroupId = '';
    this.editingId = null;
    this.editingTargetSnapshot = null;

    this.ledgerStatusFilter = 'open';
    this._ledgerStatusUserPinned = false;
    this.ledgerFilter = 'all';
    this.ledgerTagFilter = '';
    this.ledgerSearch = '';
    this.includeDispatchedInExport = false;
    this._recentExportedOpenIds = [];
    this._recentExportVerb = '复制';
    this._confirmClearArmed = false;
    this._confirmClearTimer = null;
    this._toastTimer = null;
    this._isComposing = false;
    this._mounted = false;

    this._unsubStore = null;
    this._vvHandler = null;
  }

  mount() {
    if (this._mounted || typeof document === 'undefined' || !document.body) return this;
    this._mounted = true;
    this._buildDom();
    this._bindEvents();
    this._unsubStore = this.store.subscribe(() => {
      this.refreshContext();
      if (this.isOpen()) {
        this._renderComposeHistory();
        this._renderLedger();
        this._syncSheetCounts();
      }
    });
    this.refreshContext();
    return this;
  }

  isOpen() {
    return Boolean(this.dialogEl && this.dialogEl.open);
  }

  _resolveCurrentTarget() {
    const raw = this.getTargetContext() || {};
    const viewport =
      typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '';
    const fallbackUrl =
      typeof window !== 'undefined'
        ? `./${window.location.pathname.split('/').pop() || 'preview-portal.html'}${window.location.search}${window.location.hash}`
        : '';
    const rawCtx = raw.context && typeof raw.context === 'object' ? raw.context : {};
    const targetType = raw.targetType || 'page';
    const rawVariant = String(raw.activeStyleVariant ?? rawCtx.activeStyleVariant ?? '')
      .trim()
      .toLowerCase();
    const activeStyleVariant =
      rawVariant === 'v2' || rawVariant === 'variantb'
        ? 'v2'
        : rawVariant === 'v1' || rawVariant === 'varianta'
          ? 'v1'
          : null;
    const activeMotionClip =
      String(raw.activeMotionClip ?? rawCtx.activeMotionClip ?? '').trim() || null;
    const activeMotionLabel = String(raw.activeMotionLabel ?? rawCtx.activeMotionLabel ?? '').trim();

    const presetInfo =
      targetType === 'asset'
        ? resolveAnnotationPresets({
            presetGroup: raw.presetGroup,
            assetCategory: raw.assetCategory,
            category: raw.category,
            domain: raw.domain,
            domainLabel: raw.domainLabel,
            subCategory: raw.subCategory,
            showcaseGroup: raw.showcaseGroup,
            packId: raw.packId,
            targetId: raw.targetId,
          })
        : null;

    const context = {
      craft: String(rawCtx.craft || '').trim(),
      lighting: String(rawCtx.lighting || '').trim(),
      viewPreset: String(rawCtx.viewPreset || '').trim(),
      cameraPose: rawCtx.cameraPose || null,
      url: String(rawCtx.url || fallbackUrl).trim(),
      page: String(rawCtx.page || this.mode).trim(),
      tab: String(rawCtx.tab || '').trim(),
      viewport: String(rawCtx.viewport || viewport).trim(),
    };
    if (activeStyleVariant) context.activeStyleVariant = activeStyleVariant;
    if (activeMotionClip) context.activeMotionClip = activeMotionClip;
    if (activeMotionLabel) context.activeMotionLabel = activeMotionLabel;

    return {
      targetType,
      targetId: String(raw.targetId || 'page').trim(),
      targetName: String(raw.targetName || '当前页面').trim(),
      packId: String(raw.packId || '').trim(),
      category: String(raw.category || '').trim(),
      assetCategory: String(raw.assetCategory || '').trim(),
      domain: String(raw.domain || '').trim(),
      domainLabel: String(raw.domainLabel || '').trim(),
      subCategory: String(raw.subCategory || '').trim(),
      presetGroup: presetInfo ? presetInfo.groupId : '',
      activeStyleVariant,
      activeMotionClip,
      indexLabel: String(raw.indexLabel || '').trim(),
      context,
    };
  }

  _buildDom() {
    this.dockWrapEl = document.createElement('div');
    this.dockWrapEl.className = 'ad-dock-wrap';
    this.dockWrapEl.dataset.adMode = this.mode;

    this.pageToastEl = document.createElement('div');
    this.pageToastEl.className = 'ad-toast';
    this.pageToastEl.setAttribute('role', 'status');
    this.pageToastEl.setAttribute('aria-live', 'polite');

    const dockEl = document.createElement('div');
    dockEl.className = `ad-dock ad-dock--${this.mode}`;
    dockEl.setAttribute('role', 'region');
    dockEl.setAttribute('aria-label', '快捷批注底栏');

    if (this.mode === 'asset') {
      dockEl.innerHTML = `
        <button type="button" class="ad-dock-btn ad-dock-step" data-ad-action="prev" aria-label="上一件展品" title="上一件展品">
          ${SVG_PREV}
        </button>
        <button type="button" class="ad-dock-target" data-ad-action="catalog" title="打开素材目录">
          <span class="ad-dock-target-name" data-ad-slot="target-name">选择展品预览</span>
          <span class="ad-dock-target-sub" data-ad-slot="target-sub">素材目录</span>
        </button>
        <button type="button" class="ad-dock-btn ad-dock-step" data-ad-action="next" aria-label="下一件展品" title="下一件展品">
          ${SVG_NEXT}
        </button>
        <button type="button" class="ad-dock-btn ad-dock-primary" data-ad-action="compose" aria-label="给当前展品打批注">
          ${SVG_PENCIL}
          <span>批注</span>
          <span class="ad-dock-count" data-ad-slot="item-count" hidden>0</span>
        </button>
        <button type="button" class="ad-dock-btn ad-dock-ledger" data-ad-action="ledger" aria-label="打开批注本">
          ${SVG_BOOK}
          <span class="ad-dock-ledger-label">批注本</span>
          <span class="ad-dock-count" data-ad-slot="total-count">0</span>
        </button>
      `;
    } else if (this.mode === 'chronicle') {
      dockEl.innerHTML = `
        <div class="ad-dock-target ad-dock-target--static">
          <span class="ad-dock-target-name" data-ad-slot="target-name">故事与世界典藏</span>
          <span class="ad-dock-target-sub" data-ad-slot="target-sub">当前阅读对象</span>
        </div>
        <button type="button" class="ad-dock-btn ad-dock-primary" data-ad-action="compose" aria-label="给当前阅读项打批注">
          ${SVG_PENCIL}
          <span>打批注</span>
          <span class="ad-dock-count" data-ad-slot="item-count" hidden>0</span>
        </button>
        <button type="button" class="ad-dock-btn ad-dock-ledger" data-ad-action="ledger" aria-label="打开批注本">
          ${SVG_BOOK}
          <span class="ad-dock-ledger-label">批注本</span>
          <span class="ad-dock-count" data-ad-slot="total-count">0</span>
        </button>
      `;
    } else {
      dockEl.innerHTML = `
        <button type="button" class="ad-dock-btn ad-dock-ledger" style="flex:1;justify-content:flex-start;" data-ad-action="ledger" aria-label="打开批注本">
          ${SVG_BOOK}
          <span>批注本</span>
          <span class="ad-dock-count" data-ad-slot="total-count">0</span>
        </button>
        <button type="button" class="ad-dock-btn ad-dock-ledger" data-ad-action="quick-copy" aria-label="一键复制全部批注汇总给 Agent">
          ${SVG_COPY}
          <span>复制汇总</span>
        </button>
        <button type="button" class="ad-dock-btn ad-dock-primary" data-ad-action="compose" aria-label="给展馆首页打批注">
          ${SVG_PENCIL}
          <span>首页批注</span>
          <span class="ad-dock-count" data-ad-slot="item-count" hidden>0</span>
        </button>
      `;
    }

    this.dockEl = dockEl;
    this.dockWrapEl.appendChild(this.pageToastEl);
    this.dockWrapEl.appendChild(this.dockEl);
    document.body.appendChild(this.dockWrapEl);

    // Native <dialog> Bottom Sheet
    const dialog = document.createElement('dialog');
    dialog.className = 'ad-sheet';
    dialog.setAttribute('closedby', 'any');
    dialog.setAttribute('aria-label', '展馆批注与批注本');

    const supportsShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    dialog.innerHTML = `
      <div class="ad-sheet-handle-row" data-ad-slot="handle">
        <span class="ad-sheet-handle" aria-hidden="true"></span>
      </div>
      <div class="ad-sheet-header">
        <div class="ad-sheet-tabs" role="tablist" aria-label="批注面板切换">
          <button type="button" class="ad-sheet-tab is-active" role="tab" aria-selected="true" data-ad-tab="compose">写批注</button>
          <button type="button" class="ad-sheet-tab" role="tab" aria-selected="false" data-ad-tab="ledger">
            全部批注 (<span data-ad-slot="sheet-total-count">0</span>)
          </button>
        </div>
        <button type="button" class="ad-sheet-close" data-ad-action="close" aria-label="关闭批注面板" title="关闭">
          ${SVG_CLOSE}
        </button>
      </div>

      <div class="ad-sheet-body" data-ad-slot="body">
        <section class="ad-panel" data-ad-panel="compose" aria-label="编写批注">
          <div class="ad-editing-banner" data-ad-slot="editing-banner" hidden>
            <span>正在编辑已有批注</span>
            <button type="button" class="ad-link-btn" data-ad-action="cancel-edit">取消编辑</button>
          </div>

          <div class="ad-target-strip">
            <div class="ad-target-title-row">
              <h2 class="ad-target-title" data-ad-slot="compose-title">当前对象</h2>
              <span class="ad-target-type" data-ad-slot="compose-type">展馆页面</span>
            </div>
            <div class="ad-target-meta" data-ad-slot="compose-meta"></div>
          </div>

          <div class="ad-field-group">
            <span class="ad-field-label" id="ad-sev-label">严重程度</span>
            <div class="ad-severity-group" role="radiogroup" aria-labelledby="ad-sev-label" data-ad-slot="severity-group">
              ${SEVERITY_OPTIONS.map(
                (opt) => `
                <button
                  type="button"
                  class="ad-severity-btn"
                  role="radio"
                  aria-checked="${opt.id === 'P1' ? 'true' : 'false'}"
                  data-severity="${opt.id}"
                >${escapeHtml(opt.shortLabel === '好评' ? '好评' : opt.id === 'P0' ? 'P0 必改' : opt.id === 'P1' ? 'P1 明显' : 'P2 细化')}</button>`
              ).join('')}
            </div>
          </div>

          <div class="ad-field-group">
            <div class="ad-field-head">
              <span class="ad-field-label" data-ad-slot="tag-group-heading">快捷问题标签（可多选，免打字直接保存）</span>
              <span class="ad-cat-badge" data-ad-slot="category-badge" hidden></span>
            </div>
            <div class="ad-tag-grid" data-ad-slot="tag-grid" role="group" aria-label="问题分类标签"></div>
            <div class="ad-general-wrap" data-ad-slot="general-tags-wrap" hidden>
              <button
                type="button"
                class="ad-general-toggle"
                data-ad-action="toggle-general-tags"
                aria-expanded="false"
              >
                <span data-ad-slot="general-toggle-label">通用问题</span>
                <span class="ad-general-toggle-count" data-ad-slot="general-toggle-count" hidden>0</span>
                <span class="ad-general-chevron" aria-hidden="true">▾</span>
              </button>
              <div
                class="ad-tag-grid ad-tag-grid--secondary"
                data-ad-slot="general-tag-grid"
                role="group"
                aria-label="通用问题标签"
                hidden
              ></div>
            </div>
          </div>

          <div class="ad-field-group">
            <label class="ad-field-label" for="ad-note-input">补充说明（选填）</label>
            <textarea
              id="ad-note-input"
              class="ad-textarea"
              rows="3"
              placeholder="补充具体位置或修改想法（选填，也可只选标签直接保存）"
              data-ad-slot="note-input"
            ></textarea>
            <p class="ad-form-error" data-ad-slot="form-error" role="alert" hidden></p>
          </div>

          <div class="ad-current-history" data-ad-slot="current-history" hidden>
            <h3 class="ad-section-subtitle" data-ad-slot="current-history-title">当前项已有批注</h3>
            <div class="ad-list" data-ad-slot="current-history-list"></div>
          </div>
        </section>

        <section class="ad-panel" data-ad-panel="ledger" aria-label="全部批注本" hidden>
          <div class="ad-ledger-controls">
            <div class="ad-status-bar" role="tablist" aria-label="批注处理状态筛选" data-ad-slot="status-bar">
              <button type="button" class="ad-status-tab" role="tab" aria-selected="false" data-ad-status="open">
                <span>未处理</span>
                <span class="ad-status-tab-num" data-ad-slot="status-count-open">0</span>
              </button>
              <button type="button" class="ad-status-tab" role="tab" aria-selected="false" data-ad-status="dispatched">
                <span>已提交处理</span>
                <span class="ad-status-tab-num" data-ad-slot="status-count-dispatched">0</span>
              </button>
              <button type="button" class="ad-status-tab" role="tab" aria-selected="false" data-ad-status="all">
                <span>全部</span>
                <span class="ad-status-tab-num" data-ad-slot="status-count-all">0</span>
              </button>
            </div>

            <div class="ad-summary-strip" data-ad-slot="summary-strip" hidden>
              <p class="ad-summary-label">高频共性问题（点按筛选）</p>
              <div class="ad-summary-tags" data-ad-slot="summary-tags"></div>
            </div>

            <div class="ad-filter-bar" role="tablist" aria-label="批注筛选" data-ad-slot="filter-bar">
              <button type="button" class="ad-filter-btn is-active" role="tab" aria-selected="true" data-ad-filter="all">全部</button>
              <button type="button" class="ad-filter-btn" role="tab" aria-selected="false" data-ad-filter="P0">P0</button>
              <button type="button" class="ad-filter-btn" role="tab" aria-selected="false" data-ad-filter="P1">P1</button>
              <button type="button" class="ad-filter-btn" role="tab" aria-selected="false" data-ad-filter="asset">资产</button>
              <button type="button" class="ad-filter-btn" role="tab" aria-selected="false" data-ad-filter="narrative">剧情与设定</button>
            </div>
            <input
              type="search"
              class="ad-search-input"
              placeholder="搜名称、素材包、标签、批次或批注内容..."
              aria-label="搜索全部批注"
              data-ad-slot="ledger-search"
            />
          </div>

          <div class="ad-list" data-ad-slot="ledger-list"></div>
        </section>
      </div>

      <div class="ad-toast ad-toast--in-sheet" data-ad-slot="sheet-toast" role="status" aria-live="polite"></div>

      <footer class="ad-sheet-footer" data-ad-footer="compose">
        <div class="ad-footer-row" data-ad-slot="compose-actions">
          <button type="button" class="ad-btn-secondary" data-ad-action="save-only" hidden>保存</button>
          <button type="button" class="ad-btn-primary" data-ad-action="save-primary">保存批注</button>
        </div>
      </footer>

      <footer class="ad-sheet-footer" data-ad-footer="ledger" hidden>
        <div class="ad-dispatch-prompt" data-ad-slot="dispatch-prompt" hidden>
          <span class="ad-dispatch-prompt-text" data-ad-slot="dispatch-prompt-text">已复制新批注</span>
          <button type="button" class="ad-dispatch-prompt-btn" data-ad-action="mark-copied-dispatched">
            ${SVG_CHECK}
            <span data-ad-slot="dispatch-prompt-btn-label">标记这 0 条为已提交</span>
          </button>
        </div>
        <div class="ad-footer-row">
          <button type="button" class="ad-btn-primary" data-ad-action="copy-agent">
            ${SVG_COPY}
            <span data-ad-slot="copy-agent-label">一键复制未处理给 Agent (0 条)</span>
          </button>
        </div>
        <div class="ad-handoff-scope-row" data-ad-slot="handoff-scope-row" hidden>
          <label class="ad-include-toggle" data-ad-slot="include-dispatched-wrap">
            <input type="checkbox" class="ad-include-checkbox" data-ad-slot="include-dispatched" />
            <span>含已提交</span>
          </label>
          <span class="ad-scope-hint" data-ad-slot="scope-hint" hidden></span>
          <button type="button" class="ad-quick-dispatch-btn" data-ad-action="mark-all-open" hidden>
            标记当前未处理为已提交
          </button>
        </div>
        <div class="ad-handoff-utils">
          <button type="button" class="ad-btn-secondary" data-ad-action="export-json">导出 JSON</button>
          <button type="button" class="ad-btn-secondary" data-ad-action="share-json" ${supportsShare ? '' : 'hidden'}>iOS 分享</button>
          <button type="button" class="ad-btn-secondary" data-ad-action="import-json">导入合并</button>
          <button type="button" class="ad-btn-secondary" data-ad-action="clear-all">清空</button>
        </div>
        <input type="file" accept=".json,application/json" data-ad-slot="import-file" hidden />
      </footer>
    `;

    this.dialogEl = dialog;
    document.body.appendChild(this.dialogEl);
  }

  _q(sel) {
    return this.dialogEl ? this.dialogEl.querySelector(sel) : null;
  }

  _qd(sel) {
    return this.dockEl ? this.dockEl.querySelector(sel) : null;
  }

  _bindEvents() {
    // Bottom dock clicks
    this.dockEl.addEventListener('click', async (event) => {
      const btn = event.target.closest('[data-ad-action]');
      if (!btn || btn.disabled) return;
      const action = btn.dataset.adAction;
      if (action === 'prev') {
        this.onPrev?.();
      } else if (action === 'next') {
        this.onNext?.();
      } else if (action === 'catalog') {
        this.onOpenCatalog?.();
      } else if (action === 'compose') {
        this.openSheet('compose');
      } else if (action === 'ledger') {
        this.openSheet('ledger');
      } else if (action === 'quick-copy') {
        await this._handleCopyAgent(false);
      }
    });

    // Sheet tab switching
    this.dialogEl.querySelectorAll('[data-ad-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setTab(btn.dataset.adTab || 'compose');
      });
    });

    // Close button
    this._q('[data-ad-action="close"]')?.addEventListener('click', () => {
      this.closeSheet();
    });

    // Cancel edit
    this._q('[data-ad-action="cancel-edit"]')?.addEventListener('click', () => {
      this._resetDraft(false);
      this._renderComposePanel();
    });

    // Severity segmented radios
    this._q('[data-ad-slot="severity-group"]')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-severity]');
      if (!btn) return;
      this.draftSeverity = btn.dataset.severity || 'P1';
      this._severityUserPinned = true;
      this._syncSeverityUi();
    });

    // Tag chips toggle (primary category chips + collapsible general chips)
    const onTagChipClick = (event) => {
      const chip = event.target.closest('[data-ad-tag]');
      if (!chip) return;
      const tag = chip.dataset.adTag;
      if (!tag) return;
      const code = chip.dataset.adCode || '';
      if (this.draftTags.has(tag)) {
        this.draftTags.delete(tag);
        if (code) this.draftIssueCodes.delete(code);
      } else {
        this.draftTags.add(tag);
        if (code) this.draftIssueCodes.add(code);
      }
      chip.setAttribute('aria-pressed', String(this.draftTags.has(tag)));
      this._syncGeneralTagsToggleUi();
      if (!this._severityUserPinned) {
        this.draftSeverity = inferSeverityFromPresets(
          [...this.draftIssueCodes, ...this.draftTags],
          { groupId: this._activePresetGroupId, fallback: 'P1' }
        );
        this._syncSeverityUi();
      }
      this._clearFormError();
    };
    this._q('[data-ad-slot="tag-grid"]')?.addEventListener('click', onTagChipClick);
    this._q('[data-ad-slot="general-tag-grid"]')?.addEventListener('click', onTagChipClick);

    // Collapsible secondary general tags toggle
    this._q('[data-ad-action="toggle-general-tags"]')?.addEventListener('click', () => {
      this._generalTagsExpanded = !this._generalTagsExpanded;
      this._syncGeneralTagsToggleUi();
    });

    // Note textarea (IME-safe + scroll into view on iOS focus)
    const noteEl = this._q('[data-ad-slot="note-input"]');
    if (noteEl) {
      noteEl.addEventListener('compositionstart', () => {
        this._isComposing = true;
      });
      noteEl.addEventListener('compositionend', () => {
        this._isComposing = false;
      });
      noteEl.addEventListener('input', () => {
        this.draftNote = noteEl.value;
        this._clearFormError();
      });
      noteEl.addEventListener('focus', () => {
        setTimeout(() => {
          this._syncVisualViewport();
          try {
            noteEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          } catch {
            // Ignore scrollIntoView errors.
          }
        }, 120);
      });
      noteEl.addEventListener('keydown', (event) => {
        if (this._isComposing || event.isComposing) return;
        if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
          event.preventDefault();
          this._handleSave({ advanceNext: false });
        }
      });
    }

    // Compose save buttons
    this._q('[data-ad-action="save-only"]')?.addEventListener('click', () => {
      this._handleSave({ advanceNext: false });
    });
    this._q('[data-ad-action="save-primary"]')?.addEventListener('click', () => {
      const advanceNext = this.mode === 'asset' && !this.editingId && Boolean(this.onNext);
      this._handleSave({ advanceNext });
    });

    // Ledger status segmented control
    this._q('[data-ad-slot="status-bar"]')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-ad-status]');
      if (!btn) return;
      const nextStatus = btn.dataset.adStatus || 'all';
      this.ledgerStatusFilter = ['open', 'dispatched', 'all'].includes(nextStatus)
        ? nextStatus
        : 'all';
      this._ledgerStatusUserPinned = true;
      this._renderLedger();
    });

    // Ledger filters & search
    this._q('[data-ad-slot="filter-bar"]')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-ad-filter]');
      if (!btn) return;
      this.ledgerFilter = btn.dataset.adFilter || 'all';
      this.dialogEl.querySelectorAll('[data-ad-filter]').forEach((item) => {
        const active = item.dataset.adFilter === this.ledgerFilter;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
      });
      this._renderLedgerList();
    });

    // Include dispatched toggle for full backup exports
    const includeDispatchedEl = this._q('[data-ad-slot="include-dispatched"]');
    if (includeDispatchedEl) {
      includeDispatchedEl.addEventListener('change', () => {
        this.includeDispatchedInExport = Boolean(includeDispatchedEl.checked);
        this._syncSheetCounts();
      });
    }

    // One-tap mark-dispatched actions
    this._q('[data-ad-action="mark-copied-dispatched"]')?.addEventListener('click', () => {
      this._handleMarkRecentCopiedDispatched();
    });
    this._q('[data-ad-action="mark-all-open"]')?.addEventListener('click', () => {
      this._handleMarkAllOpenDispatched();
    });

    this._q('[data-ad-slot="summary-tags"]')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-summary-tag]');
      if (!btn) return;
      const tag = btn.dataset.summaryTag || '';
      this.ledgerTagFilter = this.ledgerTagFilter === tag ? '' : tag;
      this._renderLedger();
    });

    const searchEl = this._q('[data-ad-slot="ledger-search"]');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        this.ledgerSearch = String(searchEl.value || '').trim().toLowerCase();
        this._renderLedgerList();
      });
    }

    // Delegated row actions (both current-history and ledger list)
    this._q('[data-ad-slot="body"]')?.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-row-action]');
      if (!btn) return;
      const action = btn.dataset.rowAction;
      const id = btn.dataset.recordId;
      if (!id) return;
      const rec = this.store.getById(id);
      if (!rec) return;

      if (action === 'edit') {
        this._beginEdit(rec);
      } else if (action === 'mark-dispatched') {
        this.store.markDispatched(id);
        this.showToast('已标记为「已提交处理」，后续导出自动跳过');
      } else if (action === 'reopen') {
        this.store.reopenAnnotation(id);
        this.showToast('已标为「未处理」，将纳入下次提交');
      } else if (action === 'delete') {
        this.store.remove(id);
        if (this.editingId === id) {
          this._resetDraft(false);
          this._renderComposePanel();
        }
        this.showToast('已删除该条批注');
      } else if (action === 'jump') {
        this.closeSheet();
        const handled = this.onJumpToRecord ? Boolean(this.onJumpToRecord(rec)) : false;
        if (!handled && rec.context?.url && typeof window !== 'undefined') {
          window.location.href = rec.context.url;
        }
      }
    });

    // Handoff actions
    this._q('[data-ad-action="copy-agent"]')?.addEventListener('click', async () => {
      await this._handleCopyAgent(true);
    });
    this._q('[data-ad-action="export-json"]')?.addEventListener('click', () => {
      this._handleExportJson();
    });
    this._q('[data-ad-action="share-json"]')?.addEventListener('click', async () => {
      await this._handleShareJson();
    });
    this._q('[data-ad-action="import-json"]')?.addEventListener('click', () => {
      const input = this._q('[data-ad-slot="import-file"]');
      if (input) {
        input.value = '';
        input.click();
      }
    });
    this._q('[data-ad-slot="import-file"]')?.addEventListener('change', async (event) => {
      const file = event.target?.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const res = this.store.importJson(text);
        const reconcilePart =
          res.reconciled > 0 ? `，自动识别 ${res.reconciled} 条已提交` : '';
        this.showToast(`导入合并完成：新增 ${res.added} 条，更新 ${res.updated} 条${reconcilePart}`);
      } catch (err) {
        this.showToast(err?.message || '导入失败：请检查 JSON 文件格式');
      }
    });
    this._q('[data-ad-action="clear-all"]')?.addEventListener('click', () => {
      this._handleClearAll();
    });

    // Native <dialog> close lifecycle cleanup
    this.dialogEl.addEventListener('close', () => {
      this._detachVisualViewport();
      this._disarmClearConfirm();
      this._ledgerStatusUserPinned = false;
      this.includeDispatchedInExport = false;
      this._recentExportedOpenIds = [];
      this.dialogEl.classList.remove('is-kb-open');
      this.dialogEl.style.removeProperty('--ad-kb-inset');
      this.dialogEl.style.removeProperty('--ad-vv-height');
    });

    // Progressive-enhancement light dismiss fallback for Safari (missing HTMLDialogElement.closedBy)
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (ev) => {
        const rect = this.dialogEl.getBoundingClientRect();
        return ev.clientX < rect.left || ev.clientX > rect.right || ev.clientY < rect.top || ev.clientY > rect.bottom;
      };
      this.dialogEl.addEventListener('pointerdown', (ev) => {
        pressedOutside = isOutside(ev);
      });
      this.dialogEl.addEventListener('pointerup', (ev) => {
        if (pressedOutside && isOutside(ev)) {
          this.closeSheet();
        }
        pressedOutside = false;
      });
    }

    // Gentle swipe-down on handle bar to dismiss on touch devices
    const handleRow = this._q('[data-ad-slot="handle"]');
    if (handleRow) {
      let startY = 0;
      handleRow.addEventListener(
        'touchstart',
        (ev) => {
          if (ev.touches.length === 1) startY = ev.touches[0].clientY;
        },
        { passive: true }
      );
      handleRow.addEventListener(
        'touchend',
        (ev) => {
          const endY = ev.changedTouches?.[0]?.clientY ?? startY;
          if (endY - startY > 44) {
            this.closeSheet();
          }
        },
        { passive: true }
      );
    }
  }

  _syncVisualViewport() {
    if (!this.dialogEl || typeof window === 'undefined') return;
    const vv = window.visualViewport;
    if (!vv) return;
    const height = Math.max(240, Math.round(vv.height));
    const kbInset = Math.max(0, Math.round(window.innerHeight - (vv.height + vv.offsetTop)));
    this.dialogEl.style.setProperty('--ad-vv-height', `${height}px`);
    this.dialogEl.style.setProperty('--ad-kb-inset', `${kbInset}px`);
    this.dialogEl.classList.toggle('is-kb-open', kbInset > 60);
  }

  _attachVisualViewport() {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    this._detachVisualViewport();
    this._vvHandler = () => this._syncVisualViewport();
    window.visualViewport.addEventListener('resize', this._vvHandler);
    window.visualViewport.addEventListener('scroll', this._vvHandler);
    this._syncVisualViewport();
  }

  _detachVisualViewport() {
    if (this._vvHandler && typeof window !== 'undefined' && window.visualViewport) {
      window.visualViewport.removeEventListener('resize', this._vvHandler);
      window.visualViewport.removeEventListener('scroll', this._vvHandler);
    }
    this._vvHandler = null;
  }

  refreshContext() {
    if (!this._mounted) return;
    const target = this._resolveCurrentTarget();
    const statusCounts = this.store.countByStatus();
    const targetStatus = this.store.getTargetStatusSummary(target.targetType, target.targetId);

    const nameEl = this._qd('[data-ad-slot="target-name"]');
    const subEl = this._qd('[data-ad-slot="target-sub"]');
    const composeBtn = this._qd('[data-ad-action="compose"]');
    const ledgerBtn = this._qd('[data-ad-action="ledger"]');
    const itemBadge = this._qd('[data-ad-slot="item-count"]');
    const totalBadge = this._qd('[data-ad-slot="total-count"]');
    const quickCopyBtn = this._qd('[data-ad-action="quick-copy"]');

    if (nameEl) {
      nameEl.textContent = target.targetName || '当前对象';
    }
    if (subEl) {
      if (this.mode === 'asset') {
        const subParts = [];
        if (target.indexLabel) subParts.push(target.indexLabel);
        const craft = formatCraftLabel(target.context.craft);
        if (craft) subParts.push(craft);
        subEl.textContent = subParts.length ? subParts.join(' / ') : '点按展开目录';
      } else {
        const typeLabel = TARGET_TYPE_LABELS[target.targetType] || '当前条目';
        const packLabel = formatPackDisplayName(target.packId);
        subEl.textContent = packLabel ? `${typeLabel} / ${packLabel}` : typeLabel;
      }
    }

    const dispatchedOnlyOnTarget = targetStatus.open === 0 && targetStatus.dispatched > 0;
    if (composeBtn) {
      composeBtn.classList.toggle('is-dispatched-only', dispatchedOnlyOnTarget);
      if (targetStatus.open > 0) {
        composeBtn.setAttribute(
          'aria-label',
          `给当前对象打批注（已有 ${targetStatus.open} 条待处理）`
        );
      } else if (dispatchedOnlyOnTarget) {
        composeBtn.setAttribute(
          'aria-label',
          `当前对象已有 ${targetStatus.dispatched} 条已提交处理批注，点按可继续补充新批注`
        );
      } else {
        composeBtn.setAttribute('aria-label', '给当前对象打批注');
      }
    }

    if (itemBadge) {
      itemBadge.classList.toggle('is-dispatched-only', dispatchedOnlyOnTarget);
      if (targetStatus.open > 0) {
        itemBadge.textContent = String(targetStatus.open);
        itemBadge.hidden = false;
      } else if (dispatchedOnlyOnTarget) {
        itemBadge.innerHTML = `${SVG_CHECK}<span class="ad-dock-dispatched-word">已提交</span>`;
        itemBadge.hidden = false;
      } else {
        itemBadge.textContent = '0';
        itemBadge.hidden = true;
      }
    }

    const allDispatched = statusCounts.open === 0 && statusCounts.total > 0;
    if (totalBadge) {
      totalBadge.classList.toggle('is-all-dispatched', allDispatched);
      if (statusCounts.open > 0) {
        totalBadge.textContent = String(statusCounts.open);
      } else if (allDispatched) {
        totalBadge.innerHTML = `${SVG_CHECK}<span>${statusCounts.total}</span>`;
      } else {
        totalBadge.textContent = '0';
      }
    }
    if (ledgerBtn) {
      if (statusCounts.open > 0) {
        ledgerBtn.setAttribute(
          'aria-label',
          `打开批注本（未处理 ${statusCounts.open} 条，共 ${statusCounts.total} 条）`
        );
      } else if (allDispatched) {
        ledgerBtn.setAttribute(
          'aria-label',
          `打开批注本（${statusCounts.total} 条历史批注均已提交处理）`
        );
      } else {
        ledgerBtn.setAttribute('aria-label', '打开批注本');
      }
    }
    if (quickCopyBtn) {
      quickCopyBtn.disabled = statusCounts.total === 0;
    }

    if (this.isOpen() && !this.editingId) {
      const activeTarget = this._renderComposeTargetStrip();
      if (activeTarget.targetType === 'asset' && activeTarget.presetGroup !== this._activePresetGroupId) {
        this._renderComposeTagChips(activeTarget);
      }
      this._syncSheetCounts();
    }
  }

  openSheet(tab = 'compose') {
    if (!this._mounted || !this.dialogEl) return;
    if (tab === 'compose' && !this.editingId) {
      this._resetDraft(false);
    }
    this.setTab(tab);
    this._syncSheetCounts();
    if (!this.dialogEl.open) {
      if (typeof this.dialogEl.showModal === 'function') {
        this.dialogEl.showModal();
      } else {
        this.dialogEl.setAttribute('open', '');
      }
      this._attachVisualViewport();
    }
  }

  closeSheet() {
    if (!this.dialogEl || !this.dialogEl.open) return;
    if (typeof this.dialogEl.close === 'function') {
      this.dialogEl.close();
    } else {
      this.dialogEl.removeAttribute('open');
    }
  }

  setTab(tab) {
    const valid = tab === 'ledger' ? 'ledger' : 'compose';
    this.activeTab = valid;

    this.dialogEl.querySelectorAll('[data-ad-tab]').forEach((btn) => {
      const active = btn.dataset.adTab === valid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    this.dialogEl.querySelectorAll('[data-ad-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.adPanel !== valid;
    });

    this.dialogEl.querySelectorAll('[data-ad-footer]').forEach((footer) => {
      footer.hidden = footer.dataset.adFooter !== valid;
    });

    if (valid === 'compose') {
      this._renderComposePanel();
    } else {
      if (!this._ledgerStatusUserPinned) {
        this.ledgerStatusFilter = this.store.countOpen() > 0 ? 'open' : 'all';
      }
      this._renderLedger();
    }

    const bodyEl = this._q('[data-ad-slot="body"]');
    if (bodyEl) bodyEl.scrollTop = 0;
  }

  _getPendingCopiedOpenIds() {
    if (!this._recentExportedOpenIds.length) return [];
    const openIdSet = new Set(this.store.listOpen().map((r) => r.id));
    const activeIds = this._recentExportedOpenIds.filter((id) => openIdSet.has(id));
    if (activeIds.length !== this._recentExportedOpenIds.length) {
      this._recentExportedOpenIds = activeIds;
    }
    return activeIds;
  }

  _syncSheetCounts() {
    const counts = this.store.countByStatus();
    const { total, open, dispatched } = counts;
    const onlyOpen = !this.includeDispatchedInExport;
    const exportCount = onlyOpen ? open : total;

    const sheetCountEl = this._q('[data-ad-slot="sheet-total-count"]');
    if (sheetCountEl) sheetCountEl.textContent = String(total);

    const openNumEl = this._q('[data-ad-slot="status-count-open"]');
    const dispatchedNumEl = this._q('[data-ad-slot="status-count-dispatched"]');
    const allNumEl = this._q('[data-ad-slot="status-count-all"]');
    if (openNumEl) openNumEl.textContent = String(open);
    if (dispatchedNumEl) dispatchedNumEl.textContent = String(dispatched);
    if (allNumEl) allNumEl.textContent = String(total);

    const copyBtn = this._q('[data-ad-action="copy-agent"]');
    const copyLabelEl = this._q('[data-ad-slot="copy-agent-label"]');
    const exportBtn = this._q('[data-ad-action="export-json"]');
    const shareBtn = this._q('[data-ad-action="share-json"]');
    const clearBtn = this._q('[data-ad-action="clear-all"]');

    if (copyLabelEl) {
      if (onlyOpen) {
        if (open > 0) {
          copyLabelEl.textContent = `一键复制未处理给 Agent (${open} 条)`;
        } else if (dispatched > 0) {
          copyLabelEl.textContent = `暂无待处理新批注（${dispatched} 条已提交）`;
        } else {
          copyLabelEl.textContent = '一键复制未处理给 Agent (0 条)';
        }
      } else {
        copyLabelEl.textContent = `复制全部批注给 Agent (${total} 条，含已提交)`;
      }
    }

    const noExportable = exportCount === 0;
    if (copyBtn) copyBtn.disabled = noExportable;
    if (exportBtn) exportBtn.disabled = noExportable;
    if (shareBtn) shareBtn.disabled = noExportable;
    if (clearBtn) clearBtn.disabled = total === 0;

    // Post-copy/export one-tap dispatch confirmation bar
    const pendingCopied = this._getPendingCopiedOpenIds();
    const promptEl = this._q('[data-ad-slot="dispatch-prompt"]');
    const promptTextEl = this._q('[data-ad-slot="dispatch-prompt-text"]');
    const promptBtnLabelEl = this._q('[data-ad-slot="dispatch-prompt-btn-label"]');
    const showPrompt = pendingCopied.length > 0;
    if (promptEl) promptEl.hidden = !showPrompt;
    if (showPrompt) {
      if (promptTextEl) {
        promptTextEl.textContent = `已${this._recentExportVerb} ${pendingCopied.length} 条新批注`;
      }
      if (promptBtnLabelEl) {
        promptBtnLabelEl.textContent = `标记这 ${pendingCopied.length} 条为已提交`;
      }
    }

    // Export scope toggle ("含已提交") + quick "标记当前未处理为已提交" action
    const scopeRowEl = this._q('[data-ad-slot="handoff-scope-row"]');
    const includeWrapEl = this._q('[data-ad-slot="include-dispatched-wrap"]');
    const includeInputEl = this._q('[data-ad-slot="include-dispatched"]');
    const hintEl = this._q('[data-ad-slot="scope-hint"]');
    const markAllBtn = this._q('[data-ad-action="mark-all-open"]');

    if (includeInputEl && includeInputEl.checked !== this.includeDispatchedInExport) {
      includeInputEl.checked = this.includeDispatchedInExport;
    }

    const showInclude = dispatched > 0;
    const showMarkAll = open > 0 && !showPrompt;
    if (includeWrapEl) includeWrapEl.hidden = !showInclude;
    if (markAllBtn) {
      markAllBtn.hidden = !showMarkAll;
      if (showMarkAll) {
        markAllBtn.textContent = `标记当前未处理为已提交 (${open})`;
      }
    }
    if (hintEl) {
      if (showInclude && !showMarkAll) {
        hintEl.hidden = false;
        hintEl.textContent = onlyOpen
          ? `已自动跳过 ${dispatched} 条已提交`
          : `包含 ${dispatched} 条历史记录`;
      } else {
        hintEl.hidden = true;
        hintEl.textContent = '';
      }
    }
    if (scopeRowEl) {
      scopeRowEl.hidden = !showInclude && !showMarkAll;
    }
  }

  _resetDraft(clearSeverity = false) {
    this.editingId = null;
    this.editingTargetSnapshot = null;
    if (clearSeverity || !this.draftSeverity) {
      this.draftSeverity = 'P1';
    } else {
      this.draftSeverity = 'P1';
    }
    this._severityUserPinned = false;
    this._generalTagsExpanded = false;
    this.draftTags.clear();
    this.draftIssueCodes.clear();
    this.draftNote = '';
    const noteEl = this._q('[data-ad-slot="note-input"]');
    if (noteEl) noteEl.value = '';
    this._clearFormError();
  }

  _beginEdit(rec) {
    this.editingId = rec.id;
    this.editingTargetSnapshot = {
      targetType: rec.targetType,
      targetId: rec.targetId,
      targetName: rec.targetName,
      packId: rec.packId,
      category: rec.category,
      presetGroup: rec.presetGroup || '',
      activeStyleVariant: rec.activeStyleVariant || null,
      activeMotionClip: rec.activeMotionClip || null,
      context: { ...rec.context },
    };
    this.draftSeverity = rec.severity || 'P1';
    this._severityUserPinned = true;
    this.draftTags = new Set(rec.tags || []);
    this.draftIssueCodes = new Set(rec.issueCodes || []);
    this.draftNote = rec.note || '';
    if (rec.targetType === 'asset') {
      const bundle = resolveAnnotationPresets(this.editingTargetSnapshot);
      const hasSelectedGeneral = bundle.secondaryPresets.some(
        (p) => this.draftTags.has(p.label) || this.draftIssueCodes.has(p.code)
      );
      this._generalTagsExpanded = hasSelectedGeneral;
    } else {
      this._generalTagsExpanded = false;
    }
    this.setTab('compose');
    const noteEl = this._q('[data-ad-slot="note-input"]');
    if (noteEl) noteEl.value = this.draftNote;
    this._clearFormError();
  }

  _getActiveComposeTarget() {
    return this.editingTargetSnapshot || this._resolveCurrentTarget();
  }

  _syncSeverityUi() {
    this.dialogEl.querySelectorAll('[data-severity]').forEach((btn) => {
      btn.setAttribute('aria-checked', String(btn.dataset.severity === this.draftSeverity));
    });
  }

  _renderComposeTargetStrip() {
    const target = this._getActiveComposeTarget();

    const bannerEl = this._q('[data-ad-slot="editing-banner"]');
    if (bannerEl) bannerEl.hidden = !this.editingId;

    const titleEl = this._q('[data-ad-slot="compose-title"]');
    const typeEl = this._q('[data-ad-slot="compose-type"]');
    const metaEl = this._q('[data-ad-slot="compose-meta"]');

    if (titleEl) titleEl.textContent = target.targetName || '当前对象';
    if (typeEl) typeEl.textContent = TARGET_TYPE_LABELS[target.targetType] || '展馆页面';
    if (metaEl) {
      const parts = buildContextSummaryParts(target);
      metaEl.innerHTML = parts.length
        ? parts.map((p) => `<span>${escapeHtml(p)}</span>`).join('')
        : `<span>${escapeHtml(target.targetId)}</span>`;
    }
    return target;
  }

  _renderPresetChipHtml(preset) {
    const pressed = this.draftTags.has(preset.label) || this.draftIssueCodes.has(preset.code);
    const sev = preset.severity || 'P1';
    return `<button type="button" class="ad-tag-chip" aria-pressed="${pressed}" data-ad-tag="${escapeHtml(preset.label)}" data-ad-code="${escapeHtml(preset.code)}" data-ad-default-severity="${escapeHtml(sev)}"><span class="ad-chip-dot ad-chip-dot--${escapeHtml(sev)}" aria-hidden="true"></span><span class="ad-chip-label">${escapeHtml(preset.label)}</span></button>`;
  }

  _syncGeneralTagsToggleUi() {
    const toggleBtn = this._q('[data-ad-action="toggle-general-tags"]');
    const generalGrid = this._q('[data-ad-slot="general-tag-grid"]');
    const countEl = this._q('[data-ad-slot="general-toggle-count"]');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', String(this._generalTagsExpanded));
      toggleBtn.classList.toggle('is-open', this._generalTagsExpanded);
    }
    if (generalGrid) {
      generalGrid.hidden = !this._generalTagsExpanded;
    }
    if (countEl && generalGrid) {
      let selectedCount = 0;
      generalGrid.querySelectorAll('[data-ad-tag]').forEach((chip) => {
        if (this.draftTags.has(chip.dataset.adTag)) selectedCount += 1;
      });
      countEl.textContent = String(selectedCount);
      countEl.hidden = selectedCount === 0;
    }
  }

  _renderComposeTagChips(target) {
    const tagGrid = this._q('[data-ad-slot="tag-grid"]');
    const badgeEl = this._q('[data-ad-slot="category-badge"]');
    const generalWrap = this._q('[data-ad-slot="general-tags-wrap"]');
    const generalGrid = this._q('[data-ad-slot="general-tag-grid"]');
    if (!tagGrid) return;

    if (target.targetType === 'asset') {
      const bundle = resolveAnnotationPresets(target);
      this._activePresetGroupId = bundle.groupId;

      if (badgeEl) {
        badgeEl.textContent = bundle.badgeLabel;
        badgeEl.dataset.presetGroup = bundle.groupId;
        badgeEl.hidden = false;
      }

      const coveredLabels = new Set();
      const primaryHtml = bundle.primaryPresets.map((preset) => {
        coveredLabels.add(preset.label);
        return this._renderPresetChipHtml(preset);
      });

      for (const sec of bundle.secondaryPresets) {
        coveredLabels.add(sec.label);
      }

      // Preserve any legacy or custom tags already attached to an edited record.
      for (const extra of this.draftTags) {
        if (coveredLabels.has(extra)) continue;
        coveredLabels.add(extra);
        primaryHtml.push(
          `<button type="button" class="ad-tag-chip" aria-pressed="true" data-ad-tag="${escapeHtml(extra)}">${escapeHtml(extra)}</button>`
        );
      }

      tagGrid.innerHTML = primaryHtml.join('');

      if (generalWrap && generalGrid) {
        if (bundle.hasSecondary && bundle.secondaryPresets.length > 0) {
          generalWrap.hidden = false;
          generalGrid.innerHTML = bundle.secondaryPresets
            .map((preset) => this._renderPresetChipHtml(preset))
            .join('');
          this._syncGeneralTagsToggleUi();
        } else {
          generalWrap.hidden = true;
          generalGrid.innerHTML = '';
        }
      }
      return;
    }

    this._activePresetGroupId = '';
    if (badgeEl) {
      badgeEl.textContent = '';
      badgeEl.hidden = true;
    }
    if (generalWrap) generalWrap.hidden = true;
    if (generalGrid) generalGrid.innerHTML = '';

    const baseTags = getTagsForTargetType(target.targetType);
    const mergedTags = [...baseTags];
    for (const extra of this.draftTags) {
      if (!mergedTags.includes(extra)) mergedTags.push(extra);
    }
    tagGrid.innerHTML = mergedTags
      .map((tag) => {
        const pressed = this.draftTags.has(tag);
        return `<button type="button" class="ad-tag-chip" aria-pressed="${pressed}" data-ad-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`;
      })
      .join('');
  }

  _renderComposePanel() {
    const target = this._renderComposeTargetStrip();
    this._syncSeverityUi();
    this._renderComposeTagChips(target);

    const noteEl = this._q('[data-ad-slot="note-input"]');
    if (noteEl && noteEl.value !== this.draftNote) {
      noteEl.value = this.draftNote;
    }

    // Footer buttons adaptation
    const saveOnlyBtn = this._q('[data-ad-action="save-only"]');
    const savePrimaryBtn = this._q('[data-ad-action="save-primary"]');
    const showSaveAndNext = this.mode === 'asset' && !this.editingId && Boolean(this.onNext);
    if (saveOnlyBtn) {
      saveOnlyBtn.hidden = !showSaveAndNext;
    }
    if (savePrimaryBtn) {
      if (this.editingId) {
        savePrimaryBtn.textContent = '更新批注';
      } else if (showSaveAndNext) {
        savePrimaryBtn.textContent = '保存并看下一个 ›';
      } else {
        savePrimaryBtn.textContent = '保存批注';
      }
    }

    this._renderComposeHistory();
  }

  _renderComposeHistory() {
    const host = this._q('[data-ad-slot="current-history"]');
    const titleEl = this._q('[data-ad-slot="current-history-title"]');
    const listEl = this._q('[data-ad-slot="current-history-list"]');
    if (!host || !listEl) return;

    const target = this._getActiveComposeTarget();
    const existing = this.store.getForTarget(target.targetType, target.targetId);
    if (!existing.length) {
      host.hidden = true;
      listEl.innerHTML = '';
      return;
    }

    host.hidden = false;
    if (titleEl) {
      const dispatchedCount = existing.filter(isAnnotationDispatched).length;
      const openCount = existing.length - dispatchedCount;
      if (openCount > 0 && dispatchedCount > 0) {
        titleEl.textContent = `当前项已有 ${existing.length} 条批注（未处理 ${openCount}，已提交 ${dispatchedCount}）`;
      } else if (dispatchedCount > 0) {
        titleEl.textContent = `当前项已有 ${dispatchedCount} 条历史批注（均已提交处理，可继续补充）`;
      } else {
        titleEl.textContent = `当前项已有 ${existing.length} 条批注`;
      }
    }
    listEl.innerHTML = existing.map((rec) => this._renderRecordRowHtml(rec, { showJump: false })).join('');
  }

  _clearFormError() {
    const errEl = this._q('[data-ad-slot="form-error"]');
    if (errEl) {
      errEl.textContent = '';
      errEl.hidden = true;
    }
  }

  _showFormError(msg) {
    const errEl = this._q('[data-ad-slot="form-error"]');
    if (errEl) {
      errEl.textContent = msg;
      errEl.hidden = false;
    }
  }

  _handleSave({ advanceNext = false } = {}) {
    const tags = Array.from(this.draftTags);
    const note = String(this.draftNote || '').trim();
    if (!tags.length && !note) {
      this._showFormError('请至少选择一个快捷问题标签，或填写几句批注说明。');
      return;
    }

    const target = this._getActiveComposeTarget();
    const issueCodes = resolveIssueCodes({
      issueCodes: Array.from(this.draftIssueCodes),
      tags,
      groupId: this._activePresetGroupId || target.presetGroup || '',
    });
    if (this.editingId) {
      this.store.update(this.editingId, {
        severity: this.draftSeverity,
        tags,
        issueCodes,
        note,
      });
      this._resetDraft(false);
      this.closeSheet();
      this.showToast('批注已更新');
      return;
    }

    this.store.add({
      targetType: target.targetType,
      targetId: target.targetId,
      targetName: target.targetName,
      packId: target.packId,
      category: target.category,
      assetCategory: target.assetCategory,
      domain: target.domain,
      subCategory: target.subCategory,
      presetGroup: target.presetGroup || this._activePresetGroupId || '',
      severity: this.draftSeverity,
      tags,
      issueCodes,
      activeStyleVariant: target.activeStyleVariant || null,
      activeMotionClip: target.activeMotionClip || null,
      note,
      context: target.context,
    });

    this._resetDraft(false);
    this.closeSheet();

    if (advanceNext && this.onNext) {
      this.onNext();
      this.showToast('已保存批注，已切换下一件');
    } else {
      this.showToast('批注已保存');
    }
  }

  _getStatusScopedRecords(allRecords) {
    if (this.ledgerStatusFilter === 'open') {
      return allRecords.filter((rec) => !isAnnotationDispatched(rec));
    }
    if (this.ledgerStatusFilter === 'dispatched') {
      return allRecords.filter((rec) => isAnnotationDispatched(rec));
    }
    return allRecords;
  }

  _renderLedger() {
    const allRecords = this.store.list();
    this._syncSheetCounts();

    this.dialogEl.querySelectorAll('[data-ad-status]').forEach((btn) => {
      const active = btn.dataset.adStatus === this.ledgerStatusFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const statusScoped = this._getStatusScopedRecords(allRecords);
    const summary = summarizeAnnotations(statusScoped);

    const stripEl = this._q('[data-ad-slot="summary-strip"]');
    const summaryTagsEl = this._q('[data-ad-slot="summary-tags"]');
    if (stripEl && summaryTagsEl) {
      if (
        this.ledgerTagFilter &&
        !summary.topTags.some((item) => item.tag === this.ledgerTagFilter)
      ) {
        this.ledgerTagFilter = '';
      }
      if (summary.topTags.length > 0) {
        stripEl.hidden = false;
        summaryTagsEl.innerHTML = summary.topTags
          .slice(0, 8)
          .map((item) => {
            const active = this.ledgerTagFilter === item.tag;
            return `<button type="button" class="ad-summary-tag-btn ${active ? 'is-active' : ''}" data-summary-tag="${escapeHtml(item.tag)}">
              <span>${escapeHtml(item.tag)}</span>
              <span>×${item.count}</span>
            </button>`;
          })
          .join('');
      } else {
        stripEl.hidden = true;
        summaryTagsEl.innerHTML = '';
        this.ledgerTagFilter = '';
      }
    }

    this._renderLedgerList();
  }

  _renderLedgerList() {
    const listEl = this._q('[data-ad-slot="ledger-list"]');
    if (!listEl) return;

    const all = this.store.list();
    const statusScoped = this._getStatusScopedRecords(all);
    const filtered = statusScoped.filter((rec) => {
      if (this.ledgerFilter === 'P0' && rec.severity !== 'P0') return false;
      if (this.ledgerFilter === 'P1' && rec.severity !== 'P1') return false;
      if (this.ledgerFilter === 'asset' && rec.targetType !== 'asset') return false;
      if (
        this.ledgerFilter === 'narrative' &&
        !['story', 'world_card', 'lore'].includes(rec.targetType)
      ) {
        return false;
      }
      if (this.ledgerTagFilter && !rec.tags.includes(this.ledgerTagFilter)) return false;
      if (this.ledgerSearch) {
        const hay = [
          rec.targetName,
          rec.targetId,
          rec.packId,
          formatPackDisplayName(rec.packId),
          formatCraftLabel(rec.context?.craft),
          rec.category,
          rec.presetGroup,
          rec.activeStyleVariant,
          rec.activeMotionClip,
          rec.note,
          rec.dispatchedBatch,
          ...rec.tags,
          ...(rec.issueCodes || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(this.ledgerSearch)) return false;
      }
      return true;
    });

    if (!all.length) {
      listEl.innerHTML = `<p class="ad-empty">还没有批注记录。浏览展品或故事时，点按底部“批注”即可快速记录，最后一键复制发给 Agent 排查。</p>`;
      return;
    }

    if (!statusScoped.length) {
      if (this.ledgerStatusFilter === 'open') {
        const dispatchedCount = all.length;
        listEl.innerHTML = `<p class="ad-empty">暂无待处理的新批注（${dispatchedCount} 条历史批注均已标记「已提交处理」并保留在展馆中）。可切换到上方“已提交处理”或“全部”查看历史记录。</p>`;
      } else if (this.ledgerStatusFilter === 'dispatched') {
        listEl.innerHTML = `<p class="ad-empty">还没有标记为「已提交处理」的批注。复制发给 Agent 后，可一键标记避免下次重复提交。</p>`;
      } else {
        listEl.innerHTML = `<p class="ad-empty">当前状态下暂无批注记录。</p>`;
      }
      return;
    }

    if (!filtered.length) {
      listEl.innerHTML = `<p class="ad-empty">当前筛选条件下暂无匹配批注，可切换分类或清空搜索词。</p>`;
      return;
    }

    listEl.innerHTML = filtered.map((rec) => this._renderRecordRowHtml(rec, { showJump: true })).join('');
  }

  _renderRecordRowHtml(rec, { showJump = true } = {}) {
    const sevInfo = SEVERITY_BY_ID[rec.severity] || SEVERITY_BY_ID.P1;
    const typeLabel = TARGET_TYPE_LABELS[rec.targetType] || rec.targetType;
    const dispatched = isAnnotationDispatched(rec);
    const subParts = buildContextSummaryParts(rec);
    const subLine = subParts.length ? subParts.join(' / ') : rec.targetId;
    const statusLineHtml = dispatched
      ? `<div class="ad-row-status-line">
          <span class="ad-status-pill ad-status-pill--dispatched">
            ${SVG_CHECK}
            <span>已提交处理</span>
            ${rec.dispatchedBatch ? `<span class="ad-status-pill-batch">${escapeHtml(rec.dispatchedBatch)}</span>` : ''}
          </span>
        </div>`
      : '';
    const tagsHtml = rec.tags.length
      ? `<p class="ad-row-tags">${escapeHtml(rec.tags.join('、'))}</p>`
      : '';
    const noteHtml = rec.note
      ? `<p class="ad-row-note">${escapeHtml(rec.note)}</p>`
      : '';
    const jumpHtml =
      showJump && rec.context?.url
        ? `<button type="button" class="ad-row-action" data-row-action="jump" data-record-id="${escapeHtml(rec.id)}">直达现场 →</button>`
        : '';
    const statusToggleHtml = dispatched
      ? `<button type="button" class="ad-row-action ad-row-action--status" data-row-action="reopen" data-record-id="${escapeHtml(rec.id)}">标为未处理</button>`
      : `<button type="button" class="ad-row-action ad-row-action--status" data-row-action="mark-dispatched" data-record-id="${escapeHtml(rec.id)}">标为已提交</button>`;

    return `
      <article class="ad-row ${dispatched ? 'ad-row--dispatched' : 'ad-row--open'}">
        <div class="ad-row-top">
          <div class="ad-row-meta-left">
            <span class="ad-sev-text ad-sev-text--${escapeHtml(rec.severity)}">${escapeHtml(sevInfo.label)}</span>
            <span class="ad-row-type">${escapeHtml(typeLabel)}</span>
          </div>
          <span class="ad-row-time">${escapeHtml(formatShortTime(rec.updatedAt || rec.createdAt))}</span>
        </div>
        ${statusLineHtml}
        ${showJump ? `<h3 class="ad-row-title">${escapeHtml(rec.targetName)}</h3>` : ''}
        ${showJump ? `<p class="ad-row-sub">${escapeHtml(subLine)}</p>` : ''}
        ${tagsHtml}
        ${noteHtml}
        <div class="ad-row-actions">
          ${jumpHtml}
          ${statusToggleHtml}
          <button type="button" class="ad-row-action" data-row-action="edit" data-record-id="${escapeHtml(rec.id)}">编辑</button>
          <button type="button" class="ad-row-action ad-row-action--danger" data-row-action="delete" data-record-id="${escapeHtml(rec.id)}">删除</button>
        </div>
      </article>
    `;
  }

  _handleMarkRecentCopiedDispatched() {
    const ids = this._getPendingCopiedOpenIds();
    if (!ids.length) {
      this._recentExportedOpenIds = [];
      this._syncSheetCounts();
      return;
    }
    const res = this.store.markDispatched(ids);
    this._recentExportedOpenIds = [];
    this.showToast(`已将 ${res.markedCount} 条批注标记为「已提交处理」`);
  }

  _handleMarkAllOpenDispatched() {
    const res = this.store.markAllOpenDispatched();
    this._recentExportedOpenIds = [];
    if (res.markedCount > 0) {
      this.showToast(`已将当前 ${res.markedCount} 条未处理批注标记为「已提交处理」`);
    } else {
      this.showToast('当前没有待标记的未处理批注');
    }
  }

  async _handleCopyAgent(fromSheet = true) {
    const onlyOpen = fromSheet ? !this.includeDispatchedInExport : true;
    const allRecords = this.store.list();
    if (!allRecords.length) {
      this.showToast('暂无批注可复制');
      return;
    }
    const openRecords = allRecords.filter((r) => !isAnnotationDispatched(r));
    const dispatchedCount = allRecords.length - openRecords.length;

    if (onlyOpen && openRecords.length === 0) {
      this.showToast(`暂无待提交的新批注（${dispatchedCount} 条历史批注均已标记「已提交处理」）`);
      return;
    }

    const md = formatForAgentMarkdown(allRecords, { onlyOpen });
    const host = fromSheet && this.isOpen() ? this.dialogEl : document.body;
    const ok = await copyTextWithFallback(md, host);
    if (ok) {
      if (onlyOpen) {
        this._recentExportedOpenIds = openRecords.map((r) => r.id);
        this._recentExportVerb = '复制';
        this._syncSheetCounts();
        const skipPart = dispatchedCount > 0 ? `（已跳过 ${dispatchedCount} 条已提交）` : '';
        this.showToast(`已复制 ${openRecords.length} 条未处理批注${skipPart}，可直接粘贴发给 Agent`);
      } else {
        this.showToast(`已复制全部 ${allRecords.length} 条批注（含 ${dispatchedCount} 条历史已提交）`);
      }
    } else {
      this.showToast('当前环境受限，请改用“导出 JSON”或“iOS 分享”');
    }
  }

  _handleExportJson() {
    const onlyOpen = !this.includeDispatchedInExport;
    const counts = this.store.countByStatus();
    if (!counts.total) {
      this.showToast('暂无批注可导出');
      return;
    }
    if (onlyOpen && counts.open === 0) {
      this.showToast(`暂无待提交的新批注（${counts.dispatched} 条历史批注均已标记「已提交处理」）`);
      return;
    }
    const openRecords = onlyOpen ? this.store.listOpen() : [];
    const json = this.store.exportJson({ onlyOpen, pretty: true });
    const filename = buildExportFilename();
    downloadJsonFile(json, filename);
    if (onlyOpen) {
      this._recentExportedOpenIds = openRecords.map((r) => r.id);
      this._recentExportVerb = '导出';
      this._syncSheetCounts();
      const skipPart = counts.dispatched > 0 ? `（已跳过 ${counts.dispatched} 条已提交）` : '';
      this.showToast(`已导出 ${counts.open} 条未处理批注${skipPart}`);
    } else {
      this.showToast(`已导出全部 ${counts.total} 条批注 (${filename})`);
    }
  }

  async _handleShareJson() {
    const onlyOpen = !this.includeDispatchedInExport;
    const allRecords = this.store.list();
    if (!allRecords.length) {
      this.showToast('暂无批注可分享');
      return;
    }
    const openRecords = allRecords.filter((r) => !isAnnotationDispatched(r));
    const dispatchedCount = allRecords.length - openRecords.length;
    if (onlyOpen && openRecords.length === 0) {
      this.showToast(`暂无待提交的新批注（${dispatchedCount} 条历史批注均已标记「已提交处理」）`);
      return;
    }

    const targetCount = onlyOpen ? openRecords.length : allRecords.length;
    const json = this.store.exportJson({ onlyOpen, pretty: true });
    const filename = buildExportFilename();
    const title = onlyOpen
      ? `烬冠之门待处理批注 (${targetCount} 条)`
      : `烬冠之门全部批注 (${targetCount} 条)`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        if (typeof File === 'function' && typeof navigator.canShare === 'function') {
          const file = new File([json], filename, { type: 'application/json' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title,
              text: onlyOpen
                ? `本次待处理新批注 ${targetCount} 条`
                : `共 ${targetCount} 条展馆批注记录`,
              files: [file],
            });
            if (onlyOpen) {
              this._recentExportedOpenIds = openRecords.map((r) => r.id);
              this._recentExportVerb = '分享';
              this._syncSheetCounts();
            }
            this.showToast('已调起系统分享');
            return;
          }
        }
        await navigator.share({
          title,
          text: formatForAgentMarkdown(allRecords, { onlyOpen, includeJson: false }),
        });
        if (onlyOpen) {
          this._recentExportedOpenIds = openRecords.map((r) => r.id);
          this._recentExportVerb = '分享';
          this._syncSheetCounts();
        }
        this.showToast('已调起系统分享');
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    downloadJsonFile(json, filename);
    this.showToast(`已改为下载 ${filename}`);
  }

  _disarmClearConfirm() {
    this._confirmClearArmed = false;
    if (this._confirmClearTimer) {
      clearTimeout(this._confirmClearTimer);
      this._confirmClearTimer = null;
    }
    const btn = this._q('[data-ad-action="clear-all"]');
    if (btn) {
      btn.textContent = '清空';
      btn.classList.remove('is-confirm-danger');
    }
  }

  _handleClearAll() {
    const total = this.store.count();
    if (!total) return;
    const btn = this._q('[data-ad-action="clear-all"]');
    if (!this._confirmClearArmed) {
      this._confirmClearArmed = true;
      if (btn) {
        btn.textContent = '确认清空?';
        btn.classList.add('is-confirm-danger');
      }
      this._confirmClearTimer = setTimeout(() => {
        this._disarmClearConfirm();
      }, 5000);
      this.showToast('再次点按“确认清空?”以删除全部批注');
      return;
    }
    this._disarmClearConfirm();
    const removed = this.store.clearAll();
    this.showToast(`已清空全部 ${removed} 条批注`);
  }

  showToast(message) {
    const text = String(message || '').trim();
    if (!text) return;
    const sheetToast = this._q('[data-ad-slot="sheet-toast"]');
    const activeToast = this.isOpen() && sheetToast ? sheetToast : this.pageToastEl;
    const inactiveToast = activeToast === sheetToast ? this.pageToastEl : sheetToast;

    if (inactiveToast) {
      inactiveToast.classList.remove('is-visible');
    }
    if (!activeToast) return;

    activeToast.textContent = text;
    activeToast.classList.add('is-visible');
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      activeToast.classList.remove('is-visible');
    }, 2800);
  }

  dispose() {
    this._unsubStore?.();
    this._detachVisualViewport();
    this._disarmClearConfirm();
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this.dockWrapEl?.remove();
    this.dialogEl?.remove();
    this._mounted = false;
  }
}
