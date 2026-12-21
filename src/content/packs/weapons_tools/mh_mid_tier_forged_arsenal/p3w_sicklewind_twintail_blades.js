/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_sicklewind_twintail_blades.js
 * Phase 3 Wave P3A22 (Part B Monster-Forged Dual Weapons - AtomicSpec v1 item):
 * `c11_mhg_sicklewind_twintail_blades` (镰风双尾刃 / Sicklewind Twintail Blades).
 *
 * High-detail Skill 06 & 13 craft (0.007m voxel scale, <= 0.010m monster-forged standard):
 * - Paired mirrored streamlined wind-wing sickle dual blades resting naturally on y = 0.
 * - Silver-cyan iridescent wind-wave blade surfaces (`forged_metal`) with sweeping curved
 *   sickle hooks, rear twintail wind-spurs, and >= 2x2 tips for LOD1 continuity.
 * - Forged wind-ring guards adorned with fanned wind-feathers and flowing pommel tassels.
 * - Pale-cyan glowing wind-rune channels inlaid along each curved blade (`emissive_rune`).
 * - Zero heavy pedestal or stand; rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_sicklewind_twintail_blades';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.007; // <= 0.010m fine dual-blade craft scale
const DIM_X = 78;
const DIM_Y = 18;
const DIM_Z = 56;
const CX = 39;
const CZ = 28;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.42, 0.063, 0.259]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'dual_blades',
      'sickle',
      'mh_forged',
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
  steelDeep: 0x456373,
  cyanSteel: 0x6ea3b5,
  iridTeal: 0x4db8b0,
  iridMint: 0x8ce3cf,
  silverBright: 0xcfe3eb,
  steelEdge: 0xedfaff,
  paleGold: 0xd4c287,
  leatherTealDark: 0x1b333b,
  leatherTealMid: 0x2c525c,
  leatherCord: 0x43737d,
  featherDeep: 0x297882,
  featherTeal: 0x52b5b8,
  featherCream: 0xe6f0eb,
  tasselMint: 0x8ad6cb,
  windRuneDeep: 0x18b0c4,
  windRuneCyan: 0x4ce8f5,
  windRuneBright: 0xb8fcff,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

/**
 * Sculpt one streamlined Sicklewind Twintail blade in local coordinates (u: 0..64 length,
 * v: height, w: lateral width) and transform into grid space.
 */
