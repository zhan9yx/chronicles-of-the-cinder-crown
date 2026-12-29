/**
 * @file src/dev/showcase/showcasePortalApp.js
 * Lightweight dynamic curator script for preview-portal.html (GitHub Pages root).
 * Reads build-time precomputed metrics injected by `showcaseIndexesPlugin()` so
 * the landing page never downloads markdown stories, world bible docs, pack
 * manifests, or the 301-card world registry just to display summary counts.
 */

import { initShowcaseHeader, formatCacheClearSummary } from './ShowcaseNav.js';
import { getShowcaseCacheManager } from './ShowcaseCacheManager.js';
import { AnnotationDock } from './AnnotationDock.js';

function readEmbeddedPortalMetrics() {
  if (typeof document === 'undefined') return null;
  const el = document.getElementById('cc-portal-metrics');
  if (!el || !el.textContent) return null;
  try {
    const parsed = JSON.parse(el.textContent);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

async function resolvePortalMetrics() {
  const embedded = readEmbeddedPortalMetrics();
  if (embedded) return embedded;

  if (import.meta.env && import.meta.env.DEV) {
    const mod = await import('./showcasePortalDevFallback.js');
    return mod.collectLivePortalMetrics();
  }

  return null;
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

function renderPortalMetrics(metrics, cachedCatalog) {
  if (!metrics) return;
  const galleryMetaEl = document.getElementById('wing-gallery-meta');
  if (galleryMetaEl) {
    const entryCount = Number(metrics.entryCount) || Number(cachedCatalog?.entryCount) || 0;
    const entryPart = entryCount > 0 ? `，共 ${entryCount.toLocaleString()} 件展品` : '';
    galleryMetaEl.textContent = `${metrics.packCount} 个素材包，${metrics.domainCount} 类工艺域${entryPart}`;
  }

  const storiesMetaEl = document.getElementById('wing-stories-meta');
  if (storiesMetaEl) {
    const titlePart = metrics.latestStoryTitle ? `（${metrics.latestStoryTitle}）` : '';
    storiesMetaEl.textContent = `${metrics.storyCount} 篇原始初稿，${metrics.storySectionTotal} 节正文${titlePart}`;
  }

  const codexMetaEl = document.getElementById('wing-codex-meta');
  if (codexMetaEl) {
    codexMetaEl.textContent = `${metrics.codexCount} 条五层词条，${metrics.assetBoundCount} 件关联模型，${metrics.worldBibleCount} 篇世界志`;
  }
}

function initMegacityLightbox() {
  const dialog = document.getElementById('megacity-lightbox');
  const grid = document.getElementById('megacity-blueprint-grid');
  if (!dialog || !grid) return;

  const cards = Array.from(grid.querySelectorAll('[data-blueprint-src]'));
  if (!cards.length) return;

  const titleEl = document.getElementById('megacity-lightbox-title');
  const counterEl = document.getElementById('megacity-lightbox-counter');
  const stageEl = document.getElementById('megacity-lightbox-stage');
  const imgEl = document.getElementById('megacity-lightbox-img');
  const captionEl = document.getElementById('megacity-lightbox-caption');
  const prevBtn = document.getElementById('megacity-lightbox-prev');
  const nextBtn = document.getElementById('megacity-lightbox-next');
  const zoomBtn = document.getElementById('megacity-lightbox-zoom');

  let activeIdx = 0;
  let zoomed = false;

  const setZoomed = (next) => {
    zoomed = Boolean(next);
    if (stageEl) {
      stageEl.classList.toggle('is-zoomed', zoomed);
      if (!zoomed) {
        stageEl.scrollTop = 0;
        stageEl.scrollLeft = 0;
      }
    }
    if (zoomBtn) {
      zoomBtn.textContent = zoomed ? '适应视口' : '放大检视';
      zoomBtn.setAttribute('aria-pressed', String(zoomed));
      zoomBtn.classList.toggle('lightbox-btn--active', zoomed);
    }
  };

  const renderSlide = (idx) => {
    const len = cards.length;
    activeIdx = ((idx % len) + len) % len;
    const card = cards[activeIdx];
    const src = card.getAttribute('data-blueprint-src') || '';
    const title = card.getAttribute('data-blueprint-title') || '';
    const caption = card.getAttribute('data-blueprint-caption') || '';
    if (titleEl) titleEl.textContent = title;
    if (counterEl) counterEl.textContent = `${activeIdx + 1} / ${len}`;
    if (imgEl) {
      imgEl.src = src;
      imgEl.alt = title;
    }
    if (captionEl) captionEl.textContent = caption;
    setZoomed(false);
  };

  const openAt = (idx) => {
    renderSlide(idx);
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => openAt(idx));
  });

  prevBtn?.addEventListener('click', () => renderSlide(activeIdx - 1));
  nextBtn?.addEventListener('click', () => renderSlide(activeIdx + 1));
  zoomBtn?.addEventListener('click', () => setZoomed(!zoomed));
  imgEl?.addEventListener('click', () => setZoomed(!zoomed));

  dialog.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      renderSlide(activeIdx - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      renderSlide(activeIdx + 1);
    }
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    setZoomed(false);
  });

  // Progressive fallback for browsers without native <dialog closedby="any">
  if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutsideDialog = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutsideDialog(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutsideDialog(e)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

function ensureCr0104ComparePortalLink() {
  if (typeof document === 'undefined') return;
  const linksWrap = document.querySelector('.portal-footer .secondary-links');
  if (!linksWrap || linksWrap.querySelector('[data-compare-bucket-link="cr0104"]')) return;
  const a = document.createElement('a');
  a.className = 'secondary-link';
  a.href = './asset-viewer.html?compare60=1';
  a.dataset.compareBucketLink = 'cr0104';
  a.textContent = 'CR-01~04 生物双版对比 (60)';
  linksWrap.appendChild(a);
}

async function bootPortal() {
  const cache = getShowcaseCacheManager();
  initShowcaseHeader();
  initMegacityLightbox();
  ensureCr0104ComparePortalLink();

  const cachedCatalog = cache.getCatalogSummary();
  const metrics = await resolvePortalMetrics();
  renderPortalMetrics(metrics, cachedCatalog);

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
