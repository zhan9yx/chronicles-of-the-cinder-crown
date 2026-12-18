/**
 * @file tests/turn22-unified-standard.test.js
 * Verification suite for:
 *   1. `docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`
 *   2. `scripts/engineering/check-asset-quality-regression.mjs`
 *   3. Backward-compatible default standard-only filter in showcase index,
 *      `CatalogIndexClient`, `AssetMuseumViewer`, and `asset-viewer.html`.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { paint } from '../src/core/VoxelV3SurfaceCraft.js';
import {
  ARCHITECTURAL_RELIEF_EXPORTS,
  PAINT_PRESETS,
  QUALITY_THRESHOLDS,
  collectPackQualityIndex,
  compareProbeMetrics,
  inspectStaticAssetFile,
  parseVoxelSizeFromSource,
  probeAssetModule,
  runSelfCheck,
  safeEvalArithmetic,
  scanBuildingModules,
} from '../scripts/engineering/check-asset-quality-regression.mjs';
import {
  SHOWCASE_INDEX_SCHEMA_VERSION,
  buildCatalogIndex,
  encodeCatalogIndex,
} from '../scripts/build/showcase-index.mjs';
import {
  CATALOG_INDEX_SCHEMA_VERSION,
  decodeCatalogIndex,
  isNonStandardAsset,
} from '../src/dev/showcase/CatalogIndexClient.js';
import {
  CAPABILITY_FLAGS,
  PREVIEW_CAPABILITY_SCHEMA_VERSION,
} from '../src/dev/showcase/PreviewCapabilities.js';
import {
  AssetMuseumViewer,
  filterCatalogItems,
  parseViewerUrlParams,
} from '../src/dev/assetViewerApp.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const SPACED_MIDDLE_DOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

function makeFakeElement(id, tagName = 'div') {
  return {
    id,
    tagName: tagName.toUpperCase(),
    textContent: '',
    value: '',
    checked: false,
    hidden: false,
    open: false,
    children: [],
    classList: {
      _set: new Set(),
      toggle(cls, force) {
        if (force === undefined) {
          if (this._set.has(cls)) this._set.delete(cls);
          else this._set.add(cls);
        } else if (force) {
          this._set.add(cls);
        } else {
          this._set.delete(cls);
        }
      },
      contains(cls) {
        return this._set.has(cls);
      },
    },
    appendChild(child) {
      this.children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      this.children = [];
      for (const n of nodes) {
        if (n && Array.isArray(n._fragChildren)) this.children.push(...n._fragChildren);
        else this.children.push(n);
      }
    },
    scrollIntoView() {},
  };
}

function makeFakeDocument() {
  const map = new Map();
  return {
    register(id, tag = 'div') {
      const el = makeFakeElement(id, tag);
      map.set(id, el);
      return el;
    },
    getElementById(id) {
      return map.get(id) || null;
    },
    createElement(tag) {
      return makeFakeElement('', tag);
    },
    createDocumentFragment() {
      const frag = { _fragChildren: [] };
      frag.appendChild = (c) => {
        frag._fragChildren.push(c);
        return c;
      };
      return frag;
    },
  };
}

test('21_UNIFIED_ASSET_STANDARD.md documents real APIs, all 12 paint presets, budgets, and hygiene', () => {
  const docPath = path.join(REPO_ROOT, 'docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md');
  assert.equal(fs.existsSync(docPath), true);
  const md = fs.readFileSync(docPath, 'utf8');

  assert.equal(SPACED_MIDDLE_DOT_RE.test(md), false, 'Doc must not contain spaced middle-dot');
  assert.equal(EMOJI_RE.test(md), false, 'Doc must not contain emoji');

  assert.equal(PAINT_PRESETS.length, 12);
  for (const preset of PAINT_PRESETS) {
    assert.ok(md.includes(`\`${preset}\``), `Doc must list paint preset ${preset}`);
    const sampler = paint(preset, 0x807870);
    assert.equal(typeof sampler(1, 2, 3), 'number', `paint('${preset}') must return a color function`);
  }
  assert.throws(() => paint('nonexistent_preset_xyz', 0x807870)(0, 0, 0));

  for (const fn of ARCHITECTURAL_RELIEF_EXPORTS) {
    assert.ok(md.includes(fn), `Doc must reference ArchitecturalRelief.${fn}`);
  }
  for (const needle of [
    '0.0625',
    '335,000',
    '340,000',
    '2,000',
    '95,000',
    '35,000',
    '0.10 m',
    '0.20 m',
    '0.25 m',
    'serpentine',
    'floating_ethereal',
    'resolveAppendages',
    'OralSculpt',
    '86',
    '285',
    'levels_disconnected === 0',
    'kineticParts',
    'atomicSpec',
    'glassPanes',
    'clothParts',
    'waterLayout',
    '显示待升级/早期素材',
  ]) {
    assert.ok(md.includes(needle), `Doc missing required clause: ${needle}`);
  }
});

test('check-asset-quality-regression self-check, parser edge cases, and real temp module probe', async () => {
  const self = await runSelfCheck();
  assert.equal(self.ok, true, `Self-check failed: ${JSON.stringify(self.failed)}`);

  assert.equal(safeEvalArithmetic('(1 / 16) * 2'), 0.125);
  assert.equal(safeEvalArithmetic('-0.0625'), -0.0625);
  assert.equal(safeEvalArithmetic('(((((((((((((1)))))))))))))'), null);
  assert.equal(safeEvalArithmetic('1'.repeat(65)), null);
  assert.equal(safeEvalArithmetic('1 + Math.PI'), null);

  // Comments & strings must not spoof voxelSizeMeters
  const commentSpoof = `
    // const VS = 0.25;
    const note = "VS = 0.5";
    const STEP = 5 / 64;
    const spec = { voxelSizeMeters: STEP };
  `;
  const parsed = parseVoxelSizeFromSource(commentSpoof);
  assert.ok(parsed.value !== null && Math.abs(parsed.value - 5 / 64) < 1e-12);

  // Aliased imports pass; unused imports fail
  const aliasedSrc = [
    "import { grid, paint as makePaint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';",
    "import * as AR from '../../../../core/ArchitecturalRelief.js';",
    "export const entryId = 'alias_ok';",
    'const VOXEL_M = 1 / 16;',
    'export function build(id = entryId, ctx = {}) {',
    '  const g = grid(24, 24, 24, VOXEL_M);',
    "  const c = makePaint('timber', 0x7a5c42);",
    '  const w = AR.wallFrame(g, "front", 20);',
    '  AR.steppedPier(w, { center: 10, base: 0, spring: 18, half: 2, stone: c, trim: c });',
    '  return finish(id, g, ctx);',
    '}',
  ].join('\n');
  const aliasedRep = inspectStaticAssetFile('la88_alias_ok.js', { source: aliasedSrc, isBuilding: true });
  assert.equal(aliasedRep.ok, true, JSON.stringify(aliasedRep.errors));
  assert.equal(aliasedRep.hasPaint, true);
  assert.equal(aliasedRep.hasArchitecturalRelief, true);

  const unusedSrc = [
    "import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';",
    "import { wallFrame } from '../../../../core/ArchitecturalRelief.js';",
    'const VS = 0.0625;',
    'export function build() { return null; }',
  ].join('\n');
  const unusedRep = inspectStaticAssetFile('la88_unused.js', { source: unusedSrc, isBuilding: true });
  assert.ok(unusedRep.errors.some((e) => e.code === 'missing_architectural_relief'));
  assert.ok(unusedRep.errors.some((e) => e.code === 'missing_paint'));

  // Complex 0.08m allowed while ordinary 0.08m rejected
  const complex08 = aliasedSrc
    .replace('1 / 16', '0.08')
    .replace("export const entryId = 'alias_ok';", "export const entryId = 'alias_ok';\nexport const spec = { category: 'complex' };");
  assert.equal(inspectStaticAssetFile('la88_complex.js', { source: complex08, isBuilding: true }).ok, true);
  const plain08 = aliasedSrc.replace('1 / 16', '0.08');
  assert.equal(
    inspectStaticAssetFile('la88_plain.js', { source: plain08, isBuilding: true }).errors.some(
      (e) => e.code === 'voxel_too_coarse'
    ),
    true
  );

  // Real probeAssetModule round-trip in os.tmpdir() (zero Three.js)
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-probe-test-'));
  try {
    const craftUrl = pathToFileURL(path.join(REPO_ROOT, 'src/core/VoxelV3SurfaceCraft.js')).href;
    const arUrl = pathToFileURL(path.join(REPO_ROOT, 'src/core/ArchitecturalRelief.js')).href;
    const modPath = path.join(tmpDir, 'sample_house.mjs');
    fs.writeFileSync(
      modPath,
      [
        `import { grid, paint, finish } from '${craftUrl}';`,
        `import { wallFrame, steppedPier } from '${arUrl}';`,
        "export const entryId = 'sample_house';",
        "export const kineticParts = [{ node: 'door_leaf', mode: 'actuator', axis: [0, 1, 0], amplitude: 1.2, speed: 2 }];",
        "export const furnishingMeta = { interactionSockets: [{ id: 'sock_entry' }] };",
        "export const atomicSpec = { version: 1, ports: [{ id: 'port_door', kind: 'door' }] };",
        'export function build(id = entryId, ctx = {}) {',
        '  const g = grid(24, 24, 24, 1 / 16);',
        "  const stone = paint('ashlar', 0x7a7670);",
        '  g.box(2, 0, 2, 18, 18, 18, stone);',
        "  const w = wallFrame(g, 'front', 18);",
        '  steppedPier(w, { center: 10, base: 0, spring: 18, half: 2, stone, trim: stone });',
        '  return finish(id, g, ctx);',
        '}',
      ].join('\n'),
      'utf8'
    );
    const probed = await probeAssetModule(modPath);
    assert.equal(probed.entryId, 'sample_house');
    assert.equal(probed.voxelSizeMeters, 0.0625);
    assert.ok(probed.vertices > 100);
    assert.ok(probed.uniqueColors > 10);
    assert.deepEqual(probed.kineticPartNodes, ['door_leaf']);
    assert.deepEqual(probed.interactionSocketIds, ['sock_entry']);
    assert.deepEqual(probed.atomicPortIds, ['port_door']);

    const warnCmp = compareProbeMetrics({ ...probed, vertices: 336000, uniqueColors: 2500 }, { ...probed, vertices: 336000, uniqueColors: 2500 });
    assert.equal(warnCmp.ok, true);
    assert.ok(warnCmp.warnings.some((w) => w.code === 'vertices_over_warn_cap'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('repository static scan matches exact p3b/p4s2/p5b (285), p4b (50), and laXX (393) counts', () => {
  const scan = scanBuildingModules(REPO_ROOT);
  assert.equal(scan.buckets.p3b.total, 140);
  assert.equal(scan.buckets.p4s2.total, 140);
  assert.equal(scan.buckets.p5b.total, 5);
  assert.equal(scan.buckets.p4b.total, 50);
  assert.equal(scan.buckets.p4b.fineVoxel, 50);
  assert.equal(scan.buckets.p4b.hasArchitecturalRelief, 50);
  assert.equal(scan.buckets.p4b.hasPaint, 50);
  assert.equal(scan.buckets.la.total, 393);
  assert.equal(scan.buckets.p3b.fail, 140);
  assert.equal(scan.buckets.p4s2.fail, 131);
  assert.equal(scan.buckets.p5b.fail, 5);
  assert.equal(scan.buckets.la.errorCodes.voxel_too_coarse || 0, 0);
  assert.equal(scan.buckets.la.fineVoxel, 375);
  assert.equal(QUALITY_THRESHOLDS.BUILDING_MAX_VOXEL_M, 0.0625);

  const qIdx = collectPackQualityIndex(REPO_ROOT);
  assert.equal(qIdx.byBucket.p3b, 0);
  assert.equal(qIdx.byBucket.p4s2, 0);
  assert.equal(qIdx.byBucket.p5b, 0);
  assert.equal(qIdx.byBucket.r18, 0);
  assert.equal(qIdx.byBucket.p4b, 0);
  assert.equal(qIdx.nonStandardIds.size, 0);
});

test('showcase index encodes/decodes nonStandard backward-compatibly and marks real pack overrides', async () => {
  assert.equal(PREVIEW_CAPABILITY_SCHEMA_VERSION, 4);
  assert.equal(SHOWCASE_INDEX_SCHEMA_VERSION, 4);
  assert.equal(CATALOG_INDEX_SCHEMA_VERSION, 4);

  const cleanPacks = [
    {
      packId: 'pack_clean',
      domain: 'buildings_civic',
      entries: [
        { id: 'clean_hall', name: '洁净大厅', category: 'building', tier: 2, hasBakedAO: true, hasBuildVisual: true },
      ],
    },
  ];
  const cleanEnc = encodeCatalogIndex(cleanPacks);
  assert.equal('nonStandard' in cleanEnc.payload, false, 'Omit payload.nonStandard when empty');
  assert.equal(cleanEnc.stats.nonStandardCount, 0);

  const mixedPacks = [
    {
      packId: 'pack_a',
      domain: 'buildings_rural',
      entries: [
        { id: 'fine_house', name: '精雕农舍', category: 'building', tier: 2, hasBakedAO: true, hasBuildVisual: true },
        { id: 'coarse_house', name: '待升级农舍', category: 'building', tier: 2, hasBakedAO: true, hasBuildVisual: true, qualityStandard: false },
      ],
    },
    {
      packId: 'pack_b',
      domain: 'buildings_civic',
      entries: [
        { id: 'coarse_hall', name: '待升级大厅', category: 'building', tier: 2, hasBakedAO: true, hasBuildVisual: true },
      ],
    },
  ];
  const mixedEnc = encodeCatalogIndex(mixedPacks, { nonStandardIds: new Set(['coarse_hall']) });
  assert.deepEqual(mixedEnc.payload.nonStandard, [1, 2]);
  assert.deepEqual(mixedEnc.payload.visibility, [3, 0, 0]);
  assert.equal(mixedEnc.stats.nonStandardCount, 2);

  const decodedAll = decodeCatalogIndex(mixedEnc.payload, []);
  assert.equal(decodedAll.items.length, 3);
  assert.equal(decodedAll.items[0].qualityStandard, true);
  assert.equal(decodedAll.items[0].nonStandard, false);
  assert.equal(decodedAll.items[1].qualityStandard, false);
  assert.equal(decodedAll.items[1].nonStandard, true);
  assert.equal(decodedAll.items[2].nonStandard, true);
  assert.deepEqual(decodedAll.qualityCounts, { standard: 1, nonStandard: 2 });

  // onlyPack subset preserves exact index mapping
  const decodedOnlyB = decodeCatalogIndex(mixedEnc.payload, [
    { packId: 'pack_b', domain: 'buildings_civic', modulePath: './b/index.js' },
  ]);
  assert.equal(decodedOnlyB.items.length, 1);
  assert.equal(decodedOnlyB.items[0].entry.id, 'coarse_hall');
  assert.equal(decodedOnlyB.items[0].nonStandard, true);

  // Default filter hides non-standard; opting in reveals them
  assert.deepEqual(
    filterCatalogItems(decodedAll.items).map((x) => x.entry.id),
    ['fine_house']
  );
  assert.deepEqual(
    filterCatalogItems(decodedAll.items, { showNonStandard: true }).map((x) => x.entry.id),
    ['fine_house', 'coarse_house', 'coarse_hall']
  );

  // Real pack buildCatalogIndex integration (ancient_ruins_and_shrines: 8 pre-U1 -> 0 remaining after U1F + U1B + U1A)
  const tmpCache = fs.mkdtempSync(path.join(os.tmpdir(), 'cc-idx-std-'));
  try {
    const built = await buildCatalogIndex({
      root: REPO_ROOT,
      cacheDir: tmpCache,
      onlyPack: 'pack_c10_ancient_ruins_and_shrines',
      workerCount: 1,
      probeLegacy: false,
    });
    assert.equal(built.stats.nonStandardCount, 0);
    const dec = decodeCatalogIndex(built.payload, []);
    const turret = dec.items.find((x) => x.entry.id === 'c10_run_summit_brass_observatory');
    const altar = dec.items.find((x) => x.entry.id === 'c10_run_bluestone_fruit_altar');
    assert.ok(turret && !isNonStandardAsset(turret));
    assert.ok(altar && !isNonStandardAsset(altar));
  } finally {
    fs.rmSync(tmpCache, { recursive: true, force: true });
  }
});

test('AssetMuseumViewer hides non-standard assets by default with zero double-counting and clean UI copy', () => {
  assert.equal(parseViewerUrlParams('').showNonStandard, null);
  assert.equal(parseViewerUrlParams('?showNonStandard=1').showNonStandard, true);
  assert.equal(parseViewerUrlParams('?showNonStandard=0').showNonStandard, false);
  assert.equal(parseViewerUrlParams('?advanced=1').showNonStandard, true);

  const html = fs.readFileSync(path.join(REPO_ROOT, 'asset-viewer.html'), 'utf8');
  assert.ok(html.includes('id="toggle-show-nonstandard"'));
  assert.ok(html.includes('id="toggle-show-nonstandard-label"'));
  assert.ok(html.includes('id="standard-filter-note"'));
  assert.ok(html.includes('id="standard-filter-count"'));
  assert.ok(html.includes('显示待升级/早期素材'));

  const body = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  const visibleText = body.replace(/<[^>]+>/g, ' ');
  assert.equal(/\bv\d+(?:\.\d+)?\b/i.test(visibleText), false, 'No version tokens in visible UI');
  assert.equal(/\b(?:p3b|p4s2|p5b|r18)\b/i.test(visibleText), false, 'No internal prefixes in visible UI');
  assert.equal(SPACED_MIDDLE_DOT_RE.test(html), false);
  assert.equal(EMOJI_RE.test(html), false);

  const doc = makeFakeDocument();
  const banner = doc.register('hidden-entry-banner');
  banner.hidden = true;
  const bannerText = doc.register('hidden-entry-text');
  const toggleNonStd = doc.register('toggle-show-nonstandard', 'input');
  const toggleNonStdLabel = doc.register('toggle-show-nonstandard-label', 'span');
  const toggleRep = doc.register('toggle-show-replaced', 'input');
  const toggleRepLabel = doc.register('toggle-show-replaced-label', 'span');
  const toggleTech = doc.register('toggle-show-tech-ids', 'input');
  const noteEl = doc.register('standard-filter-note', 'div');
  const noteCountEl = doc.register('standard-filter-count', 'span');
  const capSelect = doc.register('capability-select', 'select');
  const totalSummary = doc.register('total-summary', 'span');
  const listCount = doc.register('list-count', 'span');

  const origDoc = globalThis.document;
  globalThis.document = doc;
  try {
    const normal = {
      packId: 'pack_x',
      domain: 'buildings_rural',
      craftTier: 'v3_mastercraft',
      entry: { id: 'ok_1', name: '标准建筑' },
      searchText: '标准建筑 ok_1',
      capabilityFlags: CAPABILITY_FLAGS.HAS_BAKED_AO | CAPABILITY_FLAGS.HAS_BUILD_VISUAL,
      hiddenByDefault: false,
      qualityStandard: true,
      nonStandard: false,
    };
    const nonStdOnly = {
      packId: 'pack_x',
      domain: 'buildings_rural',
      craftTier: 'v3_mastercraft',
      entry: { id: 'old_1', name: '待升级建筑' },
      searchText: '待升级建筑 old_1',
      capabilityFlags: CAPABILITY_FLAGS.HAS_BAKED_AO | CAPABILITY_FLAGS.HAS_BUILD_VISUAL,
      hiddenByDefault: false,
      qualityStandard: false,
      nonStandard: true,
    };
    const repOnly = {
      packId: 'pack_x',
      domain: 'settlement_layouts',
      craftTier: 'v1_legacy',
      entry: { id: 'rep_1', name: '布局占位' },
      searchText: '布局占位 rep_1',
      capabilityFlags: CAPABILITY_FLAGS.HIDDEN_REPLACEMENT | CAPABILITY_FLAGS.REPLACED_BY_ENGINE,
      replacementSystem: 'layout',
      hiddenByDefault: true,
      qualityStandard: true,
      nonStandard: false,
    };
    const both = {
      packId: 'pack_x',
      domain: 'settlement_layouts',
      craftTier: 'v3_mastercraft',
      entry: { id: 'both_1', name: '待升级布局占位' },
      searchText: '待升级布局占位 both_1',
      capabilityFlags: CAPABILITY_FLAGS.HIDDEN_REPLACEMENT | CAPABILITY_FLAGS.REPLACED_BY_ENGINE,
      replacementSystem: 'layout',
      hiddenByDefault: true,
      qualityStandard: false,
      nonStandard: true,
    };

    const viewer = Object.assign(Object.create(AssetMuseumViewer.prototype), {
      allEntries: [],
      filteredEntries: [],
      _entryById: new Map(),
      _entriesByPackId: new Map(),
      _audit12Items: [],
      indexedPackCount: 1,
      selectedDomain: 'all',
      selectedPackId: 'all',
      selectedCraftFilter: 'all',
      selectedCapabilityFilter: 'all',
      showHiddenReplacements: false,
      showNonStandard: false,
      showTechnicalIds: false,
      audit12Mode: false,
      searchQuery: '',
      currentIndex: -1,
      currentItem: nonStdOnly,
      _syncAudit12Ui() {},
    });

    for (const it of [normal, nonStdOnly, repOnly, both]) viewer._registerCatalogItem(it);
    viewer._syncAdvancedSettingsUi();
    viewer._updateTotalSummary();
    viewer._applyFilter(false);

    // (false, false): only normal visible (1 / 1), 1 pending-upgrade hidden (both not double-counted)
    assert.equal(viewer.filteredEntries.length, 1);
    assert.equal(totalSummary.textContent, '1 包 / 1 项');
    assert.equal(listCount.textContent, '显示 1 / 1 项');
    assert.equal(noteEl.hidden, false);
    assert.equal(noteCountEl.textContent, '已隐藏 1 件待升级素材');
    assert.ok(toggleNonStdLabel.textContent.includes('已隐藏 1 件待升级素材'));
    assert.equal(toggleNonStd.checked, false);

    // Deep-link banner for non-standard item
    viewer._updateHiddenEntryBanner(nonStdOnly);
    assert.equal(banner.hidden, false);
    assert.ok(bannerText.textContent.includes('最新统一标准'));
    assert.equal(toggleRep.checked, false);
    assert.equal(toggleTech.checked, false);
    assert.ok(toggleRepLabel.textContent.includes('(2)'));

    // (true, false): normal + repOnly visible (2 / 2), 2 nonStandard hidden (nonStdOnly + both)
    viewer.setShowHiddenReplacements(true);
    assert.equal(viewer.filteredEntries.length, 2);
    assert.equal(totalSummary.textContent, '1 包 / 2 项');
    assert.equal(listCount.textContent, '显示 2 / 2 项');
    assert.equal(noteCountEl.textContent, '已隐藏 2 件待升级素材');

    // (false, true): normal + nonStdOnly visible (2 / 2), note hidden
    viewer.setShowHiddenReplacements(false);
    viewer.setShowNonStandard(true);
    assert.equal(viewer.filteredEntries.length, 2);
    assert.equal(totalSummary.textContent, '1 包 / 2 项');
    assert.equal(listCount.textContent, '显示 2 / 2 项');
    assert.equal(noteEl.hidden, true);
    assert.equal(banner.hidden, true);

    // (true, true): all 4 visible (4 / 4)
    viewer.setShowHiddenReplacements(true);
    assert.equal(viewer.filteredEntries.length, 4);
    assert.equal(totalSummary.textContent, '1 包 / 4 项');
    assert.equal(listCount.textContent, '显示 4 / 4 项');
    assert.ok(capSelect.children.length > 0);
  } finally {
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  }
});
