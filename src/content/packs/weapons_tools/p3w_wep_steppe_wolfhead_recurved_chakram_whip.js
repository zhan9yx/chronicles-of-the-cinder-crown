/**
 * @file src/content/packs/weapons_tools/p3w_wep_steppe_wolfhead_recurved_chakram_whip.js
 * Phase 3 Wave P3A18 (Part B Portable Weapon - AtomicSpec v1 item):
 * `c5_wt_wep_steppe_wolfhead_recurved_chakram_whip` (草原狼首反曲刃环鞭 / Steppe Wolfhead Recurved Chakram Whip).
 *
 * High-detail Skill 06 & 13 craft (0.007m voxel scale, <= 0.008m fine weapon standard):
 * - Tightly coiled braided cowhide leather whip body with articulated forged-iron joints
 *   (>= 3x3 cross-section along entire coil for rock-solid LOD1 continuity).
 * - Sculpted silver-and-bronze snarling steppe wolfhead grip pommel inlaid with vivid
 *   turquoise eyes (`forged_metal` + `leather_dark`).
 * - Sharp recurved crescent-blade war chakram linked to the whip tip via a forged-bronze
 *   swivel shackle, with hollow open center and flaring recurved steel wing edges.
 * - Zero heavy pedestal or stand; rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_wt_wep_steppe_wolfhead_recurved_chakram_whip';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.007; // <= 0.008m portable weapon fine detail standard
const DIM_X = 76;
const DIM_Y = 18;
const DIM_Z = 56;
const CX = 38;
const CZ = 28;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.455, 0.077, 0.245]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'whip',
      'chakram',
      'steppe_weapon',
      'small_prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

const PAL = Object.freeze({
  leatherDeep: 0x3b2214,
  leatherMid: 0x5c3720,
  leatherTan: 0x825130,
  leatherStitch: 0xa67247,
  ironDark: 0x3a404a,
  ironMid: 0x626b78,
  steelMid: 0x9aa6b5,
  steelBright: 0xd0dce8,
  steelEdge: 0xf0f6fc,
  silverDark: 0x8c97a6,
  silverMid: 0xbcc7d4,
  silverBright: 0xe3ebf2,
  bronzeDeep: 0x734f1e,
  bronzeMid: 0xad7c34,
  bronzeBright: 0xd9a84e,
  turquoiseDeep: 0x168f88,
  turquoiseBright: 0x32d6cc,
  fangIvory: 0xede6d5,
});

function setSafe(g, x, y, z, col, mat = 'leather_dark') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'leather_dark') {
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(DIM_X - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(DIM_Y - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(DIM_Z - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function buildWolfheadGrip(g) {
  const gripZ = 40;

  // Leather-wrapped handle grip shaft (x = 18..31, y = 0..5, z = gripZ-2..gripZ+2)
  for (let x = 18; x <= 31; x++) {
    const isCollar = x === 18 || x === 19 || x === 30 || x === 31;
    const isMidRing = x === 24 || x === 25;
    const r = isCollar ? 2.8 : (isMidRing ? 2.6 : 2.35);
    for (let dy = 0; dy <= 5; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        const cy = 2.5;
        if (Math.hypot(dy - cy, dz) > r) continue;
        if (isCollar) {
          const col = x === 19 || x === 30 ? PAL.bronzeBright : PAL.bronzeMid;
          setSafe(g, x, dy, gripZ + dz, col, 'forged_metal');
        } else if (isMidRing) {
          const col = x === 24 ? PAL.silverBright : PAL.silverMid;
          setSafe(g, x, dy, gripZ + dz, col, 'forged_metal');
        } else {
          const braid = ((x + dy + dz) % 4 + 4) % 4;
          const col = braid === 0 ? PAL.leatherDeep : (braid === 2 ? PAL.leatherTan : PAL.leatherMid);
          setSafe(g, x, dy, gripZ + dz, col, 'leather_dark');
        }
      }
    }
  }

  // Sculpted silver-and-bronze snarling wolfhead pommel facing -X (x = 6..18, y = 0..10)
  // Mane ruff collar transitioning from grip into wolf skull (x = 15..18)
  for (let x = 15; x <= 18; x++) {
    for (let y = 0; y <= 7; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        const dist = Math.hypot(y - 3.4, dz * 0.95);
        if (dist > 3.7) continue;
        const isManeTip = dist > 2.8 && ((y + dz) % 2 === 0);
        const col = isManeTip ? PAL.bronzeBright : (x === 16 ? PAL.silverBright : PAL.silverMid);
        setSafe(g, x, y, gripZ + dz, col, 'forged_metal');
      }
    }
  }

  // Wolf cranium & brow ridges (x = 10..15, y = 1..7, z = gripZ-3..gripZ+3)
  for (let x = 10; x <= 15; x++) {
    const t = (x - 10) / 5;
    const halfZ = 2.2 + t * 1.3;
    const maxY = 5.6 + t * 1.4;
    for (let y = 1; y <= Math.ceil(maxY); y++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.abs(dz) > halfZ) continue;
        if (y === Math.ceil(maxY) && Math.abs(dz) >= halfZ - 0.5) continue;
        const col = y >= 5 ? PAL.silverBright : (x <= 11 ? PAL.bronzeMid : PAL.silverMid);
        setSafe(g, x, y, gripZ + dz, col, 'forged_metal');
      }
    }
  }

  // Elongated wolf snout & dark bronze nose bridge (x = 6..10, y = 2..5)
  boxSafe(g, 6, 3, gripZ - 1, 10, 5, gripZ + 1, PAL.silverBright, 'forged_metal');
  boxSafe(g, 6, 4, gripZ - 1, 7, 5, gripZ + 1, PAL.bronzeDeep, 'forged_metal');
  // Lower snarling jaw & bright ivory/silver fangs (x = 7..12, y = 0..2)
  boxSafe(g, 7, 0, gripZ - 1, 12, 1, gripZ + 1, PAL.silverDark, 'forged_metal');
  setSafe(g, 7, 2, gripZ - 1, PAL.fangIvory, 'bone_antler');
  setSafe(g, 7, 2, gripZ + 1, PAL.fangIvory, 'bone_antler');
  setSafe(g, 9, 2, gripZ - 1, PAL.fangIvory, 'bone_antler');
  setSafe(g, 9, 2, gripZ + 1, PAL.fangIvory, 'bone_antler');

  // Swept-back pointed wolf ears (x = 13..16, y = 7..10, z = gripZ +- 2..3)
  boxSafe(g, 13, 7, gripZ - 3, 15, 8, gripZ - 2, PAL.silverMid, 'forged_metal');
  boxSafe(g, 14, 9, gripZ - 3, 16, 10, gripZ - 2, PAL.bronzeBright, 'forged_metal');
  boxSafe(g, 13, 7, gripZ + 2, 15, 8, gripZ + 3, PAL.silverMid, 'forged_metal');
  boxSafe(g, 14, 9, gripZ + 2, 16, 10, gripZ + 3, PAL.bronzeBright, 'forged_metal');

  // Inlaid vivid turquoise wolf eyes on both flanks (x = 11..12, y = 4..5, z = gripZ +- 3)
  boxSafe(g, 11, 4, gripZ - 3, 12, 5, gripZ - 3, PAL.turquoiseBright, 'glazed_ceramic');
  setSafe(g, 11, 4, gripZ - 3, PAL.turquoiseDeep, 'glazed_ceramic');
  boxSafe(g, 11, 4, gripZ + 3, 12, 5, gripZ + 3, PAL.turquoiseBright, 'glazed_ceramic');
  setSafe(g, 11, 4, gripZ + 3, PAL.turquoiseDeep, 'glazed_ceramic');

  // Forged-bronze swivel ring connecting grip front to coiled whip body
  boxSafe(g, 31, 1, gripZ - 1, 34, 4, gripZ + 1, PAL.bronzeBright, 'forged_metal');
}

function buildCoiledWhipBody(g) {
  // Smooth continuous 1.7-turn coil starting at grip front (33, 40) and feeding out to chakram shackle (47, 25)
  const path = [];
  const coilCx = 32;
  const coilCz = 24;

  // Segment 1: lead-in from grip swivel (33, 40) to outer coil start (angle = 0.48*PI)
  const leadSteps = 16;
  const aStart = 0.48 * Math.PI;
  const rStart = 16.5;
  const xStart = coilCx + Math.cos(aStart) * rStart;
  const zStart = coilCz + Math.sin(aStart) * rStart;
  for (let i = 0; i <= leadSteps; i++) {
    const t = i / leadSteps;
    path.push([
      33 + (xStart - 33) * t,
      1.5,
      40 + (zStart - 40) * t,
    ]);
  }

  // Segment 2: tight spiral coil (1.65 turns counterclockwise, radius 16.5 -> 7.2)
  const spiralSteps = 190;
  const totalAngle = Math.PI * 3.28;
  for (let i = 1; i <= spiralSteps; i++) {
    const t = i / spiralSteps;
    const ang = aStart - t * totalAngle;
    const r = rStart - t * 9.3;
    const x = coilCx + Math.cos(ang) * r;
    const z = coilCz + Math.sin(ang) * r;
    // Slight natural undulation on inner turn, resting on y = 0..3
    const y = t > 0.72 ? 1.5 + Math.sin((t - 0.72) / 0.28 * Math.PI) * 2.4 : 1.5;
    path.push([x, y, z]);
  }

  // Segment 3: whip tail emerging smoothly over the outer coil to chakram swivel at (47, 25)
  const last = path[path.length - 1];
  const tailSteps = 34;
  for (let i = 1; i <= tailSteps; i++) {
    const t = i / tailSteps;
    const x = last[0] + (47 - last[0]) * t;
    const z = last[2] + (25 - last[2]) * t;
    // Arch gracefully up over the outer whip turn so it crosses cleanly in 3D, then meets shackle
    const arch = Math.sin(t * Math.PI) * 3.4;
    const y = 1.5 + arch;
    path.push([x, y, z]);
  }

  // Stamp thick >= 3x3 braided cowhide & iron-jointed whip cross-section along entire path
  for (let idx = 0; idx < path.length; idx++) {
    const [px, py, pz] = path[idx];
    const cx = Math.round(px);
    const cy = Math.round(py);
    const cz = Math.round(pz);
    const isIronJoint = (idx % 14) >= 11 && idx > 6 && idx < path.length - 4;
    const isBronzeBand = (idx % 28) === 12 && idx > 6;

    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const gy = cy + dy;
          if (gy < 0) continue;
          // Rounded 3x3 cross-section (skip far 3D corners only on top edge)
          if (Math.abs(dx) === 1 && Math.abs(dy) === 1 && Math.abs(dz) === 1 && dy > 0) continue;

          if (isBronzeBand) {
            setSafe(g, cx + dx, gy, cz + dz, PAL.bronzeBright, 'forged_metal');
          } else if (isIronJoint) {
            const col = dy >= 0 ? PAL.ironMid : PAL.ironDark;
            setSafe(g, cx + dx, gy, cz + dz, col, 'forged_metal');
          } else {
            // Diagonal braided cowhide leather weave
            const weave = ((idx + dx * 2 + dz * 2 + dy) % 5 + 5) % 5;
            let col = PAL.leatherMid;
            if (weave === 0) col = PAL.leatherDeep;
            else if (weave === 3) col = PAL.leatherTan;
            else if (weave === 4 && dy > 0) col = PAL.leatherStitch;
            setSafe(g, cx + dx, gy, cz + dz, col, 'leather_dark');
          }
        }
      }
    }
  }
}

function buildRecurvedChakramWarRing(g) {
  const ringCx = 58;
  const ringCz = 25;

  // Forged-bronze & iron swivel shackle linking whip tip (47, 25) to chakram inner edge
  boxSafe(g, 46, 1, ringCz - 2, 50, 3, ringCz + 2, PAL.bronzeBright, 'forged_metal');
  boxSafe(g, 48, 0, ringCz - 1, 51, 3, ringCz + 1, PAL.ironMid, 'forged_metal');

  // Hollow forged-steel war chakram with 4 flaring recurved crescent blades (y = 0..3, bufMinY === 0)
  for (let dz = -14; dz <= 14; dz++) {
    for (let dx = -14; dx <= 14; dx++) {
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);

      // 4-fold recurved crescent-moon wing flares around outer rim
      const wingPhase = ((ang * 2 / Math.PI) % 1 + 1) % 1; // 0..1 per quadrant
      // Asymmetric swept recurve: ramps smoothly outward then hooks back crisply
      const wingFlare = wingPhase < 0.72
        ? Math.pow(wingPhase / 0.72, 1.5) * 3.6
        : (1 - (wingPhase - 0.72) / 0.28) * 1.4;

      const innerR = 6.2;
      const midR = 9.2;
      const outerR = 10.4 + wingFlare;

      if (dist < innerR || dist > outerR) continue;

      const isInnerRim = dist < innerR + 1.5;
      const isBevelEdge = dist > outerR - 1.7;
      const isTurquoiseStud = isInnerRim && (Math.abs(Math.sin(ang * 2)) < 0.16);

      // Thickness: solid 4 voxels on inner structural ring (y = 0..3), beveled 2 voxels on outer blade edge (y = 1..2)
      const yMin = isBevelEdge ? 1 : 0;
      const yMax = isBevelEdge ? 2 : 3;

      for (let y = yMin; y <= yMax; y++) {
        if (isTurquoiseStud && y === 3) {
          setSafe(g, ringCx + dx, y, ringCz + dz, PAL.turquoiseBright, 'glazed_ceramic');
        } else if (isInnerRim) {
          const col = y >= 2 ? PAL.bronzeBright : PAL.bronzeDeep;
          setSafe(g, ringCx + dx, y, ringCz + dz, col, 'forged_metal');
        } else if (isBevelEdge) {
          const col = y === 2 ? PAL.steelEdge : PAL.steelBright;
          setSafe(g, ringCx + dx, y, ringCz + dz, col, 'forged_metal');
        } else if (dist < midR) {
          const col = y >= 2 ? PAL.ironMid : PAL.ironDark;
          setSafe(g, ringCx + dx, y, ringCz + dz, col, 'forged_metal');
        } else {
          const col = y >= 2 ? PAL.steelBright : PAL.steelMid;
          setSafe(g, ringCx + dx, y, ringCz + dz, col, 'forged_metal');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildWolfheadGrip(g);
  buildCoiledWhipBody(g);
  buildRecurvedChakramWarRing(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '草原狼首反曲刃环鞭',
  nameZh: '草原狼首反曲刃环鞭',
  nameEn: 'Steppe Wolfhead Recurved Chakram Whip',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'fur') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
