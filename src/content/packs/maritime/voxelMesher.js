/**
 * @file src/content/packs/maritime/voxelMesher.js
 * V2 VoxelCraftKernel-backed micro-voxel sculpting & Baked-AO greedy meshing adapter
 * and spatial contract helpers for Track C2-09 + Resculpt Wave R2-08
 * `pack_c2_maritime_vessels_islands` (`src/content/packs/maritime/`).
 *
 * Hard guarantees:
 * - Zero top-level Three.js instantiations (all geometry/material/mesh objects created inside buildVisual).
 * - Zero smooth primitives (100% stepped/AO-merged micro-voxel quads via VoxelCraftKernel).
 * - Zero random wall/hull hash noise (clean horizontal plank strakes & geological strata bands).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const MAT_BUCKET_MATTE = 0;
export const MAT_BUCKET_METAL = 1;
export const MAT_BUCKET_EMISSIVE = 2;

export const MARITIME_MATERIAL_KEYS = Object.freeze([
  'mat_c2_sea_matte',
  'mat_c2_sea_metal',
  'mat_c2_sea_emissive',
]);

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

export function hashCoords3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Clean wide-plank horizontal strake banding (zero random checkerboard wall noise!).
 */
export function plankCourseColor(_vx, vy, _vz, colA, colB) {
  return ((vy >> 3) & 1) === 0 ? colA : colB;
}

export function clampNonZeroHex(hex) {
  const clean = (Number(hex) >>> 0) & 0xffffff;
  return clean === 0 ? 0x040404 : clean;
}

function bucketToMatId(matBucket) {
  if (matBucket === MAT_BUCKET_EMISSIVE) return 3;
  if (matBucket === MAT_BUCKET_METAL) return 2;
  return 1;
}

