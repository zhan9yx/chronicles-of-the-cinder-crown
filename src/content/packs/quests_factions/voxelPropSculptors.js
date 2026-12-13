/**
 * @file src/content/packs/quests_factions/voxelPropSculptors.js
 * Lazy 3D stepped micro-voxel greedy quad prop sculptor for Track C Subagent C2-10
 * (`quests_factions`: quest bounty boards, saga echo memory steles, faction heraldic
 * banner stands, and wax-sealed staff contract ledger lecterns).
 *
 * Enforces:
 * - Zero top-level Three.js or geometry instantiation (100% lazy inside buildPropVisual).
 * - 100% stepped axis-aligned micro-voxel boxes meshed into greedy coplanar voxel quads.
 * - Strictly grounded at y = 0 (feet_bottom_center pivot { x: 0, y: 0, z: 0 }, bounds.min.y = 0).
 * - Zero smooth analytic primitives, zero emoji, zero spaced middle-dots.
 * - Deterministic ResourceScope tracking and idempotent dispose().
 */

export const PROP_VOXEL_SIZE_METERS = 0.04;

export const PROP_SHARED_MATERIAL_KEYS = Object.freeze({
  PRIMARY_STRUCTURAL: 'voxel_prop_matte_oak_stone',
  SECONDARY_ACCENT: 'voxel_prop_brass_wax_accent',
  RUNE_EMISSIVE: 'voxel_prop_echo_rune_emissive',
});

/**
 * Four grounded stepped micro-voxel prop blueprints (1 voxel = 0.04m, min grid y = 0).
 * Each box tuple is [x0, y0, z0, w, h, d, role] with zero internal voxel overlap.
 */
