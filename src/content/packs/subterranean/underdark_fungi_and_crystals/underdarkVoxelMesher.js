/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/underdarkVoxelMesher.js
 * Pure procedural 3D micro-voxel cavern grid, 6-neighbor ground connectivity verifier,
 * multi-strata bioluminescent/crystal palette, and 2-bucket greedy quad mesher for
 * Wave 8 Track C Round C10 Subagent 5 (`pack_c10_underdark_fungi_and_crystals`).
 *
 * Strictly zero middle-dot characters, zero smooth primitives, zero dynamic imports,
 * zero external asset loaders, and zero top-level runtime mesh allocations.
 */

export const MAT_EMPTY = 0;
export const MAT_ROCK = 1;
export const MAT_GLOW_CRYSTAL = 2;

export const UDK_SHARED_MATERIAL_KEYS = Object.freeze([
  'c10_udk_cavern_rock_mycelium_vtx',
  'c10_udk_biolume_crystal_water_vtx',
]);

const BUCKET_SHIFT = 24;

export const UDK_PALETTE = Object.freeze({
  // Wet cavern bedrock & mineral strata (matte)
  basaltDeep: 0x1e222b,
  basaltBase: 0x2d3340,
  slateWet: 0x414b5c,
  shaleGrey: 0x586373,
  limestoneDark: 0x6e6a61,
  limestoneWarm: 0x918a7b,
  calciteCream: 0xc9c0ab,
  calciteIvory: 0xe6dec8,
  travertineGold: 0xc4a268,
  magnetiteBlack: 0x181c24,
  magnetiteSilver: 0x7d8796,

  // Fungal stems, bark, driftwood & wrought iron/bronze (matte)
  stemIvory: 0xd9d2c5,
  stemTaupe: 0xa69b8a,
  capIndigo: 0x2c2e54,
  capVioletDark: 0x4a295e,
  capVioletMid: 0x6e3d85,
  woodearBrown: 0x59342e,
  woodearRusset: 0x824c3e,
  puffballAsh: 0x736c62,
  fungalTimber: 0x4f3a2c,
  fungalPlank: 0x73553f,
  drowWroughtIron: 0x2a2d38,
  duergarCastIron: 0x454852,
  agedBronze: 0xa87939,

  // Bioluminescent gills, spore sacs, translucent crystals & dark-river water (gloss/emissive)
  glowCyanDeep: 0x1e7a8c,
  glowCyanBright: 0x45d6e0,
  glowAquaMint: 0x7ef2d4,
  glowVioletBright: 0xb05cff,
  glowMagentaPink: 0xe06ca8,
  glowLanternAmber: 0xe6952e,
  glowGoldVein: 0xf7cf52,
  glowEmeraldSpore: 0x49db7a,
  glowAzureMoss: 0x2f7be0,
  amethystDeep: 0x5d288a,
  amethystLight: 0x9e63d4,
  fluoriteGreen: 0x32b87a,
  fluoriteTeal: 0x3aa6b8,
  moonWhiteCrystal: 0xeaf4fc,
  gypsumFrost: 0xd5e4f0,
  amberResinDeep: 0xb8621b,
  amberResinBright: 0xf0a235,
  darkRiverDeep: 0x142838,
  darkRiverRipple: 0x27516b,
  crimsonRuneLamp: 0xd63c3c,
});

