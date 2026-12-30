/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/mastercraftPart1.js
 * Session 2 Voxel V3.2 Mastercraft Part 1/2 (16 entries):
 * - 7 Desert & Volcanic Mineral Micro-Landscapes (small_props_culinary_relics, vs = 0.0075m..0.0078m, max side <= 1.14m)
 * - 9 Oasis Founts, Date Palms, Golden Poplar & Redrock Arch Landforms (flora_and_landforms, vs = 0.026m..0.040m)
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';

const grid = (w, h, d, voxelSizeMeters) =>
  new VoxelCraftGrid(w, h, d, { voxelSizeMeters, materialKeys: ['stone'] });

function calmDsvBlock(hexBase, loMul = 0.89, hiMul = 1.11) {
  const cLo = shadeColorHex(hexBase, loMul);
  const cMid = hexBase;
  const cHi = shadeColorHex(hexBase, hiMul);
  return (x, y, z) => {
    const h = (((x >> 4) * 5 + (y >> 3) * 7 + (z >> 4) * 11) & 3);
    return h === 0 ? cLo : h === 3 ? cHi : cMid;
  };
}

function calmDsvStrata(paletteHexes, bandH = 6) {
  const bands = paletteHexes.map((hex) => calmDsvBlock(hex, 0.90, 1.10));
  return (x, y, z) => {
    const qx = (x >> 3) * 8;
    const qz = (z >> 3) * 8;
    const warp = Math.round(Math.sin(qx * 0.065 + qz * 0.05) * 2.0 + Math.cos(qz * 0.08) * 1.3);
    const idx = Math.abs(Math.floor((y + warp) / bandH)) % bands.length;
    return bands[idx](x, y, z);
  };
}

function fillZScan(g, x, y, z0, z1, fn) {
  const az = Math.max(0, z0 | 0);
  const bz = Math.min(g.dimZ - 1, z1 | 0);
  if (y < 0 || y >= g.dimY || x < 0 || x >= g.dimX || az > bz) return;
  const isFn = typeof fn === 'function';
  for (let z = az; z <= bz; z += 1) {
    g.set(x, y, z, isFn ? fn(x, y, z) : fn);
  }
}

function finalizeSubmergedPart1(id, g, ctx, sinkM = 0) {
  const h = finalizeSingleGrounded(id, g, ctx);
  if (sinkM > 0) {
    for (const buf of h.object3D.buffers || []) {
      for (let i = 1; i < buf.positions.length; i += 3) {
        buf.positions[i] -= sinkM;
      }
    }
    const shifted = {
      min: { x: h.bounds.min.x, y: +(h.bounds.min.y - sinkM).toFixed(5), z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: +(h.bounds.max.y - sinkM).toFixed(5), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    h.object3D.bounds = shifted;
  }
  return h;
}

const PROP_VS = 0.0078;
const FLUME_VS = 0.0075;

function duneSand(baseHex, crestHex) {
  const a = paint('tile', baseHex);
  const b = paint('plaster', crestHex);
  return (x, y, z) => {
    const ripple = Math.sin(x * 0.22 + z * 0.14 + Math.sin(z * 0.08) * 1.6);
    return ripple > 0.18 ? b(x, y, z) : a(x, y, z);
  };
}

function canyonStrata(paletteHexes) {
  const shaders = paletteHexes.map((hex, i) => paint(i % 2 === 0 ? 'ashlar' : 'plaster', hex));
  return (x, y, z) => {
    const warp = Math.round(Math.sin(x * 0.07 + z * 0.05) * 2.4 + Math.cos(z * 0.09) * 1.5);
    const band = Math.abs(Math.floor((y + warp) / 6)) % shaders.length;
    return shaders[band](x, y, z);
  };
}

function fillCol(g, x, y0, y1, z, fn) {
  const top = Math.min(g.dimY - 1, y1);
  for (let y = Math.max(0, y0); y <= top; y += 1) {
    g.set(x, y, z, typeof fn === 'function' ? fn(x, y, z) : fn);
  }
}

function classifyDesertVolcanicDefault(id, g) {
  if (g._semanticAssigned) return;
  if (id === 'c10_dsv_oasis_terracotta_flume') {
    assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
      if (b > r + 25 && gr > r + 20) return 'glaze';
      if (gr > r + 10 && gr > b + 10) return 'foliage';
      if (r > gr + 28 && r > 130 && b < 90 && y >= 39) return 'tile';
      if (r > gr + 16 && r < 130 && b < 70 && y >= 45) return 'timber';
      if (y <= 9 && r > 175 && gr > 135) return 'sand';
      if (y <= 9 && r < 110) return 'soil';
      return 'ashlar';
    });
  } else if (id === 'c10_dsv_obsidian_blade_cluster') {
    assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
      if (b > r + 25 && gr > 160) return 'translucent_crystal';
      if (b > gr + 20 && r > 70) return 'translucent_crystal';
      return 'stone';
    });
  } else if (id === 'c10_dsv_porous_pumice_scree_heap') {
    assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
      if (r > 200 && gr > 180 && b < 80) return 'emissive_rune';
      return 'stone';
    });
  } else {
    assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
      if (gr > r + 10 && gr > b + 6) return 'foliage';
      if (r > 195 && gr > 155 && b > 80 && y <= 14) return 'sand';
      if (r > gr + 16 && r < 130 && b < 75 && y > 10) return 'timber';
      if (y <= 10 && r < 100 && gr < 80 && b < 68) return 'soil';
      return 'stone';
    });
  }
}

function finalizeGrounded(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  classifyDesertVolcanicDefault(id, g);
  return finish(id, g, ctx);
}

function finalizeSingleGrounded(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const { cells, dimX: X, dimZ: Z } = g;
  const S = X * Z;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Uint32Array(total);
  let compId = 0;
  let bestId = 0;
  let bestCount = 0;

  for (let i = 0; i < total; i += 1) {
    if (!cells[i] || comp[i]) continue;
    compId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = compId;
    queue[tail++] = i;
    while (head < tail) {
      const cur = queue[head++];
      const x = cur % X;
      const y = (cur / S) | 0;
      const z = ((cur / X) | 0) % Z;
      if (x > 0 && cells[cur - 1] && !comp[cur - 1]) { comp[cur - 1] = compId; queue[tail++] = cur - 1; }
      if (x + 1 < X && cells[cur + 1] && !comp[cur + 1]) { comp[cur + 1] = compId; queue[tail++] = cur + 1; }
      if (z > 0 && cells[cur - X] && !comp[cur - X]) { comp[cur - X] = compId; queue[tail++] = cur - X; }
      if (z + 1 < Z && cells[cur + X] && !comp[cur + X]) { comp[cur + X] = compId; queue[tail++] = cur + X; }
      if (y > 0 && cells[cur - S] && !comp[cur - S]) { comp[cur - S] = compId; queue[tail++] = cur - S; }
      if (y + 1 < g.dimY && cells[cur + S] && !comp[cur + S]) { comp[cur + S] = compId; queue[tail++] = cur + S; }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = compId;
    }
  }

  if (compId > 1) {
    for (let i = 0; i < total; i += 1) {
      if (cells[i] && comp[i] !== bestId) cells[i] = 0;
    }
  }
  classifyDesertVolcanicDefault(id, g);
  return finish(id, g, ctx);
}

// ============================================================================
// Group A: 7 Desert & Volcanic Mineral Micro-Landscapes (rule.index === 1)
// ============================================================================

// 1. c10_dsv_bleached_bone_sand_mound (max side ~0.92m <= 1.12m)
function buildBleachedBoneSandMoundV3(id, ctx) {
  const g = grid(120, 60, 94, PROP_VS);
  const sand = duneSand(0xd9ab5f, 0xf0c984);
  const sandShade = paint('plaster', 0xb3813e);
  const bone = paint('ashlar', 0xf0ebe0);
  const boneOld = paint('plaster', 0xc8beaa);
  const horn = paint('timber', 0xa8987e);
  const scrub = paint('thatch', 0x56823b);

  for (let z = 3; z <= 90; z += 1) {
    for (let x = 3; x <= 116; x += 1) {
      const nx = (x - 60) / 56;
      const nz = (z - 47) / 43;
      const d2 = nx * nx + nz * nz;
      if (d2 > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d2) * 14 + Math.sin(nx * 2.1) * 2));
      g.box(x, 0, z, x, h, z, nx > 0.25 ? sandShade : sand);
    }
  }

  g.ellipsoid(85, 19, 47, 13, 8, 10, bone);
  g.ellipsoid(97, 15, 47, 9, 6, 7, boneOld);
  g.clearBox(86, 18, 36, 92, 23, 41);
  g.clearBox(86, 18, 53, 92, 23, 58);
  g.clearBox(101, 14, 44, 106, 18, 50);
  strand(g, [[80, 22, 39], [73, 31, 26], [79, 41, 17], [90, 47, 15]], horn, 2.5);
  strand(g, [[80, 22, 55], [73, 31, 68], [79, 41, 77], [90, 47, 79]], horn, 2.5);

  strand(g, [[20, 11, 47], [46, 16, 46], [72, 18, 47]], boneOld, 2.6);
  for (let vx = 24; vx <= 68; vx += 11) {
    strand(g, [[vx, 16, 47], [vx - 2, 24, 47]], bone, 1.4);
  }

  for (const [rx, topY, spanZ] of [[29, 44, 22], [41, 52, 26], [53, 56, 27], [65, 48, 24]]) {
    strand(g, [[rx, 13, 47 - spanZ], [rx - 2, Math.round(topY * 0.68), 47 - spanZ - 3], [rx + 1, topY, 47 - 7]], bone, 1.9);
    strand(g, [[rx, 13, 47 + spanZ], [rx - 2, Math.round(topY * 0.68), 47 + spanZ + 3], [rx + 1, topY, 47 + 7]], boneOld, 1.9);
  }

  g.ellipsoid(47, 17, 39, 6, 4, 5, scrub);
  for (const [bx, by, bz, col] of [[45, 21, 37, 0xf25c7f], [49, 22, 40, 0xff9eb5], [47, 20, 43, 0xf7d24c]]) {
    g.ellipsoid(bx, by, bz, 1.8, 1.8, 1.8, col);
  }

  return finalizeGrounded(id, g, ctx);
}