export const PROP_SCULPT_BLUEPRINTS = Object.freeze({
  // A. Quest Bounty Board (bounds: x [-0.48, 0.48], y [0, 1.44], z [-0.20, 0.20])
  quest_bounty_board: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.48, y: 0, z: -0.2 }),
      max: Object.freeze({ x: 0.48, y: 1.44, z: 0.2 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'oak_frame_and_stone_plinth',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-11, 0, -4, 6, 3, 8, 'secondary']),
          Object.freeze([5, 0, -4, 6, 3, 8, 'secondary']),
          Object.freeze([-5, 0, -2, 10, 2, 4, 'secondary']),
          Object.freeze([-9, 3, -1, 2, 29, 2, 'primary']),
          Object.freeze([7, 3, -1, 2, 29, 2, 'primary']),
          Object.freeze([-7, 11, -1, 14, 2, 2, 'primary']),
          Object.freeze([-7, 13, -1, 14, 16, 1, 'secondary']),
          Object.freeze([-7, 29, -1, 14, 2, 2, 'primary']),
          Object.freeze([-12, 32, -5, 24, 2, 10, 'primary']),
          Object.freeze([-10, 34, -3, 20, 2, 6, 'secondary']),
          Object.freeze([9, 26, -1, 3, 2, 2, 'primary']),
        ]),
      }),
      Object.freeze({
        layerId: 'parchments_and_wax_seals',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-6, 16, 0, 5, 11, 1, 'primary']),
          Object.freeze([0, 21, 0, 6, 7, 1, 'primary']),
          Object.freeze([1, 14, 0, 5, 5, 1, 'primary']),
          Object.freeze([-3, 17, 1, 2, 2, 1, 'secondary']),
          Object.freeze([4, 15, 1, 1, 1, 1, 'secondary']),
          Object.freeze([-9, 30, 1, 2, 2, 1, 'secondary']),
          Object.freeze([10, 22, -1, 2, 4, 2, 'secondary']),
        ]),
      }),
    ]),
  }),

  // B. Saga Echo Memory Stele (bounds: x [-0.40, 0.40], y [0, 1.52], z [-0.28, 0.28])
  saga_echo_stele: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.4, y: 0, z: -0.28 }),
      max: Object.freeze({ x: 0.4, y: 1.52, z: 0.28 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.RUNE_EMISSIVE,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'carved_stone_monolith',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-10, 0, -7, 20, 3, 14, 'secondary']),
          Object.freeze([-8, 3, -5, 16, 3, 10, 'primary']),
          Object.freeze([-6, 6, -4, 12, 2, 8, 'secondary']),
          Object.freeze([-5, 8, -3, 10, 23, 6, 'primary']),
          Object.freeze([-4, 31, -3, 9, 4, 6, 'primary']),
          Object.freeze([-2, 35, -2, 5, 3, 4, 'secondary']),
          Object.freeze([-7, 6, -2, 2, 9, 4, 'secondary']),
          Object.freeze([5, 6, -2, 2, 7, 4, 'secondary']),
          Object.freeze([-4, 6, 4, 8, 2, 2, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'echo_rune_and_relic_inlays',
        materialKey: PROP_SHARED_MATERIAL_KEYS.RUNE_EMISSIVE,
        emissive: true,
        boxes: Object.freeze([
          Object.freeze([-1, 12, 3, 2, 16, 1, 'primary']),
          Object.freeze([-3, 24, 3, 2, 2, 1, 'secondary']),
          Object.freeze([1, 24, 3, 2, 2, 1, 'secondary']),
          Object.freeze([-3, 15, 3, 2, 2, 1, 'secondary']),
          Object.freeze([1, 15, 3, 2, 2, 1, 'secondary']),
          Object.freeze([-1, 8, 4, 2, 3, 2, 'primary']),
        ]),
      }),
    ]),
  }),

  // C. Faction Heraldic Banner Stand (bounds: x [-0.40, 0.40], y [0, 1.76], z [-0.28, 0.28])
  faction_banner_stand: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.4, y: 0, z: -0.28 }),
      max: Object.freeze({ x: 0.4, y: 1.76, z: 0.28 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'standard_mast_and_plinth',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-7, 0, -7, 14, 3, 14, 'secondary']),
          Object.freeze([-9, 3, -2, 18, 2, 4, 'primary']),
          Object.freeze([-2, 3, 2, 4, 2, 5, 'primary']),
          Object.freeze([-2, 3, -7, 4, 2, 5, 'primary']),
          Object.freeze([-2, 5, -2, 4, 3, 4, 'secondary']),
          Object.freeze([-1, 8, -1, 2, 33, 2, 'primary']),
          Object.freeze([-10, 38, -1, 9, 2, 2, 'primary']),
          Object.freeze([1, 38, -1, 9, 2, 2, 'primary']),
          Object.freeze([3, 3, 2, 4, 5, 4, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'heraldic_cloth_and_brass_crest',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-2, 41, -1, 4, 1, 2, 'secondary']),
          Object.freeze([-1, 42, -1, 2, 2, 2, 'secondary']),
          Object.freeze([-8, 26, 1, 16, 12, 1, 'primary']),
          Object.freeze([-7, 16, 1, 14, 10, 1, 'primary']),
          Object.freeze([-7, 10, 1, 5, 6, 1, 'primary']),
          Object.freeze([2, 10, 1, 5, 6, 1, 'primary']),
          Object.freeze([-3, 25, 2, 6, 8, 1, 'secondary']),
        ]),
      }),
    ]),
  }),

  // D. Wax-Sealed Staff Contract Ledger Stand (bounds: x [-0.32, 0.32], y [0, 1.20], z [-0.24, 0.24])
  staff_contract_ledger: Object.freeze({
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.32, y: 0, z: -0.24 }),
      max: Object.freeze({ x: 0.32, y: 1.2, z: 0.24 }),
    }),
    sharedMaterialKeys: Object.freeze([
      PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
      PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
    ]),
    layers: Object.freeze([
      Object.freeze({
        layerId: 'oak_lectern_pedestal',
        materialKey: PROP_SHARED_MATERIAL_KEYS.PRIMARY_STRUCTURAL,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-7, 0, -6, 14, 2, 12, 'secondary']),
          Object.freeze([-5, 2, -4, 10, 3, 8, 'primary']),
          Object.freeze([-2, 5, -2, 4, 16, 4, 'primary']),
          Object.freeze([-3, 19, 2, 6, 2, 2, 'secondary']),
          Object.freeze([-4, 21, -3, 8, 2, 6, 'secondary']),
          Object.freeze([-8, 23, -6, 16, 2, 12, 'primary']),
          Object.freeze([-8, 25, -6, 16, 2, 5, 'primary']),
          Object.freeze([-8, 25, 5, 16, 1, 1, 'secondary']),
        ]),
      }),
      Object.freeze({
        layerId: 'open_contract_ledger_and_seal',
        materialKey: PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT,
        emissive: false,
        boxes: Object.freeze([
          Object.freeze([-7, 25, -1, 6, 2, 5, 'primary']),
          Object.freeze([1, 25, -1, 6, 2, 5, 'primary']),
          Object.freeze([-1, 25, -1, 2, 2, 5, 'secondary']),
          Object.freeze([-7, 27, -5, 6, 1, 4, 'primary']),
          Object.freeze([1, 27, -5, 6, 1, 4, 'primary']),
          Object.freeze([3, 27, 2, 2, 1, 2, 'secondary']),
          Object.freeze([5, 28, -5, 2, 2, 2, 'secondary']),
        ]),
      }),
    ]),
  }),
});

