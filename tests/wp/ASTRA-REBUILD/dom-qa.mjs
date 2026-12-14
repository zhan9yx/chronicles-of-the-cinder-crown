// Optional smoke test for the compiled Vite entry, no browser or world simulation.
// Set JSDOM_MODULE to a local jsdom installation if it isn't installed in this project.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {JSDOM,VirtualConsole} = createRequire(import.meta.url)(process.env.JSDOM_MODULE || 'jsdom');
const dir = resolve(process.argv[2]);
const html = readFileSync(join(dir,'ui-preview.html'),'utf8');
const entry = pathToFileURL(join(dir,html.match(/src="([^"]+\.js)"/)[1]));
const css = readFileSync(join(dir,html.match(/href="([^"]+\.css)"/)[1]),'utf8');
// Vite's modulepreload polyfill fetches the vendor chunk. Serve only built files in memory.
globalThis.fetch = async input => {
  const url = new URL(input,'http://localhost/');
  assert.equal(url.origin,'http://localhost');
  assert.match(url.pathname,/^\/assets\/[\w.-]+$/);
  return new Response(readFileSync(join(dir,url.pathname)));
};
const errors = [];
const selectors = {
  title:'[data-title-menu-root]', creator:'[data-current-step="4"]',
  hud:'.bg3-action-deck.is-explore-compact', combat:'.bg3-action-deck.is-combat-expanded',
  journal:'.cc-imprint', roster:'[data-passport-card]', estate:'.w8-perm-grid',
  dialogue:'.v19-ots-dialogue-anchor', coop:'[data-coop-dual-realm]',
  guild:'[data-guild-action="close"]', fishing:'[data-fish-action="close"]',
  cooking:'[data-cook-action="close"]', trade:'[data-trade-action="close"]',
};
for (const [name,selector] of [...Object.entries(selectors),['hud&realm=wild',selectors.hud]]) {
  const view = name.split('&')[0];
  const vc = new VirtualConsole();
  vc.on('jsdomError',e=>errors.push(e.message));
  vc.on('error',e=>errors.push(e));
  const dom = new JSDOM(html,{pretendToBeVisual:true,virtualConsole:vc,
    url:'http://localhost/ui-preview.html?chrome=0&view='+name});
  const win = dom.window;
  try {
    for (const key of ['window','document','Element','HTMLCanvasElement','HTMLElement','MutationObserver','CustomEvent','localStorage','Image','getComputedStyle','requestAnimationFrame','cancelAnimationFrame']) globalThis[key]=win[key];
    win.HTMLCanvasElement.prototype.getContext = () => null;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    const q = sel => document.querySelector(sel);
    const click = async sel => {
      const btn = q(sel);
      assert.ok(btn,sel);
      btn.click();
      await new Promise(r=>setTimeout(r,0));
    };
    await import(entry.href + '?view=' + name);
    assert.equal(win.__UI_PREVIEW_READY__,view);
    assert.ok(q('#preview-switcher').hidden);
    assert.ok(q(selector),name + ' missing ' + selector);
    for (let el=q(selector);el;el=el.parentElement) {
      assert.notEqual(win.getComputedStyle(el).display,'none',name + ' hidden ' + el.className);
    }
    if (view === 'title') {
      for (const [action,dialog,close] of [
        ['load_save','.bg3-codex-modal','[data-codex-close]'],
        ['open_settings','.bg3-settings-popover','[data-settings-cmd="close"]'],
        ['multiplayer','[data-hook="multiplayerCoopModal"]','[data-coop-action="close"]'],
      ]) {
        await click('[data-title-action="'+action+'"]');
        assert.notEqual(win.getComputedStyle(q(dialog)).display,'none',action);
        await click(close);
        assert.ok(q(dialog).classList.contains('is-hidden'),action);
      }
      await click('[data-title-action="new_game"]');
      assert.ok(q('[data-current-step="1"]'));
    }
    if (view === 'creator') {
      for (const step of [1,2,3,4]) {
        await click('[data-cc-wiz-step="'+step+'"]');
        assert.ok(q('[data-current-step="'+step+'"]'));
      }
      await click('[data-cc-wiz-close]');
      assert.ok(q('.mode-title'));
    }
    if (view === 'hud') assert.ok(q('.crpg-hud-realm-crest').textContent.includes(name.includes('wild')?'个人异境':'共享核心'));
    if (view === 'journal') {
      await click('[data-instance-id="inst_birch_shuttle_02"]');
      assert.equal(q('.w8-provenance-title').textContent,'古黄杨织梭');
      await click('[data-codex-category="crafts"]');
      assert.equal(document.querySelectorAll('[data-codex-entry]').length,1);
      await click('[data-w8-modal-tab="roster"]');
      await click('[data-w8-action="switch-passport"][data-passport-id="pass_elira_02"]');
      await click('[data-w8-modal-tab="codex"]');
      assert.doesNotMatch(q('.w8-modal-body').textContent,/霜纹古锻锤|烬誓古剑|盐滩/);
      await click('[data-w8-modal-tab="estate"]');
      await click('[data-w8-modal-close]');
      assert.ok(q('.v20-wave8-panels-modal.is-hidden'));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',name);
  } finally { win.close(); }
}
