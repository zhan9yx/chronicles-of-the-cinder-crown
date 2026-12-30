/**
 * @file src/content/packs/cultures/emerald_bough_starlight_sanctum/p3w_wep_yew_heart_recurve_longbow.js
 * Phase 3 Wave P3A33 (Part B Elven Portable Longbow - AtomicSpec v1 item):
 * `c4_eb_wep_yew_heart_recurve_longbow` (紫杉心木反曲长弓 / Yew-Heart Recurve Longbow).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, <= 0.008m elven longbow standard):
 * - Dual-tone laminated recurve limbs pairing reddish-brown yew heartwood belly with
 *   creamy-white yew sapwood back (`timber`) and sculpted dark-horn nock tips (`scale`).
 * - Forged-silver leaf-vine riser guard (`forged_metal`) cradling a faceted emerald
 *   gemstone arrow-rest shelf (`translucent_crystal`).
 * - Pale-green luminous starlight rune veins inlaid along both recurve limbs (`emissive_rune`).
 * - Continuous 2x2 taut silver-wire bowstring with wrapped center serving (LOD1 safe).
 * - Zero heavy pedestal or stand; lower horn tip rests cleanly at y = 0 (groundOffsetY = 0).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_eb_wep_yew_heart_recurve_longbow';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.008; // <= 0.008m elven recurve longbow precision scale
const DIM_X = 64;
const DIM_Y = 204;
const DIM_Z = 24;
const CX = 32;
const CZ = 12;

const TOP_Y = 195;
const MID_Y = TOP_Y * 0.5;
const STRING_X = 23;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.176, 1.568, 0.056]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'longbow',
      'bow',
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
  yewRedDeep: 0x5c2419,
  yewRedMid: 0x873726,
  yewRedWarm: 0xad4f32,
  sapwoodCream: 0xe6d7b8,
  sapwoodLight: 0xf5ebd3,
  hornBlack: 0x1c191c,
  hornAmber: 0x453429,
  suedeDeep: 0x263b2c,
  suedeMid: 0x3b5c43,
  servingDark: 0x242830,
  silverDeep: 0x768496,
  silverMid: 0xb2c0d1,
  silverBright: 0xe3edf7,
  emeraldDeep: 0x10944f,
  emeraldBright: 0x3be685,
  starGlowDeep: 0x22c46b,
  starGlowMid: 0x62f59d,
  starGlowBright: 0xc2ffda,
});

function setSafe(g, x, y, z, col, mat = 'timber') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber') {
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

/**
 * Pronounced Cupid's-bow double-recurve centerline for normalized u in [-1..1].
 * Center riser sits near x = 36, limbs swell forward to x = 40, sweep back to x = 25,
 * and flick cleanly forward to x = 31 at the dark-horn recurve tips.
 */
function recurveX(u) {
  const a = Math.abs(u);
  // Smooth double-recurve profile
  const bellyForward = Math.sin(Math.min(1, a / 0.55) * Math.PI) * 4.5;
  const sweepBack = Math.pow(a, 1.85) * 14.2;
  const tipReflex = a > 0.72 ? Math.pow((a - 0.72) / 0.28, 1.75) * 6.4 : 0;
  return 36.0 + bellyForward - sweepBack + tipReflex;
}

