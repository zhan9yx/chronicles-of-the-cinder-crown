/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p4w_gear_venomfog_plumeserpent.js
 * Pack: pack_c8_mh_subspecies_and_endgame_gear
 * Venomplume Twin Scimitars (毒羽双曲刃):
 * - Portable S-rank endgame dual-wield curved scimitars at VS = 1/80 m/voxel (~0.99 m tall
 *   crossed pair, zero welded forge pedestal/rack, single 6-connected solid structure resting
 *   cleanly on both pommel caps at gy = 0).
 * - Paired mirrored curved emerald-plume scimitar blades forged in jade-tinted steel with
 *   honed mint-silver cutting edges (metallic_forged), feathered dorsal spine barbs, recessed
 *   glowing violet-magenta venom ducts (emissive_rune) fed directly from bulbous violet
 *   venom-sac knuckle guards, serpent-scale wrapped hilts with gilt-bronze pommels, and a
 *   braided purple-silk dual-blade hunter lanyard linking the pommel rings.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_gear_venomfog_plumeserpent';

const VS = 1 / 80;
const DIM_X = 48;
const DIM_Y = 84;
const DIM_Z = 20;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'twin_blades', 'scimitar', 'melee', 'monster_forged', 'poison', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.4376, 0.9875, 0.0875]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.4376, 0.9875, 0.0875]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  name: '毒羽双曲刃',
  category: 'weapon_portable',
  subCategory: 'endgame_twin_blades',
  voxelSizeMeters: VS,
  interactionSockets: Object.freeze([]),
});

// Evaluate paint() immediately into integer hex constants (no function values stored)
const P_EMERALD = paint('metal', 0x10b981);
const P_TEAL = paint('metal', 0x065f46);
const P_PLUME = paint('ashlar', 0x581c87);
const P_GOLD = paint('metal', 0xc9963a);

const PAL = Object.freeze({
  // Emerald-plume forged steel blade & honed mint edge (metallic_forged)
  jadeAbyss: 0x022c22,
  jadeDark: P_TEAL(2, 6, 2),
  jadeMid: P_EMERALD(2, 6, 2),
  jadeBright: 0x34d399,
  mintEdge: 0x6ee7b7,
  silverEdge: 0xd1fae5,

  // Gilt-bronze serpent collars & dark gunmetal guard frame (metallic_forged)
  steelDark: 0x1e293b,
  goldDark: 0x8a611e,
  goldMid: P_GOLD(2, 6, 2),
  goldBright: 0xf2ca6b,

  // Plumeserpent violet & dark-emerald scales, hilts & plume fins (matte_voxel)
  plumeAbyss: 0x2e1065,
  plumeDark: P_PLUME(4, 4, 4),
  plumeMid: 0x7e22ce,
  hiltWrap: 0x14382f,
  silkCord: 0x4c1d95,

  // Glowing violet-magenta venom sac, venom duct fuller & toxin edge glints (emissive_rune)
  venomViolet: 0xa855f7,
  venomMagenta: 0xd946ef,
  venomOrchid: 0xf0abfc,
  venomAcid: 0x84cc16,
});

const MAT_MATTE = 'scale_chitin';
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

/**
 * Centerline X coordinate for one scimitar blade (side = -1 for left->right, +1 for right->left).
 * Both blades start at their pommels on y = 0 (cx + side * 12), lean inward to cross cleanly
 * at x = cx around y = 38, and sweep gracefully outward into curved scimitar tips at y = 78.
 */
function scimitarCenterX(y, cx, side) {
  const t = y / 78; // 0 at pommel, 1 at curved tip
  // Crosses x = cx at t ~ 0.49 (y = 38), then curves outward like feathered wings
  const lin = 11.5 - t * 22.0;
  const curve = Math.pow(Math.max(0, t - 0.35) / 0.65, 1.85) * 6.5;
  return cx + side * (lin - curve);
}

/**
 * Build one complete Venomplume Scimitar (side = -1 or +1, zPlane = cz - 1 or cz + 1).
 */
