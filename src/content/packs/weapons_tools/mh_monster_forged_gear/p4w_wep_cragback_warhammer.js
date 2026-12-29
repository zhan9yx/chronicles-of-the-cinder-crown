/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_cragback_warhammer.js
 * Pack: pack_c6_mh_monster_forged_gear
 * Cragback Behemoth Warhammer (岩背巨兽战锤):
 * - Portable two-handed monster-forged warhammer at VS = 1/64 m/voxel (~1.47 m length,
 *   no display stand/pedestal, single 6-connected solid structure grounded at gy = 0).
 * - Sculpted multi-faceted cragback carapace-stone hammerhead with dorsal ridge plates,
 *   jagged glowing mineral ore veins and embedded crystal clusters (emissive_rune),
 *   heavy forged-iron binding bands, corner bumpers, and a spiked rear counterweight peen
 *   (metallic_forged), reinforced ironwood long haft with riveted langets, dual anti-slip
 *   leather wraps, and a studded forged-iron pommel counterweight sphere.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_cragback_warhammer';

const VS = 1 / 64;
const DIM_X = 48;
const DIM_Y = 98;
const DIM_Z = 32;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'melee', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.5626, 1.4688, 0.2812]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.5626, 1.4688, 0.2812]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '岩背巨兽战锤',
  category: 'weapon_portable',
  subCategory: 'two_handed_warhammer',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (zero function values stored)
const P_ROCK = paint('ashlar', 0x4f4b48);
const P_IRON = paint('metal', 0x626a75);
const P_WOOD = paint('timber', 0x5c3c24);
const P_LEATHER = paint('fur', 0x4f2c1d);
const P_BRONZE = paint('metal', 0xb8853c);

const PAL = Object.freeze({
  // Cragback volcanic carapace-stone
  rockAbyss: 0x262423,
  rockDark: 0x3b3836,
  rockMid: P_ROCK(4, 4, 4),
  rockLight: 0x6d6660,
  rockRidge: 0x877e74,

  // Forged iron bands, socket, bumpers, pommel & spikes (metallic_forged)
  ironDark: 0x32363d,
  ironMid: 0x4d535c,
  ironBright: P_IRON(2, 6, 2),
  ironEdge: 0x8b95a3,

  // Bronze rivets & bolster rings (metallic_forged)
  bronzeBright: P_BRONZE(1, 5, 1),
  bronzeDark: 0x825a24,

  // Reinforced ironwood haft
  woodDark: 0x422a19,
  woodMid: P_WOOD(4, 10, 4),
  woodGrain: 0x734d30,

  // Dual leather grip wraps & cord lacing
  leatherMain: P_LEATHER(2, 6, 2),
  leatherDark: 0x341b11,
  rawhideCord: 0xa8865e,
  sinewCrimson: 0x8c2e22,

  // Glowing mineral veins & crystal shards (emissive_rune)
  oreEmber: 0xd96b18,
  oreAmber: 0xf5a631,
  oreCore: 0xffd56b,
});

const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_FUR = 'fur';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Forged-iron studded pommel counterweight sphere resting cleanly at y = 0.
 */
function buildPommel(g, cx, cz) {
  // Grounded flat-bottomed faceted iron counterweight sphere (y = 0..7)
  for (let y = 0; y <= 7; y++) {
    const dy = (y - 3.5) / 3.6;
    const r = y === 0 ? 2.2 : Math.sqrt(Math.max(0, 1 - dy * dy)) * 3.6;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.15) continue;
        // Faceted octagonal bevel
        if (Math.abs(dx) + Math.abs(dz) > r * 1.38) continue;
        const isBelt = y === 3 || y === 4;
        const col = isBelt
          ? ((dx + dz) % 2 === 0 ? PAL.ironEdge : PAL.ironBright)
          : (d > r - 0.8 ? PAL.ironMid : PAL.ironDark);
        g.set(cx + dx, y, cz + dz, col, MAT_METAL);
      }
    }
  }
  // 4 cardinal forged-iron impact studs around pommel equator
  const studs = [[4, 0], [-4, 0], [0, 4], [0, -4]];
  for (const [sx, sz] of studs) {
    g.box(cx + sx, 3, cz + sz, cx + sx, 4, cz + sz, PAL.bronzeBright, MAT_BRASS);
  }
  // Bronze pommel-to-haft transition collar (y = 8..9)
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
      g.set(cx + dx, 8, cz + dz, PAL.bronzeDark, MAT_BRASS);
      g.set(cx + dx, 9, cz + dz, PAL.bronzeBright, MAT_BRASS);
    }
  }
}

