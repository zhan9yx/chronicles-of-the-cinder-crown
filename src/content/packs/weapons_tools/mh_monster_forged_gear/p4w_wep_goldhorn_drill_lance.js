/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_goldhorn_drill_lance.js
 * Pack: pack_c6_mh_monster_forged_gear
 * Goldhorn Drill Lance (金角钻枪):
 * - Portable heavy monster-forged jousting drill lance at VS = 1/64 m/voxel (~1.72 m length,
 *   zero display stand/base, single 6-connected solid structure grounded cleanly at gy = 0).
 * - Sculpted triple-helix Goldhorn drill-cone tip (gilt-bronze & forged-steel spiral ridges
 *   in forged_metal, striated monster-horn flute valleys, and glowing amber crystal core
 *   seams in emissive_rune), 8-petal corolla vamplate handguard shield disc, steel-ribbed
 *   ironwood lance shaft, spiral-laced leather grip, and heavy faceted counterweight tail cone.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_goldhorn_drill_lance';

const VS = 1 / 64;
const DIM_X = 36;
const DIM_Y = 114;
const DIM_Z = 36;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'lance', 'polearm', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3906, 1.7188, 0.3906]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3906, 1.7188, 0.3906]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '金角钻枪',
  category: 'weapon_portable',
  subCategory: 'heavy_drill_lance',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_GOLD = paint('metal', 0xd19f3d);
const P_STEEL = paint('metal', 0x626b78);
const P_HORN = paint('ashlar', 0xb89258);
const P_WOOD = paint('timber', 0x5c3c24);
const P_LEATHER = paint('fur', 0x4d2a1b);

const PAL = Object.freeze({
  // Gilt-bronze & gold-forged spiral drill ridges (forged_metal)
  goldHighlight: 0xf2d478,
  goldBright: P_GOLD(2, 6, 2),
  goldMid: 0xba882e,
  goldDark: 0x8a611c,
  copperTrim: 0xc9763a,

  // Forged gunmetal steel armature & collar (forged_metal)
  steelDark: 0x2f343c,
  steelMid: 0x4b525e,
  steelBright: P_STEEL(2, 6, 2),
  steelEdge: 0x919cab,

  // Polished monster goldhorn core & flute valleys (plaster)
  hornLight: 0xdcc28c,
  hornMid: P_HORN(4, 4, 4),
  hornDark: 0x876535,
  hornShadow: 0x593f1e,

  // Ironwood lance shaft
  woodDark: 0x3e2717,
  woodMid: P_WOOD(4, 10, 4),
  woodLight: 0x734e32,

  // Leather grip & crimson cord lacing
  leatherMain: P_LEATHER(2, 6, 2),
  leatherDark: 0x321910,
  cordCrimson: 0x9e2b20,

  // Amber crystal core & spiral energy channels (emissive_rune)
  amberDeep: 0xdc6d16,
  amberMid: 0xf5ab2e,
  amberCore: 0xffe073,
});

const MAT_HORN = 'plaster';
const MAT_WOOD = 'timber';
const MAT_LEATHER = 'fur';
const MAT_METAL = 'forged_metal';
const MAT_GOLD = 'brass';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Heavy faceted counterweight tail cone grounded cleanly at y = 0 (y = 0..12).
 */
function buildTailCounterweight(g, cx, cz) {
  for (let y = 0; y <= 12; y++) {
    let r;
    if (y <= 2) {
      r = 1.8 + y * 0.45;
    } else if (y <= 7) {
      r = 2.7 + (y - 2) * 0.34; // flares to heavy counterweight bell r = 4.4
    } else if (y <= 10) {
      r = 4.4 - (y - 7) * 0.6;
    } else {
      r = 2.6;
    }
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        // Octagonal facet cut
        if (Math.abs(dx) + Math.abs(dz) > r * 1.36) continue;
        const isCardinalRib = (Math.abs(dx) === 0 || Math.abs(dz) === 0) && d >= r - 1.0 && y >= 3 && y <= 9;
        const isBelt = y === 7 || y === 11 || y === 12;
        let col = PAL.steelMid;
        let mat = MAT_METAL;
        if (isCardinalRib || y === 12) {
          col = PAL.goldBright;
          mat = MAT_GOLD;
        } else if (isBelt) {
          col = PAL.goldMid;
          mat = MAT_GOLD;
        } else if (d > r - 0.8) {
          col = PAL.steelBright;
        } else {
          col = PAL.steelDark;
        }
        g.set(cx + dx, y, cz + dz, col, mat);
      }
    }
  }
}

/**
 * 2. Stout ironwood/steel-ribbed lance shaft with spiral-laced leather grip (y = 13..42).
 */
