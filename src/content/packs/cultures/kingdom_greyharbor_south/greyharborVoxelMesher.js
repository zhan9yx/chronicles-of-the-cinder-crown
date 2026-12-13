/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/greyharborVoxelMesher.js
 * Lazy procedural micro-voxel volume sculptor, 6-neighborhood BFS zero-floating
 * verifier, 3D greedy box reducer, and 2D exposed-face greedy quad mesher for
 * all 12 assets of pack_c3_culture_greyharbor_south.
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

function packVoxel(rgbHex, matSlot = 0) {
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
    this.data[idx] = rgbHex ? packVoxel(rgbHex, matSlot) : 0;
  }

  box(x0, y0, z0, x1, y1, z1, rgbHex, matSlot = 0) {
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const val = rgbHex ? packVoxel(rgbHex, matSlot) : 0;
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

function pruneAndVerifySixBfs(vol) {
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
    throw new Error('[greyharborVoxelMesher] Volume has 0 solid voxels');
  }
  if (minVy !== 0) {
    throw new Error(`[greyharborVoxelMesher] Volume must rest on base slice vy=0, got ${minVy}`);
  }
  if (floatingVoxelCount !== 0) {
    throw new Error(`[greyharborVoxelMesher] Detected ${floatingVoxelCount} floating voxels`);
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

function sculptGreyharborAsset(sculptKind, ctx = {}) {
  const prosperity = ctx.prosperityState || 'flourishing';

  switch (sculptKind) {
    case 'coral_arcade_customs_house': {
      // L-wing coral-white limestone arcade customs house with -2.6m foundation skirt
      const vs = 0.2;
      const skirtVox = 13; // 13 * 0.20 = 2.60m -> originY = -2.6m
      const vol = new MicroVoxelVolume(50, 52, 44, vs, -2.6);
      const CORAL = 0xe8e2d5;
      const LIMESTONE = 0xc9c1b2;
      const SEAWALL = 0x7a7d78;
      const TEAK = 0x5e3d28;
      const SLATE = 0x3e5c63;
      const SLATE_DARK = 0x2c434a;
      const BRASS_GLOW = 0xf5b952;

      // 1. -2.6m L-shaped coral-stone seawall plinth skirt (vy = 0..12) & floor slab (vy = 13)
      vol.box(4, 0, 4, 45, skirtVox - 1, 27, SEAWALL, 0);
      vol.box(26, 0, 25, 45, skirtVox - 1, 39, SEAWALL, 0);
      vol.box(4, skirtVox, 4, 45, skirtVox, 27, LIMESTONE, 0);
      vol.box(26, skirtVox, 25, 45, skirtVox, 39, LIMESTONE, 0);

      // 2. Main transverse 2-story hall (x=5..44, z=5..26, vy=14..38)
      const wy0 = skirtVox + 1;
      const wy1 = skirtVox + 24;
      vol.box(5, wy0, 5, 44, wy1, 26, CORAL, 0);
      vol.box(7, wy0, 7, 42, wy1, 24, 0);
      vol.box(7, skirtVox + 13, 7, 42, skirtVox + 13, 24, TEAK, 1);

      // 3. Projecting L-wing customs registry hall (x=27..44, z=25..38, vy=14..35)
      const wingTop = skirtVox + 21;
      vol.box(27, wy0, 25, 44, wingTop, 38, CORAL, 0);
      vol.box(29, wy0, 24, 42, wingTop, 36, 0);

      // 4. Carve 1.6m wide (8 voxels) clear customs entry doorway at front arcade (x=13..20)
      vol.box(13, wy0, 24, 20, wy0 + 11, 27, 0);
      vol.box(12, wy0 + 12, 25, 21, wy0 + 12, 27, TEAK, 1);

      // 5. Front coral-white colonnade veranda arcade along x=5..26, z=27..33
      vol.box(5, 0, 27, 26, skirtVox, 33, SEAWALL, 0);
      for (const px of [6, 12, 21, 25]) {
        vol.box(px, wy0, 32, px + 1, wy0 + 11, 33, LIMESTONE, 0);
      }
      vol.box(5, wy0 + 12, 27, 26, wy0 + 13, 33, LIMESTONE, 0);
      vol.box(5, wy0 + 14, 27, 26, wy0 + 15, 34, SLATE, 2);

      // 6. Teak ship-rib eaves brackets & warm glowing brass windows
      const glow = prosperity === 'ruined' ? TEAK : BRASS_GLOW;
      const glowMat = prosperity === 'ruined' ? 1 : 3;
      vol.box(10, wy0 + 15, 5, 14, wy0 + 19, 6, glow, glowMat);
      vol.box(28, wy0 + 15, 5, 32, wy0 + 19, 6, glow, glowMat);
      vol.box(33, wy0 + 5, 37, 38, wy0 + 9, 38, glow, glowMat);
      vol.box(33, wy0 + 14, 37, 38, wy0 + 18, 38, glow, glowMat);

      // 7. Stepped sea-slate pitched gable roofs + harbor customs brass bell turret
      for (let i = 0; i < 6; i += 1) {
        vol.box(4, wy1 + 1 + i, 4 + i * 2, 45, wy1 + 1 + i, 27 - i * 2, i % 2 === 0 ? SLATE : SLATE_DARK, 2);
      }
      for (let i = 0; i < 5; i += 1) {
        vol.box(27 + i * 2, wingTop + 1 + i, 25, 44 - i * 2, wingTop + 1 + i, 39, SLATE, 2);
      }
      vol.box(7, wy1 + 4, 8, 11, wy1 + 11, 12, LIMESTONE, 0);
      vol.box(8, wy1 + 8, 9, 10, wy1 + 9, 11, BRASS_GLOW, 3);
      return vol;
    }

    case 'shiprib_cantilever_sailor_inn': {
      // Jettied-upper ship-rib cantilevered sailor rum inn with -2.6m foundation skirt
      const vs = 0.2;
      const skirtVox = 13; // -2.6m
      const vol = new MicroVoxelVolume(48, 52, 42, vs, -2.6);
      const CORAL = 0xe3dccb;
      const QUAY_STONE = 0x6e736e;
      const TEAK = 0x613e26;
      const TEAK_LIGHT = 0x7d5335;
      const SLATE = 0x38545c;
      const LANTERN = 0xf7ad45;

      // 1. -2.6m quay stone foundation skirt & ground taproom floor (vy = 0..13)
      vol.box(7, 0, 7, 37, skirtVox - 1, 33, QUAY_STONE, 0);
      vol.box(37, 0, 12, 43, skirtVox - 1, 28, QUAY_STONE, 0);
      vol.box(7, skirtVox, 7, 37, skirtVox, 33, CORAL, 0);

      // 2. Recessed coral-stone ground story taproom (vy = 14..26) with 1.6m clear doorway
      const g0 = skirtVox + 1;
      const gTop = skirtVox + 13;
      vol.box(8, g0, 8, 36, gTop, 32, CORAL, 0);
      vol.box(10, g0, 10, 34, gTop, 30, 0);
      vol.box(18, g0, 30, 25, g0 + 11, 33, 0);
      vol.box(12, g0, 14, 24, g0 + 5, 16, TEAK, 1);

      // 3. Retired galleon curved-stepped teak ship-rib corbels supporting overhanging jetty
      for (const rx of [9, 16, 27, 34]) {
        vol.box(rx, gTop - 4, 33, rx + 1, gTop - 2, 34, TEAK, 1);
        vol.box(rx, gTop - 2, 33, rx + 1, gTop, 36, TEAK, 1);
        vol.box(rx, gTop - 2, 5, rx + 1, gTop, 7, TEAK, 1);
      }

      // 4. Overhanging jettied teak upper tavern story (x=6..38, z=5..36, vy=27..39)
      const u0 = gTop + 1;
      const uTop = gTop + 13;
      vol.box(6, u0, 5, 38, u0, 36, TEAK, 1);
      vol.box(6, u0 + 1, 5, 38, uTop, 36, TEAK_LIGHT, 1);
      vol.box(8, u0 + 1, 7, 36, uTop, 34, 0);
      const glow = prosperity === 'ruined' ? TEAK : LANTERN;
      const glowMat = prosperity === 'ruined' ? 1 : 3;
      vol.box(12, u0 + 4, 35, 17, u0 + 8, 36, glow, glowMat);
      vol.box(27, u0 + 4, 35, 32, u0 + 8, 36, glow, glowMat);
      vol.box(26, gTop - 1, 36, 27, gTop, 37, LANTERN, glowMat);

      // 5. External covered teak stair bay on +X (x=37..42)
      vol.box(37, skirtVox, 13, 42, u0, 27, TEAK, 1);
      vol.box(37, u0 + 1, 13, 42, u0 + 7, 27, SLATE, 2);

      // 6. Inverted ship-hull style stepped sea-slate roof & stone hearth chimney
      for (let i = 0; i < 7; i += 1) {
        vol.box(6 + i * 2, uTop + 1 + i, 4, 38 - i * 2, uTop + 1 + i, 37, SLATE, 2);
      }
      vol.box(9, g0, 9, 12, uTop + 9, 12, QUAY_STONE, 0);
      return vol;
    }

    case 'mahogany_sextant_chart_table': {
      // 3x2 (2.20m x 1.40m x 1.04m) captain mahogany chart table with compass & sextant (vs=0.05m, 44x22x28)
      const vol = new MicroVoxelVolume(44, 22, 28, 0.05, 0);
      const MAHOGANY = 0x5e2f21;
      const MAHOGANY_DARK = 0x422016;
      const PARCHMENT = 0xe6d7b5;
      const BRASS = 0xd6a342;
      const TEAL_INK = 0x3b6e75;

      for (const lx of [3, 38]) {
        for (const lz of [3, 22]) {
          vol.box(lx, 0, lz, lx + 2, 15, lz + 2, MAHOGANY_DARK, 0);
        }
      }
      vol.box(4, 4, 4, 39, 5, 23, MAHOGANY_DARK, 0);
      vol.box(2, 15, 2, 41, 17, 25, MAHOGANY, 0);
      vol.box(2, 18, 2, 41, 18, 2, BRASS, 1);
      vol.box(2, 18, 25, 41, 18, 25, BRASS, 1);
      vol.box(7, 18, 5, 32, 18, 22, PARCHMENT, 0);
      vol.box(12, 18, 9, 24, 18, 17, TEAL_INK, 0);
      vol.box(34, 18, 7, 38, 19, 11, BRASS, 1);
      vol.box(25, 19, 14, 30, 21, 18, BRASS, 1);
      return vol;
    }

    case 'shipwheel_brass_lantern_chandelier': {
      // 1x1 (0.80m x 0.80m x 1.92m) teak shipwheel & 4 brass storm-lantern floor stand (vs=0.04m, 20x48x20)
      const vol = new MicroVoxelVolume(20, 48, 20, 0.04, 0);
      const TEAK = 0x5c3a24;
      const BRASS = 0xcf9b3c;
      const GLOW = 0xffc85e;

      vol.box(5, 0, 5, 14, 2, 14, BRASS, 1);
      vol.box(7, 3, 7, 12, 5, 12, TEAK, 0);
      vol.box(9, 6, 9, 10, 47, 10, TEAK, 0);
      vol.box(8, 44, 8, 11, 46, 11, BRASS, 1);
      vol.box(2, 39, 9, 17, 40, 10, TEAK, 0);
      vol.box(9, 39, 2, 10, 40, 17, TEAK, 0);
      vol.box(4, 39, 4, 15, 40, 5, TEAK, 0);
      vol.box(4, 39, 14, 15, 40, 15, TEAK, 0);
      vol.box(4, 39, 5, 5, 40, 14, TEAK, 0);
      vol.box(14, 39, 5, 15, 40, 14, TEAK, 0);
      for (const [lx, lz] of [[2, 9], [16, 9], [9, 2], [9, 16]]) {
        vol.box(lx, 37, lz, lx + 1, 38, lz + 1, BRASS, 1);
        vol.box(lx, 34, lz, lx + 1, 36, lz + 1, GLOW, 1);
        vol.box(lx, 33, lz, lx + 1, 33, lz + 1, BRASS, 1);
      }
      return vol;
    }

    case 'corsair_admiral_sea_coat': {
      // Corsair Admiral storm-navy sea coat with gold epaulets on tailor stand (vs=0.03m, 22x48x14)
      const vol = new MicroVoxelVolume(22, 48, 14, 0.03, 0);
      const TEAK = 0x5c3b24;
      const NAVY = 0x1e334a;
      const IVORY = 0xe8e0cf;
      const GOLD = 0xdeb046;

      // Flared knee-length sea-coat skirts (vy=10..24) hollowed on front vent
      vol.box(5, 10, 3, 16, 24, 10, NAVY, 0);
      vol.box(7, 10, 5, 14, 22, 10, 0);
      // Tailor stand cross-foot & central post running continuously from y=0 into coat waist (vy=0..26)
      vol.box(7, 0, 5, 14, 1, 8, TEAK, 0);
      vol.box(10, 2, 6, 11, 26, 7, TEAK, 0);
      // Tailored admiral torso, coral-ivory lapels & double-breasted brass buttons (vy=25..39)
      vol.box(6, 25, 4, 15, 39, 9, NAVY, 0);
      vol.box(9, 25, 9, 12, 38, 10, IVORY, 0);
      vol.box(8, 28, 10, 8, 36, 10, GOLD, 1);
      vol.box(13, 28, 10, 13, 36, 10, GOLD, 1);
      // High storm collar & gilded bullion shoulder epaulets
      vol.box(7, 40, 4, 14, 43, 8, NAVY, 0);
      vol.box(3, 38, 4, 6, 40, 9, GOLD, 1);
      vol.box(15, 38, 4, 18, 40, 9, GOLD, 1);
      // Coat sleeves & upturned ivory-and-gold cuffs
      vol.box(3, 21, 5, 5, 37, 8, NAVY, 0);
      vol.box(16, 21, 5, 18, 37, 8, NAVY, 0);
      vol.box(2, 21, 4, 5, 24, 9, GOLD, 1);
      vol.box(16, 21, 4, 19, 24, 9, GOLD, 1);
      return vol;
    }

    case 'compass_buckle_baldric_sash': {
      // Brass compass-buckle leather waist girdle & diagonal chart-case baldric (vs=0.025m, 20x32x14)
      const vol = new MicroVoxelVolume(20, 32, 14, 0.025, 0);
      const TEAK = 0x573824;
      const CRIMSON_SILK = 0x8f2d2c;
      const LEATHER = 0x4d3122;
      const BRASS = 0xd9a745;

      vol.box(5, 0, 4, 14, 2, 9, TEAK, 0);
      vol.box(8, 3, 5, 11, 8, 8, TEAK, 0);
      vol.box(4, 8, 3, 15, 15, 10, CRIMSON_SILK, 0);
      vol.box(4, 11, 2, 15, 13, 11, LEATHER, 0);
      vol.box(8, 10, 11, 11, 14, 12, BRASS, 1);
      vol.box(2, 5, 5, 3, 14, 8, BRASS, 1);
      vol.box(4, 16, 3, 7, 21, 10, LEATHER, 0);
      vol.box(7, 21, 3, 11, 26, 10, LEATHER, 0);
      vol.box(11, 26, 3, 15, 30, 10, LEATHER, 0);
      vol.box(12, 27, 10, 14, 29, 11, BRASS, 1);
      return vol;
    }

    case 'whalebone_boarding_harpoon': {
      // 1.30m whalebone-inlaid brass-barbed boarding harpoon (vs=0.025m, 11x52x7)
      const vol = new MicroVoxelVolume(11, 52, 7, 0.025, 0);
      const mx = 5;
      const mz = 3;
      const TEAK = 0x634028;
      const WHALEBONE = 0xebe5d5;
      const CORD = 0x3b352e;
      const BRASS = 0xd19d3e;
      const STEEL = 0xd5dee6;

      vol.box(mx - 1, 0, mz - 1, mx + 1, 2, mz + 1, BRASS, 1);
      vol.box(mx, 3, mz, mx, 36, mz, TEAK, 0);
      vol.box(mx - 1, 10, mz - 1, mx + 1, 17, mz + 1, CORD, 0);
      vol.box(mx - 1, 22, mz, mx + 1, 29, mz, WHALEBONE, 0);
      vol.box(mx - 1, 36, mz - 1, mx + 1, 39, mz + 1, BRASS, 1);
      vol.box(mx, 40, mz, mx, 51, mz, STEEL, 1);
      vol.box(mx - 2, 42, mz, mx - 1, 44, mz, BRASS, 1);
      vol.box(mx + 1, 45, mz, mx + 2, 47, mz, BRASS, 1);
      return vol;
    }

    case 'bosun_brass_bell_fife': {
      // Engraved silver bosun fife & pearlescent conch signal horn on teak rack (vs=0.02m, 19x22x11)
      const vol = new MicroVoxelVolume(19, 22, 11, 0.02, 0);
      const mz = 5;
      const TEAK = 0x5e3c26;
      const SILVER = 0xdce4eb;
      const BRASS = 0xd4a142;
      const CONCH = 0xf0dfd1;
      const CORAL_PINK = 0xd98a7c;

      vol.box(2, 0, mz - 2, 16, 2, mz + 2, TEAK, 0);
      vol.box(5, 3, mz, 6, 20, mz + 1, SILVER, 1);
      vol.box(5, 8, mz, 6, 9, mz + 1, BRASS, 1);
      vol.box(5, 15, mz, 6, 16, mz + 1, BRASS, 1);
      vol.box(10, 3, mz - 2, 15, 10, mz + 2, CONCH, 0);
      vol.box(11, 5, mz + 2, 14, 9, mz + 2, CORAL_PINK, 0);
      vol.box(11, 11, mz - 1, 14, 15, mz + 1, CONCH, 0);
      vol.box(12, 16, mz, 13, 19, mz, BRASS, 1);
      return vol;
    }

    case 'charred_octopus_lime_coral_bowl': {
      // Single-drawcall celadon shell bowl with charred kraken tentacles & lime (vs=0.015m, 24x14x24)
      const vol = new MicroVoxelVolume(24, 14, 24, 0.015, 0);
      const CELADON_DARK = 0x6f9e95;
      const CELADON = 0x99c7bd;
      const OCTOPUS = 0x9e342b;
      const SUCTION = 0xf0dfd3;
      const LIME = 0x8cc947;

      vol.box(6, 0, 6, 17, 1, 17, CELADON_DARK, 0);
      vol.box(3, 2, 3, 20, 4, 20, CELADON, 0);
      vol.box(5, 4, 5, 18, 4, 18, CELADON_DARK, 0);
      vol.box(6, 5, 7, 15, 8, 10, OCTOPUS, 0);
      vol.box(13, 8, 8, 16, 11, 13, OCTOPUS, 0);
      vol.box(8, 5, 13, 17, 8, 16, OCTOPUS, 0);
      vol.box(7, 9, 8, 11, 9, 9, SUCTION, 0);
      vol.box(10, 9, 14, 14, 9, 15, SUCTION, 0);
      vol.box(5, 5, 12, 7, 7, 15, LIME, 0);
      vol.box(16, 5, 6, 18, 7, 8, LIME, 0);
      return vol;
    }

    case 'spiced_black_rum_pewter_flagon': {
      // Single-drawcall anchor pewter rum flagon, tasting cup & spice tray (vs=0.015m, 22x22x18)
      const vol = new MicroVoxelVolume(22, 22, 18, 0.015, 0);
      const TEAK = 0x5e3b24;
      const PEWTER = 0x8a949e;
      const PEWTER_DARK = 0x586069;
      const BRASS = 0xd4a142;
      const BLACK_RUM = 0x2b1814;

      vol.box(2, 0, 3, 19, 1, 14, TEAK, 0);
      vol.box(4, 2, 5, 11, 16, 12, PEWTER, 0);
      vol.box(5, 17, 6, 10, 20, 11, PEWTER_DARK, 0);
      vol.box(6, 7, 12, 9, 12, 13, BRASS, 0);
      vol.box(2, 6, 8, 3, 15, 9, PEWTER_DARK, 0);
      vol.box(3, 6, 8, 3, 7, 9, PEWTER_DARK, 0);
      vol.box(3, 14, 8, 3, 15, 9, PEWTER_DARK, 0);
      vol.box(14, 2, 6, 18, 8, 10, PEWTER, 0);
      vol.box(15, 8, 7, 17, 8, 9, BLACK_RUM, 0);
      return vol;
    }

    case 'spice_clipper_schooner': {
      // 15.5m monsoon spice clipper schooner with draftDepthM = 1.75m -> min.y = -1.75m
      const vs = 0.25;
      const draftVox = 7;
      const vol = new MicroVoxelVolume(20, 56, 64, vs, -1.75);
      const COPPER_KEEL = 0x7d4632;
      const TEAK_HULL = 0x5e3c24;
      const DECK_PLANK = 0x8f6843;
      const CORAL_TRIM = 0xe8e1d1;
      const SAIL_CANVAS = 0xf2ead7;
      const BRASS_LANTERN = 0xf7b94d;

      vol.box(9, 0, 8, 10, draftVox - 1, 52, COPPER_KEEL, 1);
      vol.box(9, 0, 5, 10, draftVox + 2, 8, TEAK_HULL, 1);
      vol.box(6, 2, 10, 13, draftVox - 1, 48, COPPER_KEEL, 1);
      vol.box(4, draftVox, 8, 15, draftVox + 3, 48, TEAK_HULL, 1);
      vol.box(6, draftVox, 48, 13, draftVox + 4, 55, TEAK_HULL, 1);
      vol.box(5, draftVox + 3, 9, 14, draftVox + 3, 48, DECK_PLANK, 1);
      vol.box(4, draftVox + 4, 8, 4, draftVox + 5, 48, CORAL_TRIM, 0);
      vol.box(15, draftVox + 4, 8, 15, draftVox + 5, 48, CORAL_TRIM, 0);
      vol.box(5, draftVox + 4, 7, 14, draftVox + 7, 18, TEAK_HULL, 1);
      vol.box(5, draftVox + 7, 7, 14, draftVox + 7, 18, DECK_PLANK, 1);
      vol.box(8, draftVox + 8, 15, 11, draftVox + 11, 16, TEAK_HULL, 1);
      vol.box(8, draftVox + 8, 6, 11, draftVox + 10, 7, BRASS_LANTERN, 3);
      vol.box(7, draftVox + 4, 27, 12, draftVox + 5, 34, TEAK_HULL, 1);
      vol.box(9, draftVox + 5, 54, 10, draftVox + 6, 62, TEAK_HULL, 1);
      vol.box(9, draftVox + 4, 22, 10, 53, 23, TEAK_HULL, 1);
      vol.box(9, draftVox + 4, 40, 10, 48, 41, TEAK_HULL, 1);
      vol.box(9, draftVox + 10, 11, 10, draftVox + 10, 22, TEAK_HULL, 1);
      vol.box(9, draftVox + 11, 12, 9, 44, 21, SAIL_CANVAS, 2);
      vol.box(9, draftVox + 10, 26, 10, draftVox + 10, 40, TEAK_HULL, 1);
      vol.box(9, draftVox + 11, 28, 9, 40, 39, SAIL_CANVAS, 2);
      vol.box(9, draftVox + 6, 42, 9, 28, 56, SAIL_CANVAS, 2);
      return vol;
    }

    case 'sunken_armada_pearl_crown':
    default: {
      const vol = new MicroVoxelVolume(18, 18, 18, 0.02, 0);
      const CORAL_BASE = 0xd9d2c5;
      const VELVET = 0x1f364d;
      const ARMADA_GOLD = 0xe3b144;
      const BLACK_PEARL = 0x1c1e26;

      vol.box(2, 0, 2, 15, 2, 15, CORAL_BASE, 0);
      vol.box(3, 3, 3, 14, 5, 14, VELVET, 0);
      vol.box(4, 6, 4, 13, 9, 13, ARMADA_GOLD, 1);
      vol.box(6, 6, 6, 11, 9, 11, 0);
      vol.box(8, 10, 12, 9, 16, 13, ARMADA_GOLD, 1);
      vol.box(4, 10, 8, 5, 14, 9, ARMADA_GOLD, 1);
      vol.box(12, 10, 8, 13, 14, 9, ARMADA_GOLD, 1);
      vol.box(8, 10, 4, 9, 13, 5, ARMADA_GOLD, 1);
      vol.box(8, 11, 13, 9, 13, 14, BLACK_PEARL, 1);
      vol.box(5, 8, 13, 6, 9, 13, BLACK_PEARL, 1);
      vol.box(11, 8, 13, 12, 9, 13, BLACK_PEARL, 1);
      vol.box(3, 11, 8, 4, 12, 9, BLACK_PEARL, 1);
      vol.box(13, 11, 8, 14, 12, 9, BLACK_PEARL, 1);
      return vol;
    }
  }
}

export function buildGreyharborVisual(spec, ctx = {}) {
  const vol = sculptGreyharborAsset(spec.sculptKind, ctx);
  const verify = pruneAndVerifySixBfs(vol);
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
