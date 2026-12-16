// Optional smoke test for the compiled Vite ui-preview entry, no browser or world simulation.
// Never opens the heavy main game entry (index.html).
// Set JSDOM_MODULE to a local jsdom installation if it isn't installed in this project.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEFAULT_TIMEOUT_MS = 5000;
const DEFAULT_POLL_MS = 10;
const LOCAL_ASSET_RE = /^\/assets\/[\w.-]+$/;
const GLOBAL_WINDOW_KEYS = Object.freeze([
  'window',
  'document',
  'Element',
  'HTMLCanvasElement',
  'HTMLElement',
  'MutationObserver',
  'CustomEvent',
  'localStorage',
  'Image',
  'getComputedStyle',
  'requestAnimationFrame',
  'cancelAnimationFrame',
]);

export const VIEW_SELECTORS = Object.freeze({
  title: '[data-title-menu-root]',
  creator: '[data-current-step="4"]',
  hud: '.bg3-action-deck.is-explore-compact',
  combat: '.bg3-action-deck.is-combat-expanded',
  journal: '.cc-imprint',
  roster: '[data-passport-card]',
  estate: '.w8-perm-grid',
  dialogue: '.v19-ots-dialogue-anchor',
  coop: '[data-coop-dual-realm]',
  guild: '[data-guild-action="close"]',
  fishing: '[data-fish-action="close"]',
  cooking: '[data-cook-action="close"]',
  trade: '[data-trade-action="close"]',
});

let runSequence = 0;

function makeAbortable(promise) {
  promise.abort = () => {};
  return promise;
}

function readLocalAsset(dir, input) {
  const url = new URL(input, 'http://localhost/');
  assert.equal(url.origin, 'http://localhost', `Blocked non-local asset origin: ${input}`);
  assert.match(url.pathname, LOCAL_ASSET_RE, `Blocked disallowed asset path: ${input}`);
  const assetsRoot = resolve(dir, 'assets');
  const absPath = resolve(dir, '.' + url.pathname);
  assert.ok(absPath.startsWith(assetsRoot + sep), `Asset escapes build directory: ${input}`);
  return readFileSync(absPath);
}

function formatErrorEntry(err) {
  if (!err) return 'unknown error';
  if (typeof err === 'string') return err;
  return err.message || String(err);
}

export function findHiddenAncestor(win, el) {
  if (!el) return null;
  for (let cur = el; cur; cur = cur.parentElement) {
    if (cur.hidden) return cur;
    const computed = typeof win.getComputedStyle === 'function' ? win.getComputedStyle(cur) : null;
    if (computed && computed.display === 'none') return cur;
  }
  return null;
}

export function isElementVisible(win, el) {
  return Boolean(el) && !findHiddenAncestor(win, el);
}

export function waitForCondition(predicate, options = {}) {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    pollMs = DEFAULT_POLL_MS,
    observeTarget = null,
    MutationObserverCtor = null,
    describeFailure = () => 'condition not met',
  } = options;
  const boundedTimeout =
    Number.isFinite(timeoutMs) && timeoutMs >= 0 ? timeoutMs : DEFAULT_TIMEOUT_MS;
  const boundedPoll = Number.isFinite(pollMs) && pollMs >= 1 ? pollMs : DEFAULT_POLL_MS;

  const initial = predicate();
  if (initial) return Promise.resolve(initial);

  const buildTimeoutError = () => {
    const err = new Error(`Timed out after ${boundedTimeout}ms: ${describeFailure()}`);
    err.reason = 'timeout';
    return err;
  };

  if (boundedTimeout === 0) {
    return Promise.reject(buildTimeoutError());
  }

  return new Promise((resolvePromise, rejectPromise) => {
    let settled = false;
    let pollTimer = null;
    let timeoutTimer = null;
    let observer = null;
    const startedAt = Date.now();

    const cleanup = () => {
      if (timeoutTimer !== null) {
        clearTimeout(timeoutTimer);
        timeoutTimer = null;
      }
      if (pollTimer !== null) {
        clearTimeout(pollTimer);
        pollTimer = null;
      }
      if (observer) {
        try {
          observer.disconnect();
        } catch {
          // Ignore observer teardown failures after window close.
        }
        observer = null;
      }
    };

    const succeed = (value) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolvePromise(value);
    };

    const fail = (err) => {
      if (settled) return;
      settled = true;
      cleanup();
      rejectPromise(err);
    };

    const schedulePoll = () => {
      if (settled) return;
      const remaining = boundedTimeout - (Date.now() - startedAt);
      if (remaining <= 0) {
        fail(buildTimeoutError());
        return;
      }
      pollTimer = setTimeout(check, Math.min(boundedPoll, remaining));
    };

    const check = () => {
      if (settled) return;
      if (pollTimer !== null) {
        clearTimeout(pollTimer);
        pollTimer = null;
      }
      let value;
      try {
        value = predicate();
      } catch (err) {
        fail(err);
        return;
      }
      if (value) {
        succeed(value);
        return;
      }
      schedulePoll();
    };

    timeoutTimer = setTimeout(() => {
      if (settled) return;
      let value;
      try {
        value = predicate();
      } catch (err) {
        fail(err);
        return;
      }
      if (value) {
        succeed(value);
        return;
      }
      fail(buildTimeoutError());
    }, boundedTimeout);

    if (MutationObserverCtor && observeTarget) {
      try {
        observer = new MutationObserverCtor(() => check());
        observer.observe(observeTarget, {
          childList: true,
          subtree: true,
          attributes: true,
          characterData: true,
        });
      } catch {
        observer = null;
      }
    }

    queueMicrotask(check);
  });
}

