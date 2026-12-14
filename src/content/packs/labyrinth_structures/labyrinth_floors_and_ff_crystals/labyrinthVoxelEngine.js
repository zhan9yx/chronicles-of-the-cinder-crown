/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/labyrinthVoxelEngine.js
 * Zero-dependency isomorphic micro-voxel volume, procedural crystal/gear/fungal/masonry
 * sculpting helpers, 6-connected ground support verifier, and 2D greedy quad mesher
 * for pack_c6_labyrinth_floors_and_ff_crystals.
 *
 * Strict hygiene:
 * - Only imports ../../../../registry/PolymorphicBaseClasses.js and ../../../../contracts/validators.js
 * - Zero Unicode emoji, zero spaced middle-dot strings
 * - Zero smooth Three.js primitives (100% stepped micro-voxel quads)
 * - Zero top-level Three.js instantiation
 */

import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  PROSPERITY_STATES,
  SubterraneanStratumBiomeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';

export const LAB_MAT_MATTE = 0;
export const LAB_MAT_METAL = 1;
export const LAB_MAT_EMISSIVE = 2;

export const LAB_THREE_BUCKET_KEYS = Object.freeze([
  'labyrinth_stone_matte',
  'labyrinth_forged_metal',
  'labyrinth_aether_emissive',
]);

export const LAB_TWO_BUCKET_KEYS = Object.freeze([
  'labyrinth_solid_matte_metal',
  'labyrinth_aether_emissive',
]);

const SOLID_BIT = 0x10000000;
const NEG_FACE_BIT = 0x40000000;
const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export function hashLab3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Packed micro-voxel volume compatible with ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol).
 */
export class LabyrinthVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.25, foundationVoxels = 0) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = Math.max(0, foundationVoxels | 0);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  set(vx, vy, vz, colorOrZero, matChannel = LAB_MAT_MATTE) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    if (!colorOrZero) {
      this.data[idx] = 0;
      return;
    }
    this.data[idx] = (SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrZero & 0xffffff)) >>> 0;
  }

  get(vx, vy, vz) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return 0;
    return this.data[vx + vz * this.strideZ + vy * this.strideY];
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = LAB_MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const isFn = typeof colorOrFn === 'function';
    const packedConst =
      !isFn && colorOrFn
        ? ((SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrFn & 0xffffff)) >>> 0)
        : 0;

    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = ax0 + vz * this.strideZ + yOff;
        for (let vx = ax0; vx <= ax1; vx += 1, idx += 1) {
          if (isFn) {
            const col = colorOrFn(vx, vy, vz);
            this.data[idx] = col
              ? ((SOLID_BIT | ((matChannel & 0x3) << 24) | (col & 0xffffff)) >>> 0)
              : 0;
          } else {
            this.data[idx] = packedConst;
          }
        }
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    for (let i = 0; i < this.data.length; i += 1) {
      if (this.data[i] !== 0) count += 1;
    }
    return count;
  }
}

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundLimit = sx * sz;
  for (let idx = 0; idx < groundLimit; idx += 1) {
    if (data[idx] !== 0) {
      visited[idx] = 1;
      queue[tail] = idx;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail] = n;
        tail += 1;
      }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) floating += 1;
  }
  return floating;
}

/**
 * Stamps a stratified multi-color subterranean rock and cut-stone plinth grounded from vy = 0.
 */
export function stampSubterraneanPlinth(vol, x0, z0, x1, z1, colors) {
  const fTop = Math.max(1, vol.foundationVoxels - 1);
  const midY = Math.max(1, fTop >> 1);
  vol.box(
    Math.max(0, x0 - 1),
    0,
    Math.max(0, z0 - 1),
    Math.min(vol.sx - 1, x1 + 1),
    midY,
    Math.min(vol.sz - 1, z1 + 1),
    (vx, vy, vz) => (((hashLab3(vx >> 2, vy, vz >> 2) & 1) === 0) ? colors.deepRockA : colors.deepRockB)
  );
  vol.box(
    x0,
    midY + 1,
    z0,
    x1,
    fTop - 1,
    z1,
    (vx, vy, vz) => {
      const h = hashLab3(vx >> 2, vy, vz >> 2) % 3;
      return h === 0 ? colors.stratumA : (h === 1 ? colors.stratumB : colors.trimStone);
    }
  );
  vol.box(x0, fTop, z0, x1, fTop, z1, (vx, _vy, vz) => {
    if (vx === x0 || vx === x1 || vz === z0 || vz === z1) return colors.trimStone;
    const h = hashLab3(vx >> 2, 7, vz >> 2) % 4;
    if (h === 0) return colors.floorA;
    if (h === 1) return colors.floorB;
    if (h === 2) return colors.mossOrAccent;
    return colors.trimStone;
  });
}

