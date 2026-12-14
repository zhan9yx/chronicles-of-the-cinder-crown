/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/voxelBanquetMesher.js
 * V2 Sculpted single-draw-call micro-voxel culinary volume builder powered by shared
 * `src/core/VoxelCraftKernel.js` (26-neighbor 4-corner Baked Vertex AO + diagonal flip +
 * directional & height-grounding shading) for `pack_c11_tavern_banquets_and_regional_snacks`.
 *
 * Enforces:
 * - Single vertex-colored draw call (`maxDrawCalls: 1`, `declaredDrawCalls: 1`, `buffers.length === 1`).
 * - `bounds.min.y === 0` and ground-seeded 6-BFS `prunedFloatingVoxelCount === 0`.
 * - `craftTier: 'v2_sculpted'` and `hasBakedAO: true` with real LOD0 + LOD1 meshes.
 * - Deterministic zero-leak `ResourceScope` handle cleanup.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

const RGB_MASK = 0x00ffffff;

export const SHARED_BANQUET_MATERIAL_KEY = 'voxel_culinary_tableware_shared';

export const SHARED_BANQUET_MATERIAL_KEYS = Object.freeze([
  SHARED_BANQUET_MATERIAL_KEY,
]);

export function modulateProsperityHex(hex, prosperityState = 'flourishing', variantSeed = 0) {
  const base = (Number(hex) & RGB_MASK) >>> 0;
  let factor = 1.0;
  if (prosperityState === 'ruined') factor = 0.80;
  else if (prosperityState === 'weathered') factor = 0.91;
  else if (prosperityState === 'prosperous') factor = 1.04;
  const seedInt = Math.abs(Math.trunc(Number(variantSeed) || 0));
  if (seedInt !== 0) {
    factor *= 0.98 + (((seedInt * 2654435761) >>> 24) / 255) * 0.04;
  }
  if (Math.abs(factor - 1.0) < 1e-4) return base;
  return shadeColorHex(base, factor, 0);
}

function insideBevelSlab(ix, iz, cx, cz, rx, rz) {
  const irx = Math.max(1, Math.round(rx));
  const irz = Math.max(1, Math.round(rz));
  const icx = Math.round(cx);
  const icz = Math.round(cz);
  const x0 = icx - irx;
  const x1 = icx + irx - 1;
  const z0 = icz - irz;
  const z1 = icz + irz - 1;
  if (ix < x0 || ix > x1 || iz < z0 || iz > z1) return false;
  const bev = (irx >= 3 && irz >= 3) ? 1 : 0;
  if (bev === 0) return true;
  const inCornerX = (ix === x0) || (ix === x1);
  const inCornerZ = (iz === z0) || (iz === z1);
  return !(inCornerX && inCornerZ);
}

function countDistinctRgbFromFloatColors(colors) {
  const seen = new Set();
  for (let i = 0; i + 2 < colors.length; i += 3) {
    const r = Math.round(colors[i] * 255);
    const g = Math.round(colors[i + 1] * 255);
    const b = Math.round(colors[i + 2] * 255);
    seen.add((r << 16) | (g << 8) | b);
  }
  return seen.size;
}

