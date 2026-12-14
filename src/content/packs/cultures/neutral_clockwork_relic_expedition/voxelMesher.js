/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/voxelMesher.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Greedy Mesher for Track C3-09
 * `pack_c3_culture_clockwork_relic_expedition` (`domain: 'cultures'`),
 * powered by `VoxelCraftKernel`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  packColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const MAT_BUCKET_MATTE = 0;
export const MAT_BUCKET_METAL = 1;
export const MAT_BUCKET_EMISSIVE = 2;

const BUCKET_KEY_BY_ID = Object.freeze({
  [MAT_BUCKET_MATTE]: 'matte',
  [MAT_BUCKET_METAL]: 'metal',
  [MAT_BUCKET_EMISSIVE]: 'emissive',
});

export const CLOCKWORK_PALETTE = Object.freeze({
  plinthStoneA: 0x56545c,
  plinthStoneB: 0x45434a,
  plinthQuoin: 0x6e6b75,
  brickPrimary: 0x8f5645,
  brickSecondary: 0x784638,
  ashlarPrimary: 0xd1c7ba,
  ashlarSecondary: 0xb8ad9e,
  timberDark: 0x52392b,
  timberWarm: 0x734e38,
  slateRoofA: 0x4b5159,
  slateRoofB: 0x3e434a,
  redCopper: 0xb86f42,
  copperDark: 0x8f522e,
  agedBrass: 0xc99a49,
  brightGold: 0xe6b84c,
  darkIron: 0x3c404a,
  steelGrey: 0x7a828f,
  skylightGlass: 0x9bd6e8,
  warmGlow: 0xffcf75,
  aetherAmber: 0xfbbf24,
  clothCanvas: 0xc9bba3,
  canvasShade: 0xb0a086,
  leatherUmber: 0x66442e,
  leatherDark: 0x4a3020,
  porcelainCream: 0xe8e2d5,
});

export class ClockworkVoxelGrid extends VoxelCraftGrid {
  constructor(sx, sy, sz, voxelSize = 0.1, options = {}) {
    const maxBuckets = Number(options.maxBuckets ?? 3);
    const materialKeys =
      maxBuckets <= 1
        ? ['matte']
        : maxBuckets === 2
          ? ['matte', 'metal']
          : ['matte', 'metal', 'emissive'];
    super(sx, sy, sz, {
      voxelSizeMeters: Number(voxelSize) > 0 ? Number(voxelSize) : 0.1,
      materialKeys,
    });
    this.sx = this.dimX;
    this.sy = this.dimY;
    this.sz = this.dimZ;
    this.voxelSize = this.voxelSizeMeters;
    this._maxBuckets = maxBuckets;
  }

  _bucketToMatKey(matBucket = MAT_BUCKET_MATTE) {
    if (this._maxBuckets <= 1) return 'matte';
    if (matBucket === MAT_BUCKET_EMISSIVE) {
      return this._maxBuckets === 2 ? 'metal' : 'emissive';
    }
    if (matBucket === MAT_BUCKET_METAL) return 'metal';
    return 'matte';
  }

