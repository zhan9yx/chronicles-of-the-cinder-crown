/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyVoxelMesher.js
 * Lazy procedural micro-voxel volume sculptor, 6-neighborhood BFS zero-floating
 * verifier, 3D greedy box reducer, and 2D exposed-face greedy quad mesher for
 * all 12 assets of pack_c4_culture_greyharbor_shipyard_admiralty.
 */

import { ArchitecturalBuildingBase } from '../../../../registry/PolymorphicBaseClasses.js';

const FACE_DIRS = Object.freeze([
  { axis: 0, step: 1, normal: [1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: false },
  { axis: 0, step: -1, normal: [-1, 0, 0], uAxis: 2, vAxis: 1, flipWinding: true },
  { axis: 1, step: 1, normal: [0, 1, 0], uAxis: 0, vAxis: 2, flipWinding: false },
  { axis: 1, step: -1, normal: [0, -1, 0], uAxis: 0, vAxis: 2, flipWinding: true },
  { axis: 2, step: 1, normal: [0, 0, 1], uAxis: 0, vAxis: 1, flipWinding: true },
  { axis: 2, step: -1, normal: [0, 0, -1], uAxis: 0, vAxis: 1, flipWinding: false },
]);

function packCell(rgbHex, matSlot = 0) {
  const rgb = (Number(rgbHex) >>> 0) & 0xffffff;
  const mat = (Number(matSlot) >>> 0) & 0x3f;
  return ((mat + 1) << 24) | rgb;
}

function unpackRgb(cell) {
  return cell & 0xffffff;
}

function unpackMat(cell) {
  return ((cell >>> 24) & 0x3f) - 1;
}

function hexToFloatRgb(hex) {
  return [
    ((hex >>> 16) & 0xff) / 255,
    ((hex >>> 8) & 0xff) / 255,
    (hex & 0xff) / 255,
  ];
}

class MicroVoxelVolume {
  constructor(sx, sy, sz, voxelSize, originY = 0) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSize);
    this.originX = -Math.round((this.sx * this.voxelSize * 0.5) * 10000) / 10000;
    this.originY = Number(originY);
    this.originZ = -Math.round((this.sz * this.voxelSize * 0.5) * 10000) / 10000;
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = new Uint32Array(this.sx * this.sy * this.sz);
  }

  inBounds(x, y, z) {
    return x >= 0 && x < this.sx && y >= 0 && y < this.sy && z >= 0 && z < this.sz;
  }

  get(x, y, z) {
    if (!this.inBounds(x, y, z)) return 0;
    return this.data[y * this.strideY + z * this.strideZ + x];
  }

  set(x, y, z, rgbHex, matSlot = 0) {
    if (!this.inBounds(x, y, z)) return;
    const idx = y * this.strideY + z * this.strideZ + x;
    this.data[idx] = rgbHex ? packCell(rgbHex, matSlot) : 0;
  }

  box(x0, y0, z0, x1, y1, z1, rgbHex, matSlot = 0) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const val = rgbHex ? packCell(rgbHex, matSlot) : 0;
    for (let y = ay0; y <= ay1; y += 1) {
      const yOff = y * this.strideY;
      for (let z = az0; z <= az1; z += 1) {
        let idx = yOff + z * this.strideZ + ax0;
        for (let x = ax0; x <= ax1; x += 1) {
          this.data[idx] = val;
          idx += 1;
        }
      }
    }
  }
}

function pruneAndVerifySixConnected(vol) {
  const prunedCount = ArchitecturalBuildingBase.pruneUnsupportedFloatingVoxels(vol);

  const { sx, sy, sz, strideZ, strideY, data } = vol;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseLimit = sx * sz;
  for (let i = 0; i < baseLimit; i += 1) {
    if (data[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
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
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && data[n] !== 0) { visited[n] = 1; queue[tail] = n; tail += 1; }
    }
  }

  let solidVoxelCount = 0;
  let floatingVoxelCount = 0;
  let minVx = sx;
  let maxVx = -1;
  let minVy = sy;
  let maxVy = -1;
  let minVz = sz;
  let maxVz = -1;

  for (let y = 0; y < sy; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < sz; z += 1) {
      const zOff = yOff + z * strideZ;
      for (let x = 0; x < sx; x += 1) {
        const idx = zOff + x;
        if (data[idx] !== 0) {
          solidVoxelCount += 1;
          if (!visited[idx]) floatingVoxelCount += 1;
          if (x < minVx) minVx = x;
          if (x > maxVx) maxVx = x;
          if (y < minVy) minVy = y;
          if (y > maxVy) maxVy = y;
          if (z < minVz) minVz = z;
          if (z > maxVz) maxVz = z;
        }
      }
    }
  }

  if (solidVoxelCount === 0) {
    throw new Error('[admiraltyVoxelMesher] Volume contains 0 solid voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[admiraltyVoxelMesher] Volume must touch base slice vy=0, got ${minVy}`);
  }
  if (floatingVoxelCount !== 0) {
    throw new Error(`[admiraltyVoxelMesher] Found ${floatingVoxelCount} floating voxels`);
  }

  const vs = vol.voxelSize;
  return {
    prunedCount,
    solidVoxelCount,
    floatingVoxelCount,
    zeroFloatingVerified: floatingVoxelCount === 0,
    computedBounds: {
      min: {
        x: Math.round((vol.originX + minVx * vs) * 10000) / 10000,
        y: Math.round((vol.originY + minVy * vs) * 10000) / 10000,
        z: Math.round((vol.originZ + minVz * vs) * 10000) / 10000,
      },
      max: {
        x: Math.round((vol.originX + (maxVx + 1) * vs) * 10000) / 10000,
        y: Math.round((vol.originY + (maxVy + 1) * vs) * 10000) / 10000,
        z: Math.round((vol.originZ + (maxVz + 1) * vs) * 10000) / 10000,
      },
    },
  };
}

