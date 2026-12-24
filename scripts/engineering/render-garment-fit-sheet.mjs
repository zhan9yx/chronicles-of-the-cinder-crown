#!/usr/bin/env node
/**
 * @file scripts/engineering/render-garment-fit-sheet.mjs
 * Headless dressed-body garment fit QA renderer and air-gap analyzer (pure Node, no GPU,
 * browser, window or Python; reusable inside cloud sandboxes).
 *
 * Dresses one catalog garment on real bodies exactly the way the wardrobe gates do:
 *   - runtime NPC races: the race's standalone anatomy grid + the authored descriptor,
 *     raw cells for `native_fit`, otherwise `fitGarmentBoneLocal` (the M3-01 bone-local fitter);
 *   - the 8-head Hero body (`hero_human`, and `catfolk_*` = feline ears) via `fitHeroOutfit`.
 * Then measures skin clearance with an exact 3-D Euclidean distance transform of the body
 * occupancy, per anatomical region, and renders an 8-panel sheet (+ a multi-race strip).
 *
 * CLI:
 *   node scripts/engineering/render-garment-fit-sheet.mjs --entry <garment_id> --out <png>
 *     [--json-out <json>] [--races human_male,human_female,elf_female,catfolk_male]
 *     [--pose rest|raise|step] [--size 320]
 */

import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import {
  FilmstripRasterizer,
  blitPanel,
  drawBadge,
  drawText,
  encodePngRgba,
  fillRect,
  fitCameraToBounds,
} from './lib/qa-raster.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CELL_M = 0.01;
const ADMITTED = new Set(['native_fit', 'adapted_fit', 'verified_layered_fit']);
const DEFAULT_RACES = ['human_male'];
const EDT_REACH_CELLS = 20;
const SNUG_MM = 12;
const BALLOON_P90_MM = 38;
const BALLOON_MAX_MM = 65;
const REGIONS = ['collar_neck', 'shoulders_axilla', 'chest_torso', 'waist_hips', 'sleeves_cuffs', 'hem_legs', 'head_face'];
const POSE_IDS = { raise: 'two_hand_overhead_swing', step: 'walk_stride' };

// Runtime races carry no sex dimension (one default build per race), so the female
// aliases map onto the second human / elf race; catfolk maps onto the feline Hero body.
const RACE_ALIASES = Object.freeze({
  human_male: { raceId: 'c2_rc_race_steppe_nomad_human' },
  human_female: { raceId: 'c2_rc_race_morningstar_human', note: 'no sex-dimorphic runtime body; second human race' },
  human: { raceId: 'c2_rc_race_steppe_nomad_human' },
  elf_male: { raceId: 'c2_rc_race_astral_high_elf' },
  elf_female: { raceId: 'c2_rc_race_wood_elf', note: 'no sex-dimorphic runtime body; petite wood elf' },
  elf: { raceId: 'c2_rc_race_wood_elf' },
  drow: { raceId: 'c2_rc_race_underdark_drow' },
  dwarf: { raceId: 'c2_rc_race_copperanvil_shield_dwarf' },
  halfling: { raceId: 'c2_rc_race_rivervale_lightfoot_halfling' },
  gnome: { raceId: 'c2_rc_race_clockwork_rock_gnome' },
  half_elf: { raceId: 'c2_rc_race_diplomat_half_elf' },
  orc: { raceId: 'c2_rc_race_ironthorn_half_orc' },
  half_orc: { raceId: 'c2_rc_race_ironthorn_half_orc' },
  aasimar: { raceId: 'c2_rc_race_dawn_aasimar' },
  tiefling: { raceId: 'c2_rc_race_cinder_tiefling' },
  dragonborn: { raceId: 'c2_rc_race_ancient_dragonborn' },
  goliath: { raceId: 'c2_rc_race_frostspine_goliath' },
  bladekin: { raceId: 'c2_rc_race_astral_bladekin' },
  myconid: { raceId: 'c2_rc_race_sporelight_myconid_kin' },
  hero: { hero: 'human' },
  hero_human: { hero: 'human' },
  catfolk: { hero: 'feline', note: 'no catfolk runtime race; 8-head Hero body with feline ears' },
  hero_feline: { hero: 'feline' },
});

let libsPromise = null;
const raceCache = new Map();

function loadLibs() {
  libsPromise ??= (async () => {
    const imp = (rel) => import(pathToFileURL(path.join(REPO_ROOT, rel)).href);
    const [catalogLib, bindFit, bodyCageLib, motion, heroBody, heroFit, heroPose] = await Promise.all([
      imp('scripts/export/lib/wardrobe-catalog.mjs'),
      imp('scripts/export/wardrobe/bind-fit.mjs'),
      imp('scripts/export/lib/body-cage.mjs'),
      imp('scripts/engineering/check-wardrobe-motion.mjs'),
      imp('src/avatar/hero/HeroBody.js'),
      imp('src/avatar/hero/HeroFit.js'),
      imp('src/avatar/hero/HeroPose.js'),
    ]);
    const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
    return {
      catalogLib, bindFit, bodyCageLib, motion, heroBody, heroFit, heroPose,
      profiles: readJson('data/characters/race_appearance_profiles.json'),
      index: readJson('godot/data/wardrobe_index_v1.json'),
      runtime: readJson('godot/data/wardrobe_runtime_v1.json'),
      verdicts: readJson('godot/scripts/wardrobe_motion/cloth_motion_verdicts_v1.json'),
    };
  })();
  return libsPromise;
}

export function resolveRaceToken(token, profiles) {
  const t = String(token || '').trim();
  if (profiles?.races?.[t]) return { alias: t, raceId: t };
  const lower = t.toLowerCase();
  if (RACE_ALIASES[lower]) return { alias: t, ...RACE_ALIASES[lower] };
  const base = lower.replace(/_(?:male|female|m|f)$/, '');
  if (RACE_ALIASES[base]) return { alias: t, ...RACE_ALIASES[base] };
  const hit = Object.keys(profiles?.races || {}).find((id) => id.endsWith(`_${base}`) || id.includes(`_${base}_`));
  if (hit) return { alias: t, raceId: hit };
  throw new Error(`Unknown race token "${t}" (use a race id or one of ${Object.keys(RACE_ALIASES).join(', ')})`);
}

// ---------------------------------------------------------------------------
// Bodies
// ---------------------------------------------------------------------------

const keyOf = (x, y, z) => ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512);

