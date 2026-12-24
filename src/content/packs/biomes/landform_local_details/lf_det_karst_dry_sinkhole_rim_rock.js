/**
 * @file src/content/packs/biomes/landform_local_details/lf_det_karst_dry_sinkhole_rim_rock.js
 * Wave BLD-LANDFORM-DETAIL-42, Slice L04:
 * Dry Sinkhole Rim Rock (干涸天坑边缘崩岩).
 * Strictly dry-shell formation at 0.0625m voxel scale (16 voxels = 1.0m).
 * Zero water, zero three imports, canonical material keys only.
 */

import { grid, paint, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'lf_det_karst_dry_sinkhole_rim_rock';
const VS = 0.0625;

function hash2(x, z, seed = 509) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function blendHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  );
}

export function build(opts = {}) {
  const ctx = typeof opts === 'object' && opts !== null ? opts : {};
  const W = 96; // 6.0m
  const H = 64; // 4.0m
  const D = 84; // 5.25m

  const g = grid(W, H, D, VS);
  g.materialKeys = [];
  g._matIndexByKey.clear();

  const limeWeathered = paint('ashlar', 0xb6b9b0, { courseH: 6, blockW: 16, mortar: false, variance: 0.06 });
  const limeFreshBreak = paint('ashlar', 0xd6c7ae, { courseH: 5, blockW: 14, mortar: false, variance: 0.05 });
  const limeShadow = paint('plaster', 0x676b66, { variance: 0.06 });
  const soilLoam = paint('plaster', 0x5c4734, { variance: 0.07 });
  const mossCap = paint('scale', 0x456930, { variance: 0.08 });
  const mossBright = paint('scale', 0x66843d, { variance: 0.07 });
  const rootBark = paint('timber', 0x4a3423, { variance: 0.06 });

  const cx = 48;

  // Helper returning the curved sinkhole lip Z coordinate for any X
  const getLipZ = (x) => {
    const nx = (x - cx) / 40;
    return 33 + nx * nx * 24 + Math.sin(x * 0.16) * 1.6;
  };

  // Grounded crescent rim-rock base and dry collapse bowl floor (zero water)
  for (let z = 6; z < D - 6; z++) {
    for (let x = 6; x < W - 6; x++) {
      const nx = (x - cx) / 41;
      const nz = (z - 42) / 35;
      const edgeWarp =
        Math.sin(x * 0.13 + z * 0.11) * 0.09 +
        Math.cos(x * 0.25 - z * 0.21) * 0.06;
      const r = Math.sqrt(nx * nx + nz * nz) + edgeWarp;
      if (r > 1.0) continue;

      const lipZ = getLipZ(x);
      const distFromLip = z - lipZ;

      if (distFromLip <= 0) {
        // Natural sloping rear rock mass (avoids flat cookie-cutter vertical back wall)
        const rearEdgeT = Math.max(0, Math.min(1, (z - 10) / 14));
        const rearFalloff = r > 0.72 ? Math.max(0.22, 1 - (r - 0.72) / 0.28 * 0.78) : 1.0;
        const backSlope = 0.55 + 0.45 * Math.sin(rearEdgeT * Math.PI * 0.5);
        const strataRipple = Math.sin(x * 0.14) * 2.5 + Math.cos(z * 0.18) * 1.8;
        const rawTop = (44 + strataRipple + Math.min(1, (-distFromLip) / 14) * 7) * Math.min(rearFalloff, backSlope + 0.2);
        const topY = Math.max(6, Math.min(H - 8, Math.round(rawTop)));

        for (let y = 0; y <= topY; y++) {
          // Stepped horizontal limestone bedding recess along the back flank
          const bedInset = Math.floor(Math.sin(y * 0.35 + x * 0.09) * 1.2);
          if (z < 12 + Math.max(0, bedInset) && y > 10 && y < topY - 4) continue;

          // Recessed undercut notch beneath the overhanging fractured rim lip
          const isUndercut = distFromLip > -8 && y >= 11 && y <= 31;
          if (isUndercut && distFromLip > -4.5 + Math.sin(x * 0.25) * 1.1) continue;

          // Vertical tension crack fissures slicing the overhanging slabs
          const inTensionCrack =
            y > 32 &&
            distFromLip > -9 &&
            (Math.abs(x - 32) < 1.0 || Math.abs(x - 63) < 1.0);
          if (inTensionCrack && distFromLip > -4.5) continue;

          let col;
          let mat = 'stone';
          if (y === topY) {
            const isMoss = hash2(x, z, 83) > 0.28 || distFromLip > -5;
            col = isMoss ? (hash2(x, z, 97) > 0.45 ? mossCap(x, y, z) : mossBright(x, y, z)) : soilLoam(x, y, z);
            mat = isMoss ? 'foliage' : 'soil';
          } else if (y === topY - 1 || y === topY - 2) {
            col = soilLoam(x, y, z);
            mat = 'soil';
          } else if (y < 32 && distFromLip > -7) {
            col = limeShadow(x, y, z);
          } else if (distFromLip > -3.5 && y > 32) {
            col = limeFreshBreak(x, y, z);
          } else {
            col = limeWeathered(x, y, z);
          }

          if (y === 0) col = blendHex(col, 0x353833, 0.35);
          g.set(x, y, z, col, mat);
        }
      } else {
        // Dry collapse apron & scree slope in front of the lip (grounded firmly at y = 0)
        const fallT = Math.max(0, 1 - distFromLip / 26);
        const floorY = Math.max(1, Math.round(fallT * fallT * 10 + Math.sin(x * 0.22 + z * 0.19) * 1.4));
        for (let y = 0; y <= floorY; y++) {
          const isTop = y === floorY;
          const isMoss = isTop && distFromLip < 9 && hash2(x, z, 67) > 0.48;
          const col = isMoss
            ? mossCap(x, y, z)
            : (isTop ? limeShadow(x, y, z) : blendHex(soilLoam(x, y, z), 0x3b332b, 0.25));
          g.set(x, y, z, col, isMoss ? 'foliage' : (isTop ? 'stone' : 'soil'));
        }
      }
    }
  }

  // Overhanging fractured limestone rim slabs projecting over the dry collapse lip
  const overhangs = [
    { x0: 19, x1: 31, y0: 36, y1: 47, proj: 7 },
    { x0: 33, x1: 49, y0: 34, y1: 49, proj: 9 },
    { x0: 51, x1: 62, y0: 36, y1: 48, proj: 8 },
    { x0: 64, x1: 76, y0: 36, y1: 46, proj: 7 },
  ];
  for (const oh of overhangs) {
    for (let x = oh.x0; x <= oh.x1; x++) {
      const baseLipZ = Math.round(getLipZ(x));
      const mid = (oh.x0 + oh.x1) * 0.5;
      const span = (oh.x1 - oh.x0) * 0.5;
      const edgeScale = 1 - Math.pow(Math.abs(x - mid) / Math.max(1, span), 3) * 0.35;
      const pLen = Math.round(oh.proj * edgeScale);

      for (let dz = -2; dz <= pLen; dz++) {
        const z = baseLipZ + dz;
        if (z < 6 || z >= D - 6) continue;
        const drop = Math.max(0, dz) * 0.22;
        const topY = Math.round(oh.y1 - drop);
        const botY = Math.round(oh.y0 + Math.max(0, dz - 2) * 0.55);
        for (let y = botY; y <= topY; y++) {
          let col;
          let mat = 'stone';
          if (y === topY) {
            col = dz > pLen - 2 ? limeFreshBreak(x, y, z) : mossCap(x, y, z);
            mat = dz > pLen - 2 ? 'stone' : 'foliage';
          } else if (dz >= pLen - 1) {
            col = limeFreshBreak(x, y, z);
          } else {
            col = limeWeathered(x, y, z);
          }
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // Grounded angular limestone scree blocks clustered asymmetrically at the dry collapse base
  const scree = [
    [27, 48, 6.2, 5.2, 5.0, true],
    [39, 44, 7.0, 5.8, 5.4, false],
    [52, 50, 5.4, 4.6, 4.8, true],
    [64, 47, 5.8, 5.0, 5.0, true],
    [46, 56, 4.8, 3.8, 4.2, false],
    [33, 58, 4.2, 3.4, 3.8, true],
    [58, 59, 4.6, 3.4, 3.8, false],
    [22, 56, 4.0, 3.6, 3.6, false],
    [71, 54, 4.4, 3.4, 3.8, true],
    [48, 40, 5.5, 4.8, 4.8, false],
  ];
  for (const [bx, bz, rx, ry, rz, fresh] of scree) {
    const pFn = fresh ? limeFreshBreak : limeWeathered;
    for (let y = 0; y <= Math.ceil(ry * 2.1); y++) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          const t = 1 - Math.max(0, y - ry) / (ry * 1.45);
          const dist = Math.hypot(dx / Math.max(1, rx * t), dz / Math.max(1, rz * t));
          if (dist <= 0.93 + Math.sin(dx * 0.9 + dz * 1.1) * 0.1) {
            const px = Math.round(bx + dx);
            const pz = Math.round(bz + dz);
            if (px >= 5 && px < W - 5 && pz >= 5 && pz < D - 5) {
              const isMossTop = y >= ry * 1.75 && hash2(px, pz, 71) > 0.62;
              g.set(px, y, pz, isMossTop ? mossBright(px, y, pz) : pFn(px, y, pz), isMossTop ? 'foliage' : 'stone');
            }
          }
        }
      }
    }
  }

  // Exposed gnarled tree roots hugging the rock rim tightly and anchoring solidly into the wall
  const rootConfigs = [
    { x: 37, topY: 48, lipZ: Math.round(getLipZ(37)) },
    { x: 45, topY: 49, lipZ: Math.round(getLipZ(45)) },
    { x: 57, topY: 48, lipZ: Math.round(getLipZ(57)) },
    { x: 25, topY: 47, lipZ: Math.round(getLipZ(25)) },
  ];
  for (const rc of rootConfigs) {
    const x = rc.x;
    const zBack = rc.lipZ - 7;
    const zLip = rc.lipZ + 6;
    const zWall = rc.lipZ - 3;
    const pts = [
      [x, rc.topY, zBack],
      [x + 1, rc.topY, rc.lipZ + 1],
      [x + 1, rc.topY - 4, zLip],
      [x, rc.topY - 12, rc.lipZ + 2],
      [x - 1, 26, zWall],
      [x - 1, 14, zWall],
      [x, 7, zWall + 1],
    ];
    strand(g, pts, rootBark, 1.25, 'timber');
  }

  return finish(ENTRY_ID, g, ctx, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = Object.freeze({
  id: ENTRY_ID,
  name: 'Dry Sinkhole Rim Rock',
  nameZh: '干涸天坑边缘崩岩',
  category: 'biome_wonder',
  subGroup: 'karst',
  landformFamily: 'karst',
  voxelSizeMeters: VS,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
});

export default entry;