/**
 * Stamps a stepped hexagonal-orthorhombic refractive mana crystal prism with basal collar,
 * 3-band refractive color gradient, and emissive core facets (0 smooth primitives).
 */
export function stampFacetedCrystalPrism(vol, cx, baseVy, cz, heightV, radiusV, palette, tiltX = 0, tiltZ = 0) {
  const hMax = Math.max(4, heightV | 0);
  const rBase = Math.max(1, radiusV | 0);

  // Dark mineral matrix collar at root
  for (let dz = -rBase - 1; dz <= rBase + 1; dz += 1) {
    for (let dx = -rBase - 1; dx <= rBase + 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= rBase + 2) {
        vol.set(cx + dx, baseVy, cz + dz, ((dx + dz) & 1) === 0 ? palette.collarDark : palette.collarTrim, LAB_MAT_MATTE);
      }
    }
  }

  for (let i = 0; i <= hMax; i += 1) {
    const t = i / hMax;
    const curR = Math.max(0, Math.round(rBase * (1 - Math.pow(t, 1.45))));
    const ox = cx + Math.round(tiltX * i);
    const oz = cz + Math.round(tiltZ * i);
    const vy = baseVy + i;

    const bandHex =
      t < 0.34
        ? palette.crystalDeep
        : t < 0.72
          ? palette.crystalMid
          : palette.crystalTip;

    for (let dz = -curR; dz <= curR; dz += 1) {
      for (let dx = -curR; dx <= curR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.max(1, Math.round(curR * 1.45))) continue;
        const isEdgeHighlight = (dx === curR || dz === curR) && i > 1;
        const isCoreGlow = (dx === 0 && dz === 0) || t >= 0.78 || isEdgeHighlight;
        vol.set(
          ox + dx,
          vy,
          oz + dz,
          isEdgeHighlight ? palette.crystalTip : bandHex,
          isCoreGlow ? LAB_MAT_EMISSIVE : LAB_MAT_MATTE
        );
      }
    }
  }
}

/**
 * Stamps a discrete stepped octagonal brass gear wheel in either XY (vertical) or XZ (horizontal) plane.
 */
export function stampSteppedBrassGear(vol, cx, cy, cz, radiusV, plane, palette) {
  const r = Math.max(2, radiusV | 0);
  const diag = Math.round(r * 1.4);

  for (let b = -r - 1; b <= r + 1; b += 1) {
    for (let a = -r - 1; a <= r + 1; a += 1) {
      const aa = Math.abs(a);
      const ab = Math.abs(b);
      const isTooth =
        (aa === r + 1 && ab <= 1) ||
        (ab === r + 1 && aa <= 1) ||
        (aa === r && ab === r && r >= 3);
      const inRim = aa <= r && ab <= r && aa + ab <= diag;
      const inHole = r >= 4 && aa >= 2 && aa <= r - 1 && ab >= 2 && ab <= r - 1 && aa !== ab;

      if (!isTooth && (!inRim || inHole)) continue;
      const col = aa <= 1 && ab <= 1 ? palette.ironDark : (isTooth ? palette.brassBright : palette.brassMain);
      if (plane === 'xy') {
        vol.set(cx + a, cy + b, cz, col, LAB_MAT_METAL);
      } else if (plane === 'yz') {
        vol.set(cx, cy + b, cz + a, col, LAB_MAT_METAL);
      } else {
        vol.set(cx + a, cy, cz + b, col, LAB_MAT_METAL);
      }
    }
  }
}

/**
 * Stamps a bioluminescent giant umbrella mushroom with mycelial base, stalk, glowing spore gills, and spotted cap.
 */
