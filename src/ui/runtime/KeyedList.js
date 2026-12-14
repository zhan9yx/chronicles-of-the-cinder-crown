/**
 * @file src/ui/runtime/KeyedList.js
 * Keyed DOM list reconciler with O(W) fixed-row-height Virtual Windowing and DOM node
 * recycling (contractVersion = 1).
 *
 * Guarantees:
 * - Stable keyFn node reuse: unchanged keys keep exact DOM Element identity.
 * - Fixed-row-height VirtualListWindow: for 1,000+ inventory or log items, strictly
 *   <= 80 DOM row elements are mounted at any time (visible viewport + overscan).
 * - O(W) window iteration + recycled detached row pool keeps P95 refresh <= 1.0ms
 *   with zero full-panel innerHTML rebuilds.
 */

import { ViewBinding } from './ViewBinding.js';
import { resolveDocument } from './HeadlessDom.js';

export const HARD_MAX_VIRTUAL_MOUNTED_ROWS = 80;
export const DEFAULT_VIRTUAL_THRESHOLD = 64;

const CONTAINER_STATE_MAP = new WeakMap();

function defaultKeyFn(item, index) {
  if (item !== null && typeof item === 'object') {
    if (item.instanceId !== undefined && item.instanceId !== null) return String(item.instanceId);
    if (item.id !== undefined && item.id !== null) return String(item.id);
    if (item.key !== undefined && item.key !== null) return String(item.key);
  }
  return String(index);
}

/**
 * Pure calculator producing an authoritative VirtualListWindow descriptor.
 *
 * @param {object} params
 * @param {number} params.totalCount
 * @param {number} [params.rowHeightPx=36]
 * @param {number} [params.viewportHeightPx=480]
 * @param {number} [params.scrollTopPx=0]
 * @param {number} [params.overscan=6]
 * @param {number} [params.maxMountedRows=64]
 * @returns {Readonly<object>}
 */
export function computeVirtualListWindow({
  totalCount,
  rowHeightPx = 36,
  viewportHeightPx = 480,
  scrollTopPx = 0,
  overscan = 6,
  maxMountedRows = 64
}) {
  const total = Math.max(0, Math.trunc(Number(totalCount) || 0));
  const rowH = Math.max(1, Number(rowHeightPx) || 36);
  const viewH = Math.max(rowH, Number(viewportHeightPx) || 480);
  const cap = Math.min(
    HARD_MAX_VIRTUAL_MOUNTED_ROWS,
    Math.max(1, Math.trunc(Number(maxMountedRows) || 64))
  );

  const totalHeightPx = total * rowH;
  const maxScrollTop = Math.max(0, totalHeightPx - viewH);
  const clampedScrollTop = Math.max(0, Math.min(maxScrollTop, Number(scrollTopPx) || 0));

  if (total === 0) {
    return Object.freeze({
      totalCount: 0,
      rowHeightPx: rowH,
      viewportHeightPx: viewH,
      scrollTopPx: 0,
      visibleStartIndex: 0,
      visibleEndIndex: 0,
      startIndex: 0,
      endIndex: 0,
      mountedCount: 0,
      offsetTopPx: 0,
      paddingBottomPx: 0,
      totalHeightPx: 0
    });
  }

  const visibleStartIndex = Math.min(total - 1, Math.max(0, Math.floor(clampedScrollTop / rowH)));
  const visibleRows = Math.max(1, Math.ceil(viewH / rowH) + 1);
  const visibleEndIndex = Math.min(total, visibleStartIndex + visibleRows);

  const rawOverscan = Math.max(0, Math.trunc(Number(overscan) || 0));
  let startIndex = Math.max(0, visibleStartIndex - rawOverscan);
  let endIndex = Math.min(total, visibleEndIndex + rawOverscan);

  // Enforce strict mounted row ceiling (<= 80)
  if (endIndex - startIndex > cap) {
    const excess = endIndex - startIndex - cap;
    const trimTop = Math.min(visibleStartIndex - startIndex, Math.floor(excess / 2));
    startIndex += trimTop;
    endIndex = Math.min(total, startIndex + cap);
  }

  const mountedCount = endIndex - startIndex;
  const offsetTopPx = startIndex * rowH;
  const paddingBottomPx = Math.max(0, (total - endIndex) * rowH);

  return Object.freeze({
    totalCount: total,
    rowHeightPx: rowH,
    viewportHeightPx: viewH,
    scrollTopPx: clampedScrollTop,
    visibleStartIndex,
    visibleEndIndex,
    startIndex,
    endIndex,
    mountedCount,
    offsetTopPx,
    paddingBottomPx,
    totalHeightPx
  });
}

