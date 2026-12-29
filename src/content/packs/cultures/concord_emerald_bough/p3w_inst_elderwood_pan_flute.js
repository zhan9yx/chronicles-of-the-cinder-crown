/**
 * @file src/content/packs/cultures/concord_emerald_bough/p3w_inst_elderwood_pan_flute.js
 * Phase 3 Wave P3A28 Part B portable instrument module:
 * `c3_eb_inst_elderwood_pan_flute` (古接骨木精灵排笛 / Elderwood Elven Pan Flute).
 *
 * High-detail 5mm voxel sculpt proportional to a 1.75m musician (~0.27m wide x ~0.295m tall):
 * - Nine gracefully arched elderwood pan pipes arranged in a curved crescent rank, inlaid
 *   with subtle emerald botanical veining, silver-banded bottom tuning stoppers, and
 *   genuinely hollow open top blowing bores on every single pipe.
 * - Twin curved gold-and-silver leaf-vein vine binding clasps (`metallic_forged`) sculpted
 *   with interlocking elven ivy leaves and living vine cords.
 * - Suspended moonlight-jade teardrop pendant (`translucent_crystal`) set in a silver-gold
 *   crescent bezel with a flowing emerald-green silk tassel hanging from the treble side.
 * - Grounded cleanly on the longest elderwood bass pipe stopper at y = 0 (no stand or base).
 * - Exports strict AtomicSpec v1 `item` metadata with `display`, `surface`, and `cargo` mounts.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_eb_inst_elderwood_pan_flute';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.005; // 5mm high-detail elven woodwind craft standard (<= 0.006m)
const DIM_X = 64; // 0.320m
const DIM_Y = 64; // 0.320m
const DIM_Z = 20; // 0.100m

const CZ = 10;

const SIZE_M = Object.freeze([0.25, 0.295, 0.045]);
const ZERO_POS = Object.freeze([0, 0, 0]);
const ID_QUAT = Object.freeze([0, 0, 0, 1]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'pan_flute',
      'woodwind',
      'emerald_bough',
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

function coarsePaint(kind, base, step = 3) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function pipeArcZ(idx) {
  // Ergonomic elven pan-flute smile arc in Z (edges curve gently toward +Z)
  const u = (idx - 4) / 4; // -1..1
  return CZ - 2 + Math.round(u * u * 3.2);
}

function pipeBottomY(idx) {
  // Smooth harmonic cascade from longest bass pipe (y=0) to shortest treble pipe (y=30)
  const u = idx / 8; // 0..1
  return Math.round(Math.pow(u, 1.18) * 30);
}

function addHollowElderPipe(g, cx, cz, yBot, yTop, idx, P) {
  // Turned dark-wood & silver-banded bottom tuning stopper (`yBot..yBot+2`)
  for (let dx = -1; dx <= 2; dx += 1) {
    for (let dz = -1; dz <= 2; dz += 1) {
      const isCorner = (dx === -1 || dx === 2) && (dz === -1 || dz === 2);
      if (isCorner) continue;
      g.set(cx + dx, yBot, cz + dz, P.elderDeep, 'timber');
      g.set(cx + dx, yBot + 1, cz + dz, P.silverMid, 'forged_metal');
    }
  }

  // Elderwood cylindrical pipe shaft (`yBot+2..yTop`) with inlaid emerald veining & hollow top bore
  for (let y = yBot + 2; y <= yTop; y += 1) {
    const isLip = y === yTop;
    for (let dx = -1; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 2; dz += 1) {
        const isCorner = (dx === -1 || dx === 2) && (dz === -1 || dz === 2);
        if (isCorner) continue;
        const isCore = (dx === 0 || dx === 1) && (dz === 0 || dz === 1);
        const px = cx + dx;
        const pz = cz + dz;

        // Genuinely hollow open top bore (carved 6 voxels deep into every pipe!)
        if (isCore && y >= yTop - 5) {
          if (y === yTop - 5) {
            g.set(px, y, pz, P.boreDark, 'timber');
          } else {
            g.clear(px, y, pz);
          }
          continue;
        }

        if (isLip) {
          const lipCol = dz === 2 ? P.goldBright : P.silverBright;
          g.set(px, y, pz, lipCol, dz === 2 ? 'brass' : 'forged_metal');
        } else {
          // Spiral emerald botanical vein inlaid into the warm pale elderwood grain
          const veinPhase = (y + idx * 3 + dx * 2) % 11;
          const isVein = veinPhase === 0 && (dz === -1 || dz === 2);
          const col = isVein
            ? P.emeraldVein
            : dz === 2
              ? P.elderWarm
              : dz === -1
                ? P.elderDeep
                : P.elderMid;
          g.set(px, y, pz, col, isVein ? 'foliage' : 'timber');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const finishOpts = { ...ctx, lodLevel: lod, lod, lodStep: lod >= 1 ? 2 : 1 };

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);

  const P = {
    // Aged elderwood with emerald botanical veining (`timber` / `foliage`)
    elderDeep: coarsePaint('timber', 0x4d4032, 3),
    elderMid: coarsePaint('timber', 0x7a6953, 3),
    elderWarm: coarsePaint('timber', 0xa69377, 3),
    emeraldVein: 0x2e8c57,
    boreDark: 0x141210,
    // Living forest vine cord & emerald silk tassel (`foliage` / `silk`)
    vineDeep: 0x1d4d2c,
    vineMid: coarsePaint('thatch', 0x2e7540, 3),
    silkDeep: 0x165e36,
    silkEmerald: coarsePaint('silk', 0x2ca862, 3),
    silkPale: 0x7ee0a3,
    // Gold & silver filigree leaf-vein vine clasps (`brass` / `forged_metal`)
    goldDark: 0x8f6b24,
    goldMid: coarsePaint('metal', 0xcfa542, 3),
    goldBright: 0xf2d479,
    silverDark: 0x7d8c96,
    silverMid: coarsePaint('metal', 0xbcccd6, 3),
    silverBright: 0xebf5fa,
    // Moonlight-jade teardrop pendant & dew-buds (`glass`)
    jadeDeep: 0x1a8f63,
    jadeCore: 0x4ae0a6,
    jadeMoonlight: 0xb8ffdf,
  };

  // =========================================================================
  // 1. NINE GRACEFULLY ARCHED HOLLOW ELDERWOOD PIPES (x = 8..49, y = 0..58)
  // =========================================================================
  const Y_TOP = 58;
  for (let i = 0; i < 9; i += 1) {
    const cx = 9 + i * 5;
    const cz = pipeArcZ(i);
    const yBot = pipeBottomY(i);
    addHollowElderPipe(g, cx, cz, yBot, Y_TOP, i, P);
  }

  // =========================================================================
  // 2. GOLD & SILVER LEAF-VEIN VINE BINDING CLASPS (`brass` / `forged_metal` + `foliage`)
  // =========================================================================
  // A) Upper horizontal filigree gold-and-silver leaf-vine band (`y = 43..48`)
  for (let i = 0; i < 9; i += 1) {
    const cx = 9 + i * 5;
    const cz = pipeArcZ(i);
    const nextCz = i < 8 ? pipeArcZ(i + 1) : cz;
    const midZ = Math.round((cz + nextCz) * 0.5);

    // Front & rear intertwined silver-gold vine rails wrapping each pipe
    const yWave = Math.round(Math.sin(i * 0.9) * 1.2);
    clampBox(g, cx - 2, 44 + yWave, cz - 2, cx + 3, 45 + yWave, cz - 2, P.goldMid, 'brass');
    clampBox(g, cx - 2, 46 - yWave, cz - 2, cx + 3, 47 - yWave, cz - 2, P.silverBright, 'forged_metal');
    clampBox(g, cx - 2, 44 + yWave, cz + 3, cx + 3, 45 + yWave, cz + 3, P.goldMid, 'brass');
    clampBox(g, cx - 2, 46 - yWave, cz + 3, cx + 3, 47 - yWave, cz + 3, P.silverBright, 'forged_metal');

    // Sculpted elven ivy leaves sprouting off the filigree rail (alternating gold & silver)
    const leafCol = i % 2 === 0 ? P.goldBright : P.silverBright;
    const leafMat = i % 2 === 0 ? 'brass' : 'forged_metal';
    const leafDir = i % 2 === 0 ? 1 : -1;
    clampBox(g, cx, 46 + leafDir * 2, cz + 3, cx + 1, 47 + leafDir * 3, cz + 3, leafCol, leafMat);
    clampBox(g, cx, 46 - leafDir * 2, cz - 2, cx + 1, 47 - leafDir * 3, cz - 2, leafCol, leafMat);

    // Tiny moonlight-jade crystal dew-bud nestled at every 3rd leaf node
    if (i === 1 || i === 4 || i === 7) {
      g.set(cx + 1, 45, cz + 3, P.jadeMoonlight, 'glass');
      g.set(cx + 1, 45, cz - 2, P.jadeMoonlight, 'glass');
    }

    // Bridge connector between adjacent pipes
    if (i < 8) {
      clampBox(g, cx + 2, 45, midZ - 2, cx + 4, 46, midZ + 3, P.vineDeep, 'foliage');
    }
  }

  // B) Lower diagonal crescent vine brace cascading along the pipe bottoms
  for (let i = 0; i < 9; i += 1) {
    const cx = 9 + i * 5;
    const cz = pipeArcZ(i);
    const braceY = Math.min(40, pipeBottomY(i) + 10);

    // Braided living emerald vine cord + gold-silver filigree overlay
    clampBox(g, cx - 2, braceY, cz - 2, cx + 3, braceY + 2, cz - 2, P.vineMid, 'foliage');
    clampBox(g, cx - 2, braceY, cz + 3, cx + 3, braceY + 2, cz + 3, P.vineMid, 'foliage');
    clampBox(g, cx - 1, braceY + 1, cz - 2, cx + 2, braceY + 1, cz - 2, P.goldBright, 'brass');
    clampBox(g, cx - 1, braceY + 1, cz + 3, cx + 2, braceY + 1, cz + 3, P.goldBright, 'brass');
    if (i < 8) {
      clampBox(g, cx + 2, braceY + 1, cz - 1, cx + 4, braceY + 2, cz + 2, P.silverMid, 'forged_metal');
    }
  }

  // =========================================================================
  // 3. MINIATURE MOONLIGHT-JADE PENDANT & EMERALD SILK TASSEL (x = 51..58)
  // =========================================================================
  const pX = 54;
  const pZ = pipeArcZ(8);
  // Curved silver-gold vine loop & suspension chain hanging off the shortest treble pipe (`y = 29..42`)
  clampBox(g, 51, 39, pZ, 54, 41, pZ + 1, P.goldBright, 'brass');
  clampBox(g, pX, 29, pZ, pX, 39, pZ + 1, P.silverBright, 'forged_metal');

  // Filigree silver-gold crescent bezel cradling the moonlight-jade teardrop pendant (`y = 20..29`)
  clampBox(g, pX - 2, 21, pZ, pX + 2, 28, pZ + 1, P.goldMid, 'brass');
  clampBox(g, pX - 1, 22, pZ - 1, pX + 1, 27, pZ + 2, P.jadeCore, 'glass');
  clampBox(g, pX, 23, pZ - 1, pX, 26, pZ + 2, P.jadeMoonlight, 'glass');
  clampBox(g, pX - 1, 21, pZ, pX + 1, 22, pZ + 1, P.jadeDeep, 'glass');
  // Gold tassel bead cap beneath the pendant (`y = 18..20`)
  clampBox(g, pX - 1, 18, pZ, pX + 1, 20, pZ + 1, P.goldBright, 'brass');

  // Flowing emerald-green silk tassel draping gracefully beneath the pendant (`y = 6..17`)
  for (let y = 6; y <= 17; y += 1) {
    const t = (17 - y) / 11; // 0 at top knot -> 1 at fringed tips
    const spread = t > 0.65 ? 2 : 1;
    for (let dx = -spread; dx <= spread; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (y < 9 && (dx + dz + y) % 2 === 0) continue;
        const sCol = dx === 0 ? P.silkPale : (y + dx) % 2 === 0 ? P.silkEmerald : P.silkDeep;
        g.set(pX + dx, y, pZ + dz, sCol, 'silk');
      }
    }
  }

  return finish(ITEM_ID, g, finishOpts, {
    spec: {
      id: ITEM_ID,
      name: '古接骨木精灵排笛',
      nameZh: '古接骨木精灵排笛',
      nameEn: 'Elderwood Elven Pan Flute',
      category: 'instrument',
      polityId: 'concord_emerald_bough',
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