function extractGreedyBoxes(vol, materialKeys) {
  const { sx, sy, sz, strideZ, strideY, data, voxelSize, originX, originY, originZ } = vol;
  const used = new Uint8Array(sx * sy * sz);
  const boxes = [];

  for (let y = 0; y < sy; y += 1) {
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        const i0 = y * strideY + z * strideZ + x;
        if (used[i0]) continue;
        const cell = data[i0];
        if (cell === 0) continue;

        let x1 = x;
        while (x1 + 1 < sx) {
          const ni = y * strideY + z * strideZ + (x1 + 1);
          if (used[ni] || data[ni] !== cell) break;
          x1 += 1;
        }

        let z1 = z;
        growZ: while (z1 + 1 < sz) {
          for (let tx = x; tx <= x1; tx += 1) {
            const ni = y * strideY + (z1 + 1) * strideZ + tx;
            if (used[ni] || data[ni] !== cell) break growZ;
          }
          z1 += 1;
        }

        let y1 = y;
        growY: while (y1 + 1 < sy) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              const ni = (y1 + 1) * strideY + tz * strideZ + tx;
              if (used[ni] || data[ni] !== cell) break growY;
            }
          }
          y1 += 1;
        }

        for (let ty = y; ty <= y1; ty += 1) {
          for (let tz = z; tz <= z1; tz += 1) {
            for (let tx = x; tx <= x1; tx += 1) {
              used[ty * strideY + tz * strideZ + tx] = 1;
            }
          }
        }

        const matIdx = Math.max(0, Math.min(materialKeys.length - 1, unpackMat(cell)));
        boxes.push({
          materialKey: materialKeys[matIdx],
          colorHex: unpackRgb(cell),
          min: {
            x: Math.round((originX + x * voxelSize) * 10000) / 10000,
            y: Math.round((originY + y * voxelSize) * 10000) / 10000,
            z: Math.round((originZ + z * voxelSize) * 10000) / 10000,
          },
          max: {
            x: Math.round((originX + (x1 + 1) * voxelSize) * 10000) / 10000,
            y: Math.round((originY + (y1 + 1) * voxelSize) * 10000) / 10000,
            z: Math.round((originZ + (z1 + 1) * voxelSize) * 10000) / 10000,
          },
        });
      }
    }
  }
  return boxes;
}

function extractGreedyQuads(vol, materialKeys) {
  const dims = [vol.sx, vol.sy, vol.sz];
  const origins = [vol.originX, vol.originY, vol.originZ];
  const vs = vol.voxelSize;

  const accum = materialKeys.map((key) => ({
    materialKey: key,
    positions: [],
    normals: [],
    colors: [],
    indices: [],
    quadCount: 0,
  }));

  const pos = [0, 0, 0];
  const nbr = [0, 0, 0];

  for (const dir of FACE_DIRS) {
    const { axis, step, normal, uAxis, vAxis, flipWinding } = dir;
    const depth = dims[axis];
    const uLen = dims[uAxis];
    const vLen = dims[vAxis];
    const mask = new Uint32Array(uLen * vLen);

    for (let d = 0; d < depth; d += 1) {
      mask.fill(0);
      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          pos[axis] = d;
          pos[uAxis] = u;
          pos[vAxis] = v;
          const cell = vol.get(pos[0], pos[1], pos[2]);
          if (cell === 0) continue;
          nbr[0] = pos[0];
          nbr[1] = pos[1];
          nbr[2] = pos[2];
          nbr[axis] = d + step;
          if (vol.get(nbr[0], nbr[1], nbr[2]) === 0) {
            mask[v * uLen + u] = cell;
          }
        }
      }

      for (let v = 0; v < vLen; v += 1) {
        for (let u = 0; u < uLen; u += 1) {
          const cell = mask[v * uLen + u];
          if (cell === 0) continue;

          let w = 1;
          while (u + w < uLen && mask[v * uLen + (u + w)] === cell) w += 1;

          let h = 1;
          growH: while (v + h < vLen) {
            for (let k = 0; k < w; k += 1) {
              if (mask[(v + h) * uLen + (u + k)] !== cell) break growH;
            }
            h += 1;
          }

          for (let dv = 0; dv < h; dv += 1) {
            for (let du = 0; du < w; du += 1) {
              mask[(v + dv) * uLen + (u + du)] = 0;
            }
          }

          const matIdx = Math.max(0, Math.min(materialKeys.length - 1, unpackMat(cell)));
          const batch = accum[matIdx];
          const rgb = hexToFloatRgb(unpackRgb(cell));
          const plane = origins[axis] + (step > 0 ? d + 1 : d) * vs;
          const u0 = origins[uAxis] + u * vs;
          const u1 = origins[uAxis] + (u + w) * vs;
          const v0 = origins[vAxis] + v * vs;
          const v1 = origins[vAxis] + (v + h) * vs;

          const corners = [
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
            [0, 0, 0],
          ];
          corners[0][axis] = plane; corners[0][uAxis] = u0; corners[0][vAxis] = v0;
          corners[1][axis] = plane; corners[1][uAxis] = u1; corners[1][vAxis] = v0;
          corners[2][axis] = plane; corners[2][uAxis] = u1; corners[2][vAxis] = v1;
          corners[3][axis] = plane; corners[3][uAxis] = u0; corners[3][vAxis] = v1;

          const baseV = batch.positions.length / 3;
          for (let c = 0; c < 4; c += 1) {
            batch.positions.push(corners[c][0], corners[c][1], corners[c][2]);
            batch.normals.push(normal[0], normal[1], normal[2]);
            batch.colors.push(rgb[0], rgb[1], rgb[2]);
          }
          if (flipWinding) {
            batch.indices.push(baseV, baseV + 2, baseV + 1, baseV, baseV + 3, baseV + 2);
          } else {
            batch.indices.push(baseV, baseV + 1, baseV + 2, baseV, baseV + 2, baseV + 3);
          }
          batch.quadCount += 1;
        }
      }
    }
  }

  const batches = [];
  let totalVertices = 0;
  let totalQuads = 0;
  for (const b of accum) {
    if (b.quadCount === 0) continue;
    const vc = b.positions.length / 3;
    totalVertices += vc;
    totalQuads += b.quadCount;
    batches.push({
      materialKey: b.materialKey,
      quadCount: b.quadCount,
      vertexCount: vc,
      positions: new Float32Array(b.positions),
      normals: new Float32Array(b.normals),
      colors: new Float32Array(b.colors),
      indices: new Uint32Array(b.indices),
    });
  }

  return {
    batches,
    totalVertices,
    totalQuads,
    drawCallCount: batches.length,
  };
}