/**
 * 2. Reinforced ironwood long haft with dual anti-slip leather wraps & riveted iron langets.
 */
function buildHaftAndGrips(g, cx, cz) {
  for (let y = 10; y <= 69; y++) {
    const isLowerGrip = y >= 11 && y <= 24;
    const isUpperGrip = y >= 33 && y <= 45;
    const isBolster = y === 10 || y === 25 || y === 32 || y === 46;
    const isThroat = y >= 62;

    const half = isThroat ? 3 : 2;
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        // Chamfer corners for octagonal ergonomic shaft
        if (Math.abs(dx) === half && Math.abs(dz) === half) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isThroat) {
          // Flared forged-iron throat socket locking into the hammerhead
          const isRim = y === 62 || y === 63 || y === 69;
          const col = isRim ? PAL.ironEdge : ((dx + dz + y) % 2 === 0 ? PAL.ironBright : PAL.ironMid);
          g.set(x, y, z, col, MAT_METAL);
          continue;
        }

        if (isBolster) {
          const col = (dx + dz) % 2 === 0 ? PAL.ironBright : PAL.bronzeDark;
          const mat = (dx + dz) % 2 === 0 ? MAT_METAL : MAT_BRASS;
          g.set(x, y, z, col, mat);
          continue;
        }

        if (isLowerGrip || isUpperGrip) {
          // Cross-wrapped anti-slip beast-hide leather with spiral cord ridges
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          let col = spiral === 0 ? PAL.leatherDark : PAL.leatherMain;
          if (Math.abs(dx) === half || Math.abs(dz) === half) {
            if (isLowerGrip && spiral === 2 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
              col = PAL.rawhideCord;
            } else if (isUpperGrip && spiral === 2 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
              col = PAL.sinewCrimson;
            }
          }
          g.set(x, y, z, col, MAT_FUR);
          continue;
        }

        // Exposed ironwood grain with subtle vertical fluting
        const grain = ((x * 3 + z * 5 + (y >> 2)) % 5 + 5) % 5;
        const col = grain === 0 ? PAL.woodDark : (grain === 3 ? PAL.woodGrain : PAL.woodMid);
        g.set(x, y, z, col, MAT_TIMBER);
      }
    }

    // Forged-iron reinforcing langets along +X and -X of upper haft (y = 47..61)
    if (y >= 47 && y <= 61) {
      const isRivet = y === 50 || y === 55 || y === 60;
      for (const side of [-2, 2]) {
        g.set(cx + side, y, cz, isRivet ? PAL.bronzeBright : PAL.ironBright, isRivet ? MAT_BRASS : MAT_METAL);
        g.set(cx + side, y, cz - 1, PAL.ironDark, MAT_METAL);
        g.set(cx + side, y, cz + 1, PAL.ironDark, MAT_METAL);
      }
    }
  }
}

/**
 * 3. Multi-faceted Cragback carapace-stone hammerhead (+X impact block, center core,
 *    dorsal carapace ridge plates, and glowing mineral veins + crystal clusters).
 */
