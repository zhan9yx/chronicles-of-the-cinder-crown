/**
 * @file tests/wp/L10-01/title-and-creator-tactile-ui.test.js
 * Local Wave 10 (`L10-1`) Automated Verification Suite:
 *   1. TitleMenuView tactile CRPG heraldic presentation (crest dividers above/below title,
 *      concise 1-line epigraph, chamfered leather-and-bronze buttons with sword/compass/ledger/
 *      gear/door inline SVG emblems, compact crimson wax-seal roster medallion, optional close medallion)
 *   2. CreatorWizardView tactile oiled-walnut leather chassis, warm parchment preview cards,
 *      crimson/gold wax seals, cloth ribbon step tabs (`血脉故土` / `容颜发饰` / `职阶塑形` / `世界启程`),
 *      circular hammered-bronze `×` close medallion (zero `[Esc]` text), and text diet
 *   3. CreatorWizardView Step 4 Dual-Realm icon-chips (`共享核心城·联机可见` / `个人野外·邀友可入`),
 *      intact `characterSourceMode` & `worldMode` controls, and 1280x720/1280x800/1440x900 viewport safety
 *   4. TitleDioramaStage warm dusk-hearth polish within <= 30 meshes, 0 smooth primitives, 100% disposal
 *   5. Strict hygiene: 0 CSS blur()/backdrop-filter/!important, 0 Emoji, 0 spaced middle-dots,
 *      100% closed double-quoted HTML attributes, 0 Copy/IP violations
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateNoSmoothPrimitives, validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { CampaignDraft } from '../../../src/app/CampaignDraft.js';
import {
  DEFAULT_OPEN_WORLD_EPIGRAPH_ZH,
  STANDARD_TITLE_MENU_ITEMS,
  getTitleMenuStylesCss,
  renderStandardTitleMenuHtml,
  renderTitleCloseMedallionHtml,
} from '../../../src/ui/hud/TitleMenuView.js';
import {
  CREATOR_DUAL_REALM_BADGES_2,
  CREATOR_STEPS_4,
  getCreatorWizardStylesCss,
  renderCreatorCloseMedallionSvgHtml,
  renderCreatorWizardHtml,
  verifyCreatorWizardViewportSafety,
} from '../../../src/ui/hud/CreatorWizardView.js';
import {
  MAX_TITLE_DRAW_CALLS,
  MAX_TITLE_MESHES,
  TITLE_STAGE_MODES,
  TitleDioramaStage,
} from '../../../src/title/TitleDioramaStage.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function assertAllHtmlOpeningTagsHaveClosedQuotes(html, label = 'html') {
  const raw = String(html || '');
  const tagRe = /<[a-zA-Z][^>]*>/g;
  let match;
  while ((match = tagRe.exec(raw)) !== null) {
    const tagText = match[0];
    const quoteCount = (tagText.match(/"/g) || []).length;
    assert.equal(
      quoteCount % 2,
      0,
      `Odd/unclosed double quotes (${quoteCount}) in ${label}: ${tagText}`
    );
  }
}

function stripCssComments(css) {
  return String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
}

test('L10-01.1 TitleMenuView renders sculpted heraldic crest dividers, concise epigraph, tactile leather-bronze buttons with SVG emblems, and wax-seal roster badge', () => {
  assert.equal(STANDARD_TITLE_MENU_ITEMS.length, 5);
  assert.deepEqual(
    STANDARD_TITLE_MENU_ITEMS.map((item) => item.iconKey),
    ['icon_compass', 'icon_sword', 'icon_ledger', 'icon_gear', 'icon_door']
  );

  // Concise evocative 1-line open-world epigraph (no bloated paragraphs)
  assert.ok(
    Array.from(DEFAULT_OPEN_WORLD_EPIGRAPH_ZH).length <= 28,
    `Default epigraph should stay crisp and 1-line, got ${DEFAULT_OPEN_WORLD_EPIGRAPH_ZH.length} chars`
  );

  const html = renderStandardTitleMenuHtml({
    hasSave: true,
    showDefaultEpigraph: true,
    recentSaveSummary: {
      slotId: 'autosave_1',
      exists: true,
      checksumVerified: true,
      heroName: '林松弦',
      level: 5,
      regionName: '晨星王国',
    },
    rosterSummary: {
      profileId: 'prof_default_local',
      characterCount: 2,
      worldCount: 3,
    },
    showCloseButton: true,
  });

  assertAllHtmlOpeningTagsHaveClosedQuotes(html, 'TitleMenuView');
  assert.equal(validateTextHygiene(html, 'TitleMenuView').ok, true);
  assert.equal(html.includes('[Esc]'), false, 'TitleMenuView must never render [Esc] text');

  // Sculpted heraldic crest dividers above & below 《烬冠之门》
  assert.ok(html.includes('data-title-crest-divider="top"'));
  assert.ok(html.includes('data-title-crest-divider="bottom"'));
  assert.ok(html.includes('烬冠之门'));
  assert.ok(html.includes('Chronicles of the Cinder Crown'));
  assert.ok(html.includes(DEFAULT_OPEN_WORLD_EPIGRAPH_ZH));
  assert.ok(html.includes('>v1.0<'));

  // 5 canonical menu buttons with tactile bronze emblem medallions & inline SVG icons
  for (const actionId of ['continue_game', 'new_game', 'load_save', 'open_settings', 'exit_game']) {
    assert.ok(html.includes(`data-title-action="${actionId}"`), `Missing action ${actionId}`);
  }
  const svgMatches = html.match(/<svg\b/g) || [];
  assert.ok(svgMatches.length >= 10, `Expected custom inline SVG emblems & dividers, got ${svgMatches.length}`);
  assert.ok(html.includes('crpg-title-btn-emblem'));

  // Compact wax-seal medallion roster badge without verbose sentences
  assert.ok(html.includes('data-title-roster-badge="1"'));
  assert.ok(html.includes('crpg-wax-seal'));
  assert.ok(html.includes('data-roster-characters="2"'));
  assert.ok(html.includes('data-roster-worlds="3"'));
  assert.ok(html.includes('已登记 2 名角色'));
  assert.ok(html.includes('3 个世界'));

  // Close medallion uses circular hammered-bronze × icon with viewBox="0 0 16 16", zero [Esc]
  assert.ok(html.includes('class="crpg-close-medallion"'));
  assert.ok(html.includes('viewBox="0 0 16 16"'));
  assert.ok(html.includes('aria-label="关闭"'));
  assert.ok(html.includes('title="关闭"'));

  const standaloneClose = renderTitleCloseMedallionHtml();
  assertAllHtmlOpeningTagsHaveClosedQuotes(standaloneClose, 'renderTitleCloseMedallionHtml');
  assert.ok(standaloneClose.includes('class="crpg-close-medallion"'));
  assert.equal(standaloneClose.includes('[Esc]'), false);
});

test('L10-01.2 CreatorWizardView renders oiled-walnut leather chassis, cloth ribbon step tabs, warm parchment cards, wax seals & sculpted × close medallion', () => {
  assert.equal(CREATOR_STEPS_4.length, 4);
  const stepLabels = CREATOR_STEPS_4.map((s) => s.labelZh);
  assert.deepEqual(stepLabels, ['血脉故土', '容颜发饰', '职阶塑形', '世界启程']);

  const closeSvg = renderCreatorCloseMedallionSvgHtml();
  assertAllHtmlOpeningTagsHaveClosedQuotes(closeSvg, 'closeSvg');
  assert.ok(closeSvg.includes('viewBox="0 0 16 16"'));
  assert.ok(closeSvg.includes('M4 4L12 12M12 4L4 12'));

  // Inspect all 4 steps
  for (const stepNum of [1, 2, 3, 4]) {
    const draft = new CampaignDraft({
      profileId: 'prof_default_local',
      initialStep: stepNum,
      worldMode: 'official_standard',
      officialPresetId: 'standard_01',
      advancedWorldSettingsOpen: true,
    });
    const html = renderCreatorWizardHtml({ draft });
    assertAllHtmlOpeningTagsHaveClosedQuotes(html, `CreatorWizard_step${stepNum}`);
    assert.equal(validateTextHygiene(html, `CreatorWizard_step${stepNum}`).ok, true);
    assert.equal(html.includes('[Esc]'), false, `Step ${stepNum} must contain zero [Esc] text`);

    // Tactile leather chassis, cloth ribbon step tabs, sculpted circular × close medallion
    assert.ok(html.includes('crpg-creator-leather-chassis'));
    assert.ok(html.includes('crpg-ribbon-step-tab'));
    assert.ok(html.includes('血脉故土'));
    assert.ok(html.includes('职阶塑形'));
    assert.ok(html.includes('世界启程'));
    assert.ok(
      html.includes('class="crpg-close-medallion v19-wiz-close-btn"'),
      `Step ${stepNum} missing crpg-close-medallion close button`
    );
    assert.ok(html.includes('data-cc-wiz-close="1"'));
    assert.ok(html.includes('aria-label="关闭"'));
    assert.ok(html.includes('title="关闭"'));
    assert.ok(html.includes('viewBox="0 0 16 16"'));

    if (stepNum === 1 || stepNum === 3 || stepNum === 4) {
      assert.ok(html.includes('crpg-parchment-folio'), `Step ${stepNum} must render warm parchment preview card`);
      assert.ok(html.includes('crpg-wax-seal'), `Step ${stepNum} must render crimson/gold wax seal`);
    }
  }

  // Viewport safety across 1280x720, 1280x800, 1440x900
  for (const vp of [
    { viewportWidth: 1280, viewportHeight: 720 },
    { viewportWidth: 1280, viewportHeight: 800 },
    { viewportWidth: 1440, viewportHeight: 900 },
  ]) {
    const safety = verifyCreatorWizardViewportSafety(vp);
    assert.equal(safety.zeroBottomClipping, true);
    assert.ok(safety.footerRect.bottom <= vp.viewportHeight);
  }
});

test('L10-01.3 CreatorWizardView Step 4 renders concise Dual-Realm badges (共享核心城·联机可见 / 个人野外·邀友可入) and preserves dual-world & roster hooks', () => {
  assert.deepEqual(
    CREATOR_DUAL_REALM_BADGES_2.map((b) => b.labelZh),
    ['共享核心城·联机可见', '个人野外·邀友可入']
  );

  const samplePassport = {
    passportId: 'pass_l10_01',
    profileId: 'prof_default_local',
    identity: { name: '铁砧巴伦', raceId: 'dwarf' },
    progression: { level: 7, classLevels: { paladin: 7 } },
    possessions: { inventory: [], travelGoldGp: 0 },
    provenanceRefs: ['inst_blade_01'],
  };

  const draft = new CampaignDraft({
    profileId: 'prof_default_local',
    initialStep: 4,
    worldMode: 'official_standard',
    officialPresetId: 'standard_01',
    advancedWorldSettingsOpen: true,
  });

  const html = renderCreatorWizardHtml({
    draft,
    rosterPassports: [samplePassport],
  });

  assertAllHtmlOpeningTagsHaveClosedQuotes(html, 'CreatorWizard_Step4_DualRealm');
  assert.equal(validateTextHygiene(html, 'CreatorWizard_Step4_DualRealm').ok, true);

  // Dual-Realm icon-chips rendered cleanly without verbose paragraphs
  assert.ok(html.includes('data-cc-wiz-dual-realm-strip="1"'));
  assert.ok(html.includes('data-cc-wiz-realm-badge="shared_hub"'));
  assert.ok(html.includes('data-cc-wiz-realm-badge="private_wild"'));
  assert.ok(html.includes('共享核心城·联机可见'));
  assert.ok(html.includes('个人野外·邀友可入'));

  // World Mode & Character Source Mode hooks intact for W8-B6-04
  assert.ok(html.includes('data-cc-wiz-source-mode="create_new_character"'));
  assert.ok(html.includes('data-cc-wiz-source-mode="use_existing_passport"'));
  assert.ok(html.includes('data-cc-wiz-select-passport="pass_l10_01"'));
  assert.ok(html.includes('data-cc-wiz-world-mode="free_random"'));
  assert.ok(html.includes('data-cc-wiz-world-mode="official_standard"'));
  assert.ok(html.includes('data-cc-wiz-world-preset="standard_01"'));
  assert.ok(html.includes('data-cc-wiz-official-summary="1"'));
  assert.ok(html.includes('灰湾初纪'));
  assert.ok(html.includes('data-cc-wiz-seed-input="1"'));
  assert.ok(html.includes('data-seed-locked="true"'));

  // Old verbose prose walls trimmed away
  assert.equal(html.includes('自定义或推荐未见种子，自由探索独一无二的地貌与奇遇'), false);
  assert.equal(html.includes('灰湾初纪验证大陆，四城一港均衡排布，便于社区共研与联机'), false);
  assert.equal(html.includes('高级世界设置（难度、奇遇稀有度与种子）'), false);
});

test('L10-01.4 TitleDioramaStage dusk-hearth visual polish obeys <= 30 meshes, BoxGeometry-only, 0 world ticks, and 100% disposal', () => {
  const stage = new TitleDioramaStage({
    mode: TITLE_STAGE_MODES.DIORAMA,
    width: 1440,
    height: 900,
  });

  const stats = stage.getMetrics();
  assert.ok(stats.meshCount > 0 && stats.meshCount <= MAX_TITLE_MESHES, `meshCount=${stats.meshCount}`);
  assert.ok(stats.estimatedDrawCalls <= MAX_TITLE_DRAW_CALLS, `drawCalls=${stats.estimatedDrawCalls}`);
  assert.equal(stats.worldTicks, 0);
  assert.equal(stats.npcTicks, 0);
  assert.equal(stats.chunkBuilds, 0);
  assert.equal(stats.iconRasterizations, 0);

  const smoothCheck = validateNoSmoothPrimitives(stage.rootGroup, 'TitleDioramaStage');
  assert.equal(smoothCheck.ok, true, JSON.stringify(smoothCheck.errors));

  const disposeReport = stage.dispose();
  assert.equal(disposeReport.activeResources, 0);
  assert.equal(stage.disposed, true);
});

test('L10-01.5 Strict CSS & Source Hygiene: zero blur()/backdrop-filter/!important, balanced braces, zero Emoji/spaced middle-dots, zero Copy/IP issues', () => {
  // Both views now share a static sheet. Apply the same hygiene checks to its actual sources.
  const readStyle = (name) => fs.readFileSync(path.join(REPO_ROOT, 'src/ui/design', name), 'utf8');
  const shared = readStyle('crpg-tactile-craft.css');
  const titleCss = getTitleMenuStylesCss() + shared + readStyle('opening.css');
  const creatorCss = getCreatorWizardStylesCss() + shared + readStyle('creator.css');

  for (const [label, css] of [
    ['TitleMenuView CSS', titleCss],
    ['CreatorWizardView CSS', creatorCss],
  ]) {
    assert.equal(/backdrop-filter/i.test(css), false, `Forbidden backdrop-filter in ${label}`);
    assert.equal(/\bblur\s*\(/i.test(css), false, `Forbidden blur() in ${label}`);
    assert.equal(/!important/i.test(css), false, `Forbidden !important in ${label}`);
    assert.ok(css.includes('clip-path: polygon('), `${label} should use chamfered/pennant tactile geometry`);
    assert.ok(css.includes('.crpg-close-medallion'), `${label} should include standalone close medallion rule`);
    assert.ok(css.includes('--cc-ochre'), `${label} should reference the shared accent token`);

    const clean = stripCssComments(css);
    const openBraces = (clean.match(/\{/g) || []).length;
    const closeBraces = (clean.match(/\}/g) || []).length;
    assert.equal(openBraces, closeBraces, `Unbalanced CSS braces in ${label}`);

    for (const m of clean.matchAll(/z-index\s*:\s*([^;{}]+)/gi)) {
      const val = m[1].trim();
      if (val.startsWith('var(') || val === 'auto') continue;
      const num = Number(val);
      assert.ok(Number.isFinite(num) && num >= 0 && num <= 800, `Out-of-budget z-index ${val} in ${label}`);
    }
  }

  const ownedFiles = [
    'src/ui/hud/TitleMenuView.js',
    'src/ui/hud/CreatorWizardView.js',
    'src/title/TitleDioramaStage.js',
    'tests/wp/L10-01/title-and-creator-tactile-ui.test.js',
  ];

  for (const rel of ownedFiles) {
    const abs = path.join(REPO_ROOT, rel);
    const src = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `Hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`);
    assert.equal(src.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    if (rel.startsWith('src/')) {
      assert.equal(/backdrop-filter/i.test(src), false, `Forbidden backdrop-filter in ${rel}`);
      assert.equal(/\bblur\s*\(/i.test(src), false, `Forbidden blur() in ${rel}`);
      const ipIssues = scanSourceForCopyAndIp(src, rel);
      assert.equal(ipIssues.length, 0, `Copy/IP issues in ${rel}: ${JSON.stringify(ipIssues)}`);
    }
  }
});
