import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compilePlantProfile, plantDevelopment } from '../src/world/botany/PlantDevelopment.js';
import { samplePlantHabit } from '../src/world/botany/PlantHabit.js';
import { buildPlant, plantSite, plantVersion } from '../src/world/botany/PlantStand.js';
import { plantColliders } from '../src/world/botany/PlantCollision.js';
import { BOTANICAL_TREE_SPECIES_IDS, sampleBotanicalTreeGenome } from '../src/world/ProceduralBotanicalTrees3D.js';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { entityRoll, subjectKey } from '../src/domain/world/WorldContext.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';

const flatSoil = (x, z) => ({
  groundY: 0,
  normal: [0, 1, 0],
  material: x < 4 ? 'clay' : 'loam',
  waterY: null,
});

const slopedSoil = (x, z) => ({
  groundY: (x - 4) * 0.04 + (z - 4) * 0.02,
  normal: [-0.04, 1, -0.02],
  material: 'loam',
  waterY: null,
});

const wetBank = (x, z) => ({
  groundY: 0,
  normal: [0, 1, 0],
  material: 'loam',
  waterY: 0.16,
});

function makeStage(minAge, heightM, radiusM, branchCount, extra = {}) {
  return {
    minAge,
    heightM,
    radiusM,
    branchCount,
    leafDensity: [0.55, 0.92],
    flex: [0.15, 0.4],
    ...extra,
  };
}

function makeYarrowSpec(overrides = {}) {
  return {
    profileId: 'flora.yarrow.meadow',
    version: 1,
    secondsPerAge: 3600,
    form: 'shrub',
    stages: [
      makeStage(0, [0.31, 0.66], [0.22, 0.38], [5, 10], { leafDensity: [0.58, 0.92], flex: [0.5, 0.9] }),
      makeStage(5, [0.45, 0.85], [0.3, 0.52], [7, 13], { leafDensity: [0.68, 0.98], flex: [0.4, 0.82] }),
    ],
    ...overrides,
  };
}

function makeMapleSpec(overrides = {}) {
  // Read-only proportion reference from the existing procedural maple sampler (no whole-pack import).
  const saplingRef = sampleBotanicalTreeGenome(
    BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE,
    101,
    { successionRole: 'sapling' }
  );
  const matureRef = sampleBotanicalTreeGenome(
    BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE,
    101,
    { successionRole: 'mature' }
  );
  const elderRef = sampleBotanicalTreeGenome(
    BOTANICAL_TREE_SPECIES_IDS.CRIMSON_AUTUMN_MAPLE,
    101,
    { successionRole: 'mother_elder' }
  );
  const band = (v, loScale, hiScale) => [
    Math.max(0.5, Number((v * loScale).toFixed(3))),
    Math.min(40, Number((v * hiScale).toFixed(3))),
  ];
  const sH = band(saplingRef.heightM, 0.85, 1.15);
  const mH = band(matureRef.heightM, 0.88, 1.12);
  const eH = band(elderRef.heightM, 0.9, 1.1);
  return {
    profileId: 'flora.maple.crimson',
    version: 1,
    secondsPerAge: 3600,
    form: 'tree',
    stages: [
      makeStage(0, sH, band(saplingRef.crownRadiusM, 0.8, 1.15), [2, 5], {
        firstBranchM: [Number((sH[0] * 0.28).toFixed(3)), Number((sH[0] * 0.45).toFixed(3))],
        flex: [0.45, 0.8],
      }),
      makeStage(12, mH, band(matureRef.crownRadiusM, 0.85, 1.15), [6, 14], {
        firstBranchM: [Number((mH[0] * 0.3).toFixed(3)), Number((mH[0] * 0.48).toFixed(3))],
        flex: [0.12, 0.24],
      }),
      makeStage(80, eH, band(elderRef.crownRadiusM, 0.9, 1.12), [12, 20], {
        firstBranchM: [Number((eH[0] * 0.25).toFixed(3)), Number((eH[0] * 0.42).toFixed(3))],
        flex: [0.08, 0.16],
      }),
    ],
    ...overrides,
  };
}

function makeRoll(worldSeed, regionId, siteKey) {
  const streams = createRegionRngStreams({ worldSeed, generatorVersion: plantVersion, regionId });
  const roll = (purpose, ordinal) => entityRoll(streams, 'ecology', siteKey, purpose, ordinal);
  return { streams, roll };
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) deepFreeze(value[key]);
  }
  return value;
}

function stripSkeletonAndWind(plant) {
  return {
    ok: plant.ok,
    id: plant.id,
    species: plant.species,
    site: plant.site,
    yaw: plant.yaw,
    colors: plant.colors,
    habit: plant.habit,
    fit: plant.fit,
    permanent: plant.permanent,
    near: plant.skeleton(0),
    far: plant.skeleton(1),
    shape: plant.shape,
    development: plant.development,
    aPlantWind: Array.from(plant.wind.attributes.aPlantWind),
    aPlantSite: Array.from(plant.wind.attributes.aPlantSite),
  };
}