function buildCragbackHead(g, cx, cz) {
  const yCenter = 79;

  // Main faceted basalt-carapace hammerhead: x in [cx - 5 .. cx + 17], y in [68 .. 90], z in [cz - 8 .. cz + 8]
  for (let x = cx - 5; x <= cx + 17; x++) {
    const rx = x - cx;
    // Slight flare toward front striking face (+X)
    const flare = rx > 0 ? Math.min(2.2, rx * 0.14) : Math.max(-1.6, rx * 0.25);
    const halfY = 8.4 + flare;
    const halfZ = 6.2 + flare * 0.9;

    for (let y = 68; y <= 90; y++) {
      const dy = Math.abs(y - yCenter);
      if (dy > halfY + 0.5) continue;
      for (let z = cz - 9; z <= cz + 9; z++) {
        const dz = Math.abs(z - cz);
        if (dz > halfZ + 0.5) continue;

        // Octagonal multi-faceted bevel across Y-Z cross-section
        if (dy / halfY + dz / halfZ > 1.52) continue;

        // Taper the very front striking face (x = cx+16..cx+17) into a chamfered impact bevel
        if (rx >= 16 && (dy > halfY - 1.8 || dz > halfZ - 1.6)) continue;

        // Stepped overlapping cragback armor plate tiers along X
        const plateStep = Math.floor((rx + 8) / 4);
        const onSeam = ((rx + 8) % 4 === 0) && (dy > halfY - 2.2 || dz > halfZ - 2.0);
        const isEdge = (dy > halfY - 1.3) || (dz > halfZ - 1.3) || rx >= 15;

        let col = PAL.rockMid;
        if (onSeam) {
          col = PAL.rockAbyss;
        } else if (isEdge) {
          col = (plateStep % 2 === 0) ? PAL.rockLight : PAL.rockRidge;
        } else if ((plateStep + (y >> 2)) % 2 === 0) {
          col = PAL.rockDark;
        }

        g.set(x, y, z, col, MAT_STONE);
      }
    }
  }

  // Front striking face recessed impact grid & forged-iron corner bumpers (x = cx+15..cx+18)
  const fx = cx + 17;
  // 4 heavy forged-iron impact bosses on the striking face
  for (const [oy, oz] of [[-4, -3], [-4, 3], [4, -3], [4, 3]]) {
    g.box(fx, yCenter + oy - 1, cz + oz - 1, fx + 1, yCenter + oy + 1, cz + oz + 1, PAL.ironBright, MAT_METAL);
    g.set(fx + 1, yCenter + oy, cz + oz, PAL.ironEdge, MAT_METAL);
  }
  // Forged-iron central cross-brace on striking face
  g.box(fx, yCenter - 1, cz - 5, fx, yCenter + 1, cz + 5, PAL.ironDark, MAT_METAL);
  g.box(fx, yCenter - 6, cz - 1, fx, yCenter + 6, cz + 1, PAL.ironDark, MAT_METAL);
  g.set(fx + 1, yCenter, cz, PAL.bronzeBright, MAT_BRASS);

  // Dorsal Cragback rocky ridge spines along the top of the hammerhead (y = 89..93)
  const spines = [
    { x0: cx + 8, x1: cx + 14, yTop: 93, halfZ: 2 },
    { x0: cx + 1, x1: cx + 6, yTop: 92, halfZ: 2 },
    { x0: cx - 5, x1: cx - 1, yTop: 90, halfZ: 2 },
  ];
  for (const sp of spines) {
    for (let y = 88; y <= sp.yTop; y++) {
      const shrink = y - 88;
      const xStart = sp.x0 + Math.floor(shrink * 0.4);
      const xEnd = sp.x1 - Math.floor(shrink * 0.6);
      const hz = Math.max(0, sp.halfZ - Math.floor(shrink * 0.5));
      if (xStart > xEnd) continue;
      for (let x = xStart; x <= xEnd; x++) {
        for (let dz = -hz; dz <= hz; dz++) {
          const col = y === sp.yTop ? PAL.rockRidge : (Math.abs(dz) === hz ? PAL.rockLight : PAL.rockDark);
          g.set(x, y, cz + dz, col, MAT_STONE);
        }
      }
    }
  }

  // Glowing mineral ore veins & embedded crystal shards (emissive_rune) on both sides (+Z / -Z)
  const veinPath = [
    [cx + 12, 83], [cx + 11, 82], [cx + 10, 81], [cx + 9, 81],
    [cx + 8, 80], [cx + 7, 79], [cx + 6, 78], [cx + 5, 78],
    [cx + 4, 77], [cx + 3, 76], [cx + 8, 82], [cx + 7, 83],
    [cx + 10, 79], [cx + 11, 78], [cx + 12, 77],
  ];
  for (const side of [-1, 1]) {
    for (let i = 0; i < veinPath.length; i++) {
      const [vx, vy] = veinPath[i];
      // Find outermost solid Z on this side so veins sit flush & embedded into the rock facet
      let zOuter = cz;
      for (let dz = 1; dz <= 9; dz++) {
        if (g.isSolid(vx, vy, cz + side * dz)) zOuter = cz + side * dz;
      }
      if (zOuter === cz) continue;
      const isCore = i % 3 === 0;
      g.set(vx, vy, zOuter, isCore ? PAL.oreCore : PAL.oreAmber, MAT_RUNE);
      // Dark scorched rock rim around mineral fissure
      if (g.isSolid(vx, vy - 1, zOuter)) g.set(vx, vy - 1, zOuter, PAL.rockAbyss, MAT_STONE);
    }
    // Protruding crystal cluster nestled at the mid-side crag crevice
    const kx = cx + 9;
    const ky = 80;
    let zSurf = cz;
    for (let dz = 1; dz <= 9; dz++) {
      if (g.isSolid(kx, ky, cz + side * dz)) zSurf = cz + side * dz;
    }
    if (zSurf !== cz) {
      g.set(kx, ky, zSurf + side, PAL.oreAmber, MAT_RUNE);
      g.set(kx + 1, ky, zSurf + side, PAL.oreEmber, MAT_RUNE);
      g.set(kx, ky + 1, zSurf + side, PAL.oreCore, MAT_RUNE);
    }
  }

  // Glowing dorsal mineral seam between front & mid cragback spines
  g.box(cx + 6, 89, cz - 1, cx + 8, 90, cz + 1, PAL.oreAmber, MAT_RUNE);
  g.set(cx + 7, 91, cz, PAL.oreCore, MAT_RUNE);
}

