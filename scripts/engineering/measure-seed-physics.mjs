#!/usr/bin/env node
/**
 * @file scripts/engineering/measure-seed-physics.mjs
 * Session 0 M2 Wave 216B: Quantitative Physics Measurement & Verification Gate.
 *
 * Compares a simulation run against the analytical reference fixture (`216b.json`)
 * and fails hard with pinpointed diagnostics on:
 *   - missing_frame (missing series or missing tick)
 *   - unit_mismatch
 *   - mass_conservation (> 0.5% relative error)
 *   - non_finite (NaN / Infinity / non-numeric)
 *   - fake_kinetic_spin (dry waterwheel spinning or generating work with 0 torque)
 *   - analytical_tolerance (deviation beyond tolerance or cloth energy/pin drift violation)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);

export const DEFAULT_MAX_MASS_REL_ERROR = 0.005;
export const DEFAULT_ANALYTICAL_REL_TOL = 0.005;
export const DEFAULT_ANALYTICAL_ABS_TOL = 1e-5;
const FAKE_SPIN_EPS = 1e-6;

function isValidFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeBenchmarksMap(container) {
  if (!container || typeof container !== 'object') {
    return {};
  }
  if (container.benchmarks && typeof container.benchmarks === 'object') {
    return container.benchmarks;
  }
  return container;
}

function resolveExpectedUnits(seriesName, refSeries, reference, explicitUnits) {
  if (explicitUnits && typeof explicitUnits === 'object' && explicitUnits[seriesName]) {
    return explicitUnits[seriesName];
  }
  if (reference && reference.units && reference.units[seriesName]) {
    return reference.units[seriesName];
  }
  if (refSeries && refSeries.units && typeof refSeries.units === 'object') {
    return refSeries.units;
  }
  return {};
}

function resolveRunUnits(seriesName, runSeries, run) {
  if (runSeries && runSeries.units && typeof runSeries.units === 'object') {
    return runSeries.units;
  }
  if (run && run.units && typeof run.units === 'object' && run.units[seriesName]) {
    return run.units[seriesName];
  }
  return null;
}

/**
 * Compare a physics simulation `run` against analytical `reference` under `units`.
 * Returns `{ ok, summary, seriesReports, failures }`.
 */
