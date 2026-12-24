import { grid, paint, strand, lathe, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'u_sec_curb_bollard_iron_pair';
export const VOXEL_SIZE = 0.05;

const W = 32; // 1.60m
const H = 19; // 0.95m
const D = 10; // 0.50m

export const spec = Object.freeze({
  id: entryId,
  nameZh: '铸铁链环路沿护柱双联',
  subGroup: 'curb_step',
  worldRole: 'street_prop',
  zones: Object.freeze(['commercial', 'plaza', 'harbor']),
  footprintM: Object.freeze([1.6, 0.95, 0.5]),
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([W, H, D]),
  dryShell: true,
});

function hash2(x, z, seed = 11) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const stoneCurb = paint('ashlar', 0x6e7378, { blockW: 8, blockD: 5, courseH: 2, variance: 0.06 });
const stonePlinth = paint('ashlar', 0x7b8085, { blockW: 6, blockD: 6, courseH: 2, variance: 0.05 });
const ironBody = paint('metal', 0x2f343a, { variance: 0.06 });
const ironTrim = paint('metal', 0x464d56, { variance: 0.05 });
const ironRust = paint('metal', 0x4f3b31, { variance: 0.05 });
const brassPin = paint('metal', 0x9b7a44, { variance: 0.05 });
const soilGrit = paint('plaster', 0x4e463b, { variance: 0.06 });
const mossColor = paint('plaster', 0x3d4d34, { variance: 0.07 });

function isBaseChamfer(x, z) {
  return (x === 0 || x === W - 1) && (z === 0 || z === D - 1);
}

function buildBollard(g, cx, cz, eyeDir) {
  // Grounded dressed stone plinth pad with chamfered corners (y = 2..3)
  for (let z = cz - 3; z <= cz + 3; z++) {
    for (let x = cx - 3; x <= cx + 3; x++) {
      if (z < 0 || z >= D || x < 0 || x >= W) continue;
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx === 3 && dz === 3) continue; // chamfer corners
      g.set(x, 2, z, stonePlinth(x, 2, z), 'ashlar');
      if (dx <= 2 && dz <= 2) {
        const edgeWear = (dx === 2 || dz === 2) ? stoneCurb(x, 3, z) : stonePlinth(x, 3, z);
        g.set(x, 3, z, edgeWear, 'stone');
      }
    }
  }

  // Four corner anchor bolts seated on plinth pad
  for (const bx of [cx - 2, cx + 2]) {
    for (const bz of [cz - 2, cz + 2]) {
      g.set(bx, 3, bz, ironTrim(bx, 3, bz), 'forged_metal');
      g.set(bx, 4, bz, brassPin(bx, 4, bz), 'brass');
    }
  }

  // Sculpted cast-iron bollard via lathe profiles
  // Wide molded foot flange seated solidly on stone plinth (y = 3..4)
  lathe(g, cx, cz, [
    [3, 2.3],
    [4, 2.2],
    [5, 1.7],
  ], ironTrim, 'forged_metal');

  // Lower drum & slight rust ring at base seam
  lathe(g, cx, cz, [
    [5, 1.75],
    [6, 1.55],
    [7, 1.45],
  ], ironBody, 'iron');
  for (let z = cz - 2; z <= cz + 2; z++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      if (Math.hypot(x - cx, z - cz) <= 2.2 && hash2(x, z, 37) > 0.62) {
        if (g.get(x, 4, z) !== 0) g.set(x, 4, z, ironRust(x, 4, z), 'iron');
      }
    }
  }

  // Molded mid-belly collar bead
  lathe(g, cx, cz, [
    [8, 1.9],
    [8, 1.9],
  ], ironTrim, 'forged_metal');

  // Tapered main shaft
  lathe(g, cx, cz, [
    [9, 1.35],
    [11, 1.25],
    [13, 1.15],
  ], ironBody, 'iron');

  // Upper chain-mount collar + subtle brass accent band
  lathe(g, cx, cz, [
    [14, 1.65],
    [14, 1.65],
  ], ironTrim, 'forged_metal');
  lathe(g, cx, cz, [
    [15, 1.1],
    [15, 1.1],
  ], brassPin, 'brass');

  // Domed finial cap reaching y = 18 (0.95m top)
  lathe(g, cx, cz, [
    [16, 1.45],
    [17, 1.1],
    [18, 0.5],
  ], ironBody, 'iron');
  g.set(cx, 18, cz, ironTrim(cx, 18, cz), 'forged_metal');

  // Inward-facing forged iron clevis eye-lug for chain attachment at y = 13..15
  const lx = cx + eyeDir * 2;
  g.set(cx + eyeDir * 1, 14, cz, ironTrim(cx + eyeDir * 1, 14, cz), 'forged_metal');
  g.set(lx, 13, cz, ironTrim(lx, 13, cz), 'forged_metal');
  g.set(lx, 14, cz, ironBody(lx, 14, cz), 'iron');
  g.set(lx, 15, cz, ironTrim(lx, 15, cz), 'forged_metal');
  // Clevis pin
  g.set(lx, 14, cz - 1, brassPin(lx, 14, cz - 1), 'brass');
  g.set(lx, 14, cz + 1, brassPin(lx, 14, cz + 1), 'brass');
}

