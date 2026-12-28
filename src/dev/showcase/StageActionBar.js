/**
 * @file src/dev/showcase/StageActionBar.js
 * Always-visible external Stage Action & View Switcher Bar for asset-viewer.html.
 * Surfaces creature/avatar animation switching (Prev / Label + Index / Next / Play-Pause /
 * scrollable direct-jump chips) AND building cutaway/elevation/water view presets directly
 * on the main viewport outside the collapsible Control Drawer, synced 1:1 with #preview-controls.
 */

/**
 * Pure, DOM-free state machine for sequential & direct action/view switching.
 * Exported directly so automated Node unit tests can verify prev/next/wrap/pause invariants.
 */
export class StageActionBarState {
  constructor() {
    this.mode = 'hidden';
    this.items = [];
    this.activeIndex = -1;
    this.canPause = false;
    this.paused = false;
    this.pauseLabelActive = '暂停';
    this.pauseLabelPaused = '播放';
    this.extraToggles = [];
  }

  configure({
    mode = 'hidden',
    items = [],
    initialIndex = 0,
    canPause = false,
    paused = false,
    pauseLabelActive = '暂停',
    pauseLabelPaused = '播放',
    extraToggles = [],
  } = {}) {
    this.items = Array.isArray(items) ? items.slice() : [];
    this.canPause = Boolean(canPause);
    this.paused = Boolean(paused);
    this.pauseLabelActive = String(pauseLabelActive || '暂停');
    this.pauseLabelPaused = String(pauseLabelPaused || '播放');
    this.extraToggles = Array.isArray(extraToggles) ? extraToggles.slice() : [];

    if (this.items.length > 0) {
      this.mode = mode === 'views' ? 'views' : 'actions';
      this.activeIndex = Math.max(0, Math.min(this.items.length - 1, Number(initialIndex) || 0));
    } else if (this.canPause) {
      this.mode = 'kinetic';
      this.activeIndex = -1;
    } else {
      this.mode = 'hidden';
      this.activeIndex = -1;
    }
    return this.getSnapshot();
  }

  clear() {
    return this.configure({ mode: 'hidden', items: [], canPause: false, paused: false, extraToggles: [] });
  }

  isVisible() {
    return this.mode !== 'hidden' && (this.items.length > 0 || this.canPause);
  }

  getActiveItem() {
    if (this.activeIndex < 0 || this.activeIndex >= this.items.length) return null;
    return this.items[this.activeIndex];
  }

  selectIndex(index, { trigger = true } = {}) {
    if (this.items.length === 0) return null;
    const len = this.items.length;
    const normalized = ((Number(index) || 0) % len + len) % len;
    this.activeIndex = normalized;
    const item = this.items[normalized];
    if (item?.resumesPlayback && this.paused) {
      this.paused = false;
    }
    if (trigger && typeof item?.onSelect === 'function') {
      item.onSelect(item, normalized);
    }
    return item;
  }

  step(delta, { trigger = true } = {}) {
    if (this.items.length === 0) return null;
    const base = this.activeIndex < 0 ? 0 : this.activeIndex;
    return this.selectIndex(base + (Number(delta) || 0), { trigger });
  }

  prev(options = {}) {
    return this.step(-1, options);
  }

  next(options = {}) {
    return this.step(1, options);
  }

  setPaused(nextPaused) {
    if (!this.canPause) return false;
    this.paused = Boolean(nextPaused);
    return this.paused;
  }

  togglePause() {
    if (!this.canPause) return false;
    this.paused = !this.paused;
    return this.paused;
  }

  getPauseLabel() {
    return this.paused ? this.pauseLabelPaused : this.pauseLabelActive;
  }

  formatReadout() {
    const item = this.getActiveItem();
    if (!item || this.items.length === 0) {
      return { label: '', counter: '', text: '' };
    }
    const label = String(item.label || '');
    const counter = `${this.activeIndex + 1}/${this.items.length}`;
    return { label, counter, text: `${label} ${counter}` };
  }

