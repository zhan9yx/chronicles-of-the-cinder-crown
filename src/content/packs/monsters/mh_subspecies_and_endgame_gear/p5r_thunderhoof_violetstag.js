/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_thunderhoof_violetstag.js
 * Phase 5 Wave P5A22 - c8_end_part_thunderhoof_violetstag (雷蹄紫鹿紫电分叉巨角素材 / Thunderhoof Violetstag Part).
 * Hard-surface micro-voxel endgame monster material trophy sculpted at VS = 0.008m:
 * sculpted violet-gold frontal cranial crown bone mounted on a grounded dark-ebony & forged-silver
 * specimen plinth at y = 0 (underside arch and central medallion ring hollowed via g.clear()),
 * sprouting symmetrical multi-tined deep obsidian-violet antlers ringed with forged-silver bands
 * (metallic_forged), crackling electric-violet veins, and sharp crystallized lightning clusters
 * blooming at every branch tip (emissive_rune). Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c8_end_part_thunderhoof_violetstag';
export const id = entryId;

const VS = 0.008;
const DIM_X = 72;
const DIM_Y = 60;
const DIM_Z = 54;

const CX = 36;
const CZ = 27;

const SIZE_M = Object.freeze([0.54, 0.45, 0.36]);

export const spec = Object.freeze({
  id: entryId,
  name: '雷蹄紫鹿紫电分叉巨角素材',
  nameEn: 'Thunderhoof Violetstag Part',
  category: 'small_prop',
  subCategory: 'endgame_monster_part',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_material', 'trophy', 'thunderhoof_violetstag', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'endgame_monster_part',
  subcategory: 'thunderhoof_violetstag_part',
  functionalSlotType: 'trophy_material',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_violetstag_part_inspect',
      kind: 'inspect',
      role: 'inspect_monster_material',
      actionId: 'collect_or_inspect_part',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.22, z: 0.2 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.64 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'plaster';
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Grounded specimen ebony wood & violet-tinted cranial crown bone
  ebonyDeep: 0x1a1524,
  ebonyMid: 0x2a2238,
  boneDark: 0x6b5c7d,
  boneMid: 0xbcb0cc,
  boneIvory: 0xe3dced,

  // Deep obsidian-violet antler horn shafts
  antlerAbyss: 0x160e26,
  antlerDeep: 0x261742,
  antlerMid: 0x3b2463,
  antlerRidge: 0x56388a,

  // Forged-silver collar bands, ring ridges & gilt-gold brow filigree (metallic_forged)
  silverDark: 0x475569,
  silverMid: 0x94a3b8,
  silverBright: 0xcbd5e1,
  silverSpec: 0xf1f5f9,
  goldMid: 0xc99638,
  goldBright: 0xf0c259,

  // Electric-violet lightning veins & crystal tip clusters (emissive_rune)
  boltDeep: 0x5b21b6,
  boltViolet: 0x7c3aed,
  boltBright: 0xa855f7,
  boltLilac: 0xd8b4fe,
  boltWhite: 0xf5f3ff,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * Grounded ebony & forged-silver specimen cradle supporting the sculpted violet-gold frontal skull crown (y = 0..18).
 */
function buildCranialCrownAndStand(g, isLod1, bonePaint, silverPaint, goldPaint) {
  // 1. Low chamfered dark-ebony specimen base firmly grounded at y = 0..4
  for (let y = 0; y <= 4; y += 1) {
    const hwX = y <= 1 ? 18 : 16;
    const hwZ = y <= 1 ? 12 : 10;
    for (let dz = -hwZ; dz <= hwZ; dz += 1) {
      for (let dx = -hwX; dx <= hwX; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hwX + hwZ - 4) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isTrim = y === 4 && (Math.abs(dx) >= hwX - 1 || Math.abs(dz) >= hwZ - 1);
        setV(g, px, y, pz, isTrim ? silverPaint(px, y, pz) : (y <= 1 ? PAL.ebonyDeep : PAL.ebonyMid), isTrim ? MAT_FORGED : MAT_SOLID);
      }
    }
  }

  // Hollow a neat central relief arch under the base along Z via g.clear() (keeps two wide side feet at y = 0)
  for (let y = 0; y <= 2; y += 1) {
    const hw = 5 - y;
    for (let dz = -12; dz <= 12; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        clearV(g, CX + dx, y, CZ + dz);
      }
    }
  }

  // 2. Sculpted violet-gold frontal cranial crown bone rising cleanly from the stand (y = 4..17)
  for (let y = 4; y <= 17; y += 1) {
    const u = (y - 4) / 13;
    const rx = 13.5 - Math.abs(u - 0.55) * 4.2;
    const rz = 9.5 - u * 2.4;
    const zShift = (1 - u) * 3.5;

    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const nx = dx / Math.max(1, rx);
        const nz = dz / Math.max(1, rz);
        const crestPinch = nz > 0 ? Math.abs(nx) * 0.25 : 0;
        const d2 = nx * nx + nz * nz + crestPinch;
        if (d2 > 1.0) continue;

        const px = CX + dx;
        const pz = Math.round(CZ + zShift + dz);
        const isGoldBrowTrim = (y === 14 || y === 15) && d2 > 0.72 && dz > -2;
        const isCenterSuture = Math.abs(dx) === 0 && dz > 2 && y >= 7 && y <= 14;
        const isForeheadRune = Math.abs(dx) <= 1 && dz >= Math.floor(rz) - 2 && y >= 9 && y <= 12;

        if (isForeheadRune) {
          setV(g, px, y, pz, (dx === 0 && y === 11) ? PAL.boltWhite : PAL.boltBright, MAT_EMISSIVE);
        } else if (isGoldBrowTrim) {
          setV(g, px, y, pz, y === 15 ? PAL.goldBright : goldPaint(px, y, pz), MAT_FORGED);
        } else if (isCenterSuture) {
          setV(g, px, y, pz, PAL.boneDark, MAT_SOLID);
        } else {
          setV(g, px, y, pz, bonePaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // 3. Central royal violet-gold brow crest & hollowed forged-silver ring medallion above the forehead (y = 16..26)
  const medY = 21;
  const medZ = CZ + 2;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 4.3 && r >= 2.5) {
        for (let dz = -1; dz <= 1; dz += 1) {
          const col = r > 3.6 ? PAL.goldBright : silverPaint(CX + dx, medY + dy, medZ + dz);
          setV(g, CX + dx, medY + dy, medZ + dz, col, MAT_FORGED);
        }
      } else if (r < 2.4) {
        for (let dz = -2; dz <= 2; dz += 1) {
          clearV(g, CX + dx, medY + dy, medZ + dz);
        }
      }
    }
  }
  // Vertical violet lightning crystal prong rising cleanly inside the hollowed medallion ring
  strand(
    g,
    [
      [CX, 16, medZ],
      [CX, 21, medZ],
      [CX, 25, medZ],
    ],
    PAL.boltBright,
    0,
    MAT_EMISSIVE,
  );
  setV(g, CX, 21, medZ, PAL.boltWhite, MAT_EMISSIVE);

  // Twin forged-silver specimen clamp straps anchoring the cranial crown to the ebony base
  for (const side of [-1, 1]) {
    strand(
      g,
      [
        [CX + side * 16, 0, CZ + 2],
        [CX + side * 15, 5, CZ + 2],
        [CX + side * 12, 12, CZ + 1],
      ],
      silverPaint,
      1.3,
      MAT_FORGED,
    );
    if (!isLod1) {
      setV(g, CX + side * 15, 6, CZ + 3, PAL.goldBright, MAT_FORGED);
    }
  }
}

