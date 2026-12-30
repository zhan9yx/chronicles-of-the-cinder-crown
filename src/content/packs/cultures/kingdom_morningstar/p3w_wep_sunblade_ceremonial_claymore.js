/**
 * @file src/content/packs/cultures/kingdom_morningstar/p3w_wep_sunblade_ceremonial_claymore.js
 * Phase 3 Wave P3A29 (Part B Ceremonial Two-Handed Weapon - AtomicSpec v1 item):
 * `c3_ms_wep_sunblade_ceremonial_claymore` (曜日仪典双手大剑 / Sunblade Ceremonial Claymore).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, <= 0.008m royal weapon standard):
 * - Slender double-edged silver-steel broad claymore blade (`forged_metal`, >= 2x2 tip for LOD1)
 *   with a central warm-gold solar-radiance rune fuller (`emissive_rune`).
 * - Spread golden sunburst-wing crossguard with three-tiered wing pinions and glowing solar core.
 * - Deep-crimson velvet two-handed grip wound with spiral gold wire.
 * - Eight-pointed Morningstar gilded pommel inlaid with a faceted crimson ruby (`translucent_crystal`).
 * - Zero heavy pedestal or stand; pommel rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_ms_wep_sunblade_ceremonial_claymore';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.008; // <= 0.008m ceremonial claymore fine detail scale
const DIM_X = 56;
const DIM_Y = 200;
const DIM_Z = 20;
const CX = 28;
const CZ = 10;

const TIP_Y = 192;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.392, 1.544, 0.072]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'claymore',
      'sword',
      'morningstar',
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
  silverDeep: 0x6c7787,
  silverMid: 0xa6b3c4,
  silverBright: 0xd6e0ed,
  silverEdge: 0xf2f7fc,
  goldDeep: 0x8f661c,
  goldMid: 0xc99630,
  goldBright: 0xebbf50,
  goldHighlight: 0xfce083,
  velvetDeep: 0x4d0d17,
  velvetCrimson: 0x801626,
  velvetBright: 0xa82236,
  rubyDeep: 0xa60f2b,
  rubyBright: 0xf02b4f,
  sunRuneDeep: 0xe67e12,
  sunRuneGold: 0xffb824,
  sunRuneBright: 0xfff08a,
});

function setSafe(g, x, y, z, col, mat = 'forged_metal') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'forged_metal') {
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

function buildMorningstarRubyPommelAndGrip(g) {
  // 1. Eight-pointed gilded Morningstar pommel resting cleanly at y = 0 (bufMinY === 0)
  const pCy = 7;
  for (let y = 0; y <= 14; y++) {
    const dy = y - pCy;
    for (let dx = -7; dx <= 7; dx++) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // 8-pointed radiant star silhouette (cardinal rays reach 7.0, diagonal rays reach 5.8)
      const starRay = Math.pow(Math.abs(Math.cos(ang * 4)), 1.6);
      const maxR = 3.8 + starRay * 3.2;
      if (dist > maxR) continue;

      const halfZ = dist <= 3.4 ? 3 : (dist <= 5.0 ? 2 : 1);
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dz) === halfZ && dist > maxR - 0.8 && halfZ > 1) continue;
        // Faceted crimson ruby gem inlaid at heart of star pommel (`translucent_crystal`)
        const isRubyHeart = dist <= 2.6 && Math.abs(dz) >= 2;
        if (isRubyHeart) {
          const col = dist <= 1.3 ? PAL.rubyBright : PAL.rubyDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'translucent_crystal');
        } else {
          const isTip = dist > maxR - 1.2;
          const col = isTip ? PAL.goldHighlight : (Math.abs(dz) === halfZ ? PAL.goldBright : PAL.goldMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
  // Ensure clean flat 3x3 resting pad at y = 0 on the bottom golden star tip
  boxSafe(g, CX - 1, 0, CZ - 1, CX + 1, 1, CZ + 1, PAL.goldDeep, 'forged_metal');

  // 2. Deep-crimson velvet two-handed grip wrapped with spiral gold wire (y = 14..45)
  for (let y = 14; y <= 45; y++) {
    const isGoldRing = y === 14 || y === 15 || y === 29 || y === 30 || y === 44 || y === 45;
    const rx = isGoldRing ? 2.9 : 2.45;
    const rz = isGoldRing ? 2.6 : 2.15;

    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        if (isGoldRing) {
          const col = (y === 15 || y === 29 || y === 44) ? PAL.goldHighlight : PAL.goldMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          const ang = Math.atan2(dz, dx);
          const wire = Math.sin(y * 0.78 + ang * 2);
          if (wire > 0.74 && Math.hypot(dx / rx, dz / rz) > 0.6) {
            setSafe(g, CX + dx, y, CZ + dz, PAL.goldBright, 'forged_metal');
          } else {
            const col = dx < 0 ? PAL.velvetBright : (dz > 0 ? PAL.velvetCrimson : PAL.velvetDeep);
            setSafe(g, CX + dx, y, CZ + dz, col, 'silk');
          }
        }
      }
    }
  }
}

function buildSunburstWingedCrossguard(g) {
  // 1. Central Solar Disc Hub (y = 46..56, x = CX-6..CX+6, z = CZ-4..CZ+4)
  const hubCy = 51;
  for (let y = 45; y <= 57; y++) {
    const dy = y - hubCy;
    for (let dx = -6; dx <= 6; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist > 5.8) continue;
      const halfZ = dist <= 3.6 ? 4 : (dist <= 4.8 ? 3 : 2);
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // Glowing warm-gold solar emblem core on front & back faces (`emissive_rune`)
        if (dist <= 2.7 && Math.abs(dz) >= 3) {
          const col = dist <= 1.2 ? PAL.sunRuneBright : (dist <= 2.1 ? PAL.sunRuneGold : PAL.sunRuneDeep);
          setSafe(g, CX + dx, y, CZ + dz, col, 'emissive_rune');
        } else {
          const ang = Math.atan2(dy, dx);
          const isRay = Math.abs(Math.sin(ang * 4)) < 0.25 && dist >= 3.2;
          const col = isRay ? PAL.goldHighlight : (Math.abs(dz) === halfZ ? PAL.goldBright : PAL.goldMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Spread Golden Sun-Wing Crossguard Arms sweeping majestically outward & upward (x = CX +- 5..24)
  for (const dir of [-1, 1]) {
    // Primary upper wing arch sweeping cleanly up to y = 63 at x = CX +- 24
    for (let s = 5; s <= 24; s++) {
      const t = (s - 5) / 19; // 0 -> 1
      const wx = CX + dir * s;
      const yTop = Math.round(52 + Math.pow(t, 1.35) * 11.5);
      const yBot = Math.round(48 + Math.pow(t, 1.55) * 9.5);
      const halfZ = t > 0.72 ? 1 : 2;

      for (let y = yBot; y <= yTop; y++) {
        for (let dz = -halfZ; dz <= halfZ; dz++) {
          if (Math.abs(dz) === 2 && (y === yTop || y === yBot)) continue;
          const isEdge = y === yTop || t > 0.85;
          const col = isEdge ? PAL.goldHighlight : (Math.abs(dz) === halfZ ? PAL.goldBright : PAL.goldMid);
          setSafe(g, wx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }

    // Two sculpted lower stepped golden wing-feathers fanning beneath the main wing arch
    const feathers = [
      { sStart: 7, sEnd: 19, yDrop: 3, lift: 7.5 },
      { sStart: 6, sEnd: 14, yDrop: 5, lift: 4.5 },
    ];
    for (const f of feathers) {
      for (let s = f.sStart; s <= f.sEnd; s++) {
        const t = (s - f.sStart) / (f.sEnd - f.sStart);
        const wx = CX + dir * s;
        const fy = Math.round(50 - f.yDrop + Math.pow(t, 1.4) * f.lift);
        const col = t > 0.7 ? PAL.goldHighlight : PAL.goldBright;
        boxSafe(g, wx, fy, CZ - 1, wx, fy + 1, CZ + 1, col, 'forged_metal');
      }
    }

    // Faceted crimson ruby wing-shoulder stud nestled at x = CX +- 9, y = 51
    boxSafe(g, CX + dir * 9, 50, CZ - 2, CX + dir * 10, 51, CZ + 2, PAL.rubyBright, 'translucent_crystal');
  }
}

function buildSilverClaymoreBladeAndSolarFuller(g) {
  // 1. Stepped ornamental ricasso & solar parry lugs (y = 56..68)
  for (let y = 56; y <= 68; y++) {
    const isParryLug = y >= 65 && y <= 67;
    const halfX = isParryLug ? 7 : 5;
    for (let dx = -halfX; dx <= halfX; dx++) {
      const distEdge = halfX - Math.abs(dx);
      const halfZ = distEdge <= 1 ? 1 : 2;
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (isParryLug && Math.abs(dx) >= 6) {
          setSafe(g, CX + dx, y, CZ + dz, PAL.goldHighlight, 'forged_metal');
        } else if (y === 57 || y === 58) {
          setSafe(g, CX + dx, y, CZ + dz, PAL.goldBright, 'forged_metal');
        } else {
          const col = distEdge === 0 ? PAL.silverEdge : (Math.abs(dz) === halfZ ? PAL.silverMid : PAL.silverDeep);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Slender symmetrical double-edged silver-steel broad claymore blade (y = 69..TIP_Y)
  for (let y = 69; y <= TIP_Y; y++) {
    const t = (y - 69) / (TIP_Y - 69); // 0 -> 1

    if (y >= TIP_Y - 7) {
      // Acute spear-point apex: strictly >= 2x2 solid core for LOD1 continuity
      const col = y >= TIP_Y - 3 ? PAL.silverEdge : PAL.silverBright;
      boxSafe(g, CX - 1, y, CZ - 1, CX, y, CZ, col, 'forged_metal');
      continue;
    }

    // Graceful royal claymore taper: 5.5 -> 3.6 along main blade, then sharp spear taper over last 18%
    let halfX;
    if (t < 0.82) {
      halfX = Math.round(5.4 - (t / 0.82) * 1.8);
    } else {
      const k = (t - 0.82) / 0.18;
      halfX = Math.max(1, Math.round(3.6 * (1 - k * 0.72)));
    }

    for (let dx = -halfX; dx <= halfX; dx++) {
      const distFromEdge = halfX - Math.abs(dx);
      const halfZ = distFromEdge === 0 ? 0 : (distFromEdge <= 2 ? 1 : 2);
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        let col;
        if (distFromEdge === 0) col = PAL.silverEdge;
        else if (distFromEdge === 1) col = PAL.silverBright;
        else if (Math.abs(dz) === halfZ) col = PAL.silverMid;
        else col = PAL.silverDeep;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
      // Keep thin razor edge at least 2 voxels thick in Z for LOD1 safety
      if (halfZ === 0) {
        setSafe(g, CX + dx, y, CZ - 1, PAL.silverEdge, 'forged_metal');
      }
    }
  }

  // 3. Central Warm-Gold Solar-Radiance Rune Fuller running up the blade heart (y = 62..162, `emissive_rune`)
  for (let y = 62; y <= 162; y++) {
    const isSunburstNode = (y % 20 === 0) && y <= 145;
    const col = isSunburstNode
      ? PAL.sunRuneBright
      : (y % 4 === 0 ? PAL.sunRuneGold : PAL.sunRuneDeep);
    // 2-wide x 3-deep central fuller guarantees crisp glow in both LOD0 and LOD1
    boxSafe(g, CX - 1, y, CZ - 1, CX, y, CZ + 1, col, 'emissive_rune');
    // Periodic golden sunburst flare ticks branching 1 voxel outward on the blade face
    if (isSunburstNode) {
      boxSafe(g, CX - 2, y, CZ - 1, CX + 2, y, CZ + 1, PAL.sunRuneGold, 'emissive_rune');
      setSafe(g, CX, y, CZ + 2, PAL.sunRuneBright, 'emissive_rune');
      setSafe(g, CX, y, CZ - 2, PAL.sunRuneBright, 'emissive_rune');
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

  buildMorningstarRubyPommelAndGrip(g);
  buildSunburstWingedCrossguard(g);
  buildSilverClaymoreBladeAndSolarFuller(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '曜日仪典双手大剑',
  nameZh: '曜日仪典双手大剑',
  nameEn: 'Sunblade Ceremonial Claymore',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
