/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_venomcrest_katana.js
 * Pack: pack_c6_mh_monster_forged_gear
 * Venomcrest Salamander Fin Tachi (毒冠蝾螈鳍太刀):
 * - Portable two-handed monster-forged katana/tachi at VS = 1/80 m/voxel (~1.425 m length,
 *   zero display stand/pedestal, single 6-connected solid structure grounded cleanly at gy = 0).
 * - Sculpted ivory venom-fang kashira pommel, plum salamander-hide wrapped tsuka hilt with
 *   diamond ito cord lacing and forged gunmetal collars (metallic_forged), flared salamander
 *   dorsal warning-fin tsuba handguard with webbed fin-rays and glowing magenta-to-lime
 *   venom spines (emissive_rune), forged habaki collar, and a sleek sori-curved obsidian-steel
 *   toxin blade with plum dorsal ridge, magenta venom duct fuller, and acid-lime hamon edge.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_venomcrest_katana';

const VS = 1 / 80;
const DIM_X = 44;
const DIM_Y = 116;
const DIM_Z = 20;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'katana', 'melee', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 1.425, 0.0875]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.35, 1.425, 0.0875]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '毒冠蝾螈鳍太刀',
  category: 'weapon_portable',
  subCategory: 'monster_katana',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_IRON = paint('metal', 0x4b515c);
const P_EDGE = paint('metal', 0xa6b2c2);
const P_SALAMANDER = paint('ashlar', 0x5c2b5e);
const P_BONE = paint('plaster', 0xe0d6be);

const PAL = Object.freeze({
  // Obsidian-steel blade & gunmetal tsuba/fuchi/habaki (metallic_forged)
  steelAbyss: 0x22262e,
  steelDark: 0x353b47,
  steelMid: P_IRON(2, 6, 2),
  steelBright: 0x7a8596,
  steelEdge: P_EDGE(2, 6, 2),
  steelHoned: 0xd2dce8,

  // Forged antique-gold / brass habaki & menuki accents (metallic_forged)
  brassWarm: 0xc4953d,
  brassDark: 0x876222,

  // Venomcrest salamander plum-violet skin, dorsal ridge & fin webbing
  plumAbyss: 0x26122b,
  plumDark: 0x3e1d45,
  plumMid: P_SALAMANDER(4, 4, 4),
  plumBright: 0x7d3a82,
  plumHighlight: 0x9e52a3,

  // Venom-fang ivory bone pommel & diamond rayskin inlay
  boneIvory: P_BONE(3, 3, 3),
  boneShaded: 0xc2b497,

  // Glowing venom duct, dorsal warning-fin glands & acid hamon (emissive_rune)
  venomMagentaDeep: 0xb5247a,
  venomMagentaBright: 0xeb42a8,
  venomLimeMid: 0x6cd93b,
  venomLimeCore: 0xb4ff6e,
});

const MAT_BONE = 'plaster';
const MAT_SCALE = 'scale';
const MAT_SILK = 'silk';
const MAT_METAL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Ivory venom-fang kashira pommel grounded cleanly at y = 0 & plum salamander-skin tsuka (y = 0..27).
 */
function buildPommelAndTsuka(g, cx, cz) {
  // Grounded faceted bone kashira pommel (y = 0..5)
  for (let y = 0; y <= 5; y++) {
    const r = y === 0 ? 1.8 : (y <= 3 ? 2.8 : 2.3);
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r + 0.15) continue;
        const isRing = y === 4 || y === 5;
        const col = isRing
          ? (y === 5 ? PAL.steelBright : PAL.steelDark)
          : ((dx + dz + y) % 2 === 0 ? PAL.boneIvory : PAL.boneShaded);
        g.set(cx + dx, y, cz + dz, col, isRing ? MAT_METAL : MAT_BONE);
      }
    }
  }
  // Curved miniature venom-fang spur on spine side (-X) of kashira
  g.box(cx - 3, 2, cz - 1, cx - 3, 4, cz + 1, PAL.boneIvory, MAT_BONE);
  g.set(cx - 4, 3, cz, PAL.venomMagentaBright, MAT_RUNE);

  // Plum salamander-skin wrapped tsuka hilt with diamond ito lacing (y = 6..26)
  for (let y = 6; y <= 26; y++) {
    const isFuchi = y === 25 || y === 26;
    const halfX = isFuchi ? 3 : 2;
    const halfZ = 2;

    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isFuchi) {
          const isBrass = y === 26 && (dx === 0 || dz === 0);
          const col = isBrass ? PAL.brassWarm : PAL.steelMid;
          g.set(x, y, z, col, isBrass ? MAT_BRASS : MAT_METAL);
          continue;
        }

        // Diamond-pattern ito cord wrap over pale rayskin/bone diamonds on ±Z faces
        const phase = ((y - 6) % 5);
        const isDiamondCenter = Math.abs(dz) === halfZ && dx === 0 && phase === 2;
        const isMenuki = Math.abs(dz) === halfZ && dx === 0 && (y === 13 || y === 19);
        if (isMenuki) {
          g.set(x, y, z, PAL.brassWarm, MAT_BRASS);
        } else if (isDiamondCenter) {
          g.set(x, y, z, PAL.boneIvory, MAT_BONE);
        } else {
          const isCord = phase === 0 || phase === 4 || (Math.abs(dx) === halfX);
          const col = isCord
            ? ((y % 2 === 0) ? PAL.plumDark : PAL.plumAbyss)
            : PAL.plumBright;
          g.set(x, y, z, col, isCord ? MAT_SILK : MAT_SCALE);
        }
      }
    }
  }
}

