/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_icefang_wolfspine_sword.js
 * Phase 3 Wave P3A20 (Part B Monster-Forged Weapon - AtomicSpec v1 item):
 * `c11_mhg_icefang_wolfspine_sword` (冰牙狼脊重剑 / Icefang Wolfspine Greatsword).
 *
 * High-detail Skill 06 & 13 craft (0.009m voxel scale, <= 0.010m monster-forged standard):
 * - Broad frost-blue forged-steel serrated greatsword blade (`forged_metal`, >= 2x2 tip for LOD1).
 * - Articulated pale dire-wolf spine vertebrae with swept dorsal processes bound along the back ridge.
 * - Twin curved icefang crossguard cradling a glowing faceted ice-blue crystal core (`emissive_rune`)
 *   and inlaid frost-vein fuller nodes (thick for vivid LOD0 & LOD1 glow).
 * - Plush silver-grey wolf-fur wristguard ruff, leather-wrapped two-handed grip, and frost-iron pommel.
 * - Zero heavy pedestal or stand; pommel rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mhg_icefang_wolfspine_sword';
export const entryId = ITEM_ID;
export const id = entryId;

const VOXEL_SIZE = 0.009; // <= 0.010m monster-forged greatsword detail scale
const DIM_X = 48;
const DIM_Y = 186;
const DIM_Z = 24;
const CX = 24;
const CZ = 12;

const TIP_Y = 177;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.369, 1.602, 0.099]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'greatsword',
      'longsword',
      'forged_blade',
      'monster_forged',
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
  frostSteelDeep: 0x2d435c,
  frostSteelMid: 0x4f7396,
  frostSteelBright: 0x8cb8db,
  frostEdge: 0xd9f0ff,
  ironDark: 0x2b323d,
  ironMid: 0x515b6b,
  boneShadow: 0x9e9a8e,
  bonePale: 0xd1cdc0,
  boneIvory: 0xedeae0,
  furDeep: 0x5c636e,
  furSilver: 0x9aa3b0,
  furLight: 0xd3dae3,
  leatherDeep: 0x242833,
  leatherMid: 0x3b4254,
  leatherWrap: 0x545e75,
  iceGlowDeep: 0x1685e6,
  iceGlowMid: 0x47c5ff,
  iceGlowBright: 0xb8f3ff,
});

function setSafe(g, x, y, z, col, mat = 'bone_antler') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'bone_antler') {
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

function buildPommelGripAndWolfFurRuff(g) {
  // Heavy frost-iron wolf-claw pommel resting flat at y = 0 (bufMinY === 0)
  for (let y = 0; y <= 8; y++) {
    const r = y === 0 ? 3.2 : (y <= 5 ? 4.4 : 4.2 - (y - 5) * 0.5);
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx * 0.9, dz * 1.1) > r) continue;
        const isClawRidge = Math.abs(dx) >= 3 && y >= 2 && y <= 6;
        const col = isClawRidge ? PAL.frostSteelBright : (y <= 1 ? PAL.ironDark : PAL.ironMid);
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }
  // Small glowing ice crystal stud set in pommel faces
  boxSafe(g, CX - 1, 3, CZ - 4, CX + 1, 5, CZ - 4, PAL.iceGlowMid, 'emissive_rune');
  boxSafe(g, CX - 1, 3, CZ + 4, CX + 1, 5, CZ + 4, PAL.iceGlowMid, 'emissive_rune');

  // Two-handed wolf-hide leather-wrapped grip (y = 9..34)
  for (let y = 9; y <= 34; y++) {
    const isIronRing = y === 9 || y === 10 || y === 21 || y === 22;
    const rx = isIronRing ? 3.0 : 2.6;
    const rz = isIronRing ? 2.7 : 2.3;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        if (isIronRing) {
          const col = y === 10 || y === 21 ? PAL.frostSteelBright : PAL.ironDark;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          const wrap = ((y + dx + dz) % 4 + 4) % 4;
          const isWire = wrap === 0 && (Math.abs(dx) >= 2 || Math.abs(dz) >= 2);
          if (isWire) {
            setSafe(g, CX + dx, y, CZ + dz, PAL.frostSteelBright, 'forged_metal');
          } else {
            const col = wrap === 2 ? PAL.leatherWrap : (wrap === 1 ? PAL.leatherMid : PAL.leatherDeep);
            setSafe(g, CX + dx, y, CZ + dz, col, 'leather_dark');
          }
        }
      }
    }
  }

  // Plush silver-grey dire-wolf fur wristguard collar (y = 32..40)
  for (let y = 32; y <= 40; y++) {
    const t = (y - 32) / 8;
    const baseRx = 4.6 + Math.sin(t * Math.PI) * 1.4;
    const baseRz = 3.8 + Math.sin(t * Math.PI) * 1.1;
    for (let dz = -6; dz <= 6; dz++) {
      for (let dx = -7; dx <= 7; dx++) {
        const ang = Math.atan2(dz, dx);
        const tuft = Math.sin(ang * 7 + y * 0.9) * 0.85;
        const norm = (dx * dx) / ((baseRx + tuft) ** 2) + (dz * dz) / ((baseRz + tuft * 0.8) ** 2);
        if (norm > 1.0 || norm < 0.25) continue;
        const tip = norm > 0.72;
        const col = tip
          ? ((y + dx + dz) % 2 === 0 ? PAL.furLight : PAL.furSilver)
          : ((dx + y) % 3 === 0 ? PAL.furDeep : PAL.furSilver);
        setSafe(g, CX + dx, y, CZ + dz, col, 'hide_fur');
      }
    }
  }
}

