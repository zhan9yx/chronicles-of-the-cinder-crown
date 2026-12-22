/**
 * @file src/dev/showcase/ShowcaseUxPolish.js
 * Modular UX controller for the 3D Asset Showcase (`asset-viewer.html`):
 * - Clean keyboard navigation (prev/next/random/reset-camera/shortcuts-help)
 *   with zero collision against text inputs, dialogs, VirtualAssetList, and StageActionBar
 * - Non-repeating random selection helper (`pickRandomIndex`)
 * - Strict creature/character vs architectural-building view gating
 *   (`isCreatureOrCharacterAsset`, `isArchitecturalBuildingAsset`) so creatures never
 *   receive architectural elevation/cutaway view presets ("正面 / 右侧 / 背面 / 左侧")
 * - Mobile-first bottom navigation pill, slide-over drawer search/categories,
 *   and collapsible bottom-sheet control bindings
 */

import { classifyTopCategory, normalizeTopCategoryId } from './ShowcaseTaxonomy.js';

const CREATURE_CATEGORIES = new Set([
  'creature',
  'fauna',
  'pet',
  'monster',
  'boss',
  'hero',
  'race',
  'npc',
  'avatar',
  'humanoid',
  'companion',
  'mount',
]);

const CREATURE_DOMAINS = new Set([
  'monsters',
  'fauna',
  'pets',
  'races_classes',
]);

const BUILDING_CATEGORIES = new Set([
  'building',
  'complex',
  'structure',
  'landmark',
  'megacity',
  'settlement',
  'ruin',
  'architecture',
  'district',
  'estate',
  'keep',
  'dungeon_room',
]);

export const SHOWCASE_SHORTCUTS = Object.freeze([
  Object.freeze({ id: 'prev', keys: Object.freeze(['ArrowUp', 'ArrowLeft', 'K']), display: '↑ / ← / K', label: '上一个模型' }),
  Object.freeze({ id: 'next', keys: Object.freeze(['ArrowDown', 'ArrowRight', 'J']), display: '↓ / → / J', label: '下一个模型' }),
  Object.freeze({ id: 'random', keys: Object.freeze(['R']), display: 'R', label: '随机切换模型' }),
  Object.freeze({ id: 'reset_camera', keys: Object.freeze(['0', 'C']), display: '0 / C', label: '复位镜头' }),
  Object.freeze({ id: 'stage_step', keys: Object.freeze(['[', ']']), display: '[ / ]', label: '切换动作或模型' }),
  Object.freeze({ id: 'play_pause', keys: Object.freeze(['Space']), display: 'Space', label: '暂停或播放动作' }),
  Object.freeze({ id: 'toggle_help', keys: Object.freeze(['?']), display: '?', label: '显示或隐藏快捷键' }),
]);

/**
 * Pick a random catalog index strictly avoiding immediate repeat when length > 1.
 */
export function pickRandomIndex(length, currentIndex = -1, rng = Math.random) {
  const count = Number(length) || 0;
  if (count <= 0) return -1;
  if (count === 1) return 0;
  const raw = typeof rng === 'function' ? Number(rng()) : Math.random();
  const clamped = Number.isFinite(raw) ? Math.min(0.999999999999, Math.max(0, raw)) : 0;
  const hasValidCurrent = Number.isInteger(currentIndex) && currentIndex >= 0 && currentIndex < count;
  if (!hasValidCurrent) {
    return Math.floor(clamped * count);
  }
  const slot = Math.floor(clamped * (count - 1));
  return slot >= currentIndex ? slot + 1 : slot;
}

/**
 * Determine whether a showcase item/entry/handle represents a creature, pet,
 * monster, fauna, or humanoid character/avatar.
 */
