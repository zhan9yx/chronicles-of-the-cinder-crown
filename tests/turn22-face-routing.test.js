/**
 * @file tests/turn22-face-routing.test.js
 * Turn 22 WP-22S (A14): Connect showcase expression preview and third-person
 * `PlayerPerspective` to the shared `createExpressionBinding` state machine.
 *
 * Covers:
 *   1. Static import boundaries, lazy loading, export budgets, schema version 3.
 *   2. Exact 17 paired C7 facial entries enabled (`LIVE_EXPRESSION`), weather stays
 *      disjoint, non-facial replacement systems stay hidden, missing/corrupt/
 *      mismatched/accessor fixtures rejected and hidden.
 *   3. Catalog filtering builds zero visuals and keeps stubs hidden by default.
 *   4. `buildExpressionPreview` builds & disposes all 17 real entries (including
 *      `c7_face_woodland_giant` -> `goliath` without `raceId` conflict), borrowing
 *      packs/channels without disposing them.
 *   5. Reference exemplar: talking, blinking, injured, recovery to neutral, pause/
 *      suspend, reset, and safe post-dispose calls.
 *   6. Rapid selection switching (out-of-order async resolution), WebGL context loss,
 *      viewer dispose, adapter failure, and missing-metadata refusal with zero
 *      cross-talk or GPU leaks (including `AssetMuseumViewer` hydration/render).
 *   7. `PlayerPerspective` strict `worldPorts.avatarExpressions === true` opt-in,
 *      lazy load (0 load when hidden/blocked/dialogue-camera/1P/occluded), borrowed
 *      `packLoader`, raw `u.raceId`/`u.subraceId` (zero silent `human` fallback),
 *      `idle` -> `neutral` + action/dialogue/injury/HP-drop driving & recovery,
 *      first-person no-clipping, `preserveOriginalEyes`, `slotMask` / head occlusion,
 *      no collider mutation, unit replacement, external avatar dispose, headless safety,
 *      and idempotent disposal with zero leaks.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';

import * as PreviewCapMod from '../src/dev/showcase/PreviewCapabilities.js';
import * as ExpressionPreviewMod from '../src/dev/showcase/ExpressionPreview.js';
import * as AssetViewerMod from '../src/dev/assetViewerApp.js';
import * as PlayerPerspectiveMod from '../src/app/PlayerPerspective.js';
import {
  CAPABILITY_FILTER_OPTIONS,
  CAPABILITY_FLAGS,
  PREVIEW_CAPABILITY_SCHEMA_VERSION,
  REPLACEMENT_SYSTEM_INFO,
  capabilitiesFromFlags,
  classifyEntryCapabilities,
  describeHiddenReplacement,
  formatPackDisplayName,
  formatPrimaryCapabilityBadge,
  hasLiveExpressionAdapter,
  hasLiveWeatherAdapter,
  matchesCapabilityFilter,
} from '../src/dev/showcase/PreviewCapabilities.js';
import {
  CATALOG_INDEX_SCHEMA_VERSION,
  decodeCatalogIndex,
  inspectCatalogIndexPayload,
  isCatalogIndexCurrent,
} from '../src/dev/showcase/CatalogIndexClient.js';
import { SHOWCASE_INDEX_SCHEMA_VERSION, encodeCatalogIndex } from '../scripts/build/showcase-index.mjs';
import { buildExpressionPreview } from '../src/dev/showcase/ExpressionPreview.js';
import { supportsWeatherPreview } from '../src/dev/showcase/WeatherPreview.js';
import { AssetMuseumViewer, filterCatalogItems } from '../src/dev/assetViewerApp.js';
import { PlayerPerspective } from '../src/app/PlayerPerspective.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { RENDER_DOMAINS, getObjectRenderDomain } from '../src/engine/hybrid/RenderDomainPolicy.js';
import { pack as REAL_FACE_PACK } from '../src/content/packs/races_classes/race_facial_expressions/index.js';
import { liveExemplar } from '../src/dev/LiveExemplars.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const FACE_PACK_ID = 'pack_c7_race_facial_expressions';

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function flushMicrotasks(turns = 8) {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve();
  }
}

function findFacialRoots(head) {
  return head.children.filter((ch) => getObjectRenderDomain(ch) === RENDER_DOMAINS.FACIAL_EXPRESSION);
}

function snapshotRigNodes(facialRoot) {
  const byName = new Map();
  facialRoot.traverse((node) => {
    if (node.name) byName.set(node.name, node);
  });
  const mouth = byName.get('MouthLips');
  const mouthInner = byName.get('MouthInner');
  const mouthGroup = byName.get('FacialMouth');
  const browL = byName.get('Brow_L');
  const lidUL = byName.get('UpperEyelid_L');
  const scleraL = byName.get('Sclera_L');
  const irisL = byName.get('Iris_L');
  const catchL = byName.get('Catchlight_L');
  return {
    mouthScaleX: mouth.scale.x,
    mouthScaleY: mouth.scale.y,
    mouthRotZ: mouth.rotation.z,
    mouthInnerVisible: mouthInner.visible,
    mouthGroupVisible: mouthGroup ? mouthGroup.visible : true,
    browLY: browL.position.y,
    browLRotZ: browL.rotation.z,
    lidULScaleY: lidUL.scale.y,
    lidULVisible: lidUL.visible,
    scleraLVisible: scleraL.visible,
    irisLVisible: irisL.visible,
    catchLVisible: catchL.visible,
  };
}

function assertFiniteTransforms(root, label) {
  root.traverse((obj) => {
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(Number.isFinite(obj.position[axis]), `${label}: non-finite position.${axis} on ${obj.name}`);
      assert.ok(Number.isFinite(obj.scale[axis]), `${label}: non-finite scale.${axis} on ${obj.name}`);
      assert.ok(Number.isFinite(obj.rotation[axis]), `${label}: non-finite rotation.${axis} on ${obj.name}`);
    }
  });
}

function trackGpuResources(root, counters) {
  const seenGeo = new Set();
  const seenMat = new Set();
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    if (obj.geometry && !seenGeo.has(obj.geometry)) {
      seenGeo.add(obj.geometry);
      counters.geoAllocated += 1;
      obj.geometry.addEventListener('dispose', () => {
        counters.geoDisposed += 1;
      });
    }
    if (obj.material && !seenMat.has(obj.material)) {
      seenMat.add(obj.material);
      counters.matAllocated += 1;
      obj.material.addEventListener('dispose', () => {
        counters.matDisposed += 1;
      });
    }
  });
}

function cloneFaceEntry(entry, mutate) {
  const copy = {
    ...entry,
    facialExpressionMeta: entry.facialExpressionMeta
      ? {
          ...entry.facialExpressionMeta,
          anatomyProfile: entry.facialExpressionMeta.anatomyProfile
            ? {
                ...entry.facialExpressionMeta.anatomyProfile,
                irisPresetsHex: Array.isArray(entry.facialExpressionMeta.anatomyProfile.irisPresetsHex)
                  ? [...entry.facialExpressionMeta.anatomyProfile.irisPresetsHex]
                  : entry.facialExpressionMeta.anatomyProfile.irisPresetsHex,
                browArchetype: entry.facialExpressionMeta.anatomyProfile.browArchetype
                  ? { ...entry.facialExpressionMeta.anatomyProfile.browArchetype }
                  : entry.facialExpressionMeta.anatomyProfile.browArchetype,
                muzzleAndJawOffset: entry.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset
                  ? { ...entry.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset }
                  : entry.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset,
                earAndHornOffsets: entry.facialExpressionMeta.anatomyProfile.earAndHornOffsets
                  ? { ...entry.facialExpressionMeta.anatomyProfile.earAndHornOffsets }
                  : entry.facialExpressionMeta.anatomyProfile.earAndHornOffsets,
                blinkCadence: entry.facialExpressionMeta.anatomyProfile.blinkCadence
                  ? { ...entry.facialExpressionMeta.anatomyProfile.blinkCadence }
                  : entry.facialExpressionMeta.anatomyProfile.blinkCadence,
              }
            : entry.facialExpressionMeta.anatomyProfile,
          emotions: entry.facialExpressionMeta.emotions
            ? Object.fromEntries(
                Object.entries(entry.facialExpressionMeta.emotions).map(([k, v]) => [k, v ? { ...v } : v])
              )
            : entry.facialExpressionMeta.emotions,
        }
      : entry.facialExpressionMeta,
  };
  if (mutate) mutate(copy);
  return copy;
}

function makeBorrowedPackSpy(basePack = REAL_FACE_PACK) {
  let disposeCalls = 0;
  const pack = {
    packId: basePack.packId,
    entries: basePack.entries,
    resolveRaceFacialExpression: basePack.resolveRaceFacialExpression,
    dispose() {
      disposeCalls += 1;
    },
  };
  return {
    pack,
    get disposeCalls() {
      return disposeCalls;
    },
  };
}

function makeMockElement(tag) {
  const classes = new Set();
  const attrs = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    parentElement: null,
    parentNode: null,
    children: [],
    style: {},
    dataset: {},
    hidden: false,
    textContent: '',
    innerHTML: '',
    title: '',
    get childElementCount() {
      return el.children.length;
    },
    classList: {
      add(...names) { for (const n of names) classes.add(n); },
      remove(...names) { for (const n of names) classes.delete(n); },
      toggle(name, force) {
        const next = force === undefined ? !classes.has(name) : Boolean(force);
        if (next) classes.add(name);
        else classes.delete(name);
        return next;
      },
      contains(name) { return classes.has(name); },
    },
    appendChild(child) {
      child.parentNode = el;
      child.parentElement = el;
      el.children.push(child);
      return child;
    },
    replaceChildren(...nodes) {
      for (const c of el.children) {
        c.parentNode = null;
        c.parentElement = null;
      }
      el.children = [];
      for (const n of nodes) if (n) el.appendChild(n);
    },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
    removeAttribute(k) { attrs.delete(k); },
    click() { if (typeof el.onclick === 'function') el.onclick(); },
    remove() {
      if (el.parentNode) {
        const idx = el.parentNode.children.indexOf(el);
        if (idx >= 0) el.parentNode.children.splice(idx, 1);
      }
      el.parentNode = null;
      el.parentElement = null;
    },
  };
  return el;
}

function makeFakeViewerDoc() {
  const byId = new Map();
  const statusWrap = makeMockElement('div');
  const statusBanner = makeMockElement('span');
  statusWrap.appendChild(statusBanner);
  byId.set('status-banner', statusBanner);
  byId.set('preview-controls', makeMockElement('div'));
  byId.set('insp-name', makeMockElement('div'));
  byId.set('hidden-entry-banner', makeMockElement('div'));
  byId.set('hidden-entry-text', makeMockElement('span'));
  return {
    createElement(tag) { return makeMockElement(tag); },
    getElementById(id) { return byId.get(id) || null; },
  };
}

function makeHeadlessViewer() {
  const turntableGroup = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.04, 100);
  const sunLight = {
    shadow: {
      camera: { left: 0, right: 0, top: 0, bottom: 0, updateProjectionMatrix() {} },
      bias: 0,
      normalBias: 0,
    },
  };
  return Object.assign(Object.create(AssetMuseumViewer.prototype), {
    loadedPacks: new Map(),
    _packLoadPromises: new Map(),
    _entryById: new Map(),
    _entriesByPackId: new Map(),
    allEntries: [],
    filteredEntries: [],
    packManifestEntries: [],
    _selectionToken: 0,
    _contextLost: false,
    _isHidden: false,
    _hiddenReplacementCount: 0,
    _liveWeatherCount: 0,
    _liveExpressionCount: 0,
    _v2Count: 0,
    _v3Count: 0,
    currentLod: 0,
    wireframe: false,
    lightPresetIdx: 0,
    paused: false,
    autoSpin: false,
    showScaleRef: false,
    showHiddenReplacements: false,
    showTechnicalIds: false,
    activeConverted: null,
    activeBuiltHandle: null,
    turntableGroup,
    camera,
    sunLight,
    target: new THREE.Vector3(),
    distance: 2,
    yaw: 0,
    pitch: 0,
    _tmpBox: new THREE.Box3(),
    _tmpCenter: new THREE.Vector3(),
    requestRender() {},
    _renderInspectorPanel() {},
    _updateRowTierBadge() {},
    _updateV2CoveragePill() {},
    _setStatus() {},
  });
}

function makePerspectiveHarness(opts = {}) {
  const raceId = 'raceId' in opts ? opts.raceId : 'elf';
  const subraceId = opts.subraceId;
  const originId = opts.originId;
  const hp = 'hp' in opts ? opts.hp : 100;
  const maxHp = 'maxHp' in opts ? opts.maxHp : 100;
  const worldPorts = 'worldPorts' in opts ? opts.worldPorts : { avatarExpressions: true };
  const loader = opts.loader;
  const equippedItems = opts.equippedItems ?? [];
  const distance = 'distance' in opts ? opts.distance : 3.2;
  const unit = { id: 'hero_1', hp, maxHp };
  if (raceId !== undefined) unit.raceId = raceId;
  if (subraceId !== undefined) unit.subraceId = subraceId;
  if (originId !== undefined) unit.originId = originId;

  const mesh = new THREE.Group();
  const originalBody = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.6, 0.3), new THREE.MeshBasicMaterial());
  originalBody.name = 'authored_body';
  mesh.add(originalBody);
  const ringMesh = new THREE.Group();
  ringMesh.name = 'selection_ring';
  mesh.add(ringMesh);

  const collider = Object.freeze({ kind: 'capsule', radius: 0.3, height: 1.75 });
  const entity = {
    id: 'hero_1',
    unit,
    mesh,
    ringMesh,
    animState: 'idle',
    collider,
  };

  let revision = 1;
  let slots = {};
  const itemById = new Map();
  for (const [slot, item] of equippedItems) {
    slots[slot] = item.garmentMeta.id;
    itemById.set(item.garmentMeta.id, item);
  }

  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.15, 200);
  const cameraController = {
    currentYaw: 0,
    currentPitch: 0.15,
    minPitch: -1.2,
    maxPitch: 1.2,
    currentDistance: distance,
    currentTarget: new THREE.Vector3(0, 1.0, 0),
    inDialogue: false,
    resolveCameraCollision: () => null,
  };

  const game = {
    worldPorts,
    renderer3d: {
      camera,
      cameraController,
      perspectiveRig: null,
      tacticalCombatCamera: null,
    },
    worldDirector: loader
      ? { packWorldHydrator: { loader } }
      : undefined,
    equipmentService: {
      getRevision: () => revision,
      getEquippedSlots: () => ({ ...slots }),
    },
    hud: {
      state: { mode: 'explore' },
      showRegionBanner() {},
    },
    interactiveDialogueUi: { _isOpen: false },
    worldClock: { getHourOfDayFloat: () => 12 },
  };

  const lookup = (id) => itemById.get(id) || null;
  const perspective = new PlayerPerspective(game, entity, lookup);

  return {
    game,
    entity,
    unit,
    originalBody,
    collider,
    camera,
    cameraController,
    perspective,
    setEquipped(nextPairs) {
      slots = {};
      itemById.clear();
      for (const [slot, item] of nextPairs) {
        slots[slot] = item.garmentMeta.id;
        itemById.set(item.garmentMeta.id, item);
      }
      revision += 1;
    },
    cleanup() {
      perspective.dispose();
      originalBody.geometry.dispose();
      originalBody.material.dispose();
    },
  };
}

let cachedCoat = null;
async function getRealWearableCoat() {
  if (cachedCoat) return cachedCoat;
  const entry = await liveExemplar('exemplar_wearable_avatar');
  const model = entry.buildVisual({ lodLevel: 1 });
  const coat = model.descriptors.find((d) => d.garmentMeta.id === 'harbor_coat');
  cachedCoat = { coat, dispose: () => model.dispose() };
  return cachedCoat;
}

/* ============================================================================
 * 1. Static Boundaries, Export Budget & Schema Version
 * ========================================================================== */

