#!/usr/bin/env node
/**
 * scripts/engineering/build-slim-boot-indexes.mjs
 *
 * Deterministic build script that pre-compiles lightweight boot-time JSON indexes
 * from the canonical full runtime data files without modifying any source JSON:
 *
 *   1. godot/data/wardrobe_index_v1.json + godot/data/wardrobe_runtime_v1.json
 *      -> godot/data/wardrobe_index_slim.v1.json
 *      Retains only runtime-consumed wardrobe fields, pools deduplicated bone
 *      transforms and status/reason strings, and strips offline proof/witness blobs.
 *
 *   2. godot/data/local_stamps_v1.json
 *      -> godot/data/local_stamps_meta.v1.json
 *      Retains only lightweight stamp metadata (boundsM, originM, axisXZ,
 *      referenceYM, sockets, atomicSpec, metadata) and strips heavy CVOX/stampJson blobs.
 *
 * Flags:
 *   --check   Verify existing slim JSON files match fresh deterministic output byte-for-byte.
 *   --json    Print machine-readable JSON report.
 *   --help    Show CLI usage.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');

export const WARDROBE_INDEX_REL = 'godot/data/wardrobe_index_v1.json';
export const WARDROBE_RUNTIME_REL = 'godot/data/wardrobe_runtime_v1.json';
export const WARDROBE_SLIM_REL = 'godot/data/wardrobe_index_slim.v1.json';

export const LOCAL_STAMPS_REL = 'godot/data/local_stamps_v1.json';
export const LOCAL_STAMPS_META_REL = 'godot/data/local_stamps_meta.v1.json';

const LAYER_CLEARANCE_M = Object.freeze({
  1: 0.008,
  2: 0.018,
  3: 0.032,
  4: 0.052,
});

const BAKE_ITEM_KEEP_KEYS = Object.freeze([
  'name_zh',
  'cultures',
  'host_slot',
  'mount_slot',
  'layer',
  'bake',
  'bind_bone',
  'bind_bones',
  'part_bones',
  'allowed_host_slots',
  'dye_channels',
  'reason',
]);

const STAMP_META_KEEP_KEYS = Object.freeze([
  'originM',
  'axisXZ',
  'referenceYM',
  'sockets',
  'atomicSpec',
  'metadata',
]);

function sha256Hex(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function sortKeysDeep(value) {
  if (Array.isArray(value)) {
    return value.map((item) => sortKeysDeep(item));
  }
  if (value !== null && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      out[key] = sortKeysDeep(value[key]);
    }
    return out;
  }
  return value;
}

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function vec3Array(raw, fallback = [0, 0, 0]) {
  if (Array.isArray(raw) && raw.length >= 3) {
    return [num(raw[0], fallback[0]), num(raw[1], fallback[1]), num(raw[2], fallback[2])];
  }
  return [...fallback];
}

export function buildWardrobeSlimDocument(rootDir = REPO_ROOT) {
  const indexAbs = path.join(rootDir, WARDROBE_INDEX_REL);
  const runtimeAbs = path.join(rootDir, WARDROBE_RUNTIME_REL);

  const indexRaw = fs.readFileSync(indexAbs);
  const runtimeRaw = fs.readFileSync(runtimeAbs);
  const phase1Sha = sha256Hex(indexRaw);

  const matrix = JSON.parse(indexRaw.toString('utf8'));
  const bake = JSON.parse(runtimeRaw.toString('utf8'));

  if (!matrix || typeof matrix !== 'object' || ![1, 2].includes(Number(matrix.schemaVersion))) {
    throw new Error(`Unsupported schemaVersion in ${WARDROBE_INDEX_REL}`);
  }
  if (!bake || typeof bake !== 'object' || ![1, 2].includes(Number(bake.schema))) {
    throw new Error(`Unsupported schema in ${WARDROBE_RUNTIME_REL}`);
  }
  if (bake.phase1_sha256 !== phase1Sha) {
    throw new Error(
      `Stale ${WARDROBE_RUNTIME_REL}: phase1_sha256=${bake.phase1_sha256} != sha256(${WARDROBE_INDEX_REL})=${phase1Sha}`
    );
  }

  const strMap = new Map([['', 0]]);
  const strPool = [''];
  const internStr = (value) => {
    const text = value === null || value === undefined ? '' : String(value);
    let idx = strMap.get(text);
    if (idx === undefined) {
      idx = strPool.length;
      strPool.push(text);
      strMap.set(text, idx);
    }
    return idx;
  };

  const btMap = new Map();
  const btPool = [];
  const internBt = (norm) => {
    const push = vec3Array(norm.radial_push, [0, 0, 0]);
    const hasPush = push[0] !== 0 || push[1] !== 0 || push[2] !== 0;
    const entry = [
      norm.is_identity ? 1 : 0,
      ...vec3Array(norm.ref_origin, [0, 0, 0]),
      ...vec3Array(norm.target_origin, [0, 0, 0]),
      ...vec3Array(norm.scale, [1, 1, 1]),
      ...(hasPush ? push : []),
    ];
    const key = JSON.stringify(entry);
    let idx = btMap.get(key);
    if (idx === undefined) {
      idx = btPool.length;
      btPool.push(entry);
      btMap.set(key, idx);
    }
    return idx;
  };

  const races = {};
  const sortedRaces = [...(Array.isArray(matrix.races) ? matrix.races : [])].sort((a, b) =>
    String(a.id).localeCompare(String(b.id))
  );
  for (const race of sortedRaces) {
    const raceId = String(race.id);
    races[raceId] = {
      id: raceId,
      profileModularity: String(race.profileModularity ?? ''),
    };
  }

  const bakeItemsSrc = bake.items && typeof bake.items === 'object' ? bake.items : {};
  const cases = {};
  const sortedWearables = [...(Array.isArray(matrix.wearables) ? matrix.wearables : [])].sort((a, b) =>
    String(a.id).localeCompare(String(b.id))
  );
  for (const item of sortedWearables) {
    const itemId = String(item.id);
    const bakeItem = bakeItemsSrc[itemId];
    const isClothGated = Boolean(bakeItem && typeof bakeItem === 'object' && bakeItem.reason === 'cloth_motion_unverified');
    const meta = [
      String(item.hostSlot ?? ''),
      'mountSlot' in item ? item.mountSlot : null,
      'layer' in item ? item.layer : null,
    ];
    const byRace = {};
    const sortedCompat = [...(Array.isArray(item.compatibility) ? item.compatibility : [])].sort((a, b) =>
      String(a.raceId).localeCompare(String(b.raceId))
    );
    for (const row of sortedCompat) {
      const raceId = String(row.raceId);
      const fl = row.fourLayer && typeof row.fourLayer === 'object' ? row.fourLayer : null;
      const tuple = [
        internStr(row.status ?? 'unverified'),
        'reason' in row && row.reason !== undefined && row.reason !== null ? internStr(row.reason) : -1,
        fl && 'status' in fl && fl.status !== undefined && fl.status !== null ? internStr(fl.status) : -1,
        fl && 'reason' in fl && fl.reason !== undefined && fl.reason !== null ? internStr(fl.reason) : -1,
      ];
      if (isClothGated && fl) {
        let btIdx = null;
        if (fl.boneTransforms && typeof fl.boneTransforms === 'object') {
          btIdx = {};
          for (const boneName of Object.keys(fl.boneTransforms).sort()) {
            const bt = fl.boneTransforms[boneName];
            if (!bt || typeof bt !== 'object') continue;
            btIdx[boneName] = internBt({
              is_identity: Boolean(bt.isIdentity),
              ref_origin: vec3Array(bt.refOriginM, [0, 0, 0]),
              target_origin: vec3Array(bt.targetOriginM, [0, 0, 0]),
              scale: [
                num(bt.radialScaleX, 1.0),
                num(bt.longitudinalScale, 1.0),
                num(bt.radialScaleZBack ?? bt.radialScaleZFront, 1.0),
              ],
              radial_push: [
                num(bt.radialPushXM, 0.0),
                0.0,
                num(bt.radialPushZBackM ?? bt.radialPushZFrontM, 0.0),
              ],
            });
          }
        }
        const occ =
          fl.occlusionProof &&
          typeof fl.occlusionProof === 'object' &&
          Array.isArray(fl.occlusionProof.provedHiddenRegions)
            ? fl.occlusionProof.provedHiddenRegions
            : null;
        if (btIdx !== null || occ !== null) {
          tuple.push(btIdx || {});
          if (occ !== null) {
            tuple.push(occ);
          }
        }
      }
      byRace[raceId] = tuple;
    }
    cases[itemId] = [meta, byRace];
  }

  const bakeItems = {};
  for (const itemId of Object.keys(bakeItemsSrc).sort()) {
    const srcItem = bakeItemsSrc[itemId];
    if (!srcItem || typeof srcItem !== 'object') continue;
    const dstItem = {};
    for (const key of BAKE_ITEM_KEEP_KEYS) {
      if (key in srcItem) {
        dstItem[key] = srcItem[key];
      }
    }
    const defaultClearance = LAYER_CLEARANCE_M[Number(srcItem.layer ?? 0)] ?? 0.018;
    if (srcItem.pairs && typeof srcItem.pairs === 'object') {
      const dstPairs = {};
      for (const raceId of Object.keys(srcItem.pairs).sort()) {
        const pair = srcItem.pairs[raceId];
        if (!pair || typeof pair !== 'object') continue;
        let btIdx = null;
        if (pair.bone_transforms && typeof pair.bone_transforms === 'object') {
          const boneKeys = Object.keys(pair.bone_transforms).sort();
          if (boneKeys.length > 0) {
            btIdx = {};
            for (const boneName of boneKeys) {
              const bt = pair.bone_transforms[boneName];
              if (!bt || typeof bt !== 'object') continue;
              btIdx[boneName] = internBt({
                is_identity: Boolean(bt.is_identity),
                ref_origin: vec3Array(bt.ref_origin, [0, 0, 0]),
                target_origin: vec3Array(bt.target_origin, [0, 0, 0]),
                scale: vec3Array(bt.scale, [1, 1, 1]),
                radial_push: vec3Array(bt.radial_push, [0, 0, 0]),
              });
            }
          }
        }
        const occ =
          Array.isArray(pair.occlusion_regions) && pair.occlusion_regions.length > 0
            ? pair.occlusion_regions
            : null;
        const clearance =
          'layer_clearance_m' in pair &&
          pair.layer_clearance_m !== null &&
          Math.abs(num(pair.layer_clearance_m, defaultClearance) - defaultClearance) > 1e-6
            ? num(pair.layer_clearance_m, defaultClearance)
            : null;
        const pairTuple = [
          pair.ok ? 1 : 0,
          'status' in pair && pair.status !== null && pair.status !== undefined ? internStr(pair.status) : -1,
          'reason' in pair && pair.reason !== null && pair.reason !== undefined ? internStr(pair.reason) : -1,
          clearance,
          btIdx,
          occ,
        ];
        while (pairTuple.length > 1 && pairTuple[pairTuple.length - 1] === null) {
          pairTuple.pop();
        }
        dstPairs[raceId] = pairTuple;
      }
      dstItem.pairs = dstPairs;
    }
    bakeItems[itemId] = dstItem;
  }

  const slimDoc = sortKeysDeep({
    schemaVersion: 1,
    format: 'wardrobe_index_slim_v1',
    source_phase1_sha256: phase1Sha,
    str_pool: strPool,
    bt_pool: btPool,
    races,
    cases,
    bake: {
      schema: bake.schema,
      m3_schema_version: bake.m3_schema_version ?? 1,
      races: bake.races ?? {},
      items: bakeItems,
      mutually_exclusive: bake.mutually_exclusive ?? {},
    },
  });

  const json = `${JSON.stringify(slimDoc)}\n`;
  return {
    relPath: WARDROBE_SLIM_REL,
    sourceBytes: indexRaw.length + runtimeRaw.length,
    outputBytes: Buffer.byteLength(json, 'utf8'),
    sha256: sha256Hex(Buffer.from(json, 'utf8')),
    stats: {
      races: Object.keys(races).length,
      wearables: Object.keys(cases).length,
      bakeItems: Object.keys(bakeItems).length,
      strPoolSize: strPool.length,
      btPoolSize: btPool.length,
    },
    json,
  };
}

export function buildLocalStampsMetaDocument(rootDir = REPO_ROOT) {
  const srcAbs = path.join(rootDir, LOCAL_STAMPS_REL);
  const srcRaw = fs.readFileSync(srcAbs);
  const srcDoc = JSON.parse(srcRaw.toString('utf8'));

  if (!srcDoc || typeof srcDoc !== 'object' || Number(srcDoc.schemaVersion) !== 1) {
    throw new Error(`Unsupported schemaVersion in ${LOCAL_STAMPS_REL}`);
  }

  const out = {
    schemaVersion: srcDoc.schemaVersion,
    stampCatalogCount: srcDoc.stampCatalogCount,
    entries: {},
    wildernessEntries: {},
  };

  let entryCount = 0;
  let wildernessCount = 0;
  for (const bucketKey of ['entries', 'wildernessEntries']) {
    const bucket = srcDoc[bucketKey] && typeof srcDoc[bucketKey] === 'object' ? srcDoc[bucketKey] : {};
    for (const stampId of Object.keys(bucket).sort()) {
      const entry = bucket[stampId];
      if (!entry || typeof entry !== 'object') continue;
      const metaEntry = {};
      for (const key of STAMP_META_KEEP_KEYS) {
        if (key in entry) {
          metaEntry[key] = entry[key];
        }
      }
      out[bucketKey][stampId] = metaEntry;
      if (bucketKey === 'entries') entryCount += 1;
      else wildernessCount += 1;
    }
  }

  const sortedOut = sortKeysDeep(out);
  const json = `${JSON.stringify(sortedOut)}\n`;
  return {
    relPath: LOCAL_STAMPS_META_REL,
    sourceBytes: srcRaw.length,
    outputBytes: Buffer.byteLength(json, 'utf8'),
    sha256: sha256Hex(Buffer.from(json, 'utf8')),
    stats: {
      entries: entryCount,
      wildernessEntries: wildernessCount,
      total: entryCount + wildernessCount,
    },
    json,
  };
}

export function buildAllSlimBootIndexes({ rootDir = REPO_ROOT, checkOnly = false } = {}) {
  const artifacts = [
    buildWardrobeSlimDocument(rootDir),
    buildLocalStampsMetaDocument(rootDir),
  ];

  const results = [];
  let allMatch = true;
  for (const art of artifacts) {
    const outAbs = path.join(rootDir, art.relPath);
    const expectedBuf = Buffer.from(art.json, 'utf8');
    let status = 'written';
    if (checkOnly) {
      if (!fs.existsSync(outAbs)) {
        status = 'missing';
        allMatch = false;
      } else {
        const existingBuf = fs.readFileSync(outAbs);
        if (existingBuf.equals(expectedBuf)) {
          status = 'fresh';
        } else {
          status = 'stale';
          allMatch = false;
        }
      }
    } else {
      fs.mkdirSync(path.dirname(outAbs), { recursive: true });
      const existed = fs.existsSync(outAbs);
      if (existed && fs.readFileSync(outAbs).equals(expectedBuf)) {
        status = 'unchanged';
      } else {
        fs.writeFileSync(outAbs, expectedBuf);
        status = existed ? 'updated' : 'created';
      }
    }
    results.push({
      relPath: art.relPath,
      status,
      sourceBytes: art.sourceBytes,
      outputBytes: art.outputBytes,
      reductionPct: Number((((art.sourceBytes - art.outputBytes) / art.sourceBytes) * 100).toFixed(2)),
      sha256: art.sha256,
      stats: art.stats,
    });
  }

  return {
    ok: checkOnly ? allMatch : true,
    checkOnly,
    results,
  };
}

function main() {
  const { values } = parseArgs({
    options: {
      check: { type: 'boolean' },
      json: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });

  if (values.help) {
    console.log('Usage: node scripts/engineering/build-slim-boot-indexes.mjs [--check] [--json] [--help]');
    return;
  }

  const report = buildAllSlimBootIndexes({
    rootDir: REPO_ROOT,
    checkOnly: Boolean(values.check),
  });

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    for (const r of report.results) {
      const srcKb = (r.sourceBytes / 1024).toFixed(1);
      const outKb = (r.outputBytes / 1024).toFixed(1);
      console.log(
        `[${r.status.toUpperCase()}] ${r.relPath}: ${outKb} KB (from ${srcKb} KB, -${r.reductionPct}%, sha256=${r.sha256.slice(0, 12)})`
      );
    }
  }

  if (values.check && !report.ok) {
    process.exitCode = 1;
  }
}

function resolveEntrypoint(arg) {
  if (!arg) return '';
  try {
    return path.resolve(arg);
  } catch {
    return '';
  }
}

if (resolveEntrypoint(process.argv[1]) === __filename) {
  main();
}