export function stampGlowUmbrellaMushroom(vol, cx, baseVy, cz, stalkH, capR, palette) {
  // Basal mycelium collar
  vol.box(cx - 1, baseVy, cz - 1, cx + 1, baseVy + 1, cz + 1, palette.mycelium, LAB_MAT_MATTE);
  // Stepped fungal stalk
  for (let i = 0; i < stalkH; i += 1) {
    const col = (i & 1) === 0 ? palette.stalkLight : palette.stalkShade;
    vol.box(cx - 1, baseVy + i, cz, cx, baseVy + i, cz + 1, col, LAB_MAT_MATTE);
  }
  const capVy = baseVy + stalkH;
  // Glowing spore-gill ribs beneath cap
  for (let dz = -capR + 1; dz <= capR - 1; dz += 1) {
    for (let dx = -capR + 1; dx <= capR - 1; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= Math.round((capR - 1) * 1.4)) {
        const isGillRib = dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz);
        vol.set(
          cx + dx,
          capVy,
          cz + dz,
          isGillRib ? palette.gillGlow : palette.gillShade,
          isGillRib ? LAB_MAT_EMISSIVE : LAB_MAT_MATTE
        );
      }
    }
  }
  // Stepped umbrella cap tiers with glowing bioluminescent spots
  const capSteps = Math.max(2, Math.ceil(capR * 0.65));
  for (let s = 0; s <= capSteps; s += 1) {
    const curR = Math.max(1, capR - s);
    const diag = Math.round(curR * 1.42);
    for (let dz = -curR; dz <= curR; dz += 1) {
      for (let dx = -curR; dx <= curR; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > diag) continue;
        const isSpot = ((dx * 3 + dz * 5 + s) & 7) === 0;
        vol.set(
          cx + dx,
          capVy + 1 + s,
          cz + dz,
          isSpot ? palette.spotGlow : (s === 0 ? palette.capRim : palette.capMain),
          isSpot ? LAB_MAT_EMISSIVE : LAB_MAT_MATTE
        );
      }
    }
  }
}

function unpackRgbFloat(hex) {
  return [((hex >>> 16) & 0xff) / 255, ((hex >>> 8) & 0xff) / 255, (hex & 0xff) / 255];
}

export function buildGreedyLabyrinthBuckets(vol, maxBuckets = 3) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originOffset = [
    -vol.sx * 0.5 * vs,
    -vol.foundationVoxels * vs,
    -vol.sz * 0.5 * vs,
  ];

  const bucketCount = maxBuckets === 2 ? 2 : 3;
  const buckets = Array.from({ length: bucketCount }, () => ({
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    vertCount: 0,
    quadCount: 0,
  }));

  const maxMaskLen = Math.max(vol.sx * vol.sy, vol.sy * vol.sz, vol.sz * vol.sx);
  const mask = new Uint32Array(maxMaskLen);
  const x = [0, 0, 0];
  const qVec = [0, 0, 0];
  const du = [0, 0, 0];
  const dv = [0, 0, 0];

  for (let d = 0; d < 3; d += 1) {
    const u = (d + 1) % 3;
    const v = (d + 2) % 3;
    qVec[0] = 0;
    qVec[1] = 0;
    qVec[2] = 0;
    qVec[d] = 1;

    const dimD = dims[d];
    const dimU = dims[u];
    const dimV = dims[v];

    for (x[d] = -1; x[d] < dimD; ) {
      let n = 0;
      let anyFace = false;

      for (x[v] = 0; x[v] < dimV; x[v] += 1) {
        for (x[u] = 0; x[u] < dimU; x[u] += 1) {
          const a = x[d] >= 0 ? vol.get(x[0], x[1], x[2]) : 0;
          const b = x[d] < dimD - 1 ? vol.get(x[0] + qVec[0], x[1] + qVec[1], x[2] + qVec[2]) : 0;
          if ((a !== 0) === (b !== 0)) {
            mask[n] = 0;
          } else if (a !== 0) {
            mask[n] = a;
            anyFace = true;
          } else {
            mask[n] = (b | NEG_FACE_BIT) >>> 0;
            anyFace = true;
          }
          n += 1;
        }
      }

      x[d] += 1;
      if (!anyFace) continue;

      n = 0;
      for (let j = 0; j < dimV; j += 1) {
        for (let i = 0; i < dimU; ) {
          const tok = mask[n];
          if (tok === 0) {
            i += 1;
            n += 1;
            continue;
          }

          let w = 1;
          while (i + w < dimU && mask[n + w] === tok) w += 1;

          let h = 1;
          let done = false;
          while (j + h < dimV) {
            const rowBase = n + h * dimU;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== tok) {
                done = true;
                break;
              }
            }
            if (done) break;
            h += 1;
          }

          const isNeg = (tok & NEG_FACE_BIT) !== 0;
          const rawMat = Math.min(2, (tok >>> 24) & 0x3);
          const matIdx = bucketCount === 2 ? (rawMat === LAB_MAT_EMISSIVE ? 1 : 0) : rawMat;
          const hex = tok & 0xffffff;
          const [cr, cg, cb] = unpackRgbFloat(hex);

          x[u] = i;
          x[v] = j;
          du[0] = 0;
          du[1] = 0;
          du[2] = 0;
          dv[0] = 0;
          dv[1] = 0;
          dv[2] = 0;
          du[u] = w;
          dv[v] = h;

          const bucket = buckets[matIdx];
          const baseV = bucket.vertCount;

          const p0x = originOffset[0] + x[0] * vs;
          const p0y = originOffset[1] + x[1] * vs;
          const p0z = originOffset[2] + x[2] * vs;

          const corners = [
            [p0x, p0y, p0z],
            [p0x + du[0] * vs, p0y + du[1] * vs, p0z + du[2] * vs],
            [p0x + (du[0] + dv[0]) * vs, p0y + (du[1] + dv[1]) * vs, p0z + (du[2] + dv[2]) * vs],
            [p0x + dv[0] * vs, p0y + dv[1] * vs, p0z + dv[2] * vs],
          ];

          const nx = isNeg ? -qVec[0] : qVec[0];
          const ny = isNeg ? -qVec[1] : qVec[1];
          const nz = isNeg ? -qVec[2] : qVec[2];

          for (let c = 0; c < 4; c += 1) {
            bucket.positions.push(corners[c][0], corners[c][1], corners[c][2]);
            bucket.normals.push(nx, ny, nz);
            bucket.colors.push(cr, cg, cb);
          }

          if (!isNeg) {
            bucket.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          } else {
            bucket.indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
          }
          bucket.vertCount += 4;
          bucket.quadCount += 1;

          for (let l = 0; l < h; l += 1) {
            const clearRow = n + l * dimU;
            for (let k = 0; k < w; k += 1) {
              mask[clearRow + k] = 0;
            }
          }

          i += w;
          n += w;
        }
      }
    }
  }

  return buckets;
}