test('WP-22S.1 Static import boundaries, lazy loading, exact export budget, and schema version 3', () => {
  const capSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/PreviewCapabilities.js'), 'utf8');
  const exprSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/showcase/ExpressionPreview.js'), 'utf8');
  const viewerSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/dev/assetViewerApp.js'), 'utf8');
  const ppSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/app/PlayerPerspective.js'), 'utf8');

  // PreviewCapabilities stays pure and zero-Three.js / zero-DOM / zero-avatar / zero-packs
  assert.equal(/(?:from\s+|import\s*\(\s*)['"]three['"]/.test(capSrc), false);
  assert.equal(
    /(?:from\s+|import\s*\(\s*)['"][^'"]*(?:\/world\/|\/app\/|\/engine\/|\/avatar\/|content\/packs)/.test(capSrc),
    false
  );

  // ExpressionPreview stays free of generators, sessions, world/, content/packs, and main.js
  assert.equal(
    /MacroWorldGraph|UnifiedOpenWorldDirector|WorldSession|content\/packs|src\/main\.js/.test(exprSrc),
    false
  );
  assert.equal(/(?:from\s+|import\s*\(\s*)['"][^'"]*\/world\//.test(exprSrc), false);
  assert.match(exprSrc, /from '\.\.\/\.\.\/avatar\/ExpressionBinding\.js'/);
  assert.match(exprSrc, /export async function buildExpressionPreview[\s\S]*?hasLiveExpressionAdapter\s*\(/);

  // assetViewerApp keeps ExpressionPreview strictly lazy and zero static/dynamic world/ imports
  assert.equal(/import\s+[^;]*ExpressionPreview\.js/.test(viewerSrc), false);
  assert.equal(/import\s+[^;]*ExpressionBinding\.js/.test(viewerSrc), false);
  assert.match(viewerSrc, /import\(\s*'\.\/showcase\/ExpressionPreview\.js'\s*\)/);
  const viewerClean = viewerSrc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  assert.equal(/(?:from\s+|import\s*\(\s*)['"][^'"]*\/world\//.test(viewerClean), false);

  // PlayerPerspective consumes shared ExpressionBinding
  assert.match(ppSrc, /from '\.\.\/avatar\/ExpressionBinding\.js'/);

  // Exact named export budgets
  assert.deepEqual(Object.keys(ExpressionPreviewMod).sort(), ['buildExpressionPreview']);
  assert.deepEqual(Object.keys(PlayerPerspectiveMod).sort(), ['PlayerPerspective']);
  assert.deepEqual(Object.keys(AssetViewerMod).sort(), [
    'AUDIT_12_ASSET_IDS',
    'AUDIT_12_BY_ID',
    'AUDIT_12_PRESET',
    'AssetMuseumViewer',
    'CAPABILITY_FILTER_OPTIONS',
    'CRAFT_CATEGORY_BUDGETS',
    'CRAFT_FILTER_OPTIONS',
    'DOMAIN_LABELS_ZH',
    'STUDIO_LIGHT_PRESETS',
    'analyzeVertexColorAO',
    'convertHandleToThreeGroup',
    'countInteractionSocketsAndRooms',
    'detectCraftTelemetry',
    'detectStaticCraftTier',
    'filterCatalogItems',
    'formatPackDisplayName',
    'inferCraftBucket',
    'parseViewerUrlParams',
  ]);
  assert.deepEqual(Object.keys(PreviewCapMod).sort(), [
    'CAPABILITY_FILTER_OPTIONS',
    'CAPABILITY_FLAGS',
    'LIVE_WEATHER_SYSTEMS',
    'PREVIEW_CAPABILITY_SCHEMA_VERSION',
    'REPLACEMENT_SYSTEM_INFO',
    'WEATHER_PARTICLE_SHAPES',
    'WEATHER_RECIPE_FAMILIES',
    'capabilitiesFromFlags',
    'classifyEntryCapabilities',
    'describeHiddenReplacement',
    'formatCapabilityLabels',
    'formatCraftTierLabel',
    'formatPackDisplayName',
    'formatPrimaryCapabilityBadge',
    'hasLiveExpressionAdapter',
    'hasLiveWardrobeAdapter',
    'hasLiveWeatherAdapter',
    'isHiddenReplacement',
    'matchesCapabilityFilter',
  ]);

  // Schema version bumped to 4 (WP-23AL live wardrobe); stale v1/v2/v3 payloads invalidated
  assert.equal(PREVIEW_CAPABILITY_SCHEMA_VERSION, 4);
  assert.equal(SHOWCASE_INDEX_SCHEMA_VERSION, 4);
  assert.equal(CATALOG_INDEX_SCHEMA_VERSION, 4);
  assert.equal(isCatalogIndexCurrent({ v: 1, packs: [], entries: [], systems: [] }), false);
  assert.equal(isCatalogIndexCurrent({ v: 2, packs: [], entries: [], systems: [] }), false);
  assert.equal(isCatalogIndexCurrent({ v: 3, packs: [], entries: [], systems: [] }), false);
  assert.equal(inspectCatalogIndexPayload({ v: 3, packs: [], entries: [], systems: [] }).reason, 'stale_schema');
  assert.equal(REPLACEMENT_SYSTEM_INFO.avatar_expression.liveAdapter, true);
  assert.ok(CAPABILITY_FILTER_OPTIONS.some((o) => o.id === 'expression' && o.mask === CAPABILITY_FLAGS.LIVE_EXPRESSION));
  assert.equal(formatPackDisplayName(FACE_PACK_ID), '种族面部表情');
  assert.equal(/\bv[123]\b/i.test(formatPackDisplayName(FACE_PACK_ID)), false);
});

/* ============================================================================
 * 2. Exact 17 Paired Classification & Missing/Corrupt/Accessor Refusal
 * ========================================================================== */

test('WP-22S.2 All 17 paired C7 facial entries classify as live expression; weather disjoint; bad fixtures hidden & rejected', async () => {
  assert.equal(REAL_FACE_PACK.packId, FACE_PACK_ID);
  assert.equal(REAL_FACE_PACK.entries.length, 17);

  for (const entry of REAL_FACE_PACK.entries) {
    const cap = classifyEntryCapabilities(FACE_PACK_ID, entry, { hasBakedAO: true });
    assert.equal(cap.replacementSystem, 'avatar_expression', entry.id);
    assert.equal(cap.hasLiveExpression, true, `${entry.id} must be live expression`);
    assert.equal(cap.hasLiveWeather, false, `${entry.id} must NOT be live weather`);
    assert.equal(cap.hiddenByDefault, false, `${entry.id} must be visible by default`);
    assert.equal((cap.flags & CAPABILITY_FLAGS.LIVE_EXPRESSION) !== 0, true, entry.id);
    assert.equal((cap.flags & CAPABILITY_FLAGS.HIDDEN_REPLACEMENT) !== 0, false, entry.id);
    assert.equal((cap.flags & CAPABILITY_FLAGS.REPLACED_BY_ENGINE) !== 0, true, entry.id);

    assert.equal(hasLiveExpressionAdapter(entry, 'avatar_expression'), true, entry.id);
    assert.equal(hasLiveExpressionAdapter(entry, 'weather_fx'), false, entry.id);
    assert.equal(hasLiveExpressionAdapter(entry), false, `${entry.id} without packId/system is gated by policy`);
    assert.equal(hasLiveWeatherAdapter(entry, 'avatar_expression'), false, entry.id);
    assert.equal(supportsWeatherPreview(entry, FACE_PACK_ID), false, entry.id);

    const decoded = capabilitiesFromFlags(cap.flags, cap.replacementSystem);
    assert.equal(decoded.hasLiveExpression, true, entry.id);
    assert.equal(decoded.hasLiveWeather, false, entry.id);
    assert.equal(decoded.hiddenByDefault, false, entry.id);
    assert.ok(decoded.list.includes('expression'), entry.id);
    assert.equal(decoded.list.includes('weather'), false, entry.id);

    const row = { capabilityFlags: cap.flags, replacementSystem: cap.replacementSystem, hiddenByDefault: cap.hiddenByDefault };
    assert.equal(matchesCapabilityFilter(row, 'expression'), true, entry.id);
    assert.equal(matchesCapabilityFilter(row, 'weather'), false, entry.id);
    assert.equal(matchesCapabilityFilter(row, 'static'), false, entry.id);
    assert.equal(formatPrimaryCapabilityBadge(row).label, '角色表情', entry.id);
  }

  // Remaining 5 hidden replacement systems stay hidden with liveAdapter=false
  const otherSystems = [
    ['pack_c2_quests_factions_contracts', { id: 'q_story_1', category: 'narrative' }, 'story_data'],
    ['pack_c1_settlement_layouts_landmarks', { id: 'c1_settle_polity_a', baseClass: 'PolityNationArchetype' }, 'polity_ui'],
    ['pack_c1_settlement_layouts_landmarks', { id: 'c1_settle_planner_a', category: 'prop' }, 'layout'],
    ['pack_c7_legacy_wardrobe_zone_meta', { id: 'c7_wzone_atlas_a', category: 'garment' }, 'wardrobe_ui'],
    ['pack_c2_maritime_vessels_islands', { id: 'c2_sea_encounter_humpback_whale_spout_pod', category: 'vessel' }, 'marine_encounter'],
  ];
  for (const [packId, entry, expectedSystem] of otherSystems) {
    const cap = classifyEntryCapabilities(packId, entry);
    assert.equal(cap.replacementSystem, expectedSystem);
    assert.equal(cap.hasLiveExpression, false);
    assert.equal(cap.hasLiveWeather, false);
    assert.equal(cap.hiddenByDefault, true);
    assert.ok(describeHiddenReplacement(cap));
  }

  // Wrong packId rejected even when system or full metadata is supplied
  const elf = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_elf');
  const dragon = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_dragonborn');
  assert.equal(
    hasLiveExpressionAdapter({ ...elf, packId: 'pack_c1_flora_instanced_botany' }, 'avatar_expression'),
    false
  );
  assert.equal(
    hasLiveExpressionAdapter({ ...elf, packId: 'pack_c1_flora_instanced_botany' }),
    false
  );

  // Bad / missing / corrupt / mismatched / accessor fixtures
  const badFixtures = [
    ['null', null],
    ['missing_meta', cloneFaceEntry(elf, (e) => { delete e.facialExpressionMeta; })],
    ['unknown_entry', cloneFaceEntry(elf, (e) => { e.id = 'c7_face_beastkin_silverwolf'; e.facialExpressionMeta.entryId = 'c7_face_beastkin_silverwolf'; })],
    ['meta_entry_mismatch', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.entryId = 'c7_face_human'; })],
    ['meta_race_mismatch', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.raceKey = 'human'; })],
    ['missing_talk_emotion', cloneFaceEntry(elf, (e) => { delete e.facialExpressionMeta.emotions.talk; })],
    ['non_object_emotion', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.emotions.calm = null; })],
    ['pupil_mismatch', cloneFaceEntry(dragon, (e) => { e.facialExpressionMeta.anatomyProfile.pupilShape = 'round_voxel'; })],
    ['snout_mismatch', cloneFaceEntry(dragon, (e) => { e.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset.muzzleForwardM = 0; })],
    ['tusk_mismatch', cloneFaceEntry(dragon, (e) => { e.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset.tuskProtrusionM = 0; })],
    ['beard_mismatch', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.anatomyProfile.muzzleAndJawOffset.beardMaskCoverage = 0.8; })],
    ['ears_mismatch', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.anatomyProfile.earAndHornOffsets.hasMovableEars = false; })],
    ['bad_brow_width', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.anatomyProfile.browArchetype.browWidthM = 0; })],
    ['negative_jitter', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.anatomyProfile.blinkCadence.jitterSec = -0.1; })],
    ['empty_iris', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.anatomyProfile.irisPresetsHex = []; })],
    ['nan_sclera', cloneFaceEntry(elf, (e) => { e.facialExpressionMeta.anatomyProfile.scleraHex = Number.NaN; })],
  ];

  // Sparse irisPresetsHex and getter trap on facialExpressionMeta (must never fire)
  const sparseEntry = cloneFaceEntry(elf, (e) => {
    const arr = new Array(2);
    arr[0] = 0x336699;
    e.facialExpressionMeta.anatomyProfile.irisPresetsHex = arr;
  });
  badFixtures.push(['sparse_iris', sparseEntry]);

  let getterFired = 0;
  const trappedEntry = { id: 'c7_face_elf', category: 'creature' };
  Object.defineProperty(trappedEntry, 'facialExpressionMeta', {
    enumerable: true,
    get() {
      getterFired += 1;
      return elf.facialExpressionMeta;
    },
  });
  badFixtures.push(['accessor_meta', trappedEntry]);

  let loadPackCalls = 0;
  const spyLoader = {
    async loadPack() {
      loadPackCalls += 1;
      return REAL_FACE_PACK;
    },
  };

  for (const [label, bad] of badFixtures) {
    assert.equal(hasLiveExpressionAdapter(bad, 'avatar_expression'), false, `${label}: adapter must be false`);
    if (bad && typeof bad === 'object') {
      const cap = classifyEntryCapabilities(FACE_PACK_ID, bad);
      assert.equal(cap.hasLiveExpression, false, `${label}: hasLiveExpression`);
      assert.equal(cap.hiddenByDefault, true, `${label}: hiddenByDefault`);
    }
    await assert.rejects(
      buildExpressionPreview(bad, { packId: FACE_PACK_ID, packLoader: spyLoader }),
      (err) => err?.reason === 'unsupported_expression_preview',
      `${label}: buildExpressionPreview must reject`
    );
  }
  assert.equal(getterFired, 0, 'accessor getter on facialExpressionMeta must never execute');
  assert.equal(loadPackCalls, 0, 'rejected entries must never call packLoader.loadPack');
});

