/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_darkmagnet_armorrhino.js
 * Pack: pack_c7_mh_apex_monsters_and_gear
 * Darkmagnet Horn Heavy Arbalest (磁角重弩炮):
 * - Portable two-handed apex monster-forged electromagnetic heavy arbalest at VS = 1/64 m/voxel
 *   (~0.97 m length x 0.72 m prod span, zero display stand/pedestal, single 6-connected solid
 *   structure grounded cleanly at gy = 0 on its stock butt, pistol grip, and folding iron bipod).
 * - Twin parallel Darkmagnet Armored Rhino iron horns forming forward electromagnetic accelerator
 *   rails ringed with glowing indigo-violet induction coils (emissive_rune) and copper busbars
 *   (metallic_forged), swept-back armored prod bow arms with braided steel bowstring, loaded
 *   armor-piercing steel quarrel bolt crackling with cyan rail-charge arcs, heavy magnetite
 *   receiver with rotary cocking winch, and carved walnut-ironwood shoulder stock.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_gear_darkmagnet_armorrhino';

const VS = 1 / 64;
const DIM_X = 52;
const DIM_Y = 24;
const DIM_Z = 68;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'crossbow', 'arbalest', 'ranged', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7344, 0.3125, 0.9688]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7344, 0.3125, 0.9688]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '磁角重弩炮',
  category: 'weapon_portable',
  subCategory: 'heavy_arbalest',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_IRON = paint('metal', 0x4b515e);
const P_COPPER = paint('metal', 0xc27834);
const P_HORN = paint('ashlar', 0x343640);
const P_WOOD = paint('timber', 0x6b3d1e);

const PAL = Object.freeze({
  // Magnetite iron & forged steel (metallic_forged)
  ironAbyss: 0x1d1f26,
  ironDark: 0x313540,
  ironMid: P_IRON(2, 6, 2),
  ironBright: 0x737c8f,
  steelEdge: 0xaab4c7,

  // Copper-bronze inductor busbars & winch fittings (metallic_forged)
  copperDark: 0x874e1d,
  copperMid: P_COPPER(2, 6, 2),
  copperBright: 0xe6a75c,

  // Darkmagnet rhino horn & carapace armor plates (matte_voxel)
  hornAbyss: 0x24252e,
  hornMid: P_HORN(4, 4, 4),
  hornLight: 0x585b6b,

  // Walnut ironwood shoulder stock & leather pistol grip (matte_voxel)
  woodDark: 0x4a2812,
  woodMid: P_WOOD(4, 10, 4),
  woodLight: 0x8c552c,
  leatherGrip: 0x361c14,

  // Indigo-violet electromagnetic induction coils (emissive_rune)
  magDeep: 0x4f46e5,
  magMid: 0x818cf8,
  magBright: 0xc4b5fd,

  // Electric-cyan rail charge & accelerator arc (emissive_rune)
  arcDeep: 0x0284c7,
  arcMid: 0x38bdf8,
  arcCore: 0xbae6fd,
});

const MAT_MATTE = 'matte_voxel';
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Carved walnut-ironwood shoulder stock, forged buttplate & pistol grip (z = 2..20).
 */
