/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_ironbeak_hammershark.js
 * Pack: pack_c7_mh_apex_monsters_and_gear
 * Ironbeak Armor-Breaker Hammer (铁吻碎甲锤):
 * - Portable two-handed apex monster-forged warhammer at VS = 1/64 m/voxel (~1.41 m length
 *   x 0.69 m cephalofoil span, zero display stand/pedestal, single 6-connected solid structure
 *   grounded cleanly at gy = 0).
 * - Sculpted Ironbeak Hammershark cephalofoil hammerhead riveted atop a segmented whalebone
 *   long haft: wide hydrodynamic iron-bone wing lobes (metallic_forged) with bright honed
 *   steel armor-breaker impact faces, bioluminescent abyssal-cyan cephalofoil eyes and ampullae
 *   (emissive_rune), dorsal shark-fin armor-piercing crown blade, shagreen sharkskin dual grips
 *   with sinew lacing, and a bronze-studded forged-steel counterweight pommel.
 */

import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_gear_ironbeak_hammershark';

const VS = 1 / 64;
const DIM_X = 52;
const DIM_Y = 94;
const DIM_Z = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'warhammer', 'melee', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.6718, 1.4063, 0.2032]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.6718, 1.4063, 0.2032]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '铁吻碎甲锤',
  category: 'weapon_portable',
  subCategory: 'cephalofoil_warhammer',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_STEEL = paint('metal', 0x5c6878);
const P_BRONZE = paint('metal', 0xb8762c);
const P_BONE = paint('plaster', 0xdcd5c5);
const P_HIDE = paint('ashlar', 0x2c425c);

const PAL = Object.freeze({
  // Forged iron-bone armor & honed steel impact plates (metallic_forged)
  steelAbyss: 0x1a2029,
  steelDark: 0x333d4b,
  steelMid: P_STEEL(2, 6, 2),
  steelBright: 0x99a6b8,
  steelHoned: 0xe2e8f0,

  // Naval bronze rivets, pommel cap & bolsters (metallic_forged)
  bronzeDark: 0x85501a,
  bronzeMid: P_BRONZE(2, 6, 2),
  bronzeBright: 0xe3a654,

  // Segmented whalebone long haft (matte_voxel)
  boneIvory: P_BONE(3, 3, 3),
  boneMid: 0xbcb3a0,
  boneDark: 0x8f8676,

  // Deep-sea shark hide & shagreen leather grips (matte_voxel)
  sharkAbyss: 0x121d2b,
  sharkDark: 0x1e2f44,
  sharkMid: P_HIDE(4, 4, 4),
  sharkLight: 0x476382,

  // Bioluminescent abyssal-cyan cephalofoil eyes & dorsal vein (emissive_rune)
  abyssDeep: 0x0284c7,
  abyssCyan: 0x38bdf8,
  abyssCore: 0xbae6fd,
});

const MAT_MATTE = 'scale_chitin';
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

/**
 * 1. Bronze-studded forged-steel counterweight pommel grounded cleanly at y = 0 (y = 0..7).
 */
function buildAnchorPommel(g, cx, cz) {
  for (let y = 0; y <= 7; y++) {
    const r = y === 0 ? 2.1 : (y <= 4 ? 3.3 : 2.6);
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;
        if (Math.abs(dx) + Math.abs(dz) > r * 1.38) continue;
        const isBaseCap = y === 0 || y === 7;
        const col = isBaseCap
          ? PAL.bronzeMid
          : (y === 3 ? PAL.steelBright : (d > r - 0.8 ? PAL.steelMid : PAL.steelDark));
        g.set(cx + dx, y, cz + dz, col, MAT_METAL);
      }
    }
  }
  // 4 cardinal naval-bronze impact studs
  for (const [ox, oz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) {
    g.box(cx + ox, 2, cz + oz, cx + ox, 4, cz + oz, PAL.bronzeBright, MAT_METAL);
  }
}

/**
 * 2. Segmented whalebone long haft with iron vertebral rings & dual sharkskin grips (y = 8..64).
 */
