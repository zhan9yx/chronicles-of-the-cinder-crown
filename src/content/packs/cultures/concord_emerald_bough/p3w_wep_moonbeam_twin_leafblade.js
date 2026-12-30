/**
 * @file src/content/packs/cultures/concord_emerald_bough/p3w_wep_moonbeam_twin_leafblade.js
 * Phase 3 Wave P3A28 (Part B Elven Portable Dual Weapons - AtomicSpec v1 item):
 * `c3_eb_wep_moonbeam_twin_leafblade` (月光双叶精灵刃 / Moonbeam Twin Leafblades).
 *
 * High-detail Skill 06 & 13 craft (0.007m voxel scale, <= 0.008m elven weapon standard):
 * - Paired mirrored willow-leaf curved elven short swords resting naturally crossed on y = 0.
 * - Moonsilver forged-steel willow-leaf blades (`forged_metal`, >= 2x2 tips for LOD1 safety)
 *   inlaid with luminous pale-blue moonlight leaf-vein runes (`emissive_rune`).
 * - Intertwined emerald-vine openwork guards cradling faceted emerald crystal gems
 *   (`translucent_crystal`) and ivory-white silk-wrapped grips with silver wire filigree.
 * - Zero heavy pedestal or stand; rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_eb_wep_moonbeam_twin_leafblade';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.007; // <= 0.008m elven twin-blade precision scale
const DIM_X = 94;
const DIM_Y = 18;
const DIM_Z = 56;
const CX = 47;
const CZ = 28;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.504, 0.056, 0.217]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'twin_blades',
      'sword',
      'emerald_bough',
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
  moonSilverDeep: 0x6f7f96,
  moonSilverMid: 0xaec0d6,
  moonSilverBright: 0xdce8f5,
  moonEdge: 0xf5faff,
  paleGold: 0xd9c98c,
  ivoryShadow: 0xc9c2b2,
  ivoryCream: 0xe8e3d5,
  ivoryBright: 0xf7f5ed,
  vineDeep: 0x1b5234,
  vineEmerald: 0x2b854f,
  vineBright: 0x4db872,
  emeraldGemDeep: 0x109653,
  emeraldGemBright: 0x3ce68a,
  moonRuneDeep: 0x3a85e8,
  moonRuneBlue: 0x70c6ff,
  moonRuneBright: 0xc9f2ff,
});

function setSafe(g, x, y, z, col, mat = 'forged_metal') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

/**
 * Sculpt one curved willow-leaf elven short sword in local coordinates (u: 0..76 length,
 * v: height, w: width) and transform smoothly into grid space.
 */