/**
 * 2. Flared salamander dorsal warning-fin tsuba handguard & forged habaki collar (y = 27..41).
 */
function buildVenomFinTsubaAndHabaki(g, cx, cz) {
  // Oval forged-steel tsuba core plate (y = 27..30)
  for (let y = 27; y <= 30; y++) {
    const ry = Math.abs(y - 28.5) / 2.2;
    const rx = 5.4 * (1 - ry * 0.28);
    const rz = 4.2 * (1 - ry * 0.25);
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const ell = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (ell > 1.0) continue;
        const isRim = ell > 0.68;
        const isBrass = isRim && (dx + dz) % 2 !== 0;
        const col = isRim
          ? (isBrass ? PAL.brassDark : PAL.steelBright)
          : PAL.steelDark;
        g.set(cx + dx, y, cz + dz, col, isBrass ? MAT_BRASS : MAT_METAL);
      }
    }
  }

  // Forward (+X) curved iron guard beak
  strand(g, [[cx + 4, 29, cz], [cx + 8, 30, cz], [cx + 9, 32, cz]], PAL.steelBright, 1, MAT_METAL);
  g.set(cx + 9, 33, cz, PAL.venomLimeMid, MAT_RUNE);

  // 4 sweeping dorsal salamander warning-fin rays fanning out on the spine (-X) side
  const finRays = [
    [[cx - 4, 28, cz], [cx - 9, 27, cz], [cx - 13, 28, cz]],
    [[cx - 4, 29, cz], [cx - 10, 31, cz], [cx - 15, 34, cz]],
    [[cx - 4, 30, cz], [cx - 9, 35, cz], [cx - 13, 39, cz]],
    [[cx - 3, 30, cz], [cx - 7, 37, cz], [cx - 9, 41, cz]],
  ];
  for (const ray of finRays) {
    // Solid plum-chitin ray stem
    strand(g, [ray[0], ray[1]], PAL.plumBright, 1, MAT_SCALE);
    // Glowing magenta-to-lime venom gland tip along outer ray
    strand(g, [ray[1], ray[2]], PAL.venomMagentaBright, 0, MAT_RUNE);
    const tip = ray[2];
    g.set(tip[0], tip[1], tip[2], PAL.venomLimeCore, MAT_RUNE);
    // Reinforce ray root thickness along Z
    g.box(ray[1][0], ray[1][1], cz - 1, ray[1][0], ray[1][1], cz + 1, PAL.venomMagentaDeep, MAT_RUNE);
  }

  // Translucent-look dark-plum fin webbing bridging all 4 dorsal fin rays (100% 6-connected)
  const webArc = [
    [cx - 11, 28, cz],
    [cx - 12, 32, cz],
    [cx - 11, 36, cz],
    [cx - 8, 39, cz],
    [cx - 4, 35, cz],
  ];
  strand(g, webArc, PAL.plumMid, 1, MAT_SCALE);
  strand(g, [[cx - 8, 29, cz], [cx - 9, 33, cz], [cx - 7, 36, cz]], PAL.plumHighlight, 0, MAT_SCALE);

  // Forged antique-brass & dark-steel habaki blade collar right above tsuba (y = 31..34)
  for (let y = 31; y <= 34; y++) {
    for (let dx = -3; dx <= 4; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (dx === 4 && Math.abs(dz) === 2) continue;
        const isAccent = y === 32 && Math.abs(dz) === 2 && dx >= -1 && dx <= 2;
        const col = isAccent ? PAL.brassWarm : (dx === 4 ? PAL.steelBright : PAL.steelDark);
        g.set(cx + dx, y, cz + dz, col, isAccent ? MAT_BRASS : MAT_METAL);
      }
    }
  }
}

