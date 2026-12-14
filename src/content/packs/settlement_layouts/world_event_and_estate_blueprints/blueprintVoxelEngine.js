/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/blueprintVoxelEngine.js
 * 10-layer 4-facade relief micro-voxel engine, plot-local PortableBlueprint factory,
 * AssetDiscoveryMeta builder, 6-connected BFS anti-floating verifier, and 3-bucket greedy
 * quad mesher for Wave 8 Round C9 pack_c9_world_event_and_estate_blueprints.
 *
 * Strict hygiene & isolation compliance:
 * - Only imports ../../../../registry/PolymorphicBaseClasses.js and ../../../../contracts/validators.js
 * - Zero top-level Three.js instantiation
 * - Zero smooth Three.js primitives (100% stepped micro-voxel greedy quad meshes)
 * - Zero hardcoded world coordinates or live-asset fields in plot_local blueprints
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 */

import {
  ArchitecturalBuildingBase,
  ArchitecturalComplexBase,
  ArchitecturalMassingAndDecayBase,
  LeasablePremisesArchetypeBase,
  PROSPERITY_STATES,
  SettlementLayoutPlannerBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  ASSET_BUDGETS,
  validateAssetDiscoveryMeta,
  validatePlotLocalDocument,
} from '../../../../contracts/validators.js';

const SURFACE_FLAG_WALKABLE = 1;
const SURFACE_FLAG_INDOOR = 16;

export const BLUEPRINT_VOXEL_SIZE = 0.25;
export const BLUEPRINT_FOUNDATION_VOXELS = 10; // -2.50m submerged skirt (<= -2.25m anti-float gate)
export const BLUEPRINT_MIN_Y = -(BLUEPRINT_FOUNDATION_VOXELS * BLUEPRINT_VOXEL_SIZE);

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

const BLUEPRINT_SHARED_MATERIAL_KEYS = Object.freeze([
  'c9_blueprint_masonry_matte',
  'c9_blueprint_forged_metal',
  'c9_blueprint_lantern_emissive',
]);

export function encodeCell(rgbHex, bucket = MAT_MATTE) {
  return ((bucket + 1) << 24) | (rgbHex & 0xffffff);
}

export function decodeBucket(cell) {
  return ((cell >>> 24) & 0xff) - 1;
}

export function decodeHex(cell) {
  return cell & 0xffffff;
}

/**
 * Dense 3D micro-voxel volume supporting 6-connected BFS ground verification
 * and 3-bucket greedy quad meshing with exposed distinct color counting.
 */
export class BlueprintVoxelVolume {
  constructor(nx, ny, nz, voxelSize = BLUEPRINT_VOXEL_SIZE) {
    this.nx = nx;
    this.ny = ny;
    this.nz = nz;
    this.voxelSize = voxelSize;
    this.cells = new Uint32Array(nx * ny * nz);
  }

  idx(x, y, z) {
    return (y * this.nz + z) * this.nx + x;
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.nx && y >= 0 && y < this.ny && z >= 0 && z < this.nz;
  }

  get(x, y, z) {
    if (!this.inBounds(x, y, z)) return 0;
    return this.cells[this.idx(x, y, z)];
  }

  set(x, y, z, cellVal) {
    if (!this.inBounds(x, y, z)) return;
    this.cells[this.idx(x, y, z)] = cellVal >>> 0;
  }

  clear(x, y, z) {
    if (!this.inBounds(x, y, z)) return;
    this.cells[this.idx(x, y, z)] = 0;
  }

  box(x0, y0, z0, x1, y1, z1, cellVal) {
    const ax0 = Math.max(0, Math.min(x0, x1));
    const ax1 = Math.min(this.nx - 1, Math.max(x0, x1));
    const ay0 = Math.max(0, Math.min(y0, y1));
    const ay1 = Math.min(this.ny - 1, Math.max(y0, y1));
    const az0 = Math.max(0, Math.min(z0, z1));
    const az1 = Math.min(this.nz - 1, Math.max(z0, z1));
    const v = cellVal >>> 0;
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        let i = this.idx(ax0, y, z);
        for (let x = ax0; x <= ax1; x += 1) {
          this.cells[i] = v;
          i += 1;
        }
      }
    }
  }

  carveBox(x0, y0, z0, x1, y1, z1) {
    this.box(x0, y0, z0, x1, y1, z1, 0);
  }

  solidCount() {
    let c = 0;
    for (let i = 0; i < this.cells.length; i += 1) {
      if (this.cells[i] !== 0) c += 1;
    }
    return c;
  }
}

/**
 * 6-connected BFS verifier rooted at foundation/ground level (vy <= rootMaxVy).
 * Returns exact unsupported floating voxel count.
 */