// 2. c10_dsv_desert_rose_gypsum_cluster (max side ~0.82m <= 1.2m, minY === 0, zero platter disk)
function buildDesertRoseGypsumClusterV3(id, ctx) {
  const g = grid(112, 66, 102, PROP_VS);
  const hostRedrock = canyonStrata([0x7a341e, 0xa34d2c, 0xc77d48, 0xdfb17b]);
  const fractureSand = paint('tile', 0xc99960);
  const matrixOchre = paint('plaster', 0x91663f);
  const roseCore = paint('plaster', 0xb86e49);
  const roseDeep = paint('plaster', 0xc9825c);
  const roseMid = paint('plaster', 0xe0a885);
  const roseWarm = paint('ashlar', 0xedc4a2);
  const roseRim = paint('ashlar', 0xf7ece0);

  // Asymmetric fractured L-and-spur sandstone host-rock matrix of uneven thickness (zero round platter)
  const rockSpurs = [
    { ax: 26, az: 70, bx: 56, bz: 48, w0: 11, w1: 15, h0: 5, h1: 12 },
    { ax: 56, az: 48, bx: 90, bz: 36, w0: 14, w1: 10, h0: 12, h1: 6 },
    { ax: 52, az: 52, bx: 76, bz: 80, w0: 11, w1: 8, h0: 10, h1: 4 },
  ];
  for (let z = 6; z <= 95; z += 1) {
    for (let x = 8; x <= 105; x += 1) {
      let bestH = -1;
      let edgeDist = 0;
      for (const sp of rockSpurs) {
        const vx = sp.bx - sp.ax;
        const vz = sp.bz - sp.az;
        const t = Math.max(0, Math.min(1, ((x - sp.ax) * vx + (z - sp.az) * vz) / (vx * vx + vz * vz)));
        const px = sp.ax + vx * t;
        const pz = sp.az + vz * t;
        const jag = Math.sin(x * 0.14 + z * 0.11) * 1.6;
        const halfW = sp.w0 + (sp.w1 - sp.w0) * t + jag;
        const dist = Math.hypot(x - px, z - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const stepShelf = Math.floor((sp.h0 + (sp.h1 - sp.h0) * t) * Math.pow(frac, 0.45));
          if (stepShelf > bestH) {
            bestH = stepShelf;
            edgeDist = frac;
          }
        }
      }
      if (bestH >= 1) {
        const fn = bestH >= 8 ? hostRedrock : edgeDist < 0.32 ? fractureSand : matrixOchre;
        fillCol(g, x, 0, bestH, z, fn);
      }
    }
  }

  // Angular fractured red-sandstone cleavage blocks emerging from the asymmetric matrix
  g.box(46, 0, 38, 66, 15, 56, hostRedrock);
  g.box(22, 0, 62, 40, 11, 78, hostRedrock);
  g.box(78, 0, 28, 94, 10, 43, matrixOchre);
  g.clearBox(61, 8, 38, 67, 16, 44);

  // Watertight implicit grid-space lenticular selenite gypsum petal blade
  const stampPetal = (cx, cy, cz, radius, yaw, tilt, thick = 2.4, shadeFn = roseMid) => {
    const ca = Math.cos(yaw);
    const sa = Math.sin(yaw);
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);
    const ux = ca * ct;
    const uy = st;
    const uz = sa * ct;
    const vx = -sa;
    const vz = ca;
    const wx = -ca * st;
    const wy = ct;
    const wz = -sa * st;

    const bound = Math.ceil(radius + thick + 1);
    const x0 = Math.max(1, Math.floor(cx - bound));
    const x1 = Math.min(g.dimX - 2, Math.ceil(cx + bound));
    const y0 = Math.max(1, Math.floor(cy - bound));
    const y1 = Math.min(g.dimY - 2, Math.ceil(cy + bound));
    const z0 = Math.max(1, Math.floor(cz - bound));
    const z1 = Math.min(g.dimZ - 2, Math.ceil(cz + bound));

    for (let py = y0; py <= y1; py += 1) {
      const dy = py - cy;
      for (let pz = z0; pz <= z1; pz += 1) {
        const dz = pz - cz;
        for (let px = x0; px <= x1; px += 1) {
          const dx = px - cx;
          const dw = dx * wx + dy * wy + dz * wz;
          if (Math.abs(dw) > thick) continue;
          const du = dx * ux + dy * uy + dz * uz;
          const dv = dx * vx + dz * vz;
          const rho = Math.hypot(du, dv) / radius;
          if (rho > 1.0) continue;
          const halfT = thick * (1 - rho * rho * 0.55);
          if (Math.abs(dw) <= halfT) {
            const fn = rho > 0.84 ? roseRim : rho < 0.34 ? roseCore : rho < 0.54 ? roseDeep : shadeFn;
            g.set(px, py, pz, fn(px, py, pz));
          }
        }
      }
    }
  };

  for (const ros of [
    { cx: 56, cy: 26, cz: 48, scale: 0.88, petals: 6 },
    { cx: 31, cy: 18, cz: 69, scale: 0.52, petals: 4 },
    { cx: 84, cy: 18, cz: 36, scale: 0.50, petals: 4 },
    { cx: 70, cy: 14, cz: 74, scale: 0.40, petals: 3 },
  ]) {
    g.ellipsoid(ros.cx, Math.max(6, Math.round(ros.cy * 0.48)), ros.cz, 9.5 * ros.scale, 7.5 * ros.scale, 9.5 * ros.scale, roseDeep);
    for (let i = 0; i < ros.petals; i += 1) {
      const yaw = i * 2.39996 + ros.cx * 0.05;
      const tier = i / ros.petals;
      const tilt = 0.34 + tier * 0.78;
      const rad = (16.5 - tier * 3.2) * ros.scale;
      const ox = ros.cx + Math.cos(yaw) * 4.5 * ros.scale;
      const oy = ros.cy + tier * 12 * ros.scale - 4;
      const oz = ros.cz + Math.sin(yaw) * 4.5 * ros.scale;
      stampPetal(ox, oy, oz, rad, yaw + 0.35, tilt, 2.3 * ros.scale + 0.65, i % 2 === 0 ? roseMid : roseWarm);
    }
  }

  return finalizeSingleGrounded(id, g, ctx);
}

// 3. c10_dsv_oasis_terracotta_flume (max side 1.05m <= 1.14m)
function buildOasisTerracottaFlumeV3(id, ctx) {
  const g = grid(148, 78, 98, FLUME_VS);
  const sand = duneSand(0xd9aa5e, 0xedca87);
  const wetLoam = paint('plaster', 0x59422a);
  const ashlar = paint('ashlar', 0xd69f5c);
  const stoneTrim = paint('ashlar', 0xb37c3e);
  const terracotta = paint('tile', 0xb85535);
  const mortar = paint('plaster', 0xd9ac86);
  const cedar = paint('timber', 0x6b462b);
  const water = paint('glaze', 0x26b3b8);
  const deepWater = paint('glaze', 0x187785);
  const moss = paint('thatch', 0x4d8a3c);

  for (let z = 4; z <= 93; z += 1) {
    for (let x = 4; x <= 143; x += 1) {
      const edge = Math.min(x - 4, 143 - x, z - 4, 93 - z);
      if (edge < 0) continue;
      const taper = Math.min(1, edge / 10);
      const h = Math.max(2, Math.round(8 * taper + Math.sin(x * 0.14 + z * 0.16) * 1.2));
      const inSeep = Math.hypot(x - 84, z - 70) < 22;
      g.box(x, 0, z, x, h, z, inSeep ? wetLoam : sand);
    }
  }

  for (const px of [24, 74, 124]) {
    g.box(px - 11, 6, 30, px + 11, 15, 62, stoneTrim);
    g.box(px - 9, 16, 32, px + 9, 34, 60, ashlar);
    g.box(px - 11, 35, 29, px + 11, 39, 63, mortar);
  }

  g.box(8, 40, 31, 139, 44, 61, terracotta);
  g.box(8, 45, 31, 139, 57, 35, terracotta);
  g.box(8, 45, 57, 139, 57, 61, terracotta);
  g.box(7, 55, 29, 140, 58, 35, terracotta);
  g.box(7, 55, 57, 140, 58, 63, terracotta);
  for (const jx of [48, 99]) {
    g.box(jx - 2, 39, 30, jx + 2, 58, 62, mortar);
  }

  g.box(8, 45, 36, 94, 53, 56, deepWater);
  g.box(95, 45, 36, 139, 50, 56, deepWater);
  for (let x = 10; x <= 137; x += 1) {
    const wy = x <= 94 ? 53 : 50;
    const isFoam = (x + Math.round(Math.sin(x * 0.4) * 3)) % 9 === 0;
    g.box(x, wy, 36, x, wy, 56, isFoam ? 0xdcfaf7 : water);
  }

  g.box(91, 45, 28, 97, 72, 32, cedar);
  g.box(91, 45, 60, 97, 72, 64, cedar);
  g.box(91, 69, 28, 97, 73, 64, cedar);
  g.box(93, 48, 35, 95, 68, 57, cedar);
  g.box(92, 68, 43, 96, 76, 49, cedar);

  g.clearBox(81, 50, 57, 87, 58, 63);
  g.box(79, 48, 57, 89, 52, 70, terracotta);
  g.box(81, 10, 66, 87, 51, 69, water);
  g.box(83, 12, 69, 85, 49, 70, 0xe0fcf9);
  g.ellipsoid(84, 11, 71, 11, 4, 9, stoneTrim);
  g.ellipsoid(74, 11, 67, 7, 4, 6, moss);
  g.ellipsoid(95, 11, 73, 8, 4, 6, moss);

  return finalizeGrounded(id, g, ctx);
}

// 4. c10_dsv_wind_honeycomb_tafoni (max side ~0.89m <= 1.10m)
function buildWindHoneycombTafoniV3(id, ctx) {
  const g = grid(118, 94, 88, PROP_VS);
  const strata = canyonStrata([0x9e3b22, 0xc9552e, 0xd98a3c, 0xe8b66d, 0x66444e]);
  const desertSand = paint('tile', 0xd4a45d);
  const caliche = paint('ashlar', 0xebe3d3);
  const pocketShade = paint('plaster', 0x4f2a22);
  const lichen = paint('thatch', 0x8fa858);

  for (let z = 3; z <= 84; z += 1) {
    for (let x = 3; x <= 114; x += 1) {
      const nx = (x - 59) / 55;
      const nz = (z - 44) / 40;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 8));
      g.box(x, 0, z, x, h, z, d > 0.74 ? desertSand : strata);
    }
  }

  for (let y = 7; y <= 91; y += 1) {
    const t = (y - 7) / 84;
    const cx = 58 + Math.round(Math.sin(t * 2.4) * 4);
    const cz = 44 - Math.round(t * 3);
    const hw = Math.max(14, Math.round(40 * (1 - t * 0.45) + Math.sin(y * 0.24) * 2));
    const hd = Math.max(10, Math.round(23 * (1 - t * 0.42)));
    g.box(cx - hw, y, cz - hd, cx + hw, y, cz + hd, strata);
  }

  const cavities = [
    [38, 25, 63, 7, 6, 7],
    [59, 28, 65, 8, 7, 8],
    [80, 25, 62, 7, 6, 7],
    [47, 46, 61, 7, 6, 7],
    [69, 48, 60, 7, 6, 7],
    [58, 68, 56, 7, 6, 6],
    [75, 71, 54, 6, 5, 6],
    [46, 33, 24, 7, 6, 7],
    [68, 37, 25, 7, 6, 7],
    [58, 56, 26, 7, 6, 6],
    [63, 80, 52, 5, 5, 5],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of cavities) {
    g.box(cx - rx - 1, cy - ry - 1, cz - 3, cx + rx + 1, cy + ry + 1, cz + 2, caliche);
    g.box(cx - rx + 1, cy - ry + 1, cz - rz, cx + rx - 1, cy + ry - 1, cz - 2, pocketShade);
    g.clearBox(cx - rx + 1, Math.max(9, cy - ry + 1), cz - rz + 2, cx + rx - 1, cy + ry - 1, cz + rz);
  }

  g.box(34, 58, 36, 46, 61, 46, lichen);
  g.box(49, 89, 34, 70, 92, 48, caliche);

  return finalizeGrounded(id, g, ctx);
}