function buildShaftAndGrip(g, cx, cz) {
  for (let y = 13; y <= 42; y++) {
    const isGrip = y >= 14 && y <= 32;
    const isBolster = y === 13 || y === 23 || y === 33;
    const isForeShaft = y >= 34;

    const r = isBolster ? 3.1 : (isForeShaft ? 2.7 : 2.4);
    const ri = Math.ceil(r);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.1) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isBolster) {
          const col = (dx + dz) % 2 === 0 ? PAL.goldBright : PAL.goldDark;
          g.set(x, y, z, col, MAT_GOLD);
          continue;
        }

        if (isGrip) {
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          let col = spiral === 0 ? PAL.leatherDark : PAL.leatherMain;
          let mat = MAT_LEATHER;
          if (d >= r - 0.7 && spiral === 2) {
            if (y % 2 === 0) {
              col = PAL.cordCrimson;
              mat = 'fabric';
            } else {
              col = PAL.goldMid;
              mat = MAT_GOLD;
            }
          }
          g.set(x, y, z, col, mat);
          continue;
        }

        // Fore-shaft: ironwood core reinforced by 4 cardinal steel spine ribs
        const isSteelRib = (dx === 0 && Math.abs(dz) >= 2) || (dz === 0 && Math.abs(dx) >= 2);
        if (isSteelRib) {
          const isRivet = y === 36 || y === 40;
          g.set(x, y, z, isRivet ? PAL.goldHighlight : PAL.steelBright, isRivet ? MAT_GOLD : MAT_METAL);
        } else {
          const grain = ((x * 3 + z * 5 + (y >> 2)) % 4 + 4) % 4;
          const col = grain === 0 ? PAL.woodDark : (grain === 2 ? PAL.woodLight : PAL.woodMid);
          g.set(x, y, z, col, MAT_WOOD);
        }
      }
    }
  }
}

/**
 * 3. Multi-petal corolla vamplate handguard shield disc (y = 43..56).
 *    8 sculpted overlapping petals flaring to radius ~11.5 with gilt-bronze midribs,
 *    gunmetal armor rims, monster-horn backing, and 4 cardinal amber crystal cabochons.
 */