test('compilePlantProfile validates all six forms, freezes output, isolates mutations, and accepts null prototypes', () => {
  const manifest = JSON.parse(readFileSync(new URL('../src/content/packs/manifest.json', import.meta.url), 'utf8'));
  const floraPack = manifest.packs.find((p) => p.packId === 'pack_c1_flora_instanced_botany');
  assert.ok(floraPack && floraPack.enabled === true);

  const specs = [
    makeMapleSpec(),
    makeYarrowSpec(),
    {
      profileId: 'flora.cattail.marsh',
      version: 2,
      secondsPerAge: 1800,
      form: 'reed',
      stages: [makeStage(0, [0.75, 1.8], [0.43, 0.77], [1, 256], { firstBranchM: [-0, 0] })],
    },
    {
      profileId: 'flora.lily.pond',
      version: 1,
      secondsPerAge: 600,
      form: 'floating',
      stages: [makeStage(-0, [0.045, 0.16], [0.29, 0.7], [3, 7], { leafDensity: [-0, 1], flex: [-0, 0.42] })],
    },
    {
      profileId: 'flora.log.fallen',
      version: 1,
      secondsPerAge: 86400,
      form: 'log',
      stages: [makeStage(0, [0.46, 0.85], [1.1, 2], [0, 8], { flex: [0, 0] })],
    },
    {
      profileId: 'flora.stump.moss',
      version: 1,
      secondsPerAge: 86400,
      form: 'stump',
      stages: [makeStage(0, [0.33, 0.83], [0.24, 0.56], [0, 6], { flex: [0, 0] })],
    },
  ];

  for (const spec of specs) {
    const snapshot = structuredClone(spec);
    const compiled = compilePlantProfile(spec);
    assert.notEqual(compiled.ok, false, JSON.stringify(compiled));
    assert.equal(Object.isFrozen(compiled), true);
    assert.equal(Object.isFrozen(compiled.stages), true);
    assert.equal(Object.isFrozen(compiled.stages[0]), true);
    assert.equal(Object.isFrozen(compiled.stages[0].heightM), true);
    assert.equal(Object.getPrototypeOf(compiled), Object.prototype);
    assert.deepEqual(JSON.parse(JSON.stringify(compiled)), compiled);
    assert.deepEqual(Object.keys(compiled).sort(), ['form', 'profileId', 'secondsPerAge', 'stages', 'version']);

    // Mutating caller input does not alter compiled output.
    spec.stages[0].heightM[0] = 999;
    spec.profileId = 'mutated';
    assert.equal(compiled.profileId, snapshot.profileId);
    assert.equal(compiled.stages[0].heightM[0], snapshot.stages[0].heightM[0]);

    // Compiling an already-compiled profile is idempotent.
    assert.deepEqual(compilePlantProfile(compiled), compiled);
  }

  // Verify -0 normalization.
  const lilyCompiled = compilePlantProfile(specs[3] = {
    profileId: 'flora.lily.zero',
    version: 1,
    secondsPerAge: 1,
    form: 'floating',
    stages: [makeStage(-0, [0.05, 0.1], [0.2, 0.4], [1, 2], { leafDensity: [-0, 0], flex: [-0, 0] })],
  });
  assert.equal(Object.is(lilyCompiled.stages[0].minAge, 0), true);
  assert.equal(Object.is(lilyCompiled.stages[0].leafDensity[0], 0), true);
  assert.equal(Object.is(lilyCompiled.stages[0].flex[0], 0), true);

  // Verify 64-stage cap works and null-prototype records are accepted.
  const stages64 = Array.from({ length: 64 }, (_, i) =>
    Object.assign(Object.create(null), makeStage(i, [0.1, 1], [0.1, 1], [1, 2]))
  );
  const nullProtoSpec = Object.assign(Object.create(null), {
    profileId: 'flora.max.stages',
    version: 1,
    secondsPerAge: 10,
    form: 'shrub',
    stages: stages64,
  });
  const compiled64 = compilePlantProfile(nullProtoSpec);
  assert.equal(compiled64.stages.length, 64);
  assert.equal(Object.getPrototypeOf(compiled64), Object.prototype);
  assert.equal(Object.getPrototypeOf(compiled64.stages[0]), Object.prototype);
});

