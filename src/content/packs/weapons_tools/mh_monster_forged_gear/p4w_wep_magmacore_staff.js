/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_magmacore_staff.js
 * Pack: pack_c6_mh_monster_forged_gear
 * Magmacore Staff (熔核法杖):
 * - Portable two-handed monster-forged magic staff at VS = 1/64 m/voxel (~1.64 m length,
 *   zero display stand/pedestal, single 6-connected solid structure grounded cleanly at gy = 0).
 * - Sculpted four-clawed basalt & obsidian talon cradle physically clutching a faceted
 *   incandescent magma crystal core (emissive_rune with molten white-gold to crimson
 *   thermal gradient), red-copper binding hoops and claw clasps (brass),
 *   charred-rock-textured staff shaft (stone) with ember fissures, heatproof leather grip wrap (fur),
 *   and a forged red-iron tail spike (forged_metal).
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_magmacore_staff';

const VS = 1 / 64;
const DIM_X = 32;
const DIM_Y = 108;
const DIM_Z = 32;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'staff', 'magic', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3282, 1.6406, 0.3282]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3282, 1.6406, 0.3282]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '熔核法杖',
  category: 'weapon_portable',
  subCategory: 'two_handed_staff',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_BASALT = paint('ashlar', 0x3b3533);
const P_COPPER = paint('metal', 0xc76934);
const P_IRON = paint('metal', 0x5c4745);
const P_LEATHER = paint('fur', 0x4a2318);

const PAL = Object.freeze({
  // Basalt & obsidian claws and charred-rock shaft
  obsidianDeep: 0x1b191c,
  obsidianEdge: 0x463e4a,
  basaltDark: 0x292524,
  basaltMid: P_BASALT(4, 4, 4),
  basaltLight: 0x544c49,
  basaltAsh: 0x6b605c,

  // Red-copper hoops, collar & claw clasps (brass)
  copperHighlight: 0xf0a362,
  copperBright: P_COPPER(2, 6, 2),
  copperMid: 0xb85a28,
  copperDark: 0x853c18,

  // Forged red-iron tail spike & crucible ribs (forged_metal)
  redIronDark: 0x453533,
  redIronMid: P_IRON(2, 6, 2),
  redIronLight: 0x876e6a,

  // Heatproof wyvern-hide leather wrap & ash-gold lacing (fur)
  leatherMain: P_LEATHER(2, 6, 2),
  leatherDark: 0x2e150e,
  leatherLace: 0xb58c56,

  // Incandescent magma crystal core & ember veins (emissive_rune)
  magmaCrimson: 0xc92a14,
  magmaOrange: 0xf26419,
  magmaGold: 0xffa424,
  magmaWhiteHot: 0xfff0a8,
});

const MAT_STONE = 'stone';
const MAT_LEATHER = 'fur';
const MAT_COPPER = 'brass';
const MAT_IRON = 'forged_metal';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Forged red-iron tail spike grounded cleanly at y = 0 (y = 0..10).
 */
function buildTailSpike(g, cx, cz) {
  for (let y = 0; y <= 10; y++) {
    let r;
    if (y <= 2) {
      r = 1.4 + y * 0.45;
    } else if (y <= 7) {
      r = 2.3 + (y - 2) * 0.22;
    } else {
      r = 3.4 - (y - 7) * 0.35;
    }
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        if (Math.abs(dx) + Math.abs(dz) > r * 1.38) continue;

        const isCopperFin = (dx === 0 || dz === 0) && d >= r - 0.9 && y >= 4 && y <= 8;
        const isRing = y === 9 || y === 10;
        let col = PAL.redIronMid;
        if (isCopperFin || y === 10) {
          col = PAL.copperBright;
        } else if (isRing) {
          col = PAL.copperDark;
        } else if (d > r - 0.8) {
          col = PAL.redIronLight;
        } else {
          col = PAL.redIronDark;
        }
        g.set(cx + dx, y, cz + dz, col, (isCopperFin || y === 10 || isRing) ? MAT_COPPER : MAT_IRON);
      }
    }
  }
}

/**
 * 2. Charred-rock-textured long staff shaft, heatproof leather grip & red-copper hoops (y = 11..73).
 */