/* ============================================================================
 * 3. Catalog Index Encoding & Zero-Build Filtering
 * ========================================================================== */

test('WP-22S.3 Catalog index & filterCatalogItems expose 17 expressions, hide broken stubs, and build zero visuals', () => {
  let buildCalls = 0;
  let createCalls = 0;
  const instrumentedEntries = REAL_FACE_PACK.entries.map((e) => ({
    ...e,
    tier: 2,
    hasBakedAO: true,
    hasBuildVisual: true,
    buildVisual() {
      buildCalls += 1;
      return {};
    },
    createInstance() {
      createCalls += 1;
      return {};
    },
  }));
  instrumentedEntries.push({
    id: 'c7_face_missing_meta_stub',
    name: '缺失元数据占位',
    category: 'creature',
    tier: 0,
    hasBakedAO: false,
    hasBuildVisual: false,
    tags: [],
  });

  const encoded = encodeCatalogIndex([
    { packId: FACE_PACK_ID, domain: 'races_classes', entries: instrumentedEntries },
  ]);
  assert.equal(encoded.stats.liveWeatherCount, 0);
  assert.equal(encoded.stats.hiddenReplacementCount, 1);
  assert.equal(encoded.stats.visibleEntryCount, 17);

  const decoded = decodeCatalogIndex(encoded.payload, [{ packId: FACE_PACK_ID, domain: 'races_classes' }]);
  assert.ok(decoded);
  assert.equal(decoded.items.length, 18);
  assert.equal(filterCatalogItems(decoded.items).length, 17);
  assert.equal(filterCatalogItems(decoded.items, { capabilityFilter: 'expression' }).length, 17);
  assert.equal(filterCatalogItems(decoded.items, { capabilityFilter: 'weather' }).length, 0);
  assert.equal(filterCatalogItems(decoded.items, { capabilityFilter: 'replacement_stub' }).length, 1);
  assert.equal(filterCatalogItems(decoded.items, { showHiddenReplacements: true }).length, 18);
  assert.equal(buildCalls, 0);
  assert.equal(createCalls, 0);
});