test('compilePlantProfile rejects malformed profiles, ranges, ordering, caps, and accessors without invoking getters', () => {
  const base = makeYarrowSpec();
  const baseTree = makeMapleSpec();

  const rejectCases = [
    [null, 'invalid_profile'],
    [undefined, 'invalid_profile'],
    [[], 'invalid_profile'],
    ['spec', 'invalid_profile'],
    [{ ...base, profileId: '' }, 'invalid_profile_id'],
    [{ ...base, profileId: ' padded' }, 'invalid_profile_id'],
    [{ ...base, profileId: 'x'.repeat(257) }, 'invalid_profile_id'],
    [{ ...base, version: 0 }, 'invalid_version'],
    [{ ...base, version: -1 }, 'invalid_version'],
    [{ ...base, version: 1.5 }, 'invalid_version'],
    [{ ...base, version: '1' }, 'invalid_version'],
    [{ ...base, version: NaN }, 'invalid_version'],
    [{ ...base, version: Infinity }, 'invalid_version'],
    [{ ...base, secondsPerAge: 0 }, 'invalid_seconds_per_age'],
    [{ ...base, secondsPerAge: -5 }, 'invalid_seconds_per_age'],
    [{ ...base, secondsPerAge: NaN }, 'invalid_seconds_per_age'],
    [{ ...base, secondsPerAge: Infinity }, 'invalid_seconds_per_age'],
    [{ ...base, secondsPerAge: Number.MIN_VALUE }, 'invalid_seconds_per_age'],
    [{ ...base, secondsPerAge: Number.MAX_SAFE_INTEGER + 1 }, 'invalid_seconds_per_age'],
    [{ ...base, extra: 1 }, 'unknown_field'],
    [{ ...base, form: 'vine' }, 'invalid_form'],
    [{ ...base, stages: [] }, 'invalid_stages'],
    [{ ...base, stages: Array.from({ length: 65 }, (_, i) => makeStage(i, [0.1, 1], [0.1, 1], [1, 2])) }, 'invalid_stages'],
    [{ ...base, stages: [base.stages[0], , base.stages[1]] }, 'invalid_stages'],
    [{ ...base, stages: [makeStage(1, [0.2, 0.5], [0.2, 0.5], [1, 2])] }, 'invalid_stage_order'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 2]), makeStage(0, [0.3, 0.6], [0.2, 0.5], [1, 2])] }, 'invalid_stage_order'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 2]), makeStage(10, [0.3, 0.6], [0.2, 0.5], [1, 2]), makeStage(5, [0.4, 0.7], [0.2, 0.5], [1, 2])] }, 'invalid_stage_order'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 2]), makeStage(Infinity, [0.3, 0.6], [0.2, 0.5], [1, 2])] }, 'invalid_stage_order'],
    [{ ...base, secondsPerAge: 1e12, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 2]), makeStage(1e300, [0.3, 0.6], [0.2, 0.5], [1, 2])] }, 'invalid_stage_timing'],
    [{ ...base, stages: [makeStage(0, [1, 0.5], [0.2, 0.5], [1, 2])] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.0005, 0.5], [0.2, 0.5], [1, 2])] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 10001], [0.2, 0.5], [1, 2])] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0, 0.5], [1, 2])] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [0, 2])] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1.5, 2])] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 257])] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 2], { leafDensity: [-0.1, 0.5] })] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 2], { flex: [0.2, 1.1] })] }, 'invalid_stage_range'],
    [{ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 2], { firstBranchM: [0.01, 0.02] })] }, 'invalid_stage_range'],
    [{ ...baseTree, stages: [makeStage(0, [2, 3], [1, 2], [2, 4])] }, 'invalid_stage_range'],
    [{ ...baseTree, stages: [makeStage(0, [2, 3], [1, 2], [2, 4], { firstBranchM: [0.5, 2] })] }, 'invalid_stage_range'],
  ];

  for (const [bad, expectedReason] of rejectCases) {
    const res = compilePlantProfile(bad);
    assert.equal(res.ok, false, expectedReason);
    assert.equal(res.reason, expectedReason);
    assert.equal(Object.isFrozen(res), true);
  }

  // Symbol key, non-enumerable key, dangerous __proto__ own key.
  const symSpec = { ...base, [Symbol('s')]: 1 };
  assert.equal(compilePlantProfile(symSpec).reason, 'invalid_field_key');

  const nonEnumSpec = { ...base };
  Object.defineProperty(nonEnumSpec, 'hidden', { value: 1, enumerable: false });
  assert.equal(compilePlantProfile(nonEnumSpec).reason, 'non_enumerable_property');

  const protoSpec = Object.assign(Object.create(null), base);
  Object.defineProperty(protoSpec, '__proto__', { value: {}, enumerable: true });
  assert.equal(compilePlantProfile(protoSpec).reason, 'dangerous_property');

  // Error includes profileId and field when profileId is valid.
  const fieldErr = compilePlantProfile({ ...base, stages: [makeStage(0, [0.2, 0.5], [0.2, 0.5], [1, 999])] });
  assert.equal(fieldErr.profileId, base.profileId);
  assert.equal(fieldErr.field, 'stages[0].branchCount');

  // Accessor traps at every nesting level must never be invoked.
  let reads = 0;
  const trap = (obj, key, value) => Object.defineProperty(obj, key, { enumerable: true, get() { reads += 1; return value; } });
  const topTrap = structuredClone(base);
  trap(topTrap, 'version', 1);
  assert.equal(compilePlantProfile(topTrap).reason, 'accessor_property');

  const arrTrap = structuredClone(base);
  trap(arrTrap.stages, 0, base.stages[0]);
  assert.equal(compilePlantProfile(arrTrap).reason, 'accessor_property');

  const stageTrap = structuredClone(base);
  trap(stageTrap.stages[0], 'heightM', [0.3, 0.6]);
  assert.equal(compilePlantProfile(stageTrap).reason, 'accessor_property');

  const rangeTrap = structuredClone(base);
  trap(rangeTrap.stages[0].heightM, 1, 0.6);
  assert.equal(compilePlantProfile(rangeTrap).reason, 'accessor_property');
  assert.equal(reads, 0);
});

