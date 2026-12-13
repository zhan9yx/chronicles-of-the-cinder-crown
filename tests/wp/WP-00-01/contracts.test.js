/**
 * @file tests/wp/WP-00-01/contracts.test.js
 * WP-00-01 Shared Contracts & Interface Freeze verification suite.
 * Run with: node --test tests/wp/WP-00-01/contracts.test.js
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  CANONICAL_UNITS,
  CANONICAL_COORDINATES,
  ASSET_BUDGETS,
  POLYMORPHIC_BASE_CLASSES,
  validateContractVersion,
  validateUnits,
  validateCoordinates,
  validateTextHygiene,
  validateNoSmoothPrimitives,
  validateSaveEnvelope,
  validateCommandResult,
  validateWorldSession,
  validateAssetEntryDescriptor,
  validateAssetPackDescriptor,
  validateContractLock,
} from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const CONTRACTS_DIR = path.join(REPO_ROOT, 'src/contracts');
const LOCK_PATH = path.join(CONTRACTS_DIR, 'contract-lock.json');
const POLY_BASE_PATH = path.join(REPO_ROOT, 'src/registry/PolymorphicBaseClasses.js');

const REQUIRED_CONTRACT_FILES = Object.freeze({
  'Lifecycle.d.ts': ['GameLifecycle', 'WorldSession', 'LifecycleState'],
  'Commands.d.ts': ['GameCommand', 'CommandResult', 'CommandBus'],
  'Events.d.ts': ['DomainEvent', 'EventBus'],
  'Features.d.ts': ['GameFeature', 'FeatureContext', 'FeatureTier', 'FeatureState'],
  'Input.d.ts': ['GameAction', 'InputContext', 'InputContextPriority'],
  'Time.d.ts': ['WorldClockState', 'TimeInterval', 'PauseReason'],
  'Save.d.ts': ['SaveEnvelope', 'SaveResult', 'SaveSlotSummary', 'V19FidelityMarkers'],
  'Spatial.d.ts': ['SurfaceSpan', 'SupportHit', 'Collider', 'AabbBounds', 'ObbBounds', 'RayHit'],
  'Character.d.ts': ['CharacterRecord', 'BodyProfile', 'AppearanceMorph'],
  'Rig.d.ts': ['RigDefinition', 'AttachmentProfile', 'SocketTransform'],
  'Interaction.d.ts': ['InteractionSocket', 'ActionRequest', 'SocketReservation'],
  'Combat.d.ts': ['CombatMoveResult', 'CombatActionResult'],
  'Economy.d.ts': ['TransactionResult', 'ProductionResult', 'LedgerEntry'],
  'UI.d.ts': ['ModalSpec', 'DisplayItem', 'ViewBinding', 'IconRef'],
  'Assets.d.ts': ['IconManifest', 'ResourceHandle', 'ResourceScope'],
  'Multiplayer.d.ts': ['NetworkRuntime', 'ConnectionState', 'PeerSyncFrame'],
  'Performance.d.ts': ['FrameSample', 'BudgetProfile', 'BenchmarkMeta'],
  'AssetPackContract.d.ts': [
    'LazyAssetPack',
    'AssetEntryDescriptor',
    'VoxelBuildBudget',
    'GarmentAssetMeta',
    'FurnishingAssetMeta',
    'BuildingAssetMeta',
    'CreatureAssetMeta',
    'IconRecipe',
  ],
});

/* ============================================================================
 * Valid Fixture Factories
 * ========================================================================== */

function makeValidBodyProfile() {
  return {
    raceId: 'human',
    stature: 1.76,
    shoulderWidth: 0.44,
    chestDepth: 0.24,
    waistWidth: 0.31,
    hipWidth: 0.35,
    armLength: 0.64,
    legLength: 0.86,
    headScale: 1.0,
    footPlaneY: 0,
  };
}

function makeValidAppearanceMorph() {
  return {
    faceShapeId: 'face_01_noble_oval',
    hairstyleId: 'hair_03_wayfarer_wave',
    hairColorId: 'hair_color_ash_brown',
    eyeStyleId: 'eye_02_amber_sharp',
    facialMarkId: 'mark_none',
    skinToneId: 'skin_03_warm_olive',
    bodyBuildId: 'balanced',
    heightScale: 1.02,
    morphHash: 'a94f2c10e8b73d01',
  };
}

function makeValidCharacterRecord() {
  return {
    id: 'hero_01',
    name: 'Alwin\u00b7Cinder',
    level: 1,
    raceId: 'human',
    classId: 'fighter',
    originId: 'origin_border_hunter',
    abilities: { STR: 15, DEX: 14, CON: 13, INT: 10, WIS: 12, CHA: 8 },
    bodyProfile: makeValidBodyProfile(),
    appearanceMorph: makeValidAppearanceMorph(),
    spawnWorldPos: { x: 0, y: 6.25, z: 5 },
    goldGp: 180,
    inventory: [{ id: 'item_iron_longsword', quantity: 1 }],
  };
}

