/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_silversilk_spider_bow.js
 * Pack: pack_c6_mh_monster_forged_gear
 * Silversilk Spider-Leg Hunting Bow (银丝蛛腿猎弓):
 * - Portable monster-forged hunting bow at VS = 1/80 m/voxel (~1.41 m height,
 *   zero display stand/pedestal, single 6-connected solid structure grounded cleanly at gy = 0).
 * - Sculpted multi-segment silver-grey & dark-violet chitinous spider-leg limbs joined by
 *   forged silver-steel articulated joint rings (forged_metal), cephalothorax riser with
 *   6 glowing blue-violet ocelli (emissive_rune) and openwork silver-steel spiderweb handguard
 *   wings, plum-silk wrapped grip, and a taut silvery-white braided spidersilk bowstring.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhg_wep_silversilk_spider_bow';

const VS = 1 / 80;
const DIM_X = 28;
const DIM_Y = 116;
const DIM_Z = 48;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'bow', 'ranged', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.1, 1.4125, 0.4]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.1, 1.4125, 0.4]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '银丝蛛腿猎弓',
  category: 'weapon_portable',
  subCategory: 'hunting_bow',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_CHITIN = paint('ashlar', 0x3b2c4f);
const P_SILVER = paint('metal', 0xbac5d6);
const P_SILK = paint('silk', 0xdde5f0);

const PAL = Object.freeze({
  // Forged silver-steel articulated joint rings, web spokes & spines (forged_metal)
  silverDark: 0x6b7585,
  silverMid: 0x99a5b8,
  silverBright: P_SILVER(2, 6, 2),
  silverEdge: 0xeff4fc,

  // Dark purple-black & slate-lavender spider chitin
  chitinAbyss: 0x1a1424,
  chitinDark: 0x2e223f,
  chitinMid: P_CHITIN(4, 4, 4),
  chitinLight: 0x6a5487,
  chitinRidge: 0x8b74a8,

  // Plum-silk grip wrap & cross-lacing
  gripPlum: 0x3f243d,
  gripDark: 0x261526,
  gripStitch: 0xd4dce8,

  // Taut silvery-white spidersilk bowstring & violet serving
  silkWhite: P_SILK(3, 3, 3),
  silkSilver: 0xc2cfe0,
  servingViolet: 0x734ea3,

  // Glowing blue-violet spider ocelli & rune accents (emissive_rune)
  eyeAzure: 0x4b9eff,
  eyeViolet: 0x8c6bff,
  eyeCore: 0xd9d4ff,
});

const MAT_CHITIN = 'scale';
const MAT_SILK = 'silk';
const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';

/**
 * Piecewise articulated arachnid-leg profile Z(y) for y in [0..112] (symmetric about yMid = 56).
 * - Grip riser (|u| <= 0.16): recessed at z = 25
 * - Femur limb (0.16 < |u| <= 0.44): angles forward to angular spider-knee crest at z = 36
 * - Tibia limb (0.44 < |u| <= 0.76): sweeps backward to ankle joint at z = 22
 * - Tarsus claw (0.76 < |u| <= 1.0): curves sharply back to string nock (z = 12) and tip (z = 11)
 */
function spiderLimbZ(y) {
  const yMid = 56;
  const halfH = 56;
  const u = Math.min(1, Math.abs(y - yMid) / halfH);

  if (u <= 0.16) {
    const t = u / 0.16;
    return 25.0 + 1.0 * t * t;
  }
  if (u <= 0.44) {
    const t = (u - 0.16) / 0.28;
    return 26.0 + 10.0 * Math.pow(t, 0.85);
  }
  if (u <= 0.76) {
    const t = (u - 0.44) / 0.32;
    return 36.0 - 14.0 * Math.pow(t, 1.08);
  }
  const t = (u - 0.76) / 0.24;
  return 22.0 - 11.0 * Math.pow(t, 0.9);
}

/**
 * 1. Multi-segment articulated spider-leg limbs, silver-steel joint rings & claw tips (y = 0..112).
 */
