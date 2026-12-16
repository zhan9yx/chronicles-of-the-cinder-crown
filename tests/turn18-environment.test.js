import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SpatialDomainId,
  SurfaceFlags,
} from '../src/physics/SurfaceTypes.js';
import {
  SpatialWorld,
  SpatialDomainId as WorldDomainId,
  SurfaceFlags as WorldSurfaceFlags,
} from '../src/physics/SpatialWorld.js';
import {
  SpatialDomainId as RegistryDomainId,
  SurfaceFlags as RegistrySurfaceFlags,
} from '../src/physics/SurfaceRegistry.js';
import {
  SpatialDomainId as BuildingDomainId,
  SurfaceFlags as BuildingSurfaceFlags,
} from '../src/physics/BuildingPhysics.js';
import {
  SPATIAL_DOMAIN_OVERWORLD,
  SPATIAL_DOMAIN_VESSEL_DECK,
  SURFACE_FLAGS as HULL_SURFACE_FLAGS,
} from '../src/physics/HullCollision.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { createAmbientTemperature } from '../src/world/AmbientTemperature.js';
import { advanceHearth } from '../src/world/hearth/HearthCycle.js';
import { startMealTemperature, sampleMealTemperature } from '../src/domain/dining/ThermalStatus.js';
import { plantWindBinding } from '../src/world/botany/PlantWind.js';

function makeHearthLightEvent(revision, seq, commandId) {
  const actorId = 'actor_1';
  return {
    revision,
    change: {
      eventId: `facility/${JSON.stringify([actorId, seq, commandId])}`,
      type: 'facility.changed',
      actorId,
      payload: { hostId: 'inn_01', portId: 'hearth', kind: 'light', verb: 'light', active: true },
    },
    fuel: {
      eventId: `port/fuel/${JSON.stringify([actorId, commandId])}`,
      type: 'facility.fuel_consumed',
      actorId,
      payload: {
        hostId: 'inn_01',
        portId: 'hearth',
        items: [{ itemId: 'firewood', quantity: 1 }],
      },
    },
  };
}

function makeHearthExtinguishEvent(revision, seq, commandId) {
  const actorId = 'actor_1';
  return {
    revision,
    change: {
      eventId: `facility/${JSON.stringify([actorId, seq, commandId])}`,
      type: 'facility.changed',
      actorId,
      payload: { hostId: 'inn_01', portId: 'hearth', kind: 'light', verb: 'extinguish', active: false },
    },
    fuel: null,
  };
}

function visibleHeatSources(world, origin, domainId, candidates) {
  const out = [];
  for (const entry of candidates) {
    if (entry.domainId !== domainId) continue;
    if (entry.deltaC === 0 || entry.radiusM <= 0) continue;
    if (!world.hasLineOfSight(origin, entry.position, { domainId })) continue;
    out.push({
      key: entry.key,
      position: entry.position,
      radiusM: entry.radiusM,
      deltaC: entry.deltaC,
    });
  }
  return out;
}

test('surface bitmasks and spatial domain IDs share identical frozen definitions across all physics modules', () => {
  assert.equal(Object.isFrozen(SpatialDomainId), true);
  assert.equal(Object.isFrozen(SurfaceFlags), true);

  assert.equal(WorldDomainId, SpatialDomainId);
  assert.equal(RegistryDomainId, SpatialDomainId);
  assert.equal(BuildingDomainId, SpatialDomainId);

  assert.equal(WorldSurfaceFlags, SurfaceFlags);
  assert.equal(RegistrySurfaceFlags, SurfaceFlags);
  assert.equal(BuildingSurfaceFlags, SurfaceFlags);
  assert.equal(HULL_SURFACE_FLAGS, SurfaceFlags);

  assert.deepEqual(SpatialDomainId, {
    OVERWORLD: 0,
    SUBTERRANEAN: 1,
    FLOATING_ISLAND: 2,
    VESSEL_DECK: 3,
    INTERIOR_INSTANCE: 4,
  });
  assert.equal(SPATIAL_DOMAIN_OVERWORLD, 0);
  assert.equal(SPATIAL_DOMAIN_VESSEL_DECK, 3);
  assert.equal(typeof SPATIAL_DOMAIN_OVERWORLD, 'number');
  assert.equal(typeof SPATIAL_DOMAIN_VESSEL_DECK, 'number');

  assert.deepEqual(SurfaceFlags, {
    NONE: 0,
    WALKABLE: 1,
    WATER: 2,
    BRIDGE: 4,
    STAIRS: 8,
    INDOOR: 16,
    MOVING: 32,
    LAVA: 64,
    DIFFICULT_TERRAIN: 128,
  });
});