function makeValidWorldClockState() {
  return {
    schemaVersion: 1,
    totalGameSeconds: 28800,
    fractionalSecond: 0.25,
    epochDay: 0,
    calendarId: 'cinder_imperial',
    baseRate: 60,
    lastEventSequence: 12,
  };
}

function makeValidSaveEnvelope() {
  return {
    contractVersion: 1,
    schemaVersion: 20,
    gameVersion: '1.0.0-v20',
    campaignId: 'camp_cinder_7042',
    slotId: 'slot_1',
    revision: 4,
    savedAtUtc: '2026-12-13T17:10:00.000Z',
    units: {
      length: 'meter',
      time: 'second',
      angle: 'radian',
      currency: 'gp',
      currencyMinorUnit: 'cp',
      currencyMinorPerMajor: 100,
    },
    world: {
      seed: 'CINDER-7042-GORGE',
      generatorVersion: 2,
      regionId: 'anchor_mill_gorge',
      worldDeltas: { openedChests: ['chest_mill_01'] },
    },
    character: makeValidCharacterRecord(),
    party: [],
    clock: makeValidWorldClockState(),
    systems: {
      combat: { activeEncounterId: null },
      quests: { activeIds: ['quest_cinder_gate'], completedIds: [] },
      inventory: { capacityKg: 80 },
      wardrobe: { unlockedGarmentIds: ['garment_traveler_coat'] },
      maritime: null,
      leasedPremises: null,
      economy: { ledgerRevision: 4 },
      companions: { adoptedPets: [] },
    },
    rngState: { algo: 'mulberry32', state: 19042026 },
    v19Fidelity: {
      legacySourceVersion: 19,
      migratedFromLegacy: true,
      v19DomainsPreserved: {
        characterFaceMorphAndOrigin: true,
        wardrobeFashionAndDyes: true,
        leasedPremisesAndStaff: true,
        companionPetsState: true,
        maritimeSeafaringState: true,
        hiddenNpcAffinityCipherBlob: true,
        productionAndEcologyState: true,
        multiplayerSessionPrefs: true,
      },
      forbiddenAffinityNumbersScrubbed: true,
      migrationConflicts: [],
    },
    extensions: {},
    checksum: '9a8b7c6d',
    crc32Signature: '1f2e3d4c',
  };
}

function makeValidCommandResultSuccess() {
  return {
    contractVersion: 1,
    commandId: 'cmd_buy_meal_001',
    ok: true,
    committedRevision: 14,
    events: [
      {
        eventId: 'evt_ledger_014',
        type: 'economy.debited',
        category: 'economy',
        sessionId: 'sess_001',
        sequence: 14,
        revision: 14,
        timestampMs: 1765645800000,
        causedByCommandId: 'cmd_buy_meal_001',
        payload: { actorId: 'hero_01', deltaGp: -12, balanceAfterGp: 168 },
      },
    ],
  };
}

function makeValidWorldSession() {
  const abortController = new AbortController();
  return {
    contractVersion: 1,
    id: 'sess_cinder_001',
    campaignId: 'camp_cinder_7042',
    state: 'ACTIVE',
    units: { ...CANONICAL_UNITS },
    coordinates: { ...CANONICAL_COORDINATES },
    abortController,
    resources: {
      retain() {},
      release() {},
      onDispose() { return () => {}; },
      dispose() {},
    },
    world: {
      querySupport() { return null; },
      dispose() {},
    },
    clock: {
      getState() { return makeValidWorldClockState(); },
      acquirePause() { return { tokenId: 'p1', release() {} }; },
      dispose() {},
    },
    actors: {
      dispose() {},
    },
    network: null,
    assertReleased() {},
    async dispose() {},
  };
}