export class UnderdarkVoxelGrid {
  constructor(sx, sy, sz, voxelSize = 0.08) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = voxelSize;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    const total = this.sx * this.sy * this.sz;
    this.buckets = new Uint8Array(total);
    this.colors = new Uint32Array(total);
  }

  inBounds(vx, vy, vz) {
    return vx >= 0 && vx < this.sx && vy >= 0 && vy < this.sy && vz >= 0 && vz < this.sz;
  }

  set(vx, vy, vz, bucket, hexColor) {
    if (!this.inBounds(vx, vy, vz)) return;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    if (bucket === MAT_EMPTY) {
      this.buckets[idx] = MAT_EMPTY;
      this.colors[idx] = 0;
      return;
    }
    this.buckets[idx] = bucket === MAT_GLOW_CRYSTAL ? MAT_GLOW_CRYSTAL : MAT_ROCK;
    this.colors[idx] = (hexColor >>> 0) & 0xffffff;
  }

  clear(vx, vy, vz) {
    this.set(vx, vy, vz, MAT_EMPTY, 0);
  }

  box(x0, y0, z0, x1, y1, z1, bucket, hexColor) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.set(vx, vy, vz, bucket, hexColor);
        }
      }
    }
  }

  octagonalLayer(cx, cz, y0, y1, rx, rz, wallThick, bucket, hexColor) {
    const arx = Math.max(1, rx | 0);
    const arz = Math.max(1, rz | 0);
    const irx = wallThick > 0 ? Math.max(0, arx - wallThick) : 0;
    const irz = wallThick > 0 ? Math.max(0, arz - wallThick) : 0;
    const outerCut = Math.max(2, Math.round((arx + arz) * 0.76));
    const innerCut = Math.max(1, Math.round((irx + irz) * 0.76));

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const adz = Math.abs(dz);
          if (adx + adz > outerCut) continue;
          const hollow =
            wallThick > 0 &&
            irx > 0 &&
            irz > 0 &&
            adx <= irx &&
            adz <= irz &&
            adx + adz <= innerCut;
          if (!hollow) {
            this.set(cx + dx, vy, cz + dz, bucket, hexColor);
          }
        }
      }
    }
  }

  /**
   * Sculpts a multi-strata wet subterranean bedrock base at `vy = 0..2`
   * immediately exposing 6 distinct mineral/moss/seepage colors.
   */
  sculptCavernBedrock(cx, cz, rx, rz, accentMossHex = UDK_PALETTE.glowAzureMoss, seepHex = UDK_PALETTE.darkRiverDeep) {
    this.octagonalLayer(cx, cz, 0, 0, rx, rz, 0, MAT_ROCK, UDK_PALETTE.basaltDeep);
    this.octagonalLayer(cx, cz, 1, 1, rx, rz, 0, MAT_ROCK, UDK_PALETTE.basaltBase);
    this.octagonalLayer(cx, cz, 2, 2, Math.max(2, rx - 1), Math.max(2, rz - 1), 0, MAT_ROCK, UDK_PALETTE.slateWet);
    this.box(cx - rx + 1, 1, cz - 1, cx - rx + 2, 2, cz + 1, MAT_ROCK, UDK_PALETTE.shaleGrey);
    this.box(cx + rx - 2, 1, cz - 1, cx + rx - 1, 2, cz + 1, MAT_GLOW_CRYSTAL, seepHex);
    this.box(cx - 2, 2, cz + rz - 2, cx + 2, 2, cz + rz - 1, MAT_GLOW_CRYSTAL, accentMossHex);
  }

  /**
   * Draws a strictly 6-connected Manhattan-stepped 3D column or slanted crystal prism
   * from `(x0, y0, z0)` to `(x1, y1, z1)` with half-widths `padX, padZ`, ensuring
   * every adjacent step shares full voxel faces (`0` floating voxels).
   */
  steppedColumn6Connected(x0, y0, z0, x1, y1, z1, padX, padZ, bucket, hexBase, hexTip = hexBase) {
    let cx = x0 | 0;
    let cy = y0 | 0;
    let cz = z0 | 0;
    const tx = x1 | 0;
    const ty = y1 | 0;
    const tz = z1 | 0;
    const totalManhattan = Math.max(1, Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(tz - cz));
    let stepIdx = 0;

    const stamp = (px, py, pz, useTip) => {
      this.box(px - padX, py, pz - padZ, px + padX, py, pz + padZ, bucket, useTip ? hexTip : hexBase);
    };

    stamp(cx, cy, cz, false);
    while ((cx !== tx || cy !== ty || cz !== tz) && stepIdx < 600) {
      stepIdx += 1;
      const dx = tx - cx;
      const dy = ty - cy;
      const dz = tz - cz;
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);
      const adz = Math.abs(dz);
      if (ady >= adx && ady >= adz && dy !== 0) {
        cy += dy > 0 ? 1 : -1;
      } else if (adx >= adz && dx !== 0) {
        cx += dx > 0 ? 1 : -1;
      } else if (dz !== 0) {
        cz += dz > 0 ? 1 : -1;
      }
      stamp(cx, cy, cz, stepIdx > totalManhattan * 0.68);
    }
  }

  /**
   * Sculpts a layered bioluminescent mushroom cap with glowing underside gill ribs
   * and contrasting upper cap tiers, 100% connected to its central stem.
   */
  sculptGlowingMushroomCap(cx, cz, gillY, rx, rz, gillHexA, gillHexB, capDarkHex, capMidHex, capCrownHex) {
    // Glowing gill layer at gillY with alternating radial rib hues
    const outerCut = Math.max(2, Math.round((rx + rz) * 0.76));
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > outerCut) continue;
        const gHex = ((dx + dz) & 1) === 0 ? gillHexA : gillHexB;
        this.set(cx + dx, gillY, cz + dz, MAT_GLOW_CRYSTAL, gHex);
      }
    }
    // Three stepped upper cap layers directly resting on gillY
    this.octagonalLayer(cx, cz, gillY + 1, gillY + 1, rx, rz, 0, MAT_ROCK, capDarkHex);
    this.octagonalLayer(cx, cz, gillY + 2, gillY + 2, Math.max(2, rx - 1), Math.max(2, rz - 1), 0, MAT_ROCK, capMidHex);
    this.octagonalLayer(cx, cz, gillY + 3, gillY + 3, Math.max(1, rx - 3), Math.max(1, rz - 3), 0, MAT_GLOW_CRYSTAL, capCrownHex);
  }

  normalizeGroundBase() {
    let minVy = this.sy;
    for (let vy = 0; vy < this.sy; vy += 1) {
      const yOff = vy * this.strideY;
      let found = false;
      for (let i = 0; i < this.strideY; i += 1) {
        if (this.buckets[yOff + i] !== MAT_EMPTY) {
          found = true;
          break;
        }
      }
      if (found) {
        minVy = vy;
        break;
      }
    }
    if (minVy === 0 || minVy >= this.sy) return;

    for (let vy = minVy; vy < this.sy; vy += 1) {
      const srcBase = vy * this.strideY;
      const dstBase = (vy - minVy) * this.strideY;
      for (let i = 0; i < this.strideY; i += 1) {
        this.buckets[dstBase + i] = this.buckets[srcBase + i];
        this.colors[dstBase + i] = this.colors[srcBase + i];
      }
    }
    for (let vy = this.sy - minVy; vy < this.sy; vy += 1) {
      const dstBase = vy * this.strideY;
      for (let i = 0; i < this.strideY; i += 1) {
        this.buckets[dstBase + i] = MAT_EMPTY;
        this.colors[dstBase + i] = 0;
      }
    }
  }

  auditConnectivityAndPalette() {
    const total = this.sx * this.sy * this.sz;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    let rockCount = 0;
    let glowCrystalCount = 0;
    const colorSet = new Set();

    for (let vy = 0; vy < this.sy; vy += 1) {
      for (let vz = 0; vz < this.sz; vz += 1) {
        for (let vx = 0; vx < this.sx; vx += 1) {
          const idx = vx + vz * this.strideZ + vy * this.strideY;
          const b = this.buckets[idx];
          if (b === MAT_EMPTY) continue;
          if (b === MAT_GLOW_CRYSTAL) glowCrystalCount += 1;
          else rockCount += 1;
          colorSet.add(this.colors[idx]);
          if (vy === 0) {
            visited[idx] = 1;
            queue[tail] = idx;
            tail += 1;
          }
        }
      }
    }

    while (head < tail) {
      const curr = queue[head];
      head += 1;
      const vy = Math.floor(curr / this.strideY);
      const rem = curr - vy * this.strideY;
      const vz = Math.floor(rem / this.strideZ);
      const vx = rem - vz * this.strideZ;

      const tryPush = (nx, ny, nz) => {
        if (nx < 0 || nx >= this.sx || ny < 0 || ny >= this.sy || nz < 0 || nz >= this.sz) return;
        const nIdx = nx + nz * this.strideZ + ny * this.strideY;
        if (visited[nIdx] === 0 && this.buckets[nIdx] !== MAT_EMPTY) {
          visited[nIdx] = 1;
          queue[tail] = nIdx;
          tail += 1;
        }
      };

      tryPush(vx + 1, vy, vz);
      tryPush(vx - 1, vy, vz);
      tryPush(vx, vy + 1, vz);
      tryPush(vx, vy - 1, vz);
      tryPush(vx, vy, vz + 1);
      tryPush(vx, vy, vz - 1);
    }

    const solidCount = rockCount + glowCrystalCount;
    return {
      rockCount,
      glowCrystalCount,
      solidCount,
      groundedCount: tail,
      floatingCount: solidCount - tail,
      distinctColors: colorSet.size,
    };
  }

  resolvePackedToken(vx, vy, vz) {
    if (!this.inBounds(vx, vy, vz)) return 0;
    const idx = vx + vz * this.strideZ + vy * this.strideY;
    const b = this.buckets[idx];
    if (b === MAT_EMPTY) return 0;
    return (((b & 3) << BUCKET_SHIFT) | (this.colors[idx] & 0xffffff)) >>> 0;
  }
}