/**
 * 3. Sleek sori-curved obsidian-steel toxin tachi blade (y = 35..113) with plum dorsal ridge,
 *    glowing magenta venom duct fuller, and shimmering acid-lime micro-vein hamon edge.
 */
function buildToxinTachiBlade(g, cx, cz) {
  const yStart = 35;
  const yTip = 113;
  const span = yTip - yStart;

  for (let y = yStart; y <= yTip; y++) {
    const t = (y - yStart) / span; // 0 at habaki, 1 at kissaki point
    // Classic tachi sori curve sweeping gracefully toward +X
    const sori = Math.pow(t, 1.75) * 9.5;
    const bx = Math.round(cx + sori);

    // Taper smoothly into a razor kissaki tip above y = 100
    const xSpine = y <= 102 ? -3 : Math.min(2, -3 + Math.round(((y - 102) / 11) * 5));
    const xEdge = y <= 105 ? 4 : Math.max(xSpine, 4 - Math.round(((y - 105) / 8) * 2));
    if (y === yTip) g.set(bx + xSpine - 1, y, cz, PAL.steelHoned, MAT_METAL);

    for (let dx = xSpine; dx <= xEdge; dx++) {
      const distFromEdge = xEdge - dx;
      const distFromSpine = dx - xSpine;

      // Cross-section thickness along Z (shinogi-zukuri diamond bevel)
      let halfZ;
      if (distFromEdge === 0) {
        halfZ = 0; // Razor cutting edge (ha)
      } else if (distFromEdge === 1 || y > 106) {
        halfZ = 1; // Beveled yakiba / hamon face
      } else {
        halfZ = 2; // Thick spine & shinogi ridge
      }

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        const x = bx + dx;
        const z = cz + dz;

        // 1. Plum salamander-ridge dorsal spine (mune)
        if (distFromSpine === 0 && y <= 104) {
          const isNotch = (y % 9 === 0) && dz === 0;
          const col = isNotch ? PAL.plumHighlight : ((y % 3 === 0) ? PAL.plumBright : PAL.plumDark);
          g.set(x, y, z, col, MAT_SCALE);
          continue;
        }

        // 2. Glowing magenta venom duct fuller recessed along spine side (y = 37..101)
        if (distFromSpine === 1 && y >= 37 && y <= 101) {
          if (Math.abs(dz) === 2) continue; // Recessed groove channel!
          const pulse = ((y + dz) % 5 === 0);
          const col = pulse ? PAL.venomMagentaBright : PAL.venomMagentaDeep;
          g.set(x, y, z, col, MAT_RUNE);
          continue;
        }

        // 3. Razor cutting edge (ha) with shimmering acid-lime toxin micro-veins
        if (distFromEdge === 0) {
          const isAcidVein = (y >= 40 && y <= 108) && (y % 6 === 0 || y % 6 === 1);
          if (isAcidVein) {
            g.set(x, y, z, y % 6 === 0 ? PAL.venomLimeCore : PAL.venomLimeMid, MAT_RUNE);
          } else {
            g.set(x, y, z, PAL.steelHoned, MAT_METAL);
          }
          continue;
        }

        // 4. Wavy hamon temper line & acid-green micro-vein ripples on beveled edge face
        if (distFromEdge === 1) {
          const hamonWave = Math.sin(y * 0.55) > 0.35;
          if (hamonWave && Math.abs(dz) === 1 && y >= 42 && y <= 104 && y % 4 === 0) {
            g.set(x, y, z, PAL.venomLimeMid, MAT_RUNE);
          } else {
            const col = hamonWave ? PAL.steelEdge : PAL.steelBright;
            g.set(x, y, z, col, MAT_METAL);
          }
          continue;
        }

        // 5. Obsidian-steel blade flats (ji) with subtle Damascus fold striations
        const fold = ((y * 2 + dx * 3 + dz) % 6 + 6) % 6;
        const col = fold === 0
          ? PAL.steelAbyss
          : (fold === 3 ? PAL.steelBright : (Math.abs(dz) === halfZ ? PAL.steelMid : PAL.steelDark));
        g.set(x, y, z, col, MAT_METAL);
      }
    }

    // Subtle dorsal salamander micro-barbs along upper spine (y = 48, 66, 84)
    if (y === 48 || y === 66 || y === 84) {
      g.box(bx + xSpine - 1, y, cz - 1, bx + xSpine - 1, y + 1, cz + 1, PAL.plumBright, MAT_SCALE);
      g.set(bx + xSpine - 2, y + 1, cz, PAL.venomMagentaBright, MAT_RUNE);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
  const cx = 20;
  const cz = Math.floor(DIM_Z / 2);

  buildPommelAndTsuka(g, cx, cz);
  buildVenomFinTsubaAndHabaki(g, cx, cz);
  buildToxinTachiBlade(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