function buildSpiderLimbs(g, cx) {
  const yMax = 112;
  const yMid = 56;
  const halfH = 56;

  for (let y = 0; y <= yMax; y++) {
    const u = Math.min(1, Math.abs(y - yMid) / halfH);
    const zc = Math.round(spiderLimbZ(y));
    const zPrev = y > 0 ? Math.round(spiderLimbZ(y - 1)) : zc;
    const zMinStep = Math.min(zc, zPrev);
    const zMaxStep = Math.max(zc, zPrev);

    const isGrip = u <= 0.16;
    const isGripBolster = u > 0.14 && u <= 0.18;
    const isKneeJoint = Math.abs(u - 0.44) <= 0.036;
    const isAnkleJoint = Math.abs(u - 0.76) <= 0.034;
    const isMidRing = Math.abs(u - 0.29) <= 0.018 || Math.abs(u - 0.60) <= 0.018;
    const isNock = u >= 0.92 && u <= 0.96;

    for (let zRun = zMinStep; zRun <= zMaxStep; zRun++) {
      if (isGripBolster) {
        for (let dx = -3; dx <= 3; dx++) {
          for (let dz = -3; dz <= 3; dz++) {
            if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
            const col = (dx + y) % 2 === 0 ? PAL.silverEdge : PAL.silverBright;
            g.set(cx + dx, y, zRun + dz, col, MAT_METAL);
          }
        }
        continue;
      }

      if (isGrip) {
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
            const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
            let col = spiral === 0 ? PAL.gripDark : PAL.gripPlum;
            if ((Math.abs(dx) === 2 || Math.abs(dz) === 2) && spiral === 2) {
              col = PAL.gripStitch;
            }
            g.set(cx + dx, y, zRun + dz, col, MAT_SILK);
          }
        }
        continue;
      }

      if (isKneeJoint || isAnkleJoint) {
        // Articulated forged silver-steel arachnid joint ring with chitin knuckle & glowing ocellus
        const halfW = isKneeJoint ? 3 : 2;
        const halfD = isKneeJoint ? 3 : 2;
        for (let dx = -halfW; dx <= halfW; dx++) {
          for (let dz = -halfD; dz <= halfD; dz++) {
            if (Math.abs(dx) === halfW && Math.abs(dz) === halfD) continue;
            const isEye = (Math.abs(dx) === halfW && dz === 0 && Math.abs(u - (isKneeJoint ? 0.44 : 0.76)) < 0.012);
            if (isEye) {
              g.set(cx + dx, y, zRun + dz, isKneeJoint ? PAL.eyeViolet : PAL.eyeAzure, MAT_RUNE);
            } else {
              const col = (dz === halfD || Math.abs(dx) === halfW)
                ? ((y % 2 === 0) ? PAL.silverEdge : PAL.silverBright)
                : PAL.silverDark;
              g.set(cx + dx, y, zRun + dz, col, MAT_METAL);
            }
          }
        }
        continue;
      }

      // Chitinous segmented spider-leg cross-section (tapers from femur -> tibia -> tarsus claw)
      const halfW = u < 0.50 ? 2 : 1;
      const halfD = u < 0.76 ? 2 : 1;

      for (let dx = -halfW; dx <= halfW; dx++) {
        for (let dz = -halfD; dz <= halfD; dz++) {
          if (halfW >= 2 && Math.abs(dx) === halfW && Math.abs(dz) === halfD) continue;
          // Taper claw tip cleanly near y = 0..2 and 110..112
          if (u > 0.96 && (Math.abs(dx) === 1 || dz > 0)) continue;
          // Carve lateral string-nock notch on the rear edges of the tarsus claw
          if (isNock && Math.abs(dx) === 1 && dz === -halfD) continue;

          const x = cx + dx;
          const z = zRun + dz;

          if (isMidRing) {
            const col = (dz === halfD) ? PAL.silverEdge : PAL.silverMid;
            g.set(x, y, z, col, MAT_METAL);
            continue;
          }

          if (dz === halfD && dx === 0) {
            // Gleaming silver-steel dorsal ridge spine along outer spider leg
            g.set(x, y, z, (y % 3 === 0) ? PAL.silverEdge : PAL.silverBright, MAT_METAL);
          } else if (dz === -halfD && dx === 0 && u < 0.76) {
            // Pale silver-lavender chitin belly keel
            g.set(x, y, z, PAL.chitinRidge, MAT_CHITIN);
          } else {
            // Segmented dark-violet chitin plates
            const seg = ((y >> 2) + Math.abs(dx)) % 3;
            let col = seg === 0 ? PAL.chitinMid : (seg === 1 ? PAL.chitinDark : PAL.chitinLight);
            if ((y % 6 === 0) && Math.abs(dx) === halfW) col = PAL.chitinAbyss;
            g.set(x, y, z, col, MAT_CHITIN);
          }
        }
      }
    }

    // Protruding chitin/silver dorsal spurs at both spider knees (y = 31..33 and 79..81)
    if (y === 32 || y === 80) {
      const zSpur = zc + 3;
      g.box(cx - 1, y - 1, zSpur, cx + 1, y + 1, zSpur + 1, PAL.chitinAbyss, MAT_CHITIN);
      g.set(cx, y, zSpur + 2, PAL.silverEdge, MAT_METAL);
      g.set(cx, y, zSpur + 1, PAL.silverBright, MAT_METAL);
    }
  }
}

