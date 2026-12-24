/**
 * @file src/dev/showcase/VirtualAssetList.js
 * Lightweight, DOM-recycled virtualized list for `asset-viewer.html` (`#asset-list`).
 * Renders only the visible viewport window plus overscan (~25-35 DOM nodes)
 * across all 2,697+ (and future 3,500+) catalog entries with:
 * - Single delegated click handler & keyboard ArrowUp/ArrowDown/Home/End navigation
 * - Automatic row-height measurement (compact vs `#app.details-open` vs mobile)
 * - Smooth `scrollToIndex(idx, { block: 'nearest' })`
 * - Zero `innerHTML` re-parsing on scroll (updates cached child element text/classes)
 * - Optional annotation count/status badges (`open` / `dispatched`) in O(visible)
 * - Full ARIA listbox/option attributes (`aria-selected`, `aria-posinset`, `aria-setsize`)
 */

const DEFAULT_ROW_HEIGHT_COMPACT = 44;
const DEFAULT_ROW_HEIGHT_DETAILS = 58;
const DEFAULT_ROW_GAP = 4;
const DEFAULT_OVERSCAN = 8;

export class VirtualAssetList {
  /**
   * @param {HTMLElement} container Scrollable `#asset-list` element
   * @param {object} options
   * @param {function(object, number): object} options.formatRow
   * @param {function(number): void} options.onSelect
   * @param {function(): boolean} [options.isDetailsMode]
   * @param {function(): boolean} [options.isMobileMode]
   * @param {number} [options.overscan]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.doc = container?.ownerDocument || (typeof document !== 'undefined' ? document : null);
    this.formatRow = options.formatRow;
    this.onSelect = options.onSelect;
    this.isDetailsMode = typeof options.isDetailsMode === 'function' ? options.isDetailsMode : () => false;
    this.isMobileMode = typeof options.isMobileMode === 'function' ? options.isMobileMode : () => false;
    this.overscan = Math.max(2, Number(options.overscan) || DEFAULT_OVERSCAN);
    this.rowGap = DEFAULT_ROW_GAP;
    this.rowHeight = this._estimateDefaultRowHeight();

    this.items = [];
    this.activeIndex = -1;
    this.emptyMessage = '未找到符合筛选条件的资产';
    this._startIndex = 0;
    this._endIndex = -1;
    this._pool = [];
    this._poolByIndex = new Map();
    this._rafId = 0;
    this._heightMeasuredForMode = '';
    this._disposed = false;

    this._initDom();
    this._bindEvents();
  }

  _estimateDefaultRowHeight() {
    const details = this.isDetailsMode();
    const mobile = this.isMobileMode();
    if (details) return mobile ? 72 : DEFAULT_ROW_HEIGHT_DETAILS;
    return mobile ? 48 : DEFAULT_ROW_HEIGHT_COMPACT;
  }

  _modeKey() {
    return `${this.isDetailsMode() ? 1 : 0}:${this.isMobileMode() ? 1 : 0}`;
  }

  _stride() {
    return this.rowHeight + this.rowGap;
  }

  _initDom() {
    if (!this.container || !this.doc) return;
    this.container.classList.add('asset-list--virtual');
    this.container.setAttribute('role', 'listbox');
    this.container.setAttribute('aria-label', '展品列表');
    this.container.innerHTML = '';

    this.spacerEl = this.doc.createElement('div');
    this.spacerEl.className = 'asset-list-spacer';
    this.spacerEl.style.position = 'relative';
    this.spacerEl.style.width = '100%';
    this.spacerEl.style.minHeight = '0px';

    this.viewportEl = this.doc.createElement('div');
    this.viewportEl.className = 'asset-list-viewport';
    this.viewportEl.style.position = 'absolute';
    this.viewportEl.style.top = '0';
    this.viewportEl.style.left = '0';
    this.viewportEl.style.right = '0';
    this.viewportEl.style.willChange = 'transform';

    this.emptyEl = this.doc.createElement('div');
    this.emptyEl.className = 'asset-list-empty';
    this.emptyEl.hidden = true;

    this.spacerEl.appendChild(this.viewportEl);
    this.container.appendChild(this.spacerEl);
    this.container.appendChild(this.emptyEl);
  }

  _createRowSlot() {
    const btn = this.doc.createElement('button');
    btn.type = 'button';
    btn.className = 'asset-item';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', 'false');

    const row1 = this.doc.createElement('div');
    row1.className = 'row1';

    const left = this.doc.createElement('div');
    left.className = 'row1-left';

    const auditIdx = this.doc.createElement('span');
    auditIdx.className = 'audit-idx';
    auditIdx.hidden = true;

    const name = this.doc.createElement('span');
    name.className = 'name';

    const variantBadge = this.doc.createElement('span');
    variantBadge.className = 'variant-badge';
    variantBadge.hidden = true;

    const annBadge = this.doc.createElement('span');
    annBadge.className = 'ann-badge';
    annBadge.hidden = true;

    left.appendChild(auditIdx);
    left.appendChild(name);
    left.appendChild(variantBadge);
    left.appendChild(annBadge);

    const right = this.doc.createElement('div');
    right.className = 'row1-right';

    const tierPill = this.doc.createElement('span');
    tierPill.className = 'tier-pill tier-pill--v1';

    const cat = this.doc.createElement('span');
    cat.className = 'cat';

    right.appendChild(tierPill);
    right.appendChild(cat);

    row1.appendChild(left);
    row1.appendChild(right);

    const meta = this.doc.createElement('div');
    meta.className = 'meta';

    btn.appendChild(row1);
    btn.appendChild(meta);

    return {
      el: btn,
      auditIdx,
      name,
      variantBadge,
      annBadge,
      tierPill,
      cat,
      meta,
      boundIdx: -1,
    };
  }

  _bindEvents() {
    if (!this.container) return;

    this._onScroll = () => {
      if (this._disposed || this._rafId) return;
      const schedule =
        typeof requestAnimationFrame === 'function'
          ? requestAnimationFrame
          : (cb) => setTimeout(cb, 0);
      this._rafId = schedule(() => {
        this._rafId = 0;
        this.render(false);
      });
    };
    this.container.addEventListener('scroll', this._onScroll, { passive: true });

    this._onClick = (event) => {
      const btn = event.target?.closest?.('.asset-item');
      if (!btn || !this.container.contains(btn)) return;
      const idx = Number.parseInt(btn.dataset.idx || '-1', 10);
      if (Number.isInteger(idx) && idx >= 0 && idx < this.items.length) {
        this.onSelect?.(idx);
      }
    };
    this.container.addEventListener('click', this._onClick);

    this._onKeydown = (event) => {
      if (this.items.length === 0) return;
      const key = event.key;
      if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') return;
      const activeEl = this.doc?.activeElement;
      if (!activeEl || !this.container.contains(activeEl)) return;
      event.preventDefault();
      const base = this.activeIndex >= 0 ? this.activeIndex : 0;
      let next = base;
      if (key === 'ArrowDown') next = Math.min(this.items.length - 1, base + 1);
      else if (key === 'ArrowUp') next = Math.max(0, base - 1);
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = this.items.length - 1;
      if (next !== this.activeIndex) {
        this.onSelect?.(next);
      }
      this.scrollToIndex(next, { block: 'nearest' });
      const slot = this._poolByIndex.get(next);
      slot?.el?.focus?.({ preventScroll: true });
    };
    this.container.addEventListener('keydown', this._onKeydown);

    if (typeof ResizeObserver === 'function') {
      this._resizeObserver = new ResizeObserver(() => {
        if (this._disposed) return;
        this.refreshLayout();
      });
      this._resizeObserver.observe(this.container);
    }
  }

  setItems(items, { emptyMessage, activeIndex = -1, resetScroll = false } = {}) {
    this.items = Array.isArray(items) ? items : [];
    if (typeof emptyMessage === 'string') {
      this.emptyMessage = emptyMessage;
    }
    this.activeIndex = activeIndex;
    if (resetScroll && this.container) {
      this.container.scrollTop = 0;
    }
    this._syncSpacerHeight();
    this.render(true);
  }

  setActiveIndex(idx, { scroll = false } = {}) {
    const prev = this.activeIndex;
    const next = idx >= 0 && idx < this.items.length ? idx : -1;
    this.activeIndex = next;

    if (prev !== next) {
      const prevSlot = this._poolByIndex.get(prev);
      if (prevSlot) {
        prevSlot.el.classList.remove('active');
        prevSlot.el.setAttribute('aria-selected', 'false');
      }
      const nextSlot = this._poolByIndex.get(next);
      if (nextSlot) {
        nextSlot.el.classList.add('active');
        nextSlot.el.setAttribute('aria-selected', 'true');
      }
    }

    if (scroll && next >= 0) {
      this.scrollToIndex(next, { block: 'nearest' });
    }
  }

  scrollToIndex(idx, { block = 'nearest' } = {}) {
    if (!this.container || idx < 0 || idx >= this.items.length) return;
    const stride = this._stride();
    const rowTop = idx * stride;
    const rowBottom = rowTop + this.rowHeight;
    const viewHeight = this.container.clientHeight || 480;
    const currentTop = this.container.scrollTop || 0;
    const viewBottom = currentTop + viewHeight;

    let targetTop = currentTop;
    if (block === 'center') {
      targetTop = Math.max(0, rowTop - (viewHeight - this.rowHeight) * 0.5);
    } else if (block === 'start') {
      targetTop = rowTop;
    } else {
      if (rowTop < currentTop) targetTop = rowTop;
      else if (rowBottom > viewBottom) targetTop = Math.max(0, rowBottom - viewHeight);
    }

    if (targetTop !== currentTop) {
      this.container.scrollTop = targetTop;
    }
    this.render(false);
  }

  refreshLayout() {
    const mode = this._modeKey();
    if (mode !== this._heightMeasuredForMode) {
      this.rowHeight = this._estimateDefaultRowHeight();
      this._heightMeasuredForMode = '';
    }
    this._syncSpacerHeight();
    this.render(true);
  }

  refreshVisibleRows() {
    this.render(true);
  }

  _syncSpacerHeight() {
    if (!this.spacerEl) return;
    const total = this.items.length;
    const height = total > 0 ? total * this._stride() - this.rowGap : 0;
    this.spacerEl.style.height = `${Math.max(0, height)}px`;
  }

  _updateSlot(slot, idx, total) {
    const item = this.items[idx];
    const vm = this.formatRow(item, idx);
    const isActive = idx === this.activeIndex;

    slot.boundIdx = idx;
    slot.el.hidden = false;
    slot.el.dataset.idx = String(idx);
    slot.el.dataset.assetId = vm.assetId;
    slot.el.classList.toggle('active', isActive);
    slot.el.classList.toggle('asset-item--replaced', Boolean(vm.isHiddenReplacement));
    slot.el.setAttribute('aria-selected', String(isActive));
    slot.el.setAttribute('aria-posinset', String(idx + 1));
    slot.el.setAttribute('aria-setsize', String(total));
    slot.el.tabIndex = isActive || (this.activeIndex < 0 && idx === this._startIndex) ? 0 : -1;

    if (vm.auditLabel) {
      slot.auditIdx.textContent = vm.auditLabel;
      slot.auditIdx.hidden = false;
    } else {
      slot.auditIdx.hidden = true;
    }

    slot.name.textContent = vm.name;

    if (vm.variantBadgeLabel) {
      slot.variantBadge.textContent = vm.variantBadgeLabel;
      slot.variantBadge.title = vm.variantBadgeTitle || '含主风格与风格变体';
      slot.variantBadge.hidden = false;
    } else {
      slot.variantBadge.hidden = true;
    }

    if (vm.annotationOpen > 0) {
      slot.annBadge.textContent = String(vm.annotationOpen);
      slot.annBadge.className = 'ann-badge ann-badge--open';
      slot.annBadge.title = `${vm.annotationOpen} 条待处理批注`;
      slot.annBadge.hidden = false;
    } else if (vm.annotationDispatched > 0) {
      slot.annBadge.textContent = String(vm.annotationDispatched);
      slot.annBadge.className = 'ann-badge ann-badge--dispatched';
      slot.annBadge.title = `${vm.annotationDispatched} 条已提交批注`;
      slot.annBadge.hidden = false;
    } else {
      slot.annBadge.hidden = true;
    }

    if (vm.tierLabel) {
      slot.tierPill.className = `tier-pill ${vm.tierClass || 'tier-pill--v1'}`;
      slot.tierPill.textContent = vm.tierLabel;
      slot.tierPill.hidden = false;
    } else {
      slot.tierPill.hidden = true;
    }
    slot.cat.textContent = vm.domainLabel;
    slot.cat.hidden = !vm.domainLabel;
    slot.meta.textContent = vm.metaSub;
    slot.meta.hidden = !vm.metaSub;
  }

  getRenderedRange() {
    return {
      start: this._startIndex,
      end: this._endIndex,
      renderedCount: this._endIndex >= this._startIndex ? this._endIndex - this._startIndex + 1 : 0,
      poolSize: this._pool.length,
    };
  }

  render(force = false) {
    if (this._disposed || !this.container || !this.viewportEl) return;
    const total = this.items.length;

    if (total === 0) {
      this._startIndex = 0;
      this._endIndex = -1;
      this._poolByIndex.clear();
      this.viewportEl.style.transform = 'translateY(0px)';
      for (const slot of this._pool) {
        slot.boundIdx = -1;
        slot.el.hidden = true;
      }
      if (this.emptyEl) {
        this.emptyEl.textContent = this.emptyMessage;
        this.emptyEl.hidden = false;
      }
      return;
    }

    if (this.emptyEl && !this.emptyEl.hidden) {
      this.emptyEl.hidden = true;
    }

    const stride = this._stride();
    const viewHeight = this.container.clientHeight || 520;
    const contentHeight = Math.max(0, total * stride - this.rowGap);
    const maxScrollTop = Math.max(0, contentHeight - viewHeight);
    const rawScrollTop = Math.max(0, this.container.scrollTop || 0);
    const scrollTop = Math.min(rawScrollTop, maxScrollTop);
    if (scrollTop !== rawScrollTop && this.container.clientHeight > 0) {
      this.container.scrollTop = scrollTop;
    }
    const rawStart = Math.floor(scrollTop / stride);
    const visibleCount = Math.max(1, Math.ceil(viewHeight / stride));
    const end = Math.min(total - 1, rawStart + visibleCount + this.overscan);
    const start = Math.min(end, Math.max(0, rawStart - this.overscan));

    if (!force && start === this._startIndex && end === this._endIndex) {
      return;
    }

    this._startIndex = start;
    this._endIndex = end;
    const needed = Math.max(0, end - start + 1);

    while (this._pool.length < needed) {
      const slot = this._createRowSlot();
      this._pool.push(slot);
      this.viewportEl.appendChild(slot.el);
    }

    this._poolByIndex.clear();
    for (let i = 0; i < needed; i += 1) {
      const idx = start + i;
      const slot = this._pool[i];
      this._updateSlot(slot, idx, total);
      this._poolByIndex.set(idx, slot);
    }
    for (let i = needed; i < this._pool.length; i += 1) {
      const slot = this._pool[i];
      slot.boundIdx = -1;
      slot.el.hidden = true;
    }

    this.viewportEl.style.transform = `translateY(${start * stride}px)`;

    // Calibrate rowHeight once per layout mode when the sidebar is actually visible.
    const mode = this._modeKey();
    if (this._heightMeasuredForMode !== mode && this.container.clientHeight > 0 && this._pool[0]) {
      const rect = this._pool[0].el.getBoundingClientRect?.();
      const measured = rect && Number.isFinite(rect.height) ? Math.round(rect.height) : 0;
      if (measured >= 32 && measured <= 140) {
        this._heightMeasuredForMode = mode;
        if (Math.abs(measured - this.rowHeight) >= 2) {
          this.rowHeight = measured;
          this._syncSpacerHeight();
          this.viewportEl.style.transform = `translateY(${start * this._stride()}px)`;
        }
      }
    }
  }

  dispose() {
    this._disposed = true;
    if (this._rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
      this._rafId = 0;
    }
    if (this.container) {
      this.container.removeEventListener('scroll', this._onScroll);
      this.container.removeEventListener('click', this._onClick);
      this.container.removeEventListener('keydown', this._onKeydown);
    }
    this._resizeObserver?.disconnect?.();
    this._resizeObserver = null;
    this._pool = [];
    this._poolByIndex.clear();
  }
}