function buildStockAndGrip(g, cx) {
  // Forged-iron buttplate resting flat at y = 0..9 (z = 2..3)
  g.box(cx - 2, 0, 2, cx + 2, 9, 3, PAL.ironDark, MAT_METAL);
  g.box(cx - 1, 1, 2, cx + 1, 8, 2, PAL.ironBright, MAT_METAL);
  g.box(cx - 2, 0, 2, cx + 2, 0, 3, PAL.copperDark, MAT_METAL);

  // Tapered ergonomic walnut shoulder stock rising smoothly into the receiver (z = 4..18)
  for (let z = 4; z <= 18; z++) {
    const t = (z - 4) / 14;
    const yBot = z <= 11 ? Math.round(t * 7.0) : 7;
    const yTop = z <= 11 ? Math.round(9 + t * 4.5) : 13;
    const halfX = z <= 8 ? 2 : 2;
    for (let y = yBot; y <= yTop; y++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        if (Math.abs(dx) === halfX && (y === yBot || y === yTop)) continue;
        const grain = ((z * 3 + y * 5 + dx) % 5 + 5) % 5;
        const col = grain === 0 ? PAL.woodDark : (grain === 3 ? PAL.woodLight : PAL.woodMid);
        g.set(cx + dx, y, z, col, MAT_MATTE);
      }
    }
  }

  // Leather-wrapped pistol grip extending down to y = 0 (z = 11..15, y = 0..7)
  for (let y = 0; y <= 7; y++) {
    const zCenter = 12 + Math.round((y / 7) * 2.2);
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const isBase = y === 0;
        const col = isBase
          ? PAL.ironMid
          : ((y + dz) % 2 === 0 ? PAL.leatherGrip : PAL.woodDark);
        g.set(cx + dx, y, zCenter + dz, col, isBase ? MAT_METAL : MAT_MATTE);
      }
    }
  }

  // Forged-copper trigger guard loop & curved iron trigger (z = 15..20, y = 3..7)
  strand(g, [
    [cx, 3, 15],
    [cx, 3, 19],
    [cx, 7, 20],
  ], PAL.copperMid, 0, MAT_METAL);
  g.box(cx, 5, 16, cx, 7, 17, PAL.steelEdge, MAT_METAL);
}

/**
 * 2. Armored magnetite receiver, rotary cocking winch, and integrated folding bipod (z = 17..38).
 */
function buildReceiverAndBipod(g, cx) {
  // Heavy magnetite-iron & rhino-plate receiver body (z = 17..37, y = 7..16)
  for (let z = 17; z <= 37; z++) {
    const isForeBlock = z >= 31;
    const halfX = isForeBlock ? 5 : 4;
    const yBot = isForeBlock ? 6 : 7;
    const yTop = isForeBlock ? 16 : 15;

    for (let y = yBot; y <= yTop; y++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        // Chamfer top & bottom outer corners
        if (Math.abs(dx) === halfX && (y === yBot || y === yTop)) continue;
        // Recessed central bolt flight channel along top center (y = 14..16, dx in [-1..1])
        if (y >= 14 && Math.abs(dx) <= 1 && z >= 19) continue;

        const isArmorRib = (z % 4 === 0) && Math.abs(dx) === halfX;
        const isCopperTrim = (z === 21 || z === 30 || z === 36) && (Math.abs(dx) === halfX || y === yBot);
        const isMagSlit = (y === 11) && Math.abs(dx) === halfX && z >= 23 && z <= 35 && z % 2 === 0;

        if (isMagSlit) {
          g.set(cx + dx, y, z, z % 4 === 0 ? PAL.magBright : PAL.magMid, MAT_RUNE);
        } else if (isCopperTrim) {
          g.set(cx + dx, y, z, (y % 2 === 0) ? PAL.copperBright : PAL.copperMid, MAT_METAL);
        } else if (isArmorRib) {
          g.set(cx + dx, y, z, PAL.ironBright, MAT_METAL);
        } else if (Math.abs(dx) >= halfX - 1 && y >= 10) {
          // Darkmagnet rhino carapace side plates
          const col = (y + z) % 3 === 0 ? PAL.hornLight : PAL.hornMid;
          g.set(cx + dx, y, z, col, MAT_MATTE);
        } else {
          g.set(cx + dx, y, z, (y === yTop - 1) ? PAL.ironMid : PAL.ironDark, MAT_METAL);
        }
      }
    }
  }

  // Rear iron aperture sight & rotary cocking winch drum (z = 18..22, y = 14..19)
  g.box(cx - 2, 15, 17, cx + 2, 18, 18, PAL.ironMid, MAT_METAL);
  g.clearBox(cx - 1, 16, 17, cx + 1, 17, 18);
  g.set(cx, 19, 17, PAL.magBright, MAT_RUNE);
  // Side crank handle on +X side of receiver
  g.box(cx + 4, 10, 21, cx + 6, 12, 23, PAL.copperMid, MAT_METAL);
  g.box(cx + 6, 11, 22, cx + 7, 14, 22, PAL.ironBright, MAT_METAL);
  g.set(cx + 8, 14, 22, PAL.woodLight, MAT_MATTE);

  // Integrated folding iron bipod legs supporting the heavy front receiver down to y = 0
  for (const side of [-1, 1]) {
    strand(g, [
      [cx + side * 3, 7, 33],
      [cx + side * 6, 3, 35],
      [cx + side * 8, 0, 36],
    ], PAL.ironMid, 1, MAT_METAL);
    // Flat iron bipod foot pad resting cleanly at y = 0
    g.box(cx + side * 7, 0, 35, cx + side * 9, 1, 37, PAL.ironDark, MAT_METAL);
    g.set(cx + side * 8, 1, 36, PAL.copperBright, MAT_METAL);
  }
}