/**
 * 2. Cephalothorax guard boss with 6 glowing blue-violet spider eyes (emissive_rune)
 *    and openwork silver-steel spiderweb handguard wings (+Z front of riser).
 */
function buildCephalothoraxAndWebWings(g, cx) {
  // Sculpted dark-violet spider cephalothorax boss on forward face of grip (y = 49..63, z = 27..31)
  for (let y = 49; y <= 63; y++) {
    const dy = Math.abs(y - 56) / 7.2;
    const halfX = Math.round(3.4 * Math.sqrt(Math.max(0, 1 - dy * dy)));
    const zDepth = Math.round(3.2 * Math.sqrt(Math.max(0, 1 - dy * dy)));
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = 0; dz <= zDepth; dz++) {
        if (Math.abs(dx) === halfX && dz === zDepth && halfX >= 2) continue;
        const x = cx + dx;
        const z = 27 + dz;
        const isTrim = (Math.abs(dx) === halfX || dz === zDepth) && (y % 3 === 0);
        const col = isTrim
          ? PAL.silverMid
          : (dz === zDepth ? PAL.chitinLight : (dx === 0 ? PAL.chitinRidge : PAL.chitinDark));
        g.set(x, y, z, col, isTrim ? MAT_METAL : MAT_CHITIN);
      }
    }
  }

  // 6 glowing blue-violet spider ocelli (eyes) inlaid on the cephalothorax front & cheeks
  // 2 large central eyes
  g.box(cx - 1, 55, 30, cx - 1, 57, 30, PAL.eyeViolet, MAT_RUNE);
  g.box(cx + 1, 55, 30, cx + 1, 57, 30, PAL.eyeViolet, MAT_RUNE);
  g.set(cx - 1, 56, 30, PAL.eyeCore, MAT_RUNE);
  g.set(cx + 1, 56, 30, PAL.eyeCore, MAT_RUNE);
  // 4 smaller lateral azure eyes
  g.set(cx - 3, 54, 29, PAL.eyeAzure, MAT_RUNE);
  g.set(cx + 3, 54, 29, PAL.eyeAzure, MAT_RUNE);
  g.set(cx - 3, 58, 29, PAL.eyeAzure, MAT_RUNE);
  g.set(cx + 3, 58, 29, PAL.eyeAzure, MAT_RUNE);

  // Openwork silver-steel spiderweb handguard wings (upper y = 57..74, lower y = 38..55)
  // Built as twin flared wing-frames (cx - 3 and cx + 3) with radial spokes + concentric web rings!
  for (const side of [-1, 1]) {
    const xWing = cx + side * 3;
    const xInner = cx + side * 2;

    // Anchor struts connecting wing frame solidly to riser & femur limbs
    strand(g, [[xInner, 56, 27], [xWing, 56, 31], [xWing, 62, 36], [xWing, 70, 36], [xInner, 72, 32]], PAL.silverBright, 0, MAT_METAL);
    strand(g, [[xInner, 56, 27], [xWing, 56, 31], [xWing, 50, 36], [xWing, 42, 36], [xInner, 40, 32]], PAL.silverBright, 0, MAT_METAL);

    // Radial spiderweb spokes fanning out from cephalothorax hub into the wing rim
    strand(g, [[xInner, 60, 28], [xWing, 66, 36]], PAL.silverMid, 0, MAT_METAL);
    strand(g, [[xInner, 65, 29], [xWing, 70, 36]], PAL.silverMid, 0, MAT_METAL);
    strand(g, [[xInner, 52, 28], [xWing, 46, 36]], PAL.silverMid, 0, MAT_METAL);
    strand(g, [[xInner, 47, 29], [xWing, 42, 36]], PAL.silverMid, 0, MAT_METAL);

    // Concentric silvery-white spidersilk web cross-strands (leaving true openwork voids!)
    strand(g, [[xWing, 60, 32], [xWing, 65, 32], [xWing, 69, 33]], PAL.silkWhite, 0, MAT_SILK);
    strand(g, [[xWing, 52, 32], [xWing, 47, 32], [xWing, 43, 33]], PAL.silkWhite, 0, MAT_SILK);

    // Outer silver-steel wing tips accented with tiny glowing blue-violet beads
    g.set(xWing, 70, 37, PAL.silverEdge, MAT_METAL);
    g.set(xWing, 42, 37, PAL.silverEdge, MAT_METAL);
    g.set(xWing, 62, 36, PAL.eyeAzure, MAT_RUNE);
    g.set(xWing, 50, 36, PAL.eyeAzure, MAT_RUNE);
  }

  // Carved silver-steel arrow pass rest jutting cleanly on +X just above grip (y = 63..65)
  g.box(cx + 2, 63, 24, cx + 4, 64, 27, PAL.silverBright, MAT_METAL);
  g.set(cx + 4, 64, 26, PAL.eyeCore, MAT_RUNE);
}