/**
 * Stamps a sharp, faceted electric-violet lightning crystal cluster at an antler tine tip.
 */
function stampLightningTipCluster(g, tx, ty, tz, dirX, dirY, dirZ, scale, isLod1) {
  const len = Math.hypot(dirX, dirY, dirZ) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const uz = dirZ / len;

  // Primary sharp crystal shard along tip axis
  const shardLen = Math.round(6.5 * scale);
  for (let i = 0; i <= shardLen; i += 1) {
    const u = i / shardLen;
    const px = tx + ux * i;
    const py = ty + uy * i;
    const pz = tz + uz * i;
    const r = Math.max(0.6, (1 - u * 0.85) * 1.9 * scale);
    const span = Math.ceil(r);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dy = -span; dy <= span; dy += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          if (Math.hypot(dx, dy, dz) > r) continue;
          const col = u > 0.72 ? PAL.boltWhite : u > 0.35 ? PAL.boltLilac : PAL.boltBright;
          setV(g, px + dx, py + dy, pz + dz, col, MAT_EMISSIVE);
        }
      }
    }
  }

  // Secondary angled crystal needles bursting from the cluster base (LOD0 micro-detail)
  if (!isLod1) {
    const sideSpurs = [
      [ux * 0.6 + 0.55, uy * 0.7 + 0.35, uz * 0.6 + 0.35],
      [ux * 0.6 - 0.55, uy * 0.7 + 0.35, uz * 0.6 - 0.35],
    ];
    for (const [sx, sy, sz] of sideSpurs) {
      const sLen = Math.round(3.8 * scale);
      strand(
        g,
        [
          [tx, ty, tz],
          [tx + sx * sLen, ty + sy * sLen, tz + sz * sLen],
        ],
        PAL.boltLilac,
        0,
        MAT_EMISSIVE,
      );
    }
  }
}

/**
 * Stamps a curved antler branch with deep obsidian-violet shaft, forged-silver ring ridges,
 * and a crackling electric-violet lightning vein running along its upper flank.
 */