function hexToRgb01(hexValue) {
  const clean = Number(hexValue ?? 0xffffff) >>> 0;
  return [
    ((clean >> 16) & 0xff) / 255,
    ((clean >> 8) & 0xff) / 255,
    (clean & 0xff) / 255,
  ];
}

/**
 * Greedy 2D slice quad mesher over a stepped 3D micro-voxel box list.
 * Emits indexed position, normal, and vertex-color buffers with outward right-handed normals.
 */
export function buildGreedyPropLayerGeometry({
  geometryName,
  boxes,
  voxelSizeMeters = PROP_VOXEL_SIZE_METERS,
  primaryHex = 0x7c5a3c,
  secondaryHex = 0x6b7280,
}) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d] = boxes[i];
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (z0 < minZ) minZ = z0;
    if (x0 + w > maxX) maxX = x0 + w;
    if (y0 + h > maxY) maxY = y0 + h;
    if (z0 + d > maxZ) maxZ = z0 + d;
  }

  const dimX = maxX - minX;
  const dimY = maxY - minY;
  const dimZ = maxZ - minZ;
  const grid = new Uint8Array(dimX * dimY * dimZ);

  const cellIndex = (gx, gy, gz) => (gx * dimY + gy) * dimZ + gz;
  const getCell = (gx, gy, gz) => {
    if (gx < 0 || gx >= dimX || gy < 0 || gy >= dimY || gz < 0 || gz >= dimZ) {
      return 0;
    }
    return grid[cellIndex(gx, gy, gz)];
  };

  for (let i = 0; i < boxes.length; i += 1) {
    const [x0, y0, z0, w, h, d, role] = boxes[i];
    const code = role === 'secondary' ? 2 : 1;
    for (let dx = 0; dx < w; dx += 1) {
      for (let dy = 0; dy < h; dy += 1) {
        for (let dz = 0; dz < d; dz += 1) {
          grid[cellIndex(x0 - minX + dx, y0 - minY + dy, z0 - minZ + dz)] = code;
        }
      }
    }
  }

  const primaryRgb = hexToRgb01(primaryHex);
  const secondaryRgb = hexToRgb01(secondaryHex);

  const positions = [];
  const normals = [];
  const colors = [];
  const indices = [];
  let quadCount = 0;

  let boundMinX = Infinity;
  let boundMinY = Infinity;
  let boundMinZ = Infinity;
  let boundMaxX = -Infinity;
  let boundMaxY = -Infinity;
  let boundMaxZ = -Infinity;

  function emitQuad(corners, nx, ny, nz, roleCode) {
    const baseVertex = positions.length / 3;
    const rgb = roleCode === 2 ? secondaryRgb : primaryRgb;
    for (let c = 0; c < 4; c += 1) {
      const vx = Math.round(corners[c][0] * voxelSizeMeters * 10000) / 10000;
      const vy = Math.round(corners[c][1] * voxelSizeMeters * 10000) / 10000;
      const vz = Math.round(corners[c][2] * voxelSizeMeters * 10000) / 10000;
      positions.push(vx, vy, vz);
      normals.push(nx, ny, nz);
      colors.push(rgb[0], rgb[1], rgb[2]);
      if (vx < boundMinX) boundMinX = vx;
      if (vy < boundMinY) boundMinY = vy;
      if (vz < boundMinZ) boundMinZ = vz;
      if (vx > boundMaxX) boundMaxX = vx;
      if (vy > boundMaxY) boundMaxY = vy;
      if (vz > boundMaxZ) boundMaxZ = vz;
    }
    indices.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function greedyMerge2D(mask, uSize, vSize, emitRect) {
    for (let v = 0; v < vSize; v += 1) {
      for (let u = 0; u < uSize; u += 1) {
        const role = mask[v * uSize + u];
        if (role === 0) continue;

        let rw = 1;
        while (u + rw < uSize && mask[v * uSize + u + rw] === role) {
          rw += 1;
        }

        let rh = 1;
        let canGrow = true;
        while (v + rh < vSize && canGrow) {
          for (let k = 0; k < rw; k += 1) {
            if (mask[(v + rh) * uSize + u + k] !== role) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) rh += 1;
        }

        for (let dv = 0; dv < rh; dv += 1) {
          for (let du = 0; du < rw; du += 1) {
            mask[(v + dv) * uSize + u + du] = 0;
          }
        }

        emitRect(u, v, rw, rh, role);
      }
    }
  }

  // +Z and -Z faces
  {
    const maskPosZ = new Uint8Array(dimX * dimY);
    const maskNegZ = new Uint8Array(dimX * dimY);
    for (let gz = 0; gz < dimZ; gz += 1) {
      maskPosZ.fill(0);
      maskNegZ.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy, gz + 1) === 0) maskPosZ[gy * dimX + gx] = c;
          if (getCell(gx, gy, gz - 1) === 0) maskNegZ[gy * dimX + gx] = c;
        }
      }
      const zFront = minZ + gz + 1;
      const zBack = minZ + gz;
      greedyMerge2D(maskPosZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [x0, y0, zFront],
            [x1, y0, zFront],
            [x1, y1, zFront],
            [x0, y1, zFront],
          ],
          0,
          0,
          1,
          role
        );
      });
      greedyMerge2D(maskNegZ, dimX, dimY, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [x1, y0, zBack],
            [x0, y0, zBack],
            [x0, y1, zBack],
            [x1, y1, zBack],
          ],
          0,
          0,
          -1,
          role
        );
      });
    }
  }

  // +X and -X faces
  {
    const maskPosX = new Uint8Array(dimZ * dimY);
    const maskNegX = new Uint8Array(dimZ * dimY);
    for (let gx = 0; gx < dimX; gx += 1) {
      maskPosX.fill(0);
      maskNegX.fill(0);
      for (let gy = 0; gy < dimY; gy += 1) {
        for (let gz = 0; gz < dimZ; gz += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx + 1, gy, gz) === 0) maskPosX[gy * dimZ + gz] = c;
          if (getCell(gx - 1, gy, gz) === 0) maskNegX[gy * dimZ + gz] = c;
        }
      }
      const xRight = minX + gx + 1;
      const xLeft = minX + gx;
      greedyMerge2D(maskPosX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [xRight, y0, z1],
            [xRight, y0, z0],
            [xRight, y1, z0],
            [xRight, y1, z1],
          ],
          1,
          0,
          0,
          role
        );
      });
      greedyMerge2D(maskNegX, dimZ, dimY, (u, v, rw, rh, role) => {
        const z0 = minZ + u;
        const z1 = z0 + rw;
        const y0 = minY + v;
        const y1 = y0 + rh;
        emitQuad(
          [
            [xLeft, y0, z0],
            [xLeft, y0, z1],
            [xLeft, y1, z1],
            [xLeft, y1, z0],
          ],
          -1,
          0,
          0,
          role
        );
      });
    }
  }

  // +Y and -Y faces
  {
    const maskPosY = new Uint8Array(dimX * dimZ);
    const maskNegY = new Uint8Array(dimX * dimZ);
    for (let gy = 0; gy < dimY; gy += 1) {
      maskPosY.fill(0);
      maskNegY.fill(0);
      for (let gz = 0; gz < dimZ; gz += 1) {
        for (let gx = 0; gx < dimX; gx += 1) {
          const c = getCell(gx, gy, gz);
          if (c === 0) continue;
          if (getCell(gx, gy + 1, gz) === 0) maskPosY[gz * dimX + gx] = c;
          if (getCell(gx, gy - 1, gz) === 0) maskNegY[gz * dimX + gx] = c;
        }
      }
      const yTop = minY + gy + 1;
      const yBottom = minY + gy;
      greedyMerge2D(maskPosY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad(
          [
            [x0, yTop, z1],
            [x1, yTop, z1],
            [x1, yTop, z0],
            [x0, yTop, z0],
          ],
          0,
          1,
          0,
          role
        );
      });
      greedyMerge2D(maskNegY, dimX, dimZ, (u, v, rw, rh, role) => {
        const x0 = minX + u;
        const x1 = x0 + rw;
        const z0 = minZ + v;
        const z1 = z0 + rh;
        emitQuad(
          [
            [x0, yBottom, z0],
            [x1, yBottom, z0],
            [x1, yBottom, z1],
            [x0, yBottom, z1],
          ],
          0,
          -1,
          0,
          role
        );
      });
    }
  }

  const posArray = new Float32Array(positions);
  const normArray = new Float32Array(normals);
  const colArray = new Float32Array(colors);
  const idxArray = new Uint16Array(indices);
  const vertexCount = posArray.length / 3;

  let geometryDisposed = false;
  return {
    isBufferGeometry: true,
    type: 'BufferGeometry',
    name: geometryName,
    attributes: {
      position: { array: posArray, itemSize: 3, count: vertexCount },
      normal: { array: normArray, itemSize: 3, count: vertexCount },
      color: { array: colArray, itemSize: 3, count: vertexCount },
    },
    index: { array: idxArray, itemSize: 1, count: idxArray.length },
    boundingBox: {
      min: { x: boundMinX, y: boundMinY, z: boundMinZ },
      max: { x: boundMaxX, y: boundMaxY, z: boundMaxZ },
    },
    userData: {
      geometryMode: 'greedy_micro_voxel',
      geometryPrimitives: ['greedy_voxel_quads', 'stepped_micro_voxel_boxes'],
      steppedBoxCount: boxes.length,
      greedyQuadCount: quadCount,
      vertexCount,
      triangleCount: quadCount * 2,
    },
    get disposed() {
      return geometryDisposed;
    },
    dispose() {
      if (geometryDisposed) return;
      geometryDisposed = true;
      this.attributes = {};
      this.index = null;
    },
  };
}