/* ============================================================================
 * 4. All 17 Real Expression Previews Build & Dispose Cleanly
 * ========================================================================== */

test('WP-22S.4 buildExpressionPreview builds all 17 real entries (incl. woodland_giant -> goliath) and disposes cleanly', async () => {
  const borrowed = makeBorrowedPackSpy();
  const sharedChannels = new SpecialMaterialChannels();
  let channelDisposed = false;
  const origChannelDispose = sharedChannels.dispose.bind(sharedChannels);
  sharedChannels.dispose = () => {
    channelDisposed = true;
    origChannelDispose();
  };

  try {
    for (const entry of REAL_FACE_PACK.entries) {
      const built = await buildExpressionPreview(entry, {
        pack: borrowed.pack,
        channels: sharedChannels,
      });
      const { handle } = built;
      assert.equal(handle.assetId, entry.id);
      assert.equal(handle.nativePreview, true);
      const state = handle.expressionBinding.getState();
      assert.equal(state.ready, true, entry.id);
      assert.equal(state.entryId, entry.id, entry.id);
      assert.equal(findFacialRoots(handle.avatar.bones.head).length, 1, entry.id);
      assertFiniteTransforms(handle.group, entry.id);

      if (entry.id === 'c7_face_woodland_giant') {
        assert.equal(handle.avatar.bodyProfile.raceId, 'goliath');
        assert.equal(state.raceKey, 'woodland_giant');
      } else if (entry.id === 'c7_face_drow') {
        assert.equal(handle.avatar.bodyProfile.raceId, 'elf');
        assert.equal(state.raceKey, 'drow');
      } else if (entry.id === 'c7_face_catfolk') {
        assert.equal(handle.avatar.bodyProfile.raceId, 'beastkin_ambercat_scout');
        assert.equal(state.raceKey, 'catfolk');
      }

      const counters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
      trackGpuResources(findFacialRoots(handle.avatar.bones.head)[0], counters);
      assert.ok(counters.geoAllocated >= 1);
      assert.ok(counters.matAllocated >= 1);

      handle.dispose();
      handle.dispose();
      assert.equal(counters.geoDisposed, counters.geoAllocated, `${entry.id}: geo leak`);
      assert.equal(counters.matDisposed, counters.matAllocated, `${entry.id}: mat leak`);
      assert.equal(handle.stage.active, false, entry.id);
    }
    assert.equal(borrowed.disposeCalls, 0, 'borrowed pack must never be disposed');
    assert.equal(channelDisposed, false, 'borrowed channels must never be disposed');
  } finally {
    origChannelDispose();
  }
});