function buildSingleScimitar(g, cx, cz, side) {
  const zPlane = cz + side * 1;
  const yMax = 78;

  // 1. Gilt-bronze serpent-fang pommel (y = 0..4) & scale-wrapped hilt (y = 5..19)
  for (let y = 0; y <= 19; y++) {
    const xc = Math.round(scimitarCenterX(y, cx, side));
    const isPommel = y <= 4;
    const isBolster = y === 4 || y === 19;
    const halfX = isPommel ? (y === 0 ? 2 : 3) : 2;
    const halfZ = isPommel ? 2 : 2;

    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        const x = xc + dx;
        const z = zPlane + dz;

        if (isPommel || isBolster) {
          const col = (y === 0 || y === 4 || y === 19)
            ? ((dx + dz) % 2 === 0 ? PAL.goldBright : PAL.goldMid)
            : PAL.goldDark;
          g.set(x, y, z, col, MAT_METAL);
        } else {
          // Dark-emerald serpent-skin grip with diagonal violet silk lacing
          const spiral = ((y + dx * 2 + dz) % 4 + 4) % 4;
          let col = spiral === 0 ? PAL.jadeAbyss : PAL.hiltWrap;
          if ((Math.abs(dx) === halfX || Math.abs(dz) === halfZ) && spiral === 2) {
            col = PAL.plumeMid;
          }
          g.set(x, y, z, col, MAT_MATTE);
        }
      }
    }
  }

  // 2. Bulbous violet venom-sac knuckle guard & sweeping feathered plume guard wing (y = 19..27)
  const xGuard = Math.round(scimitarCenterX(21, cx, side));
  // Dark forged-steel collar ring anchoring the venom sac
  g.box(xGuard - 4, 20, zPlane - 2, xGuard + 4, 22, zPlane + 2, PAL.steelDark, MAT_METAL);
  g.box(xGuard - 3, 21, zPlane - 2, xGuard + 3, 21, zPlane + 2, PAL.goldMid, MAT_METAL);

  // Glowing translucent-look violet-magenta venom sac perched on the outer knuckle side (+side)
  const xSac = xGuard + side * 3;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dx, dy, dz);
        if (d > 2.35) continue;
        const col = d < 1.1
          ? PAL.venomOrchid
          : (dy > 0 ? PAL.venomMagenta : PAL.venomViolet);
        g.set(xSac + dx, 22 + dy, zPlane + dz, col, MAT_RUNE);
      }
    }
  }
  // Sweeping feathered violet-plume guard wing curving along the spine side (+side)
  strand(g, [
    [xGuard + side * 4, 21, zPlane],
    [xGuard + side * 7, 25, zPlane],
    [xGuard + side * 6, 30, zPlane],
  ], PAL.plumeMid, 1, MAT_MATTE);
  g.set(xGuard + side * 6, 31, zPlane, PAL.venomOrchid, MAT_RUNE);
  // Short inner curved quill spur (-side)
  strand(g, [
    [xGuard - side * 3, 21, zPlane],
    [xGuard - side * 5, 24, zPlane],
  ], PAL.goldBright, 0, MAT_METAL);

  // 3. Sweeping curved emerald-plume scimitar blade with recessed magenta venom duct (y = 22..78)
  let prevXc = Math.round(scimitarCenterX(22, cx, side));
  for (let y = 22; y <= yMax; y++) {
    const t = (y - 22) / (yMax - 22); // 0 at guard, 1 at curved tip
    const xc = Math.round(scimitarCenterX(y, cx, side));
    // Ensure orthogonal bridge if centerline shifts by > 1 in X
    const xMinStep = Math.min(xc, prevXc);
    const xMaxStep = Math.max(xc, prevXc);
    prevXc = xc;

    // Blade flares into a broad belly scimitar sweep around t = 0.55..0.78, then tapers to a razor point
    const halfBlade = t < 0.78
      ? Math.round(3.0 + Math.sin(t * Math.PI * 0.95) * 2.2)
      : Math.max(0, Math.round(4.2 * (1 - (t - 0.78) / 0.22)));

    for (let xRun = xMinStep; xRun <= xMaxStep; xRun++) {
      for (let d = -halfBlade; d <= halfBlade; d++) {
        // Outer convex cutting edge faces -side (sweeping outward after crossing); spine faces +side
        const x = xRun - side * d;
        const distFromEdge = halfBlade - d; // 0 = razor cutting edge
        const distFromSpine = d + halfBlade; // 0 = feathered dorsal spine

        // Cross-section thickness along Z (tapers to 0 at cutting edge)
        const halfZ = (distFromEdge === 0 || t > 0.90) ? 0 : (distFromEdge === 1 ? 1 : 2);

        for (let dz = -halfZ; dz <= halfZ; dz++) {
          const z = zPlane + dz;

          // 1. Feathered violet-plume dorsal spine (distFromSpine === 0)
          if (distFromSpine === 0 && t < 0.88) {
            const col = (y % 4 === 0) ? PAL.plumeMid : PAL.plumeDark;
            g.set(x, y, z, col, MAT_MATTE);
            continue;
          }

          // 2. Glowing magenta-to-orchid venom duct fuller fed directly from the venom sac
          if (distFromSpine === 1 && t < 0.86) {
            if (Math.abs(dz) === 2) continue; // Recessed toxin channel!
            const col = (y % 5 === 0)
              ? PAL.venomOrchid
              : ((y % 2 === 0) ? PAL.venomMagenta : PAL.venomViolet);
            g.set(x, y, z, col, MAT_RUNE);
            continue;
          }

          // 3. Razor honed mint-silver cutting edge with periodic acid-toxin glints
          if (distFromEdge === 0) {
            const isAcid = (y >= 30 && y <= 72 && y % 9 === 0);
            g.set(x, y, z, isAcid ? PAL.venomAcid : PAL.silverEdge, isAcid ? MAT_RUNE : MAT_METAL);
            continue;
          }

          // 4. Primary emerald-mint beveled edge face
          if (distFromEdge === 1) {
            const col = ((y + d) % 3 === 0) ? PAL.mintEdge : PAL.jadeBright;
            g.set(x, y, z, col, MAT_METAL);
            continue;
          }

          // 5. Forged emerald-jade blade flat with feather-barb striations
          const grain = ((y * 2 + d * 3 + dz) % 5 + 5) % 5;
          const col = grain === 0 ? PAL.jadeDark : (grain === 3 ? PAL.jadeBright : PAL.jadeMid);
          g.set(x, y, z, col, MAT_METAL);
        }
      }

      // Feathered plumeserpent dorsal barbs along the outer spine (y = 36, 48, 60)
      if (xRun === xc && (y === 36 || y === 48 || y === 60)) {
        const xBarb = xc + side * (halfBlade + 1);
        g.box(xBarb, y, zPlane, xBarb, y + 1, zPlane, PAL.plumeMid, MAT_MATTE);
        g.set(xBarb + side, y + 1, zPlane, PAL.venomOrchid, MAT_RUNE);
      }
    }
  }
}

