import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  verifyViewConeVisibility,
} from '../scripts/export/lib/visibility-cells.mjs';
import {
  buildSkylineProxy,
  measureSilhouetteError,
} from '../scripts/export/lib/skyline-proxy.mjs';
import {
  bakePilotCityHlod,
  cluster,
} from '../scripts/export/bake-hlod.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '408b.json');
const METRICS_PATH = path.join(REPO_ROOT, 'docs', 'city_bibles', 'pilot', 'site_plan_metrics.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function buildFixture() {
  const pilot = bakePilotCityHlod(REPO_ROOT);
  const metrics = JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));

  // Negative 1: duplicate interactive identity across two distinct parts MUST fail
  const dupCluster = cluster(
    [
      { id: 'part_a', interactiveIdentityId: 'L01', zoneId: 'Zone A', isDynamic: false },
      { id: 'part_b', interactiveIdentityId: 'L01', zoneId: 'Zone A', isDynamic: false },
    ],
    pilot.visibilityCells
  );

  // Negative 2: degraded proxy height & erased negative-space arch void on L01 MUST fail
  const l01 = metrics.landmarks.find((l) => l.id === 'L01');
  const badProxy = buildSkylineProxy(l01, 3);
  badProxy.silhouette.preservedHeightM = l01.envelopeM.h * 0.7;
  badProxy.negativeSpaceOpenings = [];
  const badSilhouette = measureSilhouetteError(l01, badProxy);

  // Negative 3: artificial blocking wall inserted across V1 -> L17 sightline MUST be caught
  const v1 = metrics.viewCones.find((v) => v.id === 'V1');
  const l17 = metrics.landmarks.find((l) => l.id === v1.targetLandmarkId);
  const midX = (v1.cameraCoordM[0] + l17.centerCoordM.x) * 0.5;
  const midZ = (v1.cameraCoordM[2] + l17.centerCoordM.z) * 0.5;
  const blockedViewCheck = verifyViewConeVisibility([v1], metrics.landmarks, [
    {
      id: 'injected_blocker_wall',
      bounds: {
        min: [midX - 50, 0, midZ - 20],
        max: [midX + 50, 260, midZ + 20],
      },
    },
  ]);

  const l01Proxy = pilot.manifest.skylineProxies.find((p) => p.sourceRef.landmarkId === 'L01');

  const payload = {
    ticket: '408B',
    module: 'megacity_hlod_skyline_408b',
    baseline_sha: BASELINE_SHA,
    pilot_city: {
      cityId: pilot.cityId,
      ok: pilot.ok,
      lod0Preserved: pilot.manifest.lod0Preserved,
      visibilityCellCount: pilot.visibilityCells.length,
      staticClusterCount: pilot.manifest.staticClusters.length,
      dynamicGroupCount: pilot.manifest.dynamicGroups.length,
      skylineProxyCount: pilot.manifest.skylineProxies.length,
      uniqueInteractiveIdentityCount: pilot.manifest.uniqueInteractiveIdentityCount,
      viewConeCount: pilot.viewVisibility.results.length,
      l01ArchVoidPreserved: l01Proxy.negativeSpaceOpenings.some((o) => o.preservedInProxy),
      l01WindowBandCount: l01Proxy.windowLightBands.length,
      distributions: pilot.distributions,
    },
    negative_guards: {
      duplicate_identity_ok: dupCluster.ok,
      duplicate_identity_codes: dupCluster.errors.map((e) => e.code),
      degraded_silhouette_ok: badSilhouette.ok,
      degraded_silhouette_negative_space: badSilhouette.negativeSpacePreserved,
      blocked_v1_visible: blockedViewCheck.results[0].visible,
      blocked_v1_occluder: blockedViewCheck.results[0].blockedBy,
    },
  };

  const sha256 = sha256Hex(canonicalStringify(payload));
  return { ...payload, sha256 };
}

function verifyFixtureObject(fixture) {
  assert.equal(fixture.ticket, '408B');
  assert.equal(fixture.baseline_sha, BASELINE_SHA);
  const { sha256, ...rest } = fixture;
  const computed = sha256Hex(canonicalStringify(rest));
  assert.equal(computed, sha256, 'fixture sha256 mismatch');
  const live = buildFixture();
  assert.equal(live.sha256, fixture.sha256, 'live 408B bake diverged from recorded fixture');
}

if (process.env.SEED_RECORD_408B === '1') {
  const recorded = buildFixture();
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, `${JSON.stringify(recorded, null, 2)}\n`, 'utf8');
}

test('408B deterministic native fixture matches live pilot city HLOD bake and double-record sha256', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), `Missing fixture at ${FIXTURE_PATH}`);
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  verifyFixtureObject(fixture);

  const run1 = buildFixture();
  const run2 = buildFixture();
  assert.equal(run1.sha256, run2.sha256);
});

test('408B pilot megacity HLOD invariants: LOD0 preserved, dynamic gates isolated, single identity, distributions, negative guards', () => {
  const { pilot_city, negative_guards } = buildFixture();

  assert.equal(pilot_city.ok, true);
  assert.equal(pilot_city.lod0Preserved, true);
  assert.equal(pilot_city.visibilityCellCount, 6);
  assert.equal(pilot_city.skylineProxyCount, 20);
  assert.equal(pilot_city.uniqueInteractiveIdentityCount, 20);
  assert.equal(pilot_city.viewConeCount, 7);
  assert.ok(pilot_city.dynamicGroupCount >= 3, 'dynamic gates/locks/bridges must be separated');
  assert.ok(pilot_city.staticClusterCount >= 1, 'static repeated facades must batch');
  assert.equal(pilot_city.l01ArchVoidPreserved, true);
  assert.ok(pilot_city.l01WindowBandCount >= 1);
  assert.equal(pilot_city.distributions.silhouetteErrorPct.max, 0);
  assert.ok(pilot_city.distributions.proxyBytes.total > 0);

  // Negative guards
  assert.equal(negative_guards.duplicate_identity_ok, false);
  assert.ok(negative_guards.duplicate_identity_codes.includes('DUPLICATE_INTERACTIVE_IDENTITY'));
  assert.equal(negative_guards.degraded_silhouette_ok, false);
  assert.equal(negative_guards.degraded_silhouette_negative_space, false);
  assert.equal(negative_guards.blocked_v1_visible, false);
  assert.equal(negative_guards.blocked_v1_occluder, 'injected_blocker_wall');
});

test('408B negative tamper test: mutating fixture payload MUST fail verification', () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const tampered = clone(fixture);
  tampered.pilot_city.distributions.proxyBytes.total += 1;

  const tmpPath = path.join(os.tmpdir(), `seed-408b-tamper-${process.pid}.json`);
  fs.writeFileSync(tmpPath, JSON.stringify(tampered), 'utf8');
  try {
    const loaded = JSON.parse(fs.readFileSync(tmpPath, 'utf8'));
    assert.throws(() => verifyFixtureObject(loaded), /sha256 mismatch/);
  } finally {
    fs.unlinkSync(tmpPath);
  }
});