test('plantDevelopment computes exact age, handles giant leaps and float boundaries, and isolates shapeSeed', () => {
  const maple = compilePlantProfile(makeMapleSpec());
  const keyA = subjectKey({ worldId: 'world_grove', kind: 'site', id: '0,0:maple/a' });
  const keyB = subjectKey({ worldId: 'world_grove', kind: 'site', id: '0,0:maple/b' });
  const { streams, roll } = makeRoll('SEED-ALPHA', '0,0', keyA);

  const calls = [];
  const spyRoll = (purpose, ordinal) => {
    assert.equal(typeof purpose, 'string');
    assert.equal(purpose.trim(), purpose);
    assert.ok(purpose.length > 0);
    assert.equal(Number.isSafeInteger(ordinal) && ordinal >= 0, true);
    calls.push([purpose, ordinal]);
    return roll(purpose, ordinal);
  };

  // Start at initialAge = 2, originSec = 1000. Stage 1 at age 12 -> 1000 + 10*3600 = 37000.
  const t0 = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000, roll: spyRoll });
  assert.deepEqual(Object.keys(t0).sort(), ['age', 'nextGameSec', 'shapeSeed', 'stageIndex']);
  assert.equal(Object.isFrozen(t0), true);
  assert.equal(t0.age, 2);
  assert.equal(t0.stageIndex, 0);
  assert.equal(t0.nextGameSec, 37000);
  assert.equal(typeof t0.shapeSeed, 'string');
  assert.equal(streams.ecology.drawCount, 0);
  const initialCallCount = calls.length;
  assert.ok(initialCallCount >= 1 && initialCallCount <= 8);

  // Just before stage 1 boundary.
  const before1 = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 36999, roll });
  assert.equal(before1.stageIndex, 0);
  assert.equal(before1.nextGameSec, 37000);
  assert.equal(before1.shapeSeed, t0.shapeSeed);

  // Exact stage 1 boundary. Stage 2 at age 80 -> 1000 + 78*3600 = 281800.
  const at1 = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 37000, roll });
  assert.equal(at1.age, 12);
  assert.equal(at1.stageIndex, 1);
  assert.equal(at1.nextGameSec, 281800);
  assert.equal(at1.shapeSeed, t0.shapeSeed);

  // Giant leap straight past terminal stage matches stepped evaluation with O(1) roll calls.
  calls.length = 0;
  const leap = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000 + 1e9 * 3600, roll: spyRoll });
  assert.equal(calls.length, initialCallCount);
  assert.equal(leap.stageIndex, 2);
  assert.equal(leap.nextGameSec, null);
  assert.equal(leap.shapeSeed, t0.shapeSeed);

  // Habitat never changes age or shapeSeed.
  const dry = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 50000, habitat: { moisture: 0, exposure: 1 }, roll });
  const wet = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 50000, habitat: { moisture: 1, competition: 0.9 }, roll });
  assert.deepEqual(dry, wet);

  // Unrelated draws on parent ecology stream do not change shapeSeed.
  streams.ecology.nextFloat();
  streams.ecology.nextUint32();
  const afterParentDraw = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000, roll });
  assert.deepEqual(afterParentDraw, t0);

  // shapeSeed changes across siteKey, profileId, version, worldSeed, and omitted vs provided roll.
  const otherSite = plantDevelopment(maple, { siteKey: keyB, initialAge: 2, originSec: 1000, gameSec: 1000, roll: makeRoll('SEED-ALPHA', '0,0', keyB).roll });
  const otherProfile = plantDevelopment(compilePlantProfile(makeMapleSpec({ profileId: 'flora.maple.silver' })), { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000, roll });
  const otherVersion = plantDevelopment(compilePlantProfile(makeMapleSpec({ version: 2 })), { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000, roll });
  const otherWorld = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000, roll: makeRoll('SEED-BETA', '0,0', keyA).roll });
  const noRoll = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000 });
  const noRollRepeat = plantDevelopment(maple, { siteKey: keyA, initialAge: 2, originSec: 1000, gameSec: 1000 });
  assert.equal(noRoll.shapeSeed, noRollRepeat.shapeSeed);
  const distinct = new Set([t0.shapeSeed, otherSite.shapeSeed, otherProfile.shapeSeed, otherVersion.shapeSeed, otherWorld.shapeSeed, noRoll.shapeSeed]);
  assert.equal(distinct.size, 6);

  // Tricky IEEE-754 float transitions: calling again at nextGameSec always strictly advances stage.
  const floatProfile = compilePlantProfile({
    profileId: 'flora.float.edge',
    version: 1,
    secondsPerAge: 0.3,
    form: 'shrub',
    stages: [
      makeStage(0, [0.2, 0.4], [0.2, 0.4], [1, 2]),
      makeStage(0.3, [0.4, 0.6], [0.3, 0.5], [2, 3]),
      makeStage(0.7, [0.6, 0.8], [0.4, 0.6], [3, 4]),
    ],
  });
  let cursor = 100.1;
  let stage = -1;
  for (let i = 0; i < 4; i += 1) {
    const res = plantDevelopment(floatProfile, { siteKey: keyA, initialAge: 0.1, originSec: 100.1, gameSec: cursor, roll });
    assert.ok(res.stageIndex > stage);
    stage = res.stageIndex;
    if (res.nextGameSec === null) break;
    assert.ok(res.nextGameSec > cursor);
    cursor = res.nextGameSec;
  }
  assert.equal(stage, 2);
});

