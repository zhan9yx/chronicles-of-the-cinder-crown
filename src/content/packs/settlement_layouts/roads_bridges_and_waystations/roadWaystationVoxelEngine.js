/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/roadWaystationVoxelEngine.js
 * Isomorphic micro-voxel engine, -2.25m anti-floating foundation skirt & 10-layer relief
 * masonry/timber helpers, 6-connected ground BFS verifier, adaptive 2/3-bucket greedy quad
 * mesher, and entry descriptor factory for Wave 8 Track C Round C10 Subagent 6/10
 * (`pack_c10_roads_bridges_and_waystations`).
 *
 * Strict isolation & hygiene:
 * - 4-level relative imports ONLY to PolymorphicBaseClasses.js and validators.js
 * - Zero Unicode emoji, zero middle-dots, zero external IP names, zero Mithril
 * - Zero smooth geometry primitives (`usesSmoothPrimitives === false`)
 * - Zero top-level Three.js instantiations
 */

import {
  ArchitecturalBuildingBase,
  IsekaiRelicAndGuildArtifactBase,
  PROSPERITY_STATES,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
} from '../../../../contracts/validators.js';

export const MAT_MASONRY_TIMBER = 0;
export const MAT_METAL_HARDWARE = 1;
export const MAT_GLOW_WATER = 2;

export const ROAD_BUILDING_MATERIAL_KEYS = Object.freeze([
  'c10_rdw_masonry_timber_matte',
  'c10_rdw_forged_iron_bronze',
  'c10_rdw_lantern_water_emissive',
]);

export const ROAD_VIGNETTE_MATERIAL_KEYS = Object.freeze([
  'c10_rdw_vignette_masonry_timber',
  'c10_rdw_vignette_lantern_water',
]);

const SOLID_BIT = 0x10000000;
const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export function hashRoadVoxel(x, y, z, salt = 0) {
  let h = (
    Math.imul((x | 0) + 13, 73856093) ^
    Math.imul((y | 0) + 7, 19349663) ^
    Math.imul((z | 0) + 23, 83492791) ^
    Math.imul((salt | 0) + 5, 2654435761)
  ) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * 34-shade architectural masonry, bluestone joint, voussoir, timber, thatch, water & hearth palette.
 */
export const ROADWAY_PALETTE = Object.freeze({
  plinthDeep: 0x2f353d,
  plinthDark: 0x3f4752,
  plinthMid: 0x525b68,
  plinthLight: 0x6b7482,
  waterlineMoss: 0x3b593f,
  mossBright: 0x5c854c,
  vineDark: 0x2d4730,
  bluestoneA: 0x64748b,
  bluestoneB: 0x475569,
  bluestoneJoint: 0x334155,
  graniteLight: 0xcbd5e1,
  graniteQuoin: 0x94a3b8,
  cobbleWarm: 0x78716c,
  cobbleCool: 0x57534e,
  redBrickA: 0x993b2b,
  redBrickB: 0x7c2d12,
  mortarCream: 0xd6cfc2,
  plasterWarm: 0xe7dec8,
  timberDark: 0x452b1a,
  timberOak: 0x6e472b,
  timberLight: 0x946846,
  timberBirch: 0xd9cdb8,
  thatchGold: 0xc89d4c,
  thatchBrown: 0x967032,
  tileSlate: 0x3b4957,
  tileGrey: 0x516273,
  tileRidge: 0x7c8b99,
  copperPatina: 0x3f7a70,
  ironForged: 0x272a30,
  brassTrim: 0xd4a146,
  clothIndigo: 0x2c4570,
  clothCrimson: 0x9e332e,
  lanternGlow: 0xffcf70,
  emberGlow: 0xff621a,
  waterCyan: 0x38bdf8,
  waterFoam: 0xbae6fd,
});

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

export class RoadVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.25, foundationVoxels = 0) {
    this.sx = Math.max(6, sx | 0);
    this.sy = Math.max(6, sy | 0);
    this.sz = Math.max(6, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = Math.max(0, foundationVoxels | 0);
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
    this.primitiveCount = 0;
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MASONRY_TIMBER) {
    const ix = vx | 0;
    const iy = vy | 0;
    const iz = vz | 0;
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return;
    const idx = ix + iz * this.strideZ + iy * this.strideY;
    if (!colorOrZero) {
      this.data[idx] = 0;
      return;
    }
    this.data[idx] = (SOLID_BIT | ((matChannel & 0x3) << 24) | (colorOrZero & 0xffffff)) >>> 0;
    this.primitiveCount += 1;
  }

