import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import postcss from 'postcss';
import {validateTextHygiene} from '../../../src/contracts/validators.js';
import {buildSampleWave8ViewData} from '../../../src/dev/uiPreviewApp.js';
import {renderWave8RosterCodexEstateModalHtml as panel} from '../../../src/ui/panels/index.js';
import {renderStandardTitleMenuHtml} from '../../../src/ui/hud/TitleMenuView.js';
import {renderCreatorWizardHtml} from '../../../src/ui/hud/CreatorWizardView.js';
import {computeHudModeLayoutMetrics} from '../../../src/ui/hud/HudLayoutMetrics.js';
import {GuildFishingCookingTradeUI} from '../../../src/ui/GuildFishingCookingTradeUI.js';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const read = p => readFileSync(resolve(root,p),'utf8');

test('Single CSS import graph, source hygiene, original art and preview routes', () => {
  const seen = new Set();
  function inspect(path) {
    assert.ok(!seen.has(path),path);
    seen.add(path);
    const css = read(path);
    assert.doesNotMatch(css,/backdrop-filter|\bblur\s*\(/i);
    // The existing global reduced-motion safety net must override legacy animations.
    if (!path.endsWith('/accessibility.css')) assert.doesNotMatch(css,/!important/i);
    assert.ok(validateTextHygiene(css,path).ok,path);
    const parsed = postcss.parse(css);
    parsed.walkAtRules('import', rule => inspect(resolve(dirname(path),rule.params.slice(1,-1))));
  }
  inspect(resolve(root,'src/ui/SvgIconsAndTheme.css'));
  inspect(resolve(root,'src/ui/design/preview.css'));
  for (const name of ['opening','creator','crpg-tactile-craft','tokens','guild','dialogue','expansion']) {
    assert.ok(seen.has(resolve(root,'src/ui/design/'+name+'.css')));
  }
  for (const dir of ['src/ui','src/title','src/engine']) {
    for (const f of readdirSync(resolve(root,dir),{recursive:true}).filter(n=>n.endsWith('.js'))) {
      const path = dir+'/'+f;
      assert.ok(validateTextHygiene(read(path),path).ok,path);
    }
  }
  for (const file of ['src/main.js','src/dev/uiPreviewApp.js','ui-preview.html']) {
    const source = read(file);
    assert.ok(validateTextHygiene(source,file).ok,file);
    assert.doesNotMatch(source,/已点亮|未点亮|图鉴进度|backdrop-filter|\bblur\s*\(/i);
  }
  assert.equal(readFileSync(resolve(root,'src/title/freeport.webp')).toString('ascii',8,12),'WEBP');
  const html = read('ui-preview.html');
  assert.equal(html.match(/SvgIconsAndTheme.css/g).length,1);
  assert.doesNotMatch(html,/<style/);
  for (const view of ['title','creator','hud','combat','journal','roster','estate','coop','dialogue','guild','fishing','cooking','trade']) {
    assert.ok(html.includes('data-view="'+view+'"'));
  }
  assert.doesNotMatch(read('src/dev/uiPreviewApp.js'),/injectStyleTag|SceneRenderer3D|new WebGLRenderer/);
});

test('Title actions, four real draft chapters and private/public realm information', () => {
  const opening = renderStandardTitleMenuHtml({hasSave:false,enableMultiplayer:true});
  assert.match(opening,/data-continue-enabled="false"/);
  assert.match(opening,/data-title-action="multiplayer"/);
  assert.match(opening,/class="cc-crown"/);
  for (let step=1;step<=4;step++) {
    const html = renderCreatorWizardHtml({draft:{initialStep:step}});
    assert.ok(html.includes('data-current-step="'+step+'"'));
    assert.match(html,/data-cc-wiz-close="1"[^>]*aria-label="关闭"/);
    assert.doesNotMatch(html,/\[Esc\]|hiddenFortune|undefined|NaN/);
    if (step === 4) {
      assert.match(html,/共享核心/);
      assert.match(html,/个人野外/);
    }
  }
});

test('Journal merges feeds once, rejects negative and foreign witnesses, scopes claims and stamps', () => {
  const data = buildSampleWave8ViewData();
  data.passport.hiddenFortune = {baseLuck:.791234,karmaEcho:.61357};
  Object.assign(data.discoveryCodex.entriesById,{
    no:{entryId:'blocked',titleZh:'禁止展示',discovered:false},
    other:{entryId:'other',titleZh:'他人行程',witnessPassportId:'foreign'}
  });
  data.codexEntries = [{entryId:'f',titleZh:'未曾经历',witnessed:false}];
  const html = panel('codex',data);
  assert.equal(html.match(/data-codex-entry=/g).length,3);
  assert.doesNotMatch(html,/禁止展示|他人行程|未曾经历|hiddenFortune|791234|61357|已点亮|未点亮|图鉴进度|\d+\s*\/\s*\d+|undefined|NaN/);
  assert.match(html,/铭刻于第 27 日/);
  assert.match(html,/首持·索林·铜砧/);
  const crafts = panel('codex',{...data,selectedCategory:'crafts',inspectedProvenance:null,selectedInstanceId:'inst_birch_shuttle_02'});
  assert.equal(crafts.match(/data-codex-entry=/g).length,1);
  assert.match(crafts,/data-provenance-instance="inst_birch_shuttle_02"/);
  assert.match(crafts,/首持·艾琳·银叶/);
  const other = data.passports[1];
  const empty = panel('codex',{...data,activePassportId:other.passportId,passport:other,activePassport:other,inspectedProvenance:null});
  assert.doesNotMatch(empty,/data-codex-entry=|霜纹古锻锤|烬誓古剑|data-codex-category="crafts"/);
  for (const tab of ['codex','roster','estate']) {
    const page = panel(tab,data);
    assert.match(page,/data-w8-modal-close/);
    assert.doesNotMatch(page,/\[Esc\]|hiddenFortune|791234|61357|好感度\s*\d|undefined|NaN/);
  }
});

test('Fish prints show caught fish only, with no catalog total or invented measurements', () => {
  const render = GuildFishingCookingTradeUI.prototype._buildFishEncyclopediaHtml;
  const unseen = {id:'unknown',name:'深海鱼',record:{discovered:false,caughtCount:0}};
  const caught = {id:'fish',name:'虹鳟',record:{caughtCount:2,maxLengthCm:33.1}};
  for (const entries of [[],[unseen],[unseen,caught]]) {
    const html = render({entries,totalSpecies:54});
    assert.doesNotMatch(html,/深海鱼|54|未录潜鳞|is-unknown|NaN|undefined/);
    if (entries.includes(caught)) assert.match(html,/33\.1 cm ｜ 2 尾/);
    else assert.doesNotMatch(html,/class="v10-fish-dex-card/);
  }
});

test('Both canonical sum and union stay below the tighter HUD caps without overlapping islands', () => {
  for (const [width,height] of [[1280,800],[1440,900],[1920,1080]]) {
    for (const mode of ['exploration','combat']) {
      const m = computeHudModeLayoutMetrics({mode,viewportWidth:width,viewportHeight:height,includeOptionalCombatOverlays:mode==='combat'});
      const cap = mode === 'combat' ? .22 : .14;
      assert.ok(m.rawSumCoverageRatio <= cap && m.unionCoverageRatio <= cap);
      assert.equal(m.overlapCount,0);
      assert.equal(m.centerOcclusionPx2,0);
    }
  }
});