export class MaritimeVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.035) {
    this.craftGrid = new VoxelCraftGrid(sx, sy, sz, {
      voxelSizeMeters: Number(voxelSize) > 0 ? Number(voxelSize) : 0.035,
      materialKeys: [...MARITIME_MATERIAL_KEYS],
    });
    this.sx = this.craftGrid.dimX;
    this.sy = this.craftGrid.dimY;
    this.sz = this.craftGrid.dimZ;
    this.voxelSize = this.craftGrid.voxelSizeMeters;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
  }

  inBounds(vx, vy, vz) {
    return this.craftGrid.inBounds(vx | 0, vy | 0, vz | 0);
  }

  index(vx, vy, vz) {
    return (vy | 0) * this.strideY + (vz | 0) * this.strideZ + (vx | 0);
  }

  get(vx, vy, vz) {
    const raw = this.craftGrid.get(vx | 0, vy | 0, vz | 0);
    return raw & 0x00ffffff;
  }

  getMat(vx, vy, vz) {
    const raw = this.craftGrid.get(vx | 0, vy | 0, vz | 0);
    if (raw === 0) return 0;
    return ((raw >>> 24) & 0xff) - 1;
  }

  set(vx, vy, vz, colorHex, matBucket = MAT_BUCKET_MATTE) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.craftGrid.inBounds(ix, iy, iz)) return;
    if (!colorHex || colorHex <= 0) {
      this.craftGrid.clear(ix, iy, iz);
      return;
    }
    this.craftGrid.set(ix, iy, iz, clampNonZeroHex(colorHex), bucketToMatId(matBucket));
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const minX = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
    const maxX = Math.min(this.sx - 1, Math.max(Math.round(x0), Math.round(x1)));
    const minY = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
    const maxY = Math.min(this.sy - 1, Math.max(Math.round(y0), Math.round(y1)));
    const minZ = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
    const maxZ = Math.min(this.sz - 1, Math.max(Math.round(z0), Math.round(z1)));
    if (minX > maxX || minY > maxY || minZ > maxZ) return;

    if (!colorOrFn) {
      this.craftGrid.clearBox(minX, minY, minZ, maxX, maxY, maxZ);
      return;
    }

    const matId = bucketToMatId(matBucket);
    if (typeof colorOrFn === 'function') {
      this.craftGrid.box(
        minX,
        minY,
        minZ,
        maxX,
        maxY,
        maxZ,
        (vx, vy, vz) => clampNonZeroHex(colorOrFn(vx, vy, vz)),
        matId
      );
      return;
    }
    this.craftGrid.box(minX, minY, minZ, maxX, maxY, maxZ, clampNonZeroHex(colorOrFn), matId);
  }

  /**
   * Stamps a stepped octagonal vertical mast or sea-stack column (`octagonal_mast`).
   */
  octagonalColumn(cx, cz, y0, y1, radiusVox, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const r = Math.max(0, Math.round(radiusVox));
    if (r === 0) {
      this.box(Math.round(cx), y0, Math.round(cz), Math.round(cx), y1, Math.round(cz), colorOrFn, matBucket);
      return;
    }
    if (!colorOrFn) {
      const diagLimit = Math.max(1, Math.round(r * 1.42));
      const minX = Math.max(0, Math.floor(cx - r));
      const maxX = Math.min(this.sx - 1, Math.ceil(cx + r));
      const minZ = Math.max(0, Math.floor(cz - r));
      const maxZ = Math.min(this.sz - 1, Math.ceil(cz + r));
      const minY = Math.max(0, Math.min(y0, y1) | 0);
      const maxY = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
      for (let vy = minY; vy <= maxY; vy += 1) {
        for (let vz = minZ; vz <= maxZ; vz += 1) {
          const dz = Math.abs(vz - cz);
          if (dz > r) continue;
          for (let vx = minX; vx <= maxX; vx += 1) {
            const dx = Math.abs(vx - cx);
            if (dx <= r && dx + dz <= diagLimit) {
              this.craftGrid.clear(vx, vy, vz);
            }
          }
        }
      }
      return;
    }

    const diagLimit = Math.max(1, Math.round(r * 1.42));
    const minX = Math.max(0, Math.floor(cx - r));
    const maxX = Math.min(this.sx - 1, Math.ceil(cx + r));
    const minZ = Math.max(0, Math.floor(cz - r));
    const maxZ = Math.min(this.sz - 1, Math.ceil(cz + r));
    const minY = Math.max(0, Math.min(y0, y1) | 0);
    const maxY = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = minY; vy <= maxY; vy += 1) {
      for (let vz = minZ; vz <= maxZ; vz += 1) {
        const dz = Math.abs(vz - cz);
        if (dz > r) continue;
        for (let vx = minX; vx <= maxX; vx += 1) {
          const dx = Math.abs(vx - cx);
          if (dx <= r && dx + dz <= diagLimit) {
            const col = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
            this.set(vx, vy, vz, col, matBucket);
          }
        }
      }
    }
  }

  /**
   * Stamps a hollowed open-quadrant stepped paddlewheel (`stepped_paddlewheel`) in the YZ plane.
   */
  steppedPaddlewheel(x0, x1, cy, cz, radiusVox, frameHex, bladeHex, hubMat = MAT_BUCKET_METAL) {
    const r = Math.max(3, Math.round(radiusVox));
    const cut = Math.floor(r * 1.44);
    const ax0 = Math.round(x0);
    const ax1 = Math.round(x1);
    const icy = Math.round(cy);
    const icz = Math.round(cz);

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const ady = Math.abs(dy);
        const adz = Math.abs(dz);
        const manhattan = ady + adz;
        if (manhattan > cut) continue;
        const isRim = Math.max(ady, adz) === r || manhattan >= cut - 1;
        const isHub = ady <= 1 && adz <= 1 && !(ady === 1 && adz === 1);
        const isSpoke = dy === 0 || dz === 0;
        if (!isRim && !isHub && !isSpoke) continue;

        if (isHub) {
          this.box(ax0, icy + dy, icz + dz, ax1, icy + dy, icz + dz, frameHex, hubMat);
        } else if (isRim) {
          this.set(ax0, icy + dy, icz + dz, frameHex, hubMat);
          this.set(ax1, icy + dy, icz + dz, frameHex, hubMat);
          if (isSpoke && ax1 > ax0) {
            this.box(ax0, icy + dy, icz + dz, ax1, icy + dy, icz + dz, bladeHex, MAT_BUCKET_MATTE);
          }
        } else {
          this.box(ax0, icy + dy, icz + dz, ax1, icy + dy, icz + dz, frameHex, hubMat);
        }
      }
    }
  }

  /**
   * Stamps a carved ship steering helm wheel on the quarterdeck at `vz`.
   */
  stampHelmWheel(cx, baseVy, vz, radiusVox = 2, rimHex = 0x5c3820, spokeHex = 0x9c7248, hubHex = 0xd4a348) {
    const midX = Math.round(cx);
    const r = Math.max(2, Math.round(radiusVox));
    const cy = baseVy + r;
    const cut = Math.floor(r * 1.45);
    this.box(midX, baseVy, vz, midX, cy, vz, spokeHex, MAT_BUCKET_MATTE);
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const adx = Math.abs(dx);
        const ady = Math.abs(dy);
        if (adx + ady > cut) continue;
        const isRim = Math.max(adx, ady) === r || adx + ady >= cut - 1;
        const isHub = adx === 0 && ady === 0;
        const isSpoke = dx === 0 || dy === 0;
        if (!isRim && !isHub && !isSpoke) continue;
        this.set(
          midX + dx,
          cy + dy,
          vz,
          isHub ? hubHex : isRim ? rimHex : spokeHex,
          isHub ? MAT_BUCKET_METAL : MAT_BUCKET_MATTE
        );
      }
    }
  }

  /**
   * Delegates curved spine sculpting (keel-to-figurehead, whale torso, driftwood arch) to VoxelCraftGrid.
   */
  sculptTaperedSpine(points, options = {}) {
    this.craftGrid.sculptTaperedSpine(points, {
      ...options,
      matKey: bucketToMatId(options.matBucket ?? MAT_BUCKET_MATTE),
    });
  }

  /**
   * Delegates 1-2 voxel thin membrane sculpting (lateen sails, whale flukes/flippers, flags) to VoxelCraftGrid.
   */
  sculptThinMembrane(pA, pB, pC, options = {}) {
    this.craftGrid.sculptThinMembrane(pA, pB, pC, {
      ...options,
      matKey: bucketToMatId(options.matBucket ?? MAT_BUCKET_MATTE),
    });
  }

  /**
   * Delegates airy overhanging foliage crown sculpting (coastal pine, tropical palms) to VoxelCraftGrid.
   */
  sculptLayeredCanopy(cx, cy, cz, rx, ry, rz, options = {}) {
    this.craftGrid.sculptLayeredCanopy(cx, cy, cz, rx, ry, rz, {
      ...options,
      matKey: bucketToMatId(options.matBucket ?? MAT_BUCKET_MATTE),
    });
  }

  /**
   * Stamps a streamlined V2 tapered ship hull (+Z bow prow, -Z stern transom) from keel vy = 0
   * up to gunwale, with quantized rib stations, brass hull portholes, and curved prow stem.
   */
  stampTaperedHull({
    cx,
    zStern,
    zBow,
    keelVy = 0,
    deckVy,
    bulwarkVy,
    maxHalfBeamVox,
    hullColorFn,
    deckColorFn,
    trimHex,
    keelHex,
    sternCabinTopVy = 0,
    portholeHex = 0xc99b42,
  }) {
    const len = Math.max(4, zBow - zStern);
    const midX = Math.round(cx);

    // Continuous centerline keel at vy = keelVy + curved stemhead sweep up to prow
    this.box(midX - 1, keelVy, zStern + 2, midX + 1, keelVy + 1, zBow - 2, keelHex, MAT_BUCKET_MATTE);
    this.sculptTaperedSpine(
      [
        { x: midX, y: keelVy + 1, z: zBow - 4, rx: 1.1, ry: 1.2, rz: 1.3, color: keelHex },
        { x: midX, y: Math.round((keelVy + deckVy) * 0.6), z: zBow - 1, rx: 1.0, ry: 1.1, rz: 1.2, color: keelHex },
        { x: midX, y: bulwarkVy + 2, z: Math.min(this.sz - 2, zBow + 1), rx: 0.8, ry: 1.0, rz: 1.0, color: trimHex },
      ],
      { matBucket: MAT_BUCKET_MATTE, stepsPerSeg: 8 }
    );

    for (let vz = zStern; vz <= zBow; vz += 1) {
      const zq = zStern + Math.floor((vz - zStern) / 4) * 4;
      const t = (zq - zStern) / len;
      let longFactor;
      if (t < 0.25) {
        const u = t / 0.25;
        longFactor = 0.58 + 0.42 * Math.sin(u * Math.PI * 0.5);
      } else if (t <= 0.62) {
        longFactor = 1.0;
      } else {
        const u = (t - 0.62) / 0.38;
        longFactor = Math.max(0.08, Math.pow(1 - u, 1.28));
      }

      const sheerRise = t < 0.18 ? 1 : t > 0.82 ? 1 : 0;
      const localDeckVy = deckVy;
      const localTopVy = bulwarkVy + sheerRise;

      for (let vy = keelVy; vy <= localTopVy; vy += 1) {
        const vyQ = keelVy + (((vy - keelVy) >> 2) << 2);
        const vertT = Math.min(1, (vyQ - keelVy) / Math.max(1, localDeckVy - keelVy));
        const flare = 0.28 + 0.72 * Math.pow(vertT, 0.58);
        const halfW = Math.max(0, Math.round(maxHalfBeamVox * longFactor * flare));
        const xL = Math.round(cx - halfW);
        const xR = Math.round(cx + halfW);

        if (vy < localDeckVy) {
          this.box(xL, vy, vz, xR, vy, vz, hullColorFn, MAT_BUCKET_MATTE);
          if (vy === localDeckVy - 2 && t > 0.3 && t < 0.7 && (vz - zStern) % 10 === 0 && halfW >= 3) {
            this.set(xL, vy, vz, portholeHex, MAT_BUCKET_METAL);
            this.set(xR, vy, vz, portholeHex, MAT_BUCKET_METAL);
          }
        } else if (vy === localDeckVy) {
          this.box(xL, vy, vz, xR, vy, vz, deckColorFn, MAT_BUCKET_MATTE);
          this.set(xL, vy, vz, trimHex, MAT_BUCKET_MATTE);
          this.set(xR, vy, vz, trimHex, MAT_BUCKET_MATTE);
        } else {
          const isEnd = vz === zStern || vz >= zBow - 1;
          if (isEnd) {
            this.box(xL, vy, vz, xR, vy, vz, trimHex, MAT_BUCKET_MATTE);
          } else {
            this.set(xL, vy, vz, vy === localTopVy ? trimHex : hullColorFn(xL, vy, vz), MAT_BUCKET_MATTE);
            this.set(xR, vy, vz, vy === localTopVy ? trimHex : hullColorFn(xR, vy, vz), MAT_BUCKET_MATTE);
          }
        }
      }

      if (sternCabinTopVy > bulwarkVy && t <= 0.24) {
        const cabHalf = Math.max(2, Math.round(maxHalfBeamVox * longFactor * 0.85));
        const cx0 = Math.round(cx - cabHalf);
        const cx1 = Math.round(cx + cabHalf);
        this.box(cx0, localDeckVy + 1, vz, cx1, sternCabinTopVy - 1, vz, hullColorFn, MAT_BUCKET_MATTE);
        this.box(cx0, sternCabinTopVy, vz, cx1, sternCabinTopVy, vz, deckColorFn, MAT_BUCKET_MATTE);
      }
    }
  }

  countSolidVoxels() {
    let count = 0;
    const cells = this.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
    return count;
  }

  pruneFloatingVoxels() {
    return this.craftGrid.pruneFloatingVoxels({ policy: 'ground' });
  }
}