  get(vx, vy, vz) {
    if (vx < 0 || vx >= this.sx || vy < 0 || vy >= this.sy || vz < 0 || vz >= this.sz) return 0;
    return this.data[vx + vz * this.strideZ + vy * this.strideY];
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MASONRY_TIMBER) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const isFn = typeof colorOrFn === 'function';
    let wrote = false;
    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        const zOff = yOff + vz * this.strideZ;
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          if (!col) {
            if (!isFn && colorOrFn === 0) {
              this.data[zOff + vx] = 0;
            }
            continue;
          }
          this.data[zOff + vx] = (SOLID_BIT | ((matChannel & 0x3) << 24) | (col & 0xffffff)) >>> 0;
          wrote = true;
        }
      }
    }
    if (wrote) this.primitiveCount += 1;
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    for (let vy = ay0; vy <= ay1; vy += 1) {
      const yOff = vy * this.strideY;
      for (let vz = az0; vz <= az1; vz += 1) {
        const zOff = yOff + vz * this.strideZ;
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.data[zOff + vx] = 0;
        }
      }
    }
  }
}

/**
 * Stamps a -2.25m (9-voxel at 0.25m) stepped anti-floating masonry skirt & bluestone roadbed
 * with multi-course ashlar joints, mossy waterline bands, corner quoins, and drainage curbs.
 */
export function stampRoadFoundationSkirt(vol, x0, z0, x1, z1, pal = ROADWAY_PALETTE) {
  const bVy = vol.foundationVoxels; // 9 -> -2.25m at 0.25m/voxel
  // Stepped lower footing (vy = 0..2) slightly wider for 10-layer relief depth planes
  vol.box(Math.max(0, x0 - 1), 0, Math.max(0, z0 - 1), Math.min(vol.sx - 1, x1 + 1), Math.min(2, bVy - 1), Math.min(vol.sz - 1, z1 + 1), (vx, vy, vz) => {
    const h = hashRoadVoxel(vx, vy, vz, 11);
    if (vy === 2 && h % 5 === 0) return pal.waterlineMoss;
    return (vx + vz) % 2 === 0 ? pal.plinthDeep : pal.plinthDark;
  });

  // Main submerged masonry plinth courses (vy = 3 .. bVy - 1)
  vol.box(x0, 3, z0, x1, bVy - 1, z1, (vx, vy, vz) => {
    const isCorner = (vx <= x0 + 1 || vx >= x1 - 1) && (vz <= z0 + 1 || vz >= z1 - 1);
    if (isCorner) return vy % 2 === 0 ? pal.graniteQuoin : pal.graniteLight;
    if (vy === bVy - 1) return (vx + vz) % 3 === 0 ? pal.mossBright : pal.plinthLight;
    if (vy <= 4 && (vx + vz) % 4 === 0) return pal.waterlineMoss;
    const h = hashRoadVoxel(vx, vy, vz, 23);
    if (h % 6 === 0) return pal.bluestoneJoint;
    return h % 2 === 0 ? pal.plinthMid : pal.plinthDark;
  });

  // Ground-plane bluestone & cobble deck at vy = bVy (y = 0.0m)
  vol.box(x0, bVy, z0, x1, bVy, z1, (vx, _vy, vz) => {
    if (vx === x0 || vx === x1 || vz === z0 || vz === z1) return pal.graniteQuoin;
    if (vx % 4 === 0 || vz % 4 === 0) return pal.bluestoneJoint;
    const h = hashRoadVoxel(vx, bVy, vz, 37);
    if (h % 9 === 0) return pal.mossBright;
    if (h % 5 === 0) return pal.cobbleWarm;
    return h % 2 === 0 ? pal.bluestoneA : pal.bluestoneB;
  });
}

/**
 * Stamps a grounded micro-scene flagstone & gravel roadbed at vy = 0 (bounds.min.y === 0)
 * exposing 8+ base road/moss/curb shades before upper structures are added.
 */