test('plantDevelopment rejects invalid inputs before invoking roll and rejects bad roll outputs', () => {
  const yarrow = compilePlantProfile(makeYarrowSpec());
  const siteKey = subjectKey({ worldId: 'world_grove', kind: 'site', id: '0,0:yarrow/1' });
  let rollCalls = 0;
  const countingRoll = () => {
    rollCalls += 1;
    return 0.5;
  };
  const baseInput = { siteKey, initialAge: 0, originSec: 100, gameSec: 200, roll: countingRoll };

  assert.equal(plantDevelopment({ form: 'shrub', stages: yarrow.stages }, baseInput).reason, 'invalid_profile_id');
  const badInputs = [
    [null, 'invalid_development_input'],
    [[], 'invalid_development_input'],
    [{ ...baseInput, extra: 1 }, 'unknown_field'],
    [{ ...baseInput, siteKey: '' }, 'invalid_site_key'],
    [{ ...baseInput, siteKey: ' bad' }, 'invalid_site_key'],
    [{ ...baseInput, initialAge: -0.01 }, 'invalid_initial_age'],
    [{ ...baseInput, initialAge: NaN }, 'invalid_initial_age'],
    [{ ...baseInput, initialAge: undefined }, 'invalid_initial_age'],
    [{ ...baseInput, originSec: -1 }, 'invalid_origin_sec'],
    [{ ...baseInput, originSec: Infinity }, 'invalid_origin_sec'],
    [{ ...baseInput, gameSec: -1 }, 'invalid_game_sec'],
    [{ ...baseInput, gameSec: NaN }, 'invalid_game_sec'],
    [{ ...baseInput, originSec: 500, gameSec: 499 }, 'game_sec_before_origin'],
    [{ ...baseInput, habitat: null }, 'invalid_habitat'],
    [{ ...baseInput, habitat: { moisture: 1.5 } }, 'invalid_habitat'],
    [{ ...baseInput, habitat: { unknown: 0.5 } }, 'unknown_field'],
    [{ ...baseInput, roll: null }, 'invalid_roll'],
    [{ ...baseInput, roll: 42 }, 'invalid_roll'],
    [{ ...baseInput, initialAge: Number.MAX_VALUE, originSec: 0, gameSec: 1e308 }, 'age_overflow'],
  ];
  for (const [bad, reason] of badInputs) {
    const res = plantDevelopment(yarrow, bad);
    assert.equal(res.ok, false, reason);
    assert.equal(res.reason, reason);
  }
  assert.equal(rollCalls, 0);

  // Bad roll outputs.
  assert.equal(plantDevelopment(yarrow, { ...baseInput, roll: () => { throw new Error('boom'); } }).reason, 'invalid_roll_value');
  assert.equal(plantDevelopment(yarrow, { ...baseInput, roll: () => ({ ok: false, reason: 'redacted_stream' }) }).reason, 'redacted_stream');
  assert.equal(plantDevelopment(yarrow, { ...baseInput, roll: () => Promise.resolve(0.2) }).reason, 'invalid_roll_value');
  for (const badDraw of [-0.001, 1, NaN, Infinity, '0.5', null]) {
    assert.equal(plantDevelopment(yarrow, { ...baseInput, roll: () => badDraw }).reason, 'invalid_roll_value');
  }
});

test('reference exemplar: same yarrow specimen across dry and wet habitats keeps identity while shifting form', () => {
  const yarrowProfile = compilePlantProfile(makeYarrowSpec());
  const site = subjectKey({ worldId: 'world_meadow', kind: 'site', id: '0,0:yarrow/1' });
  const { roll } = makeRoll('MEADOW-1', '0,0', site);
  const dryHabitat = Object.freeze({ moisture: 0, competition: 0.2, exposure: 0.9 });
  const wetHabitat = Object.freeze({ moisture: 1, competition: 0.1, exposure: 0.05 });

  const devDry = plantDevelopment(yarrowProfile, { siteKey: site, initialAge: 0, originSec: 0, gameSec: 7200, habitat: dryHabitat, roll });
  const devWet = plantDevelopment(yarrowProfile, { siteKey: site, initialAge: 0, originSec: 0, gameSec: 7200, habitat: wetHabitat, roll });
  assert.deepEqual(devDry, devWet);

  const placementDry = deepFreeze({
    regionId: '0,0',
    placementId: 'yarrow/1',
    species: 'yarrow',
    at: [5, 0, 5],
    yaw: 0.4,
    habitat: dryHabitat,
    development: { ...devDry, profile: yarrowProfile },
  });
  const placementWet = deepFreeze({
    regionId: '0,0',
    placementId: 'yarrow/1',
    species: 'yarrow',
    at: [5, 0, 5],
    yaw: 0.4,
    habitat: wetHabitat,
    development: { ...devWet, profile: yarrowProfile },
  });

  const dryPlant = buildPlant('MEADOW-1', 'world_meadow', placementDry, flatSoil);
  const wetPlant = buildPlant('MEADOW-1', 'world_meadow', placementWet, flatSoil);
  assert.equal(dryPlant.ok, true);
  assert.equal(wetPlant.ok, true);
  assert.equal(dryPlant.id, wetPlant.id);
  assert.deepEqual(dryPlant.site, wetPlant.site);
  assert.equal(dryPlant.development.shapeSeed, wetPlant.development.shapeSeed);
  assert.ok(wetPlant.habit.heightM > dryPlant.habit.heightM);
  assert.ok(wetPlant.habit.leafDensity > dryPlant.habit.leafDensity);
  const [minH, maxH] = yarrowProfile.stages[0].heightM;
  assert.ok(dryPlant.habit.heightM >= minH && wetPlant.habit.heightM <= maxH);
});