export function isCreatureOrCharacterAsset({ entry = null, handle = null, item = null } = {}) {
  const resolvedEntry = entry || item?.entry || null;
  if (handle?.avatar || handle?.creatureMeta || resolvedEntry?.creatureMeta) {
    return true;
  }
  const rawCategory = String(resolvedEntry?.category || '').trim().toLowerCase();
  if (rawCategory && CREATURE_CATEGORIES.has(rawCategory)) {
    return true;
  }
  const rawDomain = String(item?.domain || resolvedEntry?.domain || '').trim().toLowerCase();
  if (rawDomain && CREATURE_DOMAINS.has(rawDomain)) {
    return true;
  }
  if (item || resolvedEntry) {
    return classifyTopCategory(item || resolvedEntry) === 'characters';
  }
  return false;
}

/**
 * Determine whether an asset is a genuine architectural building eligible for
 * floor-cutaway and elevation view presets.
 *
 * Critically:
 * - Creatures / characters / pets / monsters NEVER qualify (zero forced front/side buttons).
 * - Setting `handle.groundOffsetY = 0` for flush grounding NEVER promotes a creature,
 *   prop, furnishing, flora, or garment into a building.
 */
export function isArchitecturalBuildingAsset({ entry = null, handle = null, item = null } = {}) {
  if (isCreatureOrCharacterAsset({ entry, handle, item })) {
    return false;
  }
  const resolvedEntry = entry || item?.entry || null;
  if (resolvedEntry?.buildingMeta || handle?.buildingMeta || handle?.isSubmergedFoundation) {
    return true;
  }
  const rawCategory = String(resolvedEntry?.category || '').trim().toLowerCase();
  if (rawCategory && BUILDING_CATEGORIES.has(rawCategory)) {
    return true;
  }
  if (handle?.interiorMeta && (item || resolvedEntry)) {
    return classifyTopCategory(item || resolvedEntry) === 'buildings';
  }
  return false;
}