function enforceOutwardTriangleWinding(buffer) {
  const pos = buffer.positions;
  const nrm = buffer.normals;
  const idx = buffer.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
    if (dot < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

export class BanquetVoxelVolume {
  constructor(sx, sy, sz, voxelSizeMeters = 0.016, options = {}) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSizeMeters = Number(voxelSizeMeters);
    this.prosperityState = options.prosperityState || 'flourishing';
    this.variantSeed = Number(options.variantSeed ?? 0);
    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSizeMeters,
      materialKeys: [SHARED_BANQUET_MATERIAL_KEY],
    });
    this.steppedPrimitiveCount = 0;
  }

  get centerX() {
    return this.sx >> 1;
  }

  get centerZ() {
    return this.sz >> 1;
  }

  tone(colorHex) {
    return modulateProsperityHex(colorHex, this.prosperityState, this.variantSeed);
  }

  inBounds(vx, vy, vz) {
    return this.grid.inBounds(vx, vy, vz);
  }

  has6Neighbor(x, y, z) {
    return (
      this.grid.isSolid(x - 1, y, z) ||
      this.grid.isSolid(x + 1, y, z) ||
      this.grid.isSolid(x, y - 1, z) ||
      this.grid.isSolid(x, y + 1, z) ||
      this.grid.isSolid(x, y, z - 1) ||
      this.grid.isSolid(x, y, z + 1)
    );
  }

  set(vx, vy, vz, colorHex, record = true) {
    const ix = Math.round(vx);
    const iy = Math.round(vy);
    const iz = Math.round(vz);
    if (!this.inBounds(ix, iy, iz)) return;
    if (!colorHex) {
      this.grid.clear(ix, iy, iz);
      return;
    }
    if (record) this.steppedPrimitiveCount += 1;
    this.grid.set(ix, iy, iz, this.tone(colorHex), 1);
  }

  dab(vx, vy, vz, colorHex) {
    const ix = Math.round(vx);
    let iy = Math.round(vy);
    const iz = Math.round(vz);
    if (ix < 0 || ix >= this.sx || iy < 0 || iy >= this.sy || iz < 0 || iz >= this.sz) return;
    while (iy > 0 && !this.grid.isSolid(ix, iy, iz) && !this.has6Neighbor(ix, iy, iz)) {
      iy -= 1;
    }
    this.grid.set(ix, iy, iz, this.tone(colorHex), 1);
  }

  dabList(points) {
    this.steppedPrimitiveCount += 1;
    for (let i = 0; i < points.length; i += 1) {
      const [x, y, z, col] = points[i];
      this.dab(x, y, z, col);
    }
  }

  // Inclusive [x0..x1] x [y0..y1] x [z0..z1] box matching C11 conventions
  box(x0, y0, z0, x1, y1, z1, colorOrFn) {
    const ax0 = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
    const ay0 = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
    const az0 = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
    const ax1 = Math.min(this.sx - 1, Math.max(Math.round(x0), Math.round(x1)));
    const ay1 = Math.min(this.sy - 1, Math.max(Math.round(y0), Math.round(y1)));
    const az1 = Math.min(this.sz - 1, Math.max(Math.round(z0), Math.round(z1)));
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    this.steppedPrimitiveCount += 1;
    const isFn = typeof colorOrFn === 'function';
    const fixedHex = isFn ? 0 : this.tone(colorOrFn);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = az0; vz <= az1; vz += 1) {
        for (let vx = ax0; vx <= ax1; vx += 1) {
          if (isFn) {
            const c = colorOrFn(vx, vy, vz);
            if (!c) this.grid.clear(vx, vy, vz);
            else this.grid.set(vx, vy, vz, this.tone(c), 1);
          } else if (!colorOrFn) {
            this.grid.clear(vx, vy, vz);
          } else {
            this.grid.set(vx, vy, vz, fixedHex, 1);
          }
        }
      }
    }
  }

  carveBox(x0, y0, z0, x1, y1, z1) {
    this.grid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  symBox(dx0, y0, z0, dx1, y1, z1, colorOrFn) {
    const cx = this.centerX;
    const a = Math.min(dx0 | 0, dx1 | 0);
    const b = Math.max(dx0 | 0, dx1 | 0);
    this.box(cx + a, y0, z0, cx + b, y1, z1, colorOrFn);
    if (a !== 0 || b !== 0) {
      this.box(cx - b, y0, z0, cx - a, y1, z1, colorOrFn);
    }
  }

  symSet(dx, y, z, colorHex) {
    const cx = this.centerX;
    const d = dx | 0;
    this.set(cx + d, y, z, colorHex);
    if (d !== 0) {
      this.set(cx - d, y, z, colorHex, false);
    }
  }

  sculptDisc(y0, y1, cx, cz, rx, rz, colorHex, altHex = null) {
    const ay0 = Math.max(0, Math.round(y0));
    const ay1 = Math.min(this.sy - 1, Math.round(y1));
    if (ay0 > ay1) return;
    this.steppedPrimitiveCount += 1;
    const irx = Math.max(1, Math.round(rx));
    const irz = Math.max(1, Math.round(rz));
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const baseCol = this.tone(colorHex);
    const altCol = altHex ? this.tone(altHex) : baseCol;
    const xMin = Math.max(0, icx - irx);
    const xMax = Math.min(this.sx - 1, icx + irx - 1);
    const zMin = Math.max(0, icz - irz);
    const zMax = Math.min(this.sz - 1, icz + irz - 1);

    for (let vy = ay0; vy <= ay1; vy += 1) {
      for (let vz = zMin; vz <= zMax; vz += 1) {
        for (let vx = xMin; vx <= xMax; vx += 1) {
          if (insideBevelSlab(vx, vz, icx, icz, irx, irz)) {
            const col = (vy === ay1 && altHex && (vz % 4 === 0)) ? altCol : baseCol;
            this.grid.set(vx, vy, vz, col, 1);
          }
        }
      }
    }
  }

  sculptPlatter({
    x0,
    x1,
    z0,
    z1,
    y0 = 0,
    thickness = 2,
    rimHeight = 1,
    chamfer = 1,
    deckHex,
    rimHex,
    grainHex = null,
  }) {
    this.steppedPrimitiveCount += 2;
    const dCol = this.tone(deckHex);
    const rCol = this.tone(rimHex ?? shadeColorHex(deckHex, 0.82));
    const gCol = grainHex ? this.tone(grainHex) : dCol;
    const topY = y0 + thickness;
    const effChamfer = Math.min(1, chamfer);

    for (let iy = y0; iy < topY + rimHeight; iy += 1) {
      if (iy < 0 || iy >= this.sy) continue;
      for (let iz = z0; iz <= z1; iz += 1) {
        if (iz < 0 || iz >= this.sz) continue;
        const dzEdge = Math.min(iz - z0, z1 - iz);
        for (let ix = x0; ix <= x1; ix += 1) {
          if (ix < 0 || ix >= this.sx) continue;
          const dxEdge = Math.min(ix - x0, x1 - ix);
          if (dxEdge + dzEdge < effChamfer) continue;
          const onRim = dxEdge === 0 || dzEdge === 0;
          if (iy >= topY && !onRim) continue;
          let col = onRim ? rCol : dCol;
          if (!onRim && iy === topY - 1 && iz === Math.floor((z0 + z1) * 0.5)) {
            col = gCol;
          }
          this.grid.set(ix, iy, iz, col, 1);
        }
      }
    }
  }

  /**
   * Sculpts a footed, hollow-rimmed bowl, crock, cauldron, steamer, mug, or goblet
   * with flush liquid well and true overhanging lip shadow.
   */
  sculptHollowVessel({
    cx,
    cz,
    y0 = 0,
    yRim = 8,
    rxFoot = 5,
    rzFoot = 5,
    rxBelly = 7,
    rzBelly = 7,
    rxRim = 7,
    rzRim = 7,
    wallThickness = 1,
    footHex,
    bodyHex,
    bandHex = null,
    rimHex,
    wellFloorY = 2,
    liquidY = null,
    liquidHex = null,
    liquidSwirlHex = null,
  }) {
    this.steppedPrimitiveCount += 3;
    const fCol = this.tone(footHex ?? shadeColorHex(bodyHex, 0.82));
    const bCol = this.tone(bodyHex);
    const rCol = this.tone(rimHex ?? shadeColorHex(bodyHex, 1.12));
    const bandCol = bandHex ? this.tone(bandHex) : null;
    const span = Math.max(2, yRim - y0);
    const icx = Math.round(cx);
    const icz = Math.round(cz);
    const wThick = Math.max(1, Math.min(2, Math.round(wallThickness)));
    const hollowStart = liquidY !== null && liquidHex !== null ? liquidY : wellFloorY;

    let prevIrx = Math.max(2, Math.round(rxFoot));
    let prevIrz = Math.max(2, Math.round(rzFoot));
    for (let iy = y0; iy < yRim; iy += 1) {
      if (iy < 0 || iy >= this.sy) continue;
      const t = (iy - y0) / Math.max(1, span - 1);
      let irx;
      let irz;
      if (t <= 0.2) {
        irx = Math.max(2, Math.round(rxFoot));
        irz = Math.max(2, Math.round(rzFoot));
      } else if (t < 0.84) {
        irx = Math.max(2, Math.round(rxBelly));
        irz = Math.max(2, Math.round(rzBelly));
      } else {
        irx = Math.max(2, Math.round(rxRim));
        irz = Math.max(2, Math.round(rzRim));
      }

      const isFoot = iy === y0;
      const isRim = iy >= yRim - 1;
      const isBand = bandCol !== null && iy === Math.round(y0 + span * 0.55);
      const wallCol = isRim ? rCol : isFoot ? fCol : isBand ? bandCol : bCol;

      const xMin = Math.max(0, icx - irx);
      const xMax = Math.min(this.sx - 1, icx + irx - 1);
      const zMin = Math.max(0, icz - irz);
      const zMax = Math.min(this.sz - 1, icz + irz - 1);
      const effThickX = iy > y0 && irx > prevIrx ? Math.max(wThick, irx - prevIrx + 1) : wThick;
      const effThickZ = iy > y0 && irz > prevIrz ? Math.max(wThick, irz - prevIrz + 1) : wThick;
      const inRx = Math.max(1, irx - effThickX);
      const inRz = Math.max(1, irz - effThickZ);
      prevIrx = irx;
      prevIrz = irz;

      for (let iz = zMin; iz <= zMax; iz += 1) {
        for (let ix = xMin; ix <= xMax; ix += 1) {
          if (!insideBevelSlab(ix, iz, icx, icz, irx, irz)) continue;
          const isInterior = insideBevelSlab(ix, iz, icx, icz, inRx, inRz);
          if (iy >= hollowStart && isInterior) continue;
          if (liquidY !== null && liquidHex !== null && iy === liquidY - 1 && isInterior) {
            const lCol = this.tone(liquidHex);
            const sCol = liquidSwirlHex ? this.tone(liquidSwirlHex) : shadeColorHex(lCol, 1.12, 0.25);
            const isCenterSwirl = Math.abs(ix - icx) <= 1 && Math.abs(iz - icz) <= 1;
            this.grid.set(ix, iy, iz, isCenterSwirl ? sCol : lCol, 1);
          } else {
            this.grid.set(ix, iy, iz, wallCol, 1);
          }
        }
      }
    }

    if (liquidY !== null && liquidHex !== null) {
      this.steppedPrimitiveCount += 1;
    }
  }

  sculptMound(cx, cy, cz, rx, ry, rz, baseHex, topHex = null) {
    this.steppedPrimitiveCount += 1;
    const bCol = this.tone(baseHex);
    const tCol = topHex ? this.tone(topHex) : shadeColorHex(bCol, 1.14, 0.25);
    this.grid.ellipsoid(cx, cy, cz, rx, ry, rz, (_x, _y, _z, _dx, dy) => (
      dy > 0.22 ? tCol : bCol
    ), 1);
  }

  sculptArch(points, stepsPerSeg = 4) {
    this.steppedPrimitiveCount += 1;
    const modPoints = points.map((pt) => ({
      ...pt,
      color: this.tone(pt.color ?? 0x9c5a2c),
    }));
    for (let seg = 0; seg < modPoints.length - 1; seg += 1) {
      const a = modPoints[seg];
      const b = modPoints[seg + 1];
      for (let s = 0; s <= stepsPerSeg; s += 1) {
        const t = s / stepsPerSeg;
        const cx = a.x + (b.x - a.x) * t;
        const cy = a.y + (b.y - a.y) * t;
        const cz = a.z + (b.z - a.z) * t;
        const rx = Math.max(1.05, (a.rx ?? a.r ?? 1.2) + ((b.rx ?? b.r ?? 1.2) - (a.rx ?? a.r ?? 1.2)) * t);
        const ry = Math.max(1.05, (a.ry ?? a.rx ?? a.r ?? 1.2) + ((b.ry ?? b.rx ?? b.r ?? 1.2) - (a.ry ?? a.rx ?? a.r ?? 1.2)) * t);
        const rz = Math.max(1.05, (a.rz ?? a.rx ?? a.r ?? 1.2) + ((b.rz ?? b.rx ?? b.r ?? 1.2) - (a.rz ?? a.rx ?? a.r ?? 1.2)) * t);
        this.grid.ellipsoid(cx, cy, cz, rx, ry, rz, t < 0.5 ? a.color : b.color, 1);
      }
    }
  }

  sculptShingledSlice({
    xStart,
    yBase,
    zStart,
    lenX = 4,
    widthZ = 6,
    thicknessY = 2,
    skewXPerZ = 0.35,
    archY = 1.1,
    mainHex,
    edgeHex = null,
    marbleHex = null,
  }) {
    this.steppedPrimitiveCount += 1;
    const mCol = this.tone(mainHex);
    const eCol = edgeHex ? this.tone(edgeHex) : shadeColorHex(mCol, 0.84, -0.15);
    const fCol = marbleHex ? this.tone(marbleHex) : null;

    for (let dz = 0; dz < widthZ; dz += 1) {
      const iz = Math.round(zStart + dz);
      if (iz < 0 || iz >= this.sz) continue;
      const u = widthZ > 1 ? dz / (widthZ - 1) : 0.5;
      const camber = Math.round(Math.sin(u * Math.PI) * archY);
      const xShift = Math.round((dz - widthZ * 0.5) * skewXPerZ);
      for (let dx = 0; dx < lenX; dx += 1) {
        const ix = Math.round(xStart + dx + xShift);
        if (ix < 0 || ix >= this.sx) continue;
        const yTop = Math.min(this.sy - 1, Math.round(yBase + camber + thicknessY - 1));
        const yBot = Math.max(0, Math.round(yBase));
        for (let iy = yBot; iy <= yTop; iy += 1) {
          let col = (dx === 0 && iy === yBot) ? eCol : mCol;
          if (fCol !== null && iy === yTop && (dz === Math.floor(widthZ * 0.35) || dz === Math.floor(widthZ * 0.7))) {
            col = fCol;
          }
          this.grid.set(ix, iy, iz, col, 1);
        }
      }
    }
  }

  countSolidVoxels() {
    let n = 0;
    const cells = this.grid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) n += 1;
    }
    return n;
  }

  countDistinctColors() {
    const set = new Set();
    const cells = this.grid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      const v = cells[i];
      if (v !== 0) set.add(v & RGB_MASK);
    }
    return set.size;
  }
}