function buildShaftAndGrip(g, cx, cz) {
  for (let y = 11; y <= 73; y++) {
    const isGrip = y >= 32 && y <= 50;
    const isCopperHoop =
      y === 19 || y === 20 ||
      y === 30 || y === 31 ||
      y === 51 || y === 52 ||
      y === 62 || y === 63;

    const r = isCopperHoop ? 2.85 : (isGrip ? 2.45 : 2.15 + (y > 64 ? (y - 64) * 0.08 : 0));
    const ri = Math.ceil(r);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isCopperHoop) {
          const isHighlight = (y % 2 === 0) && (Math.abs(dx) === 0 || Math.abs(dz) === 0);
          const col = isHighlight ? PAL.copperHighlight : ((dx + dz + y) % 2 === 0 ? PAL.copperBright : PAL.copperMid);
          g.set(x, y, z, col, MAT_COPPER);
          continue;
        }

        if (isGrip) {
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          let col = spiral === 0 ? PAL.leatherDark : PAL.leatherMain;
          if (d >= r - 0.7 && spiral === 2) {
            col = PAL.leatherLace;
          }
          g.set(x, y, z, col, MAT_LEATHER);
          continue;
        }

        // Charred volcanic rock-grain staff body with glowing upper ember cracks
        const fissurePhase = ((y + dx * 3 - dz * 2) % 9 + 9) % 9;
        if (y >= 56 && d >= r - 0.75 && fissurePhase === 0 && (dx === 0 || dz === 0)) {
          g.set(x, y, z, y > 66 ? PAL.magmaGold : PAL.magmaOrange, MAT_RUNE);
        } else {
          const ridge = ((y * 2 + dx * 5 + dz * 3) % 7 + 7) % 7;
          const col = ridge === 0
            ? PAL.obsidianDeep
            : (ridge === 3 ? PAL.basaltLight : (ridge === 5 ? PAL.basaltAsh : PAL.basaltMid));
          g.set(x, y, z, col, MAT_STONE);
        }
      }
    }
  }
}

/**
 * 3. Flared volcanic crucible crown & solid core pedestal (y = 74..83) anchoring
 *    both the four basalt claws and the glowing Magmacore crystal.
 */
function buildCrucibleCrown(g, cx, cz) {
  for (let y = 74; y <= 82; y++) {
    const t = (y - 74) / 8;
    const baseR = y <= 79 ? (3.0 + t * 3.6) : (5.4 - (y - 79) * 0.75);
    const ri = Math.ceil(baseR + 0.5);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > baseR + 0.15) continue;
        if (Math.abs(dx) + Math.abs(dz) > baseR * 1.38) continue;

        const isCardinal = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        const isVent = (y === 77 || y === 78) && d > baseR - 1.0 && !isCardinal;

        if (isVent) {
          g.set(cx + dx, y, cz + dz, y === 77 ? PAL.magmaOrange : PAL.magmaGold, MAT_RUNE);
        } else if (y === 76 || y === 79) {
          // Red-copper crucible hoops
          g.set(cx + dx, y, cz + dz, (dx + dz) % 2 === 0 ? PAL.copperHighlight : PAL.copperBright, MAT_COPPER);
        } else if (isCardinal && d > baseR - 1.3) {
          g.set(cx + dx, y, cz + dz, PAL.redIronLight, MAT_IRON);
        } else {
          g.set(cx + dx, y, cz + dz, d > baseR - 1.2 ? PAL.basaltDark : PAL.obsidianDeep, MAT_STONE);
        }
      }
    }
  }

  // Solid incandescent magma-rock stem rising directly into the crystal core base (y = 82..84)
  g.box(cx - 1, 82, cz - 1, cx + 1, 84, cz + 1, PAL.magmaCrimson, MAT_RUNE);
  g.set(cx, 83, cz, PAL.magmaOrange, MAT_RUNE);
}

/**
 * 4. Faceted incandescent Magma Crystal Core (y = 83..98) physically seated on the
 *    crucible stem and gripped at its equator by all 4 basalt-obsidian claws.
 */