function buildIcefangCrossguard(g) {
  // Heavy forged frost-iron guard heart cradling the crystal core (y = 40..49)
  for (let y = 40; y <= 49; y++) {
    const rx = y <= 46 ? 7.0 : 5.5;
    const rz = y <= 46 ? 4.4 : 3.4;
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -7; dx <= 7; dx++) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const isBevel = y === 40 || y === 49 || Math.abs(dx) >= 6;
        const col = isBevel ? PAL.frostSteelBright : (y % 2 === 0 ? PAL.ironMid : PAL.ironDark);
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // Twin sweeping curved dire-wolf icefangs extending along -X and +X (x = CX +- 6..20, y = 40..54)
  for (const dir of [-1, 1]) {
    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 at guard root -> 1 at sharp upturned fang tip
      const fx = CX + dir * (6 + t * 14.2);
      const fy = 43.5 - Math.sin(t * Math.PI * 0.6) * 2.2 + Math.pow(t, 2.1) * 10.8;
      const rad = Math.max(1.15, 2.8 * (1 - t * 0.62));
      const rCeil = Math.ceil(rad);

      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          if (Math.hypot(dy, dz) > rad) continue;
          const isFrostTip = t > 0.68;
          if (isFrostTip) {
            const col = t > 0.86 ? PAL.frostEdge : PAL.frostSteelBright;
            setSafe(g, fx, fy + dy, CZ + dz, col, 'forged_metal');
          } else {
            const col = dy > 0 ? PAL.boneIvory : (dz < 0 ? PAL.bonePale : PAL.boneShadow);
            setSafe(g, fx, fy + dy, CZ + dz, col, 'bone_antler');
          }
        }
      }
    }
  }

  // Glowing faceted ice-blue crystal core mounted in front & back of the crossguard (`emissive_rune`)
  for (const zSign of [-1, 1]) {
    const zBase = CZ + zSign * 4;
    const zOut = CZ + zSign * 5;
    const z0 = Math.min(zBase, zOut);
    const z1 = Math.max(zBase, zOut);
    // Diamond-faceted 5x6x2 solid crystal core for vivid LOD0 & LOD1 glow
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const manhattan = Math.abs(dx) + Math.abs(dy);
        if (manhattan > 4) continue;
        let col = PAL.iceGlowDeep;
        if (manhattan <= 1) col = PAL.iceGlowBright;
        else if (manhattan <= 2) col = PAL.iceGlowMid;
        boxSafe(g, CX + dx, 44 + dy, z0, CX + dx, 44 + dy, z1, col, 'emissive_rune');
      }
    }
    // Iron wolf-claw bezel prongs gripping the crystal corners
    setSafe(g, CX - 3, 41, zOut, PAL.frostSteelBright, 'forged_metal');
    setSafe(g, CX + 3, 41, zOut, PAL.frostSteelBright, 'forged_metal');
    setSafe(g, CX - 3, 47, zOut, PAL.frostSteelBright, 'forged_metal');
    setSafe(g, CX + 3, 47, zOut, PAL.frostSteelBright, 'forged_metal');
  }
}