test('reference exemplar: two maples across sapling, mature, and elder stages keep identity across LOD and reverse order', () => {
  const mapleProfile = compilePlantProfile(makeMapleSpec());
  const worldSeed = 'AUTUMN-RIDGE-7';
  const worldId = 'world_ridge';
  const stageTimes = [0, 12 * 3600, 80 * 3600];

  function growMaple(placementId, x, z, gameSec) {
    const sk = subjectKey({ worldId, kind: 'site', id: '0,0:' + placementId });
    const { roll } = makeRoll(worldSeed, '0,0', sk);
    const dev = plantDevelopment(mapleProfile, { siteKey: sk, initialAge: 0, originSec: 0, gameSec, roll });
    const placement = deepFreeze({
      regionId: '0,0',
      placementId,
      species: 'maple',
      at: [x, 0, z],
      yaw: 0.25,
      habitat: { moisture: 0.6, competition: 0.3, exposure: 0.1 },
      development: { ...dev, profile: mapleProfile },
    });
    return buildPlant(worldSeed, worldId, placement, slopedSoil);
  }

  const aForward = stageTimes.map((t) => growMaple('maple/a', 4, 4, t));
  const bForward = stageTimes.map((t) => growMaple('maple/b', 10, 8, t));
  const bReverse = [...stageTimes].reverse().map((t) => growMaple('maple/b', 10, 8, t)).reverse();
  const aReverse = [...stageTimes].reverse().map((t) => growMaple('maple/a', 4, 4, t)).reverse();

  for (const [fwd, rev] of [[aForward, aReverse], [bForward, bReverse]]) {
    for (let i = 0; i < 3; i += 1) {
      assert.equal(fwd[i].ok, true);
      assert.equal(fwd[i].development.stageIndex, i);
      assert.equal(fwd[i].id, fwd[0].id);
      assert.equal(fwd[i].development.shapeSeed, fwd[0].development.shapeSeed);
      assert.deepEqual(fwd[i].colors, fwd[0].colors);
      assert.equal(fwd[i].habit.rootOffsets.length, fwd[0].habit.rootOffsets.length);
      assert.deepEqual(stripSkeletonAndWind(fwd[i]), stripSkeletonAndWind(rev[i]));
    }
    assert.ok(fwd[0].habit.heightM < fwd[1].habit.heightM);
    assert.ok(fwd[1].habit.heightM < fwd[2].habit.heightM);
    assert.equal(fwd[2].development.nextGameSec, null);
  }

  // Distinct individuals.
  assert.notEqual(aForward[0].id, bForward[0].id);
  assert.notEqual(aForward[0].development.shapeSeed, bForward[0].development.shapeSeed);
  assert.notDeepEqual(aForward[1].permanent.segments, bForward[1].permanent.segments);

  // Near/far LOD switching preserves permanent segments, terminal anchors, fit, and colliders.
  const mature = aForward[1];
  const beforeShape = structuredClone(mature.shape);
  const beforeFit = structuredClone(mature.fit);
  const far1 = mature.skeleton(1);
  const near0 = mature.skeleton(0);
  const nearNamed = mature.skeleton('near');
  const farNamed = mature.skeleton('far');
  const far2 = mature.skeleton(2);
  assert.deepEqual(far1, mature.permanent);
  assert.deepEqual(farNamed, mature.permanent);
  assert.deepEqual(far2, mature.permanent);
  assert.deepEqual(nearNamed, near0);
  const nearMap = new Map(near0.segments.map((s) => [s.id, s]));
  for (const seg of mature.permanent.segments) {
    assert.deepEqual(nearMap.get(seg.id), seg);
  }
  const permIds = new Set(mature.permanent.segments.map((s) => s.id));
  assert.deepEqual(near0.clusters.filter((c) => permIds.has(c.segmentId)), mature.permanent.clusters);
  assert.ok(near0.segments.length > mature.permanent.segments.length);
  assert.deepEqual(mature.shape, beforeShape);
  assert.deepEqual(mature.fit, beforeFit);
  assert.deepEqual(
    mature.shape,
    plantColliders(mature.habit, mature.permanent, { at: mature.fit.at, yaw: mature.yaw, policy: mature.kind.policy })
  );

  // Register real colliders in SpatialWorld.
  const spatial = new SpatialWorld();
  try {
    for (const c of mature.shape.colliders) spatial.registerCollider(c);
    const trunkHit = spatial.checkCapsuleOverlap({ x: 4, y: 0.4, z: 4 }, { radius: 0.3, height: 1.8 });
    assert.equal(trunkHit.overlapping, true);
  } finally {
    spatial.dispose();
  }
});

test('stable skeleton and foliage derive independently when leafDensity changes', () => {
  const seasonalMaple = compilePlantProfile({
    profileId: 'flora.maple.seasonal',
    version: 1,
    secondsPerAge: 3600,
    form: 'tree',
    stages: [
      makeStage(0, [9, 9], [4, 4], [10, 10], { firstBranchM: [3, 3], leafDensity: [0.15, 0.15], flex: [0.15, 0.15] }),
      makeStage(1, [9, 9], [4, 4], [10, 10], { firstBranchM: [3, 3], leafDensity: [0.95, 0.95], flex: [0.15, 0.15] }),
    ],
  });
  const sk = subjectKey({ worldId: 'world_s', kind: 'site', id: '0,0:maple/s' });
  const { roll } = makeRoll('SEASON-1', '0,0', sk);
  const sparseDev = plantDevelopment(seasonalMaple, { siteKey: sk, initialAge: 0, originSec: 0, gameSec: 0, roll });
  const denseDev = plantDevelopment(seasonalMaple, { siteKey: sk, initialAge: 0, originSec: 0, gameSec: 3600, roll });
  assert.equal(sparseDev.shapeSeed, denseDev.shapeSeed);

  const sparse = buildPlant('SEASON-1', 'world_s', {
    regionId: '0,0',
    placementId: 'maple/s',
    species: 'maple',
    at: [6, 0, 6],
    development: { ...sparseDev, profile: seasonalMaple },
  }, flatSoil);
  const dense = buildPlant('SEASON-1', 'world_s', {
    regionId: '0,0',
    placementId: 'maple/s',
    species: 'maple',
    at: [6, 0, 6],
    development: { ...denseDev, profile: seasonalMaple },
  }, flatSoil);

  assert.deepEqual(sparse.habit.rootOffsets, dense.habit.rootOffsets);
  assert.deepEqual(sparse.fit, dense.fit);
  assert.deepEqual(sparse.permanent.segments, dense.permanent.segments);
  assert.deepEqual(sparse.shape.colliders, dense.shape.colliders);
  assert.ok(dense.permanent.clusters.length > sparse.permanent.clusters.length);
});