function computePositionsAabb(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  if (!Number.isFinite(minX)) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }
  return {
    min: { x: round4(minX), y: round4(minY), z: round4(minZ) },
    max: { x: round4(maxX), y: round4(maxY), z: round4(maxZ) },
  };
}

export function buildGreedyMaritimeAssetHandle(assetId, grid, ctx = {}, options = {}) {
  const craft = buildCraftAssetHandle(assetId, grid.craftGrid, {
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });

  const yOffset = round4(options.yOffset ?? 0);
  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const sharedMats =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const scopeHandles = [];

  for (let i = 0; i < craft.object3D.buffers.length; i += 1) {
    const buf = craft.object3D.buffers[i];
    const child = craft.object3D.children[i];
    const matKey = buf.materialKey || 'mat_c2_sea_matte';
    const kind = matKey.includes('metal') ? 'metal' : matKey.includes('emissive') ? 'emissive' : 'matte';

    if (yOffset !== 0) {
      const pos = buf.positions;
      for (let p = 1; p < pos.length; p += 3) {
        pos[p] = round4(pos[p] + yOffset);
      }
    }

    const geom = child.geometry;
    geom.isBufferGeometry = true;
    geom.type = 'BufferGeometry';
    geom.disposed = false;
    geom.boundingBox = null;
    geom.getAttribute = function getAttribute(attrName) {
      return this.attributes[attrName] || null;
    };
    geom.getIndex = function getIndex() {
      return this.index;
    };
    geom.computeBoundingBox = function computeBoundingBox() {
      this.boundingBox = computePositionsAabb(this.attributes.position.array);
      return this.boundingBox;
    };
    geom.dispose = function disposeGeom() {
      this.disposed = true;
    };
    geom.computeBoundingBox();

    if (scope) {
      scopeHandles.push(
        scope.retain(geom, {
          id: `${assetId}_geom_${kind}`,
          kind: 'geometry',
          estimatedGpuBytes:
            buf.positions.byteLength +
            buf.normals.byteLength +
            buf.colors.byteLength +
            buf.indices.byteLength,
        })
      );
    } else {
      ownedGeometries.push(geom);
    }

    const sharedKey = options.materialKeys?.[kind] || matKey;
    let mat = sharedMats?.[sharedKey] || null;
    if (!mat) {
      mat = {
        isMaterial: true,
        type: 'MeshStandardMaterial',
        kind,
        vertexColors: true,
        roughness: kind === 'metal' ? 0.36 : kind === 'emissive' ? 0.26 : 0.82,
        metalness: kind === 'metal' ? 0.84 : 0.06,
        emissiveHex: kind === 'emissive' ? 0xffc966 : 0x000000,
        disposed: false,
        dispose() {
          this.disposed = true;
        },
      };
      if (scope) {
        scopeHandles.push(
          scope.retain(mat, {
            id: `${assetId}_mat_${kind}`,
            kind: 'material',
            sharedKey,
          })
        );
      } else {
        ownedMaterials.push(mat);
      }
    }

    child.name = `${assetId}_${kind}`;
    child.material = mat;
    child.position = { x: 0, y: 0, z: 0 };
    child.rotation = { x: 0, y: 0, z: 0 };
    child.scale = { x: 1, y: 1, z: 1 };
    child.children = [];
    child.parent = craft.object3D;
    child.userData = {};
  }

  if (yOffset !== 0) {
    craft.bounds.min.y = round4(craft.bounds.min.y + yOffset);
    craft.bounds.max.y = round4(craft.bounds.max.y + yOffset);
  }

  const group = craft.object3D;
  group.isGroup = true;
  group.name = assetId;
  group.position = { x: 0, y: 0, z: 0 };
  group.rotation = { x: 0, y: 0, z: 0 };
  group.scale = { x: 1, y: 1, z: 1 };
  group.parent = null;
  group.userData = {
    assetId,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craft.stats,
    voxelSizeMeters: grid.voxelSize,
    solidVoxelCount: craft.stats.solidVoxels,
    quadCount: craft.stats.quadCount,
    vertexCount: craft.stats.vertexCount,
    drawCalls: craft.stats.drawCalls,
    distinctColorCount: craft.stats.distinctColorCount,
    disposed: false,
  };

  let disposed = false;
  const origDispose = group.dispose.bind(group);
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    group.userData.disposed = true;

    for (const h of scopeHandles) {
      if (h && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (const g of ownedGeometries) {
      g.dispose();
    }
    ownedGeometries.length = 0;

    for (const m of ownedMaterials) {
      m.dispose();
    }
    ownedMaterials.length = 0;

    origDispose();
  };
  group.dispose = dispose;

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    object3D: group,
    bounds: craft.bounds,
    stats: craft.stats,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose,
  });
}