// 5. c10_dsv_obsidian_blade_cluster (W08-C03: asymmetric fractured scoria spurs, zero disk, minY === 0, LOD0 <= 24k, LOD1 <= 8.5k, boxes = 0)
function buildObsidianBladeClusterV3(id, ctx) {
  const g = grid(72, 74, 66, PROP_VS);
  const scoria = calmDsvBlock(0x23252e, 0.86, 1.12);
  const ash = calmDsvBlock(0x5c606b, 0.88, 1.12);
  const cinder = calmDsvBlock(0x782e22, 0.88, 1.12);
  const tephra = calmDsvBlock(0x3b3d47, 0.88, 1.12);
  const obsJet = calmDsvBlock(0x161824, 0.85, 1.15);
  const obsBlue = calmDsvBlock(0x2d3a5e, 0.88, 1.12);
  const obsViolet = calmDsvBlock(0x684299, 0.90, 1.12);
  const obsCyan = calmDsvBlock(0x5ecfe6, 0.90, 1.10);

  // Asymmetric 3-spur fractured volcanic scoria & cinder host-rock matrix (zero circular coaster disk, 0 g.box calls!)
  const scoriaSpurs = [
    { ax: 14, az: 45, bx: 36, bz: 33, w0: 7, w1: 10, h0: 4, h1: 8 },
    { ax: 36, az: 33, bx: 58, bz: 21, w0: 10, w1: 7, h0: 8, h1: 4 },
    { ax: 34, az: 35, bx: 50, bz: 53, w0: 8, w1: 6, h0: 8, h1: 4 },
  ];
  for (let z = 6; z <= 60; z += 1) {
    for (let x = 6; x <= 66; x += 1) {
      let bestH = -1;
      let bestFrac = 0;
      const qx = x & ~3;
      const qz = z & ~3;
      for (const sp of scoriaSpurs) {
        const vx = sp.bx - sp.ax;
        const vz = sp.bz - sp.az;
        const t = Math.max(0, Math.min(1, ((qx - sp.ax) * vx + (qz - sp.az) * vz) / (vx * vx + vz * vz)));
        const px = sp.ax + vx * t;
        const pz = sp.az + vz * t;
        const halfW = sp.w0 + (sp.w1 - sp.w0) * t;
        const dist = Math.hypot(qx - px, qz - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.max(2, Math.round(((sp.h0 + (sp.h1 - sp.h0) * t) * Math.pow(frac, 0.45)) / 2) * 2);
          if (h > bestH) {
            bestH = h;
            bestFrac = frac;
          }
        }
      }
      if (bestH >= 2) {
        const fn = bestH >= 6 ? cinder : bestFrac < 0.34 ? ash : ((qx + qz) & 4) ? scoria : tephra;
        fillCol(g, x, 0, bestH, z, fn);
      }
    }
  }

  // 6 razor-edged canted volcanic glass blades with 8-step faceted planes for ultra-crisp LOD0 & LOD1 greedy quads!
  const blades = [
    { bx: 36, bz: 33, tx: 37, ty: 70, tz: 33, wx: 7, wz: 3 },
    { bx: 27, bz: 38, tx: 19, ty: 58, tz: 42, wx: 6, wz: 2 },
    { bx: 45, bz: 28, tx: 54, ty: 60, tz: 23, wx: 6, wz: 2 },
    { bx: 39, bz: 40, tx: 46, ty: 52, tz: 49, wx: 2, wz: 6 },
    { bx: 33, bz: 28, tx: 29, ty: 48, tz: 19, wx: 2, wz: 5 },
    { bx: 20, bz: 42, tx: 12, ty: 42, tz: 46, wx: 5, wz: 2 },
  ];

  for (let bi = 0; bi < blades.length; bi += 1) {
    const b = blades[bi];
    const edgeFn = bi % 2 === 0 ? obsCyan : obsViolet;
    const steps = b.ty - 4;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / Math.max(1, steps);
      const qt = Math.round(t * 7) / 7;
      const cx = Math.round((b.bx + (b.tx - b.bx) * qt) / 2) * 2;
      const cy = 4 + s;
      const cz = Math.round((b.bz + (b.tz - b.bz) * qt) / 2) * 2;
      const hx = Math.max(1, Math.round(b.wx * (1 - Math.pow(qt, 1.3) * 0.82)));
      const hz = Math.max(1, Math.round(b.wz * (1 - Math.pow(qt, 1.3) * 0.82)));
      const bodyFn = ((s >> 3) % 3 === 0) ? obsBlue : obsJet;
      for (let dz = -hz; dz <= hz; dz += 1) {
        for (let dx = -hx; dx <= hx; dx += 1) {
          const isArris = hx >= hz ? (Math.abs(dx) === hx && dz === 0) : (Math.abs(dz) === hz && dx === 0);
          const fn = isArris ? edgeFn : bodyFn;
          g.set(cx + dx, cy, cz + dz, fn(cx + dx, cy, cz + dz));
        }
      }
    }
  }

  return finalizeSingleGrounded(id, g, ctx);
}