/**
 * 3. Taut silvery-white braided spidersilk bowstring with claw-nock loops & violet serving.
 */
function buildSilversilkString(g, cx, zString) {
  const yBotNock = 4;
  const yTopNock = 108;
  const zBotNock = Math.round(spiderLimbZ(yBotNock));
  const zTopNock = Math.round(spiderLimbZ(yTopNock));

  // Main taut bowstring anchored to both tarsus claw nocks
  strand(g, [
    [cx, yBotNock, zBotNock],
    [cx, 13, zString],
    [cx, 99, zString],
    [cx, yTopNock, zTopNock],
  ], PAL.silkWhite, 0, MAT_SILK);

  // Reinforce central vertical string & violet-silver serving around nocking point (y = 52..60)
  for (let y = 13; y <= 99; y++) {
    const isServing = y >= 52 && y <= 60;
    if (isServing) {
      const col = (y === 56) ? PAL.eyeCore : ((y % 2 === 0) ? PAL.servingViolet : PAL.silkSilver);
      const mat = (y === 56) ? MAT_RUNE : MAT_SILK;
      g.set(cx, y, zString, col, mat);
      g.set(cx, y, zString + 1, col, mat);
      if (y === 56) {
        g.set(cx - 1, y, zString, PAL.silverEdge, MAT_METAL);
        g.set(cx + 1, y, zString, PAL.silverEdge, MAT_METAL);
      }
    } else {
      g.set(cx, y, zString, (y % 4 === 0) ? PAL.silkSilver : PAL.silkWhite, MAT_SILK);
    }
  }

  // Braided spidersilk nock loops wrapping both claw nocks + ankle string-catch bridges
  for (const [yn, zn] of [[yBotNock, zBotNock], [yTopNock, zTopNock]]) {
    g.box(cx - 1, yn, zn - 1, cx + 1, yn, zn + 1, PAL.silkSilver, MAT_SILK);
    const dir = yn < 56 ? 1 : -1;
    strand(g, [
      [cx, yn, zn - 1],
      [cx, yn + dir * 4, zString],
    ], PAL.silkSilver, 0, MAT_SILK);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  const cx = Math.floor(DIM_X / 2);
  const zString = 12;

  buildSpiderLimbs(g, cx);
  buildCephalothoraxAndWebWings(g, cx);
  buildSilversilkString(g, cx, zString);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