const FACE_AXES = Object.freeze([
  { axis: 0, uAxis: 2, vAxis: 1, dir: 1, nx: 1, ny: 0, nz: 0 },
  { axis: 0, uAxis: 2, vAxis: 1, dir: -1, nx: -1, ny: 0, nz: 0 },
  { axis: 1, uAxis: 0, vAxis: 2, dir: 1, nx: 0, ny: 1, nz: 0 },
  { axis: 1, uAxis: 0, vAxis: 2, dir: -1, nx: 0, ny: -1, nz: 0 },
  { axis: 2, uAxis: 0, vAxis: 1, dir: 1, nx: 0, ny: 0, nz: 1 },
  { axis: 2, uAxis: 0, vAxis: 1, dir: -1, nx: 0, ny: 0, nz: -1 },
]);

function createBucketAccumulator() {
  return {
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    vertCount: 0,
    quadCount: 0,
  };
}

function emitGreedyQuad(bucket, corners, nx, ny, nz, rgbHex) {
  const r = ((rgbHex >> 16) & 0xff) / 255;
  const g = ((rgbHex >> 8) & 0xff) / 255;
  const b = (rgbHex & 0xff) / 255;
  const baseVertex = bucket.vertCount;

  for (let i = 0; i < 4; i += 1) {
    const c = corners[i];
    bucket.positions.push(c[0], c[1], c[2]);
    bucket.normals.push(nx, ny, nz);
    bucket.colors.push(r, g, b);
  }
  bucket.indices.push(
    baseVertex,
    baseVertex + 1,
    baseVertex + 2,
    baseVertex,
    baseVertex + 2,
    baseVertex + 3
  );
  bucket.vertCount += 4;
  bucket.quadCount += 1;
}