// 6. c10_dsv_porous_pumice_scree_heap (max side ~0.90m <= 1.08m)
function buildPorousPumiceScreeHeapV3(id, ctx) {
  const g = grid(118, 56, 104, PROP_VS);
  const tephra = paint('tile', 0x222126);
  const ash = paint('plaster', 0x62646b);
  const pumiceLight = paint('ashlar', 0xd6cec0);
  const pumiceTan = paint('plaster', 0xb3a896);
  const pumiceDark = paint('ashlar', 0x7d7468);
  const redScoria = paint('ashlar', 0x782e24);
  const sulfur = paint('ashlar', 0xebd434);

  for (let z = 3; z <= 100; z += 1) {
    for (let x = 3; x <= 114; x += 1) {
      const nx = (x - 59) / 55;
      const nz = (z - 52) / 48;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 9));
      g.box(x, 0, z, x, h, z, d > 0.76 ? ash : tephra);
    }
  }

  const clasts = [
    [57, 25, 51, 20, 17, 17, pumiceLight],
    [36, 19, 47, 15, 12, 14, pumiceTan],
    [79, 21, 55, 16, 13, 15, redScoria],
    [53, 17, 72, 14, 11, 12, pumiceDark],
    [65, 17, 32, 14, 11, 12, pumiceTan],
    [47, 39, 50, 13, 13, 11, pumiceLight],
    [70, 35, 49, 11, 11, 11, pumiceDark],
  ];
  for (const [cx, cy, cz, rx, ry, rz, fn] of clasts) {
    g.ellipsoid(cx, cy, cz, rx, ry, rz, fn);
  }

  for (let i = 0; i < 22; i += 1) {
    const a = i * 2.39996;
    const rad = 5 + (i % 7) * 4.0;
    const px = Math.round(57 + Math.cos(a) * rad * 1.15);
    const pz = Math.round(51 + Math.sin(a) * rad);
    let topY = -1;
    for (let y = 53; y >= 11; y -= 1) {
      if (g.get(px, y, pz)) {
        topY = y;
        break;
      }
    }
    if (topY > 14) {
      const pr = 2 + (i % 2);
      g.clearBox(px - pr, Math.max(10, topY - pr), pz - pr, px + pr, topY + 1, pz + pr);
      if (i % 3 === 0 && g.get(px, topY - pr - 1, pz)) {
        g.box(px - 1, topY - pr - 1, pz - 1, px + 1, topY - pr - 1, pz + 1, sulfur);
      }
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 7. c10_dsv_hematite_vein_outcrop (max side ~0.90m <= 1.10m)
function buildHematiteVeinOutcropV3(id, ctx) {
  const g = grid(118, 92, 94, PROP_VS);
  const basaltDark = paint('ashlar', 0x252932);
  const basaltMid = paint('plaster', 0x3f4654);
  const hemRed = paint('ashlar', 0x8f251e);
  const hemRust = paint('plaster', 0xb8432a);
  const specSteel = paint('ashlar', 0x758091);
  const specMirror = paint('plaster', 0xb0bccf);
  const ochreDust = paint('tile', 0xc9823c);

  for (let z = 3; z <= 90; z += 1) {
    for (let x = 3; x <= 114; x += 1) {
      const nx = (x - 59) / 55;
      const nz = (z - 47) / 43;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const h = Math.max(2, Math.round((1 - d * d) * 10));
      g.box(x, 0, z, x, h, z, d > 0.76 ? ochreDust : basaltDark);
    }
  }

  g.box(20, 8, 26, 62, 42, 56, basaltDark);
  g.box(58, 8, 40, 98, 38, 70, basaltMid);

  const kidneyNodules = [
    [48, 27, 48, 10], [58, 34, 47, 11], [67, 31, 44, 10],
    [54, 46, 45, 10], [64, 48, 42, 9], [58, 57, 44, 8],
  ];
  for (let i = 0; i < kidneyNodules.length; i += 1) {
    const [kx, ky, kz, kr] = kidneyNodules[i];
    g.ellipsoid(kx, ky, kz, kr, kr * 0.88, kr * 0.92, i % 2 === 0 ? hemRed : hemRust);
  }

  const plates = [
    [[55, 43, 45], [60, 90, 42], 8],
    [[46, 39, 48], [40, 78, 47], 7],
    [[66, 39, 42], [75, 80, 37], 7],
    [[58, 34, 51], [63, 70, 57], 6],
  ];
  for (let i = 0; i < plates.length; i += 1) {
    const [p0, p1, w] = plates[i];
    for (let s = 0; s <= 44; s += 1) {
      const t = s / 44;
      const cx = Math.round(p0[0] + (p1[0] - p0[0]) * t);
      const cy = Math.round(p0[1] + (p1[1] - p0[1]) * t);
      const cz = Math.round(p0[2] + (p1[2] - p0[2]) * t);
      const hw = Math.max(1, Math.round(w * (1 - t * 0.65)));
      const fn = Math.floor(s / 9) % 3 === 0 ? specMirror : i % 2 === 0 ? specSteel : hemRed;
      g.box(cx - hw, cy, cz - 2, cx + hw, cy + 1, cz + 2, fn);
    }
  }

  g.ellipsoid(93, 11, 35, 8, 5, 7, hemRed);
  g.ellipsoid(26, 10, 60, 8, 5, 7, specSteel);

  return finalizeGrounded(id, g, ctx);
}

// ============================================================================
// Group B: 9 Oasis Founts, Date Palms, Golden Poplar & Redrock Arch (rule.index === 4)
// ============================================================================

// 8. c10_dsv_fruiting_date_palm_clump (asymmetric rocky oasis bank, zero coaster disk, LOD0 <= 158k, LOD1 <= 48k)
function buildFruitingDatePalmClumpV3(id, ctx) {
  const vs = 0.032;
  const g = grid(142, 126, 138, vs);
  const sand = duneSand(0xdcae62, 0xf0ca86);
  const loam = paint('plaster', 0x523c26);
  const sandstone = canyonStrata([0x9e5c2b, 0xc99655, 0xe8c488]);
  const water = paint('glaze', 0x28b5b8);
  const palmBark = (x, y, z) =>
    ((y + ((x + z) & 1) * 2) % 5 === 0 ? paint('ashlar', 0x4d311c) : paint('timber', 0x7a5333))(x, y, z);
  const frondDeep = paint('thatch', 0x2d6b32);
  const frondMid = paint('thatch', 0x4f9c3e);
  const frondLime = paint('thatch', 0x82c44b);
  const dateGold = paint('glaze', 0xe0851f);
  const dateRed = paint('glaze', 0xa62c24);

  // Asymmetric crescent rocky oasis bank & palm root-mound (deep concave SE & NW cutouts, zero disk)
  const bankSpurs = [
    { ax: 44, az: 54, bx: 72, bz: 66, w0: 15, w1: 19, h0: 8, h1: 13 },
    { ax: 72, az: 66, bx: 78, bz: 102, w0: 18, w1: 13, h0: 12, h1: 7 },
    { ax: 72, az: 66, bx: 106, bz: 58, w0: 16, w1: 12, h0: 11, h1: 9 },
  ];
  for (let z = 24; z <= 120; z += 1) {
    for (let x = 22; x <= 122; x += 1) {
      let bestH = -1;
      for (const sp of bankSpurs) {
        const vx = sp.bx - sp.ax;
        const vz = sp.bz - sp.az;
        const t = Math.max(0, Math.min(1, ((x - sp.ax) * vx + (z - sp.az) * vz) / (vx * vx + vz * vz)));
        const px = sp.ax + vx * t;
        const pz = sp.az + vz * t;
        const jag = Math.sin(x * 0.21 + z * 0.16) * 2.6 + Math.cos(x * 0.12 - z * 0.23) * 2.0;
        const halfW = sp.w0 + (sp.w1 - sp.w0) * t + jag;
        const dist = Math.hypot(x - px, z - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round((sp.h0 + (sp.h1 - sp.h0) * t) * Math.pow(frac, 0.5));
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 2) {
        const inSeep = Math.hypot(x - 86, z - 78) < 10 && bestH >= 4;
        if (inSeep) {
          fillCol(g, x, 0, 3, z, loam);
          fillCol(g, x, 4, 5, z, water);
        } else {
          fillCol(g, x, 0, bestH, z, bestH >= 9 ? loam : x > 86 ? sandstone : sand);
        }
      }
    }
  }

  // Jagged sandstone outcrop ledges & fibrous root buttresses
  g.box(94, 0, 50, 112, 13, 66, sandstone);
  g.ellipsoid(50, 7, 56, 9, 5, 7, frondMid);
  for (const [rx0, rz0, rx1, rz1] of [[68, 66, 54, 42], [68, 66, 86, 46], [62, 68, 38, 72], [68, 74, 88, 98]]) {
    strand(g, [[rx0, 11, rz0], [Math.round((rx0 + rx1) * 0.5), 6, Math.round((rz0 + rz1) * 0.5)], [rx1, 1, rz1]], palmBark, 2.2);
  }

  // Helper sculpting a diamond-scaled leaning date palm with arching pinnate fronds & ripe date clusters
  const growDatePalm = (pts, crownPt, frondLen, frondCount, rBase) => {
    strand(g, pts, palmBark, rBase);
    g.ellipsoid(crownPt[0], crownPt[1] - 3, crownPt[2], rBase + 1.8, 3.5, rBase + 1.8, palmBark);

    for (let b = 0; b < 4; b += 1) {
      const ba = b * (Math.PI / 2) + 0.4;
      const fx = Math.round(crownPt[0] + Math.cos(ba) * 6);
      const fz = Math.round(crownPt[2] + Math.sin(ba) * 6);
      strand(g, [crownPt, [fx, crownPt[1] - 3, fz], [fx, crownPt[1] - 11, fz]], b % 2 === 0 ? dateGold : dateRed, 2.1);
    }

    for (let i = 0; i < frondCount; i += 1) {
      const a = (i / frondCount) * Math.PI * 2 + (frondCount % 2) * 0.25;
      const upper = i % 2 === 0;
      const len = frondLen * (upper ? 0.94 : 1.04);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = -sa;
      const pz = ca;
      const spineFn = i % 3 === 0 ? frondLime : upper ? frondMid : frondDeep;

      let prev = crownPt;
      const segs = 9;
      for (let s = 1; s <= segs; s += 1) {
        const t = s / segs;
        const r = len * t;
        const rise = Math.sin(t * Math.PI * 0.76) * (upper ? 13 : 8) - t * t * (upper ? 9 : 15);
        const cur = [
          Math.round(crownPt[0] + ca * r),
          Math.round(crownPt[1] + rise),
          Math.round(crownPt[2] + sa * r),
        ];
        strand(g, [prev, cur], spineFn, t < 0.38 ? 1.5 : 1.1);
        if (s >= 2 && s <= 8 && s % 2 === 0) {
          const pinLen = Math.max(2, Math.round(7.0 * Math.sin(t * Math.PI)));
          const drop = Math.max(1, Math.round(pinLen * 0.55));
          const leafFn = s % 4 === 0 ? frondMid : frondDeep;
          strand(g, [cur, [Math.round(cur[0] + px * pinLen), cur[1] - drop, Math.round(cur[2] + pz * pinLen)]], leafFn, 0.9);
          strand(g, [cur, [Math.round(cur[0] - px * pinLen), cur[1] - drop, Math.round(cur[2] - pz * pinLen)]], leafFn, 0.9);
        }
        prev = cur;
      }
    }
  };

  growDatePalm([[68, 8, 66], [74, 38, 63], [83, 74, 60], [90, 108, 58]], [90, 108, 58], 45, 10, 4.2);
  growDatePalm([[62, 8, 68], [52, 32, 62], [43, 60, 54], [38, 84, 49]], [38, 84, 49], 34, 9, 3.5);
  growDatePalm([[69, 8, 74], [71, 26, 84], [73, 48, 94], [75, 66, 99]], [75, 66, 99], 33, 8, 3.0);

  return finalizeSingleGrounded(id, g, ctx);
}

// 9. c10_dsv_oasis_clear_stone_fount
function buildOasisClearStoneFountV3(id, ctx) {
  const vs = 0.034;
  const g = grid(142, 78, 138, vs);
  const sand = duneSand(0xdcae63, 0xf0cb89);
  const travertine = canyonStrata([0xc9934f, 0xe3b36d, 0xf0d5a3]);
  const redrock = canyonStrata([0x8f311b, 0xbd4c2a, 0xd9833b, 0xe8c48e]);
  const deepTeal = paint('glaze', 0x177380);
  const turquoise = paint('glaze', 0x2bb8bd);
  const foam = paint('ashlar', 0xdffaf7);
  const fern = paint('thatch', 0x3b853c);
  const lily = paint('thatch', 0x6abf4b);

  for (let z = 3; z <= 134; z += 1) {
    for (let x = 3; x <= 138; x += 1) {
      const nx = (x - 71) / 67;
      const nz = (z - 69) / 65;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const pd = Math.hypot((x - 75) / 44, (z - 73) / 40);
      if (pd < 0.84) {
        g.box(x, 0, z, x, 6, z, travertine);
        g.box(x, 7, z, x, 13, z, pd < 0.52 ? deepTeal : turquoise);
      } else if (pd < 1.04) {
        const rimH = 15 + Math.round(Math.sin(x * 0.18 + z * 0.14) * 2);
        g.box(x, 0, z, x, rimH, z, travertine);
      } else {
        const sandH = Math.max(2, Math.round((1 - d) * 24));
        g.box(x, 0, z, x, sandH, z, sand);
      }
    }
  }

  g.ellipsoid(42, 28, 42, 26, 24, 22, redrock);
  g.ellipsoid(36, 52, 38, 19, 23, 17, redrock);
  g.box(22, 62, 26, 50, 68, 48, travertine);

  g.box(43, 34, 42, 53, 52, 52, turquoise);
  g.box(46, 13, 49, 57, 36, 60, turquoise);
  strand(g, [[46, 51, 46], [50, 35, 53], [54, 14, 60]], foam, 2.2);
  g.ellipsoid(56, 13, 62, 9, 2, 8, foam);

  for (const [lx, lz] of [[78, 66], [90, 78], [68, 86]]) {
    g.ellipsoid(lx, 14, lz, 5.5, 1.0, 5.5, lily);
    g.ellipsoid(lx, 15, lz, 2.0, 1.6, 2.0, 0xf5698c);
  }
  for (const [fx, fz, fr] of [[108, 92, 11], [98, 106, 9], [40, 88, 10]]) {
    g.ellipsoid(fx, 18, fz, fr, 7, fr, fern);
  }

  return finalizeGrounded(id, g, ctx);
}

// 10. c10_dsv_dune_columnar_cactus (jagged desert flagstones & irregular gravel spurs, zero coaster disk)
function buildDuneColumnarCactusV3(id, ctx) {
  const vs = 0.030;
  const g = grid(124, 122, 120, vs);
  const sand = duneSand(0xdcae62, 0xf2cc88);
  const gravel = paint('ashlar', 0xa89274);
  const redrock = canyonStrata([0x993a22, 0xc7542e, 0xdba058]);
  const cactusBody = paint('scale', 0x2d8246);
  const cactusShade = paint('scale', 0x1b572e);
  const spineRidge = paint('ashlar', 0xe6e2d3);
  const bloomPink = paint('glaze', 0xf2577b);
  const bloomGold = paint('glaze', 0xfad648);

  // Asymmetric 3-pronged fractured desert flagstone & gravel ridge (zero circular base)
  const flagstoneArms = [
    { ax: 62, az: 60, bx: 94, bz: 36, w0: 17, w1: 12, h0: 13, h1: 8 },
    { ax: 62, az: 60, bx: 28, bz: 86, w0: 17, w1: 12, h0: 13, h1: 7 },
    { ax: 62, az: 60, bx: 30, bz: 34, w0: 14, w1: 10, h0: 12, h1: 10 },
  ];
  for (let z = 16; z <= 104; z += 1) {
    for (let x = 14; x <= 110; x += 1) {
      let bestH = -1;
      for (const arm of flagstoneArms) {
        const vx = arm.bx - arm.ax;
        const vz = arm.bz - arm.az;
        const t = Math.max(0, Math.min(1, ((x - arm.ax) * vx + (z - arm.az) * vz) / (vx * vx + vz * vz)));
        const px = arm.ax + vx * t;
        const pz = arm.az + vz * t;
        const jag = Math.sin(x * 0.25 + z * 0.17) * 2.5 + Math.cos(x * 0.14 - z * 0.27) * 1.9;
        const halfW = arm.w0 + (arm.w1 - arm.w0) * t + jag;
        const dist = Math.hypot(x - px, z - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round((arm.h0 + (arm.h1 - arm.h0) * t) * Math.pow(frac, 0.42));
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 2) {
        const fn = bestH >= 9 ? redrock : (x + z) % 7 < 3 ? gravel : sand;
        fillCol(g, x, 0, bestH, z, fn);
      }
    }
  }

  // Natural faceted sandstone outcrop boulders & companion blooming barrel cacti on outer spurs
  const stampFacetedRock = (rcx, rcz, rrx, rry, rrz, seed) => {
    const x0 = Math.max(2, Math.floor(rcx - rrx - 1));
    const x1 = Math.min(g.dimX - 3, Math.ceil(rcx + rrx + 1));
    const z0 = Math.max(2, Math.floor(rcz - rrz - 1));
    const z1 = Math.min(g.dimZ - 3, Math.ceil(rcz + rrz + 1));
    const y1 = Math.ceil(rry + 1);
    for (let y = 0; y <= y1; y += 1) {
      const ny = y / Math.max(1, rry);
      for (let z = z0; z <= z1; z += 1) {
        const nz = (z - rcz) / Math.max(1, rrz);
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - rcx) / Math.max(1, rrx);
          const facet = Math.sin(x * 0.42 + seed) * 0.14 + Math.cos(z * 0.48 - seed * 0.7) * 0.14;
          const octDist = Math.max(Math.abs(nx), Math.abs(nz)) * 0.52 + (Math.abs(nx) + Math.abs(nz)) * 0.34 + ny * 0.62 + facet;
          if (octDist <= 1.04 && ny <= 1.0) {
            g.set(x, y, z, ny > 0.78 ? sand(x, y, z) : redrock(x, y, z));
          }
        }
      }
    }
  };
  // Rear weathered sandstone boulder (replacing boxy rectangular orange-brown block)
  stampFacetedRock(32, 34, 9.5, 13.5, 7.8, 1.3);
  stampFacetedRock(42, 31, 4.2, 6.2, 3.8, 2.7);
  // Central fractured sandstone plinth hugging the main cactus root collar
  stampFacetedRock(62, 60, 12.8, 12.5, 11.2, 4.1);
  g.ellipsoid(92, 14, 37, 8.5, 9.5, 8.5, cactusBody);
  g.ellipsoid(92, 24, 37, 4, 2, 4, bloomGold);
  g.ellipsoid(30, 13, 84, 8, 9, 8, cactusBody);
  g.ellipsoid(30, 22, 84, 4, 2, 4, bloomPink);

  const stampRibbedColumn = (cx, cz, y0, y1, radius, withCrown = true) => {
    for (let y = y0; y <= y1; y += 1) {
      const taper = y > y1 - 7 ? Math.sqrt(Math.max(0.2, (y1 - y + 1) / 8)) : 1.0;
      const rBase = radius * taper;
      const lim = Math.ceil(rBase + 2);
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          const dist = Math.hypot(dx, dz);
          if (dist > rBase + 1.1) continue;
          const ang = Math.atan2(dz, dx);
          const flute = Math.cos(ang * 8);
          const rEff = rBase + flute * 0.85;
          if (dist <= rEff) {
            const isSpine = dist > rEff - 0.9 && flute > 0.65 && y % 4 === 0;
            const fn = isSpine ? spineRidge : flute < -0.2 ? cactusShade : cactusBody;
            g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
          }
        }
      }
    }
    if (withCrown) {
      for (let b = 0; b < 5; b += 1) {
        const ba = (b / 5) * Math.PI * 2;
        const bx = Math.round(cx + Math.cos(ba) * (radius * 0.48));
        const bz = Math.round(cz + Math.sin(ba) * (radius * 0.48));
        g.ellipsoid(bx, y1 + 1, bz, 2.5, 2.2, 2.5, b % 2 === 0 ? bloomPink : bloomGold);
      }
    }
  };

  stampRibbedColumn(62, 60, 11, 118, 9.2, true);
  const arms = [
    { yJoint: 44, dx: -1, dz: 0, reach: 28, topY: 96, r: 6.4 },
    { yJoint: 54, dx: 1, dz: 0, reach: 27, topY: 104, r: 6.2 },
    { yJoint: 48, dx: 0, dz: -1, reach: 26, topY: 92, r: 6.0 },
    { yJoint: 60, dx: 0, dz: 1, reach: 25, topY: 100, r: 5.8 },
  ];
  for (const arm of arms) {
    const elbowX = 62 + arm.dx * arm.reach;
    const elbowZ = 60 + arm.dz * arm.reach;
    strand(
      g,
      [
        [62, arm.yJoint, 60],
        [62 + arm.dx * Math.round(arm.reach * 0.6), arm.yJoint - 2, 60 + arm.dz * Math.round(arm.reach * 0.6)],
        [elbowX, arm.yJoint + 6, elbowZ],
      ],
      cactusBody,
      arm.r * 0.82
    );
    stampRibbedColumn(elbowX, elbowZ, arm.yJoint + 5, arm.topY, arm.r, true);
  }

  _w23aAttachAndPrune26(g);
  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (y > 20 && ((r > 175 && b > 95 && r > gr + 18) || (r > 195 && gr > 165 && b < 110))) return 'petal_blossom';
    if (gr > r + 6 && gr > b + 4) return 'foliage_leaf';
    if (y > 16 && r > 195 && gr > 190 && b > 175) return 'bark_rough';
    if (y <= 17 && ((r > 95 && gr < 105 && r > gr + 35) || (Math.abs(r - gr) < 24 && Math.abs(gr - b) < 30 && r < 185))) return 'stone';
    return 'sand';
  });
  return finalizeSingleGrounded(id, g, ctx);
}

