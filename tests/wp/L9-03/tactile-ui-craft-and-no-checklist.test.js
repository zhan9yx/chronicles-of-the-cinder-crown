/**
 * @file tests/wp/L9-03/tactile-ui-craft-and-no-checklist.test.js
 * Local Wave 9 (`L9-3`) Automated Verification Suite:
 *   1. Icon-first sculpted circular hammered-bronze close medallions (zero `[Esc]` button clutter)
 *   2. Bespoke tactile CRPG stylesheet (`crpg-tactile-craft.css`) wiring, chamfered frames,
 *      aged parchment folios, wax-seal badges, brass toggle switches & zero blur/backdrop-filter
 *   3. Strict non-checklist travel journal (`行旅手札`): zero lit/unlit placeholders, zero empty
 *      category badges, zero `X/Y` counters, and zero `hiddenFortune` numeric leakage
 *   4. Aggressive text diet across all 3 panels (`行者` / `手札` / `领地`) with Dual-Realm chips
 *   5. 100% closed HTML double-quoted attributes, registered SVG glyphs, zero emoji, zero spaced
 *      middle-dots, and zero Copy/IP warnings
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createInitialHiddenFortune } from '../../../src/core/HiddenLuckService.js';
import { createIdentityId } from '../../../src/core/IdentityIds.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { TACTILE_CRAFT_STYLESHEET } from '../../../src/ui/design/index.js';
import {
  DiscoveryCodexAndProvenancePanel,
  EstateVisitAndTerritoryPanel,
  RosterAndWorldModePanel,
  WAVE8_MODAL_TABS,
  assertZeroHiddenFortuneLeakage,
  renderDiscoveryCodexAndProvenancePanelHtml,
  renderEstateVisitAndTerritoryPanelHtml,
  renderRosterAndWorldModePanelHtml,
  renderWave8RosterCodexEstateModalHtml,
} from '../../../src/ui/panels/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function assertAllHtmlOpeningTagsHaveClosedQuotes(html, label = 'html') {
  const raw = String(html || '');
  assert.equal(raw.includes('"width:20px '), false, `Broken style quote in ${label}`);
  const tagRe = /<[a-zA-Z][^>]*>/g;
  let m;
  while ((m = tagRe.exec(raw)) !== null) {
    const tagText = m[0];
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

test('L9-03.1 Icon-First Sculpted Close Medallions & Zero [Esc] / English Jargon Clutter', () => {
  const hudSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/DiegeticHudController.js'), 'utf8');
  const panelsIndexSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/ui/panels/index.js'), 'utf8');
  const rosterSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/ui/panels/RosterAndWorldModePanel.js'),
    'utf8'
  );
  const codexSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/ui/panels/DiscoveryCodexAndProvenancePanel.js'),
    'utf8'
  );
  const estateSrc = fs.readFileSync(
    path.join(REPO_ROOT, 'src/ui/panels/EstateVisitAndTerritoryPanel.js'),
    'utf8'
  );

  // Zero removed verbose close labels or English parenthetical jargon
  for (const [label, src] of [
    ['DiegeticHudController.js', hudSrc],
    ['panels/index.js', panelsIndexSrc],
    ['RosterAndWorldModePanel.js', rosterSrc],
    ['DiscoveryCodexAndProvenancePanel.js', codexSrc],
    ['EstateVisitAndTerritoryPanel.js', estateSrc],
  ]) {
    for (const forbidden of [
      '合上卷宗 [Esc]',
      '合上手札 [Esc]',
      '合上终卷 [Esc]',
      '(HeirloomStash)',
      '（HeirloomStash）',
      '(PortableBlueprint)',
      '（PortableBlueprint）',
      '(ClaimBox)',
      '（ClaimBox）',
    ]) {
      assert.equal(
        src.includes(forbidden),
        false,
        `Forbidden verbose/English UI string "${forbidden}" still present in ${label}`
      );
    }
  }

  // DiegeticHudController codex & epilogue close buttons upgraded to crpg-close-medallion
  assert.match(
    hudSrc,
    /class="crpg-close-medallion codex-close-btn"[^>]*data-codex-close="1"/,
    'Codex modal close button must use sculpted crpg-close-medallion with data-codex-close="1"'
  );
  assert.match(
    hudSrc,
    /class="crpg-close-medallion crpg-close-medallion--crimson"[^>]*data-epilogue-close="1"/,
    'Epilogue modal close button must use sculpted crpg-close-medallion with data-epilogue-close="1"'
  );

  // Concise 2-char bookmark tab labels
  assert.deepEqual(
    WAVE8_MODAL_TABS.map((t) => ({ id: t.id, labelZh: t.labelZh })),
    [
      { id: 'roster', labelZh: '行者' },
      { id: 'codex', labelZh: '手札' },
      { id: 'estate', labelZh: '领地' },
    ]
  );

  // All 3 modal tabs render sculpted circular close medallion with inline SVG cross & close hook
  for (const tabId of ['roster', 'codex', 'estate']) {
    const html = renderWave8RosterCodexEstateModalHtml(tabId, {});
    assertAllHtmlOpeningTagsHaveClosedQuotes(html, `modal_${tabId}`);
    assert.ok(html.includes('class="crpg-close-medallion"'), `Missing crpg-close-medallion on ${tabId}`);
    assert.ok(html.includes('data-w8-modal-close="1"'), `Missing data-w8-modal-close on ${tabId}`);
    assert.ok(html.includes('M4 4L12 12M12 4L4 12'), `Missing inline SVG cross path on ${tabId}`);
    assert.equal(html.includes('[Esc]'), false, `Unexpected [Esc] text on ${tabId}`);
  }
});

test('L9-03.2 Non-Checklist Travel Journal Folio, Populated-Only Filter Ribbons & Zero hiddenFortune Leak', () => {
  // 1. Empty journal: zero filter buttons, zero empty-count badges, calm calligraphy line
  const emptyHtml = renderDiscoveryCodexAndProvenancePanelHtml({});
  assertAllHtmlOpeningTagsHaveClosedQuotes(emptyHtml, 'codex_empty');
  assert.ok(emptyHtml.includes('行旅手札'), 'Journal header must be 行旅手札');
  assert.ok(emptyHtml.includes('crpg-parchment-folio'), 'Journal must use warm parchment folio class');
  assert.ok(emptyHtml.includes('行旅伊始，尚未落笔。'), 'Empty journal must show calm 1-line note');
  assert.equal(
    emptyHtml.includes('data-w8-action="filter-codex-category"'),
    false,
    'Empty journal must render zero category filter buttons'
  );

  const forbiddenChecklistTokens = [
    '已点亮',
    '未点亮',
    '未解锁',
    '探索见闻录',
    '生态 (0)',
    '生态（0）',
    '风物 (0)',
    '风物（0）',
    '名菜 (0)',
    '名菜（0）',
    '手作 (0)',
    '手作（0）',
    '奇遇 (0)',
    '奇遇（0）',
  ];
  for (const tok of forbiddenChecklistTokens) {
    assert.equal(emptyHtml.includes(tok), false, `Forbidden checklist token "${tok}" in empty journal`);
  }
  assert.equal(/\b0\s*\/\s*\d+/.test(emptyHtml), false, 'Zero 0/N checklist counters allowed');

  // 2. Single experienced category: only that populated category ribbon, no 全部, no numbers in parens
  const oneCatHtml = renderDiscoveryCodexAndProvenancePanelHtml({
    codexEntries: [
      {
        entryId: 'dish:apple_cider',
        category: 'culinary',
        titleZh: '河湾橡木苹果酿',
        summaryZh: '秋酿初开，余韵清甜。',
      },
    ],
  });
  assertAllHtmlOpeningTagsHaveClosedQuotes(oneCatHtml, 'codex_single_cat');
  assert.ok(oneCatHtml.includes('河湾橡木苹果酿'));
  assert.ok(oneCatHtml.includes('crpg-wax-seal'));
  assert.ok(oneCatHtml.includes('data-codex-category="culinary"'));
  assert.equal(oneCatHtml.includes('data-codex-category="all"'), false, 'Single category omits 全部 chip');
  assert.equal(oneCatHtml.includes('data-codex-category="ecology"'), false, 'Empty ecology category must not render');
  assert.equal(oneCatHtml.includes('data-codex-category="landmarks"'), false, 'Empty landmarks category must not render');
  assert.equal(/[（(]\d+[）)]/.test(oneCatHtml), false, 'Filter chips must not include counts in parentheses');

  // 3. Multi-category experienced journal: renders 全部 + ONLY populated categories
  const multiCatHtml = renderDiscoveryCodexAndProvenancePanelHtml({
    codexEntries: [
      { entryId: 'enc:1', category: 'encounters', titleZh: '古水车坊夜谈', summaryZh: '雾中遇旧匠。' },
      { entryId: 'craft:1', category: 'crafts', titleZh: '铜扣行旅披风', summaryZh: '双衬防风耐寒。' },
    ],
  });
  assert.ok(multiCatHtml.includes('data-codex-category="all"'));
  assert.ok(multiCatHtml.includes('data-codex-category="encounters"'));
  assert.ok(multiCatHtml.includes('data-codex-category="crafts"'));
  assert.equal(multiCatHtml.includes('data-codex-category="ecology"'), false);
  assert.equal(multiCatHtml.includes('data-codex-category="culinary"'), false);

  // 4. Hidden fortune zero-leak verification across diverse canary vectors
  for (let i = 0; i < 10; i++) {
    const rawFortune = {
      ...createInitialHiddenFortune({
        worldSeed: `L9-FORTUNE-${i}`,
        passportId: createIdentityId('passport', { deterministicSeed: `l9_p_${i}` }),
      }),
      baseLuck: Number((-0.73145 + i * 0.16231).toFixed(5)),
      karmaEcho: 0.48271,
      pityCounters: { rare: 7, mythic: 2 },
      karmaStreak: 0.39147,
      misfortuneDebt: 0.19428,
    };
    const panelHtml = new DiscoveryCodexAndProvenancePanel({
      hiddenFortune: rawFortune,
      omenSourceTone: 'stargazing',
    }).renderHtml();
    assert.equal(assertZeroHiddenFortuneLeakage(panelHtml, rawFortune).ok, true);
    for (const secret of ['hiddenFortune', 'baseLuck', 'karmaEcho', 'pityCounters', '0.48271', '0.39147', '0.19428']) {
      assert.equal(panelHtml.includes(secret), false, `Leaked hiddenFortune secret "${secret}"`);
    }
  }
});

test('L9-03.3 Text Diet, Dual-Realm Status Chips, Recessed Heirloom Tiles & 5 Brass Permission Switches', () => {
  const rosterHtml = renderRosterAndWorldModePanelHtml({
    passports: [
      {
        passportId: 'pass_l9_01',
        identity: { name: '艾琳', raceId: 'elf' },
        progression: {
          level: 4,
          classLevels: { ranger: 4 },
          professionProgress: [
            { professionId: 'farming', rank: 2 },
            { professionId: 'cooking', rank: 3 },
          ],
        },
        travelState: 'traveling',
        homeWorldId: 'world_l9_01',
      },
    ],
    worlds: [
      {
        worldId: 'world_l9_01',
        worldName: '灰湾正典界',
        worldDescriptor: { worldMode: 'official_standard' },
      },
    ],
    heirloomStash: {
      items: [
        {
          instanceId: 'inst_cloak_1',
          nameZh: '双衬远行斗篷',
          provenance: { firstOwnerDisplayName: '艾琳', originWorldName: '灰湾正典界' },
        },
      ],
    },
  });
  assertAllHtmlOpeningTagsHaveClosedQuotes(rosterHtml, 'roster_l9');
  assert.ok(rosterHtml.includes('共享核心区·联机可见'), 'Missing shared hub status chip');
  assert.ok(rosterHtml.includes('个人野外·邀友可入'), 'Missing private outer world status chip');
  assert.ok(rosterHtml.includes('传家匣'), 'Missing concise 传家匣 header');
  assert.ok(rosterHtml.includes('w8-heirloom-slot'), 'Missing recessed heirloom tile slot');
  assert.ok(rosterHtml.includes('Lv.4'), 'Missing compact level badge');
  assert.ok(rosterHtml.includes('跨界中'), 'Missing compact non-wrapping travel pill');
  assert.equal(rosterHtml.includes('跨界行旅中'), false, 'Long wrapping travel label should be compacted');

  const estateHtml = renderEstateVisitAndTerritoryPanelHtml({
    estateTier: 2,
    activePermissions: ['visit', 'interact', 'build'],
    blueprints: [
      {
        blueprintId: 'bp_l9_01',
        nameZh: '临水面包坊',
        requiredFootprintCells: { width: 24, depth: 20 },
      },
    ],
  });
  assertAllHtmlOpeningTagsHaveClosedQuotes(estateHtml, 'estate_l9');
  assert.ok(estateHtml.includes('w8-brass-toggle'), 'Missing mechanical brass toggle switch');
  for (const label of ['参观', '互动', '采收', '建造', '经营']) {
    assert.ok(estateHtml.includes(`<span>${label}</span>`), `Missing permission switch "${label}"`);
  }
  assert.ok(estateHtml.includes('仅建筑与家具（不含活物）'), 'Missing concise blueprint scope tag');
});

test('L9-03.4 Tactile Craft CSS Structure, Bundle Import Wiring, Zero Blur/!important & Text Hygiene', () => {
  assert.equal(TACTILE_CRAFT_STYLESHEET, 'crpg-tactile-craft.css');

  const craftCssPath = path.join(REPO_ROOT, 'src/ui/design/crpg-tactile-craft.css');
  const componentsCssPath = path.join(REPO_ROOT, 'src/ui/design/components.css');
  const tokensCssPath = path.join(REPO_ROOT, 'src/ui/design/tokens.css');
  const mainThemeCssPath = path.join(REPO_ROOT, 'src/ui/SvgIconsAndTheme.css');

  assert.equal(fs.existsSync(craftCssPath), true, 'crpg-tactile-craft.css must exist');
  const craftCss = fs.readFileSync(craftCssPath, 'utf8');
  const componentsCss = fs.readFileSync(componentsCssPath, 'utf8');
  const tokensCss = fs.readFileSync(tokensCssPath, 'utf8');
  const mainThemeCss = fs.readFileSync(mainThemeCssPath, 'utf8');

  // Verify guaranteed CSS bundling chain: SvgIconsAndTheme.css -> components.css -> crpg-tactile-craft.css
  assert.ok(mainThemeCss.includes('@import "./design/components.css";'));
  assert.ok(componentsCss.includes('@import "./crpg-tactile-craft.css";'));

  // Required bespoke tactile CRPG craft selectors & techniques
  for (const needle of [
    '.crpg-close-medallion',
    'clip-path: polygon(',
    '.crpg-parchment-folio',
    '.crpg-wax-seal',
    '.w8-tab-btn.is-active',
    '.w8-realm-chip--hub',
    '.w8-realm-chip--wild',
    '.w8-heirloom-slot',
    '.w8-brass-toggle',
    'white-space: nowrap',
    'flex-shrink: 0',
    '.codex-sigil-btn',
    '.bg3-action-deck',
  ]) {
    assert.ok(craftCss.includes(needle), `crpg-tactile-craft.css missing craft feature: ${needle}`);
  }

  // Zero blur(), zero backdrop-filter, zero !important, and z-index within 0..800
  for (const [label, css] of [
    ['crpg-tactile-craft.css', craftCss],
    ['components.css', componentsCss],
    ['tokens.css', tokensCss],
  ]) {
    assert.equal(/backdrop-filter/i.test(css), false, `Forbidden backdrop-filter in ${label}`);
    assert.equal(/blur\s*\(/i.test(css), false, `Forbidden blur() in ${label}`);
    assert.equal(/!important/i.test(css), false, `Forbidden !important in ${label}`);

    const clean = stripCssComments(css);
    const openBraces = (clean.match(/\{/g) || []).length;
    const closeBraces = (clean.match(/\}/g) || []).length;
    assert.equal(openBraces, closeBraces, `Unbalanced braces in ${label}`);

    for (const m of clean.matchAll(/z-index\s*:\s*([^;{}]+)/gi)) {
      const val = m[1].trim();
      if (val.startsWith('var(') || val === 'auto') continue;
      const n = Number(val);
      assert.ok(Number.isFinite(n) && n >= 0 && n <= 800, `Out-of-budget z-index "${val}" in ${label}`);
    }
  }

  // Standalone renders have 0 unregistered glyph fallbacks
  for (const [label, html] of [
    ['Roster', new RosterAndWorldModePanel().renderHtml()],
    ['Codex', new DiscoveryCodexAndProvenancePanel().renderHtml()],
    ['Estate', new EstateVisitAndTerritoryPanel().renderHtml()],
  ]) {
    assertAllHtmlOpeningTagsHaveClosedQuotes(html, label);
    assert.equal(html.includes('diagnostic'), false, `Unregistered glyph fallback in ${label}`);
    assert.equal(html.includes('MISSING'), false, `Missing glyph marker in ${label}`);
    assert.equal(validateTextHygiene(html, label).ok, true, `Text hygiene failed for rendered ${label}`);
  }

  // Hygiene + Copy/IP audit across all L9-03 owned files
  const ownedFiles = [
    'src/ui/design/crpg-tactile-craft.css',
    'src/ui/design/tokens.css',
    'src/ui/design/components.css',
    'src/ui/design/index.js',
    'src/ui/panels/index.js',
    'src/ui/panels/RosterAndWorldModePanel.js',
    'src/ui/panels/DiscoveryCodexAndProvenancePanel.js',
    'src/ui/panels/EstateVisitAndTerritoryPanel.js',
    'tests/wp/L9-03/tactile-ui-craft-and-no-checklist.test.js',
  ];
  for (const rel of ownedFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(hygiene.ok, true, `Text hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`);
    assert.equal(content.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    if (rel.endsWith('.js')) {
      const ipIssues = scanSourceForCopyAndIp(content, rel);
      assert.equal(ipIssues.length, 0, `Copy/IP issues in ${rel}: ${JSON.stringify(ipIssues)}`);
    }
  }
});