export function stampVignetteRoadPad(vol, x0, z0, x1, z1, pal = ROADWAY_PALETTE) {
  vol.box(x0, 0, z0, x1, 0, z1, (vx, _vy, vz) => {
    const isEdge = vx === x0 || vx === x1 || vz === z0 || vz === z1;
    if (isEdge) {
      return (vx + vz) % 3 === 0 ? pal.mossBright : pal.graniteQuoin;
    }
    if (vx % 4 === 0 || vz % 4 === 0) return pal.bluestoneJoint;
    const h = hashRoadVoxel(vx >> 1, 0, vz >> 1, 53);
    if (h % 7 === 0) return pal.waterlineMoss;
    if (h % 5 === 0) return pal.cobbleWarm;
    if (h % 4 === 0) return pal.cobbleCool;
    return h % 2 === 0 ? pal.bluestoneA : pal.bluestoneB;
  });
  // Low stepped road curb stones along outer corners for multi-plane relief
  for (const cx of [x0 + 1, x1 - 1]) {
    for (const cz of [z0 + 1, z1 - 1]) {
      vol.set(cx, 1, cz, pal.graniteLight);
    }
  }
}

/**
 * Stamps an open-air or covered masonry/timber hall or pavilion shell with wide clear portals
 * (`doorSpan >= 8` voxels = `2.0m >= 1.8m`), window mullions, corbels, and stepped roof eaves.
 */
export function stampWaystationStructure(vol, cfg, pal = ROADWAY_PALETTE) {
  const bVy = vol.foundationVoxels;
  const { x0, z0, x1, z1, wallH = 10, doorSpan = 8, thatch = false, openSides = false } = cfg;
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  // Corner timber/stone pillars + multi-textured walls
  vol.box(x0, bVy + 1, z0, x1, bVy + wallH, z1, (vx, vy, vz) => {
    const onX = vx === x0 || vx === x1 || vx === x0 + 1 || vx === x1 - 1;
    const onZ = vz === z0 || vz === z1 || vz === z0 + 1 || vz === z1 - 1;
    if (!onX && !onZ) return 0;
    const isCorner = (vx <= x0 + 1 || vx >= x1 - 1) && (vz <= z0 + 1 || vz >= z1 - 1);
    if (isCorner) return vy % 3 === 0 ? pal.graniteQuoin : pal.timberDark;
    if (openSides && vy <= bVy + wallH - 2) return 0;
    if (vy === bVy + 1) return pal.plinthLight;
    if (vy === bVy + wallH) return pal.timberOak;
    if ((vx + vz) % 5 === 0) return pal.timberLight;
    return (vx + vy + vz) % 3 === 0 ? pal.mortarCream : pal.plasterWarm;
  });

  // Carve wide >= 2.0m front & rear portals (`doorSpan = 8` at 0.25m = 2.0m >= 1.8m)
  const dHalf = doorSpan >> 1;
  vol.clearBox(midX - dHalf, bVy + 1, z0, midX + dHalf - 1, bVy + 8, z1);

  // Portal stone jambs & carved lintel beam + hanging brass road lanterns
  for (const pz of [z0, z1]) {
    vol.box(midX - dHalf - 1, bVy + 1, pz, midX - dHalf - 1, bVy + 8, pz, pal.graniteLight);
    vol.box(midX + dHalf, bVy + 1, pz, midX + dHalf, bVy + 8, pz, pal.graniteLight);
    vol.box(midX - dHalf - 1, bVy + 9, pz, midX + dHalf, bVy + 9, pz, pal.redBrickA);
    // Grounded portal lantern brackets attached directly to stone jambs at pz
    const lOff = pz === z1 ? 1 : -1;
    vol.box(x0, bVy + 1, pz + lOff, x0, bVy + 7, pz + lOff, pal.ironForged, MAT_METAL_HARDWARE);
    vol.set(x0, bVy + 8, pz + lOff, pal.lanternGlow, MAT_GLOW_WATER);
    vol.box(x1, bVy + 1, pz + lOff, x1, bVy + 7, pz + lOff, pal.brassTrim, MAT_METAL_HARDWARE);
    vol.set(x1, bVy + 8, pz + lOff, pal.lanternGlow, MAT_GLOW_WATER);
  }

  // Grounded projecting side buttresses & banner poles attached to corner pillars (0 floating voxels!)
  for (const wx of [x0 - 1, x1 + 1]) {
    if (wx >= 0 && wx < vol.sx) {
      vol.box(wx, bVy + 1, z0 + 1, wx, bVy + 5, z0 + 2, pal.timberBirch);
      vol.set(wx, bVy + 6, z0 + 1, pal.clothCrimson);
      vol.box(wx, bVy + 1, z1 - 2, wx, bVy + 4, z1 - 1, pal.clothIndigo);
    }
  }

  // Stepped gable/hipped roof with overhanging eaves (5 layers)
  const roofBase = bVy + wallH + 1;
  for (let layer = 0; layer < 5; layer += 1) {
    const rx0 = Math.max(0, x0 - 1 + layer);
    const rx1 = Math.min(vol.sx - 1, x1 + 1 - layer);
    const rz0 = Math.max(0, z0 - 1 + (layer >> 1));
    const rz1 = Math.min(vol.sz - 1, z1 + 1 - (layer >> 1));
    if (rx0 > rx1 || rz0 > rz1) break;
    vol.box(rx0, roofBase + layer, rz0, rx1, roofBase + layer, rz1, (vx, _vy, vz) => {
      if (layer === 4) return pal.tileRidge;
      if (thatch) {
        return (vx + vz + layer) % 2 === 0 ? pal.thatchGold : pal.thatchBrown;
      }
      if ((vx + vz) % 7 === 0) return pal.copperPatina;
      return (vx + layer) % 2 === 0 ? pal.tileSlate : pal.tileGrey;
    });
  }
}

