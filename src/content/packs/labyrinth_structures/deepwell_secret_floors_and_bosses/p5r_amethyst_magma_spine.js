/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_amethyst_magma_spine.js
 * Phase 5 Wave P5A23 - c9_dws_rel_amethyst_magma_spine (紫晶熔岩棘椎遗物 / Amethyst Magma Spine).
 * Hard-surface micro-voxel Deepwell secret-floor boss relic sculpted at VS = 0.008m:
 * four articulated curved charred-basalt dorsal vertebra segments grounded firmly at y = 0 with
 * flared lateral transverse processes and genuinely hollowed spinal neural canals carved via
 * g.clear(), cinched with scorched-iron relic hoops (metallic_forged), oozing incandescent
 * magma-orange veins from the intervertebral clefts (emissive_rune), and crowned by towering
 * multi-faceted amethyst dorsal crystal spikes (translucent_crystal). Zero fluid, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c9_dws_rel_amethyst_magma_spine';
export const id = entryId;

const VS = 0.008;
const DIM_X = 76;
const DIM_Y = 56;
const DIM_Z = 48;

const CX = 38;
const CZ = 24;

const SIZE_M = Object.freeze([0.56, 0.42, 0.32]);

export const spec = Object.freeze({
  id: entryId,
  name: '紫晶熔岩棘椎遗物',
  nameEn: 'Amethyst Magma Spine',
  category: 'small_prop',
  subCategory: 'deepwell_boss_relic',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['boss_relic', 'deepwell_secret', 'amethyst_magma_spine', 'relic', 'small_prop']),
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
  category: 'deepwell_boss_relic',
  subcategory: 'amethyst_magma_spine',
  functionalSlotType: 'boss_relic_trophy',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_amethyst_spine_inspect',
      kind: 'inspect',
      role: 'inspect_boss_relic',
      actionId: 'collect_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.2, z: 0.2 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'stone';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Charred volcanic basalt vertebrae
  basaltAbyss: 0x151319,
  basaltDeep: 0x221f29,
  basaltMid: 0x332f3d,
  basaltAsh: 0x4b4657,

  // Scorched forged-iron binding hoops & relic cradle claws (metallic_forged)
  ironDeep: 0x1f222a,
  ironMid: 0x3b404d,
  ironBright: 0x626a7d,
  ironRivet: 0x949eb3,

  // Multi-faceted amethyst crystal dorsal spikes (translucent_crystal)
  amethystDeep: 0x5b21b6,
  amethystMid: 0x7c3aed,
  amethystBright: 0x9f5cf7,
  amethystLilac: 0xc88cff,
  amethystIce: 0xe9d5ff,

  // Dual-color emissive veins: incandescent magma-orange + amethyst crystal pulse (emissive_rune)
  magmaRed: 0xdc2626,
  magmaOrange: 0xf97316,
  magmaGold: 0xfbbf24,
  magmaCore: 0xfef08a,
  runeViolet: 0xa855f7,
  runeWhite: 0xf5e8ff,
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
 * Stamps a sharp multi-faceted hexagonal amethyst dorsal crystal spike (translucent_crystal)
 * with internal luminous amethyst/magma core veins (emissive_rune).
 */
function buildAmethystDorsalSpike(g, cfg, isLod1) {
  const { bx, by, bz, leanX, leanZ, height, baseR } = cfg;
  const steps = Math.ceil(height * 1.4);

  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const sx = bx + leanX * Math.pow(u, 1.1);
    const sy = by + height * u;
    const sz = bz + leanZ * Math.pow(u, 1.1);
    const r = Math.max(0.65, baseR * (1 - u * 0.86));
    const twist = u * 0.7;

    const span = Math.ceil(r + 1);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const ang = Math.atan2(dz, dx) + twist;
          const sector = ((ang % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
          const hexD = (Math.hypot(dx, dz) * Math.cos(sector)) / 0.866;
          if (hexD > r) continue;

          const px = sx + dx;
          const py = sy + dy;
          const pz = sz + dz;

          const isCore = hexD < r * 0.34 && u < 0.82;
          const isEdge = hexD > r - 0.85 && Math.abs(sector) > 0.32;
          const facetIdx = Math.floor((ang + Math.PI * 4) / (Math.PI / 3)) % 6;

          if (isCore) {
            setV(g, px, py, pz, u < 0.28 ? PAL.magmaOrange : PAL.runeViolet, MAT_EMISSIVE);
          } else if (isEdge && (i % (isLod1 ? 4 : 2) === 0)) {
            setV(g, px, py, pz, u > 0.7 ? PAL.runeWhite : PAL.runeViolet, MAT_EMISSIVE);
          } else {
            let col;
            if (u > 0.80) col = PAL.amethystIce;
            else if (facetIdx % 3 === 0) col = PAL.amethystDeep;
            else if (facetIdx % 3 === 1) col = u > 0.45 ? PAL.amethystLilac : PAL.amethystMid;
            else col = PAL.amethystBright;
            setV(g, px, py, pz, col, MAT_CRYSTAL);
          }
        }
      }
    }
  }

  // Secondary smaller crystalline amethyst side-thorns flanking the primary spike base (LOD0 micro-detail)
  if (!isLod1) {
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [bx, by + 2, bz + s * 2],
          [bx + leanX * 0.25, by + height * 0.38, bz + s * (baseR + 2.5)],
        ],
        PAL.amethystLilac,
        0.95,
        MAT_CRYSTAL,
      );
      setV(g, bx + leanX * 0.25, by + height * 0.38 + 1, bz + s * (baseR + 2.5), PAL.runeWhite, MAT_EMISSIVE);
    }
  }
}

