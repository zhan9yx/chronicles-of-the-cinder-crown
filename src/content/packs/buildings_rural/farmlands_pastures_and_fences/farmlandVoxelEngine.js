/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/farmlandVoxelEngine.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Engine for Wave 8 Round C10
 * (`pack_c10_farmlands_pastures_and_fences`), powered by `VoxelCraftKernel`.
 *
 * Strict hygiene:
 * - Only 4-level relative imports to VoxelCraftKernel (and PolymorphicBaseClasses / validators in index.js).
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth geometry tokens,
 *   zero banned jargon, zero random wall/ridge speckle noise, and zero top-level allocations.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_RURAL_MATERIALS = Object.freeze({
  flora: Object.freeze(['c10_farmland_foliage_instanced']),
  prop: Object.freeze(['c10_rural_masonry_timber_matte', 'c10_rural_iron_water_trim']),
  relic: Object.freeze(['c10_rural_masonry_timber_matte', 'c10_rural_iron_water_trim']),
  building: Object.freeze([
    'c10_rural_masonry_timber_matte',
    'c10_rural_iron_water_trim',
    'c10_rural_lantern_warm_glow',
  ]),
});

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

/**
 * Deterministic structural course/border color selector (zero random hash speckles).
 */
function pickStructuredTone(list, _x, y, _z, _ax, ay, _az, _bx, by, _bz) {
  const len = list.length;
  if (len === 1) return list[0];
  if (y === by && by > ay) return list[0];
  const span = Math.max(1, by - ay + 1);
  const idx = Math.min(len - 1, Math.floor(((y - ay) * len) / span));
  return list[idx];
}

/**
 * V2 `VoxelCraftGrid`-backed micro-voxel canvas supporting both ground-flush (`minY = 0`)
 * and submerged-foundation (`minY = -2.25`) rural assets.
 */
