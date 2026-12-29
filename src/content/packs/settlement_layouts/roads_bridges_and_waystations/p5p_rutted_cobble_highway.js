/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_rutted_cobble_highway.js
 * Phase 5 Wave P5A34 - c10_rdw_rutted_cobble_highway (带车辙鹅卵石官道段 / Rutted Cobble Highway).
 * Hard-surface micro-voxel civic highway segment sculpted at VS = 0.03m:
 * heavy dressed bluestone roadside curbstones and dry gravel shoulders grounded at y = 0,
 * staggered blue-grey and ochre-brown cobble paving with sand-filled joints, two deep continuous
 * longitudinal wagon-wheel ruts worn into the crowned roadbed, an inscribed stone milestone pillar
 * with a forged-iron marker clasp (metallic_forged) on the right verge, and a short bluestone
 * guard bollard with an iron tie-ring on the left curb. Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_rdw_rutted_cobble_highway';
export const id = entryId;

const VS = 0.03; // 3cm per voxel
const DIM_X = 96;
const DIM_Y = 42;
const DIM_Z = 84;

const SIZE_M = Object.freeze([2.76, 1.14, 2.40]);

export const spec = Object.freeze({
  id: entryId,
  name: '带车辙鹅卵石官道段',
  nameEn: 'Rutted Cobble Highway',
  category: 'furnishing',
  subCategory: 'rural_cobble_highway',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'road_segment',
      'cobble_highway',
      'milestone',
      'civic_infrastructure',
      'furnishing',
    ]),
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
  category: 'road_segment',
  subcategory: 'rutted_cobble_highway',
  functionalSlotType: 'imperial_highway_segment',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_highway_milestone_read',
      kind: 'inspect',
      role: 'read_highway_milestone',
      actionId: 'read_milestone_inscription',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0.42, y: 0, z: 0 }),
        yawRad: Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0.96, y: 0.78, z: 0 }),
        yawRad: Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0.34, y: 0, z: 0 }),
        yawRad: Math.PI * 0.5,
      }),
    }),
  ]),
});

const MAT_SOLID = 'ashlar';
const MAT_SAND = 'sand';
const MAT_STONE = 'stone';
const MAT_FORGED = 'forged_metal';

