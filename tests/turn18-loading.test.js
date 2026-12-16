import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { ASSET_PACK_DOMAINS, CONTRACT_VERSION } from '../src/contracts/validators.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { bootPreview } from '../src/dev/uiPreviewBoot.js';
import {
  PREVIEW_VIEWS,
  composeSampleWave8ViewData,
  createPreviewController,
  getViewLoaderKeys,
} from '../src/dev/uiPreviewViews.js';
import { observe } from '../scripts/engineering/lib/intake-catalog.mjs';
import {
  WORLD_COST_SCHEMA_VERSION,
  collectGpuBudgetSnapshot,
  compareWorldCostReports,
  describeMeshingPaths,
  findStaticCycles,
  formatWorldCostText,
  inspectDist,
  inspectPackInSubprocess,
  inspectSourceModules,
  parseHtmlEntry,
  probePackDescriptor,
  scanModuleImports,
  summarizeTelemetryAvailability,
} from '../scripts/engineering/lib/world-cost.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const CLI_PATH = path.join(REPO_ROOT, 'scripts/engineering/inspect-world-cost.mjs');
const KERNEL_URL = pathToFileURL(path.join(REPO_ROOT, 'src/core/VoxelCraftKernel.js')).href;

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  let done;
  try {
    done = fn(dir);
  } catch (err) {
    fs.rmSync(dir, { recursive: true, force: true });
    throw err;
  }
  if (done && typeof done.then === 'function') {
    return done.finally(() => {
      fs.rmSync(dir, { recursive: true, force: true });
    });
  }
  fs.rmSync(dir, { recursive: true, force: true });
  return done;
}

function writeFiles(rootDir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const abs = path.join(rootDir, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createFakeDom(search = '') {
  function toCamel(name) {
    return name.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
  }

  class FakeElement {
    constructor(tagName, ownerDocument) {
      this.tagName = String(tagName || 'DIV').toUpperCase();
      this.ownerDocument = ownerDocument;
      this.parentNode = null;
      this.children = [];
      this.attributes = new Map();
      this.listeners = new Map();
      this.hidden = false;
      this.style = {
        props: new Map(),
        setProperty(k, v) { this.props.set(k, v); },
      };
      this._innerHTML = '';
      this.dataset = new Proxy({}, {
        get: (_, key) => {
          const attr = `data-${String(key).replace(/([A-Z])/g, '-$1').toLowerCase()}`;
          return this.attributes.get(attr);
        },
        set: (_, key, val) => {
          const attr = `data-${String(key).replace(/([A-Z])/g, '-$1').toLowerCase()}`;
          this.attributes.set(attr, String(val));
          return true;
        },
      });
    }

    get id() { return this.attributes.get('id') || ''; }
    set id(val) { this.attributes.set('id', String(val)); }

    get className() { return this.attributes.get('class') || ''; }
    set className(val) { this.attributes.set('class', String(val)); }

    get innerHTML() { return this._innerHTML; }
    set innerHTML(html) {
      this._innerHTML = String(html || '');
      this.children = [];
      // Materialize lightweight nodes needed by TitleMenuView selectors in tests.
      const re = /<(div|button|a|section)\b([^>]*)>/gi;
      let match;
      while ((match = re.exec(this._innerHTML)) !== null) {
        const attrText = match[2];
        if (!/data-title-menu-root|data-title-action|data-view|id="/i.test(attrText)) continue;
        const child = new FakeElement(match[1], this.ownerDocument);
        const attrRe = /([a-zA-Z0-9_-]+)(?:\s*=\s*"([^"]*)")?/g;
        let am;
        while ((am = attrRe.exec(attrText)) !== null) {
          child.attributes.set(am[1], am[2] === undefined ? '' : am[2]);
          if (am[1].startsWith('data-')) {
            child.dataset[toCamel(am[1].slice(5))] = am[2] === undefined ? '' : am[2];
          }
        }
        child.parentNode = this;
        this.children.push(child);
      }
    }

    setAttribute(name, value) { this.attributes.set(name, String(value)); }
    getAttribute(name) { return this.attributes.has(name) ? this.attributes.get(name) : null; }
    hasAttribute(name) { return this.attributes.has(name); }
    removeAttribute(name) { this.attributes.delete(name); }

    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.children.push(child);
      return child;
    }

    removeChild(child) {
      const idx = this.children.indexOf(child);
      if (idx >= 0) {
        this.children.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }

    remove() {
      if (this.parentNode) this.parentNode.removeChild(this);
    }

    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    }

    removeEventListener(type, fn) {
      const set = this.listeners.get(type);
      if (set) set.delete(fn);
    }

    click() {
      const set = this.listeners.get('click');
      if (!set) return;
      for (const fn of Array.from(set)) fn({ target: this });
    }

    _matches(selector) {
      const s = selector.trim();
      if (s.startsWith('#')) return this.id === s.slice(1);
      if (s.startsWith('.')) return this.className.split(/\s+/).includes(s.slice(1));
      const tagAttr = /^([a-z]+)\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]$/i.exec(s);
      if (tagAttr) {
        if (this.tagName !== tagAttr[1].toUpperCase()) return false;
        if (!this.attributes.has(tagAttr[2])) return false;
        return tagAttr[3] === undefined || this.attributes.get(tagAttr[2]) === tagAttr[3];
      }
      const attrOnly = /^\[([a-zA-Z0-9_-]+)(?:="([^"]*)")?\]$/.exec(s);
      if (attrOnly) {
        if (!this.attributes.has(attrOnly[1])) return false;
        return attrOnly[2] === undefined || this.attributes.get(attrOnly[1]) === attrOnly[2];
      }
      return false;
    }

    querySelectorAll(selector) {
      const out = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (child._matches(selector)) out.push(child);
          walk(child);
        }
      };
      walk(this);
      return out;
    }

    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  }

  const win = {
    location: { search },
  };
  const doc = {
    defaultView: win,
    documentElement: null,
    createElement(tag) { return new FakeElement(tag, doc); },
    getElementById(id) {
      return root.id === id ? root : (nav.id === id ? nav : root.querySelector(`#${id}`));
    },
  };
  doc.documentElement = new FakeElement('html', doc);
  const root = new FakeElement('main', doc);
  root.id = 'preview-root';
  const nav = new FakeElement('details', doc);
  nav.id = 'preview-switcher';
  for (const view of PREVIEW_VIEWS) {
    const a = new FakeElement('a', doc);
    a.setAttribute('data-view', view);
    a.dataset.view = view;
    a.setAttribute('href', `?view=${view}`);
    nav.appendChild(a);
  }
  return { win, doc, root, nav };
}