async function buildRaceBody(raceId, libs) {
  if (raceCache.has(raceId)) return raceCache.get(raceId);
  const { profiles, bindFit, bodyCageLib, motion } = libs;
  const profile = profiles.races[raceId];
  if (!profile) throw new Error(`Race ${raceId} missing from race_appearance_profiles.json`);
  const mod = await import(pathToFileURL(path.join(REPO_ROOT, profile.standaloneModulePath)).href);
  let grid = null;
  const isSteppe = raceId === bodyCageLib.DEFAULT_REFERENCE_RACE_ID;
  const handle = mod.ASSET_ENTRY.buildVisual({
    outfitId: 'base_body',
    lod: 0,
    appearanceRecipe: { raceId, buildId: profile.defaultBuildId, heightScale: 1, hairstyleId: isSteppe ? null : '' },
    inspectGrid(captured, part) {
      if (part === 'root') grid = captured;
    },
  });
  try {
    if (!grid) throw new Error(`standalone ${raceId} produced no anatomy grid`);
    const origin = [Math.floor(grid.dimX / 2), 0, Math.floor(grid.dimZ / 2)];
    const anatomy = bindFit.indexAnatomyGrid(grid, origin);
    const recipe = handle.contracts?.bodyProfile ?? handle.appearanceRecipe?.bodyProfile;
    const cage = bodyCageLib.buildExportBodyCage(recipe);
    const speciesCage = bindFit.measureSpeciesBodyCage({
      id: raceId,
      anatomicalTraits: profile.anatomicalTraits,
      requiredAccommodations: profile.requiredAccommodations,
    }, cage, anatomy);
    const rig = motion.buildWearableBodyRig(speciesCage);
    const cells = [];
    const strideY = grid.dimX * grid.dimZ;
    for (let i = 0; i < grid.cells.length; i += 1) {
      const v = grid.cells[i];
      if (!v) continue;
      const inPlane = i % strideY;
      cells.push({ x: (inPlane % grid.dimX) - origin[0], y: Math.floor(i / strideY) - origin[1], z: Math.floor(inPlane / grid.dimX) - origin[2], color: v & 0xffffff });
    }
    assignBodyBones(cells, rig);
    const b = speciesCage.bones;
    const body = {
      kind: 'runtime_race',
      raceId,
      cells,
      solid: (x, y, z) => anatomy.solid(x, y, z),
      anatomy,
      speciesCage,
      rig,
      landmarks: {
        neckY: b.neck.originM[1],
        shoulderY: b['upperArm.L'].originM[1],
        hipY: b['thigh.L'].originM[1],
        crownY: cage.landmarks?.headCrownY ?? b.head.endM?.[1] ?? b.head.originM[1] + 0.25,
        chestHalfW: b.chest.radiusXM,
      },
    };
    raceCache.set(raceId, body);
    return body;
  } finally {
    handle?.dispose?.();
  }
}

function segDist(p, a, b) {
  const abx = b[0] - a[0], aby = b[1] - a[1], abz = b[2] - a[2];
  const l2 = abx * abx + aby * aby + abz * abz;
  let t = 0;
  if (l2 > 1e-12) t = Math.min(1, Math.max(0, ((p[0] - a[0]) * abx + (p[1] - a[1]) * aby + (p[2] - a[2]) * abz) / l2));
  return Math.hypot(p[0] - (a[0] + abx * t), p[1] - (a[1] + aby * t), p[2] - (a[2] + abz * t));
}

/** Runtime anatomy grids carry colours only; attach each cube to the nearest rig segment for posing. */
function assignBodyBones(cells, rig) {
  const bones = Object.entries(rig.bones).filter(([name]) => name !== 'root');
  for (const c of cells) {
    const p = [(c.x + 0.5) * CELL_M, (c.y + 0.5) * CELL_M, (c.z + 0.5) * CELL_M];
    let best = 'pelvis', bestD = Infinity;
    for (const [name, bone] of bones) {
      const d = segDist(p, bone.origin, bone.end) - 0.5 * (bone.rx || 0);
      if (d < bestD) { bestD = d; best = name; }
    }
    c.bone = best;
  }
}

function buildHeroBodyRecord(variant, libs) {
  const key = `hero:${variant}`;
  if (raceCache.has(key)) return raceCache.get(key);
  const { buildHeroBody, HERO_CAGE } = libs.heroBody;
  const body = buildHeroBody({ ears: variant === 'feline' ? 'feline' : 'human' });
  const occ = new Set(body.voxels.map((c) => keyOf(c.x, c.y, c.z)));
  let chestHalfW = 0;
  for (const c of body.voxels) if (c.region === 'CHEST') chestHalfW = Math.max(chestHalfW, Math.abs((c.x + 0.5) * CELL_M));
  const L = HERO_CAGE.landmarks;
  const record = {
    kind: 'hero_8head',
    raceId: `hero_8head_${variant}`,
    heroBody: body,
    cells: body.voxels,
    solid: (x, y, z) => occ.has(keyOf(x, y, z)),
    landmarks: { neckY: L.neckBaseY, shoulderY: L.shoulderY, hipY: L.hipY, crownY: L.crownY, chestHalfW: chestHalfW || 0.2 },
  };
  raceCache.set(key, record);
  return record;
}

// ---------------------------------------------------------------------------
// Dressing (same code paths as compile-wardrobe-index / check-wardrobe-motion)
// ---------------------------------------------------------------------------

function indexRowFor(record, raceId) {
  const row = record?.compatibility?.find((r) => r.raceId === raceId);
  if (!row) return null;
  return { status: row.fourLayer?.status ?? row.status, reason: row.fourLayer?.reason ?? row.reason ?? null };
}

function dressRace(descriptor, body, record, libs) {
  const rawCells = descriptor.wearableParts.flatMap((p) => p.voxels.map((c) => ({ ...c, bone: p.bone })));
  const row = indexRowFor(record, body.raceId);
  const admitted = row ? ADMITTED.has(row.status) : null;
  if (row?.status === 'native_fit') {
    const neutral = libs.bindFit.measureNeutralOverlap(rawCells, body.anatomy);
    return { cells: rawCells, fitMode: 'native_raw', fitOk: true, admitted, indexStatus: row, overlapCells: neutral.overlapCells, droppedCells: 0, fitFailure: null };
  }
  const fit = libs.bindFit.fitGarmentBoneLocal(descriptor, body.speciesCage, body.anatomy);
  if (fit.ok) {
    return { cells: fit.fittedCells, fitMode: 'bone_local_fit', fitOk: true, admitted, indexStatus: row, overlapCells: fit.postFitNeutral?.overlapCells ?? 0, droppedCells: 0, fitFailure: null };
  }
  const neutral = libs.bindFit.measureNeutralOverlap(rawCells, body.anatomy);
  return {
    cells: rawCells,
    fitMode: 'raw_unfitted',
    fitOk: false,
    admitted,
    indexStatus: row,
    overlapCells: neutral.overlapCells,
    droppedCells: 0,
    fitFailure: fit.failure ? { kind: fit.failure.kind ?? null, organId: fit.failure.organId ?? null, reason: fit.failure.reason ?? null } : { kind: 'fit_rejected' },
  };
}