export function createUnderdarkWonderStamper(spec) {
  return function stampWonder(painter, wx = 0, wy = 0, wz = 0) {
    const grid = spec.sculptFn();
    grid.normalizeGroundBase();
    const vs = grid.voxelSize;
    const halfX = (grid.sx * vs) * 0.5;
    const halfZ = (grid.sz * vs) * 0.5;

    for (let vy = 0; vy < grid.sy; vy += 1) {
      for (let vz = 0; vz < grid.sz; vz += 1) {
        for (let vx = 0; vx < grid.sx; vx += 1) {
          const idx = vx + vz * grid.strideZ + vy * grid.strideY;
          const b = grid.buckets[idx];
          if (b === MAT_EMPTY) continue;
          const rec = {
            x: Math.round((wx - halfX + vx * vs) * 1000) / 1000,
            y: Math.round((wy + vy * vs) * 1000) / 1000,
            z: Math.round((wz - halfZ + vz * vs) * 1000) / 1000,
            colorHex: grid.colors[idx],
            emissive: b === MAT_GLOW_CRYSTAL,
          };
          if (Array.isArray(painter)) {
            painter.push(rec);
          } else if (painter && typeof painter.setVoxel === 'function') {
            painter.setVoxel(rec.x, rec.y, rec.z, rec.colorHex, rec.emissive);
          }
        }
      }
    }
  };
}