test('exemplar: open rain -> under eaves -> near lit hearth -> embers -> extinguished -> upstairs blocked by floor and cross-domain isolation', (t) => {
  const world = new SpatialWorld();
  t.after(() => world.dispose());

  // Solid second-floor slab over the hearth (z in [0, 8], x in [8, 16]) and eaves overhang
  world.registerCollider({
    id: 'inn_floor_slab',
    kind: 'aabb',
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 8, y: 2.6, z: 0 }, max: { x: 16, y: 2.9, z: 8 } },
    surfaceFlags: SurfaceFlags.WALKABLE | SurfaceFlags.INDOOR,
  });
  world.registerCollider({
    id: 'inn_roof',
    kind: 'aabb',
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 8, y: 5.5, z: 0 }, max: { x: 16, y: 5.8, z: 8 } },
    surfaceFlags: SurfaceFlags.NONE,
  });

  const probeShelter = (pos, domainId) => {
    const hit = world.raycast(pos, { x: 0, y: 1, z: 0 }, 30, { domainId });
    return hit ? 1 : 0;
  };

  // Same horizontal coordinates compared before and after registering eaves at (6, 4)
  const doorwayPos = { x: 6, y: 1.0, z: 4 };
  const macroWind = { x: -6, z: 0 };
  const climate01 = 0.5; // mean 10 C
  const hour = 14; // +4 C diurnal -> 14 C base

  const openRain = sampleEnvironment({
    position: doorwayPos,
    climate01,
    hour,
    weather: 'rain',
    shelter: probeShelter(doorwayPos, SpatialDomainId.OVERWORLD),
    wind: macroWind,
    heatSources: [],
  });
  assert.deepEqual(Object.keys(openRain).sort(), ['ambientC', 'heatC', 'rain01', 'shelter01', 'wind']);
  assert.equal(Object.isFrozen(openRain), true);
  assert.equal(Object.isFrozen(openRain.wind), true);
  assert.equal(openRain.shelter01, 0);
  assert.ok(openRain.rain01 > 0.5);
  assert.equal(openRain.wind.x, -6);
  assert.equal(openRain.heatC, 0);

  // Add overhanging eaves directly above doorwayPos (same coordinate)
  world.registerCollider({
    id: 'inn_eaves',
    kind: 'aabb',
    domainId: SpatialDomainId.OVERWORLD,
    bounds: { min: { x: 5, y: 2.8, z: 2 }, max: { x: 8, y: 3.0, z: 6 } },
    surfaceFlags: SurfaceFlags.NONE,
  });

  const underEaves = sampleEnvironment({
    position: doorwayPos,
    climate01,
    hour,
    weather: 'rain',
    shelter: probeShelter(doorwayPos, SpatialDomainId.OVERWORLD),
    wind: macroWind,
    heatSources: [],
  });
  assert.equal(underEaves.shelter01, 1);
  assert.equal(underEaves.rain01, 0);
  assert.equal(Object.is(underEaves.wind.x, 0), true);
  assert.equal(Object.is(underEaves.wind.z, 0), true);
  assert.ok(underEaves.ambientC > openRain.ambientC);

  // Verify wind integrates cleanly with PlantWind
  const reed = plantWindBinding(
    { id: 'reed_01', form: 'reed', heightM: 1.4, flex: 0.6, rootOffsets: [[0, 0, 0]] },
    { at: [doorwayPos.x, 0, doorwayPos.z] }
  );
  const swayOpen = reed.offset([0, 1.2, 0], { seconds: 1.5, wind: [openRain.wind.x, 0, openRain.wind.z] });
  const swaySheltered = reed.offset([0, 1.2, 0], { seconds: 1.5, wind: [underEaves.wind.x, 0, underEaves.wind.z] });
  assert.ok(Math.hypot(swayOpen[0], swayOpen[2]) > 0);
  assert.deepEqual(swaySheltered, [0, 0, 0]);
  reed.dispose();

  // Drive a real hearth through HearthCycle: lit -> embers -> cold
  const flue = { id: 'inn_hearth_main', status: 'passed', fireAt: [12, 1.0, 4], smokeAt: [12, 7.0, 4] };
  const burnMs = 60_000;
  const lit = advanceHearth(null, makeHearthLightEvent(1, 1, 'light_1'), { simMs: 1000, burnMs, flue });
  assert.equal(lit.ok, true);
  assert.equal(lit.projection.phase, 'flame');
  assert.equal(lit.projection.heat, 1);

  const hearthCandidates = (projection) => [
    {
      key: projection.id,
      domainId: SpatialDomainId.OVERWORLD,
      position: { x: projection.fireAt[0], y: projection.fireAt[1], z: projection.fireAt[2] },
      radiusM: 6,
      deltaC: 24 * projection.heat,
    },
    {
      // Identical XYZ in another spatial domain must be excluded by caller domain filter
      key: 'other_domain_forge',
      domainId: SpatialDomainId.INTERIOR_INSTANCE,
      position: { x: 10.5, y: 1.0, z: 4 },
      radiusM: 8,
      deltaC: 40,
    },
  ];

  const nearHearthPos = { x: 10.5, y: 1.0, z: 4 };
  const nearLit = sampleEnvironment({
    position: nearHearthPos,
    climate01,
    hour,
    weather: 'rain',
    shelter: probeShelter(nearHearthPos, SpatialDomainId.OVERWORLD),
    wind: macroWind,
    heatSources: visibleHeatSources(world, nearHearthPos, SpatialDomainId.OVERWORLD, hearthCandidates(lit.projection)),
  });
  assert.ok(nearLit.heatC > 0 && nearLit.heatC <= 24);
  assert.ok(nearLit.ambientC > underEaves.ambientC);

  // Confirm hot meal steam fades near lit hearth and returns once extinguished
  const stew = startMealTemperature({ id: 'test_stew', category: 'hearth_stew' }, 100);
  const steamOpen = sampleMealTemperature(stew, 120, openRain.ambientC);
  const steamNearFire = sampleMealTemperature(stew, 120, nearLit.ambientC);
  assert.equal(steamOpen.effect, 'steam');
  assert.ok(steamNearFire.intensity < steamOpen.intensity);

  // Extinguish hearth and step halfway through ember cooldown, then to cold
  const doused = advanceHearth(lit.state, makeHearthExtinguishEvent(2, 2, 'ext_1'), { simMs: 2000, burnMs, flue });
  assert.equal(doused.ok, true);
  const embers = advanceHearth(doused.state, null, { simMs: 2000 + burnMs / 2, burnMs, flue });
  assert.equal(embers.ok, true);
  assert.equal(embers.projection.phase, 'embers');
  const nearEmbers = sampleEnvironment({
    position: nearHearthPos,
    climate01,
    hour,
    weather: 'rain',
    shelter: probeShelter(nearHearthPos, SpatialDomainId.OVERWORLD),
    wind: macroWind,
    heatSources: visibleHeatSources(world, nearHearthPos, SpatialDomainId.OVERWORLD, hearthCandidates(embers.projection)),
  });
  assert.ok(nearEmbers.heatC > 0 && nearEmbers.heatC < nearLit.heatC);

  const cold = advanceHearth(embers.state, null, { simMs: 2000 + burnMs, burnMs, flue });
  assert.equal(cold.ok, true);
  assert.equal(cold.projection.phase, 'cold');
  assert.equal(cold.projection.heat, 0);
  const nearCold = sampleEnvironment({
    position: nearHearthPos,
    climate01,
    hour,
    weather: 'rain',
    shelter: probeShelter(nearHearthPos, SpatialDomainId.OVERWORLD),
    wind: macroWind,
    heatSources: visibleHeatSources(world, nearHearthPos, SpatialDomainId.OVERWORLD, hearthCandidates(cold.projection)),
  });
  assert.equal(nearCold.heatC, 0);
  assert.equal(nearCold.ambientC, underEaves.ambientC);

  // Upstairs directly above the lit hearth: within 6m radius, blocked by inn_floor_slab
  const upstairsPos = { x: 12, y: 3.6, z: 4 };
  assert.equal(
    world.hasLineOfSight(upstairsPos, { x: 12, y: 1.0, z: 4 }, { domainId: SpatialDomainId.OVERWORLD }),
    false
  );
  const upstairsLit = sampleEnvironment({
    position: upstairsPos,
    climate01,
    hour,
    weather: 'rain',
    shelter: probeShelter(upstairsPos, SpatialDomainId.OVERWORLD),
    wind: macroWind,
    heatSources: visibleHeatSources(world, upstairsPos, SpatialDomainId.OVERWORLD, hearthCandidates(lit.projection)),
  });
  assert.equal(upstairsLit.heatC, 0);
  assert.ok(upstairsLit.ambientC < nearCold.ambientC); // slightly cooler due to higher Y
});