export function build(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VOXEL_SIZE);

  // Solid grounded chamfered bluestone curb base (y = 0..1)
  for (let z = 0; z < D; z++) {
    for (let x = 0; x < W; x++) {
      if (isBaseChamfer(x, z)) continue;
      // Subtle weathered mortar groove along middle curb joints
      const isJoint = x === 10 || x === 21;
      const baseCol = isJoint ? soilGrit(x, 0, z) : stoneCurb(x, 0, z);
      g.set(x, 0, z, baseCol, isJoint ? 'soil' : 'ashlar');

      // Upper curb slab with chamfered front/back lip
      if (z === 0 || z === D - 1) {
        if (x % 3 !== 0 || hash2(x, z, 5) > 0.35) {
          g.set(x, 1, z, stoneCurb(x, 1, z), 'stone');
        }
      } else {
        const isEdgeCrack = isJoint && hash2(x, z, 19) > 0.45;
        g.set(x, 1, z, isEdgeCrack ? soilGrit(x, 1, z) : stoneCurb(x, 1, z), isEdgeCrack ? 'soil' : 'ashlar');
      }
    }
  }

  // Scattered moss and dry urban grit along base seams
  for (let x = 1; x < W - 1; x++) {
    for (const z of [1, D - 2]) {
      const n = hash2(x, z, 71);
      if (n > 0.84) {
        g.set(x, 2, z, mossColor(x, 2, z), 'foliage');
      } else if (n < 0.14) {
        g.set(x, 1, z, soilGrit(x, 1, z), 'soil');
      }
    }
  }

  // Two cast-iron bollards centered along Z (cz = 4) and spaced symmetrically along X
  const cx1 = 6;
  const cx2 = 25;
  const cz = 4;
  buildBollard(g, cx1, cz, 1);
  buildBollard(g, cx2, cz, -1);

  // Subtle recessed curb drain channel stone trim connecting the two plinths
  for (let x = cx1 + 4; x <= cx2 - 4; x++) {
    g.set(x, 2, cz - 1, stoneCurb(x, 2, cz - 1), 'stone');
    g.set(x, 2, cz, stonePlinth(x, 2, cz), 'ashlar');
    g.set(x, 2, cz + 1, stoneCurb(x, 2, cz + 1), 'stone');
  }

  // Heavy sagging catenary iron chain connecting left eye-lug (x=8,y=14,z=4) to right eye-lug (x=23,y=14,z=4)
  // Strictly 6-connected (face-adjacent) so zero diagonal/floating link gaps appear from any angle.
  const startX = cx1 + 2;
  const endX = cx2 - 2;
  const span = endX - startX;
  const setLink = (x, y, z, colFn, mat = 'iron') => {
    if (x < 0 || x >= W || y < 0 || y >= H || z < 0 || z >= D) return;
    g.set(x, y, z, colFn(x, y, z), mat);
  };

  let prevY = 14;
  for (let x = startX; x <= endX; x++) {
    const t = (x - startX) / span;
    const sag = 5.6 * 4 * t * (1 - t); // dips smoothly from y=14 down to y~8.4 at midspan
    const y = Math.round(14 - sag);

    // Bridge any vertical drop face-to-face so no diagonal-only link breaks occur
    const yMin = Math.min(prevY, y);
    const yMax = Math.max(prevY, y);
    for (let yy = yMin; yy <= yMax; yy++) {
      const rust = hash2(x, yy, 89) > 0.72;
      setLink(x, yy, cz, rust ? ironRust : ironBody, 'iron');
    }

    // Alternating forged link shoulders tightly anchored to the continuous spine
    const stepIdx = x - startX;
    if (stepIdx > 0 && stepIdx < span) {
      if (stepIdx % 2 === 0) {
        // Vertical forged link thickening (sits squarely under spine voxel)
        setLink(x, y - 1, cz, ironTrim, 'forged_metal');
      } else {
        // Horizontal forged link thickening (face-adjacent on +Z/-Z of spine voxel)
        const rustZ = hash2(x, y, 47) > 0.5;
        setLink(x, y, cz + 1, ironTrim, 'forged_metal');
        setLink(x, y, cz - 1, rustZ ? ironRust : ironTrim, rustZ ? 'iron' : 'forged_metal');
      }
    }
    prevY = y;
  }

  return finish(id, g, ctx, {
    entryId,
    spec,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