function dressHero(descriptor, body, libs) {
  try {
    const fitted = libs.heroFit.fitHeroOutfit(body.heroBody, [descriptor]);
    const cells = fitted.voxels.filter((c) => c.garmentId);
    return {
      cells,
      renderBody: fitted.voxels.filter((c) => !c.garmentId),
      fitMode: 'hero_socket_fit',
      fitOk: fitted.report.passed,
      admitted: null,
      indexStatus: null,
      overlapCells: 0,
      droppedCells: fitted.report.bindBodyConflicts + fitted.report.bindLayerConflicts + fitted.report.bindSelfConflicts,
      fitFailure: fitted.report.passed ? null : { kind: 'hero_fit_report', failedOcclusions: fitted.report.failedOcclusions.length, protectedRegionsIntact: fitted.report.protectedRegionsIntact },
    };
  } catch (err) {
    const rawCells = descriptor.wearableParts.flatMap((p) => p.voxels.map((c) => ({ ...c, bone: p.bone })));
    let overlap = 0;
    for (const c of rawCells) if (body.solid(c.x, c.y, c.z)) overlap += 1;
    return {
      cells: rawCells,
      fitMode: 'raw_unfitted',
      fitOk: false,
      admitted: null,
      indexStatus: null,
      overlapCells: overlap,
      droppedCells: 0,
      fitFailure: { kind: err?.code || 'HERO_DESCRIPTOR', reason: String(err?.message || err).slice(0, 240) },
    };
  }
}

// ---------------------------------------------------------------------------
// Clearance: exact squared EDT of body occupancy, inner garment surface, per-region stats
// ---------------------------------------------------------------------------

function edt1d(f, n, d, v, z) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q += 1) {
    let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k -= 1;
      s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k += 1;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q += 1) {
    while (z[k + 1] < q) k += 1;
    d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
  }
}

function squaredEdt(grid, nx, ny, nz) {
  const n = Math.max(nx, ny, nz);
  const f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const idx = (x, y, zz) => (zz * ny + y) * nx + x;
  const pass = (len, get, set) => {
    for (let i = 0; i < len; i += 1) f[i] = get(i);
    edt1d(f, len, d, v, z);
    for (let i = 0; i < len; i += 1) set(i, d[i]);
  };
  for (let zz = 0; zz < nz; zz += 1) for (let y = 0; y < ny; y += 1) pass(nx, (i) => grid[idx(i, y, zz)], (i, val) => { grid[idx(i, y, zz)] = val; });
  for (let zz = 0; zz < nz; zz += 1) for (let x = 0; x < nx; x += 1) pass(ny, (i) => grid[idx(x, i, zz)], (i, val) => { grid[idx(x, i, zz)] = val; });
  for (let y = 0; y < ny; y += 1) for (let x = 0; x < nx; x += 1) pass(nz, (i) => grid[idx(x, y, i)], (i, val) => { grid[idx(x, y, i)] = val; });
}

const BONE_REGION = (bone) => {
  if (!bone) return null;
  if (/^(?:head|jaw|eyelid|brow)/.test(bone)) return 'head_face';
  if (/^neck/.test(bone)) return 'collar_neck';
  if (/^(?:forearm|hand)/.test(bone)) return 'sleeves_cuffs';
  if (/^(?:thigh|shin|foot|skirt)/.test(bone)) return 'hem_legs';
  return null;
};

export function classifyGarmentRegion(cell, landmarks) {
  const fixed = BONE_REGION(cell.bone);
  if (fixed) return fixed;
  const y = (cell.y + (cell.dy ?? 0) + 0.5) * CELL_M;
  const ax = Math.abs((cell.x + 0.5) * CELL_M);
  const { neckY, shoulderY, hipY, chestHalfW } = landmarks;
  const bone = cell.bone || '';
  if (/^upperArm/.test(bone)) return y >= shoulderY - 0.1 ? 'shoulders_axilla' : 'sleeves_cuffs';
  if (/^shoulder/.test(bone)) return 'shoulders_axilla';
  if (/^(?:pelvis|root)/.test(bone)) return y >= hipY - 0.02 ? 'waist_hips' : 'hem_legs';
  if (y >= neckY - 0.05 && ax <= chestHalfW * 0.55) return 'collar_neck';
  if (y >= shoulderY - 0.14 && ax >= chestHalfW * 0.7) return 'shoulders_axilla';
  if (y < hipY - 0.02) return 'hem_legs';
  if (y < hipY + 0.12) return 'waist_hips';
  return 'chest_torso';
}

function stats(values) {
  if (!values.length) return { count: 0, meanMm: 0, p90Mm: 0, p99Mm: 0, maxMm: 0 };
  const s = Float64Array.from(values).sort();
  const pick = (q) => s[Math.min(s.length - 1, Math.floor(q * (s.length - 1)))];
  const mean = s.reduce((a, b) => a + b, 0) / s.length;
  const r1 = (n) => Math.round(n * 10) / 10;
  return { count: s.length, meanMm: r1(mean), p90Mm: r1(pick(0.9)), p99Mm: r1(pick(0.99)), maxMm: r1(s[s.length - 1]) };
}

/**
 * Inner surface = garment cells with a non-garment 6-neighbour that is body or lies closer
 * to the body; gap = centre distance to the nearest body cube minus one cube (touching = 0 mm).
 * Every garment cell then inherits the gap of its nearest inner-surface cell (for heat tint).
 */