function createOwnedPropMaterial(layer, palette) {
  let matDisposed = false;
  return {
    isMaterial: true,
    type: layer.emissive ? 'VoxelEmissiveMaterial' : 'VoxelPBRMaterial',
    name: `${layer.materialKey}_${layer.layerId}`,
    sharedMaterialKey: layer.materialKey,
    vertexColors: true,
    roughness: layer.emissive ? 0.35 : 0.8,
    metalness: layer.materialKey === PROP_SHARED_MATERIAL_KEYS.SECONDARY_ACCENT ? 0.38 : 0.08,
    emissiveHex: layer.emissive ? palette.layer1PrimaryHex : 0x000000,
    emissiveIntensity: layer.emissive ? 0.95 : 0.0,
    get disposed() {
      return matDisposed;
    },
    dispose() {
      matDisposed = true;
    },
  };
}

/**
 * Lazily builds the grounded 3D micro-voxel prop mesh hierarchy for a quest board,
 * saga echo stele, faction banner stand, or staff contract ledger lectern.
 */
export function buildPropVisual(entry, blueprintKey, palette, ctx = {}) {
  const blueprint =
    PROP_SCULPT_BLUEPRINTS[blueprintKey] || PROP_SCULPT_BLUEPRINTS.quest_bounty_board;
  const scope = ctx && typeof ctx === 'object' ? ctx.scope || null : null;
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const scopeHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const meshChildren = [];

  let totalPrimitives = 0;
  let totalVertices = 0;
  let totalGreedyQuads = 0;
  let totalTriangles = 0;

  for (let i = 0; i < blueprint.layers.length; i += 1) {
    const layer = blueprint.layers[i];
    const primaryHex = i === 0 ? palette.layer0PrimaryHex : palette.layer1PrimaryHex;
    const secondaryHex = i === 0 ? palette.layer0SecondaryHex : palette.layer1SecondaryHex;

    const geometry = buildGreedyPropLayerGeometry({
      geometryName: `${entry.iconRecipe.geometryId}_${layer.layerId}`,
      boxes: layer.boxes,
      voxelSizeMeters: entry.budget.voxelSizeMeters,
      primaryHex,
      secondaryHex,
    });
    ownedGeometries.push(geometry);

    if (scope && !scope.disposed) {
      if (typeof scope.trackGeometry === 'function') {
        scopeHandles.push(scope.trackGeometry(geometry, { id: `${entry.id}_geo_${layer.layerId}` }));
      } else if (typeof scope.retain === 'function') {
        scopeHandles.push(scope.retain(geometry, { kind: 'geometry' }));
      }
    }

    const sharedMat =
      ctx?.sharedMaterials && typeof ctx.sharedMaterials === 'object'
        ? ctx.sharedMaterials[layer.materialKey] || null
        : null;

    let material = sharedMat;
    if (!material) {
      material = createOwnedPropMaterial(layer, palette);
      ownedMaterials.push(material);
      if (scope && !scope.disposed) {
        if (typeof scope.trackMaterial === 'function') {
          scopeHandles.push(
            scope.trackMaterial(material, { id: `${entry.id}_mat_${layer.layerId}` })
          );
        } else if (typeof scope.retain === 'function') {
          scopeHandles.push(scope.retain(material, { kind: 'material' }));
        }
      }
    }

    const meshNode = {
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `${entry.id}_${layer.layerId}`,
      castShadow: true,
      receiveShadow: true,
      position: { x: 0, y: 0, z: 0 },
      geometry,
      material,
      userData: {
        layerId: layer.layerId,
        emissive: layer.emissive,
      },
    };

    meshChildren.push(meshNode);
    totalPrimitives += layer.boxes.length;
    totalVertices += geometry.userData.vertexCount;
    totalGreedyQuads += geometry.userData.greedyQuadCount;
    totalTriangles += geometry.userData.triangleCount;
  }

  const rootObject3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    position: { x: entry.pivot.x, y: entry.pivot.y, z: entry.pivot.z },
    up: { x: 0, y: 1, z: 0 },
    bounds: {
      min: { ...entry.bounds.min },
      max: { ...entry.bounds.max },
    },
    children: meshChildren,
    userData: {
      assetId: entry.id,
      baseClass: entry.baseClass,
      blueprintKey,
      polityId,
      prosperityState,
      variantSeed,
      stats: Object.freeze({
        primitiveCount: totalPrimitives,
        greedyQuadCount: totalGreedyQuads,
        vertexCount: totalVertices,
        triangleCount: totalTriangles,
        drawCallCount: meshChildren.length,
      }),
    },
  };

  let handleDisposed = false;

  function disposeVisual() {
    if (handleDisposed) return;
    handleDisposed = true;

    for (let i = scopeHandles.length - 1; i >= 0; i -= 1) {
      const h = scopeHandles[i];
      if (h && !h.disposed && typeof h.release === 'function') {
        h.release();
      }
    }
    scopeHandles.length = 0;

    for (let i = 0; i < ownedGeometries.length; i += 1) {
      if (!ownedGeometries[i].disposed) {
        ownedGeometries[i].dispose();
      }
    }
    for (let i = 0; i < ownedMaterials.length; i += 1) {
      if (!ownedMaterials[i].disposed) {
        ownedMaterials[i].dispose();
      }
    }
    ownedGeometries.length = 0;
    ownedMaterials.length = 0;
    rootObject3D.children = [];
  }

  return Object.freeze({
    assetId: entry.id,
    object3D: rootObject3D,
    get disposed() {
      return handleDisposed;
    },
    dispose: disposeVisual,
  });
}