function makeValidGarmentEntry() {
  const iconRecipe = {
    recipeId: 'recipe_wardrobe_sunspire_coat_01',
    assetId: 'wardrobe_sunspire_coat_01',
    track: 'atlas',
    projection: 'orthographic',
    geometryId: 'geom_sunspire_coat_01',
    azimuthDeg: 45,
    elevationDeg: 35.264,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.8,
    safePaddingRatio: 0.1,
    tintChannels: ['primary', 'secondary', 'fixed'],
    primaryMaterialIds: ['cloth_wool_primary'],
    secondaryMaterialIds: ['cloth_trim_accent'],
    fixedMaterialIds: ['metal_brass_buckle'],
    canonicalBodyProfile: 'human_balanced_v1',
  };
  return {
    id: 'wardrobe_sunspire_coat_01',
    name: '晨辉旅行外套',
    nameEn: 'Sunspire Traveler Coat',
    lore: '王都裁缝以粗纺羊毛缝制的防风长外套。',
    category: 'garment',
    domain: 'wardrobe',
    baseClass: 'RaceAndSubraceBase',
    tags: ['sunspire', 'outerwear', 'wool'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.32, y: 0, z: -0.22 },
      max: { x: 0.32, y: 1.48, z: 0.22 },
    },
    colliders: [
      {
        id: 'col_coat_bounds',
        kind: 'aabb',
        layerMask: 0,
        isTrigger: true,
        ownerId: 'wardrobe_sunspire_coat_01',
        floorId: 0,
        revision: 1,
        bounds: {
          min: { x: -0.32, y: 0, z: -0.22 },
          max: { x: 0.32, y: 1.48, z: 0.22 },
        },
      },
    ],
    budget: {
      category: 'garment',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 84,
      declaredPrimitives: 62,
      maxVertices: 4200,
      declaredVertices: 2840,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_cloth_matte', 'voxel_brass_metal'],
      instanced: false,
      voxelSizeMeters: 0.03,
      usesSmoothPrimitives: false,
      geometryPrimitives: ['MicroVoxelVolume', 'GreedyQuadMesh'],
    },
    iconRecipe,
    garmentMeta: {
      slot: 'upper_outfit',
      shellLayer: 2,
      shellOffsetMeters: 0.024,
      bodyMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
      requiredBones: ['spine', 'chest', 'upperArm.L', 'upperArm.R'],
      clearanceByRegion: { CHEST: 0.024, BACK: 0.026 },
      incompatibleTags: ['heavy_plate_cuirass'],
      dyeChannels: { primary: true, secondary: true, hardwareFixed: true },
      defaultPrimaryDyeId: 'dye_lapis_royal_blue',
      defaultSecondaryDyeId: 'dye_turmeric_dark_gold',
      collectionId: 'sunspire_royal_court',
      acquisitionChannels: ['silk_boutique_tailor', 'homestead_tailoring_bench'],
      iconRecipe,
    },
  };
}

function makeValidFurnishingEntry() {
  const iconRecipe = {
    recipeId: 'recipe_furn_oak_dining_table_01',
    assetId: 'furn_oak_dining_table_01',
    track: 'atlas',
    projection: 'orthographic',
    geometryId: 'geom_oak_dining_table_01',
    bakeResolutionPx: 256,
    outputSizePx: 128,
  };
  const socket = {
    id: 'sock_seat_north',
    entityId: 'furn_oak_dining_table_01',
    floorId: 0,
    actionId: 'sit_and_dine',
    approachLocal: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1.0, 1],
    contactLocal: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0.46, 0.65, 1],
    exitLocal: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1.15, 1],
    actorAnchor: 'pelvis',
    approachRadius: 0.6,
    facingTolerance: 0.087,
    alignDuration: 0.25,
    occupancy: 'free',
    revision: 1,
  };
  const collider = {
    id: 'col_oak_table_body',
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId: 'furn_oak_dining_table_01',
    floorId: 0,
    revision: 1,
    bounds: {
      min: { x: -0.9, y: 0, z: -0.5 },
      max: { x: 0.9, y: 0.82, z: 0.5 },
    },
  };
  return {
    id: 'furn_oak_dining_table_01',
    name: '橡木酒馆餐桌',
    nameEn: 'Oak Tavern Dining Table',
    lore: '卯榫拼接的厚重橡木餐桌，可容纳四名旅人共饮。',
    category: 'furnishing',
    domain: 'furnishings',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['tavern', 'dining', 'oak'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { x: -0.9, y: 0, z: -0.5 },
      max: { x: 0.9, y: 0.82, z: 0.5 },
    },
    colliders: [collider],
    interactionSockets: [socket],
    budget: {
      category: 'furnishing',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 96,
      declaredPrimitives: 44,
      maxVertices: 4800,
      declaredVertices: 1920,
      maxDrawCalls: 2,
      declaredDrawCalls: 1,
      sharedMaterialKeys: ['voxel_wood_oak'],
      instanced: true,
      voxelSizeMeters: 0.08,
      usesSmoothPrimitives: false,
    },
    iconRecipe,
    furnishingMeta: {
      functionalSlotType: 'dining_table',
      footprintW: 2,
      footprintD: 1,
      heightM: 0.82,
      requiresFrontAccessClearance: true,
      colliders: [collider],
      interactionSockets: [socket],
      contributionSpec: {
        comfortScoreDelta: 4,
        displaySlotCapacity: 2,
        storageSlotCapacity: 0,
        customerSeatCapacity: 4,
        lightRadiusM: 0,
      },
      iconRecipe,
    },
  };
}

