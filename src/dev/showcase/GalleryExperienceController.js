/**
 * @file src/dev/showcase/GalleryExperienceController.js
 * Isolated showcase module for asset-viewer.html:
 * - Responsive desktop/mobile catalog drawer & collapsible Control/Inspector Sheet
 * - Two-finger pinch-to-zoom & pan touch gestures on the WebGL canvas
 * - Adaptive mobile WebGL pixelRatio & shadow map budgeting
 * - Bounded GPU/Three.js LRU preview cache + strict disposal + lifecycle cleanup
 * - Explicit one-click cache clear UI & live diagnostics readout
 */

import * as THREE from 'three';
import {
  deepDisposeGpuEntry,
  estimateConvertedBytes,
  formatBytes,
  getShowcaseCacheManager,
} from './ShowcaseCacheManager.js';
import { formatCacheClearSummary } from './ShowcaseNav.js';
import { AnnotationDock } from './AnnotationDock.js';

export class GalleryExperienceController {
  constructor(viewer) {
    this.viewer = viewer;
    this.cache = getShowcaseCacheManager();
    this.profile = this.cache.profile;
    this.activeCacheKey = null;
    this.detailsOpen = false;
    this.activeSheetTab = 'controls';
    this._unbindLifecycle = null;
    this._unbindTouch = null;
    this._unsubAnnotations = null;
    this._panRightVec = new THREE.Vector3();
    this.annotationDock = null;
    this._mobileQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 768px)')
        : null;
  }

  isMobileViewport() {
    return Boolean(this._mobileQuery?.matches || (typeof window !== 'undefined' && window.innerWidth <= 768));
  }

  onAfterInit() {
    this._applyDeviceRenderBudget({ skipResize: true });
    this._installTouchGestures();
    this._bindGalleryChrome();
    this._bindLifecycleCleanup();
    this._applyInitialDrawerState();
    this._mountAnnotationDock();
  }

  _mountAnnotationDock() {
    if (typeof document === 'undefined' || this.annotationDock) return;
    this.annotationDock = new AnnotationDock({
      mode: 'asset',
      getTargetContext: () =>
        typeof this.viewer?.getAnnotationContext === 'function'
          ? this.viewer.getAnnotationContext()
          : {
              targetType: 'asset',
              targetId: 'asset-viewer',
              targetName: '3D 素材画廊',
              context: { url: './asset-viewer.html', page: 'asset-viewer' },
            },
      onPrev: () => this.viewer?._stepSelection?.(-1),
      onNext: () => this.viewer?._stepSelection?.(1),
      onOpenCatalog: () => {
        if (this.detailsOpen) this.setDetailsOpen(false);
        this.viewer?.setSidebarCollapsed?.(false);
      },
      onJumpToRecord: (rec) => {
        if (rec?.targetType === 'asset' && rec.targetId && typeof this.viewer?.selectById === 'function') {
          this.viewer.selectById(rec.targetId, { spin: false });
          return true;
        }
        return false;
      },
    }).mount();
    if (this.annotationDock?.store && !this._unsubAnnotations) {
      this._unsubAnnotations = this.annotationDock.store.subscribe(() => {
        this._syncDockAnnotationBadge();
        this.viewer?.onAnnotationsChanged?.();
      });
    }
    this._syncDockAnnotationBadge();
  }

  onViewerContextChanged() {
    this.annotationDock?.refreshContext();
    this._syncDockAnnotationBadge();
  }

  _syncDockAnnotationBadge() {
    if (typeof document === 'undefined') return;
    const badgeEl = document.getElementById('dock-annotate-count');
    const store = this.annotationDock?.store;
    if (!badgeEl || !store) return;
    const assetId = this.viewer?.currentItem?.entry?.id || 'asset-viewer';
    const summary = store.getTargetStatusSummary('asset', assetId);
    const openCount = summary?.open || 0;
    if (openCount > 0) {
      badgeEl.textContent = String(openCount);
      badgeEl.hidden = false;
    } else {
      badgeEl.textContent = '0';
      badgeEl.hidden = true;
    }
  }

  _applyDeviceRenderBudget({ skipResize = false } = {}) {
    const renderer = this.viewer?.renderer;
    if (!renderer) return;
    const targetRatio = Math.min(window.devicePixelRatio || 1, this.profile.pixelRatioCap);
    if (typeof renderer.getPixelRatio !== 'function' || renderer.getPixelRatio() !== targetRatio) {
      renderer.setPixelRatio(targetRatio);
    }

    if (this.profile.isMobile && this.viewer.sunLight?.shadow?.mapSize) {
      const sz = this.profile.shadowMapSize;
      const cur = this.viewer.sunLight.shadow.mapSize;
      if (cur.x !== sz || cur.y !== sz) {
        cur.set(sz, sz);
        if (this.viewer.sunLight.shadow.map) {
          this.viewer.sunLight.shadow.map.dispose();
          this.viewer.sunLight.shadow.map = null;
        }
        this.viewer.requestRender?.({ shadow: true });
      }
    }
    if (!skipResize) {
      this.viewer._handleResize?.();
    }
  }

  _applyInitialDrawerState() {
    const app = document.getElementById('app');
    const urlPanel = this.viewer?._urlParams?.panel;
    if (urlPanel === true) {
      this.viewer.setSidebarCollapsed(false);
    } else if (urlPanel === false || this.isMobileViewport()) {
      this.viewer.setSidebarCollapsed(true);
    } else {
      this.viewer.setSidebarCollapsed(false);
    }

    if (app) {
      app.classList.remove('details-open');
    }
    this.setDetailsOpen(false);
    this.setSheetTab('controls');
  }

  setDetailsOpen(open) {
    this.detailsOpen = Boolean(open);
    const app = document.getElementById('app');
    const toggleBtn = document.getElementById('btn-toggle-details');
    const sheet = document.getElementById('gallery-control-sheet');
    if (app) app.classList.toggle('details-open', this.detailsOpen);
    if (toggleBtn) {
      toggleBtn.classList.toggle('active', this.detailsOpen);
      toggleBtn.setAttribute('aria-expanded', String(this.detailsOpen));
    }
    if (sheet) {
      sheet.setAttribute('aria-hidden', String(!this.detailsOpen));
      if (sheet.hasAttribute?.('popover')) {
        try {
          const isNativeOpen = typeof sheet.matches === 'function' && sheet.matches(':popover-open');
          if (this.detailsOpen && !isNativeOpen && typeof sheet.showPopover === 'function') {
            sheet.showPopover();
          } else if (!this.detailsOpen && isNativeOpen && typeof sheet.hidePopover === 'function') {
            sheet.hidePopover();
          }
        } catch (_err) {
          // Graceful fallback when running in non-Popover engines or synthetic DOMs.
        }
      }
    }
    if (this.detailsOpen && this.isMobileViewport() && !this.viewer.sidebarCollapsed) {
      this.viewer.setSidebarCollapsed(true);
    }
    if (this.detailsOpen) {
      if (this.activeSheetTab === 'cache') this._refreshCachePanel();
      if (this.activeSheetTab === 'inspector') this.viewer?.flushInspectorPanel?.();
    }
    this.viewer?.onDetailsModeChanged?.(this.detailsOpen);
  }

  setSheetTab(tabId) {
    const valid = ['controls', 'inspector', 'cache'].includes(tabId) ? tabId : 'controls';
    this.activeSheetTab = valid;
    document.querySelectorAll('[data-sheet-tab]').forEach((btn) => {
      const active = btn.dataset.sheetTab === valid;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('is-active', active);
    });
    document.querySelectorAll('[data-sheet-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.sheetPanel !== valid;
    });
    if (valid === 'cache' && this.detailsOpen) {
      this._refreshCachePanel();
    } else if (valid === 'inspector' && this.detailsOpen) {
      this.viewer?.flushInspectorPanel?.();
    }
  }

  _bindGalleryChrome() {
    const toggleBtn = document.getElementById('btn-toggle-details');
    const closeSheetBtn = document.getElementById('btn-sheet-close');
    const sheetEl = document.getElementById('gallery-control-sheet');
    const backdrop = document.getElementById('gallery-backdrop');
    const openCatalogBtn = document.getElementById('btn-sidebar-open');
    const clearCacheBtn = document.getElementById('btn-gallery-clear-cache');
    const dockAnnotateBtn = document.getElementById('btn-dock-annotate');
    const dockLedgerBtn = document.getElementById('btn-dock-ledger');
    const inspName = document.getElementById('insp-name');
    const dockTitle = document.getElementById('dock-asset-title');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        this.setDetailsOpen(!this.detailsOpen);
      });
    }

    if (closeSheetBtn) {
      closeSheetBtn.addEventListener('click', () => {
        this.setDetailsOpen(false);
        toggleBtn?.focus?.();
      });
    }

    if (sheetEl) {
      sheetEl.addEventListener('toggle', (event) => {
        const nextOpen = event.newState === 'open';
        if (nextOpen !== this.detailsOpen) {
          this.setDetailsOpen(nextOpen);
        }
      });
    }

    if (dockAnnotateBtn) {
      dockAnnotateBtn.addEventListener('click', () => {
        this.annotationDock?.openSheet('compose');
      });
    }

    if (dockLedgerBtn) {
      dockLedgerBtn.addEventListener('click', () => {
        this.annotationDock?.openSheet('ledger');
      });
    }

    if (openCatalogBtn) {
      openCatalogBtn.addEventListener('click', () => {
        if (this.isMobileViewport() && this.detailsOpen) {
          this.setDetailsOpen(false);
        }
      });
    }

    if (backdrop) {
      backdrop.addEventListener('click', () => {
        if (this.isMobileViewport() && !this.viewer.sidebarCollapsed) {
          this.viewer.setSidebarCollapsed(true);
        }
        if (this.detailsOpen) {
          this.setDetailsOpen(false);
        }
      });
    }

    document.querySelectorAll('[data-sheet-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setSheetTab(btn.dataset.sheetTab || 'controls');
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (this.detailsOpen) {
        this.setDetailsOpen(false);
      } else if (this.isMobileViewport() && !this.viewer.sidebarCollapsed) {
        this.viewer.setSidebarCollapsed(true);
      }
    });

    if (this._mobileQuery) {
      const onMediaChange = () => {
        this._applyDeviceRenderBudget();
        if (this.isMobileViewport() && !this.viewer.sidebarCollapsed) {
          this.viewer.setSidebarCollapsed(true);
        }
      };
      if (typeof this._mobileQuery.addEventListener === 'function') {
        this._mobileQuery.addEventListener('change', onMediaChange);
      }
    }

    if (inspName && dockTitle && typeof MutationObserver !== 'undefined') {
      const syncTitle = () => {
        dockTitle.textContent = inspName.textContent || '3D 素材画廊';
      };
      syncTitle();
      new MutationObserver(syncTitle).observe(inspName, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    if (clearCacheBtn) {
      clearCacheBtn.addEventListener('click', async () => {
        clearCacheBtn.disabled = true;
        try {
          const result = await this.clearAllCaches();
          const feedback = document.getElementById('gallery-cache-feedback');
          if (feedback) {
            feedback.textContent = formatCacheClearSummary(result);
          }
          this._refreshCachePanel();
        } finally {
          clearCacheBtn.disabled = false;
        }
      });
    }

    this.cache.subscribe(() => {
      if (this.detailsOpen && this.activeSheetTab === 'cache') {
        this._refreshCachePanel();
      }
    });
  }

  _installTouchGestures() {
    const el = this.viewer?.renderer?.domElement;
    if (!el) return;
    el.style.touchAction = 'none';

    const pointers = new Map();
    let prevDist = 0;
    let prevMidX = 0;
    let prevMidY = 0;

    const measurePair = () => {
      const list = Array.from(pointers.values());
      if (list.length < 2) return null;
      const [a, b] = list;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      return {
        dist: Math.hypot(dx, dy),
        midX: (a.x + b.x) * 0.5,
        midY: (a.y + b.y) * 0.5,
      };
    };

    const onPointerDown = (event) => {
      if (event.pointerType !== 'touch') return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size >= 2) {
        const pair = measurePair();
        if (pair) {
          prevDist = pair.dist;
          prevMidX = pair.midX;
          prevMidY = pair.midY;
        }
        event.stopImmediatePropagation();
      }
    };

    const onPointerMove = (event) => {
      if (event.pointerType !== 'touch' || !pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size >= 2) {
        const pair = measurePair();
        if (pair && prevDist > 4) {
          const ratio = prevDist / Math.max(4, pair.dist);
          this.viewer.distance = Math.max(0.35, Math.min(140, this.viewer.distance * ratio));

          const dx = pair.midX - prevMidX;
          const dy = pair.midY - prevMidY;
          const panScale = this.viewer.distance * 0.0014;
          this._panRightVec.set(Math.cos(this.viewer.yaw), 0, -Math.sin(this.viewer.yaw));
          this.viewer.target.addScaledVector(this._panRightVec, -dx * panScale);
          this.viewer.target.y += dy * panScale;

          prevDist = pair.dist;
          prevMidX = pair.midX;
          prevMidY = pair.midY;
          this.viewer.requestRender?.();
        }
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    const onPointerUp = (event) => {
      if (event.pointerType !== 'touch') return;
      pointers.delete(event.pointerId);
      if (pointers.size < 2) {
        prevDist = 0;
      }
    };

    el.addEventListener('pointerdown', onPointerDown, true);
    el.addEventListener('pointermove', onPointerMove, true);
    el.addEventListener('pointerup', onPointerUp, true);
    el.addEventListener('pointercancel', onPointerUp, true);

    this._unbindTouch = () => {
      el.removeEventListener('pointerdown', onPointerDown, true);
      el.removeEventListener('pointermove', onPointerMove, true);
      el.removeEventListener('pointerup', onPointerUp, true);
      el.removeEventListener('pointercancel', onPointerUp, true);
    };
  }

  _bindLifecycleCleanup() {
    const canvas = this.viewer?.renderer?.domElement;
    this._unbindLifecycle = this.cache.bindLifecycleHandlers({
      canvas,
      onContextLost: (freed) => {
        this.viewer.onWebGLContextLost?.();
        this.releaseActiveVisual(true);
        this.viewer._setStatus(
          `显卡上下文已重置，已自动释放 ${freed.gpuEntriesFreed} 项三维缓存，请刷新或重新选择展品。`
        );
      },
      onContextRestored: () => {
        this.viewer.onWebGLContextRestored?.();
      },
      onEvictInactive: () => {
        this.viewer?.renderer?.renderLists?.dispose?.();
        if (this.detailsOpen && this.activeSheetTab === 'cache') {
          this._refreshCachePanel();
        }
      },
      onPageHide: () => {
        this.releaseActiveVisual(true);
        this.viewer?.renderer?.renderLists?.dispose?.();
      },
    });
  }

  prioritizePacks(orderedRecs, urlParams) {
    const packHint = urlParams?.pack;
    if (!packHint || !Array.isArray(orderedRecs)) return orderedRecs;
    const match = orderedRecs.find((r) => r.packId === packHint);
    if (!match) return orderedRecs;
    return [match, ...orderedRecs.filter((r) => r.packId !== packHint)];
  }

  onCatalogReady() {
    const all = this.viewer?.allEntries || [];
    let v3Count = 0;
    for (let i = 0; i < all.length; i += 1) {
      if (all[i].craftTier === 'v3_mastercraft') v3Count += 1;
    }
    this.cache.saveCatalogSummary({
      packCount: this.viewer?.indexedPackCount || this.viewer?.loadedPacks?.size || 0,
      entryCount: all.length,
      v3Count,
    });
    if (this.detailsOpen && this.activeSheetTab === 'cache') {
      this._refreshCachePanel();
    }
    this.annotationDock?.refreshContext();
  }

  onAssetSelected(item) {
    if (item?.entry?.id) {
      this.cache.recordRecentAsset({
        id: item.entry.id,
        name: item.entry.name || item.entry.id,
        packId: item.packId || '',
        domain: item.domain || '',
      });
    }
    if (this.isMobileViewport() && !this.viewer.sidebarCollapsed) {
      this.viewer.setSidebarCollapsed(true);
    }
    this.annotationDock?.refreshContext();
  }

  buildCacheKey(item) {
    const id = item?.entry?.id || 'unknown';
    const sv = this.viewer.activeStyleVariant || 'v1';
    return `${id}|lod:${this.viewer.currentLod}|wire:${this.viewer.wireframe ? 1 : 0}|sv:${sv}`;
  }

  releaseActiveVisual(forceDispose = false) {
    const v = this.viewer;
    if (!v) return;
    while (v.turntableGroup?.children?.length > 0) {
      v.turntableGroup.remove(v.turntableGroup.children[0]);
    }

    const isTrackedInLru = Boolean(this.activeCacheKey && this.cache.gpuCache.has(this.activeCacheKey));
    if (forceDispose || !isTrackedInLru) {
      if (v.activeConverted || v.activeBuiltHandle) {
        deepDisposeGpuEntry({
          converted: v.activeConverted,
          builtHandle: v.activeBuiltHandle,
          _disposed: false,
        });
      }
      if (forceDispose && this.activeCacheKey) {
        const rec = this.cache.gpuCache.get(this.activeCacheKey);
        if (rec) {
          this.cache.gpuCache.delete(this.activeCacheKey);
          deepDisposeGpuEntry(rec);
        }
      }
    }

    v.activeConverted = null;
    v.activeBuiltHandle = null;
    this.activeCacheKey = null;
  }

  tryRestoreCachedEntry(item) {
    const key = this.buildCacheKey(item);
    const cached = this.cache.getGpuEntry(key);
    if (!cached || cached._disposed || !cached.converted) return null;
    this.activeCacheKey = key;
    return cached;
  }

  storeBuiltEntry(item, payload) {
    const key = this.buildCacheKey(item);
    this.activeCacheKey = key;
    this.cache.putGpuEntry(key, {
      builtHandle: payload.builtHandle,
      converted: payload.converted,
      size: payload.size.clone(),
      minY: payload.minY,
      building: payload.building,
      approxBytes: estimateConvertedBytes(payload.converted),
    });
    if (this.detailsOpen && this.activeSheetTab === 'cache') {
      this._refreshCachePanel();
    }
  }

  async clearAllCaches() {
    // Release all parked GPU entries and untether the currently visible live model
    // so cache pool immediately drops to 0 without blanking the active viewport.
    if (this.activeCacheKey && this.cache.gpuCache.has(this.activeCacheKey)) {
      this.cache.gpuCache.delete(this.activeCacheKey);
      this.cache.setActiveGpuKey(null);
      this.activeCacheKey = null;
    }

    return this.cache.clearAll({
      renderer: this.viewer?.renderer || null,
      preserveActiveGpu: false,
    });
  }

  _refreshCachePanel() {
    const snap = this.cache.getSnapshot();
    const poolEl = document.getElementById('gallery-cache-pool');
    const memEl = document.getElementById('gallery-cache-bytes');
    const storageEl = document.getElementById('gallery-cache-storage');
    const modeEl = document.getElementById('gallery-cache-profile');

    if (poolEl) {
      poolEl.textContent = `${snap.gpuCount} / ${snap.gpuLimit} 项`;
    }
    if (memEl) {
      memEl.textContent = `${formatBytes(snap.gpuBytes)} (命中 ${snap.gpuHits} / 回收 ${snap.gpuEvictions})`;
    }
    if (storageEl) {
      storageEl.textContent = `${snap.storageCount} 条 (${formatBytes(snap.storageBytes)})`;
    }
    if (modeEl) {
      modeEl.textContent = snap.isMobile
        ? `移动低耗档 | 像素比上限 ${this.profile.pixelRatioCap}x`
        : `桌面高清档 | 像素比上限 ${this.profile.pixelRatioCap}x`;
    }
  }

  dispose() {
    this._unsubAnnotations?.();
    this._unsubAnnotations = null;
    this.annotationDock?.dispose();
    this.annotationDock = null;
    this._unbindLifecycle?.();
    this._unbindTouch?.();
    this.releaseActiveVisual(true);
    this.cache.evictAllGpu();
  }
}