test('legacy sea-level curve, diurnal cycle, and weather aliases match AmbientTemperature baseline', () => {
  const origin = { x: 5, y: 0, z: 2 };
  const climate01 = 0.85; // 31 C mean, +4 C at 14:00 = 35 C
  assert.equal(sampleEnvironment({ position: origin, climate01, hour: 14, weather: 'clear' }).ambientC, 35);
  assert.equal(sampleEnvironment({ position: origin, climate01, hour: 2, weather: 'clear' }).ambientC, 27);
  assert.equal(sampleEnvironment({ position: origin, climate01 }).ambientC, 31);
  assert.equal(sampleEnvironment({ position: origin }).ambientC, 20);

  // Climate clamping at [0, 1]
  assert.equal(sampleEnvironment({ position: origin, climate01: -0.5 }).ambientC, -20);
  assert.equal(sampleEnvironment({ position: origin, climate01: 1.5 }).ambientC, 40);

  // Blizzard aliases (cap -8 C)
  for (const w of ['blizzard', 'howling_alpine_blizzard', 'northern_blizzard']) {
    const res = sampleEnvironment({ position: origin, climate01, hour: 14, weather: w });
    assert.equal(res.ambientC, -8, w);
    assert.equal(res.rain01, 0, w);
  }
  assert.equal(sampleEnvironment({ position: origin, climate01: 0, hour: 2, weather: 'blizzard' }).ambientC, -36);

  // Snow aliases (cap 1 C)
  for (const w of ['snow', 'winter_snowfall_flurry']) {
    const res = sampleEnvironment({ position: origin, climate01, hour: 14, weather: w });
    assert.equal(res.ambientC, 1, w);
    assert.equal(res.rain01, 0, w);
  }

  // Rain & storm aliases (-3 C)
  for (const w of ['rain', 'thunder_tempest_lightning', 'coastal_monsoon', 'monsoon_downpour_storm', 'thunderstorm']) {
    const res = sampleEnvironment({ position: origin, climate01, hour: 14, weather: w });
    assert.equal(res.ambientC, 32, w);
    assert.ok(res.rain01 > 0, w);
  }

  // Sunshower adds liquid rain without cooling penalty
  const sunshower = sampleEnvironment({ position: origin, climate01, hour: 14, weather: 'summer_sunshower_rainbow_mist' });
  assert.equal(sunshower.ambientC, 35);
  assert.ok(sunshower.rain01 > 0);

  // Prototype-key weather strings must not resolve to Object.prototype
  assert.equal(sampleEnvironment({ position: origin, weather: 'constructor' }).ambientC, 20);
  assert.equal(sampleEnvironment({ position: origin, weather: 'toString' }).ambientC, 20);
  assert.equal(sampleEnvironment({ position: origin, weather: '  RAIN  ' }).ambientC, 17);
});