function makeValidAssetPack(domain = 'wardrobe', entry = makeValidGarmentEntry()) {
  return {
    contractVersion: 1,
    packId: `pack_${domain}_core_v1`,
    packVersion: '1.0.0',
    domain,
    baseClassesUsed: [entry.baseClass],
    lazyLoadable: true,
    entries: [entry],
  };
}

/* ============================================================================
 * 1. Contract Inventory, Symbol Exports, Cross-References & SHA-256 Lock
 * ========================================================================== */

test('all 18 .d.ts contract files exist and declare every required symbol', () => {
  const expectedNames = Object.keys(REQUIRED_CONTRACT_FILES);
  assert.equal(expectedNames.length, 18);

  for (const [fileName, symbols] of Object.entries(REQUIRED_CONTRACT_FILES)) {
    const fullPath = path.join(CONTRACTS_DIR, fileName);
    assert.equal(fs.existsSync(fullPath), true, `Missing contract file: ${fileName}`);
    const content = fs.readFileSync(fullPath, 'utf8');
    assert.ok(content.length > 200, `${fileName} appears unexpectedly short`);

    for (const sym of symbols) {
      const declRegex = new RegExp(
        `export\\s+(?:interface|type|const\\s+enum|enum|class)\\s+${sym}\\b`
      );
      assert.match(
        content,
        declRegex,
        `Contract file ${fileName} must export symbol "${sym}"`
      );
    }

    // Verify all relative cross-contract imports point to real .d.ts files
    const importMatches = content.matchAll(/from\s+['"]\.\/([A-Za-z0-9_-]+)\.js['"]/g);
    for (const m of importMatches) {
      const targetDts = path.join(CONTRACTS_DIR, `${m[1]}.d.ts`);
      assert.equal(
        fs.existsSync(targetDts),
        true,
        `${fileName} imports ./${m[1]}.js but ${m[1]}.d.ts does not exist`
      );
    }

    // Verify contract files themselves uphold zero-emoji and zero-spaced-dot hygiene
    const hygiene = validateTextHygiene(content, fileName);
    assert.equal(hygiene.ok, true, `${fileName} failed text hygiene: ${JSON.stringify(hygiene.errors)}`);
  }
});

test('POLYMORPHIC_BASE_CLASSES matches all 26 concrete classes in PolymorphicBaseClasses.js', () => {
  const source = fs.readFileSync(POLY_BASE_PATH, 'utf8');
  const matches = [...source.matchAll(/^export\s+class\s+([A-Za-z0-9_]+)\s+extends\s+/gm)].map(
    (m) => m[1]
  );
  assert.equal(matches.length, 26, 'Expected 26 concrete polymorphic base classes in source');
  assert.deepEqual([...POLYMORPHIC_BASE_CLASSES].sort(), [...matches].sort());

  const contractSource = fs.readFileSync(path.join(CONTRACTS_DIR, 'AssetPackContract.d.ts'), 'utf8');
  for (const clsName of matches) {
    assert.ok(
      contractSource.includes(`'${clsName}'`),
      `AssetPackContract.d.ts must list polymorphic base class "${clsName}"`
    );
  }
});

test('contract-lock.json matches exact SHA-256 digests and byte lengths of every file in src/contracts/', () => {
  assert.equal(fs.existsSync(LOCK_PATH), true, 'Missing src/contracts/contract-lock.json');
  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));

  assert.equal(lock.contractVersion, CONTRACT_VERSION);

  const onDiskFiles = fs
    .readdirSync(CONTRACTS_DIR)
    .filter((f) => f !== 'contract-lock.json')
    .sort();
  assert.equal(onDiskFiles.length, 19, 'Expected 18 .d.ts files + validators.js');

  const actualDigests = {};
  for (const name of onDiskFiles) {
    const buf = fs.readFileSync(path.join(CONTRACTS_DIR, name));
    const digest = crypto.createHash('sha256').update(buf).digest('hex');
    actualDigests[name] = digest;
    assert.equal(lock.files[name]?.sha256, digest, `SHA-256 mismatch for ${name}`);
    assert.equal(lock.files[name]?.bytes, buf.byteLength, `Byte size mismatch for ${name}`);
  }

  const res = validateContractLock(lock, actualDigests);
  assert.equal(res.ok, true, `validateContractLock failed: ${JSON.stringify(res.errors)}`);

  // Tampering must be strictly rejected
  const tamperedDigests = { ...actualDigests, 'Save.d.ts': '0'.repeat(64) };
  const tamperedRes = validateContractLock(lock, tamperedDigests);
  assert.equal(tamperedRes.ok, false);
  assert.ok(tamperedRes.errors.some((e) => e.code === 'SHA256_MISMATCH'));

  // Untracked file must be rejected
  const extraDigests = { ...actualDigests, 'Rogue.d.ts': 'a'.repeat(64) };
  const extraRes = validateContractLock(lock, extraDigests);
  assert.equal(extraRes.ok, false);
  assert.ok(extraRes.errors.some((e) => e.code === 'UNTRACKED_CONTRACT_FILE'));

  // Drifted budget must be rejected
  const driftedLock = structuredClone(lock);
  driftedLock.assetBudgets.garment.maxPrimitives = 9999;
  const driftedRes = validateContractLock(driftedLock, actualDigests);
  assert.equal(driftedRes.ok, false);
  assert.ok(driftedRes.errors.some((e) => e.code === 'ASSET_BUDGET_DRIFT'));
});