/* ============================================================================
 * 5. Reference Exemplar: Talking, Blinking, Injured, Recovery, Pause & Reset
 * ========================================================================== */

test('WP-22S.5 Reference exemplar: showcase supports talking, blinking, distinct poses, recovery, pause, and reset', async () => {
  const elf = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_elf');
  const { handle } = await buildExpressionPreview(elf, { pack: REAL_FACE_PACK, seed: 99999 });
  const { stage } = handle;
  const facialRoot = findFacialRoots(handle.avatar.bones.head)[0];

  try {
    assert.equal(stage.choices.length, 8);
    const talkChoice = stage.choices.find(([label]) => label === '交谈');
    const hurtChoice = stage.choices.find(([label]) => label === '受伤');
    const calmChoice = stage.choices.find(([label]) => label === '平静');
    const blinkCmd = stage.commands.find(([label]) => label === '眨眼');
    assert.ok(talkChoice && hurtChoice && calmChoice && blinkCmd);

    stage.reset();
    const neutralSnap = snapshotRigNodes(facialRoot);
    assert.equal(stage.inspection.expression, 'neutral');
    assert.equal(stage.active, true);

    // Talking opens and oscillates mouth
    talkChoice[1]();
    for (let i = 0; i < 6; i += 1) stage.advance(0.05);
    const talkA = snapshotRigNodes(facialRoot);
    stage.advance(0.08);
    const talkB = snapshotRigNodes(facialRoot);
    assert.equal(stage.inspection.expression, 'talking');
    assert.ok(
      Math.abs(talkA.mouthScaleY - neutralSnap.mouthScaleY) > 1e-4 ||
        Math.abs(talkB.mouthScaleY - neutralSnap.mouthScaleY) > 1e-4,
      'talking must visibly differ from neutral'
    );
    assert.ok(Math.abs(talkB.mouthScaleY - talkA.mouthScaleY) > 1e-4, 'talking mouth must oscillate');

    // Return to neutral, then trigger blink -> eyelid closes at mid-blink and reopens
    stage.reset();
    const beforeBlink = snapshotRigNodes(facialRoot);
    blinkCmd[1]();
    let maxLidScaleY = beforeBlink.lidULScaleY;
    for (let i = 0; i < 6; i += 1) {
      stage.advance(0.02);
      const s = snapshotRigNodes(facialRoot);
      if (s.lidULScaleY > maxLidScaleY) maxLidScaleY = s.lidULScaleY;
    }
    assert.ok(maxLidScaleY > beforeBlink.lidULScaleY + 1e-3, 'blink must close upper eyelid');
    for (let i = 0; i < 10; i += 1) stage.advance(0.04);
    const afterBlink = snapshotRigNodes(facialRoot);
    assert.ok(afterBlink.lidULScaleY < maxLidScaleY - 1e-3, 'eyelid must reopen after blink');

    // Injured differs from neutral and talking, and recovers cleanly to neutral
    hurtChoice[1]();
    for (let i = 0; i < 8; i += 1) stage.advance(0.05);
    const hurtSnap = snapshotRigNodes(facialRoot);
    assert.ok(Math.abs(hurtSnap.browLRotZ - neutralSnap.browLRotZ) > 0.01);
    assert.ok(Math.abs(hurtSnap.lidULScaleY - talkA.lidULScaleY) > 1e-3);

    calmChoice[1]();
    for (let i = 0; i < 16; i += 1) stage.advance(0.05);
    const recoveredSnap = snapshotRigNodes(facialRoot);
    assert.ok(Math.abs(recoveredSnap.browLRotZ - neutralSnap.browLRotZ) < 0.01);
    assert.ok(Math.abs(recoveredSnap.mouthScaleY - neutralSnap.mouthScaleY) < 0.01);

    // Pause halts advance while allowing immediate static inspection on choice
    talkChoice[1]();
    stage.advance(0.05);
    stage.setSuspended(true);
    assert.equal(stage.active, false);
    const pausedSnap = snapshotRigNodes(facialRoot);
    stage.advance(0.1);
    stage.advance(0.1);
    assert.deepEqual(snapshotRigNodes(facialRoot), pausedSnap);
    hurtChoice[1]();
    assert.ok(Math.abs(snapshotRigNodes(facialRoot).browLRotZ - pausedSnap.browLRotZ) > 0.01);
    stage.setSuspended(false);
    assert.equal(stage.active, true);
  } finally {
    handle.dispose();
  }

  // Post-dispose calls are safe no-ops
  stage.advance(0.05);
  stage.reset();
  assert.equal(stage.setExpression('happy').ok, false);
  assert.equal(stage.triggerBlink().ok, false);
});

/* ============================================================================
 * 6. Rapid Switching, Stale Cancellation, Context Loss & Viewer Integration
 * ========================================================================== */