function createFakeModules(events, options = {}) {
  class FakeHud {
    constructor(cfg) {
      events.push(['hud:new', cfg.titleConfig?.hasSave]);
      this.destroyed = false;
      this.cfg = cfg;
      this.els = { uiLayer: cfg.rootEl.ownerDocument.createElement('div') };
      this.els.uiLayer.id = 'crpg-ui-layer';
      const existing = cfg.rootEl.querySelector('#crpg-ui-layer');
      if (existing) existing.remove();
      cfg.rootEl.appendChild(this.els.uiLayer);
      this.v11Panels = {
        openMultiplayerCoopLobbyModal: (arg) => events.push(['hud:coop', arg.connectionState]),
      };
      if (options.throwInHudCtor) throw new Error('hud_ctor_boom');
    }
    showTitleScreen() { events.push(['hud:showTitle']); }
    hideTitleScreen() { events.push(['hud:hideTitle']); }
    openCharacterCreationWizard(arg) { events.push(['hud:creator', arg.step]); }
    openCodex(tab) { events.push(['hud:codex', tab]); }
    openSettingsPopover(arg) { events.push(['hud:settings', Boolean(arg.allowOnTitle)]); }
    openGuildBoardModal() { events.push(['hud:guild']); }
    openCookingModal() { events.push(['hud:cooking']); }
    openFishingOverlay() { events.push(['hud:fishing']); }
    openRegionalTradeModal(arg) { events.push(['hud:trade', arg.partyGold]); }
    openWave8RosterAndCodexModal(tab, data) { events.push(['hud:wave8', tab, data.profileId]); }
    renderPartyRail() { events.push(['hud:party']); }
    renderActionDeck(_, battle) { events.push(['hud:deck', Boolean(battle)]); }
    updateCompassYaw(_, place) { events.push(['hud:compass', place]); }
    updateSeasonWeatherBadge() { events.push(['hud:weather']); }
    updateRealmBadge(policy) { events.push(['hud:realm', policy.tag]); }
    updateRegionalEcologyBriefing() { events.push(['hud:ecology']); }
    destroy() {
      this.destroyed = true;
      events.push(['hud:destroy']);
    }
  }

  class FakeMinimap {
    constructor(cfg) {
      events.push(['minimap:new', cfg.initialState.seed]);
      if (options.throwInMinimapCtor) throw new Error('minimap_ctor_boom');
    }
    destroy() { events.push(['minimap:destroy']); }
  }

  class FakeDialogue {
    constructor(cfg) {
      this.mountParent = cfg.mountParent;
      this.node = cfg.mountParent.ownerDocument.createElement('section');
      this.node.id = 'v19-ots-dialogue-bar';
      this.node.className = 'v19-ots-dialogue-anchor';
      cfg.mountParent.appendChild(this.node);
      events.push(['dialogue:new']);
    }
    openDialogue(npc, ctx) {
      events.push(['dialogue:open', npc.npcId, ctx.weather]);
      if (options.throwInDialogueOpen) throw new Error('dialogue_open_boom');
    }
    destroy() {
      events.push(['dialogue:destroy']);
      this.node.remove();
    }
  }

  return {
    glyphs: { mountGlyphSpriteSheet: () => events.push(['glyphs:mount']) },
    hud: { DiegeticHudController: FakeHud },
    minimap: { LiveWorldMinimapWidget: FakeMinimap },
    dialogue: { InteractiveDialogueModalUI: FakeDialogue },
    realmPolicy: {
      resolveZoneRealmPolicy: (arg) => ({ tag: arg.hubId ? 'shared' : 'wild' }),
    },
    discoveryJournal: {
      buildPersonalTravelJournalView: (entries) => ({ count: entries.length }),
    },
    hiddenLuck: {
      getPublicFortuneView: () => ({ tone: 'omen' }),
    },
  };
}