/* ============================================================================
 * 2. Core Contract Version, Units, Coordinates & Hygiene Validators
 * ========================================================================== */

test('validateContractVersion, validateUnits, and validateCoordinates accept valid and reject invalid', () => {
  assert.equal(validateContractVersion(1).ok, true);
  for (const bad of [0, -1, 2, 1.5, '1', null, undefined, Number.NaN]) {
    assert.equal(validateContractVersion(bad).ok, false, `Expected version ${String(bad)} to fail`);
  }

  assert.equal(validateUnits(CANONICAL_UNITS).ok, true);
  assert.equal(validateUnits({ ...CANONICAL_UNITS, length: 'feet' }).ok, false);
  assert.equal(validateUnits({ ...CANONICAL_UNITS, time: 'millisecond' }).ok, false);
  assert.equal(validateUnits({ ...CANONICAL_UNITS, angle: 'degree' }).ok, false);
  assert.equal(validateUnits({ ...CANONICAL_UNITS, currency: 'gold' }).ok, false);

  assert.equal(validateCoordinates(CANONICAL_COORDINATES).ok, true);
  assert.equal(validateCoordinates({ ...CANONICAL_COORDINATES, up: '+Z' }).ok, false);
  assert.equal(validateCoordinates({ ...CANONICAL_COORDINATES, actorOrigin: 'center' }).ok, false);
  assert.equal(validateCoordinates({ ...CANONICAL_COORDINATES, pivotY: 0.5 }).ok, false);
});

test('validateTextHygiene allows clean CJK/unspaced middle-dot and rejects emoji or spaced middle-dot', () => {
  assert.equal(validateTextHygiene('艾尔文\u00b7星烬的橡木长弓 (Tier 1)').ok, true);

  const withEmoji = validateTextHygiene('烈焰长剑 \u{1F525}');
  assert.equal(withEmoji.ok, false);
  assert.ok(withEmoji.errors.some((e) => e.code === 'EMOJI_FORBIDDEN'));

  const withSwordEmoji = validateTextHygiene('\u{2694}\uFE0F 铁剑');
  assert.equal(withSwordEmoji.ok, false);
  assert.ok(withSwordEmoji.errors.some((e) => e.code === 'EMOJI_FORBIDDEN'));

  const withSpacedDot = validateTextHygiene('暮鸦外套 \u00b7 精良');
  assert.equal(withSpacedDot.ok, false);
  assert.ok(withSpacedDot.errors.some((e) => e.code === 'SPACED_DOT_FORBIDDEN'));

  const withTrailingSpaceDot = validateTextHygiene('艾尔文\u00b7 星烬');
  assert.equal(withTrailingSpaceDot.ok, false);
  assert.ok(withTrailingSpaceDot.errors.some((e) => e.code === 'SPACED_DOT_FORBIDDEN'));
});

test('validateNoSmoothPrimitives rejects Three.js smooth geometry primitives', () => {
  assert.equal(validateNoSmoothPrimitives({ geometryMode: 'greedy_micro_voxel', usesSmoothPrimitives: false }).ok, true);
  assert.equal(validateNoSmoothPrimitives('new THREE.SphereGeometry(1, 16, 16)').ok, false);
  assert.equal(validateNoSmoothPrimitives(['BoxVoxel', 'CylinderGeometry']).ok, false);
  assert.equal(validateNoSmoothPrimitives({ usesSmoothPrimitives: true }).ok, false);
  assert.equal(validateNoSmoothPrimitives({ geometryMode: 'smooth_pbr' }).ok, false);
});

/* ============================================================================
 * 3. SaveEnvelope Fixtures (Valid & Invalid)
 * ========================================================================== */

test('validateSaveEnvelope passes valid V20 and V19 canonical fixtures', () => {
  const validV20 = makeValidSaveEnvelope();
  const res20 = validateSaveEnvelope(validV20);
  assert.equal(res20.ok, true, JSON.stringify(res20.errors));

  const validV19 = { ...makeValidSaveEnvelope(), schemaVersion: 19 };
  const res19 = validateSaveEnvelope(validV19);
  assert.equal(res19.ok, true, JSON.stringify(res19.errors));
});

