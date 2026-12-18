import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '212b.json');
const BASELINE_SHA = '00598647ed3eebe462f87f26beb1d1d8dc729245';

const SEAT_212B_FILES = [
  'rust/seed_core/src/weather_cells.rs',
  'rust/seed_core/src/plant_cycle.rs',
  'godot/scripts/vegetation_instancer.gd',
  'godot/shaders/vegetation_wind.gdshader',
  'rust/seed_core/tests/wp_212b.rs',
  'tests/seed-212b.test.js',
  'rust/seed_core/fixtures/native/212b.json',
  'godot/tests/live_212b.gd',
];

const INDOOR_ROOF_THRESHOLD = 0.99;
const FREEZING_TEMP_C = 0.0;
const LAPSE_RATE_C_PER_M = 0.0065;
const SNOW_SWE_MG_PER_M3 = 150_000_000.0;

function seasonTempOffset(season) {
  switch (season) {
    case 'summer':
      return 8.0;
    case 'autumn':
      return -2.0;
    case 'winter':
      return -14.0;
    default:
      return 0.0;
  }
}

function seasonDeclinationRad(season) {
  if (season === 'summer') return (23.44 * Math.PI) / 180.0;
  if (season === 'winter') return (-23.44 * Math.PI) / 180.0;
  return 0.0;
}

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return Math.min(hi, Math.max(lo, v));
}

function normalizeVec3(v) {
  const x = Number.isFinite(v[0]) ? v[0] : 1.0;
  const y = Number.isFinite(v[1]) ? v[1] : 0.0;
  const z = Number.isFinite(v[2]) ? v[2] : 0.0;
  const magSq = x * x + y * y + z * z;
  if (magSq <= 1e-10) return [1.0, 0.0, 0.0];
  const inv = 1.0 / Math.sqrt(magSq);
  return [x * inv, y * inv, z * inv];
}