function buildDualToneYewRecurveLimbs(g) {
  for (let y = 0; y <= TOP_Y; y++) {
    const u = (y - MID_Y) / MID_Y; // -1..1
    const a = Math.abs(u);
    const cx = Math.round(recurveX(u));

    const isHornTip = y <= 14 || y >= TOP_Y - 14;
    const isSilverCollar = (y >= 15 && y <= 17) || (y >= TOP_Y - 17 && y <= TOP_Y - 15) ||
      (y >= 83 && y <= 85) || (y >= 111 && y <= 113);

    // Limb cross-section: stout D-section at mid-limbs, strictly >= 2x2 at very tips for LOD1 safety
    let halfX = a < 0.22 ? 2 : (a < 0.76 ? 2 : 1);
    let halfZ = a < 0.22 ? 2 : (a < 0.78 ? 2 : 1);
    if (y <= 3 || y >= TOP_Y - 3) {
      halfX = 1;
      halfZ = 1;
    }

    for (let dz = -halfZ; dz <= halfZ; dz++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        // Rounded D-limb corners when wide
        if (halfX === 2 && halfZ === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;

        if (isHornTip) {
          // Glossy black-and-amber curved horn nock tips
          const col = (dx > 0 && Math.abs(dz) <= 1) ? PAL.hornAmber : PAL.hornBlack;
          setSafe(g, cx + dx, y, CZ + dz, col, 'scale');
        } else if (isSilverCollar) {
          const col = (dx > 0 || Math.abs(dz) === halfZ) ? PAL.silverBright : PAL.silverMid;
          setSafe(g, cx + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Authentic dual-tone laminated yew: creamy sapwood back (+X) & reddish-brown yew heartwood belly (-X)
          if (dx >= 1) {
            const col = dx === halfX ? PAL.sapwoodLight : PAL.sapwoodCream;
            setSafe(g, cx + dx, y, CZ + dz, col, 'timber');
          } else {
            const grain = (y * 3 + dx * 5 + dz * 7) % 5;
            let col = PAL.yewRedMid;
            if (dx === -halfX || grain === 0) col = PAL.yewRedDeep;
            else if (grain === 2) col = PAL.yewRedWarm;
            setSafe(g, cx + dx, y, CZ + dz, col, 'timber');
          }
        }
      }
    }
  }
}

function buildSilverLeafGuardAndEmeraldShelf(g) {
  // 1. Forest-suede wrapped ergonomic grip (y = 86..110)
  for (let y = 86; y <= 110; y++) {
    const cx = Math.round(recurveX((y - MID_Y) / MID_Y));
    for (let dz = -2; dz <= 2; dz++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        const wrap = ((y + dx + dz) % 4 + 4) % 4;
        if (wrap === 0 && (dx === 2 || Math.abs(dz) === 2)) {
          setSafe(g, cx + dx, y, CZ + dz, PAL.silverBright, 'forged_metal');
        } else {
          const col = wrap === 2 ? PAL.suedeMid : PAL.suedeDeep;
          setSafe(g, cx + dx, y, CZ + dz, col, 'fur');
        }
      }
    }
  }

  // 2. Sculpted Forged-Silver Leaf-Vine Riser Guard curling gracefully around the +X front of the riser
  for (let y = 80; y <= 116; y++) {
    const t = (y - 80) / 36; // 0..1
    const cx = Math.round(recurveX((y - MID_Y) / MID_Y));
    const archOut = Math.sin(t * Math.PI) * 3.8;
    const vx = Math.round(cx + 2.2 + archOut);
    const col = (y % 4 === 0) ? PAL.silverBright : PAL.silverMid;
    boxSafe(g, vx, y, CZ - 1, vx + 1, y, CZ + 1, col, 'forged_metal');

    // Delicate silver leaf-vine curls branching off top & bottom of the guard
    if (y === 86 || y === 98 || y === 110) {
      boxSafe(g, vx - 2, y - 1, CZ - 2, vx + 1, y + 1, CZ + 2, PAL.silverBright, 'forged_metal');
    }
  }

  // 3. Emerald Gemstone Arrow-Rest Shelf mounted at upper grip shoulder (y = 104..108, +Z side)
  const shelfX = Math.round(recurveX((106 - MID_Y) / MID_Y));
  // Silver leaf cradle bracket projecting cleanly to +Z
  boxSafe(g, shelfX - 2, 104, CZ + 2, shelfX + 2, 105, CZ + 4, PAL.silverBright, 'forged_metal');
  boxSafe(g, shelfX - 2, 106, CZ + 2, shelfX - 1, 108, CZ + 4, PAL.silverMid, 'forged_metal');
  // Faceted emerald crystal arrow-rest inlay (`translucent_crystal`, 3x3x2)
  boxSafe(g, shelfX - 1, 105, CZ + 2, shelfX + 1, 107, CZ + 4, PAL.emeraldDeep, 'translucent_crystal');
  boxSafe(g, shelfX, 106, CZ + 3, shelfX + 1, 107, CZ + 4, PAL.emeraldBright, 'translucent_crystal');
}

function buildStarlightRuneVeins(g) {
  // Pale-green luminous starlight rune veins inlaid along upper & lower recurve limbs (`emissive_rune`)
  const bands = [
    [48, 72],
    [124, 148],
  ];
  for (const [y0, y1] of bands) {
    const mid = Math.round((y0 + y1) / 2);
    for (let y = y0; y <= y1; y++) {
      const cx = Math.round(recurveX((y - MID_Y) / MID_Y));
      const isStarNode = Math.abs(y - mid) <= 1;
      const col = isStarNode
        ? PAL.starGlowBright
        : ((y % 4 === 0) ? PAL.starGlowMid : PAL.starGlowDeep);
      // 2x2 thick on both +Z and -Z limb flanks for vivid LOD0 & LOD1 glow
      boxSafe(g, cx - 1, y, CZ + 2, cx, y, CZ + 2, col, 'emissive_rune');
      boxSafe(g, cx - 1, y, CZ - 2, cx, y, CZ - 2, col, 'emissive_rune');
      if (isStarNode) {
        boxSafe(g, cx - 2, y, CZ + 2, cx + 1, y, CZ + 2, PAL.starGlowBright, 'emissive_rune');
        boxSafe(g, cx - 2, y, CZ - 2, cx + 1, y, CZ - 2, PAL.starGlowBright, 'emissive_rune');
      }
    }
  }
}

function buildSilverWireBowstring(g) {
  // Continuous 2x2 taut silver-wire bowstring from lower horn nock (y = 7) to upper horn nock (y = 188)
  for (let y = 7; y <= TOP_Y - 7; y++) {
    const isServing = y >= 90 && y <= 106;
    const isNockBead = y === 97 || y === 99;
    let col = PAL.silverBright;
    let mat = 'forged_metal';
    if (isNockBead) {
      col = PAL.silverMid;
    } else if (isServing) {
      col = PAL.servingDark;
      mat = 'fabric';
    }
    boxSafe(g, STRING_X, y, CZ - 1, STRING_X + 1, y, CZ, col, mat);
  }

  // Silver string nock loops seating firmly onto the lower & upper curved horn nock grooves
  const lowTipX = Math.round(recurveX((7 - MID_Y) / MID_Y));
  const highTipX = Math.round(recurveX((TOP_Y - 7 - MID_Y) / MID_Y));
  boxSafe(g, STRING_X, 6, CZ - 1, lowTipX, 9, CZ + 1, PAL.silverMid, 'forged_metal');
  boxSafe(g, STRING_X, TOP_Y - 9, CZ - 1, highTipX, TOP_Y - 6, CZ + 1, PAL.silverMid, 'forged_metal');
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  buildDualToneYewRecurveLimbs(g);
  buildSilverLeafGuardAndEmeraldShelf(g);
  buildStarlightRuneVeins(g);
  buildSilverWireBowstring(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '紫杉心木反曲长弓',
  nameZh: '紫杉心木反曲长弓',
  nameEn: 'Yew-Heart Recurve Longbow',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