  getSnapshot() {
    return {
      visible: this.isVisible(),
      mode: this.mode,
      count: this.items.length,
      activeIndex: this.activeIndex,
      activeItem: this.getActiveItem(),
      readout: this.formatReadout(),
      canPause: this.canPause,
      paused: this.paused,
      pauseLabel: this.getPauseLabel(),
    };
  }
}

/**
 * DOM controller binding #stage-action-bar in asset-viewer.html to StageActionBarState
 * with keyboard shortcuts ([ / ] / Space), auto-scrolling active chips, and
 * Modern Web Guidance toolbar roving-tabindex fallback.
 */
export class StageActionBarController {
  constructor(options = {}) {
    this.state = new StageActionBarState();
    this.onPauseToggle = typeof options.onPauseToggle === 'function' ? options.onPauseToggle : null;
    this.onAfterChange = typeof options.onAfterChange === 'function' ? options.onAfterChange : null;

    this.rootEl = null;
    this.stepperGroupEl = null;
    this.prevBtn = null;
    this.nextBtn = null;
    this.readoutEl = null;
    this.readoutLabelEl = null;
    this.readoutCountEl = null;
    this.playPauseBtn = null;
    this.sepEl = null;
    this.chipsEl = null;
    this._chipButtons = [];
    this._extraToggleButtons = [];
    this._boundKeydown = null;
    this._boundToolbarKeydown = null;
    this._boundToolbarFocusin = null;
  }

  mount(doc = typeof document !== 'undefined' ? document : null) {
    if (!doc) return this;
    this.rootEl = doc.getElementById('stage-action-bar');
    if (!this.rootEl) return this;

    this.stepperGroupEl = doc.getElementById('stage-action-stepper');
    this.prevBtn = doc.getElementById('btn-action-prev');
    this.nextBtn = doc.getElementById('btn-action-next');
    this.readoutEl = doc.getElementById('stage-action-current');
    this.readoutLabelEl = this.readoutEl?.querySelector('.sab-readout-label') || null;
    this.readoutCountEl = this.readoutEl?.querySelector('.sab-readout-count') || null;
    this.playPauseBtn = doc.getElementById('btn-action-playpause');
    this.sepEl = this.rootEl.querySelector('.sab-sep');
    this.chipsEl = doc.getElementById('stage-action-chips');

    this.prevBtn?.addEventListener('click', () => this.step(-1));
    this.nextBtn?.addEventListener('click', () => this.step(1));
    this.playPauseBtn?.addEventListener('click', () => this.togglePause());

    this._installKeyboardShortcuts();
    this._installToolbarFocusFallback();
    this.render({ scrollChip: false });
    return this;
  }

  configure(config = {}) {
    this.state.configure(config);
    this._rebuildChips();
    this.render({ scrollChip: false });
    return this.state.getSnapshot();
  }

  clear() {
    this.state.clear();
    this._rebuildChips();
    this.render({ scrollChip: false });
  }

  selectIndex(index, { trigger = true, scrollChip = true } = {}) {
    const item = this.state.selectIndex(index, { trigger });
    this.render({ scrollChip });
    if (trigger) this.onAfterChange?.(this.state.getSnapshot());
    return item;
  }

  step(delta, { trigger = true, scrollChip = true } = {}) {
    const item = this.state.step(delta, { trigger });
    this.render({ scrollChip });
    if (trigger) this.onAfterChange?.(this.state.getSnapshot());
    return item;
  }

  syncExternalSelect(index, { scrollChip = true } = {}) {
    return this.selectIndex(index, { trigger: false, scrollChip });
  }

  syncExternalPaused(paused) {
    this.state.setPaused(paused);
    this.render({ scrollChip: false });
  }

  syncExtraToggle(toggleId, { label, pressed } = {}) {
    const entry = this.state.extraToggles.find((t) => t.id === toggleId);
    if (entry) {
      if (label !== undefined) entry.label = label;
      if (pressed !== undefined) entry.pressed = Boolean(pressed);
    }
    const btn = this._extraToggleButtons.find((b) => b.dataset.extraToggleId === toggleId);
    if (btn) {
      if (label !== undefined) btn.textContent = label;
      if (pressed !== undefined) {
        btn.setAttribute('aria-pressed', String(Boolean(pressed)));
        btn.classList.toggle('is-active', Boolean(pressed));
      }
    }
  }