test('buildPlant supports profile-less development and rejects malformed or unsuitable development payloads', () => {
  const yarrowProfile = compilePlantProfile(makeYarrowSpec());
  const mapleProfile = compilePlantProfile(makeMapleSpec());
  const lilyProfile = compilePlantProfile({
    profileId: 'flora.lily.test',
    version: 1,
    secondsPerAge: 100,
    form: 'floating',
    stages: [makeStage(0, [0.05, 0.12], [0.3, 0.6], [3, 6])],
  });
  const sk = subjectKey({ worldId: 'world_v', kind: 'site', id: '0,0:test/1' });
  const { roll } = makeRoll('VALID-1', '0,0', sk);
  const dev = plantDevelopment(yarrowProfile, { siteKey: sk, initialAge: 0, originSec: 0, gameSec: 100, roll });

  // Profile-less development uses the species default profile and development.age.
  const withoutProfile = buildPlant('VALID-1', 'world_v', {
    regionId: '0,0',
    placementId: 'test/1',
    species: 'yarrow',
    at: [4, 0, 4],
    age: 99,
    development: { ...dev },
  }, flatSoil);
  assert.equal(withoutProfile.ok, true);
  assert.equal(withoutProfile.development.age, dev.age);
  assert.equal(Object.hasOwn(withoutProfile.development, 'profile'), false);

  // Getter on placement.development rejected without invoking.
  let reads = 0;
  const getterPlacement = { regionId: '0,0', placementId: 'test/1', species: 'yarrow', at: [4, 0, 4] };
  Object.defineProperty(getterPlacement, 'development', { enumerable: true, get() { reads += 1; return dev; } });
  assert.equal(buildPlant('VALID-1', 'world_v', getterPlacement, flatSoil).reason, 'accessor_property');
  assert.equal(reads, 0);

  // Non-enumerable development rejected.
  const nonEnum = { regionId: '0,0', placementId: 'test/1', species: 'yarrow', at: [4, 0, 4] };
  Object.defineProperty(nonEnum, 'development', { value: dev, enumerable: false });
  assert.equal(buildPlant('VALID-1', 'world_v', nonEnum, flatSoil).reason, 'non_enumerable_property');

  const badDevs = [
    [null, 'invalid_development'],
    ['bad', 'invalid_development'],
    [{ ...dev, extra: 1 }, 'unknown_field'],
    [{ ok: false, reason: 'game_sec_before_origin', profile: yarrowProfile }, 'game_sec_before_origin'],
    [{ ...dev, age: -1 }, 'invalid_development_age'],
    [{ ...dev, stageIndex: 64 }, 'invalid_development_stage'],
    [{ ...dev, nextGameSec: -5 }, 'invalid_development_next_game_sec'],
    [{ ...dev, shapeSeed: ' ' }, 'invalid_shape_seed'],
    [{ ...dev, profile: null }, 'invalid_profile'],
    [{ ...dev, profile: lilyProfile }, 'profile_form_mismatch'],
    [{ ...dev, stageIndex: 1, profile: yarrowProfile }, 'development_stage_mismatch'],
    [{ ...dev, nextGameSec: null, profile: yarrowProfile }, 'development_next_game_sec_mismatch'],
  ];
  for (const [bad, reason] of badDevs) {
    const res = buildPlant('VALID-1', 'world_v', {
      regionId: '0,0',
      placementId: 'test/1',
      species: 'yarrow',
      at: [4, 0, 4],
      development: bad,
    }, flatSoil);
    assert.equal(res.ok, false, reason);
    assert.equal(res.reason, reason);
  }

  // Final stage with non-null nextGameSec rejected.
  const finalDev = plantDevelopment(yarrowProfile, { siteKey: sk, initialAge: 0, originSec: 0, gameSec: 10 * 3600, roll });
  assert.equal(buildPlant('VALID-1', 'world_v', {
    regionId: '0,0',
    placementId: 'test/1',
    species: 'yarrow',
    at: [4, 0, 4],
    development: { ...finalDev, nextGameSec: 99999, profile: yarrowProfile },
  }, flatSoil).reason, 'development_next_game_sec_mismatch');

  // Invalid habitat on enabled path returns { ok: false, reason }.
  assert.equal(buildPlant('VALID-1', 'world_v', {
    regionId: '0,0',
    placementId: 'test/1',
    species: 'yarrow',
    at: [4, 0, 4],
    habitat: { moisture: 2 },
    development: { ...dev, profile: yarrowProfile },
  }, flatSoil).reason, 'invalid_habitat');

  // Root check failure (lily on dry soil, maple underwater).
  const lilyDev = plantDevelopment(lilyProfile, { siteKey: sk, initialAge: 0, originSec: 0, gameSec: 0, roll });
  assert.equal(buildPlant('VALID-1', 'world_v', {
    regionId: '0,0',
    placementId: 'test/1',
    species: 'lily',
    at: [4, 0, 4],
    development: { ...lilyDev, profile: lilyProfile },
  }, flatSoil).reason, 'no_water');

  const mapleDev = plantDevelopment(mapleProfile, { siteKey: sk, initialAge: 0, originSec: 0, gameSec: 0, roll });
  assert.equal(buildPlant('VALID-1', 'world_v', {
    regionId: '0,0',
    placementId: 'test/1',
    species: 'maple',
    at: [4, 0, 4],
    development: { ...mapleDev, profile: mapleProfile },
  }, wetBank).reason, 'flooded');

  // Collider cell overflow rejected cleanly without throwing.
  assert.equal(buildPlant('VALID-1', 'world_v', {
    regionId: '0,0',
    placementId: 'test/1',
    species: 'maple',
    at: [1e18, 0, 0],
    development: { ...mapleDev, profile: mapleProfile },
  }, flatSoil).reason, 'invalid_collider');

  // Missing terrain sampler rejected cleanly without throwing.
  assert.equal(buildPlant('VALID-1', 'world_v', {
    regionId: '0,0',
    placementId: 'test/1',
    species: 'yarrow',
    at: [4, 0, 4],
    development: { ...dev, profile: yarrowProfile },
  }, null).reason, 'invalid_root_fit');
});