export function isEditableKeyTarget(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = String(target.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (typeof target.closest === 'function' && target.closest('[contenteditable="true"]')) return true;
  return false;
}

/**
 * Pure keyboard shortcut resolver for the Showcase.
 * Respects `event.defaultPrevented` so VirtualAssetList (ArrowUp/Down inside #asset-list)
 * and StageActionBar ([ / ] / Space when actions are present) never collide.
 */
export function resolveNavigationShortcutAction(
  event,
  { hasOpenDialog = false, activeElement = null } = {}
) {
  if (!event || event.defaultPrevented || event.isComposing) return null;
  if (event.metaKey || event.ctrlKey || event.altKey) return null;
  if (hasOpenDialog) return null;
  if (isEditableKeyTarget(activeElement) || isEditableKeyTarget(event.target)) return null;

  const key = String(event.key || '');
  if (key === 'ArrowLeft' || key === 'ArrowUp' || key === 'k' || key === 'K' || key === '[') {
    return 'prev';
  }
  if (key === 'ArrowRight' || key === 'ArrowDown' || key === 'j' || key === 'J' || key === ']') {
    return 'next';
  }
  if (key === 'r' || key === 'R') {
    return 'random';
  }
  if (key === '0' || key === 'c' || key === 'C') {
    return 'reset_camera';
  }
  if (key === '?') {
    return 'toggle_help';
  }
  return null;
}

export class ShowcaseUxPolishController {
  constructor(viewer, { doc = typeof document !== 'undefined' ? document : null, win = typeof window !== 'undefined' ? window : null } = {}) {
    this.viewer = viewer;
    this.doc = doc;
    this.win = win;
    this._cleanups = [];
    this._observers = [];
    this._compactMediaQuery = null;
    this._shortcutsOpen = false;
  }

  isCompactViewport() {
    if (!this.win) return false;
    if (this._compactMediaQuery) return Boolean(this._compactMediaQuery.matches);
    return this.win.innerWidth <= 768 || this.win.innerHeight <= 520;
  }

  mount() {
    if (!this.doc || !this.win) return this;

    this._installMediaQuery();
    this._installKeyboardNavigation();
    this._bindDesktopExtras();
    this._bindMobileNavigation();
    this._bindMobileDrawerTools();
    this._bindMobileSheetExtras();
    this._installObservers();
    this.syncState();

    // Ensure short-landscape mobile screens (where width > 768px but height <= 520px)
    // also start with drawer collapsed after GalleryExperienceController.onAfterInit() runs,
    // and support backdrop/item-click/Escape auto-dismiss cleanly.
    const enforceCompactInitial = () => {
      if (this.isCompactViewport() && this.viewer && !this.viewer.sidebarCollapsed && this.viewer._urlParams?.panel !== true) {
        this.viewer.setSidebarCollapsed(true);
      }
    };
    enforceCompactInitial();
    if (typeof queueMicrotask === 'function') {
      queueMicrotask(enforceCompactInitial);
    }
    this._bindCompactLandscapeDismiss();
    return this;
  }

  _bindCompactLandscapeDismiss() {
    const backdrop = this.doc?.getElementById('gallery-backdrop');
    this._listen(backdrop, 'click', () => {
      if (!this.isCompactViewport()) return;
      if (this.viewer && !this.viewer.sidebarCollapsed) {
        this.viewer.setSidebarCollapsed(true);
      }
      if (this.viewer?.showcaseExperience?.detailsOpen) {
        this.viewer.showcaseExperience.setDetailsOpen(false);
      }
    });

    const assetList = this.doc?.getElementById('asset-list');
    this._listen(assetList, 'click', (event) => {
      if (!this.isCompactViewport()) return;
      if (event.target?.closest?.('.asset-item') && this.viewer && !this.viewer.sidebarCollapsed) {
        this.viewer.setSidebarCollapsed(true);
      }
    });

    const sidebarOpenBtn = this.doc?.getElementById('btn-sidebar-open');
    this._listen(sidebarOpenBtn, 'click', () => {
      if (this.isCompactViewport() && this.viewer?.showcaseExperience?.detailsOpen) {
        this.viewer.showcaseExperience.setDetailsOpen(false);
      }
    });

    this._listen(this.doc, 'keydown', (event) => {
      if (event.key !== 'Escape' || !this.isCompactViewport()) return;
      if (this.viewer?.showcaseExperience?.detailsOpen) {
        this.viewer.showcaseExperience.setDetailsOpen(false);
      } else if (this.viewer && !this.viewer.sidebarCollapsed) {
        this.viewer.setSidebarCollapsed(true);
      }
    });
  }

  _listen(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, handler, options);
    this._cleanups.push(() => target.removeEventListener(type, handler, options));
  }

  _installMediaQuery() {
    if (typeof this.win.matchMedia !== 'function') return;
    const mq = this.win.matchMedia('(max-width: 768px), (max-height: 520px)');
    this._compactMediaQuery = mq;
    const onChange = () => {
      if (mq.matches && this.viewer && !this.viewer.sidebarCollapsed) {
        this.viewer.setSidebarCollapsed(true);
      }
      if (mq.matches && this._shortcutsOpen) {
        this.setShortcutsPopoverOpen(false);
      }
      this.syncState();
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      this._cleanups.push(() => mq.removeEventListener('change', onChange));
    }
  }

  _installKeyboardNavigation() {
    this._listen(this.win, 'keydown', (event) => {
      const hasOpenDialog = Boolean(this.doc.querySelector?.('dialog[open]'));
      const action = resolveNavigationShortcutAction(event, {
        hasOpenDialog,
        activeElement: this.doc.activeElement,
      });
      if (!action) return;

      if (action === 'prev') {
        event.preventDefault();
        this.viewer?._stepSelection?.(-1);
      } else if (action === 'next') {
        event.preventDefault();
        this.viewer?._stepSelection?.(1);
      } else if (action === 'random') {
        event.preventDefault();
        this.viewer?.selectRandomAsset?.();
      } else if (action === 'reset_camera') {
        event.preventDefault();
        this.viewer?.resetCameraView?.();
      } else if (action === 'toggle_help') {
        if (this.isCompactViewport()) return;
        event.preventDefault();
        this.toggleShortcutsPopover();
      }
    });
  }

  _bindDesktopExtras() {
    const topRandomBtn = this.doc.getElementById('btn-topbar-random');
    this._listen(topRandomBtn, 'click', () => {
      this.viewer?.selectRandomAsset?.();
    });

    const helpBtn = this.doc.getElementById('btn-shortcuts-help');
    const popover = this.doc.getElementById('shortcuts-hint-popover');
    if (helpBtn && popover) {
      const supportsNativePopover = typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');
      if (supportsNativePopover) {
        this._listen(popover, 'toggle', (event) => {
          this._shortcutsOpen = event.newState === 'open';
          helpBtn.setAttribute('aria-expanded', String(this._shortcutsOpen));
          helpBtn.classList.toggle('active', this._shortcutsOpen);
        });
      } else {
        this._listen(helpBtn, 'click', () => {
          this.setShortcutsPopoverOpen(!this._shortcutsOpen);
        });
        this._listen(this.doc, 'click', (event) => {
          if (!this._shortcutsOpen) return;
          if (!popover.contains(event.target) && !helpBtn.contains(event.target)) {
            this.setShortcutsPopoverOpen(false);
          }
        });
        this._listen(this.doc, 'keydown', (event) => {
          if (event.key === 'Escape' && this._shortcutsOpen) {
            this.setShortcutsPopoverOpen(false);
          }
        });
      }
    }
  }

  setShortcutsPopoverOpen(open) {
    const helpBtn = this.doc?.getElementById('btn-shortcuts-help');
    const popover = this.doc?.getElementById('shortcuts-hint-popover');
    if (!popover) return;
    const next = Boolean(open);
    const supportsNativePopover = typeof popover.showPopover === 'function' && typeof popover.hidePopover === 'function';
    if (supportsNativePopover) {
      try {
        const isOpen = typeof popover.matches === 'function' && popover.matches(':popover-open');
        if (next && !isOpen) popover.showPopover();
        else if (!next && isOpen) popover.hidePopover();
      } catch (_err) {
        popover.classList.toggle('is-open', next);
      }
    } else {
      popover.classList.toggle('is-open', next);
    }
    this._shortcutsOpen = next;
    if (helpBtn) {
      helpBtn.setAttribute('aria-expanded', String(next));
      helpBtn.classList.toggle('active', next);
    }
  }

  toggleShortcutsPopover() {
    const popover = this.doc?.getElementById('shortcuts-hint-popover');
    if (!popover) return;
    const isNativeOpen = typeof popover.matches === 'function' && popover.hasAttribute?.('popover')
      ? (() => {
          try {
            return popover.matches(':popover-open');
          } catch (_err) {
            return this._shortcutsOpen;
          }
        })()
      : this._shortcutsOpen;
    this.setShortcutsPopoverOpen(!isNativeOpen);
  }

  _bindMobileNavigation() {
    const prevBtn = this.doc.getElementById('btn-mobile-prev');
    const randomBtn = this.doc.getElementById('btn-mobile-random');
    const nextBtn = this.doc.getElementById('btn-mobile-next');
    const controlsBtn = this.doc.getElementById('btn-mobile-controls');

    this._listen(prevBtn, 'click', () => {
      this.viewer?._stepSelection?.(-1);
    });
    this._listen(randomBtn, 'click', () => {
      this.viewer?.selectRandomAsset?.();
    });
    this._listen(nextBtn, 'click', () => {
      this.viewer?._stepSelection?.(1);
    });
    this._listen(controlsBtn, 'click', () => {
      if (this.isCompactViewport() && this.viewer && !this.viewer.sidebarCollapsed) {
        this.viewer.setSidebarCollapsed(true);
      }
      const exp = this.viewer?.showcaseExperience;
      if (exp && typeof exp.setDetailsOpen === 'function') {
        exp.setDetailsOpen(!exp.detailsOpen);
      } else {
        this.doc.getElementById('btn-toggle-details')?.click();
      }
      this.syncState();
    });
  }

  _bindMobileDrawerTools() {
    const mobileSearch = this.doc.getElementById('mobile-search-input');
    const desktopSearch = this.doc.getElementById('search-input');

    if (mobileSearch && desktopSearch) {
      this._listen(mobileSearch, 'input', () => {
        if (desktopSearch.value !== mobileSearch.value) {
          desktopSearch.value = mobileSearch.value;
          desktopSearch.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
      this._listen(desktopSearch, 'input', () => {
        if (mobileSearch.value !== desktopSearch.value) {
          mobileSearch.value = desktopSearch.value;
        }
      });
    }

    const mobileCatButtons = this.doc.querySelectorAll('#mobile-category-bar [data-mobile-category]');
    mobileCatButtons.forEach((btn) => {
      this._listen(btn, 'click', () => {
        const cat = normalizeTopCategoryId(btn.dataset.mobileCategory || 'all');
        this.viewer?.setTopCategory?.(cat);
        this.syncCategoryState(cat);
      });
    });

    const topCatButtons = this.doc.querySelectorAll('#top-category-bar [data-top-category]');
    topCatButtons.forEach((btn) => {
      this._listen(btn, 'click', () => {
        const cat = normalizeTopCategoryId(btn.dataset.topCategory || 'all');
        this.syncCategoryState(cat);
      });
    });
  }

  _bindMobileSheetExtras() {
    const sheetResetBtn = this.doc.getElementById('btn-mobile-sheet-reset');
    const sheetAnnotateBtn = this.doc.getElementById('btn-mobile-sheet-annotate');
    const sheetLedgerBtn = this.doc.getElementById('btn-mobile-sheet-ledger');

    this._listen(sheetResetBtn, 'click', () => {
      this.viewer?.resetCameraView?.();
    });
    this._listen(sheetAnnotateBtn, 'click', () => {
      this.viewer?.showcaseExperience?.setDetailsOpen?.(false);
      this.doc.getElementById('btn-dock-annotate')?.click();
    });
    this._listen(sheetLedgerBtn, 'click', () => {
      this.viewer?.showcaseExperience?.setDetailsOpen?.(false);
      this.doc.getElementById('btn-dock-ledger')?.click();
    });

    const mobileV1 = this.doc.getElementById('btn-mobile-style-v1');
    const mobileV2 = this.doc.getElementById('btn-mobile-style-v2');
    this._listen(mobileV1, 'click', () => {
      this.viewer?.setStyleVariant?.('v1');
      this._syncMobileContextMirrors();
    });
    this._listen(mobileV2, 'click', () => {
      this.viewer?.setStyleVariant?.('v2');
      this._syncMobileContextMirrors();
    });
  }

  _installObservers() {
    if (typeof MutationObserver === 'undefined') return;
    const watch = (el, opts, fn) => {
      if (!el) return;
      const obs = new MutationObserver(fn);
      obs.observe(el, opts);
      this._observers.push(obs);
    };

    watch(this.doc.getElementById('app'), { attributes: true, attributeFilter: ['class'] }, () => {
      this.syncDetailsToggleState();
    });
    watch(this.doc.getElementById('style-variant-bar'), { attributes: true, subtree: true, childList: true }, () => {
      this._syncMobileContextMirrors();
    });
    watch(this.doc.getElementById('expression-spec-bar'), { attributes: true, subtree: true, childList: true }, () => {
      this._syncMobileContextMirrors();
    });
    watch(this.doc.getElementById('dock-annotate-count'), { attributes: true, childList: true, characterData: true, subtree: true }, () => {
      this._syncMobileAnnotateCount();
    });
  }

  syncState() {
    this.syncDetailsToggleState();
    this.syncCategoryState(this.viewer?.selectedTopCategory || 'all');
    this._syncMobileAnnotateCount();
    this._syncMobileContextMirrors();
  }

  syncDetailsToggleState() {
    const app = this.doc?.getElementById('app');
    const controlsBtn = this.doc?.getElementById('btn-mobile-controls');
    if (!controlsBtn) return;
    const open = Boolean(app?.classList.contains('details-open') || this.viewer?.showcaseExperience?.detailsOpen);
    controlsBtn.classList.toggle('active', open);
    controlsBtn.setAttribute('aria-expanded', String(open));
  }

  syncCategoryState(categoryId) {
    const activeCat = normalizeTopCategoryId(categoryId || this.viewer?.selectedTopCategory || 'all');
    this.doc?.querySelectorAll('#mobile-category-bar [data-mobile-category]')?.forEach((btn) => {
      const active = btn.dataset.mobileCategory === activeCat;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  _syncMobileAnnotateCount() {
    const src = this.doc?.getElementById('dock-annotate-count');
    const dst = this.doc?.getElementById('mobile-sheet-annotate-count');
    if (!src || !dst) return;
    dst.textContent = src.textContent || '0';
    dst.hidden = Boolean(src.hidden);
  }

  _syncMobileContextMirrors() {
    // 1. Mirror Dual-Variant switcher into mobile control sheet when active
    const srcVarBar = this.doc?.getElementById('style-variant-bar');
    const dstVarSec = this.doc?.getElementById('mobile-style-variant-section');
    if (srcVarBar && dstVarSec) {
      dstVarSec.hidden = Boolean(srcVarBar.hidden);
      const srcV1 = this.doc.getElementById('btn-style-v1');
      const srcV2 = this.doc.getElementById('btn-style-v2');
      const dstV1 = this.doc.getElementById('btn-mobile-style-v1');
      const dstV2 = this.doc.getElementById('btn-mobile-style-v2');
      if (srcV1 && dstV1) {
        const active = srcV1.classList.contains('active');
        dstV1.classList.toggle('active', active);
        dstV1.setAttribute('aria-pressed', String(active));
      }
      if (srcV2 && dstV2) {
        const active = srcV2.classList.contains('active');
        dstV2.classList.toggle('active', active);
        dstV2.setAttribute('aria-pressed', String(active));
      }
    }

    // 2. Mirror Expression switcher into mobile control sheet when active
    const srcExprBar = this.doc?.getElementById('expression-spec-bar');
    const srcExprChips = this.doc?.getElementById('expression-spec-chips');
    const dstExprSec = this.doc?.getElementById('mobile-expression-section');
    const dstExprChips = this.doc?.getElementById('mobile-expression-chips');
    if (srcExprBar && srcExprChips && dstExprSec && dstExprChips) {
      dstExprSec.hidden = Boolean(srcExprBar.hidden) || srcExprChips.children.length === 0;
      if (!dstExprSec.hidden) {
        dstExprChips.replaceChildren();
        Array.from(srcExprChips.children).forEach((origBtn) => {
          const btn = this.doc.createElement('button');
          btn.type = 'button';
          btn.className = origBtn.classList.contains('is-active') ? 'btn active' : 'btn';
          btn.textContent = origBtn.textContent;
          btn.setAttribute('aria-pressed', origBtn.getAttribute('aria-pressed') || 'false');
          btn.addEventListener('click', () => {
            origBtn.click();
          });
          dstExprChips.appendChild(btn);
        });
      }
    }
  }

  dispose() {
    while (this._cleanups.length > 0) {
      const fn = this._cleanups.pop();
      try {
        fn?.();
      } catch (_err) {
        // Ignore teardown errors on detached synthetic DOMs.
      }
    }
    while (this._observers.length > 0) {
      const obs = this._observers.pop();
      try {
        obs?.disconnect?.();
      } catch (_err) {
        // Ignore observer teardown errors.
      }
    }
    this._compactMediaQuery = null;
  }
}