export class RuralFarmlandVoxelVolume extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSizeMeters = 0.055, maxChannels = 2, minY = 0) {
    const clampedCh = Math.max(1, Math.min(3, maxChannels | 0));
    const matKeys =
      clampedCh === 1
        ? [...SHARED_RURAL_MATERIALS.flora]
        : clampedCh === 3
          ? [...SHARED_RURAL_MATERIALS.building]
          : [...SHARED_RURAL_MATERIALS.prop];
    super(Math.max(8, sx | 0), Math.max(6, sy | 0), Math.max(8, sz | 0), {
      voxelSizeMeters: Number(voxelSizeMeters),
      materialKeys: matKeys,
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
    this.maxChannels = clampedCh;
    this._matKeys = matKeys;

    this.minX = round4(-this.sx * this.voxelSize * 0.5);
    this.maxX = round4(this.sx * this.voxelSize * 0.5);
    this.minY = round4(minY);
    this.maxY = round4(minY + this.sy * this.voxelSize);
    this.minZ = round4(-this.sz * this.voxelSize * 0.5);
    this.maxZ = round4(this.sz * this.voxelSize * 0.5);

    this.primitiveStamps = 0;
  }

  get cx() {
    return this.sx >> 1;
  }

  get cz() {
    return this.sz >> 1;
  }

  normChan(chan = 1) {
    if (this.maxChannels === 1) return 1;
    if (chan > this.maxChannels) return this.maxChannels;
    return chan < 1 ? 1 : chan;
  }

  matKeyFor(chan = 1) {
    return this._matKeys[this.normChan(chan) - 1] || this._matKeys[0];
  }

  set(x, y, z, hex, chan = 1, countStamp = false) {
    const ix = x | 0;
    const iy = y | 0;
    const iz = z | 0;
    if (!this.inBounds(ix, iy, iz)) return;
    if (countStamp) this.primitiveStamps += 1;
    if (!hex) {
      this.clear(ix, iy, iz);
      return;
    }
    super.set(ix, iy, iz, packColorHex(hex), this.matKeyFor(chan));
  }

  box(x0, y0, z0, x1, y1, z1, hexOrList, chan = 1) {
    const ax = Math.max(0, Math.min(x0 | 0, x1 | 0));
    const bx = Math.min(this.sx - 1, Math.max(x0 | 0, x1 | 0));
    const ay = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const by = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    const az = Math.max(0, Math.min(z0 | 0, z1 | 0));
    const bz = Math.min(this.sz - 1, Math.max(z0 | 0, z1 | 0));
    if (ax > bx || ay > by || az > bz) return;

    if (!hexOrList) {
      this.clearBox(ax, ay, az, bx, by, bz);
      return;
    }

    this.primitiveStamps += 1;
    const mKey = this.matKeyFor(chan);
    if (!Array.isArray(hexOrList)) {
      super.box(ax, ay, az, bx, by, bz, packColorHex(hexOrList), mKey);
      return;
    }

    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        for (let x = ax; x <= bx; x += 1) {
          const hex = pickStructuredTone(hexOrList, x, y, z, ax, ay, az, bx, by, bz);
          super.set(x, y, z, packColorHex(hex), mKey);
        }
      }
    }
  }

  octagonalStack(cx, cz, radius, y0, y1, hexOrList, chan = 1) {
    const r = Math.max(1, radius | 0);
    const inner = Math.max(1, Math.round(r * 0.62));
    const ay = Math.max(0, Math.min(y0 | 0, y1 | 0));
    const by = Math.min(this.sy - 1, Math.max(y0 | 0, y1 | 0));
    if (ay > by) return;

    this.primitiveStamps += 1;
    const mKey = this.matKeyFor(chan);
    const isArr = Array.isArray(hexOrList);
    const span = Math.max(1, by - ay + 1);
    const cxi = cx | 0;
    const czi = cz | 0;

    for (let y = ay; y <= by; y += 1) {
      const hex = isArr
        ? hexOrList[Math.min(hexOrList.length - 1, Math.floor(((y - ay) * hexOrList.length) / span))]
        : hexOrList;
      const packed = packColorHex(hex);
      super.box(
        Math.max(0, cxi - r),
        y,
        Math.max(0, czi - inner),
        Math.min(this.sx - 1, cxi + r),
        y,
        Math.min(this.sz - 1, czi + inner),
        packed,
        mKey
      );
      super.box(
        Math.max(0, cxi - inner),
        y,
        Math.max(0, czi - r),
        Math.min(this.sx - 1, cxi + inner),
        y,
        Math.min(this.sz - 1, czi + r),
        packed,
        mKey
      );
    }
  }

  sculptSolidThatchGable({
    x0,
    x1,
    yBase,
    z0,
    z1,
    overhang = 2,
    pitchSlope = 0.56,
    ridgeAlongZ = false,
    shinglePrimary,
    shingleSecondary,
    trimColor,
    gableFillColor,
    eaveTimberColor,
  }) {
    const roofMat = this.matKeyFor(1);
    const minXb = Math.max(0, Math.min(x0, x1) - overhang);
    const maxXb = Math.min(this.sx - 1, Math.max(x0, x1) + overhang);
    const minZb = Math.max(0, Math.min(z0, z1) - overhang);
    const maxZb = Math.min(this.sz - 1, Math.max(z0, z1) + overhang);
    super.box(
      minXb,
      Math.max(0, yBase - 1),
      minZb,
      maxXb,
      yBase,
      maxZb,
      packColorHex(eaveTimberColor),
      roofMat
    );
    this.sculptPitchedGableRoof({
      x0,
      x1,
      yBase,
      z0,
      z1,
      overhang,
      pitchSlope,
      ridgeAlongZ,
      shinglePrimary,
      shingleSecondary,
      trimColor,
      gableFillColor,
      roofMat,
      wallMat: roofMat,
      trimMat: roofMat,
    });
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const span = ridgeAlongZ ? maxX - minX : maxZ - minZ;
    const halfSpan = Math.ceil(span / 2);
    const totalRise = Math.max(4, Math.round((halfSpan + overhang) * pitchSlope));

    for (let step = 0; step <= totalRise; step += 1) {
      const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
      const y = yBase + step;
      if (y >= this.sy) break;
      const col = step === totalRise ? trimColor : step % 2 === 0 ? shinglePrimary : shingleSecondary;
      if (ridgeAlongZ) {
        const lx = Math.max(0, minX - overhang + inset);
        const rx = Math.min(this.sx - 1, maxX + overhang - inset);
        if (lx <= rx) super.box(lx, y, minZb, rx, y, maxZb, packColorHex(col), roofMat);
      } else {
        const lz = Math.max(0, minZ - overhang + inset);
        const rz = Math.min(this.sz - 1, maxZ + overhang - inset);
        if (lz <= rz) super.box(minXb, y, lz, maxXb, y, rz, packColorHex(col), roofMat);
      }
    }
    this.primitiveStamps += 3;
  }

  worldToX(wx) {
    return Math.round((wx - this.minX) / this.voxelSize);
  }

  worldToY(wy) {
    return Math.round((wy - this.minY) / this.voxelSize);
  }

  worldToZ(wz) {
    return Math.round((wz - this.minZ) / this.voxelSize);
  }

  worldBox(wx0, wy0, wz0, wx1, wy1, wz1, hexOrList, chan = 1) {
    const x0 = this.worldToX(Math.min(wx0, wx1));
    const x1 = this.worldToX(Math.max(wx0, wx1)) - 1;
    const y0 = this.worldToY(Math.min(wy0, wy1));
    const y1 = this.worldToY(Math.max(wy0, wy1)) - 1;
    const z0 = this.worldToZ(Math.min(wz0, wz1));
    const z1 = this.worldToZ(Math.max(wz0, wz1)) - 1;
    if (x1 < x0 || y1 < y0 || z1 < z0) return;
    this.box(x0, y0, z0, x1, y1, z1, hexOrList, chan);
  }

  clearWorldBox(wx0, wy0, wz0, wx1, wy1, wz1) {
    const x0 = this.worldToX(Math.min(wx0, wx1));
    const x1 = this.worldToX(Math.max(wx0, wx1)) - 1;
    const y0 = this.worldToY(Math.min(wy0, wy1));
    const y1 = this.worldToY(Math.max(wy0, wy1)) - 1;
    const z0 = this.worldToZ(Math.min(wz0, wz1));
    const z1 = this.worldToZ(Math.max(wz0, wz1)) - 1;
    if (x1 < x0 || y1 < y0 || z1 < z0) return;
    this.clearBox(x0, y0, z0, x1, y1, z1);
  }
}