test('legacy placements remain immutable and unchanged; enabled mode preserves hash, plantVersion, and yield', () => {
  assert.equal(plantVersion, 1);
  const speciesList = [
    ['yarrow', flatSoil],
    ['bramble', flatSoil],
    ['cattail', wetBank],
    ['lily', wetBank],
    ['stump', flatSoil],
    ['log', flatSoil],
    ['maple', flatSoil],
    ['spruce', flatSoil],
  ];

  for (const [species, sampler] of speciesList) {
    const legacy = deepFreeze({
      regionId: '0,0',
      placementId: 'stand/' + species,
      species,
      at: [4, 0, 4],
      yaw: 0.15,
      age: 1,
      habitat: { moisture: 0.5, competition: 0.2, exposure: 0.1 },
    });
    const withUndefined = deepFreeze({ ...legacy, development: undefined });
    const a = buildPlant('LEGACY-SEED', 'world_old', legacy, sampler);
    const b = buildPlant('LEGACY-SEED', 'world_old', withUndefined, sampler);
    assert.equal(a.ok, true, species);
    assert.equal(Object.hasOwn(a, 'development'), false);
    assert.equal(Object.hasOwn(b, 'development'), false);
    assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort());
    assert.deepEqual(stripSkeletonAndWind(a), stripSkeletonAndWind(b));

    const info = plantSite('world_old', '0,0', 'stand/' + species, species);
    assert.equal(a.id, info.id);
    assert.deepEqual(a.site, info.site);
  }

  // Enabled mode keeps identical plantSite id, plantVersion, and yield contract, and survives structuredClone.
  const yarrowProfile = compilePlantProfile(makeYarrowSpec());
  const sk = subjectKey({ worldId: 'world_old', kind: 'site', id: '0,0:stand/yarrow' });
  const { roll } = makeRoll('LEGACY-SEED', '0,0', sk);
  const dev = plantDevelopment(yarrowProfile, { siteKey: sk, initialAge: 0, originSec: 0, gameSec: 0, roll });
  const rawPlacement = {
    regionId: '0,0',
    placementId: 'stand/yarrow',
    species: 'yarrow',
    at: [4, 0, 4],
    development: { ...dev, profile: yarrowProfile },
  };
  const clonedPlacement = deepFreeze(structuredClone(rawPlacement));
  const legacyYarrow = buildPlant('LEGACY-SEED', 'world_old', {
    regionId: '0,0',
    placementId: 'stand/yarrow',
    species: 'yarrow',
    at: [4, 0, 4],
  }, flatSoil);
  const devYarrow = buildPlant('LEGACY-SEED', 'world_old', clonedPlacement, flatSoil);
  assert.equal(devYarrow.ok, true);
  assert.equal(devYarrow.id, legacyYarrow.id);
  assert.deepEqual(devYarrow.site, legacyYarrow.site);
  assert.equal(devYarrow.site.generatorVersion, 1);

  // Compatible with SiteSubjects read-only projection.
  const projected = siteSubject({
    siteId: devYarrow.id,
    regionId: '0,0',
    generatorVersion: plantVersion,
    species: devYarrow.species,
    bound: true,
    hostId: devYarrow.site.hostId,
    portId: devYarrow.site.portId,
    itemId: devYarrow.site.itemId,
    cardId: devYarrow.site.itemId,
    from: devYarrow.site.from,
    durability: devYarrow.site.durability,
    portions: devYarrow.site.portions,
  }, { worldId: 'world_old', stage: 'ready', bound: true });
  assert.notEqual(projected.ok, false, JSON.stringify(projected));
  assert.equal(projected.kind, 'site');

  // Legacy samplePlantHabit throws matching messages on invalid declarations.
  const rng = createRegionRngStreams({ worldSeed: 's', generatorVersion: 1, regionId: '0,0' }).ecology;
  assert.throws(() => samplePlantHabit({ form: 'vine', stages: [] }, { id: 'p', age: 0, rng }), /Plant habit: form/);
  assert.throws(() => samplePlantHabit({ form: 'shrub', stages: [makeStage(0, [1, 0], [0.5, 1], [1, 2])] }, { id: 'p', age: 0, rng }), /Plant habit: stages\[0\]\.heightM/);
  assert.throws(() => samplePlantHabit({ form: 'shrub', stages: [makeStage(0, [0.5, 1], [0.5, 1], [1, 2])] }, { id: 'p', age: 0, rng, habitat: { moisture: 2 } }), /Plant habit: habitat factors/);
});