test('altitude lapse, wind chill, shelter damping, and bounded order-independent local heat', () => {
  const baseAtY = (y) => sampleEnvironment({ position: { x: 0, y, z: 0 }, climate01: 0.5 }).ambientC;
  assert.equal(baseAtY(-50), baseAtY(0));
  assert.ok(baseAtY(0) > baseAtY(10));
  assert.ok(baseAtY(10) > baseAtY(200));
  assert.ok(baseAtY(200) > baseAtY(2000));
  assert.equal(baseAtY(0) - baseAtY(10000), 40); // capped at 40 C lapse drop
  assert.equal(baseAtY(1e12), baseAtY(10000));

  // Wind cooling is monotonic, bounded, and safe on huge finite speeds
  const calm = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, wind: { x: 0, z: 0 } });
  const breeze = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, wind: { x: 8, z: 0 } });
  const gale = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, wind: { x: 24, z: 0 } });
  const extreme = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, wind: { x: 1e308, z: 1e308 } });
  assert.ok(calm.ambientC > breeze.ambientC);
  assert.ok(breeze.ambientC > gale.ambientC);
  assert.equal(calm.ambientC - breeze.ambientC, 3);
  assert.equal(calm.ambientC - extreme.ambientC, 6);

  // Shelter clamps finite values to [0, 1] and scales rain/wind cleanly
  assert.equal(sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, shelter: -2 }).shelter01, 0);
  assert.equal(sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, shelter: 3 }).shelter01, 1);
  const partial = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    weather: 'rain',
    shelter: 0.5,
    wind: { x: 10, z: -4 },
  });
  assert.equal(partial.wind.x, 5);
  assert.equal(partial.wind.z, -2);
  assert.ok(partial.rain01 > 0 && partial.rain01 < 0.86);

  // Heat source boundaries and zero contribution
  assert.equal(
    sampleEnvironment({
      position: { x: 0, y: 0, z: 0 },
      heatSources: [
        { key: 'at_edge', position: { x: 5, y: 0, z: 0 }, radiusM: 5, deltaC: 20 },
        { key: 'zero_radius', position: { x: 0, y: 0, z: 0 }, radiusM: 0, deltaC: 20 },
        { key: 'zero_delta', position: { x: 0, y: 0, z: 0 }, radiusM: 5, deltaC: 0 },
        { key: 'far_away', position: { x: 1e308, y: 0, z: 0 }, radiusM: 5, deltaC: 20 },
      ],
    }).heatC,
    0
  );

  // Key-sorted accumulation guarantees identical results across input permutations
  const listA = [
    { key: 'c', position: { x: 0, y: 0, z: 0 }, radiusM: 10, deltaC: 0.3 },
    { key: 'a', position: { x: 0, y: 0, z: 0 }, radiusM: 10, deltaC: 0.1 },
    { key: 'b', position: { x: 0, y: 0, z: 0 }, radiusM: 10, deltaC: 0.2 },
    { key: 'd', position: { x: 2, y: 0, z: 0 }, radiusM: 6, deltaC: 11.7 },
  ];
  const listB = [listA[2], listA[3], listA[0], listA[1]];
  const originalOrder = listB.map((s) => s.key);
  const resA = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, heatSources: listA });
  const resB = sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, heatSources: listB });
  assert.equal(resA.heatC, resB.heatC);
  assert.equal(resA.ambientC, resB.ambientC);
  assert.deepEqual(listB.map((s) => s.key), originalOrder); // caller array not mutated

  // Stacked and extreme finite heat/cold sources stay strictly bounded in [-45, 45]
  const stacked = Array.from({ length: 10 }, (_, i) => ({
    key: `hearth_${i}`,
    position: { x: 0, y: 0, z: 0 },
    radiusM: 5,
    deltaC: 25,
  }));
  assert.equal(sampleEnvironment({ position: { x: 0, y: 0, z: 0 }, heatSources: stacked }).heatC, 45);
  const hugePair = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    heatSources: [
      { key: 'hot', position: { x: 0, y: 0, z: 0 }, radiusM: 5, deltaC: 1e308 },
      { key: 'cold', position: { x: 0, y: 0, z: 0 }, radiusM: 5, deltaC: -1e308 },
    ],
  });
  assert.equal(Number.isFinite(hugePair.heatC), true);
  assert.equal(hugePair.heatC, 0);
  const deepFreeze = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    heatSources: [{ key: 'ice', position: { x: 0, y: 0, z: 0 }, radiusM: 5, deltaC: -999 }],
  });
  assert.equal(deepFreeze.heatC, -45);
});