test('WP-22S.6 Rapid switching drops stale out-of-order facial builds with zero cross-talk or leaks', async () => {
  const human = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_human');
  const dragon = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_dragonborn');

  let currentToken = 0;
  const createdCounters = new Map();
  const makeDeferredLoader = (label) => {
    const def = createDeferred();
    let disposed = 0;
    return {
      def,
      get disposed() { return disposed; },
      loader: {
        getLoaded: () => undefined,
        loadPack: async () => def.promise,
        dispose() { disposed += 1; },
      },
      label,
    };
  };

  const humanLoad = makeDeferredLoader('human');
  const dragonLoad = makeDeferredLoader('dragon');

  const tok1 = ++currentToken;
  const pHuman = buildExpressionPreview(human, {
    packId: FACE_PACK_ID,
    packLoader: humanLoad.loader,
    isStale: () => tok1 !== currentToken,
  });

  const tok2 = ++currentToken;
  const pDragon = buildExpressionPreview(dragon, {
    packId: FACE_PACK_ID,
    packLoader: dragonLoad.loader,
    isStale: () => tok2 !== currentToken,
  });

  // Dragon resolves first (current)
  dragonLoad.def.resolve(REAL_FACE_PACK);
  const builtDragon = await pDragon;
  assert.equal(builtDragon.handle.assetId, 'c7_face_dragonborn');
  assert.equal(builtDragon.handle.expressionBinding.getState().entryId, 'c7_face_dragonborn');

  // Human resolves late (stale) -> rejects with stale_generation and disposes candidate
  humanLoad.def.resolve(REAL_FACE_PACK);
  await assert.rejects(pHuman, (err) => err?.reason === 'stale_generation');
  assert.equal(humanLoad.disposed, 0);
  assert.equal(dragonLoad.disposed, 0);
  builtDragon.handle.dispose();

  // AbortSignal cancellation disposes in-flight preview
  const abortLoad = makeDeferredLoader('abort');
  const ac = new AbortController();
  const pAbort = buildExpressionPreview(human, {
    packId: FACE_PACK_ID,
    packLoader: abortLoad.loader,
    signal: ac.signal,
  });
  await flushMicrotasks(2);
  ac.abort();
  abortLoad.def.resolve(REAL_FACE_PACK);
  await assert.rejects(pAbort, (err) => err?.reason === 'stale_generation');

  // Borrowed adapter failure / rejection does not dispose borrowed adapter and rejects cleanly
  let adapterDisposed = 0;
  const badAdapter = {
    async loadAndApplyRaceFacialExpressions() {
      return { applied: false, reason: 'RACE_NOT_FOUND' };
    },
    dispose() { adapterDisposed += 1; },
  };
  await assert.rejects(
    buildExpressionPreview(human, { packId: FACE_PACK_ID, adapter: badAdapter }),
    (err) => err?.reason === 'race_not_found'
  );
  assert.equal(adapterDisposed, 0);

  // AssetMuseumViewer rapid selection switching across hydrated/unhydrated entries
  const origDoc = globalThis.document;
  globalThis.document = makeFakeViewerDoc();
  const viewer = makeHeadlessViewer();
  try {
    const hydHuman = createDeferred();
    const hydDragon = createDeferred();
    const itemHuman = {
      packId: FACE_PACK_ID,
      domain: 'races_classes',
      craftTier: 'v3_mastercraft',
      entry: { id: 'c7_face_human', name: '人类神态谱' },
      pack: null,
      _hydrated: false,
    };
    const itemDragon = {
      packId: FACE_PACK_ID,
      domain: 'races_classes',
      craftTier: 'v3_mastercraft',
      entry: { id: 'c7_face_dragonborn', name: '龙裔神态谱' },
      pack: null,
      _hydrated: false,
    };
    viewer._ensureItemHydrated = async (item) => {
      if (item === itemHuman) {
        await hydHuman.promise;
        item.entry = human;
      } else {
        await hydDragon.promise;
        item.entry = dragon;
      }
      item.pack = REAL_FACE_PACK;
      item._hydrated = true;
      return item;
    };

    const r1 = viewer._renderEntry(itemHuman);
    const r2 = viewer._renderEntry(itemDragon);
    hydDragon.resolve();
    const ok2 = await r2;
    assert.equal(ok2, true);
    assert.equal(viewer.activeBuiltHandle.assetId, 'c7_face_dragonborn');
    assert.equal(viewer.activeBuiltHandle.expressionBinding.getState().entryId, 'c7_face_dragonborn');
    const dragonCounters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    createdCounters.set('dragon', dragonCounters);
    trackGpuResources(findFacialRoots(viewer.activeBuiltHandle.avatar.bones.head)[0], dragonCounters);

    hydHuman.resolve();
    const ok1 = await r1;
    assert.equal(ok1, false);
    assert.equal(viewer.activeBuiltHandle.assetId, 'c7_face_dragonborn');
    assert.equal(viewer.turntableGroup.children.length, 1);
    assert.equal(findFacialRoots(viewer.activeBuiltHandle.avatar.bones.head).length, 1);
    assert.equal(dragonCounters.geoDisposed, 0);

    // WebGL context loss invalidates an in-flight render
    const hydLost = createDeferred();
    const itemLost = {
      packId: FACE_PACK_ID,
      domain: 'races_classes',
      craftTier: 'v3_mastercraft',
      entry: { id: 'c7_face_elf', name: '精灵神态谱' },
      pack: null,
      _hydrated: false,
    };
    viewer._ensureItemHydrated = async (item) => {
      await hydLost.promise;
      item.entry = REAL_FACE_PACK.entries.find((e) => e.id === 'c7_face_elf');
      item.pack = REAL_FACE_PACK;
      item._hydrated = true;
      return item;
    };
    const rLost = viewer._renderEntry(itemLost);
    viewer.onWebGLContextLost();
    hydLost.resolve();
    assert.equal(await rLost, false);
    viewer._contextLost = false;

    // Missing-metadata facial entry in viewer never enters buildExpressionPreview
    const brokenItem = {
      packId: FACE_PACK_ID,
      domain: 'races_classes',
      craftTier: 'v1_legacy',
      entry: { id: 'c7_face_human', name: '缺元数据', category: 'creature' },
      pack: REAL_FACE_PACK,
      _hydrated: true,
    };
    await viewer._renderHydratedEntry(brokenItem, ++viewer._selectionToken);
    assert.equal(viewer.activeBuiltHandle, null);
    assert.equal(dragonCounters.geoDisposed, dragonCounters.geoAllocated);

    // Dispose viewer frees active visual cleanly
    const itemValid = {
      packId: FACE_PACK_ID,
      domain: 'races_classes',
      craftTier: 'v3_mastercraft',
      entry: dragon,
      pack: REAL_FACE_PACK,
      _hydrated: true,
    };
    await viewer._renderHydratedEntry(itemValid, ++viewer._selectionToken);
    const activeCounters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    trackGpuResources(findFacialRoots(viewer.activeBuiltHandle.avatar.bones.head)[0], activeCounters);
    viewer.dispose();
    assert.equal(activeCounters.geoDisposed, activeCounters.geoAllocated);
    assert.equal(activeCounters.matDisposed, activeCounters.matAllocated);
    assert.equal(viewer.turntableGroup.children.length, 0);
  } finally {
    viewer.dispose();
    if (origDoc === undefined) delete globalThis.document;
    else globalThis.document = origDoc;
  }
});

/* ============================================================================
 * 7. PlayerPerspective: Opt-In, Lazy Load, Strict Race, Signals, 1P & Teardown
 * ========================================================================== */

test('WP-22S.7 PlayerPerspective requires strict worldPorts.avatarExpressions === true and rejects getters/truthy', async () => {
  const { coat } = await getRealWearableCoat();
  let getterHits = 0;
  const getterPorts = {};
  Object.defineProperty(getterPorts, 'avatarExpressions', {
    enumerable: true,
    get() {
      getterHits += 1;
      return true;
    },
  });

  const disabledCases = [
    undefined,
    {},
    { avatarExpressions: false },
    { avatarExpressions: 1 },
    { avatarExpressions: 'true' },
    { avatarExpressions: {} },
    getterPorts,
  ];

  for (const wp of disabledCases) {
    let loadCalls = 0;
    const loader = {
      getLoaded: () => undefined,
      async loadPack() {
        loadCalls += 1;
        return REAL_FACE_PACK;
      },
    };
    const h = makePerspectiveHarness({
      raceId: 'elf',
      worldPorts: wp,
      loader,
      equippedItems: [['upper_outfit', coat]],
    });
    try {
      h.perspective.update(0.016, 0.016, [], false);
      await flushMicrotasks();
      assert.equal(h.perspective.expressionBinding, null);
      assert.equal(loadCalls, 0);
      assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 0);
    } finally {
      h.cleanup();
    }
  }
  assert.equal(getterHits, 0, 'getter on worldPorts.avatarExpressions must not be invoked');
});