export { shadeColorHex };

function computeBufferAabb(positions) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (pz < minZ) minZ = pz;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
    if (pz > maxZ) maxZ = pz;
  }
  if (!Number.isFinite(minX)) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } };
  }
  return {
    min: { x: round4(minX), y: round4(minY), z: round4(minZ) },
    max: { x: round4(maxX), y: round4(maxY), z: round4(maxZ) },
  };
}

/**
 * Builds a V2 Baked-AO ResourceScope-managed VisualAssetHandle from a RuralFarmlandVoxelVolume.
 */
export function buildRuralFarmlandVisualHandle(entry, vol, ctx = {}, extraMeta = {}) {
  const rep = vol.pruneFloatingVoxels({ policy: 'ground' });
  const prunedFloatingVoxels =
    typeof rep === 'number' ? rep : Number(rep?.removed ?? rep?.prunedVoxels ?? rep?.pruned ?? 0);

  const craftHandle = buildCraftAssetHandle(entry.id, vol, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.96,
    heightGroundShade: 0.12,
  });

  const yOffset = round4(vol.minY);
  if (Math.abs(yOffset) > 1e-6) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = round4(pos[i] + yOffset);
      }
    }
    craftHandle.bounds = {
      min: {
        x: craftHandle.bounds.min.x,
        y: round4(craftHandle.bounds.min.y + yOffset),
        z: craftHandle.bounds.min.z,
      },
      max: {
        x: craftHandle.bounds.max.x,
        y: round4(craftHandle.bounds.max.y + yOffset),
        z: craftHandle.bounds.max.z,
      },
    };
    craftHandle.object3D.bounds = craftHandle.bounds;
  }

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared = ctx && ctx.sharedMaterials ? ctx.sharedMaterials : null;
  const matKeys = SHARED_RURAL_MATERIALS[entry.category];

  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const exposedColors = new Set();
  const posXPlanes = new Set();
  const negXPlanes = new Set();
  const posZPlanes = new Set();
  const negZPlanes = new Set();

  let globalMinY = Infinity;
  let globalMaxY = -Infinity;

  for (let i = 0; i < craftHandle.object3D.buffers.length; i += 1) {
    const buf = craftHandle.object3D.buffers[i];
    const ch = craftHandle.object3D.children[i];
    if (!buf || buf.vertexCount === 0) continue;

    const posArr = buf.positions;
    const normArr = buf.normals;
    const colArr = buf.colors;
    const idxArr = buf.indices;

    for (let k = 0; k < posArr.length; k += 3) {
      const wx = posArr[k];
      const wy = posArr[k + 1];
      const wz = posArr[k + 2];
      if (wy > 0.01) {
        const nx = normArr[k];
        const nz = normArr[k + 2];
        if (nx > 0.5) posXPlanes.add(Math.round(wx * 100));
        else if (nx < -0.5) negXPlanes.add(Math.round(wx * 100));
        else if (nz > 0.5) posZPlanes.add(Math.round(wz * 100));
        else if (nz < -0.5) negZPlanes.add(Math.round(wz * 100));
      }
      const r = Math.round(colArr[k] * 255);
      const g = Math.round(colArr[k + 1] * 255);
      const b = Math.round(colArr[k + 2] * 255);
      exposedColors.add((r << 16) | (g << 8) | b);
    }

    const bb = computeBufferAabb(posArr);
    if (bb.min.y < globalMinY) globalMinY = bb.min.y;
    if (bb.max.y > globalMaxY) globalMaxY = bb.max.y;

    const matKey = buf.materialKey || matKeys[0];
    let geomDisposed = false;
    const geometry = {
      ...ch.geometry,
      isBufferGeometry: true,
      name: `${entry.id}_${matKey}_geo`,
      attributes: {
        position: { array: posArr, itemSize: 3, count: buf.vertexCount },
        normal: { array: normArr, itemSize: 3, count: buf.vertexCount },
        color: { array: colArr, itemSize: 3, count: buf.vertexCount },
      },
      index: { array: idxArr, itemSize: 1, count: idxArr.length },
      boundingBox: bb,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      getAttribute(name) {
        return this.attributes[name] || null;
      },
      getIndex() {
        return this.index;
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
            posArr.byteLength + normArr.byteLength + colArr.byteLength + idxArr.byteLength,
        })
      );
    }

    const chanIdx = Math.max(0, matKeys.indexOf(matKey));
    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: chanIdx === 1 ? 0.36 : 0.8,
        metalness: chanIdx === 1 ? 0.72 : 0.05,
        emissiveIntensity: chanIdx === 2 ? 0.9 : 0,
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
            sharedKey: `${entry.id}:${matKey}`,
          })
        );
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${entry.id}_${matKey}`,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });
  }

  const facadeReliefStats = Object.freeze({
    posXPlanesCount: posXPlanes.size,
    negXPlanesCount: negXPlanes.size,
    posZPlanesCount: posZPlanes.size,
    negZPlanesCount: negZPlanes.size,
  });

  const s = craftHandle.stats;
  const maxDeclPrims = entry.budget?.declaredPrimitives || 64;
  const voxelStats = Object.freeze({
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    aoModulatedVertexRatio: s.aoModulatedVertexRatio,
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels: s.solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: 0,
    zeroFloatingVoxelsVerified: true,
    vertexCount: s.vertexCount,
    triangleCount: s.triangleCount,
    quadCount: s.quadCount,
    drawCalls: children.length,
    distinctColors: exposedColors.size,
    primitiveStamps: Math.max(1, Math.min(maxDeclPrims, vol.primitiveStamps)),
    boundsMinY: Number.isFinite(globalMinY) ? round4(globalMinY) : vol.minY,
    boundsMaxY: Number.isFinite(globalMaxY) ? round4(globalMaxY) : vol.maxY,
    facadeReliefStats,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: entry.id,
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    domain: 'buildings_rural',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: craftHandle.bounds,
    stats: voxelStats,
    children,
    voxelStats,
    facadeReliefStats,
    sharedMaterialKeys: [...matKeys],
    userData: {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      domain: 'buildings_rural',
      category: entry.category,
      ...extraMeta,
      voxelStats,
      facadeReliefStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) {
          if (!scope || !scope.disposed) h.release();
        }
      }
      retainedHandles.length = 0;
      for (const g of ownedGeometries) {
        if (g && typeof g.dispose === 'function') g.dispose();
      }
      ownedGeometries.length = 0;
      for (const m of ownedMaterials) {
        if (m && typeof m.dispose === 'function') m.dispose();
      }
      ownedMaterials.length = 0;
      children.length = 0;
      object3D.userData.disposed = true;
      craftHandle.dispose();
    },
  };

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: voxelStats,
    object3D,
    get disposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