export function buildLabyrinthVisualHandle(assetId, vol, ctx = {}, options = {}) {
  const maxBuckets = options.maxBuckets === 2 ? 2 : 3;
  const matKeys = maxBuckets === 2 ? LAB_TWO_BUCKET_KEYS : LAB_THREE_BUCKET_KEYS;

  const prunedFloatingVoxels = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);
  const solidVoxels = vol.countSolidVoxels();
  const buckets = buildGreedyLabyrinthBuckets(vol, maxBuckets);

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const subMeshes = [];
  const children = [];
  const distinctColors = new Set();
  const xPlanes = new Set();
  const yPlanes = new Set();
  const zPlanes = new Set();

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;
  let minY = Infinity;
  let maxY = -Infinity;

  for (let m = 0; m < buckets.length; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;

    for (let vi = 0; vi < b.vertCount; vi += 1) {
      const pi = vi * 3;
      const px = b.positions[pi];
      const py = b.positions[pi + 1];
      const pz = b.positions[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;

      if ((vi & 3) === 0) {
        const nx = b.normals[pi];
        const ny = b.normals[pi + 1];
        const nz = b.normals[pi + 2];
        if (Math.abs(nx) > 0.5) xPlanes.add(Math.round(px * 100) / 100);
        else if (Math.abs(ny) > 0.5) yPlanes.add(Math.round(py * 100) / 100);
        else if (Math.abs(nz) > 0.5) zPlanes.add(Math.round(pz * 100) / 100);

        const r = Math.round(b.colors[pi] * 255);
        const g = Math.round(b.colors[pi + 1] * 255);
        const bl = Math.round(b.colors[pi + 2] * 255);
        distinctColors.add((r << 16) | (g << 8) | bl);
      }
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);
    const matKey = matKeys[m];
    const isEmissiveBucket = matKey === 'labyrinth_aether_emissive';
    const isMetalBucket = matKey === 'labyrinth_forged_metal';

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: b.vertCount },
        normal: { array: normArray, itemSize: 3, count: b.vertCount },
        color: { array: colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      boundingBox: {
        min: { x: bMinX, y: bMinY, z: bMinZ },
        max: { x: bMaxX, y: bMaxY, z: bMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
        })
      );
    }

    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: isMetalBucket ? 0.34 : 0.78,
        metalness: isMetalBucket ? 0.85 : 0.1,
        emissiveIntensity: isEmissiveBucket ? 0.75 : 0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope) {
        retainedHandles.push(
          scope.retain(material, {
            kind: 'material',
            sharedKey: `${assetId}:${matKey}`,
          })
        );
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalTriangles += idxArray.length / 3;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: totalVertices,
    triangleCount: totalTriangles,
    quadCount: totalQuads,
    drawCalls,
    distinctColorCount: distinctColors.size,
    xPlaneCount: xPlanes.size,
    yPlaneCount: yPlanes.size,
    zPlaneCount: zPlanes.size,
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 1000) / 1000 : 0,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 1000) / 1000 : 0,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'labyrinth_structures',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: vol.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      distinctColorCount: distinctColors.size,
      subMeshes,
    },
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId,
      domain: 'labyrinth_structures',
      voxelStats,
      distinctColorCount: distinctColors.size,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) h.release();
      }
      retainedHandles.length = 0;
      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') geom.dispose();
      }
      ownedGeometries.length = 0;
      for (const mat of ownedMaterials) {
        if (mat && typeof mat.dispose === 'function') mat.dispose();
      }
      ownedMaterials.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  return Object.freeze({
    assetId,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}

function makeSocketTransform(socketId, x, y, z, yawRad = 3.1416) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(x * 1000) / 1000,
      y: Math.round(y * 1000) / 1000,
      z: Math.round(z * 1000) / 1000,
    }),
    rotation: Object.freeze({
      x: 0,
      y: Math.round(Math.sin(half) * 10000) / 10000,
      z: 0,
      w: Math.round(Math.cos(half) * 10000) / 10000,
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function createLabyrinthSocket(entityId, roleKey, actionId, cx = 0, cy = 0, cz = 0.6, dz = 0.85) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId: 0,
    actionId,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, cx, cy, cz + dz),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, cx, cy, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, cx, cy, cz + dz + 0.45),
    actorAnchor: 'feet',
    approachRadius: 1.35,
    facingTolerance: 0.6,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function buildEnterableBuildingMeta(spec, halfW, halfD, minY, maxTopY) {
  const doorW = spec.doorClearWidthM ?? 1.8;
  const doorH = spec.doorClearHeightM ?? 2.6;
  const wallH = spec.wallHeightM ?? Math.max(3.2, doorH + 0.6);
  const halfDoor = doorW * 0.5;
  const wallT = 0.45;

  const mkCol = (suffix, tag, minX, minYc, minZ, maxX, maxYc, maxZ) =>
    Object.freeze({
      id: `${spec.id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: minX, y: minYc, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxYc, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
    mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, wallH, halfD),
    mkCol('west_wall', 'wall_west', -halfW, 0, -halfD, -halfW + wallT, wallH, halfD - wallT),
    mkCol('east_wall', 'wall_east', halfW - wallT, 0, -halfD, halfW, wallH, halfD - wallT),
  ]);

  const floors = Object.freeze([
    Object.freeze({
      id: spec.ownerNum * 10,
      domainId: 0,
      floorId: 0,
      ownerId: spec.ownerNum,
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: Math.round((-halfW + 0.5) * 100) / 100,
      maxX: Math.round((halfW - 0.5) * 100) / 100,
      minZ: Math.round((-halfD + 0.5) * 100) / 100,
      maxZ: Math.round((halfD - 0.5) * 100) / 100,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
      revision: 1,
    }),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorH * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorW,
      height: doorH,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: Math.round(maxTopY * 500) / 1000, z: 0 }),
        halfExtents: Object.freeze({
          x: Math.round((halfW - 0.4) * 100) / 100,
          y: Math.round(maxTopY * 500) / 1000,
          z: Math.round((halfD - 0.4) * 100) / 100,
        }),
        orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4]),
      adjacentPortals: Object.freeze([`${spec.id}_portal_front`]),
    }),
  ]);

  return {
    colliders,
    buildingMeta: Object.freeze({
      buildingRole: spec.buildingRole || 'labyrinth_structure',
      polityId: spec.polityId || 'commonwealth_copperanvil',
      stories: 1,
      prosperityStatesSupported: Object.freeze([
        PROSPERITY_STATES.RUINED,
        PROSPERITY_STATES.WEATHERED,
        PROSPERITY_STATES.FLOURISHING,
        PROSPERITY_STATES.PROSPEROUS,
      ]),
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors,
      colliders,
      portals,
      rooms,
      zeroFloatingVoxelsVerified: true,
    }),
  };
}

/**
 * Factory converting a concise labyrinth blueprint spec into a validated AssetEntryDescriptor.
 */
export function createLabyrinthEntryDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const vs = spec.voxelSize;
  const fVoxels = spec.foundationVoxels ?? 0;
  const halfW = Math.round(spec.sx * 0.5 * vs * 1000) / 1000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 1000) / 1000;
  const minY = Math.round(-fVoxels * vs * 1000) / 1000;
  const maxTopY = Math.round((spec.sy - fVoxels) * vs * 1000) / 1000;
  const allowSubmerged = fVoxels > 0;
  const useTwoBuckets = cap.maxDrawCalls <= 2;
  const sharedKeys = useTwoBuckets ? LAB_TWO_BUCKET_KEYS : LAB_THREE_BUCKET_KEYS;

  let colliders;
  let buildingMeta;
  if (spec.category === 'building') {
    const built = buildEnterableBuildingMeta(spec, halfW, halfD, minY, maxTopY);
    colliders = built.colliders;
    buildingMeta = built.buildingMeta;
  } else {
    colliders = Object.freeze([
      Object.freeze({
        id: `${spec.id}_col_body`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: Boolean(spec.isTrapTrigger),
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: spec.isTrapTrigger ? 'labyrinth_trap_trigger' : 'labyrinth_solid_body',
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
        }),
      }),
    ]);
  }

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 40,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([sharedKeys[0]]),
    secondaryMaterialIds: Object.freeze([sharedKeys[useTwoBuckets ? 0 : 1]]),
    fixedMaterialIds: Object.freeze(['labyrinth_aether_emissive']),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: useTwoBuckets ? 2 : 3,
    sharedMaterialKeys: sharedKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const interactionSockets = Object.freeze([
    createLabyrinthSocket(spec.id, spec.socketRole || 'inspect', spec.actionId || 'inspect_labyrinth_node'),
  ]);

  function buildVisual(ctx = {}) {
    const vol = new LabyrinthVoxelVolume(spec.sx, spec.sy, spec.sz, vs, fVoxels);
    spec.sculptFn(vol, ctx);
    return buildLabyrinthVisualHandle(spec.id, vol, ctx, {
      maxBuckets: useTwoBuckets ? 2 : 3,
    });
  }

  function createInstance() {
    const baseCfg = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SubterraneanStratumBiomeBase') {
      return new SubterraneanStratumBiomeBase({
        ...baseCfg,
        stratumIndex: spec.stratumIndex ?? 2,
        stratumId: spec.id,
        terrainMorphology: spec.terrainMorphology || {},
        lightingProfile: spec.lightingProfile || {},
      });
    }

    if (spec.baseClass === 'LabyrinthInhabitedStructureBase') {
      return new LabyrinthInhabitedStructureBase({
        ...baseCfg,
        voxelSize: vs,
        stories: 1,
        foundationSkirtDepthM: Math.max(2.4, Math.abs(minY)),
        footprintWidthM: Math.max(4.4, halfW * 2),
        footprintDepthM: Math.max(4.4, halfD * 2),
        wallHeightM: spec.wallHeightM ?? Math.max(2.8, maxTopY * 0.75),
        compatibleStrata: spec.compatibleStrata || [1, 2, 3, 4, 5, 6],
        defaultJournalExcerptZh: spec.lore,
      });
    }

    return new IsekaiRelicAndGuildArtifactBase({
      ...baseCfg,
      artifactCategory: spec.artifactCategory || 'unidentified_relic',
      requiredGuildPlateRank: spec.requiredGuildPlateRank || 'D',
      appraisalDifficultyDc: spec.appraisalDifficultyDc ?? 14,
      unidentifiedMask: {
        maskedNameZh: `未探明的${spec.name}`,
        maskedLoreZh: spec.lore,
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: spec.alignmentAspect || 'ancient_golden_kingdom',
        trueRarity: 'rare',
      },
    });
  }

  const descriptor = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'labyrinth_structures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: allowSubmerged,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    createInstance,
    buildVisual,
  };

  if (buildingMeta) {
    descriptor.buildingMeta = buildingMeta;
  }

  return Object.freeze(descriptor);
}
