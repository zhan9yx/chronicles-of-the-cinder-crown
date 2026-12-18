import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '212a.json');
const SEMANTIC_TABLE_PATH = path.join(
  REPO_ROOT,
  'docs',
  'architecture_research',
  'semantic_material_table.json'
);
const BASELINE_SHA = '00598647ed3eebe462f87f26beb1d1d8dc729245';

const WATER_DENSITY_KG_M3 = 1000.0;
const CELL_WATER_CAPACITY_MG = 50000.0;
const WATER_LATENT_VAPORIZATION_J_PER_MG = 2.26;
const OIL_IGNITION_TEMP_C = 180.0;
const OIL_BURN_RATE_MG_S = 180.0;
const OIL_FUEL_ENERGY_MJ_KG = 42.0;
const SURFACE_FLAME_THERMAL_MASS_J_PER_K = 25.0;
const MAX_ICE_THICKNESS_M = 10.0;
const MAX_CHARGE_V = 100000.0;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function clamp(v, min, max) {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

function round6(v) {
  return Math.round(v * 1e6) / 1e6;
}

function loadMaterialRegistry() {
  const raw = JSON.parse(fs.readFileSync(SEMANTIC_TABLE_PATH, 'utf8'));
  const specsById = new Map();
  const idByKey = new Map();
  const aliases = new Map();

  for (const [alias, canonical] of Object.entries(raw.aliases || {})) {
    aliases.set(alias.toLowerCase(), canonical.toLowerCase());
  }

  for (const mat of raw.materials) {
    const keyLc = mat.key.toLowerCase();
    const isOil = keyLc === 'oil';
    const isWater = keyLc === 'water';
    const isIceOrSnow = keyLc === 'ice' || keyLc === 'snow';
    const isMagma = keyLc === 'magma';

    const burnMap = {
      oil: [180.0, 42.0],
      thatch: [220.0, 15.5],
      foliage: [195.0, 15.0],
      fabric: [140.0, 16.5],
      silk: [135.0, 16.0],
      feather: [150.0, 14.5],
      fur: [95.0, 14.0],
      timber: [55.0, 17.5],
      endgrain: [48.0, 17.5],
      scale: [12.0, 10.0],
      eyelid_skin: [8.0, 8.0],
      skin_living: [8.0, 8.0],
    };
    const [burnRateMgS, fuelEnergyMjKg] =
      burnMap[keyLc] || (mat.flammability01 > 0.05 && !isMagma ? [mat.flammability01 * 120.0, 15.0] : [0.0, 0.0]);

    const corrMap = {
      iron: 0.32,
      forged_metal: 0.42,
      metal: 0.38,
      brass: 0.78,
      plaster: 0.85,
      stone: 0.98,
      ashlar: 0.98,
      tile: 0.98,
      glass: 0.98,
      glaze: 0.98,
      emissive_rune: 0.98,
    };

    const cpMap = {
      water: 4186.0,
      ice: 2100.0,
      snow: 2100.0,
      oil: 2000.0,
      timber: 1700.0,
      endgrain: 1700.0,
      thatch: 1400.0,
      foliage: 1400.0,
      fabric: 1400.0,
      silk: 1400.0,
      fur: 1400.0,
      feather: 1400.0,
      iron: 450.0,
      metal: 450.0,
      forged_metal: 450.0,
      brass: 380.0,
      eye_cornea: 3500.0,
      eyelid_skin: 3500.0,
      skin_living: 3500.0,
      magma: 1200.0,
    };

    const spec = {
      id: mat.id,
      key: mat.key,
      densityKgM3: mat.densityKgM3,
      ignitionTempC: mat.burnTempC,
      burnRateMgS,
      fuelEnergyMjKg,
      thermalConductivity: mat.thermalConductivity,
      electricalConductivity: clamp(mat.conductivity01, 0, 1),
      corrosionResistance01: corrMap[keyLc] ?? 0.95,
      freezingPointC: isWater || isIceOrSnow ? 0.0 : isOil ? -25.0 : isMagma ? 700.0 : 0.0,
      oilFloatingDensity:
        mat.densityKgM3 > 0 && mat.densityKgM3 < WATER_DENSITY_KG_M3 && (isOil || mat.buoyancyFactor > 0),
      isHydrocarbonOil: isOil,
      moistureAbsorption01: clamp(mat.absorbency01, 0, 1),
      flammability01: clamp(mat.flammability01, 0, 1),
      specificHeatJKgK: cpMap[keyLc] ?? 840.0,
      isFluid: Boolean(mat.isFluidPlaceholder),
      isWaterLike: isWater || isIceOrSnow,
    };
    specsById.set(spec.id, spec);
    idByKey.set(keyLc, spec.id);
  }

  return {
    specsById,
    get(id) {
      return specsById.get(id) || null;
    },
    resolve(keyOrAlias) {
      const lc = String(keyOrAlias || '').trim().toLowerCase();
      const canonical = aliases.get(lc) || lc;
      const id = idByKey.get(canonical);
      return id !== undefined ? specsById.get(id) : null;
    },
  };
}

function makeCell(cellId, materialId, tempC, fuelMg, overrides = {}) {
  return {
    cellId,
    materialId,
    tempC: clamp(tempC, -273.15, 2500.0),
    moisture01: clamp(overrides.moisture01 ?? 0.0, 0, 1),
    fuelMg: clamp(fuelMg, 0, 1e9),
    char01: clamp(overrides.char01 ?? 0.0, 0, 1),
    oilFilmMg: clamp(overrides.oilFilmMg ?? 0.0, 0, 1e8),
    iceThicknessM: clamp(overrides.iceThicknessM ?? 0.0, 0, MAX_ICE_THICKNESS_M),
    corrosion01: clamp(overrides.corrosion01 ?? 0.0, 0, 1),
    oxygen01: clamp(overrides.oxygen01 ?? 1.0, 0, 1),
    chargeV: clamp(overrides.chargeV ?? 0.0, 0, MAX_CHARGE_V),
    lastCausalSeq: overrides.lastCausalSeq ?? 0,
  };
}

function effectiveConductivity(cell, spec) {
  const base = clamp(spec.electricalConductivity, 0, 1);
  if (cell.iceThicknessM > 0.01 && cell.moisture01 < 0.25 && base < 0.5) {
    return 0.05;
  }
  const wetCond = cell.moisture01 >= 0.25 || spec.key.toLowerCase() === 'water' ? 0.8 : 0.0;
  return Math.max(base, wetCond);
}

function reactCell(cell, neighbors, weather, registry, dtS, causalId) {
  const base = { ...cell };
  if (!Number.isFinite(dtS) || dtS <= 0 || (causalId !== 0 && causalId <= base.lastCausalSeq)) {
    return {
      cellId: base.cellId,
      causalId,
      idempotentNoop: true,
      nextState: base,
      fuelConsumedMg: 0,
      oilConsumedMg: 0,
      waterEvaporatedMg: 0,
      heatReleasedJ: 0,
      heatAbsorbedJ: 0,
      ignited: false,
      oilBurning: false,
      quenched: false,
      triggeredRules: [],
    };
  }

  const spec = registry.get(base.materialId);
  const wx = {
    ambientTempC: weather.ambientTempC ?? 20.0,
    wind: weather.wind ?? [0, 0, 0],
    rainRateMS: weather.rainRateMS ?? 0.0,
    humidity01: weather.humidity01 ?? 0.5,
  };
  const windSpeed = Math.hypot(wx.wind[0], wx.wind[1], wx.wind[2]);
  const dt = Math.min(dtS, 60.0);

  // Canonical ascending sort by cellId for bit-identical commutativity.
  const sortedNeighbors = [...neighbors].sort((a, b) => a.cellId - b.cellId);

  const next = { ...base };
  const triggeredRules = [];
  let fuelConsumedMg = 0;
  let oilConsumedMg = 0;
  let waterEvaporatedMg = 0;
  let heatReleasedJ = 0;
  let heatAbsorbedJ = 0;
  let ignited = false;
  let oilBurning = false;
  let quenched = false;

  let neighborTempSum = 0;
  let maxNeighborTempC = base.tempC;
  let hotNeighborDrive = 0;
  let wetNeighborCount = 0;
  let maxConductedV = 0;
  const selfCond = effectiveConductivity(base, spec);

  for (const n of sortedNeighbors) {
    neighborTempSum += n.tempC;
    if (n.tempC > maxNeighborTempC) maxNeighborTempC = n.tempC;
    if (n.tempC > base.tempC && n.tempC >= 160.0) {
      hotNeighborDrive += n.tempC - base.tempC;
    }
    const ns = registry.get(n.materialId);
    if ((ns && ns.key.toLowerCase() === 'water') || n.moisture01 >= 0.65) {
      wetNeighborCount += 1;
    }
    if (ns) {
      const nCond = effectiveConductivity(n, ns);
      if (selfCond >= 0.35 && nCond >= 0.35 && n.chargeV > 1.0) {
        const pathEff = clamp(Math.min(selfCond, nCond) * 0.92, 0.1, 0.95);
        const prop = n.chargeV * pathEff;
        if (prop > maxConductedV) maxConductedV = prop;
      }
    }
  }

  const condFactor = Math.min(0.08 + 0.015 * Math.min(spec.thermalConductivity, 40.0), 0.65);
  if (sortedNeighbors.length > 0) {
    const avgNTemp = neighborTempSum / sortedNeighbors.length;
    next.tempC += (avgNTemp - next.tempC) * Math.min(condFactor * dt, 0.75);
  }
  if (hotNeighborDrive > 0) {
    const windHeatBoost = 1.0 + Math.min(windSpeed * 0.12, 1.5);
    next.tempC += Math.min(hotNeighborDrive * 0.28 * windHeatBoost * dt, 450.0);
  }

  const ambientRelax = Math.min((0.06 + 0.01 * windSpeed) * dt, 0.5);
  next.tempC += (wx.ambientTempC - next.tempC) * ambientRelax;

  const bulkThermalMass = Math.max(spec.specificHeatJKgK * 0.25, 150.0);

  // Rule 1: Phase change
  if (next.tempC <= spec.freezingPointC && (next.moisture01 > 0.05 || spec.isWaterLike)) {
    const freezeDrive = Math.max(spec.freezingPointC - next.tempC, 0.1);
    const dIce = Math.min(freezeDrive * 0.004 * dt, MAX_ICE_THICKNESS_M - next.iceThicknessM);
    if (dIce > 0) {
      next.iceThicknessM += dIce;
      next.moisture01 = Math.max(0, next.moisture01 - dIce * 2.0);
      triggeredRules.push('PhaseFreeze');
    }
  } else if (next.iceThicknessM > 0 && next.tempC > spec.freezingPointC) {
    const meltDrive = next.tempC - spec.freezingPointC;
    const dIce = Math.min(meltDrive * 0.005 * dt, next.iceThicknessM);
    if (dIce > 0) {
      next.iceThicknessM = Math.max(0, next.iceThicknessM - dIce);
      next.moisture01 = Math.min(1, next.moisture01 + dIce * 2.5);
      heatAbsorbedJ += dIce * 100000.0 * 0.334;
      next.tempC = Math.max(spec.freezingPointC, next.tempC - Math.min(meltDrive * 0.35, 15.0));
      triggeredRules.push('PhaseMelt');
    }
  }

  if (next.moisture01 > 0 && next.tempC >= 100.0 && !spec.isHydrocarbonOil && next.oilFilmMg <= 0) {
    const availMg = next.moisture01 * CELL_WATER_CAPACITY_MG;
    const boilDrive = Math.max(next.tempC - 95.0, 1.0);
    const evapMg = Math.min(boilDrive * 65.0 * dt, availMg);
    if (evapMg > 0) {
      waterEvaporatedMg += evapMg;
      const latentJ = evapMg * WATER_LATENT_VAPORIZATION_J_PER_MG;
      heatAbsorbedJ += latentJ;
      next.moisture01 = Math.max(0, availMg - evapMg) / CELL_WATER_CAPACITY_MG;
      next.tempC = Math.max(100.0, next.tempC - latentJ / bulkThermalMass);
      if (next.moisture01 > 0.05) {
        next.tempC = Math.min(next.tempC, 105.0);
      }
      triggeredRules.push('PhaseBoil');
    }
  }

  // Rule 2: Quench / wetting
  let wetted = false;
  if (wx.rainRateMS > 0 && next.iceThicknessM <= 0) {
    const gain = wx.rainRateMS * (25.0 + 40.0 * spec.moistureAbsorption01) * dt;
    if (gain > 0) {
      next.moisture01 = Math.min(1, next.moisture01 + gain);
      wetted = true;
    }
  }
  if (wetNeighborCount > 0 && spec.moistureAbsorption01 > 0.05 && next.tempC < 100.0) {
    const capGain = spec.moistureAbsorption01 * 0.04 * Math.min(wetNeighborCount, 4) * dt;
    if (capGain > 0) {
      next.moisture01 = Math.min(1, next.moisture01 + capGain);
      wetted = true;
    }
  }
  const hasOilFuel = next.oilFilmMg > 0 || (spec.isHydrocarbonOil && next.fuelMg > 0);
  if (next.moisture01 >= 0.35 && !hasOilFuel && next.tempC >= spec.ignitionTempC) {
    quenched = true;
    next.tempC = Math.min(next.tempC, 100.0);
    triggeredRules.push('QuenchWetting');
  } else if (wetted && next.moisture01 >= 0.35 && !hasOilFuel) {
    triggeredRules.push('QuenchWetting');
  }

  // Rule 3: Solid combustion
  if (
    !spec.isHydrocarbonOil &&
    spec.flammability01 > 0.05 &&
    spec.burnRateMgS > 0 &&
    next.fuelMg > 0 &&
    next.oxygen01 > 0.08 &&
    next.moisture01 < 0.35 &&
    next.iceThicknessM <= 0 &&
    next.tempC >= spec.ignitionTempC
  ) {
    const windBoost = 1.0 + Math.min(windSpeed * 0.12, 1.5);
    const dryFactor = clamp(1.0 - next.moisture01 / 0.35, 0.15, 1.0);
    const burnMg = Math.min(spec.burnRateMgS * windBoost * dryFactor * next.oxygen01 * dt, next.fuelMg);
    if (burnMg > 0) {
      next.fuelMg = Math.max(0, next.fuelMg - burnMg);
      fuelConsumedMg += burnMg;
      const combustionJ = burnMg * spec.fuelEnergyMjKg;
      heatReleasedJ += combustionJ;
      next.char01 = Math.min(1, next.char01 + (burnMg / Math.max(base.fuelMg, 100.0)) * 0.85);
      next.oxygen01 = Math.max(0.05, next.oxygen01 - burnMg * 0.00025);
      next.tempC = Math.min(950.0, next.tempC + Math.min(combustionJ / SURFACE_FLAME_THERMAL_MASS_J_PER_K, 350.0));
      ignited = true;
      triggeredRules.push('Combustion');
    }
  }

  // Rule 4: Oil-on-water floating burn
  const oilTriggerTemp = Math.max(next.tempC, maxNeighborTempC);
  if (hasOilFuel && next.oxygen01 > 0.08 && oilTriggerTemp >= OIL_IGNITION_TEMP_C) {
    const windBoost = 1.0 + Math.min(windSpeed * 0.1, 1.2);
    if (next.oilFilmMg > 0) {
      const burnMg = Math.min(OIL_BURN_RATE_MG_S * windBoost * next.oxygen01 * dt, next.oilFilmMg);
      if (burnMg > 0) {
        next.oilFilmMg = Math.max(0, next.oilFilmMg - burnMg);
        oilConsumedMg += burnMg;
        fuelConsumedMg += burnMg;
        const oilJ = burnMg * OIL_FUEL_ENERGY_MJ_KG;
        heatReleasedJ += oilJ;
        next.oxygen01 = Math.max(0.05, next.oxygen01 - burnMg * 0.0003);
        next.tempC = Math.min(900.0, Math.max(next.tempC, 220.0) + Math.min(oilJ / SURFACE_FLAME_THERMAL_MASS_J_PER_K, 260.0));
        oilBurning = true;
        triggeredRules.push('OilFloatingBurn');
      }
    }
  }

  if (!ignited && !oilBurning && next.oxygen01 < 1.0) {
    next.oxygen01 = Math.min(1.0, next.oxygen01 + (0.15 + 0.05 * windSpeed) * dt);
  }

  // Rule 5: Electrical conduction
  const postCond = effectiveConductivity(next, spec);
  if (postCond >= 0.35 && maxConductedV > next.chargeV) {
    next.chargeV = Math.min(maxConductedV, MAX_CHARGE_V);
    triggeredRules.push('ElectricConduction');
  } else if (maxConductedV <= 0 && next.chargeV > 0) {
    next.chargeV = Math.max(0, next.chargeV * (1.0 - Math.min(0.35 * dt, 0.95)));
  }

  // Rule 6: Corrosion
  if (spec.corrosionResistance01 < 0.9 && (next.moisture01 > 0.2 || wx.humidity01 > 0.65 || wx.rainRateMS > 0)) {
    const wetDrive = Math.max(next.moisture01, wx.humidity01 * 0.6);
    const dCorr = (1.0 - spec.corrosionResistance01) * wetDrive * 0.005 * dt;
    if (dCorr > 0) {
      next.corrosion01 = Math.min(1.0, next.corrosion01 + dCorr);
      triggeredRules.push('Corrosion');
    }
  }

  if (causalId !== 0) {
    next.lastCausalSeq = causalId;
  }

  return {
    cellId: next.cellId,
    causalId,
    idempotentNoop: false,
    nextState: next,
    fuelConsumedMg: round6(fuelConsumedMg),
    oilConsumedMg: round6(oilConsumedMg),
    waterEvaporatedMg: round6(waterEvaporatedMg),
    heatReleasedJ: round6(heatReleasedJ),
    heatAbsorbedJ: round6(heatAbsorbedJ),
    ignited,
    oilBurning,
    quenched,
    triggeredRules,
  };
}

export function record212aFixture() {
  const reg = loadMaterialRegistry();
  const cases = [];

  // 1. 32 semantic materials registry incl. IDs 30/31/32 and oil floating density
  cases.push({
    caseId: 'material_registry_32_including_eye_and_skin',
    input: { table: 'docs/architecture_research/semantic_material_table.json' },
    expected: {
      materialCount: reg.specsById.size,
      id30Key: reg.get(30).key,
      id31Key: reg.get(31).key,
      id32Key: reg.get(32).key,
      oilDensityKgM3: reg.resolve('oil').densityKgM3,
      oilFloatsOnWater: reg.resolve('oil').oilFloatingDensity,
      grassCanonicalKey: reg.resolve('grass').key,
    },
  });

  // 2. Wet wood flame-retardation vs dry wood ignition
  const woodId = reg.resolve('timber').id;
  const ember = makeCell(1, woodId, 620.0, 5000.0);
  let wetWood = makeCell(2, woodId, 40.0, 2000.0, { moisture01: 0.85 });
  let dryWood = makeCell(3, woodId, 40.0, 2000.0, { moisture01: 0.0 });
  let wetEvapTotal = 0;
  let wetIgnited = false;
  let dryIgnited = false;
  for (let step = 1; step <= 3; step += 1) {
    const wd = reactCell(wetWood, [ember], {}, reg, 1.0, step);
    wetEvapTotal += wd.waterEvaporatedMg;
    if (wd.ignited) wetIgnited = true;
    wetWood = wd.nextState;

    const dd = reactCell(dryWood, [ember], {}, reg, 1.0, step);
    if (dd.ignited) dryIgnited = true;
    dryWood = dd.nextState;
  }
  cases.push({
    caseId: 'wet_wood_flame_retardant_vs_dry_wood',
    input: { woodId, emberTempC: 620.0, initialWetMoisture01: 0.85, steps: 3 },
    expected: {
      wetIgnited,
      dryIgnited,
      wetEvaporatedMg: round6(wetEvapTotal),
      wetFinalTempC: round6(wetWood.tempC),
      dryFinalTempC: round6(dryWood.tempC),
    },
  });

  // 3. Dry grass rapid burn
  const grassId = reg.resolve('grass').id;
  const dryGrass = makeCell(20, grassId, 340.0, 1000.0);
  const grassStep = reactCell(
    dryGrass,
    [],
    { ambientTempC: 28.0, wind: [4.0, 0.0, 0.0], humidity01: 0.2 },
    reg,
    1.0,
    1
  );
  cases.push({
    caseId: 'dry_grass_fast_burn',
    input: { grassId, initialTempC: 340.0, fuelMg: 1000.0, windMS: 4.0 },
    expected: {
      ignited: grassStep.ignited,
      fuelConsumedMg: grassStep.fuelConsumedMg,
      heatReleasedJ: grassStep.heatReleasedJ,
      finalTempC: round6(grassStep.nextState.tempC),
    },
  });

  // 4. Oil-on-water floating burn until fuel depletes
  const waterId = reg.resolve('water').id;
  let oilCell = makeCell(30, waterId, 220.0, 0.0, { moisture01: 1.0, oilFilmMg: 450.0 });
  let oilBurnSteps = 0;
  let totalOilBurned = 0;
  let totalOilHeat = 0;
  for (let step = 1; step <= 10; step += 1) {
    const d = reactCell(oilCell, [], {}, reg, 1.0, step);
    if (d.oilBurning) oilBurnSteps += 1;
    totalOilBurned += d.oilConsumedMg;
    totalOilHeat += d.heatReleasedJ;
    oilCell = d.nextState;
  }
  const postDepletion = reactCell(oilCell, [], {}, reg, 1.0, 11);
  cases.push({
    caseId: 'oil_on_water_floating_burn_depletion',
    input: { waterId, initialOilFilmMg: 450.0, initialTempC: 220.0 },
    expected: {
      oilBurnSteps,
      totalOilBurnedMg: round6(totalOilBurned),
      remainingOilFilmMg: round6(oilCell.oilFilmMg),
      totalHeatReleasedJ: round6(totalOilHeat),
      postDepletionHeatJ: postDepletion.heatReleasedJ,
    },
  });

  // 5. Water electrical conduction chain + dry stone insulator
  const stoneId = reg.resolve('stone').id;
  const elecSrc = makeCell(40, waterId, 20.0, 0.0, { moisture01: 1.0, chargeV: 240.0 });
  const elecMid = makeCell(41, waterId, 20.0, 0.0, { moisture01: 1.0 });
  const elecIns = makeCell(42, stoneId, 20.0, 0.0);
  const condMid = reactCell(elecMid, [elecSrc], {}, reg, 0.5, 1);
  const condIns = reactCell(elecIns, [condMid.nextState], {}, reg, 0.5, 2);
  cases.push({
    caseId: 'water_electrical_conduction_and_insulator',
    input: { sourceV: 240.0, waterId, stoneId },
    expected: {
      conductedWaterV: round6(condMid.nextState.chargeV),
      insulatorStoneV: round6(condIns.nextState.chargeV),
    },
  });

  // 6. Ice bridge freeze and melt
  let iceCell = makeCell(50, waterId, -2.0, 0.0, { moisture01: 1.0 });
  for (let step = 1; step <= 5; step += 1) {
    iceCell = reactCell(iceCell, [], { ambientTempC: -20.0, wind: [2, 0, 0] }, reg, 1.0, step).nextState;
  }
  const peakIceM = round6(iceCell.iceThicknessM);
  for (let step = 6; step <= 15; step += 1) {
    iceCell = reactCell(iceCell, [], { ambientTempC: 30.0, wind: [1, 0, 0] }, reg, 1.0, step).nextState;
  }
  cases.push({
    caseId: 'ice_bridge_freeze_and_melt',
    input: { waterId, freezeAmbientC: -20.0, meltAmbientC: 30.0 },
    expected: {
      peakIceThicknessM: peakIceM,
      meltedIceThicknessM: round6(iceCell.iceThicknessM),
      meltedMoisture01: round6(iceCell.moisture01),
    },
  });

  // 7. Idempotent repeated causal_id creates 0 energy
  const burnOnce = reactCell(makeCell(60, grassId, 350.0, 1000.0), [], {}, reg, 1.0, 42);
  const burnRepeat = reactCell(burnOnce.nextState, [], {}, reg, 1.0, 42);
  const burnZeroDt = reactCell(burnOnce.nextState, [], {}, reg, 0.0, 43);
  cases.push({
    caseId: 'idempotent_repeated_causal_id_zero_energy',
    input: { causalId: 42 },
    expected: {
      firstHeatJ: burnOnce.heatReleasedJ,
      repeatNoop: burnRepeat.idempotentNoop,
      repeatHeatJ: burnRepeat.heatReleasedJ,
      repeatFuelMg: burnRepeat.fuelConsumedMg,
      zeroDtNoop: burnZeroDt.idempotentNoop,
      zeroDtHeatJ: burnZeroDt.heatReleasedJ,
    },
  });

  // 8. Reversed neighbor order yields bit-identical output
  const ironId = reg.resolve('iron').id;
  const target = makeCell(100, woodId, 180.0, 2000.0, { moisture01: 0.2 });
  const n1 = makeCell(101, woodId, 520.0, 1500.0);
  const n2 = makeCell(102, waterId, 15.0, 0.0, { moisture01: 1.0, chargeV: 120.0 });
  const n3 = makeCell(103, ironId, 310.0, 0.0, { chargeV: 200.0 });
  const n4 = makeCell(104, woodId, 40.0, 800.0);
  const fwd = reactCell(target, [n1, n2, n3, n4], { wind: [3.0, 0.0, -1.5] }, reg, 0.5, 99);
  const rev = reactCell(target, [n4, n3, n2, n1], { wind: [3.0, 0.0, -1.5] }, reg, 0.5, 99);
  assert.deepEqual(fwd, rev);
  cases.push({
    caseId: 'reversed_neighbor_order_bit_identical',
    input: { neighborIdsForward: [101, 102, 103, 104], neighborIdsReversed: [104, 103, 102, 101] },
    expected: {
      bitIdentical: true,
      nextTempC: round6(fwd.nextState.tempC),
      fuelConsumedMg: fwd.fuelConsumedMg,
      heatReleasedJ: fwd.heatReleasedJ,
      waterEvaporatedMg: fwd.waterEvaporatedMg,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'chemistry_212a',
    status: 'recorded',
    version: 1,
    cases,
  };
  const canonicalPayload = JSON.stringify(body);
  return {
    ...body,
    sha256: sha256Hex(canonicalPayload),
  };
}

export function verify212aFixture(fixtureObj) {
  const fresh = record212aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'chemistry_212a');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_212A === '1') {
  const payload = `${JSON.stringify(record212aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('212A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-212a-'));
  try {
    const rec1 = `${JSON.stringify(record212aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record212aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/212a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 212a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify212aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('212A physics invariants: wet wood, dry grass, oil-on-water, water conduction, ice, idempotency, commutativity', () => {
  const fixture = record212aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const mat = byId.get('material_registry_32_including_eye_and_skin');
  assert.equal(mat.materialCount, 32);
  assert.equal(mat.id30Key, 'eye_cornea');
  assert.equal(mat.id31Key, 'eyelid_skin');
  assert.equal(mat.id32Key, 'skin_living');
  assert.equal(mat.oilFloatsOnWater, true);

  const wood = byId.get('wet_wood_flame_retardant_vs_dry_wood');
  assert.equal(wood.wetIgnited, false);
  assert.equal(wood.dryIgnited, true);
  assert.ok(wood.wetEvaporatedMg > 0);
  assert.ok(wood.wetFinalTempC <= 110.0, 'wet wood temp must stay pinned near boiling');

  const grass = byId.get('dry_grass_fast_burn');
  assert.equal(grass.ignited, true);
  assert.ok(grass.heatReleasedJ > 0);

  const oil = byId.get('oil_on_water_floating_burn_depletion');
  assert.ok(oil.oilBurnSteps >= 2);
  assert.equal(oil.remainingOilFilmMg, 0);
  assert.equal(oil.postDepletionHeatJ, 0);

  const elec = byId.get('water_electrical_conduction_and_insulator');
  assert.ok(elec.conductedWaterV > 100);
  assert.equal(elec.insulatorStoneV, 0);

  const ice = byId.get('ice_bridge_freeze_and_melt');
  assert.ok(ice.peakIceThicknessM > 0.05);
  assert.ok(ice.meltedIceThicknessM < ice.peakIceThicknessM);

  const idem = byId.get('idempotent_repeated_causal_id_zero_energy');
  assert.ok(idem.firstHeatJ > 0);
  assert.equal(idem.repeatNoop, true);
  assert.equal(idem.repeatHeatJ, 0);
  assert.equal(idem.zeroDtNoop, true);
  assert.equal(idem.zeroDtHeatJ, 0);

  const comm = byId.get('reversed_neighbor_order_bit_identical');
  assert.equal(comm.bitIdentical, true);
});

test('212A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record212aFixture();
  const target = tampered.cases.find((c) => c.caseId === 'oil_on_water_floating_burn_depletion');
  assert.ok(target, 'expected oil_on_water_floating_burn_depletion case');
  target.expected.remainingOilFilmMg = 12.5;
  assert.throws(() => verify212aFixture(tampered));
});