function buildCorollaVamplate(g, cx, cz) {
  for (let y = 43; y <= 56; y++) {
    // Bell-shaped vamplate envelope peaking at y = 49..51
    let baseR;
    if (y <= 50) {
      const t = (y - 43) / 7;
      baseR = 3.5 + 7.2 * Math.sin(t * Math.PI * 0.5);
    } else {
      const t = (y - 50) / 6;
      baseR = 10.7 - 4.0 * Math.pow(t, 1.15);
    }

    const rMax = Math.ceil(baseR + 2.0);
    for (let dx = -rMax; dx <= rMax; dx++) {
      for (let dz = -rMax; dz <= rMax; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > baseR + 1.8) continue;

        // 8-petal corolla scallop modulation around azimuth
        const ang = Math.atan2(dz, dx);
        const petalWave = Math.cos(ang * 8); // +1 on petal spine, -1 in notch between petals
        const petalScale = (y >= 46 && y <= 53) ? 1.45 : 0.6;
        const localR = baseR + petalWave * petalScale;

        if (d > localR) continue;

        // Keep solid core so shaft-to-guard-to-drill-collar is 100% 6-connected,
        // while hollowing the underside cup slightly only below y = 46 near outer rim
        // Keep corolla cup solidly joined to the lance shaft (zero detached rim voxels)

        const isOuterLip = d > localR - 1.2;
        const isPetalSpine = petalWave > 0.72 && d > 3.5;
        const isNotch = petalWave < -0.55 && d > 4.5;

        let col = PAL.steelMid;
        let mat = MAT_METAL;

        if (isPetalSpine) {
          col = (y === 50 || d > localR - 2.0) ? PAL.goldHighlight : PAL.goldBright;
          mat = MAT_GOLD;
        } else if (isOuterLip) {
          col = (y >= 48 && y <= 51) ? PAL.goldMid : PAL.steelEdge;
          mat = (y >= 48 && y <= 51) ? MAT_GOLD : MAT_METAL;
        } else if (isNotch) {
          col = PAL.steelDark;
          mat = MAT_METAL;
        } else if (d > 4.2 && y <= 52) {
          // Monster goldhorn inner armor scales lining the corolla bowl
          col = (y % 2 === 0) ? PAL.hornMid : PAL.hornDark;
          mat = MAT_HORN;
        }

        g.set(cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // 4 cardinal amber crystal cabochons inlaid on the forward face of the corolla guard (y = 52..54)
  const cardinals = [[7, 0], [-7, 0], [0, 7], [0, -7]];
  for (const [ox, oz] of cardinals) {
    // Gilt bezel framing each crystal
    const bx = ox === 0 ? 1 : 0;
    const bz = oz === 0 ? 1 : 0;
    g.box(cx + ox - bx, 51, cz + oz - bz, cx + ox + bx, 54, cz + oz + bz, PAL.goldBright, MAT_GOLD);
    // Glowing amber crystal center
    g.set(cx + ox, 52, cz + oz, PAL.amberMid, MAT_RUNE);
    g.set(cx + ox, 53, cz + oz, PAL.amberCore, MAT_RUNE);
  }
}

/**
 * 4. Rotary forged-steel collar & triple-helix Goldhorn drill-cone lance tip (y = 57..109).
 */
function buildHelicalDrillCone(g, cx, cz) {
  // 4a. Heavy mechanical collar with 6 forged-steel gear lugs & amber crystal vents (y = 57..60)
  for (let y = 57; y <= 60; y++) {
    const baseR = y === 57 ? 6.6 : (y === 60 ? 6.3 : 6.9);
    const ri = Math.ceil(baseR + 1);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const lug = Math.cos(ang * 6) > 0.45 ? 0.7 : 0;
        const r = baseR + lug;
        if (d > r) continue;

        const isVent = (y === 58 || y === 59) && d > baseR - 0.9 && Math.cos(ang * 6) < -0.5;
        if (isVent) {
          g.set(cx + dx, y, cz + dz, y === 58 ? PAL.amberMid : PAL.amberCore, MAT_RUNE);
        } else if (lug > 0 && d > baseR - 0.5) {
          g.set(cx + dx, y, cz + dz, y === 58 ? PAL.goldHighlight : PAL.goldBright, MAT_GOLD);
        } else {
          g.set(cx + dx, y, cz + dz, d > baseR - 1.2 ? PAL.steelBright : PAL.steelDark, MAT_METAL);
        }
      }
    }
  }

  // 4b. Triple-helix Goldhorn drill-cone tip (y = 61..109)
  const yStart = 61;
  const yTip = 109;
  const span = yTip - yStart;

  for (let y = yStart; y <= yTip; y++) {
    const t = (y - yStart) / span; // 0 at base, 1 at needle apex
    // Graceful ogival-conical taper
    const baseR = Math.max(0.45, 6.4 * Math.pow(1 - t, 0.86));
    const ridgeAmp = (1 - t) * 1.45;
    const ri = Math.ceil(baseR + ridgeAmp + 0.5);

    // Twist phase: 3 helical cutting ridges spiraling ~2.4 turns up the cone
    const twist = (y - yStart) * 0.31;

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d === 0) {
          // Solid central spine guarantees 100% 6-connected tip all the way to y = 109
          const tipCol = t > 0.88 ? PAL.goldHighlight : PAL.hornLight;
          g.set(cx, y, cz, tipCol, t > 0.82 ? MAT_GOLD : MAT_HORN);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        const helix = Math.cos(3 * ang - twist); // +1 on helical cutting ridge, -1 in flute valley
        const localR = baseR + helix * ridgeAmp;
        if (d > localR + 0.15) continue;

        const isSurface = d >= localR - 1.15;
        let col = PAL.hornMid;
        let mat = MAT_HORN;

        if (t > 0.88) {
          // Solid forged gold-steel piercing point
          col = (d < 0.9) ? PAL.goldHighlight : PAL.goldBright;
          mat = MAT_GOLD;
        } else if (helix > 0.38 && isSurface) {
          // Raised gilt-bronze & forged-steel helical drill ridge
          if (helix > 0.78) {
            col = (y % 3 === 0) ? PAL.goldHighlight : PAL.goldBright;
          } else {
            col = (helix > 0.55) ? PAL.goldMid : PAL.copperTrim;
          }
          mat = MAT_GOLD;
        } else if (helix < -0.68 && isSurface && y >= 63 && y <= 97) {
          // Glowing amber crystal core seam nestled in the deep helical flute root
          col = (helix < -0.88) ? PAL.amberCore : ((y % 2 === 0) ? PAL.amberMid : PAL.amberDeep);
          mat = MAT_RUNE;
        } else if (helix < -0.25 && isSurface) {
          // Dark forged-steel flute bevel flanking the amber crystal seam
          col = (helix < -0.48) ? PAL.steelDark : PAL.steelMid;
          mat = MAT_METAL;
        } else {
          // Striated monster goldhorn body
          const band = Math.floor((y + helix * 2) / 3) % 3;
          col = band === 0 ? PAL.hornLight : (band === 1 ? PAL.hornMid : PAL.hornDark);
          mat = MAT_HORN;
        }

        g.set(cx + dx, y, cz + dz, col, mat);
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
  const cx = Math.floor(DIM_X / 2);
  const cz = Math.floor(DIM_Z / 2);

  buildTailCounterweight(g, cx, cz);
  buildShaftAndGrip(g, cx, cz);
  buildCorollaVamplate(g, cx, cz);
  buildHelicalDrillCone(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