function stampSteppedOctagonPrism(vol, cx, cz, halfSpan, chamfer, y0, y1, rgbHex, matSlot) {
  vol.box(cx - halfSpan + chamfer, y0, cz - halfSpan, cx + halfSpan - chamfer, y1, cz + halfSpan, rgbHex, matSlot);
  vol.box(cx - halfSpan, y0, cz - halfSpan + chamfer, cx + halfSpan, y1, cz + halfSpan - chamfer, rgbHex, matSlot);
  const diag = Math.max(1, Math.floor(chamfer * 0.5));
  vol.box(cx - halfSpan + diag, y0, cz - halfSpan + diag, cx + halfSpan - diag, y1, cz + halfSpan - diag, rgbHex, matSlot);
}

function sculptAdmiraltyAsset(sculptKind, ctx = {}) {
  const prosperity = ctx.prosperityState || 'flourishing';

  switch (sculptKind) {
    case 'drydock_gantry_ropewalk_shed': {
      // T-junction drydock teak gantry crane & ropewalk shed with -2.8m foundation skirt (14 * 0.20 = 2.80m)
      const vs = 0.2;
      const skirtVox = 14;
      const vol = new MicroVoxelVolume(50, 56, 48, vs, -2.8);
      const QUAY_STONE = 0x6c706b;
      const CORAL_WALL = 0xe3dcd0;
      const TEAK = 0x5e3b24;
      const TEAK_DARK = 0x452a19;
      const SLATE = 0x3b5861;
      const BRASS_GLOW = 0xf5b54c;

      // 1. -2.8m T-junction drydock masonry quay skirt & floor deck (vy=0..14)
      vol.box(5, 0, 20, 44, skirtVox, 37, QUAY_STONE, 0);
      vol.box(17, 0, 4, 32, skirtVox, 21, QUAY_STONE, 0);
      vol.box(7, 0, 37, 42, skirtVox, 44, QUAY_STONE, 0);

      // 2. Transverse front rigging & sailmaking hall (x=6..43, z=21..36, vy=15..36)
      const wy0 = skirtVox + 1;
      const wy1 = skirtVox + 22;
      vol.box(6, wy0, 21, 43, wy1, 36, CORAL_WALL, 0);
      vol.box(8, wy0, 23, 41, wy1, 34, 0);
      vol.box(8, skirtVox + 12, 23, 41, skirtVox + 12, 34, TEAK, 1);

      // 3. Intersecting rear T-stem ropewalk gallery (x=18..31, z=5..22, vy=15..38)
      const stemTop = skirtVox + 24;
      vol.box(18, wy0, 5, 31, stemTop, 22, CORAL_WALL, 0);
      vol.box(20, wy0, 7, 29, stemTop, 23, 0);

      // 4. Carve 1.6m wide (8 voxels) clear shipwright bay portal on +Z (x=21..28)
      vol.box(21, wy0, 34, 28, wy0 + 12, 37, 0);
      vol.box(20, wy0 + 13, 35, 29, wy0 + 13, 37, TEAK_DARK, 1);

      // 5. Overhead teak drydock gantry crane spanning front slipway apron (z=38..43)
      for (const gx of [9, 40]) {
        vol.box(gx, wy0, 38, gx + 2, wy1 + 4, 42, TEAK_DARK, 1);
      }
      vol.box(8, wy1 + 3, 39, 43, wy1 + 5, 41, TEAK, 1);
      // Central winch trolley & brass hoist block suspended from gantry crossbeam
      vol.box(23, wy1 + 1, 39, 26, wy1 + 6, 41, TEAK_DARK, 1);
      vol.box(24, wy1 - 6, 40, 25, wy1, 40, BRASS_GLOW, 3);

      // 6. Warm shipwright windows & stepped sea-slate T-junction roofs
      const glow = prosperity === 'ruined' ? TEAK_DARK : BRASS_GLOW;
      const glowMat = prosperity === 'ruined' ? 1 : 3;
      vol.box(11, wy0 + 5, 35, 15, wy0 + 9, 36, glow, glowMat);
      vol.box(34, wy0 + 5, 35, 38, wy0 + 9, 36, glow, glowMat);
      vol.box(19, wy0 + 6, 5, 30, wy0 + 10, 6, glow, glowMat);

      for (let i = 0; i < 6; i += 1) {
        vol.box(5, wy1 + 1 + i, 20 + i, 44, wy1 + 1 + i, 37 - i, SLATE, 2);
      }
      for (let i = 0; i < 5; i += 1) {
        vol.box(17 + i, stemTop + 1 + i, 4, 32 - i, stemTop + 1 + i, 22, SLATE, 2);
      }
      return vol;
    }

    case 'maritime_prize_auction_rotunda': {
      // Stepped octagonal coral-stone double-eave maritime prize auction rotunda (-2.6m skirt, ZERO smooth shapes!)
      const vs = 0.2;
      const skirtVox = 13; // 13 * 0.20 = 2.60m -> originY = -2.6m
      const vol = new MicroVoxelVolume(46, 56, 46, vs, -2.6);
      const cx = 22;
      const cz = 22;
      const SEAWALL = 0x737873;
      const CORAL = 0xebe4d5;
      const CORAL_TRIM = 0xcfc6b4;
      const TEAK = 0x5e3c25;
      const SLATE = 0x395761;
      const GOLD_GLOW = 0xf7bd4f;

      // 1. -2.6m stepped octagonal coral-ashlar plinth skirt & floor slab (vy=0..13)
      stampSteppedOctagonPrism(vol, cx, cz, 17, 6, 0, skirtVox - 1, SEAWALL, 0);
      stampSteppedOctagonPrism(vol, cx, cz, 17, 6, skirtVox, skirtVox, CORAL_TRIM, 0);

      // 2. Stepped octagonal ground & gallery rotunda walls (vy=14..35) hollowed inside
      const wy0 = skirtVox + 1;
      const lowerEaveVy = skirtVox + 13;
      const upperWallTop = skirtVox + 23;
      stampSteppedOctagonPrism(vol, cx, cz, 16, 6, wy0, upperWallTop, CORAL, 0);
      stampSteppedOctagonPrism(vol, cx, cz, 14, 5, wy0, upperWallTop, 0, 0);

      // Interior central auctioneer rostrum dais anchored to rotunda floor
      vol.box(cx - 3, wy0, cz - 3, cx + 3, wy0 + 2, cz + 3, TEAK, 1);

      // 3. Carve 1.6m wide (8 voxels) south portal opening (x=cx-4..cx+3, z=cz+13..cz+17)
      vol.box(cx - 4, wy0, cz + 13, cx + 3, wy0 + 12, cz + 18, 0);
      vol.box(cx - 5, wy0 + 13, cz + 15, cx + 4, wy0 + 13, cz + 17, TEAK, 1);

      // 4. Lower overhanging stepped octagonal sea-slate eave skirt
      stampSteppedOctagonPrism(vol, cx, cz, 18, 6, lowerEaveVy, lowerEaveVy + 1, SLATE, 2);
      stampSteppedOctagonPrism(vol, cx, cz, 14, 5, lowerEaveVy, lowerEaveVy + 1, 0, 0);

      // 5. Warm glowing clerestory windows on cardinal facets
      const glow = prosperity === 'ruined' ? TEAK : GOLD_GLOW;
      const glowMat = prosperity === 'ruined' ? 1 : 3;
      vol.box(cx - 3, lowerEaveVy + 4, cz - 16, cx + 3, lowerEaveVy + 7, cz - 15, glow, glowMat);
      vol.box(cx - 16, lowerEaveVy + 4, cz - 3, cx - 15, lowerEaveVy + 7, cz + 3, glow, glowMat);
      vol.box(cx + 15, lowerEaveVy + 4, cz - 3, cx + 16, lowerEaveVy + 7, cz + 3, glow, glowMat);

      // 6. Upper stepped octagonal dome-roof courses + brass lantern cupola & compass finial
      for (let i = 0; i < 6; i += 1) {
        const span = 17 - i * 2;
        const cham = Math.max(2, 6 - i);
        stampSteppedOctagonPrism(vol, cx, cz, span, cham, upperWallTop + 1 + i, upperWallTop + 1 + i, SLATE, 2);
      }
      const cupBase = upperWallTop + 7;
      stampSteppedOctagonPrism(vol, cx, cz, 5, 2, cupBase, cupBase + 4, CORAL_TRIM, 0);
      vol.box(cx - 2, cupBase + 1, cz - 5, cx + 2, cupBase + 3, cz + 5, glow, glowMat);
      stampSteppedOctagonPrism(vol, cx, cz, 6, 2, cupBase + 5, cupBase + 6, SLATE, 2);
      vol.box(cx - 1, cupBase + 7, cz - 1, cx + 1, cupBase + 11, cz + 1, GOLD_GLOW, 3);
      return vol;
    }

    case 'auctioneer_gavel_rostrum_podium': {
      // 2x1 (1.36m x 0.80m x 1.24m) mahogany & brass-anchor auctioneer rostrum podium (vs=0.04m, 34x31x20)
      const vol = new MicroVoxelVolume(34, 31, 20, 0.04, 0);
      const MAHOGANY = 0x5e2e20;
      const MAHOGANY_DARK = 0x401e14;
      const BRASS = 0xd9a643;
      const LEDGER = 0xe8d9b7;

      // Two-stepped wide mahogany podium dais at y=0
      vol.box(2, 0, 2, 31, 2, 17, MAHOGANY_DARK, 0);
      vol.box(4, 3, 3, 29, 5, 16, MAHOGANY, 0);
      // Central rostrum cabinet & inlaid brass anchor crest on front (+Z)
      vol.box(7, 6, 6, 26, 25, 15, MAHOGANY, 0);
      vol.box(15, 11, 15, 18, 21, 16, BRASS, 1);
      vol.box(12, 12, 15, 21, 14, 16, BRASS, 1);
      // Slanted lectern top, prize ledger, brass sounding block & wooden gavel
      vol.box(6, 26, 5, 27, 27, 16, MAHOGANY_DARK, 0);
      vol.box(6, 28, 13, 27, 29, 16, BRASS, 1);
      vol.box(9, 28, 7, 18, 28, 12, LEDGER, 0);
      vol.box(21, 28, 8, 24, 28, 11, BRASS, 1);
      vol.box(22, 29, 6, 23, 30, 10, MAHOGANY_DARK, 0);
      return vol;
    }

    case 'oak_rum_cask_cradle_rack': {
      // 2x1 (1.36m x 0.80m x 1.32m) iron-hooped oak aged rum double-tier cask cradle (vs=0.04m, 34x33x20)
      const vol = new MicroVoxelVolume(34, 33, 20, 0.04, 0);
      const OAK_FRAME = 0x4d3320;
      const CASK_OAK = 0x784f30;
      const IRON_HOOP = 0x33373d;
      const BRASS_TAP = 0xd9a643;

      // Mortised oak chock skids & vertical cradle uprights at y=0
      vol.box(2, 0, 3, 31, 3, 5, OAK_FRAME, 0);
      vol.box(2, 0, 14, 31, 3, 16, OAK_FRAME, 0);
      vol.box(3, 4, 3, 5, 20, 16, OAK_FRAME, 0);
      vol.box(28, 4, 3, 30, 20, 16, OAK_FRAME, 0);
      vol.box(16, 4, 3, 17, 20, 16, OAK_FRAME, 0);

      // Lower tier twin horizontal stepped-octagonal oak rum casks (left x=6..15, right x=18..27)
      for (const x0 of [6, 18]) {
        vol.box(x0 + 1, 4, 3, x0 + 8, 15, 16, CASK_OAK, 0);
        vol.box(x0, 6, 3, x0 + 9, 13, 16, CASK_OAK, 0);
        vol.box(x0, 6, 5, x0 + 9, 13, 6, IRON_HOOP, 1);
        vol.box(x0, 6, 13, x0 + 9, 13, 14, IRON_HOOP, 1);
        vol.box(x0 + 4, 8, 17, x0 + 5, 10, 18, BRASS_TAP, 1);
      }

      // Upper cross-cradle beams & top reserve rum hogshead cask
      vol.box(4, 18, 4, 29, 20, 15, OAK_FRAME, 0);
      vol.box(11, 21, 3, 22, 32, 16, CASK_OAK, 0);
      vol.box(10, 23, 3, 23, 30, 16, CASK_OAK, 0);
      vol.box(10, 23, 5, 23, 30, 6, IRON_HOOP, 1);
      vol.box(10, 23, 13, 23, 30, 14, IRON_HOOP, 1);
      vol.box(16, 25, 17, 17, 27, 18, BRASS_TAP, 1);
      return vol;
    }

    case 'plumed_cocked_bicorne_hat': {
      // Merchant Captain gold-edged white-plumed cocked bicorne hat on teak block (vs=0.02m, 24x22x16)
      const vol = new MicroVoxelVolume(24, 22, 16, 0.02, 0);
      const TEAK = 0x5c3a23;
      const NAVY_FELT = 0x1b2f45;
      const GOLD_TRIM = 0xe0b148;
      const WHITE_PLUME = 0xf2efe9;

      // Teak hat-block stand at y=0
      vol.box(8, 0, 5, 15, 1, 10, TEAK, 0);
      vol.box(11, 2, 7, 12, 8, 8, TEAK, 0);
      // Bicorne crown & wide transverse upturned cocked brims
      vol.box(7, 8, 5, 16, 14, 10, NAVY_FELT, 0);
      vol.box(2, 9, 4, 21, 15, 5, NAVY_FELT, 0);
      vol.box(2, 9, 10, 21, 15, 11, NAVY_FELT, 0);
      // Gold bullion brim edging & front brass admiralty cockade
      vol.box(2, 15, 4, 21, 16, 5, GOLD_TRIM, 1);
      vol.box(2, 15, 10, 21, 16, 11, GOLD_TRIM, 1);
      vol.box(11, 11, 11, 13, 15, 12, GOLD_TRIM, 1);
      // Sweeping stepped white sea-heron plume arching across crown
      vol.box(9, 15, 7, 15, 18, 9, WHITE_PLUME, 0);
      vol.box(13, 17, 7, 19, 20, 9, WHITE_PLUME, 0);
      return vol;
    }

    case 'tarred_canvas_deck_turnboots': {
      // Pair of whale-oil tarred canvas & leather fold-cuff deck boots on teak tray (vs=0.02m, 22x26x18)
      const vol = new MicroVoxelVolume(22, 26, 18, 0.02, 0);
      const TEAK_TRAY = 0x5e3c24;
      const SOLE_TAR = 0x242629;
      const OILED_BOOT = 0x3d2c22;
      const BUFF_CANVAS = 0xd6c5a3;
      const BRASS_BUCKLE = 0xd4a242;

      // Teak deck tray mat at y=0 connecting both boots cleanly
      vol.box(2, 0, 2, 19, 1, 15, TEAK_TRAY, 0);
      for (const bx of [4, 13]) {
        // Non-slip lugged sole & toe box extending forward (+Z)
        vol.box(bx, 2, 4, bx + 4, 3, 14, SOLE_TAR, 0);
        vol.box(bx, 4, 4, bx + 4, 7, 13, OILED_BOOT, 0);
        // Tall boot shaft, brass ankle buckle strap & wide folded-down buff-canvas knee cuff
        vol.box(bx, 8, 4, bx + 4, 19, 9, OILED_BOOT, 0);
        vol.box(bx - 1, 8, 6, bx + 5, 9, 8, BRASS_BUCKLE, 1);
        vol.box(bx - 1, 19, 3, bx + 5, 24, 10, BUFF_CANVAS, 0);
        vol.box(bx, 20, 4, bx + 4, 24, 9, OILED_BOOT, 0);
      }
      return vol;
    }

    case 'brass_basket_naval_cutlass': {
      // Filigree brass-basket naval boarding cutlass (vs=0.02m, 13x44x7)
      const vol = new MicroVoxelVolume(13, 44, 7, 0.02, 0);
      const mx = 6;
      const mz = 3;
      const BRASS = 0xd9a643;
      const RAYSKIN = 0x2c3842;
      const STEEL_LIGHT = 0xdbe3eb;
      const STEEL_DARK = 0x677582;

      vol.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, BRASS, 1);
      vol.box(mx, 3, mz, mx, 9, mz, RAYSKIN, 0);
      // Sculpted brass shell-basket knuckle guard
      vol.box(mx + 1, 1, mz - 1, mx + 3, 3, mz + 1, BRASS, 1);
      vol.box(mx + 3, 3, mz - 2, mx + 3, 10, mz + 2, BRASS, 1);
      vol.box(mx - 2, 10, mz - 2, mx + 3, 11, mz + 2, BRASS, 1);
      // Curved single-edged steel sabre blade with etched fuller
      vol.box(mx - 1, 12, mz, mx + 1, 27, mz, STEEL_LIGHT, 1);
      vol.box(mx - 1, 13, mz, mx - 1, 27, mz, STEEL_DARK, 1);
      vol.box(mx - 2, 28, mz, mx + 1, 37, mz, STEEL_LIGHT, 1);
      vol.box(mx - 3, 38, mz, mx, 41, mz, STEEL_LIGHT, 1);
      vol.box(mx - 3, 42, mz, mx - 2, 43, mz, STEEL_LIGHT, 1);
      return vol;
    }

    case 'hexagonal_sea_shanty_concertina': {
      // Stepped octagonal/hexagonal mahogany sea-shanty concertina (vs=0.02m, 22x18x16)
      const vol = new MicroVoxelVolume(22, 18, 16, 0.02, 0);
      const mz = 8;
      const MAHOGANY = 0x6e3124;
      const BRASS_GRILLE = 0xd6a442;
      const TEAL_BELLOWS = 0x29525c;
      const CREAM_FOLD = 0xe6dec8;

      for (const xs of [2, 16]) {
        vol.box(xs, 0, mz - 3, xs + 3, 2, mz + 3, MAHOGANY, 0);
        vol.box(xs, 3, mz - 5, xs + 3, 14, mz + 5, MAHOGANY, 0);
        vol.box(xs, 15, mz - 3, xs + 3, 17, mz + 3, MAHOGANY, 0);
      }
      vol.box(1, 5, mz - 3, 1, 12, mz + 3, BRASS_GRILLE, 1);
      vol.box(20, 5, mz - 3, 20, 12, mz + 3, BRASS_GRILLE, 1);
      vol.box(0, 7, mz - 2, 0, 10, mz + 2, MAHOGANY, 0);
      vol.box(21, 7, mz - 2, 21, 10, mz + 2, MAHOGANY, 0);
      for (let bx = 6; bx <= 15; bx += 2) {
        vol.box(bx, 2, mz - 4, bx, 15, mz + 4, CREAM_FOLD, 0);
      }
      vol.box(6, 3, mz - 3, 15, 14, mz + 3, TEAL_BELLOWS, 0);
      return vol;
    }

    case 'saffron_lobster_seafood_bisque': {
      // Single-drawcall white porcelain two-handled soup tureen with saffron lobster bisque (vs=0.015m, 24x18x22)
      const vol = new MicroVoxelVolume(24, 18, 22, 0.015, 0);
      const PORCELAIN = 0xf2f0eb;
      const COBALT_RIM = 0x355c8a;
      const SAFFRON_SOUP = 0xe38c2b;
      const LOBSTER_RED = 0xc93429;

      // All matSlot=0 -> 1 draw call!
      vol.box(4, 0, 4, 19, 1, 17, COBALT_RIM, 0);
      vol.box(6, 2, 6, 17, 4, 15, PORCELAIN, 0);
      vol.box(5, 5, 5, 18, 11, 16, PORCELAIN, 0);
      vol.box(3, 8, 9, 4, 10, 12, COBALT_RIM, 0);
      vol.box(19, 8, 9, 20, 10, 12, COBALT_RIM, 0);
      // Golden saffron lobster bisque broth, scarlet lobster tail & porcelain ladle
      vol.box(6, 11, 6, 17, 11, 15, SAFFRON_SOUP, 0);
      vol.box(9, 12, 8, 14, 14, 12, LOBSTER_RED, 0);
      vol.box(11, 14, 11, 13, 16, 14, LOBSTER_RED, 0);
      vol.box(15, 12, 12, 19, 15, 13, PORCELAIN, 0);
      return vol;
    }

    case 'sea_salt_lemon_oyster_ice_platter': {
      // Single-drawcall pewter crushed-ice platter with fresh oysters & lemon (vs=0.015m, 26x14x26)
      const vol = new MicroVoxelVolume(26, 14, 26, 0.015, 0);
      const PEWTER_DARK = 0x5c646e;
      const PEWTER = 0x8f99a3;
      const CRUSHED_ICE = 0xdcf0f7;
      const OYSTER_SHELL = 0x73706a;
      const OYSTER_MEAT = 0xf0ead8;
      const LEMON = 0xf2cc38;

      // All matSlot=0 -> 1 draw call!
      vol.box(8, 0, 8, 17, 2, 17, PEWTER_DARK, 0);
      vol.box(3, 3, 3, 22, 4, 22, PEWTER, 0);
      vol.box(5, 5, 5, 20, 6, 20, CRUSHED_ICE, 0);
      // 4 half-shell fresh oysters arranged around central lemon garnish
      for (const [ox, oz] of [[6, 7], [15, 7], [6, 15], [15, 15]]) {
        vol.box(ox, 7, oz, ox + 4, 8, oz + 3, OYSTER_SHELL, 0);
        vol.box(ox + 1, 8, oz + 1, ox + 3, 8, oz + 2, OYSTER_MEAT, 0);
      }
      vol.box(11, 7, 11, 14, 10, 14, LEMON, 0);
      return vol;
    }

    case 'gilded_merchant_brigantine': {
      // Twin-mast gilded sea-lion armed merchant brigantine (draftDepthM=2.30m -> 10 * 0.23m = 2.30m exact!)
      const vs = 0.23;
      const draftVox = 10;
      const vol = new MicroVoxelVolume(24, 62, 72, vs, -2.3);
      const COPPER_BOTTOM = 0x7a4430;
      const TEAK_HULL = 0x593822;
      const DECK_OAK = 0x8c6642;
      const CORAL_STRAKE = 0xebe3d3;
      const SAIL_CREAM = 0xf2ebd9;
      const GILDED_GOLD = 0xf5b942;

      // 1. Deep keel & rudder resting on vy=0 (local y = -2.30m)
      vol.box(11, 0, 8, 12, draftVox - 1, 58, COPPER_BOTTOM, 1);
      vol.box(11, 0, 5, 12, draftVox + 3, 8, TEAK_HULL, 1);

      // 2. Stepped copper-clad underbody (vy=3..9) & armed teak merchant hull (vy=10..15)
      vol.box(7, 3, 10, 16, draftVox - 1, 54, COPPER_BOTTOM, 1);
      vol.box(5, draftVox, 8, 18, draftVox + 4, 54, TEAK_HULL, 1);
      vol.box(7, draftVox, 54, 16, draftVox + 5, 61, TEAK_HULL, 1);
      vol.box(6, draftVox + 4, 9, 17, draftVox + 4, 54, DECK_OAK, 1);
      vol.box(5, draftVox + 5, 8, 5, draftVox + 6, 54, CORAL_STRAKE, 0);
      vol.box(18, draftVox + 5, 8, 18, draftVox + 6, 54, CORAL_STRAKE, 0);

      // 3. Gilded roaring sea-lion figurehead & angled bowsprit (+Z)
      vol.box(10, draftVox + 3, 61, 13, draftVox + 6, 65, GILDED_GOLD, 3);
      vol.box(11, draftVox + 6, 59, 12, draftVox + 7, 70, TEAK_HULL, 1);

      // 4. Raised aft quarterdeck, shipwheel helm & twin gilded stern lanterns
      vol.box(6, draftVox + 5, 7, 17, draftVox + 9, 20, TEAK_HULL, 1);
      vol.box(6, draftVox + 9, 7, 17, draftVox + 9, 20, DECK_OAK, 1);
      vol.box(10, draftVox + 10, 17, 13, draftVox + 13, 18, TEAK_HULL, 1);
      vol.box(7, draftVox + 10, 6, 9, draftVox + 12, 7, GILDED_GOLD, 3);
      vol.box(14, draftVox + 10, 6, 16, draftVox + 12, 7, GILDED_GOLD, 3);

      // 5. Twin brigantine masts: foremast (z=45, square-rigged yards) & mainmast (z=26, gaff + square topsail)
      vol.box(11, draftVox + 5, 45, 12, 55, 46, TEAK_HULL, 1);
      vol.box(4, 29, 45, 19, 30, 45, TEAK_HULL, 1);
      vol.box(5, 30, 46, 18, 41, 46, SAIL_CREAM, 2);
      vol.box(6, 43, 45, 17, 44, 45, TEAK_HULL, 1);
      vol.box(7, 44, 46, 16, 53, 46, SAIL_CREAM, 2);

      vol.box(11, draftVox + 5, 26, 12, 59, 27, TEAK_HULL, 1);
      vol.box(11, 27, 12, 12, 28, 26, TEAK_HULL, 1);
      vol.box(11, 28, 13, 11, 43, 25, SAIL_CREAM, 2);
      vol.box(6, 45, 26, 17, 46, 26, TEAK_HULL, 1);
      vol.box(7, 46, 27, 16, 56, 27, SAIL_CREAM, 2);
      return vol;
    }

    case 'harbor_scarlet_macaw':
    default: {
      // Plain-named Scarlet Macaw ('红羽金刚鹦鹉') perched on teak deck block (vs=0.02m, 16x26x22)
      const vol = new MicroVoxelVolume(16, 26, 22, 0.02, 0);
      const TEAK_PERCH = 0x5e3c24;
      const TALON_DARK = 0x26292e;
      const SCARLET = 0xd92b27;
      const GOLD_WING = 0xf2c138;
      const COBALT_BLUE = 0x295eb8;
      const IVORY_BEAK = 0xf0ead8;

      // Teak perch block & cross-bar at y=0
      vol.box(5, 0, 8, 10, 1, 14, TEAK_PERCH, 0);
      vol.box(7, 2, 10, 8, 6, 12, TEAK_PERCH, 0);
      vol.box(4, 6, 10, 11, 7, 12, TEAK_PERCH, 0);

      // Gripping talons & scarlet avian body + breast
      vol.box(6, 8, 10, 9, 8, 12, TALON_DARK, 1);
      vol.box(5, 9, 8, 10, 17, 14, SCARLET, 0);

      // Tri-color folded wing plumage (scarlet shoulder, golden band, cobalt primaries)
      vol.box(4, 13, 7, 4, 16, 13, SCARLET, 0);
      vol.box(11, 13, 7, 11, 16, 13, SCARLET, 0);
      vol.box(4, 11, 6, 4, 12, 12, GOLD_WING, 0);
      vol.box(11, 11, 6, 11, 12, 12, GOLD_WING, 0);
      vol.box(4, 9, 4, 4, 10, 10, COBALT_BLUE, 0);
      vol.box(11, 9, 4, 11, 10, 10, COBALT_BLUE, 0);

      // Long stepped scarlet-and-blue tail feathers angling rear-downward (-Z)
      vol.box(6, 7, 4, 9, 10, 8, SCARLET, 0);
      vol.box(7, 4, 1, 8, 7, 5, COBALT_BLUE, 0);

      // Scarlet head, ivory facial cheek patches, dark eyes & hooked ivory-black macaw beak (+Z)
      vol.box(6, 18, 10, 9, 23, 15, SCARLET, 0);
      vol.box(5, 19, 12, 5, 21, 14, IVORY_BEAK, 1);
      vol.box(10, 19, 12, 10, 21, 14, IVORY_BEAK, 1);
      vol.set(5, 21, 13, TALON_DARK, 1);
      vol.set(10, 21, 13, TALON_DARK, 1);
      vol.box(7, 19, 16, 8, 22, 18, IVORY_BEAK, 1);
      vol.box(7, 18, 17, 8, 19, 18, TALON_DARK, 1);
      return vol;
    }
  }
}

