/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/p3w_halfling_merry_piccolo.js
 * Phase 3 Wave P3A25 Part B collectible instrument module:
 * `c11_col_halfling_merry_piccolo` (半身人欢愉短笛 / Halfling Merry Piccolo).
 *
 * High-detail 5mm voxel sculpt proportional to a 1.75m musician (~0.34m flute body + silk tassel):
 * - Warm turned cherrywood conical tube with genuinely hollow open footjoint bore.
 * - Engraved silver headjoint crown, middle tenon ferrule, footjoint ring, and raised
 *   oval silver embouchure lip plate (`metallic_forged`) framing a recessed blow hole.
 * - Six precision recessed tone holes opening into the dark inner bore, paired with a
 *   delicate lateral silver keywork rod, miniature hinged key cups, and pinky touch-lever.
 * - Trailing meadow-green and cream-white braided silk tassel tied to a silver footjoint
 *   eyelet, resting naturally at y = 0 (no display stand or pedestal).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_col_halfling_merry_piccolo';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.005; // 5mm high-detail woodwind craft standard (<= 0.005m)
const DIM_X = 84; // 0.420m
const DIM_Y = 14; // 0.070m
const DIM_Z = 20; // 0.100m

const CY = 3;
const CZ = 8;

const SIZE_M = Object.freeze([0.4, 0.04, 0.06]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'piccolo',
      'woodwind',
      'collectible',
    ]),
    mounts: Object.freeze([
      Object.freeze({ kind: 'display', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'surface', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
      Object.freeze({ kind: 'cargo', at: ZERO_POS, rotation: ID_QUAT, sizeM: SIZE_M }),
    ]),
  }),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 2) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function tubeRadius(x) {
  // Authentic conical piccolo taper from headjoint (r=3.0) to footjoint (r=2.55)
  const u = Math.max(0, Math.min(1, (x - 5) / 65));
  return 3.0 - u * 0.45;
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    // Warm turned cherrywood (`matte_voxel`)
    cherryDeep: coarsePaint('timber', 0x5c2314, 2),
    cherryMid: coarsePaint('timber', 0x873720, 2),
    cherryWarm: coarsePaint('timber', 0xad4c2a, 2),
    cherryHighlight: 0xc96b3e,
    boreDark: 0x170d0a,
    corkWarm: 0xa88254,
    // Polished silver ferrules, embouchure plate & keywork (`metallic_forged`)
    silverDark: 0x7b8691,
    silverMid: coarsePaint('metal', 0xb8c4cf, 2),
    silverBright: 0xe6eff5,
    goldTrim: 0xd9b35b,
    // Halfling meadow-green & cream-white silk tassel (`matte_voxel`)
    silkGreenDeep: 0x1e6132,
    silkGreenMid: coarsePaint('silk', 0x338f48, 2),
    silkGreenBright: 0x5cb866,
    silkCream: 0xf2ebd9,
    silkWhite: 0xfcfaf2,
  };

  // =========================================================================
  // 1. TURNED CHERRYWOOD CONICAL TUBE & HOLLOW INNER BORE (x = 5..70 -> 0.330m)
  // =========================================================================
  for (let x = 5; x <= 70; x += 1) {
    const rOut = tubeRadius(x);
    const isFerrule =
      (x >= 5 && x <= 7) ||
      (x >= 27 && x <= 30) ||
      (x >= 67 && x <= 70);
    const rEff = isFerrule ? rOut + 0.35 : rOut;
    const rIn = x >= 11 ? 1.15 : 0; // Hollow open acoustic bore from embouchure to foot end

    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const py = CY + dy;
        const pz = CZ + dz;
        if (py < 0 || py >= g.dimY || pz < 0 || pz >= g.dimZ) continue;
        const dist = Math.hypot(dy, dz);
        if (dist > rEff) continue;

        if (dist <= rIn) {
          if (x === 11) g.set(x, py, pz, P.corkWarm);
          continue;
        }

        if (isFerrule) {
          const isBead = x === 5 || x === 7 || x === 27 || x === 30 || x === 67 || x === 70;
          const sCol = isBead ? P.silverBright : dy > 1 ? P.silverBright : dy < -1 ? P.silverDark : P.silverMid;
          g.set(x, py, pz, sCol, 'metallic_forged');
        } else {
          const isInnerWall = dist < rIn + 0.65 && x >= 12;
          const wCol = isInnerWall
            ? P.boreDark
            : dy >= 2
              ? P.cherryHighlight
              : dy === 1
                ? P.cherryWarm
                : dy <= -2
                  ? P.cherryDeep
                  : (x % 5 === 0 ? P.cherryDeep : P.cherryMid);
          g.set(x, py, pz, wCol);
        }
      }
    }
  }

  // Turned silver headjoint crown finial cap (`x = 2..4`)
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d <= 2.3) g.set(4, CY + dy, CZ + dz, P.silverMid, 'metallic_forged');
      if (d <= 1.5) g.set(3, CY + dy, CZ + dz, P.silverBright, 'metallic_forged');
      if (d <= 0.8) g.set(2, CY + dy, CZ + dz, P.goldTrim, 'metallic_forged');
    }
  }

  // =========================================================================
  // 2. SILVER EMBOUCHURE LIP PLATE & RECESSED BLOW HOLE (x = 13..20)
  // =========================================================================
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const ell = Math.hypot(dx / 3.3, dz / 2.1);
      if (ell <= 1.0) {
        const px = 16 + dx;
        const pz = CZ + dz;
        if (Math.abs(dx) <= 1 && dz === 0) {
          // Genuinely recessed oval blow-hole opening straight down into the hollow bore
          g.clear(px, CY + 4, pz);
          g.clear(px, CY + 3, pz);
          g.clear(px, CY + 2, pz);
          g.set(px, CY - 1, pz, P.boreDark);
        } else {
          g.set(px, CY + 3, pz, P.silverMid, 'metallic_forged');
          g.set(px, CY + 4, pz, P.silverBright, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 3. SIX PRECISION RECESSED TONE HOLES & SILVER KEYWORK (x = 34..64)
  // =========================================================================
  const toneHoleXs = [34, 39, 44, 50, 55, 60];

  for (let i = 0; i < toneHoleXs.length; i += 1) {
    const hx = toneHoleXs[i];
    // Carve precision recessed tone hole straight down into the dark inner bore
    g.clear(hx, CY + 3, CZ);
    g.clear(hx, CY + 2, CZ);
    g.set(hx, CY - 1, CZ, P.boreDark);

    // Delicate silver chimney rim encircling each recessed tone hole (`metallic_forged`)
    g.set(hx - 1, CY + 3, CZ, P.silverBright, 'metallic_forged');
    g.set(hx + 1, CY + 3, CZ, P.silverBright, 'metallic_forged');
    g.set(hx, CY + 3, CZ - 1, P.silverMid, 'metallic_forged');
    g.set(hx, CY + 3, CZ + 1, P.silverMid, 'metallic_forged');

    // Miniature silver key cup & hinge arm flanking each hole on the +Z keywork side
    clampBox(g, hx, CY + 2, CZ + 2, hx, CY + 3, CZ + 3, P.silverBright, 'metallic_forged');
    if (i === 2 || i === 5) {
      clampBox(g, hx - 1, CY + 4, CZ + 1, hx + 1, CY + 4, CZ + 2, P.silverBright, 'metallic_forged');
    }
  }

  // Lateral silver keywork axle rod & mounting posts (`x = 32..65`)
  clampBox(g, 32, CY + 1, CZ + 3, 65, CY + 2, CZ + 3, P.silverMid, 'metallic_forged');
  for (const postX of [32, 47, 65]) {
    clampBox(g, postX, CY, CZ + 2, postX, CY + 2, CZ + 3, P.silverDark, 'metallic_forged');
  }
  // Silver pinky spatula key lever & gold-trim accent near the footjoint (`x = 62..66`)
  clampBox(g, 62, CY + 2, CZ + 2, 66, CY + 3, CZ + 3, P.silverBright, 'metallic_forged');
  clampBox(g, 65, CY + 3, CZ + 1, 66, CY + 3, CZ + 2, P.goldTrim, 'metallic_forged');

  // =========================================================================
  // 4. GREEN & WHITE SILK TASSEL TIED TO TAIL EYELET (x = 69..81)
  // =========================================================================
  // Silver eyelet ring brazed onto the footjoint ferrule (`metallic_forged`)
  clampBox(g, 69, CY, CZ + 2, 71, CY + 1, CZ + 4, P.silverBright, 'metallic_forged');
  // Braided emerald-green silk cord & gold-banded Turk's-head knot
  clampBox(g, 71, CY - 1, CZ + 3, 73, CY, CZ + 5, P.silkGreenDeep);
  clampBox(g, 72, CY - 1, CZ + 4, 72, CY, CZ + 5, P.goldTrim, 'metallic_forged');

  // Flowing multi-strand meadow-green & cream-white silk tassel fanning gently onto y = 0
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const tx = 73 + i;
    const spreadZ = Math.round(1 + t * 2.0);
    const ty = Math.max(0, Math.round((1 - t) * 1.6));
    for (let dz = -spreadZ; dz <= spreadZ; dz += 1) {
      if (i > 6 && (dz + i) % 2 === 0) continue;
      const pz = CZ + 5 + dz;
      const isWhiteStrand = Math.abs(dz) === 1 || (i > 4 && dz === 0);
      const sCol = isWhiteStrand
        ? (i % 2 === 0 ? P.silkWhite : P.silkCream)
        : (dz % 2 === 0 ? P.silkGreenBright : P.silkGreenMid);
      clampBox(g, tx, 0, pz, tx, ty, pz, sCol);
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '半身人欢愉短笛',
      nameZh: '半身人欢愉短笛',
      nameEn: 'Halfling Merry Piccolo',
      category: 'instrument',
      polityId: 'neutral_collector',
      voxelSize: VOXEL_SIZE,
      voxelSizeMeters: VOXEL_SIZE,
      gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
    },
    atomicSpec,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
