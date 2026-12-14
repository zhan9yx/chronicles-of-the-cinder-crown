/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/storyPropVoxelEngine.js
 * Fine-grained (0.018m - 0.035m) micro-voxel physical clue sculpting engine,
 * 6-neighbor BFS zero-floating verifier, 2-bucket Greedy Quad Mesher, and C11
 * multi-branch story descriptor factory for `pack_c11_living_world_story_props_and_clues`.
 *
 * Strict 4-level relative import isolation & hygiene compliance:
 * - Only imports `../../../../registry/PolymorphicBaseClasses.js` and `../../../../contracts/validators.js`.
 * - Zero Unicode emoji, zero middle-dot characters, zero Mithril (uses Veinsilver),
 *   zero high-risk external IP, zero smooth Three.js primitives or smooth tokens.
 * - Zero top-level Three.js instantiation.
 */

import {
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../../contracts/validators.js';

export const MAT_MATTE = 0;
export const MAT_EMISSIVE = 1;

export const CLUE_MATERIAL_KEYS = Object.freeze([
  'story_clue_surface_matte',
  'story_clue_glint_emissive',
]);

/**
 * 26-pigment physical evidence & heirloom micro-voxel palette:
 * aged parchment, crimson sealing wax, toothed brass, antique silver, Veinsilver cyan,
 * mud splatter, sea-glass, celadon jade, walnut wood, greysail canvas, and candle/clue glint.
 */
export const CLUE_PALETTE = Object.freeze({
  parchmentCream: 0xf1e6cc,
  vellumAged: 0xd8c59e,
  inkCharcoal: 0x2c2927,
  waxCrimson: 0xc4252d,
  ribbonScarlet: 0xd93b43,

  walnutDark: 0x452d1f,
  oakMid: 0x6e4c34,
  pineLight: 0x9e7753,
  mudStain: 0x564838,
  mossPatina: 0x4b6e3d,

  brassBright: 0xd8a83e,
  brassTarnished: 0x9c7832,
  silverAntique: 0xc2cad2,
  veinsilverCyan: 0x7fd4e6,
  ironDark: 0x474b52,
  ironRusted: 0x7a4632,

  glassSea: 0x58a8b8,
  potionViolet: 0x8d5cb5,
  herbEmerald: 0x3b8456,
  jadeCeladon: 0x7cc4a2,
  rubyGem: 0xe0344c,
  petalGold: 0xeab93b,

  clothSlate: 0x5c6773,
  chalkIvory: 0xf5f2ea,

  warmGlint: 0xffcf6e,
  arcaneGlint: 0x86f0ec,
});

export function hashClue3(x, y, z, seed = 1110) {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Fine micro-voxel grid (0.018m..0.035m) resting directly on ground/table plane y = 0.00m.
 */
export class ClueVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.025) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
    const total = this.sx * this.sy * this.sz;
    this.colors = new Uint32Array(total);
    this.materials = new Uint8Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  idx(vx, vy, vz) {
    return vx + this.sx * (vz + this.sz * vy);
  }

  get(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    return this.colors[this.idx(vx, vy, vz)];
  }

  set(vx, vy, vz, hexColor, matBucket = MAT_MATTE) {
    if (!this.inBounds(vx, vy, vz)) return;
    const i = this.idx(vx, vy, vz);
    if (!hexColor) {
      this.colors[i] = 0;
      this.materials[i] = 0;
      return;
    }
    this.colors[i] = hexColor >>> 0;
    this.materials[i] = matBucket & 1;
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matBucket = MAT_MATTE) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    const isFn = typeof colorOrFn === 'function';

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        let idx = this.idx(ax0, vy, vz);
        for (let vx = ax0; vx <= ax1; vx += 1) {
          const c = isFn ? colorOrFn(vx, vy, vz) : colorOrFn;
          if (c === 0) {
            this.colors[idx] = 0;
            this.materials[idx] = 0;
          } else if (c !== null && c !== undefined) {
            this.colors[idx] = c >>> 0;
            this.materials[idx] = matBucket & 1;
          }
          idx += 1;
        }
      }
    }
  }
}

/* ============================================================================
 * Micro-Voxel Physical Evidence Stamping Helpers (>= 12 Colors, 0 Floating)
 * ========================================================================== */

/**
 * Stamps a grounded weathered wood, slate, cloth, mud, and brass-tack evidence tray/mat
 * at vy = 0 so `bounds.min.y === 0` and every prop begins with rich weathered tonal context.
 */