const PAL = Object.freeze({
  // Compacted sand-filled mortar joints & dry rut dust
  sandDark: 0x735b40,
  sandMid: 0x947958,
  sandLight: 0xb39670,
  rutDust: 0x856a4b,

  // Blue-grey & ochre-brown cobbles
  cobbleBlueDark: 0x4c5663,
  cobbleBlueMid: 0x677382,
  cobbleBlueLight: 0x8491a1,
  cobbleOchreDark: 0x6e5642,
  cobbleOchreMid: 0x8c7056,
  cobbleOchreLight: 0xa88b6d,
  cobbleGranite: 0x8f8a82,

  // Heavy dressed bluestone curbstones & guard bollard
  curbDark: 0x3e4752,
  curbMid: 0x566270,
  curbLight: 0x758394,
  curbCap: 0x8a97a6,

  // Carved milestone pillar limestone & incised lettering
  mileBase: 0x787670,
  mileMid: 0x9c988e,
  mileLight: 0xbab5aa,
  mileCarve: 0x383633,
  mileChisel: 0x57544e,

  // Forged-iron highway marker clasp & bollard tie-ring (metallic_forged)
  ironDark: 0x262a30,
  ironMid: 0x454d59,
  ironSpec: 0x7a8599,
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

function cellHash(ix, iz) {
  let h = (ix * 374761393 + iz * 668265263) ^ 0x5bf03635;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 1000;
}

/**
 * 1. Compacted sandy roadbed, dry gravel shoulders, and staggered blue-grey / ochre-brown cobbles
 * with two deep longitudinal wagon-wheel ruts carved along x = 31 and x = 64.
 */
function buildRuttedCobbleRoadbed(g, isLod1, sandPaint, bluePaint, ochrePaint, granitePaint) {
  const zMin = 2;
  const zMax = 81;
  const rutLeftX = 31;
  const rutRightX = 64;

  // Solid compacted sand & gravel foundation across full roadway width (x = 3..92, z = 2..81)
  for (let z = zMin; z <= zMax; z += 1) {
    // Subtle natural wagon weave along the highway length
    const rutSway = Math.sin(z * 0.085) * 0.85;
    const rl = rutLeftX + rutSway;
    const rr = rutRightX + rutSway;

    for (let x = 3; x <= 92; x += 1) {
      // Dry compacted verge outside curbstones (x = 3..6 and 89..92)
      if (x <= 6 || x >= 89) {
        const edgeDist = x <= 6 ? 7 - x : x - 88;
        const hVerge = Math.max(0, 3 - Math.floor(edgeDist * 0.7));
        for (let y = 0; y <= hVerge; y += 1) {
          setV(g, x, y, z, y === 0 ? PAL.sandDark : sandPaint(x, y, z), MAT_SAND);
        }
        continue;
      }

      // Curbstone footprint handled in buildBluestoneCurbs, just ensure y = 0..1 bed beneath
      if (x <= 12 || x >= 83) {
        setV(g, x, 0, z, PAL.sandDark, MAT_SAND);
        setV(g, x, 1, z, PAL.sandMid, MAT_SAND);
        continue;
      }

      // Roadway surface (x = 13..82): subtle central camber minus two deep longitudinal wheel ruts
      const normX = (x - 47.5) / 35;
      const camber = Math.round((1 - normX * normX) * 1.35);
      const dLeft = Math.abs(x - rl);
      const dRight = Math.abs(x - rr);
      const dRut = Math.min(dLeft, dRight);

      let bedTop = 3 + camber;
      let inRut = false;
      if (dRut < 3.4) {
        // Deep worn wheel rut depression
        bedTop = dRut < 1.8 ? 1 : 2;
        inRut = true;
      } else if (dRut < 5.0) {
        // Slightly pushed-up shoulder lip flanking the wheel rut
        bedTop = 4 + camber;
      }

      for (let y = 0; y <= bedTop; y += 1) {
        const col = y === 0
          ? PAL.sandDark
          : inRut && y === bedTop
            ? PAL.rutDust
            : sandPaint(x, y, z);
        setV(g, x, y, z, col, MAT_SAND);
      }

      // Running-bond staggered cobble courses laid atop the sandy bed
      const row = Math.floor((z - zMin) / 5);
      const rowLocalZ = (z - zMin) % 5;
      const xShift = (row & 1) === 0 ? 0 : 3;
      const colIdx = Math.floor((x - 13 + xShift) / 6);
      const cellLocalX = (x - 13 + xShift) % 6;

      // Leave 1-voxel sand-filled mortar seams between cobble stones
      const isMortarSeam = cellLocalX === 0 || rowLocalZ === 0;
      if (isMortarSeam) continue;

      const hVal = cellHash(colIdx, row);
      // Occasional broken/missing cobble pocket inside the wheel rut filled only with rut sand
      if (inRut && dRut < 1.9 && hVal % 4 === 0) continue;

      const isCorner = (cellLocalX === 1 || cellLocalX === 5) && (rowLocalZ === 1 || rowLocalZ === 4);
      const stoneTopOffset = isCorner ? 0 : (hVal % 7 === 0 ? 2 : 1);
      const stoneTop = inRut
        ? Math.min(bedTop + (isCorner ? 0 : 1), 3)
        : bedTop + stoneTopOffset;

      // Mix blue-grey basalt/slate, ochre-brown sandstone, and pale granite cobbles
      const toneMod = hVal % 10;
      const stonePaint = toneMod < 5 ? bluePaint : toneMod < 8 ? ochrePaint : granitePaint;
      const highlight = toneMod < 5 ? PAL.cobbleBlueLight : toneMod < 8 ? PAL.cobbleOchreLight : PAL.cobbleGranite;
      const shade = toneMod < 5 ? PAL.cobbleBlueDark : PAL.cobbleOchreDark;

      for (let y = bedTop + 1; y <= stoneTop; y += 1) {
        const col = inRut
          ? shade
          : y === stoneTop && !isCorner && !isLod1
            ? highlight
            : stonePaint(x, y, z);
        setV(g, x, y, z, col, MAT_STONE);
      }
    }
  }

  // Crisp worn rut-edge chips carved via g.clear() in LOD0 along a few rut joints
  if (!isLod1) {
    for (let z = 10; z <= 74; z += 16) {
      clearV(g, rutLeftX, 3, z);
      clearV(g, rutRightX, 3, z + 6);
    }
  }
}

/**
 * 2. Heavy dressed bluestone curbstones lining both sides of the highway (x = 7..12 and 83..88).
 */
function buildBluestoneCurbs(g, isLod1, curbPaint) {
  const zMin = 2;
  const zMax = 81;

  for (const xStart of [7, 83]) {
    const xEnd = xStart + 5;
    for (let z = zMin; z <= zMax; z += 1) {
      const blockIdx = Math.floor((z - zMin) / 13);
      const localZ = (z - zMin) % 13;
      const isJoint = localZ === 0 && z > zMin;
      const blockH = isJoint ? 6 : 8 + (blockIdx % 2 === 0 ? 0 : -1);

      for (let x = xStart; x <= xEnd; x += 1) {
        const isInnerEdge = (xStart === 7 && x === xEnd) || (xStart === 83 && x === xStart);
        const isOuterEdge = (xStart === 7 && x === xStart) || (xStart === 83 && x === xEnd);
        for (let y = 0; y <= blockH; y += 1) {
          // Chamfer top outer/inner curb arris slightly
          if (y === blockH && (isInnerEdge || isOuterEdge)) continue;
          let col;
          if (y <= 1) {
            col = PAL.curbDark;
          } else if (y === blockH) {
            col = PAL.curbCap;
          } else if (isInnerEdge && y >= blockH - 2) {
            col = PAL.curbLight;
          } else {
            col = curbPaint(x, y, z);
          }
          setV(g, x, y, z, col, MAT_SOLID);
        }
      }

      // Crisp chiselled mortar groove between curb blocks via g.clear()
      if (!isLod1 && isJoint) {
        for (let x = xStart + 1; x <= xEnd - 1; x += 1) {
          clearV(g, x, 7, z);
        }
      }
    }
  }
}

/**
 * 3. Inscribed stone imperial milestone pillar on the right curb (x = 86, z = 42)
 * + short bluestone roadside guard bollard with forged-iron tie-ring on the left curb (x = 9, z = 20).
 */
function buildMilestoneAndBollard(g, isLod1, milePaint, curbPaint, ironPaint) {
  const mx = 86;
  const mz = 42;

  // Stepped square plinth footing grounded at y = 0..11
  for (let y = 0; y <= 11; y += 1) {
    const half = y <= 8 ? 5 : 4;
    for (let dz = -half; dz <= half; dz += 1) {
      for (let dx = -half; dx <= half; dx += 1) {
        if (Math.abs(dx) === half && Math.abs(dz) === half && y > 8) continue;
        const col = y <= 2 ? PAL.curbDark : y === 11 ? PAL.mileLight : PAL.mileBase;
        setV(g, mx + dx, y, mz + dz, col, MAT_SOLID);
      }
    }
  }

  // Chamfered limestone milestone shaft rising from y = 12..34
  for (let y = 12; y <= 34; y += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) === 3 && Math.abs(dz) === 3) continue;
        const col = dx === -3 ? PAL.mileLight : milePaint(mx + dx, y, mz + dz);
        setV(g, mx + dx, y, mz + dz, col, MAT_SOLID);
      }
    }
  }

  // Domed rounded milestone crown cap (y = 35..37)
  for (let y = 35; y <= 37; y += 1) {
    const rCap = y === 35 ? 3.1 : y === 36 ? 2.4 : 1.4;
    const span = Math.ceil(rCap);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rCap) continue;
        setV(g, mx + dx, y, mz + dz, y === 37 ? PAL.mileLight : milePaint(mx + dx, y, mz + dz), MAT_SOLID);
      }
    }
  }

  // Recessed carved inscription tablet on the roadway-facing (-X) face (y = 18..31) via g.clear() + dark incised strokes
  if (!isLod1) {
    for (let y = 19; y <= 30; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        clearV(g, mx - 3, y, mz + dz);
      }
    }
    // Incised border & numeral strokes ("III" + imperial bar) on recessed face (mx - 2)
    for (let dz = -2; dz <= 2; dz += 1) {
      setV(g, mx - 2, 30, mz + dz, PAL.mileChisel, MAT_SOLID);
      setV(g, mx - 2, 19, mz + dz, PAL.mileChisel, MAT_SOLID);
      setV(g, mx - 2, 27, mz + dz, PAL.mileCarve, MAT_SOLID);
      setV(g, mx - 2, 22, mz + dz, PAL.mileCarve, MAT_SOLID);
    }
    for (let y = 23; y <= 26; y += 1) {
      setV(g, mx - 2, y, mz - 2, PAL.mileCarve, MAT_SOLID);
      setV(g, mx - 2, y, mz, PAL.mileCarve, MAT_SOLID);
      setV(g, mx - 2, y, mz + 2, PAL.mileCarve, MAT_SOLID);
    }
  }

  // Forged-iron collar band & side lantern/waymark ring mounted around the milestone neck (y = 15..16)
  for (let y = 15; y <= 16; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= 3.1 && d <= 4.1 && Math.abs(dx) <= 3 && Math.abs(dz) <= 3) {
          setV(g, mx + dx, y, mz + dz, y === 16 ? PAL.ironSpec : ironPaint(mx + dx, y, mz + dz), MAT_FORGED);
        }
      }
    }
  }
  // Protruding iron waymark ring on the front-side corner
  for (let dy = -1; dy <= 1; dy += 1) {
    setV(g, mx - 4, 15 + dy, mz, dy === 1 ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
  }
  setV(g, mx - 5, 14, mz, PAL.ironDark, MAT_FORGED);
  setV(g, mx - 5, 16, mz, PAL.ironDark, MAT_FORGED);

  // Short chamfered bluestone guard bollard on the opposite left curb (x = 9, z = 20, y = 0..19)
  const bx = 9;
  const bz = 20;
  for (let y = 0; y <= 19; y += 1) {
    const rad = y >= 17 ? 2.5 - (y - 16) * 0.55 : 2.6;
    const span = Math.ceil(rad);
    for (let dz = -span; dz <= span; dz += 1) {
      for (let dx = -span; dx <= span; dx += 1) {
        if (Math.hypot(dx, dz) > rad) continue;
        const col = y >= 17 ? PAL.curbCap : curbPaint(bx + dx, y, bz + dz);
        setV(g, bx + dx, y, bz + dz, col, MAT_SOLID);
      }
    }
  }
  // Forged-iron tie-ring & collar band on the guard bollard (y = 13..14)
  for (let dz = -3; dz <= 3; dz += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 2.3 && d <= 3.15) {
        setV(g, bx + dx, 14, bz + dz, ironPaint(bx + dx, 14, bz + dz), MAT_FORGED);
      }
    }
  }
  setV(g, bx + 3, 14, bz, PAL.ironSpec, MAT_FORGED);
  setV(g, bx + 4, 13, bz, PAL.ironMid, MAT_FORGED);
  setV(g, bx + 4, 12, bz, PAL.ironDark, MAT_FORGED);
  setV(g, bx + 3, 12, bz, PAL.ironDark, MAT_FORGED);
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const sandPaint = paint('ashlar', PAL.sandMid);
  const bluePaint = paint('ashlar', PAL.cobbleBlueMid);
  const ochrePaint = paint('ashlar', PAL.cobbleOchreMid);
  const granitePaint = paint('ashlar', PAL.cobbleGranite);
  const curbPaint = paint('ashlar', PAL.curbMid);
  const milePaint = paint('ashlar', PAL.mileMid);
  const ironPaint = paint('metal', PAL.ironMid);

  buildRuttedCobbleRoadbed(g, isLod1, sandPaint, bluePaint, ochrePaint, granitePaint);
  buildBluestoneCurbs(g, isLod1, curbPaint);
  buildMilestoneAndBollard(g, isLod1, milePaint, curbPaint, ironPaint);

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
