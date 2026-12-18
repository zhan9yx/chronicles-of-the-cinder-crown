#!/usr/bin/env node
/**
 * @file scripts/export/physics-reference.mjs
 * Session 0 M2 Wave 216B: Analytical Physics Reference Benchmark Exporter.
 *
 * Generates deterministic SI-unit analytical ground-truth reference series for
 * all 6 physical benchmarks and writes `rust/seed_core/fixtures/native/216b.json`
 * with canonical JSON + SHA-256 integrity hash.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const BASELINE_SHA = '00598647ed3eebe462f87f26beb1d1d8dc729245';
export const DEFAULT_OUTPUT_PATH = path.join(
  REPO_ROOT,
  'rust',
  'seed_core',
  'fixtures',
  'native',
  '216b.json'
);

const G_M_S2 = 9.81;
const RHO_WATER_KG_M3 = 1000.0;

export const BENCHMARK_UNITS = Object.freeze({
  hydrostatic_tank: Object.freeze({
    depth_m: 'm',
    pressure_pa: 'Pa',
    mass_mg: 'mg',
  }),
  rectangular_weir: Object.freeze({
    head_m: 'm',
    discharge_m3_s: 'm^3/s',
    reservoir_mass_mg: 'mg',
    downstream_mass_mg: 'mg',
    total_mass_mg: 'mg',
  }),
  swe_wave_speed: Object.freeze({
    depth_m: 'm',
    wave_celerity_m_s: 'm/s',
  }),
  waterwheel_torque_work: Object.freeze({
    mass_flow_kg_s: 'kg/s',
    drive_torque_nm: 'N*m',
    omega_rad_s: 'rad/s',
    work_j: 'J',
    cumulative_work_j: 'J',
  }),
  buoyancy_equilibrium: Object.freeze({
    rho_obj_kg_m3: 'kg/m^3',
    equilibrium_draft_m: 'm',
    submerged_volume_m3: 'm^3',
    buoyancy_force_n: 'N',
    weight_force_n: 'N',
  }),
  cloth_damping: Object.freeze({
    time_s: 's',
    total_energy_j: 'J',
    external_wind_m_s: 'm/s',
    pin_drift_m: 'm',
  }),
});

function round6(value) {
  return Math.round(value * 1e6) / 1e6;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  const entries = keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`);
  return `{${entries.join(',')}}`;
}

function buildHydrostaticTank() {
  const depths = [0.0, 0.5, 1.0, 1.5, 2.0];
  const totalMassMg = 4000000000; // 4000 kg = 2.0 m^2 * 2.0 m * 1000 kg/m^3
  const samples = depths.map((h, tick) => ({
    tick,
    depth_m: round6(h),
    pressure_pa: round6(RHO_WATER_KG_M3 * G_M_S2 * h),
    mass_mg: totalMassMg,
  }));

  return {
    name: 'hydrostatic_tank',
    formula: 'P(h) = rho * g * h',
    parameters: {
      rho_kg_m3: RHO_WATER_KG_M3,
      g_m_s2: G_M_S2,
      tank_area_m2: 2.0,
      column_height_m: 2.0,
      initial_mass_mg: totalMassMg,
    },
    units: { ...BENCHMARK_UNITS.hydrostatic_tank },
    tolerances: {
      relTol: 0.005,
      absTol: 1e-4,
    },
    massConservation: {
      field: 'mass_mg',
      expectedTotalMg: totalMassMg,
      maxRelError: 0.005,
    },
    samples,
  };
}

function buildRectangularWeir() {
  const cd = 0.62;
  const widthM = 1.2;
  const dtS = 0.5;
  const totalMassMg = 10000000000; // 10000 kg ledger
  const heads = [0.4, 0.35, 0.3, 0.25, 0.2];
  let reservoirMassMg = totalMassMg;
  let downstreamMassMg = 0;

  const samples = heads.map((headM, tick) => {
    const dischargeM3S = (2.0 / 3.0) * cd * widthM * Math.sqrt(2.0 * G_M_S2) * Math.pow(headM, 1.5);
    const transferMg = Math.round(dischargeM3S * RHO_WATER_KG_M3 * dtS * 1e6);
    reservoirMassMg -= transferMg;
    downstreamMassMg += transferMg;
    return {
      tick,
      head_m: round6(headM),
      discharge_m3_s: round6(dischargeM3S),
      reservoir_mass_mg: reservoirMassMg,
      downstream_mass_mg: downstreamMassMg,
      total_mass_mg: reservoirMassMg + downstreamMassMg,
    };
  });

  return {
    name: 'rectangular_weir',
    formula: 'Q = (2/3) * Cd * b * sqrt(2 * g) * H^(3/2)',
    parameters: {
      cd,
      crest_width_m: widthM,
      g_m_s2: G_M_S2,
      rho_kg_m3: RHO_WATER_KG_M3,
      dt_s: dtS,
      total_mass_mg: totalMassMg,
    },
    units: { ...BENCHMARK_UNITS.rectangular_weir },
    tolerances: {
      relTol: 0.005,
      absTol: 1e-5,
    },
    massConservation: {
      field: 'total_mass_mg',
      sumFields: ['reservoir_mass_mg', 'downstream_mass_mg'],
      expectedTotalMg: totalMassMg,
      maxRelError: 0.005,
    },
    samples,
  };
}

function buildSweWaveSpeed() {
  const depths = [0.25, 0.5, 1.0, 2.0];
  const samples = depths.map((h, tick) => ({
    tick,
    depth_m: round6(h),
    wave_celerity_m_s: round6(Math.sqrt(G_M_S2 * h)),
  }));

  return {
    name: 'swe_wave_speed',
    formula: 'c = sqrt(g * h)',
    parameters: {
      g_m_s2: G_M_S2,
      depths_m: depths,
    },
    units: { ...BENCHMARK_UNITS.swe_wave_speed },
    tolerances: {
      relTol: 0.005,
      absTol: 1e-5,
    },
    samples,
  };
}

function buildWaterwheelTorqueWork() {
  const radiusM = 1.5;
  const jetVelocityMS = 4.0;
  const inertiaKgM2 = 12.0;
  const dtS = 0.25;
  const phasePlan = [
    { phase: 'dry', massFlowKgS: 0.0 },
    { phase: 'dry', massFlowKgS: 0.0 },
    { phase: 'wet', massFlowKgS: 25.0 },
    { phase: 'wet', massFlowKgS: 25.0 },
    { phase: 'wet', massFlowKgS: 25.0 },
    { phase: 'wet', massFlowKgS: 25.0 },
  ];

  let omega = 0.0;
  let cumulativeWorkJ = 0.0;

  const samples = phasePlan.map((step, tick) => {
    const torqueNm =
      step.massFlowKgS > 0.0 ? radiusM * step.massFlowKgS * (jetVelocityMS - omega * radiusM) : 0.0;
    const nextOmega = torqueNm !== 0.0 ? omega + (torqueNm / inertiaKgM2) * dtS : 0.0;
    const midOmega = 0.5 * (omega + nextOmega);
    const workJ = torqueNm * midOmega * dtS;
    omega = nextOmega;
    cumulativeWorkJ += workJ;
    return {
      tick,
      phase: step.phase,
      mass_flow_kg_s: round6(step.massFlowKgS),
      drive_torque_nm: round6(torqueNm),
      omega_rad_s: round6(omega),
      work_j: round6(workJ),
      cumulative_work_j: round6(cumulativeWorkJ),
    };
  });

  return {
    name: 'waterwheel_torque_work',
    formula: 'tau = r * m_dot * (v_j - omega * r); W = integral(tau * omega dt)',
    parameters: {
      radius_m: radiusM,
      jet_velocity_m_s: jetVelocityMS,
      inertia_kg_m2: inertiaKgM2,
      dt_s: dtS,
      dry_ticks: [0, 1],
      wet_ticks: [2, 3, 4, 5],
    },
    units: { ...BENCHMARK_UNITS.waterwheel_torque_work },
    tolerances: {
      relTol: 0.005,
      absTol: 1e-5,
    },
    samples,
  };
}

function buildBuoyancyEquilibrium() {
  const areaM2 = 1.0;
  const heightM = 1.0;
  const densities = [250.0, 500.0, 750.0, 900.0];

  const samples = densities.map((rhoObj, tick) => {
    const draftM = (rhoObj / RHO_WATER_KG_M3) * heightM;
    const submergedVolM3 = areaM2 * draftM;
    const buoyancyN = RHO_WATER_KG_M3 * submergedVolM3 * G_M_S2;
    const weightN = rhoObj * (areaM2 * heightM) * G_M_S2;
    return {
      tick,
      rho_obj_kg_m3: round6(rhoObj),
      equilibrium_draft_m: round6(draftM),
      submerged_volume_m3: round6(submergedVolM3),
      buoyancy_force_n: round6(buoyancyN),
      weight_force_n: round6(weightN),
    };
  });

  return {
    name: 'buoyancy_equilibrium',
    formula: 'F_b = rho_w * V_sub * g; d = (rho_obj / rho_w) * H',
    parameters: {
      rho_water_kg_m3: RHO_WATER_KG_M3,
      g_m_s2: G_M_S2,
      footprint_area_m2: areaM2,
      height_m: heightM,
      object_densities_kg_m3: densities,
    },
    units: { ...BENCHMARK_UNITS.buoyancy_equilibrium },
    tolerances: {
      relTol: 0.005,
      absTol: 1e-4,
    },
    samples,
  };
}

function buildClothDamping() {
  const initialEnergyJ = 12.0;
  const dampingRatePerS = 0.65;
  const dtS = 0.2;
  const ticks = 6;
  const samples = [];

  for (let tick = 0; tick < ticks; tick += 1) {
    const timeS = tick * dtS;
    const energyJ = initialEnergyJ * Math.exp(-dampingRatePerS * timeS);
    samples.push({
      tick,
      time_s: round6(timeS),
      total_energy_j: round6(energyJ),
      external_wind_m_s: 0.0,
      pin_drift_m: 0.0,
    });
  }

  return {
    name: 'cloth_damping',
    formula: 'E(t) = E_0 * exp(-gamma * t), dE/dt <= 0 without wind, pin_drift_m == 0',
    parameters: {
      initial_energy_j: initialEnergyJ,
      damping_rate_per_s: dampingRatePerS,
      dt_s: dtS,
      external_wind_m_s: 0.0,
    },
    units: { ...BENCHMARK_UNITS.cloth_damping },
    tolerances: {
      relTol: 0.005,
      absTol: 1e-6,
    },
    samples,
  };
}

export function generatePhysicsReference() {
  const benchmarks = {
    hydrostatic_tank: buildHydrostaticTank(),
    rectangular_weir: buildRectangularWeir(),
    swe_wave_speed: buildSweWaveSpeed(),
    waterwheel_torque_work: buildWaterwheelTorqueWork(),
    buoyancy_equilibrium: buildBuoyancyEquilibrium(),
    cloth_damping: buildClothDamping(),
  };

  const units = {};
  for (const [name, spec] of Object.entries(benchmarks)) {
    units[name] = { ...spec.units };
  }

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'physics_reference_216b',
    status: 'recorded',
    version: 1,
    units,
    benchmarks,
  };

  const digest = sha256Hex(canonicalJson(body));
  return {
    ...body,
    sha256: digest,
  };
}

export function writePhysicsReference(outputPath = DEFAULT_OUTPUT_PATH) {
  const reference = generatePhysicsReference();
  const formatted = `${JSON.stringify(reference, null, 2)}\n`;
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, formatted, 'utf8');
  return {
    outputPath,
    sha256: reference.sha256,
    fileSha256: sha256Hex(formatted),
    reference,
  };
}

function parseCliArgs(argv) {
  let outPath = DEFAULT_OUTPUT_PATH;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--out' && i + 1 < argv.length) {
      outPath = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return { outPath };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { outPath } = parseCliArgs(process.argv.slice(2));
  const res = writePhysicsReference(outPath);
  console.log(
    JSON.stringify({
      ok: true,
      outputPath: path.relative(REPO_ROOT, res.outputPath),
      sha256: res.sha256,
      fileSha256: res.fileSha256,
      benchmarkCount: Object.keys(res.reference.benchmarks).length,
    })
  );
}