test('createAmbientTemperature caches only stable (x, z) landform across objects, mutates cleanly, and resamples Y/weather/shelter/wind/heat', () => {
  let lookups = 0;
  let weather = 'clear';
  let hour = 14;
  let shelter = 0;
  let wind = { x: 0, z: 0 };
  let heatSources = [];

  const ambientCAt = createAmbientTemperature({
    macroGraph: {
      getMacroLandformDetailAt(x, z) {
        lookups += 1;
        return { temperature: x >= 10 ? 0.2 : 0.85 };
      },
    },
    hourOfDay: () => hour,
    weather: () => weather,
    shelterAt: (pt) => {
      // Frozen probe point prevents callback mutation of caller state
      assert.equal(Object.isFrozen(pt), true);
      return shelter;
    },
    windAt: () => wind,
    heatSourcesAt: () => heatSources,
  });

  // Same object mutated in place: (x, z) change triggers lookup
  const pos = { x: 5, y: 0, z: 2 };
  assert.equal(ambientCAt(pos), 35);
  assert.equal(lookups, 1);

  // Changing Y on the same object hits cache while lowering temperature
  pos.y = 500;
  assert.equal(ambientCAt(pos), 35 - 500 * 0.0065);
  assert.equal(lookups, 1);

  // Distinct object at same (x, z) including -0 hits cache
  assert.equal(ambientCAt({ x: 5, y: 0, z: 2 }), 35);
  assert.equal(lookups, 1);
  assert.equal(ambientCAt({ x: -0, y: 0, z: 0 }), 35);
  assert.equal(ambientCAt({ x: 0, y: 0, z: -0 }), 35);
  assert.equal(lookups, 2);

  // Changing X on the same object re-reads macroGraph
  pos.y = 0;
  pos.x = 12;
  assert.equal(ambientCAt(pos), -8 + 4);
  assert.equal(lookups, 3);

  // Weather, hour, shelter, wind, and heat resample without new landform lookup
  weather = 'rain';
  assert.equal(ambientCAt(pos), -7);
  hour = 2;
  assert.equal(ambientCAt(pos), -15);
  shelter = 1;
  assert.equal(ambientCAt(pos), -13.5);
  wind = { x: 10, z: 0 };
  assert.equal(ambientCAt(pos), -13.5); // fully sheltered blocks wind
  heatSources = [{ key: 'h', position: { x: 12, y: 0, z: 2 }, radiusM: 4, deltaC: 10 }];
  assert.equal(ambientCAt(pos), -3.5);
  assert.equal(lookups, 3);

  // Omitted y ({ x, z }) and engine-like Vector3 objects remain supported
  class Vector3Like {
    constructor(x, y, z) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
  }
  shelter = 0;
  weather = 'clear';
  hour = 14;
  wind = { x: 0, z: 0 };
  heatSources = [];
  assert.equal(ambientCAt({ x: 5, z: 2 }), 35);
  assert.equal(ambientCAt(new Vector3Like(5, 0, 2)), 35);
  assert.equal(lookups, 3);

  // Explicit sampledTemperature (including 0) bypasses and does not poison cache
  assert.equal(ambientCAt({ x: 5, y: 0, z: 2 }, 0), -16);
  assert.equal(ambientCAt({ x: 5, y: 0, z: 2 }), 35);
  assert.equal(lookups, 3);

  // Non-finite inputs return null without invoking macroGraph
  const beforeBad = lookups;
  assert.equal(ambientCAt(null), null);
  assert.equal(ambientCAt(undefined), null);
  assert.equal(ambientCAt({ x: NaN, y: 0, z: 0 }), null);
  assert.equal(ambientCAt({ x: 99, y: Infinity, z: 0 }), null);
  assert.equal(ambientCAt({ x: 99, y: 0, z: -Infinity }), null);
  assert.equal(ambientCAt({ x: 99, y: 0, z: 0 }, NaN), null);
  assert.equal(ambientCAt({ x: 99, y: 0, z: 0 }, Infinity), null);
  assert.equal(lookups, beforeBad);

  // Non-finite callback values yield null cleanly
  hour = NaN;
  assert.equal(ambientCAt({ x: 5, y: 0, z: 2 }), null);
  hour = 14;
  shelter = Infinity;
  assert.equal(ambientCAt({ x: 5, y: 0, z: 2 }), null);
  shelter = 0;

  // Non-finite macroGraph reading returns null and does not poison the cache
  let macroTemp = NaN;
  let volatileLookups = 0;
  const volatileAmbient = createAmbientTemperature({
    macroGraph: {
      getMacroLandformDetailAt() {
        volatileLookups += 1;
        return { temperature: macroTemp };
      },
    },
  });
  assert.equal(volatileAmbient({ x: 1, y: 0, z: 1 }), null);
  macroTemp = 0.5;
  assert.equal(volatileAmbient({ x: 1, y: 0, z: 1 }), 10);
  assert.equal(volatileAmbient({ x: 1, y: 0, z: 1 }), 10);
  assert.equal(volatileLookups, 2);

  // Cache capacity is bounded (LRU eviction above 1024 entries)
  for (let i = 0; i < 1100; i += 1) {
    assert.equal(volatileAmbient({ x: i + 10, y: 0, z: 0 }), 10);
  }
  const afterFill = volatileLookups;
  volatileAmbient({ x: 10, y: 0, z: 0 }); // evicted oldest key
  assert.equal(volatileLookups, afterFill + 1);
});