export function measureClearance(garmentCells, body) {
  const g = garmentCells.map((c) => ({ ...c, iy: c.y + Math.round(c.dy ?? 0) }));
  if (!g.length) return { gapsByCell: new Float32Array(0), inner: [], penetration: 0 };
  const R = EDT_REACH_CELLS;
  let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const c of g) {
    minX = Math.min(minX, c.x); maxX = Math.max(maxX, c.x);
    minY = Math.min(minY, c.iy); maxY = Math.max(maxY, c.iy);
    minZ = Math.min(minZ, c.z); maxZ = Math.max(maxZ, c.z);
  }
  minX -= R + 1; minY -= R + 1; minZ -= R + 1; maxX += R + 1; maxY += R + 1; maxZ += R + 1;
  const nx = maxX - minX + 1, ny = maxY - minY + 1, nz = maxZ - minZ + 1;
  const grid = new Float64Array(nx * ny * nz);
  const INF = 1e12;
  const at = (x, y, z) => ((z - minZ) * ny + (y - minY)) * nx + (x - minX);
  for (let z = minZ; z <= maxZ; z += 1) {
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) grid[at(x, y, z)] = body.solid(x, y, z) ? 0 : INF;
    }
  }
  squaredEdt(grid, nx, ny, nz);
  const garmentKeys = new Map();
  g.forEach((c, i) => garmentKeys.set(keyOf(c.x, c.iy, c.z), i));
  const dist = (x, y, z) => (x < minX || x > maxX || y < minY || y > maxY || z < minZ || z > maxZ) ? R + 1 : Math.sqrt(grid[at(x, y, z)]);
  const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const dirs26 = [];
  for (let dz = -1; dz <= 1; dz += 1) for (let dy = -1; dy <= 1; dy += 1) for (let dx = -1; dx <= 1; dx += 1) if (dx || dy || dz) dirs26.push([dx, dy, dz]);
  // Innermost layer only: walk down the distance field toward the skin; a garment cube on
  // that path (pocket walls, layered trims) means this cell is not the skin-facing surface.
  const shadowedByGarment = (x, y, z) => {
    let d = dist(x, y, z);
    for (let step = 0; step <= R && d > 0; step += 1) {
      let best = null, bestD = d;
      for (const [dx, dy, dz] of dirs26) {
        const nd = dist(x + dx, y + dy, z + dz);
        if (nd < bestD - 1e-9) { bestD = nd; best = [x + dx, y + dy, z + dz]; }
      }
      if (!best) return false;
      [x, y, z] = best;
      d = bestD;
      if (d > 0 && garmentKeys.has(keyOf(x, y, z))) return true;
    }
    return false;
  };
  const gaps = new Float32Array(g.length).fill(-1);
  const inner = [];
  let penetration = 0;
  for (let i = 0; i < g.length; i += 1) {
    const c = g[i];
    const d0 = dist(c.x, c.iy, c.z);
    if (d0 === 0) { penetration += 1; gaps[i] = -2; continue; }
    let facesBody = false;
    for (const [dx, dy, dz] of dirs) {
      const nxp = c.x + dx, nyp = c.iy + dy, nzp = c.z + dz;
      if (garmentKeys.has(keyOf(nxp, nyp, nzp))) continue;
      if (dist(nxp, nyp, nzp) < d0) { facesBody = true; break; }
    }
    if (facesBody && !shadowedByGarment(c.x, c.iy, c.z)) {
      const gapMm = Math.max(0, (Math.min(d0, R) - 1) * CELL_M * 1000);
      gaps[i] = gapMm;
      inner.push({ i, gapMm, capped: d0 >= R });
    }
  }
  // Multi-source BFS through garment cells to colour the whole shell by its inner gap.
  const queue = inner.map((s) => s.i);
  for (let h = 0; h < queue.length; h += 1) {
    const i = queue[h];
    const c = g[i];
    for (const [dx, dy, dz] of dirs) {
      const j = garmentKeys.get(keyOf(c.x + dx, c.iy + dy, c.z + dz));
      if (j == null || gaps[j] !== -1) continue;
      gaps[j] = gaps[i];
      queue.push(j);
    }
  }
  return { gapsByCell: gaps, inner, penetration, cells: g };
}

function slotClass(descriptor, runtimeMeta, id) {
  const host = runtimeMeta?.host_slot ?? descriptor.hostSlot;
  const mount = runtimeMeta?.mount_slot ?? descriptor.mountSlot;
  const tokens = id.toLowerCase().split('_');
  if (host === 'cloak_backpiece' || mount === 'cape' || mount === 'shawl') return 'cape';
  if (host === 'hair') return 'hair';
  if (host === 'headwear_hat' || host === 'face_accessory' || /^ear\./.test(mount || '')) return 'headwear';
  if (host === 'footwear_shoes' || mount === 'footwear' || mount === 'greaves') return 'footwear';
  if (host === 'waist_ornament' || mount === 'belt') return 'belt';
  if (mount === 'skirt' || tokens.some((t) => /(?:robe|gown|dress|apron|skirt|kilt|tabard|frock|cassock|smock)$/.test(t))) return 'drape';
  return 'fitted';
}

// Regions judged for loose air gaps per slot class. Capes and drapes may hang free below the
// shoulders/waist; hats sit on hair and hair volumes (buns, tails) leave the scalp by design,
// so those two are report-only and judged on clipping alone.
const EVALUATED_REGIONS = {
  cape: ['collar_neck', 'shoulders_axilla'],
  drape: ['collar_neck', 'shoulders_axilla', 'chest_torso', 'waist_hips'],
  hair: [],
  headwear: [],
  footwear: ['hem_legs'],
  belt: ['waist_hips', 'chest_torso'],
  fitted: ['collar_neck', 'shoulders_axilla', 'chest_torso', 'waist_hips', 'sleeves_cuffs', 'hem_legs'],
};

function analyzeFit(dress, body, klass) {
  const clearance = measureClearance(dress.cells, body);
  const byRegion = Object.fromEntries(REGIONS.map((r) => [r, []]));
  const evaluated = new Set(EVALUATED_REGIONS[klass]);
  const evalGaps = [];
  const allGaps = [];
  let capped = 0;
  for (const s of clearance.inner) {
    const cell = clearance.cells[s.i];
    const region = classifyGarmentRegion(cell, body.landmarks);
    byRegion[region].push(s.gapMm);
    allGaps.push(s.gapMm);
    if (evaluated.has(region)) evalGaps.push(s.gapMm);
    if (s.capped) capped += 1;
  }
  const regions = {};
  for (const r of REGIONS) if (byRegion[r].length) regions[r] = { ...stats(byRegion[r]), evaluated: evaluated.has(r) };
  const overall = stats(allGaps);
  const evalStats = stats(evalGaps);
  const balloonRegions = Object.entries(regions)
    .filter(([, s]) => s.evaluated && (s.p90Mm > BALLOON_P90_MM || s.maxMm > BALLOON_MAX_MM))
    .map(([r]) => r);
  const balloonGapFlag = evalGaps.length > 0 && (evalStats.p90Mm > BALLOON_P90_MM || evalStats.maxMm > BALLOON_MAX_MM);
  const skinPenetrationCount = Math.max(clearance.penetration, dress.overlapCells || 0);
  return {
    clearance,
    metrics: {
      garmentCells: dress.cells.length,
      innerSurfaceCells: clearance.inner.length,
      gapCappedCells: capped,
      meanBodyGapMm: overall.meanMm,
      p90BodyGapMm: overall.p90Mm,
      p99BodyGapMm: overall.p99Mm,
      maxBodyGapMm: overall.maxMm,
      evaluatedRegions: [...evaluated],
      evaluatedGap: evalStats,
      snugShare: allGaps.length ? Math.round((allGaps.filter((v) => v <= SNUG_MM).length / allGaps.length) * 1000) / 1000 : 0,
      balloonGapFlag,
      balloonRegions,
      skinPenetrationCount,
      clippingFlag: skinPenetrationCount > 0,
      fitterDroppedCells: dress.droppedCells,
      regions,
    },
  };
}

// ---------------------------------------------------------------------------
// Posing and voxel meshing
// ---------------------------------------------------------------------------

