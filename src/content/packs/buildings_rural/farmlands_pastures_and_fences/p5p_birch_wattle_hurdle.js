/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_birch_wattle_hurdle.js
 * Phase 5 Wave P5A30 - c10_frm_birch_wattle_hurdle (白桦编条矮篱笆 / Birch Wattle Hurdle).
 * Hard-surface micro-voxel rural farmland fence hurdle sculpted at VS = 0.02m (1/50m):
 * seven mottled white-birch vertical stakes grounded at y = 0, eleven alternating sine-wave
 * courses of woven willow and split-birch rods with real open weave gaps (refined via g.clear()),
 * a double-helix twisted willow top coping rail, splayed diagonal timber end-braces with forged-iron
 * staple pins (forged_metal), and weathered fieldstones wedging the stake footings.
 * Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_frm_birch_wattle_hurdle';
export const id = entryId;

const VS = 0.02; // 1/50m per voxel
const DIM_X = 96;
const DIM_Y = 54;
const DIM_Z = 28;

const CZ = 14;

const SIZE_M = Object.freeze([1.84, 0.96, 0.48]);

export const spec = Object.freeze({
  id: entryId,
  name: '白桦编条矮篱笆',
  nameEn: 'Birch Wattle Hurdle',
  category: 'furnishing',
  subCategory: 'rural_wattle_fence',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['rural_fence', 'wattle_hurdle', 'birch_wood', 'farmland_prop', 'furnishing']),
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
  category: 'rural_fence',
  subcategory: 'birch_wattle_hurdle',
  functionalSlotType: 'farmland_boundary_hurdle',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_wattle_hurdle_front',
      kind: 'inspect',
      role: 'inspect_or_move_hurdle',
      actionId: 'inspect_fence_hurdle',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.72 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.62, z: 0.18 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.78 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'timber';
const MAT_STONE = 'ashlar';
const MAT_FORGED = 'forged_metal';
const MAT_FABRIC = 'fabric';

const PAL = Object.freeze({
  // Mottled white-birch upright stakes & dark horizontal lenticel bark bands
  birchCream: 0xebe4d5,
  birchPale: 0xd9cfbc,
  birchTan: 0xb89c78,
  birchLenticel: 0x3d3630,
  birchCutTop: 0xc9a371,

  // Woven supple willow, osier & split-birch rods
  willowGold: 0xbd8e55,
  willowHoney: 0xcfa56e,
  willowAmber: 0x996538,
  osierBark: 0x6e482b,
  sapwoodLight: 0xdec08c,

  // Hemp lashing twine
  hempMid: 0xb08d57,
  hempDark: 0x87683a,

  // Grounded fieldstones wedging the stake footings
  stoneWarm: 0x877d6e,
  stoneGrey: 0x676b73,
  stoneDark: 0x47494f,

  // Forged-iron brace staple pins (forged_metal)
  ironDark: 0x2c3038,
  ironMid: 0x4d5463,
  ironSpec: 0x7b8599,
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

const STAKE_XS = [11, 23, 35, 48, 61, 73, 85];

/**
 * 1. Seven mottled white-birch vertical stakes grounded firmly at y = 0..47.
 */
function buildBirchStakes(g, isLod1, birchPaint) {
  for (let si = 0; si < STAKE_XS.length; si += 1) {
    const sx = STAKE_XS[si];
    const isEndPost = si === 0 || si === STAKE_XS.length - 1;
    const topY = isEndPost ? 47 : 43 + (si % 2);
    const rad = isEndPost ? 2.15 : 1.55;
    const span = Math.ceil(rad);

    for (let y = 0; y <= topY; y += 1) {
      // Very subtle hand-split organic bow
      const zSway = isEndPost ? 0 : Math.sin(y * 0.12 + si * 1.7) * 0.25;
      const isLenticel = !isLod1 && y > 3 && y < topY - 2 && ((y + si * 3) % 7 === 0);

      for (let dz = -span; dz <= span; dz += 1) {
        for (let dx = -span; dx <= span; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > rad) continue;
          const px = sx + dx;
          const pz = CZ + zSway + dz;

          if (y === topY || y === topY - 1) {
            setV(g, px, y, pz, d < rad * 0.7 ? PAL.birchCutTop : PAL.birchTan, MAT_SOLID);
          } else if (isLenticel && d > rad - 0.85 && Math.abs(dx) <= 1) {
            setV(g, px, y, pz, PAL.birchLenticel, MAT_SOLID);
          } else if (y <= 2) {
            setV(g, px, y, pz, PAL.osierBark, MAT_SOLID);
          } else {
            setV(g, px, y, pz, birchPaint(px, y, pz), MAT_SOLID);
          }
        }
      }
    }

    // Hand-carved lifting grip notch near the top of both heavy end posts via g.clear()
    if (isEndPost) {
      for (let dz = -2; dz <= 2; dz += 1) {
        clearV(g, sx + (si === 0 ? -2 : 2), topY - 4, CZ + dz);
      }
    }
  }
}

/**
 * 2. Eleven alternating sine-wave courses of woven willow & birch rods (y = 5..38)
 * plus a double-helix twisted top coping rail (y = 39..43).
 */
function buildWovenWattleRodsAndCoping(g, isLod1, willowPaintA, willowPaintB, osierPaint) {
  const courseYs = [5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35, 38];
  const xStart = STAKE_XS[0] - 2;
  const xEnd = STAKE_XS[STAKE_XS.length - 1] + 2;

  for (let ci = 0; ci < courseYs.length; ci += 1) {
    const cy = courseYs[ci];
    const phase = ci % 2 === 0 ? 1 : -1;
    const rodPaint = ci % 3 === 0 ? willowPaintA : ci % 3 === 1 ? willowPaintB : osierPaint;

    for (let x = xStart; x <= xEnd; x += 1) {
      // Smooth sine weave alternating cleanly in front (+Z) and behind (-Z) the 7 stakes (period = 24 voxels)
      const stakeProgress = (x - STAKE_XS[0]) / 12.33;
      const weaveZ = CZ + phase * Math.cos(stakeProgress * Math.PI) * 2.35;
      const organicY = cy + Math.sin(x * 0.14 + ci * 1.1) * 0.35;

      // Taper slightly at the outer cut rod tips
      const edgeDist = Math.min(x - xStart, xEnd - x);
      const rRod = edgeDist < 2 ? 0.85 : 1.05;

      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.hypot(dy, dz) > rRod) continue;
          const py = organicY + dy;
          const pz = weaveZ + dz;
          const col = edgeDist === 0 ? PAL.sapwoodLight : rodPaint(x, py, pz);
          setV(g, x, py, pz, col, MAT_SOLID);
        }
      }
    }

    // Explicitly refine clean narrow air-slit sightlines between upper weave courses via g.clear()
    if (ci >= 2 && ci <= courseYs.length - 2) {
      for (let si = 0; si < STAKE_XS.length - 1; si += 1) {
        const midX = Math.round((STAKE_XS[si] + STAKE_XS[si + 1]) * 0.5);
        clearV(g, midX, cy - 1, CZ);
      }
    }
  }

  // Double-helix twisted willow top coping rail (顶缘扭绞压条) spanning x = 9..87 at y = 40..43
  for (let x = xStart; x <= xEnd; x += 1) {
    const ang = (x - xStart) * 0.42;
    for (let strandIdx = 0; strandIdx < 2; strandIdx += 1) {
      const a = ang + strandIdx * Math.PI;
      const ty = 41.2 + Math.sin(a) * 1.1;
      const tz = CZ + Math.cos(a) * 1.75;
      const sPaint = strandIdx === 0 ? willowPaintA : osierPaint;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          if (Math.hypot(dy, dz) > 1.05) continue;
          setV(g, x, ty + dy, tz + dz, sPaint(x, ty + dy, tz + dz), MAT_SOLID);
        }
      }
    }
  }

  // Hemp twine end-bindings cinching the coping rail to both outer birch end posts
  for (const ex of [STAKE_XS[0], STAKE_XS[STAKE_XS.length - 1]]) {
    for (let y = 39; y <= 43; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d >= 1.9 && d <= 2.95) {
            setV(g, ex + dx, y, CZ + dz, (y & 1) === 0 ? PAL.hempMid : PAL.hempDark, MAT_FABRIC);
          }
        }
      }
    }
  }
}