export function buildUnderdarkVisualHandle(spec, grid, ctx = {}) {
  grid.normalizeGroundBase();
  const audit = grid.auditConnectivityAndPalette();

  const dims = [grid.sx, grid.sy, grid.sz];
  const vs = grid.voxelSize;
  const originX = -(grid.sx * vs) * 0.5;
  const originZ = -(grid.sz * vs) * 0.5;

  const buckets = [createBucketAccumulator(), createBucketAccumulator()];
  const exposedColorSet = new Set();
  let minY = Infinity;
  let maxY = -Infinity;

  const pos = [0, 0, 0];
  const nbr = [0, 0, 0];

  for (const face of FACE_AXES) {
    const { axis, uAxis, vAxis, dir, nx, ny, nz } = face;
    const sliceLen = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const mask = new Uint32Array(uLen * vLen);

    for (let s = 0; s < sliceLen; s += 1) {
      mask.fill(0);
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          pos[axis] = s;
          pos[uAxis] = u;
          pos[vAxis] = v;

          const tok = grid.resolvePackedToken(pos[0], pos[1], pos[2]);
          if (tok === 0) continue;

          nbr[0] = pos[0];
          nbr[1] = pos[1];
          nbr[2] = pos[2];
          nbr[axis] = s + dir;

          if (grid.resolvePackedToken(nbr[0], nbr[1], nbr[2]) === 0) {
            mask[u + v * uLen] = tok;
          }
        }
      }

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; ) {
          const tok = mask[u + v * uLen];
          if (tok === 0) {
            u += 1;
            continue;
          }

          let w = 1;
          while (u + w < uLen && mask[u + w + v * uLen] === tok) {
            w += 1;
          }

          let h = 1;
          let canExpand = true;
          while (v + h < vLen && canExpand) {
            for (let k = 0; k < w; k += 1) {
              if (mask[u + k + (v + h) * uLen] !== tok) {
                canExpand = false;
                break;
              }
            }
            if (canExpand) h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            for (let du = 0; du < w; du += 1) {
              mask[u + du + (v + dv) * uLen] = 0;
            }
          }

          const planeCoord = dir > 0 ? s + 1 : s;
          const p0 = [0, 0, 0];
          const p1 = [0, 0, 0];
          const p2 = [0, 0, 0];
          const p3 = [0, 0, 0];

          p0[axis] = planeCoord;
          p0[uAxis] = u;
          p0[vAxis] = v;

          p1[axis] = planeCoord;
          p1[uAxis] = u + w;
          p1[vAxis] = v;

          p2[axis] = planeCoord;
          p2[uAxis] = u + w;
          p2[vAxis] = v + h;

          p3[axis] = planeCoord;
          p3[uAxis] = u;
          p3[vAxis] = v + h;

          const toWorld = (pt) => {
            const wx = originX + pt[0] * vs;
            const wy = pt[1] * vs;
            const wz = originZ + pt[2] * vs;
            if (wy < minY) minY = wy;
            if (wy > maxY) maxY = wy;
            return [wx, wy, wz];
          };

          const c0 = toWorld(p0);
          const c1 = toWorld(p1);
          const c2 = toWorld(p2);
          const c3 = toWorld(p3);

          const e1x = c1[0] - c0[0];
          const e1y = c1[1] - c0[1];
          const e1z = c1[2] - c0[2];
          const e2x = c2[0] - c0[0];
          const e2y = c2[1] - c0[1];
          const e2z = c2[2] - c0[2];
          const cxN = e1y * e2z - e1z * e2y;
          const cyN = e1z * e2x - e1x * e2z;
          const czN = e1x * e2y - e1y * e2x;
          const dot = cxN * nx + cyN * ny + czN * nz;

          const orderedCorners = dot >= 0 ? [c0, c1, c2, c3] : [c0, c3, c2, c1];
          const bucketCode = tok >>> BUCKET_SHIFT;
          const rgbHex = tok & 0xffffff;
          exposedColorSet.add(rgbHex);
          const bucketIdx = bucketCode === MAT_GLOW_CRYSTAL ? 1 : 0;

          emitGreedyQuad(buckets[bucketIdx], orderedCorners, nx, ny, nz, rgbHex);
          u += w;
        }
      }
    }
  }

  const scope =
    ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && ctx.sharedMaterials && typeof ctx.sharedMaterials === 'object'
      ? ctx.sharedMaterials
      : null;

  const subMeshes = [];
  const children = [];
  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  let totalVertices = 0;
  let totalQuads = 0;
  let drawCalls = 0;

  for (let m = 0; m < 2; m += 1) {
    const b = buckets[m];
    if (b.vertCount === 0) continue;

    const matKey = UDK_SHARED_MATERIAL_KEYS[m];
    const posArray = new Float32Array(b.positions);
    const normArray = new Float32Array(b.normals);
    const colArray = new Float32Array(b.colors);
    const idxArray =
      b.vertCount > 65535 ? new Uint32Array(b.indices) : new Uint16Array(b.indices);

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${spec.id}_${matKey}_geo`,
      attributes: {
        position: { array: posArray, itemSize: 3, count: b.vertCount },
        normal: { array: normArray, itemSize: 3, count: b.vertCount },
        color: { array: colArray, itemSize: 3, count: b.vertCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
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
            posArray.byteLength +
            normArray.byteLength +
            colArray.byteLength +
            idxArray.byteLength,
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
        roughness: m === 1 ? 0.22 : 0.84,
        metalness: m === 1 ? 0.16 : 0.06,
        emissiveIntensity: m === 1 ? 0.72 : 0.0,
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
            sharedKey: `${spec.id}:${matKey}`,
          })
        );
      }
    }

    const meshChild = {
      isObject3D: true,
      isMesh: true,
      name: `${spec.id}_${matKey}`,
      layerRole: m === 1 ? 'biolume_crystal_water' : 'cavern_rock_mycelium',
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    };
    children.push(meshChild);

    subMeshes.push({
      materialKey: matKey,
      layerRole: m === 1 ? 'biolume_crystal_water' : 'cavern_rock_mycelium',
      primitiveKind: 'greedy_voxel_quads',
      quadCount: b.quadCount,
      vertexCount: b.vertCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });

    totalVertices += b.vertCount;
    totalQuads += b.quadCount;
    drawCalls += 1;
  }

  const voxelStats = {
    voxelSizeMeters: grid.voxelSize,
    rockVoxelCount: audit.rockCount,
    emissiveVoxelCount: audit.glowCrystalCount,
    solidVoxels: audit.solidCount,
    groundedVoxels: audit.groundedCount,
    floatingVoxels: audit.floatingCount,
    distinctColors: audit.distinctColors,
    exposedDistinctColors: exposedColorSet.size,
    vertexCount: totalVertices,
    quadCount: totalQuads,
    drawCalls,
    boundsMinY: Number.isFinite(minY) ? Math.round(minY * 10000) / 10000 : 0,
    boundsMaxY: Number.isFinite(maxY) ? Math.round(maxY * 10000) / 10000 : 0,
  };

  let disposed = false;
  let cancelScopeHook = null;

  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: spec.id,
    assetId: spec.id,
    category: 'biome_wonder',
    domain: 'subterranean',
    discoveryMeta: spec.discoveryMeta,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      voxelSizeMeters: grid.voxelSize,
      totalQuads,
      totalVertices,
      drawCallCount: drawCalls,
      subMeshes,
    },
    sharedMaterialKeys: [...UDK_SHARED_MATERIAL_KEYS],
    userData: {
      assetId: spec.id,
      discoveryMeta: spec.discoveryMeta,
      voxelStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;

      if (typeof cancelScopeHook === 'function') {
        const fn = cancelScopeHook;
        cancelScopeHook = null;
        fn();
      }

      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) {
          h.release();
        }
      }
      retainedHandles.length = 0;

      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') {
          geom.dispose();
        }
      }
      ownedGeometries.length = 0;

      for (const mat of ownedMaterials) {
        if (mat && typeof mat.dispose === 'function') {
          mat.dispose();
        }
      }
      ownedMaterials.length = 0;

      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
    },
  };

  if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
    cancelScopeHook = scope.onDispose(() => {
      cancelScopeHook = null;
      object3D.dispose();
    });
  }

  return Object.freeze({
    assetId: spec.id,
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