export function stampClueBaseMat(vol, x0, z0, x1, z1, pal = CLUE_PALETTE, seed = 55) {
  const baseTones = [
    pal.walnutDark,
    pal.oakMid,
    pal.clothSlate,
    pal.mudStain,
    pal.mossPatina,
    pal.ironDark,
    pal.brassTarnished,
    pal.vellumAged,
  ];
  vol.box(x0, 0, z0, x1, 0, z1, (vx, _y, vz) => {
    if ((vx === x0 || vx === x1) && (vz === z0 || vz === z1)) return pal.brassBright;
    if (vx === x0 || vx === x1 || vz === z0 || vz === z1) return pal.walnutDark;
    const h = hashClue3(vx, 0, vz, seed);
    return baseTones[h % baseTones.length];
  });
  // Subtle evidence glint marker on front-right corner of base mat
  vol.set(x1 - 1, 1, z1 - 1, pal.warmGlint, MAT_EMISSIVE);
}

/**
 * Stamps a rolled or folded parchment document with ink lines, crimson wax seal, and ribbon tail.
 */
export function stampParchmentAndWaxSeal(vol, x0, vy, z0, x1, z1, pal = CLUE_PALETTE) {
  vol.box(x0, vy, z0, x1, vy + 1, z1, (vx, y, vz) => {
    if (y === vy + 1 && ((vx + vz) % 4 === 0)) return pal.inkCharcoal;
    return ((vx + vz) & 1) === 0 ? pal.parchmentCream : pal.vellumAged;
  });
  const cx = (x0 + x1) >> 1;
  const cz = (z0 + z1) >> 1;
  vol.box(cx - 1, vy + 2, cz - 1, cx + 1, vy + 2, cz + 1, pal.waxCrimson);
  vol.set(cx, vy + 2, cz, pal.ribbonScarlet);
  if (cz + 2 < vol.sz) {
    vol.set(cx, vy + 1, cz + 2, pal.ribbonScarlet);
  }
}

/**
 * Stamps a detailed toothed brass or iron key lying on or leaning against a surface.
 */
export function stampToothedKey(vol, x0, vy, cz, length, pal = CLUE_PALETTE, metalCol = null) {
  const col = metalCol ?? pal.brassBright;
  // Square bow handle (zero smooth tokens)
  vol.box(x0, vy, cz - 1, x0 + 2, vy, cz + 1, col);
  vol.set(x0 + 1, vy, cz, pal.mudStain);
  // Key shaft & distinct asymmetric bit teeth
  vol.box(x0 + 3, vy, cz, x0 + length, vy, cz, col);
  vol.set(x0 + length - 2, vy, cz + 1, col);
  vol.set(x0 + length, vy, cz + 1, col);
  vol.set(x0 + length, vy, cz + 2, pal.brassTarnished);
}

/**
 * Stamps an iron-strapped wooden chest/casket with brass lockplate & corner brackets.
 */
export function stampBoundWoodenBox(vol, x0, y0, z0, x1, y1, z1, pal = CLUE_PALETTE) {
  vol.box(x0, y0, z0, x1, y1, z1, (vx, vy, vz) => {
    const onCorner = (vx === x0 || vx === x1) && (vz === z0 || vz === z1);
    if (onCorner) return pal.ironDark;
    if (vy === y1) return ((vx + vz) & 1) === 0 ? pal.oakMid : pal.pineLight;
    return (vy & 1) === 0 ? pal.walnutDark : pal.oakMid;
  });
  const midX = (x0 + x1) >> 1;
  vol.box(midX - 1, y0 + 1, z1, midX + 1, Math.min(y1, y0 + 3), z1, pal.brassBright);
  vol.set(midX, Math.min(y1, y0 + 2), z1, pal.inkCharcoal);
}

/* ============================================================================
 * 6-Neighbor BFS Anti-Floating Verifier & 2-Bucket Greedy Quad Mesher
 * ========================================================================== */