/**
 * 3. Splayed diagonal timber end-braces pinned with forged-iron staples + grounded fieldstones at y = 0.
 */
function buildEndBracesAndFieldstones(g, isLod1, birchPaint, ironPaint, stoneWarmPaint, stoneGreyPaint) {
  // Splayed diagonal birch A-frame foot braces on both ends (x = 11 and x = 85)
  for (const ex of [STAKE_XS[0], STAKE_XS[STAKE_XS.length - 1]]) {
    for (const zSide of [-1, 1]) {
      const footZ = CZ + zSide * 10;
      // Diagonal brace rising from grounded foot at y = 0 to the end post at y = 24
      strand(
        g,
        [
          [ex, 0, footZ],
          [ex, 12, CZ + zSide * 5.5],
          [ex, 24, CZ + zSide * 1.5],
        ],
        birchPaint,
        1.45,
        MAT_SOLID,
      );
      // Grounded horizontal sleeper foot shoe at y = 0..2
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          setV(g, ex + dx, 0, footZ + dz, PAL.osierBark, MAT_SOLID);
          setV(g, ex + dx, 1, footZ + dz, birchPaint(ex + dx, 1, footZ + dz), MAT_SOLID);
        }
      }
      // Hammered forged-iron staple bracket pinning the diagonal brace to the vertical stake
      for (let dy = -1; dy <= 1; dy += 1) {
        setV(g, ex - 2, 23 + dy, CZ + zSide * 2, ironPaint(ex - 2, 23 + dy, CZ + zSide * 2), MAT_FORGED);
        setV(g, ex + 2, 23 + dy, CZ + zSide * 2, ironPaint(ex + 2, 23 + dy, CZ + zSide * 2), MAT_FORGED);
      }
      setV(g, ex, 24, CZ + zSide * 3, PAL.ironSpec, MAT_FORGED);
      // Grounded iron anchor pin at the diagonal foot
      setV(g, ex, 2, footZ + zSide * 2, ironPaint(ex, 2, footZ + zSide * 2), MAT_FORGED);
      setV(g, ex, 1, footZ + zSide * 2, PAL.ironDark, MAT_FORGED);
      setV(g, ex, 0, footZ + zSide * 2, PAL.ironDark, MAT_FORGED);
    }
  }

  // Grounded weathered fieldstones wedging the stake bases firmly at y = 0..4
  const stones = [
    { x: 15, z: CZ + 4, rx: 3.1, ry: 2.4, rz: 2.6, warm: true },
    { x: 25, z: CZ - 4, rx: 2.8, ry: 2.1, rz: 2.4, warm: false },
    { x: 46, z: CZ + 4, rx: 3.4, ry: 2.6, rz: 2.8, warm: true },
    { x: 51, z: CZ - 4, rx: 2.9, ry: 2.2, rz: 2.5, warm: false },
    { x: 71, z: CZ + 4, rx: 2.7, ry: 2.0, rz: 2.3, warm: false },
    { x: 81, z: CZ - 4, rx: 3.2, ry: 2.5, rz: 2.7, warm: true },
  ];

  for (let i = 0; i < stones.length; i += 1) {
    const st = stones[i];
    const sPaint = st.warm ? stoneWarmPaint : stoneGreyPaint;
    const x0 = Math.floor(st.x - st.rx);
    const x1 = Math.ceil(st.x + st.rx);
    const z0 = Math.floor(st.z - st.rz);
    const z1 = Math.ceil(st.z + st.rz);
    const y1 = Math.ceil(st.ry * 1.8);

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - st.x) / st.rx;
        const dz = (z - st.z) / st.rz;
        for (let y = 0; y <= y1; y += 1) {
          const dy = (y - st.ry * 0.55) / (st.ry * 1.1);
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            setV(g, x, y, z, y === 0 ? PAL.stoneDark : sPaint(x, y, z), MAT_STONE);
          }
        }
      }
    }
  }

  // Small extra cobbles beside the end braces (LOD0 micro-detail)
  if (!isLod1) {
    for (const [px, pz] of [
      [19, CZ + 3],
      [37, CZ - 3],
      [60, CZ + 3],
      [78, CZ - 3],
    ]) {
      setV(g, px, 0, pz, PAL.stoneDark, MAT_STONE);
      setV(g, px, 1, pz, PAL.stoneWarm, MAT_STONE);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const birchPaint = paint('timber', PAL.birchPale);
  const willowPaintA = paint('timber', PAL.willowGold);
  const willowPaintB = paint('timber', PAL.willowHoney);
  const osierPaint = paint('timber', PAL.willowAmber);
  const ironPaint = paint('metal', PAL.ironMid);
  const stoneWarmPaint = paint('ashlar', PAL.stoneWarm);
  const stoneGreyPaint = paint('ashlar', PAL.stoneGrey);

  buildBirchStakes(g, isLod1, birchPaint);
  buildWovenWattleRodsAndCoping(g, isLod1, willowPaintA, willowPaintB, osierPaint);
  buildEndBracesAndFieldstones(g, isLod1, birchPaint, ironPaint, stoneWarmPaint, stoneGreyPaint);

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