/**
 * Build the braided violet-silk dual-blade hunter lanyard & bronze clasp linking
 * both pommels, plus a clean structural touch at the central X-crossing (y = 38).
 */
function buildCrossedLinkAndLanyard(g, cx, cz) {
  const xLeftPom = Math.round(scimitarCenterX(2, cx, -1));
  const xRightPom = Math.round(scimitarCenterX(2, cx, 1));

  // Braided violet-silk dual-blade lanyard draping gracefully between both pommels (y = 1..3)
  strand(g, [
    [xLeftPom, 2, cz - 1],
    [cx - 5, 1, cz],
    [cx, 1, cz],
    [cx + 5, 1, cz],
    [xRightPom, 2, cz + 1],
  ], PAL.silkCord, 0, MAT_MATTE);
  // Central gilt-bronze hunter clasp bead on the lanyard
  g.box(cx - 1, 1, cz - 1, cx + 1, 2, cz + 1, PAL.goldBright, MAT_METAL);
  g.set(cx, 2, cz, PAL.venomMagenta, MAT_RUNE);
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const id = isId ? idOrCtx : (idOrCtx.id || entryId);
  const ctx = isId ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = Math.floor(DIM_X / 2);
  const cz = Math.floor(DIM_Z / 2);

  buildSingleScimitar(g, cx, cz, -1);
  buildSingleScimitar(g, cx, cz, 1);
  buildCrossedLinkAndLanyard(g, cx, cz);

  return finish(id, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