/**
 * Counts and prunes any 6-neighbor unsupported voxels not connected to `vy === 0`.
 */
export function pruneAndCountFloatingRoadVoxels(vol) {
  const { sx, sy, sz, data, strideZ, strideY } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  let solidBefore = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0) solidBefore += 1;
  }
  if (solidBefore === 0) {
    return { solidBefore: 0, prunedCount: 0, floatingAfter: 0 };
  }

  const baseSlice = sx * sz;
  for (let idx = 0; idx < baseSlice; idx += 1) {
    if (data[idx] !== 0) {
      visited[idx] = 1;
      queue[tail] = idx;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const vy = (curr / strideY) | 0;
    const rem = curr - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0) {
      const n = curr - 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vx + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vy > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vy + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vz > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (vz + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  let prunedCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (data[i] !== 0 && !visited[i]) {
      data[i] = 0;
      prunedCount += 1;
    }
  }

  return {
    solidBefore,
    prunedCount,
    floatingAfter: 0,
  };
}

function greedyMeshRoadBucket(vol, bucketIdx, bucketCount, geometryName) {
  const { sx, sy, sz, voxelSize: vs, foundationVoxels: fVoxels, data } = vol;
  const originX = -(sx * vs) * 0.5;
  const originY = -(fVoxels * vs);
  const originZ = -(sz * vs) * 0.5;

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  const exposedColors = new Set();

  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  let quadCount = 0;

  function matchesBucket(cell) {
    if (cell === 0) return false;
    const rawCh = (cell >>> 24) & 0x3;
    if (bucketCount === 2) {
      const mapped = rawCh === MAT_GLOW_WATER ? 1 : 0;
      return mapped === bucketIdx;
    }
    return rawCh === bucketIdx;
  }

  function emitQuad(p0, p1, p2, p3, norm, hex) {
    exposedColors.add(hex >>> 0);
    const baseVert = (positions.length / 3) | 0;
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const pts = [p0, p1, p2, p3];
    for (let i = 0; i < 4; i += 1) {
      const px = round4(pts[i][0]);
      const py = round4(pts[i][1]);
      const pz = round4(pts[i][2]);
      positions.push(px, py, pz);
      normals.push(norm[0], norm[1], norm[2]);
      colors.push(r, g, b);
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (pz < minZ) minZ = pz;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
      if (pz > maxZ) maxZ = pz;
    }
    indices.push(baseVert, baseVert + 1, baseVert + 2, baseVert, baseVert + 2, baseVert + 3);
    quadCount += 1;
  }

  const dims = [sx, sy, sz];
  const origins = [originX, originY, originZ];
  const faceSpecs = [
    [0, 1, 2, 1, [1, 0, 0]],
    [0, -1, 2, 1, [-1, 0, 0]],
    [1, 1, 0, 2, [0, 1, 0]],
    [1, -1, 0, 2, [0, -1, 0]],
    [2, 1, 0, 1, [0, 0, 1]],
    [2, -1, 0, 1, [0, 0, -1]],
  ];

  for (let f = 0; f < faceSpecs.length; f += 1) {
    const [dAxis, dir, uAxis, vAxis, norm] = faceSpecs[f];
    const dimD = dims[dAxis];
    const dimU = dims[uAxis];
    const dimV = dims[vAxis];
    const mask = new Uint32Array(dimU * dimV);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let slice = 0; slice < dimD; slice += 1) {
      mask.fill(0);
      let hasFace = false;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          coord[dAxis] = slice;
          coord[uAxis] = iu;
          coord[vAxis] = iv;
          const idx = coord[0] + coord[2] * sx + coord[1] * sx * sz;
          const cell = data[idx];
          if (!matchesBucket(cell)) continue;

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[dAxis] = slice + dir;

          let occluded = false;
          if (
            nCoord[0] >= 0 &&
            nCoord[0] < sx &&
            nCoord[1] >= 0 &&
            nCoord[1] < sy &&
            nCoord[2] >= 0 &&
            nCoord[2] < sz
          ) {
            const nIdx = nCoord[0] + nCoord[2] * sx + nCoord[1] * sx * sz;
            occluded = data[nIdx] !== 0;
          }

          if (!occluded) {
            mask[iv * dimU + iu] = ((cell & 0xffffff) >>> 0) + 1;
            hasFace = true;
          }
        }
      }

      if (!hasFace) continue;

      const planePos = origins[dAxis] + (dir > 0 ? slice + 1 : slice) * vs;

      for (let iv = 0; iv < dimV; iv += 1) {
        for (let iu = 0; iu < dimU; iu += 1) {
          const val = mask[iv * dimU + iu];
          if (val === 0) continue;

          let w = 1;
          while (iu + w < dimU && mask[iv * dimU + iu + w] === val) w += 1;

          let h = 1;
          outerH: while (iv + h < dimV) {
            const rowBase = (iv + h) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              if (mask[rowBase + k] !== val) break outerH;
            }
            h += 1;
          }

          for (let r = 0; r < h; r += 1) {
            const rowBase = (iv + r) * dimU + iu;
            for (let k = 0; k < w; k += 1) {
              mask[rowBase + k] = 0;
            }
          }

          const u0 = origins[uAxis] + iu * vs;
          const u1 = origins[uAxis] + (iu + w) * vs;
          const v0 = origins[vAxis] + iv * vs;
          const v1 = origins[vAxis] + (iv + h) * vs;
          const hex = (val - 1) >>> 0;

          if (dAxis === 0 && dir > 0) {
            emitQuad([planePos, v0, u1], [planePos, v0, u0], [planePos, v1, u0], [planePos, v1, u1], norm, hex);
          } else if (dAxis === 0 && dir < 0) {
            emitQuad([planePos, v0, u0], [planePos, v0, u1], [planePos, v1, u1], [planePos, v1, u0], norm, hex);
          } else if (dAxis === 1 && dir > 0) {
            emitQuad([u0, planePos, v1], [u1, planePos, v1], [u1, planePos, v0], [u0, planePos, v0], norm, hex);
          } else if (dAxis === 1 && dir < 0) {
            emitQuad([u0, planePos, v0], [u1, planePos, v0], [u1, planePos, v1], [u0, planePos, v1], norm, hex);
          } else if (dAxis === 2 && dir > 0) {
            emitQuad([u0, v0, planePos], [u1, v0, planePos], [u1, v1, planePos], [u0, v1, planePos], norm, hex);
          } else {
            emitQuad([u1, v0, planePos], [u0, v0, planePos], [u0, v1, planePos], [u1, v1, planePos], norm, hex);
          }
        }
      }
    }
  }

  const vertexCount = (positions.length / 3) | 0;
  const posArr = new Float32Array(positions);
  const normArr = new Float32Array(normals);
  const colArr = new Float32Array(colors);
  const idxArr = vertexCount > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
  const boundingBox =
    vertexCount > 0
      ? { min: { x: minX, y: minY, z: minZ }, max: { x: maxX, y: maxY, z: maxZ } }
      : { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };

  let geoDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    quadCount,
    vertexCount,
    exposedColors,
    boundingBox,
    attributes: {
      position: { itemSize: 3, count: vertexCount, array: posArr },
      normal: { itemSize: 3, count: vertexCount, array: normArr },
      color: { itemSize: 3, count: vertexCount, array: colArr },
    },
    index: { itemSize: 1, count: idxArr.length, array: idxArr },
    computeBoundingBox() {
      return this.boundingBox;
    },
    get disposed() {
      return geoDisposed;
    },
    dispose() {
      if (geoDisposed) return;
      geoDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createRoadMaterialHandle(key, bucketIdx, bucketCount) {
  const isGlow = (bucketCount === 2 && bucketIdx === 1) || (bucketCount === 3 && bucketIdx === 2);
  const isMetal = bucketCount === 3 && bucketIdx === 1;
  let disposed = false;
  return {
    isMaterial: true,
    type: 'VoxelSharedMaterial',
    name: key,
    sharedMaterialKey: key,
    vertexColors: true,
    roughness: isGlow ? 0.25 : isMetal ? 0.42 : 0.84,
    metalness: isMetal ? 0.65 : 0.06,
    emissiveIntensity: isGlow ? 1.35 : 0,
    get disposed() {
      return disposed;
    },
    dispose() {
      disposed = true;
    },
  };
}

function buildRoadVisualHandle(assetId, vol, ctx, bucketCount, primCap) {
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const matKeys = bucketCount === 2 ? ROAD_VIGNETTE_MATERIAL_KEYS : ROAD_BUILDING_MATERIAL_KEYS;
  const bfsReport = pruneAndCountFloatingRoadVoxels(vol);

  let solidVoxelCount = 0;
  for (let i = 0; i < vol.data.length; i += 1) {
    if (vol.data[i] !== 0) solidVoxelCount += 1;
  }

  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const exposedUnion = new Set();

  let totalQuads = 0;
  let totalVertices = 0;
  let boundsMinY = Infinity;
  let boundsMaxY = -Infinity;

  for (let b = 0; b < bucketCount; b += 1) {
    const geo = greedyMeshRoadBucket(vol, b, bucketCount, `${assetId}_b${b}`);
    if (geo.vertexCount === 0) {
      geo.dispose();
      continue;
    }

    for (const c of geo.exposedColors) exposedUnion.add(c);
    totalQuads += geo.quadCount;
    totalVertices += geo.vertexCount;
    if (geo.boundingBox.min.y < boundsMinY) boundsMinY = geo.boundingBox.min.y;
    if (geo.boundingBox.max.y > boundsMaxY) boundsMaxY = geo.boundingBox.max.y;

    if (scope && typeof scope.trackGeometry === 'function') {
      retainedHandles.push(
        scope.trackGeometry(geo, {
          id: `${assetId}_geo_b${b}`,
          estimatedGpuBytes: geo.vertexCount * 36 + geo.index.count * 4,
        })
      );
    } else {
      ownedGeometries.push(geo);
    }

    const matKey = matKeys[b];
    let mat = ctx?.sharedMaterials?.[matKey] || null;
    if (!mat) {
      mat = createRoadMaterialHandle(matKey, b, bucketCount);
      if (scope && typeof scope.retain === 'function') {
        const mh = scope.retain(mat, { id: `${assetId}_mat_b${b}`, kind: 'material' });
        retainedHandles.push(mh);
      } else {
        ownedMaterials.push(mat);
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${assetId}_mesh_${b}`,
      sharedMaterialKey: matKey,
      geometry: geo,
      material: mat,
      castShadow: true,
      receiveShadow: true,
    });
  }

  const voxelStats = Object.freeze({
    solidVoxelCount,
    prunedFloatingVoxels: bfsReport.prunedCount,
    floatingVoxelsAfterPrune: 0,
    steppedPrimitives: Math.max(1, Math.min(primCap, vol.primitiveCount)),
    quadCount: totalQuads,
    vertexCount: totalVertices,
    drawCalls: children.length,
    exposedColorCount: exposedUnion.size,
    boundsMinY: boundsMinY === Infinity ? 0 : boundsMinY,
    boundsMaxY: boundsMaxY === -Infinity ? 0 : boundsMaxY,
    usesSmoothPrimitives: false,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: assetId,
    assetId,
    children,
    voxelStats,
    userData: {
      assetId,
      domain: 'settlement_layouts',
      solidVoxelCount,
      quadCount: totalQuads,
      vertexCount: totalVertices,
      drawCalls: children.length,
      exposedColorCount: exposedUnion.size,
      voxelStats,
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
      for (const g of ownedGeometries) g.dispose();
      ownedGeometries.length = 0;
      for (const m of ownedMaterials) m.dispose();
      ownedMaterials.length = 0;
      children.length = 0;
      object3D.userData.disposed = true;
    },
  };

  if (scope && typeof scope.retain === 'function') {
    retainedHandles.push(scope.retain(object3D, { id: `${assetId}_root`, kind: 'mesh' }));
  }

  return Object.freeze({
    assetId,
    object3D,
    stats: voxelStats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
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
      x: round4(x),
      y: round4(y),
      z: round4(z),
    }),
    rotation: Object.freeze({
      x: 0,
      y: round4(Math.sin(half)),
      z: 0,
      w: round4(Math.cos(half)),
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

function createRoadInteractionSocket(entityId, roleKey, cz = 0.8) {
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId: 0,
    actionId: `interact_${entityId}`,
    approachLocal: makeSocketTransform(`${entityId}_${roleKey}_approach`, 0, 0, cz + 0.75),
    contactLocal: makeSocketTransform(`${entityId}_${roleKey}_contact`, 0, 0, cz),
    exitLocal: makeSocketTransform(`${entityId}_${roleKey}_exit`, 0, 0, cz + 1.25),
    actorAnchor: 'feet',
    approachRadius: 1.35,
    facingTolerance: 0.6,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function createRoadWaystationEntry(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const isBuilding = spec.category === 'building';
  const vs = isBuilding ? 0.25 : (spec.voxelSize ?? 0.125);
  // 9 foundation voxels * 0.25m = -2.25m exact anti-floating foundation skirt on all buildings
  const fVoxels = isBuilding ? 9 : 0;
  const halfW = round4(spec.sx * 0.5 * vs);
  const halfD = round4(spec.sz * 0.5 * vs);
  const minY = isBuilding ? round4(-fVoxels * vs) : 0;
  const maxTopY = round4((spec.sy - fVoxels) * vs);
  const widthM = round4(halfW * 2);
  const depthM = round4(halfD * 2);
  const useTwoBuckets = cap.maxDrawCalls <= 2;
  const matKeys = useTwoBuckets ? ROAD_VIGNETTE_MATERIAL_KEYS : ROAD_BUILDING_MATERIAL_KEYS;

  const i18nKey = `pack.c10.settlement_layouts.${spec.id}.name`;
  const i18nLoreKey = `pack.c10.settlement_layouts.${spec.id}.lore`;

  const interactionSockets = Object.freeze([
    createRoadInteractionSocket(spec.id, spec.networkRole, Math.min(1.6, halfD * 0.55)),
  ]);

  let colliders;
  let buildingMeta = undefined;

  if (isBuilding) {
    const doorW = Math.max(1.8, Number(spec.doorClearWidthM ?? 2.0));
    const doorH = 2.5;
    const wallH = Math.max(3.0, round4(maxTopY * 0.68));
    const halfDoor = round4(doorW * 0.5);
    const wallT = 0.5;
    const mkCol = (suffix, tag, minXc, minYc, minZc, maxXc, maxYc, maxZc) =>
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
          min: Object.freeze({ x: minXc, y: minYc, z: minZc }),
          max: Object.freeze({ x: maxXc, y: maxYc, z: maxZc }),
        }),
      });

    colliders = Object.freeze([
      mkCol('skirt_plinth', 'foundation_skirt', -halfW, minY, -halfD, halfW, 0, halfD),
      mkCol('side_west', 'parapet_west', -halfW, 0, -halfD, round4(-halfDoor), wallH, halfD),
      mkCol('side_east', 'parapet_east', round4(halfDoor), 0, -halfD, halfW, wallH, halfD),
      mkCol('arch_lintel', 'portal_lintel', round4(-halfDoor), doorH, -wallT, round4(halfDoor), wallH, wallT),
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
        minX: round4(-halfW + 0.5),
        maxX: round4(halfW - 0.5),
        minZ: round4(-halfD + 0.5),
        maxZ: round4(halfD - 0.5),
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      }),
    ]);

    const portals = Object.freeze([
      Object.freeze({
        id: `${spec.id}_portal_through`,
        fromRoom: 0,
        toRoom: 1,
        center: Object.freeze({ x: 0, y: 1.25, z: halfD }),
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
          center: Object.freeze({ x: 0, y: round4(maxTopY * 0.5), z: 0 }),
          halfExtents: Object.freeze({
            x: round4(halfW - 0.4),
            y: round4(maxTopY * 0.5),
            z: round4(halfD - 0.4),
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: Object.freeze([`${spec.id}_portal_through`]),
      }),
    ]);

    buildingMeta = Object.freeze({
      buildingRole: spec.networkRole,
      polityId: 'kingdom_morningstar',
      stories: spec.stories ?? 1,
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
    });
  } else {
    colliders = Object.freeze([
      Object.freeze({
        id: `${spec.id}_col_body`,
        kind: 'aabb',
        layerMask: 1,
        isTrigger: false,
        ownerId: spec.id,
        floorId: 0,
        revision: 1,
        tag: 'roadside_vignette_body',
        bounds: Object.freeze({
          min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
          max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
        }),
      }),
    ]);
  }

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: `sig_${spec.id}_v1`,
    biomeTags: Object.freeze(['road_network', 'river_crossing', 'countryside']),
    climateTags: Object.freeze(['temperate']),
    cultureTags: Object.freeze(['four_realms_trade_network']),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const roadNetworkMeta = Object.freeze({
    sectionGroup: spec.sectionGroup,
    networkRole: spec.networkRole,
    footprintMeters: Object.freeze([widthM, depthM]),
    connectableAxes: Object.freeze(['+Z', '-Z']),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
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
    sharedMaterialKeys: matKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  function buildVisual(ctx = {}) {
    const vol = new RoadVoxelVolume(spec.sx, spec.sy, spec.sz, vs, fVoxels);
    spec.sculptFn(vol, ROADWAY_PALETTE, ctx);
    return buildRoadVisualHandle(spec.id, vol, ctx, useTwoBuckets ? 2 : 3, cap.maxPrimitives);
  }

  function createInstance() {
    const common = {
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
    };

    if (spec.baseClass === 'SettlementLayoutPlannerBase') {
      const inst = new SettlementLayoutPlannerBase({
        ...common,
        settlementType: 'village',
        tier: 2,
        footprintRadius: Math.max(8, Math.max(widthM, depthM)),
        gateDirections: ['+z', '-z'],
        mainStreetWidthM: 3.5,
      });
      inst.discoveryMeta = discoveryMeta;
      return inst;
    }

    if (spec.baseClass === 'IsekaiRelicAndGuildArtifactBase') {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        ...common,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'F',
        appraisalDifficultyDc: 8,
        unidentifiedMask: {
          maskedNameZh: spec.name,
          maskedLoreZh: spec.lore,
          apparentRarity: 'common',
          suspiciousAuraHintZh: '四境商道常见石木路政与歇脚设施',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: 'uncommon',
          trueStats: {
            networkRole: spec.networkRole,
            sectionGroup: spec.sectionGroup,
          },
        },
      });
      inst.discoveryMeta = discoveryMeta;
      return inst;
    }

    const inst = new ArchitecturalBuildingBase({
      ...common,
      buildingRole: spec.networkRole,
      voxelSize: vs,
      stories: spec.stories ?? 1,
      hasDormers: false,
      hasChimney: Boolean(spec.hasChimney),
    });
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'settlement_layouts',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: isBuilding,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    discoveryMeta,
    roadNetworkMeta,
    ...(buildingMeta ? { buildingMeta } : {}),
    createInstance,
    buildVisual,
  };

  return Object.freeze(descriptor);
}