// 11. c10_dsv_desert_tamarisk_thicket (asymmetric L-crescent dune ridge, gnarled roots, feathery drooping sprays & nodding pink plumes)
function buildDesertTamariskThicketV3(id, ctx) {
  const vs = 0.028;
  const g = grid(136, 92, 132, vs);
  const sand = duneSand(0xdcad62, 0xefc984);
  const sandShade = paint('plaster', 0xb68542);
  const saltFrost = paint('ashlar', 0xe6dfd0);
  const redBark = paint('timber', 0x6e2d36);
  const redBarkLight = paint('timber', 0x873d44);
  const foliageDeep = paint('thatch', 0x456341);
  const foliageMid = paint('thatch', 0x5c7f54);
  const foliageLight = paint('thatch', 0x7b9f6b);
  const plumeDeep = paint('silk', 0xc9527a);
  const plumeMid = paint('silk', 0xe27ea2);
  const plumeTip = paint('silk', 0xf6c4d6);

  const setColMat = (x, y, z, color, mat) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= g.dimX || yi < 0 || yi >= g.dimY || zi < 0 || zi >= g.dimZ) return;
    g.set(xi, yi, zi, typeof color === 'function' ? color(xi, yi, zi) : color, mat);
  };

  // Smooth tapered curved sweep helper with semantic material key
  const sweepCurved = (pts, r0, r1, colorFn, mat) => {
    for (let i = 1; i < pts.length; i += 1) {
      const a = pts[i - 1];
      const b = pts[i];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(2, Math.ceil(dist * 1.4));
      for (let s = 0; s <= steps; s += 1) {
        const u = s / steps;
        const gt = (i - 1 + u) / (pts.length - 1);
        const r = r0 + (r1 - r0) * gt;
        const px = a[0] + (b[0] - a[0]) * u;
        const py = a[1] + (b[1] - a[1]) * u;
        const pz = a[2] + (b[2] - a[2]) * u;
        const col = typeof colorFn === 'function' ? colorFn(px, py, pz, gt) : colorFn;
        if (r <= 0.65) {
          setColMat(px, py, pz, col, mat);
        } else {
          g.ellipsoid(px, py, pz, r, r, r, col, mat);
        }
      }
    }
  };

  // Asymmetric L-shaped wind-carved dune ridge & exposed root bank (grounded flush at y = 0)
  const duneArms = [
    { ax: 32, az: 84, bx: 68, bz: 62, w0: 13, w1: 18, h0: 7, h1: 17 },
    { ax: 68, az: 62, bx: 106, bz: 48, w0: 18, w1: 12, h0: 17, h1: 8 },
    { ax: 64, az: 66, bx: 84, bz: 98, w0: 13, w1: 9, h0: 12, h1: 5 },
  ];
  for (let z = 24; z <= 114; z += 1) {
    for (let x = 18; x <= 122; x += 1) {
      let bestH = -1;
      for (const arm of duneArms) {
        const vx = arm.bx - arm.ax;
        const vz = arm.bz - arm.az;
        const t = Math.max(0, Math.min(1, ((x - arm.ax) * vx + (z - arm.az) * vz) / (vx * vx + vz * vz)));
        const px = arm.ax + vx * t;
        const pz = arm.az + vz * t;
        const jag = Math.sin(x * 0.21 + z * 0.15) * 2.2 + Math.cos(x * 0.14 - z * 0.19) * 1.6;
        const halfW = arm.w0 + (arm.w1 - arm.w0) * t + jag;
        const dist = Math.hypot(x - px, z - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round((arm.h0 + (arm.h1 - arm.h0) * t) * Math.pow(frac, 0.58));
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 2) {
        const saltNoise = Math.sin(x * 0.41 + z * 0.37) * Math.cos(x * 0.23 - z * 0.29);
        const isSalt = bestH <= 3 && saltNoise > 0.45;
        const mat = isSalt ? 'stone' : 'sand';
        const fn = isSalt ? saltFrost : z > 78 && bestH < 10 ? sandShade : sand;
        for (let y = 0; y <= Math.min(g.dimY - 1, bestH); y += 1) {
          g.set(x, y, z, typeof fn === 'function' ? fn(x, y, z) : fn, mat);
        }
      }
    }
  }

  // Exposed gnarly crimson-brown surface roots gripping the dune crest & desert floor
  for (const [rx0, rz0, rx1, rz1] of [
    [68, 62, 42, 40],
    [68, 62, 96, 78],
    [46, 74, 24, 92],
    [90, 54, 114, 38],
    [74, 78, 88, 104],
  ]) {
    const mx = Math.round((rx0 + rx1) * 0.5 + (rx1 - rx0) * 0.08);
    const mz = Math.round((rz0 + rz1) * 0.5 - (rz1 - rz0) * 0.08);
    sweepCurved([[rx0, 14, rz0], [mx, 7, mz], [rx1, 1, rz1]], 2.1, 1.0, redBark, 'bark_rough');
  }

  // Helper: build an airy cluster of drooping feathery tamarisk foliage sprays + nodding tapering pink racemes
  const stampFeatherySprayCluster = (ox, oy, oz, dirAngle, scale, seedIdx) => {
    const frondCount = 5;
    for (let f = 0; f < frondCount; f += 1) {
      const fanOff = ((f - (frondCount - 1) * 0.5) / frondCount) * 1.9;
      const ang = dirAngle + fanOff + Math.sin(seedIdx * 2.1 + f) * 0.16;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const len = (11 + (f % 3) * 3.5) * scale;
      const lift = (5.5 + (f === 2 ? 3.5 : (f % 2) * 2.0)) * scale;
      const droop = (8.5 + (f % 2) * 3.5) * scale;

      const p0 = [ox, oy, oz];
      const p1 = [ox + ca * len * 0.42, oy + lift, oz + sa * len * 0.42];
      const p2 = [ox + ca * len * 0.85, oy + lift * 0.35 - droop * 0.35, oz + sa * len * 0.85];
      const p3 = [ox + ca * len * 1.08, oy - droop, oz + sa * len * 1.08];

      // Slender arching feathery frond spine
      sweepCurved(
        [p0, p1, p2, p3],
        1.15 * scale,
        0.52,
        (x, y, z, gt) => (gt < 0.35 ? foliageDeep : gt < 0.72 ? foliageMid : foliageLight),
        'foliage_leaf'
      );

      // Fine lateral feathery side-wisps along the frond for airy saltcedar texture
      for (let w = 0; w < 3; w += 1) {
        const wt = 0.28 + w * 0.24;
        const wx = p0[0] + (p2[0] - p0[0]) * wt;
        const wy = p0[1] + lift * (1 - wt * 0.5) - droop * wt * 0.25;
        const wz = p0[2] + (p2[2] - p0[2]) * wt;
        const sideSign = (w + f) % 2 === 0 ? 1 : -1;
        const pAng = ang + sideSign * 0.95;
        const wl = (4.5 - w * 0.6) * scale;
        sweepCurved(
          [
            [wx, wy, wz],
            [wx + Math.cos(pAng) * wl * 0.6, wy + 1.0 * scale, wz + Math.sin(pAng) * wl * 0.6],
            [wx + Math.cos(pAng) * wl, wy - 2.2 * scale, wz + Math.sin(pAng) * wl],
          ],
          0.75,
          0.45,
          w === 2 ? foliageLight : foliageMid,
          'foliage_leaf'
        );
      }

      // Tapering, gently arching/nodding soft pink-lilac flower plume emerging from alternate frond tips
      if (f === 1 || f === 2 || f === 3 || (seedIdx + f) % 3 === 0) {
        const pLen = (11 + (f % 2) * 3.0) * scale;
        const pp0 = [p1[0], p1[1] + 0.5, p1[2]];
        const pp1 = [p1[0] + ca * pLen * 0.48, p1[1] + 5.2 * scale, p1[2] + sa * pLen * 0.48];
        const pp2 = [p1[0] + ca * pLen * 0.92, p1[1] + 7.4 * scale, p1[2] + sa * pLen * 0.92];
        const pp3 = [p1[0] + ca * pLen * 1.24, p1[1] + 4.8 * scale, p1[2] + sa * pLen * 1.24];
        sweepCurved(
          [pp0, pp1, pp2, pp3],
          1.25 * scale,
          0.45,
          (x, y, z, gt) => (gt < 0.32 ? plumeDeep : gt < 0.7 ? plumeMid : plumeTip),
          'petal_blossom'
        );
      }
    }
  };

  // 8 gnarled arching crimson-barked tamarisk primary stems splitting into forked twigs
  const stemSpecs = [
    { bx: 68, bz: 62, ang: 0.25, reach: 24, topY: 50, sc: 1.05 },
    { bx: 52, bz: 72, ang: 2.35, reach: 26, topY: 44, sc: 0.95 },
    { bx: 84, bz: 55, ang: -0.65, reach: 25, topY: 48, sc: 1.0 },
    { bx: 64, bz: 65, ang: 1.45, reach: 22, topY: 54, sc: 0.92 },
    { bx: 76, bz: 76, ang: 0.95, reach: 24, topY: 46, sc: 0.94 },
    { bx: 44, bz: 78, ang: 2.95, reach: 20, topY: 40, sc: 0.86 },
    { bx: 94, bz: 51, ang: -0.15, reach: 21, topY: 42, sc: 0.88 },
    { bx: 60, bz: 60, ang: -1.85, reach: 23, topY: 52, sc: 0.96 },
  ];

  for (let i = 0; i < stemSpecs.length; i += 1) {
    const st = stemSpecs[i];
    const ca = Math.cos(st.ang);
    const sa = Math.sin(st.ang);
    const mid = [
      st.bx + ca * st.reach * 0.45 + Math.sin(i * 1.9) * 3.5,
      Math.round(25 + (i % 3) * 4),
      st.bz + sa * st.reach * 0.45 + Math.cos(i * 2.3) * 3.5,
    ];
    const tip = [
      st.bx + ca * st.reach,
      st.topY,
      st.bz + sa * st.reach,
    ];
    sweepCurved([[st.bx, 10, st.bz], mid, tip], 2.4, 1.1, (x, y, z, gt) => (gt < 0.6 ? redBark : redBarkLight), 'bark_rough');

    // Forked secondary twig arching slightly opposite/sideways
    const fAng = st.ang + (i % 2 === 0 ? 0.62 : -0.62);
    const fTip = [
      mid[0] + Math.cos(fAng) * 14 * st.sc,
      st.topY - 7 + (i % 3) * 3,
      mid[2] + Math.sin(fAng) * 14 * st.sc,
    ];
    sweepCurved([mid, fTip], 1.4, 0.75, redBarkLight, 'bark_rough');

    // Airy feathery drooping foliage & nodding pink plumes at both forked tips
    stampFeatherySprayCluster(tip[0], tip[1], tip[2], st.ang, st.sc, i);
    stampFeatherySprayCluster(fTip[0], fTip[1], fTip[2], fAng, st.sc * 0.82, i + 11);
  }

  // Central crown spray bridging the thicket naturally
  stampFeatherySprayCluster(68, 53, 63, 0.8, 1.05, 29);
  stampFeatherySprayCluster(66, 56, 61, 3.9, 0.92, 37);

  // Prune any stray disconnected leaf wisps so 0 floating voxels remain
  g.pruneFloatingVoxels({ policy: 'ground' });
  return finalizeSingleGrounded(id, g, ctx);
}