export function makeAabbCollider(id, ownerId, min, max, floorId = 0, isTrigger = false) {
  return {
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger,
    ownerId,
    floorId,
    revision: 1,
    bounds: {
      min: { x: min.x, y: min.y, z: min.z },
      max: { x: max.x, y: max.y, z: max.z },
    },
  };
}

export function makeInteractionSocket({
  id,
  entityId,
  floorId = 0,
  actionId,
  role = null,
  approachPos,
  contactPos,
  exitPos,
  approachRadius = 1.15,
}) {
  const unitQuat = { x: 0, y: 0, z: 0, w: 1 };
  const sock = {
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: { position: { ...approachPos }, rotation: { ...unitQuat } },
    contactLocal: { position: { ...contactPos }, rotation: { ...unitQuat } },
    exitLocal: { position: { ...(exitPos || approachPos) }, rotation: { ...unitQuat } },
    actorAnchor: 'feet',
    approachRadius,
    facingTolerance: 0.7,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
  if (role) {
    sock.role = role;
  }
  return sock;
}

export function makeIconRecipe(assetId, primaryMat, secondaryMat, options = {}) {
  return {
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: options.azimuthDeg ?? 40,
    elevationDeg: options.elevationDeg ?? 28,
    bakeResolutionPx: options.bakeResolutionPx ?? 512,
    outputSizePx: options.outputSizePx ?? 128,
    cameraFramingRatio: options.cameraFramingRatio ?? 0.84,
    safePaddingRatio: options.safePaddingRatio ?? 0.08,
    tintChannels: ['primary', 'secondary', 'fixed'],
    primaryMaterialIds: [primaryMat],
    secondaryMaterialIds: [secondaryMat],
    fixedMaterialIds: ['mat_c2_sea_emissive'],
  };
}

export { lerpColorHex, shadeColorHex };