export function buildAdmiraltyVisual(spec, ctx = {}) {
  const vol = sculptAdmiraltyAsset(spec.sculptKind, ctx);
  const verify = pruneAndVerifySixConnected(vol);
  const boxes = extractGreedyBoxes(vol, spec.budget.sharedMaterialKeys);
  const quads = extractGreedyQuads(vol, spec.budget.sharedMaterialKeys);

  let disposed = false;

  const object3D = {
    isObject3D: true,
    name: spec.id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    children: quads.batches.map((batch, idx) => ({
      isObject3D: true,
      isMesh: true,
      name: `${spec.id}_batch_${idx}_${batch.materialKey}`,
      materialKey: batch.materialKey,
      geometry: {
        isBufferGeometry: true,
        attributes: {
          position: { array: batch.positions, itemSize: 3, count: batch.vertexCount },
          normal: { array: batch.normals, itemSize: 3, count: batch.vertexCount },
          color: { array: batch.colors, itemSize: 3, count: batch.vertexCount },
        },
        index: { array: batch.indices, itemSize: 1, count: batch.indices.length },
      },
    })),
    userData: {
      assetId: spec.id,
      category: spec.category,
      polityId: 'kingdom_greyharbor_south',
      voxelSizeMeters: vol.voxelSize,
      solidVoxelCount: verify.solidVoxelCount,
      prunedFloatingVoxels: verify.prunedCount,
      floatingVoxelCount: verify.floatingVoxelCount,
      zeroFloatingVoxelsVerified: verify.zeroFloatingVerified,
      computedBounds: verify.computedBounds,
      primitiveCount: boxes.length,
      quadCount: quads.totalQuads,
      vertexCount: quads.totalVertices,
      drawCallCount: quads.drawCallCount,
      steppedMicroVoxelBoxes: boxes,
    },
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const child of object3D.children) {
      child.geometry.attributes.position.array = null;
      child.geometry.attributes.normal.array = null;
      child.geometry.attributes.color.array = null;
      child.geometry.index.array = null;
    }
    object3D.children.length = 0;
  }

  if (ctx && ctx.scope) {
    if (typeof ctx.scope.trackDisposable === 'function') {
      ctx.scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof ctx.scope.onDispose === 'function') {
      ctx.scope.onDispose(dispose);
    }
  }

  return {
    get assetId() {
      return spec.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    dispose,
  };
}
