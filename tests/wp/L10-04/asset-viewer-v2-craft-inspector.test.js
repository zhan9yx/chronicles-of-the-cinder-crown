/**
 * @file tests/wp/L10-04/asset-viewer-v2-craft-inspector.test.js
 * Local Wave 10 (L10-4) Automated Verification Suite for 3D Asset Museum Viewer v2:
 *   1. Clean ESM module import & HTML/CSS structural integrity
 *   2. Exact 12 audited benchmark asset IDs synced with docs/ASSET_VISUAL_CRAFT_AUDIT.md
 *   3. ?preset=audit12&index=0..11 + preserved ?asset=&spin=0&scale=0&panel=0 URL parsing
 *   4. Real-time v2_sculpted / v1_legacy craft tier, Baked Vertex AO (flag + luminance variance),
 *      exact W x D x H metric dimensions, vertex/triangle budget, and interactionSockets/rooms[]
 *   5. 3 crisp studio lighting presets (白昼工坊 / 暮金斜照 / 中性检视) & 0.5m/1m metric floor ticks
 *   6. Tactile dark-walnut & hammered-bronze hygiene: zero blur()/backdrop-filter, zero !important,
 *      zero emoji, zero spaced middle-dot, zero Copy/IP warnings, crisp close medallion
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import {
  AUDIT_12_ASSET_IDS,
  AUDIT_12_PRESET,
  CRAFT_FILTER_OPTIONS,
  STUDIO_LIGHT_PRESETS,
  analyzeVertexColorAO,
  convertHandleToThreeGroup,
  countInteractionSocketsAndRooms,
  detectCraftTelemetry,
  detectStaticCraftTier,
  filterCatalogItems,
  parseViewerUrlParams,
} from '../../../src/dev/assetViewerApp.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../src/core/VoxelCraftKernel.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

const VIEWER_HTML_PATH = path.join(REPO_ROOT, 'asset-viewer.html');
const VIEWER_JS_PATH = path.join(REPO_ROOT, 'src/dev/assetViewerApp.js');
const AUDIT_DOC_PATH = path.join(REPO_ROOT, 'docs/ASSET_VISUAL_CRAFT_AUDIT.md');

function stripCssComments(css) {
  return String(css || '').replace(/\/\*[\s\S]*?\*\//g, '');
}

function assertAllHtmlOpeningTagsHaveClosedQuotes(html, label) {
  const withoutStyleAndScript = String(html || '')
    .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const tagRe = /<[a-zA-Z][^>]*>/g;
  let m;
  while ((m = tagRe.exec(withoutStyleAndScript)) !== null) {
    const tagText = m[0];
    const quoteCount = (tagText.match(/"/g) || []).length;
    assert.equal(quoteCount % 2, 0, `Unclosed double quotes (${quoteCount}) in ${label}: ${tagText}`);
  }
}

test('L10-04.1 Exact 12 Audited Benchmark Asset IDs Synced with ASSET_VISUAL_CRAFT_AUDIT.md', () => {
  const auditMd = fs.readFileSync(AUDIT_DOC_PATH, 'utf8');
  // Extract the 12 rows from Section 1.1 table: "| 1 | **...** `asset_id` |"
  const tableIds = [];
  for (const line of auditMd.split(/\r?\n/)) {
    const m = /^\|\s*(\d{1,2})\s*\|\s*\*\*[^*]+\*\*\s*`([a-z0-9_]+)`\s*\|/.exec(line.trim());
    if (m) {
      tableIds.push(m[2]);
    }
  }

  assert.equal(tableIds.length, 12, 'Expected 12 benchmark asset IDs in ASSET_VISUAL_CRAFT_AUDIT.md');
  assert.equal(AUDIT_12_PRESET.length, 12);
  assert.deepEqual([...AUDIT_12_ASSET_IDS], tableIds, 'AUDIT_12_ASSET_IDS must exactly match docs/ASSET_VISUAL_CRAFT_AUDIT.md');

  // Verify sequential 0..11 indices and non-empty Chinese craft focus notes
  AUDIT_12_PRESET.forEach((item, idx) => {
    assert.equal(item.index, idx);
    assert.ok(item.nameZh && item.nameZh.length >= 2);
    assert.ok(item.auditFocusZh && item.auditFocusZh.length >= 10);
    assert.ok(item.packId && item.packId.startsWith('pack_'));
  });
});

test('L10-04.2 URL Query Params Support ?preset=audit12&index=0..11 and Preserve Existing Params', () => {
  const pDefault = parseViewerUrlParams('');
  assert.equal(pDefault.preset, null);
  assert.equal(pDefault.auditIndex, 0);
  assert.equal(pDefault.asset, null);
  assert.equal(pDefault.spin, null);
  assert.equal(pDefault.scale, null);
  assert.equal(pDefault.panel, null);

  const pAudit = parseViewerUrlParams('?preset=audit12&index=5&spin=0&scale=1&panel=0&light=golden_dusk');
  assert.equal(pAudit.preset, 'audit12');
  assert.equal(pAudit.auditIndex, 5);
  assert.equal(pAudit.spin, false);
  assert.equal(pAudit.scale, true);
  assert.equal(pAudit.panel, false);
  assert.equal(pAudit.light, 'golden_dusk');

  // Clamping out-of-range indices cleanly to 0..11
  assert.equal(parseViewerUrlParams('?preset=audit12&index=99').auditIndex, 11);
  assert.equal(parseViewerUrlParams('?preset=audit12&index=-4').auditIndex, 0);

  // Preserved legacy params
  const pLegacy = parseViewerUrlParams('?asset=c6_guild_bounty_board_hall&spin=0&scale=0&panel=0&craft=v2_sculpted');
  assert.equal(pLegacy.asset, 'c6_guild_bounty_board_hall');
  assert.equal(pLegacy.spin, false);
  assert.equal(pLegacy.scale, false);
  assert.equal(pLegacy.panel, false);
  assert.equal(pLegacy.craft, 'v2_sculpted');
});

test('L10-04.3 Craft Telemetry Detects v2_sculpted, Baked Vertex AO, Metric WxDxH, Budget & Sockets/Rooms', () => {
  // 1. Live VoxelCraftKernel v2_sculpted asset (26-neighbor Baked Vertex AO)
  const grid = new VoxelCraftGrid(12, 12, 12, { voxelSizeMeters: 0.05 });
  grid.box(1, 0, 1, 10, 8, 10, 0xb89668, 'wood_oak');
  grid.clearBox(3, 2, 1, 8, 6, 4); // deep recessed cavity guaranteeing strong 26-neighbor AO corners
  grid.box(0, 8, 0, 11, 9, 11, 0x6b3d28, 'roof_tile');

  const v2Handle = buildCraftAssetHandle('test_v2_craft_asset', grid, { lodLevel: 0 });
  const convertedV2 = convertHandleToThreeGroup(v2Handle, false, 0);

  // Confirm no double-rendering (VoxelCraftKernel emits both buffers and children)
  assert.equal(convertedV2.stats.totalVertices, v2Handle.stats.vertexCount);
  assert.equal(convertedV2.stats.totalTriangles, v2Handle.stats.triangleCount);
  assert.equal(convertedV2.stats.drawCalls, v2Handle.stats.drawCalls);

  const boxV2 = new THREE.Box3().setFromObject(convertedV2.group);
  const sizeV2 = new THREE.Vector3();
  boxV2.getSize(sizeV2);

  const mockEntryV2 = {
    id: 'c1_furn_oak_abacus_shop_counter',
    name: '橡木算盘账房掌柜台',
    category: 'furnishing',
    budget: { maxVertices: 4800, maxDrawCalls: 3, voxelSizeMeters: 0.05 },
    furnishingMeta: {
      functionalSlotType: 'counter',
      interactionSockets: [
        { id: 'sock_clerk', kind: 'workstation', position: { x: 0, y: 0, z: -0.6 } },
        { id: 'sock_buyer', kind: 'interact', position: { x: 0, y: 0, z: 0.7 } },
      ],
    },
    interactionSockets: [
      // Duplicate reference/id to prove deduplication does not double-count
      { id: 'sock_clerk', kind: 'workstation', position: { x: 0, y: 0, z: -0.6 } },
    ],
    rooms: [{ id: 'room_front_shop', role: 'shop_floor' }],
  };

  const telemetryV2 = detectCraftTelemetry({
    entry: mockEntryV2,
    builtHandle: v2Handle,
    converted: convertedV2,
    size: sizeV2,
    domain: 'furnishings',
  });

  assert.equal(telemetryV2.craftTier, 'v2_sculpted');
  assert.equal(telemetryV2.hasBakedAO, true);
  assert.equal(telemetryV2.bakedAoSource, 'kernel_flag');
  assert.ok(telemetryV2.luminanceVariance > 0, 'Expected measurable luminance variance from baked AO');
  assert.ok(telemetryV2.dimensions.formatted.endsWith(' m'));
  assert.equal(telemetryV2.dimensions.widthM, +sizeV2.x.toFixed(2));
  assert.equal(telemetryV2.dimensions.depthM, +sizeV2.z.toFixed(2));
  assert.equal(telemetryV2.dimensions.heightM, +sizeV2.y.toFixed(2));
  assert.equal(telemetryV2.vertexBudget, 4800);
  assert.equal(telemetryV2.interactionSocketCount, 2);
  assert.equal(telemetryV2.roomCount, 1);
  assert.equal(telemetryV2.furnishingSlotType, 'counter');
  assert.equal(telemetryV2.audit12Entry?.index, 7);

  convertedV2.dispose();
  v2Handle.dispose();

  // 2. Flat-shaded v1_legacy asset (zero baked AO)
  const flatGeo = new THREE.BoxGeometry(1, 1, 1);
  const vCount = flatGeo.getAttribute('position').count;
  const flatColors = new Float32Array(vCount * 3);
  for (let i = 0; i < vCount; i += 1) {
    flatColors[i * 3] = 0.65;
    flatColors[i * 3 + 1] = 0.52;
    flatColors[i * 3 + 2] = 0.38;
  }
  flatGeo.setAttribute('color', new THREE.BufferAttribute(flatColors, 3));

  const flatAo = analyzeVertexColorAO([flatGeo]);
  assert.equal(flatAo.inferredBakedAO, false);
  assert.equal(flatAo.luminanceVariance, 0);

  const telemetryV1 = detectCraftTelemetry({
    entry: { id: 'legacy_box', name: '旧灰盒', category: 'prop', budget: { maxVertices: 2000 } },
    builtHandle: { object3D: { type: 'Group' } },
    converted: { isDataOnly: false, geometries: [flatGeo], aoAnalysis: flatAo, stats: { totalVertices: vCount, totalTriangles: 12, drawCalls: 1 } },
    size: { x: 1, y: 1, z: 1 },
    domain: 'furnishings',
  });
  assert.equal(telemetryV1.craftTier, 'v1_legacy');
  assert.equal(telemetryV1.hasBakedAO, false);
  assert.equal(telemetryV1.bakedAoSource, 'none');
  flatGeo.dispose();

  // 3. Vertex-color luminance gradient without explicit flag still infers Baked Vertex AO
  const gradGeo = new THREE.BoxGeometry(1, 1, 1);
  const gvCount = gradGeo.getAttribute('position').count;
  const gradColors = new Float32Array(gvCount * 3);
  for (let i = 0; i < gvCount; i += 1) {
    const shade = i % 4 === 0 ? 0.32 : i % 4 === 1 ? 0.56 : i % 4 === 2 ? 0.78 : 0.96;
    gradColors[i * 3] = shade;
    gradColors[i * 3 + 1] = shade * 0.95;
    gradColors[i * 3 + 2] = shade * 0.88;
  }
  gradGeo.setAttribute('color', new THREE.BufferAttribute(gradColors, 3));
  const gradAo = analyzeVertexColorAO([gradGeo]);
  assert.equal(gradAo.inferredBakedAO, true);
  assert.ok(gradAo.withinFaceGradientRatio > 0.5);
  assert.ok(gradAo.luminanceVariance > 0.01);
  gradGeo.dispose();

  // 4. Static tier detection & socket/room counting helpers
  assert.equal(detectStaticCraftTier({ craftTier: 'v2_sculpted' }), 'v2_sculpted');
  assert.equal(detectStaticCraftTier({ craftMeta: { hasBakedAO: true } }), 'v2_sculpted');
  assert.equal(detectStaticCraftTier({ id: 'legacy_item' }), 'v1_legacy');

  const sockRooms = countInteractionSocketsAndRooms({
    buildingMeta: {
      rooms: [{ id: 'hall' }, { id: 'loft' }],
      interactionSockets: [{ id: 'door_in', position: [0, 0, 2] }],
    },
    interactionSockets: [{ id: 'board_use', position: [1, 0, 1] }],
  });
  assert.equal(sockRooms.roomCount, 2);
  assert.equal(sockRooms.socketCount, 2);
});

test('L10-04.4 Craft Tier Filter & Audit-12 Curated Playlist Filtering Work Deterministically', () => {
  assert.deepEqual(
    CRAFT_FILTER_OPTIONS.map((o) => o.label),
    ['全部', '高精雕琢', '烘焙光影', '基础待修']
  );
  assert.deepEqual(
    CRAFT_FILTER_OPTIONS.map((o) => o.id),
    ['all', 'v3_mastercraft', 'v2_sculpted', 'v1_legacy']
  );
  assert.equal(parseViewerUrlParams('?craft=v3').craft, 'v3_mastercraft');
  assert.equal(parseViewerUrlParams('?craft=v2').craft, 'v2_sculpted');
  assert.equal(parseViewerUrlParams('?craft=v1').craft, 'v1_legacy');
  assert.equal(parseViewerUrlParams('?craft=all').craft, 'all');

  // Build synthetic catalog containing all 12 audit items (with 3 upgraded to v2_sculpted) + 2 extra items
  const mockEntries = [
    ...AUDIT_12_PRESET.map((spec, i) => ({
      packId: spec.packId,
      domain: i < 2 ? 'flora' : 'monsters',
      entry: { id: spec.id, name: spec.nameZh },
      craftTier: i % 4 === 0 ? 'v2_sculpted' : 'v1_legacy',
      searchText: `${spec.nameZh} ${spec.id} ${spec.packId}`.toLowerCase(),
    })).reverse(), // reverse order to prove audit12Mode restores exact #1..#12 order
    {
      packId: 'pack_extra',
      domain: 'biomes',
      entry: { id: 'extra_v2_rock', name: '精雕玄武岩' },
      craftTier: 'v2_sculpted',
      searchText: '精雕玄武岩 extra_v2_rock pack_extra',
    },
  ];

  const auditList = filterCatalogItems(mockEntries, { audit12Mode: true });
  assert.deepEqual(
    auditList.map((x) => x.entry.id),
    [...AUDIT_12_ASSET_IDS],
    'Audit-12 playlist must return exact 12 audited items in #1..#12 order'
  );

  const onlyV2 = filterCatalogItems(mockEntries, { craftFilter: 'v2_sculpted' });
  assert.equal(onlyV2.length, 4);
  assert.ok(onlyV2.every((x) => x.craftTier === 'v2_sculpted'));

  const onlyV1 = filterCatalogItems(mockEntries, { craftFilter: 'v1_legacy' });
  assert.equal(onlyV1.length, 9);
  assert.ok(onlyV1.every((x) => x.craftTier === 'v1_legacy'));

  const auditV2 = filterCatalogItems(mockEntries, { audit12Mode: true, craftFilter: 'v2_sculpted' });
  assert.equal(auditV2.length, 3);
});

test('L10-04.5 Studio Lighting Presets, Metric Floor Grid, Tactile Dark-Walnut Theme & Zero Hygiene Violations', () => {
  assert.deepEqual(
    STUDIO_LIGHT_PRESETS.map((p) => p.label),
    ['白昼工坊', '暮金斜照', '夜间验窗', '中性检视']
  );

  const html = fs.readFileSync(VIEWER_HTML_PATH, 'utf8');
  const js = fs.readFileSync(VIEWER_JS_PATH, 'utf8');
  const testSrc = fs.readFileSync(__filename, 'utf8');

  // HTML structure, balanced quotes, balanced CSS braces, z-index <= 800
  assertAllHtmlOpeningTagsHaveClosedQuotes(html, 'asset-viewer.html');
  assert.ok(html.includes('<script type="module" src="/src/dev/assetViewerApp.js"></script>'));

  const styles = [...html.matchAll(/<(style)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
  assert.ok(styles.length, 'asset-viewer.html must contain inline tactile craft stylesheet');
  const cleanCss = stripCssComments(styles.map(m => m[2]).join('\n'));
  assert.equal(
    (cleanCss.match(/\{/g) || []).length,
    (cleanCss.match(/\}/g) || []).length,
    'Unbalanced CSS braces in asset-viewer.html'
  );
  for (const m of cleanCss.matchAll(/z-index\s*:\s*([^;{}]+)/gi)) {
    const n = Number(m[1].trim());
    assert.ok(Number.isFinite(n) && n >= 0 && n <= 800, `Out-of-budget z-index ${m[1]} in asset-viewer.html`);
  }

  // Required UI controls & tactile craft elements in asset-viewer.html
  for (const needle of [
    'id="btn-sidebar-close"',
    'id="btn-sidebar-open"',
    'M4 4L12 12M12 4L4 12',
    'id="btn-audit12"',
    '12 件精雕抽检',
    'data-craft-filter="all"',
    'data-craft-filter="v3_mastercraft"',
    'data-craft-filter="v2_sculpted"',
    'data-craft-filter="v1_legacy"',
    '高精雕琢',
    '烘焙光影',
    '基础待修',
    'data-light-preset="daylight_workshop"',
    '白昼工坊',
    'data-light-preset="golden_dusk"',
    '暮金斜照',
    'data-light-preset="moonlight"',
    '夜间验窗',
    'data-light-preset="neutral_inspect"',
    '中性检视',
    'id="btn-scale-ref"',
    'id="btn-grid"',
    'id="insp-craft-badge"',
    'showcaseShared.css',
    'height: 100dvh;',
    'touch-action: none;',
    'id="btn-gallery-clear-cache"',
  ]) {
    assert.ok(html.includes(needle), `asset-viewer.html missing required v2 craft feature: ${needle}`);
  }

  // Metric floor ticks (0.5m / 1m) & zero postprocessing blur imports in viewer app
  assert.ok(js.includes('_buildMetricFloorGrid'), 'assetViewerApp.js must build metric floor grid');
  assert.ok(js.includes('step * 0.5'), 'assetViewerApp.js must emit 0.5m floor ticks');
  assert.equal(/EffectComposer|UnrealBloomPass|ShaderPass/i.test(js), false, 'Zero postprocessing blur passes allowed');

  // Check both CSS property names and their JS style equivalents.
  for (const [label, content] of [
    ['asset-viewer.html', html],
    ['src/dev/assetViewerApp.js', js],
  ]) {
    assert.equal(/backdrop-?filter/i.test(content), false, `Forbidden backdrop effect in ${label}`);
    assert.equal(/blur\s*\(/i.test(content), false, `Forbidden blur() in ${label}`);
    assert.equal(/!important/i.test(content), false, `Forbidden !important in ${label}`);

    const hygiene = validateTextHygiene(content, label);
    assert.equal(hygiene.ok, true, `Text hygiene failed in ${label}: ${JSON.stringify(hygiene.errors)}`);
    assert.equal(content.includes(' \u00b7 '), false, `Spaced middle-dot found in ${label}`);

    const ipIssues = scanSourceForCopyAndIp(content, label);
    assert.equal(ipIssues.length, 0, `Copy/IP issues in ${label}: ${JSON.stringify(ipIssues)}`);
  }

  const testHygiene = validateTextHygiene(testSrc, 'asset-viewer-v2-craft-inspector.test.js');
  assert.equal(testHygiene.ok, true, `Text hygiene failed in test file: ${JSON.stringify(testHygiene.errors)}`);
});