  set(vx, vy, vz, colorHex, matBucket = MAT_BUCKET_MATTE) {
    if (!colorHex || colorHex <= 0) {
      this.clear(vx, vy, vz);
      return;
    }
    super.set(vx, vy, vz, packColorHex(colorHex), this._bucketToMatKey(matBucket));
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    if (colorOrFn === 0 || colorOrFn === null) {
      this.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    const matKey = this._bucketToMatKey(matBucket);
    if (typeof colorOrFn === 'function') {
      const minX = Math.max(0, Math.min(x0, x1) | 0);
      const maxX = Math.min(this.dimX - 1, Math.max(x0, x1) | 0);
      const minY = Math.max(0, Math.min(y0, y1) | 0);
      const maxY = Math.min(this.dimY - 1, Math.max(y0, y1) | 0);
      const minZ = Math.max(0, Math.min(z0, z1) | 0);
      const maxZ = Math.min(this.dimZ - 1, Math.max(z0, z1) | 0);
      for (let vy = minY; vy <= maxY; vy += 1) {
        for (let vz = minZ; vz <= maxZ; vz += 1) {
          for (let vx = minX; vx <= maxX; vx += 1) {
            const col = colorOrFn(vx, vy, vz);
            this.set(vx, vy, vz, col, matBucket);
          }
        }
      }
      return;
    }
    super.box(x0, y0, z0, x1, y1, z1, packColorHex(colorOrFn), matKey);
  }

  /**
   * Clean 2-box chamfered octagonal prism along +Y that greedy-merges into crisp facets.
   */
  octagonalPrismY(cx, cz, y0, y1, radiusVox, colorOrFn, matBucket = MAT_BUCKET_MATTE) {
    const r = Math.max(1, Math.round(radiusVox));
    const cut = Math.max(1, Math.round(r * 0.68));
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    this.box(icx - cut, y0, icz - r, icx + cut, y1, icz + r, colorOrFn, matBucket);
    this.box(icx - r, y0, icz - cut, icx + r, y1, icz + cut, colorOrFn, matBucket);
  }

  /**
   * Stamps a 100% stepped micro-voxel 8-tooth cogwheel (`stepped_octagonal_cogwheel`)
   * in plane 'xy' (extruded along Z), 'xz' (extruded along Y), or 'yz' (extruded along X).
   */
  steppedOctagonalCogwheel({
    cu,
    cv,
    w0,
    w1,
    radiusVox,
    plane = 'xy',
    rimHex = CLOCKWORK_PALETTE.agedBrass,
    toothHex = CLOCKWORK_PALETTE.redCopper,
    matBucket = MAT_BUCKET_METAL,
    hollowSpokes = true,
  }) {
    const r = Math.max(2, Math.round(radiusVox));
    const cut = Math.max(1, Math.round(r * 0.65));
    const icu = Math.round(cu);
    const icv = Math.round(cv);
    const iw0 = Math.min(w0, w1) | 0;
    const iw1 = Math.max(w0, w1) | 0;

    const fillSpan = (u0, v0, u1, v1, col) => {
      if (plane === 'xy') {
        this.box(u0, v0, iw0, u1, v1, iw1, col, matBucket);
      } else if (plane === 'xz') {
        this.box(u0, iw0, v0, u1, iw1, v1, col, matBucket);
      } else {
        this.box(iw0, u0, v0, iw1, u1, v1, col, matBucket);
      }
    };

    if (!hollowSpokes) {
      fillSpan(icu - cut, icv - r, icu + cut, icv + r, rimHex);
      fillSpan(icu - r, icv - cut, icu + r, icv + cut, rimHex);
    } else {
      // Chamfered octagonal rim + cross spokes + hub
      fillSpan(icu - cut, icv + r - 1, icu + cut, icv + r, rimHex);
      fillSpan(icu - cut, icv - r, icu + cut, icv - r + 1, rimHex);
      fillSpan(icu - r, icv - cut, icu - r + 1, icv + cut, rimHex);
      fillSpan(icu + r - 1, icv - cut, icu + r, icv + cut, rimHex);
      // 4 diagonal rim connectors
      fillSpan(icu - r + 1, icv + cut, icu - cut, icv + r - 1, rimHex);
      fillSpan(icu + cut, icv + cut, icu + r - 1, icv + r - 1, rimHex);
      fillSpan(icu - r + 1, icv - r + 1, icu - cut, icv - cut, rimHex);
      fillSpan(icu + cut, icv - r + 1, icu + r - 1, icv - cut, rimHex);
      // Cross spokes & central hub
      fillSpan(icu, icv - r + 1, icu, icv + r - 1, rimHex);
      fillSpan(icu - r + 1, icv, icu + r - 1, icv, rimHex);
      fillSpan(icu - 1, icv - 1, icu + 1, icv + 1, rimHex);
    }

    // 8 cardinal & diagonal protruding teeth
    fillSpan(icu, icv + r + 1, icu, icv + r + 1, toothHex);
    fillSpan(icu, icv - r - 1, icu, icv - r - 1, toothHex);
    fillSpan(icu + r + 1, icv, icu + r + 1, icv, toothHex);
    fillSpan(icu - r - 1, icv, icu - r - 1, icv, toothHex);
    const dTooth = Math.max(2, Math.round(r * 0.78));
    fillSpan(icu + dTooth, icv + dTooth, icu + dTooth, icv + dTooth, toothHex);
    fillSpan(icu - dTooth, icv + dTooth, icu - dTooth, icv + dTooth, toothHex);
    fillSpan(icu + dTooth, icv - dTooth, icu + dTooth, icv - dTooth, toothHex);
    fillSpan(icu - dTooth, icv - dTooth, icu - dTooth, icv - dTooth, toothHex);
  }

  sculptSolidPitchedRoof(opts) {
    const roofMat = this._bucketToMatKey(opts.roofBucket ?? MAT_BUCKET_MATTE);
    const wallMat = this._bucketToMatKey(opts.wallBucket ?? MAT_BUCKET_MATTE);
    const trimMat = this._bucketToMatKey(opts.trimBucket ?? MAT_BUCKET_METAL);
    this.sculptPitchedGableRoof({
      ...opts,
      roofMat,
      wallMat,
      trimMat,
    });
    const minX = Math.min(opts.x0, opts.x1);
    const maxX = Math.max(opts.x0, opts.x1);
    const minZ = Math.min(opts.z0, opts.z1);
    const maxZ = Math.max(opts.z0, opts.z1);
    const overhang = opts.overhang ?? 1;
    const span = opts.ridgeAlongZ ? maxX - minX : maxZ - minZ;
    const halfSpan = Math.ceil(span / 2);
    const totalRise = Math.max(4, Math.round((halfSpan + overhang) * (opts.pitchSlope ?? 0.58)));

    for (let step = 0; step <= totalRise; step += 1) {
      const inset = Math.floor((step / Math.max(1, totalRise)) * (halfSpan + overhang));
      const y = opts.yBase + step;
      if (y >= this.dimY) break;
      if (opts.ridgeAlongZ) {
        const lx = Math.max(minX + 1, minX - overhang + inset + 2);
        const rx = Math.min(maxX - 1, maxX + overhang - inset - 2);
        if (lx <= rx && minZ + 1 <= maxZ - 1) {
          super.box(lx, y, minZ + 1, rx, y, maxZ - 1, packColorHex(opts.gableFillColor), wallMat);
        }
      } else {
        const lz = Math.max(minZ + 1, minZ - overhang + inset + 2);
        const rz = Math.min(maxZ - 1, maxZ + overhang - inset - 2);
        if (lz <= rz && minX + 1 <= maxX - 1) {
          super.box(minX + 1, y, lz, maxX - 1, y, rz, packColorHex(opts.gableFillColor), wallMat);
        }
      }
    }
  }

  pruneFloatingVoxels(options = {}) {
    return super.pruneFloatingVoxels({ policy: options.policy || 'ground' });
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
    min: { x: minX, y: minY, z: minZ },
    max: { x: maxX, y: maxY, z: maxZ },
  };
}

function createClockworkMaterial(runtimeThree, kind) {
  if (runtimeThree && typeof runtimeThree.MeshStandardMaterial === 'function') {
    if (kind === 'metal') {
      return new runtimeThree.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.34,
        metalness: 0.85,
      });
    }
    if (kind === 'emissive') {
      return new runtimeThree.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.25,
        metalness: 0.1,
        emissive: new runtimeThree.Color(0xffcf75),
        emissiveIntensity: 0.8,
      });
    }
    return new runtimeThree.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.82,
      metalness: 0.06,
    });
  }
  return {
    isMaterial: true,
    type: 'MeshStandardMaterial',
    kind,
    vertexColors: true,
    roughness: kind === 'metal' ? 0.34 : kind === 'emissive' ? 0.25 : 0.82,
    metalness: kind === 'metal' ? 0.85 : 0.06,
    emissiveHex: kind === 'emissive' ? 0xffcf75 : 0x000000,
    disposed: false,
    dispose() {
      this.disposed = true;
    },
  };
}