export function countUnsupportedFloatingVoxels(vol, rootMaxVy = BLUEPRINT_FOUNDATION_VOXELS) {
  const { nx, ny, nz, cells } = vol;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  let totalSolid = 0;

  for (let y = 0; y < ny; y += 1) {
    for (let z = 0; z < nz; z += 1) {
      let idx = (y * nz + z) * nx;
      for (let x = 0; x < nx; x += 1, idx += 1) {
        if (cells[idx] !== 0) {
          totalSolid += 1;
          if (y <= rootMaxVy) {
            visited[idx] = 1;
            queue[tail] = idx;
            tail += 1;
          }
        }
      }
    }
  }

  const strideY = nz * nx;
  const strideZ = nx;

  while (head < tail) {
    const cur = queue[head];
    head += 1;
    const remY = cur % strideY;
    const cy = (cur - remY) / strideY;
    const cz = (remY / strideZ) | 0;
    const cx = remY - cz * strideZ;

    if (cx > 0) {
      const n = cur - 1;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cx + 1 < nx) {
      const n = cur + 1;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cz > 0) {
      const n = cur - strideZ;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cz + 1 < nz) {
      const n = cur + strideZ;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy > 0) {
      const n = cur - strideY;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (cy + 1 < ny) {
      const n = cur + strideY;
      if (cells[n] !== 0 && !visited[n]) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  return {
    totalSolid,
    connectedSolid: tail,
    floatingVoxels: totalSolid - tail,
    visited,
  };
}

export function pruneToGroundConnected(vol, rootMaxVy = BLUEPRINT_FOUNDATION_VOXELS) {
  const report = countUnsupportedFloatingVoxels(vol, rootMaxVy);
  let pruned = 0;
  if (report.floatingVoxels > 0) {
    for (let i = 0; i < vol.cells.length; i += 1) {
      if (vol.cells[i] !== 0 && report.visited[i] === 0) {
        vol.cells[i] = 0;
        pruned += 1;
      }
    }
  }
  return pruned;
}

const FACE_AO = [1.0, 0.94, 0.87, 0.80, 0.68, 0.91];

/**
 * 3-bucket greedy quad mesher producing compact indexed BufferGeometry meshes
 * with vertex colors and counting exposed distinct RGB material colors.
 */
export function buildGreedyBlueprintMeshes(THREE, vol, scope, originOffset) {
  const { nx, ny, nz, voxelSize } = vol;
  const ox = originOffset.x;
  const oy = originOffset.y;
  const oz = originOffset.z;

  const buckets = [
    { pos: [], norm: [], col: [], idx: [], vCount: 0, quads: 0 },
    { pos: [], norm: [], col: [], idx: [], vCount: 0, quads: 0 },
    { pos: [], norm: [], col: [], idx: [], vCount: 0, quads: 0 },
  ];

  const exposedColors = new Set();

  function emitQuad(bIdx, p0, p1, p2, p3, nxv, nyv, nzv, hex, shade) {
    const b = buckets[bIdx];
    const r = (((hex >> 16) & 0xff) / 255) * shade;
    const g = (((hex >> 8) & 0xff) / 255) * shade;
    const bl = ((hex & 0xff) / 255) * shade;
    exposedColors.add(hex);

    const base = b.vCount;
    b.pos.push(
      ox + p0[0] * voxelSize, oy + p0[1] * voxelSize, oz + p0[2] * voxelSize,
      ox + p1[0] * voxelSize, oy + p1[1] * voxelSize, oz + p1[2] * voxelSize,
      ox + p2[0] * voxelSize, oy + p2[1] * voxelSize, oz + p2[2] * voxelSize,
      ox + p3[0] * voxelSize, oy + p3[1] * voxelSize, oz + p3[2] * voxelSize
    );
    for (let k = 0; k < 4; k += 1) {
      b.norm.push(nxv, nyv, nzv);
      b.col.push(r, g, bl);
    }
    b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    b.vCount += 4;
    b.quads += 1;
  }

  const maxMask = Math.max(nx * ny, ny * nz, nx * nz);
  const mask = new Uint32Array(maxMask);

  const sweepGreedy = (dimU, dimV, dimW, sampleFace, emitMerged) => {
    for (let w = 0; w < dimW; w += 1) {
      let nonZero = 0;
      for (let v = 0; v < dimV; v += 1) {
        const rowOff = v * dimU;
        for (let u = 0; u < dimU; u += 1) {
          const val = sampleFace(u, v, w);
          mask[rowOff + u] = val;
          if (val !== 0) nonZero += 1;
        }
      }
      if (nonZero === 0) continue;

      for (let v = 0; v < dimV; v += 1) {
        for (let u = 0; u < dimU; ) {
          const cell = mask[v * dimU + u];
          if (cell === 0) {
            u += 1;
            continue;
          }
          let qw = 1;
          while (u + qw < dimU && mask[v * dimU + u + qw] === cell) qw += 1;

          let qh = 1;
          outerH: while (v + qh < dimV) {
            const rOff = (v + qh) * dimU;
            for (let k = 0; k < qw; k += 1) {
              if (mask[rOff + u + k] !== cell) break outerH;
            }
            qh += 1;
          }

          emitMerged(u, v, qw, qh, w, cell);

          for (let dv = 0; dv < qh; dv += 1) {
            const rOff = (v + dv) * dimU;
            for (let du = 0; du < qw; du += 1) {
              mask[rOff + u + du] = 0;
            }
          }
          u += qw;
        }
      }
    }
  };

  sweepGreedy(
    nx,
    nz,
    ny,
    (x, z, y) => {
      const c = vol.get(x, y, z);
      if (c === 0 || vol.get(x, y + 1, z) !== 0) return 0;
      return c;
    },
    (x, z, qw, qh, y, c) => {
      const y1 = y + 1;
      emitQuad(
        decodeBucket(c),
        [x, y1, z + qh],
        [x + qw, y1, z + qh],
        [x + qw, y1, z],
        [x, y1, z],
        0, 1, 0,
        decodeHex(c),
        FACE_AO[0]
      );
    }
  );

  sweepGreedy(
    nx,
    nz,
    ny,
    (x, z, y) => {
      const c = vol.get(x, y, z);
      if (c === 0 || vol.get(x, y - 1, z) !== 0) return 0;
      return c;
    },
    (x, z, qw, qh, y, c) => {
      emitQuad(
        decodeBucket(c),
        [x, y, z],
        [x + qw, y, z],
        [x + qw, y, z + qh],
        [x, y, z + qh],
        0, -1, 0,
        decodeHex(c),
        FACE_AO[4]
      );
    }
  );

  sweepGreedy(
    nx,
    ny,
    nz,
    (x, y, z) => {
      const c = vol.get(x, y, z);
      if (c === 0 || vol.get(x, y, z + 1) !== 0) return 0;
      return c;
    },
    (x, y, qw, qh, z, c) => {
      const z1 = z + 1;
      emitQuad(
        decodeBucket(c),
        [x, y, z1],
        [x + qw, y, z1],
        [x + qw, y + qh, z1],
        [x, y + qh, z1],
        0, 0, 1,
        decodeHex(c),
        FACE_AO[1]
      );
    }
  );

  sweepGreedy(
    nx,
    ny,
    nz,
    (x, y, z) => {
      const c = vol.get(x, y, z);
      if (c === 0 || vol.get(x, y, z - 1) !== 0) return 0;
      return c;
    },
    (x, y, qw, qh, z, c) => {
      emitQuad(
        decodeBucket(c),
        [x + qw, y, z],
        [x, y, z],
        [x, y + qh, z],
        [x + qw, y + qh, z],
        0, 0, -1,
        decodeHex(c),
        FACE_AO[3]
      );
    }
  );

  sweepGreedy(
    nz,
    ny,
    nx,
    (z, y, x) => {
      const c = vol.get(x, y, z);
      if (c === 0 || vol.get(x + 1, y, z) !== 0) return 0;
      return c;
    },
    (z, y, qw, qh, x, c) => {
      const x1 = x + 1;
      emitQuad(
        decodeBucket(c),
        [x1, y, z + qw],
        [x1, y, z],
        [x1, y + qh, z],
        [x1, y + qh, z + qw],
        1, 0, 0,
        decodeHex(c),
        FACE_AO[5]
      );
    }
  );

  sweepGreedy(
    nz,
    ny,
    nx,
    (z, y, x) => {
      const c = vol.get(x, y, z);
      if (c === 0 || vol.get(x - 1, y, z) !== 0) return 0;
      return c;
    },
    (z, y, qw, qh, x, c) => {
      emitQuad(
        decodeBucket(c),
        [x, y, z],
        [x, y, z + qw],
        [x, y + qh, z + qw],
        [x, y + qh, z],
        -1, 0, 0,
        decodeHex(c),
        FACE_AO[2]
      );
    }
  );

  const matDefs = [
    { roughness: 0.84, metalness: 0.06, emissive: 0x000000, emissiveIntensity: 0.0 },
    { roughness: 0.34, metalness: 0.78, emissive: 0x000000, emissiveIntensity: 0.0 },
    { roughness: 0.38, metalness: 0.12, emissive: 0x3b2410, emissiveIntensity: 0.65 },
  ];

  const meshes = [];
  const buffers = [];
  const trackedHandles = [];
  let totalVerts = 0;
  let totalQuads = 0;

  for (let bIdx = 0; bIdx < buckets.length; bIdx += 1) {
    const b = buckets[bIdx];
    if (b.vCount === 0) continue;

    totalVerts += b.vCount;
    totalQuads += b.quads;

    if (!THREE) {
      const headlessGeom = {
        isBufferGeometry: true,
        bucketIndex: bIdx,
        vertexCount: b.vCount,
        quadCount: b.quads,
        positions: new Float32Array(b.pos),
        normals: new Float32Array(b.norm),
        colors: new Float32Array(b.col),
        indices: new Uint32Array(b.idx),
        dispose() {},
      };
      if (scope && typeof scope.track === 'function') {
        trackedHandles.push(scope.track(headlessGeom));
      }
      buffers.push(headlessGeom);
      continue;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(b.norm, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    geom.setIndex(b.idx);
    geom.computeBoundingBox();

    const md = matDefs[bIdx];
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: md.roughness,
      metalness: md.metalness,
      emissive: new THREE.Color(md.emissive),
      emissiveIntensity: md.emissiveIntensity,
    });

    if (scope && typeof scope.track === 'function') {
      trackedHandles.push(scope.track(geom));
      trackedHandles.push(scope.track(mat));
    }

    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = `blueprint_voxel_bucket_${bIdx}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    meshes.push(mesh);
  }

  return {
    meshes,
    buffers,
    trackedHandles,
    totalVerts,
    totalQuads,
    drawCalls: THREE ? meshes.length : buffers.length,
    distinctColors: exposedColors.size,
  };
}

const RAW_PALETTES = Object.freeze({
  vineyard_slate: {
    plinthA: [0x504d49, MAT_MATTE],
    plinthB: [0x67625b, MAT_MATTE],
    plinthTrim: [0x7e786f, MAT_MATTE],
    cobbleA: [0x888177, MAT_MATTE],
    cobbleB: [0x6e6961, MAT_MATTE],
    mossHex: [0x4b6a3b, MAT_MATTE],
    wallPrimary: [0xd9cfb8, MAT_MATTE],
    wallSecondary: [0xc5b89e, MAT_MATTE],
    wallPlaster: [0xe6decb, MAT_MATTE],
    wallQuoin: [0x8a8275, MAT_MATTE],
    rainStain: [0x9f9482, MAT_MATTE],
    timberDark: [0x4c3422, MAT_MATTE],
    timberLight: [0x7c583a, MAT_MATTE],
    terracottaTrim: [0xa6533a, MAT_MATTE],
    roofMain: [0x3b4858, MAT_MATTE],
    roofAlt: [0x4d5d70, MAT_MATTE],
    roofWeather: [0x2e3946, MAT_MATTE],
    roofRidge: [0xc59a45, MAT_METAL],
    chimneyBrick: [0x7d4537, MAT_MATTE],
    windowGlow: [0xffcc70, MAT_EMISSIVE],
    windowFrame: [0x3b2819, MAT_MATTE],
    shutterHex: [0x2e5848, MAT_MATTE],
    metalIron: [0x343941, MAT_METAL],
    metalBronze: [0xb4863c, MAT_METAL],
    veinsilverLamp: [0x8fd8e8, MAT_EMISSIVE],
    crateWood: [0x966d44, MAT_MATTE],
    awningA: [0x8f2d38, MAT_MATTE],
    awningB: [0xeadfc8, MAT_MATTE],
    foliageA: [0x3b6e35, MAT_MATTE],
    foliageB: [0x5a8d47, MAT_MATTE],
    bloomA: [0xd96073, MAT_MATTE],
    bloomB: [0xf0c24b, MAT_MATTE],
    hearthGlow: [0xff6b28, MAT_EMISSIVE],
    waterGlow: [0x4fa6c4, MAT_EMISSIVE],
  },
  whitebirch_timber: {
    plinthA: [0x555b5e, MAT_MATTE],
    plinthB: [0x6c7377, MAT_MATTE],
    plinthTrim: [0x858d91, MAT_MATTE],
    cobbleA: [0x8f9598, MAT_MATTE],
    cobbleB: [0x72797c, MAT_MATTE],
    mossHex: [0x487447, MAT_MATTE],
    wallPrimary: [0xe3dfd4, MAT_MATTE],
    wallSecondary: [0xcfc9ba, MAT_MATTE],
    wallPlaster: [0xefeae0, MAT_MATTE],
    wallQuoin: [0x878d8e, MAT_MATTE],
    rainStain: [0xa7a397, MAT_MATTE],
    timberDark: [0x5a4431, MAT_MATTE],
    timberLight: [0x9b7955, MAT_MATTE],
    terracottaTrim: [0x6a8d73, MAT_MATTE],
    roofMain: [0x355c4d, MAT_MATTE],
    roofAlt: [0x467462, MAT_MATTE],
    roofWeather: [0x29463b, MAT_MATTE],
    roofRidge: [0xc8a55a, MAT_METAL],
    chimneyBrick: [0x795649, MAT_MATTE],
    windowGlow: [0xffe094, MAT_EMISSIVE],
    windowFrame: [0x443223, MAT_MATTE],
    shutterHex: [0x3b6878, MAT_MATTE],
    metalIron: [0x3b4147, MAT_METAL],
    metalBronze: [0xbd944a, MAT_METAL],
    veinsilverLamp: [0x9ae6ec, MAT_EMISSIVE],
    crateWood: [0xa47b4f, MAT_MATTE],
    awningA: [0x356c5a, MAT_MATTE],
    awningB: [0xf1ece0, MAT_MATTE],
    foliageA: [0x35753c, MAT_MATTE],
    foliageB: [0x5ea158, MAT_MATTE],
    bloomA: [0xe589a2, MAT_MATTE],
    bloomB: [0xf3d46b, MAT_MATTE],
    hearthGlow: [0xff7733, MAT_EMISSIVE],
    waterGlow: [0x5ec4da, MAT_EMISSIVE],
  },
  highland_granite: {
    plinthA: [0x44474d, MAT_MATTE],
    plinthB: [0x585c64, MAT_MATTE],
    plinthTrim: [0x70757f, MAT_MATTE],
    cobbleA: [0x7c8089, MAT_MATTE],
    cobbleB: [0x636770, MAT_MATTE],
    mossHex: [0x4c6840, MAT_MATTE],
    wallPrimary: [0x9a9ea6, MAT_MATTE],
    wallSecondary: [0x838891, MAT_MATTE],
    wallPlaster: [0xb7bbc2, MAT_MATTE],
    wallQuoin: [0x656972, MAT_MATTE],
    rainStain: [0x73777f, MAT_MATTE],
    timberDark: [0x3f2b1d, MAT_MATTE],
    timberLight: [0x6c4c33, MAT_MATTE],
    terracottaTrim: [0x924a36, MAT_MATTE],
    roofMain: [0x2f3640, MAT_MATTE],
    roofAlt: [0x404956, MAT_MATTE],
    roofWeather: [0x232931, MAT_MATTE],
    roofRidge: [0xb07c3e, MAT_METAL],
    chimneyBrick: [0x743e31, MAT_MATTE],
    windowGlow: [0xffbf5e, MAT_EMISSIVE],
    windowFrame: [0x2e2016, MAT_MATTE],
    shutterHex: [0x6e322a, MAT_MATTE],
    metalIron: [0x2c3037, MAT_METAL],
    metalBronze: [0xa67838, MAT_METAL],
    veinsilverLamp: [0x84cfe2, MAT_EMISSIVE],
    crateWood: [0x8b623c, MAT_MATTE],
    awningA: [0x7e2e28, MAT_MATTE],
    awningB: [0xdad3c3, MAT_MATTE],
    foliageA: [0x305832, MAT_MATTE],
    foliageB: [0x497644, MAT_MATTE],
    bloomA: [0xd25548, MAT_MATTE],
    bloomB: [0xe6b547, MAT_MATTE],
    hearthGlow: [0xff5e1f, MAT_EMISSIVE],
    waterGlow: [0x4c9bb8, MAT_EMISSIVE],
  },
  baycliff_limestone: {
    plinthA: [0x5d5950, MAT_MATTE],
    plinthB: [0x757065, MAT_MATTE],
    plinthTrim: [0x8f887b, MAT_MATTE],
    cobbleA: [0x9c9587, MAT_MATTE],
    cobbleB: [0x7f796d, MAT_MATTE],
    mossHex: [0x527549, MAT_MATTE],
    wallPrimary: [0xe8dec7, MAT_MATTE],
    wallSecondary: [0xd5c8ad, MAT_MATTE],
    wallPlaster: [0xf3ecdc, MAT_MATTE],
    wallQuoin: [0xa69981, MAT_MATTE],
    rainStain: [0xb9ac93, MAT_MATTE],
    timberDark: [0x543b27, MAT_MATTE],
    timberLight: [0x886343, MAT_MATTE],
    terracottaTrim: [0xc46341, MAT_MATTE],
    roofMain: [0xa94f33, MAT_MATTE],
    roofAlt: [0xc26344, MAT_MATTE],
    roofWeather: [0x893e27, MAT_MATTE],
    roofRidge: [0xd6ab52, MAT_METAL],
    chimneyBrick: [0x8f4632, MAT_MATTE],
    windowGlow: [0xffd880, MAT_EMISSIVE],
    windowFrame: [0x422e1f, MAT_MATTE],
    shutterHex: [0x2b6b84, MAT_MATTE],
    metalIron: [0x373e46, MAT_METAL],
    metalBronze: [0xc69645, MAT_METAL],
    veinsilverLamp: [0x92e0ee, MAT_EMISSIVE],
    crateWood: [0x9e7449, MAT_MATTE],
    awningA: [0x256485, MAT_MATTE],
    awningB: [0xf4eee0, MAT_MATTE],
    foliageA: [0x3d753b, MAT_MATTE],
    foliageB: [0x619953, MAT_MATTE],
    bloomA: [0xe4667b, MAT_MATTE],
    bloomB: [0xf4c954, MAT_MATTE],
    hearthGlow: [0xff7230, MAT_EMISSIVE],
    waterGlow: [0x42b4d6, MAT_EMISSIVE],
  },
  copper_hearth: {
    plinthA: [0x494441, MAT_MATTE],
    plinthB: [0x5f5854, MAT_MATTE],
    plinthTrim: [0x766e68, MAT_MATTE],
    cobbleA: [0x837a73, MAT_MATTE],
    cobbleB: [0x69615b, MAT_MATTE],
    mossHex: [0x4b673c, MAT_MATTE],
    wallPrimary: [0xb57c60, MAT_MATTE],
    wallSecondary: [0x9d674d, MAT_MATTE],
    wallPlaster: [0xd6c2ad, MAT_MATTE],
    wallQuoin: [0x716862, MAT_MATTE],
    rainStain: [0x855a45, MAT_MATTE],
    timberDark: [0x412c1e, MAT_MATTE],
    timberLight: [0x724f36, MAT_MATTE],
    terracottaTrim: [0xc66b3d, MAT_MATTE],
    roofMain: [0x483d3a, MAT_MATTE],
    roofAlt: [0x5c4f4b, MAT_MATTE],
    roofWeather: [0x362d2b, MAT_MATTE],
    roofRidge: [0xc97e43, MAT_METAL],
    chimneyBrick: [0x7a382a, MAT_MATTE],
    windowGlow: [0xffc468, MAT_EMISSIVE],
    windowFrame: [0x322217, MAT_MATTE],
    shutterHex: [0x3c5449, MAT_MATTE],
    metalIron: [0x30343a, MAT_METAL],
    metalBronze: [0xc07a3e, MAT_METAL],
    veinsilverLamp: [0x8ad5e6, MAT_EMISSIVE],
    crateWood: [0x936941, MAT_MATTE],
    awningA: [0x9e3d29, MAT_MATTE],
    awningB: [0xe6d8c3, MAT_MATTE],
    foliageA: [0x3b6a35, MAT_MATTE],
    foliageB: [0x598948, MAT_MATTE],
    bloomA: [0xdc5d46, MAT_MATTE],
    bloomB: [0xecba49, MAT_MATTE],
    hearthGlow: [0xff581a, MAT_EMISSIVE],
    waterGlow: [0x4da3c2, MAT_EMISSIVE],
  },
  emerald_glass: {
    plinthA: [0x4e5552, MAT_MATTE],
    plinthB: [0x646d69, MAT_MATTE],
    plinthTrim: [0x7d8782, MAT_MATTE],
    cobbleA: [0x8a938f, MAT_MATTE],
    cobbleB: [0x6f7773, MAT_MATTE],
    mossHex: [0x437345, MAT_MATTE],
    wallPrimary: [0xb4624c, MAT_MATTE],
    wallSecondary: [0x9b513d, MAT_MATTE],
    wallPlaster: [0xe2ddd0, MAT_MATTE],
    wallQuoin: [0x78827d, MAT_MATTE],
    rainStain: [0x874939, MAT_MATTE],
    timberDark: [0x3f3326, MAT_MATTE],
    timberLight: [0x745d45, MAT_MATTE],
    terracottaTrim: [0x467968, MAT_MATTE],
    roofMain: [0x6fa6a8, MAT_METAL],
    roofAlt: [0x89bfc0, MAT_METAL],
    roofWeather: [0x528385, MAT_METAL],
    roofRidge: [0xc69d4b, MAT_METAL],
    chimneyBrick: [0x844435, MAT_MATTE],
    windowGlow: [0xffe49c, MAT_EMISSIVE],
    windowFrame: [0x303b38, MAT_METAL],
    shutterHex: [0x2e6452, MAT_MATTE],
    metalIron: [0x2f3a38, MAT_METAL],
    metalBronze: [0xbd9348, MAT_METAL],
    veinsilverLamp: [0xa0edf2, MAT_EMISSIVE],
    crateWood: [0x997249, MAT_MATTE],
    awningA: [0x2d6e59, MAT_MATTE],
    awningB: [0xf0ebe0, MAT_MATTE],
    foliageA: [0x2f7439, MAT_MATTE],
    foliageB: [0x559d52, MAT_MATTE],
    bloomA: [0xe86f8c, MAT_MATTE],
    bloomB: [0xf5cf5b, MAT_MATTE],
    hearthGlow: [0xff702d, MAT_EMISSIVE],
    waterGlow: [0x59c3d8, MAT_EMISSIVE],
  },
  postwar_ashlar: {
    plinthA: [0x4a4947, MAT_MATTE],
    plinthB: [0x605e5b, MAT_MATTE],
    plinthTrim: [0x797672, MAT_MATTE],
    cobbleA: [0x87837e, MAT_MATTE],
    cobbleB: [0x6c6965, MAT_MATTE],
    mossHex: [0x4e6e3f, MAT_MATTE],
    wallPrimary: [0x8d8983, MAT_MATTE],
    wallSecondary: [0xded8ca, MAT_MATTE],
    wallPlaster: [0xebe5d8, MAT_MATTE],
    wallQuoin: [0xc8c0ae, MAT_MATTE],
    rainStain: [0x6b6762, MAT_MATTE],
    timberDark: [0x4d3623, MAT_MATTE],
    timberLight: [0xb48858, MAT_MATTE],
    terracottaTrim: [0xb55a3e, MAT_MATTE],
    roofMain: [0x515862, MAT_MATTE],
    roofAlt: [0xb85f3f, MAT_MATTE],
    roofWeather: [0x3c424a, MAT_MATTE],
    roofRidge: [0xcca04b, MAT_METAL],
    chimneyBrick: [0x8a4837, MAT_MATTE],
    windowGlow: [0xffcf75, MAT_EMISSIVE],
    windowFrame: [0x3a281a, MAT_MATTE],
    shutterHex: [0x355e6e, MAT_MATTE],
    metalIron: [0x343940, MAT_METAL],
    metalBronze: [0xbe8f42, MAT_METAL],
    veinsilverLamp: [0x8fdce9, MAT_EMISSIVE],
    crateWood: [0x9f754a, MAT_MATTE],
    awningA: [0x326282, MAT_MATTE],
    awningB: [0xefe8d8, MAT_MATTE],
    foliageA: [0x3c7138, MAT_MATTE],
    foliageB: [0x5f9650, MAT_MATTE],
    bloomA: [0xe06678, MAT_MATTE],
    bloomB: [0xf2c650, MAT_MATTE],
    hearthGlow: [0xff6826, MAT_EMISSIVE],
    waterGlow: [0x4fb0cf, MAT_EMISSIVE],
  },
  festival_gilded: {
    plinthA: [0x524d47, MAT_MATTE],
    plinthB: [0x69635b, MAT_MATTE],
    plinthTrim: [0x827b71, MAT_MATTE],
    cobbleA: [0x91897e, MAT_MATTE],
    cobbleB: [0x746d64, MAT_MATTE],
    mossHex: [0x496d3c, MAT_MATTE],
    wallPrimary: [0xe2d7c1, MAT_MATTE],
    wallSecondary: [0xcfc1a6, MAT_MATTE],
    wallPlaster: [0xf0e7d5, MAT_MATTE],
    wallQuoin: [0x978c79, MAT_MATTE],
    rainStain: [0xb0a38c, MAT_MATTE],
    timberDark: [0x4f3522, MAT_MATTE],
    timberLight: [0x865f3e, MAT_MATTE],
    terracottaTrim: [0xbd4c38, MAT_MATTE],
    roofMain: [0x344c68, MAT_MATTE],
    roofAlt: [0x466384, MAT_MATTE],
    roofWeather: [0x27394f, MAT_MATTE],
    roofRidge: [0xdfb24c, MAT_METAL],
    chimneyBrick: [0x854434, MAT_MATTE],
    windowGlow: [0xffda7d, MAT_EMISSIVE],
    windowFrame: [0x3d2a1b, MAT_MATTE],
    shutterHex: [0x8c2d36, MAT_MATTE],
    metalIron: [0x353b43, MAT_METAL],
    metalBronze: [0xd1a044, MAT_METAL],
    veinsilverLamp: [0x97e4f0, MAT_EMISSIVE],
    crateWood: [0x9d7348, MAT_MATTE],
    awningA: [0xb42f39, MAT_MATTE],
    awningB: [0xf5ecd7, MAT_MATTE],
    foliageA: [0x346e37, MAT_MATTE],
    foliageB: [0x57944d, MAT_MATTE],
    bloomA: [0xe85a6f, MAT_MATTE],
    bloomB: [0xf7cb4d, MAT_MATTE],
    hearthGlow: [0xff762c, MAT_EMISSIVE],
    waterGlow: [0x53b6d6, MAT_EMISSIVE],
  },
});

export const BLUEPRINT_PALETTES = Object.freeze(
  Object.fromEntries(
    Object.entries(RAW_PALETTES).map(([key, def]) => [
      key,
      Object.freeze(
        Object.fromEntries(
          Object.entries(def).map(([slot, [hex, bucket]]) => [slot, encodeCell(hex, bucket)])
        )
      ),
    ])
  )
);

export function stampBlueprintFoundationSkirt(vol, x0, z0, x1, z1, pal) {
  const fTop = BLUEPRINT_FOUNDATION_VOXELS;
  vol.box(x0 - 1, 0, z0 - 1, x1 + 1, fTop - 4, z1 + 1, pal.plinthA);
  vol.box(x0, fTop - 3, z0, x1, fTop, z1, pal.plinthB);

  for (let x = x0; x <= x1; x += 1) {
    for (let z = z0; z <= z1; z += 1) {
      const onEdge = x === x0 || x === x1 || z === z0 || z === z1;
      if (onEdge) {
        vol.set(x, fTop, z, (x + z) % 3 === 0 ? pal.plinthTrim : pal.plinthB);
        if ((x * 5 + z * 7) % 11 === 0) {
          vol.set(x, fTop - 1, z, pal.mossHex);
        }
      } else {
        vol.set(x, fTop, z, (x + z) % 2 === 0 ? pal.cobbleA : pal.cobbleB);
      }
    }
  }
}

export function stampBlueprintShell4Facade(vol, x0, y0, z0, x1, y1, z1, pal, opts = {}) {
  const t = opts.wallThick ?? 2;
  const useHalfTimber = opts.useHalfTimber !== false;
  const wainscotH = opts.wainscotH ?? 3;
  const beltVy = y0 + Math.max(4, ((y1 - y0) >> 1));

  for (let y = y0; y <= y1; y += 1) {
    const dy = y - y0;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const onOuter = x < x0 + t || x > x1 - t || z < z0 + t || z > z1 - t;
        if (!onOuter) continue;

        const nearCorner = (x <= x0 + 2 || x >= x1 - 2) && (z <= z0 + 2 || z >= z1 - 2);
        const onFace = x === x0 || x === x1 || z === z0 || z === z1;

        let c = (x + y + z) % 5 === 0 ? pal.wallSecondary : pal.wallPrimary;
        if (dy > wainscotH && (x + z) % 3 === 0) {
          c = pal.wallPlaster;
        }
        if (dy <= wainscotH) {
          c = (x + z + dy) % 2 === 0 ? pal.plinthTrim : pal.wallQuoin;
        }
        if (nearCorner) {
          c = dy % 2 === 0 ? pal.wallQuoin : pal.plinthB;
        }
        if (y === beltVy && onFace) {
          c = pal.terracottaTrim;
        }
        if (useHalfTimber && onFace && dy > wainscotH) {
          const isBeam = y === y1 || y === beltVy + 1;
          const isPost = (x - x0) % 5 === 0 || (z - z0) % 5 === 0;
          const isBrace = ((x + dy) % 7 === 0 || (z + dy) % 7 === 0) && dy > beltVy - y0;
          if (isBeam || isPost) c = pal.timberDark;
          else if (isBrace) c = pal.timberLight;
        }
        if (onFace && dy === wainscotH + 1 && (x * 3 + z * 5) % 9 === 0) {
          c = pal.rainStain;
        }
        vol.set(x, y, z, c);
      }
    }
  }

  const slabs = opts.floorSlabVys || [];
  for (const sy of slabs) {
    vol.box(x0 + t, sy, z0 + t, x1 - t, sy, z1 - t, pal.timberLight);
  }

  for (let x = x0 + 2; x <= x1 - 2; x += 4) {
    vol.set(x, y1, z0 - 1, pal.timberDark);
    vol.set(x, y1, z1 + 1, pal.timberDark);
  }
  for (let z = z0 + 2; z <= z1 - 2; z += 4) {
    vol.set(x0 - 1, y1, z, pal.timberDark);
    vol.set(x1 + 1, y1, z, pal.timberDark);
  }
}

export function carveBlueprintPortal(vol, side, wallCoord, wallThick, centerU, baseVy, pal, opts = {}) {
  const halfSpan = Math.max(4, opts.halfSpan ?? 4);
  const clearH = Math.max(12, opts.clearH ?? 12);
  const u0 = centerU - halfSpan + 1;
  const u1 = centerU + halfSpan;

  if (side === '+z' || side === '-z') {
    const dir = side === '+z' ? 1 : -1;
    const zInner = side === '+z' ? wallCoord - wallThick - 1 : wallCoord + 1;
    const zOuter = side === '+z' ? wallCoord + 2 : wallCoord - wallThick - 2;
    vol.carveBox(u0, baseVy + 1, Math.min(zInner, zOuter), u1, baseVy + clearH, Math.max(zInner, zOuter));

    const zFace = wallCoord;
    const zFront = wallCoord + dir;
    vol.box(u0 - 1, baseVy + 1, zFace, u0 - 1, baseVy + clearH + 1, zFront, pal.timberDark);
    vol.box(u1 + 1, baseVy + 1, zFace, u1 + 1, baseVy + clearH + 1, zFront, pal.timberDark);
    vol.box(u0 - 1, baseVy + clearH + 1, zFace, u1 + 1, baseVy + clearH + 2, zFront, pal.wallQuoin);
    vol.box(u0 - 1, baseVy, zFace, u1 + 1, baseVy, zFront + dir, pal.plinthTrim);
    vol.set(u0 - 2, baseVy + clearH - 1, zFront, pal.metalIron);
    vol.set(u0 - 2, baseVy + clearH - 2, zFront, pal.windowGlow);
    vol.set(u1 + 2, baseVy + clearH - 1, zFront, pal.metalBronze);
    vol.set(u1 + 2, baseVy + clearH - 2, zFront, pal.veinsilverLamp);
    vol.box(u1 + 2, baseVy + clearH, zFront, u1 + 2, baseVy + clearH, zFront + dir * 2, pal.metalIron);
    vol.box(u1 + 2, baseVy + clearH - 2, zFront + dir, u1 + 2, baseVy + clearH - 1, zFront + dir * 2, pal.crateWood);
  } else {
    const dir = side === '+x' ? 1 : -1;
    const xInner = side === '+x' ? wallCoord - wallThick - 1 : wallCoord + 1;
    const xOuter = side === '+x' ? wallCoord + 2 : wallCoord - wallThick - 2;
    vol.carveBox(Math.min(xInner, xOuter), baseVy + 1, u0, Math.max(xInner, xOuter), baseVy + clearH, u1);

    const xFace = wallCoord;
    const xFront = wallCoord + dir;
    vol.box(xFace, baseVy + 1, u0 - 1, xFront, baseVy + clearH + 1, u0 - 1, pal.timberDark);
    vol.box(xFace, baseVy + 1, u1 + 1, xFront, baseVy + clearH + 1, u1 + 1, pal.timberDark);
    vol.box(xFace, baseVy + clearH + 1, u0 - 1, xFront, baseVy + clearH + 2, u1 + 1, pal.wallQuoin);
    vol.box(xFace, baseVy, u0 - 1, xFront + dir, baseVy, u1 + 1, pal.plinthTrim);
    vol.set(xFront, baseVy + clearH - 1, u0 - 2, pal.metalIron);
    vol.set(xFront, baseVy + clearH - 2, u0 - 2, pal.windowGlow);
    vol.set(xFront, baseVy + clearH - 1, u1 + 2, pal.metalBronze);
    vol.set(xFront, baseVy + clearH - 2, u1 + 2, pal.veinsilverLamp);
  }
}

export function stampBlueprintWindowsZ(vol, wallZ, centersX, yLow, yHigh, pal, outDir = 1, withAwning = true) {
  const zOut = wallZ + outDir;
  for (let i = 0; i < centersX.length; i += 1) {
    const cx = centersX[i];
    vol.box(cx - 1, yLow, wallZ, cx + 1, yHigh, wallZ, pal.windowGlow);
    vol.set(cx, yLow + 1, wallZ, pal.windowFrame);
    vol.box(cx - 2, yLow, zOut, cx - 2, yHigh, zOut, pal.shutterHex);
    vol.box(cx + 2, yLow, zOut, cx + 2, yHigh, zOut, pal.shutterHex);
    vol.box(cx - 2, yLow - 1, zOut, cx + 2, yLow - 1, zOut, pal.crateWood);
    vol.set(cx - 1, yLow, zOut, pal.foliageA);
    vol.set(cx, yLow, zOut, i % 2 === 0 ? pal.bloomA : pal.bloomB);
    vol.set(cx + 1, yLow, zOut, pal.foliageB);

    if (withAwning) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const stripe = (dx + 2) % 2 === 0 ? pal.awningA : pal.awningB;
        vol.set(cx + dx, yHigh + 1, zOut, stripe);
        vol.set(cx + dx, yHigh, zOut + outDir, stripe);
      }
      vol.set(cx - 2, yHigh - 1, zOut, pal.metalIron);
      vol.set(cx + 2, yHigh - 1, zOut, pal.metalIron);
    }
  }
}

export function stampBlueprintWindowsX(vol, wallX, centersZ, yLow, yHigh, pal, outDir = 1, withAwning = true) {
  const xOut = wallX + outDir;
  for (let i = 0; i < centersZ.length; i += 1) {
    const cz = centersZ[i];
    vol.box(wallX, yLow, cz - 1, wallX, yHigh, cz + 1, pal.windowGlow);
    vol.set(wallX, yLow + 1, cz, pal.windowFrame);
    vol.box(xOut, yLow, cz - 2, xOut, yHigh, cz - 2, pal.shutterHex);
    vol.box(xOut, yLow, cz + 2, xOut, yHigh, cz + 2, pal.shutterHex);
    vol.box(xOut, yLow - 1, cz - 2, xOut, yLow - 1, cz + 2, pal.crateWood);
    vol.set(xOut, yLow, cz - 1, pal.foliageB);
    vol.set(xOut, yLow, cz, i % 2 === 0 ? pal.bloomB : pal.bloomA);
    vol.set(xOut, yLow, cz + 1, pal.foliageA);

    if (withAwning) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const stripe = (dz + 2) % 2 === 0 ? pal.awningA : pal.awningB;
        vol.set(xOut, yHigh + 1, cz + dz, stripe);
        vol.set(xOut + outDir, yHigh, cz + dz, stripe);
      }
      vol.set(xOut, yHigh - 1, cz - 2, pal.metalIron);
      vol.set(xOut, yHigh - 1, cz + 2, pal.metalIron);
    }
  }
}

export function stampBlueprintPitchedRoof(vol, x0, z0, x1, z1, baseVy, pal, opts = {}) {
  const ridgeAlongZ = Boolean(opts.ridgeAlongZ);
  const overhang = opts.overhang ?? 2;
  const rx0 = x0 - overhang;
  const rx1 = x1 + overhang;
  const rz0 = z0 - overhang;
  const rz1 = z1 + overhang;
  const pitchRatio = opts.pitchRatio ?? 0.72;

  let peakVy = baseVy;
  if (!ridgeAlongZ) {
    const halfSpan = Math.max(2, ((rz1 - rz0) >> 1));
    const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
    for (let s = 0; s <= steps; s += 1) {
      const inset = Math.min(halfSpan, Math.floor((s * halfSpan) / steps));
      const vy = baseVy + s;
      peakVy = vy;
      for (let x = rx0; x <= rx1; x += 1) {
        for (let z = rz0 + inset; z <= rz1 - inset; z += 1) {
          const isEdge = z === rz0 + inset || z === rz1 - inset || x === rx0 || x === rx1;
          if (!isEdge && s < steps) continue;
          let c = (x + s) % 2 === 0 ? pal.roofMain : pal.roofAlt;
          if ((x * 3 + z * 5) % 11 === 0) c = pal.roofWeather;
          vol.set(x, vy, z, c);
          if (s > 0 && isEdge) {
            vol.set(x, vy - 1, z, pal.timberDark);
          }
        }
      }
      if (rz0 + inset <= rz1 - inset) {
        vol.box(x0, vy, rz0 + inset + 1, x0 + 1, vy, rz1 - inset - 1, pal.wallPrimary);
        vol.box(x1 - 1, vy, rz0 + inset + 1, x1, vy, rz1 - inset - 1, pal.wallPrimary);
      }
    }
    const midZ = (rz0 + rz1) >> 1;
    vol.box(rx0, peakVy + 1, midZ, rx1, peakVy + 1, midZ, pal.roofRidge);
  } else {
    const halfSpan = Math.max(2, ((rx1 - rx0) >> 1));
    const steps = Math.max(3, Math.round(halfSpan * pitchRatio));
    for (let s = 0; s <= steps; s += 1) {
      const inset = Math.min(halfSpan, Math.floor((s * halfSpan) / steps));
      const vy = baseVy + s;
      peakVy = vy;
      for (let z = rz0; z <= rz1; z += 1) {
        for (let x = rx0 + inset; x <= rx1 - inset; x += 1) {
          const isEdge = x === rx0 + inset || x === rx1 - inset || z === rz0 || z === rz1;
          if (!isEdge && s < steps) continue;
          let c = (z + s) % 2 === 0 ? pal.roofMain : pal.roofAlt;
          if ((x * 5 + z * 3) % 11 === 0) c = pal.roofWeather;
          vol.set(x, vy, z, c);
          if (s > 0 && isEdge) {
            vol.set(x, vy - 1, z, pal.timberDark);
          }
        }
      }
      if (rx0 + inset <= rx1 - inset) {
        vol.box(rx0 + inset + 1, vy, z0, rx1 - inset - 1, vy, z0 + 1, pal.wallPrimary);
        vol.box(rx0 + inset + 1, vy, z1 - 1, rx1 - inset - 1, vy, z1, pal.wallPrimary);
      }
    }
    const midX = (rx0 + rx1) >> 1;
    vol.box(midX, peakVy + 1, rz0, midX, peakVy + 1, rz1, pal.roofRidge);
  }

  if (opts.chimney !== false) {
    const cx = opts.chimneyX ?? (x0 + 2);
    const cz = opts.chimneyZ ?? (z0 + 2);
    vol.box(cx, BLUEPRINT_FOUNDATION_VOXELS, cz, cx + 2, peakVy + 4, cz + 2, pal.chimneyBrick);
    vol.box(cx - 1, peakVy + 4, cz - 1, cx + 3, peakVy + 4, cz + 3, pal.plinthTrim);
    vol.set(cx + 1, peakVy + 4, cz + 1, pal.hearthGlow);
  }

  return peakVy + 1;
}

export function stampBlueprintCourtyardRelief(vol, px0, pz0, px1, pz1, pal, doorCenterU) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;

  if (px0 + 4 < doorCenterU - 5) {
    vol.box(px0 + 1, bVy + 1, pz1 - 3, px0 + 4, bVy + 2, pz1 - 1, pal.plinthTrim);
    vol.box(px0 + 2, bVy + 2, pz1 - 2, px0 + 3, bVy + 2, pz1 - 2, pal.waterGlow);
  }

  if (px1 - 4 > doorCenterU + 5) {
    vol.box(px1 - 4, bVy + 1, pz1 - 3, px1 - 2, bVy + 2, pz1 - 1, pal.crateWood);
    vol.set(px1 - 3, bVy + 3, pz1 - 2, pal.metalBronze);
  }

  vol.box(px0 + 1, bVy + 1, pz0 + 1, px0 + 3, bVy + 1, pz0 + 2, pal.crateWood);
  vol.set(px0 + 1, bVy + 2, pz0 + 1, pal.foliageA);
  vol.set(px0 + 2, bVy + 2, pz0 + 1, pal.bloomA);
  vol.set(px0 + 3, bVy + 2, pz0 + 1, pal.foliageB);

  vol.box(px1 - 3, bVy + 1, pz0 + 1, px1 - 1, bVy + 1, pz0 + 2, pal.crateWood);
  vol.set(px1 - 3, bVy + 2, pz0 + 1, pal.foliageB);
  vol.set(px1 - 2, bVy + 2, pz0 + 1, pal.bloomB);
  vol.set(px1 - 1, bVy + 2, pz0 + 1, pal.foliageA);
}

export function sculptRichBlueprintHall(vol, pal, cfg) {
  const bVy = BLUEPRINT_FOUNDATION_VOXELS;
  stampBlueprintFoundationSkirt(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal);

  stampBlueprintShell4Facade(vol, cfg.x0, bVy, cfg.z0, cfg.x1, bVy + cfg.wallH, cfg.z1, pal, {
    wallThick: 2,
    useHalfTimber: cfg.useHalfTimber !== false,
    wainscotH: cfg.wainscotH ?? 3,
    floorSlabVys: cfg.slabs || [],
  });

  const roofTop = stampBlueprintPitchedRoof(
    vol,
    cfg.x0,
    cfg.z0,
    cfg.x1,
    cfg.z1,
    bVy + cfg.wallH + 1,
    pal,
    {
      ridgeAlongZ: Boolean(cfg.ridgeAlongZ),
      pitchRatio: cfg.pitchRatio ?? 0.68,
      chimney: cfg.chimney !== false,
      chimneyX: cfg.chimneyX ?? (cfg.x0 + 2),
      chimneyZ: cfg.chimneyZ ?? (cfg.z0 + 2),
    }
  );

  if (cfg.wing) {
    const w = cfg.wing;
    stampBlueprintShell4Facade(vol, w.x0, bVy, w.z0, w.x1, bVy + w.wallH, w.z1, pal, {
      wallThick: 2,
      useHalfTimber: w.useHalfTimber !== false,
      floorSlabVys: w.slabs || [],
    });
    stampBlueprintPitchedRoof(vol, w.x0, w.z0, w.x1, w.z1, bVy + w.wallH + 1, pal, {
      ridgeAlongZ: Boolean(w.ridgeAlongZ),
      pitchRatio: w.pitchRatio ?? 0.64,
      chimney: Boolean(w.chimney),
    });
  }

  const doorX = cfg.doorX ?? ((cfg.x0 + cfg.x1) >> 1);
  carveBlueprintPortal(vol, '+z', cfg.z1, 2, doorX, bVy, pal, {
    halfSpan: cfg.doorHalfSpan ?? 4,
    clearH: cfg.doorClearVoxels ?? 12,
  });

  if (cfg.winFrontX) stampBlueprintWindowsZ(vol, cfg.z1, cfg.winFrontX, bVy + 4, bVy + 8, pal, 1, true);
  if (cfg.winBackX) stampBlueprintWindowsZ(vol, cfg.z0, cfg.winBackX, bVy + 4, bVy + 8, pal, -1, true);
  if (cfg.winWestZ) stampBlueprintWindowsX(vol, cfg.x0, cfg.winWestZ, bVy + 4, bVy + 8, pal, -1, true);
  if (cfg.winEastZ) stampBlueprintWindowsX(vol, cfg.x1, cfg.winEastZ, bVy + 4, bVy + 8, pal, 1, true);

  if (cfg.upperWinFrontX && cfg.wallH >= 18) {
    stampBlueprintWindowsZ(vol, cfg.z1, cfg.upperWinFrontX, bVy + 14, bVy + 17, pal, 1, false);
    if (cfg.winBackX) {
      stampBlueprintWindowsZ(vol, cfg.z0, cfg.winBackX, bVy + 14, bVy + 17, pal, -1, false);
    }
  }

  stampBlueprintCourtyardRelief(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal, doorX);
  return roofTop;
}

/**
 * Builds a strictly plot_local PortableBlueprint passing validatePlotLocalDocument (A-P07)
 * with zero hardcoded world coordinates and zero live-asset fields.
 */
export function createPortablePlotBlueprint(spec) {
  const halfW = Math.round(((spec.nx * BLUEPRINT_VOXEL_SIZE) / 2) * 100) / 100;
  const halfD = Math.round(((spec.nz * BLUEPRINT_VOXEL_SIZE) / 2) * 100) / 100;
  const topY = Math.round(((spec.ny - BLUEPRINT_FOUNDATION_VOXELS) * BLUEPRINT_VOXEL_SIZE) * 100) / 100;

  const cellsW = Math.max(8, Math.ceil((halfW * 2) / 0.5));
  const cellsD = Math.max(8, Math.ceil((halfD * 2) / 0.5));

  const buildings = [
    Object.freeze({
      placementId: `${spec.id}_main_hall`,
      assetId: spec.id,
      kind: 'building',
      objectVersion: 1,
      transform: Object.freeze({
        localPos: Object.freeze({ x: 0, y: 0, z: 0 }),
        localYawRad: 0,
        floorId: 0,
        gridX: 0,
        gridZ: 0,
        scale: 1,
      }),
    }),
  ];

  if (spec.category === 'complex' && spec.annexAssetTag) {
    buildings.push(
      Object.freeze({
        placementId: `${spec.id}_annex_wing`,
        assetId: `${spec.id}_${spec.annexAssetTag}`,
        kind: 'building',
        objectVersion: 1,
        transform: Object.freeze({
          localPos: Object.freeze({
            x: Math.round((halfW * 0.42) * 100) / 100,
            y: 0,
            z: Math.round((-halfD * 0.18) * 100) / 100,
          }),
          localYawRad: 1.5708,
          floorId: 0,
          gridX: Math.round((halfW * 0.42) / 0.5),
          gridZ: Math.round((-halfD * 0.18) / 0.5),
          scale: 1,
        }),
      })
    );
  }

  const defaultFurnishings = spec.localPlacements || [
    {
      suffix: 'front_signboard',
      assetId: 'prop_carved_oak_signboard',
      kind: 'signage',
      x: Math.round((-halfW * 0.35) * 100) / 100,
      y: 0,
      z: Math.round((halfD - 0.5) * 100) / 100,
      yaw: 0,
      floorId: 0,
    },
    {
      suffix: 'hearth_or_counter',
      assetId: 'prop_masonry_service_counter',
      kind: 'fixture',
      x: 0,
      y: 0,
      z: Math.round((-halfD * 0.25) * 100) / 100,
      yaw: 0,
      floorId: 0,
    },
    {
      suffix: 'courtyard_planter',
      assetId: 'prop_stone_water_planter',
      kind: 'landscape',
      x: Math.round((halfW * 0.4) * 100) / 100,
      y: 0,
      z: Math.round((halfD - 1.0) * 100) / 100,
      yaw: 0,
      floorId: 0,
    },
  ];

  const furnishings = defaultFurnishings.map((p) =>
    Object.freeze({
      placementId: `${spec.id}_${p.suffix}`,
      assetId: p.assetId,
      kind: p.kind,
      objectVersion: 1,
      transform: Object.freeze({
        localPos: Object.freeze({ x: p.x, y: p.y, z: p.z }),
        localYawRad: p.yaw,
        floorId: p.floorId ?? 0,
        gridX: Math.round(p.x / 0.5),
        gridZ: Math.round(p.z / 0.5),
        scale: 1,
      }),
    })
  );

  const doc = Object.freeze({
    schemaVersion: 1,
    blueprintId: `bp_${spec.id}`,
    authorPassportId: spec.authorPassportId || 'pass_guild_master_mason',
    name: spec.name,
    coordinateSpace: 'plot_local',
    gridSizeM: 0.5,
    localBounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: BLUEPRINT_MIN_Y, z: -halfD }),
      max: Object.freeze({ x: halfW, y: topY, z: halfD }),
    }),
    requiredFootprintCells: Object.freeze({
      width: cellsW,
      depth: cellsD,
    }),
    materialPaletteIds: Object.freeze([
      spec.paletteKey,
      'stepped_ashlar_foundation',
      'mortised_oak_timberwork',
    ]),
    excludesLiveAssets: true,
    createdAtUtc: '2026-12-14T00:00:00Z',
    buildings: Object.freeze(buildings),
    furnishings: Object.freeze(furnishings),
  });

  const check = validatePlotLocalDocument(doc, `${spec.id}.plotBlueprint`);
  if (!check.ok) {
    throw new Error(
      `[pack_c9_world_event_and_estate_blueprints] Invalid plotBlueprint on ${spec.id}: ${check.errors
        .map((e) => `${e.path}:${e.message}`)
        .join('; ')}`
    );
  }
  return doc;
}

export function createBlueprintDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const meta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier ?? 3,
    provenanceEligible: true,
    rewardCategory: 'life_masterwork',
    familyId: spec.familyId,
    variantId: spec.variantId || `${spec.id}_std`,
    appearanceSignature: spec.appearanceSignature || `sig_${spec.id}_${spec.paletteKey}`,
    interactionPurpose: spec.interactionPurpose || 'plot_local_portable_blueprint',
    biomeTags: Object.freeze(spec.biomeTags || ['temperate_lowland', 'coastal_terrace']),
    climateTags: Object.freeze(spec.climateTags || ['temperate', 'four_season']),
    cultureTags: Object.freeze(spec.cultureTags || [spec.polityId]),
    sourceEventTags: Object.freeze(spec.sourceEventTags || ['estate_charter_grant']),
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const check = validateAssetDiscoveryMeta(meta, `${spec.id}.discoveryMeta`);
  if (!check.ok) {
    throw new Error(
      `[pack_c9_world_event_and_estate_blueprints] Invalid discoveryMeta on ${spec.id}: ${check.errors
        .map((e) => `${e.path}:${e.message}`)
        .join('; ')}`
    );
  }
  return meta;
}

function formatEnglishTitleFromId(id) {
  return id
    .replace(/^c9_blp_/, '')
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function instantiateBlueprintEntity(spec, nameEn, iconRecipeId, plotBlueprint, discoveryMeta, i18nKey, i18nLoreKey) {
  const widthM = spec.nx * BLUEPRINT_VOXEL_SIZE;
  const depthM = spec.nz * BLUEPRINT_VOXEL_SIZE;
  const stories = spec.stories ?? 2;

  const shared = {
    id: spec.id,
    name: spec.name,
    nameEn,
    icon: iconRecipeId,
    polityId: spec.polityId,
    tags: [...spec.tags],
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    discoveryMeta,
    plotBlueprint,
  };

  if (spec.baseClass === 'LeasablePremisesArchetypeBase') {
    const inst = new LeasablePremisesArchetypeBase({
      ...shared,
      premisesCategory: spec.premisesCategory || 'street_general_shop',
      isCommercialAllowed: true,
      isResidentialAllowed: spec.isResidentialAllowed !== false,
      weeklyRentGp: spec.weeklyRentGp ?? 68,
      securityDepositGp: (spec.weeklyRentGp ?? 68) * 2,
      interiorGridSpec: {
        gridW: Math.max(8, Math.floor(widthM / 0.75)),
        gridD: Math.max(8, Math.floor(depthM / 0.75)),
        ceilingH: 3.4,
        cellSizeM: 0.75,
      },
      signboardAnchorSpec: {
        vacantPlaqueTextZh: '分号招租 - 押金周租面议',
        defaultShopPlaqueZh: `${spec.name}木匾`,
      },
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'SettlementLayoutPlannerBase') {
    const inst = new SettlementLayoutPlannerBase({
      ...shared,
      settlementType: 'market_town',
      tier: Math.min(3, spec.rarityTier ?? 2),
      footprintRadius: Math.max(12, Math.max(widthM, depthM)),
      gateDirections: ['+z', '-z'],
      mainStreetWidthM: 3.5,
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'ArchitecturalComplexBase') {
    const inst = new ArchitecturalComplexBase({
      ...shared,
      category: 'town',
      factionId: spec.polityId,
      footprintRadius: Math.max(widthM, depthM) * 0.5,
      discoveredOnStart: true,
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
    const inst = new ArchitecturalMassingAndDecayBase({
      ...shared,
      voxelSize: BLUEPRINT_VOXEL_SIZE,
      stories,
      massingTopology: spec.massingTopology || 'l_wing',
      defaultConditionGrade: spec.conditionGrade || 'prosperous_burgher',
      primaryWidthM: Math.max(5.5, widthM * 0.78),
      primaryDepthM: Math.max(5.0, depthM * 0.75),
      primaryWallHeightM: Math.max(3.2, stories * 3.1),
      foundationSkirtDepthM: 2.5,
      doorSide: '+z',
    });
    inst.plotBlueprint = plotBlueprint;
    inst.discoveryMeta = discoveryMeta;
    return inst;
  }

  const inst = new ArchitecturalBuildingBase({
    ...shared,
    buildingRole: spec.blueprintGroup || 'estate_blueprint',
    voxelSize: BLUEPRINT_VOXEL_SIZE,
    stories,
    hasDormers: spec.hasDormers !== false,
    hasChimney: spec.hasChimney !== false,
  });
  inst.plotBlueprint = plotBlueprint;
  inst.discoveryMeta = discoveryMeta;
  return inst;
}

let NEXT_OWNER_NUM = 9100;

/**
 * Factory building a frozen AssetEntryDescriptor passing validateAssetPackDescriptor,
 * validateAssetDiscoveryMeta, and validatePlotLocalDocument.
 */
export function createEstateOrRenewalDescriptor(spec) {
  const ownerNum = NEXT_OWNER_NUM;
  NEXT_OWNER_NUM += 1;

  const category = spec.category || 'building';
  const cap = category === 'complex' ? ASSET_BUDGETS.complex : ASSET_BUDGETS.building;
  const nameEn = spec.nameEn || formatEnglishTitleFromId(spec.id);

  const halfW = Math.round(((spec.nx * BLUEPRINT_VOXEL_SIZE) / 2) * 1000) / 1000;
  const halfD = Math.round(((spec.nz * BLUEPRINT_VOXEL_SIZE) / 2) * 1000) / 1000;
  const maxTopY = Math.round(((spec.ny - BLUEPRINT_FOUNDATION_VOXELS) * BLUEPRINT_VOXEL_SIZE) * 1000) / 1000;
  const stories = Math.max(1, spec.stories ?? 2);
  const floorElevationsM = stories === 1 ? [0] : stories === 2 ? [0, 2.5] : [0, 2.25, 4.25];

  const doorClearWidthM = Math.max(1.8, spec.doorClearWidthM ?? 2.0);
  const doorClearHeightM = Math.max(2.8, spec.doorClearHeightM ?? 3.0);
  const wallH = Math.max(3.6, doorClearHeightM + 0.6);
  const halfDoor = doorClearWidthM * 0.5;
  const wallT = 0.5;

  const i18nKey = `pack.c9.settlement_layouts.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.settlement_layouts.${spec.id}.lore`;
  const plotBlueprint = createPortablePlotBlueprint(spec);
  const discoveryMeta = createBlueprintDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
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
        min: Object.freeze({ x: minX, y: minY, z: minZ }),
        max: Object.freeze({ x: maxX, y: maxY, z: maxZ }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('plinth', 'foundation_plinth', -halfW, BLUEPRINT_MIN_Y, -halfD, halfW, 0, halfD),
    mkCol('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, wallH, halfD),
    mkCol('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, wallH, halfD),
    mkCol('front_lintel', 'wall_front_lintel', -halfDoor, doorClearHeightM, halfD - wallT, halfDoor, wallH, halfD),
    mkCol('back_wall', 'wall_back', -halfW, 0, -halfD, halfW, wallH, -halfD + wallT),
    mkCol('west_wall', 'wall_west', -halfW, 0, -halfD + wallT, -halfW + wallT, wallH, halfD - wallT),
    mkCol('east_wall', 'wall_east', halfW - wallT, 0, -halfD + wallT, halfW, wallH, halfD - wallT),
  ]);

  const floors = Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: ownerNum,
        bottomY: idx === 0 ? BLUEPRINT_MIN_Y : Math.round((topY - 0.25) * 100) / 100,
        topY,
        y: topY,
        minX: Math.round((-halfW + 0.5) * 100) / 100,
        maxX: Math.round((halfW - 0.5) * 100) / 100,
        minZ: Math.round((-halfD + 0.5) * 100) / 100,
        maxZ: Math.round((halfD - 0.5) * 100) / 100,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: SURFACE_FLAG_WALKABLE | SURFACE_FLAG_INDOOR,
        revision: 1,
      })
    )
  );

  const portals = Object.freeze([
    Object.freeze({
      id: `${spec.id}_portal_main`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: Math.round(doorClearHeightM * 500) / 1000, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze(
    floorElevationsM.map((fY, idx) => {
      const nextY = idx + 1 < floorElevationsM.length ? floorElevationsM[idx + 1] : maxTopY;
      const rH = Math.max(2.4, nextY - fY);
      return Object.freeze({
        roomId: idx + 1,
        floorId: idx,
        bounds: Object.freeze({
          center: Object.freeze({ x: 0, y: Math.round((fY + rH * 0.5) * 1000) / 1000, z: 0 }),
          halfExtents: Object.freeze({
            x: Math.round((halfW - 0.5) * 1000) / 1000,
            y: Math.round(rH * 0.5 * 1000) / 1000,
            z: Math.round((halfD - 0.5) * 1000) / 1000,
          }),
          orientation: Object.freeze({ x: 0, y: 0, z: 0, w: 1 }),
        }),
        roofIds: Object.freeze([1]),
        wallIds: Object.freeze([1, 2, 3, 4]),
        adjacentPortals: idx === 0 ? Object.freeze([`${spec.id}_portal_main`]) : Object.freeze([]),
      });
    })
  );

  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: category === 'complex' ? 280 : 180,
    maxVertices: cap.maxVertices,
    declaredVertices: category === 'complex' ? 16000 : 12000,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 3,
    sharedMaterialKeys: BLUEPRINT_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: BLUEPRINT_VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['c9_blueprint_masonry_matte']),
    secondaryMaterialIds: Object.freeze(['c9_blueprint_forged_metal']),
    fixedMaterialIds: Object.freeze(['c9_blueprint_lantern_emissive']),
  });

  const buildingMeta = Object.freeze({
    buildingRole: spec.blueprintGroup || 'estate_blueprint',
    polityId: spec.polityId,
    stories,
    prosperityStatesSupported: Object.freeze([
      PROSPERITY_STATES.RUINED,
      PROSPERITY_STATES.WEATHERED,
      PROSPERITY_STATES.FLOURISHING,
      PROSPERITY_STATES.PROSPEROUS,
    ]),
    voxelSizeMeters: BLUEPRINT_VOXEL_SIZE,
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
    foundationSkirtMeters: BLUEPRINT_MIN_Y,
    blueprintGroup: spec.blueprintGroup,
    renewalTheme: spec.renewalTheme || 'chartered_blueprint',
    coordinateSpace: 'plot_local',
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn,
    lore: spec.lore,
    domain: 'settlement_layouts',
    category,
    baseClass: spec.baseClass,
    polityId: spec.polityId,
    tags: Object.freeze([
      'c9_estate_blueprint',
      'plot_local_portable',
      spec.blueprintGroup,
      ...spec.tags,
    ]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: BLUEPRINT_MIN_Y, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    budget,
    geometryMode: 'greedy_micro_voxel',
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
    discoveryMeta,
    plotBlueprint,
    buildingMeta,
    iconRecipe,

    createInstance() {
      return instantiateBlueprintEntity(
        spec,
        nameEn,
        iconRecipe.recipeId,
        plotBlueprint,
        discoveryMeta,
        i18nKey,
        i18nLoreKey
      );
    },

    buildVisual(ctx = {}) {
      const { THREE, scope } = ctx;

      const pal = BLUEPRINT_PALETTES[spec.paletteKey] || BLUEPRINT_PALETTES.vineyard_slate;
      const vol = new BlueprintVoxelVolume(spec.nx, spec.ny, spec.nz, BLUEPRINT_VOXEL_SIZE);

      spec.sculpt(vol, pal);

      const preCheck = countUnsupportedFloatingVoxels(vol, BLUEPRINT_FOUNDATION_VOXELS);
      const pruned = pruneToGroundConnected(vol, BLUEPRINT_FOUNDATION_VOXELS);
      const postCheck = countUnsupportedFloatingVoxels(vol, BLUEPRINT_FOUNDATION_VOXELS);

      const originOffset = {
        x: -halfW,
        y: BLUEPRINT_MIN_Y,
        z: -halfD,
      };

      const built = buildGreedyBlueprintMeshes(THREE, vol, scope, originOffset);
      if (!THREE) {
        return {
          assetId: spec.id,
          category,
          blueprintId: plotBlueprint.blueprintId,
          coordinateSpace: 'plot_local',
          buffers: built.buffers,
          voxelStats: {
            voxelSize: BLUEPRINT_VOXEL_SIZE,
            solidVoxels: postCheck.totalSolid,
            prePruneFloatingVoxels: preCheck.floatingVoxels,
            prunedFloatingVoxels: pruned,
            floatingVoxelsAfterPrune: postCheck.floatingVoxels,
            greedyQuads: built.totalQuads,
            totalVertices: built.totalVerts,
            drawCalls: built.drawCalls,
            distinctColors: built.distinctColors,
            boundsMinY: BLUEPRINT_MIN_Y,
            boundsMaxY: maxTopY,
          },
          dispose() {
            for (const h of built.trackedHandles) {
              if (h && typeof h.dispose === 'function') {
                h.dispose();
              }
            }
          },
        };
      }

      const root = new THREE.Group();
      root.name = spec.id;
      for (const m of built.meshes) {
        root.add(m);
      }

      const box = new THREE.Box3().setFromObject(root);
      root.userData = {
        assetId: spec.id,
        category,
        blueprintId: plotBlueprint.blueprintId,
        coordinateSpace: 'plot_local',
        voxelStats: {
          voxelSize: BLUEPRINT_VOXEL_SIZE,
          solidVoxels: postCheck.totalSolid,
          prePruneFloatingVoxels: preCheck.floatingVoxels,
          prunedFloatingVoxels: pruned,
          floatingVoxelsAfterPrune: postCheck.floatingVoxels,
          greedyQuads: built.totalQuads,
          totalVertices: built.totalVerts,
          drawCalls: built.drawCalls,
          distinctColors: built.distinctColors,
          boundsMinY: Math.round(box.min.y * 1000) / 1000,
          boundsMaxY: Math.round(box.max.y * 1000) / 1000,
        },
      };

      return root;
    },
  });
}