function createFakePackTree(tmpRoot) {
  const packsDir = path.join(tmpRoot, 'src/content/packs');
  const domain = ASSET_PACK_DOMAINS[0];
  writeFiles(packsDir, {
    'manifest.json': JSON.stringify({
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      packs: [
        { packId: 'fake_eager', domain, modulePath: './fake_eager/index.js' },
        { packId: 'fake_clean', domain, modulePath: './fake_clean/index.js' },
        { packId: 'fake_broken', domain, modulePath: './fake_broken/index.js' },
      ],
    }),
    'fake_eager/mastercraftPart1.js': [
      `import { VoxelCraftGrid } from ${JSON.stringify(KERNEL_URL)};`,
      'export function buildEagerSwatch() {',
      '  const grid = new VoxelCraftGrid(4, 4, 4);',
      '  grid.set(1, 1, 1, 0xc89b52, "matte_voxel");',
      '  return grid.meshWithBakedAO();',
      '}',
      'export const EAGER_MESH = buildEagerSwatch();',
    ].join('\n'),
    'fake_eager/index.js': [
      'import { EAGER_MESH } from "./mastercraftPart1.js";',
      'export const pack = {',
      '  packId: "fake_eager",',
      `  domain: ${JSON.stringify(domain)},`,
      '  entries: [{ id: "fake_eager_item", cachedVerts: EAGER_MESH.stats.vertexCount }],',
      '};',
    ].join('\n'),
    'fake_clean/index.js': [
      `import { VoxelCraftGrid } from ${JSON.stringify(KERNEL_URL)};`,
      'export const pack = {',
      '  packId: "fake_clean",',
      `  domain: ${JSON.stringify(domain)},`,
      '  entries: [{',
      '    id: "fake_clean_item",',
      '    buildVisual() {',
      '      const g = new VoxelCraftGrid(2, 2, 2);',
      '      g.set(0, 0, 0, 0x336699);',
      '      return g.meshWithBakedAO();',
      '    },',
      '  }],',
      '};',
    ].join('\n'),
    'fake_broken/index.js': 'throw new Error("broken_pack_top_level");\n',
  });
  return path.join(packsDir, 'manifest.json');
}

test('Title preview mounts synchronously without loading heavy HUD, minimap, or dialogue modules', async () => {
  const { win, doc, root, nav } = createFakeDom('?view=title&chrome=0');
  const loaded = [];
  const navigated = [];
  const loaders = {};
  for (const key of ['glyphs', 'hud', 'minimap', 'dialogue', 'realmPolicy', 'discoveryJournal', 'hiddenLuck']) {
    loaders[key] = () => {
      loaded.push(key);
      throw new Error(`unexpected loader: ${key}`);
    };
  }

  const booted = bootPreview(root, {
    win,
    doc,
    nav,
    loaders,
    navigate: (next) => navigated.push(next),
  });

  // Title mounts synchronously before awaiting the returned promise.
  assert.equal(win.__UI_PREVIEW_READY__, 'title');
  assert.equal(root.getAttribute('data-preview-managed'), '1');
  assert.equal(nav.hidden, true);
  assert.equal(nav.querySelector('a[data-view="title"]').getAttribute('aria-current'), 'page');
  assert.ok(root.querySelector('[data-title-menu-root]'), 'TitleMenuView root rendered');
  assert.deepEqual(loaded, []);

  const res = await booted.ready;
  assert.equal(res.ok, true);
  assert.equal(res.kind, 'light_title');

  // Continuing on title navigates without importing full HUD.
  root.querySelector('[data-title-action="continue_game"]').click();
  assert.deepEqual(navigated, ['hud']);
  assert.deepEqual(loaded, []);

  booted.controller.dispose();
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  assert.equal(root.querySelector('#crpg-ui-layer'), null);
});

test('Per-view lazy loading isolates dependencies and sets __UI_PREVIEW_READY__ only after mount', async () => {
  assert.deepEqual(getViewLoaderKeys('title'), []);
  assert.deepEqual(getViewLoaderKeys('dialogue'), ['dialogue']);
  assert.deepEqual(getViewLoaderKeys('creator'), ['glyphs', 'hud']);
  assert.deepEqual(getViewLoaderKeys('hud'), ['glyphs', 'hud', 'minimap', 'realmPolicy']);
  assert.deepEqual(getViewLoaderKeys('journal'), ['glyphs', 'hud', 'realmPolicy', 'discoveryJournal', 'hiddenLuck']);

  const { win, doc, root } = createFakeDom();
  const events = [];
  const mods = createFakeModules(events);
  const gates = {
    dialogue: deferred(),
    hud: deferred(),
    minimap: deferred(),
  };
  const calls = [];
  const loaders = {
    glyphs: () => { calls.push('glyphs'); return Promise.resolve(mods.glyphs); },
    hud: () => { calls.push('hud'); return gates.hud.promise; },
    minimap: () => { calls.push('minimap'); return gates.minimap.promise; },
    dialogue: () => { calls.push('dialogue'); return gates.dialogue.promise; },
    realmPolicy: () => { calls.push('realmPolicy'); return Promise.resolve(mods.realmPolicy); },
    discoveryJournal: () => { calls.push('discoveryJournal'); return Promise.resolve(mods.discoveryJournal); },
    hiddenLuck: () => { calls.push('hiddenLuck'); return Promise.resolve(mods.hiddenLuck); },
  };

  const controller = createPreviewController({ win, doc, root, loaders });

  // Switch to dialogue: must NOT load hud or minimap, and ready stays unset while pending.
  const dlgPromise = controller.show('dialogue');
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  assert.deepEqual(calls, ['dialogue']);
  gates.dialogue.resolve(mods.dialogue);
  const dlgRes = await dlgPromise;
  assert.equal(dlgRes.ok, true);
  assert.equal(dlgRes.kind, 'dialogue');
  assert.equal(win.__UI_PREVIEW_READY__, 'dialogue');
  assert.ok(root.querySelector('.v19-ots-dialogue-anchor'));
  assert.deepEqual(calls, ['dialogue']);

  // Switch to hud&realm=wild: ready clears immediately, dialogue disposes, hud+minimap load.
  const hudPromise = controller.show('hud', new URLSearchParams('view=hud&realm=wild'));
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  assert.ok(events.some((e) => e[0] === 'dialogue:destroy'));
  gates.hud.resolve(mods.hud);
  await Promise.resolve();
  assert.equal(win.__UI_PREVIEW_READY__, undefined, 'still waiting for minimap');
  gates.minimap.resolve(mods.minimap);
  const hudRes = await hudPromise;
  assert.equal(hudRes.ok, true);
  assert.equal(win.__UI_PREVIEW_READY__, 'hud');
  assert.ok(events.some((e) => e[0] === 'hud:realm' && e[1] === 'wild'));
  assert.ok(events.some((e) => e[0] === 'minimap:new'));

  // Switch to journal: loads wave8 dependencies and mounts codex tab.
  const jRes = await controller.show('journal');
  assert.equal(jRes.ok, true);
  assert.equal(win.__UI_PREVIEW_READY__, 'journal');
  assert.ok(events.some((e) => e[0] === 'minimap:destroy'));
  assert.ok(events.some((e) => e[0] === 'hud:destroy'));
  assert.ok(events.some((e) => e[0] === 'hud:wave8' && e[1] === 'codex'));

  controller.dispose();
});