function buildWhaleboneHaft(g, cx, cz) {
  for (let y = 8; y <= 64; y++) {
    const isLowerGrip = y >= 11 && y <= 24;
    const isUpperGrip = y >= 33 && y <= 45;
    const isBolster = y === 10 || y === 25 || y === 32 || y === 46;
    const isVertebralRing = !isLowerGrip && !isUpperGrip && (y === 28 || y === 51 || y === 57);
    const isThroat = y >= 60;

    const half = isThroat ? 3 : 2;
    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        if (Math.abs(dx) === half && Math.abs(dz) === half) continue;
        const x = cx + dx;
        const z = cz + dz;

        if (isThroat) {
          // Heavy riveted T-socket collar locking whalebone haft to the cephalofoil skull
          const isRivet = (y === 61 || y === 63) && (dx === 0 || dz === 0) && (Math.abs(dx) === half || Math.abs(dz) === half);
          const col = isRivet ? PAL.bronzeBright : ((dx + dz + y) % 2 === 0 ? PAL.steelMid : PAL.steelDark);
          g.set(x, y, z, col, MAT_METAL);
          continue;
        }

        if (isBolster) {
          g.set(x, y, z, (dx + dz) % 2 === 0 ? PAL.bronzeBright : PAL.bronzeDark, MAT_METAL);
          continue;
        }

        if (isVertebralRing) {
          g.set(x, y, z, (dx === 0 || dz === 0) ? PAL.steelBright : PAL.steelDark, MAT_METAL);
          continue;
        }

        if (isLowerGrip || isUpperGrip) {
          // Deep-sea shagreen sharkskin grip with pale bone-sinew cross-lacing
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          let col = spiral === 0 ? PAL.sharkAbyss : PAL.sharkDark;
          if ((Math.abs(dx) === half || Math.abs(dz) === half) && spiral === 2) {
            col = PAL.boneIvory;
          }
          g.set(x, y, z, col, MAT_MATTE);
          continue;
        }

        // Exposed whalebone shaft with recessed dark-steel side splines
        if (Math.abs(dx) === half && dz === 0) {
          g.set(x, y, z, (y % 4 === 0) ? PAL.steelBright : PAL.steelDark, MAT_METAL);
        } else {
          const band = ((y >> 1) + dx + dz) % 4;
          const col = band === 0 ? PAL.boneDark : (band === 2 ? PAL.boneIvory : PAL.boneMid);
          g.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }
}

/**
 * 3. Swept Ironbeak Hammershark cephalofoil hammerhead (y = 63..76, x = cx-21 .. cx+21).
 */
function buildCephalofoilHead(g, cx, cz) {
  const yCenter = 70;

  for (let dx = -21; dx <= 21; dx++) {
    const adx = Math.abs(dx);
    const t = adx / 21; // 0 at central socket, 1 at outer armor-breaker face

    // Subtle forward hydrofoil curve (+Z) peaking mid-wing then sweeping slightly back at tips
    const zCurve = Math.round(Math.sin(t * Math.PI * 0.85) * 2.4);
    const halfY = Math.round(5.6 - t * 0.8 + (adx >= 18 ? 0.6 : 0));
    const halfZ = Math.round(5.2 - t * 1.0 + (adx >= 18 ? 0.5 : 0));

    for (let dy = -halfY; dy <= halfY; dy++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // Streamlined hydrofoil cross-section: rounded leading edge (+Z), beveled trailing edge (-Z)
        const ny = Math.abs(dy) / (halfY + 0.35);
        const nz = Math.abs(dz) / (halfZ + 0.35);
        if (ny * ny + nz * nz > 1.26) continue;
        // Sharper chamfer on trailing (-Z) edge
        if (dz < -halfZ + 1 && Math.abs(dy) >= halfY - 1) continue;

        const x = cx + dx;
        const y = yCenter + dy;
        const z = cz + zCurve + dz;

        // 1. Honed bright-steel armor-breaker impact faces at both hammer ends (|dx| >= 18)
        if (adx >= 18) {
          const isFaceRim = adx === 21 || Math.abs(dy) >= halfY - 1 || Math.abs(dz) >= halfZ - 1;
          const isBronzeRivet = adx === 18 && (Math.abs(dy) === 3 || Math.abs(dz) === 3) && (dy === 0 || dz === 0);
          if (isBronzeRivet) {
            g.set(x, y, z, PAL.bronzeBright, MAT_METAL);
          } else if (adx === 21) {
            // Faceted impact strike surface with dark impact grooves
            const groove = (dy === 0 || dz === 0);
            g.set(x, y, z, groove ? PAL.steelDark : PAL.steelHoned, MAT_METAL);
          } else {
            g.set(x, y, z, isFaceRim ? PAL.steelBright : PAL.steelMid, MAT_METAL);
          }
          continue;
        }

        // 2. Central forged-steel & bronze spine bridge clamping the cephalofoil to the haft (|dx| <= 4)
        if (adx <= 4) {
          const isClamp = adx === 4 || (Math.abs(dy) === halfY && adx <= 2);
          const col = isClamp
            ? ((y + z) % 2 === 0 ? PAL.bronzeBright : PAL.bronzeMid)
            : (Math.abs(dz) >= halfZ - 1 ? PAL.steelMid : PAL.steelDark);
          g.set(x, y, z, col, MAT_METAL);
          continue;
        }

        // 3. Layered iron-bone cephalofoil armor plating over deep-sea shark hide
        const isLeadingEdge = dz >= halfZ - 1;
        const isDorsalPlate = dy >= 1;
        const isGillSlit = (dz <= -halfZ + 1) && (adx === 8 || adx === 11 || adx === 14) && Math.abs(dy) <= 2;

        if (isGillSlit) {
          g.set(x, y, z, PAL.steelAbyss, MAT_METAL);
        } else if (isLeadingEdge) {
          // Razor-armored ironbeak leading brow ridge
          const col = (dy === 0) ? PAL.steelHoned : ((adx % 3 === 0) ? PAL.steelBright : PAL.steelMid);
          g.set(x, y, z, col, MAT_METAL);
        } else if (isDorsalPlate) {
          // Overlapping iron-bone plates with subtle metallic rib seams
          const seam = (adx % 4 === 0);
          const col = seam ? PAL.steelAbyss : ((dy === halfY) ? PAL.steelBright : PAL.steelDark);
          g.set(x, y, z, col, MAT_METAL);
        } else {
          // Underside deep-sea shark hide & bone keel
          const col = (dy <= -halfY + 1) ? PAL.boneMid : ((adx % 2 === 0) ? PAL.sharkMid : PAL.sharkLight);
          g.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }

  // Bioluminescent abyssal-cyan cephalofoil eyes & lateral electro-ampullae (emissive_rune)
  for (const side of [-1, 1]) {
    const ex = cx + side * 19;
    const zEye = cz + Math.round(Math.sin((19 / 21) * Math.PI * 0.85) * 2.4) + 4;
    // Recessed forged-iron eye socket + glowing cyan shark eye
    g.box(ex - 1, yCenter - 1, zEye, ex + 1, yCenter + 2, zEye, PAL.steelAbyss, MAT_METAL);
    g.box(ex, yCenter, zEye + 1, ex, yCenter + 1, zEye + 1, PAL.abyssCyan, MAT_RUNE);
    g.set(ex, yCenter + 1, zEye + 1, PAL.abyssCore, MAT_RUNE);

    // 3 bioluminescent ampullae pores along leading brow of each cephalofoil wing
    for (const ax of [7, 11, 15]) {
      const zAmp = cz + Math.round(Math.sin((ax / 21) * Math.PI * 0.85) * 2.4) + 4;
      g.set(cx + side * ax, yCenter + 1, zAmp, ax === 11 ? PAL.abyssCore : PAL.abyssCyan, MAT_RUNE);
    }
  }
}

/**
 * 4. Swept dorsal shark-fin armor-piercing crown blade atop the hammerhead (y = 75..89).
 */
function buildDorsalFinBlade(g, cx, cz) {
  const yStart = 75;
  const yTip = 89;
  const span = yTip - yStart;

  for (let y = yStart; y <= yTip; y++) {
    const t = (y - yStart) / span; // 0 at cephalofoil crown, 1 at swept fin apex
    // Sweeps slightly backward (-Z) like a menacing shark dorsal fin
    const zFront = Math.round(cz + 4.5 - t * 6.5);
    const zBack = Math.round(cz - 3.5 - t * 0.8);
    const zMin = Math.min(zFront, zBack);
    const zMax = Math.max(zFront, zBack);

    for (let z = zMin; z <= zMax; z++) {
      const distFront = zMax - z;
      const distBack = z - zMin;
      const halfX = (distFront === 0 || y >= 87) ? 0 : (distFront === 1 || distBack === 0 ? 1 : 2);

      for (let dx = -halfX; dx <= halfX; dx++) {
        const x = cx + dx;
        if (distFront === 0) {
          // Razor honed steel leading edge of dorsal fin
          g.set(x, y, z, PAL.steelHoned, MAT_METAL);
        } else if (distFront === 1) {
          g.set(x, y, z, (y % 3 === 0) ? PAL.steelHoned : PAL.steelBright, MAT_METAL);
        } else if (distFront === 2 && y <= 84 && Math.abs(dx) === halfX) {
          // Glowing abyssal-cyan dorsal fin vein
          g.set(x, y, z, (y % 2 === 0) ? PAL.abyssCyan : PAL.abyssDeep, MAT_RUNE);
        } else {
          // Deep abyssal steel fuller core
          g.set(x, y, z, (Math.abs(dx) === halfX) ? PAL.steelDark : PAL.steelAbyss, MAT_METAL);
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
  const cx = Math.floor(DIM_X / 2);
  const cz = Math.floor(DIM_Z / 2);

  buildAnchorPommel(g, cx, cz);
  buildWhaleboneHaft(g, cx, cz);
  buildCephalofoilHead(g, cx, cz);
  buildDorsalFinBlade(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