function makePoser(body, poseName, libs) {
  if (!poseName || poseName === 'rest') return null;
  if (body.kind === 'hero_8head') {
    const matrices = libs.heroPose.heroPose(libs.heroBody.HERO_CAGE, poseName);
    return (bone) => {
      const m = matrices[bone] ?? matrices.pelvis;
      if (!m) return null;
      return (x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
    };
  }
  const pose = libs.motion.MOTION_POSE_LIBRARY.poses.find((p) => p.id === POSE_IDS[poseName]);
  if (!pose) return null;
  const posed = libs.motion.poseBodyRig(body.rig, pose, 1, libs.motion.rootOffsetAt(body.rig, pose, 1, 0));
  const alias = (bone) => {
    if (posed[bone]) return bone;
    if (/^(?:skirt|root)/.test(bone || '')) return 'pelvis';
    if (/^(?:jaw|eyelid|brow)/.test(bone || '')) return 'head';
    return 'pelvis';
  };
  return (bone) => {
    const bt = posed[alias(bone)];
    if (!bt) return null;
    const { R, T, O } = bt;
    return (x, y, z) => {
      const vx = x - O[0], vy = y - O[1], vz = z - O[2];
      return [T[0] + R[0] * vx + R[1] * vy + R[2] * vz, T[1] + R[3] * vx + R[4] * vy + R[5] * vz, T[2] + R[6] * vx + R[7] * vy + R[8] * vz];
    };
  };
}

const FACES = [
  { n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
  { n: [-1, 0, 0], c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]] },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { n: [0, 0, 1], c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]] },
  { n: [0, 0, -1], c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]] },
];

