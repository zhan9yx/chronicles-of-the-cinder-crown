/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_rediron_moltencrab.js
 * Pack: pack_c8_mh_subspecies_and_endgame_gear
 * Rediron Molten Bastion-Shield (赤铁重壁盾):
 * - Portable S-rank endgame tower greatshield at VS = 1/64 m/voxel (~1.16 m tall x 0.75 m
 *   wide, zero welded forge pedestal/stand, single 6-connected solid structure grounded cleanly
 *   at gy = 0 on its forged-iron bastion bottom edge).
 * - Vaulted curved red-iron crab-carapace pavilion shield bound with riveted forged-steel
 *   bastion rims and copper-bronze studs (metallic_forged), central raised molten magma keel
 *   boss with branching heat-absorbing magma ore fissures (emissive_rune), 6 protruding
 *   crab-pincer side battlement spurs, twin top embrasure horns, and rear forged-iron
 *   cross-braces with leather forearm strap and vertical iron handgrip handle.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_gear_rediron_moltencrab';

const VS = 1 / 64;
const DIM_X = 56;
const DIM_Y = 78;
const DIM_Z = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'shield', 'greatshield', 'monster_forged', 'fire', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7968, 1.1563, 0.1876]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7968, 1.1563, 0.1876]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '赤铁重壁盾',
  category: 'weapon_portable',
  subCategory: 'endgame_greatshield',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_CRAB = paint('ashlar', 0x991b1b);
const P_IRON = paint('metal', 0x454a56);
const P_COPPER = paint('metal', 0xc47a35);
const P_LEATHER = paint('fur', 0x4a2c1d);

const PAL = Object.freeze({
  // Red-iron molten crab carapace plates (matte_voxel)
  crabAbyss: 0x450a0a,
  crabDark: 0x6e1414,
  crabMid: P_CRAB(4, 4, 4),
  crabBright: 0xbd2420,
  crabHighlight: 0xd93829,

  // Forged dark-iron bastion rim & rear armature (metallic_forged)
  ironAbyss: 0x1c1c21,
  ironDark: 0x31343d,
  ironMid: P_IRON(2, 6, 2),
  ironEdge: 0x8e97a8,

  // Copper-bronze rivets & rim accents (metallic_forged)
  copperDark: 0x8a4c1a,
  copperMid: P_COPPER(2, 6, 2),
  copperBright: 0xebac5c,

  // Rear wyvern-leather forearm strap & grip wrap (matte_voxel)
  leatherDark: 0x261610,
  leatherMid: P_LEATHER(2, 6, 2),
  leatherLight: 0x663f2b,

  // Molten magma keel boss & heat-absorbing ore veins (emissive_rune)
  magmaDeep: 0xc2410c,
  magmaOrange: 0xf97316,
  magmaGold: 0xfacc15,
  magmaCore: 0xfef08a,
});

const MAT_MATTE = 'scale_chitin';
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

/**
 * Helper: shield half-width along X as a function of height y in [0..73].
 */
function shieldHalfW(y) {
  if (y < 6) {
    return 14 + Math.round((y / 6) * 4); // Sturdy flared bastion foot base
  }
  if (y <= 58) {
    const t = (y - 6) / 52;
    return Math.round(18 + Math.sin(t * Math.PI * 0.85) * 2.5); // Broad shouldered tower shield
  }
  const t = (y - 58) / 15;
  return Math.round(19 - t * 3.5);
}

/**
 * Helper: convex forward curvature zFront(dx, halfW) for the vaulted carapace wall.
 */
function vaultZ(dx, halfW, cz) {
  const f = dx / Math.max(1, halfW);
  return cz + 4 - Math.round(f * f * 4.2);
}

/**
 * 1. Vaulted red-iron crab-carapace tower shield body, iron bastion rim, top embrasure
 *    battlements, and glowing heat-absorbing magma fissures (y = 0..73).
 */
