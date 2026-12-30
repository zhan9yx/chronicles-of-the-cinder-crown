#!/usr/bin/env node
/**
 * @file scripts/engineering/check-neutral-packs.mjs
 * Neutral geometry & pack Three.js boundary checker (Blueprint §3.5 401B).
 *
 * Strictly read-only against `src/content/packs/**` and
 * `docs/architecture_research/pack_three_allowlist.json`.
 *
 * Verifies:
 * 1. When `pack_three_allowlist.json` reaches `totalCount === 0`, scans all
 *    pack JS files under `src/content/packs/` and strictly requires zero live
 *    `three` imports and zero allowlist entries.
 * 2. In non-zero legacy allowlist mode, requires exact match to the 3
 *    `namespace_or_geometry` `mastercraftPart1.js` files, zero unallowlisted
 *    `three` imports, zero stale allowlist entries, and never claims zero
 *    `three` source dependency.
 * 3. Runs geometry-to-Primitive parity (winding, normals, groups, drawRange,
 *    componentType, normalized, stride, localOrigin, dispose), quaternion Euler
 *    order & Matrix4 transform checks, and unknown-API rejection check.
 * 4. Emits deterministic fixture `rust/seed_core/fixtures/native/401b.json`.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  COMPONENT_TYPES,
  NeutralEuler,
  NeutralMatrix4,
  NeutralQuaternion,
  NeutralVector3,
  compareGeometryToPrimitive,
} from '../export/lib/neutral-geometry.mjs';
import {
  NeutralUnknownApiError,
  THREE_MASTERCRAFT_GEOMETRY_PACKS,
  buildNeutralMonumentPrimitive,
  createNeutralThreeShim,
  inspectPackThreeSurface,
} from '../export/lib/neutral-loader.mjs';
import { scanPackThreeImports } from './check-no-new-pack-three.mjs';

export const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
export const SCHEMA_VERSION_401B = 'neutral_geometry_check_v1';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_ALLOWLIST_REL = 'docs/architecture_research/pack_three_allowlist.json';
const DEFAULT_FIXTURE_REL = 'rust/seed_core/fixtures/native/401b.json';

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalJson(v)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function verifyQuaternionOrderAndTransform() {
  const orders = ['XYZ', 'YXZ', 'ZXY', 'ZYX', 'YZX', 'XZY'];
  const ax = 0.4;
  const ay = -0.7;
  const az = 0.25;
  const results = {};

  for (const order of orders) {
    const euler = new NeutralEuler(ax, ay, az, order);
    const qEuler = new NeutralQuaternion().setFromEuler(euler);

    const qx = new NeutralQuaternion().setFromAxisAngle(new NeutralVector3(1, 0, 0), ax);
    const qy = new NeutralQuaternion().setFromAxisAngle(new NeutralVector3(0, 1, 0), ay);
    const qz = new NeutralQuaternion().setFromAxisAngle(new NeutralVector3(0, 0, 1), az);
    const map = { X: qx, Y: qy, Z: qz };

    const qComposed = new NeutralQuaternion();
    for (const ch of order) {
      qComposed.multiply(map[ch]);
    }

    const v1 = new NeutralVector3(1.5, -2.0, 0.75).applyQuaternion(qEuler);
    const v2 = new NeutralVector3(1.5, -2.0, 0.75).applyQuaternion(qComposed);

    const m = new NeutralMatrix4().compose(
      new NeutralVector3(3.0, 1.0, -2.0),
      qEuler,
      new NeutralVector3(2.0, 2.0, 2.0)
    );
    const vm = new NeutralVector3(1.5, -2.0, 0.75).applyMatrix4(m);
    const expectedVm = v1.clone().multiplyScalar(2.0).add(new NeutralVector3(3.0, 1.0, -2.0));

    const qDelta = Math.max(
      Math.abs(v1.x - v2.x),
      Math.abs(v1.y - v2.y),
      Math.abs(v1.z - v2.z)
    );
    const mDelta = Math.max(
      Math.abs(vm.x - expectedVm.x),
      Math.abs(vm.y - expectedVm.y),
      Math.abs(vm.z - expectedVm.z)
    );

    results[order] = {
      ok: qDelta < 1e-12 && mDelta < 1e-12,
      qDeltaRounded: Number(qDelta.toFixed(15)),
      mDeltaRounded: Number(mDelta.toFixed(15)),
    };
  }

  return {
    ok: Object.values(results).every((r) => r.ok),
    ordersChecked: orders.length,
    results,
  };
}

export function verifyNeutralGeometryAndUnknownApi() {
  // Synthetic 2-triangle quad matching mastercraftPart1 BufferGeometry/BufferAttribute pipeline.
  const rawBuf = {
    positions: new Float32Array([
      0, 0, 0,
      2, 0, 0,
      2, 3, 0,
      0, 3, 0,
    ]),
    normals: new Float32Array([
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
      0, 0, 1,
    ]),
    colors: new Float32Array([
      0.8, 0.7, 0.6,
      0.8, 0.7, 0.6,
      0.5, 0.5, 0.5,
      0.5, 0.5, 0.5,
    ]),
    uv: new Float32Array([
      0, 0,
      1, 0,
      1, 1,
      0, 1,
    ]),
    indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
  };

  const built = buildNeutralMonumentPrimitive('mastercraft_quad_probe', rawBuf, {
    scale: 1.0,
    yShiftM: 0.0,
    groups: [
      { start: 0, count: 3, materialIndex: 0 },
      { start: 3, count: 3, materialIndex: 1 },
    ],
    drawRange: { start: 0, count: 6 },
  });

  const parity = compareGeometryToPrimitive(built.geometry, built.primitive);
  const meta = built.primitive.attributesMeta;
  const metaOk =
    meta.position.componentType === COMPONENT_TYPES.FLOAT32 &&
    meta.position.normalized === false &&
    meta.position.stride === 12 &&
    meta.index.componentType === COMPONENT_TYPES.UINT16 &&
    meta.index.stride === 2 &&
    built.primitive.groups.length === 2 &&
    built.primitive.drawRange.count === 6 &&
    built.primitive.localOrigin[0] === 0 &&
    built.primitive.localOrigin[1] === 0 &&
    built.primitive.localOrigin[2] === 0;

  built.dispose();
  const disposedOk =
    built.geometry.disposed === true &&
    built.geometry.attributes.position.disposed === true &&
    built.geometry.index.disposed === true;

  // Counterexample: dynamic unknown Three.js API must throw NeutralUnknownApiError with entryId & callSite.
  let unknownApiRejected = false;
  let unknownApiError = null;
  const shim = createNeutralThreeShim('probe_unknown_entry');
  try {
    // eslint-disable-next-line no-unused-vars
    const forbidden = shim.Mesh;
  } catch (err) {
    if (
      err instanceof NeutralUnknownApiError &&
      err.code === 'UNKNOWN_THREE_API' &&
      err.entryId === 'probe_unknown_entry' &&
      err.symbol === 'Mesh' &&
      typeof err.callSite === 'string' &&
      err.callSite.length > 0
    ) {
      unknownApiRejected = true;
      unknownApiError = { code: err.code, entryId: err.entryId, symbol: err.symbol };
    }
  }

  return {
    ok: parity.ok && metaOk && disposedOk && unknownApiRejected,
    parity,
    metaOk,
    disposedOk,
    unknownApiRejected,
    unknownApiError,
  };
}

export function runNeutralPacksCheck(repoRoot = DEFAULT_REPO_ROOT) {
  const allowlistPath = path.join(repoRoot, DEFAULT_ALLOWLIST_REL);
  const allowlist = JSON.parse(fs.readFileSync(allowlistPath, 'utf8'));

  const namespaceEntries = allowlist.files
    .filter((f) => f.category === 'namespace_or_geometry')
    .map((f) => f.path)
    .sort();
  const mathOnlyEntries = allowlist.files
    .filter((f) => f.category === 'math_only')
    .map((f) => f.path)
    .sort();

  const allowlistPaths = new Set(allowlist.files.map((f) => f.path));
  const allowlistConsistent =
    allowlist.totalCount === allowlist.files.length &&
    allowlist.mathOnlyCount === mathOnlyEntries.length &&
    allowlist.namespaceCount === namespaceEntries.length &&
    allowlistPaths.size === allowlist.files.length;

  const scan = scanPackThreeImports({ rootDir: repoRoot });
  const unallowlistedViolations = scan.violations.filter((v) => !allowlistPaths.has(v.path));

  const isZeroThreeAllowlist = allowlist.totalCount === 0 && allowlist.files.length === 0;
  const zeroThreeVerified =
    isZeroThreeAllowlist &&
    allowlistConsistent &&
    scan.violationCount === 0 &&
    scan.staleAllowlistCount === 0;

  const expectedThree = [...THREE_MASTERCRAFT_GEOMETRY_PACKS].sort();
  const exactThreeMatch =
    namespaceEntries.length === expectedThree.length &&
    namespaceEntries.every((p, idx) => p === expectedThree[idx]);

  const mastercraftSurfaces = namespaceEntries.map((relPath) =>
    inspectPackThreeSurface(repoRoot, relPath)
  );
  const allMastercraftOk = mastercraftSurfaces.every((s) => s.ok);

  const allowlistModeOk = isZeroThreeAllowlist
    ? zeroThreeVerified
    : exactThreeMatch &&
      allMastercraftOk &&
      unallowlistedViolations.length === 0 &&
      scan.staleAllowlistCount === 0;

  const mathCheck = verifyQuaternionOrderAndTransform();
  const geomCheck = verifyNeutralGeometryAndUnknownApi();

  const payload = {
    ticket: '401B',
    base_sha: BASELINE_SHA,
    schema_version: SCHEMA_VERSION_401B,
    allowlist_total: allowlist.totalCount,
    allowlist_namespace_count: namespaceEntries.length,
    allowlist_math_only_count: mathOnlyEntries.length,
    zero_three_source_claimed: zeroThreeVerified,
    zero_three_verified: zeroThreeVerified,
    exact_three_mastercraft_match: exactThreeMatch,
    allowlist_consistent: allowlistConsistent,
    live_three_import_count: scan.violationCount,
    unallowlisted_three_count: unallowlistedViolations.length,
    stale_allowlist_count: scan.staleAllowlistCount,
    mastercraft_surfaces: mastercraftSurfaces,
    math_quaternion_check: mathCheck,
    geometry_and_unknown_api_check: geomCheck,
    ok: allowlistConsistent && allowlistModeOk && mathCheck.ok && geomCheck.ok,
  };

  return {
    ...payload,
    fixture_sha256: sha256Hex(canonicalJson(payload)),
  };
}

export function writeFixture401b(repoRoot = DEFAULT_REPO_ROOT, outPath = null) {
  const report = runNeutralPacksCheck(repoRoot);
  const target = outPath ? path.resolve(outPath) : path.join(repoRoot, DEFAULT_FIXTURE_REL);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const writeFlag = process.argv.includes('--write-fixture');
  const jsonFlag = process.argv.includes('--json');
  const report = writeFlag ? writeFixture401b() : runNeutralPacksCheck();
  if (jsonFlag || writeFlag) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `check-neutral-packs: ok=${report.ok} zeroThree=${report.zero_three_verified} mastercraft=${report.allowlist_namespace_count} mathOnly=${report.allowlist_math_only_count} threeImports=${report.live_three_import_count} stale=${report.stale_allowlist_count} sha256=${report.fixture_sha256}`
    );
  }
  if (!report.ok) {
    process.exit(1);
  }
}