export function compareSeries(reference, run, units = null) {
  const failures = [];
  const seriesReports = {};
  const refBenchmarks = normalizeBenchmarksMap(reference);
  const runBenchmarks = normalizeBenchmarksMap(run);

  let maxMassRelError = 0.0;
  let totalTicksChecked = 0;

  for (const [seriesName, refSeries] of Object.entries(refBenchmarks)) {
    const refSamples = Array.isArray(refSeries?.samples) ? refSeries.samples : [];
    const runSeries = runBenchmarks[seriesName];
    const seriesFailuresBefore = failures.length;

    if (!runSeries || typeof runSeries !== 'object') {
      failures.push({
        series: seriesName,
        tick: null,
        boundary: 'missing_frame',
        reason: `missing benchmark series '${seriesName}'`,
      });
      seriesReports[seriesName] = { ok: false, ticksChecked: 0, failureCount: 1 };
      continue;
    }

    // 1. Unit contract verification
    const expectedUnits = resolveExpectedUnits(seriesName, refSeries, reference, units);
    const actualUnits = resolveRunUnits(seriesName, runSeries, run);
    for (const [field, expectedUnit] of Object.entries(expectedUnits)) {
      const actualUnit = actualUnits ? actualUnits[field] : undefined;
      if (actualUnit !== expectedUnit) {
        failures.push({
          series: seriesName,
          boundary: 'unit_mismatch',
          field,
          expected: expectedUnit,
          actual: actualUnit ?? null,
        });
      }
    }

    // 2. Index run samples by tick
    const runSamples = Array.isArray(runSeries.samples) ? runSeries.samples : null;
    if (!runSamples) {
      failures.push({
        series: seriesName,
        tick: null,
        boundary: 'missing_frame',
        reason: `series '${seriesName}' has no samples array`,
      });
      seriesReports[seriesName] = {
        ok: false,
        ticksChecked: 0,
        failureCount: failures.length - seriesFailuresBefore,
      };
      continue;
    }

    const runByTick = new Map();
    for (const sample of runSamples) {
      if (sample && typeof sample === 'object' && isValidFiniteNumber(sample.tick)) {
        runByTick.set(sample.tick, sample);
      }
    }

    const relTol = isValidFiniteNumber(refSeries?.tolerances?.relTol)
      ? refSeries.tolerances.relTol
      : DEFAULT_ANALYTICAL_REL_TOL;
    const absTol = isValidFiniteNumber(refSeries?.tolerances?.absTol)
      ? refSeries.tolerances.absTol
      : DEFAULT_ANALYTICAL_ABS_TOL;
    const massSpec = refSeries?.massConservation || null;
    const massMaxRel = isValidFiniteNumber(massSpec?.maxRelError)
      ? massSpec.maxRelError
      : DEFAULT_MAX_MASS_REL_ERROR;

    let ticksChecked = 0;
    let prevClothEnergy = null;

    for (const refSample of refSamples) {
      const tick = refSample.tick;
      const runSample = runByTick.get(tick);
      if (!runSample) {
        failures.push({
          series: seriesName,
          tick,
          boundary: 'missing_frame',
          reason: `missing tick ${tick} in series '${seriesName}'`,
        });
        continue;
      }

      ticksChecked += 1;
      totalTicksChecked += 1;

      // 3. Finite-number verification for every numeric field in reference sample
      let hasNonFinite = false;
      for (const [field, refVal] of Object.entries(refSample)) {
        if (field === 'tick' || typeof refVal !== 'number') {
          continue;
        }
        const runVal = runSample[field];
        if (!isValidFiniteNumber(runVal)) {
          hasNonFinite = true;
          failures.push({
            series: seriesName,
            tick,
            boundary: 'non_finite',
            field,
            expected: refVal,
            actual: runVal,
          });
        }
      }
      if (hasNonFinite) {
        continue;
      }

      // 4. Mass conservation gate (<= 0.5% relative error)
      if (massSpec) {
        const expectedTotal = massSpec.expectedTotalMg;
        const fieldName = massSpec.field;
        const actualFieldTotal = runSample[fieldName];
        const fieldRelError = Math.abs(actualFieldTotal - expectedTotal) / expectedTotal;
        if (fieldRelError > maxMassRelError) {
          maxMassRelError = fieldRelError;
        }
        if (fieldRelError > massMaxRel) {
          failures.push({
            series: seriesName,
            tick,
            boundary: 'mass_conservation',
            field: fieldName,
            expected: expectedTotal,
            actual: actualFieldTotal,
            relError: fieldRelError,
          });
        }

        if (Array.isArray(massSpec.sumFields) && massSpec.sumFields.length > 0) {
          let summed = 0;
          for (const sf of massSpec.sumFields) {
            summed += runSample[sf];
          }
          const sumRelError = Math.abs(summed - expectedTotal) / expectedTotal;
          if (sumRelError > maxMassRelError) {
            maxMassRelError = sumRelError;
          }
          if (sumRelError > massMaxRel && fieldRelError <= massMaxRel) {
            failures.push({
              series: seriesName,
              tick,
              boundary: 'mass_conservation',
              field: massSpec.sumFields.join('+'),
              expected: expectedTotal,
              actual: summed,
              relError: sumRelError,
            });
          }
        }
      }

      // 5. Fake physics detection: dry waterwheel must not spin or produce work
      if (seriesName === 'waterwheel_torque_work') {
        const isDry =
          refSample.phase === 'dry' ||
          runSample.phase === 'dry' ||
          Math.abs(runSample.drive_torque_nm) <= 1e-12;
        if (
          isDry &&
          Math.abs(runSample.drive_torque_nm) <= 1e-12 &&
          (Math.abs(runSample.omega_rad_s) > FAKE_SPIN_EPS ||
            Math.abs(runSample.work_j) > FAKE_SPIN_EPS)
        ) {
          failures.push({
            series: seriesName,
            tick,
            boundary: 'fake_kinetic_spin',
            field: Math.abs(runSample.omega_rad_s) > FAKE_SPIN_EPS ? 'omega_rad_s' : 'work_j',
            drive_torque_nm: runSample.drive_torque_nm,
            omega_rad_s: runSample.omega_rad_s,
            work_j: runSample.work_j,
          });
          continue;
        }
      }

      // 6. Cloth damping monotonic energy + zero pin drift
      if (seriesName === 'cloth_damping') {
        if (runSample.external_wind_m_s === 0 && prevClothEnergy !== null) {
          if (runSample.total_energy_j > prevClothEnergy + 1e-9) {
            const relError =
              prevClothEnergy > 0
                ? (runSample.total_energy_j - prevClothEnergy) / prevClothEnergy
                : runSample.total_energy_j;
            failures.push({
              series: seriesName,
              tick,
              boundary: 'analytical_tolerance',
              field: 'total_energy_j',
              expected: prevClothEnergy,
              actual: runSample.total_energy_j,
              relError,
            });
          }
        }
        prevClothEnergy = runSample.total_energy_j;
        if (Math.abs(runSample.pin_drift_m) > 1e-9) {
          failures.push({
            series: seriesName,
            tick,
            boundary: 'analytical_tolerance',
            field: 'pin_drift_m',
            expected: 0.0,
            actual: runSample.pin_drift_m,
            relError: Math.abs(runSample.pin_drift_m),
          });
        }
      }

      // 7. Analytical curve tolerance check for all numeric fields
      const massFields = new Set();
      if (massSpec) {
        massFields.add(massSpec.field);
        for (const sf of massSpec.sumFields || []) {
          massFields.add(sf);
        }
      }
      for (const [field, expectedVal] of Object.entries(refSample)) {
        if (field === 'tick' || typeof expectedVal !== 'number' || massFields.has(field)) {
          continue;
        }
        const actualVal = runSample[field];
        const absErr = Math.abs(actualVal - expectedVal);
        const relError = Math.abs(expectedVal) > 1e-12 ? absErr / Math.abs(expectedVal) : absErr;
        if (absErr > absTol && relError > relTol) {
          failures.push({
            series: seriesName,
            tick,
            boundary: 'analytical_tolerance',
            field,
            expected: expectedVal,
            actual: actualVal,
            relError,
          });
        }
      }
    }

    seriesReports[seriesName] = {
      ok: failures.length === seriesFailuresBefore,
      ticksChecked,
      failureCount: failures.length - seriesFailuresBefore,
    };
  }

  return {
    ok: failures.length === 0,
    summary: {
      benchmarkCount: Object.keys(refBenchmarks).length,
      totalTicksChecked,
      failureCount: failures.length,
      maxMassRelError,
    },
    seriesReports,
    failures,
  };
}