function buildVaultedBastionBody(g, cx, cz) {
  for (let y = 0; y <= 73; y++) {
    const halfW = shieldHalfW(y);
    for (let dx = -halfW; dx <= halfW; dx++) {
      // Top battlement embrasure notch at center crown (y >= 67, |dx| <= 5)
      if (y >= 67 && Math.abs(dx) <= 5) continue;

      const x = cx + dx;
      const zFront = vaultZ(dx, halfW, cz);
      const isRim = y <= 3 || y >= 65 || Math.abs(dx) >= halfW - 2 || (y >= 64 && Math.abs(dx) <= 6);
      const thickness = isRim ? 3 : 2;

      for (let dz = 0; dz < thickness; dz++) {
        const z = zFront - dz;
        const isOuterFront = dz === 0;
        const isInnerBack = dz === thickness - 1;

        if (isRim) {
          // Heavy forged-iron bastion rim with copper-bronze corner/edge rivets
          const isRivet = isOuterFront && (
            (Math.abs(dx) === halfW - 1 && y % 9 === 4) ||
            (y === 2 && Math.abs(dx) % 5 === 0) ||
            (y === 66 && Math.abs(dx) === 10)
          );
          if (isRivet) {
            g.set(x, y, z, PAL.copperBright, MAT_METAL);
          } else {
            const col = (Math.abs(dx) === halfW || y === 0 || y === 73)
              ? PAL.ironEdge
              : (isOuterFront ? PAL.ironMid : PAL.ironDark);
            g.set(x, y, z, col, MAT_METAL);
          }
          continue;
        }

        if (isInnerBack) {
          // Dark forged-iron backing plate on inner shield wall
          const col = (y % 6 === 0 || dx % 6 === 0) ? PAL.ironDark : PAL.ironAbyss;
          g.set(x, y, z, col, MAT_METAL);
          continue;
        }

        // Front segmented red-iron molten crab carapace plating with glowing diagonal ore veins
        const adx = Math.abs(dx);
        const plateTier = Math.floor((y - 4) / 11);
        const isSeam = ((y - 4) % 11 === 0);
        // Symmetrical branching magma ore veins radiating from central boss (y = 37)
        const v1 = Math.abs((y - 37) - adx * 1.1) <= 0.7 && adx >= 4 && adx <= 15;
        const v2 = Math.abs((y - 37) + adx * 1.0) <= 0.7 && adx >= 4 && adx <= 14;
        const v3 = (y === 37 && adx >= 5 && adx <= 15);

        if (v1 || v2 || v3) {
          const nearCore = adx <= 8;
          const col = nearCore
            ? ((adx % 2 === 0) ? PAL.magmaGold : PAL.magmaOrange)
            : ((adx % 2 === 0) ? PAL.magmaOrange : PAL.magmaDeep);
          g.set(x, y, z, col, MAT_RUNE);
        } else if (isSeam) {
          g.set(x, y, z, PAL.crabAbyss, MAT_MATTE);
        } else {
          const col = (plateTier % 2 === 0)
            ? ((adx % 3 === 0) ? PAL.crabHighlight : PAL.crabBright)
            : ((adx % 3 === 0) ? PAL.crabDark : PAL.crabMid);
          g.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }
}

/**
 * 2. Central raised molten carapace keel ridge & hexagonal volcanic shield boss (y = 7..65).
 */
function buildMoltenRidgeBoss(g, cx, cz) {
  const yBoss = 37;
  for (let y = 7; y <= 65; y++) {
    const dy = Math.abs(y - yBoss);
    const inBoss = dy <= 10;
    const halfX = inBoss ? Math.round(4.5 - dy * 0.28) : 2;
    const zProtrude = inBoss ? Math.round(3.4 - dy * 0.16) : 2;

    for (let dx = -halfX; dx <= halfX; dx++) {
      if (inBoss && Math.abs(dx) + Math.floor(dy * 0.45) > 5) continue;
      for (let dz = 1; dz <= zProtrude; dz++) {
        const z = cz + 4 + dz;
        const isCenterSlit = Math.abs(dx) <= (inBoss ? 1 : 0) && dz === zProtrude;
        if (isCenterSlit) {
          let col = PAL.magmaOrange;
          if (dy <= 3 && dx === 0) col = PAL.magmaCore;
          else if (dy <= 7) col = PAL.magmaGold;
          g.set(cx + dx, y, z, col, MAT_RUNE);
        } else if (Math.abs(dx) === halfX && dz <= 2) {
          // Forged dark-iron boss bezel framing the molten keel
          const col = (y % 4 === 0) ? PAL.copperBright : PAL.ironMid;
          g.set(cx + dx, y, z, col, MAT_METAL);
        } else {
          const col = dz === zProtrude ? PAL.crabBright : PAL.crabDark;
          g.set(cx + dx, y, z, col, MAT_MATTE);
        }
      }
    }
  }
}

/**
 * 3. Six serrated crab-pincer side battlement spurs (3 pairs at y = 18, 36, 54).
 */
function buildSidePincerSpurs(g, cx, cz) {
  const spurYs = [18, 36, 54];
  for (const sy of spurYs) {
    const hw = shieldHalfW(sy);
    const zBase = vaultZ(hw, hw, cz);

    for (const side of [-1, 1]) {
      let prevX = cx + side * hw;
      let prevY = sy;
      let prevZ = zBase;

      for (let step = 0; step <= 5; step++) {
        const t = step / 5;
        const xc = Math.round(cx + side * (hw + step));
        const yc = Math.round(sy + t * 3.0);
        const zc = Math.round(zBase + t * 2.5);

        strand(g, [[prevX, prevY, prevZ], [xc, yc, zc]], step >= 4 ? PAL.magmaCore : PAL.crabBright, step < 3 ? 1 : 0, step >= 4 ? MAT_RUNE : MAT_MATTE);
        if (step === 1) {
          // Forged copper-iron pincer socket collar
          g.box(xc, yc - 1, zc - 1, xc, yc + 1, zc + 1, PAL.copperMid, MAT_METAL);
        }
        prevX = xc;
        prevY = yc;
        prevZ = zc;
      }
    }
  }
}

/**
 * 4. Rear forged-iron cross-braces, leather forearm brace strap & vertical iron grip handle (-Z).
 */
function buildRearHarnessAndGrips(g, cx, cz) {
  // Horizontal forged-iron rear stiffening bars tying both sides of the vaulted shield
  for (const ry of [18, 37, 54]) {
    const hw = shieldHalfW(ry) - 3;
    for (let dx = -hw; dx <= hw; dx++) {
      const zBack = vaultZ(dx, shieldHalfW(ry), cz) - 2;
      g.box(cx + dx, ry - 1, zBack, cx + dx, ry + 1, zBack, (Math.abs(dx) % 5 === 0) ? PAL.copperMid : PAL.ironMid, MAT_METAL);
    }
  }

  // Left-side (-X) padded wyvern-leather forearm brace strap (x = cx - 8, y = 30..44)
  const xStrap = cx - 8;
  const zBackStrap = vaultZ(-8, shieldHalfW(37), cz) - 2;
  strand(g, [
    [xStrap, 30, zBackStrap],
    [xStrap, 32, zBackStrap - 4],
    [xStrap, 42, zBackStrap - 4],
    [xStrap, 44, zBackStrap],
  ], PAL.leatherMid, 1, MAT_MATTE);
  // Copper buckle clasp on forearm strap
  g.box(xStrap - 1, 36, zBackStrap - 5, xStrap + 1, 38, zBackStrap - 4, PAL.copperBright, MAT_METAL);

  // Right-side (+X) vertical leather-wrapped iron handgrip handle (x = cx + 8, y = 28..44)
  const xGrip = cx + 8;
  const zBackGrip = vaultZ(8, shieldHalfW(37), cz) - 2;
  strand(g, [
    [xGrip, 28, zBackGrip],
    [xGrip, 30, zBackGrip - 4],
    [xGrip, 42, zBackGrip - 4],
    [xGrip, 44, zBackGrip],
  ], PAL.ironMid, 1, MAT_METAL);
  // Leather grip padding along the vertical bar
  g.box(xGrip - 1, 32, zBackGrip - 5, xGrip + 1, 40, zBackGrip - 3, PAL.leatherDark, MAT_MATTE);
  g.box(xGrip, 33, zBackGrip - 5, xGrip, 39, zBackGrip - 5, PAL.leatherLight, MAT_MATTE);
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = Math.floor(DIM_X / 2);
  const cz = 12;

  buildVaultedBastionBody(g, cx, cz);
  buildMoltenRidgeBoss(g, cx, cz);
  buildSidePincerSpurs(g, cx, cz);
  buildRearHarnessAndGrips(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