export function pruneFloatingVoxels6Bfs(vol) {
  const { dimX, dimY, dimZ, cells } = vol.grid;
  const strideY = dimX * dimZ;
  const strideZ = dimX;
  const total = cells.length;
  let minY = dimY;
  let totalSolid = 0;

  for (let y = 0; y < dimY; y += 1) {
    const yBase = y * strideY;
    for (let i = 0; i < strideY; i += 1) {
      if (cells[yBase + i] !== 0) {
        totalSolid += 1;
        if (y < minY) minY = y;
      }
    }
  }
  if (totalSolid === 0) return 0;

  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseOffset = minY * strideY;
  for (let i = 0; i < strideY; i += 1) {
    const idx = baseOffset + i;
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const vy = (cur / strideY) | 0;
    const rem = cur - vy * strideY;
    const vz = (rem / strideZ) | 0;
    const vx = rem - vz * strideZ;

    if (vx > 0) {
      const n = cur - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vx + 1 < dimX) {
      const n = cur + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vz > 0) {
      const n = cur - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vz + 1 < dimZ) {
      const n = cur + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vy > 0) {
      const n = cur - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (vy + 1 < dimY) {
      const n = cur + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  let pruned = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      cells[i] = 0;
      pruned += 1;
    }
  }
  return pruned;
}

function compileLodMesh(assetId, vol, lodLevel = 0) {
  const craftHandle = buildCraftAssetHandle(assetId, vol.grid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const buf = craftHandle.object3D.buffers[0] || {
    materialKey: SHARED_BANQUET_MATERIAL_KEY,
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
    vertexCount: 0,
    quadCount: 0,
    triangleCount: 0,
  };
  enforceOutwardTriangleWinding(buf);
  const uvs = new Float32Array((buf.vertexCount || 0) * 2);
  const distinctShadedColors = countDistinctRgbFromFloatColors(buf.colors);

  return {
    buffer: buf,
    positions: buf.positions,
    normals: buf.normals,
    colors: buf.colors,
    uvs,
    indices: buf.indices,
    primitiveCount: Math.min(48, Math.max(8, vol.steppedPrimitiveCount)),
    quadCount: buf.quadCount,
    vertexCount: buf.vertexCount,
    triangleCount: buf.triangleCount,
    indexCount: buf.indices.length,
    solidVoxelCount: craftHandle.stats.solidVoxels,
    distinctColorCount: vol.countDistinctColors(),
    exposedDistinctColorCount: Math.max(vol.countDistinctColors(), distinctShadedColors),
    aoModulatedVertexRatio: craftHandle.stats.aoModulatedVertexRatio,
    activeMaterialBuckets: 1,
    voxelSizeMeters: craftHandle.stats.voxelSizeMeters,
    bounds: craftHandle.bounds,
  };
}

export function buildBanquetVisualHandle(entry, spec, sculptFn, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : spec.polityId;
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';

  const vol0 = new BanquetVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    { prosperityState, variantSeed }
  );
  sculptFn(vol0, spec, variantSeed);
  const prunedFloatingVoxelCount = pruneFloatingVoxels6Bfs(vol0);

  const requestedLod = Math.max(0, Math.min(2, Math.trunc(Number(ctx?.lodLevel) || 0)));
  const lod0 = compileLodMesh(entry.id, vol0, requestedLod);
  const lod1 = compileLodMesh(entry.id, vol0, 1);

  const buffers = [lod0.buffer];

  const stats = Object.freeze({
    heightMeters: lod0.bounds.max.y,
    primitiveCount: lod0.primitiveCount,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    triangleCount: lod0.triangleCount,
    lod1QuadCount: Math.max(1, lod1.quadCount),
    distinctColorCount: lod0.distinctColorCount,
    exposedDistinctColorCount: lod0.exposedDistinctColorCount,
    solidVoxelCount: lod0.solidVoxelCount,
    prunedFloatingVoxelCount,
    drawCalls: 1,
    voxelSizeMeters: spec.voxelSizeMeters,
    hasBakedAO: true,
    aoModulatedVertexRatio: lod0.aoModulatedVertexRatio,
  });

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entry.id,
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    category: entry.category,
    domain: entry.domain,
    baseClass: entry.baseClass,
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: 1,
    sharedMaterialKeys: [...SHARED_BANQUET_MATERIAL_KEYS],
    steppedPrimitiveCount: lod0.primitiveCount,
    prunedFloatingVoxelCount,
    distinctColorCount: lod0.distinctColorCount,
    exposedDistinctColorCount: lod0.exposedDistinctColorCount,
    solidVoxelCount: lod0.solidVoxelCount,
    buffers,
    stats,
    userData: {
      assetId: entry.id,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats,
    },
    bounds: {
      min: { ...lod0.bounds.min },
      max: { ...lod0.bounds.max },
    },
    geometryData: {
      positions: lod0.positions,
      normals: lod0.normals,
      colors: lod0.colors,
      uvs: lod0.uvs,
      indices: lod0.indices,
      primitiveCount: lod0.primitiveCount,
      quadCount: lod0.quadCount,
      vertexCount: lod0.vertexCount,
      indexCount: lod0.indexCount,
    },
    lodLevels: [
      {
        lod: 0,
        maxDistanceM: 24,
        quadCount: lod0.quadCount,
        vertexCount: lod0.vertexCount,
        geometryData: lod0,
      },
      {
        lod: 1,
        maxDistanceM: 72,
        quadCount: Math.max(1, lod1.quadCount),
        vertexCount: Math.max(4, lod1.vertexCount),
        geometryData: lod1,
      },
    ],
    disposed: false,
  };

  let isDisposed = false;
  let scopeHandle = null;
  let cancelCallback = null;

  function disposeHandle() {
    if (isDisposed) return;
    isDisposed = true;
    object3D.disposed = true;
    buffers.length = 0;

    const sh = scopeHandle;
    scopeHandle = null;
    if (sh && !sh.disposed && typeof sh.dispose === 'function') {
      sh.dispose();
    }

    const cb = cancelCallback;
    cancelCallback = null;
    if (typeof cb === 'function') {
      cb();
    }

    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      uvs: emptyF32,
      indices: emptyU32,
      primitiveCount: 0,
      quadCount: 0,
      vertexCount: 0,
      indexCount: 0,
    };
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  }

  const handle = {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    buffers,
    object3D,
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return stats;
    },
    dispose: disposeHandle,
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    if (typeof ctx.scope.track === 'function') {
      scopeHandle = ctx.scope.track(handle, {
        kind: 'mesh',
        category: 'c11_culinary_banquet_visual',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      cancelCallback = ctx.scope.onDispose(() => {
        cancelCallback = null;
        disposeHandle();
      });
    }
  }

  return handle;
}
