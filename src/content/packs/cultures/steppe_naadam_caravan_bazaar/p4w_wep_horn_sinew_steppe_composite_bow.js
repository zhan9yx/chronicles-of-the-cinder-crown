/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/p4w_wep_horn_sinew_steppe_composite_bow.js
 * Pack: pack_c4_culture_steppe_naadam_caravan_bazaar
 * Steppe horn-and-sinew double-recurve composite bow (草原筋角反曲复合弓):
 * - Portable 1.325 m upright braced recurve bow at VS = 1/80 m/voxel (zero base/stand).
 * - Classic S-curve double-recurve profile: set-back stitched leather grip with carved
 *   bone arrow pass/shelf, laminated working limbs (dark ibex-horn belly, warm birchwood
 *   core, ivory sinew backing wrapped in russet birchbark with crimson/turquoise steppe
 *   lacquer bands), hammered bronze bolsters and limb-siyah ferrule collars (metallic_forged),
 *   carved bone siyah tips with string bridges and nock grooves, and a taut braided
 *   bowstring with Flemish loops and crimson-gold center serving.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_sk_wep_horn_sinew_steppe_composite_bow';

const VS = 1 / 80;
const DIM_X = 28;
const DIM_Y = 110;
const DIM_Z = 48;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'bow', 'ranged', 'steppe', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.1, 1.325, 0.3376]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.1, 1.325, 0.3376]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '草原筋角反曲复合弓',
  category: 'weapon_portable',
  subCategory: 'recurve_composite_bow',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() samplers immediately into integer hex constants (no function objects stored).
const P_HORN = paint('ashlar', 0x2a221d);
const P_WOOD = paint('timber', 0x8c5c32);
const P_BARK = paint('timber', 0xb6723a);
const P_SINEW = paint('plaster', 0xd8c6a2);
const P_BONE = paint('plaster', 0xe6dcc4);
const P_BRONZE = paint('metal', 0xc99642);
const P_LEATHER = paint('fur', 0x5c2e1e);

const PAL = Object.freeze({
  // Horn belly lamination (dark ibex / water-buffalo horn)
  hornDeep: P_HORN(2, 2, 2),
  hornMid: 0x3b3028,
  hornRidge: 0x4f4034,

  // Birchwood / maple core
  woodCore: P_WOOD(4, 10, 4),
  woodEdge: 0x734724,

  // Sinew backing & cordage
  sinewLight: P_SINEW(3, 3, 3),
  sinewWarm: 0xc5b088,
  sinewBinding: 0xb2986e,

  // Birchbark sheathing & dark lenticel markings
  barkGold: P_BARK(6, 12, 6),
  barkRusset: 0x9b5a28,
  barkLenticel: 0x5e3418,

  // Steppe lacquer accent bands (crimson & turquoise)
  lacquerCrimson: 0x9e2420,
  lacquerCrimsonDark: 0x731816,
  lacquerTurquoise: 0x2d8a8a,

  // Stitched leather grip & arrow strike plate
  leatherMain: P_LEATHER(2, 6, 2),
  leatherDark: 0x3f1e14,
  leatherStitch: 0xd4a45a,
  feltPlate: 0x6b2824,

  // Carved bone / antler siyahs, string bridges & arrow shelf
  boneIvory: P_BONE(5, 5, 5),
  boneShaded: 0xcab998,
  boneGroove: 0x8e7c5f,

  // Forged bronze / copper collars, bolsters & nock studs (metallic_forged)
  bronzeBright: P_BRONZE(1, 5, 1),
  bronzeWarm: 0xb88134,
  bronzePatina: 0x7d5724,
  copperAccent: 0xc26c3b,

  // Bowstring & silk center serving
  stringBraided: 0xe2d8c0,
  stringLoop: 0xc8baa0,
  servingCrimson: 0xa62624,
  servingGold: 0xd8a848,
});

const MAT_METAL = 'brass';
const MAT_HORN = 'scale';
const MAT_WOOD = 'timber';
const MAT_BONE = 'plaster';
const MAT_LEATHER = 'fur';
const MAT_LACQUER = 'glaze';
const MAT_STRING = 'fabric';
const MAT_SILK = 'silk';

/**
 * Compute centerline Z coordinate along the vertical bow height y in [0..105].
 * Symmetric about yMid = 52.5:
 * - Grip (|u| <= 0.14): set back at z = 25.5
 * - Working limbs (0.14 < |u| <= 0.74): sweep forward to peak z = 36.5 at |u| = 0.45,
 *   then curve smoothly back toward z = 24.5 at the siyah knee (|u| = 0.74)
 * - Rigid bone siyahs (0.74 < |u| <= 1.0): sweep rearward to string nock at z = 14.0
 *   (|u| = 0.94) and slight recurve tip to z = 12.5 at |u| = 1.0
 */