function defaultCreateRow(doc) {
  const row = doc.createElement('div');
  row.className = 'v19-keyed-list-row';
  const label = doc.createElement('span');
  label.setAttribute('data-bind-text', 'name');
  row.appendChild(label);
  return row;
}

function defaultPatchRow(rowEl, item) {
  if (item !== null && typeof item === 'object') {
    ViewBinding.patch(rowEl, item);
  } else {
    rowEl.textContent = String(item ?? '');
  }
}

function getOrCreateState(container, doc, virtualMode) {
  let st = CONTAINER_STATE_MAP.get(container);
  if (st && st.virtualMode === virtualMode) {
    return st;
  }

  // Reset container cleanly if switching modes or initializing
  if (typeof container.replaceChildren === 'function') {
    container.replaceChildren();
  } else {
    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
  }

  let hostEl = container;
  let runwayEl = null;
  if (virtualMode) {
    runwayEl = doc.createElement('div');
    runwayEl.className = 'v19-virtual-list-runway';
    runwayEl.setAttribute('data-virtual-runway', 'true');
    runwayEl.style.position = 'relative';
    runwayEl.style.width = '100%';
    container.appendChild(runwayEl);
    hostEl = runwayEl;
  }

  st = {
    virtualMode,
    doc,
    hostEl,
    runwayEl,
    /** @type {Map<string, { el: Element, item: any, index: number }>} */
    mountedByKey: new Map(),
    /** @type {string[]} */
    mountedOrder: [],
    /** @type {Element[]} */
    recycledPool: [],
    lastTotalHeightPx: -1
  };
  CONTAINER_STATE_MAP.set(container, st);
  return st;
}