function rgb01(hex, fallback) {
  if (!Number.isFinite(hex)) return fallback;
  return [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
}

/** Heat ramp: snug green -> 38 mm yellow -> 65 mm+ red; skin penetration magenta. */
function heatColor(base, gapMm) {
  let hot;
  if (gapMm === -2) hot = [0.9, 0.15, 0.85];
  else if (gapMm < 0 || gapMm <= SNUG_MM) hot = [0.2, 0.68, 0.32];
  else if (gapMm <= BALLOON_P90_MM) {
    const t = (gapMm - SNUG_MM) / (BALLOON_P90_MM - SNUG_MM);
    hot = [0.2 + 0.75 * t, 0.68 + 0.2 * t, 0.32 - 0.15 * t];
  } else {
    const t = Math.min(1, (gapMm - BALLOON_P90_MM) / (BALLOON_MAX_MM - BALLOON_P90_MM));
    hot = [0.95, 0.88 - 0.7 * t, 0.17 - 0.05 * t];
  }
  const lum = (base[0] + base[1] + base[2]) / 3;
  return [hot[0] * 0.8 + lum * 0.2, hot[1] * 0.8 + lum * 0.2, hot[2] * 0.8 + lum * 0.2];
}

/** Exposed-face voxel mesh; faces between any two occupied cubes are culled in bind space. */
function buildVoxelMesh(layers, poser) {
  const occ = new Set();
  for (const layer of layers) for (const c of layer.cells) occ.add(keyOf(c.x, c.y + Math.round(c.dy ?? 0), c.z));
  const pos = [], nrm = [], col = [], idx = [];
  const bounds = { minX: Infinity, minY: Infinity, minZ: Infinity, maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity };
  let v = 0;
  const xformCache = new Map();
  const xf = (bone) => {
    if (!poser) return null;
    if (!xformCache.has(bone)) xformCache.set(bone, poser(bone));
    return xformCache.get(bone);
  };
  for (const layer of layers) {
    for (let ci = 0; ci < layer.cells.length; ci += 1) {
      const c = layer.cells[ci];
      const iy = c.y + Math.round(c.dy ?? 0);
      const colr = layer.color(c, ci);
      const t = xf(c.bone);
      for (const face of FACES) {
        if (occ.has(keyOf(c.x + face.n[0], iy + face.n[1], c.z + face.n[2]))) continue;
        const pts = face.c.map(([ox, oy, oz]) => {
          const x = (c.x + ox) * CELL_M, y = (c.y + (c.dy ?? 0) + oy) * CELL_M, z = (c.z + oz) * CELL_M;
          return t ? t(x, y, z) : [x, y, z];
        });
        let n = face.n;
        if (t) {
          const ux = pts[1][0] - pts[0][0], uy = pts[1][1] - pts[0][1], uz = pts[1][2] - pts[0][2];
          const wx = pts[3][0] - pts[0][0], wy = pts[3][1] - pts[0][1], wz = pts[3][2] - pts[0][2];
          const nx = wy * uz - wz * uy, ny = wz * ux - wx * uz, nz = wx * uy - wy * ux;
          const l = Math.hypot(nx, ny, nz) || 1;
          n = [nx / l, ny / l, nz / l];
        }
        for (const p of pts) {
          pos.push(p[0], p[1], p[2]);
          nrm.push(n[0], n[1], n[2]);
          col.push(colr[0], colr[1], colr[2]);
          if (p[0] < bounds.minX) bounds.minX = p[0];
          if (p[0] > bounds.maxX) bounds.maxX = p[0];
          if (p[1] < bounds.minY) bounds.minY = p[1];
          if (p[1] > bounds.maxY) bounds.maxY = p[1];
          if (p[2] < bounds.minZ) bounds.minZ = p[2];
          if (p[2] > bounds.maxZ) bounds.maxZ = p[2];
        }
        idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
        v += 4;
      }
    }
  }
  return { vertexCount: v, pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(col), idx: Uint32Array.from(idx), bounds };
}

function dressedLayers(body, dress, gapsByCell, heat) {
  const skin = [0.82, 0.66, 0.54];
  const bodyCells = dress.renderBody ?? body.cells;
  const grey = (c) => {
    const [r, g, b] = rgb01(c.color, skin);
    const l = (r + g + b) / 3;
    return [l * 0.75 + 0.18, l * 0.75 + 0.18, l * 0.75 + 0.2];
  };
  return [
    { cells: bodyCells, color: heat ? grey : (c) => rgb01(c.color, skin) },
    {
      cells: dress.cells,
      color: (c, i) => {
        const base = rgb01(c.color, [0.55, 0.5, 0.62]);
        return heat && gapsByCell ? heatColor(base, gapsByCell[i] ?? -1) : base;
      },
    },
  ];
}

// ---------------------------------------------------------------------------
// Sheet composition
// ---------------------------------------------------------------------------

function cropSets(klass, L) {
  const w = L.chestHalfW;
  const box = (minX, maxX, minY, maxY, minZ = -0.22, maxZ = 0.22) => ({ minX, maxX, minY, maxY, minZ, maxZ });
  if (klass === 'headwear' || klass === 'hair') {
    const head = box(-0.18, 0.18, L.neckY - 0.02, L.crownY + 0.14, -0.2, 0.2);
    return [
      { title: 'HEAD FIT FRONT (+Z)', box: head, az: 0, el: 6 },
      { title: 'HEAD FIT SIDE (+X)', box: head, az: 90, el: 6 },
      { title: 'HEAD FIT REAR 3/4', box: head, az: 210, el: 14 },
    ];
  }
  if (klass === 'footwear') {
    const feet = box(-0.24, 0.24, -0.01, 0.26, -0.2, 0.26);
    return [
      { title: 'FOOT FIT SIDE (+X)', box: feet, az: 90, el: 6 },
      { title: 'FOOT FIT FRONT 3/4', box: feet, az: 32, el: 14 },
      { title: 'FOOT FIT REAR 3/4', box: feet, az: 212, el: 14 },
    ];
  }
  if (klass === 'belt') {
    const band = box(-(w + 0.12), w + 0.12, L.hipY - 0.2, L.hipY + 0.24, -0.26, 0.26);
    return [
      { title: 'WAIST FIT FRONT (+Z)', box: band, az: 0, el: 8 },
      { title: 'WAIST FIT SIDE (+X)', box: band, az: 90, el: 8 },
      { title: 'WAIST FIT REAR 3/4', box: band, az: 210, el: 12 },
    ];
  }
  const collar = box(-w * 0.85, w * 0.85, L.neckY - 0.12, L.neckY + 0.1);
  const shoulder = box(w * 0.25, w + 0.17, L.shoulderY - 0.24, L.shoulderY + 0.1);
  const waist = box(-(w + 0.08), w + 0.08, L.hipY - 0.08, L.hipY + 0.22);
  if (klass === 'cape') {
    return [
      { title: 'COLLAR / NECK FIT', box: collar, az: 25, el: 12 },
      { title: 'SHOULDER / AXILLA FIT', box: shoulder, az: 120, el: 10 },
      { title: 'BACK DRAPE FIT (REAR)', box: box(-(w + 0.12), w + 0.12, L.hipY - 0.35, L.neckY + 0.08, -0.32, 0.22), az: 180, el: 8 },
    ];
  }
  return [
    { title: 'COLLAR / NECK FIT', box: collar, az: 25, el: 12 },
    { title: 'SHOULDER / AXILLA FIT', box: shoulder, az: 62, el: 6 },
    { title: 'WAIST / TORSO FIT', box: waist, az: 28, el: 8 },
  ];
}

function verdictColor(v) {
  if (v === 'PASS_VISUAL_CHECK') return [36, 128, 72, 225];
  if (v === 'AIR_GAP_LOOSE') return [190, 110, 28, 235];
  return [185, 42, 42, 235];
}

function raceBadge(r) {
  const m = r.metrics;
  const bad = m.clippingFlag || !r.fitOk;
  const warn = m.balloonGapFlag;
  const txt = `${r.alias}: P90 ${m.p90BodyGapMm}MM MAX ${m.maxBodyGapMm}MM CLIP ${m.skinPenetrationCount}${r.fitOk ? '' : ' FIT-FAIL'}`;
  return { txt, bg: bad ? [185, 42, 42, 235] : warn ? [190, 110, 28, 235] : [36, 128, 72, 220] };
}

export async function renderGarmentFitSheet(options) {
  const t0 = performance.now();
  const id = options.entry;
  if (!id) throw new Error('Pass --entry <garment_id>');
  const size = Math.max(160, Math.min(512, Number(options.size ?? 320) | 0));
  const ssaa = size <= 360 ? 2 : 1;
  const libs = await loadLibs();
  const record = libs.index.wearables.find((w) => w.id === id) ?? null;
  const runtimeMeta = libs.runtime.items?.[id] ?? null;
  const live = await libs.catalogLib.discoverWearableCatalog({ entryIds: [id] });
  const src = live.find((item) => item.id === id);
  if (!src) throw new Error(`Garment ${id} not found in the live wearable catalog`);
  const descriptor = libs.catalogLib.detectBuilderContract(src).invoke(id, { entryId: id, mode: 'wearable', lod: 0, lodLevel: 0 });
  const klass = slotClass(descriptor, runtimeMeta, id);
  const poseName = options.pose && options.pose !== 'auto' ? options.pose : (klass === 'footwear' || runtimeMeta?.host_slot === 'lower_outfit' ? 'step' : 'raise');
  const raceTokens = (options.races?.length ? options.races : DEFAULT_RACES).map((t) => resolveRaceToken(t, libs.profiles));

  const results = [];
  try {
    for (const rt of raceTokens) {
      const body = rt.hero ? buildHeroBodyRecord(rt.hero, libs) : await buildRaceBody(rt.raceId, libs);
      const dress = body.kind === 'hero_8head' ? dressHero(descriptor, body, libs) : dressRace(descriptor, body, record, libs);
      const { clearance, metrics } = analyzeFit(dress, body, klass);
      results.push({ alias: rt.alias, raceId: body.raceId, bodyKind: body.kind, note: rt.note ?? null, body, dress, clearance, metrics, fitOk: dress.fitOk });
    }
  } finally {
    descriptor?.dispose?.();
  }

  const primary = results[0];
  const scored = (r) => (r.metrics.clippingFlag ? 1e6 : 0) + (r.fitOk ? 0 : 5e5) + r.metrics.evaluatedGap.p90Mm;
  const worst = results.reduce((a, b) => (scored(b) > scored(a) ? b : a), primary);

  // Wardrobe index / runtime / cloth verdict status.
  const compat = record?.compatibility ?? [];
  const admittedRaces = compat.filter((c) => ADMITTED.has(c.fourLayer?.status ?? c.status)).map((c) => c.raceId);
  const rejectedRaces = compat.filter((c) => !ADMITTED.has(c.fourLayer?.status ?? c.status))
    .map((c) => ({ raceId: c.raceId, status: c.fourLayer?.status ?? c.status, reason: c.fourLayer?.reason ?? c.reason ?? null }));
  const runtimePairs = Object.entries(runtimeMeta?.pairs ?? {}).filter(([, p]) => p?.ok !== false).map(([raceId]) => raceId);
  const verdict = libs.verdicts.items?.[id] ?? null;
  const wardrobeIndexStatus = {
    inIndex: Boolean(record),
    kind: record?.kind ?? null,
    schemaOk: record ? record.schema?.status === 'passed' : false,
    schemaIssues: record?.schema?.issues ?? [],
    indexAdmittedRaceCount: admittedRaces.length,
    runtimeAdmittedRaceCount: runtimePairs.length,
    runtimeReason: runtimeMeta?.reason ?? null,
    admittedRaces,
    runtimeAdmittedRaces: runtimePairs,
    rejectedRaces,
    clothMotionVerdict: verdict ? { verdict: verdict.verdict, verifiedRaces: verdict.verified_races?.length ?? 0, failRaces: Object.keys(verdict.fail ?? {}) } : (klass === 'cape' ? { verdict: 'not_in_verdict_snapshot' } : null),
  };

  const isHair = record?.kind === 'hair' || klass === 'hair';
  const primaryRejected = primary.bodyKind === 'runtime_race' && primary.dress.admitted === false;
  const fitterFail = !wardrobeIndexStatus.schemaOk || (!isHair && admittedRaces.length === 0) || !primary.fitOk || primaryRejected;
  const clipping = results.some((r) => r.metrics.clippingFlag && (r === primary || r.dress.admitted !== false));
  const loose = results.some((r) => r.metrics.balloonGapFlag && (r === primary || r.dress.admitted !== false));
  const overallFitVerdict = fitterFail || clipping ? 'CLIPPING_OR_FITTER_FAIL' : loose ? 'AIR_GAP_LOOSE' : 'PASS_VISUAL_CHECK';
  const verdictReasons = [];
  if (!wardrobeIndexStatus.schemaOk) verdictReasons.push('wardrobe index schema not passed');
  if (!isHair && admittedRaces.length === 0) verdictReasons.push('fitter admits 0 races in wardrobe_index_v1');
  if (primaryRejected) verdictReasons.push(`${primary.alias} rejected by fitter (${primary.dress.indexStatus?.status}: ${primary.dress.indexStatus?.reason})`);
  for (const r of results) {
    if (!r.fitOk) verdictReasons.push(`${r.alias}: fit failed (${r.dress.fitFailure?.kind ?? 'unknown'})`);
    if (r.metrics.clippingFlag) verdictReasons.push(`${r.alias}: ${r.metrics.skinPenetrationCount} garment cubes inside skin`);
    if (r.metrics.balloonGapFlag) verdictReasons.push(`${r.alias}: loose air gap in ${r.metrics.balloonRegions.join(', ') || 'evaluated regions'} (p90 ${r.metrics.evaluatedGap.p90Mm} mm, max ${r.metrics.evaluatedGap.maxMm} mm)`);
  }

  // ---------------- Render ----------------
  const raster = new FilmstripRasterizer(size, ssaa);
  const primaryMesh = buildVoxelMesh(dressedLayers(primary.body, primary.dress, primary.clearance.gapsByCell, false), null);
  const worstHeatMesh = buildVoxelMesh(dressedLayers(worst.body, worst.dress, worst.clearance.gapsByCell, true), null);
  const poser = makePoser(worst.body, poseName, libs);
  const posedMesh = buildVoxelMesh(dressedLayers(worst.body, worst.dress, worst.clearance.gapsByCell, false), poser);
  const full = (mesh) => ({ ...mesh.bounds, minY: Math.min(mesh.bounds.minY, -0.02) });
  const row1 = [
    { title: 'FRONT (+Z)', az: 0, el: 4 },
    { title: 'FRONT 3/4', az: 38, el: 10 },
    { title: 'SIDE (+X)', az: 90, el: 4 },
    { title: 'REAR 3/4', az: 218, el: 10 },
  ];
  const crops = cropSets(klass, worst.body.landmarks);
  const strip = results.length > 1 ? results : [];
  const cols = 4, gap = 4, pad = 6, headerH = 58, captionH = 0;
  const stripRows = Math.ceil(strip.length / cols);
  const rows = 2 + stripRows;
  const sheetW = pad * 2 + cols * size + (cols - 1) * gap;
  const sheetH = headerH + pad * 2 + rows * (size + captionH) + (rows - 1) * gap;
  const sheet = new Uint8Array(sheetW * sheetH * 4);
  fillRect(sheet, sheetW, sheetH, 0, 0, sheetW, sheetH, 22, 27, 35, 255);
  fillRect(sheet, sheetW, sheetH, 0, headerH - 1, sheetW, 1, 66, 78, 96, 255);
  drawText(sheet, sheetW, sheetH, 10, 7,
    `${options.label ? `${options.label} | ` : ''}${id} | ${runtimeMeta?.host_slot ?? descriptor.hostSlot}/${runtimeMeta?.mount_slot ?? descriptor.mountSlot} L${descriptor.layer} | CLASS:${klass} | PRIMARY:${primary.alias}`,
    1, 240, 245, 252);
  let bx = 10;
  const top = [
    { txt: overallFitVerdict, bg: verdictColor(overallFitVerdict) },
    { txt: `INDEX ADMIT:${admittedRaces.length}/${compat.length} RUNTIME:${runtimePairs.length}`, bg: admittedRaces.length ? [46, 60, 82, 225] : [185, 42, 42, 235] },
    { txt: `SCHEMA:${wardrobeIndexStatus.schemaOk ? 'OK' : 'FAIL'}`, bg: wardrobeIndexStatus.schemaOk ? [36, 128, 72, 220] : [185, 42, 42, 235] },
  ];
  if (wardrobeIndexStatus.clothMotionVerdict) top.push({ txt: `CLOTH:${wardrobeIndexStatus.clothMotionVerdict.verdict}`, bg: [46, 60, 82, 225] });
  for (const p of top) { drawBadge(sheet, sheetW, sheetH, bx, 21, p.txt, p.bg); bx += p.txt.length * 6 + 14; }
  bx = 10;
  for (const r of results) {
    const p = raceBadge(r);
    drawBadge(sheet, sheetW, sheetH, bx, 38, p.txt, p.bg);
    bx += p.txt.length * 6 + 14;
  }

  const place = (i, r) => [pad + i * (size + gap), headerH + pad + r * (size + captionH + gap)];
  row1.forEach((shot, i) => {
    const [x, y] = place(i, 0);
    const cam = fitCameraToBounds(full(primaryMesh), shot.az, shot.el, { fill: 0.86 });
    blitPanel(sheet, sheetW, x, y, raster.renderPanel(primaryMesh, full(primaryMesh), cam), size);
    drawBadge(sheet, sheetW, sheetH, x + 6, y + 6, `${shot.title} | ${primary.alias}`);
  });
  crops.forEach((shot, i) => {
    const [x, y] = place(i, 1);
    const cam = fitCameraToBounds(shot.box, shot.az, shot.el, { fill: 0.92, includeGround: false });
    blitPanel(sheet, sheetW, x, y, raster.renderPanel(worstHeatMesh, full(worstHeatMesh), cam), size);
    drawBadge(sheet, sheetW, sheetH, x + 6, y + 6, `${shot.title} | ${worst.alias} HEAT`);
    const region = /COLLAR/.test(shot.title) ? 'collar_neck' : /SHOULDER/.test(shot.title) ? 'shoulders_axilla' : /WAIST/.test(shot.title) ? 'waist_hips' : /HEAD/.test(shot.title) ? 'head_face' : /FOOT/.test(shot.title) ? 'hem_legs' : /BACK/.test(shot.title) ? 'chest_torso' : 'chest_torso';
    const s = worst.metrics.regions[region];
    drawBadge(sheet, sheetW, sheetH, x + 6, y + size - 19,
      s ? `${region}: MEAN ${s.meanMm} P90 ${s.p90Mm} MAX ${s.maxMm}MM` : `${region}: NOT COVERED`,
      s && (s.p90Mm > BALLOON_P90_MM || s.maxMm > BALLOON_MAX_MM) && s.evaluated ? [155, 36, 36, 215] : [20, 28, 38, 200]);
  });
  {
    const [x, y] = place(3, 1);
    const cam = fitCameraToBounds(full(posedMesh), poseName === 'step' ? 70 : 30, 8, { fill: 0.86 });
    blitPanel(sheet, sheetW, x, y, raster.renderPanel(posedMesh, full(posedMesh), cam), size);
    drawBadge(sheet, sheetW, sheetH, x + 6, y + 6, `POSE (${poseName === 'step' ? 'STEP' : poseName === 'raise' ? 'ARMS RAISE' : 'REST'}) | ${worst.alias}`);
    drawBadge(sheet, sheetW, sheetH, x + 6, y + size - 19, poser ? 'RIGID PER-BONE POSE PREVIEW' : 'REST POSE', [20, 28, 38, 200]);
  }
  strip.forEach((r, i) => {
    const [x, y] = place(i % cols, 2 + Math.floor(i / cols));
    const mesh = buildVoxelMesh(dressedLayers(r.body, r.dress, r.clearance.gapsByCell, false), null);
    const cam = fitCameraToBounds(full(mesh), 30, 8, { fill: 0.86 });
    blitPanel(sheet, sheetW, x, y, raster.renderPanel(mesh, full(mesh), cam), size);
    drawBadge(sheet, sheetW, sheetH, x + 6, y + 6, `${r.alias} | ${r.dress.fitMode}${r.dress.indexStatus ? ` | ${r.dress.indexStatus.status}` : ''}`);
    const p = raceBadge(r);
    drawBadge(sheet, sheetW, sheetH, x + 6, y + size - 19, `MEAN ${r.metrics.meanBodyGapMm} P90 ${r.metrics.p90BodyGapMm} MAX ${r.metrics.maxBodyGapMm}MM`, p.bg);
  });
  const png = encodePngRgba(sheetW, sheetH, sheet);
  if (options.out) {
    const outAbs = path.resolve(options.out);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    fs.writeFileSync(outAbs, png);
  }

  const raceReport = (r) => ({
    alias: r.alias,
    raceId: r.raceId,
    bodyKind: r.bodyKind,
    note: r.note,
    fitMode: r.dress.fitMode,
    fitOk: r.fitOk,
    fitFailure: r.dress.fitFailure,
    indexStatus: r.dress.indexStatus,
    admittedInIndex: r.dress.admitted,
    ...r.metrics,
  });
  const report = {
    schema: 'garment_fit_sheet.v1',
    entryId: id,
    name: descriptor.name ?? runtimeMeta?.name_zh ?? null,
    hostSlot: runtimeMeta?.host_slot ?? descriptor.hostSlot,
    mountSlot: runtimeMeta?.mount_slot ?? descriptor.mountSlot,
    layer: descriptor.layer,
    slotClass: klass,
    pose: poseName,
    thresholds: { snugMm: SNUG_MM, balloonP90Mm: BALLOON_P90_MM, balloonMaxMm: BALLOON_MAX_MM, gapCapMm: (EDT_REACH_CELLS - 1) * 10 },
    primaryRace: primary.alias,
    worstRace: worst.alias,
    meanBodyGapMm: primary.metrics.meanBodyGapMm,
    p90BodyGapMm: primary.metrics.p90BodyGapMm,
    maxBodyGapMm: primary.metrics.maxBodyGapMm,
    balloonGapFlag: results.some((r) => r.metrics.balloonGapFlag),
    skinPenetrationCount: primary.metrics.skinPenetrationCount,
    clippingFlag: clipping,
    races: results.map(raceReport),
    wardrobeIndexStatus,
    overallFitVerdict,
    verdictReasons,
    out: options.out ? path.resolve(options.out) : null,
    width: sheetW,
    height: sheetH,
    bytes: png.byteLength,
    totalMs: Math.round(performance.now() - t0),
  };
  if (options.jsonOut) {
    const jsonAbs = path.resolve(options.jsonOut);
    fs.mkdirSync(path.dirname(jsonAbs), { recursive: true });
    fs.writeFileSync(jsonAbs, JSON.stringify(report, null, 2));
  }
  return report;
}

async function main() {
  const { values } = parseArgs({
    options: {
      entry: { type: 'string', multiple: true },
      out: { type: 'string' },
      'out-dir': { type: 'string' },
      'json-out': { type: 'string' },
      races: { type: 'string' },
      pose: { type: 'string', default: 'auto' },
      size: { type: 'string', default: '320' },
      label: { type: 'string' },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
  });
  const entries = values.entry ?? [];
  if (values.help || !entries.length) {
    console.log([
      'Headless dressed-body garment fit sheet and air-gap analyzer',
      'Usage:',
      '  node scripts/engineering/render-garment-fit-sheet.mjs --entry <garment_id> --out <png> [--json-out <json>]',
      '    [--races human_male,human_female,elf_female,catfolk_male] [--pose rest|raise|step] [--size 320]',
      '  node scripts/engineering/render-garment-fit-sheet.mjs --entry <id1> --entry <id2> --out-dir <dir> [...]',
      `Race tokens: runtime race ids or ${Object.keys(RACE_ALIASES).join(', ')} (with optional _male/_female)`,
    ].join('\n'));
    return;
  }
  if (values.pose && !['auto', 'rest', 'raise', 'step'].includes(values.pose)) throw new Error('--pose must be rest, raise or step');
  if (entries.length > 1 && !values['out-dir']) throw new Error('Several --entry values need --out-dir');
  const races = values.races ? values.races.split(',').map((s) => s.trim()).filter(Boolean) : DEFAULT_RACES;
  const reports = [];
  for (const entry of entries) {
    const multi = entries.length > 1 || (!values.out && values['out-dir']);
    const out = multi ? path.join(values['out-dir'], `${entry}_fit.png`) : values.out;
    const jsonOut = multi ? path.join(values['out-dir'], `${entry}_fit.json`) : values['json-out'];
    const report = await renderGarmentFitSheet({ entry, out, jsonOut, races, pose: values.pose, size: Number(values.size), label: values.label });
    reports.push(report);
    if (!values.json) {
      const racesTxt = report.races.map((r) => `${r.alias}[${r.fitMode} mean=${r.meanBodyGapMm} p90=${r.p90BodyGapMm} max=${r.maxBodyGapMm}mm clip=${r.skinPenetrationCount}${r.balloonGapFlag ? ' LOOSE' : ''}${r.fitOk ? '' : ' FITFAIL'}]`).join(' ');
      console.log(`[garment-fit] ${report.entryId} (${report.slotClass}) ${report.overallFitVerdict} index=${report.wardrobeIndexStatus.indexAdmittedRaceCount} runtime=${report.wardrobeIndexStatus.runtimeAdmittedRaceCount} ${racesTxt} -> ${report.out ?? '(no png)'} (${report.totalMs}ms)`);
    }
  }
  if (values.json) console.log(JSON.stringify(reports.length === 1 ? reports[0] : reports, null, 2));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`[render-garment-fit-sheet] ERROR: ${err instanceof Error ? err.stack || err.message : String(err)}`);
    process.exitCode = 1;
  });
}