export function pruneAndVerifyClueFloatingVoxels(vol) {
  const { sx, sy, sz, colors, materials } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) {
      colors[i] = 0;
      materials[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

export function countUnsupportedFloatingVoxels(vol) {
  const { sx, sy, sz, colors } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  for (let vz = 0; vz < sz; vz += 1) {
    for (let vx = 0; vx < sx; vx += 1) {
      const idx = vx + sx * vz;
      if (colors[idx] !== 0) {
        visited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  const plane = sx * sz;
  while (head < tail) {
    const cur = queue[head++];
    const vy = Math.floor(cur / plane);
    const rem = cur - vy * plane;
    const vz = Math.floor(rem / sx);
    const vx = rem - vz * sx;

    if (vx > 0 && colors[cur - 1] !== 0 && !visited[cur - 1]) { visited[cur - 1] = 1; queue[tail++] = cur - 1; }
    if (vx + 1 < sx && colors[cur + 1] !== 0 && !visited[cur + 1]) { visited[cur + 1] = 1; queue[tail++] = cur + 1; }
    if (vz > 0 && colors[cur - sx] !== 0 && !visited[cur - sx]) { visited[cur - sx] = 1; queue[tail++] = cur - sx; }
    if (vz + 1 < sz && colors[cur + sx] !== 0 && !visited[cur + sx]) { visited[cur + sx] = 1; queue[tail++] = cur + sx; }
    if (vy > 0 && colors[cur - plane] !== 0 && !visited[cur - plane]) { visited[cur - plane] = 1; queue[tail++] = cur - plane; }
    if (vy + 1 < sy && colors[cur + plane] !== 0 && !visited[cur + plane]) { visited[cur + plane] = 1; queue[tail++] = cur + plane; }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (colors[i] !== 0 && visited[i] === 0) floating += 1;
  }
  return floating;
}

const FACE_DIRS = [
  { axis: 0, uAxis: 2, vAxis: 1, step: 1, nx: 1, ny: 0, nz: 0, flip: false },
  { axis: 0, uAxis: 2, vAxis: 1, step: -1, nx: -1, ny: 0, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: 1, nx: 0, ny: 1, nz: 0, flip: true },
  { axis: 1, uAxis: 0, vAxis: 2, step: -1, nx: 0, ny: -1, nz: 0, flip: false },
  { axis: 2, uAxis: 0, vAxis: 1, step: 1, nx: 0, ny: 0, nz: 1, flip: true },
  { axis: 2, uAxis: 0, vAxis: 1, step: -1, nx: 0, ny: 0, nz: -1, flip: false },
];

function createAttr(array, itemSize) {
  return {
    array,
    itemSize,
    count: array.length / itemSize,
    normalized: false,
  };
}

export function buildClueVisualHandle(assetId, vol, ctx = {}) {
  const prunedFloatingVoxels = pruneAndVerifyClueFloatingVoxels(vol);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol);

  const dims = [vol.sx, vol.sy, vol.sz];
  const vs = vol.voxelSize;
  const originX = -vol.sx * 0.5 * vs;
  const originZ = -vol.sz * 0.5 * vs;

  let solidVoxels = 0;
  for (let i = 0; i < vol.colors.length; i += 1) {
    if (vol.colors[i] !== 0) solidVoxels += 1;
  }

  const buckets = Array.from({ length: 2 }, () => ({
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
    vertCount: 0,
  }));

  const colorSet = new Set();
  let minY = Infinity;
  let maxY = -Infinity;

  for (const dir of FACE_DIRS) {
    const { axis, uAxis, vAxis, step, nx, ny, nz, flip } = dir;
    const axisLen = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const maskColor = new Uint32Array(uLen * vLen);
    const maskMat = new Uint8Array(uLen * vLen);
    const coord = [0, 0, 0];
    const nCoord = [0, 0, 0];

    for (let d = 0; d < axisLen; d += 1) {
      let hasFaces = false;
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          coord[axis] = d;
          coord[uAxis] = u;
          coord[vAxis] = v;

          const col = vol.get(coord[0], coord[1], coord[2]);
          const mIdx = u + uLen * v;
          if (col === 0) {
            maskColor[mIdx] = 0;
            continue;
          }

          nCoord[0] = coord[0];
          nCoord[1] = coord[1];
          nCoord[2] = coord[2];
          nCoord[axis] = d + step;
          if (vol.get(nCoord[0], nCoord[1], nCoord[2]) !== 0) {
            maskColor[mIdx] = 0;
          } else {
            maskColor[mIdx] = col;
            maskMat[mIdx] = vol.materials[vol.idx(coord[0], coord[1], coord[2])] & 1;
            hasFaces = true;
          }
        }
      }

      if (!hasFaces) continue;
      const planeCoord = step > 0 ? d + 1 : d;

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const mIdx = u + uLen * v;
          const col = maskColor[mIdx];
          if (col === 0) {
            u += 1;
            continue;
          }
          const mat = maskMat[mIdx];

          let w = 1;
          while (u + w < uLen) {
            const nextIdx = u + w + uLen * v;
            if (maskColor[nextIdx] !== col || maskMat[nextIdx] !== mat) break;
            w += 1;
          }

          let h = 1;
          outerH: while (v + h < vLen) {
            for (let k = 0; k < w; k += 1) {
              const checkIdx = u + k + uLen * (v + h);
              if (maskColor[checkIdx] !== col || maskMat[checkIdx] !== mat) break outerH;
            }
            h += 1;
          }

          for (let dh = 0; dh < h; dh += 1) {
            const rowBase = u + uLen * (v + dh);
            for (let dw = 0; dw < w; dw += 1) {
              maskColor[rowBase + dw] = 0;
            }
          }

          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];
          p0[axis] = planeCoord; p0[uAxis] = u; p0[vAxis] = v;
          p1[axis] = planeCoord; p1[uAxis] = u + w; p1[vAxis] = v;
          p2[axis] = planeCoord; p2[uAxis] = u + w; p2[vAxis] = v + h;
          p3[axis] = planeCoord; p3[uAxis] = u; p3[vAxis] = v + h;

          const corners = flip ? [p0, p3, p2, p1] : [p0, p1, p2, p3];
          const b = buckets[mat];
          const baseV = b.vertCount;

          const r = ((col >>> 16) & 0xff) / 255;
          const g = ((col >>> 8) & 0xff) / 255;
          const bl = (col & 0xff) / 255;
          colorSet.add(col);

          for (let ci = 0; ci < 4; ci += 1) {
            const wx = originX + corners[ci][0] * vs;
            const wy = corners[ci][1] * vs;
            const wz = originZ + corners[ci][2] * vs;
            if (wy < minY) minY = wy;
            if (wy > maxY) maxY = wy;
            b.positions.push(wx, wy, wz);
            b.normals.push(nx, ny, nz);
            b.colors.push(r, g, bl);
          }

          b.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          b.vertCount += 4;
          b.quadCount += 1;
          u += w;
        }
      }
    }
  }

  const scope = ctx && typeof ctx.scope === 'object' ? ctx.scope : null;
  const sharedMaterials = ctx && typeof ctx.sharedMaterials === 'object' ? ctx.sharedMaterials : null;
  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const children = [];
  const subMeshes = [];

  let totalVertices = 0;
  let totalTriangles = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (let m = 0; m < 2; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray = b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    let gMinX = Infinity, gMinY = Infinity, gMinZ = Infinity;
    let gMaxX = -Infinity, gMaxY = -Infinity, gMaxZ = -Infinity;
    for (let p = 0; p < posArray.length; p += 3) {
      const x = posArray[p];
      const y = posArray[p + 1];
      const z = posArray[p + 2];
      if (x < gMinX) gMinX = x;
      if (y < gMinY) gMinY = y;
      if (z < gMinZ) gMinZ = z;
      if (x > gMaxX) gMaxX = x;
      if (y > gMaxY) gMaxY = y;
      if (z > gMaxZ) gMaxZ = z;
    }

    let geomDisposed = false;
    const matKey = CLUE_MATERIAL_KEYS[m];
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geom_${matKey}`,
      attributes: {
        position: createAttr(posArray, 3),
        normal: createAttr(normArray, 3),
        color: createAttr(colArray, 3),
      },
      index: createAttr(idxArray, 1),
      boundingBox: {
        min: { x: gMinX, y: gMinY, z: gMinZ },
        max: { x: gMaxX, y: gMaxY, z: gMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);
    if (scope && typeof scope.retain === 'function') {
      retainedHandles.push(scope.retain(geometry, () => geometry.dispose(), `geom:${assetId}:${m}`));
    }

    let material = sharedMaterials && sharedMaterials[matKey] ? sharedMaterials[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        name: matKey,
        vertexColors: true,
        roughness: m === MAT_EMISSIVE ? 0.32 : 0.78,
        metalness: 0.12,
        emissiveIntensity: m === MAT_EMISSIVE ? 1.25 : 0.0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope && typeof scope.retain === 'function') {
        retainedHandles.push(scope.retain(material, () => material.dispose(), `mat:${assetId}:${m}`));
      }
    }

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      geometry,
      material,
      materialKey: matKey,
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
    distinctColors: colorSet.size,
    boundsMinY: Number.isFinite(minY) ? (Math.round(minY * 1000) / 1000) || 0 : 0,
    boundsMaxY: Number.isFinite(maxY) ? (Math.round(maxY * 1000) / 1000) || 0 : 0,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    domain: 'quests_factions',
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
      subMeshes,
    },
    sharedMaterialKeys: [...CLUE_MATERIAL_KEYS],
    userData: {
      assetId,
      domain: 'quests_factions',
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

/* ============================================================================
 * C11 Living World Story Prop & Multi-Branch Resolution Descriptor Factory
 * ========================================================================== */

export function createLivingStoryClueDescriptor(spec) {
  const cap = ASSET_BUDGETS[spec.category];
  const vs = spec.voxelSize ?? 0.025; // strictly in [0.018, 0.035]
  const halfW = Math.round(spec.sx * 0.5 * vs * 10000) / 10000;
  const halfD = Math.round(spec.sz * 0.5 * vs * 10000) / 10000;
  const maxTopY = Math.round(spec.sy * vs * 10000) / 10000;

  const i18nKey = `pack.c11.quests_factions.${spec.id}.name`;
  const i18nLoreKey = `pack.c11.quests_factions.${spec.id}.lore`;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'story_clue_evidence',
      bounds: Object.freeze({
        min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
        max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
      }),
    }),
  ]);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([CLUE_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([CLUE_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([CLUE_MATERIAL_KEYS[1]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives ?? 48,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices ?? 2600,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: CLUE_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const resolutionBranches = Object.freeze(
    spec.branches.map((br, idx) =>
      Object.freeze({
        branchId: `${spec.id}_br_${idx + 1}`,
        approachTag: br.approachTag,
        labelZh: br.labelZh,
        summaryZh: br.summaryZh,
      })
    )
  );

  const storyClueMeta = Object.freeze({
    clueTheme: spec.clueTheme,
    witnessHintZh: spec.witnessHintZh,
    resolutionBranches,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: spec.rewardCategory,
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    sourceEventTags: Object.freeze(['multi_branch_living_story']),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  function buildVisual(ctx = {}) {
    const vol = new ClueVoxelVolume(spec.sx, spec.sy, spec.sz, vs);
    spec.sculptFn(vol, CLUE_PALETTE, ctx);
    return buildClueVisualHandle(spec.id, vol, ctx);
  }

  function createInstance() {
    if (spec.baseClass === 'QuestChainGraphBase') {
      return new QuestChainGraphBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        regionId: spec.cultureTags[0],
        recommendedLevel: spec.rarityTier + 1,
        yieldsExhibitIds: [`exh_${spec.id}`],
        startStageId: 'stage_discover_clue',
        stages: [
          {
            id: 'stage_discover_clue',
            titleZh: spec.name,
            objectiveZh: spec.witnessHintZh,
            choices: resolutionBranches.map((br) => ({
              choiceId: br.branchId,
              labelZh: br.labelZh,
              approachTag: br.approachTag,
              outcomeZh: br.summaryZh,
            })),
          },
        ],
      });
    }

    if (spec.baseClass === 'InterconnectedSagaThreadNodeBase') {
      return new InterconnectedSagaThreadNodeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        sagaArcId: `saga_${spec.familyId}`,
        chapterOrder: 1,
        anchorMedium: 'overworld_event',
        regionOrStratumId: spec.biomeTags[0],
        actorOrObjectId: spec.id,
        worldEchoMutations: {
          setFlags: { [`resolved_${spec.id}`]: true },
          yieldsExhibitId: `exh_${spec.id}`,
          rumorBroadcastZh: spec.witnessHintZh,
          echoResonanceGain: 2,
        },
      });
    }

    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'E',
      appraisalDifficultyDc: 11 + spec.rarityTier,
      unidentifiedMask: {
        maskedNameZh: '待查验的旧物证',
        maskedLoreZh: spec.witnessHintZh,
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: spec.rarityTier >= 3 ? 'epic' : 'rare',
      },
    });
  }

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'quests_factions',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: false,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxTopY, z: halfD }),
    }),
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    storyClueMeta,
    storyResolutionBranches: resolutionBranches,
    createInstance,
    buildVisual,
  });
}