export class KeyedList {
  /**
   * @param {Element} container
   * @param {object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = { ...options };
    this._items = [];
    this._lastResult = null;
    this._onScroll = null;
    this._disposed = false;

    if (container && typeof container.addEventListener === 'function' && options.autoBindScroll !== false) {
      this._onScroll = () => {
        if (!this._disposed) {
          this.reconcile(this._items, { scrollTop: this.container.scrollTop });
        }
      };
      container.addEventListener('scroll', this._onScroll);
    }
  }

  /**
   * Reconciles `items` into `container` with stable key reuse and fixed-row-height
   * virtual windowing.
   *
   * @param {Element} container
   * @param {readonly any[]} items
   * @param {object} [options]
   * @param {(item: any, index: number) => string} [options.keyFn]
   * @param {(item: any, index: number, doc: Document) => Element} [options.createRow]
   * @param {(rowEl: Element, item: any, index: number, prevItem: any) => void} [options.patchRow]
   * @param {boolean} [options.virtual]
   * @param {number} [options.rowHeight]
   * @param {number} [options.rowHeightPx]
   * @param {number} [options.viewportHeight]
   * @param {number} [options.viewportHeightPx]
   * @param {number} [options.scrollTop]
   * @param {number} [options.scrollTopPx]
   * @param {number} [options.overscan=6]
   * @param {number} [options.maxMountedRows=64]
   * @param {boolean} [options.alwaysPatch=false]
   * @returns {{
   *   window: object,
   *   mountedCount: number,
   *   reusedCount: number,
   *   recycledCount: number,
   *   createdCount: number,
   *   patchedCount: number
   * }}
   */
  static reconcile(container, items = [], options = {}) {
    if (!container || typeof container !== 'object') {
      throw new TypeError('KeyedList.reconcile requires a valid DOM container element');
    }
    const list = Array.isArray(items) ? items : Array.from(items || []);
    const totalCount = list.length;
    const doc = resolveDocument(options.documentRef || container.ownerDocument);

    const keyFn = typeof options.keyFn === 'function' ? options.keyFn : defaultKeyFn;
    const createRow =
      typeof options.createRow === 'function'
        ? options.createRow
        : (_item, _idx, d) => defaultCreateRow(d);
    const patchRow = typeof options.patchRow === 'function' ? options.patchRow : defaultPatchRow;
    const alwaysPatch = Boolean(options.alwaysPatch);

    const maxMountedRows = Math.min(
      HARD_MAX_VIRTUAL_MOUNTED_ROWS,
      Math.max(1, Math.trunc(Number(options.maxMountedRows ?? DEFAULT_VIRTUAL_THRESHOLD) || DEFAULT_VIRTUAL_THRESHOLD))
    );

    const useVirtual =
      options.virtual !== undefined
        ? Boolean(options.virtual)
        : Boolean(
            totalCount > maxMountedRows ||
              options.rowHeight !== undefined ||
              options.rowHeightPx !== undefined
          );

    const rowHeightPx = Math.max(1, Number(options.rowHeightPx ?? options.rowHeight ?? 36) || 36);
    const viewportHeightPx = Math.max(
      rowHeightPx,
      Number(options.viewportHeightPx ?? options.viewportHeight ?? container.clientHeight ?? 480) || 480
    );
    const scrollTopPx = Math.max(
      0,
      Number(options.scrollTopPx ?? options.scrollTop ?? container.scrollTop ?? 0) || 0
    );

    const win = useVirtual
      ? computeVirtualListWindow({
          totalCount,
          rowHeightPx,
          viewportHeightPx,
          scrollTopPx,
          overscan: options.overscan ?? 6,
          maxMountedRows
        })
      : Object.freeze({
          totalCount,
          rowHeightPx,
          viewportHeightPx,
          scrollTopPx: 0,
          visibleStartIndex: 0,
          visibleEndIndex: totalCount,
          startIndex: 0,
          endIndex: totalCount,
          mountedCount: totalCount,
          offsetTopPx: 0,
          paddingBottomPx: 0,
          totalHeightPx: totalCount * rowHeightPx
        });

    const state = getOrCreateState(container, doc, useVirtual);
    const host = state.hostEl;

    if (useVirtual && state.runwayEl && state.lastTotalHeightPx !== win.totalHeightPx) {
      state.runwayEl.style.height = `${win.totalHeightPx}px`;
      state.lastTotalHeightPx = win.totalHeightPx;
    }

    // 1. Collect desired keys strictly within [win.startIndex, win.endIndex) -> O(W) where W <= 80!
    const nextKeys = new Array(win.mountedCount);
    const nextKeySet = new Set();
    for (let offset = 0; offset < win.mountedCount; offset += 1) {
      const idx = win.startIndex + offset;
      let key = String(keyFn(list[idx], idx));
      if (nextKeySet.has(key)) {
        key = `${key}__dup_${idx}`;
      }
      nextKeys[offset] = key;
      nextKeySet.add(key);
    }

    // 2. Detach & recycle any previously mounted rows whose keys left the window
    for (const [oldKey, rec] of state.mountedByKey.entries()) {
      if (!nextKeySet.has(oldKey)) {
        rec.el.remove?.();
        state.mountedByKey.delete(oldKey);
        if (useVirtual && options.recycleNodes !== false && state.recycledPool.length < HARD_MAX_VIRTUAL_MOUNTED_ROWS) {
          ViewBinding.invalidate(rec.el);
          state.recycledPool.push(rec.el);
        }
      }
    }

    // 3. Reconcile rows inside [win.startIndex, win.endIndex)
    let reusedCount = 0;
    let recycledCount = 0;
    let createdCount = 0;
    let patchedCount = 0;

    const desiredElements = new Array(win.mountedCount);

    for (let offset = 0; offset < win.mountedCount; offset += 1) {
      const idx = win.startIndex + offset;
      const item = list[idx];
      const key = nextKeys[offset];
      const existing = state.mountedByKey.get(key);

      let rowEl;
      if (existing) {
        rowEl = existing.el;
        reusedCount += 1;
        if (alwaysPatch || !Object.is(existing.item, item) || existing.index !== idx) {
          patchRow(rowEl, item, idx, existing.item);
          patchedCount += 1;
        }
        existing.item = item;
        existing.index = idx;
      } else if (useVirtual && state.recycledPool.length > 0) {
        rowEl = state.recycledPool.pop();
        recycledCount += 1;
        patchRow(rowEl, item, idx, undefined);
        patchedCount += 1;
        state.mountedByKey.set(key, { el: rowEl, item, index: idx });
      } else {
        rowEl = createRow(item, idx, doc);
        createdCount += 1;
        patchRow(rowEl, item, idx, undefined);
        patchedCount += 1;
        state.mountedByKey.set(key, { el: rowEl, item, index: idx });
      }

      if (rowEl.getAttribute?.('data-list-key') !== key) {
        rowEl.setAttribute?.('data-list-key', key);
      }
      if (useVirtual) {
        const yPx = idx * win.rowHeightPx;
        const posStr = 'absolute';
        const topStr = '0px';
        const leftStr = '0px';
        const rightStr = '0px';
        const heightStr = `${win.rowHeightPx}px`;
        const transformStr = `translateY(${yPx}px)`;
        if (rowEl.style.position !== posStr) rowEl.style.position = posStr;
        if (rowEl.style.top !== topStr) rowEl.style.top = topStr;
        if (rowEl.style.left !== leftStr) rowEl.style.left = leftStr;
        if (rowEl.style.right !== rightStr) rowEl.style.right = rightStr;
        if (rowEl.style.height !== heightStr) rowEl.style.height = heightStr;
        if (rowEl.style.transform !== transformStr) rowEl.style.transform = transformStr;
      }

      desiredElements[offset] = rowEl;
    }

    // 4. Minimal DOM child ordering reconciliation on `host`
    let cursor = host.firstElementChild || host.children?.[0] || null;
    for (let i = 0; i < desiredElements.length; i += 1) {
      const targetEl = desiredElements[i];
      if (cursor === targetEl) {
        cursor = cursor.nextSibling;
        while (cursor && cursor.nodeType !== 1) {
          cursor = cursor.nextSibling;
        }
      } else {
        host.insertBefore(targetEl, cursor);
      }
    }

    state.mountedOrder = nextKeys;

    return {
      window: win,
      mountedCount: state.mountedByKey.size,
      reusedCount,
      recycledCount,
      createdCount,
      patchedCount
    };
  }