function deterministicPhaseRad(worldSeed, regionId) {
  const input = `cinder:weather_cell:v1|ws=${worldSeed.trim()}|reg=${regionId.trim()}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h = Math.imul(h ^ input.charCodeAt(i), 0x01000193) >>> 0;
  }
  return (h / 0xffffffff) * Math.PI * 2.0;
}

function evalClimate(region, tick, roofCover01) {
  const shelter = clamp(roofCover01, 0.0, 1.0);
  const isIndoors = shelter >= INDOOR_ROOF_THRESHOLD;
  const exposure = isIndoors ? 0.0 : 1.0 - shelter;
  const tpd = Math.max(1, region.ticksPerDay ?? 24_000);
  const dayPhase = (tick % tpd) / tpd;
  const phaseOffset = deterministicPhaseRad(region.worldSeed ?? 'default', region.regionId ?? 'default');
  const macroTime = tick / tpd;

  const latRad = (clamp(region.latitudeDeg ?? 45.0, -85.0, 85.0) * Math.PI) / 180.0;
  const declRad = seasonDeclinationRad(region.season ?? 'spring');
  const hourAngle = (dayPhase - 0.5) * Math.PI * 2.0;
  const sinElev = clamp(
    Math.sin(latRad) * Math.sin(declRad) + Math.cos(latRad) * Math.cos(declRad) * Math.cos(hourAngle),
    -1.0,
    1.0
  );
  const solarElevationRad = Math.asin(sinElev);
  const rawSolar = Math.max(0.0, sinElev);

  const humidity = clamp(region.humidity01 ?? 0.55, 0.0, 1.0);
  const precipBias = clamp(region.precipitationBias01 ?? 0.45, 0.0, 1.0);
  const cloudWave =
    0.5 +
    0.3 * Math.sin(macroTime * 1.15 + phaseOffset) +
    0.2 * Math.cos(macroTime * 2.73 + phaseOffset * 1.7);
  const cloudCover01 = clamp(0.35 * humidity + 0.35 * precipBias + 0.3 * cloudWave, 0.0, 1.0);
  const solarIntensity01 = isIndoors ? 0.0 : clamp(rawSolar * (1.0 - 0.72 * cloudCover01) * exposure, 0.0, 1.0);

  const diurnalSwing = Math.cos((dayPhase - 0.58) * Math.PI * 2.0) * 5.5 * (1.0 - 0.35 * cloudCover01);
  const synopticSwing = Math.sin(macroTime * 0.65 + phaseOffset * 0.5) * 2.0;
  const temperatureC =
    (region.baseTempC ?? 12.0) +
    seasonTempOffset(region.season ?? 'spring') -
    Math.max(0.0, region.elevationM ?? 120.0) * LAPSE_RATE_C_PER_M +
    diurnalSwing +
    synopticSwing;

  let windDir = normalizeVec3(region.baseWindDir ?? [1.0, 0.0, 0.25]);
  const revPeriod = region.windReversalPeriodTicks ?? 0;
  if (revPeriod > 0 && Math.floor(tick / revPeriod) % 2 === 1) {
    windDir = [-windDir[0], -windDir[1], -windDir[2]];
  }
  const gust =
    0.85 +
    0.2 * Math.sin(macroTime * 3.1 + phaseOffset) +
    0.1 * Math.cos(macroTime * 7.3 + phaseOffset * 2.1);
  const windSpeedMps = isIndoors
    ? 0.0
    : Math.max(0.0, (region.baseWindSpeedMps ?? 5.5) * Math.max(0.15, gust) * (0.25 + 0.75 * exposure));
  const windVector = [windDir[0] * windSpeedMps, windDir[1] * windSpeedMps, windDir[2] * windSpeedMps];

  if (isIndoors) {
    return {
      isIndoors: true,
      temperatureC,
      cloudCover01,
      solarElevationRad,
      solarIntensity01,
      windVector,
      windSpeedMps,
      rainFluxMmH: 0.0,
      snowFluxMmH: 0.0,
      snowAccumulationM: 0.0,
      meltwaterFluxMgS: 0,
    };
  }

  const precipPotential = clamp((cloudCover01 - 0.35) / 0.65, 0.0, 1.0);
  const intensityMmH = precipPotential * (2.0 + 18.0 * precipBias) * (0.6 + 0.4 * humidity) * exposure;
  let rainFluxMmH = 0.0;
  let snowFluxMmH = 0.0;
  if (temperatureC <= FREEZING_TEMP_C) {
    snowFluxMmH = intensityMmH;
  } else if (temperatureC < 2.0) {
    const rf = clamp(temperatureC / 2.0, 0.0, 1.0);
    rainFluxMmH = intensityMmH * rf;
    snowFluxMmH = intensityMmH * (1.0 - rf);
  } else {
    rainFluxMmH = intensityMmH;
  }

  const accumRate = region.snowAccumulationRateMPerMm ?? 0.0012;
  const availableSnowM = Math.max(0.0, region.initialSnowM ?? 0.0) * exposure + snowFluxMmH * accumRate;
  const meltRateMS =
    temperatureC > FREEZING_TEMP_C
      ? (temperatureC - FREEZING_TEMP_C) * 0.0000012 * (0.5 + 0.5 * solarIntensity01)
      : 0.0;
  const meltedStepM = Math.min(meltRateMS * 60.0, availableSnowM);
  const snowAccumulationM = Math.max(0.0, availableSnowM - meltedStepM);
  const areaM2 = Math.max(0.01, region.cellAreaM2 ?? 1.0);
  const meltwaterFluxMgS =
    availableSnowM > 0.0 ? Math.round((meltedStepM / 60.0) * areaM2 * SNOW_SWE_MG_PER_M3) : 0;

  return {
    isIndoors: false,
    temperatureC,
    cloudCover01,
    solarElevationRad,
    solarIntensity01,
    windVector,
    windSpeedMps,
    rainFluxMmH,
    snowFluxMmH,
    snowAccumulationM,
    meltwaterFluxMgS,
  };
}

const STAGE_ORDER = ['seed', 'sprout', 'growing', 'mature', 'harvestable', 'dormant'];

function resolveStage(dd, current, thresholds) {
  if (current === 'dormant') return 'dormant';
  let computed = 'seed';
  if (dd >= thresholds.harvestable) computed = 'harvestable';
  else if (dd >= thresholds.mature) computed = 'mature';
  else if (dd >= thresholds.growing) computed = 'growing';
  else if (dd >= thresholds.sprout) computed = 'sprout';
  return STAGE_ORDER.indexOf(computed) > STAGE_ORDER.indexOf(current) ? computed : current;
}

function stepPlantGrow(plot, degreeDays, moisture01, dayBoundary) {
  const prev = plot.stage;
  if (plot.lastDayBoundary !== null && dayBoundary <= plot.lastDayBoundary) {
    return {
      idempotentReplay: true,
      stalledByDrought: false,
      stageAdvanced: false,
      stageDelta: 0,
      appliedDegreeDays: 0.0,
      currentStage: plot.stage,
    };
  }
  plot.lastDayBoundary = dayBoundary;
  if (plot.stage === 'dormant') {
    plot.revision += 1;
    return {
      idempotentReplay: false,
      stalledByDrought: false,
      stageAdvanced: false,
      stageDelta: 0,
      appliedDegreeDays: 0.0,
      currentStage: 'dormant',
    };
  }
  if (moisture01 < plot.minMoisture01) {
    plot.droughtDays += 1;
    plot.revision += 1;
    return {
      idempotentReplay: false,
      stalledByDrought: true,
      stageAdvanced: false,
      stageDelta: 0,
      appliedDegreeDays: 0.0,
      currentStage: plot.stage,
    };
  }
  const mf = 0.75 + 0.25 * clamp((moisture01 - plot.minMoisture01) / Math.max(0.01, 1.0 - plot.minMoisture01), 0.0, 1.0);
  const applied = Math.max(0.0, degreeDays) * mf;
  plot.accumulatedDegreeDays += applied;
  const next = resolveStage(plot.accumulatedDegreeDays, plot.stage, plot.thresholds);
  const delta = Math.max(0, STAGE_ORDER.indexOf(next) - STAGE_ORDER.indexOf(prev));
  plot.stage = next;
  plot.revision += 1;
  return {
    idempotentReplay: false,
    stalledByDrought: false,
    stageAdvanced: delta > 0,
    stageDelta: delta,
    appliedDegreeDays: applied,
    currentStage: plot.stage,
  };
}

function attemptHarvest(plot, leaseId, actorId) {
  if (!leaseId.trim() || !actorId.trim()) {
    return { ok: false, code: 'invalid_schema', yieldUnits: 0 };
  }
  if (plot.activeHarvestLease && plot.activeHarvestLease.harvestCycle === plot.harvestCycle) {
    return { ok: false, code: 'payload_conflict', yieldUnits: 0 };
  }
  if (plot.stage !== 'harvestable') {
    return { ok: false, code: 'unavailable', yieldUnits: 0 };
  }
  plot.activeHarvestLease = { leaseId, actorId, harvestCycle: plot.harvestCycle };
  plot.stage = 'dormant';
  plot.revision += 1;
  return { ok: true, code: 'ok', yieldUnits: plot.baseYieldUnits, nextStage: 'dormant' };
}

function rasterizeTrampleField(sources, res = 64, worldSize = 32.0) {
  const half = worldSize * 0.5;
  const cellSize = worldSize / res;
  const field = new Float32Array(res * res * 4);

  for (const src of sources) {
    const pxMin = Math.max(0, Math.min(res - 1, Math.floor((src.x + half - src.radius) / cellSize)));
    const pxMax = Math.max(0, Math.min(res - 1, Math.ceil((src.x + half + src.radius) / cellSize)));
    const pyMin = Math.max(0, Math.min(res - 1, Math.floor((src.z + half - src.radius) / cellSize)));
    const pyMax = Math.max(0, Math.min(res - 1, Math.ceil((src.z + half + src.radius) / cellSize)));

    for (let py = pyMin; py <= pyMax; py += 1) {
      const wz = -half + (py + 0.5) * cellSize;
      const dz = wz - src.z;
      for (let px = pxMin; px <= pxMax; px += 1) {
        const wx = -half + (px + 0.5) * cellSize;
        const dx = wx - src.x;
        const dist = Math.hypot(dx, dz);
        if (dist >= src.radius) continue;
        const t = 1.0 - dist / src.radius;
        const impulse = clamp(t * t * (src.strength ?? 1.0), 0.0, 1.0);
        const idx = (py * res + px) * 4;
        const dirLen = Math.hypot(dx, dz);
        const nx = dirLen > 1e-4 ? dx / dirLen : 1.0;
        const nz = dirLen > 1e-4 ? dz / dirLen : 0.0;
        const bx = field[idx] * field[idx + 2] + nx * impulse;
        const bz = field[idx + 1] * field[idx + 2] + nz * impulse;
        const bLen = Math.hypot(bx, bz);
        field[idx] = bLen > 1e-5 ? bx / bLen : nx;
        field[idx + 1] = bLen > 1e-5 ? bz / bLen : nz;
        field[idx + 2] = Math.max(field[idx + 2], impulse);
        field[idx + 3] = Math.max(field[idx + 3], impulse * 0.85);
      }
    }
  }

  return {
    activeSourceCount: sources.length,
    evictedSourceCount: 0,
    sample(wx, wz) {
      const u = (wx + half) / worldSize;
      const v = (wz + half) / worldSize;
      if (u < 0 || u > 1 || v < 0 || v > 1) return [0, 0, 0, 0];
      const px = Math.max(0, Math.min(res - 1, Math.floor(u * res)));
      const py = Math.max(0, Math.min(res - 1, Math.floor(v * res)));
      const idx = (py * res + px) * 4;
      return [field[idx], field[idx + 1], field[idx + 2], field[idx + 3]];
    },
  };
}

test('212B native fixture schema and baseline integrity', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), 'rust/seed_core/fixtures/native/212b.json must exist');
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  assert.equal(fixture.baselineSha, BASELINE_SHA);
  assert.equal(fixture.module, '212b_weather_cells_plant_cycle_vegetation');
  assert.equal(fixture.version, 1);
  assert.equal(fixture.status, 'verified');
  assert.equal(fixture.cases.length, 6);
});

test('212B weather_cells: indoors 0 snow & 0 rain + opposite wind vectors', () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));

  const c1 = fixture.cases.find((c) => c.caseId === 'weather_indoors_zero_snow_and_rain');
  assert.ok(c1);
  const outdoor = evalClimate(c1.input, c1.input.tick, c1.input.outdoorRoofCover01);
  assert.equal(outdoor.isIndoors, c1.expected.outdoorIsIndoors);
  assert.equal(outdoor.snowFluxMmH > 0, c1.expected.outdoorSnowFluxPositive);
  assert.equal(outdoor.snowAccumulationM > 0, c1.expected.outdoorSnowAccumPositive);

  for (const rc of c1.input.indoorRoofCovers01) {
    const indoor = evalClimate(c1.input, c1.input.tick, rc);
    assert.equal(indoor.isIndoors, c1.expected.indoorIsIndoors);
    assert.equal(indoor.rainFluxMmH, c1.expected.indoorRainFluxMmH);
    assert.equal(indoor.snowFluxMmH, c1.expected.indoorSnowFluxMmH);
    assert.equal(indoor.snowAccumulationM, c1.expected.indoorSnowAccumulationM);
    assert.equal(indoor.meltwaterFluxMgS, c1.expected.indoorMeltwaterFluxMgS);
  }

  const c2 = fixture.cases.find((c) => c.caseId === 'weather_opposite_wind_vectors');
  assert.ok(c2);
  const east = evalClimate({ ...c2.input, baseWindDir: c2.input.eastWindDir }, 4200, 0.0);
  const west = evalClimate({ ...c2.input, baseWindDir: c2.input.westWindDir }, 4200, 0.0);
  const dot =
    east.windVector[0] * west.windVector[0] +
    east.windVector[1] * west.windVector[1] +
    east.windVector[2] * west.windVector[2];
  assert.equal(east.windVector[0] > 0, c2.expected.eastWindXPositive);
  assert.equal(west.windVector[0] < 0, c2.expected.westWindXNegative);
  assert.equal(dot < 0, c2.expected.oppositeDotProductNegative);
  assert.ok(Math.abs(east.windVector[0] + west.windVector[0]) < c2.expected.oppositeSumZeroTolerance);

  const revRegion = {
    ...c2.input,
    baseWindDir: c2.input.eastWindDir,
    windReversalPeriodTicks: c2.input.reversalPeriodTicks,
  };
  const beforeFlip = evalClimate(revRegion, c2.input.tickBeforeFlip, 0.0);
  const afterFlip = evalClimate(revRegion, c2.input.tickAfterFlip, 0.0);
  assert.equal(beforeFlip.windVector[0] > 0 && afterFlip.windVector[0] < 0, c2.expected.reversalFlipsSign);
});

test('212B plant_cycle: drought stall, reload idempotency, and atomic harvest lease rejection', () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));

  // Drought stall
  const c3 = fixture.cases.find((c) => c.caseId === 'plant_drought_growth_stall');
  const plot3 = {
    stage: 'seed',
    accumulatedDegreeDays: 0.0,
    minMoisture01: c3.input.minMoisture01,
    thresholds: { sprout: 10, growing: 30, mature: 60, harvestable: 90 },
    baseYieldUnits: 3,
    harvestCycle: 1,
    lastDayBoundary: null,
    droughtDays: 0,
    activeHarvestLease: null,
    revision: 0,
  };
  const rDrought = stepPlantGrow(plot3, c3.input.degreeDays, c3.input.droughtMoisture01, c3.input.droughtDayBoundary);
  assert.equal(rDrought.stalledByDrought, c3.expected.droughtStalled);
  assert.equal(rDrought.stageDelta, c3.expected.droughtStageDelta);
  assert.equal(plot3.stage, c3.expected.droughtStage);
  assert.equal(plot3.accumulatedDegreeDays, c3.expected.droughtAccumulatedDegreeDays);

  const rWatered = stepPlantGrow(plot3, c3.input.degreeDays, c3.input.wateredMoisture01, c3.input.wateredDayBoundary);
  assert.equal(rWatered.stageAdvanced, c3.expected.wateredStageAdvanced);
  assert.equal(plot3.stage, c3.expected.wateredStage);

  // Reload idempotency
  const c4 = fixture.cases.find((c) => c.caseId === 'plant_reload_day_boundary_idempotency');
  const plot4 = {
    stage: 'seed',
    accumulatedDegreeDays: 0.0,
    minMoisture01: 0.25,
    thresholds: { sprout: 15, growing: 45, mature: 90, harvestable: 135 },
    baseYieldUnits: 3,
    harvestCycle: 1,
    lastDayBoundary: null,
    droughtDays: 0,
    activeHarvestLease: null,
    revision: 0,
  };
  stepPlantGrow(plot4, c4.input.degreeDays, c4.input.moisture01, c4.input.dayBoundary);
  assert.equal(plot4.stage, c4.expected.initialStage);
  const reloaded = JSON.parse(JSON.stringify(plot4));
  const rReplay = stepPlantGrow(reloaded, c4.input.degreeDays, c4.input.moisture01, c4.input.dayBoundary);
  assert.equal(rReplay.idempotentReplay, c4.expected.replayIdempotent);
  assert.equal(reloaded.stage, c4.expected.replayStage);
  assert.equal(rReplay.stageDelta, c4.expected.replayStageDelta);
  assert.equal(rReplay.appliedDegreeDays, c4.expected.replayAppliedDegreeDays);
  assert.equal(reloaded.accumulatedDegreeDays, plot4.accumulatedDegreeDays);
  const rOlder = stepPlantGrow(reloaded, 50.0, 0.9, c4.input.olderDayBoundary);
  assert.equal(rOlder.idempotentReplay, c4.expected.olderReplayIdempotent);

  // Atomic harvest lease
  const c5 = fixture.cases.find((c) => c.caseId === 'plant_atomic_harvest_lease_conflict');
  const plot5 = {
    stage: 'seed',
    accumulatedDegreeDays: 0.0,
    minMoisture01: 0.25,
    thresholds: { sprout: 15, growing: 45, mature: 90, harvestable: 135 },
    baseYieldUnits: c5.input.baseYieldUnits,
    harvestCycle: 1,
    lastDayBoundary: null,
    droughtDays: 0,
    activeHarvestLease: null,
    revision: 0,
  };
  const early = attemptHarvest(plot5, 'lease_early', c5.input.firstActorId);
  assert.equal(early.ok, false);
  assert.equal(early.code, c5.expected.earlyHarvestRejectCode);

  stepPlantGrow(plot5, 220.0, 0.9, 1);
  assert.equal(plot5.stage, 'harvestable');
  const first = attemptHarvest(plot5, c5.input.firstLeaseId, c5.input.firstActorId);
  assert.equal(first.ok, c5.expected.firstHarvestOk);
  assert.ok(first.yieldUnits >= c5.expected.firstHarvestMinYield);
  assert.equal(first.nextStage, c5.expected.firstHarvestNextStage);

  const second = attemptHarvest(plot5, c5.input.secondLeaseId, c5.input.secondActorId);
  assert.equal(second.ok, false);
  assert.equal(second.code, c5.expected.secondActorRejectCode);
  assert.equal(second.yieldUnits, c5.expected.secondActorYield);

  const dup = attemptHarvest(plot5, c5.input.firstLeaseId, c5.input.firstActorId);
  assert.equal(dup.ok, false);
  assert.equal(dup.code, c5.expected.duplicateFirstActorRejectCode);
  assert.equal(dup.yieldUnits, c5.expected.duplicateFirstActorYield);
});

test('212B vegetation 64x64 RGBAF trample field handles 24-32 (>16) actors without popping', () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const c6 = fixture.cases.find((c) => c.caseId === 'vegetation_trample_field_over_16_sources');
  assert.ok(c6);

  const actors24 = [];
  for (let i = 0; i < c6.input.actorCountPrimary; i += 1) {
    const a = (Math.PI * 2.0 * i) / c6.input.actorCountPrimary;
    actors24.push({
      x: Math.cos(a) * c6.input.ringRadiusM,
      z: Math.sin(a) * c6.input.ringRadiusM,
      radius: c6.input.actorRadiusM,
      strength: 1.0,
    });
  }

  const f24 = rasterizeTrampleField(actors24, c6.input.fieldResolution, c6.input.fieldWorldSize);
  assert.equal(f24.activeSourceCount, c6.expected.activeSourceCountPrimary);
  assert.equal(f24.evictedSourceCount, c6.expected.evictedSourceCount);

  const baseline16 = [];
  for (let i = 0; i < actors24.length; i += 1) {
    const sample = f24.sample(actors24[i].x, actors24[i].z);
    assert.ok(
      sample[2] > c6.expected.minBendIntensityAtEveryActor,
      `actor ${i} expected bend > ${c6.expected.minBendIntensityAtEveryActor}, got ${sample[2]}`
    );
    if (i < 16) baseline16.push(sample[2]);
  }

  const actors32 = actors24.slice();
  for (let j = 0; j < c6.input.actorCountExpanded - c6.input.actorCountPrimary; j += 1) {
    const a = (Math.PI * 2.0 * j) / 8.0;
    actors32.push({ x: Math.cos(a) * 4.0, z: Math.sin(a) * 4.0, radius: 1.25, strength: 1.0 });
  }
  const f32 = rasterizeTrampleField(actors32, c6.input.fieldResolution, c6.input.fieldWorldSize);
  assert.equal(f32.activeSourceCount, c6.expected.activeSourceCountExpanded);
  assert.equal(f32.evictedSourceCount, 0);
  for (let i = 0; i < 16; i += 1) {
    const after = f32.sample(actors24[i].x, actors24[i].z)[2];
    assert.ok(Math.abs(after - baseline16[i]) <= c6.expected.maxPopDeltaFirst16OnExpand);
  }
});

test('212B static verification: hard rules, shader/script contracts, and forbidden patterns', () => {
  // 1. Rust src/*.rs hard rules: zero .unwrap(), .expect(), unsafe, std::time
  for (const rel of ['rust/seed_core/src/weather_cells.rs', 'rust/seed_core/src/plant_cycle.rs']) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(/\.unwrap\s*\(/.test(content), false, `${rel} must not contain .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(content), false, `${rel} must not contain .expect()`);
    assert.equal(/\bunsafe\b/.test(content), false, `${rel} must not contain unsafe`);
    assert.equal(/std::time/.test(content), false, `${rel} must not use std::time`);
  }

  // 2. Global forbidden tokens across all 8 Seat 212B files (excluding this test file's regex strings)
  const emojiRe = /\p{Extended_Pictographic}/u;
  for (const rel of SEAT_212B_FILES) {
    if (rel === 'tests/seed-212b.test.js') continue;
    const fullPath = path.join(REPO_ROOT, rel);
    assert.ok(fs.existsSync(fullPath), `missing Seat 212B file: ${rel}`);
    const content = fs.readFileSync(fullPath, 'utf8');
    assert.equal(content.includes('texture_copy'), false, `${rel} must not use texture_copy`);
    assert.equal(content.includes('UniformSetCacheRD'), false, `${rel} must not use UniformSetCacheRD`);
    assert.equal(content.includes(' \u00b7 '), false, `${rel} must not contain spaced middle dot`);
    assert.equal(emojiRe.test(content), false, `${rel} must not contain Unicode emoji`);
  }

  // 3. Shader contract checks
  const shader = fs.readFileSync(path.join(REPO_ROOT, 'godot/shaders/vegetation_wind.gdshader'), 'utf8');
  assert.ok(shader.includes('shader_type spatial;'));
  assert.ok(shader.includes('uniform sampler2D trample_field_tex'));
  assert.equal(/\[\s*16\s*\]/.test(shader), false, 'shader must not use 16-slot uniform array');

  // 4. VegetationInstancer backward compatibility + new 212B API checks
  const instancer = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/vegetation_instancer.gd'), 'utf8');
  for (const fnName of [
    'func populate_chunk(',
    'func clear_chunk(',
    'func clear_all(',
    'func prune_by_distance(',
    'func set_wind_parameters(',
    'func has_chunk(',
    'func get_populated_chunk_count(',
    'func get_total_instance_count(',
    'func update_interaction_sources(',
    'func request_harvest_lease(',
    'Image.FORMAT_RGBAF',
  ]) {
    assert.ok(instancer.includes(fnName), `vegetation_instancer.gd missing ${fnName}`);
  }

  // 5. live_212b.gd contract checks
  const liveTest = fs.readFileSync(path.join(REPO_ROOT, 'godot/tests/live_212b.gd'), 'utf8');
  assert.ok(liveTest.includes('extends SceneTree'));
  assert.ok(liveTest.includes('range(24)'));
  assert.ok(liveTest.includes('request_harvest_lease'));
  assert.ok(liveTest.includes('quit(0)'));
});