export function buildGreedyClockworkAssetHandle(assetId, grid, ctx = {}, options = {}) {
  const runtimeThree = (ctx && ctx.three) || (ctx && ctx.THREE) || globalThis.THREE || null;
  const craftHandle = buildCraftAssetHandle(assetId, grid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.95,
    heightGroundShade: 0.10,
  });

  const yOffset = Number(options.yOffset ?? 0);
  if (Math.abs(yOffset) > 1e-6) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = Math.round((pos[i] + yOffset) * 10000) / 10000;
      }
    }
    const shiftedBounds = {
      min: {
        x: craftHandle.bounds.min.x,
        y: Math.round((craftHandle.bounds.min.y + yOffset) * 10000) / 10000,
        z: craftHandle.bounds.min.z,
      },
      max: {
        x: craftHandle.bounds.max.x,
        y: Math.round((craftHandle.bounds.max.y + yOffset) * 10000) / 10000,
        z: craftHandle.bounds.max.z,
      },
    };
    craftHandle.bounds = shiftedBounds;
    craftHandle.object3D.bounds = shiftedBounds;
  }

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const sharedMats =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const scopeHandles = [];

  const useThree = Boolean(runtimeThree && typeof runtimeThree.Group === 'function');
  const group = useThree ? new runtimeThree.Group() : craftHandle.object3D;
  group.name = assetId;
  group.isGroup = true;
  group.craftTier = 'v2_sculpted';
  group.bounds = craftHandle.bounds;
  group.buffers = craftHandle.object3D.buffers;
  group.stats = craftHandle.stats;

  if (useThree) {
    for (const buf of craftHandle.object3D.buffers) {
      const kind = buf.materialKey;
      const geom = new runtimeThree.BufferGeometry();
      geom.setAttribute('position', new runtimeThree.Float32BufferAttribute(buf.positions, 3));
      geom.setAttribute('normal', new runtimeThree.Float32BufferAttribute(buf.normals, 3));
      geom.setAttribute('color', new runtimeThree.Float32BufferAttribute(buf.colors, 3));
      if (buf.vertexCount > 65535) {
        geom.setIndex(new runtimeThree.Uint32BufferAttribute(buf.indices, 1));
      } else {
        geom.setIndex(new runtimeThree.Uint16BufferAttribute(buf.indices, 1));
      }
      geom.computeBoundingBox();

      const bytes =
        buf.positions.byteLength + buf.normals.byteLength + buf.colors.byteLength + buf.indices.byteLength;
      if (scope) {
        scopeHandles.push(
          scope.retain(geom, {
            id: `${assetId}_geom_${kind}`,
            kind: 'geometry',
            estimatedGpuBytes: bytes,
          })
        );
      } else {
        ownedGeometries.push(geom);
      }

      const sharedKey = options.materialKeys?.[kind] || `mat_c3_cw_${kind}`;
      let mat = sharedMats?.[sharedKey] || null;
      if (!mat) {
        mat = createClockworkMaterial(runtimeThree, kind);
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
      const mesh = new runtimeThree.Mesh(geom, mat);
      mesh.name = `${assetId}_${kind}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
  } else {
    for (let i = 0; i < group.children.length; i += 1) {
      const ch = group.children[i];
      const buf = group.buffers[i];
      const kind = buf.materialKey;
      ch.name = `${assetId}_${kind}`;
      ch.geometry.boundingBox = null;
      ch.geometry.computeBoundingBox = function computeBoundingBox() {
        this.boundingBox = computePositionsAabb(this.attributes.position.array);
        return this.boundingBox;
      };
      ch.geometry.computeBoundingBox();

      const bytes =
        buf.positions.byteLength + buf.normals.byteLength + buf.colors.byteLength + buf.indices.byteLength;
      if (scope) {
        scopeHandles.push(
          scope.retain(ch.geometry, {
            id: `${assetId}_geom_${kind}`,
            kind: 'geometry',
            estimatedGpuBytes: bytes,
          })
        );
      } else {
        ownedGeometries.push(ch.geometry);
      }

      const sharedKey = options.materialKeys?.[kind] || `mat_c3_cw_${kind}`;
      let mat = sharedMats?.[sharedKey] || null;
      if (!mat) {
        mat = createClockworkMaterial(null, kind);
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
      ch.material = mat;
    }
  }

  const s = craftHandle.stats;
  group.userData = {
    assetId,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: s,
    voxelSizeMeters: s.voxelSizeMeters,
    solidVoxelCount: s.solidVoxels,
    quadCount: s.quadCount,
    vertexCount: s.vertexCount,
    drawCalls: s.drawCalls,
    disposed: false,
  };

  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    group.userData.disposed = true;

    for (const h of scopeHandles) {
      if (h && !h.disposed && typeof h.release === 'function') {
        if (!scope || !scope.disposed) {
          h.release();
        }
      }
    }
    scopeHandles.length = 0;

    for (const g of ownedGeometries) {
      if (g && typeof g.dispose === 'function') g.dispose();
    }
    ownedGeometries.length = 0;

    for (const m of ownedMaterials) {
      if (m && typeof m.dispose === 'function') m.dispose();
    }
    ownedMaterials.length = 0;

    if (useThree) {
      while (group.children.length > 0) {
        group.remove(group.children[group.children.length - 1]);
      }
    } else {
      group.children.length = 0;
    }
    craftHandle.dispose();
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    object3D: group,
    bounds: craftHandle.bounds,
    stats: s,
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

export function makeSurfaceSpan(id, ownerNumericId, floorId, bottomY, topY, flags = 1) {
  return {
    id,
    domainId: 0,
    floorId,
    ownerId: ownerNumericId,
    bottomY,
    topY,
    normalX: 0,
    normalY: 1,
    normalZ: 0,
    flags,
    revision: 1,
  };
}

export function makeSocketTransform(socketId, parentBoneId, pos = { x: 0, y: 0, z: 0 }, inheritScale = false) {
  return {
    socketId,
    parentBoneId,
    position: { x: pos.x, y: pos.y, z: pos.z },
    rotation: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    inheritScale,
  };
}

export function makeInteractionSocket({
  id,
  entityId,
  floorId = 0,
  actionId,
  approachPos,
  contactPos,
  exitPos,
  approachRadius = 1.0,
}) {
  const unitQuat = { x: 0, y: 0, z: 0, w: 1 };
  return {
    id,
    entityId,
    floorId,
    actionId,
    approachLocal: { position: { ...approachPos }, rotation: { ...unitQuat } },
    contactLocal: { position: { ...contactPos }, rotation: { ...unitQuat } },
    exitLocal: { position: { ...(exitPos || approachPos) }, rotation: { ...unitQuat } },
    actorAnchor: 'feet',
    approachRadius,
    facingTolerance: 0.65,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  };
}

export function makeIconRecipe(assetId, primaryMat, secondaryMat, options = {}) {
  return {
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: options.azimuthDeg ?? 40,
    elevationDeg: options.elevationDeg ?? 30,
    bakeResolutionPx: options.bakeResolutionPx ?? 256,
    outputSizePx: options.outputSizePx ?? 128,
    cameraFramingRatio: options.cameraFramingRatio ?? 0.84,
    safePaddingRatio: options.safePaddingRatio ?? 0.08,
    tintChannels: ['primary', 'secondary', 'fixed'],
    primaryMaterialIds: [primaryMat],
    secondaryMaterialIds: [secondaryMat],
    fixedMaterialIds: ['mat_c3_cw_metal'],
  };
}

export { BUCKET_KEY_BY_ID, lerpColorHex, shadeColorHex };