test('Race conditions prevent stale late modules and superseded title actions from mounting', async () => {
  const { win, doc, root } = createFakeDom();
  const events = [];
  const mods = createFakeModules(events);
  const hudGate = deferred();
  const dlgGate = deferred();

  const controller = createPreviewController({
    win,
    doc,
    root,
    loaders: {
      glyphs: () => Promise.resolve(mods.glyphs),
      hud: () => hudGate.promise,
      minimap: () => Promise.resolve(mods.minimap),
      dialogue: () => dlgGate.promise,
      realmPolicy: () => Promise.resolve(mods.realmPolicy),
    },
  });

  await controller.show('title');
  assert.equal(win.__UI_PREVIEW_READY__, 'title');

  // Start switching to heavy hud, then switch back to title before hud resolves.
  const staleHud = controller.show('hud');
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  await controller.show('title');
  assert.equal(win.__UI_PREVIEW_READY__, 'title');

  hudGate.resolve(mods.hud);
  const staleRes = await staleHud;
  assert.equal(staleRes.ok, false);
  assert.equal(staleRes.reason, 'stale_transition');
  assert.equal(win.__UI_PREVIEW_READY__, 'title');
  assert.equal(events.filter((e) => e[0] === 'hud:new').length, 0);
  assert.ok(root.querySelector('[data-title-menu-root]'));

  // Switch to dialogue, then dispose before dialogue resolves.
  const staleDlg = controller.show('dialogue');
  controller.dispose();
  dlgGate.resolve(mods.dialogue);
  const disposedRes = await staleDlg;
  assert.equal(disposedRes.ok, false);
  assert.equal(disposedRes.reason, 'disposed');
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  assert.equal(events.filter((e) => e[0] === 'dialogue:new').length, 0);

  // Superseded title action: click load_save, then click open_settings before HUD resolves.
  const dom2 = createFakeDom();
  const events2 = [];
  const mods2 = createFakeModules(events2);
  const hudGate2 = deferred();
  const c2 = createPreviewController({
    win: dom2.win,
    doc: dom2.doc,
    root: dom2.root,
    loaders: {
      glyphs: () => Promise.resolve(mods2.glyphs),
      hud: () => hudGate2.promise,
    },
  });
  await c2.show('title');
  const firstAction = c2.triggerTitleAction('load_save');
  const secondAction = c2.triggerTitleAction('open_settings');
  hudGate2.resolve(mods2.hud);
  const [r1, r2] = await Promise.all([firstAction, secondAction]);
  assert.equal(r1.ok, false);
  assert.equal(r1.reason, 'stale_action');
  assert.equal(r2.ok, true);
  assert.equal(events2.filter((e) => e[0] === 'hud:codex').length, 0);
  assert.equal(events2.filter((e) => e[0] === 'hud:settings').length, 1);
  assert.equal(dom2.win.__UI_PREVIEW_READY__, 'title');
  c2.dispose();
});

test('Failure cleanup disposes partial instances, never sets ready, and clears rejected loader cache', async () => {
  const { win, doc, root } = createFakeDom();
  const events = [];
  const errors = [];
  let hudAttempts = 0;
  const mods = createFakeModules(events, { throwInMinimapCtor: true });

  const controller = createPreviewController({
    win,
    doc,
    root,
    onError: (err, detail) => errors.push([err.message, detail.view]),
    loaders: {
      glyphs: () => Promise.resolve(mods.glyphs),
      hud: () => {
        hudAttempts += 1;
        if (hudAttempts === 1) return Promise.reject(new Error('network_blip'));
        return Promise.resolve(mods.hud);
      },
      minimap: () => Promise.resolve(mods.minimap),
      realmPolicy: () => Promise.resolve(mods.realmPolicy),
    },
  });

  // First load fails during dynamic import; must not set ready or cache rejection.
  const fail1 = await controller.show('creator');
  assert.equal(fail1.ok, false);
  assert.equal(fail1.reason, 'load_failed');
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  assert.equal(errors[0][0], 'network_blip');

  // Retry succeeds because rejected promise was evicted.
  const okCreator = await controller.show('creator', new URLSearchParams('step=2'));
  assert.equal(okCreator.ok, true);
  assert.equal(win.__UI_PREVIEW_READY__, 'creator');
  assert.ok(events.some((e) => e[0] === 'hud:creator' && e[1] === 2));

  // Partial mount failure: hud constructs, minimap throws -> hud must be destroyed and DOM cleared.
  events.length = 0;
  const fail2 = await controller.show('hud');
  assert.equal(fail2.ok, false);
  assert.equal(fail2.reason, 'mount_failed');
  assert.equal(win.__UI_PREVIEW_READY__, undefined);
  assert.ok(events.some((e) => e[0] === 'hud:new'));
  assert.ok(events.some((e) => e[0] === 'minimap:new'));
  assert.ok(events.filter((e) => e[0] === 'hud:destroy').length >= 1);
  assert.equal(root.querySelector('#crpg-ui-layer'), null);

  // Recovery back to title works cleanly.
  const recover = await controller.show('title');
  assert.equal(recover.ok, true);
  assert.equal(win.__UI_PREVIEW_READY__, 'title');
  controller.dispose();

  // Failure during title action keeps lightweight title usable.
  const dom2 = createFakeDom();
  const events2 = [];
  const throwingMods = createFakeModules(events2, { throwInHudCtor: true });
  const c2 = createPreviewController({
    win: dom2.win,
    doc: dom2.doc,
    root: dom2.root,
    loaders: {
      glyphs: () => Promise.resolve(throwingMods.glyphs),
      hud: () => Promise.resolve(throwingMods.hud),
    },
  });
  await c2.show('title');
  const actRes = await c2.triggerTitleAction('multiplayer');
  assert.equal(actRes.ok, false);
  assert.equal(actRes.reason, 'action_mount_failed');
  assert.equal(dom2.win.__UI_PREVIEW_READY__, 'title');
  assert.equal(c2.getState().activeKind, 'light_title');
  assert.ok(dom2.root.querySelector('[data-title-menu-root]'));
  c2.dispose();
});