function buildSingleLeafblade(g, { originX, originZ, yawRad, mirrorW = 1, crossLift = 0 }) {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const uMid = 38;

  const stamp = (u, v, w, col, mat = 'forged_metal') => {
    const lu = u - uMid;
    const lw = w * mirrorW;
    const wx = originX + lu * cosY - lw * sinY;
    const wz = originZ + lu * sinY + lw * cosY;
    const arch = crossLift > 0
      ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (u - 6) / 66)) * Math.PI)) * crossLift
      : 0;
    const wy = v + arch;
    setSafe(g, wx, wy, wz, col, mat);
  };

  // 1. Silver teardrop-leaf pommel with inlaid emerald crystal (u = 0..7)
  for (let u = 0; u <= 7; u += 0.5) {
    const t = u / 7;
    const r = Math.sin(Math.pow(t, 0.75) * Math.PI) * 2.5 + 0.85;
    for (let v = 0; v <= 4; v++) {
      for (let w = -2.5; w <= 2.5; w += 0.5) {
        if (Math.hypot((v - 2.0) * 1.1, w) > r) continue;
        if (u >= 2.5 && u <= 5.0 && Math.abs(w) <= 1.0 && (v === 3 || v === 4)) {
          const col = Math.abs(w) <= 0.5 ? PAL.emeraldGemBright : PAL.emeraldGemDeep;
          stamp(u, v, w, col, 'translucent_crystal');
        } else {
          const col = v >= 3 ? PAL.moonSilverBright : (u <= 2 ? PAL.paleGold : PAL.moonSilverMid);
          stamp(u, v, w, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Ivory-white silk & leather wrapped elven grip with spiral moonsilver wire (u = 7..23)
  for (let u = 7; u <= 23; u += 0.5) {
    const t = (u - 7) / 16;
    const isCollar = u <= 8.5 || u >= 21.5;
    const swell = Math.sin(t * Math.PI) * 0.35;
    const r = isCollar ? 2.15 : 1.75 + swell;
    for (let v = 0; v <= 4; v++) {
      for (let w = -2.5; w <= 2.5; w += 0.5) {
        if (Math.hypot(v - 2.0, w) > r) continue;
        if (isCollar) {
          const col = u === 8 || u === 22 ? PAL.paleGold : PAL.moonSilverBright;
          stamp(u, v, w, col, 'forged_metal');
        } else {
          const spiral = Math.sin(u * 0.9 + Math.atan2(v - 2.0, w) * 2);
          if (spiral > 0.72 && Math.hypot(v - 2.0, w) > r - 0.85) {
            stamp(u, v, w, PAL.moonSilverBright, 'forged_metal');
          } else {
            const col = v >= 3 ? PAL.ivoryBright : (v <= 1 ? PAL.ivoryShadow : PAL.ivoryCream);
            stamp(u, v, w, col, 'silk');
          }
        }
      }
    }
  }

  // 3. Intertwined Emerald-Vine Openwork Guard & Faceted Emerald Jewel Heart (u = 22..30)
  // Central silver & emerald-crystal floral clasp
  for (let u = 22; u <= 28; u += 0.5) {
    for (let v = 0; v <= 5; v++) {
      for (let w = -3.0; w <= 3.0; w += 0.5) {
        if (Math.hypot((u - 25.0) * 0.85, (v - 2.2) * 0.95, w * 0.8) > 2.65) continue;
        if (u >= 23.5 && u <= 26.5 && Math.abs(w) <= 1.3 && (v >= 3 || v <= 1)) {
          const col = Math.abs(w) <= 0.6 ? PAL.emeraldGemBright : PAL.emeraldGemDeep;
          stamp(u, v, w, col, 'translucent_crystal');
        } else {
          const col = v >= 4 ? PAL.moonSilverBright : PAL.paleGold;
          stamp(u, v, w, col, 'forged_metal');
        }
      }
    }
  }

  // Graceful S-curling emerald vine tendrils with sculpted leaf buds sweeping off both sides
  for (const side of [-1, 1]) {
    for (let t = 0; t <= 1; t += 0.04) {
      // Sweeping botanical S-tendril curving forward on +w and curling gracefully back on -w
      const vu = 25.0 + side * Math.sin(t * Math.PI * 0.9) * 4.2 + t * 2.2;
      const vw = side * (2.6 + t * 5.8);
      const vv = 2.0 + Math.sin(t * Math.PI) * 1.0;
      const rad = Math.max(0.95, 1.55 * (1 - t * 0.38));

      for (let dv = -1; dv <= 1; dv++) {
        for (let dw = -1; dw <= 1; dw += 0.5) {
          if (Math.hypot(dv, dw) > rad) continue;
          const isLeafBud = t > 0.35 && t < 0.85 && Math.abs(Math.sin(t * Math.PI * 4)) > 0.7;
          if (isLeafBud || t > 0.72) {
            const col = t > 0.82 ? PAL.vineBright : (dv >= 0 ? PAL.vineEmerald : PAL.vineDeep);
            stamp(vu, Math.max(0, vv + dv), vw + dw, col, 'foliage');
          } else {
            const col = dv > 0 ? PAL.moonSilverBright : PAL.vineEmerald;
            const mat = dv > 0 ? 'forged_metal' : 'foliage';
            stamp(vu, Math.max(0, vv + dv), vw + dw, col, mat);
          }
        }
      }
    }
  }

  // 4. Graceful Willow-Leaf Curved Moonsilver Blade with Pale-Blue Moonlight Rune Leaf-Veins (u = 27..76)
  for (let u = 27; u <= 76; u += 0.5) {
    const t = (u - 27) / 49; // 0 -> 1
    // Gentle graceful elven sabre/leaf curve sweeping smoothly toward +w
    const centerW = Math.sin(t * Math.PI * 0.85) * 3.8 + Math.pow(t, 2.0) * 3.6;

    // Classic willow-leaf width envelope: narrow graceful waist near guard, lush curved leaf belly at t ~ 0.52, acute point
    let halfW;
    if (t < 0.14) {
      halfW = 2.3 - Math.sin((t / 0.14) * Math.PI) * 0.45;
    } else if (t < 0.56) {
      const k = (t - 0.14) / 0.42;
      halfW = 2.1 + Math.sin(k * (Math.PI / 2)) * 2.5; // swells smoothly to 4.6
    } else {
      const k = (t - 0.56) / 0.44;
      halfW = Math.max(1.0, 4.6 * (1 - Math.pow(k, 1.35) * 0.78));
    }

    const wMin = centerW - halfW;
    const wMax = centerW + halfW;

    for (let v = 1; v <= 3; v++) {
      for (let w = Math.floor(wMin * 2) / 2; w <= Math.ceil(wMax * 2) / 2; w += 0.5) {
        if (w < wMin || w > wMax) continue;
        // Lenticular leaf-blade cross-section bevel while keeping >= 2x2 solid core to tip for LOD1
        if (t < 0.8 && (v === 1 || v === 3) && (w < wMin + 0.7 || w > wMax - 0.7)) continue;

        const dwCenter = w - centerW;
        const isRazorEdge = w <= wMin + 1.0 || w >= wMax - 1.0 || t > 0.88;
        // Luminous pale-blue moonlight rune leaf-veins: central midrib + diagonal branching veins
        const isMidrib = u >= 30 && u <= 66 && Math.abs(dwCenter) <= 0.75 && (v === 2 || v === 3);
        const veinDiag = Math.abs(((u - 32) % 7) - Math.abs(dwCenter) * 1.45);
        const isSideVein = u >= 35 && u <= 62 && Math.abs(dwCenter) <= halfW - 1.4 && veinDiag < 0.55 && v === 3;

        if (isMidrib || isSideVein) {
          const col = isMidrib && v === 3
            ? (Math.round(u) % 5 === 0 ? PAL.moonRuneBright : PAL.moonRuneBlue)
            : PAL.moonRuneDeep;
          stamp(u, v, w, col, 'emissive_rune');
        } else if (isRazorEdge) {
          const col = v === 2 ? PAL.moonEdge : PAL.moonSilverBright;
          stamp(u, v, w, col, 'forged_metal');
        } else {
          const col = v === 3
            ? PAL.moonSilverBright
            : (Math.abs(dwCenter) < 1.8 ? PAL.moonSilverMid : PAL.moonSilverDeep);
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

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // Leafblade A (bottom): resting flat on y = 0 angled +18 degrees
  buildSingleLeafblade(g, {
    originX: CX,
    originZ: CZ - 2,
    yawRad: 0.30,
    mirrorW: 1,
    crossLift: 0,
  });

  // Leafblade B (top): mirrored twin crossed at -18 degrees, arching gracefully over Blade A
  buildSingleLeafblade(g, {
    originX: CX,
    originZ: CZ + 2,
    yawRad: -0.30,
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
  name: '月光双叶精灵刃',
  nameZh: '月光双叶精灵刃',
  nameEn: 'Moonbeam Twin Leafblades',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
