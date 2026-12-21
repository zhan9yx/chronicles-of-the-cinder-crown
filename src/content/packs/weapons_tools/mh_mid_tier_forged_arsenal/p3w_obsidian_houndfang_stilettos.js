/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_obsidian_houndfang_stilettos.js
 * Phase 3 Wave P3A21 (Part B Monster-Forged Dual Weapons - AtomicSpec v1 item):
 * `c11_mhg_obsidian_houndfang_stilettos` (黑曜犬牙双刺 / Obsidian Houndfang Stilettos).
 *
 * High-detail Skill 06 & 13 craft (0.006m voxel scale, <= 0.010m monster-forged standard):
 * - Paired crossed obsidian houndfang stiletto daggers resting naturally on y = 0.
 * - Volcanic-glass obsidian blades with serrated dorsal ridges (`forged_metal`, >= 2x2 tips for LOD1).
 * - Dark-silver & pale-bone curved hound-claw crossguards cradling glowing magenta-crimson
 *   rune channels (`emissive_rune`, LOD0 & LOD1 vivid).
 * - Criss-cross leather-cord wrapped grips with hooked silver fang pommels.
 * - Zero heavy pedestal or stand; rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_obsidian_houndfang_stilettos';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.006; // <= 0.010m fine dual-dagger craft scale
const DIM_X = 76;
const DIM_Y = 18;
const DIM_Z = 48;
const CX = 38;
const CZ = 24;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.402, 0.054, 0.15]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'stilettos',
      'dual_blades',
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
  obsidianDeep: 0x16141f,
  obsidianMid: 0x282438,
  obsidianViolet: 0x41355c,
  obsidianEdge: 0x897ca8,
  silverDark: 0x4b5261,
  silverMid: 0x7e8899,
  silverBright: 0xc2ccd9,
  boneShadow: 0x9c9484,
  bonePale: 0xd1cab8,
  boneIvory: 0xede8dc,
  leatherDeep: 0x26171a,
  leatherMid: 0x47282d,
  leatherCord: 0x6e3d3f,
  runeDeep: 0x9e1252,
  runeMagenta: 0xe62981,
  runeBright: 0xff78be,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

/**
 * Sculpt one obsidian houndfang stiletto in local coordinates (u: 0..68 length, v: height, w: width)
 * and transform smoothly into grid space with optional crossover arch so both blades rest solidly.
 */