test('validateSaveEnvelope strictly rejects missing fields, wrong units, bad version, leaks, and legacy aliases', () => {
  // Missing required fields
  const missingFields = makeValidSaveEnvelope();
  delete missingFields.campaignId;
  delete missingFields.checksum;
  delete missingFields.systems.wardrobe;
  const r1 = validateSaveEnvelope(missingFields);
  assert.equal(r1.ok, false);
  assert.ok(r1.errors.some((e) => e.path === 'campaignId'));
  assert.ok(r1.errors.some((e) => e.path === 'checksum'));
  assert.ok(r1.errors.some((e) => e.path === 'systems.wardrobe'));

  // Wrong units
  const wrongUnits = makeValidSaveEnvelope();
  wrongUnits.units.length = 'feet';
  wrongUnits.units.currency = 'silver';
  const r2 = validateSaveEnvelope(wrongUnits);
  assert.equal(r2.ok, false);
  assert.ok(r2.errors.some((e) => e.code === 'INVALID_LENGTH_UNIT'));
  assert.ok(r2.errors.some((e) => e.code === 'INVALID_CURRENCY_UNIT'));

  // Bad contractVersion and bad/future schemaVersion
  const badContractVer = { ...makeValidSaveEnvelope(), contractVersion: 2 };
  assert.equal(validateSaveEnvelope(badContractVer).ok, false);

  const unmigratedSave = { ...makeValidSaveEnvelope(), schemaVersion: 12 };
  const rUnmig = validateSaveEnvelope(unmigratedSave);
  assert.equal(rUnmig.ok, false);
  assert.ok(rUnmig.errors.some((e) => e.code === 'UNMIGRATED_SAVE_VERSION'));

  const futureSave = { ...makeValidSaveEnvelope(), schemaVersion: 99 };
  const rFuture = validateSaveEnvelope(futureSave);
  assert.equal(rFuture.ok, false);
  assert.ok(rFuture.errors.some((e) => e.code === 'FUTURE_SCHEMA_VERSION'));

  // Parallel currency field or legacy alias leak
  const parallelCurrency = makeValidSaveEnvelope();
  parallelCurrency.character.gold = 999;
  parallelCurrency.character.backgroundOriginId = 'monastery_scribe';
  const rAlias = validateSaveEnvelope(parallelCurrency);
  assert.equal(rAlias.ok, false);
  assert.ok(rAlias.errors.some((e) => e.code === 'FORBIDDEN_PARALLEL_CURRENCY_FIELD'));
  assert.ok(rAlias.errors.some((e) => e.code === 'LEGACY_FIELD_LEAK'));

  // Non-serializable Three.js Mesh / closure leak
  const meshLeak = makeValidSaveEnvelope();
  meshLeak.world.worldDeltas.leakedMesh = { isObject3D: true, isMesh: true };
  meshLeak.extensions.leakedClosure = () => 42;
  const rLeak = validateSaveEnvelope(meshLeak);
  assert.equal(rLeak.ok, false);
  assert.ok(rLeak.errors.some((e) => e.code === 'RUNTIME_OBJECT_LEAK'));
  assert.ok(rLeak.errors.some((e) => e.code === 'NON_SERIALIZABLE'));

  // Unscrubbed hidden affinity numbers
  const unscrubbed = makeValidSaveEnvelope();
  unscrubbed.v19Fidelity.forbiddenAffinityNumbersScrubbed = false;
  const rScrub = validateSaveEnvelope(unscrubbed);
  assert.equal(rScrub.ok, false);
  assert.ok(rScrub.errors.some((e) => e.code === 'AFFINITY_SCRUB_REQUIRED'));

  // Non-zero character foot plane
  const badFootPlane = makeValidSaveEnvelope();
  badFootPlane.character.bodyProfile.footPlaneY = 0.25;
  const rFoot = validateSaveEnvelope(badFootPlane);
  assert.equal(rFoot.ok, false);
  assert.ok(rFoot.errors.some((e) => e.code === 'NON_ZERO_FOOT_PLANE'));
});

/* ============================================================================
 * 4. CommandResult Fixtures (Valid & Invalid)
 * ========================================================================== */

