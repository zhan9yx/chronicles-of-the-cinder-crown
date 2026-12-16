/**
 * @file src/dev/showcase/ShowcaseNav.js
 * Shared header scroll separation & cache utility popover controller across
 * preview-portal.html, asset-viewer.html, and world-chronicle.html.
 */

import { formatBytes, getShowcaseCacheManager } from './ShowcaseCacheManager.js';

export function formatCacheClearSummary(result) {
  const parts = [];
  if (result.gpuEntriesFreed > 0) {
    parts.push(`${result.gpuEntriesFreed} 项三维缓存`);
  }
  if (result.storageKeysCleared > 0) {
    parts.push(`${result.storageKeysCleared} 条本地记录`);
  }
  if (result.cacheBucketsCleared > 0) {
    parts.push(`${result.cacheBucketsCleared} 组离线缓存`);
  }
  const annCount = Number(result?.preservedAnnotationsCount) || 0;
  const annNote = annCount > 0 ? `（批注已保留 ${annCount} 条）` : '（批注已保留）';
  if (parts.length === 0) {
    return `当前无待清理缓存，状态已重置${annNote}。`;
  }
  const sizePart =
    result.estimatedBytesFreed > 0 ? `，约释放 ${formatBytes(result.estimatedBytesFreed)}` : '';
  return `已清理 ${parts.join('、')}${sizePart}${annNote}。`;
}

export function initShowcaseHeader(options = {}) {
  const {
    headerEl = document.querySelector('.mg-header'),
    scrollThreshold = 36,
    getRenderer = null,
    onClearCache = null,
  } = options;

  const cache = getShowcaseCacheManager();

  if (headerEl && headerEl.classList.contains('mg-header--overlay')) {
    const syncScroll = () => {
      headerEl.classList.toggle('is-scrolled', window.scrollY > scrollThreshold);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
  }

  const triggerBtn = document.getElementById('mg-cache-trigger');
  const popoverEl = document.getElementById('mg-cache-popover');
  const clearBtn = document.getElementById('mg-cache-clear-btn');
  const storageStatEl = document.getElementById('mg-cache-storage-stat');
  const gpuStatEl = document.getElementById('mg-cache-gpu-stat');
  const feedbackEl = document.getElementById('mg-cache-feedback');

  function refreshStats() {
    const snap = cache.getSnapshot();
    if (storageStatEl) {
      storageStatEl.textContent =
        snap.storageCount > 0 ? `${snap.storageCount} 条 (${formatBytes(snap.storageBytes)})` : '0 条';
    }
    if (gpuStatEl) {
      gpuStatEl.textContent = `${snap.gpuCount} / ${snap.gpuLimit} 项`;
    }
  }

  function closePopover() {
    if (!popoverEl || !triggerBtn) return;
    popoverEl.hidden = true;
    triggerBtn.setAttribute('aria-expanded', 'false');
  }

  function openPopover() {
    if (!popoverEl || !triggerBtn) return;
    refreshStats();
    popoverEl.hidden = false;
    triggerBtn.setAttribute('aria-expanded', 'true');
  }

  if (triggerBtn && popoverEl) {
    triggerBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (popoverEl.hidden) {
        openPopover();
      } else {
        closePopover();
      }
    });

    document.addEventListener('click', (event) => {
      if (popoverEl.hidden) return;
      if (!popoverEl.contains(event.target) && !triggerBtn.contains(event.target)) {
        closePopover();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !popoverEl.hidden) {
        closePopover();
        triggerBtn.focus();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      clearBtn.disabled = true;
      try {
        const result = onClearCache
          ? await onClearCache(cache)
          : await cache.clearAll({ renderer: typeof getRenderer === 'function' ? getRenderer() : null });
        refreshStats();
        if (feedbackEl) {
          feedbackEl.textContent = formatCacheClearSummary(result);
        }
      } finally {
        clearBtn.disabled = false;
      }
    });
  }

  cache.subscribe(refreshStats);
  refreshStats();

  return {
    cache,
    refreshStats,
    closePopover,
  };
}