/**
 * 3. Swept-back armored heavy prod bow arms, pulley cams & braided steel bowstring.
 */
function buildProdArmsAndString(g, cx) {
  for (const side of [-1, 1]) {
    let prevZ = 34;
    for (let step = 0; step <= 18; step++) {
      const t = step / 18; // 0 at receiver root, 1 at outer pulley cam
      const x = cx + side * (4 + step);
      // Sweeps smoothly rearward from z = 34 back to z = 24
      const zc = Math.round(34 - Math.pow(t, 1.3) * 10.0);
      const zMin = Math.min(zc, prevZ);
      const zMax = Math.max(zc, prevZ);
      prevZ = zc;

      const halfY = t < 0.65 ? 2 : 1;
      const halfZ = t < 0.55 ? 2 : 1;
      const isClamp = step === 4 || step === 10 || step === 16;

      for (let zRun = zMin; zRun <= zMax; zRun++) {
        for (let dy = -halfY; dy <= halfY; dy++) {
          for (let dz = -halfZ; dz <= halfZ; dz++) {
            if (halfY >= 2 && halfZ >= 2 && Math.abs(dy) === halfY && Math.abs(dz) === halfZ) continue;
            const y = 12 + dy;
            const z = zRun + dz;

            if (isClamp) {
              const col = (dy === 0 && dz === halfZ) ? PAL.magBright : PAL.copperBright;
              g.set(x, y, z, col, (dy === 0 && dz === halfZ) ? MAT_RUNE : MAT_METAL);
            } else if (dz === halfZ) {
              // Forward armored darkmagnet carapace backing
              const col = (step % 3 === 0) ? PAL.hornLight : PAL.hornMid;
              g.set(x, y, z, col, MAT_MATTE);
            } else {
              // Forged spring-steel inner prod limb
              const col = (dy === 0) ? PAL.ironBright : PAL.ironDark;
              g.set(x, y, z, col, MAT_METAL);
            }
          }
        }
      }
    }

    // Forged-bronze pulley cam wheel at outer prod tip (x = cx + side*22, y = 12, z = 24)
    const tipX = cx + side * 22;
    g.box(tipX - 1, 11, 23, tipX + 1, 13, 25, PAL.copperMid, MAT_METAL);
    g.set(tipX, 12, 24, PAL.magBright, MAT_RUNE);

    // Taut braided steel bowstring from outer pulley cam to central receiver latch nut (z = 19)
    strand(g, [
      [tipX, 13, 24],
      [cx, 13, 19],
    ], PAL.steelEdge, 0, MAT_METAL);
  }
}

/**
 * 4. Twin parallel Darkmagnet Rhino-Horn electromagnetic accelerator rails (z = 36..62)
 *    with glowing indigo-violet induction coils & copper busbars.
 */