// 12. c10_dsv_rippled_sand_dune_crest
function buildRippledSandDuneCrestV3(id, ctx) {
  const vs = 0.038;
  const g = grid(154, 72, 134, vs);
  const windwardSand = duneSand(0xdfb164, 0xf5d28e);
  const slipfaceShade = paint('plaster', 0xb07c38);
  const crestGold = paint('ashlar', 0xf7dc9e);
  const redAshlar = canyonStrata([0x9c3b22, 0xc75832, 0xe0a862]);
  const desertGrass = paint('thatch', 0x6c8a3e);

  for (let x = 3; x <= 150; x += 1) {
    const u = (x - 77) / 73;
    const crestZ = 74 - Math.round(Math.cos(u * Math.PI * 0.85) * 16);
    const peakH = Math.max(10, Math.round(66 * Math.pow(Math.max(0, 1 - u * u * 0.86), 0.75)));
    for (let z = 3; z <= 130; z += 1) {
      const edgeFade = Math.min(1, Math.min(x - 3, 150 - x, z - 3, 130 - z) / 14);
      let h;
      let fn;
      if (z <= crestZ) {
        const t = (z - 3) / Math.max(1, crestZ - 3);
        const ripple = Math.round(Math.sin(z * 0.55 + Math.sin(x * 0.08) * 3.5) * 1.4);
        h = Math.round((4 + Math.pow(t, 1.35) * (peakH - 4) + ripple) * edgeFade);
        fn = Math.abs(z - crestZ) <= 2 ? crestGold : windwardSand;
      } else {
        const t = (z - crestZ) / Math.max(1, 130 - crestZ);
        h = Math.round((peakH * Math.pow(Math.max(0, 1 - t), 1.75) + 3) * edgeFade);
        fn = slipfaceShade;
      }
      if (h >= 2) {
        g.box(x, 0, z, x, Math.min(70, h), z, fn);
      }
    }
  }

  g.box(96, 2, 98, 120, 24, 116, redAshlar);
  g.box(98, 24, 100, 116, 28, 114, redAshlar);
  g.ellipsoid(52, 12, 106, 9, 7, 8, desertGrass);
  g.ellipsoid(86, 10, 112, 7, 6, 7, desertGrass);

  return finalizeGrounded(id, g, ctx);
}

// 13. c10_dsv_oasis_reed_water_pond
function buildOasisReedWaterPondV3(id, ctx) {
  const vs = 0.036;
  const g = grid(148, 94, 142, vs);
  const sand = duneSand(0xdcae62, 0xf0cb87);
  const darkMud = paint('plaster', 0x4a3724);
  const stepStone = paint('ashlar', 0xd9a862);
  const deepPond = paint('glaze', 0x16707d);
  const shallowPond = paint('glaze', 0x2ab5b8);
  const reedStalk = paint('thatch', 0x628a38);
  const reedPlume = paint('silk', 0xe8dab8);
  const cattail = paint('timber', 0x5c3620);

  for (let z = 3; z <= 138; z += 1) {
    for (let x = 3; x <= 144; x += 1) {
      const nx = (x - 74) / 70;
      const nz = (z - 71) / 67;
      const d = Math.hypot(nx, nz);
      if (d > 1.0) continue;
      const inMain = Math.hypot((x - 74) / 48, (z - 68) / 42) < 1.0;
      const inBite = Math.hypot((x - 76) / 28, (z - 104) / 22) < 0.85;
      if (inMain && !inBite) {
        const depth = Math.hypot((x - 74) / 36, (z - 64) / 30);
        g.box(x, 0, z, x, 5, z, darkMud);
        g.box(x, 6, z, x, 10, z, depth < 0.7 ? deepPond : shallowPond);
      } else {
        const nearShore = Math.hypot((x - 74) / 55, (z - 68) / 49) < 1.04;
        const h = Math.max(2, Math.round((1 - d * d) * 15 + (nearShore ? 0 : 2)));
        g.box(x, 0, z, x, h, z, nearShore ? darkMud : sand);
      }
    }
  }

  for (const [sx, sz] of [[54, 86], [68, 82], [82, 83], [96, 88]]) {
    g.ellipsoid(sx, 11, sz, 6.5, 2.2, 5.5, stepStone);
  }

  for (let i = 0; i < 34; i += 1) {
    const ang = Math.PI * 0.92 + (i / 33) * Math.PI * 1.18;
    const rad = 44 + (i % 3) * 4;
    const bx = Math.round(74 + Math.cos(ang) * rad * 1.05);
    const bz = Math.round(68 + Math.sin(ang) * rad * 0.92);
    const topY = 64 + (i % 5) * 6;
    const swayX = bx + Math.round(Math.sin(i * 0.7) * 5);
    const swayZ = bz - 3;
    strand(g, [[bx, 9, bz], [Math.round((bx + swayX) / 2), Math.round(topY * 0.55), bz - 1], [swayX, topY, swayZ]], reedStalk, 1.3);
    if (i % 3 === 0) {
      g.box(swayX - 1, topY - 10, swayZ - 1, swayX + 1, topY - 3, swayZ + 1, cattail);
    } else {
      strand(g, [[swayX, topY - 2, swayZ], [swayX + 3, topY + 8, swayZ - 2]], reedPlume, 1.8);
    }
  }

  return finalizeGrounded(id, g, ctx);
}