  togglePause() {
    if (!this.state.canPause) return false;
    const nextPaused = this.state.togglePause();
    this.onPauseToggle?.(nextPaused);
    this.render({ scrollChip: false });
    this.onAfterChange?.(this.state.getSnapshot());
    return nextPaused;
  }

  _rebuildChips() {
    if (!this.chipsEl) return;
    this.chipsEl.replaceChildren();
    this._chipButtons = [];
    this._extraToggleButtons = [];

    const doc = this.chipsEl.ownerDocument;
    const hasGroups = this.state.items.some((it) => Boolean(it && it.group));

    let currentGroupKey = null;
    let currentGroupEl = null;

    this.state.items.forEach((item, idx) => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'sab-chip';
      btn.dataset.actionIdx = String(idx);
      if (item.group) btn.dataset.actionGroup = String(item.group);
      if (item.clipKey) btn.dataset.clipKey = String(item.clipKey);
      btn.textContent = item.label;
      btn.setAttribute('aria-pressed', String(idx === this.state.activeIndex));
      btn.addEventListener('click', () => this.selectIndex(idx, { trigger: true, scrollChip: true }));

      if (hasGroups && item.group) {
        if (item.group !== currentGroupKey || !currentGroupEl) {
          currentGroupKey = item.group;
          currentGroupEl = doc.createElement('div');
          currentGroupEl.className = 'sab-group';
          currentGroupEl.dataset.actionGroup = String(item.group);
          currentGroupEl.setAttribute('role', 'group');
          const gLabel = String(item.groupLabel || item.group);
          currentGroupEl.setAttribute('aria-label', gLabel);
          const lbl = doc.createElement('span');
          lbl.className = 'sab-group-label';
          lbl.textContent = gLabel;
          currentGroupEl.appendChild(lbl);
          this.chipsEl.appendChild(currentGroupEl);
        }
        currentGroupEl.appendChild(btn);
      } else {
        currentGroupKey = null;
        currentGroupEl = null;
        this.chipsEl.appendChild(btn);
      }
      this._chipButtons.push(btn);
    });

    if (this.state.extraToggles.length > 0 && this._chipButtons.length > 0) {
      const div = doc.createElement('span');
      div.className = 'sab-group-sep';
      div.setAttribute('role', 'separator');
      div.setAttribute('aria-orientation', 'vertical');
      this.chipsEl.appendChild(div);
    }