/**
 * Build four articulated curved charred-basalt vertebrae along X (with hollow spinal canal,
 * lateral transverse wing processes, magma joint clefts, scorched-iron binding hoops, and amethyst spikes).
 */
function buildSpineVertebraeAndSpikes(g, isLod1, basaltPaint, ironPaint) {
  // 4 vertebra centers arching in XY and curving gently in Z
  const segments = [
    { x0: 9, x1: 22, yBase: 7.5, zOff: -3.5, rEnd: 7.4, rWaist: 5.5, spikeH: 23, spikeR: 3.3, leanX: -5, leanZ: -1.5, grounded: true },
    { x0: 23, x1: 37, yBase: 12.2, zOff: 1.5, rEnd: 8.2, rWaist: 6.1, spikeH: 31, spikeR: 4.1, leanX: -2.5, leanZ: 0.8, grounded: false },
    { x0: 39, x1: 53, yBase: 12.0, zOff: 2.0, rEnd: 8.2, rWaist: 6.1, spikeH: 29, spikeR: 4.0, leanX: 2.5, leanZ: 1.0, grounded: false },
    { x0: 54, x1: 67, yBase: 7.5, zOff: -3.0, rEnd: 7.4, rWaist: 5.5, spikeH: 22, spikeR: 3.2, leanX: 5, leanZ: -1.5, grounded: true },
  ];

  // 1. Sculpt the 4 hourglass-waisted basalt vertebra bodies + lateral transverse wing processes
  for (let si = 0; si < segments.length; si += 1) {
    const seg = segments[si];
    const xm = (seg.x0 + seg.x1) * 0.5;
    const len = seg.x1 - seg.x0;

    for (let x = seg.x0; x <= seg.x1; x += 1) {
      const u = (x - seg.x0) / len; // 0..1 along vertebra length
      const endFlare = Math.pow(Math.abs(u - 0.5) * 2, 1.7);
      const rYZ = seg.rWaist + (seg.rEnd - seg.rWaist) * endFlare;
      const czLocal = CZ + seg.zOff;
      const cyLocal = seg.yBase;

      const yMin = seg.grounded ? 0 : Math.max(0, Math.floor(cyLocal - rYZ));
      const yMax = Math.ceil(cyLocal + rYZ + 1);
      const zMin = Math.floor(czLocal - rYZ - 1);
      const zMax = Math.ceil(czLocal + rYZ + 1);

      for (let z = zMin; z <= zMax; z += 1) {
        for (let y = yMin; y <= yMax; y += 1) {
          const dy = y - cyLocal;
          const dz = z - czLocal;
          // Grounded end segments flatten slightly onto y = 0 for rock-solid contact
          const effDy = seg.grounded && y <= 2 ? dy * 0.85 : dy;
          const d = Math.hypot(effDy, dz);
          if (d > rYZ) continue;

          const isScorchedHoop = Math.abs(x - xm) <= 1.2 && d > rYZ - 1.3;
          const isMagmaCrack = d > rYZ - 1.1 && (Math.abs(u - 0.14) < 0.08 || Math.abs(u - 0.86) < 0.08) && ((y + z) % 3 === 0);

          if (isScorchedHoop) {
            const isStud = !isLod1 && (Math.abs(dz) < 1.2 || Math.abs(dy) < 1.2);
            setV(g, x, y, z, isStud ? PAL.ironRivet : ironPaint(x, y, z), MAT_FORGED);
          } else if (isMagmaCrack) {
            setV(g, x, y, z, dy > 0 ? PAL.magmaGold : PAL.magmaOrange, MAT_EMISSIVE);
          } else if (y === 0) {
            setV(g, x, y, z, PAL.basaltAbyss, MAT_SOLID);
          } else {
            setV(g, x, y, z, basaltPaint(x, y, z), MAT_SOLID);
          }
        }
      }

      // Hollow out the longitudinal neural spinal canal through the center of each vertebra via g.clear()
      const canalR = 2.15;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dy = -2; dy <= 2; dy += 1) {
          if (Math.hypot(dy, dz) <= canalR) {
            clearV(g, x, cyLocal + 1.5 + dy, czLocal + dz);
          }
        }
      }
    }

    // Swept lateral transverse wing processes flaring out along +/-Z from each vertebra waist
    for (const zSide of [-1, 1]) {
      const wingReach = si === 1 || si === 2 ? 12.5 : 10.5;
      const czLocal = CZ + seg.zOff;
      strand(
        g,
        [
          [xm, seg.yBase, czLocal + zSide * 4],
          [xm + (si < 2 ? -2 : 2), seg.yBase - 1.5, czLocal + zSide * (wingReach * 0.6)],
          [xm + (si < 2 ? -4 : 4), Math.max(1, seg.yBase - 3.5), czLocal + zSide * wingReach],
        ],
        basaltPaint,
        2.0,
        MAT_SOLID,
      );
      // Glowing magma vein tip on the underside of each transverse process
      setV(g, xm + (si < 2 ? -3 : 3), Math.max(1, seg.yBase - 3), czLocal + zSide * (wingReach - 1), PAL.magmaOrange, MAT_EMISSIVE);
    }

    // Towering multi-faceted amethyst dorsal crystal spike erupting from the top of this vertebra
    buildAmethystDorsalSpike(
      g,
      {
        bx: xm,
        by: seg.yBase + seg.rWaist - 0.5,
        bz: CZ + seg.zOff,
        leanX: seg.leanX,
        leanZ: seg.leanZ,
        height: seg.spikeH,
        baseR: seg.spikeR,
      },
      isLod1,
    );
  }

  // 2. Incandescent magma-orange intervertebral joint discs & glowing fissures between the 4 vertebrae
  const joints = [
    { x: 22.5, y: 10.0, z: CZ - 1.0, r: 6.4 },
    { x: 38.0, y: 12.2, z: CZ + 1.8, r: 6.9 },
    { x: 53.5, y: 10.0, z: CZ - 0.5, r: 6.4 },
  ];
  for (const j of joints) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -Math.ceil(j.r); dz <= Math.ceil(j.r); dz += 1) {
        for (let dy = -Math.ceil(j.r); dy <= Math.ceil(j.r); dy += 1) {
          const d = Math.hypot(dy, dz);
          if (d > j.r || d < 2.2) continue; // Keep neural canal hollow through joints too
          const px = j.x + dx;
          const py = j.y + dy;
          const pz = j.z + dz;
          if (py < 1) continue;
          let mCol = PAL.magmaOrange;
          if (d > j.r - 1.1) mCol = PAL.magmaRed;
          else if (d < 3.6) mCol = PAL.magmaCore;
          else if (((Math.round(py) + Math.round(pz)) & 1) === 0) mCol = PAL.magmaGold;
          setV(g, px, py, pz, mCol, MAT_EMISSIVE);
        }
      }
    }
  }

  // 3. Heavy scorched-iron relic cradle claws anchoring the two arched center vertebrae down to y = 0
  for (const cxIron of [28, 48]) {
    for (const zSide of [-1, 1]) {
      strand(
        g,
        [
          [cxIron, 11, CZ + 2 + zSide * 6],
          [cxIron, 5, CZ + 2 + zSide * 9],
          [cxIron, 0, CZ + 2 + zSide * 10],
        ],
        ironPaint,
        1.55,
        MAT_FORGED,
      );
      // Grounded scorched-iron foot pad at y = 0..1
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          setV(g, cxIron + dx, 0, CZ + 2 + zSide * 10 + dz, PAL.ironDeep, MAT_FORGED);
        }
      }
    }
  }

  // Grounded iron end-caps bracing the two outer basalt vertebrae at y = 0
  for (const endX of [14, 62]) {
    for (let dz = -6; dz <= 6; dz += 1) {
      setV(g, endX, 0, CZ - 3 + dz, PAL.ironDeep, MAT_FORGED);
      setV(g, endX, 1, CZ - 3 + dz, ironPaint(endX, 1, CZ - 3 + dz), MAT_FORGED);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const basaltPaint = paint('ashlar', PAL.basaltMid);
  const ironPaint = paint('metal', PAL.ironMid);

  buildSpineVertebraeAndSpikes(g, isLod1, basaltPaint, ironPaint);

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
