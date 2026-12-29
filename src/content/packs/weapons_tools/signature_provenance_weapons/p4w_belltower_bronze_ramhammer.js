/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_belltower_bronze_ramhammer.js
 * Pack: pack_c9_signature_provenance_weapons
 * Belltower Bronze Ramhammer (钟楼铜撞锤):
 * - Portable two-handed ceremonial-siege ramhammer at VS = 1/64 m/voxel (~1.41 m length
 *   x 0.61 m head span, zero display stand/pedestal, single 6-connected solid structure
 *   grounded cleanly at gy = 0 on its cast-bronze mini-bell pommel).
 * - Sculpted monumental bell-bronze battering-ram head (metallic_forged) with aged
 *   verdigris copper patina recesses, raised gilt sunburst striking forehead boss with
 *   warm belfry amber-gold core (emissive_rune), twin spiralling verdigris-and-bronze
 *   ram horns curling along both cheeks, curved rear armor-cracking bronze beak, stepped
 *   belfry spire crown finial, walnut long haft with bronze collars, and dual crimson
 *   velvet-leather wire-wound grips.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_belltower_bronze_ramhammer';

const VS = 1 / 64;
const DIM_X = 48;
const DIM_Y = 94;
const DIM_Z = 28;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'ramhammer', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.6094, 1.4063, 0.3906]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.6094, 1.4063, 0.3906]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '钟楼铜撞锤',
  category: 'weapon_portable',
  subCategory: 'ceremonial_ramhammer',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_BRONZE = paint('metal', 0xc99f49);
const P_VERDIGRIS = paint('metal', 0x4f7d6b);
const P_WALNUT = paint('timber', 0x734c2d);
const P_VELVET = paint('silk', 0x752824);

const PAL = Object.freeze({
  // Cast bell-bronze & burnished gilt gold (metallic_forged)
  bronzeAbyss: 0x5c4319,
  bronzeDark: 0x856328,
  bronzeMid: P_BRONZE(2, 6, 2),
  bronzeBright: 0xe6c473,
  goldHighlight: 0xf5e0a8,

  // Aged belfry verdigris patina
  verdigrisDark: 0x335447,
  verdigrisMid: P_VERDIGRIS(2, 6, 2),
  verdigrisLight: 0x6fa38e,

  // Forged dark bronze-iron structural socket
  ironDark: 0x2c2a29,
  ironMid: 0x4d4844,

  // Oiled walnut two-handed shaft
  walnutDark: 0x54351d,
  walnutMid: P_WALNUT(4, 10, 4),
  walnutLight: 0x91643e,

  // Crimson velvet-leather dual grips
  velvetDark: 0x4a1714,
  velvetMid: P_VELVET(3, 3, 3),
  velvetBright: 0x943630,

  // Warm belfry amber-gold sunburst rune & spire window (emissive_rune)
  amberDeep: 0xea580c,
  amberMid: 0xf59e0b,
  amberCore: 0xfef08a,
});

const MAT_WALNUT = 'timber';
const MAT_VELVET = 'silk';
const MAT_METAL = 'brass';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Cast-bronze belfry-bell pommel grounded cleanly at y = 0 (y = 0..8).
 */
function buildBellPommel(g, cx, cz) {
  for (let y = 0; y <= 8; y++) {
    // Flared bell lip at y = 0..2, waist at y = 3..6, crown shoulder at y = 7..8
    let r;
    if (y <= 1) r = 3.5;
    else if (y <= 5) r = 3.2 - (y - 1) * 0.22;
    else r = 2.4;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        if (Math.abs(dx) + Math.abs(dz) > r * 1.38) continue;
        const isPatinaGroove = (y === 2 || y === 6) && d >= r - 0.85;
        let col = PAL.bronzeMid;
        if (isPatinaGroove) col = PAL.verdigrisMid;
        else if (y === 0 || y === 8) col = PAL.goldHighlight;
        else if (y === 1) col = PAL.bronzeBright;
        else if (d < r - 1.0) col = PAL.bronzeDark;
        g.set(cx + dx, y, cz + dz, col, MAT_METAL);
      }
    }
  }
}

/**
 * 2. Oiled walnut long haft with dual crimson velvet grips & bronze belfry collars (y = 9..64).
 */