function buildSingleSickleBlade(g, { originX, originZ, yawRad, mirrorW = 1, crossLift = 0 }) {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const uMid = 32;

  const stamp = (u, v, w, col, mat = 'matte') => {
    const lu = u - uMid;
    const lw = w * mirrorW;
    const wx = originX + lu * cosY - lw * sinY;
    const wz = originZ + lu * sinY + lw * cosY;
    const arch = crossLift > 0
      ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (u - 6) / 56)) * Math.PI)) * crossLift
      : 0;
    const wy = v + arch;
    setSafe(g, wx, wy, wz, col, mat);
  };

  // 1. Open wind-ring pommel (u = 4..10) & flowing silk-feather tassel tail (u = 0..5)
  for (let a = 0; a < 36; a++) {
    const ang = (a / 36) * Math.PI * 2;
    const ru = 7.0 + Math.cos(ang) * 2.6;
    const rw = Math.sin(ang) * 2.6;
    for (let v = 1; v <= 3; v++) {
      const col = v === 3 ? PAL.silverBright : (a % 6 === 0 ? PAL.paleGold : PAL.cyanSteel);
      stamp(ru, v, rw, col, 'forged_metal');
      stamp(ru + 0.4, v, rw, col, 'forged_metal');
    }
  }
  // Flowing twin silk-feather tassel tails streaming off the pommel ring (u = 0..4.5)
  for (let u = 0; u <= 4.5; u += 0.5) {
    const spread = (4.5 - u) * 0.42;
    for (const s of [-1, 1]) {
      const tw = s * (0.8 + spread);
      const col = u < 1.5 ? PAL.featherCream : (s > 0 ? PAL.tasselMint : PAL.featherTeal);
      stamp(u, 1, tw, col, 'matte');
      stamp(u, 2, tw, col, 'matte');
    }
  }

  // 2. Streamlined storm-teal leather-wrapped grip (u = 9..22)
  for (let u = 9; u <= 22; u += 0.5) {
    const isCollar = u <= 10.5 || u >= 20.5;
    const r = isCollar ? 2.15 : 1.85;
    for (let v = 0; v <= 4; v++) {
      for (let w = -2.5; w <= 2.5; w += 0.5) {
        if (Math.hypot(v - 2.0, w) > r) continue;
        if (isCollar) {
          const col = u === 10 || u === 21 ? PAL.paleGold : PAL.silverBright;
          stamp(u, v, w, col, 'forged_metal');
        } else {
          const wrap = Math.round(u + v + w) % 4;
          if (wrap === 0 && (v === 4 || Math.abs(w) >= 1.5)) {
            stamp(u, v, w, PAL.silverBright, 'forged_metal');
          } else {
            const col = wrap === 2 ? PAL.leatherCord : (wrap === 1 ? PAL.leatherTealMid : PAL.leatherTealDark);
            stamp(u, v, w, col, 'matte');
          }
        }
      }
    }
  }

  // 3. Feathered Wind-Ring Guard (u = 21..29)
  // Forged oval wind-ring knuckle frame + glowing pale-cyan wind-rune core
  for (let a = 0; a < 44; a++) {
    const ang = (a / 44) * Math.PI * 2;
    const gu = 24.5 + Math.cos(ang) * 3.4;
    const gw = Math.sin(ang) * 5.2;
    for (let v = 0; v <= 4; v++) {
      if (v === 0 && Math.abs(gw) < 2.2) continue;
      const col = v >= 3 ? PAL.silverBright : (a % 5 === 0 ? PAL.paleGold : PAL.cyanSteel);
      stamp(gu, v, gw, col, 'forged_metal');
    }
  }
  // Glowing wind-rune gem at guard center (`emissive_rune`)
  for (let u = 23; u <= 26; u += 0.5) {
    for (let v = 1; v <= 4; v++) {
      for (let w = -1.5; w <= 1.5; w += 0.5) {
        if (Math.hypot(u - 24.5, w) > 1.7) continue;
        const col = Math.hypot(u - 24.5, w) < 0.8 ? PAL.windRuneBright : PAL.windRuneCyan;
        stamp(u, v, w, col, 'emissive_rune');
      }
    }
  }
  // Swept-back layered wind-feathers fanning off both flanks of the guard ring
  for (const side of [-1, 1]) {
    for (let f = 0; f < 3; f++) {
      for (let t = 0; t <= 1; t += 0.08) {
        const fu = 23.5 - t * (5.2 - f * 0.8) + f * 0.9;
        const fw = side * (4.5 + t * (4.2 + f * 0.9));
        const fv = 1 + Math.round(Math.sin(t * Math.PI) * 1.5);
        const col = t > 0.65 ? PAL.featherCream : (f === 1 ? PAL.featherTeal : PAL.featherDeep);
        stamp(fu, fv, fw, col, 'matte');
        stamp(fu, fv + 1, fw, col, 'matte');
      }
    }
  }

  // 4. Streamlined Wind-Wing Sickle Blade (u = 26..63)
  // Sweeps smoothly into an aerodynamic crescent sickle hook curving toward +w
  for (let u = 26; u <= 63; u += 0.5) {
    const t = (u - 26) / 37; // 0 -> 1
    // Graceful sickle curve: straight start, then bold aerodynamic crescent hook toward +w
    const centerW = t < 0.25
      ? t * 2.2
      : 0.55 + Math.pow((t - 0.25) / 0.75, 1.85) * 12.2;

    // Blade chord width: swells into a graceful wind-wing belly around t = 0.45, then tapers cleanly
    const halfW = t < 0.45
      ? 2.4 + Math.sin((t / 0.45) * (Math.PI / 2)) * 2.2
      : Math.max(1.05, 4.6 * (1 - Math.pow((t - 0.45) / 0.55, 1.35) * 0.78));

    const wMin = centerW - halfW;
    const wMax = centerW + halfW;

    for (let v = 1; v <= 3; v++) {
      for (let w = Math.floor(wMin * 2) / 2; w <= Math.ceil(wMax * 2) / 2; w += 0.5) {
        if (w < wMin || w > wMax) continue;
        // Aerodynamic wing bevel: keep >= 2x2 solid core all the way to tip for LOD1 stability
        if (t < 0.78 && (v === 1 || v === 3) && (w < wMin + 0.65 || w > wMax - 0.65)) continue;

        const isInnerEdge = w >= wMax - 1.15; // razor inner sickle cutting edge
        const isOuterSpine = w <= wMin + 1.05;
        const isWindRune = u >= 29 && u <= 56 && Math.abs(w - (centerW - 0.2)) <= 0.85 && (v === 2 || v === 3);

        if (isWindRune) {
          const pulse = Math.sin(u * 0.45);
          const col = pulse > 0.45 ? PAL.windRuneBright : (pulse > -0.25 ? PAL.windRuneCyan : PAL.windRuneDeep);
          stamp(u, v, w, col, 'emissive_rune');
        } else if (isInnerEdge || t > 0.86) {
          const col = v === 2 ? PAL.steelEdge : PAL.silverBright;
          stamp(u, v, w, col, 'forged_metal');
        } else if (isOuterSpine) {
          const col = v === 3 ? PAL.silverBright : PAL.steelDeep;
          stamp(u, v, w, col, 'forged_metal');
        } else {
          // Silver-cyan iridescent wind-wave ripples along the blade flat
          const wave = Math.sin(u * 0.35 + (w - centerW) * 0.8);
          let col = PAL.cyanSteel;
          if (wave > 0.55) col = PAL.iridMint;
          else if (wave > 0.05) col = PAL.iridTeal;
          else if (wave < -0.45) col = PAL.steelDeep;
          stamp(u, v, w, col, 'forged_metal');
        }
      }
    }
  }

  // Secondary rear twintail wind-wing spur flaring smoothly off the outer back ridge (u = 37..49)
  for (let t = 0; t <= 1; t += 0.05) {
    const su = 40.5 + t * 8.5;
    const sw = -1.2 - Math.pow(t, 1.3) * 5.8;
    const rad = Math.max(0.95, 1.6 * (1 - t * 0.4));
    for (let v = 1; v <= 3; v++) {
      for (let dw = -1.5; dw <= 1.5; dw += 0.5) {
        if (Math.abs(dw) > rad) continue;
        const col = t > 0.65 ? PAL.steelEdge : (v === 3 ? PAL.iridMint : PAL.cyanSteel);
        stamp(su, v, sw + dw, col, 'forged_metal');
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  // Blade A (bottom): resting flat on y = 0, sickle wing arching boldly toward +Z
  buildSingleSickleBlade(g, {
    originX: CX,
    originZ: CZ - 2,
    yawRad: 0.24,
    mirrorW: 1,
    crossLift: 0,
  });

  // Blade B (top): mirrored twin crossed at -14 degrees, arching over Blade A, wing flaring toward -Z
  buildSingleSickleBlade(g, {
    originX: CX,
    originZ: CZ + 2,
    yawRad: -0.24,
    mirrorW: -1,
    crossLift: 3.8,
  });

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '镰风双尾刃',
  nameZh: '镰风双尾刃',
  nameEn: 'Sicklewind Twintail Blades',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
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