    for (const extra of this.state.extraToggles) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'sab-chip sab-chip--toggle';
      btn.dataset.extraToggleId = extra.id;
      btn.textContent = extra.label;
      if (!extra.command) btn.setAttribute('aria-pressed', String(Boolean(extra.pressed)));
      btn.classList.toggle('is-active', Boolean(extra.pressed));
      btn.addEventListener('click', () => {
        extra.onToggle?.();
      });
      this.chipsEl.appendChild(btn);
      this._extraToggleButtons.push(btn);
    }

    this._syncRovingTabindex();
  }

  render({ scrollChip = false } = {}) {
    if (!this.rootEl) return;
    const snap = this.state.getSnapshot();
    this.rootEl.hidden = !snap.visible;
    this.rootEl.dataset.mode = snap.mode;

    if (!snap.visible) return;

    const hasItems = snap.count > 0;
    const isViews = snap.mode === 'views';
    const prevLabel = isViews ? '上一视角' : '上一动作';
    const nextLabel = isViews ? '下一视角' : '下一动作';

    if (this.prevBtn) {
      this.prevBtn.hidden = !hasItems;
      this.prevBtn.setAttribute('aria-label', prevLabel);
      this.prevBtn.title = `${prevLabel} ([)`;
      this.prevBtn.setAttribute('aria-disabled', String(snap.count <= 1));
    }
    if (this.nextBtn) {
      this.nextBtn.hidden = !hasItems;
      this.nextBtn.setAttribute('aria-label', nextLabel);
      this.nextBtn.title = `${nextLabel} (])`;
      this.nextBtn.setAttribute('aria-disabled', String(snap.count <= 1));
    }
    if (this.readoutEl) {
      this.readoutEl.hidden = !hasItems;
      if (this.readoutLabelEl) this.readoutLabelEl.textContent = snap.readout.label;
      if (this.readoutCountEl) this.readoutCountEl.textContent = snap.readout.counter;
    }
    if (this.playPauseBtn) {
      this.playPauseBtn.hidden = !snap.canPause;
      this.playPauseBtn.textContent = snap.pauseLabel;
      this.playPauseBtn.setAttribute('aria-pressed', String(snap.paused));
      this.playPauseBtn.classList.toggle('is-paused', snap.paused);
    }

    const hasChips = this._chipButtons.length > 0 || this._extraToggleButtons.length > 0;
    if (this.chipsEl) this.chipsEl.hidden = !hasChips;
    if (this.sepEl) this.sepEl.hidden = !(hasItems && hasChips);

    for (let i = 0; i < this._chipButtons.length; i += 1) {
      const btn = this._chipButtons[i];
      const active = i === snap.activeIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    }

    if (scrollChip && snap.activeIndex >= 0 && this._chipButtons[snap.activeIndex]) {
      const activeChip = this._chipButtons[snap.activeIndex];
      const reduced =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      try {
        activeChip.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      } catch (_err) {
        activeChip.scrollIntoView?.();
      }
    }
  }

  _installKeyboardShortcuts() {
    if (typeof window === 'undefined') return;
    this._boundKeydown = (e) => {
      if (!this.state.isVisible()) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || activeEl?.isContentEditable) {
        return;
      }
      if (document.querySelector('dialog[open]')) return;

      if (e.key === '[' && this.state.items.length > 1) {
        e.preventDefault();
        this.step(-1);
      } else if (e.key === ']' && this.state.items.length > 1) {
        e.preventDefault();
        this.step(1);
      } else if (e.key === ' ' && this.state.canPause) {
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        this.togglePause();
      }
    };
    window.addEventListener('keydown', this._boundKeydown);
  }

  _getFocusableButtons() {
    if (!this.rootEl) return [];
    return Array.from(this.rootEl.querySelectorAll('button:not([hidden])'));
  }

  _syncRovingTabindex() {
    if (typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype) return;
    const buttons = this._getFocusableButtons();
    buttons.forEach((btn, idx) => {
      btn.tabIndex = idx === 0 ? 0 : -1;
    });
  }

  _installToolbarFocusFallback() {
    if (!this.rootEl) return;
    if (typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype) return;

    this._boundToolbarFocusin = ({ target }) => {
      const buttons = this._getFocusableButtons();
      if (!buttons.includes(target)) return;
      buttons.forEach((btn) => {
        btn.tabIndex = btn === target ? 0 : -1;
      });
    };

    this._boundToolbarKeydown = (e) => {
      const buttons = this._getFocusableButtons();
      if (buttons.length <= 1) return;
      const idx = buttons.indexOf(document.activeElement);
      if (idx < 0) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % buttons.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + buttons.length) % buttons.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = buttons.length - 1;
      if (nextIdx < 0) return;
      e.preventDefault();
      e.stopPropagation();
      buttons.forEach((btn, i) => {
        btn.tabIndex = i === nextIdx ? 0 : -1;
      });
      buttons[nextIdx].focus();
    };

    this.rootEl.addEventListener('focusin', this._boundToolbarFocusin);
    this.rootEl.addEventListener('keydown', this._boundToolbarKeydown);
  }

  dispose() {
    if (this._boundKeydown && typeof window !== 'undefined') {
      window.removeEventListener('keydown', this._boundKeydown);
    }
    if (this.rootEl && this._boundToolbarFocusin) {
      this.rootEl.removeEventListener('focusin', this._boundToolbarFocusin);
    }
    if (this.rootEl && this._boundToolbarKeydown) {
      this.rootEl.removeEventListener('keydown', this._boundToolbarKeydown);
    }
  }
}