function stampAntlerBranch(g, pts, rStart, rEnd, isLod1, antlerPaint, silverPaint) {
  const totalSegs = pts.length - 1;
  let stepCounter = 0;

  for (let s = 0; s < totalSegs; s += 1) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    const dist = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const subSteps = Math.max(4, Math.ceil(dist * 1.4));

    for (let i = 0; i <= subSteps; i += 1) {
      const segU = i / subSteps;
      const globalU = (s + segU) / totalSegs;
      const cx = x0 + (x1 - x0) * segU;
      const cy = y0 + (y1 - y0) * segU;
      const cz = z0 + (z1 - z0) * segU;
      const r = rStart + (rEnd - rStart) * globalU;

      const isSilverRing = stepCounter > 2 && stepCounter % 7 === 0 && globalU < 0.88;
      const ringR = isSilverRing ? r + 0.55 : r;
      const span = Math.ceil(ringR);

      for (let dz = -span; dz <= span; dz += 1) {
        for (let dy = -span; dy <= span; dy += 1) {
          for (let dx = -span; dx <= span; dx += 1) {
            const d = Math.hypot(dx, dy, dz);
            if (d > ringR) continue;
            const px = cx + dx;
            const py = cy + dy;
            const pz = cz + dz;

            if (isSilverRing && d > r - 0.5) {
              setV(g, px, py, pz, d > r + 0.15 ? PAL.silverSpec : silverPaint(px, py, pz), MAT_FORGED);
            } else if (dy > 0 && d > r - 0.85 && Math.abs(dz) <= 1 && (stepCounter % (isLod1 ? 4 : 2) === 0)) {
              setV(g, px, py, pz, globalU > 0.65 ? PAL.boltLilac : PAL.boltViolet, MAT_EMISSIVE);
            } else {
              setV(g, px, py, pz, antlerPaint(px, py, pz), MAT_SOLID);
            }
          }
        }
      }
      stepCounter += 1;
    }
  }
}

/**
 * Build one complete symmetrical multi-tined Thunderhoof Violetstag antler (left or right).
 */
function buildAntlerSide(g, side, isLod1, antlerPaint, silverPaint) {
  const pedX = CX + side * 9;
  const pedY = 15;
  const pedZ = CZ;

  // Heavy forged-silver pedicle burr collar gripping the antler root
  for (let dy = -1; dy <= 2; dy += 1) {
    const rCol = 3.8 - Math.abs(dy) * 0.35;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) <= rCol) {
          setV(g, pedX + dx, pedY + dy, pedZ + dz, dy === 2 ? PAL.silverSpec : silverPaint(pedX + dx, pedY + dy, pedZ + dz), MAT_FORGED);
        }
      }
    }
  }

  // 1. Main sweeping outer antler beam curving out, back, and high upward
  const mainBeam = [
    [pedX, pedY + 1, pedZ],
    [CX + side * 17, 23, CZ - 2],
    [CX + side * 25, 34, CZ - 5],
    [CX + side * 29, 44, CZ - 4],
    [CX + side * 24, 51, CZ - 1],
  ];
  stampAntlerBranch(g, mainBeam, 3.0, 1.35, isLod1, antlerPaint, silverPaint);
  stampLightningTipCluster(g, CX + side * 24, 51, CZ - 1, -side * 0.45, 0.9, 0.25, 1.05, isLod1);

  // 2. Forward brow tine sweeping forward (+Z) and upward over the forehead
  const browTine = [
    [CX + side * 14, 20, CZ - 1],
    [CX + side * 16, 25, CZ + 8],
    [CX + side * 13, 32, CZ + 14],
  ];
  stampAntlerBranch(g, browTine, 2.1, 1.05, isLod1, antlerPaint, silverPaint);
  stampLightningTipCluster(g, CX + side * 13, 32, CZ + 14, -side * 0.25, 0.85, 0.55, 0.85, isLod1);

  // 3. Mid-outer lightning tine flaring outward and upward
  const outerTine = [
    [CX + side * 24, 33, CZ - 5],
    [CX + side * 31, 38, CZ - 7],
    [CX + side * 33, 45, CZ - 5],
  ];
  stampAntlerBranch(g, outerTine, 1.95, 1.0, isLod1, antlerPaint, silverPaint);
  stampLightningTipCluster(g, CX + side * 33, 45, CZ - 5, side * 0.35, 0.95, 0.15, 0.85, isLod1);

  // 4. Upper inner crown tine arching gracefully inward toward the center
  const innerTine = [
    [CX + side * 26, 39, CZ - 4],
    [CX + side * 18, 43, CZ + 1],
    [CX + side * 12, 49, CZ + 4],
  ];
  stampAntlerBranch(g, innerTine, 1.85, 0.95, isLod1, antlerPaint, silverPaint);
  stampLightningTipCluster(g, CX + side * 12, 49, CZ + 4, -side * 0.5, 0.85, 0.3, 0.9, isLod1);
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const bonePaint = paint('plaster', PAL.boneMid);
  const antlerPaint = paint('timber', PAL.antlerMid);
  const silverPaint = paint('metal', PAL.silverMid);
  const goldPaint = paint('metal', PAL.goldMid);

  buildCranialCrownAndStand(g, isLod1, bonePaint, silverPaint, goldPaint);
  buildAntlerSide(g, -1, isLod1, antlerPaint, silverPaint);
  buildAntlerSide(g, 1, isLod1, antlerPaint, silverPaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