test('Real UI preview entry keeps static graph lightweight, ES2020-safe, and backwards compatible', () => {
  const html = fs.readFileSync(path.join(REPO_ROOT, 'ui-preview.html'), 'utf8');
  const parsedHtml = parseHtmlEntry(html);
  assert.deepEqual(parsedHtml.moduleScripts, ['/src/dev/uiPreviewBoot.js']);
  for (const view of PREVIEW_VIEWS) {
    assert.ok(html.includes(`data-view="${view}"`), `missing link for ${view}`);
  }

  for (const rel of ['src/dev/uiPreviewBoot.js', 'src/dev/uiPreviewViews.js', 'src/dev/uiPreviewApp.js']) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const scanned = scanModuleImports(src);
    assert.equal(scanned.hasTopLevelAwait, false, `${rel} must not use top-level await`);
    assert.doesNotMatch(src, /\bObject\.hasOwn\b|\.findLast\s*\(|\.at\s*\(/, `${rel} stays ES2020/Safari14 safe`);
  }

  const comparison = inspectSourceModules(REPO_ROOT, [
    { label: 'legacy', modulePath: 'src/dev/uiPreviewApp.js' },
    { label: 'boot', modulePath: 'src/dev/uiPreviewBoot.js' },
  ], { includeGzip: false });
  assert.equal(comparison.ok, true);
  assert.equal(comparison.scope, 'source_unbundled');
  const bootEntry = comparison.entries.find((e) => e.file === 'boot');
  const legacyEntry = comparison.entries.find((e) => e.file === 'legacy');
  const bootStaticFiles = bootEntry.staticModules.map((m) => m.file);
  const legacyStaticFiles = legacyEntry.staticModules.map((m) => m.file);

  assert.ok(legacyStaticFiles.includes('src/ui/DiegeticHudController.js'));
  assert.ok(!bootStaticFiles.includes('src/ui/DiegeticHudController.js'));
  assert.ok(!bootStaticFiles.includes('src/ui/CartographicAtlasAndPortraits.js'));
  assert.ok(!bootStaticFiles.includes('src/ui/InteractiveDialogueModalUI.js'));
  assert.ok(!bootStaticFiles.includes('src/ui/glyphs/index.js'));
  assert.ok(!bootStaticFiles.includes('src/dev/uiPreviewApp.js'));
  assert.ok(!bootEntry.unresolved.staticExternal.includes('three'));
  assert.ok(bootEntry.unresolved.dynamicExternal.includes('three'));
  assert.ok(legacyEntry.unresolved.staticExternal.includes('three'));
  assert.ok(bootStaticFiles.includes('src/ui/hud/TitleMenuView.js'));
  assert.ok(bootEntry.dynamicChunks.some((c) => c.file === 'src/ui/DiegeticHudController.js'));
  assert.ok(bootEntry.dynamicChunks.some((c) => c.file === 'src/ui/InteractiveDialogueModalUI.js'));
  assert.ok(bootEntry.totals.staticJsBytes < legacyEntry.totals.staticJsBytes * 0.1);

  // composeSampleWave8ViewData stays pure and compatible.
  const data = composeSampleWave8ViewData({
    resolveZoneRealmPolicy: (x) => x,
    buildPersonalTravelJournalView: (entries) => entries,
    getPublicFortuneView: (x) => x,
  });
  assert.equal(data.profileId, 'prof_local_preview');
  assert.equal(data.passports.length, 3);
  assert.equal(data.worlds.length, 2);

  // Legacy sync entry keeps both named exports.
  const legacySrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/uiPreviewApp.js'), 'utf8');
  assert.match(legacySrc, /export function buildSampleWave8ViewData\s*\(/);
  assert.match(legacySrc, /export function mountPreview\s*\(/);
});

test('scanModuleImports and inspectDist handle diamonds, cycles, preloads, minified syntax, and rejections', () => {
  const sampleJs = [
    '// import "./commented.js";',
    '/* export * from "./block.js"; */',
    'import"./side.js";import{a as b,c}from"./dep.js";',
    'export*as ns from"./re-all.js";export{default as "from"}from"./re-named.js";',
    'const s = "import(\\"./fake1.js\\")";',
    'const r = /import("\\.\\/fake2\\.js")/g;',
    'const t = `prefix import("./fake3.js") ${import("./tpl-real.js")} suffix`;',
    'const obj = { import: 1 }; obj.import("./method.js");',
    'const u = import.meta.url;',
    'const lazy = () => __vitePreload(() => import("./lazy.js"), void 0, u);',
    'const dyn = (p) => import("./dir/" + p);',
  ].join('\n');
  const scanned = scanModuleImports(sampleJs);
  assert.deepEqual(scanned.staticImports, ['./side.js', './dep.js', './re-all.js', './re-named.js']);
  assert.deepEqual(scanned.dynamicImports, ['./tpl-real.js', './lazy.js']);
  assert.equal(scanned.dynamicExpressions.length, 1);
  assert.equal(scanned.hasTopLevelAwait, false);
  assert.equal(scanModuleImports('await Promise.resolve();').hasTopLevelAwait, true);
  assert.equal(scanModuleImports('async function f() { await 1; }').hasTopLevelAwait, false);

  withTempDir('cinder-world-cost-dist-', (tmp) => {
    const dist = path.join(tmp, 'dist');
    const secret = path.join(tmp, 'secret.js');
    fs.writeFileSync(secret, 'export const leaked = true;\n', 'utf8');

    const aCode = 'import"./shared.js";import"./b.js";export const a=()=>{import("./lazy.js");import("./shared.js");};';
    const bCode = 'import"./shared.js";import"./a.js";export const b=2;';
    const sharedCode = 'export const s="shared-payload";';
    const preloadExtra = 'export const p="preload-only";';
    const lazyCode = 'import"./lazy-dep.js";export const l="lazy-chunk";';
    const lazyDep = 'import"./shared.js";export const ld="lazy-dep";';
    const orphanCode = 'export const o="never-referenced-from-html";';
    const cssCode = 'body{color:#fff}';
    const htmlCode = [
      '<!doctype html>',
      '<html><head>',
      '<!-- <script type="module" src="./assets/orphan.js"></script> -->',
      '<link rel="stylesheet" href="./assets/app.css">',
      '<link rel="modulepreload" href="./assets/shared.js">',
      '<link rel="modulepreload" href="./assets/preload-extra.js">',
      '</head><body>',
      '<script type="module" src="./assets/a.js?v=1#hash"></script>',
      '<script type="module">import "./assets/missing.js"; import "../secret.js"; import "https://cdn.example/x.js"; import(globalThis.k);</script>',
      '</body></html>',
    ].join('\n');

    writeFiles(dist, {
      'index.html': htmlCode,
      'assets/a.js': aCode,
      'assets/b.js': bCode,
      'assets/shared.js': sharedCode,
      'assets/preload-extra.js': preloadExtra,
      'assets/lazy.js': lazyCode,
      'assets/lazy-dep.js': lazyDep,
      'assets/orphan.js': orphanCode,
      'assets/app.css': cssCode,
    });

    const rep = inspectDist(dist);
    assert.equal(rep.ok, true);
    assert.equal(rep.scope, 'built');
    assert.equal(rep.entryCount, 1);
    const entry = rep.entries[0];

    // Diamond shared.js is counted once and NOT duplicated into preloadOnly.
    assert.deepEqual(entry.staticModules.map((m) => m.file), ['assets/a.js', 'assets/b.js', 'assets/shared.js']);
    assert.deepEqual(entry.preloadOnlyModules.map((m) => m.file), ['assets/preload-extra.js']);
    assert.deepEqual(entry.dynamicChunks.map((c) => c.file), ['assets/lazy-dep.js', 'assets/lazy.js']);
    assert.deepEqual(entry.mixedImportModules, ['assets/shared.js']);
    assert.deepEqual(entry.staticCycles, [['assets/a.js', 'assets/b.js']]);

    const expectedStatic = Buffer.byteLength(aCode) + Buffer.byteLength(bCode) + Buffer.byteLength(sharedCode);
    const expectedPreloadOnly = Buffer.byteLength(preloadExtra);
    const expectedDynamic = Buffer.byteLength(lazyCode) + Buffer.byteLength(lazyDep);
    assert.equal(entry.totals.staticJsBytes, expectedStatic);
    assert.equal(entry.totals.preloadOnlyJsBytes, expectedPreloadOnly);
    assert.equal(entry.totals.initialJsBytes, expectedStatic + expectedPreloadOnly);
    assert.equal(entry.totals.dynamicJsBytes, expectedDynamic);
    assert.equal(entry.totals.cssBytes, Buffer.byteLength(cssCode));
    assert.equal(entry.totals.htmlBytes, Buffer.byteLength(htmlCode));
    assert.equal(entry.provenance.rawBytes, 'observed');
    assert.equal(entry.provenance.gzipBytes, 'estimated');
    assert.equal(entry.provenance.dynamicExpressionReachability, 'unknown');
    assert.equal(entry.provenance.networkTransferBytes, 'unknown');
    assert.equal(entry.unresolved.missing.length, 1);
    assert.equal(entry.unresolved.outsideRoot.length, 1);
    assert.deepEqual(entry.unresolved.external, ['https://cdn.example/x.js']);
    assert.equal(entry.unresolved.dynamicExpressions.length, 1);
    assert.deepEqual(rep.diskSummary.unreferencedJsFiles, ['assets/orphan.js']);

    // Self-loop detection terminates cleanly.
    const selfCycles = findStaticCycles(['x.js'], () => ['x.js']);
    assert.deepEqual(selfCycles, [['x.js']]);

    // Missing / non-directory / traversal rejections.
    assert.equal(inspectDist(path.join(tmp, 'nope')).ok, false);
    assert.equal(inspectDist(secret).reason, 'dist_not_directory');
    assert.equal(inspectDist(dist, { entries: ['../secret.js'] }).reason, 'entry_outside_root');

    // Baseline vs current comparison matches by HTML entry across renamed hashed chunks.
    const distAfter = path.join(tmp, 'dist-after');
    const tinyBoot = 'export const open=()=>import("./hud-NEW999.js");';
    const bigHud = 'export const h="X".repeat(200);';
    writeFiles(distAfter, {
      'index.html': '<!doctype html><script type="module" src="./assets/boot-NEW111.js"></script>',
      'assets/boot-NEW111.js': tinyBoot,
      'assets/hud-NEW999.js': bigHud,
    });
    const repAfter = inspectDist(distAfter);
    const diff = compareWorldCostReports(
      { schemaVersion: WORLD_COST_SCHEMA_VERSION, dist: rep, packs: [] },
      { schemaVersion: WORLD_COST_SCHEMA_VERSION, dist: repAfter, packs: [] }
    );
    assert.equal(diff.ok, true);
    assert.equal(diff.dist.matchedEntryCount, 1);
    assert.equal(diff.dist.entries[0].file, 'index.html');
    assert.equal(diff.dist.entries[0].metrics.staticJsBytes.delta, Buffer.byteLength(tinyBoot) - expectedStatic);
    assert.equal(diff.dist.entries[0].metrics.staticJsBytes.delta < 0, true);

    // Reject incompatible scope and dangerous keys.
    const srcScope = inspectDist(distAfter, { scope: 'source_unbundled' });
    assert.equal(
      compareWorldCostReports(
        { schemaVersion: WORLD_COST_SCHEMA_VERSION, dist: rep },
        { schemaVersion: WORLD_COST_SCHEMA_VERSION, dist: srcScope }
      ).reason,
      'scope_mismatch'
    );
    const poisoned = JSON.parse('{"schemaVersion":1,"__proto__":{"x":1}}');
    assert.equal(compareWorldCostReports(poisoned, { schemaVersion: 1 }).reason, 'dangerous_key');
  });
});

test('intake-catalog.observe and isolated --pack probe capture eager meshing and restore probe', async () => {
  const originalMesh = VoxelCraftGrid.prototype.meshWithBakedAO;

  // 1. Direct reuse of intake-catalog.observe with injected stub (success).
  const okObs = await observe(
    { packId: 'stub_ok', domain: 'props', modulePath: './stub_ok/index.js' },
    async () => {
      const g = new VoxelCraftGrid(2, 2, 2);
      g.set(0, 0, 0, 0xaa5522);
      g.meshWithBakedAO();
      return { packId: 'stub_ok', domain: 'props', entries: [] };
    }
  );
  assert.equal(okObs.calls, 1);
  assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, originalMesh);

  // 2. probePackDescriptor with failing stub restores prototype cleanly.
  const failProbe = await probePackDescriptor(
    { packId: 'stub_fail', domain: 'props', modulePath: './stub_fail/index.js' },
    {
      loadDescriptor: async () => {
        const g = new VoxelCraftGrid(2, 2, 2);
        g.set(0, 0, 0, 0x112233);
        g.meshWithBakedAO();
        throw new Error('stub_boom');
      },
    }
  );
  assert.equal(failProbe.ok, false);
  assert.equal(failProbe.reason, 'descriptor_import_failed');
  assert.equal(failProbe.probeRestored, true);
  assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, originalMesh);

  // 3. Invalid record rejection.
  assert.equal((await probePackDescriptor(null)).reason, 'invalid_pack_record');

  // 4. Isolated subprocess probe against tiny fake packs (parent prototype untouched).
  withTempDir('cinder-world-cost-pack-', (tmp) => {
    const manifestPath = createFakePackTree(tmp);

    const eagerRes = inspectPackInSubprocess('fake_eager', { manifestPath });
    assert.equal(eagerRes.ok, true);
    assert.equal(eagerRes.isolated, true);
    assert.equal(eagerRes.sameProcess, false);
    assert.notEqual(eagerRes.childPid, process.pid);
    assert.equal(eagerRes.calls, 1);
    assert.equal(eagerRes.entryCount, 1);
    assert.equal(eagerRes.probeRestored, true);
    assert.ok(eagerRes.durationMs >= 0 && Number.isFinite(eagerRes.durationMs));
    assert.equal(eagerRes.sites.length, 1);
    assert.match(eagerRes.sites[0], /^src\/content\/packs\/fake_eager\/mastercraftPart1\.js:\d+$/);
    assert.equal(eagerRes.provenance.calls, 'observed');
    assert.equal(eagerRes.provenance.buildGreedyVoxelGeometryCalls, 'unknown');
    assert.equal(eagerRes.provenance.fastBuildGreedyGeometryCalls, 'unknown');

    const cleanRes = inspectPackInSubprocess('fake_clean', { manifestPath });
    assert.equal(cleanRes.ok, true);
    assert.equal(cleanRes.calls, 0);
    assert.deepEqual(cleanRes.sites, []);
    assert.equal(cleanRes.probeRestored, true);

    const brokenRes = inspectPackInSubprocess('fake_broken', { manifestPath });
    assert.equal(brokenRes.ok, false);
    assert.equal(brokenRes.reason, 'descriptor_import_failed');
    assert.equal(brokenRes.probeRestored, true);

    const unknownRes = inspectPackInSubprocess('no_such_pack', { manifestPath });
    assert.equal(unknownRes.ok, false);
    assert.equal(unknownRes.reason, 'unknown_or_disabled_pack');

    assert.equal(VoxelCraftGrid.prototype.meshWithBakedAO, originalMesh);
  });
});

test('GPU budgets, three meshing paths, and telemetry distinguish observed, estimated, and unknown', async () => {
  const badTier = await collectGpuBudgetSnapshot({ tier: 'bogus_tier' });
  assert.equal(badTier.ok, false);
  assert.equal(badTier.reason, 'invalid_tier');

  const badVp = await collectGpuBudgetSnapshot({ viewport: 'wide' });
  assert.equal(badVp.ok, false);
  assert.equal(badVp.reason, 'invalid_viewport');

  const snap = await collectGpuBudgetSnapshot({ tier: 'standard', viewport: '1440x900', dpr: 2 });
  assert.equal(snap.ok, true);
  assert.equal(snap.tier, 'standard');
  assert.equal(snap.shaderTier, 'MEDIUM');
  assert.equal(snap.viewportBudget.effectiveDpr.status, 'observed');
  assert.equal(snap.viewportBudget.effectiveDpr.value, 1);
  assert.equal(snap.viewportBudget.estimatedFramebufferBytes.status, 'estimated');
  assert.ok(snap.viewportBudget.estimatedFramebufferBytes.value > 0);
  assert.equal(snap.shaderQuality.costProfile.status, 'estimated');
  assert.equal(snap.streamingPolicy.defaultEnabled, false);
  assert.equal(snap.streamingPolicy.defaultUseWorkers, false);

  const offlineMeshing = describeMeshingPaths();
  assert.deepEqual(
    offlineMeshing.map((m) => m.id),
    ['meshWithBakedAO', 'buildGreedyVoxelGeometry', 'fastBuildGreedyGeometry']
  );
  assert.equal(offlineMeshing[0].instrumentation.importProbeAvailable, true);
  assert.equal(offlineMeshing[1].instrumentation.importProbeAvailable, false);
  assert.equal(offlineMeshing[2].exported, false);
  assert.ok(offlineMeshing.every((m) => m.metrics.status === 'unknown'));

  const offlineTelemetry = summarizeTelemetryAvailability();
  assert.equal(offlineTelemetry.upload.apiAvailable, true);
  assert.equal(offlineTelemetry.upload.sample.status, 'unknown');
  assert.equal(offlineTelemetry.instancing.foliageStatsApiAvailable, true);
  assert.equal(offlineTelemetry.instancing.sceneWideInstancingCounterAvailable, false);
  assert.equal(offlineTelemetry.instancing.sample.status, 'unknown');
  assert.equal(offlineTelemetry.renderPass.sample.status, 'unknown');
  assert.equal(offlineTelemetry.gpuHardwareVram.sample.status, 'unknown');

  const liveTelemetry = summarizeTelemetryAvailability({
    upload: { pendingCount: 2, uploadedChunks: 5 },
    instancing: { totalInstances: 120, drawCalls: 4 },
  });
  assert.equal(liveTelemetry.upload.sample.status, 'observed');
  assert.equal(liveTelemetry.instancing.sample.status, 'observed');
  assert.equal(liveTelemetry.renderPass.sample.status, 'unknown');
});

test('inspect-world-cost CLI runs read-only on --dist, --baseline, and --pack without writing to dist', () => {
  withTempDir('cinder-world-cost-cli-', (tmp) => {
    const dist = path.join(tmp, 'dist');
    writeFiles(dist, {
      'ui-preview.html': '<!doctype html><script type="module" src="./assets/entry.js"></script>',
      'assets/entry.js': 'export const ok = true;\n',
    });
    const beforeFiles = fs.readdirSync(dist).sort();

    const run = spawnSync(process.execPath, [CLI_PATH, '--dist', dist, '--json'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(run.status, 0, run.stderr);
    const report = JSON.parse(run.stdout);
    assert.equal(report.ok, true);
    assert.equal(report.dist.entries[0].file, 'ui-preview.html');
    assert.deepEqual(fs.readdirSync(dist).sort(), beforeFiles);

    const textRun = spawnSync(process.execPath, [CLI_PATH, '--dist', dist], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(textRun.status, 0, textRun.stderr);
    assert.match(textRun.stdout, /ui-preview\.html/);
    assert.match(textRun.stdout, /\[observed\]/);
    assert.match(textRun.stdout, /\[estimated\]/);
    assert.match(textRun.stdout, /unknown/);

    // Verify formatWorldCostText matches cleanly.
    assert.equal(formatWorldCostText(report).includes('meshWithBakedAO'), true);

    // Baseline comparison via CLI flag.
    const baseFile = path.join(tmp, 'base.json');
    fs.writeFileSync(baseFile, JSON.stringify(report), 'utf8');
    const cmpRun = spawnSync(process.execPath, [CLI_PATH, '--dist', dist, '--baseline', baseFile, '--json'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(cmpRun.status, 0, cmpRun.stderr);
    const cmp = JSON.parse(cmpRun.stdout);
    assert.equal(cmp.comparison.ok, true);
    assert.equal(cmp.comparison.dist.entries[0].metrics.staticJsBytes.delta, 0);

    // Pack flag via CLI.
    const manifestPath = createFakePackTree(tmp);
    const packRun = spawnSync(
      process.execPath,
      [CLI_PATH, '--pack', 'fake_eager', '--manifest', manifestPath, '--json'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.equal(packRun.status, 0, packRun.stderr);
    const packReport = JSON.parse(packRun.stdout);
    assert.equal(packReport.ok, true);
    assert.equal(packReport.packs[0].calls, 1);
    assert.equal(packReport.packs[0].sameProcess, false);

    // Missing dist exits non-zero.
    const errRun = spawnSync(process.execPath, [CLI_PATH, '--dist', path.join(tmp, 'missing'), '--json'], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    assert.equal(errRun.status, 1);
  });
});