/**
 * 4. Heavy forged-iron binding hoops around the hammerhead & spiked rear counterweight peen.
 */
function buildIronBandsAndRearPeen(g, cx, cz) {
  const yCenter = 79;

  // Twin forged-iron binding bands wrapping completely around the hammerhead
  for (const bx of [cx - 3, cx + 2]) {
    for (let x = bx; x <= bx + 1; x++) {
      for (let y = 67; y <= 91; y++) {
        for (let z = cz - 9; z <= cz + 9; z++) {
          // Stamp band just outside existing rock shell
          if (g.isSolid(x, y, z)) continue;
          const adjRock =
            g.isSolid(x, y - 1, z) || g.isSolid(x, y + 1, z) ||
            g.isSolid(x, y, z - 1) || g.isSolid(x, y, z + 1);
          if (!adjRock) continue;
          const isRivet = (y === yCenter || Math.abs(y - yCenter) === 6) && x === bx;
          const col = isRivet ? PAL.bronzeBright : ((y + z) % 2 === 0 ? PAL.ironBright : PAL.ironMid);
          g.set(x, y, z, col, isRivet ? MAT_BRASS : MAT_METAL);
        }
      }
    }
  }

  // Rear forged-iron housing & tapered armor-piercing spike peen (-X: cx-17 .. cx-5)
  for (let x = cx - 17; x <= cx - 5; x++) {
    const t = (cx - 5 - x) / 12; // 0 at housing base, 1 at rear spike tip
    const halfY = Math.max(0.6, 5.8 * Math.pow(1 - t, 0.85));
    const halfZ = Math.max(0.6, 4.8 * Math.pow(1 - t, 0.92));
    const hyi = Math.ceil(halfY);
    const hzi = Math.ceil(halfZ);

    for (let dy = -hyi; dy <= hyi; dy++) {
      for (let dz = -hzi; dz <= hzi; dz++) {
        if (Math.abs(dy) / halfY + Math.abs(dz) / halfZ > 1.32) continue;
        const y = yCenter + dy;
        const z = cz + dz;
        const isRidge = dy === 0 || dz === 0;
        const col = t > 0.72
          ? (isRidge ? PAL.ironEdge : PAL.ironBright)
          : (isRidge ? PAL.ironBright : PAL.ironMid);
        g.set(x, y, z, col, MAT_METAL);
      }
    }
  }

  // Glowing mineral core slit visible inside the rear iron counterweight housing
  g.box(cx - 8, yCenter - 1, cz - 4, cx - 6, yCenter + 1, cz - 4, PAL.oreAmber, MAT_RUNE);
  g.box(cx - 8, yCenter - 1, cz + 4, cx - 6, yCenter + 1, cz + 4, PAL.oreAmber, MAT_RUNE);
  g.set(cx - 7, yCenter, cz - 4, PAL.oreCore, MAT_RUNE);
  g.set(cx - 7, yCenter, cz + 4, PAL.oreCore, MAT_RUNE);

  // Upper & lower forged-iron buttress spikes flanking the rear counterweight
  for (const dirY of [-1, 1]) {
    for (let step = 0; step <= 4; step++) {
      const sx = cx - 7 - step;
      const sy = yCenter + dirY * (5 + Math.floor(step * 0.75));
      const szHalf = step < 3 ? 1 : 0;
      for (let dz = -szHalf; dz <= szHalf; dz++) {
        g.set(sx, sy, cz + dz, step >= 3 ? PAL.ironEdge : PAL.ironBright, MAT_METAL);
        g.set(sx + 1, sy, cz + dz, step >= 3 ? PAL.ironBright : PAL.ironDark, MAT_METAL);
        if (step >= 1) {
          g.set(sx + 1, sy - dirY, cz + dz, PAL.ironDark, MAT_METAL);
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
  g.materialKeys = [MAT_STONE];
  g._matIndexByKey = new Map([[MAT_STONE, 1]]);
  const cx = 22;
  const cz = 16;

  buildPommel(g, cx, cz);
  buildHaftAndGrips(g, cx, cz);
  buildCragbackHead(g, cx, cz);
  buildIronBandsAndRearPeen(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