test('validateCommandResult accepts valid success/failure results and rejects malformed ones', () => {
  assert.equal(validateCommandResult(makeValidCommandResultSuccess()).ok, true);

  const validFailure = {
    contractVersion: 1,
    commandId: 'cmd_buy_meal_002',
    ok: false,
    code: 'INSUFFICIENT_FUNDS',
    message: '金币不足，无法结账。',
    committedRevision: 14,
    events: [],
  };
  assert.equal(validateCommandResult(validFailure).ok, true);

  // Failure without error code
  const missingCode = { ...validFailure };
  delete missingCode.code;
  const rNoCode = validateCommandResult(missingCode);
  assert.equal(rNoCode.ok, false);
  assert.ok(rNoCode.errors.some((e) => e.code === 'MISSING_ERROR_CODE'));

  // Failed command emitting committed domain events
  const failedWithEvents = {
    ...validFailure,
    events: makeValidCommandResultSuccess().events,
  };
  const rLeakEvt = validateCommandResult(failedWithEvents);
  assert.equal(rLeakEvt.ok, false);
  assert.ok(rLeakEvt.errors.some((e) => e.code === 'FAILED_COMMAND_EMITTED_EVENTS'));

  // Bad contractVersion and missing commandId
  const badCmd = {
    contractVersion: 9,
    ok: true,
    committedRevision: -1,
    events: [],
  };
  const rBad = validateCommandResult(badCmd);
  assert.equal(rBad.ok, false);
  assert.ok(rBad.errors.some((e) => e.code === 'INCOMPATIBLE_CONTRACT_VERSION'));
  assert.ok(rBad.errors.some((e) => e.code === 'MISSING_COMMAND_ID'));
  assert.ok(rBad.errors.some((e) => e.code === 'INVALID_REVISION'));
});

/* ============================================================================
 * 5. WorldSession Fixtures (Valid & Invalid)
 * ========================================================================== */

test('validateWorldSession accepts valid sessions and rejects missing lifecycle/ownership contracts', () => {
  assert.equal(validateWorldSession(makeValidWorldSession()).ok, true);

  // Valid with active NetworkRuntime
  const withNet = {
    ...makeValidWorldSession(),
    network: {
      state: 'CONNECTED',
      async disconnect() {},
      async dispose() {},
    },
  };
  assert.equal(validateWorldSession(withNet).ok, true);

  // Missing dispose and resources.retain
  const missingHooks = makeValidWorldSession();
  delete missingHooks.dispose;
  missingHooks.resources = { release() {}, onDispose() {}, dispose() {} };
  const rHooks = validateWorldSession(missingHooks);
  assert.equal(rHooks.ok, false);
  assert.ok(rHooks.errors.some((e) => e.code === 'MISSING_DISPOSE'));
  assert.ok(rHooks.errors.some((e) => e.code === 'INVALID_RESOURCE_SCOPE'));

  // Wrong contractVersion and wrong units
  const badVerSession = makeValidWorldSession();
  badVerSession.contractVersion = 2;
  badVerSession.units = { ...CANONICAL_UNITS, length: 'inch' };
  const rVer = validateWorldSession(badVerSession);
  assert.equal(rVer.ok, false);
  assert.ok(rVer.errors.some((e) => e.code === 'INCOMPATIBLE_CONTRACT_VERSION'));
  assert.ok(rVer.errors.some((e) => e.code === 'INVALID_LENGTH_UNIT'));

  // DISPOSED session whose AbortController was never aborted
  const inconsistentDisposed = makeValidWorldSession();
  inconsistentDisposed.state = 'DISPOSED';
  const rDisp = validateWorldSession(inconsistentDisposed);
  assert.equal(rDisp.ok, false);
  assert.ok(rDisp.errors.some((e) => e.code === 'UNABORTED_DISPOSED_SESSION'));

  // Properly aborted DISPOSED session passes
  inconsistentDisposed.abortController.abort();
  assert.equal(validateWorldSession(inconsistentDisposed).ok, true);
});

/* ============================================================================
 * 6. AssetPackDescriptor & AssetEntryDescriptor Fixtures (Track C Gates)
 * ========================================================================== */

test('validateAssetPackDescriptor passes valid garment and furnishing packs', () => {
  const garmentPack = makeValidAssetPack('wardrobe', makeValidGarmentEntry());
  const r1 = validateAssetPackDescriptor(garmentPack);
  assert.equal(r1.ok, true, JSON.stringify(r1.errors));

  const furnishingPack = makeValidAssetPack('furnishings', makeValidFurnishingEntry());
  const r2 = validateAssetPackDescriptor(furnishingPack);
  assert.equal(r2.ok, true, JSON.stringify(r2.errors));
});

test('validateAssetPackDescriptor rejects wrong units, non-Y-up, non-zero pivot, and ungrounded bounds', () => {
  const badSpatial = makeValidGarmentEntry();
  badSpatial.units = 'cm';
  badSpatial.upAxis = '+Z';
  badSpatial.forwardAxis = '-Z';
  badSpatial.pivot = { x: 0, y: 0.45, z: 0 };
  badSpatial.bounds.min.y = 0.25;

  const res = validateAssetEntryDescriptor(badSpatial);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.code === 'INVALID_LENGTH_UNIT'));
  assert.ok(res.errors.some((e) => e.code === 'INVALID_UP_AXIS'));
  assert.ok(res.errors.some((e) => e.code === 'INVALID_FORWARD_AXIS'));
  assert.ok(res.errors.some((e) => e.code === 'NON_ZERO_PIVOT_Y'));
  assert.ok(res.errors.some((e) => e.code === 'UNGROUNDED_BOUNDS'));
});