function bowProfileZ(y) {
  const yMid = 52.5;
  const halfH = 52.5;
  const u = Math.min(1, Math.abs(y - yMid) / halfH);

  if (u <= 0.14) {
    // Subtle handle swell
    const t = u / 0.14;
    return 25.5 + 0.8 * t * t;
  }
  if (u <= 0.46) {
    // Working limb forward belly sweep
    const t = (u - 0.14) / 0.32;
    const s = Math.sin(t * Math.PI * 0.5);
    return 26.3 + 10.2 * s;
  }
  if (u <= 0.75) {
    // Upper working limb sweep back into siyah knee
    const t = (u - 0.46) / 0.29;
    const s = 0.5 - 0.5 * Math.cos(t * Math.PI);
    return 36.5 - 12.0 * s;
  }
  // Rigid bone siyah sweeping back to string nock and tip
  const t = (u - 0.75) / 0.25;
  return 24.5 - 12.0 * Math.pow(t, 0.92);
}

/**
 * Stamp a solid laminated cross-section at height y along the bow spine.
 */
function buildBowBody(g, cx) {
  const yMax = 105;
  const yMid = 52.5;
  const halfH = 52.5;

  for (let y = 0; y <= yMax; y++) {
    const u = Math.min(1, Math.abs(y - yMid) / halfH);
    const zc = Math.round(bowProfileZ(y));
    const zPrev = y > 0 ? Math.round(bowProfileZ(y - 1)) : zc;
    // Bridge steep Z transitions so no diagonal gaps or detached cells occur
    const zMinStep = Math.min(zc, zPrev);
    const zMaxStep = Math.max(zc, zPrev);

    for (let zRun = zMinStep; zRun <= zMaxStep; zRun++) {
      if (u <= 0.145) {
        // 1. Set-back stitched leather grip (y = 45..60)
        const isBolster = u > 0.12;
        const halfW = isBolster ? 3 : 2;
        const halfD = isBolster ? 3 : 2;
        for (let dx = -halfW; dx <= halfW; dx++) {
          for (let dz = -halfD; dz <= halfD; dz++) {
            // Chamfer corners for an ergonomic oval grip cross-section
            if (Math.abs(dx) === halfW && Math.abs(dz) === halfD) continue;
            const x = cx + dx;
            const z = zRun + dz;
            if (isBolster) {
              const col = (dx + y) % 2 === 0 ? PAL.bronzeBright : PAL.bronzeWarm;
              g.set(x, y, z, col, MAT_METAL);
            } else {
              // Spiral leather wrap & front gold-thread stitching
              const rib = (y + dx) % 3 === 0;
              let col = rib ? PAL.leatherDark : PAL.leatherMain;
              if (dz === halfD && dx === 0 && y % 2 === 0) {
                col = PAL.leatherStitch;
              }
              g.set(x, y, z, col, MAT_LEATHER);
            }
          }
        }
      } else if (u <= 0.74) {
        // 2. Laminated composite working limbs (horn belly + birchwood core + sinew/birchbark back)
        const limbT = (u - 0.145) / (0.74 - 0.145);
        // Taper width from 5 cells near fadeout down to 3 cells near siyah joint
        const halfW = limbT < 0.62 ? 2 : 1;
        // Depth: dz = -2..-1 horn belly, dz = 0 wood core, dz = +1..+2 sinew/birchbark back
        const isFadeCollar = u > 0.705;
        const isMidBand = Math.abs(u - 0.44) < 0.032;
        const isLowerAccent = Math.abs(u - 0.24) < 0.025;
        const isUpperAccent = Math.abs(u - 0.61) < 0.025;

        for (let dx = -halfW; dx <= halfW; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            // Rounded trapezoidal profile: slightly narrower on outer back & inner belly edges
            if (halfW >= 2 && Math.abs(dx) === halfW && Math.abs(dz) === 2) continue;

            const x = cx + dx;
            const z = zRun + dz;

            if (isFadeCollar) {
              // Hammered bronze/copper ferrule collar binding limb to bone siyah
              const isEdge = u > 0.73 || u < 0.713;
              const col = isEdge ? PAL.copperAccent : (y % 2 === 0 ? PAL.bronzeBright : PAL.bronzeWarm);
              g.set(x, y, z, col, MAT_METAL);
              continue;
            }

            if (isMidBand) {
              // Traditional steppe crimson & turquoise lacquered center-limb wrap
              const isCenterLine = Math.abs(u - 0.44) < 0.011;
              const col = isCenterLine
                ? PAL.lacquerTurquoise
                : (Math.abs(dx) === halfW ? PAL.lacquerCrimsonDark : PAL.lacquerCrimson);
              g.set(x, y, z, col, MAT_LACQUER);
              continue;
            }

            if (isLowerAccent || isUpperAccent) {
              // Sinew reinforcement rings flanked by fine bronze trim
              const isTrim = Math.abs(u - (isLowerAccent ? 0.24 : 0.61)) > 0.014;
              g.set(x, y, z, isTrim ? PAL.bronzeWarm : PAL.sinewBinding, isTrim ? MAT_METAL : MAT_STRING);
              continue;
            }

            if (dz <= -1) {
              // Belly face (-Z): dark polished horn strips
              const col = dz === -2
                ? (Math.abs(dx) === 0 ? PAL.hornRidge : PAL.hornDeep)
                : PAL.hornMid;
              g.set(x, y, z, col, MAT_HORN);
            } else if (dz === 0) {
              // Core: warm birchwood laminate
              const col = Math.abs(dx) === halfW ? PAL.woodEdge : PAL.woodCore;
              g.set(x, y, z, col, MAT_WOOD);
            } else if (dz === 1) {
              // Backing inner layer: pale ivory sinew
              g.set(x, y, z, Math.abs(dx) === 0 ? PAL.sinewLight : PAL.sinewWarm, MAT_BONE);
            } else {
              // Outer back (+Z): peeled steppe birchbark wrapping with horizontal lenticels
              const isLenticel = (y % 7 === 0) && (Math.abs(dx) <= 1);
              const col = isLenticel
                ? PAL.barkLenticel
                : ((y >> 1) % 2 === 0 ? PAL.barkGold : PAL.barkRusset);
              g.set(x, y, z, col, MAT_WOOD);
            }
          }
        }
      } else {
        // 3. Carved bone / antler rigid siyah tips (u = 0.74..1.0)
        const sT = (u - 0.74) / 0.26;
        const halfW = sT < 0.45 ? 1 : 1;
        const dFront = sT < 0.6 ? 2 : 1;
        const dBack = sT < 0.75 ? 1 : 1;

        // String nock groove at |u| ~ 0.92..0.95 (y = 3..4 and y = 101..102)
        const isNock = u >= 0.915 && u <= 0.955;

        for (let dx = -halfW; dx <= halfW; dx++) {
          for (let dz = -dBack; dz <= dFront; dz++) {
            // Taper tip gracefully near the very ends (y = 0..1 and 104..105)
            if (sT > 0.88 && Math.abs(dx) === 1 && dz > 0) continue;
            // Carve lateral string-nock notch on the rear edges of the siyah
            if (isNock && Math.abs(dx) === 1 && dz === -dBack) continue;

            const x = cx + dx;
            const z = zRun + dz;
            let col = PAL.boneIvory;
            let mat = MAT_BONE;
            if (isNock) {
              col = PAL.boneGroove;
            } else if (dz === -dBack || Math.abs(dx) === halfW) {
              col = PAL.boneShaded;
            } else if (sT < 0.14 && dz === dFront) {
              // Subtle crimson lacquer inlay at base of bone siyah
              col = PAL.lacquerCrimson;
              mat = MAT_LACQUER;
            }
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  }
}

/**
 * Carve the bone arrow pass / shelf (箭台) & leather strike plate just above the grip,
 * plus forged bronze grip-spine medallions.
 */
function buildArrowShelfAndFittings(g, cx) {
  // Arrow shelf protruding on +X side immediately above the upper leather grip (y = 58..61)
  const zShelf = Math.round(bowProfileZ(59));
  // Carved bone rest bracket
  g.box(cx + 2, 58, zShelf - 2, cx + 4, 59, zShelf + 1, PAL.boneIvory, MAT_BONE);
  g.box(cx + 2, 57, zShelf - 1, cx + 3, 57, zShelf + 1, PAL.boneShaded, MAT_BONE);
  // Felt/leather arrow strike plate resting on shelf
  g.box(cx + 2, 60, zShelf - 1, cx + 3, 61, zShelf + 1, PAL.feltPlate, MAT_LEATHER);
  // Tiny bronze rivet anchoring the arrow shelf
  g.set(cx + 4, 58, zShelf, PAL.bronzeBright, MAT_METAL);
  g.set(cx + 4, 59, zShelf, PAL.bronzeWarm, MAT_METAL);

  // Decorative forged bronze grip-back medallion (center of grip +Z face)
  const zGrip = Math.round(bowProfileZ(52));
  g.box(cx - 1, 51, zGrip + 2, cx + 1, 54, zGrip + 3, PAL.bronzeWarm, MAT_METAL);
  g.set(cx, 52, zGrip + 3, PAL.lacquerTurquoise, MAT_LACQUER);
  g.set(cx, 53, zGrip + 3, PAL.lacquerTurquoise, MAT_LACQUER);
  g.set(cx, 50, zGrip + 2, PAL.bronzeBright, MAT_METAL);
  g.set(cx, 55, zGrip + 2, PAL.bronzeBright, MAT_METAL);
}

/**
 * Build carved bone string bridges (tepelik / 弦垫) at both siyah knees so the braced
 * bowstring rests cleanly against the belly without floating.
 */
function buildStringBridges(g, cx, zString) {
  const bridgeYs = [13, 92];
  for (const by of bridgeYs) {
    const zLimb = Math.round(bowProfileZ(by));
    // Connect continuously from limb belly (-Z) all the way back to zString + 1
    const zStart = Math.min(zString + 1, zLimb - 1);
    const zEnd = Math.max(zString + 1, zLimb);
    for (let z = zStart; z <= zEnd; z++) {
      // Tapered bone bridge block with central groove for the bowstring
      g.box(cx - 1, by - 1, z, cx + 1, by + 1, z, PAL.boneShaded, MAT_BONE);
      g.set(cx, by, z, PAL.boneIvory, MAT_BONE);
    }
    // Raised cheek flanges cradling the string on left & right
    g.box(cx - 1, by - 1, zString, cx - 1, by + 1, zString + 1, PAL.boneIvory, MAT_BONE);
    g.box(cx + 1, by - 1, zString, cx + 1, by + 1, zString + 1, PAL.boneIvory, MAT_BONE);
    // Sinew lashing around the bridge base
    g.box(cx - 1, by - 2, zLimb - 1, cx + 1, by - 2, zLimb + 1, PAL.sinewBinding, MAT_STRING);
    g.box(cx - 1, by + 2, zLimb - 1, cx + 1, by + 2, zLimb + 1, PAL.sinewBinding, MAT_STRING);
  }
}

/**
 * Build the taut braced bowstring with Flemish nock loops and crimson-gold silk center serving.
 */
function buildBowstring(g, cx, zString) {
  const yBotNock = 4;
  const yTopNock = 101;
  const zBotNock = Math.round(bowProfileZ(yBotNock));
  const zTopNock = Math.round(bowProfileZ(yTopNock));

  // Main taut bowstring running straight vertically at (cx, y, zString)
  strand(g, [
    [cx, yBotNock, zBotNock],
    [cx, 13, zString],
    [cx, 92, zString],
    [cx, yTopNock, zTopNock],
  ], PAL.stringBraided, 0, MAT_STRING);

  // Reinforce main vertical string thickness along +Z (2 cells deep) so it stays crisp at LOD1
  for (let y = 13; y <= 92; y++) {
    const isServing = y >= 48 && y <= 57;
    if (isServing) {
      const col = (y === 52 || y === 53) ? PAL.servingGold : PAL.servingCrimson;
      g.set(cx, y, zString, col, MAT_SILK);
      g.set(cx, y, zString + 1, col, MAT_SILK);
      if (y === 53) {
        // Tiny brass nocking-point bead
        g.set(cx - 1, y, zString, PAL.bronzeBright, MAT_METAL);
        g.set(cx + 1, y, zString, PAL.bronzeBright, MAT_METAL);
      }
    } else {
      g.set(cx, y, zString, (y % 4 === 0) ? PAL.stringLoop : PAL.stringBraided, MAT_STRING);
    }
  }

  // Flemish braided string loops wrapping around both bone siyah nocks
  for (const [yn, zn] of [[yBotNock, zBotNock], [yTopNock, zTopNock]]) {
    g.box(cx - 1, yn, zn - 1, cx + 1, yn, zn + 1, PAL.stringLoop, MAT_STRING);
    // Short braided splice tail leading onto the string
    const dir = yn < 50 ? 1 : -1;
    strand(g, [
      [cx, yn, zn - 1],
      [cx, yn + dir * 4, zString],
    ], PAL.stringLoop, 0, MAT_STRING);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = [MAT_WOOD];
  g._matIndexByKey = new Map([[MAT_WOOD, 1]]);
  const cx = Math.floor(DIM_X / 2);
  const zString = 14;

  buildBowBody(g, cx);
  buildArrowShelfAndFittings(g, cx);
  buildStringBridges(g, cx, zString);
  buildBowstring(g, cx, zString);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