function buildWalnutHaftAndGrips(g, cx, cz) {
  for (let y = 9; y <= 64; y++) {
    const isLowerGrip = y >= 11 && y <= 24;
    const isUpperGrip = y >= 33 && y <= 45;
    const isCollar =
      y === 9 || y === 10 ||
      y === 25 || y === 26 ||
      y === 31 || y === 32 ||
      y === 46 || y === 47 ||
      y === 56 || y === 57;
    const isThroat = y >= 60;

    const half = (isCollar || isThroat) ? 3 : 2;
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        if (Math.abs(dx) === half && Math.abs(dz) === half) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isThroat) {
          const isMold = y === 60 || y === 63;
          const col = isMold
            ? ((dx + dz) % 2 === 0 ? PAL.goldHighlight : PAL.bronzeBright)
            : ((dx === 0 || dz === 0) ? PAL.verdigrisMid : PAL.bronzeDark);
          g.set(x, y, z, col, MAT_METAL);
          continue;
        }

        if (isCollar) {
          const col = (y % 2 === 0)
            ? ((dx + dz) % 2 === 0 ? PAL.goldHighlight : PAL.bronzeBright)
            : PAL.bronzeDark;
          g.set(x, y, z, col, MAT_METAL);
          continue;
        }

        if (isLowerGrip || isUpperGrip) {
          // Crimson velvet-leather wrap with golden-brass spiral wire binding
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          if ((Math.abs(dx) === half || Math.abs(dz) === half) && spiral === 2) {
            g.set(x, y, z, PAL.bronzeBright, MAT_METAL);
          } else {
            const col = spiral === 0 ? PAL.velvetDark : (spiral === 3 ? PAL.velvetBright : PAL.velvetMid);
            g.set(x, y, z, col, MAT_VELVET);
          }
          continue;
        }

        // Exposed oiled walnut shaft with bronze reinforcing straps along ±X
        if (Math.abs(dx) === half && dz === 0 && y >= 48) {
          g.set(x, y, z, (y % 4 === 0) ? PAL.goldHighlight : PAL.bronzeMid, MAT_METAL);
        } else {
          const grain = ((y >> 1) + dx * 3 + dz) % 4;
          const col = grain === 0 ? PAL.walnutDark : (grain === 2 ? PAL.walnutLight : PAL.walnutMid);
          g.set(x, y, z, col, MAT_WALNUT);
        }
      }
    }
  }
}

/**
 * 3. Monumental bell-bronze battering-ram head (+X charging forehead & sunburst boss),
 *    twin spiralling verdigris-and-bronze ram horns, rear armor-cracking beak (-X),
 *    and stepped belfry spire finial (y = 63..89).
 */