test('sampleEnvironment rejects non-plain objects, getters, dangerous keys, unknown keys, non-finite values, and duplicate heat keys', () => {
  const validPos = { x: 0, y: 0, z: 0 };

  assert.deepEqual(sampleEnvironment(), { ok: false, reason: 'invalid_input' });
  assert.deepEqual(sampleEnvironment(null), { ok: false, reason: 'invalid_input' });
  assert.deepEqual(sampleEnvironment({ position: validPos, extra: 1 }), { ok: false, reason: 'invalid_input' });
  assert.deepEqual(sampleEnvironment(Object.assign(Object.create(null), { position: validPos, bad: 1 })), {
    ok: false,
    reason: 'invalid_input',
  });
  assert.deepEqual(sampleEnvironment(JSON.parse('{"position":{"x":0,"y":0,"z":0},"__proto__":{}}')), {
    ok: false,
    reason: 'invalid_input',
  });

  // Null-prototype valid plain object is accepted
  const nullProtoInput = Object.create(null);
  nullProtoInput.position = validPos;
  assert.equal(sampleEnvironment(nullProtoInput).ambientC, 20);

  class EngineVec3 {
    constructor(x, y, z) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
  }
  let getterCalled = false;
  const getterPos = {
    get x() {
      getterCalled = true;
      return 0;
    },
    y: 0,
    z: 0,
  };
  assert.deepEqual(sampleEnvironment({ position: new EngineVec3(0, 0, 0) }), { ok: false, reason: 'invalid_position' });
  assert.deepEqual(sampleEnvironment({ position: getterPos }), { ok: false, reason: 'invalid_position' });
  assert.equal(getterCalled, false);
  assert.deepEqual(sampleEnvironment({ position: { x: 0, z: 0 } }), { ok: false, reason: 'invalid_position' });
  assert.deepEqual(sampleEnvironment({ position: { x: NaN, y: 0, z: 0 } }), { ok: false, reason: 'invalid_position' });
  assert.deepEqual(sampleEnvironment({ position: { x: 0, y: Infinity, z: 0 } }), {
    ok: false,
    reason: 'invalid_position',
  });
  assert.deepEqual(sampleEnvironment({ position: JSON.parse('{"x":0,"y":0,"z":0,"__proto__":{}}') }), {
    ok: false,
    reason: 'invalid_position',
  });

  assert.deepEqual(sampleEnvironment({ position: validPos, climate01: NaN }), { ok: false, reason: 'invalid_climate' });
  assert.deepEqual(sampleEnvironment({ position: validPos, climate01: '0.5' }), {
    ok: false,
    reason: 'invalid_climate',
  });
  assert.deepEqual(sampleEnvironment({ position: validPos, hour: Infinity }), { ok: false, reason: 'invalid_hour' });
  assert.deepEqual(sampleEnvironment({ position: validPos, weather: null }), { ok: false, reason: 'invalid_weather' });
  assert.deepEqual(sampleEnvironment({ position: validPos, weather: 42 }), { ok: false, reason: 'invalid_weather' });
  assert.deepEqual(sampleEnvironment({ position: validPos, shelter: -Infinity }), {
    ok: false,
    reason: 'invalid_shelter',
  });

  assert.deepEqual(sampleEnvironment({ position: validPos, wind: { x: 1 } }), { ok: false, reason: 'invalid_wind' });
  assert.deepEqual(sampleEnvironment({ position: validPos, wind: { x: 1, y: 0, z: 1 } }), {
    ok: false,
    reason: 'invalid_wind',
  });
  assert.deepEqual(sampleEnvironment({ position: validPos, wind: { x: NaN, z: 0 } }), {
    ok: false,
    reason: 'invalid_wind',
  });

  // eslint-disable-next-line no-sparse-arrays
  const sparse = [{ key: 'a', position: validPos, radiusM: 2, deltaC: 5 }, ,];
  const annotated = [];
  annotated.extra = true;
  assert.deepEqual(sampleEnvironment({ position: validPos, heatSources: {} }), {
    ok: false,
    reason: 'invalid_heat_sources',
  });
  assert.deepEqual(sampleEnvironment({ position: validPos, heatSources: sparse }), {
    ok: false,
    reason: 'invalid_heat_sources',
  });
  assert.deepEqual(sampleEnvironment({ position: validPos, heatSources: annotated }), {
    ok: false,
    reason: 'invalid_heat_sources',
  });
  assert.deepEqual(
    sampleEnvironment({ position: validPos, heatSources: [{ key: ' padded ', position: validPos, radiusM: 2, deltaC: 5 }] }),
    { ok: false, reason: 'invalid_heat_source' }
  );
  assert.deepEqual(
    sampleEnvironment({ position: validPos, heatSources: [{ key: '', position: validPos, radiusM: 2, deltaC: 5 }] }),
    { ok: false, reason: 'invalid_heat_source' }
  );
  assert.deepEqual(
    sampleEnvironment({ position: validPos, heatSources: [{ key: 'neg', position: validPos, radiusM: -1, deltaC: 5 }] }),
    { ok: false, reason: 'invalid_heat_source' }
  );
  assert.deepEqual(
    sampleEnvironment({ position: validPos, heatSources: [{ key: 'inf', position: validPos, radiusM: 2, deltaC: Infinity }] }),
    { ok: false, reason: 'invalid_heat_source' }
  );
  assert.deepEqual(
    sampleEnvironment({
      position: validPos,
      heatSources: [{ key: 'x', position: validPos, radiusM: 2, deltaC: 5, domainId: 0 }],
    }),
    { ok: false, reason: 'invalid_heat_source' }
  );
  assert.deepEqual(
    sampleEnvironment({
      position: validPos,
      heatSources: [
        { key: 'dup', position: validPos, radiusM: 2, deltaC: 5 },
        { key: 'dup', position: { x: 1, y: 0, z: 0 }, radiusM: 2, deltaC: 5 },
      ],
    }),
    { ok: false, reason: 'duplicate_heat_source' }
  );
});