export function measurePhysicsReport(reference, run, units = null) {
  return compareSeries(reference, run, units);
}

function parseCliArgs(argv) {
  const args = { referencePath: null, runPath: null };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if ((token === '--reference' || token === '--ref') && i + 1 < argv.length) {
      args.referencePath = path.resolve(argv[i + 1]);
      i += 1;
    } else if (token === '--run' && i + 1 < argv.length) {
      args.runPath = path.resolve(argv[i + 1]);
      i += 1;
    }
  }
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { referencePath, runPath } = parseCliArgs(process.argv.slice(2));
  if (!referencePath || !runPath) {
    console.error(
      JSON.stringify({
        ok: false,
        error: 'Usage: node scripts/engineering/measure-seed-physics.mjs --reference <path> --run <path>',
      })
    );
    process.exit(1);
  }
  try {
    const reference = JSON.parse(fs.readFileSync(referencePath, 'utf8'));
    const run = JSON.parse(fs.readFileSync(runPath, 'utf8'));
    const report = measurePhysicsReport(reference, run, reference.units || null);
    console.log(JSON.stringify(report, null, 2));
    process.exit(report.ok ? 0 : 1);
  } catch (err) {
    console.error(
      JSON.stringify({
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      })
    );
    process.exit(1);
  }
}