// 14. c10_dsv_twisted_golden_poplar (W08-C03: gnarly deep roots minY = -0.42m <= -0.38m, zero disk, LOD0 <= 150k, LOD1 <= 45k, boxes = 0)
function buildTwistedGoldenPoplarV3(id, ctx) {
  const vs = 0.035;
  const sink = 12; // 12 * 0.035m = 0.420m -> minY = -0.420m <= -0.38m!
  const g = grid(144, 138, 140, vs);
  const sand = calmDsvBlock(0xdfb065, 0.90, 1.10);
  const sandstone = calmDsvStrata([0x8f4922, 0xb87339, 0xdba865], 6);
  const bark = calmDsvBlock(0x573b26, 0.86, 1.14);
  const rootBark = calmDsvBlock(0x452d1c, 0.86, 1.12);
  const deadSnag = calmDsvBlock(0xd4ccc0, 0.90, 1.08);
  const leafDark = calmDsvBlock(0xa65c14, 0.90, 1.10);
  const leafAmber = calmDsvBlock(0xd4861c, 0.90, 1.10);
  const leafGold = calmDsvBlock(0xf2b829, 0.92, 1.08);
  const leafSun = calmDsvBlock(0xffde59, 0.93, 1.06);

  // Asymmetric 4-spur riverine sandstone & wind-blown sand root bank (zero circular disk, 0 g.box calls!)
  const bankArms = [
    { ax: 72, az: 70, bx: 36, bz: 52, w0: 15, w1: 9, h0: 8, h1: 4 },
    { ax: 72, az: 70, bx: 108, bz: 84, w0: 15, w1: 9, h0: 8, h1: 4 },
    { ax: 72, az: 70, bx: 60, bz: 108, w0: 14, w1: 9, h0: 8, h1: 4 },
    { ax: 72, az: 70, bx: 88, bz: 34, w0: 13, w1: 8, h0: 8, h1: 4 },
  ];
  for (let z = 20; z <= 120; z += 1) {
    for (let x = 22; x <= 122; x += 1) {
      const qx = x & ~3;
      const qz = z & ~3;
      let bestH = -1;
      for (const arm of bankArms) {
        const vx = arm.bx - arm.ax;
        const vz = arm.bz - arm.az;
        const t = Math.max(0, Math.min(1, ((qx - arm.ax) * vx + (qz - arm.az) * vz) / (vx * vx + vz * vz)));
        const px = arm.ax + vx * t;
        const pz = arm.az + vz * t;
        const halfW = arm.w0 + (arm.w1 - arm.w0) * t;
        const dist = Math.hypot(qx - px, qz - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round(((arm.h0 + (arm.h1 - arm.h0) * t) * Math.pow(frac, 0.5)) / 2) * 2;
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 2) {
        const y0 = bestH >= 6 ? 4 : 8;
        fillCol(g, x, y0, sink + bestH, z, bestH >= 6 ? sandstone : sand);
      }
    }
  }

  // Gnarled ancient desert poplar taproots & claw-like buttress roots plunging down to y = 0 (-0.42m!)
  const deepRoots = [
    [[72, sink + 18, 70], [56, sink + 7, 58], [40, 2, 46], [34, 0, 42]],
    [[72, sink + 18, 70], [88, sink + 7, 79], [104, 2, 88], [110, 0, 91]],
    [[72, sink + 18, 70], [64, sink + 6, 88], [56, 2, 104], [53, 0, 110]],
    [[72, sink + 18, 70], [81, sink + 6, 52], [90, 2, 36], [94, 0, 30]],
  ];
  for (const rPts of deepRoots) {
    strand(g, rPts, rootBark, 3.0);
  }
  for (let y = 0; y <= sink + 16; y += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (dx * dx + dz * dz <= 28) g.set(72 + dx, y, 70 + dz, rootBark(72 + dx, y, 70 + dz));
      }
    }
  }

  // Dragon-twisted fissured main poplar bole + wind-bleached silver deadwood snag arm
  strand(
    g,
    [
      [72, sink + 8, 70],
      [63, sink + 28, 66],
      [77, sink + 50, 73],
      [70, sink + 72, 69],
    ],
    bark,
    6.6
  );
  strand(g, [[66, sink + 34, 68], [41, sink + 46, 54], [20, sink + 60, 43]], deadSnag, 2.7);
  strand(g, [[41, sink + 46, 54], [29, sink + 64, 66]], deadSnag, 1.6);

  const paintCrown = (x, y, z, cy) => {
    const rel = y - cy;
    if (rel < -4) return leafDark(x, y, z);
    if (rel < 2) return leafAmber(x, y, z);
    if (rel < 6) return leafGold(x, y, z);
    return leafSun(x, y, z);
  };

  // 4-cell vertically coursed octagonal golden-autumn foliage dome helper (ultra-clean LOD0 & LOD1 greedy quads, zero flat pancake!)
  const stampPoplarDome = (tcx, tcy, tcz, rx, ry, rz) => {
    const qcx = Math.round(tcx / 2) * 2;
    const qcy = Math.round(tcy / 4) * 4;
    const qcz = Math.round(tcz / 2) * 2;
    const iry = Math.max(8, Math.round(ry / 4) * 4);
    for (let dy = -iry; dy <= iry; dy += 4) {
      const yt = Math.abs(dy) / (iry + 2);
      const scale = Math.sqrt(Math.max(0.22, 1 - yt * yt));
      const sx = Math.max(4, Math.round((rx * scale) / 2) * 2);
      const sz = Math.max(4, Math.round((rz * scale) / 2) * 2);
      const cut = Math.round((sx + sz) * 0.74);
      const maxSub = dy === iry ? 1 : 3;
      for (let dz = -sz; dz <= sz; dz += 1) {
        for (let dx = -sx; dx <= sx; dx += 1) {
          if (Math.abs(dx) + Math.abs(dz) > cut) continue;
          for (let subY = 0; subY <= maxSub; subY += 1) {
            const py = qcy + dy + subY;
            if (py >= 0 && py < g.dimY) {
              g.set(qcx + dx, py, qcz + dz, paintCrown(qcx + dx, py, qcz + dz, qcy));
            }
          }
        }
      }
    }
  };

  // 7 asymmetric multi-elevation golden-autumn boughs with airy lateral light gaps
  const boughs = [
    { ang: 0.12, reach: 42, yTop: 82, rx: 16, ry: 12, rz: 15 },
    { ang: 1.02, reach: 44, yTop: 94, rx: 17, ry: 12, rz: 16 },
    { ang: 1.92, reach: 41, yTop: 84, rx: 15, ry: 12, rz: 15 },
    { ang: 2.82, reach: 44, yTop: 98, rx: 17, ry: 12, rz: 16 },
    { ang: 3.74, reach: 39, yTop: 80, rx: 15, ry: 11, rz: 14 },
    { ang: 4.66, reach: 43, yTop: 92, rx: 16, ry: 12, rz: 15 },
    { ang: 5.50, reach: 40, yTop: 102, rx: 16, ry: 12, rz: 15 },
  ];

  for (let i = 0; i < boughs.length; i += 1) {
    const b = boughs[i];
    const ca = Math.cos(b.ang);
    const sa = Math.sin(b.ang);
    const midX = Math.round(71 + ca * b.reach * 0.52);
    const midZ = Math.round(69 + sa * b.reach * 0.52);
    const tipX = Math.round(71 + ca * b.reach);
    const tipZ = Math.round(69 + sa * b.reach);
    const tipY = sink + b.yTop;
    strand(
      g,
      [
        [71, sink + 56 + (i % 4) * 4, 69],
        [midX, tipY - 12, midZ],
        [tipX, tipY, tipZ],
      ],
      bark,
      2.6
    );
    stampPoplarDome(tipX, tipY + 2, tipZ, b.rx, b.ry, b.rz);
  }

  // Soaring off-center golden apex crown domes (reaching y = sink + 124 -> total height ~4.76m!)
  strand(g, [[70, sink + 70, 69], [75, sink + 98, 72], [76, sink + 110, 73]], bark, 3.0);
  stampPoplarDome(76, sink + 112, 73, 19, 12, 18);
  stampPoplarDome(64, sink + 102, 64, 15, 11, 14);

  return finalizeSubmergedPart1(id, g, ctx, sink * vs);
}

// 15. c10_dsv_camelthorn_scrub_patch (irregular multi-lobed wind-blown hummock & woody root network, zero disk)
function buildCamelthornScrubPatchV3(id, ctx) {
  const vs = 0.026;
  const g = grid(132, 62, 126, vs);
  const sand = duneSand(0xdcae62, 0xf0cb87);
  const gravel = paint('ashlar', 0x9c8b73);
  const redPebble = paint('ashlar', 0x9e4229);
  const stem = paint('timber', 0x5e4730);
  const scrubDeep = paint('thatch', 0x486635);
  const scrubOlive = paint('thatch', 0x6b8a4c);
  const scrubSage = paint('thatch', 0x8ca66a);
  const whiteSpine = paint('ashlar', 0xeae6da);

  // Asymmetric Y-shaped wind-blown sand hummock & root ridges connecting the 5 camelthorn shrubs (zero disk)
  const hummockArms = [
    { ax: 64, az: 60, bx: 28, bz: 74, w0: 14, w1: 11, h0: 9, h1: 5 },
    { ax: 64, az: 60, bx: 102, bz: 48, w0: 14, w1: 11, h0: 9, h1: 5 },
    { ax: 64, az: 60, bx: 56, bz: 98, w0: 13, w1: 10, h0: 8, h1: 4 },
    { ax: 64, az: 60, bx: 74, bz: 28, w0: 12, w1: 9, h0: 8, h1: 4 },
  ];
  for (let z = 14; z <= 112; z += 1) {
    for (let x = 14; x <= 118; x += 1) {
      let bestH = -1;
      for (const arm of hummockArms) {
        const vx = arm.bx - arm.ax;
        const vz = arm.bz - arm.az;
        const t = Math.max(0, Math.min(1, ((x - arm.ax) * vx + (z - arm.az) * vz) / (vx * vx + vz * vz)));
        const px = arm.ax + vx * t;
        const pz = arm.az + vz * t;
        const jag = Math.sin(x * 0.24 + z * 0.18) * 2.3 + Math.cos(x * 0.15 - z * 0.22) * 1.7;
        const halfW = arm.w0 + (arm.w1 - arm.w0) * t + jag;
        const dist = Math.hypot(x - px, z - pz);
        if (dist <= halfW) {
          const frac = 1 - dist / Math.max(1, halfW);
          const h = Math.round((arm.h0 + (arm.h1 - arm.h0) * t) * Math.pow(frac, 0.55));
          if (h > bestH) bestH = h;
        }
      }
      if (bestH >= 2) {
        const fn = (x * 5 + z * 3) % 19 === 0 ? gravel : sand;
        fillCol(g, x, 0, bestH, z, fn);
      }
    }
  }
  g.ellipsoid(26, 5, 76, 8, 4, 6, redPebble);
  g.ellipsoid(102, 5, 46, 8, 4, 6, gravel);

  // Exposed woody lateral root runners linking the 5 irregular lobed camelthorn shrubs
  const shrubs = [
    { cx: 64, cz: 60, h: 30, spread: 21, fn: scrubOlive, fn2: scrubDeep },
    { cx: 34, cz: 70, h: 24, spread: 16, fn: scrubDeep, fn2: scrubOlive },
    { cx: 94, cz: 50, h: 25, spread: 17, fn: scrubSage, fn2: scrubOlive },
    { cx: 58, cz: 92, h: 22, spread: 15, fn: scrubDeep, fn2: scrubSage },
    { cx: 73, cz: 32, h: 21, spread: 14, fn: scrubSage, fn2: scrubDeep },
  ];
  for (let si = 1; si < shrubs.length; si += 1) {
    const s = shrubs[si];
    strand(g, [[64, 7, 60], [Math.round((64 + s.cx) * 0.5), 6, Math.round((60 + s.cz) * 0.5)], [s.cx, 4, s.cz]], stem, 2.0);
  }

  // Helper: irregular feathery foliage tuft (flattened asymmetric jagged cluster, zero spherical globes)
  const stampAiryTuft = (tx, ty, tz, rx, ry, rz, fnA, fnB, seed) => {
    const x0 = Math.max(2, Math.floor(tx - rx - 1));
    const x1 = Math.min(g.dimX - 3, Math.ceil(tx + rx + 1));
    const y0 = Math.max(2, Math.floor(ty - ry - 1));
    const y1 = Math.min(g.dimY - 3, Math.ceil(ty + ry + 1));
    const z0 = Math.max(2, Math.floor(tz - rz - 1));
    const z1 = Math.min(g.dimZ - 3, Math.ceil(tz + rz + 1));
    for (let y = y0; y <= y1; y += 1) {
      const ny = (y - ty) / Math.max(1, ry);
      for (let z = z0; z <= z1; z += 1) {
        const nz = (z - tz) / Math.max(1, rz);
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - tx) / Math.max(1, rx);
          const jag = Math.sin(x * 0.85 + seed) * Math.cos(z * 0.78 - seed * 0.5) * 0.32;
          const d = nx * nx + ny * ny + nz * nz + jag;
          if (d > 0.96) continue;
          const fn = (y > ty || (x + z) % 3 === 0) ? fnA : fnB;
          g.set(x, y, z, fn(x, y, z));
        }
      }
    }
  };

  for (let si = 0; si < shrubs.length; si += 1) {
    const sh = shrubs[si];
    // Short gnarled main root crown rising from sand hummock
    strand(g, [[sh.cx, 2, sh.cz], [sh.cx + (si % 2 === 0 ? 1 : -1), 10, sh.cz + (si % 3 === 0 ? 1 : -1)]], stem, 2.6);
    const branchCount = 7;
    for (let b = 0; b < branchCount; b += 1) {
      const ang = (b / branchCount) * Math.PI * 2 + si * 0.73;
      const reach = sh.spread * (0.62 + ((b * 7 + si) % 5) * 0.11);
      const midR = reach * 0.48;
      const midY = 12 + ((b * 3 + si) % 4) * 2.2;
      const tipY = sh.h * (0.62 + ((b * 5 + si) % 4) * 0.11);
      const mx = Math.round(sh.cx + Math.cos(ang) * midR);
      const mz = Math.round(sh.cz + Math.sin(ang) * midR);
      const tx = Math.round(sh.cx + Math.cos(ang + Math.sin(b + si) * 0.18) * reach);
      const tz = Math.round(sh.cz + Math.sin(ang + Math.sin(b + si) * 0.18) * reach);
      // Exposed forked woody twig arching outward
      strand(g, [[sh.cx, 9, sh.cz], [mx, midY, mz], [tx, tipY, tz]], stem, 1.35);

      // Irregular layered airy foliage lobes clustered asymmetrically along outer twig
      stampAiryTuft(
        tx,
        tipY + 1.5,
        tz,
        5.8 + (b % 3) * 1.4,
        3.2 + (b % 2) * 1.2,
        4.6 + ((b + 1) % 3) * 1.3,
        b % 2 === 0 ? sh.fn : sh.fn2,
        sh.fn2,
        si * 13 + b * 5,
      );
      if (b % 2 === 0) {
        stampAiryTuft(
          Math.round((mx + tx) * 0.5),
          Math.round((midY + tipY) * 0.5) + 2.0,
          Math.round((mz + tz) * 0.5),
          4.8,
          2.6,
          4.2,
          sh.fn,
          sh.fn2,
          si * 19 + b * 7,
        );
      }

      // Crisp pale camelthorn twig spines & occasional rose-pink flower tufts
      const spX = tx + Math.round(Math.cos(ang) * 4);
      const spZ = tz + Math.round(Math.sin(ang) * 4);
      strand(g, [[tx, tipY + 1, tz], [spX, tipY + 6, spZ]], whiteSpine, 0.7);
      if (b % 2 === 1) {
        g.ellipsoid(tx + Math.round(Math.cos(ang) * 1.5), tipY + 4.2, tz + Math.round(Math.sin(ang) * 1.5), 1.9, 1.5, 1.9, b % 3 === 0 ? 0xd63b62 : 0xf27493);
      }
    }
    // Lower central airy tuft breaking up the woody crown center
    stampAiryTuft(sh.cx, Math.round(sh.h * 0.68), sh.cz, 6.4, 3.8, 5.6, sh.fn, sh.fn2, si * 31 + 3);
  }

  _w23aAttachAndPrune26(g);
  assignSemanticMaterials(g, (x, y, z, r, gr, b) => {
    if (gr > r + 6 && gr > b + 4) return 'foliage_leaf';
    if (y > 12 && r > 195 && gr > 190 && b > 180) return 'bark_rough';
    if (r > gr + 14 && r < 130 && gr < 95 && y > 3) return 'bark_rough';
    if (y <= 9 && ((r > 125 && gr < 95 && r > gr + 40) || (Math.abs(r - b) < 42 && r < 175))) return 'stone';
    return 'sand';
  });
  return finalizeSingleGrounded(id, g, ctx);
}