test('validateAssetPackDescriptor rejects over-budget primitives, vertices, and draw calls', () => {
  const overBudget = makeValidGarmentEntry();
  overBudget.budget.declaredPrimitives = ASSET_BUDGETS.garment.maxPrimitives + 20;
  overBudget.budget.declaredVertices = ASSET_BUDGETS.garment.maxVertices + 500;
  overBudget.budget.declaredDrawCalls = ASSET_BUDGETS.garment.maxDrawCalls + 3;

  const res = validateAssetEntryDescriptor(overBudget);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.code === 'OVER_PRIMITIVE_BUDGET'));
  assert.ok(res.errors.some((e) => e.code === 'OVER_VERTEX_BUDGET'));
  assert.ok(res.errors.some((e) => e.code === 'OVER_DRAW_CALL_BUDGET'));
});

test('validateAssetPackDescriptor rejects emoji, spaced middle-dot, and smooth primitives', () => {
  const dirtyEntry = makeValidGarmentEntry();
  dirtyEntry.name = '晨辉外套 \u00b7 皇家版';
  dirtyEntry.lore = '闪耀的宫廷礼服 \u{2728}';
  dirtyEntry.budget.usesSmoothPrimitives = true;
  dirtyEntry.budget.geometryPrimitives = ['MicroVoxelVolume', 'SphereGeometry', 'cylinder'];

  const res = validateAssetEntryDescriptor(dirtyEntry);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.code === 'SPACED_DOT_FORBIDDEN'));
  assert.ok(res.errors.some((e) => e.code === 'EMOJI_FORBIDDEN'));
  assert.ok(res.errors.some((e) => e.code === 'SMOOTH_PRIMITIVE_FORBIDDEN'));
});

test('validateAssetPackDescriptor rejects missing iconRecipe, non-lazy pack, and category-meta violations', () => {
  const brokenFurn = makeValidFurnishingEntry();
  delete brokenFurn.iconRecipe;
  brokenFurn.furnishingMeta.interactionSockets = [];

  const pack = makeValidAssetPack('furnishings', brokenFurn);
  pack.lazyLoadable = false;
  pack.contractVersion = 3;

  const res = validateAssetPackDescriptor(pack);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.code === 'INCOMPATIBLE_CONTRACT_VERSION'));
  assert.ok(res.errors.some((e) => e.code === 'LAZY_LOAD_REQUIRED'));
  assert.ok(res.errors.some((e) => e.code === 'MISSING_ICON_RECIPE'));
  assert.ok(res.errors.some((e) => e.code === 'EMPTY_INTERACTION_SOCKETS'));

  // Building doorway width & floating voxel gate
  const badBuilding = {
    id: 'bldg_rural_cottage_01',
    name: '河谷石基农舍',
    nameEn: 'Valley Stone Cottage',
    lore: '朴素的农庄住宅。',
    category: 'building',
    domain: 'buildings_rural',
    baseClass: 'ArchitecturalBuildingBase',
    tags: ['rural', 'cottage'],
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: { min: { x: -3, y: 0, z: -2.5 }, max: { x: 3, y: 5.5, z: 2.5 } },
    colliders: [],
    budget: {
      category: 'building',
      geometryMode: 'greedy_micro_voxel',
      maxPrimitives: 320,
      declaredPrimitives: 180,
      sharedMaterialKeys: ['voxel_stone', 'voxel_timber'],
      instanced: false,
      voxelSizeMeters: 0.25,
      usesSmoothPrimitives: false,
    },
    iconRecipe: {
      recipeId: 'recipe_bldg_rural_cottage_01',
      assetId: 'bldg_rural_cottage_01',
      track: 'atlas',
      projection: 'orthographic',
      geometryId: 'geom_bldg_rural_cottage_01',
      bakeResolutionPx: 256,
      outputSizePx: 128,
    },
    buildingMeta: {
      buildingRole: 'cottage',
      polityId: 'kingdom_morningstar',
      stories: 2,
      prosperityStatesSupported: ['flourishing'],
      doorClearWidthM: 0.62,
      doorClearHeightM: 2.1,
      floors: [],
      colliders: [],
      portals: [],
      zeroFloatingVoxelsVerified: false,
    },
  };
  const rBldg = validateAssetEntryDescriptor(badBuilding);
  assert.equal(rBldg.ok, false);
  assert.ok(rBldg.errors.some((e) => e.code === 'DOOR_TOO_NARROW'));
  assert.ok(rBldg.errors.some((e) => e.code === 'MISSING_BUILDING_FLOORS'));
  assert.ok(rBldg.errors.some((e) => e.code === 'FLOATING_VOXELS_UNVERIFIED'));
});