function buildWolfspineAndSerratedFrostBlade(g) {
  // Broad serrated frost-blue steel blade (+X cutting edge) + pale wolf-spine vertebrae (-X back)
  for (let y = 49; y <= TIP_Y; y++) {
    const t = (y - 49) / (TIP_Y - 49); // 0 -> 1

    if (y >= TIP_Y - 7) {
      // Swept heavy piercing point: >= 2x2 solid core for LOD1 safety
      const shiftX = Math.round(-2 - (y - (TIP_Y - 7)) * 0.25);
      const col = y >= TIP_Y - 2 ? PAL.frostEdge : PAL.frostSteelBright;
      boxSafe(g, CX + shiftX - 1, y, CZ - 1, CX + shiftX, y, CZ, col, 'forged_metal');
      continue;
    }

    // Blade sweep profile: wide heavy body tapering cleanly near upper tip
    const tipTaper = t > 0.76 ? Math.pow((t - 0.76) / 0.24, 1.45) : 0;
    const spineBackX = Math.round(CX - 6 + tipTaper * 3.5);
    const spineMidX = Math.round(CX - 1 - tipTaper * 1.2);

    // Serrated fang-tooth cutting edge on +X side (bold 8-voxel pitch sawteeth)
    const toothPhase = ((y - 54) % 10 + 10) % 10;
    const serration = (y >= 56 && y <= 156)
      ? (toothPhase < 6 ? Math.round((toothPhase / 5) * 2.4) : (toothPhase === 6 ? 1 : -1))
      : 0;
    const edgeX = Math.round(CX + 7 - tipTaper * 7.8 + serration * (1 - tipTaper));

    // 1. Frost-blue forged steel blade body (from spineMidX to edgeX)
    for (let x = spineMidX; x <= edgeX; x++) {
      const distFromEdge = edgeX - x;
      const halfZ = distFromEdge <= 1 ? 0 : (distFromEdge <= 3 ? 1 : 2);
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // Keep edge at least 2 voxels thick in Z near LOD1-sensitive tip
        let col;
        if (distFromEdge === 0) col = PAL.frostEdge;
        else if (distFromEdge <= 2) col = PAL.frostSteelBright;
        else if (Math.abs(dz) === halfZ) col = PAL.frostSteelMid;
        else col = PAL.frostSteelDeep;
        setSafe(g, x, y, CZ + dz, col, 'forged_metal');
      }
      // Guarantee >= 2-voxel thickness on thin razor edge for LOD1 stability
      if (halfZ === 0) {
        setSafe(g, x, y, CZ - 1, PAL.frostEdge, 'forged_metal');
      }
    }

    // 2. Articulated pale dire-wolf spine vertebrae along the -X back ridge (y = 49..162)
    if (y <= 162) {
      const vertPhase = (y - 49) % 9;
      const isJointGap = vertPhase === 0;
      const isIronClamp = vertPhase === 4 && (y % 18 < 9);
      const isDorsalSpike = vertPhase >= 5 && vertPhase <= 7 && y <= 154;

      const boneX0 = isJointGap ? spineBackX + 1 : spineBackX;
      const boneHalfZ = isJointGap ? 1 : 2;
      for (let x = boneX0; x <= spineMidX; x++) {
        for (let dz = -boneHalfZ; dz <= boneHalfZ; dz++) {
          if (Math.abs(dz) === 2 && x === boneX0) continue;
          if (isIronClamp) {
            setSafe(g, x, y, CZ + dz, PAL.ironMid, 'forged_metal');
          } else {
            const col = x === boneX0 || Math.abs(dz) === boneHalfZ
              ? PAL.boneIvory
              : (isJointGap ? PAL.boneShadow : PAL.bonePale);
            setSafe(g, x, y, CZ + dz, col, 'bone_antler');
          }
        }
      }

      // Swept-back pale bone dorsal spinous process protruding along -X
      if (isDorsalSpike) {
        const spikeOut = vertPhase === 7 ? 3 : 2;
        boxSafe(
          g,
          spineBackX - spikeOut,
          y,
          CZ - 1,
          spineBackX,
          y,
          CZ + 1,
          vertPhase === 7 ? PAL.boneIvory : PAL.bonePale,
          'bone_antler',
        );
      }
    }
  }

  // Inlaid ice-blue crystal rune fuller veins along the spine-blade seam (`emissive_rune`)
  const runeBands = [
    [60, 70],
    [88, 98],
    [116, 126],
    [142, 150],
  ];
  for (const [y0, y1] of runeBands) {
    for (let y = y0; y <= y1; y++) {
      const col = (y === y0 || y === y1) ? PAL.iceGlowDeep : (y === Math.round((y0 + y1) / 2) ? PAL.iceGlowBright : PAL.iceGlowMid);
      boxSafe(g, CX, y, CZ - 2, CX + 1, y, CZ + 2, col, 'emissive_rune');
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

  buildPommelGripAndWolfFurRuff(g);
  buildIcefangCrossguard(g);
  buildWolfspineAndSerratedFrostBlade(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '冰牙狼脊重剑',
  nameZh: '冰牙狼脊重剑',
  nameEn: 'Icefang Wolfspine Greatsword',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'metal') {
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