// 16. c10_dsv_redrock_natural_arch (W08-C03: deep asymmetric pier roots minY = -0.40m <= -0.35m, LOD0 <= 145k, LOD1 <= 44k, boxes = 0)
function buildRedrockNaturalArchV3(id, ctx) {
  const vs = 0.040;
  const sink = 10; // 10 * 0.040m = 0.400m -> minY = -0.400m <= -0.35m!
  const g = grid(162, 128, 110, vs);
  const sand = calmDsvBlock(0xdcae62, 0.90, 1.10);
  const strata = calmDsvStrata([0x4d251a, 0x66434e, 0xa33d22, 0xcc5630, 0xd98a3c, 0xe8b56d], 6);
  const caprock = calmDsvBlock(0xf2d9a6, 0.92, 1.08);
  const scrub = calmDsvBlock(0x5c7d3b, 0.88, 1.12);

  // Irregular fractured canyon floor apron + deep West & East pier bedrock roots extending to y = 0 (-0.40m, 0 g.box calls!)
  for (let z = 3; z <= 106; z += 1) {
    for (let x = 3; x <= 158; x += 1) {
      const qx = x & ~1;
      const qz = z & ~1;
      const nx = (qx - 81) / 77;
      const nz = (qz - 55) / 51;
      const ang = Math.atan2(nz, nx);
      const lobe = 0.94 + 0.08 * Math.sin(ang * 3 + 0.5);
      const d = Math.hypot(nx * 0.94, nz);
      if (d > lobe) continue;

      const nearPier = (qx < 58 || qx > 104) && Math.abs(qz - 55) < 38;
      const y0 = nearPier ? 0 : (d < 0.72 ? 5 : 8);
      const edge = Math.min(1, (lobe - d) * 3.8);
      const h = sink + Math.max(2, Math.round((8 * edge + Math.sin(qx * 0.10 + qz * 0.12) * 1.5) / 2) * 2);
      fillCol(g, x, y0, h, z, nearPier ? strata : sand);
    }
  }

  // Soaring wind-carved stratified redrock natural arch bridge via direct Z-scanlines (0 g.box calls!)
  for (let x = 10; x <= 151; x += 1) {
    const qx = x & ~3;
    const u = (qx - 80.5) / 70.5;
    const absU = Math.abs(u);
    const topY = sink + Math.round((114 - u * u * 22 + Math.sin(qx * 0.09) * 1.8) / 4) * 4;
    const botY = absU < 0.58
      ? sink + Math.round((78 - Math.pow(absU / 0.58, 2.1) * 68) / 4) * 4
      : sink + 4;
    const halfZ = Math.round((18 + absU * absU * 20) / 2) * 2;
    const cz = 55 + Math.round(Math.sin(u * 2.1) * 2) * 2;

    for (let y = Math.max(sink + 4, botY); y <= topY; y += 1) {
      const qy = y & ~3;
      const yRatio = (qy - botY) / Math.max(1, topY - botY);
      const stepLedge = Math.round(Math.sin(qy * 0.22) * 2);
      const wZ = Math.max(8, Math.round((halfZ * (1 - yRatio * 0.28) + stepLedge) / 4) * 4);
      const fn = y >= topY - 4 ? caprock : strata;
      fillZScan(g, x, y, cz - wZ, cz + wZ, fn);
    }
  }

  g.ellipsoid(32, sink + 16, 84, 12, 8, 10, strata);
  g.ellipsoid(130, sink + 15, 28, 13, 8, 10, strata);
  g.ellipsoid(48, sink + 12, 76, 8, 5, 7, scrub);
  g.ellipsoid(114, sink + 11, 36, 7, 5, 7, scrub);

  return finalizeSubmergedPart1(id, g, ctx, sink * vs);
}

// ============================================================================
// Part 1 Descriptor Upgrade Registry (16 entries; Part 2 entries remain untouched)
// ============================================================================

const V3_PART1_SPECS = Object.freeze({
  // A. 7 Micro-Landscape Props (small_props_culinary_relics)
  c10_dsv_bleached_bone_sand_mound: Object.freeze({ vs: PROP_VS, build: buildBleachedBoneSandMoundV3 }),
  c10_dsv_desert_rose_gypsum_cluster: Object.freeze({ vs: PROP_VS, build: buildDesertRoseGypsumClusterV3 }),
  c10_dsv_oasis_terracotta_flume: Object.freeze({ vs: FLUME_VS, build: buildOasisTerracottaFlumeV3 }),
  c10_dsv_wind_honeycomb_tafoni: Object.freeze({ vs: PROP_VS, build: buildWindHoneycombTafoniV3 }),
  c10_dsv_obsidian_blade_cluster: Object.freeze({ vs: PROP_VS, build: buildObsidianBladeClusterV3 }),
  c10_dsv_porous_pumice_scree_heap: Object.freeze({ vs: PROP_VS, build: buildPorousPumiceScreeHeapV3 }),
  c10_dsv_hematite_vein_outcrop: Object.freeze({ vs: PROP_VS, build: buildHematiteVeinOutcropV3 }),

  // B. 9 Oasis, Flora & Redrock Arch Landforms (flora_and_landforms)
  c10_dsv_fruiting_date_palm_clump: Object.freeze({ vs: 0.032, build: buildFruitingDatePalmClumpV3 }),
  c10_dsv_oasis_clear_stone_fount: Object.freeze({ vs: 0.034, build: buildOasisClearStoneFountV3 }),
  c10_dsv_dune_columnar_cactus: Object.freeze({ vs: 0.030, build: buildDuneColumnarCactusV3 }),
  c10_dsv_desert_tamarisk_thicket: Object.freeze({ vs: 0.028, build: buildDesertTamariskThicketV3 }),
  c10_dsv_rippled_sand_dune_crest: Object.freeze({ vs: 0.038, build: buildRippledSandDuneCrestV3 }),
  c10_dsv_oasis_reed_water_pond: Object.freeze({ vs: 0.036, build: buildOasisReedWaterPondV3 }),
  c10_dsv_twisted_golden_poplar: Object.freeze({ vs: 0.035, sinkCells: 12, build: buildTwistedGoldenPoplarV3 }),
  c10_dsv_camelthorn_scrub_patch: Object.freeze({ vs: 0.026, build: buildCamelthornScrubPatchV3 }),
  c10_dsv_redrock_natural_arch: Object.freeze({ vs: 0.040, sinkCells: 10, build: buildRedrockNaturalArchV3 }),
});

const V3_PART1_PRECOMPUTED_SPANS = Object.freeze({
  c10_dsv_bleached_bone_sand_mound: Object.freeze([113, 50, 87]),
  c10_dsv_desert_rose_gypsum_cluster: Object.freeze([83, 42, 64]),
  c10_dsv_fruiting_date_palm_clump: Object.freeze([129, 120, 120]),
  c10_dsv_dune_columnar_cactus: Object.freeze([93, 122, 75]),
  c10_dsv_desert_tamarisk_thicket: Object.freeze([125, 70, 91]),
  c10_dsv_camelthorn_scrub_patch: Object.freeze([101, 36, 94]),
  c10_dsv_oasis_terracotta_flume: Object.freeze([140, 77, 90]),
  c10_dsv_wind_honeycomb_tafoni: Object.freeze([111, 93, 81]),
  c10_dsv_obsidian_blade_cluster: Object.freeze([59, 71, 44]),
  c10_dsv_porous_pumice_scree_heap: Object.freeze([111, 53, 97]),
  c10_dsv_hematite_vein_outcrop: Object.freeze([111, 92, 87]),
  c10_dsv_oasis_clear_stone_fount: Object.freeze([135, 76, 131]),
  c10_dsv_rippled_sand_dune_crest: Object.freeze([144, 68, 118]),
  c10_dsv_oasis_reed_water_pond: Object.freeze([141, 94, 135]),
  c10_dsv_twisted_golden_poplar: Object.freeze([119, 138, 115]),
  c10_dsv_redrock_natural_arch: Object.freeze([153, 127, 98]),
});
const _measuredSpanCache = new Map();

function resolveMeasuredSpan(id, spec) {
  if (V3_PART1_PRECOMPUTED_SPANS[id]) return V3_PART1_PRECOMPUTED_SPANS[id];
  if (_measuredSpanCache.has(id)) return _measuredSpanCache.get(id);
  const sample = spec.build(id, {});
  const span = Object.freeze([
    Math.round((sample.bounds.max.x - sample.bounds.min.x) / spec.vs),
    Math.round((sample.bounds.max.y - sample.bounds.min.y) / spec.vs),
    Math.round((sample.bounds.max.z - sample.bounds.min.z) / spec.vs),
  ]);
  sample.dispose();
  _measuredSpanCache.set(id, span);
  return span;
}

export function upgradePart1DesertVolcanicEntry(entry) {
  const spec = V3_PART1_SPECS[entry.id];
  if (!spec) return entry;
  const span = resolveMeasuredSpan(entry.id, spec);
  const sinkM = spec.sinkCells ? +(spec.sinkCells * spec.vs).toFixed(5) : 0;
  if (sinkM > 0) {
    const [w, h, d] = span.map((n) => +(n * spec.vs).toFixed(5));
    const bounds = Object.freeze({
      min: Object.freeze({ x: -w / 2, y: -sinkM, z: -d / 2 }),
      max: Object.freeze({ x: w / 2, y: +(h - sinkM).toFixed(5), z: d / 2 }),
    });
    return upgrade(entry, spec.build, spec.vs, span, {
      allowSubmergedBelowZero: true,
      bounds,
    });
  }
  return upgrade(entry, spec.build, spec.vs, span);
}


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}

function assignSemanticMaterials(g, classify) {
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === 1) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
  g._semanticAssigned = true;
}