function buildMagmaCoreCrystal(g, cx, cz) {
  const yCenter = 90;
  for (let y = 83; y <= 98; y++) {
    const dy = (y - yCenter) / 8.0; // -0.875 .. +1.0
    const r = Math.max(0.5, 4.9 * (1 - Math.abs(dy) * 0.86));
    const ri = Math.ceil(r);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        // Sharp octahedral crystal cross-section (L1 diamond + softened corners)
        const l1 = Math.abs(dx) + Math.abs(dz);
        const l2 = Math.hypot(dx, dz);
        if (l1 > r * 1.28 || l2 > r + 0.15) continue;

        const isSlagCrust = (y <= 85 || y === 94) && l2 >= r - 0.85 && (dx + dz) % 2 === 0;
        if (isSlagCrust) {
          g.set(cx + dx, y, cz + dz, PAL.obsidianDeep, MAT_STONE);
          continue;
        }

        // Thermal glow gradient: white-hot center -> solar gold -> molten orange -> crimson facets
        const heat = 1 - Math.hypot(dx * 0.85, (y - yCenter) * 0.65, dz * 0.85) / 5.4;
        let col;
        if (heat > 0.52) col = PAL.magmaWhiteHot;
        else if (heat > 0.28) col = PAL.magmaGold;
        else if (heat > 0.08) col = PAL.magmaOrange;
        else col = PAL.magmaCrimson;

        g.set(cx + dx, y, cz + dz, col, MAT_RUNE);
      }
    }
  }
}

/**
 * 5. Four sculpted basalt & obsidian talon claws (+X, -X, +Z, -Z) rooted in the
 *    crucible crown (y = 77) and arching gracefully over the Magmacore crystal to y = 104.
 */
function buildFourObsidianClaws(g, cx, cz) {
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const [ux, uz] of dirs) {
    // Orthogonal tangent axis for claw thickness
    const tx = uz;
    const tz = ux;

    let prevR = 4;
    for (let y = 77; y <= 104; y++) {
      const t = (y - 77) / 27; // 0 at crucible root, 1 at sharp upper talon tip
      // Sweeping outward arc peaking at r = 8.8 around t = 0.44 (y = 89), then curving inward to r = 4.2
      const rCenter = Math.round(4.2 + 4.8 * Math.sin(t * Math.PI * 0.92));

      // Bridge radial steps orthogonally so every claw stays 100% 6-connected
      const rMin = Math.min(rCenter, prevR);
      const rMax = Math.max(rCenter, prevR);
      prevR = rCenter;

      // Claw width & radial thickness taper cleanly toward the talon tip
      const halfThick = t < 0.72 ? 1 : 0;
      const radialDepth = t < 0.78 ? 2 : 1;
      const isCopperClasp = y === 85 || y === 86;

      for (let rStep = rMin; rStep <= rMax; rStep++) {
        for (let dr = 0; dr < radialDepth; dr++) {
          const rad = rStep + dr;
          for (let dt = -halfThick; dt <= halfThick; dt++) {
            const x = cx + ux * rad + tx * dt;
            const z = cz + uz * rad + tz * dt;

            if (isCopperClasp) {
              const col = (dt === 0 && dr === 1) ? PAL.copperHighlight : PAL.copperBright;
              g.set(x, y, z, col, MAT_COPPER);
              continue;
            }

            // Inner claw face (dr === 0) carries a glowing ember channel on lower-mid curve
            if (dr === 0 && dt === 0 && y >= 81 && y <= 96 && y % 2 === 0) {
              g.set(x, y, z, y >= 88 && y <= 92 ? PAL.magmaGold : PAL.magmaOrange, MAT_RUNE);
            } else if (t > 0.76 || (dr === 0 && Math.abs(dt) === halfThick)) {
              // Razor-sharp obsidian inner bevel & talon tip
              g.set(x, y, z, t > 0.88 ? PAL.obsidianEdge : PAL.obsidianDeep, MAT_STONE);
            } else {
              // Layered volcanic basalt outer armor
              const col = dr === 1
                ? ((y % 3 === 0) ? PAL.basaltLight : PAL.basaltMid)
                : PAL.basaltDark;
              g.set(x, y, z, col, MAT_STONE);
            }
          }
        }
      }

      // Inward gripping prong at crystal equator (y = 89..91) physically locking onto Magmacore
      if (y >= 89 && y <= 91) {
        for (let rBridge = 4; rBridge <= rCenter; rBridge++) {
          const x = cx + ux * rBridge;
          const z = cz + uz * rBridge;
          const col = y === 90 ? PAL.copperBright : PAL.obsidianDeep;
          g.set(x, y, z, col, y === 90 ? MAT_COPPER : MAT_STONE);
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
  const cx = Math.floor(DIM_X / 2);
  const cz = Math.floor(DIM_Z / 2);

  buildTailSpike(g, cx, cz);
  buildShaftAndGrip(g, cx, cz);
  buildCrucibleCrown(g, cx, cz);
  buildMagmaCoreCrystal(g, cx, cz);
  buildFourObsidianClaws(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