test('WP-22S.8 PlayerPerspective lazy-loads only when visible in 3P and borrows already-loaded pack', async () => {
  const { coat } = await getRealWearableCoat();

  // Case A: deferred loadPack (0 loads until visible 3P & unblocked)
  let loadCalls = 0;
  let loaderDisposed = 0;
  const def = createDeferred();
  const loader = {
    getLoaded: () => undefined,
    async loadPack(id) {
      loadCalls += 1;
      assert.equal(id, FACE_PACK_ID);
      return def.promise;
    },
    dispose() { loaderDisposed += 1; },
  };
  const h = makePerspectiveHarness({ raceId: 'elf', loader, equippedItems: [] });
  try {
    assert.equal(loadCalls, 0, 'no eager load in constructor');
    // Hidden (not worn, not 1P)
    h.perspective.update(0.016, 0.016, [], false);
    assert.equal(loadCalls, 0, 'no load while avatar hidden');

    // Equip outfit, but blocked
    h.setEquipped([['upper_outfit', coat]]);
    h.perspective.update(0.016, 0.032, [], true);
    assert.equal(loadCalls, 0, 'no load while blocked');

    // Dialogue camera active
    h.cameraController.inDialogue = true;
    h.perspective.update(0.016, 0.048, [], false);
    assert.equal(loadCalls, 0, 'no load while cameraController.inDialogue');
    h.cameraController.inDialogue = false;

    // First-person toggled
    h.perspective.rig.first = true;
    h.perspective.update(0.016, 0.064, [], false);
    assert.equal(loadCalls, 0, 'no load while in first-person');
    h.perspective.rig.first = false;
    h.perspective.rig.progress = 0;

    // Visible in 3P -> triggers exactly 1 loadPack
    h.perspective.update(0.016, 0.08, [], false);
    h.perspective.update(0.016, 0.096, [], false);
    await flushMicrotasks(2);
    assert.equal(loadCalls, 1, 'exactly one in-flight loadPack');

    def.resolve(REAL_FACE_PACK);
    await flushMicrotasks();
    assert.equal(h.perspective.expressionBinding.getState().ready, true);
    assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 1);
  } finally {
    h.cleanup();
  }
  assert.equal(loaderDisposed, 0, 'borrowed packLoader must never be disposed');

  // Case B: already loaded in packLoader.getLoaded -> 0 loadPack calls
  let cachedLoadCalls = 0;
  const cachedLoader = {
    getLoaded: (id) => (id === FACE_PACK_ID ? REAL_FACE_PACK : undefined),
    async loadPack() {
      cachedLoadCalls += 1;
      return REAL_FACE_PACK;
    },
  };
  const hc = makePerspectiveHarness({
    raceId: 'elf',
    subraceId: 'drow',
    loader: cachedLoader,
    equippedItems: [['upper_outfit', coat]],
  });
  try {
    hc.perspective.update(0.016, 0.016, [], false);
    await flushMicrotasks();
    assert.equal(cachedLoadCalls, 0);
    assert.equal(hc.perspective.expressionBinding.getState().entryId, 'c7_face_drow');
    assert.equal(hc.perspective.expressionBinding.getState().ready, true);
  } finally {
    hc.cleanup();
  }
});

test('WP-22S.9 PlayerPerspective passes raw u.raceId/u.subraceId strictly with zero silent human fallback', async () => {
  const { coat } = await getRealWearableCoat();
  const makeLoader = () => {
    let calls = 0;
    return {
      get calls() { return calls; },
      loader: {
        getLoaded: () => REAL_FACE_PACK,
        async loadPack() { calls += 1; return REAL_FACE_PACK; },
      },
    };
  };

  // Undefined raceId & subraceId (even though PlayableAvatarRig defaults bodyProfile.raceId to 'human')
  const l1 = makeLoader();
  const h1 = makePerspectiveHarness({
    raceId: undefined,
    subraceId: undefined,
    loader: l1.loader,
    equippedItems: [['upper_outfit', coat]],
  });
  try {
    assert.equal(h1.perspective.avatar.bodyProfile.raceId, 'human');
    h1.perspective.update(0.016, 0.016, [], false);
    await flushMicrotasks();
    assert.equal(h1.perspective.expressionBinding, null);
    assert.equal(h1.perspective.expressionDisabledReason, 'missing_race_id');
    assert.equal(findFacialRoots(h1.perspective.avatar.bones.head).length, 0);
    assert.equal(l1.calls, 0);
  } finally {
    h1.cleanup();
  }

  // originId='human' with undefined raceId still does not bind human
  const l2 = makeLoader();
  const h2 = makePerspectiveHarness({
    raceId: undefined,
    originId: 'human',
    loader: l2.loader,
    equippedItems: [['upper_outfit', coat]],
  });
  try {
    h2.perspective.update(0.016, 0.016, [], false);
    await flushMicrotasks();
    assert.equal(h2.perspective.expressionBinding, null);
    assert.equal(findFacialRoots(h2.perspective.avatar.bones.head).length, 0);
  } finally {
    h2.cleanup();
  }

  // Unmapped race (`beastkin_silverwolf_vanguard`) rejected strictly without human fallback
  const l3 = makeLoader();
  const h3 = makePerspectiveHarness({
    raceId: 'beastkin_silverwolf_vanguard',
    loader: l3.loader,
    equippedItems: [['upper_outfit', coat]],
  });
  try {
    h3.perspective.update(0.016, 0.016, [], false);
    await flushMicrotasks();
    assert.equal(h3.perspective.expressionBinding.getState().status, 'rejected');
    assert.equal(h3.perspective.expressionBinding.getState().reason, 'unmapped_race');
    assert.equal(findFacialRoots(h3.perspective.avatar.bones.head).length, 0);
  } finally {
    h3.cleanup();
  }
});

