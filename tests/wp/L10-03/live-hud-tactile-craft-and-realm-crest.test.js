/**
 * @file tests/wp/L10-03/live-hud-tactile-craft-and-realm-crest.test.js
 * Local Wave 10 (`L10-3`) Automated Verification Suite:
 *   1. Dual-Realm Compass Crest (`data-hook="hudRealmCrest"`) & `updateRealmBadge(realmPolicy)`:
 *      clean toggle between `共享核心` (`shared_hub_public`) and `个人异境` (`private_outer_world`),
 *      zero DOM churn on identical state, zero emoji, zero spaced middle-dot, zero raw digits.
 *   2. `HudModeController` visibility gating for `hudRealmCrest`:
 *      hidden cleanly in `title` / `creator` / `dialogue` / modal overlays / non-explore-combat modes,
 *      visible strictly in `exploration` & `combat`.
 *   3. Zero `[Esc]` text on visible buttons in `DiegeticHudController.js`, sculpted `.crpg-close-medallion`
 *      buttons with preserved `data-*` & `aria-label`s, compact tactile HUD DOM markup, and 100% closed
 *      double-quoted HTML attributes.
 *   4. `SvgIconsAndTheme.css` tactile oiled-walnut / hammered-bronze / velvet-crimson / octagonal-leather
 *      HUD polish with strictly ZERO `blur()`, ZERO `backdrop-filter`, ZERO `!important`, z-index in 0..800,
 *      and zero Copy/IP / text-hygiene violations.
 *   5. V20 HUD occlusion budgets (`<= 14%` exploration, `<= 22%` combat, 0 overlaps, 0 center occlusion)
 *      across 1280x800, 1440x900, and 1920x1080.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DiegeticHudController,
  HUD_MODES,
  HudModeController,
  computeHudModeLayoutMetrics,
} from '../../../src/ui/DiegeticHudController.js';
import { resolveZoneRealmPolicy } from '../../../src/core/RealmVisibilityPolicy.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createMiniHudDom({ width = 1280, height = 800 } = {}) {
  const VOID_TAGS = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
  ]);
  const decodeEnt = (s) =>
    String(s ?? '')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  const kebab = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

  const matchSimple = (el, raw) => {
    if (!el || el.nodeType !== 1 || !raw) return false;
    let sel = raw.trim();
    if (!sel) return false;
    const notRe = /:not\(([^)]+)\)/g;
    let nm;
    while ((nm = notRe.exec(sel)) !== null) {
      if (matchSimple(el, nm[1])) return false;
    }
    sel = sel.replace(notRe, '').trim();
    if (!sel) return true;
    const attrRe = /\[([A-Za-z0-9_:-]+)(?:="([^"]*)")?\]/g;
    let am;
    while ((am = attrRe.exec(sel)) !== null) {
      const n = am[1].toLowerCase();
      if (!el.hasAttribute(n)) return false;
      if (am[2] !== undefined && el.getAttribute(n) !== am[2]) return false;
    }
    sel = sel.replace(attrRe, '');
    const idM = sel.match(/#([A-Za-z0-9_-]+)/);
    if (idM && el.id !== idM[1]) return false;
    sel = sel.replace(/#[A-Za-z0-9_-]+/g, '');
    const clsRe = /\.([A-Za-z0-9_-]+)/g;
    let cm;
    while ((cm = clsRe.exec(sel)) !== null) {
      if (!el.classList.contains(cm[1])) return false;
    }
    sel = sel.replace(/\.[A-Za-z0-9_-]+/g, '').trim();
    return !(sel && sel !== '*' && el.tagName.toLowerCase() !== sel.toLowerCase());
  };

  const matchCompound = (el, comp) => {
    const parts = comp.trim().split(/\s+/).filter(Boolean);
    if (!parts.length || !matchSimple(el, parts[parts.length - 1])) return false;
    let cur = el.parentElement;
    for (let i = parts.length - 2; i >= 0; i -= 1) {
      while (cur && !matchSimple(cur, parts[i])) cur = cur.parentElement;
      if (!cur) return false;
      cur = cur.parentElement;
    }
    return true;
  };

  class MiniEl {
    constructor(tag, ownerDoc) {
      this.nodeType = 1;
      this.tagName = String(tag || 'div').toUpperCase();
      this.ownerDocument = ownerDoc;
      this.parentElement = null;
      this.parentNode = null;
      this.children = [];
      this._attrs = new Map();
      this.dataset = {};
      this.style = {
        setProperty(k, v) { this[k] = v; },
        getPropertyValue(k) { return this[k] || ''; },
      };
      this._classes = new Set();
      const self = this;
      this.classList = {
        add(...ts) {
          for (const t of ts) for (const p of String(t || '').split(/\s+/)) if (p) self._classes.add(p);
          self._attrs.set('class', [...self._classes].join(' '));
        },
        remove(...ts) {
          for (const t of ts) for (const p of String(t || '').split(/\s+/)) if (p) self._classes.delete(p);
          self._attrs.set('class', [...self._classes].join(' '));
        },
        toggle(t, f) {
          const next = f !== undefined ? Boolean(f) : !self._classes.has(t);
          if (next) self._classes.add(t);
          else self._classes.delete(t);
          self._attrs.set('class', [...self._classes].join(' '));
          return next;
        },
        contains(t) { return self._classes.has(t); },
      };
      this._listeners = new Map();
      this._text = '';
      this._raw = '';
      this._innerHtmlWrites = 0;
      this.value = '';
      this.checked = false;
      this.disabled = false;
      this.hidden = false;
    }
    get id() { return this._attrs.get('id') || ''; }
    set id(v) { this.setAttribute('id', v); }
    get className() { return [...this._classes].join(' '); }
    set className(v) { this.setAttribute('class', v); }
    setAttribute(n, v) {
      const k = String(n).toLowerCase();
      const s = String(v ?? '');
      this._attrs.set(k, s);
      if (k === 'class') this._classes = new Set(s.split(/\s+/).filter(Boolean));
      else if (k === 'value') this.value = s;
      else if (k === 'disabled') this.disabled = true;
      else if (k === 'hidden') this.hidden = true;
      else if (k.startsWith('data-')) this.dataset[kebab(k.slice(5))] = s;
    }
    getAttribute(n) {
      const k = String(n).toLowerCase();
      return this._attrs.has(k) ? this._attrs.get(k) : null;
    }
    hasAttribute(n) { return this._attrs.has(String(n).toLowerCase()); }
    removeAttribute(n) {
      const k = String(n).toLowerCase();
      this._attrs.delete(k);
      if (k === 'disabled') this.disabled = false;
      if (k === 'hidden') this.hidden = false;
    }
    appendChild(c) {
      if (!c) return c;
      c.parentElement = this;
      c.parentNode = this;
      this.children.push(c);
      return c;
    }
    insertBefore(c, ref) {
      if (!c) return c;
      const idx = this.children.indexOf(ref);
      c.parentElement = this;
      c.parentNode = this;
      if (idx >= 0) this.children.splice(idx, 0, c);
      else this.children.push(c);
      return c;
    }
    remove() {
      if (this.parentElement) {
        const i = this.parentElement.children.indexOf(this);
        if (i >= 0) this.parentElement.children.splice(i, 1);
        this.parentElement = null;
        this.parentNode = null;
      }
    }
    contains(o) {
      let c = o;
      while (c) {
        if (c === this) return true;
        c = c.parentElement;
      }
      return false;
    }
    closest(s) {
      let c = this;
      while (c) {
        if (matchSimple(c, s)) return c;
        c = c.parentElement;
      }
      return null;
    }
    get textContent() {
      return this.children.length === 0
        ? this._text
        : this._text + this.children.map((c) => c.textContent).join('');
    }
    set textContent(v) {
      this.children = [];
      this._raw = '';
      this._text = String(v ?? '');
    }
    get innerHTML() { return this._raw; }
    set innerHTML(html) {
      const str = String(html ?? '');
      this._innerHtmlWrites += 1;
      this._raw = str;
      this._text = '';
      this.children = [];
      const clean = str.replace(/<!--[\s\S]*?-->/g, '');
      const tokRe = /<\/?([A-Za-z][A-Za-z0-9-]*)([^>]*?)(\/?)>|([^<]+)/g;
      const stack = [this];
      let m;
      while ((m = tokRe.exec(clean)) !== null) {
        if (m[4] !== undefined) {
          const t = decodeEnt(m[4]);
          if (t && stack[stack.length - 1].children.length === 0) {
            stack[stack.length - 1]._text += t;
          }
          continue;
        }
        const full = m[0];
        const tag = m[1].toLowerCase();
        const attrPart = m[2] || '';
        const sc = m[3] === '/' || VOID_TAGS.has(tag);
        const closing = full.startsWith('</');
        if (tag === 'svg') {
          if (!closing) {
            const sEl = new MiniEl('svg', this.ownerDocument);
            let am;
            const aRe = /([:@A-Za-z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
            while ((am = aRe.exec(attrPart)) !== null) {
              sEl.setAttribute(am[1], decodeEnt(am[2] ?? am[3] ?? am[4] ?? ''));
            }
            stack[stack.length - 1].appendChild(sEl);
            if (!sc) {
              const ci = clean.indexOf('</svg>', tokRe.lastIndex);
              if (ci !== -1) tokRe.lastIndex = ci + 6;
            }
          }
          continue;
        }
        if (closing) {
          for (let i = stack.length - 1; i >= 1; i -= 1) {
            if (stack[i].tagName.toLowerCase() === tag) {
              stack.length = i;
              break;
            }
          }
          continue;
        }
        const el = new MiniEl(tag, this.ownerDocument);
        let am;
        const aRe = /([:@A-Za-z0-9_-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
        while ((am = aRe.exec(attrPart)) !== null) {
          el.setAttribute(am[1], decodeEnt(am[2] ?? am[3] ?? am[4] ?? ''));
        }
        stack[stack.length - 1].appendChild(el);
        if (!sc) stack.push(el);
      }
    }
    querySelectorAll(grp) {
      const sels = String(grp || '').split(',').map((s) => s.trim()).filter(Boolean);
      const out = [];
      const visit = (n) => {
        for (const ch of n.children) {
          if (sels.some((s) => matchCompound(ch, s))) out.push(ch);
          visit(ch);
        }
      };
      visit(this);
      return out;
    }
    querySelector(grp) { return this.querySelectorAll(grp)[0] || null; }
    addEventListener(t, fn) {
      if (!this._listeners.has(t)) this._listeners.set(t, new Set());
      this._listeners.get(t).add(fn);
    }
    removeEventListener(t, fn) { this._listeners.get(t)?.delete(fn); }
    dispatchEvent(evt) {
      const e = evt || { type: 'click' };
      if (!e.target) e.target = this;
      e.currentTarget = this;
      e.preventDefault = e.preventDefault || (() => {});
      e.stopPropagation = e.stopPropagation || (() => { e._stopped = true; });
      for (const fn of Array.from(this._listeners.get(e.type) || [])) fn.call(this, e);
      if (!e._stopped && e.bubbles !== false && this.parentElement) {
        this.parentElement.dispatchEvent(e);
      }
      return true;
    }
    click() { if (!this.disabled) this.dispatchEvent({ type: 'click', bubbles: true, target: this }); }
    focus() { if (this.ownerDocument) this.ownerDocument.activeElement = this; }
    getBoundingClientRect() { return { left: 0, top: 0, right: width, bottom: height, width, height }; }
  }

  const doc = {
    head: null,
    body: null,
    activeElement: null,
    createElement(tag) { return new MiniEl(tag, doc); },
    getElementById(id) { return doc.body.querySelector(`#${id}`) || doc.head.querySelector(`#${id}`); },
    querySelector(sel) { return doc.body.querySelector(sel) || doc.head.querySelector(sel); },
    querySelectorAll(sel) { return [...doc.body.querySelectorAll(sel), ...doc.head.querySelectorAll(sel)]; },
    addEventListener() {},
    removeEventListener() {},
  };
  doc.head = new MiniEl('head', doc);
  doc.body = new MiniEl('body', doc);
  const win = {
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: 1,
    document: doc,
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true; },
  };

  const prevDoc = globalThis.document;
  const prevWin = globalThis.window;
  const prevHtmlEl = globalThis.HTMLElement;
  globalThis.document = doc;
  globalThis.window = win;
  globalThis.HTMLElement = MiniEl;

  return {
    doc,
    win,
    MiniEl,
    restore() {
      globalThis.document = prevDoc;
      if (prevWin === undefined) delete globalThis.window;
      else globalThis.window = prevWin;
      if (prevHtmlEl === undefined) delete globalThis.HTMLElement;
      else globalThis.HTMLElement = prevHtmlEl;
    },
  };
}

function assertClosedDoubleQuotedHtmlAttributes(html, label) {
  const raw = String(html || '');
  const tagRe = /<[a-zA-Z][^>]*>/g;
  let m;
  while ((m = tagRe.exec(raw)) !== null) {
    const tag = m[0];
    const quotes = (tag.match(/"/g) || []).length;
    assert.equal(quotes % 2, 0, `Unclosed double-quoted attribute in ${label}: ${tag}`);
  }
}

function stripCssComments(css) {
  return String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
}

test('L10-03.1 Dual-Realm Compass Crest toggles cleanly between 共享核心 and 个人异境 with zero DOM churn & strict hygiene', () => {
  const env = createMiniHudDom({ width: 1440, height: 900 });
  try {
    const hud = new DiegeticHudController({ rootEl: env.doc.body });
    const crest = hud.els.hudRealmCrest;
    const iconEl = hud.els.hudRealmCrestIcon;
    const labelEl = hud.els.hudRealmCrestLabel;

    assert.ok(crest, 'Missing data-hook="hudRealmCrest" in HUD DOM shell');
    assert.ok(iconEl, 'Missing data-hook="hudRealmCrestIcon"');
    assert.ok(labelEl, 'Missing data-hook="hudRealmCrestLabel"');
    assert.ok(
      hud.els.cornerCompass.contains(crest),
      'hudRealmCrest must be anchored cleanly inside cornerCompass beneath the compass rose'
    );

    hud.setHudMode('exploration');
    assert.equal(crest.classList.contains('is-hidden'), false, 'hudRealmCrest must be visible in exploration');

    // 1. Shared L0 Hub mode (using canonical RealmVisibilityPolicy output)
    const sharedPolicy = resolveZoneRealmPolicy({ hubId: 'hub_grand_freeport', networkOnline: true });
    const sharedRes = hud.updateRealmBadge(sharedPolicy);
    assert.equal(sharedRes.realmScope, 'shared_hub_public');
    assert.equal(sharedRes.labelZh, '共享核心');
    assert.equal(sharedRes.mandatoryOnlineVisibility, true);
    assert.equal(labelEl.textContent, '共享核心');
    assert.equal(crest.getAttribute('data-realm-scope'), 'shared_hub_public');
    assert.equal(crest.getAttribute('title'), '共享核心区·联机可见');
    assert.equal(crest.classList.contains('is-realm-hub'), true);
    assert.equal(crest.classList.contains('is-realm-wild'), false);
    assert.ok(iconEl.innerHTML.includes('crpg-realm-crest-svg'), 'Shared hub mode must render golden lantern SVG');
    assert.ok(iconEl.innerHTML.includes('M6 2.5H10'), 'Shared hub mode must use lantern path geometry');

    // Text hygiene: 2-4 chars, zero emoji, zero spaced middle-dot, zero raw numbers
    assert.ok(Array.from(labelEl.textContent).length >= 2 && Array.from(labelEl.textContent).length <= 4);
    assert.equal(/\d/.test(labelEl.textContent), false, 'Crest label must contain zero raw digits');
    assert.equal(/\d/.test(crest.getAttribute('title')), false, 'Crest tooltip must contain zero raw digits');
    assert.equal(validateTextHygiene(labelEl.textContent, 'hub_label').ok, true);
    assert.equal(validateTextHygiene(crest.getAttribute('title'), 'hub_title').ok, true);
    assertClosedDoubleQuotedHtmlAttributes(iconEl.innerHTML, 'hub_icon_svg');

    // Zero DOM churn on repeat call with unchanged policy
    const writesBeforeRepeat = iconEl._innerHtmlWrites;
    const repeatRes = hud.updateRealmBadge({
      realmScope: 'shared_hub_public',
      badgeLabelZh: '共享枢纽·在线',
      mandatoryOnlineVisibility: true,
    });
    assert.equal(repeatRes.updated, false, 'Identical realm policy must not trigger redundant DOM churn');
    assert.equal(iconEl._innerHtmlWrites, writesBeforeRepeat, 'Icon DOM must not be rewritten when unchanged');

    // 2. Private Outer World mode (using canonical RealmVisibilityPolicy output)
    const privatePolicy = resolveZoneRealmPolicy({ topologyLayer: 'L2_procedural_outer', networkOnline: true });
    const privateRes = hud.updateRealmBadge(privatePolicy);
    assert.equal(privateRes.updated, true);
    assert.equal(privateRes.realmScope, 'private_outer_world');
    assert.equal(privateRes.labelZh, '个人异境');
    assert.equal(privateRes.mandatoryOnlineVisibility, false);
    assert.equal(labelEl.textContent, '个人异境');
    assert.equal(crest.getAttribute('data-realm-scope'), 'private_outer_world');
    assert.equal(crest.getAttribute('title'), '个人野外·默认仅己可见，邀友可入');
    assert.equal(crest.classList.contains('is-realm-wild'), true);
    assert.equal(crest.classList.contains('is-realm-hub'), false);
    assert.ok(iconEl.innerHTML.includes('crpg-realm-crest-svg'), 'Private outer world must render pine-arch gate SVG');
    assert.ok(iconEl.innerHTML.includes('M2.5 13.5V6.5'), 'Private outer world must use pine-arch gate path geometry');

    assert.ok(Array.from(labelEl.textContent).length >= 2 && Array.from(labelEl.textContent).length <= 4);
    assert.equal(/\d/.test(labelEl.textContent), false);
    assert.equal(/\d/.test(crest.getAttribute('title')), false);
    assert.equal(validateTextHygiene(labelEl.textContent, 'wild_label').ok, true);
    assert.equal(validateTextHygiene(crest.getAttribute('title'), 'wild_title').ok, true);
    assertClosedDoubleQuotedHtmlAttributes(iconEl.innerHTML, 'wild_icon_svg');

    // Zero DOM churn on repeated private outer world update
    const writesBeforeWildRepeat = iconEl._innerHtmlWrites;
    const wildRepeat = hud.updateRealmBadge({
      realmScope: 'private_outer_world',
      badgeLabelZh: '私人异境',
      mandatoryOnlineVisibility: false,
    });
    assert.equal(wildRepeat.updated, false);
    assert.equal(iconEl._innerHtmlWrites, writesBeforeWildRepeat);

    // 3. Offline Shared Hub fallback still renders clean 共享核心 with zero raw numbers
    const offlineHub = resolveZoneRealmPolicy({ hubId: 'hub_grand_freeport', networkOnline: false });
    const offlineRes = hud.updateRealmBadge(offlineHub);
    assert.equal(offlineRes.updated, true);
    assert.equal(labelEl.textContent, '共享核心');
    assert.equal(crest.getAttribute('title'), '共享核心区·离线单人');
    assert.equal(validateTextHygiene(crest.getAttribute('title'), 'offline_hub_title').ok, true);
    assert.equal(/\d/.test(crest.getAttribute('title')), false);

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('L10-03.2 HudModeController hides hudRealmCrest cleanly in TITLE / DIALOGUE / MODAL and shows only in EXPLORE / COMBAT', () => {
  const env = createMiniHudDom({ width: 1280, height: 800 });
  try {
    const hud = new DiegeticHudController({ rootEl: env.doc.body });
    const modeCtrl = hud.hudModeController;
    const crest = hud.els.hudRealmCrest;

    assert.ok(modeCtrl instanceof HudModeController);

    // Permission check across all 9 canonical HUD modes
    for (const mode of HUD_MODES) {
      const expectedPermitted = mode === 'exploration' || mode === 'combat';
      assert.equal(
        modeCtrl.isHookPermittedInMode('hudRealmCrest', mode),
        expectedPermitted,
        `hudRealmCrest permission mismatch in mode "${mode}"`
      );
      hud.setHudMode(mode);
      assert.equal(
        crest.classList.contains('is-hidden'),
        !expectedPermitted,
        `hudRealmCrest DOM visibility mismatch in mode "${mode}"`
      );
    }

    // Modal gating while in EXPLORATION: Codex, Wave8 modal, Epilogue, and explicit setModalOverlayOpen
    hud.setHudMode('exploration');
    assert.equal(crest.classList.contains('is-hidden'), false);

    hud.openCodex('quests');
    assert.equal(crest.classList.contains('is-hidden'), true, 'hudRealmCrest must hide when Codex modal opens');
    hud.closeCodex();
    assert.equal(crest.classList.contains('is-hidden'), false, 'hudRealmCrest must restore when Codex modal closes');

    hud.openWave8RosterAndCodexModal('roster');
    assert.equal(crest.classList.contains('is-hidden'), true, 'hudRealmCrest must hide when Wave8 modal opens');
    hud.closeWave8RosterAndCodexModal();
    assert.equal(crest.classList.contains('is-hidden'), false, 'hudRealmCrest must restore when Wave8 modal closes');

    hud.openEpilogueTapestry({ title: '测试终卷' });
    assert.equal(crest.classList.contains('is-hidden'), true, 'hudRealmCrest must hide when Epilogue modal opens');
    hud.closeEpilogueTapestry();
    assert.equal(crest.classList.contains('is-hidden'), false, 'hudRealmCrest must restore when Epilogue modal closes');

    // Modal gating in COMBAT via explicit HudModeController modal overlay flag
    hud.setHudMode('combat');
    assert.equal(crest.classList.contains('is-hidden'), false);
    modeCtrl.setModalOverlayOpen(true);
    assert.equal(crest.classList.contains('is-hidden'), true, 'hudRealmCrest must hide when modal overlay is active');
    modeCtrl.setModalOverlayOpen(false);
    assert.equal(crest.classList.contains('is-hidden'), false, 'hudRealmCrest must reappear in combat after modal closes');

    // Entering DIALOGUE hides crest and returning to EXPLORATION restores it
    hud.openCinematicDialogue({
      speakerName: '守望者',
      text: '雾色渐浓。',
      choices: [{ label: '告别' }],
    });
    assert.equal(crest.classList.contains('is-hidden'), true, 'hudRealmCrest must hide in dialogue');
    hud.closeCinematicDialogue();
    assert.equal(crest.classList.contains('is-hidden'), false, 'hudRealmCrest must restore after dialogue');

    // Returning to TITLE hides crest
    hud.setTitleVisible(true);
    assert.equal(crest.classList.contains('is-hidden'), true, 'hudRealmCrest must hide in title');

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('L10-03.3 Zero [Esc] on visible buttons, sculpted close medallions, tactile HUD markup & 100% closed HTML attributes', () => {
  const hudSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/DiegeticHudController.js'), 'utf8');

  // 1. Scan every <button>...</button> in DiegeticHudController.js for visible [Esc] text
  const btnRe = /<button\b[\s\S]*?<\/button>/g;
  let m;
  let buttonCount = 0;
  while ((m = btnRe.exec(hudSrc)) !== null) {
    buttonCount += 1;
    const rawBtn = m[0];
    const visibleText = rawBtn
      .replace(/<svg[\s\S]*?<\/svg>/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    assert.equal(
      /\[Esc\]/i.test(visibleText),
      false,
      `Visible button text must not contain [Esc]: ${visibleText}`
    );
  }
  assert.ok(buttonCount >= 40, `Expected button audit to inspect >= 40 buttons, got ${buttonCount}`);

  // 2. Modal close buttons use sculpted .crpg-close-medallion while preserving data-* & aria-label
  for (const [desc, pattern] of [
    ['Settings close medallion', /class="crpg-close-medallion settings-close-btn"[^>]*data-settings-cmd="close"[^>]*aria-label="关闭"/],
    ['Codex close medallion', /class="crpg-close-medallion codex-close-btn"[^>]*data-codex-close="1"[^>]*aria-label="关闭"/],
    ['Epilogue close medallion', /class="crpg-close-medallion crpg-close-medallion--crimson"[^>]*data-epilogue-close="1"[^>]*aria-label="关闭"/],
    ['Boutique/workshop close medallion', /class="crpg-close-medallion v19-wiz-close-btn"[^>]*data-v19-boutique-close="1"[^>]*aria-label="离开工坊"/],
  ]) {
    assert.match(hudSrc, pattern, `Missing ${desc}`);
  }

  // 3. Verify live DOM renders for party frames, action deck, and bottom-left location ribbon plaque
  const env = createMiniHudDom({ width: 1440, height: 900 });
  try {
    const hud = new DiegeticHudController({ rootEl: env.doc.body });
    hud.setHudMode('exploration');

    const hero = {
      id: 'hero_l10',
      name: '艾尔文',
      level: 4,
      hp: 32,
      maxHp: 38,
      mp: 6,
      maxMp: 8,
      ac: 16,
      abilities: [{ id: 'slash', name: '重斩', costType: 'action' }],
    };
    hud.renderPartyRail([hero], 'hero_l10');
    hud.renderActionDeck(hero, { active: false });
    hud.updateRegionalEcologyBriefing({ regionNameZh: '碎石水车峡谷', folded: true });

    const partyHtml = hud.els.partyRail.innerHTML;
    const deckHtml = hud.els.actionDeck.innerHTML;
    const locHtml = hud.els.regionalEcologyBriefingBar.innerHTML;

    assertClosedDoubleQuotedHtmlAttributes(partyHtml, 'partyRail');
    assertClosedDoubleQuotedHtmlAttributes(deckHtml, 'actionDeck');
    assertClosedDoubleQuotedHtmlAttributes(locHtml, 'regionalEcologyBriefingBar');

    assert.ok(partyHtml.includes('crpg-party-lv-shield'), 'Party portrait must render compact level shield badge');
    assert.ok(deckHtml.includes('deck-hp-ticks'), 'Action deck HP gauge must render brass tick marks');
    assert.ok(deckHtml.includes('v13-spellbook-toggle-btn'), 'Action deck must render compact icon-first mode toggle');
    assert.ok(
      hud.els.regionalEcologyBriefingBar.classList.contains('crpg-location-ribbon-plaque'),
      'Bottom-left location banner must carry sculpted ribbon plaque class'
    );
    assert.ok(locHtml.includes('crpg-location-pin-svg'), 'Location banner must render heraldic compass-pin SVG');

    for (const [label, html] of [
      ['partyRail', partyHtml],
      ['actionDeck', deckHtml],
      ['locationPlaque', locHtml],
    ]) {
      assert.equal(html.includes('[Esc]'), false, `Unexpected [Esc] in rendered ${label}`);
      assert.equal(validateTextHygiene(html, label).ok, true, `Text hygiene failure in ${label}`);
    }

    hud.destroy();
  } finally {
    env.restore();
  }
});

test('L10-03.4 SvgIconsAndTheme.css tactile walnut/bronze craft rules, zero blur/backdrop-filter/!important, z-index budget & Copy/IP hygiene', () => {
  const cssPath = path.join(REPO_ROOT, 'src/ui/SvgIconsAndTheme.css');
  const css = fs.readFileSync(cssPath, 'utf8');

  // Required L10-3 tactile HUD selectors & visual techniques
  for (const needle of [
    '#crpg-ui-layer .bg3-action-deck::before',
    '#crpg-ui-layer .bg3-action-deck::after',
    '#crpg-ui-layer .bg3-action-deck .deck-hp-bar-wrap',
    '#crpg-ui-layer .bg3-action-deck .deck-hp-ticks',
    '#crpg-ui-layer .bg3-action-deck .bg3-slot',
    '#crpg-ui-layer .bg3-party-rail .party-medallion::before',
    '#crpg-ui-layer .bg3-party-rail .party-medallion.is-selected',
    '#crpg-ui-layer .bg3-party-rail .crpg-party-lv-shield',
    '#crpg-ui-layer .bg3-corner-compass .codex-sigil-strip.v19-portable-four-nav .codex-sigil-btn.v13-primary-nav-pill',
    '#crpg-ui-layer .v18-bottom-left-stack-dock .crpg-location-ribbon-plaque',
    '#crpg-ui-layer .crpg-hud-realm-crest',
    '#crpg-ui-layer .crpg-hud-realm-crest.is-realm-hub',
    '#crpg-ui-layer .crpg-hud-realm-crest.is-realm-wild',
    '#crpg-ui-layer.mode-title .crpg-hud-realm-crest',
    '#crpg-ui-layer.mode-dialogue .crpg-hud-realm-crest',
    'clip-path: polygon(',
  ]) {
    assert.ok(css.includes(needle), `SvgIconsAndTheme.css missing tactile HUD rule: ${needle}`);
  }

  // Zero blur(), zero backdrop-filter, zero !important, balanced braces, z-index in 0..800
  assert.equal(/backdrop-filter/i.test(css), false, 'Forbidden backdrop-filter in SvgIconsAndTheme.css');
  assert.equal(/blur\s*\(/i.test(css), false, 'Forbidden blur() in SvgIconsAndTheme.css');
  assert.equal(/!important/i.test(css), false, 'Forbidden !important in SvgIconsAndTheme.css');

  const cleanCss = stripCssComments(css);
  assert.equal((cleanCss.match(/\{/g) || []).length, (cleanCss.match(/\}/g) || []).length, 'Unbalanced CSS braces');
  for (const m of cleanCss.matchAll(/z-index\s*:\s*([^;{}]+)/gi)) {
    const val = m[1].trim();
    if (val.startsWith('var(') || val === 'auto' || val === 'inherit') continue;
    const n = Number(val);
    assert.ok(Number.isFinite(n) && n >= 0 && n <= 800, `Out-of-budget z-index "${val}" in SvgIconsAndTheme.css`);
  }

  // Hygiene & Copy/IP check on all L10-3 owned files
  const sourceFiles = [
    'src/ui/SvgIconsAndTheme.css',
    'src/ui/hud/HudModeController.js',
    'src/ui/DiegeticHudController.js',
  ];
  for (const rel of sourceFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/backdrop-filter/i.test(content), false, `Forbidden backdrop-filter in ${rel}`);
    assert.equal(/\bblur\s*\(/i.test(content), false, `Forbidden blur() in ${rel}`);
  }
  const ownedFiles = [
    ...sourceFiles,
    'tests/wp/L10-03/live-hud-tactile-craft-and-realm-crest.test.js',
  ];
  for (const rel of ownedFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(validateTextHygiene(content, rel).ok, true, `Text hygiene failure in ${rel}`);
    assert.equal(content.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    if (rel === 'src/ui/hud/HudModeController.js' || rel === 'tests/wp/L10-03/live-hud-tactile-craft-and-realm-crest.test.js') {
      const ipIssues = scanSourceForCopyAndIp(content, rel);
      assert.equal(ipIssues.length, 0, `Copy/IP issues in ${rel}: ${JSON.stringify(ipIssues)}`);
    }
  }
});

test('L10-03.5 V20 HUD occlusion budgets remain strictly <= 14% explore & <= 22% combat with 0 overlaps across 3 resolutions', () => {
  const env = createMiniHudDom({ width: 1280, height: 800 });
  try {
    const hud = new DiegeticHudController({ rootEl: env.doc.body });

    for (const [vw, vh] of [
      [1280, 800],
      [1440, 900],
      [1920, 1080],
    ]) {
      hud.setHudMode('exploration');
      const exp = hud.getHudLayoutMetrics({ viewportWidth: vw, viewportHeight: vh });
      assert.ok(
        exp.unionCoverageRatio <= 0.14 && exp.rawSumCoverageRatio <= 0.14,
        `Exploration coverage ${exp.coveragePct}% exceeded 14% budget at ${vw}x${vh}`
      );
      assert.equal(exp.overlapCount, 0, `Exploration overlap at ${vw}x${vh}`);
      assert.equal(exp.centerOcclusionPx2, 0, `Center observation zone occluded at ${vw}x${vh}`);

      hud.setHudMode('combat');
      const cbt = hud.getHudLayoutMetrics({
        viewportWidth: vw,
        viewportHeight: vh,
        includeOptionalCombatOverlays: true,
      });
      assert.ok(
        cbt.unionCoverageRatio <= 0.22 && cbt.rawSumCoverageRatio <= 0.22,
        `Combat coverage ${cbt.coveragePct}% exceeded 22% budget at ${vw}x${vh}`
      );
      assert.equal(cbt.overlapCount, 0, `Combat overlap at ${vw}x${vh}`);

      const staticExp = computeHudModeLayoutMetrics({ mode: 'exploration', viewportWidth: vw, viewportHeight: vh });
      assert.ok(staticExp.unionCoverageRatio <= 0.14);
      assert.equal(staticExp.overlapCount, 0);
    }

    hud.destroy();
  } finally {
    env.restore();
  }
});