function createLocalResourceLoader(ResourceLoaderCtor, dir) {
  if (typeof ResourceLoaderCtor !== 'function') return undefined;
  class LocalAssetResourceLoader extends ResourceLoaderCtor {
    fetch(urlString, options) {
      let url;
      try {
        url = new URL(urlString, 'http://localhost/');
      } catch (err) {
        return makeAbortable(Promise.reject(err));
      }
      if (url.protocol === 'data:') {
        return super.fetch(urlString, options);
      }
      try {
        return makeAbortable(Promise.resolve(readLocalAsset(dir, url.href)));
      } catch (err) {
        return makeAbortable(Promise.reject(err));
      }
    }
  }
  return new LocalAssetResourceLoader();
}

export async function runDomQa(options = {}) {
  const dir = resolve(options.dir || 'dist-pages');
  const rawTimeout = options.timeoutMs !== undefined
    ? Number(options.timeoutMs)
    : Number(process.env.DOM_QA_TIMEOUT_MS);
  const timeoutMs = Number.isFinite(rawTimeout) && rawTimeout >= 0 ? rawTimeout : DEFAULT_TIMEOUT_MS;
  const pollMs = Number.isFinite(options.pollMs) && options.pollMs >= 1 ? options.pollMs : DEFAULT_POLL_MS;
  const log = typeof options.log === 'function' ? options.log : console.log;
  const routes = Array.isArray(options.routes)
    ? options.routes
    : [...Object.entries(VIEW_SELECTORS), ['hud&realm=wild', VIEW_SELECTORS.hud]];

  const jsdomMod = options.jsdom ||
    createRequire(import.meta.url)(options.jsdomModule || process.env.JSDOM_MODULE || 'jsdom');
  const { JSDOM, VirtualConsole, ResourceLoader } = jsdomMod;

  const html = readFileSync(join(dir, 'ui-preview.html'), 'utf8');
  const entryMatch = html.match(/src="([^"]+\.js)"/);
  assert.ok(entryMatch, 'ui-preview.html missing module script');
  const entryUrl = new URL(entryMatch[1], 'http://localhost/');
  assert.equal(entryUrl.origin, 'http://localhost');
  assert.match(entryUrl.pathname, LOCAL_ASSET_RE);
  const entry = pathToFileURL(join(dir, entryUrl.pathname));

  const cssMatch = html.match(/href="([^"]+\.css)"/);
  assert.ok(cssMatch, 'ui-preview.html missing stylesheet link');
  readLocalAsset(dir, cssMatch[1]);

  const resourceLoader = createLocalResourceLoader(ResourceLoader, dir);
  const prevFetch = globalThis.fetch;
  const hadFetch = Object.prototype.hasOwnProperty.call(globalThis, 'fetch');
  const runId = ++runSequence;
  const passed = [];

  // Vite's modulepreload polyfill fetches chunks. Serve only built /assets files in memory.
  globalThis.fetch = async (input) => new Response(readLocalAsset(dir, input));

  try {
    for (const [name, selector] of routes) {
      const view = String(name).split('&')[0];
      const viewErrors = [];
      const vc = new VirtualConsole();
      vc.on('jsdomError', (e) => viewErrors.push(formatErrorEntry(e)));
      vc.on('error', (e) => viewErrors.push(formatErrorEntry(e)));

      const domOptions = {
        pretendToBeVisual: true,
        virtualConsole: vc,
        url: 'http://localhost/ui-preview.html?chrome=0&view=' + name,
      };
      if (resourceLoader) {
        domOptions.resources = resourceLoader;
      }
      const dom = new JSDOM(html, domOptions);
      const win = dom.window;
      const savedGlobals = new Map();
      const onWinError = (ev) => {
        viewErrors.push(formatErrorEntry(ev?.error || ev?.message || ev));
      };
      const onWinRejection = (ev) => {
        viewErrors.push(formatErrorEntry(ev?.reason || ev));
      };
      const onProcessRejection = (reason) => {
        viewErrors.push(formatErrorEntry(reason));
      };

      try {
        for (const key of GLOBAL_WINDOW_KEYS) {
          savedGlobals.set(key, {
            present: Object.prototype.hasOwnProperty.call(globalThis, key),
            value: globalThis[key],
          });
          globalThis[key] = win[key];
        }
        if (win.HTMLCanvasElement?.prototype) {
          win.HTMLCanvasElement.prototype.getContext = () => null;
        }
        if (typeof win.addEventListener === 'function') {
          win.addEventListener('error', onWinError);
          win.addEventListener('unhandledrejection', onWinRejection);
        }
        process.on('unhandledRejection', onProcessRejection);

        const q = (sel) => win.document.querySelector(sel);
        const describeSelector = (sel) => {
          if (!sel) return 'selector=none';
          const el = q(sel);
          if (!el) return `selector="${sel}" (missing)`;
          const hiddenAt = findHiddenAncestor(win, el);
          if (hiddenAt) {
            const tag = String(hiddenAt.tagName || 'element').toLowerCase();
            const cls = hiddenAt.className ? ` class="${hiddenAt.className}"` : '';
            const why = hiddenAt.hidden ? 'hidden attribute' : 'display:none';
            return `selector="${sel}" (hidden at <${tag}${cls}> via ${why})`;
          }
          return `selector="${sel}" (visible)`;
        };
        const waitFor = (predicate, goal, targetSelector = null) =>
          waitForCondition(predicate, {
            timeoutMs,
            pollMs,
            observeTarget: win.document.documentElement || win.document.body || win.document,
            MutationObserverCtor: win.MutationObserver || null,
            describeFailure: () => {
              const readyText =
                win.__UI_PREVIEW_READY__ === undefined
                  ? 'undefined'
                  : JSON.stringify(win.__UI_PREVIEW_READY__);
              const errText = viewErrors.length > 0 ? viewErrors.join(' | ') : 'none';
              return `view=${view} route=${name} goal="${goal}" actualReady=${readyText} ${describeSelector(targetSelector)} errors=[${errText}]`;
            },
          });
        const click = (sel) => {
          const btn = q(sel);
          assert.ok(btn, `view=${view} route=${name}: missing clickable element ${sel}`);
          btn.click();
        };
        const titleLayerIdle = () => !q('#crpg-ui-layer[data-preview-loading-action]');

        const sheetLinks =
          typeof win.document.querySelectorAll === 'function'
            ? Array.from(win.document.querySelectorAll('link[rel="stylesheet"]'))
            : [];
        if (sheetLinks.length > 0) {
          await waitFor(
            () => sheetLinks.every((link) => Boolean(link.sheet)),
            'stylesheets loaded',
            'link[rel="stylesheet"]'
          );
        }

        const importHref = `${entry.href}?view=${encodeURIComponent(name)}&run=${runId}`;
        try {
          await import(importHref);
        } catch (err) {
          const wrapped = new Error(
            `view=${view} route=${name}: failed to import ui-preview entry (${formatErrorEntry(err)})`,
            { cause: err }
          );
          throw wrapped;
        }

        await waitFor(
          () => win.__UI_PREVIEW_READY__ === view && isElementVisible(win, q(selector)),
          `READY="${view}" and visible target`,
          selector
        );
        assert.equal(win.__UI_PREVIEW_READY__, view);
        assert.ok(q('#preview-switcher')?.hidden, `view=${view} route=${name}: switcher should be hidden`);

        if (view === 'title') {
          for (const [action, dialog, close] of [
            ['load_save', '.bg3-codex-modal', '[data-codex-close]'],
            ['open_settings', '.bg3-settings-popover', '[data-settings-cmd="close"]'],
            ['multiplayer', '[data-hook="multiplayerCoopModal"]', '[data-coop-action="close"]'],
          ]) {
            click('[data-title-action="' + action + '"]');
            await waitFor(
              () =>
                titleLayerIdle() &&
                win.__UI_PREVIEW_READY__ === 'title' &&
                isElementVisible(win, q(dialog)),
              `title action ${action} dialog visible`,
              dialog
            );
            click(close);
            await waitFor(
              () => Boolean(q(dialog)?.classList.contains('is-hidden')),
              `title action ${action} dialog closed`,
              dialog
            );
          }
          click('[data-title-action="new_game"]');
          await waitFor(
            () => titleLayerIdle() && isElementVisible(win, q('[data-current-step="1"]')),
            'title action new_game wizard step 1 visible',
            '[data-current-step="1"]'
          );
        }

        if (view === 'creator') {
          for (const step of [1, 2, 3, 4]) {
            click('[data-cc-wiz-step="' + step + '"]');
            await waitFor(
              () => isElementVisible(win, q('[data-current-step="' + step + '"]')),
              `creator step ${step} visible`,
              '[data-current-step="' + step + '"]'
            );
          }
          click('[data-cc-wiz-close]');
          await waitFor(
            () => isElementVisible(win, q('.mode-title')),
            'creator closed to title',
            '.mode-title'
          );
        }

        if (view === 'hud') {
          const expectedRealm = name.includes('wild') ? '个人异境' : '共享核心';
          await waitFor(
            () => Boolean(q('.crpg-hud-realm-crest')?.textContent.includes(expectedRealm)),
            `hud realm crest contains ${expectedRealm}`,
            '.crpg-hud-realm-crest'
          );
        }

        if (view === 'journal') {
          click('[data-instance-id="inst_birch_shuttle_02"]');
          await waitFor(
            () => q('.w8-provenance-title')?.textContent === '古黄杨织梭',
            'journal provenance title updated',
            '.w8-provenance-title'
          );
          click('[data-codex-category="crafts"]');
          await waitFor(
            () => win.document.querySelectorAll('[data-codex-entry]').length === 1,
            'journal crafts filter applied',
            '[data-codex-entry]'
          );
          click('[data-w8-modal-tab="roster"]');
          await waitFor(
            () => Boolean(q('[data-w8-action="switch-passport"][data-passport-id="pass_elira_02"]')),
            'journal roster tab rendered',
            '[data-w8-action="switch-passport"][data-passport-id="pass_elira_02"]'
          );
          click('[data-w8-action="switch-passport"][data-passport-id="pass_elira_02"]');
          click('[data-w8-modal-tab="codex"]');
          await waitFor(
            () => {
              const body = q('.w8-modal-body');
              return Boolean(
                q('[data-w8-modal-pane="codex"]') &&
                  body &&
                  !/霜纹古锻锤|烬誓古剑|盐滩/.test(body.textContent)
              );
            },
            'journal codex scoped to switched passport',
            '.w8-modal-body'
          );
          click('[data-w8-modal-tab="estate"]');
          await waitFor(
            () => Boolean(q('[data-w8-modal-pane="estate"]')) && Boolean(q('[data-w8-modal-close]')),
            'journal estate tab rendered',
            '[data-w8-modal-pane="estate"]'
          );
          click('[data-w8-modal-close]');
          await waitFor(
            () => Boolean(q('.v20-wave8-panels-modal.is-hidden')),
            'journal modal closed',
            '.v20-wave8-panels-modal'
          );
        }

        assert.deepEqual(
          viewErrors,
          [],
          `view=${view} route=${name}: unexpected runtime errors: ${viewErrors.join(' | ')}`
        );
        passed.push(name);
        log('PASS', name);
      } finally {
        process.off('unhandledRejection', onProcessRejection);
        if (typeof win.removeEventListener === 'function') {
          win.removeEventListener('error', onWinError);
          win.removeEventListener('unhandledrejection', onWinRejection);
        }
        win.close();
        for (const [key, prev] of savedGlobals.entries()) {
          if (prev.present) {
            globalThis[key] = prev.value;
          } else {
            delete globalThis[key];
          }
        }
      }
    }
  } finally {
    if (hadFetch) {
      globalThis.fetch = prevFetch;
    } else {
      delete globalThis.fetch;
    }
  }

  return { ok: true, dir, passed };
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  await runDomQa({ dir: process.argv[2] || 'dist-pages' });
}