test('WP-22S.10 PlayerPerspective drives expressions from actions/dialogue/injury, suppresses in 1P, preserves eyes, respects slotMask, and cleans up on unit swap/dispose', async () => {
  const { coat } = await getRealWearableCoat();
  const maskedCoat = {
    ...coat,
    garmentMeta: {
      ...coat.garmentMeta,
      id: 'harbor_coat_masked',
      hybridRenderHints: { expressionSlotMask: ['brow', 'eyelid'] },
    },
  };
  const loader = {
    getLoaded: () => REAL_FACE_PACK,
    async loadPack() { return REAL_FACE_PACK; },
  };

  const h = makePerspectiveHarness({
    raceId: 'elf',
    hp: 100,
    maxHp: 100,
    loader,
    equippedItems: [['upper_outfit', coat]],
  });
  const colliderBefore = { ...h.entity.collider };
  const bodyProfileBefore = { ...h.perspective.avatar.bodyProfile };

  try {
    let elapsed = 0;
    const step = (dt = 0.05, timelines = []) => {
      elapsed += dt;
      h.perspective.update(dt, elapsed, timelines, false);
    };

    // Mount in idle -> maps cleanly to 'neutral'
    step(0.016);
    await flushMicrotasks();
    const binding = h.perspective.expressionBinding;
    assert.equal(binding.getState().ready, true);
    assert.equal(binding.getState().expression, 'neutral');
    const facialRoot = findFacialRoots(h.perspective.avatar.bones.head)[0];
    assert.equal(facialRoot.visible, true);

    // preserveOriginalEyes keeps sclera/iris/catchlight hidden so original eyes stay uncovered
    const neutralSnap = snapshotRigNodes(facialRoot);
    assert.equal(neutralSnap.scleraLVisible, false);
    assert.equal(neutralSnap.irisLVisible, false);
    assert.equal(neutralSnap.catchLVisible, false);
    assert.equal(neutralSnap.lidULVisible, false);

    // Action clips -> angry / focused / tired / injured
    h.entity.animState = 'attack';
    for (let i = 0; i < 6; i += 1) step(0.05);
    assert.equal(binding.getState().expression, 'angry');
    const angrySnap = snapshotRigNodes(facialRoot);
    assert.ok(Math.abs(angrySnap.browLRotZ - neutralSnap.browLRotZ) > 0.01);

    h.entity.animState = 'cast';
    step(0.05);
    assert.equal(binding.getState().expression, 'focused');

    h.entity.animState = 'sleep';
    step(0.05);
    assert.equal(binding.getState().expression, 'tired');

    h.entity.animState = 'hit_flinch';
    for (let i = 0; i < 6; i += 1) step(0.05);
    assert.equal(binding.getState().expression, 'injured');

    // Dialogue / speaking -> talking
    h.entity.animState = 'idle';
    h.entity.isSpeaking = true;
    for (let i = 0; i < 6; i += 1) step(0.05);
    assert.equal(binding.getState().expression, 'talking');
    const talkSnap = snapshotRigNodes(facialRoot);
    assert.ok(Math.abs(talkSnap.mouthScaleY - neutralSnap.mouthScaleY) > 1e-4);
    h.entity.isSpeaking = false;

    // Low HP -> injured; heal back -> neutral
    h.entity.unit.hp = 30;
    for (let i = 0; i < 6; i += 1) step(0.05);
    assert.equal(binding.getState().expression, 'injured');
    h.entity.unit.hp = 100;
    for (let i = 0; i < 16; i += 1) step(0.05);
    assert.equal(binding.getState().expression, 'neutral');

    // Small HP drop -> temporary hurt flinch, then recovery
    h.entity.unit.hp = 90;
    step(0.05);
    assert.equal(binding.getState().expression, 'injured');
    for (let i = 0; i < 15; i += 1) step(0.05);
    assert.equal(binding.getState().expression, 'neutral');

    // First-person: hidden immediately on toggle (progress=0) and layers disabled at progress=1
    h.perspective.rig.first = true;
    step(0.016);
    assert.equal(facialRoot.visible, false, 'facial layer hides immediately when toggling to 1P');
    h.perspective.rig.update(0.25);
    step(0.016);
    assert.equal(facialRoot.visible, false);
    facialRoot.traverse((n) => {
      if (!n.isMesh) return;
      assert.equal(n.layers.mask, 0, `${n.name} hidden from main camera in 1P`);
      assert.equal(n.castShadow, false);
      assert.equal(n.receiveShadow, false);
    });
    // Zero shadow proxies created for facial meshes
    let facialProxies = 0;
    h.perspective.avatar.root.traverse((n) => {
      if (n.userData?.isShadowProxy && /Sclera|Iris|Eyelid|Brow|Mouth|Catchlight/.test(n.name)) {
        facialProxies += 1;
      }
    });
    assert.equal(facialProxies, 0);

    // Return to 3P -> restored
    h.perspective.rig.first = false;
    h.perspective.rig.update(0.3);
    step(0.016);
    assert.equal(facialRoot.visible, true);
    facialRoot.traverse((n) => {
      if (n.isMesh) assert.equal(n.layers.mask, 1);
    });

    // slotMask from equipped wearable hides mouth, then restores when swapped back
    h.setEquipped([['upper_outfit', maskedCoat]]);
    step(0.016);
    assert.equal(snapshotRigNodes(facialRoot).mouthGroupVisible, false);
    h.setEquipped([['upper_outfit', coat]]);
    step(0.016);
    assert.equal(snapshotRigNodes(facialRoot).mouthGroupVisible, true);

    // Head occlusion (partitionVisibility.HEAD === false) suppresses facial layer
    h.perspective.mounts.mask.partitionVisibility.HEAD = false;
    step(0.016);
    assert.equal(facialRoot.visible, false);
    h.perspective.mounts.mask.partitionVisibility.HEAD = true;
    step(0.016);
    assert.equal(facialRoot.visible, true);

    // Direct show(false) hides facial layer
    h.perspective.show(false);
    assert.equal(facialRoot.visible, false);
    step(0.016);
    assert.equal(facialRoot.visible, true);

    // Collider and bodyProfile are never modified
    assert.deepEqual(h.entity.collider, colliderBefore);
    assert.deepEqual(h.perspective.avatar.bodyProfile, bodyProfileBefore);

    // Unit replacement (elf -> elf/drow) disposes old binding and mounts new drow face
    const elfCounters = { geoAllocated: 0, geoDisposed: 0, matAllocated: 0, matDisposed: 0 };
    trackGpuResources(facialRoot, elfCounters);
    h.entity.unit = { id: 'hero_1', raceId: 'elf', subraceId: 'drow', hp: 100, maxHp: 100 };
    step(0.016);
    await flushMicrotasks();
    assert.equal(elfCounters.geoDisposed, elfCounters.geoAllocated);
    assert.equal(elfCounters.matDisposed, elfCounters.matAllocated);
    assert.equal(h.perspective.expressionBinding.getState().entryId, 'c7_face_drow');
    assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 1);

    // Unit replacement to mismatched body race (dwarf on elf body) disposes old & rejects cleanly
    h.entity.unit = { id: 'hero_1', raceId: 'dwarf', hp: 100, maxHp: 100 };
    step(0.016);
    await flushMicrotasks();
    assert.equal(h.perspective.expressionBinding.getState().status, 'rejected');
    assert.equal(h.perspective.expressionBinding.getState().reason, 'avatar_race_mismatch');
    assert.equal(findFacialRoots(h.perspective.avatar.bones.head).length, 0);
  } finally {
    h.cleanup();
  }

  // Post-dispose update is a no-op and never recreates binding
  h.entity.unit = { id: 'hero_1', raceId: 'elf', hp: 100, maxHp: 100 };
  h.perspective.update(0.016, 10, [], false);
  assert.equal(h.perspective.expressionBinding, null);

  // Switching to 1P / disposing while async prepare is in flight leaves zero leaks or clipping
  const def = createDeferred();
  const asyncLoader = {
    getLoaded: () => undefined,
    loadPack: async () => def.promise,
  };
  const ha = makePerspectiveHarness({
    raceId: 'human',
    loader: asyncLoader,
    equippedItems: [['upper_outfit', coat]],
  });
  ha.perspective.update(0.016, 0.016, [], false);
  ha.perspective.dispose();
  ha.perspective.dispose();
  def.resolve(REAL_FACE_PACK);
  await flushMicrotasks();
  assert.equal(findFacialRoots(ha.perspective.avatar.bones.head).length, 0);
  ha.originalBody.geometry.dispose();
  ha.originalBody.material.dispose();

  // Switch to 1P while async prepare is in flight -> mounts hidden with mask 0
  const def1p = createDeferred();
  const loader1p = {
    getLoaded: () => undefined,
    loadPack: async () => def1p.promise,
  };
  const h1p = makePerspectiveHarness({
    raceId: 'human',
    loader: loader1p,
    equippedItems: [['upper_outfit', coat]],
  });
  try {
    h1p.perspective.update(0.016, 0.016, [], false);
    const inFlight1p = h1p.perspective.expressionBinding.prepare();
    h1p.perspective.rig.first = true;
    h1p.perspective.rig.update(0.25);
    h1p.perspective.update(0.016, 0.032, [], false);
    def1p.resolve(REAL_FACE_PACK);
    const res1p = await inFlight1p;
    assert.equal(res1p.ok, true, `unexpected 1P prepare result: ${JSON.stringify(res1p)}`);
    const roots = findFacialRoots(h1p.perspective.avatar.bones.head);
    assert.equal(roots.length, 1);
    assert.equal(roots[0].visible, false);
    roots[0].traverse((n) => {
      if (n.isMesh) assert.equal(n.layers.mask, 0);
    });
  } finally {
    h1p.cleanup();
  }
});

test.after(() => {
  if (cachedCoat) {
    cachedCoat.dispose();
    cachedCoat = null;
  }
});