  static getMountedRowCount(container) {
    const st = CONTAINER_STATE_MAP.get(container);
    if (!st) return container?.children?.length || 0;
    return st.hostEl.children.length;
  }

  static clear(container) {
    const st = CONTAINER_STATE_MAP.get(container);
    if (st) {
      st.mountedByKey.clear();
      st.mountedOrder.length = 0;
      st.recycledPool.length = 0;
      CONTAINER_STATE_MAP.delete(container);
    }
    if (container && typeof container.replaceChildren === 'function') {
      container.replaceChildren();
    }
  }

  reconcile(items, overrideOptions = {}) {
    if (this._disposed) return null;
    this._items = Array.isArray(items) ? items : Array.from(items || []);
    this._lastResult = KeyedList.reconcile(this.container, this._items, {
      ...this.options,
      ...overrideOptions
    });
    return this._lastResult;
  }

  setScrollTop(scrollTopPx) {
    if (this._disposed || !this.container) return null;
    this.container.scrollTop = Math.max(0, Number(scrollTopPx) || 0);
    return this.reconcile(this._items, { scrollTopPx: this.container.scrollTop });
  }

  getWindow() {
    return this._lastResult?.window || null;
  }

  getMountedRowCount() {
    return KeyedList.getMountedRowCount(this.container);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    if (this._onScroll && this.container && typeof this.container.removeEventListener === 'function') {
      this.container.removeEventListener('scroll', this._onScroll);
    }
    KeyedList.clear(this.container);
    this._items = [];
  }
}

export default KeyedList;
