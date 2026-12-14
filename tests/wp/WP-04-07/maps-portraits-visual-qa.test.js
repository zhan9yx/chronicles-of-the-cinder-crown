/**
 * @file tests/wp/WP-04-07/maps-portraits-visual-qa.test.js
 * WP-04-07 Verification Suite:
 *   1. P0-08 Minimap frame-interval throttle fix (numeric & object options, zero NaN per-frame repaint)
 *   2. 5-Domain MapDomainResolver & SubterraneanFogMapModel (Screenshot 10 cross-domain bleed remediation)
 *   3. Deterministic lazy PortraitProvider with bounded LRU & surgical dye/headwear invalidation
 *   4. 17-Scenario x 5-Viewport (1280x800, 1440x900, 1920x1080, DPR=2, uiScale=1.25) visual regression
 *      with dynamic water/particle masks, unmasked UI shift detection, and read-only baseline enforcement
 *   5. Full export preservation & V19 text/CSS hygiene checks
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as AtlasModule from '../../../src/ui/CartographicAtlasAndPortraits.js';
import {
  SPATIAL_DOMAIN_IDS,
  MAP_DOMAIN_KEYS,
  MapDomainResolver,
  SubterraneanFogMapModel,
  PortraitProvider,
  paintResolvedDomainMinimapCanvas,
  buildResolvedDomainGrandMapHtml,
} from '../../../src/ui/maps/index.js';
import { validateTextHygiene } from '../../../src/contracts/validators.js';
import {
  CANONICAL_VIEWPORT_MATRIX,
  VISUAL_SCENARIOS_17,
} from '../../../scripts/visual/scenarios.mjs';
import {
  VisualScenario,
  encodeRgbaToPngBuffer,
} from '../../../scripts/visual/VisualScenario.mjs';
import { compareMaskedFrames } from '../../../scripts/visual/compare-masked.mjs';
import {
  DEFAULT_BASELINE_MANIFEST_PATH,
  runVisualRegression,
} from '../../../scripts/visual/run-visual-regression.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

function createMockCanvas2D(width = 188, height = 188) {
  const ops = [];
  const ctx = {
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    font: '10px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    globalAlpha: 1,
    save() { ops.push('save'); },
    restore() { ops.push('restore'); },
    beginPath() { ops.push('beginPath'); },
    closePath() { ops.push('closePath'); },
    moveTo(x, y) { ops.push(['moveTo', x, y]); },
    lineTo(x, y) { ops.push(['lineTo', x, y]); },
    quadraticCurveTo(cx, cy, x, y) { ops.push(['quad', cx, cy, x, y]); },
    bezierCurveTo(c1x, c1y, c2x, c2y, x, y) { ops.push(['bezier', c1x, c1y, c2x, c2y, x, y]); },
    arc(x, y, r) { ops.push(['arc', x, y, r]); },
    ellipse(x, y, rx, ry) { ops.push(['ellipse', x, y, rx, ry]); },
    rect(x, y, w, h) { ops.push(['rect', x, y, w, h]); },
    fill() { ops.push(['fill', this.fillStyle]); },
    stroke() { ops.push(['stroke', this.strokeStyle]); },
    clip() { ops.push('clip'); },
    clearRect(x, y, w, h) { ops.push(['clearRect', x, y, w, h]); },
    fillRect(x, y, w, h) { ops.push(['fillRect', this.fillStyle, x, y, w, h]); },
    strokeRect(x, y, w, h) { ops.push(['strokeRect', this.strokeStyle, x, y, w, h]); },
    fillText(txt, x, y) { ops.push(['fillText', String(txt), x, y]); },
    strokeText(txt, x, y) { ops.push(['strokeText', String(txt), x, y]); },
    setLineDash(d) { ops.push(['setLineDash', d]); },
    translate(x, y) { ops.push(['translate', x, y]); },
    rotate(rad) { ops.push(['rotate', rad]); },
    scale(sx, sy) { ops.push(['scale', sx, sy]); },
    drawImage() { ops.push('drawImage'); },
    createRadialGradient() {
      return { addColorStop() {} };
    },
    createLinearGradient() {
      return { addColorStop() {} };
    },
    getImageData() {
      return { data: new Uint8ClampedArray([32, 36, 44, 255]) };
    },
  };
  const canvas = {
    width,
    height,
    style: {},
    dataset: {},
    getContext(kind) {
      return kind === '2d' ? ctx : null;
    },
  };
  return { canvas, ctx, ops };
}

test('T(04-07).1 P0-08 remediation: LiveWorldMinimapWidget enforces finite frame interval for both object and numeric arguments', () => {
  const { LiveWorldMinimapWidget, resolveSafeMinimapIntervalMs } = AtlasModule;

  assert.equal(resolveSafeMinimapIntervalMs(undefined, 100), 100);
  assert.equal(resolveSafeMinimapIntervalMs({}, 100), 100);
  assert.equal(resolveSafeMinimapIntervalMs({ minFrameIntervalMs: NaN }, 100), 100);
  assert.equal(resolveSafeMinimapIntervalMs({ minFrameIntervalMs: 120 }, 100), 120);
  assert.equal(resolveSafeMinimapIntervalMs(120, 100), 120);

  const mockA = createMockCanvas2D(188, 188);
  const widgetObj = new LiveWorldMinimapWidget({
    headless: true,
    canvas: mockA.canvas,
    ctx: mockA.ctx,
  });
  assert.equal(Number.isFinite(widgetObj.minFrameIntervalMs), true);
  assert.equal(widgetObj.minFrameIntervalMs, 100);

  // Simulate 60fps over 1000ms (60 frames, dt = 16.666ms) passing an OBJECT as 2nd parameter
  for (let frame = 0; frame < 60; frame += 1) {
    const nowMs = 1000 + frame * (1000 / 60);
    widgetObj.update(
      {
        domainId: 'subterranean',
        inDungeon: true,
        floorIndex: -1,
        playerPos: { x: frame * 0.05, y: -12, z: 0 },
      },
      {
        minFrameIntervalMs: 120,
        now: nowMs,
      }
    );
  }
  assert.ok(
    widgetObj.getPaintCount() >= 7 && widgetObj.getPaintCount() <= 10,
    `Expected <= 10 repaints over 1s at 120ms throttle with object options, got ${widgetObj.getPaintCount()}`
  );

  // Also verify numeric interval argument compatibility: update(state, 120)
  let clock = 5000;
  const mockB = createMockCanvas2D(188, 188);
  const widgetNum = new LiveWorldMinimapWidget({
    headless: true,
    canvas: mockB.canvas,
    ctx: mockB.ctx,
    minFrameIntervalMs: 120,
    now: () => clock,
  });
  for (let frame = 0; frame < 60; frame += 1) {
    clock = 5000 + frame * (1000 / 60);
    widgetNum.update(
      {
        domainId: 'interior',
        inInterior: true,
        floorIndex: 0,
        playerPos: { x: 2, y: 0, z: 2 },
      },
      120
    );
  }
  assert.ok(
    widgetNum.getPaintCount() >= 7 && widgetNum.getPaintCount() <= 10,
    `Expected <= 10 repaints over 1s at 120ms numeric throttle, got ${widgetNum.getPaintCount()}`
  );
});

test('T(04-07).2 Five-domain MapDomainResolver & SubterraneanFogMapModel eliminate Screenshot 10 cross-domain bleed', () => {
  assert.deepEqual(MAP_DOMAIN_KEYS, [
    'overworld',
    'interior',
    'subterranean',
    'maritime',
    'floating_island',
  ]);
  assert.equal(SPATIAL_DOMAIN_IDS.OVERWORLD, 0);
  assert.equal(SPATIAL_DOMAIN_IDS.SUBTERRANEAN, 1);
  assert.equal(SPATIAL_DOMAIN_IDS.FLOATING_ISLAND, 2);
  assert.equal(SPATIAL_DOMAIN_IDS.VESSEL_DECK, 3);
  assert.equal(SPATIAL_DOMAIN_IDS.INTERIOR_INSTANCE, 4);

  const resolver = new MapDomainResolver();

  const domainContexts = [
    { expected: 'overworld', ctx: { domainId: 'overworld', regionName: '碎石水车峡谷', locations: [{ id: 'mill', nameZh: '碎石水车村', x: 12, z: 8 }] } },
    { expected: 'interior', ctx: { domainId: 'interior', inInterior: true, floorIndex: 1, buildingNameZh: '橡木酒馆' } },
    {
      expected: 'subterranean',
      ctx: {
        domainId: 'subterranean',
        inDungeon: true,
        dungeonId: 'crypt_b2',
        dungeonNameZh: '幽暗灰烬地窟',
        floorIndex: -2,
        playerPos: { x: 0, y: -24, z: 0 },
        // Deliberately pass polluted surface settlements & rivers to verify strict stripping
        locations: [{ id: 'ravencrown', nameZh: '鸦冠边城', x: 168, z: -118 }],
        settlements: [{ id: 'dawnspire', nameZh: '晨辉王都', x: 420, z: 44 }],
        rivers: [{ id: 'silver_bend', nameZh: '银湾河' }],
      },
    },
    { expected: 'maritime', ctx: { domainId: 'maritime', isAtSea: true, vesselNameZh: '破浪号', speedKnots: 8.4 } },
    { expected: 'floating_island', ctx: { domainId: 'floating_island', onFloatingIsland: true, altitudeMeters: 310 } },
  ];

  const seenProjections = new Set();
  for (const item of domainContexts) {
    const resolved = resolver.resolve(item.ctx);
    assert.equal(resolved.domainKey, item.expected);
    assert.ok(resolved.projection && typeof resolved.projection.mode === 'string');
    assert.ok(resolved.projection.scaleRatioLabel.startsWith('1:'));
    assert.ok(Array.isArray(resolved.legend) && resolved.legend.length >= 4);
    seenProjections.add(resolved.projection.mode);

    if (item.expected !== 'overworld') {
      assert.equal(resolved.allowSurfaceTerrain, false);
      assert.equal(resolved.allowSurfaceSettlements, false);
      assert.equal(resolved.surfaceLandmarks.length, 0, `${item.expected} must expose 0 surface landmarks`);
    }
  }
  assert.equal(seenProjections.size, 5, 'Each of the 5 spatial domains must use a dedicated map projection');

  // Deep check on SubterraneanFogMapModel (Screenshot 10 fix)
  const subInitial = resolver.resolve(domainContexts[2].ctx);
  assert.equal(subInitial.surfaceLandmarks.length, 0);
  assert.equal(subInitial.rivers.length, 0);
  assert.equal(subInitial.settlements.length, 0);
  assert.equal(subInitial.fogState.enabled, true);
  assert.equal(subInitial.fogState.floorIndex, -2);
  assert.equal(subInitial.fogState.visibleRoomCount, 1, 'Only entry chamber around spawn should be revealed initially');
  assert.ok(subInitial.fogState.hiddenRoomCount >= 4, 'Unexplored dungeon rooms must remain hidden under fog');

  // Render both Canvas2D minimap and Grand Atlas HTML in subterranean mode and verify zero overworld leakage
  const mockSub = createMockCanvas2D(188, 188);
  const paintRes = paintResolvedDomainMinimapCanvas(mockSub.ctx, 188, 188, subInitial, { playerHeadingRad: 0.4 });
  assert.equal(paintRes.painted, true);
  assert.equal(paintRes.domainKey, 'subterranean');
  const drawnTexts = mockSub.ops
    .filter((op) => Array.isArray(op) && op[0] === 'fillText')
    .map((op) => op[1])
    .join(' | ');
  assert.equal(drawnTexts.includes('鸦冠边城'), false, 'Subterranean minimap must never draw overworld settlement names');
  assert.equal(drawnTexts.includes('晨辉王都'), false, 'Subterranean minimap must never draw capital city names');

  const grandDungeonRes = AtlasModule.buildGrandCartographicAtlasTabHtml({
    domainId: 'subterranean',
    inDungeon: true,
    dungeonId: 'crypt_b2',
    dungeonNameZh: '幽暗灰烬地窟',
    floorIndex: -2,
    playerPos: { x: 0, y: -24, z: 0 },
  });
  assert.equal(grandDungeonRes.domainKey, 'subterranean');
  assert.equal(grandDungeonRes.html.includes('data-map-domain="subterranean"'), true);
  assert.equal(grandDungeonRes.html.includes('data-surface-landmarks="0"'), true);
  assert.equal(grandDungeonRes.html.includes('战争迷雾'), true);
  assert.equal(grandDungeonRes.html.includes('剑湾四国总览'), false);

  const standaloneGrandRes = buildResolvedDomainGrandMapHtml(subInitial);
  assert.equal(standaloneGrandRes.html.includes('data-map-domain="subterranean"'), true);

  // Reveal another room on floor -2 and serialize/hydrate fog state
  const fogModel = subInitial.fogModel;
  fogModel.revealAtPosition(-2, 28, 0, 12);
  const snapshot = fogModel.serialize();
  const restoredFog = SubterraneanFogMapModel.hydrate(snapshot);
  const resolver2 = new MapDomainResolver({
    fogModelsByDungeon: new Map([['crypt_b2', restoredFog]]),
  });
  const subAfterMove = resolver2.resolve({
    domainId: 'subterranean',
    inDungeon: true,
    dungeonId: 'crypt_b2',
    floorIndex: -2,
    playerPos: { x: 28, y: -24, z: 0 },
  });
  assert.ok(
    subAfterMove.fogState.visibleRoomCount >= 2,
    `Expected progressive room reveal after moving into northern hall, got ${subAfterMove.fogState.visibleRoomCount}`
  );
});

test('T(04-07).3 PortraitProvider guarantees 0 cold-start pre-renders, deterministic keys, O(1) LRU hits, and surgical dye/headwear invalidation', () => {
  const provider = new PortraitProvider({ maxEntries: 4 });
  assert.equal(provider.getStats().coldStartPreRenders, 0);
  assert.equal(provider.getStats().renders, 0);
  assert.equal(provider.getStats().cacheSize, 0);

  const heroA = {
    id: 'party_hero_1',
    name: '艾尔文',
    raceId: 'elf',
    subraceId: 'high_elf',
    classId: 'wizard',
    appearanceMorph: {
      skinToneId: 'skin_02_ivory_peach',
      hairStyleId: 'hair_04',
      hairColorId: 'hair_col_08_moon_silver',
      bodyBuildId: 'slender',
      heightScale: 1.04,
    },
    equipped: {
      headwear_hat: 'hat_starleaf_circlet',
      upper_outfit: { garmentId: 'robe_archmage', primaryDyeId: 'dye_royal_indigo', accentDyeId: 'dye_sun_gold' },
    },
  };

  const heroB = {
    id: 'party_hero_2',
    name: '森西',
    raceId: 'hearth_dwarf_gourmet_smith',
    classId: 'fighter',
    equipped: {
      headwear_hat: 'helm_horned_iron',
      upper_outfit: 'armor_chain_hauberk',
    },
  };

  const resA1 = provider.get(heroA, 'md');
  assert.equal(provider.getStats().renders, 1);
  assert.equal(resA1.sizePx, 64);
  assert.ok(resA1.dataUrl.startsWith('data:image/svg+xml;utf8,'));
  assert.equal(validateTextHygiene(resA1.svg).ok, true);

  // Repeat lookup hits LRU cache without re-rendering
  const resA2 = provider.get(heroA, 'md');
  assert.equal(resA2.cacheKey, resA1.cacheKey);
  assert.equal(resA2.svg, resA1.svg);
  assert.equal(provider.getStats().renders, 1);
  assert.equal(provider.getStats().hits, 1);

  // Render heroB
  const resB1 = provider.get(heroB, 'md');
  assert.equal(provider.getStats().renders, 2);
  assert.equal(provider.hasKey(resB1.cacheKey), true);

  // Change heroA's headwear & dye -> surgically invalidates heroA's old portrait while keeping heroB cached
  const heroARestyled = {
    ...heroA,
    equipped: {
      headwear_hat: 'hat_crimson_spire_wizard',
      upper_outfit: { garmentId: 'robe_archmage', primaryDyeId: 'dye_cinnabar_red', accentDyeId: 'dye_obsidian' },
    },
  };
  const resA3 = provider.get(heroARestyled, 'md');
  assert.notEqual(resA3.cacheKey, resA1.cacheKey);
  assert.notEqual(resA3.svg, resA1.svg);
  assert.equal(provider.hasKey(resA1.cacheKey), false, 'Stale pre-dye portrait key for heroA must be invalidated');
  assert.equal(provider.hasKey(resB1.cacheKey), true, 'Unrelated heroB portrait must remain in LRU cache');
  assert.ok(provider.getStats().invalidations >= 1);

  // Bounded LRU capacity enforcement (maxEntries = 4)
  for (let i = 0; i < 6; i += 1) {
    provider.get({ id: `npc_villager_${i}`, seed: `seed_${i}`, raceId: 'human', classId: 'bard' }, 'sm');
  }
  assert.ok(provider.getStats().cacheSize <= 4);
  assert.ok(provider.getStats().evictions >= 2);
});

test('T(04-07).4 VisualScenario 17x5 matrix regression, dynamic water/particle masks, and unmasked UI drift failure detection', () => {
  assert.equal(VISUAL_SCENARIOS_17.length, 17, 'Must define all 17 canonical scenarios (Title + 16 gameplay scenes)');
  assert.equal(CANONICAL_VIEWPORT_MATRIX.length, 5, 'Must cover 1280x800, 1440x900, 1920x1080, DPR=2, and uiScale=1.25');

  // 1. Full 85-entry read-only visual regression pass against scripts/visual/baselines/manifest.json
  const fullReport = runVisualRegression({
    scenes: 'all',
    manifestPath: DEFAULT_BASELINE_MANIFEST_PATH,
  });
  assert.equal(fullReport.ok, true, `Expected 85/85 visual baselines to pass, failures: ${JSON.stringify(fullReport.failures)}`);
  assert.equal(fullReport.totalChecked, 85);
  assert.equal(fullReport.passedCount, 85);
  assert.equal(fullReport.failedCount, 0);
  assert.equal(fullReport.manifestUnmodified, true, 'Regression runner must never mutate manifest.json');

  // 2. Scenario 10 subterranean fog audit & Scenario 16 honest disconnected multiplayer state
  const cap10 = VisualScenario.capture('10_subterranean_dungeon_fog_map', '1440x900');
  assert.equal(cap10.domainAudit.domainKey, 'subterranean');
  assert.equal(cap10.domainAudit.surfaceLandmarkCount, 0);
  assert.equal(cap10.domainAudit.fogEnabled, true);
  assert.equal(cap10.outOfBoundsWidgets.length, 0);

  const cap16 = VisualScenario.capture('16_multiplayer_lobby_honest_state', '1280x800@scale1.25');
  assert.equal(cap16.connectionState, 'DISCONNECTED');
  assert.equal(cap16.outOfBoundsWidgets.length, 0);

  // Verify valid PNG encoding
  const pngBuf = encodeRgbaToPngBuffer(cap10.rgba, cap10.rasterWidth, cap10.rasterHeight);
  assert.equal(pngBuf[0], 0x89);
  assert.equal(pngBuf.toString('ascii', 1, 4), 'PNG');
  assert.equal(pngBuf.readUInt32BE(16), 1440);
  assert.equal(pngBuf.readUInt32BE(20), 900);

  // 3. Dynamic water/particle mask test: changing dynamicPhaseSeed alters water pixels inside mask
  //    without triggering a false-positive failure outside the mask.
  const baseGorge = VisualScenario.capture('02_gorge_overworld_hud', '1280x800');
  const animGorge = VisualScenario.capture('02_gorge_overworld_hud', '1280x800', {
    dynamicPhaseSeed: 'water_ripple_frame_042',
  });
  const maskedCmp = compareMaskedFrames(baseGorge, animGorge);
  assert.equal(maskedCmp.ok, true, 'Dynamic water ripple inside mask must not cause false-positive failure');
  assert.ok(maskedCmp.maskedDynamicDiffPixels > 0, 'Water shimmer inside dynamic mask should produce masked pixel deltas');
  assert.equal(maskedCmp.unmaskedDiffPixels, 0, 'Zero unmasked HUD/scene pixels may differ under dynamic water animation');
  assert.equal(baseGorge.unmaskedPixelSha256, animGorge.unmaskedPixelSha256);
  assert.notEqual(baseGorge.fullPixelSha256, animGorge.fullPixelSha256);

  // 4. Negative regression test: 6px unmasked HUD widget shift MUST be caught and reported
  const shiftedHudGorge = VisualScenario.capture('02_gorge_overworld_hud', '1280x800', {
    uiShiftPx: { widgetId: 'hud_explore_quickbar', dx: 6, dy: 0 },
  });
  const driftCmp = compareMaskedFrames(baseGorge, shiftedHudGorge);
  assert.equal(driftCmp.ok, false, 'Unmasked HUD shift must fail visual regression');
  assert.equal(driftCmp.errorCode, 'UNMASKED_PIXEL_REGRESSION');
  assert.ok(driftCmp.unmaskedDiffPixels > 0);
  assert.equal(driftCmp.layoutDiffs.length, 1);
  assert.equal(driftCmp.layoutDiffs[0].widgetId, 'hud_explore_quickbar');
  assert.equal(driftCmp.requiresHumanReview, true);
  assert.notEqual(
    driftCmp.beforeAfterReport.beforeUnmaskedHash,
    driftCmp.beforeAfterReport.afterUnmaskedHash
  );
});

test('T(04-07).5 Backward compatibility of CartographicAtlasAndPortraits exports & V19 text/CSS hygiene', () => {
  const requiredExports = [
    'svgCornerFiligree',
    'classifySpellSchoolTheme',
    'CANONICAL_FOUR_KINGDOMS',
    'PROSPERITY_BADGE_META',
    'translateProsperityTokensZh',
    'extractConciseAtlasLabelZh',
    'buildGrandCartographicAtlasTabHtml',
    'auditAtlasMultiResolutionZeroOverlap',
    'resolvePortraitSpec',
    'getPortraitDataUrl',
    'getUnitPortraitDataUrl',
    'getCharacterPortraitSvg',
    'renderPortraitImgHtml',
    'LiveWorldMinimapWidget',
    'renderLiveMinimapCanvas',
    'createLiveWorldMinimapWidget',
    'computeCreatorPreviewSheet',
    'MapDomainResolver',
    'SubterraneanFogMapModel',
    'PortraitProvider',
    'resolveSafeMinimapIntervalMs',
  ];

  for (const name of requiredExports) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(AtlasModule, name) && AtlasModule[name] !== undefined,
      `Missing required export "${name}" on CartographicAtlasAndPortraits.js`
    );
  }

  const wpFiles = [
    'src/ui/CartographicAtlasAndPortraits.js',
    'src/ui/maps/SubterraneanFogMapModel.js',
    'src/ui/maps/PortraitProvider.js',
    'src/ui/maps/MapDomainResolver.js',
    'src/ui/maps/index.js',
    'scripts/visual/scenarios.mjs',
    'scripts/visual/VisualScenario.mjs',
    'scripts/visual/compare-masked.mjs',
    'scripts/visual/run-visual-regression.mjs',
    'scripts/visual/baselines/manifest.json',
    'tests/wp/WP-04-07/maps-portraits-visual-qa.test.js',
    'docs/engineering/handoffs/WP-04-07.md',
  ];

  const cssFilterForbiddenRe = new RegExp('bl' + 'ur\\s*\\(', 'i');

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Expected WP-04-07 file to exist: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content);
    assert.equal(
      hygiene.ok,
      true,
      `Text hygiene failed on ${rel}: ${hygiene.errors.join('; ')}`
    );
    assert.equal(
      cssFilterForbiddenRe.test(content),
      false,
      `Forbidden CSS filter pattern detected in ${rel}`
    );
  }
});