function buildBelltowerRamHead(g, cx, cz) {
  const yCenter = 72;

  // 3a. Main bell-bronze ram skull block (x = cx - 7 .. cx + 17, y = 64..80, z = cz - 6 .. cz + 6)
  for (let x = cx - 7; x <= cx + 17; x++) {
    const rx = x - cx;
    // Slight dome swell toward the charging ram forehead (+X)
    const swell = rx > 4 ? Math.sin(((rx - 4) / 13) * Math.PI * 0.75) * 1.6 : 0;
    const halfY = 7.4 + swell;
    const halfZ = 5.6 + swell * 0.7;

    for (let y = 64; y <= 81; y++) {
      const dy = Math.abs(y - yCenter);
      if (dy > halfY + 0.3) continue;
      for (let z = cz - 7; z <= cz + 7; z++) {
        const dz = Math.abs(z - cz);
        if (dz > halfZ + 0.3) continue;
        // Chamfered architectural octagonal ram-head profile
        if (dy / halfY + dz / halfZ > 1.48) continue;

        const isMoldingBand = (rx === -5 || rx === 0 || rx === 6 || rx === 12);
        const isPatinaFlute = (rx === -3 || rx === 3 || rx === 9) && (dy >= halfY - 1.4 || dz >= halfZ - 1.4);
        const isBrowRidge = (rx >= 13 && dy <= 4 && dz >= halfZ - 1.5);

        let col = PAL.bronzeMid;
        if (isPatinaFlute) {
          col = (y % 2 === 0) ? PAL.verdigrisMid : PAL.verdigrisDark;
        } else if (isMoldingBand || isBrowRidge) {
          col = (dy === 0 || dz === 0) ? PAL.goldHighlight : PAL.bronzeBright;
        } else if (dy >= halfY - 1.2 || dz >= halfZ - 1.2) {
          col = ((x + y) % 3 === 0) ? PAL.bronzeBright : PAL.bronzeMid;
        } else {
          col = PAL.bronzeDark;
        }
        g.set(x, y, z, col, MAT_METAL);
      }
    }
  }

  // 3b. Rounded charging ram forehead & raised gilt sunburst striking boss (+X, x = cx+17 .. cx+21)
  for (let x = cx + 17; x <= cx + 20; x++) {
    const step = x - (cx + 17);
    const halfY = Math.max(2, 6 - step);
    const halfZ = Math.max(2, 5 - step);
    for (let dy = -halfY; dy <= halfY; dy++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dy) + Math.abs(dz) > halfY + halfZ - 2) continue;
        const isSunRay = (dy === 0 || dz === 0 || Math.abs(dy) === Math.abs(dz));
        const col = isSunRay ? PAL.goldHighlight : PAL.bronzeBright;
        g.set(x, yCenter + dy, cz + dz, col, MAT_METAL);
      }
    }
  }
  // Glowing warm belfry amber-gold hearth rune at center of the sunburst forehead boss
  g.box(cx + 20, yCenter - 2, cz - 2, cx + 21, yCenter + 2, cz + 2, PAL.amberMid, MAT_RUNE);
  g.box(cx + 21, yCenter - 1, cz - 1, cx + 21, yCenter + 1, cz + 1, PAL.amberCore, MAT_RUNE);
  g.set(cx + 20, yCenter - 2, cz - 2, PAL.amberDeep, MAT_RUNE);
  g.set(cx + 20, yCenter + 2, cz + 2, PAL.amberDeep, MAT_RUNE);

  // 3c. Twin spiralling verdigris-and-bronze ram horns curling along port (-Z) & starboard (+Z) cheeks
  for (const s of [-1, 1]) {
    const pts = [
      [cx + 12, 78, cz + s * 5],
      [cx + 7,  80, cz + s * 8],
      [cx + 1,  77, cz + s * 10],
      [cx - 2,  71, cz + s * 10],
      [cx + 2,  66, cz + s * 9],
      [cx + 8,  67, cz + s * 8],
      [cx + 11, 70, cz + s * 7],
    ];
    for (let i = 0; i < pts.length - 1; i++) {
      const r = i < 2 ? 2 : (i < 5 ? 1 : 1);
      const col = i % 2 === 0 ? PAL.verdigrisMid : PAL.bronzeBright;
      strand(g, [pts[i], pts[i + 1]], col, r, MAT_METAL);
    }
    // Highlighted gilt-bronze horn-ridge bands along the spiral crest
    g.box(cx + 6, 80, cz + s * 9, cx + 8, 81, cz + s * 9, PAL.goldHighlight, MAT_METAL);
    g.box(cx - 2, 71, cz + s * 11, cx - 1, 72, cz + s * 11, PAL.verdigrisLight, MAT_METAL);
    g.set(cx + 11, 70, cz + s * 8, PAL.goldHighlight, MAT_METAL);
  }

  // 3d. Rear counterbalanced armor-cracking bronze beak (-X: cx-17 .. cx-7)
  let prevY = 73;
  for (let step = 0; step <= 10; step++) {
    const t = step / 10;
    const x = cx - 7 - step;
    const yc = Math.round(73 - Math.pow(t, 1.55) * 6.5);
    const yMin = Math.min(yc, prevY);
    const yMax = Math.max(yc, prevY);
    prevY = yc;

    const halfY = t < 0.35 ? 3 : (t < 0.72 ? 2 : (t < 0.9 ? 1 : 0));
    const halfZ = t < 0.4 ? 2 : (t < 0.78 ? 1 : 0);

    for (let yRun = yMin; yRun <= yMax; yRun++) {
      for (let dy = -halfY; dy <= halfY; dy++) {
        for (let dz = -halfZ; dz <= halfZ; dz++) {
          if (halfY >= 2 && halfZ >= 2 && Math.abs(dy) === halfY && Math.abs(dz) === halfZ) continue;
          const isEdge = (dy === -halfY || t > 0.75);
          const col = isEdge
            ? PAL.goldHighlight
            : (step === 2 ? PAL.verdigrisDark : ((dy === 0) ? PAL.bronzeMid : PAL.bronzeAbyss));
          g.set(x, yRun + dy, cz + dz, col, MAT_METAL);
        }
      }
    }
  }

  // 3e. Stepped gothic belfry spire finial atop the hammerhead (y = 80..89)
  for (let y = 80; y <= 89; y++) {
    const t = (y - 80) / 9;
    const half = Math.max(0, Math.round(4.0 * (1 - t)));
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        if (half >= 2 && Math.abs(dx) === half && Math.abs(dz) === half) continue;
        const isLanternSlit = (y === 82 || y === 83) && (dx === 0 || dz === 0) && (Math.abs(dx) === half || Math.abs(dz) === half);
        if (isLanternSlit) {
          g.set(cx + dx, y, cz + dz, y === 82 ? PAL.amberMid : PAL.amberCore, MAT_RUNE);
        } else {
          const col = (y >= 87 || y === 81)
            ? PAL.goldHighlight
            : ((y === 84) ? PAL.verdigrisMid : PAL.bronzeBright);
          g.set(cx + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = [MAT_METAL];
  g._matIndexByKey = new Map([[MAT_METAL, 1]]);
  const cx = 22;
  const cz = Math.floor(DIM_Z / 2);

  buildBellPommel(g, cx, cz);
  buildWalnutHaftAndGrips(g, cx, cz);
  buildBelltowerRamHead(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