function buildTwinMagnetHornRails(g, cx) {
  for (const side of [-1, 1]) {
    const xBase = cx + side * 4;
    for (let z = 36; z <= 62; z++) {
      const t = (z - 36) / 26; // 0 at receiver, 1 at horn tip
      // Slight inward pinch & gentle upward sweep toward the horn tips
      const xShift = Math.round(t * 0.8);
      const xc = xBase - side * xShift;
      const yc = 13 + Math.round(Math.pow(t, 1.8) * 3.0);

      const radX = t < 0.72 ? 2 : 1;
      const radY = t < 0.78 ? 2 : 1;
      const isCoil = (z >= 39 && z <= 58) && ((z - 39) % 5 === 0 || (z - 39) % 5 === 1);
      const isCopperRing = (z >= 38 && z <= 59) && ((z - 39) % 5 === 2);

      for (let dx = -radX; dx <= radX; dx++) {
        for (let dy = -radY; dy <= radY; dy++) {
          if (radX >= 2 && radY >= 2 && Math.abs(dx) === radX && Math.abs(dy) === radY) continue;
          const x = xc + dx;
          const y = yc + dy;

          if (isCoil) {
            const isInnerFace = (side * dx < 0);
            const col = isInnerFace ? PAL.magBright : ((z % 2 === 0) ? PAL.magMid : PAL.magDeep);
            g.set(x, y, z, col, MAT_RUNE);
          } else if (isCopperRing) {
            const col = (dy === radY) ? PAL.copperBright : PAL.copperDark;
            g.set(x, y, z, col, MAT_METAL);
          } else if (t > 0.85) {
            // Honed magnetite horn tips
            g.set(x, y, z, (dy >= 0) ? PAL.steelEdge : PAL.ironBright, MAT_METAL);
          } else {
            // Segmented heavy Darkmagnet Rhino iron horn
            const isInnerTrack = (side * dx < 0) && dy === 0;
            const col = isInnerTrack
              ? PAL.ironBright
              : ((z % 3 === 0) ? PAL.hornAbyss : PAL.hornMid);
            g.set(x, y, z, col, isInnerTrack ? MAT_METAL : MAT_MATTE);
          }
        }
      }
    }

    // Lower bridge strut tying the twin magnet horns solidly together at z = 44 and z = 54
    for (const zb of [44, 54]) {
      g.box(cx - 4, 10, zb, cx + 4, 11, zb + 1, PAL.ironDark, MAT_METAL);
      g.box(cx - 2, 10, zb, cx + 2, 10, zb + 1, PAL.copperMid, MAT_METAL);
      g.set(cx, 11, zb, PAL.arcMid, MAT_RUNE);
    }
  }
}

/**
 * 5. Loaded armor-piercing steel rail-bolt seated in the flight channel (z = 19..63)
 *    with copper fletchings and electric-cyan magnetic charge arcs.
 */
function buildRailBoltAndArcs(g, cx) {
  // Heavy forged-steel bolt shaft running down the flight groove (z = 19..63, y = 13)
  for (let z = 19; z <= 63; z++) {
    const isArcPulse = (z >= 36 && z <= 58) && (z % 4 === 0);
    g.set(cx, 13, z, isArcPulse ? PAL.arcCore : PAL.steelEdge, isArcPulse ? MAT_RUNE : MAT_METAL);
    if (z >= 20 && z <= 59) {
      // Glowing cyan magnetic plasma-track directly beneath the bolt shaft
      g.set(cx, 12, z, (z % 3 === 0) ? PAL.arcCore : PAL.arcMid, MAT_RUNE);
    }
  }

  // Rear copper fletching fins (z = 21..26)
  for (let z = 21; z <= 26; z++) {
    g.set(cx - 1, 14, z, PAL.copperBright, MAT_METAL);
    g.set(cx + 1, 14, z, PAL.copperBright, MAT_METAL);
    g.set(cx, 14, z, PAL.ironBright, MAT_METAL);
  }

  // Diamond armor-piercing broadhead projecting cleanly at the muzzle (z = 59..63)
  g.box(cx - 1, 13, 59, cx + 1, 14, 61, PAL.steelEdge, MAT_METAL);
  g.set(cx, 13, 62, PAL.arcCore, MAT_RUNE);
  g.set(cx, 13, 63, PAL.steelEdge, MAT_METAL);
  g.set(cx, 14, 60, PAL.arcMid, MAT_RUNE);

  // Subtle cyan magnetic spark bridges from the horn coil rings inward to the bolt rail
  for (const za of [40, 50]) {
    g.box(cx - 2, 13, za, cx + 2, 13, za, PAL.arcDeep, MAT_RUNE);
    g.set(cx, 13, za, PAL.arcCore, MAT_RUNE);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = Math.floor(DIM_X / 2);

  buildStockAndGrip(g, cx);
  buildReceiverAndBipod(g, cx);
  buildProdArmsAndString(g, cx);
  buildTwinMagnetHornRails(g, cx);
  buildRailBoltAndArcs(g, cx);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