function buildSingleStiletto(g, { originX, originZ, yawRad, mirrorW = 1, crossLift = 0 }) {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const uMid = 34;

  const stamp = (u, v, w, col, mat = 'matte') => {
    const lu = u - uMid;
    const lw = w * mirrorW;
    const wx = originX + lu * cosY - lw * sinY;
    const wz = originZ + lu * sinY + lw * cosY;
    // Smooth crossover lift peaks near u = 32 (where top stiletto rests atop bottom blade)
    const arch = crossLift > 0
      ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (u - 4) / 60)) * Math.PI)) * crossLift
      : 0;
    const wy = v + arch;
    setSafe(g, wx, wy, wz, col, mat);
  };

  // Helper to fill a small local box with 0.5-step supersampling so rotated blades stay watertight
  const stampLocalBox = (u0, u1, v0, v1, w0, w1, colorFn) => {
    for (let u = u0; u <= u1; u += 0.5) {
      for (let v = v0; v <= v1; v += 1) {
        for (let w = w0; w <= w1; w += 0.5) {
          const res = colorFn(u, v, w);
          if (!res) continue;
          stamp(u, v, w, res[0], res[1]);
        }
      }
    }
  };

  // 1. Hooked dark-silver houndfang pommel (u = 0..6)
  stampLocalBox(0, 6, 0, 4, -2.5, 2.5, (u, v, w) => {
    const curveW = u < 3 ? (3 - u) * 0.55 : 0;
    const d = Math.hypot((v - 2.0) * 1.05, (w - curveW) * 0.95);
    const maxR = u < 2 ? 1.5 + u * 0.45 : 2.4;
    if (d > maxR) return null;
    if (u >= 3 && u <= 5 && v >= 3 && Math.abs(w) <= 0.8) {
      return [PAL.runeMagenta, 'emissive_rune'];
    }
    const col = d > maxR - 0.8 ? PAL.silverBright : (v <= 1 ? PAL.silverDark : PAL.silverMid);
    return [col, 'forged_metal'];
  });

  // 2. Criss-cross leather-cord wrapped grip (u = 7..20)
  stampLocalBox(7, 20, 0, 4, -2.2, 2.2, (u, v, w) => {
    const isFerrule = u <= 8.5 || u >= 18.5;
    const r = isFerrule ? 2.15 : 1.85;
    if (Math.hypot(v - 2.0, w) > r) return null;
    if (isFerrule) {
      const col = u === 8 || u === 19 ? PAL.silverBright : PAL.silverDark;
      return [col, 'forged_metal'];
    }
    const wrapA = Math.round(u + v + w) % 4;
    const wrapB = Math.round(u - v + w) % 4;
    let col = PAL.leatherMid;
    if (wrapA === 0 || wrapB === 0) col = PAL.leatherDeep;
    else if (wrapA === 2) col = PAL.leatherCord;
    return [col, 'matte'];
  });

  // 3. Dark-silver & pale-bone curved hound-claw crossguard (u = 20..28)
  // Central guard collar housing glowing magenta-crimson rune heart
  stampLocalBox(20, 26, 0, 5, -3.5, 3.5, (u, v, w) => {
    if (Math.hypot((v - 2.2) * 0.95, w * 0.65) > 2.6) return null;
    if (u >= 21.5 && u <= 24.5 && Math.abs(w) <= 1.2 && (v >= 3 || v <= 1)) {
      const col = Math.abs(w) <= 0.6 && u >= 22.5 && u <= 23.5 ? PAL.runeBright : PAL.runeMagenta;
      return [col, 'emissive_rune'];
    }
    const col = v >= 4 || Math.abs(w) >= 2.5 ? PAL.silverBright : (v <= 1 ? PAL.silverDark : PAL.silverMid);
    return [col, 'forged_metal'];
  });

  // Twin swept-forward hound-claw quillons (silver roots + pale bone claw tips)
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 1; t += 0.05) {
      const qu = 22.5 + Math.pow(t, 1.45) * 6.5;
      const qw = side * (2.5 + t * 4.5);
      const qv = 2.0 + Math.sin(t * Math.PI) * 1.1;
      const rad = Math.max(0.95, 1.65 * (1 - t * 0.42));
      for (let dv = -1; dv <= 1; dv++) {
        for (let dw = -1; dw <= 1; dw += 0.5) {
          for (let du = -0.5; du <= 0.5; du += 0.5) {
            if (Math.hypot(dv, dw, du) > rad) continue;
            if (t > 0.52) {
              const col = t > 0.8 ? PAL.boneIvory : (dv >= 0 ? PAL.bonePale : PAL.boneShadow);
              stamp(qu + du, Math.max(0, qv + dv), qw + dw, col, 'matte');
            } else {
              const col = dv > 0 ? PAL.silverBright : PAL.silverDark;
              stamp(qu + du, Math.max(0, qv + dv), qw + dw, col, 'forged_metal');
            }
          }
        }
      }
    }
  }

  // 4. Slender curved obsidian volcanic-glass stiletto blade with serrated spine & rune groove (u = 26..68)
  for (let u = 26; u <= 68; u += 0.5) {
    const t = (u - 26) / 42; // 0 -> 1
    // Subtle feral fang curve sweeping toward -w near the piercing tip
    const curveW = -Math.pow(t, 1.8) * 3.2;
    const halfWidth = Math.max(0.85, 2.85 * (1 - Math.pow(t, 1.15) * 0.72));

    // Bold serrated volcanic-glass fang teeth along the +w dorsal ridge (u = 30..58)
    const toothPhase = ((u - 30) % 5.5 + 5.5) % 5.5;
    const serration = (u >= 30 && u <= 58)
      ? (toothPhase < 3.2 ? (toothPhase / 3.2) * 1.7 : (toothPhase < 4.2 ? 0.5 : -0.3))
      : 0;

    const wMin = curveW - halfWidth;
    const wMax = curveW + halfWidth + serration;

    // Guarantee >= 2x2 cross-section all the way to the tip for LOD1 continuity
    const vMin = t > 0.75 ? 1 : 1;
    const vMax = t > 0.75 ? 3 : 3;

    for (let v = vMin; v <= vMax; v++) {
      for (let w = Math.floor(wMin * 2) / 2; w <= Math.ceil(wMax * 2) / 2; w += 0.5) {
        if (w < wMin || w > wMax) continue;
        // Diamond chamfer on blade corners while keeping solid 2x2 core near tip
        if (t < 0.75 && (v === vMin || v === vMax) && (w < wMin + 0.6 || w > wMax - 0.6)) continue;

        const isRuneGroove = u >= 28 && u <= 56 && Math.abs(w - curveW) <= 0.75 && (v === 2 || v === 3);
        const isRazorEdge = w <= wMin + 0.85 || w >= wMax - 0.85 || t > 0.88;
        const isVioletSheen = ((Math.round(u) + v) % 4 === 0) && Math.abs(w - curveW) <= 1.5;

        if (isRuneGroove) {
          const col = (Math.round(u) % 6 === 0)
            ? PAL.runeBright
            : (v === 3 ? PAL.runeMagenta : PAL.runeDeep);
          stamp(u, v, w, col, 'emissive_rune');
        } else if (isRazorEdge) {
          const col = v === 2 ? PAL.obsidianEdge : PAL.obsidianViolet;
          stamp(u, v, w, col, 'forged_metal');
        } else if (isVioletSheen) {
          stamp(u, v, w, PAL.obsidianViolet, 'forged_metal');
        } else {
          const col = v === 3 ? PAL.obsidianMid : PAL.obsidianDeep;
          stamp(u, v, w, col, 'forged_metal');
        }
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

  // Stiletto A: resting flat on y = 0 angled +20 degrees
  buildSingleStiletto(g, {
    originX: CX,
    originZ: CZ + 1,
    yawRad: 0.35,
    mirrorW: 1,
    crossLift: 0,
  });

  // Stiletto B: mirrored twin crossed at -20 degrees, naturally arching over Stiletto A at the cross-point
  buildSingleStiletto(g, {
    originX: CX,
    originZ: CZ - 1,
    yawRad: -0.35,
    mirrorW: -1,
    crossLift: 4.0,
  });

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '黑曜犬牙双刺',
  nameZh: '黑曜犬牙双刺',
  nameEn: 'Obsidian Houndfang Stilettos',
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
