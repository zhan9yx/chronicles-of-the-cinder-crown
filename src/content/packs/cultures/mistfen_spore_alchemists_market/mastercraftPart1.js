/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/mastercraftPart1.js
 * Wave 15 Carbon-05 雾沼水上百草市集与荧光孢子炼金铺文化包全量 V3 精雕模块（12/12 整包收官）：
 *   - 2 座雾沼青石桩苦竹连廊水上百草市集（vs = 0.060m，-2.40m 水下石桩）与百草悬壶炼药丹铺可租工坊（vs = 0.055m，-2.20m 水下石基，双层可步入净跨 > 10m x 8m）
 *   - 2 件樟木百眼药斗中药抓药柜台与紫铜葫芦曲颈百草精油蒸馏台（vs = 0.015m - 0.016m）
 *   - 4 件青纱垂帷苦竹防蚊采药斗笠（配竹编立架）、悬葫芦香囊蜡染百宝药围腰、青玉药杵驱瘴铜铃短杖与老苦竹共鸣筒七弦竹筝（配雕花琴架）（vs = 0.0060m - 0.0080m）
 *   - 2 道青瓷莲纹碗金银花蜜淋龟苓膏与竹编提梁陶壶五花祛湿凉茶（vs = 0.0045m - 0.0052m，严格单材质 1 DC）
 *   - 1 艘雾沼采药乌篷苦竹平底筏（vs = 0.025m，-0.35m 浅吃水九竹捆扎平底筏身）
 *   - 1 头 18 骨骼 quadruped 可动绑定雾沼荧光孢子巨蟾（vs = 0.020m，五段动态动作 idle/walk/run/attack/graze）
 */

import { buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  grid,
  lathe,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import { MISTFEN_POLITY_ID } from './mistfenMarketSpecs.js';
import * as la34FloatingBambooHerbBazaar from './la34_floating_bamboo_herb_bazaar.js';
import * as la34AlembicElixirApothecarion from './la34_alembic_elixir_apothecarion.js';
import * as at405FurnCopperGourdAlembicStill from './at4_05_furn_copper_gourd_alembic_still.js';

export { MASTER };

const MAT_SOLID = 1;
const MAT_ROOF = 'mat_cutaway_roof';
const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';
const MAT_COAL = 'emissive_coal';

/* ==========================================================================
 * 公共几何、无缝悬垂焊接、四足骨骼组件封合与雾沼石竹肌理辅助函数
 * ========================================================================== */

const modulo = (n, m) => ((n % m) + m) % m;

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function parseDyeHex(input, fallbackHex) {
  if (typeof input === 'number' && Number.isFinite(input)) return input & 0xffffff;
  if (typeof input === 'string') {
    const clean = input.trim().replace(/^#|^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) return parseInt(clean, 16) & 0xffffff;
  }
  return fallbackHex & 0xffffff;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_SOLID) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampInt(x + ox, 1, g.dimX - 2);
    const ly = clampInt(y + oy, 1, g.dimY - 2);
    const lz = clampInt(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

// 建筑分块石砌、苦竹樟木与乌篷芦席肌理（单块合并面 < 1.1m，彻底消除 FLAT_PATCH 并保持黄金顶点预算）
function bluestoneBlock(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.76),
    shadeColorHex(baseHex, 0.89),
    baseHex,
    shadeColorHex(baseHex, 1.10),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 11);
    const by = Math.floor(y / 6);
    const bz = Math.floor(z / 11);
    if (y % 6 === 0) return pal[(bx + bz) & 1];
    return pal[1 + modulo(bx * 3 + by * 5 + bz * 7, 3)];
  };
}

function mossyPilingStone(stoneHex, mossHex) {
  const st = bluestoneBlock(stoneHex);
  const ms = bluestoneBlock(mossHex);
  return (x, y, z) => {
    if (y >= 24 && y <= 38 && ((Math.floor(x / 5) + Math.floor(z / 5) + y) % 3 !== 0)) {
      return ms(x, y, z);
    }
    return (((y >> 3) + (x >> 4) + (z >> 4)) & 1) ? st(x, y, z) : ms(x, y, z);
  };
}

function bambooDeckShader(freshHex, weatheredHex) {
  const fPal = [
    shadeColorHex(freshHex, 0.78),
    freshHex,
    shadeColorHex(freshHex, 1.09),
  ];
  const wPal = [
    shadeColorHex(weatheredHex, 0.78),
    weatheredHex,
    shadeColorHex(weatheredHex, 1.08),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 12);
    const bz = Math.floor(z / 4);
    if (x % 12 === 0) return wPal[(bx + bz) & 1];
    const bank = (bx + bz) & 1 ? fPal : wPal;
    return bank[modulo(bx * 5 + bz * 3 + y, 3)];
  };
}

function limePlasterWall(baseHex, shadeHex) {
  const p0 = [
    shadeColorHex(baseHex, 0.86),
    baseHex,
    shadeColorHex(baseHex, 1.05),
  ];
  const p1 = [
    shadeColorHex(shadeHex, 0.84),
    shadeHex,
    shadeColorHex(shadeHex, 1.04),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 13);
    const by = Math.floor(y / 7);
    const bz = Math.floor(z / 13);
    if (y % 7 === 0) return p1[(bx + bz) & 1];
    const bank = ((bx + by + bz) & 1) === 0 ? p0 : p1;
    return bank[modulo(bx * 3 + by * 5 + bz * 7, 3)];
  };
}

function camphorTimber(baseHex) {
  const pal = [
    shadeColorHex(baseHex, 0.75),
    shadeColorHex(baseHex, 0.90),
    baseHex,
    shadeColorHex(baseHex, 1.09),
  ];
  return (x, y, z) => {
    const bx = Math.floor(x / 12);
    const by = Math.floor(y / 6);
    const bz = Math.floor(z / 12);
    if (y % 6 === 0) return pal[(bx + bz) & 1];
    return pal[1 + modulo(bx * 5 + by * 3 + bz * 7, 3)];
  };
}

function sedgeReedRoof(reedHex, sedgeHex) {
  const rPal = [
    shadeColorHex(reedHex, 0.78),
    reedHex,
    shadeColorHex(reedHex, 1.10),
  ];
  const sPal = [
    shadeColorHex(sedgeHex, 0.80),
    sedgeHex,
    shadeColorHex(sedgeHex, 1.08),
  ];
  return (x, y, z) => {
    const rz = Math.floor(z / 6);
    const rx = Math.floor((x + (rz & 1) * 5) / 11);
    const by = Math.floor(y / 7);
    if (z % 6 === 0) return sPal[(rx + by) & 1];
    const bank = (rx + rz) % 4 === 0 ? sPal : rPal;
    return bank[modulo(rx * 5 + rz * 3 + by, 3)];
  };
}

function chasedCopper(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.87));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function lockMistfenRoof(
  g,
  { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 7, roofMat = MAT_ROOF }
) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 && x <= x1 && z >= z0 && z <= z1 && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        g.box(x, Math.min(plate, low), z, x, Math.max(plate, low), z, wall, MAT_SOLID);
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      g.box(x, low, z, x, h + (Math.floor(Math.abs(z - cz)) % 5 === 0 ? 1 : 0), z, cover, roofMat);
    }
  }
}

function windowBayMistfen(g, x, y, z, wood, shutter, axis = 'z', side = 1) {
  if (axis === 'z') {
    const Z = (d) => z + side * d;
    for (let i = -8; i <= 8; i += 1) {
      const top = y + 13 + Math.round(Math.sqrt(Math.max(0, 64 - i * i)) * 0.45);
      g.clearBox(x + i, y, Z(-5), x + i, top, Z(2));
      g.box(x + i, y, Z(-4), x + i, top, Z(-4), i === 0 ? wood : 0xf4c66a, MAT_GLASS);
      g.box(x + i, top + 1, z, x + i, top + 2, Z(1), wood, MAT_SOLID);
      if (i % 4 === 0) g.box(x + i, y, Z(-3), x + i, top, Z(-3), wood, MAT_SOLID);
    }
    for (const j of [5, 10]) g.box(x - 8, y + j, Z(-3), x + 8, y + j, Z(-3), wood, MAT_SOLID);
    g.box(x - 10, y - 2, Z(-2), x + 10, y - 1, Z(2), wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(x + s * 9, y, z, x + s * 10, y + 15, Z(1), wood, MAT_SOLID);
      g.box(x + s * 11, y, z, x + s * 14, y + 14, Z(1), shutter, MAT_SOLID);
    }
  } else {
    const X = (d) => x + side * d;
    for (let i = -8; i <= 8; i += 1) {
      const top = y + 13 + Math.round(Math.sqrt(Math.max(0, 64 - i * i)) * 0.45);
      g.clearBox(X(-5), y, z + i, X(2), top, z + i);
      g.box(X(-4), y, z + i, X(-4), top, z + i, i === 0 ? wood : 0xf4c66a, MAT_GLASS);
      g.box(x, top + 1, z + i, X(1), top + 2, z + i, wood, MAT_SOLID);
      if (i % 4 === 0) g.box(X(-3), y, z + i, X(-3), top, z + i, wood, MAT_SOLID);
    }
    for (const j of [5, 10]) g.box(X(-3), y + j, z - 8, X(-3), y + j, z + 8, wood, MAT_SOLID);
    g.box(X(-2), y - 2, z - 10, X(2), y - 1, z + 10, wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(x, y, z + s * 9, X(1), y + 15, z + s * 10, wood, MAT_SOLID);
      g.box(x, y, z + s * 11, X(1), y + 14, z + s * 14, shutter, MAT_SOLID);
    }
  }
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) + Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function stampOctTowerSection(g, cx, cz, y0, y1, rOuter, rInner, colorFn, mat = MAT_SOLID) {
  const ir = Math.ceil(rOuter + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const oct = Math.max(adx, adz, (adx + adz) * 0.7071);
        if (oct <= rOuter && oct >= rInner) {
          const x = cx + dx;
          const z = cz + dz;
          g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
        }
      }
    }
  }
}

function quantizePainter(fn, sx = 2, sy = 2, sz = 2) {
  return (x, y, z) =>
    fn(
      Math.floor(x / sx) * sx,
      Math.floor(y / sy) * sy,
      Math.floor(z / sz) * sz
    );
}

function measureOccupiedBoundsAndCenter(g) {
  const { cells, dimX: X, dimZ: Z, _strideY: S, voxelSizeMeters: vs } = g;
  let minX = X;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = Z;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i]) continue;
    const x = i % X;
    const z = Math.floor(i / X) % Z;
    const y = Math.floor(i / S);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    sizeW: +((maxX - minX + 1) * vs).toFixed(4),
    sizeD: +((maxZ - minZ + 1) * vs).toFixed(4),
    vs,
  };
}

function makeSlopeFoundationMeta(mapper, originY) {
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  return Object.freeze({
    plinthDepthM: +(-originY).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: originY, z: -hd }),
      Object.freeze({ x: hw, y: originY, z: -hd }),
      Object.freeze({ x: -hw, y: originY, z: hd }),
      Object.freeze({ x: hw, y: originY, z: hd }),
    ]),
  });
}

function gridRectToMeters(mapper, x0, z0, x1, z1) {
  const mx0 = (x0 - mapper.cx) * mapper.vs;
  const mx1 = (x1 + 1 - mapper.cx) * mapper.vs;
  const mz0 = (z0 - mapper.cz) * mapper.vs;
  const mz1 = (z1 + 1 - mapper.cz) * mapper.vs;
  return Object.freeze({
    x: +((mx0 + mx1) * 0.5).toFixed(4),
    z: +((mz0 + mz1) * 0.5).toFixed(4),
    hx: +Math.max(0.08, (mx1 - mx0) * 0.5).toFixed(4),
    hz: +Math.max(0.08, (mz1 - mz0) * 0.5).toFixed(4),
  });
}

function measureGridOffsets(g) {
  const m = measureOccupiedBoundsAndCenter(g);
  return {
    offX: -m.cx * g.voxelSizeMeters,
    offY: -(m.minY * g.voxelSizeMeters),
    offZ: -m.cz * g.voxelSizeMeters,
  };
}

function meshSubGridInFullFrame(subGrid, fullOffsets) {
  const subOffsets = measureGridOffsets(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return { positions, normals, colors, indices };
}

function buildMistfenArticulatedHandle(id, fullGrid, bodyGrid, partEntries, ctx = {}) {
  const fullHandle = finalizeMistfenHandle(id, fullGrid, ctx);
  if ('lodLevel' in ctx) {
    return fullHandle;
  }
  const fullOffsets = measureGridOffsets(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshSubGridInFullFrame(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    },
    ...partEntries.map((part) => ({
      name: part.node,
      geometry: meshSubGridInFullFrame(part.grid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    })),
  ];
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    children,
    stats: fullHandle.stats,
    userData: fullHandle.object3D.userData,
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

function makeAvatarGripSocket(socketId, parentBoneId, pos, quat = { x: 0, y: 0, z: 0, w: 1 }) {
  const len = Math.hypot(quat.x, quat.y, quat.z, quat.w) || 1;
  const x = +(quat.x / len).toFixed(6);
  const y = +(quat.y / len).toFixed(6);
  const z = +(quat.z / len).toFixed(6);
  const w = +(quat.w / len).toFixed(6);
  const xx = x * x;
  const yy = y * y;
  const zz = z * z;
  const xy = x * y;
  const xz = x * z;
  const yz = y * z;
  const wx = w * x;
  const wy = w * y;
  const wz = w * z;
  const localMatrix = Object.freeze([
    +(1 - 2 * (yy + zz)).toFixed(6),
    +(2 * (xy + wz)).toFixed(6),
    +(2 * (xz - wy)).toFixed(6),
    0,
    +(2 * (xy - wz)).toFixed(6),
    +(1 - 2 * (xx + zz)).toFixed(6),
    +(2 * (yz + wx)).toFixed(6),
    0,
    +(2 * (xz + wy)).toFixed(6),
    +(2 * (yz - wx)).toFixed(6),
    +(1 - 2 * (xx + yy)).toFixed(6),
    0,
    +pos.x.toFixed(5),
    +pos.y.toFixed(5),
    +pos.z.toFixed(5),
    1,
  ]);
  return Object.freeze({
    socketId,
    id: socketId,
    parentBoneId,
    bone: parentBoneId,
    position: Object.freeze({ x: +pos.x.toFixed(5), y: +pos.y.toFixed(5), z: +pos.z.toFixed(5) }),
    rotation: Object.freeze({ x, y, z, w }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix,
    matrix: localMatrix,
  });
}

function makeFrontInteractionSocket({
  id,
  entityId,
  part = null,
  actionId = 'store',
  labelZh = '拉开百草药屉',
  exitLabelZh = '合上百草药屉',
  x = 0,
  zApproach = 0.74,
  zContact = 0.46,
  zExit = 0.90,
}) {
  const unitQuat = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
  return Object.freeze({
    id,
    entityId,
    floorId: 0,
    ...(part ? { part } : {}),
    actionId,
    labelZh,
    exitLabelZh,
    approachLocal: Object.freeze({
      position: Object.freeze({ x: +x.toFixed(4), y: 0, z: +zApproach.toFixed(4) }),
      rotation: unitQuat,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: +x.toFixed(4), y: 0, z: +zContact.toFixed(4) }),
      rotation: unitQuat,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: +x.toFixed(4), y: 0, z: +zExit.toFixed(4) }),
      rotation: unitQuat,
    }),
    actorAnchor: 'feet',
    approachRadius: 1.0,
    facingTolerance: 0.65,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

function lockSolidMistfenRoof(
  g,
  { x0, x1, z0, z1, plate, rise, hip = false, kick = 0, sag = 0, cover, wall, over = 4, roofMat = MAT_SOLID }
) {
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const isCoverFn = typeof cover === 'function';
  const isWallFn = typeof wall === 'function';
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inFootprint = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inFootprint && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (inFootprint) {
        const yLo = Math.min(plate, low);
        const yHi = Math.max(plate, low);
        for (let y = yLo; y <= yHi; y += 1) {
          g.set(x, y, z, isWallFn ? wall(x, y, z) : wall, MAT_SOLID);
        }
        if (edge) {
          (g.roofSeams ??= []).push([x, z, plate, h]);
        }
      }
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, isCoverFn ? cover(x, y, z) : cover, roofMat);
      }
    }
  }
  // Projecting eave corbel rafter beams every ~28 cells for crisp 3D relief with clean LOD1 shell quads
  for (let x = x0 + 8; x <= x1 - 10; x += 28) {
    const hN = at(x, z0 - over + 1);
    const hS = at(x, z1 + over - 1);
    g.box(x, hN - 2, z0 - over + 1, x + 3, hN - 1, z0, wall, MAT_SOLID);
    g.box(x, hS - 2, z1, x + 3, hS - 1, z1 + over - 1, wall, MAT_SOLID);
  }
  for (let z = z0 + 10; z <= z1 - 12; z += 28) {
    const hW = at(x0 - over + 1, z);
    const hE = at(x1 + over - 1, z);
    g.box(x0 - over + 1, hW - 2, z, x0, hW - 1, z + 3, wall, MAT_SOLID);
    g.box(x1, hE - 2, z, x1 + over - 1, hE - 1, z + 3, wall, MAT_SOLID);
  }
}

function windowBayRelief(g, x, y, z, wood, shutter, paneCol, axis = 'z', side = 1) {
  if (axis === 'z') {
    const Z = (d) => z + side * d;
    g.clearBox(x - 6, y, Math.min(Z(-2), Z(0)), x + 6, y + 13, Math.max(Z(-2), Z(0)));
    g.box(x - 6, y, Z(-3), x + 6, y + 13, Z(-3), paneCol, MAT_SOLID);
    // Flush-framed projecting sill, lintel hood & flanking shutter panels (+2 cells relief, 2-cell aligned)
    g.box(x - 10, y - 2, Math.min(z, Z(2)), x + 10, y - 1, Math.max(z, Z(2)), wood, MAT_SOLID);
    g.box(x - 10, y + 14, Math.min(z, Z(2)), x + 10, y + 15, Math.max(z, Z(2)), wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(x + s * 7, y, Math.min(z, Z(2)), x + s * 10, y + 13, Math.max(z, Z(2)), shutter, MAT_SOLID);
    }
  } else {
    const X = (d) => x + side * d;
    g.clearBox(Math.min(X(-2), X(0)), y, z - 6, Math.max(X(-2), X(0)), y + 13, z + 6);
    g.box(X(-3), y, z - 6, X(-3), y + 13, z + 6, paneCol, MAT_SOLID);
    g.box(Math.min(x, X(2)), y - 2, z - 10, Math.max(x, X(2)), y - 1, z + 10, wood, MAT_SOLID);
    g.box(Math.min(x, X(2)), y + 14, z - 10, Math.max(x, X(2)), y + 15, z + 10, wood, MAT_SOLID);
    for (const s of [-1, 1]) {
      g.box(Math.min(x, X(2)), y, z + s * 7, Math.max(x, X(2)), y + 13, z + s * 10, shutter, MAT_SOLID);
    }
  }
}

function stampBambooBraceZ(g, x0, y0, x1, y1, zFace, colorFn) {
  const ext = zFace > 90 ? 1 : -1;
  g.box(x0, y1 - 6, zFace, x0 + 5, y1, zFace + ext, colorFn, MAT_SOLID);
  g.box(x1 - 5, y1 - 6, zFace, x1, y1, zFace + ext, colorFn, MAT_SOLID);
}

function stampBambooBraceX(g, z0, y0, z1, y1, xFace, colorFn) {
  const ext = xFace > 90 ? 1 : -1;
  g.box(xFace, y1 - 6, z0, xFace + ext, y1, z0 + 5, colorFn, MAT_SOLID);
  g.box(xFace, y1 - 6, z1 - 5, xFace + ext, y1, z1, colorFn, MAT_SOLID);
}

function finalizeMistfenHandle(id, g, ctx = {}, extra = {}, originY = 0) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  ctx.inspectGrid?.(g, 'root');
  const h = buildCraftAssetHandle(id, g, { lodLevel: ctx.lodLevel });

  if (originY !== 0) {
    for (const buf of h.object3D.buffers || []) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = +(pos[i] + originY).toFixed(5);
      }
    }
    const shifted = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + originY).toFixed(5),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + originY).toFixed(5),
        z: h.bounds.max.z,
      },
    };
    h.bounds = shifted;
    h.object3D.bounds = shifted;
  }

  let roofMeshRef = null;
  for (const ch of h.object3D.children || []) {
    ch.visible = true;
    if (ch.materialKey === MAT_ROOF) {
      roofMeshRef = ch;
      if (ctx?.cutawayRoof === true) ch.visible = false;
    }
  }

  Object.assign(h, { craftTier: MASTER, ...extra });
  Object.assign(h.object3D, { name: id, craftTier: MASTER });
  h.object3D.userData = {
    ...h.object3D.userData,
    assetId: id,
    craftTier: MASTER,
    hasBakedAO: true,
    stats: h.stats,
    domain: 'cultures',
    polityId: MISTFEN_POLITY_ID,
    ...(roofMeshRef
      ? {
          roofMesh: roofMeshRef,
          setRoofCutaway(hideRoof) {
            roofMeshRef.visible = !hideRoof;
          },
        }
      : {}),
  };
  return h;
}

/* ==========================================================================
 * 一、水上百草市集与悬壶炼药可租工坊（2 座，buildings_and_architecture）
 * ========================================================================== */

/**
 * 1. 雾沼青石桩苦竹连廊水上百草市集 (c4_mf_bld_floating_bamboo_herb_bazaar)
 * vs = 0.0600m（40 格 * 0.06m = -2.4000m 水下苍苔青石桩基，严格对齐契约 min.y === -2.4）：
 * L 形水上百草交易连廊市集（civicStructureMeta: plaza_pavilion_stall）：
 * 水下苍苔青石淤泥承台与林立青石防潮水桩，水线之上铺设宽阔苦竹吊脚栈桥与靠船石阶码头，
 * 北翼长廊设敞轩鲜药交易摊棚、百草竹篓与青瓷药坛，东南转角耸立双层重檐八角验药钟鼓草亭，
 * 檐下挑挂驱瘴艾草纸灯笼与蓼蓝蜡染百草市集竖幡（drape）。
 */
function buildFloatingBambooHerbBazaarV3(id, ctx) {
  const VS = 0.0600;
  const ORIGIN_Y = -2.4;
  const W = 180;
  const H = 142;
  const D = 152;
  const grade = 40; // -2.40m + 40 * 0.06m = 0.00m 水上栈桥甲板面
  const g = grid(W, H, D, VS);

  const bluestone = bluestoneBlock(0x3b4743);
  const mossyStone = mossyPilingStone(0x4c5b55, 0x4b6948);
  const bambooDeck = bambooDeckShader(0x788c56, 0x627046);
  const camphor = camphorTimber(0x735238);
  const darkCamphor = camphorTimber(0x4f3623);
  const limeWall = limePlasterWall(0xd6d2c2, 0xbdb7a4);
  const reedRoof = sedgeReedRoof(0x594636, 0x3d3229);
  const indigoCloth = paint('silk', 0x294163);
  const batikBlue = paint('silk', 0x41628a);
  const celadon = paint('glaze', 0x8cc2ad);
  const copper = chasedCopper(0xb5693d);
  const herbGreen = paint('thatch', 0x5c8f60);
  const blossomGold = paint('glaze', 0xe6af4b);

  // 1. 水下 -2.40m 河床青石整体防冲刷地梁网与阵列式苍苔青石方桩（y = 0..39，确保 100% 单连通接地）
  g.box(10, 0, 10, 168, 7, 94, bluestone, MAT_SOLID);
  g.box(104, 0, 88, 170, 7, 142, bluestone, MAT_SOLID);
  g.box(16, 0, 92, 104, 5, 134, bluestone, MAT_SOLID);

  for (let px = 14; px <= 164; px += 20) {
    for (let pz = 14; pz <= 88; pz += 22) {
      g.box(px - 3, 7, pz - 3, px + 3, 37, pz + 3, mossyStone, MAT_SOLID);
      g.box(px - 4, 34, pz - 4, px + 4, 37, pz + 4, bluestone, MAT_SOLID);
    }
  }
  for (let px = 110; px <= 166; px += 18) {
    for (let pz = 104; pz <= 138; pz += 17) {
      g.box(px - 3, 7, pz - 3, px + 3, 37, pz + 3, mossyStone, MAT_SOLID);
      g.box(px - 4, 34, pz - 4, px + 4, 37, pz + 4, bluestone, MAT_SOLID);
    }
  }
  // 西南浅滩采药筏靠泊石阶码头与苦竹系缆桩（x = 24..96, z = 92..126）
  for (let step = 0; step < 5; step += 1) {
    const sy = 24 + step * 3;
    g.box(34, 5, 92 + step * 5, 86, sy, 97 + step * 5, mossyStone, MAT_SOLID);
  }
  for (const bxMoor of [28, 92]) {
    g.box(bxMoor - 2, 5, 118, bxMoor + 2, 50, 122, darkCamphor, MAT_SOLID);
    g.box(bxMoor - 3, 47, 117, bxMoor + 3, 49, 123, copper, MAT_METAL);
  }

  // 2. 水线之上苦竹横梁龙骨（y = 37..38）与宽阔 L 形苦竹连廊栈桥面板（y = 39..40）
  g.box(8, 37, 8, 170, 38, 96, darkCamphor, MAT_SOLID);
  g.box(102, 37, 88, 172, 38, 144, darkCamphor, MAT_SOLID);
  g.box(10, 39, 10, 168, 40, 94, bambooDeck, MAT_SOLID);
  g.box(104, 39, 88, 170, 40, 142, bambooDeck, MAT_SOLID);

  // 临水苦竹矮栏杆（留出南向码头登岸豁口 x = 40..80）
  for (const rx of [12, 36, 84, 102]) {
    g.box(rx, 41, 93, rx + 2, 52, 94, darkCamphor, MAT_SOLID);
  }
  g.box(12, 49, 93, 38, 50, 94, bambooDeck, MAT_SOLID);
  g.box(84, 49, 93, 104, 50, 94, bambooDeck, MAT_SOLID);
  g.box(104, 49, 94, 105, 50, 140, bambooDeck, MAT_SOLID);
  for (let rz = 98; rz <= 138; rz += 13) {
    g.box(104, 41, rz, 105, 52, rz + 2, darkCamphor, MAT_SOLID);
  }

  // 3. 北翼百草大棚半围合白灰竹骨后墙（z = 12..16）、山墙立柱与雕花格扇木窗（y = 41..90）
  g.box(12, 41, 12, 166, 52, 16, bluestone, MAT_SOLID);
  g.box(12, 53, 12, 166, 88, 16, limeWall, MAT_SOLID);
  g.box(12, 41, 12, 16, 88, 86, limeWall, MAT_SOLID);
  g.box(162, 41, 12, 166, 88, 140, limeWall, MAT_SOLID);

  for (const wx of [40, 84, 128]) {
    windowBayMistfen(g, wx, 58, 12, darkCamphor, bambooDeck, 'z', -1);
  }
  windowBayMistfen(g, 12, 58, 48, darkCamphor, bambooDeck, 'x', -1);
  windowBayMistfen(g, 166, 58, 48, darkCamphor, bambooDeck, 'x', 1);
  windowBayMistfen(g, 166, 58, 108, darkCamphor, bambooDeck, 'x', 1);

  // 敞廊樟木粗柱阵列与额枋雀替（支撑重檐芦席大屋顶，留出南北与东西宽敞贯通交易走道）
  for (const px of [14, 52, 90, 126, 162]) {
    for (const pz of [14, 84]) {
      g.box(px, 41, pz, px + 3, 88, pz + 3, darkCamphor, MAT_SOLID);
      g.box(px - 2, 82, pz - 1, px + 5, 86, pz + 4, camphor, MAT_SOLID);
    }
  }
  g.box(12, 85, 83, 166, 88, 87, darkCamphor, MAT_SOLID);
  g.box(12, 85, 12, 166, 88, 16, darkCamphor, MAT_SOLID);

  // 4. 北翼室内四座樟木百草鲜药摊案、竹编药篓、青瓷药瓮与悬挑蓼蓝遮阳布篷（drape）
  for (const [sx0, sx1, herbCol] of [
    [22, 46, herbGreen],
    [96, 122, blossomGold],
  ]) {
    g.box(sx0, 41, 22, sx1, 53, 34, camphor, MAT_SOLID);
    g.box(sx0 - 1, 53, 21, sx1 + 1, 54, 35, darkCamphor, MAT_SOLID);
    for (let bx = sx0 + 3; bx <= sx1 - 6; bx += 8) {
      lathe(g, bx + 2, 28, [[55, 2.4], [58, 3.0], [60, 2.6]], bambooDeck, MAT_SOLID);
      g.ellipsoid(bx + 2, 61, 28, 2.4, 1.5, 2.4, herbCol, MAT_SOLID);
    }
    lathe(g, sx1 - 3, 27, [[55, 2.0], [59, 2.8], [62, 1.8], [63, 2.1]], celadon, MAT_SOLID);
  }

  // 廊檐挑挂蓼蓝蜡染百草市旗（drape + weldLatestDrape）与防瘴艾草暖光纸灯笼
  for (const fx of [34, 108]) {
    drape(
      g,
      12,
      18,
      (iu, iv) => [
        clampInt(fx - 6 + iu, 10, W - 10),
        clampInt(84 - iv, 62, 86),
        clampInt(87 + Math.sin((iv / 18) * Math.PI) * 1.8, 10, D - 10),
      ],
      (x, y, z) => ((x + y) % 5 === 0 ? batikBlue(x, y, z) : indigoCloth(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 12, 18, [0, 0, -1], indigoCloth, MAT_SOLID);
  }
  for (const lx of [53, 89, 129]) {
    g.box(lx, 78, 88, lx + 1, 85, 91, darkCamphor, MAT_SOLID);
    lathe(g, lx, 91, [[72, 1.8], [75, 2.8], [78, 1.8]], 0xf5be58, MAT_COAL);
  }

  // 5. 东南转角双层八角重檐验药钟鼓草亭（focalBox，x = 108..166, z = 88..140, y = 41..138）
  const tcx = 137;
  const tcz = 114;
  for (const [ox, oz] of [[-20, -18], [20, -18], [-20, 18], [20, 18]]) {
    g.box(tcx + ox - 2, 41, tcz + oz - 2, tcx + ox + 2, 92, tcz + oz + 2, darkCamphor, MAT_SOLID);
  }
  // 亭心青石验药秤台与青铜百草药鼎
  stampBevelPlinth(g, tcx - 10, 41, tcz - 8, tcx + 10, 46, tcz + 8, 3, bluestone, MAT_SOLID);
  lathe(g, tcx, tcz, [[47, 3.5], [51, 5.2], [55, 4.4], [57, 4.8]], copper, MAT_METAL);
  g.ellipsoid(tcx, 58, tcz, 3.2, 1.4, 3.2, 0x66e0c2, MAT_GLASS);

  // 八角二层望江药阁腰檐与木格围栏（y = 88..118）
  lockMistfenRoof(g, {
    x0: 108,
    x1: 166,
    z0: 86,
    z1: 140,
    plate: 88,
    rise: 13,
    hip: true,
    kick: 3,
    cover: reedRoof,
    wall: darkCamphor,
    over: 5,
    roofMat: MAT_ROOF,
  });
  stampOctTowerSection(g, tcx, tcz, 97, 118, 16, 12, camphor, MAT_SOLID);
  for (const [wx, wz] of [[0, 14], [0, -14], [14, 0], [-14, 0]]) {
    g.box(tcx + wx - 2, 103, tcz + wz - 2, tcx + wx + 2, 113, tcz + wz + 2, 0xf6c96b, MAT_GLASS);
  }
  lockMistfenRoof(g, {
    x0: tcx - 16,
    x1: tcx + 16,
    z0: tcz - 16,
    z1: tcz + 16,
    plate: 118,
    rise: 13,
    hip: true,
    kick: 2,
    cover: reedRoof,
    wall: darkCamphor,
    over: 4,
    roofMat: MAT_ROOF,
  });
  // 亭顶青瓷葫芦宝顶（y = 132..138 < H=142）
  lathe(g, tcx, tcz, [[132, 3.0], [135, 1.8], [137, 2.2], [138, 1.0]], celadon, MAT_SOLID);

  // 6. 北翼百草大棚主坡顶（plate = 88, rise = 22 -> 峰值 113）
  lockMistfenRoof(g, {
    x0: 12,
    x1: 166,
    z0: 12,
    z1: 86,
    plate: 88,
    rise: 22,
    hip: false,
    kick: 3,
    cover: reedRoof,
    wall: limeWall,
    over: 6,
    roofMat: MAT_ROOF,
  });

  // 7. 确保主市集南北与东西贯通步入走廊（clearPassage: x = 58..86, y = 41..80, z = 20..92）零障碍物
  g.box(56, 39, 18, 88, 40, 94, bambooDeck, MAT_SOLID);
  g.clearBox(58, 41, 20, 86, 80, 94);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: '雾沼浅水航道青石桩苦竹连廊水上百草鲜药市集与八角验药重檐亭',
    deck: { x0: 16, x1: 162, z0: 18, z1: 90, y: grade },
    clearPassage: { x0: 58, x1: 86, y0: grade + 1, y1: 80, z0: 20, z1: 92 },
    canopyY: 96,
    focalBox: { x0: 110, x1: 164, y0: grade + 1, y1: 138, z0: 88, z1: 138 },
  };

  return finalizeMistfenHandle(id, g, ctx, { civicStructureMeta }, ORIGIN_Y);
}

function buildApothecarionShellSpec(mapper, { a, b, c, d, mid, grade, floor, plate, originY, doorW, stairs }) {
  const vs = mapper.vs;
  const f0Y = +(originY + grade * vs).toFixed(4);
  const f1Y = +(originY + (floor + 1) * vs).toFixed(4);
  const c0 = +((floor - grade + 1) * vs).toFixed(4);
  const c1 = +((plate - floor - 1) * vs).toFixed(4);
  const mainSpan = gridRectToMeters(mapper, a + 5, c + 5, b - 5, d - 5);
  const eastKilnSpan = gridRectToMeters(mapper, b + 3, c + 8, b + 40, c + 74);
  const halfDoorCells = Math.round((doorW * 0.5) / vs);
  const doorRect = gridRectToMeters(mapper, mid - halfDoorCells, d - 3, mid + halfDoorCells, d + 3);
  const eastArchRect = gridRectToMeters(mapper, b - 4, c + 30, b + 2, c + 50);
  const stairRect = gridRectToMeters(
    mapper,
    stairs.x,
    stairs.z - stairs.treads * stairs.run - 2,
    stairs.x + stairs.width - 1,
    stairs.z + 2
  );
  const winFrontE = gridRectToMeters(mapper, b - 34, d - 2, b - 18, d + 2);
  const winFrontW = gridRectToMeters(mapper, a + 28, d - 2, a + 44, d + 2);
  const winRearW = gridRectToMeters(mapper, a + 30, c - 2, a + 46, c + 2);
  const winRearE = gridRectToMeters(mapper, b - 42, c - 2, b - 26, c + 2);
  const winEast = gridRectToMeters(mapper, b + 40, c + 34, b + 44, c + 50);

  return Object.freeze({
    mode: 'procedural',
    culture: 'mistfen_spore_alchemists_market',
    wealthTier: 2,
    rooms: Object.freeze([
      Object.freeze({
        id: 'apothecarion_dispensary_hall',
        kind: 'leasable_herbal_apothecarion_hall',
        floorId: 0,
        floorY: f0Y,
        ceiling: c0,
        x: mainSpan.x,
        z: mainSpan.z,
        hx: mainSpan.hx,
        hz: mainSpan.hz,
        doors: Object.freeze([doorRect, eastArchRect]),
        windows: Object.freeze([winFrontE, winRearW, winRearE]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'alembic_condenser_kiln_wing',
        kind: 'copper_alembic_distillation_wing',
        floorId: 0,
        floorY: f0Y,
        ceiling: 2.75,
        x: eastKilnSpan.x,
        z: eastKilnSpan.z,
        hx: eastKilnSpan.hx,
        hz: eastKilnSpan.hz,
        doors: Object.freeze([eastArchRect]),
        windows: Object.freeze([winEast]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'elixir_storage_and_drying_loft',
        kind: 'herbal_drying_and_jar_loft',
        floorId: 1,
        floorY: f1Y,
        ceiling: c1,
        x: mainSpan.x,
        z: mainSpan.z,
        hx: mainSpan.hx,
        hz: mainSpan.hz,
        doors: Object.freeze([]),
        windows: Object.freeze([winFrontW, winFrontE, winRearW, winRearE]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });
}

/**
 * 2. 百草悬壶炼药丹铺可租工坊 (c4_mf_prem_alembic_elixir_apothecarion)
 * vs = 0.0550m（40 格 * 0.055m = -2.2000m 水下防潮青石实心桩台 + slopeAnchors）：
 * L 形错落退台轮廓（plan <= 0.80 <= 0.85）：
 *   - 主楼双层百草悬壶丹铺（x = 14..182, z = 18..156）
 *   - 东北附建青石丹灶与紫铜冷凝高烟囱偏翼（x = 183..228, z = 22..96，东南角留出宽阔退台水湾）
 *   - 西南悬挑双层苦竹临水问诊敞廊与二层晒药露台（x = 14..82, z = 157..198）
 *   - 北立面（-Z）凸出排汽冷凝铜管、青石水槽与阶梯泄水暗渠（z = 8..17）
 * 四立面（+Z/-Z/-X/+X）全量 3D 实体浮雕（青石扶壁柱、苦竹穿斗斜撑、内凹盲背雕花格扇窗、挑出窗台窗楣与飞檐椽头），
 * 程序化空壳解耦（interiorMode: 'procedural' + 2 层 shellSpec + reservedOnly furnitureZones），draws <= 3，shell <= [26000, 3400]！
 */
function buildAlembicElixirApothecarionV3(id, ctx) {
  const VS = 0.0550;
  const ORIGIN_Y = -2.2;
  const W = 244;
  const H = 188;
  const D = 212;
  const a = 14;
  const b = 182; // (182 - 14 - 9) * 0.055 = 8.745m >= 7.5m
  const c = 18;
  const d = 156; // (156 - 18 - 9) * 0.055 = 7.095m >= 6.0m
  const mid = 116; // 偏东主入口，与西南苦竹悬挑敞廊形成鲜明不对称错落立面（twins = []）
  const grade = 40; // -2.20m + 40 * 0.055m = 0.00m
  const treads = 18;
  const floor = grade - 1 + treads * 3; // 93 (2.97m)
  const plate = 144; // (144 - 93 - 1) * 0.055 = 2.75m >= 2.60m

  const g = grid(W, H, D, VS);

  const bluestone = quantizePainter(bluestoneBlock(0x3b4743), 4, 3, 4);
  const mossyStone = quantizePainter(mossyPilingStone(0x4d5d56, 0x4b6948), 4, 3, 4);
  const bambooDeck = quantizePainter(bambooDeckShader(0x788c56, 0x627046), 4, 2, 4);
  const checkerFloor = (x, y, z) => {
    const tx = Math.floor(x / 12);
    const tz = Math.floor(z / 12);
    return ((tx + tz) & 1) === 0 ? bluestone(x, y, z) : bambooDeck(x, y, z);
  };
  const camphor = quantizePainter(camphorTimber(0x735238), 4, 3, 4);
  const darkCamphor = quantizePainter(camphorTimber(0x4d3523), 4, 3, 4);
  const limeWall = quantizePainter(limePlasterWall(0xd9d4c4, 0xc0baa6), 6, 4, 6);
  const reedRoof = quantizePainter(sedgeReedRoof(0x574434, 0x3b3027), 5, 3, 5);
  const copper = quantizePainter(chasedCopper(0xb5693d), 3, 3, 3);
  const bronze = quantizePainter(chasedCopper(0xc99b49), 3, 3, 3);
  const celadonDeep = quantizePainter(paint('glaze', 0x4f8775), 3, 3, 3);
  const warmPane = quantizePainter(paint('glaze', 0xe0b25b), 3, 3, 3);
  const indigoBanner = quantizePainter(paint('silk', 0x294163), 2, 2, 2);
  const cinnabar = quantizePainter(paint('silk', 0xa83b36), 2, 2, 2);

  // 1. 水下 -2.20m L 形防潮青石实心台基（仅承托真实 L 形建筑与偏翼轮廓，杜绝矩形满铺导致 plan > 0.85）
  g.box(a - 2, 0, c - 2, b + 2, grade - 3, d + 2, mossyStone, MAT_SOLID);
  g.box(a - 3, 0, c - 3, b + 3, 12, d + 3, bluestone, MAT_SOLID);
  // 东北蒸馏偏翼水下实心青石基座（x = b + 1 .. b + 44, z = c + 4 .. c + 78）
  g.box(b + 1, 0, c + 4, b + 44, grade - 1, c + 78, mossyStone, MAT_SOLID);
  // 西南临水敞廊水下实心青石驳岸与系船大石阶（x = a .. a + 68, z = d + 1 .. d + 40）
  g.box(a, 0, d + 1, a + 68, grade - 2, d + 32, mossyStone, MAT_SOLID);
  g.box(a, 0, d + 33, a + 68, 22, d + 40, bluestone, MAT_SOLID);
  g.box(a + 14, 22, d + 33, a + 54, 31, d + 37, bluestone, MAT_SOLID);
  // 正门南向青石踏跺引桥（x = mid - 22 .. mid + 22, z = d + 1 .. d + 14）
  g.box(mid - 22, 0, d + 1, mid + 22, grade - 1, d + 14, mossyStone, MAT_SOLID);
  // 一楼双色青石苦竹棋盘防潮满铺地坪（y = 37..39）
  g.box(a, grade - 3, c, b, grade - 1, d + 2, checkerFloor, MAT_SOLID);

  // 2. 主楼五格厚青石勒脚与粉白竹骨灰浆外墙（y = 40..plate+1）
  g.box(a, grade, c, b, 54, d, bluestone, MAT_SOLID);
  g.box(a, 55, c, b, plate + 1, d, limeWall, MAT_SOLID);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate - 2, d - 5);
  // 顶层封顶天花板（y = plate - 2 .. plate + 1，消除阁楼空腔并 100% 闭合屋檐接缝）
  g.box(a, plate - 2, c, b, plate + 1, d, darkCamphor, MAT_SOLID);

  // 3. 四立面（+Z / -Z / -X / +X）高密度立体青石扶壁柱、穿斗樟木柱网、腰枋与苦竹斜撑浮雕
  for (const px of [a, a + 42, mid - 20, mid + 20, b - 3]) {
    // 南立面 (+Z) & 北立面 (-Z) 凸出 2 格的青石柱础 + 樟木明柱
    g.box(px, grade, c - 2, px + 3, 56, c, bluestone, MAT_SOLID);
    g.box(px, 57, c - 2, px + 3, plate, c, darkCamphor, MAT_SOLID);
    g.box(px, grade, d, px + 3, 56, d + 2, bluestone, MAT_SOLID);
    g.box(px, 57, d, px + 3, plate, d + 2, darkCamphor, MAT_SOLID);
  }
  for (const pz of [c, c + 44, c + 90, d - 3]) {
    // 西立面 (-X) & 东立面南露段 (+X) 凸出 2 格的青石柱础 + 樟木明柱
    g.box(a - 2, grade, pz, a, 56, pz + 3, bluestone, MAT_SOLID);
    g.box(a - 2, 57, pz, a, plate, pz + 3, darkCamphor, MAT_SOLID);
    if (pz >= c + 78 || pz === c) {
      g.box(b, grade, pz, b + 2, 56, pz + 3, bluestone, MAT_SOLID);
      g.box(b, 57, pz, b + 2, plate, pz + 3, darkCamphor, MAT_SOLID);
    }
  }
  for (const yBelt of [54, floor - 1, floor + 2, plate - 3]) {
    g.box(a - 2, yBelt, c - 2, b + 2, yBelt + 2, c, darkCamphor, MAT_SOLID);
    g.box(a - 2, yBelt, d, b + 2, yBelt + 2, d + 2, darkCamphor, MAT_SOLID);
    g.box(a - 2, yBelt, c - 2, a, yBelt + 2, d + 2, darkCamphor, MAT_SOLID);
    g.box(b, yBelt, c + 78, b + 2, yBelt + 2, d + 2, darkCamphor, MAT_SOLID);
  }
  // 四立面实体凸出 1 格的苦竹穿斗斜撑（+Z, -Z, -X, +X 四面全覆盖）
  stampBambooBraceZ(g, a + 5, 58, a + 31, floor - 3, d + 1, bambooDeck);
  stampBambooBraceZ(g, b - 26, 58, b - 5, floor - 3, d + 1, bambooDeck);
  stampBambooBraceZ(g, a + 5, 58, a + 31, floor - 3, c - 1, bambooDeck);
  stampBambooBraceZ(g, b - 26, 58, b - 5, floor - 3, c - 1, bambooDeck);
  stampBambooBraceX(g, c + 6, 58, c + 31, floor - 3, a - 1, bambooDeck);
  stampBambooBraceX(g, c + 106, floor + 6, d - 6, plate - 5, a - 1, bambooDeck);
  stampBambooBraceX(g, c + 106, 58, d - 6, floor - 3, b + 1, bambooDeck);

  // 4. 四立面双层 3D 内凹盲背雕花百叶窗（零外气渗漏，带挑出窗台、挑檐窗罩与双侧百叶窗板）
  // +Z 南立面窗列
  windowBayRelief(g, b - 28, 60, d, darkCamphor, celadonDeep, warmPane, 'z', 1);
  for (const wx of [a + 28, mid, b - 28]) {
    windowBayRelief(g, wx, 108, d, darkCamphor, celadonDeep, warmPane, 'z', 1);
  }
  // -Z 北背立面双层窗列 + 背立面紫铜排汽冷凝竖管、青石冷却槽与阶梯泄水口（z = c - 10 .. c - 1）
  for (const wx of [a + 26, b - 28]) {
    windowBayRelief(g, wx, 60, c, darkCamphor, celadonDeep, warmPane, 'z', -1);
    windowBayRelief(g, wx, 108, c, darkCamphor, celadonDeep, warmPane, 'z', -1);
  }
  g.box(a + 56, 0, c - 10, a + 84, grade + 14, c - 1, bluestone, MAT_SOLID);
  g.box(a + 60, grade + 4, c - 8, a + 80, grade + 12, c - 3, celadonDeep, MAT_SOLID);
  g.box(a + 67, grade + 12, c - 5, a + 73, plate - 8, c - 1, copper, MAT_METAL);
  g.box(a + 65, plate - 10, c - 7, a + 75, plate - 5, c - 1, bronze, MAT_METAL);

  // -X 西临水山墙双层窗列
  for (const wz of [c + 52, c + 86]) {
    windowBayRelief(g, a, 60, wz, darkCamphor, camphor, warmPane, 'x', -1);
    windowBayRelief(g, a, 108, wz, darkCamphor, camphor, warmPane, 'x', -1);
  }
  // +X 东山墙南半露明段双层窗列
  windowBayRelief(g, b, 60, c + 94, darkCamphor, camphor, warmPane, 'x', 1);
  windowBayRelief(g, b, 108, c + 94, darkCamphor, camphor, warmPane, 'x', 1);
  windowBayRelief(g, b, 108, c + 124, darkCamphor, camphor, warmPane, 'x', 1);

  // 5. 东北附建青石丹灶与紫铜双肚冷凝高烟囱偏翼（x = b + 1 .. b + 44, z = c + 4 .. c + 78）
  g.box(b + 1, grade, c + 4, b + 44, 92, c + 78, bluestone, MAT_SOLID);
  g.box(b + 3, 56, c + 6, b + 42, 90, c + 76, limeWall, MAT_SOLID);
  // 偏翼东立面 (+X) 拱形炭火膛口、外露紫铜双肚冷凝罐与侧面百叶窗
  g.box(b + 42, grade + 4, c + 18, b + 44, grade + 16, c + 30, 0xff7b22, MAT_COAL);
  g.box(b + 43, grade + 16, c + 16, b + 46, grade + 19, c + 32, bluestone, MAT_SOLID);
  windowBayRelief(g, b + 42, 62, c + 54, darkCamphor, celadonDeep, warmPane, 'x', 1);
  lockSolidMistfenRoof(g, {
    x0: b + 1,
    x1: b + 44,
    z0: c + 4,
    z1: c + 78,
    plate: 92,
    rise: 14,
    hip: true,
    kick: 2,
    cover: reedRoof,
    wall: darkCamphor,
    over: 3,
    roofMat: MAT_SOLID,
  });
  // 穿顶高耸青石丹灶方烟囱与紫铜双肚集汽帽（x = b + 14 .. b + 30, z = c + 16 .. c + 32, y = 92..178）
  g.box(b + 14, 92, c + 16, b + 30, 162, c + 32, bluestone, MAT_SOLID);
  g.box(b + 12, 134, c + 14, b + 32, 137, c + 34, darkCamphor, MAT_SOLID);
  lathe(g, b + 22, c + 24, [[162, 8.5], [168, 10.2], [173, 5.5], [178, 7.5]], copper, MAT_METAL);

  // 6. 西南悬挑双层苦竹临水问诊敞廊与二层晒药露台（x = a .. a + 68, z = d + 1 .. d + 40）
  g.box(a, grade - 2, d + 1, a + 68, grade - 1, d + 40, bambooDeck, MAT_SOLID);
  // 一层苦竹廊柱、透空美人靠栏杆与一层挑檐斜披
  for (const vx of [a + 2, a + 34, a + 65]) {
    g.box(vx, grade, d + 37, vx + 3, floor + 14, d + 40, darkCamphor, MAT_SOLID);
  }
  g.box(a, grade + 9, d + 38, a + 16, grade + 11, d + 40, bambooDeck, MAT_SOLID);
  g.box(a + 48, grade + 9, d + 38, a + 68, grade + 11, d + 40, bambooDeck, MAT_SOLID);
  // 二层晒药苦竹露台地板（y = floor - 1 .. floor）与苦竹围栏（y = floor + 1 .. floor + 13）
  g.box(a, floor - 1, d + 1, a + 68, floor, d + 40, bambooDeck, MAT_SOLID);
  g.box(a, floor + 11, d + 38, a + 68, floor + 13, d + 40, darkCamphor, MAT_SOLID);
  g.box(a, floor + 11, d + 1, a + 2, floor + 13, d + 40, darkCamphor, MAT_SOLID);
  g.box(a + 66, floor + 11, d + 1, a + 68, floor + 13, d + 40, darkCamphor, MAT_SOLID);
  for (let rx = a + 10; rx <= a + 58; rx += 12) {
    g.box(rx, floor + 1, d + 38, rx + 2, floor + 11, d + 40, bambooDeck, MAT_SOLID);
  }
  // 二层露台上方轻巧芦席遮阳披檐（4 格步进斜坡，确保远景 LOD1 外壳整洁低顶点数）
  for (let dz = 0; dz < 24; dz += 4) {
    const py = 136 - Math.floor(dz * 0.42);
    g.box(a - 2, py, d + 1 + dz, a + 70, py + 2, d + 4 + dz, reedRoof, MAT_SOLID);
  }

  // 7. 室内二层樟木整板楼层（y = floor - 2 .. floor）与西侧 18 级无障碍苦竹楼梯（零烘焙散件家具！）
  g.box(a + 4, floor - 2, c + 4, b - 4, floor, d - 4, camphor, MAT_SOLID);
  const stairs = { x: a + 10, z: d - 16, width: 18, treads, run: 5, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx, floor - 3, sz - treads * 5 - 3, sx + 18, floor + 2, sz + 2);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * 3;
    const tz = sz - i * 5 - 2;
    g.box(sx, ty - 2, tz - 2, sx + 17, ty, tz + 2, camphor, MAT_SOLID);
    g.box(sx + 17, grade, tz, sx + 18, ty + 8, tz + 1, darkCamphor, MAT_SOLID);
    g.clearBox(sx + 2, ty + 1, tz - 2, sx + 15, Math.min(plate - 4, ty + 38), tz + 2);
  }

  // 8. 正门挑檐门罩、丹铺金字匾额、东侧紫铜双肚药葫芦悬挑招幌与西侧单幅蓼蓝竖幡（不对称布局 twins = []）
  for (let i = 0; i < 12; i += 4) {
    const py = 93 - Math.floor(i / 3);
    g.box(mid - 24, py, d + 1 + i, mid + 24, py + 2, d + 4 + i, reedRoof, MAT_SOLID);
  }
  g.box(mid - 15, 86, d + 2, mid + 15, 92, d + 4, darkCamphor, MAT_SOLID);
  g.box(mid - 13, 88, d + 4, mid + 13, 90, d + 5, bronze, MAT_METAL);

  // 门东挑杆悬挂巨型紫铜鎏金双肚药葫芦幌子（x = mid + 29, z = d + 10）
  g.box(mid + 27, 94, d, mid + 31, 97, d + 13, darkCamphor, MAT_SOLID);
  g.box(mid + 28, 88, d + 9, mid + 30, 94, d + 11, bronze, MAT_METAL);
  lathe(
    g,
    mid + 29,
    d + 10,
    [
      [65, 1.8],
      [70, 6.2],
      [75, 5.4],
      [78, 2.6],
      [83, 4.8],
      [87, 3.2],
      [89, 1.6],
    ],
    (x, y, z) => (y >= 77 && y <= 79 ? cinnabar(x, y, z) : y >= 81 ? bronze(x, y, z) : copper(x, y, z)),
    MAT_METAL
  );
  // 门西单幅蓼蓝朱砂百草招幌竖幡（drape + weldLatestDrape）
  drape(
    g,
    6,
    22,
    (iu, iv) => [
      clampInt(mid - 27 + iu, 10, W - 10),
      clampInt(84 - iv, 58, 86),
      clampInt(d + 3 + Math.sin((iv / 22) * Math.PI) * 1.4, 10, D - 8),
    ],
    (x, y, z) => (y <= 64 ? cinnabar(x, y, z) : indigoBanner(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 6, 22, [0, 0, -1], indigoBanner, MAT_SOLID);

  // 9. 主楼实心内芯芦席大坡顶（plate = 144, rise = 22, over = 4）与屋脊气楼（消除阁楼空腔 shell 膨胀）
  lockSolidMistfenRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 22,
    hip: false,
    kick: 3,
    cover: reedRoof,
    wall: limeWall,
    over: 4,
    roofMat: MAT_SOLID,
  });
  const czMid = Math.floor((c + d) / 2);
  g.box(mid - 28, 163, czMid - 10, mid + 8, 173, czMid + 10, darkCamphor, MAT_SOLID);
  for (let lx = mid - 24; lx <= mid + 2; lx += 8) {
    g.box(lx, 166, czMid + 10, lx + 4, 171, czMid + 11, warmPane, MAT_SOLID);
    g.box(lx, 166, czMid - 11, lx + 4, 171, czMid - 10, warmPane, MAT_SOLID);
  }
  lockSolidMistfenRoof(g, {
    x0: mid - 28,
    x1: mid + 8,
    z0: czMid - 10,
    z1: czMid + 10,
    plate: 173,
    rise: 5,
    hip: true,
    cover: reedRoof,
    wall: darkCamphor,
    over: 3,
    roofMat: MAT_SOLID,
  });

  // 10. 正门实心门槛与五面暗影门斗玄关（保持 z = d - 8 .. d + 14 100% 畅通，同时阻断外部 flood-fill 进入大堂内部）
  const doorW = +(32 * VS).toFixed(4); // 1.76m >= 1.60m
  const doorH = +(46 * VS).toFixed(4); // 2.53m >= 2.25m
  g.box(mid - 20, 0, d - 12, mid + 20, grade - 1, d + 14, checkerFloor, MAT_SOLID);
  g.box(mid - 19, grade, d - 12, mid - 17, grade + 48, d - 1, darkCamphor, MAT_SOLID);
  g.box(mid + 17, grade, d - 12, mid + 19, grade + 48, d - 1, darkCamphor, MAT_SOLID);
  g.box(mid - 19, grade, d - 12, mid + 19, grade + 48, d - 9, darkCamphor, MAT_SOLID);
  g.box(mid - 19, grade + 47, d - 12, mid + 19, grade + 49, d - 1, darkCamphor, MAT_SOLID);
  g.clearBox(mid - 16, grade, d - 8, mid + 16, grade + 46, d + 14);

  const mapper = measureOccupiedBoundsAndCenter(g);
  const foundationMeta = makeSlopeFoundationMeta(mapper, ORIGIN_Y);
  const shellSpec = buildApothecarionShellSpec(mapper, {
    a,
    b,
    c,
    d,
    mid,
    grade,
    floor,
    plate,
    originY: ORIGIN_Y,
    doorW,
    stairs,
  });

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, +(54 * VS).toFixed(4)],
    rooms: [
      { id: 'apothecarion_dispensary_hall', floor: 0, role: 'leasable_herbal_apothecarion_hall' },
      { id: 'elixir_storage_and_drying_loft', floor: 1, role: 'herbal_drying_and_jar_loft' },
    ],
    stairwell: stairs,
    furnitureZones: [
      { id: 'herb_cabinet_counter_zone', floor: 0, x: mid + 24, z: c + 34, reservedOnly: true },
      { id: 'alembic_still_zone', floor: 0, x: a + 48, z: c + 34, reservedOnly: true },
      { id: 'drying_tray_loft_zone', floor: 1, x: mid + 22, z: c + 64, reservedOnly: true },
    ],
    doorClearanceMeters: { width: doorW, height: doorH },
    doorBaseY: 0,
    storyHeightsMeters: [+(54 * VS).toFixed(4), +(50 * VS).toFixed(4)],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * VS).toFixed(4), +((d - c - 9) * VS).toFixed(4)],
  };

  return finalizeMistfenHandle(
    id,
    g,
    ctx,
    {
      interiorMode: 'procedural',
      foundationMeta,
      shellSpec,
      interiorMeta,
    },
    ORIGIN_Y
  );
}

/* ==========================================================================
 * 二、炼丹与抓药室内家具（2 项，furnishings_and_interiors，vs <= 0.020m）
 * ========================================================================== */

/**
 * 3. 樟木百眼药斗中药抓药柜台 (c4_mf_furn_hundred_herb_drawer_cabinet)
 * V3.2 A 类可动储物家具（16 口独立滑轨双格百草抽屉子网格 drawer_r0_c0 .. drawer_r3_c3 + 柜体真实内腔槽位 +
 * 前侧无遮挡抓药裸台面 supportRects [surfaceTopY = 0.816m] + 正面 +Z 交互接近点，draws = 2 <= 3）：
 */
function buildHundredHerbDrawerCabinetV3(id, ctx = {}) {
  const vs = 0.016;
  const g = grid(132, 104, 46, vs);
  const body = grid(132, 104, 46, vs);

  const darkCamphor = quantizePainter(paint('timber', 0x4b3321), 3, 2, 3);
  const warmCamphor = quantizePainter(paint('timber', 0x765338), 3, 2, 3);
  const honeyCamphor = quantizePainter(paint('timber', 0x946b49), 3, 2, 3);
  const bluestone = quantizePainter(bluestoneBlock(0x3b4743), 3, 2, 3);
  const brass = quantizePainter(paint('metal', 0xd9a84a), 2, 2, 2);
  const copper = quantizePainter(paint('metal', 0xb86b3e), 2, 2, 2);
  const celadon = quantizePainter(paint('glaze', 0x8cc2ad), 2, 2, 2);
  const celadonDeep = quantizePainter(paint('glaze', 0x4f8775), 2, 2, 2);
  const labelPaper = quantizePainter(paint('plaster', 0xebe4d0), 2, 2, 2);
  const cinnabar = quantizePainter(paint('silk', 0xa83b36), 2, 2, 2);
  const herbGreen = quantizePainter(paint('thatch', 0x5c8f60), 2, 2, 2);

  const putBody = (fn) => {
    fn(g);
    fn(body);
  };

  // 1. 青石防潮脚座与下部连体樟木抓药柜体（x = 3..128 -> 126 格 = 2.016m, z = 3..42 -> 40 格 = 0.640m, y = 0..103 -> 104 格 = 1.664m）
  putBody((t) => {
    stampBevelPlinth(t, 4, 0, 4, 127, 5, 41, 3, bluestone);
    t.box(6, 5, 6, 125, 46, 39, warmCamphor);

    // 正面三扇内凹雕花樟木储药底柜门与黄铜插销
    for (const [px0, px1] of [[12, 44], [49, 82], [87, 119]]) {
      t.box(px0, 9, 39, px1, 41, 40, darkCamphor);
      t.box(px0 + 3, 12, 40, px1 - 3, 38, 40, honeyCamphor);
      const midX = Math.floor((px0 + px1) / 2);
      t.box(midX - 1, 23, 41, midX + 1, 27, 41, brass, MAT_METAL);
    }

    // 宽厚挑出抓药案台台面（y = 46..50 -> 顶层实体 y = 50，对应裸置台面高度 surfaceTopY = 51 * 0.016 = 0.816m）
    t.box(3, 46, 4, 128, 49, 42, darkCamphor);
    t.box(5, 50, 23, 126, 50, 40, honeyCamphor);

    // 2. 后立式百眼药斗柜壳（x = 5..126, y = 50..95, z = 5..20）
    t.box(5, 50, 5, 126, 95, 20, darkCamphor);
  });

  // 挖出 4 行 x 4 列 = 16 口双联百草抽屉真实滑槽内腔（z = 8..20）
  for (let row = 0; row < 4; row += 1) {
    const dy = 52 + row * 10;
    for (let col = 0; col < 4; col += 1) {
      const dx = 9 + col * 29;
      putBody((t) => t.clearBox(dx + 1, dy + 1, 8, dx + 24, dy + 7, 20));
    }
  }

  // 16 口独立可滑出双药格樟木百眼药斗（drawer_r0_c0 .. drawer_r3_c3）
  const partEntries = [];
  for (let row = 0; row < 4; row += 1) {
    const dy = 52 + row * 10;
    for (let col = 0; col < 4; col += 1) {
      const dx = 9 + col * 29;
      const node = `drawer_r${row}_c${col}`;
      const dg = grid(132, 104, 46, vs);
      const putDrawer = (fn) => {
        fn(g);
        fn(dg);
      };
      const leftHerb = (row + col) % 2 === 0 ? herbGreen : celadon;
      const rightHerb = (row + col) % 3 === 0 ? cinnabar : honeyCamphor;

      putDrawer((t) => {
        // 抽屉樟木底板、左右侧帮、后挡板与中央分药隔板（拉开抽屉可见双味药材）
        t.box(dx + 1, dy + 1, 9, dx + 24, dy + 2, 19, warmCamphor);
        t.box(dx + 1, dy + 3, 9, dx + 2, dy + 6, 19, warmCamphor);
        t.box(dx + 23, dy + 3, 9, dx + 24, dy + 6, 19, warmCamphor);
        t.box(dx + 1, dy + 3, 9, dx + 24, dy + 6, 10, darkCamphor);
        t.box(dx + 12, dy + 3, 10, dx + 13, dy + 6, 19, darkCamphor);
        t.box(dx + 3, dy + 3, 11, dx + 11, dy + 5, 18, leftHerb);
        t.box(dx + 14, dy + 3, 11, dx + 22, dy + 5, 18, rightHerb);

        // 双联药斗樟木面板、象牙白双药名签与双枚黄铜拉环
        t.box(dx, dy, 20, dx + 25, dy + 8, 21, warmCamphor);
        t.box(dx + 12, dy, 21, dx + 13, dy + 8, 21, darkCamphor);
        for (const subOff of [2, 15]) {
          t.box(dx + subOff, dy + 5, 22, dx + subOff + 7, dy + 7, 22, labelPaper);
          t.box(dx + subOff + 3, dy + 2, 22, dx + subOff + 4, dy + 3, 22, brass, MAT_METAL);
        }
      });

      partEntries.push({ node, grid: dg });
    }
  }

  // 3. 药斗顶冠雕花飞檐帽沿与镇柜青瓷药瓮（y = 95..103）+ 左右两端戥子秤与铜药臼（严格留空中央 x = 38..89, z = 25..39 无遮挡裸置抓药台面！）
  putBody((t) => {
    stampBevelPlinth(t, 3, 95, 3, 128, 99, 23, 2, darkCamphor);
    for (const jx of [22, 66, 110]) {
      lathe(t, jx, 13, [[99, 2.8], [101, 3.6], [102, 2.2]], jx === 66 ? celadonDeep : celadon);
      t.box(jx - 1, 103, 12, jx + 1, 103, 14, cinnabar);
    }

    // 案台左端：立柱双悬盘黄铜戥子秤（收束在 x = 12..33, z = 28..35）
    stampBevelPlinth(t, 19, 51, 28, 27, 53, 34, 1, darkCamphor);
    t.box(22, 53, 30, 24, 68, 32, brass, MAT_METAL);
    t.box(14, 66, 31, 32, 67, 31, brass, MAT_METAL);
    for (const sx of [15, 31]) {
      t.box(sx, 58, 31, sx, 66, 31, brass, MAT_METAL);
      lathe(t, sx, 31, [[56, 3.0], [58, 3.6]], copper, MAT_METAL);
    }

    // 案台右端：锻打紫铜捣药臼杵与青瓷药瓶（收束在 x = 95..120, z = 28..35）
    lathe(t, 100, 31, [[51, 3.6], [55, 4.6], [59, 4.0], [61, 4.8]], copper, MAT_METAL);
    strand(t, [[100, 56, 31], [105, 66, 34]], brass, 1.3, MAT_METAL);
    lathe(t, 114, 30, [[51, 3.0], [56, 4.0], [61, 2.2], [63, 2.6]], celadon);
    t.box(113, 64, 29, 115, 65, 31, cinnabar);
  });

  return buildMistfenArticulatedHandle(id, g, body, partEntries, ctx);
}

/**
 * 4. 紫铜葫芦曲颈百草精油蒸馏台 (c4_mf_furn_copper_gourd_alembic_still)
 * 青石炭火丹灶、紫铜双肚葫芦蒸馏釜、青瓷冷水盘管凝露缸与东侧连体樟木接露备瓶裸台面（vs = 0.015m，跨度 [88, 91, 38]）：
 * 归并釉面灵露至 MAT_SOLID，将 DC 从 4 压降至 3（<= 3，消除 P2_POLISH:furniture_vertex_budget_bloat），
 * 并提供东侧无遮挡裸台面（x = 73..89, z = 10..36, surfaceTopY = 0.78m, 净空 0.585m >= 0.25m）！
 */
function buildCopperGourdAlembicStillV3(id, ctx) {
  const g = grid(96, 94, 46, 0.015);

  const bluestone = quantizePainter(bluestoneBlock(0x3b4743), 3, 2, 3);
  const lightStone = quantizePainter(bluestoneBlock(0x566860), 3, 2, 3);
  const darkCamphor = quantizePainter(paint('timber', 0x4b3321), 3, 2, 3);
  const honeyCamphor = quantizePainter(paint('timber', 0x8c6443), 3, 2, 3);
  const bitterBamboo = quantizePainter(bambooDeckShader(0x788c56, 0x627046), 3, 2, 3);
  const copper = quantizePainter(paint('metal', 0xb8693c), 2, 2, 2);
  const darkCopper = quantizePainter(paint('metal', 0x8a4824), 2, 2, 2);
  const brass = quantizePainter(paint('metal', 0xdfb04a), 2, 2, 2);
  const celadon = quantizePainter(paint('glaze', 0x8cc2ad), 2, 2, 2);
  const celadonDeep = quantizePainter(paint('glaze', 0x4f8775), 2, 2, 2);
  const cyanElixir = quantizePainter(paint('glaze', 0x66e0c2), 2, 2, 2);

  // 1. 整块防热青石台座（x = 4..91 -> 88 格 = 1.320m, z = 4..41 -> 38 格 = 0.570m, y = 0..5）
  stampBevelPlinth(g, 4, 0, 4, 91, 5, 41, 4, bluestone);

  // 2. 左侧八角青石炭火丹灶（中心 x = 24, z = 22, y = 5..28）配正面炽热炭火膛门
  stampOctTowerSection(g, 24, 22, 5, 27, 15, 0, lightStone);
  g.clearBox(18, 8, 30, 30, 19, 39);
  g.box(18, 8, 25, 30, 19, 31, 0xff7b22, MAT_COAL);
  for (const gx of [19, 23, 27, 30]) {
    g.box(gx, 8, 35, gx, 19, 36, darkCopper, MAT_METAL);
  }
  stampOctTowerSection(g, 24, 22, 27, 29, 16, 8, brass, MAT_METAL);

  // 3. 锻打紫铜双肚大葫芦蒸馏釜（中心 x = 24, z = 22, y = 29..74）配黄铜铆钉束腰法兰
  lathe(
    g,
    24,
    22,
    [
      [29, 10.0],
      [35, 13.5],
      [42, 12.8],
      [48, 7.0],
      [51, 6.8],
      [57, 10.2],
      [64, 8.8],
      [70, 4.2],
      [74, 5.0],
    ],
    (x, y, z) => (y >= 48 && y <= 51 ? brass(x, y, z) : y % 9 === 0 ? darkCopper(x, y, z) : copper(x, y, z)),
    MAT_METAL
  );
  g.box(22, 37, 34, 26, 41, 35, brass, MAT_METAL);
  g.box(23, 38, 35, 25, 40, 36, cyanElixir, MAT_SOLID);

  // 4. 高拱鹅颈紫铜导汽曲管（y = 74 -> 90 -> 52，跨入中段青瓷冷凝盘管缸 x = 56, z = 21）
  strand(
    g,
    [
      [24, 74, 22],
      [26, 83, 22],
      [35, 88, 22],
      [46, 86, 21],
      [54, 75, 21],
      [57, 62, 21],
      [57, 52, 21],
    ],
    copper,
    2.3,
    MAT_METAL
  );
  lathe(g, 39, 22, [[87, 3.2], [90, 3.2]], brass, MAT_METAL);

  // 5. 中段樟木苦竹冷却架（x = 44..70, z = 8..36, y = 5..28）与青瓷冷水凝露大缸（中心 x = 57, z = 21, y = 29..57）
  for (const px of [45, 67]) {
    for (const pz of [9, 32]) {
      g.box(px, 5, pz, px + 3, 28, pz + 3, darkCamphor);
    }
  }
  g.box(45, 14, 9, 69, 16, 35, bitterBamboo);
  g.box(44, 26, 8, 70, 29, 36, darkCamphor);

  lathe(
    g,
    57,
    21,
    [
      [29, 9.6],
      [36, 11.8],
      [48, 12.2],
      [55, 10.8],
      [57, 11.4],
    ],
    (x, y, z) => (y >= 55 ? celadonDeep(x, y, z) : celadon(x, y, z)),
    MAT_SOLID
  );
  g.ellipsoid(57, 54, 21, 9.2, 1.2, 9.2, cyanElixir, MAT_SOLID);

  // 缸前黄铜出露龙头与下方接露青灵玉瓶（x = 57, z = 34..38, y = 5..35）
  g.box(56, 33, 31, 58, 35, 36, brass, MAT_METAL);
  g.box(57, 29, 35, 57, 33, 36, cyanElixir, MAT_SOLID);
  lathe(g, 57, 35, [[16, 3.2], [21, 4.2], [25, 1.8], [29, 2.2]], cyanElixir, MAT_SOLID);
  g.box(54, 5, 32, 60, 16, 38, darkCamphor);

  // 6. 东侧连体樟木苦竹分装工作台面（x = 71..90, z = 8..38, y = 5..51 -> 顶面 surfaceTopY = 52 * 0.015 = 0.78m，上方 100% 无遮挡净空！）
  for (const px of [72, 87]) {
    for (const pz of [9, 34]) {
      g.box(px, 5, pz, px + 3, 49, pz + 3, darkCamphor);
    }
  }
  g.box(71, 20, 9, 89, 22, 37, bitterBamboo);
  g.box(71, 48, 8, 90, 50, 38, darkCamphor);
  g.box(72, 51, 9, 90, 51, 37, honeyCamphor);

  return finalizeMistfenHandle(id, g, ctx);
}

/* ==========================================================================
 * 三、采药斗笠、百宝围腰、青玉药杵杖与苦竹七弦筝（4 项，weapons_tools_and_wardrobe）
 * ========================================================================== */

/**
 * 5. 青纱垂帷苦竹防蚊采药斗笠 (c4_mf_garment_veiled_bamboo_apothecary_hat)
 * vs = 0.0065m，跨度 >= 16x48x8（Y 约 70 格 >= 48，0 DISCONNECTED，0 DRAPE_GAP）：
 * 下设樟木雕花圆盘与苦竹格栅帽架立柱一体承托斗笠内箍，斗笠采用细密放射竹骨斜编宽檐锥顶，
 * 笠顶束双通道可染色结社丝绦与青瓷顶珠，宽檐四周悬垂四幅轻薄防蚊青纱褶皱帷幕（drape + weldLatestDrape）。
 */
function buildVeiledBambooApothecaryHatV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8ab8b0, 0x788c56);
  const g = grid(68, 76, 68, 0.0065);
  const cx = 34;
  const cz = 34;

  const gauzeVeil = paint('silk', priHex);
  const gauzeTrim = paint('silk', shadeColorHex(priHex, 0.78));
  const wovenBamboo = paint('thatch', secHex);
  const bambooRib = paint('timber', shadeColorHex(secHex, 0.76));
  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x755237);
  const indigoKnot = paint('silk', 0x294163);
  const celadonBead = paint('glaze', 0x8cc2ad);

  // 1. 樟木八角雕花底座、苦竹承帽高立柱与十字托笠竹箍横撑（y = 0..50，与斗笠内壁严密 6-连通咬合）
  lathe(g, cx, cz, [[0, 13.5], [3, 12.8], [6, 9.2], [9, 5.0]], darkCamphor);
  lathe(g, cx, cz, [[9, 3.2], [24, 2.6], [38, 3.0], [46, 6.2], [50, 7.4]], warmCamphor);
  g.box(cx - 24, 45, cz - 1, cx + 24, 47, cz + 1, warmCamphor);
  g.box(cx - 1, 45, cz - 24, cx + 1, 47, cz + 24, warmCamphor);

  // 2. 阶梯斜锥宽檐苦竹编织斗笠主体（y = 44..68，半径 R = 27 -> 2）
  for (let y = 44; y <= 67; y += 1) {
    const t = (y - 44) / 23;
    const rOuter = 27.0 * Math.pow(1 - t, 0.78) + 1.8;
    const rInner = y <= 46 ? Math.max(0, rOuter - 3.2) : Math.max(0, rOuter - 2.4);
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter || r < rInner) continue;
        const ang = Math.atan2(dz, dx);
        const isRib = Math.abs(Math.sin(ang * 8)) < 0.14 || y === 44 || y === 53;
        const col = isRib ? bambooRib : wovenBamboo;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }
  // 斗笠顶束蓼蓝布结与青瓷辟瘴顶珠（y = 67..72）
  lathe(g, cx, cz, [[66, 4.2], [69, 3.2]], indigoKnot);
  lathe(g, cx, cz, [[69, 2.0], [72, 1.4]], celadonBead);

  // 3. 四幅环绕斗笠外檐垂落的防蚊青纱褶皱垂帷（drape + weldLatestDrape，顶边直接焊入 y = 44..45 笠檐！）
  // 前后青纱帷幕（留出正前观景微掀弧口）
  for (const dirZ of [-1, 1]) {
    const uSteps = 26;
    const vSteps = 24;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1; // -1..1
        const v = iv / vSteps;
        const ang = u * 0.82;
        const rad = 24.5 - v * 1.4 + Math.sin(iu * 1.3) * 0.7;
        const px = clampInt(cx + Math.sin(ang) * rad, 4, 63);
        const pz = clampInt(cz + dirZ * Math.cos(ang) * rad, 4, 63);
        const frontLift = dirZ === 1 ? Math.round((1 - u * u) * 5) : 0;
        const py = clampInt(45 - Math.round(v * (26 - frontLift)), 16, 46);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 21 ? gauzeTrim(x, y, z) : gauzeVeil(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, -dirZ], gauzeVeil, MAT_SOLID);
  }
  // 左右两侧青纱帷幕（与前后帷幕边缘叠合交织，确保整圈青纱 100% 6-连通）
  for (const dirX of [-1, 1]) {
    const uSteps = 24;
    const vSteps = 24;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / vSteps;
        const ang = u * 0.80;
        const rad = 24.5 - v * 1.4 + Math.cos(iu * 1.3) * 0.7;
        const px = clampInt(cx + dirX * Math.cos(ang) * rad, 4, 63);
        const pz = clampInt(cz + Math.sin(ang) * rad, 4, 63);
        const py = clampInt(45 - Math.round(v * 26), 16, 46);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 21 ? gauzeTrim(x, y, z) : gauzeVeil(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, uSteps, vSteps, [-dirX, 0, 0], gauzeVeil, MAT_SOLID);
  }

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 6. 悬葫芦香囊蜡染百宝药围腰 (c4_mf_garment_herb_pouch_sash_apron)
 * vs = 0.0075m，跨度 >= 16x48x8（Y 约 84 格 >= 48，双通道染色）：
 * 架设于樟木裁缝腰架之上，宽幅蓼蓝蜂蜡防染束腰带配古铜云纹带扣，正面双层百褶分片涉水半围腰（drape），
 * 缝有四只插着草药与竹夹的百宝工具袋，左腰系挂青瓷双肚小药葫芦，右腰垂挂朱砂艾草驱虫刺绣香囊与金穗。
 */
function buildHerbPouchSashApronV3(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x294163, 0xa83b36);
  const g = grid(64, 90, 36, 0.0075);
  const cx = 32;
  const cz = 17;

  const batikIndigo = paint('silk', priHex);
  const batikMid = paint('silk', shadeColorHex(priHex, 1.24));
  const batikWaxWhite = paint('plaster', 0xe6e0cf);
  const sachetCrimson = paint('silk', secHex);
  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x755237);
  const bitterBamboo = paint('thatch', 0x788c56);
  const bronze = paint('metal', 0xc89a48);
  const celadon = paint('glaze', 0x8cc2ad);
  const goldTassel = paint('silk', 0xe6af4b);

  // 1. 樟木展示底盘与腰部支撑木芯（y = 0..78）
  stampBevelPlinth(g, 18, 0, 9, 46, 4, 25, 2, darkCamphor);
  g.box(30, 4, 15, 34, 72, 19, warmCamphor);
  // 模拟药师腰胯衬架（y = 64..77）
  for (let y = 64; y <= 77; y += 1) {
    g.ellipsoid(cx, y, cz, 14.5, 1.0, 7.8, warmCamphor);
  }

  // 2. 宽幅苦竹编芯蓼蓝束腰封与正面古铜药壶浮雕腰扣（y = 67..78）
  for (let y = 67; y <= 78; y += 1) {
    const rX = 16.5;
    const rZ = 9.4;
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        const d = Math.hypot(dx / rX, dz / rZ);
        if (d <= 1.0 && d >= 0.78) {
          const col = y === 68 || y === 77 ? bitterBamboo : y === 72 || y === 73 ? batikWaxWhite : batikIndigo;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
        }
      }
    }
  }
  g.box(cx - 4, 70, cz + 8, cx + 4, 76, cz + 10, bronze, MAT_METAL);

  // 3. 正面蜡染百宝药师分片半围腰（drape + weldLatestDrape，y = 20..69）
  const uSteps = 28;
  const vSteps = 44;
  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const u = (iu / uSteps) * 2 - 1; // -1..1
      const v = iv / vSteps;
      const spread = 14.5 + v * 3.5;
      const px = clampInt(cx + u * spread, 6, 57);
      const pleat = Math.sin(u * Math.PI * 4) * (0.6 + v * 1.1);
      const curveZ = cz + 8.6 - u * u * 4.2 + pleat;
      const py = clampInt(68 - Math.round(v * 47), 18, 69);
      return [px, py, clampInt(curveZ, 6, 30)];
    },
    (x, y, z) => {
      if (y <= 25) return ((x + y) % 3 === 0 ? batikWaxWhite(x, y, z) : batikMid(x, y, z));
      if (y === 27 || y === 28) return batikWaxWhite(x, y, z);
      return batikIndigo(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, uSteps, vSteps, [0, 0, -1], batikIndigo, MAT_SOLID);

  // 围腰正面左右双联百宝草药工具插袋（y = 42..58）配露出的苦竹药夹与干草药叶
  for (const pxCenter of [cx - 7, cx + 7]) {
    g.box(pxCenter - 4, 43, cz + 8, pxCenter + 4, 56, cz + 10, batikMid);
    g.box(pxCenter - 4, 55, cz + 8, pxCenter + 4, 56, cz + 11, batikWaxWhite);
    g.box(pxCenter - 1, 56, cz + 9, pxCenter + 1, 61, cz + 10, bitterBamboo);
  }

  // 4. 左腰悬挂青瓷双肚小药葫芦（x = cx - 17, y = 44..68, z = cz + 1）
  strand(g, [[cx - 15, 70, cz + 1], [cx - 18, 64, cz + 1]], sachetCrimson, 1.1);
  lathe(
    g,
    cx - 18,
    cz + 1,
    [
      [45, 1.8],
      [49, 4.6],
      [53, 3.8],
      [56, 2.0],
      [60, 3.4],
      [63, 1.6],
    ],
    (x, y, z) => (y === 55 || y === 56 ? sachetCrimson(x, y, z) : celadon(x, y, z))
  );
  g.box(cx - 19, 63, cz, cx - 17, 65, cz + 2, bronze, MAT_METAL);

  // 5. 右腰悬挂朱砂刺绣艾草驱虫香囊与金丝流苏（x = cx + 18, y = 38..69, z = cz + 1）
  strand(g, [[cx + 15, 70, cz + 1], [cx + 18, 63, cz + 1]], goldTassel, 1.1);
  for (let y = 50; y <= 62; y += 1) {
    const t = (y - 50) / 12;
    const rx = 2.0 + Math.sin(t * Math.PI) * 2.8;
    g.ellipsoid(cx + 18, y, cz + 1, rx, 0.9, rx * 0.85, (x, py, z) =>
      py === 56 ? goldTassel(x, py, z) : sachetCrimson(x, py, z)
    );
  }
  // 香囊下摆金黄丝穗
  g.box(cx + 17, 41, cz, cx + 19, 50, cz + 2, goldTassel);

  // 腰架与围腰背部连梁加固，保证 100% 单一 6-连通分量
  g.box(cx - 2, 30, cz, cx + 2, 68, cz + 7, warmCamphor);

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 7. 青玉药杵驱瘴铜铃短杖 (c4_mf_wep_jade_pestle_censer_wand)
 * vs = 0.0060m，跨度 >= 16x48x8（高约 0.66m，110 格 >= 48，0 DISCONNECTED）：
 * 底部青玉尾环配蓼蓝丝穗（drape），菱格缠绳防滑握柄与八棱青玉杖身，
 * 护手铸为镂空古铜辟瘴熏香球（内嵌琥珀发光药丸芯），左右横出双耳如意铜臂悬挂两枚清音铜铃，
 * 杖首精雕八棱鼓腹青玉捣药杵头与荧光青孢子灵晶尖顶。
 */
function buildJadePestleCenserWandV3(id, ctx) {
  const g = grid(40, 114, 28, 0.0060);
  const cx = 20;
  const cz = 14;

  const celadonJade = paint('glaze', 0x8cc2ad);
  const deepJade = paint('glaze', 0x457d6b);
  const agedBronze = paint('metal', 0xb38b46);
  const copper = paint('metal', 0xb8683b);
  const indigoCord = paint('silk', 0x294163);
  const cinnabarTassel = paint('silk', 0xa83b36);
  const darkCamphor = paint('timber', 0x4b3321);

  // 1. 樟木陈列底座与杖尾青玉环（y = 0..16）+ 垂挂朱砂驱瘴杖穗（drape）
  stampBevelPlinth(g, 12, 0, 7, 28, 4, 21, 2, darkCamphor);
  lathe(g, cx, cz, [[4, 3.6], [8, 2.4], [12, 3.8], [15, 2.6]], deepJade);

  drape(
    g,
    2,
    12,
    (iu, iv) => [
      clampInt(cx + 3 + iu, 6, 34),
      clampInt(15 - iv, 3, 16),
      clampInt(cz + Math.sin((iv / 12) * Math.PI) * 1.4, 5, 23),
    ],
    cinnabarTassel,
    MAT_SOLID
  );
  weldLatestDrape(g, 2, 12, [-1, 0, 0], cinnabarTassel, MAT_SOLID);

  // 2. 蓼蓝丝绳菱纹缠柄（y = 15..38）与八棱青玉中段杖杆（y = 38..62）
  lathe(
    g,
    cx,
    cz,
    [
      [15, 2.5],
      [26, 2.8],
      [37, 2.5],
    ],
    (x, y, z) => ((x + y + z) % 3 === 0 ? agedBronze(x, y, z) : indigoCord(x, y, z))
  );
  lathe(g, cx, cz, [[37, 3.6], [40, 3.2]], agedBronze, MAT_METAL);
  lathe(
    g,
    cx,
    cz,
    [
      [40, 2.7],
      [51, 3.0],
      [62, 2.8],
    ],
    (x, y, z) => (y % 7 === 0 ? deepJade(x, y, z) : celadonJade(x, y, z))
  );

  // 3. 镂空古铜辟瘴香球护手（y = 62..80）与内部燃烧琥珀药丸火芯
  lathe(
    g,
    cx,
    cz,
    [
      [62, 4.2],
      [67, 7.2],
      [71, 7.8],
      [75, 7.2],
      [80, 4.2],
    ],
    agedBronze,
    MAT_METAL
  );
  // 十字镂空透香窗与内部琥珀发光药丸芯
  g.clearBox(cx - 2, 67, cz - 9, cx + 2, 75, cz + 9);
  g.clearBox(cx - 9, 67, cz - 2, cx + 9, 75, cz + 2);
  g.ellipsoid(cx, 71, cz, 4.2, 4.2, 4.2, 0xf5be58, MAT_COAL);

  // 4. 左右如意双耳铜横臂（x = cx - 13 .. cx + 13 -> X 跨度 30 >= 16）与双枚一体锻接清音铜铃
  for (const s of [-1, 1]) {
    const bx = cx + s * 12;
    strand(
      g,
      [
        [cx + s * 6, 72, cz],
        [cx + s * 10, 74, cz],
        [bx, 71, cz],
        [bx, 67, cz],
      ],
      agedBronze,
      1.5,
      MAT_METAL
    );
    // 铜铃钟体与紫铜铃舌（与吊环严密 6-连通）
    lathe(
      g,
      bx,
      cz,
      [
        [57, 3.6],
        [61, 3.2],
        [65, 2.4],
        [67, 1.5],
      ],
      agedBronze,
      MAT_METAL
    );
    g.box(bx, 55, cz, bx, 58, cz, copper, MAT_METAL);
  }

  // 5. 杖顶八棱鼓腹青玉捣药杵头与荧光孢晶冠顶（y = 80..111）
  lathe(g, cx, cz, [[80, 4.6], [83, 3.4]], agedBronze, MAT_METAL);
  for (let y = 83; y <= 106; y += 1) {
    const t = (y - 83) / 23;
    const baseR = 3.2 + Math.sin(t * Math.PI) * 3.4 + (t > 0.65 ? 1.0 : 0);
    const rMax = Math.ceil(baseR + 2);
    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const facet = Math.cos(ang * 8) * 0.45;
        if (Math.hypot(dx, dz) <= baseR + facet) {
          const col = y >= 94 && y <= 96 ? deepJade : celadonJade;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
        }
      }
    }
  }
  lathe(g, cx, cz, [[106, 3.2], [109, 1.8], [111, 1.0]], paint('glaze', 0x66e0c2), MAT_SOLID);

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 8. 老苦竹共鸣筒七弦竹筝 (c4_mf_inst_mist_bamboo_tube_zither)
 * vs = 0.0080m，跨度 >= 16x48x8（96 x 58 x 28 格，0.768m x 0.464m x 0.224m，0 DISCONNECTED）：
 * 下部为带苦竹横枨连梁的樟木双柱雕花高琴架（y = 0..38，确保 Y >= 48 且单连通），
 * 上托碗口粗十年陈中空老苦竹整节共鸣琴筒（带三道凸起竹节箍与樟木琴首琴尾岳山），
 * 筒面错落排布 7 枚青玉人字琴码、7 根金蚕丝琴弦与古铜弦轴，琴尾垂挂双缕朱砂流苏（drape）。
 */
function buildMistBambooTubeZitherV3(id, ctx) {
  const g = grid(104, 64, 36, 0.0080);
  const cz = 18;

  const freshBamboo = paint('thatch', 0x788c56);
  const agedBamboo = paint('timber', 0x617044);
  const darkCamphor = paint('timber', 0x4b3321);
  const warmCamphor = paint('timber', 0x745136);
  const celadonJade = paint('glaze', 0x8cc2ad);
  const bronze = paint('metal', 0xc89a48);
  const silkString = paint('metal', 0xf2c66d);
  const cinnabarTassel = paint('silk', 0xa83b36);

  // 1. 樟木雕花双立柱高琴架与下部苦竹贯通横枨（x = 18..85, y = 0..38, z = 6..30 -> Z 跨度 25 >= 8）
  for (const lx of [22, 81]) {
    stampBevelPlinth(g, lx - 5, 0, 6, lx + 5, 4, 30, 2, darkCamphor);
    g.box(lx - 2, 4, 15, lx + 2, 36, 21, warmCamphor);
    // 弧形托竹月牙鞍座
    for (let dz = -8; dz <= 8; dz += 1) {
      const saddleY = 34 + Math.round((dz * dz) / 18);
      g.box(lx - 3, 32, cz + dz, lx + 3, saddleY, cz + dz, darkCamphor);
    }
  }
  // 上下双道老苦竹加固横枨（使左右琴腿与琴筒严密连为一体）
  for (const yBar of [9, 24]) {
    for (let x = 22; x <= 81; x += 1) {
      g.ellipsoid(x, yBar, cz, 1.0, 1.8, 1.8, x % 15 === 0 ? darkCamphor : agedBamboo);
    }
  }

  // 2. 十年陈老苦竹粗节中空共鸣琴筒（x = 8..95, y = 35..54, 中心 cy = 44, cz = 18）
  const cy = 44;
  for (let x = 8; x <= 95; x += 1) {
    const isNode = Math.abs(x - 14) <= 1 || Math.abs(x - 52) <= 1 || Math.abs(x - 89) <= 1;
    const isCap = x <= 10 || x >= 93;
    const rOuter = isNode ? 9.8 : isCap ? 9.2 : 8.8;
    const rInner = isCap ? 0 : 5.6;
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r > rOuter || r < rInner) continue;
        // 底部开一道长方形出音共鸣槽
        if (!isCap && x >= 28 && x <= 75 && dy <= -6 && Math.abs(dz) <= 2) continue;
        const col = isCap ? darkCamphor : isNode ? agedBamboo : freshBamboo;
        g.set(x, cy + dy, cz + dz, col(x, cy + dy, cz + dz), MAT_SOLID);
      }
    }
  }

  // 3. 琴首与琴尾樟木岳山、7 枚古铜调音弦轴、7 座雁行青玉琴码与 7 根绷紧金丝琴弦（y = 53..58）
  g.box(11, 52, cz - 6, 13, 56, cz + 6, darkCamphor);
  g.box(90, 52, cz - 6, 92, 56, cz + 6, darkCamphor);

  const stringZs = [cz - 6, cz - 4, cz - 2, cz, cz + 2, cz + 4, cz + 6];
  const bridgeXs = [28, 35, 43, 51, 59, 67, 74];
  for (let s = 0; s < 7; s += 1) {
    const sz = stringZs[s];
    const bx = bridgeXs[s];
    // 琴首古铜弦轴
    g.box(8, 53, sz, 9, 55, sz, bronze, MAT_METAL);
    // 人字形青玉琴码（座落于筒脊并托起琴弦）
    g.box(bx - 1, 52, sz, bx + 1, 56, sz, celadonJade);
    // 贯通金蚕丝琴弦
    g.box(11, 56, sz, 92, 56, sz, silkString, MAT_METAL);
  }

  // 4. 琴尾双挂朱砂编织流苏琴穗（drape + weldLatestDrape，x = 94..97, y = 24..46）
  drape(
    g,
    3,
    20,
    (iu, iv) => [
      clampInt(95 + Math.sin((iv / 20) * Math.PI) * 1.2, 6, 100),
      clampInt(44 - iv, 22, 46),
      clampInt(cz - 1 + iu, 6, 30),
    ],
    cinnabarTassel,
    MAT_SOLID
  );
  weldLatestDrape(g, 3, 20, [-1, 0, 0], cinnabarTassel, MAT_SOLID);

  return finalizeMistfenHandle(id, g, ctx);
}

/* ==========================================================================
 * 四、雾沼清润药膳（2 项，small_props_culinary_relics，vs <= 0.008m，严格单材质 1 DC！）
 * ========================================================================== */

/**
 * 9. 青瓷莲纹碗金银花蜜淋龟苓膏 (c4_mf_dish_herbal_tortoise_jelly_honey_bowl)
 * vs = 0.0045m，严格全程 MAT_SOLID 实现 1 DC（declaredDrawCalls === 1）：
 * 苦竹编织隔热圆垫、外壁浮雕仰莲瓣纹的雾沼粉青瓷浅碗、碗内切块的乌亮龟苓膏冻、
 * 金黄透亮野生金银花蜜浇汁、双朵白金双色金银花与薄荷嫩叶点缀，碗沿斜搁青瓷小调羹。
 */
function buildHerbalTortoiseJellyHoneyBowlV3(id, ctx) {
  const g = grid(64, 28, 60, 0.0050);
  const cx = 31;
  const cz = 30;

  const bambooMat = bambooDeckShader(0x788c56, 0x627046);
  const camphorRim = paint('timber', 0x523926);
  const celadon = paint('glaze', 0x8cc2ad);
  const celadonDeep = paint('glaze', 0x4f8775);
  const celadonRim = paint('plaster', 0xc9e4d8);
  const herbalJelly = paint('glaze', 0x221d1a);
  const jellyHighlight = paint('glaze', 0x3b312b);
  const honeyGold = paint('glaze', 0xeab344);
  const blossomWhite = paint('plaster', 0xf6f2e4);
  const mintLeaf = paint('thatch', 0x4fa362);

  // 1. 苦竹编织圆茶垫（y = 0..2，全部 MAT_SOLID 保证 1 DC）
  lathe(
    g,
    cx,
    cz,
    [
      [0, 22.5],
      [1, 23.2],
      [2, 21.8],
    ],
    (x, y, z) => (Math.hypot(x - cx, z - cz) >= 20.4 ? camphorRim(x, y, z) : bambooMat(x, y, z)),
    MAT_SOLID
  );

  // 2. 浮雕莲瓣纹青瓷浅碗（y = 2..16）
  for (let y = 2; y <= 16; y += 1) {
    const t = (y - 2) / 14;
    const rOuter = y <= 4 ? 12.0 : 11.5 + Math.pow(t, 0.82) * 11.2;
    const rInner = y <= 5 ? 0 : rOuter - 2.4;
    const ir = Math.ceil(rOuter + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const petal = y >= 5 && y <= 14 ? Math.max(0, Math.cos(ang * 12)) * 0.75 : 0;
        if (r <= rOuter + petal && r >= rInner) {
          const col = y === 16 ? celadonRim : petal > 0.45 || y <= 4 ? celadonDeep : celadon;
          g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
        }
      }
    }
  }

  // 3. 碗内金银花蜜汤底（y = 6..13）与 9 块棱角分明的乌亮龟苓膏方丁（y = 11..17）
  lathe(g, cx, cz, [[6, 12.0], [12, 18.2], [13, 18.6]], herbalJelly, MAT_SOLID);
  lathe(g, cx, cz, [[13, 15.8], [14, 14.5]], honeyGold, MAT_SOLID);

  for (const gx of [-8, 0, 8]) {
    for (const gz of [-8, 0, 8]) {
      if (Math.hypot(gx, gz) > 12.5) continue;
      const jx = cx + gx + ((gz >> 2) & 1);
      const jz = cz + gz;
      const topY = gx === 0 && gz === 0 ? 18 : 17;
      g.box(
        jx - 3,
        12,
        jz - 3,
        jx + 2,
        topY,
        jz + 2,
        (x, y, z) => (y === topY && (x + z) % 3 === 0 ? honeyGold(x, y, z) : (x + y) % 4 === 0 ? jellyHighlight(x, y, z) : herbalJelly(x, y, z)),
        MAT_SOLID
      );
    }
  }

  // 4. 碗心金银花双色花朵、薄荷嫩叶与斜搭碗沿的青瓷小调羹（y = 15..22）
  strand(g, [[cx - 4, 18, cz - 1], [cx + 2, 20, cz + 2]], honeyGold, 1.1, MAT_SOLID);
  strand(g, [[cx - 1, 18, cz + 4], [cx + 4, 20, cz - 2]], blossomWhite, 1.1, MAT_SOLID);
  g.ellipsoid(cx - 5, 18, cz + 3, 2.8, 0.9, 1.6, mintLeaf, MAT_SOLID);

  // 青瓷调羹（勺斗浸于碗侧，翘柄伸出碗沿至 x = cx + 25）
  g.ellipsoid(cx + 12, 15, cz + 4, 4.2, 1.2, 2.8, celadonRim, MAT_SOLID);
  strand(
    g,
    [
      [cx + 15, 15, cz + 4],
      [cx + 21, 18, cz + 6],
      [cx + 26, 21, cz + 8],
    ],
    celadon,
    1.3,
    MAT_SOLID
  );

  return finalizeMistfenHandle(id, g, ctx);
}

/**
 * 10. 竹编提梁陶壶五花祛湿凉茶 (c4_mf_dish_five_flower_cooling_tea_bamboo_jug)
 * vs = 0.0052m，严格全程 MAT_SOLID 实现 1 DC（declaredDrawCalls === 1）：
 * 樟木边苦竹奉茶长盘、外裹菱纹苦竹隔热编篮的紫砂粗陶大肚凉茶壶（配弯流壶嘴、铜钮陶盖与高拱双股苦竹提梁），
 * 盘右侧并列两只盛满琥珀色五花凉茶（浮菊花金银花瓣）的青瓷小茶盏。
 */
function buildFiveFlowerCoolingTeaBambooJugV3(id, ctx) {
  const g = grid(64, 54, 46, 0.0052);

  const darkCamphor = paint('timber', 0x4b3321);
  const bambooTray = bambooDeckShader(0x788c56, 0x627046);
  const basketFresh = paint('thatch', 0x82965d);
  const basketAged = paint('timber', 0x5d6b41);
  const stoneware = paint('plaster', 0x6b4735);
  const bronzeKnob = paint('metal', 0xb88c46);
  const celadon = paint('glaze', 0x8cc2ad);
  const teaAmber = paint('glaze', 0x9e5c2b);
  const flowerGold = paint('glaze', 0xeab344);
  const flowerCream = paint('plaster', 0xf2ebd9);

  // 1. 樟木包边苦竹奉茶托盘（x = 4..59, z = 4..41, y = 0..3，全部 MAT_SOLID）
  stampBevelPlinth(g, 4, 0, 4, 59, 3, 41, 2, darkCamphor, MAT_SOLID);
  g.box(7, 3, 7, 56, 3, 38, bambooTray, MAT_SOLID);

  // 2. 左侧外罩苦竹菱格编篮的粗陶大肚凉茶壶（中心 jx = 23, jz = 23, y = 4..34）
  const jx = 23;
  const jz = 23;
  for (let y = 4; y <= 31; y += 1) {
    const t = (y - 4) / 27;
    const r = y <= 6 ? 9.8 : y >= 28 ? 6.8 + (31 - y) * 0.6 : 9.2 + Math.sin(t * Math.PI) * 5.2;
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const inBasket = y >= 7 && y <= 25;
        const weave = ((dx + y + dz) % 4 === 0);
        const col = !inBasket ? stoneware : weave ? basketAged : basketFresh;
        g.set(jx + dx, y, jz + dz, col(jx + dx, y, jz + dz), MAT_SOLID);
      }
    }
  }
  // 陶壶盖与古铜圆钮（y = 31..36）
  lathe(g, jx, jz, [[31, 7.2], [33, 5.2], [34, 2.2]], stoneware, MAT_SOLID);
  lathe(g, jx, jz, [[34, 1.8], [36, 1.4]], bronzeKnob, MAT_SOLID);

  // 向前右斜扬的粗陶弯流壶嘴（x = jx + 11 .. jx + 19, y = 18..29）
  strand(
    g,
    [
      [jx + 11, 18, jz],
      [jx + 16, 23, jz],
      [jx + 19, 28, jz],
    ],
    stoneware,
    2.1,
    MAT_SOLID
  );

  // 高拱双股编织老苦竹提梁（横跨壶肩两侧 z = jz - 12 .. jz + 12, 拱顶 y = 49）
  for (let s = 0; s <= 32; s += 1) {
    const u = (s / 32) * 2 - 1; // -1..1
    const hz = jz + u * 12.5;
    const hy = 25 + Math.round((1 - u * u) * 24);
    g.ellipsoid(jx - 1, hy, hz, 1.7, 1.5, 1.5, s % 5 === 0 ? darkCamphor : basketFresh, MAT_SOLID);
    g.ellipsoid(jx + 2, hy, hz, 1.7, 1.5, 1.5, s % 5 === 0 ? darkCamphor : basketAged, MAT_SOLID);
  }

  // 3. 托盘右侧两只青瓷五花凉茶饮杯（杯内琥珀茶汤漂浮杭白菊与金银花瓣）
  for (const [cupX, cupZ] of [[46, 15], [48, 30]]) {
    lathe(
      g,
      cupX,
      cupZ,
      [
        [4, 3.6],
        [7, 5.2],
        [12, 6.2],
      ],
      celadon,
      MAT_SOLID
    );
    lathe(g, cupX, cupZ, [[8, 4.4], [11, 5.0]], teaAmber, MAT_SOLID);
    g.set(cupX - 1, 12, cupZ, flowerGold(cupX, 12, cupZ), MAT_SOLID);
    g.set(cupX + 1, 12, cupZ + 1, flowerCream(cupX + 1, 12, cupZ + 1), MAT_SOLID);
  }
  // 托盘前角点缀两朵晒干金银花与甘草片
  strand(g, [[35, 4, 33], [40, 5, 35]], flowerGold, 1.0, MAT_SOLID);

  return finalizeMistfenHandle(id, g, ctx);
}

/* ==========================================================================
 * 五、雾沼采药乌篷苦竹平底筏（1 项，vehicles_ships_and_mechanisms，vs = 0.025m）
 * ========================================================================== */

/**
 * 11. 雾沼采药乌篷苦竹平底筏 (c4_mf_vessel_poled_bamboo_apothecary_raft)
 * vs = 0.0250m（14 格 * 0.025m = -0.3500m 浅吃水线，严格对齐契约 bounds.min.y === -0.35）：
 * 跨度约 88 x 68 x 216（2.20m x 1.70m x 5.40m >= 42x36x64）：
 * 由 9 根碗口粗老苦竹圆筒并排捆扎而成的浅滩平底采药竹筏，首部（+Z）微翘成优雅流线弧度并设伴宠嗅药站台与驱瘴艾草高挂灯，
 * 中段搭建拱形竹篾黑棕芦席乌篷船舱（两侧垂卷芦苇帘 drape），舱内外陈设满载草药的竹编药篓与朱砂封坛，
 * 筏尾（-Z）铺设樟木掌舵踏台并斜架细长苦竹撑船长篙。
 */
function buildPoledBambooApothecaryRaftV3(id, ctx) {
  const VS = 0.0250;
  const ORIGIN_Y = -0.35; // 14 * 0.025m = 0.35m 精确吃水深度
  const g = grid(96, 74, 224, VS);
  const cx = 48;

  const freshBamboo = quantizePainter(paint('thatch', 0x788c56), 2, 2, 8);
  const agedBamboo = quantizePainter(paint('timber', 0x5f6e43), 2, 2, 8);
  const submergedMoss = quantizePainter(mossyPilingStone(0x4a5d46, 0x3b4d39), 4, 2, 8);
  const darkCamphor = quantizePainter(paint('timber', 0x4b3321), 3, 2, 6);
  const warmCamphor = quantizePainter(paint('timber', 0x755237), 3, 2, 6);
  const blackSedge = quantizePainter(sedgeReedRoof(0x3d3229, 0x2b231d), 3, 2, 8);
  const reedMat = quantizePainter(paint('thatch', 0x6b5540), 3, 2, 6);
  const cinnabarCord = quantizePainter(paint('silk', 0xa83b36), 2, 2, 4);
  const celadon = quantizePainter(paint('glaze', 0x8cc2ad), 2, 2, 2);
  const herbGreen = quantizePainter(paint('thatch', 0x5c8f60), 2, 2, 2);
  const blossomGold = quantizePainter(paint('glaze', 0xe6af4b), 2, 2, 2);
  const bronze = quantizePainter(paint('metal', 0xc89a48), 2, 2, 2);

  // 1. 九根并排捆扎的粗壮老苦竹浮筒筏身（x = 12..84，z = 8..212，y = 0..24）
  const culmXs = [16, 24, 32, 40, 48, 56, 64, 72, 80];
  for (let z = 8; z <= 212; z += 1) {
    const prowT = z > 168 ? (z - 168) / 44 : 0;
    const sternT = z < 28 ? (28 - z) / 20 : 0;
    const liftY = Math.round(prowT * prowT * 11 + sternT * sternT * 3.5);
    const taper = prowT > 0 ? 1 - prowT * 0.22 : 1;
    const isNode = z % 22 === 0;

    for (let idx = 0; idx < culmXs.length; idx += 1) {
      const rawDx = culmXs[idx] - cx;
      const bx = Math.round(cx + rawDx * taper);
      const rad = isNode ? 4.8 : 4.4;
      const baseCy = 5 + liftY;
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          if (Math.hypot(dx, dy) > rad) continue;
          const py = baseCy + dy;
          if (py < 0) continue;
          const col = py <= 4 ? submergedMoss : isNode ? darkCamphor : (idx & 1) === 0 ? freshBamboo : agedBamboo;
          g.set(bx + dx, py, z, col(bx + dx, py, z), MAT_SOLID);
        }
      }
    }
  }
  // 平底主段 y = 0 实心接地（精确锁定 -0.3500m 吃水底面）
  g.box(15, 0, 54, 81, 2, 154, submergedMoss, MAT_SOLID);

  // 2. 五道横向老樟木穿榫压梁与朱砂麻绳十字绑扎扣，以及中段防滑苦竹甲板铺板
  for (const bz of [24, 62, 108, 154, 192]) {
    const prowT = bz > 168 ? (bz - 168) / 44 : 0;
    const sternT = bz < 28 ? (28 - bz) / 20 : 0;
    const by = 9 + Math.round(prowT * prowT * 11 + sternT * sternT * 3.5);
    const halfW = bz > 168 ? 31 : 38;
    g.box(cx - halfW, by, bz - 2, cx + halfW, by + 2, bz + 2, darkCamphor, MAT_SOLID);
    for (const lx of [cx - halfW + 4, cx - 16, cx, cx + 16, cx + halfW - 4]) {
      g.box(lx - 1, by + 2, bz - 2, lx + 1, by + 3, bz + 2, cinnabarCord, MAT_SOLID);
    }
  }
  g.box(16, 10, 18, 80, 11, 166, warmCamphor, MAT_SOLID);

  // 3. 中段拱形竹篾黑棕乌篷船舱（z = 72..144, x = 16..80, y = 12..48）
  for (let z = 72; z <= 144; z += 1) {
    const isRib = z === 72 || z === 96 || z === 120 || z === 144;
    for (let angStep = 0; angStep <= 48; angStep += 1) {
      const theta = (angStep / 48) * Math.PI;
      const ax = Math.round(cx + Math.cos(theta) * 30);
      const ay = Math.round(13 + Math.sin(theta) * 33);
      const thick = isRib ? 2 : 1;
      g.box(
        ax - 1,
        ay,
        z,
        ax + 1,
        ay + thick,
        z,
        isRib ? darkCamphor : Math.floor(angStep / 4) % 3 === 0 ? reedMat : blackSedge,
        MAT_SOLID
      );
    }
  }
  // 乌篷两侧半卷防雨芦席侧帘（drape + weldLatestDrape）
  for (const s of [-1, 1]) {
    drape(
      g,
      20,
      10,
      (iu, iv) => [
        clampInt(cx + s * (29 - iv * 0.3), 10, 86),
        clampInt(26 - iv, 12, 30),
        clampInt(80 + iu * 2.8, 72, 144),
      ],
      reedMat,
      MAT_SOLID
    );
    weldLatestDrape(g, 20, 10, [-s, 0, 0], reedMat, MAT_SOLID);
  }

  // 4. 舱内与前甲板采药陈设：两只满载百草的竹编大药篓、朱砂封口青瓷灵药坛与筏首伴宠踏台
  for (const [kx, kz, herbCol] of [[31, 92, herbGreen], [33, 156, blossomGold]]) {
    lathe(g, kx, kz, [[12, 5.8], [18, 7.2], [24, 6.6], [26, 7.0]], freshBamboo, MAT_SOLID);
    g.ellipsoid(kx, 27, kz, 5.8, 2.5, 5.8, herbCol, MAT_SOLID);
  }
  for (const [jx, jz] of [[63, 98], [62, 118]]) {
    lathe(g, jx, jz, [[12, 4.8], [18, 6.4], [23, 3.8], [25, 4.4]], celadon, MAT_SOLID);
    g.box(jx - 3, 25, jz - 3, jx + 3, 27, jz + 3, cinnabarCord, MAT_SOLID);
  }
  g.box(38, 7, 183, 58, 18, 197, darkCamphor, MAT_SOLID);
  g.box(36, 18, 182, 60, 21, 198, warmCamphor, MAT_SOLID);
  strand(
    g,
    [
      [48, 18, 195],
      [48, 44, 202],
      [48, 62, 210],
      [48, 65, 217],
      [48, 59, 218],
    ],
    darkCamphor,
    1.8,
    MAT_SOLID
  );
  lathe(g, 48, 218, [[49, 3.0], [54, 4.6], [58, 3.0]], 0xf5be58, MAT_COAL);
  lathe(g, 48, 218, [[58, 3.6], [60, 2.0]], bronze, MAT_METAL);

  // 5. 筏尾撑篙掌舵台与斜置右舷叉架上的长苦竹撑船篙
  g.box(32, 12, 18, 64, 14, 42, darkCamphor, MAT_SOLID);
  for (const fz of [36, 148]) {
    g.box(75, 12, fz, 78, 22, fz + 2, darkCamphor, MAT_SOLID);
  }
  strand(g, [[76, 18, 12], [76, 22, 92], [76, 24, 172]], freshBamboo, 1.4, MAT_SOLID);

  return finalizeMistfenHandle(id, g, ctx, { waterlineY: 0 }, ORIGIN_Y);
}

/* ==========================================================================
 * 六、18 骨骼 quadruped 可动绑定雾沼荧光孢子巨蟾（1 项，creatures_fauna_and_pets）
 * ========================================================================== */

function sweepLimb(g, samples, color, mat = MAT_SOLID) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.95));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        Math.max(1.0, a[3] + (b[3] - a[3]) * t),
        Math.max(1.0, a[4] + (b[4] - a[4]) * t),
        Math.max(1.0, a[5] + (b[5] - a[5]) * t),
        color,
        mat
      );
    }
  }
}

function sealBoneComponent(g, ax, ay, az) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const S = X * Z;
  const ix = Math.max(0, Math.min(X - 2, Math.round(ax)));
  const iy = Math.max(0, Math.min(Y - 2, Math.round(ay)));
  const iz = Math.max(0, Math.min(Z - 2, Math.round(az)));

  let fallbackColor = 0;
  for (let r = 0; r <= 5 && !fallbackColor; r += 1) {
    for (let dy = -r; dy <= r && !fallbackColor; dy += 1) {
      for (let dz = -r; dz <= r && !fallbackColor; dz += 1) {
        for (let dx = -r; dx <= r && !fallbackColor; dx += 1) {
          const v = g.get(ix + dx, iy + dy, iz + dz);
          if (v) fallbackColor = v & 0xffffff;
        }
      }
    }
  }
  if (fallbackColor) {
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = 0; dz <= 1; dz += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          if (!g.get(ix + dx, iy + dy, iz + dz)) {
            g.set(ix + dx, iy + dy, iz + dz, fallbackColor, MAT_SOLID);
          }
        }
      }
    }
  }

  const compId = new Int32Array(cells.length);
  const q = new Uint32Array(cells.length);
  let bestId = 0;
  let bestSize = 0;
  let curId = 0;

  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || compId[i]) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    compId[i] = curId;
    q[tail++] = i;
    while (head < tail) {
      const cur = q[head++];
      const x = cur % X;
      const z = Math.floor(cur / X) % Z;
      const y = Math.floor(cur / S);
      if (x > 0 && cells[cur - 1] && !compId[cur - 1]) {
        compId[cur - 1] = curId;
        q[tail++] = cur - 1;
      }
      if (x + 1 < X && cells[cur + 1] && !compId[cur + 1]) {
        compId[cur + 1] = curId;
        q[tail++] = cur + 1;
      }
      if (z > 0 && cells[cur - X] && !compId[cur - X]) {
        compId[cur - X] = curId;
        q[tail++] = cur - X;
      }
      if (z + 1 < Z && cells[cur + X] && !compId[cur + X]) {
        compId[cur + X] = curId;
        q[tail++] = cur + X;
      }
      if (y > 0 && cells[cur - S] && !compId[cur - S]) {
        compId[cur - S] = curId;
        q[tail++] = cur - S;
      }
      if (y + 1 < Y && cells[cur + S] && !compId[cur + S]) {
        compId[cur + S] = curId;
        q[tail++] = cur + S;
      }
    }
    if (tail > bestSize) {
      bestSize = tail;
      bestId = curId;
    }
  }

  if (curId > 1) {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] && compId[i] !== bestId) {
        cells[i] = 0;
      }
    }
  }
}

function createWorldRig(id, vs, archetype, ctx = {}, options = {}) {
  const { bone, complete } = rig(id, vs, archetype, ctx, options);
  bone('root', null, [0, 0, 0]);

  function wBone(name, parent, rawPivot, wBox, sculptFn) {
    const pivot = rawPivot.map(Math.round);
    const wx0 = Math.min(wBox[0], pivot[0] - 3);
    const wx1 = Math.max(wBox[1], pivot[0] + 3);
    const wy0 = Math.min(wBox[2], pivot[1] - 3);
    const wy1 = Math.max(wBox[3], pivot[1] + 3);
    const wz0 = Math.min(wBox[4], pivot[2] - 3);
    const wz1 = Math.max(wBox[5], pivot[2] + 3);

    const dims = [wx1 - wx0 + 1, wy1 - wy0 + 1, wz1 - wz0 + 1];
    const anchor = [pivot[0] - wx0, pivot[1] - wy0, pivot[2] - wz0];

    bone(name, parent, pivot, dims, anchor, (g) => {
      const wrap = (c) =>
        typeof c === 'function' ? (lx, ly, lz) => c(lx + wx0, ly + wy0, lz + wz0) : c;
      const wg = {
        set(x, y, z, c, m = MAT_SOLID) {
          const ix = Math.round(x);
          const iy = Math.round(y);
          const iz = Math.round(z);
          g.set(ix - wx0, iy - wy0, iz - wz0, typeof c === 'function' ? c(ix, iy, iz) : c, m);
        },
        box(x0, y0, z0, x1, y1, z1, c, m = MAT_SOLID) {
          g.box(
            Math.round(x0) - wx0,
            Math.round(y0) - wy0,
            Math.round(z0) - wz0,
            Math.round(x1) - wx0,
            Math.round(y1) - wy0,
            Math.round(z1) - wz0,
            wrap(c),
            m
          );
        },
        ellipsoid(cx, cy, cz, rx, ry, rz, c, m = MAT_SOLID) {
          g.ellipsoid(cx - wx0, cy - wy0, cz - wz0, rx, ry, rz, wrap(c), m);
        },
        sweep(samples, c, m = MAT_SOLID) {
          sweepLimb(
            g,
            samples.map((s) => [s[0] - wx0, s[1] - wy0, s[2] - wz0, s[3], s[4], s[5]]),
            wrap(c),
            m
          );
        },
      };
      sculptFn(wg);
      sealBoneComponent(g, anchor[0], anchor[1], anchor[2]);
    });
  }

  return { wBone, complete };
}

/**
 * 12. 雾沼荧光孢子巨蟾 (c4_mf_mon_lantern_spore_mire_toad)
 * vs = 0.020m，标准 quadruped 全部 18 个解剖骨骼（含 root 共 19 节点，5 段动态动作 idle/walk/run/attack/graze）：
 * 宽扁鼓腹伏地蓄力蹲姿，粗糙苍苔绿疣粒蟾皮与灰白软腹，背脊共生多枚青金双色发光灯笼孢子菌囊，
 * 巨阔蛤蟆头顶凸起琥珀横瞳巨眼，耳后耸立耳后毒腺角冠（ear_L/R），下颌鼓胀鸣囊与粉红粘液舌尖（jaw），
 * 尾椎延伸三节共生荧光孢子菌褶尾冠（tail_0..2），配粗短内扣前掌与强健蒜瓣肌肉折叠蹼足后腿！
 */
function buildLanternSporeMireToadV3(id, ctx) {
  const mireGreen = paint('scale', 0x485e43);
  const deepWart = paint('scale', 0x2f422c);
  const mossRidge = paint('thatch', 0x678252);
  const paleBelly = paint('plaster', 0xa8ab93);
  const sporeCyan = paint('glaze', 0x66e0c2);
  const sporeAmber = paint('glaze', 0xf2be5c);
  const glandBronze = paint('scale', 0x8f6d3b);
  const tongueRose = paint('glaze', 0xc95f6b);

  const toadHide = (x, y, z) => {
    if (y <= 15) return paleBelly(x, y, z);
    const wart = ((Math.floor(x / 3) * 7 + Math.floor(z / 3) * 11 + Math.floor(y / 2) * 5) % 6) === 0;
    if (wart) return deepWart(x, y, z);
    if (Math.abs(Math.abs(x) - 11) <= 2 && y >= 28) return mossRidge(x, y, z);
    return mireGreen(x, y, z);
  };

  const { wBone, complete } = createWorldRig(id, 0.020, 'quadruped', ctx);

  // 1. 宽厚后胯骨盆与背腰荧光孢子副囊 (`pelvis`)
  wBone('pelvis', 'root', [0, 19, -11], [-22, 22, 8, 38, -26, 4], (wg) => {
    wg.ellipsoid(0, 20, -11, 17.5, 11.5, 13.0, toadHide);
    wg.ellipsoid(0, 23, -2, 16.5, 10.5, 5.0, toadHide);
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 7, 31, -13, 4.2, 4.5, 4.2, sporeCyan, MAT_GLASS);
      wg.ellipsoid(s * 7, 34, -13, 2.6, 2.0, 2.6, sporeAmber, MAT_COAL);
    }
  });

  // 2. 鼓腹巨躯与背脊主共生灯笼荧光菌囊群 (`torso`)
  wBone('torso', 'pelvis', [0, 23, -2], [-24, 24, 10, 48, -8, 19], (wg) => {
    wg.sweep(
      [
        [0, 22, -2, 18.5, 12.5, 9.0],
        [0, 26, 9, 17.8, 12.8, 10.0],
      ],
      toadHide
    );
    // 背脊三枚巨型完整雾沼荧光灯笼菌囊（伞柄 + 发光青金菌冠）
    for (const [sx, sy, sz, rad] of [
      [0, 38, 4, 5.6],
      [-9, 36, 0, 4.6],
      [9, 36, 0, 4.6],
      [-8, 37, 10, 4.2],
      [8, 37, 10, 4.2],
    ]) {
      wg.ellipsoid(sx, sy - 3, sz, rad * 0.65, 3.2, rad * 0.65, mossRidge);
      wg.ellipsoid(sx, sy + 1, sz, rad, rad * 0.88, rad, sporeCyan, MAT_GLASS);
      wg.ellipsoid(sx, sy + 3, sz, rad * 0.55, rad * 0.45, rad * 0.55, sporeAmber, MAT_COAL);
    }
  });

  // 3. 粗阔蟾颈与咽喉过渡段 (`neck_0`)
  wBone('neck_0', 'torso', [0, 27, 14], [-19, 19, 16, 40, 9, 24], (wg) => {
    wg.sweep(
      [
        [0, 27, 13, 15.8, 10.6, 5.5],
        [0, 29, 19, 15.2, 9.8, 5.2],
      ],
      toadHide
    );
  });

  // 4. 宽阔扁平巨蟾头颅与高耸琥珀横瞳荧光巨眼 (`head`)
  wBone('head', 'neck_0', [0, 29, 19], [-20, 20, 22, 46, 15, 39], (wg) => {
    wg.sweep(
      [
        [0, 30, 20, 15.6, 7.8, 7.2],
        [0, 28, 31, 12.4, 5.6, 6.8],
      ],
      toadHide
    );
    for (const s of [-1, 1]) {
      wg.ellipsoid(s * 9.5, 37.5, 25, 4.6, 4.8, 4.8, mossRidge);
      wg.ellipsoid(s * 10.2, 38.2, 26, 3.4, 3.6, 3.6, sporeAmber, MAT_COAL);
      wg.box(s * 11 - 1, 38, 28, s * 11 + 1, 39, 29, 0x141814);
    }
  });

  // 5. 鼓胀灰白鸣囊下颌与微露捕虫粘舌 (`jaw`)
  wBone('jaw', 'head', [0, 24, 20], [-16, 16, 14, 28, 16, 37], (wg) => {
    wg.sweep(
      [
        [0, 21, 22, 13.2, 6.2, 6.8],
        [0, 22, 31, 10.6, 4.2, 5.6],
      ],
      paleBelly
    );
    wg.ellipsoid(0, 24.5, 32, 4.5, 1.8, 4.2, tongueRose);
  });

  // 6 & 7. 左右耳后巨型毒腺隆起与孢子冠角 (`ear_L`, `ear_R`)
  for (const [name, s] of [['ear_L', -1], ['ear_R', 1]]) {
    wBone(name, 'head', [s * 12, 33, 21], [s * 12 - 7, s * 12 + 7, 29, 44, 15, 27], (wg) => {
      wg.sweep(
        [
          [s * 12, 33, 21, 4.2, 3.6, 4.6],
          [s * 14.5, 38, 18, 3.2, 3.0, 3.4],
        ],
        glandBronze
      );
      wg.ellipsoid(s * 15, 40, 17.5, 2.2, 2.2, 2.2, sporeCyan, MAT_GLASS);
    });
  }

  // 8, 9, 10. 三节尾椎两栖共生孢子菌褶尾冠 (`tail_0` -> `tail_1` -> `tail_2`)
  wBone('tail_0', 'pelvis', [0, 20, -23], [-9, 9, 14, 28, -32, -19], (wg) => {
    wg.sweep([[0, 20, -22, 6.4, 4.8, 4.2], [0, 19, -28, 4.8, 3.8, 3.8]], toadHide);
    wg.ellipsoid(0, 24, -26, 3.2, 2.6, 3.0, sporeCyan, MAT_GLASS);
  });
  wBone('tail_1', 'tail_0', [0, 19, -28], [-7, 7, 14, 26, -38, -25], (wg) => {
    wg.sweep([[0, 19, -28, 4.4, 3.4, 3.2], [0, 18.5, -34, 3.2, 2.8, 3.0]], mossRidge);
    wg.ellipsoid(0, 22, -32, 2.4, 2.0, 2.4, sporeAmber, MAT_COAL);
  });
  wBone('tail_2', 'tail_1', [0, 18, -34], [-6, 6, 14, 25, -43, -31], (wg) => {
    wg.sweep([[0, 18.5, -34, 2.8, 2.4, 2.6], [0, 20, -39, 2.2, 2.6, 2.8]], sporeCyan, MAT_GLASS);
  });

  // 11..14. 左右粗壮内扣前肢与四趾泥沼肉垫 (`leg_FL_upper/lower`, `leg_FR_upper/lower`)
  for (const [sideTag, s] of [['FL', -1], ['FR', 1]]) {
    wBone(`leg_${sideTag}_upper`, 'torso', [s * 16, 18, 10], [s * 16 - 9, s * 16 + 9, 8, 24, 3, 18], (wg) => {
      wg.sweep(
        [
          [s * 16, 18, 10, 4.8, 4.8, 4.8],
          [s * 20, 11, 12, 4.0, 4.0, 4.2],
        ],
        toadHide
      );
    });
    wBone(`leg_${sideTag}_lower`, `leg_${sideTag}_upper`, [s * 20, 11, 12], [s * 20 - 8, s * 20 + 8, 0, 15, 6, 24], (wg) => {
      wg.sweep(
        [
          [s * 20, 11, 12, 3.8, 3.8, 3.8],
          [s * 18, 3, 16, 3.6, 2.6, 4.2],
        ],
        toadHide
      );
      // 接地四趾前蹼掌（确保 y = 0 扎实踩地）
      wg.box(s * 18 - 4, 0, 13, s * 18 + 4, 2, 21, deepWart);
    });
  }

  // 15..18. 左右肥厚蒜瓣肌肉折叠后腿与宽阔蹼足 (`leg_BL_upper/lower`, `leg_BR_upper/lower`)
  for (const [sideTag, s] of [['BL', -1], ['BR', 1]]) {
    wBone(`leg_${sideTag}_upper`, 'pelvis', [s * 16, 18, -13], [s * 16 - 11, s * 16 + 11, 7, 26, -24, -4], (wg) => {
      wg.sweep(
        [
          [s * 16, 18, -13, 6.4, 6.8, 6.6],
          [s * 23, 12, -8, 5.6, 5.8, 6.0],
        ],
        toadHide
      );
    });
    wBone(`leg_${sideTag}_lower`, `leg_${sideTag}_upper`, [s * 23, 12, -8], [s * 23 - 10, s * 23 + 10, 0, 16, -20, 3], (wg) => {
      wg.sweep(
        [
          [s * 23, 12, -8, 5.0, 5.0, 5.2],
          [s * 21, 5, -15, 4.2, 3.8, 4.6],
          [s * 21, 2, -6, 4.8, 2.2, 6.2],
        ],
        toadHide
      );
      wg.box(s * 21 - 5, 0, -14, s * 21 + 5, 2, 0, deepWart);
    });
  }

  return complete();
}

/* ==========================================================================
 * 七、整包 12 项 V3/V3.2 规格注册表与七大基类无损升级适配器
 * ========================================================================== */

const HERB_CABINET_ID = 'c4_mf_furn_hundred_herb_drawer_cabinet';
const ALEMBIC_STILL_ID = 'c4_mf_furn_copper_gourd_alembic_still';
const APOTHECARION_ID = 'c4_mf_prem_alembic_elixir_apothecarion';
const RAFT_ID = 'c4_mf_vessel_poled_bamboo_apothecary_raft';
const WAND_ID = 'c4_mf_wep_jade_pestle_censer_wand';
const ZITHER_ID = 'c4_mf_inst_mist_bamboo_tube_zither';

const HERB_CABINET_ARTICULATIONS = Object.freeze(
  Array.from({ length: 16 }, (_, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    return Object.freeze({
      node: `drawer_r${row}_c${col}`,
      type: 'slide',
      axis: Object.freeze([0, 0, 1]),
      distance: 0.18,
      damping: 12,
    });
  })
);

const HERB_CABINET_DRAWER_SOCKETS = Object.freeze(
  Array.from({ length: 16 }, (_, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const node = `drawer_r${row}_c${col}`;
    const x = +(((9 + col * 29 + 13) - 66.0) * 0.016).toFixed(4);
    return makeFrontInteractionSocket({
      id: node,
      entityId: HERB_CABINET_ID,
      part: node,
      actionId: 'store',
      labelZh: '拉开百草药屉',
      exitLabelZh: '推回百草药屉',
      x,
      zApproach: 0.74,
      zContact: 0.46,
      zExit: 0.90,
    });
  })
);

const MISTFEN_FURNISHING_V32_OVERRIDES = Object.freeze({
  [HERB_CABINET_ID]: Object.freeze({
    role: 'counter',
    interactionType: 'store',
    motionClearanceM: 0.22,
    supportsClutter: true,
    surfaceTopY: 0.816,
    supportRects: Object.freeze([
      Object.freeze({ x: -0.032, z: 0.152, hx: 0.416, hz: 0.12 }),
    ]),
    articulations: HERB_CABINET_ARTICULATIONS,
    storageProfile: Object.freeze({
      kind: 'cabinet',
      slots: 16,
      lockable: true,
      locked: false,
      lootTags: Object.freeze(['herb', 'elixir', 'apothecary']),
    }),
    interactionSockets: HERB_CABINET_DRAWER_SOCKETS,
  }),
  [ALEMBIC_STILL_ID]: Object.freeze({
    role: 'workbench',
    interactionType: 'craft',
    supportsClutter: true,
    surfaceTopY: 0.78,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.5025, z: 0.0075, hx: 0.1275, hz: 0.2025 }),
    ]),
    interactionSockets: Object.freeze([
      makeFrontInteractionSocket({
        id: 'alembic_still_front',
        entityId: ALEMBIC_STILL_ID,
        actionId: 'craft',
        labelZh: '调校紫铜蒸馏丹釜',
        exitLabelZh: '离开蒸馏丹釜',
        x: 0,
        zApproach: 0.72,
        zContact: 0.44,
        zExit: 0.88,
      }),
    ]),
  }),
});

const MISTFEN_GRIP_SOCKETS = Object.freeze({
  [WAND_ID]: Object.freeze([
    makeAvatarGripSocket('grip.R', 'hand.R', { x: 0, y: 0.18, z: 0 }),
    makeAvatarGripSocket('belt.R', 'pelvis', { x: 0.16, y: -0.04, z: 0.04 }),
  ]),
  [ZITHER_ID]: Object.freeze([
    makeAvatarGripSocket('grip.L', 'hand.L', { x: -0.16, y: 0.35, z: 0.04 }),
    makeAvatarGripSocket('grip.R', 'hand.R', { x: 0.16, y: 0.35, z: 0.04 }),
    makeAvatarGripSocket('back.low', 'spine', { x: 0, y: 0.22, z: -0.14 }),
  ]),
});


const Mistfen_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const Mistfen_LA_VS = 1 / 16;
const Mistfen_r5 = (n) => +n.toFixed(5);

function finalizeLaMistfenHandle(handle, mod, defaultVs = Mistfen_LA_VS, defaultGrade = 14) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = Mistfen_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = Mistfen_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = Mistfen_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = Mistfen_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = Mistfen_r5(bb.min.y + targetMinY);
          bb.max.y = Mistfen_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && Mistfen_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laMistfenSpec(mod, span, forwardAtomic = false) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? Mistfen_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: Mistfen_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    ...(forwardAtomic && mod?.atomicSpec && mod.atomicSpec.version === 1 ? { atomicSpec: mod.atomicSpec } : {}),
    ...(forwardAtomic && Array.isArray(mod?.interactionSockets) && mod.interactionSockets.length ? { interactionSockets: mod.interactionSockets } : {}),
    build: (id = mod.entryId, ctx = {}) => finalizeLaMistfenHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaMistfenSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? Mistfen_LA_VS;
  const minY = Mistfen_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => Mistfen_r5(n * voxelM));
  const halfW = Mistfen_r5(w * 0.5);
  const halfD = Mistfen_r5(d * 0.5);
  const maxY = Mistfen_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = Mistfen_r5(Math.min(maxY, 5.8));
  const doorHalf = Mistfen_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: Mistfen_r5(x0), y: Mistfen_r5(y0), z: Mistfen_r5(z0) }),
          max: Object.freeze({ x: Mistfen_r5(x1), y: Mistfen_r5(y1), z: Mistfen_r5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: Mistfen_r5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: Mistfen_r5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: Mistfen_r5(-halfW + wallT), maxX: Mistfen_r5(halfW - wallT), minZ: Mistfen_r5(-halfD + wallT), maxZ: Mistfen_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: Mistfen_r5(-halfW + wallT), y: minY, z: Mistfen_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: Mistfen_r5(halfW - wallT), y: 0, z: Mistfen_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: Mistfen_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.atomicSpec ? { atomicSpec: cfg.atomicSpec } : {}),
      ...(cfg.interactionSockets ? { interactionSockets: cfg.interactionSockets } : {}),
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

function atMistfenSpec(mod, span) {
  const vs = mod?.spec?.voxelSizeMeters ?? 0.02;
  const spec = mod?.spec?.voxelSizeMeters == null ? Object.freeze({ ...(mod?.spec || {}), voxelSizeMeters: vs }) : mod.spec;
  return Object.freeze({
    isAt: true,
    vs,
    span: Object.freeze(span),
    spec,
    furnishingMeta: mod.furnishingMeta,
    atomicSpec: mod.atomicSpec,
    build: (id = mod.entryId, ctx = {}) => {
      const h = finalizeLaMistfenHandle(mod.build(id, ctx), mod, vs, 0);
      if (h) {
        if (!h.furnishingMeta && mod.furnishingMeta) h.furnishingMeta = mod.furnishingMeta;
        if (!h.atomicSpec && mod.atomicSpec) h.atomicSpec = mod.atomicSpec;
      }
      return h;
    },
  });
}

function mergeMistfenAtSockets(rawSockets, modSockets) {
  if (!Array.isArray(modSockets)) return rawSockets;
  const byId = new Map((rawSockets || []).map((s) => [s.id, s]));
  return Object.freeze(
    modSockets.map((ms) => {
      const rs = byId.get(ms.id);
      if (!rs) return ms;
      return Object.freeze({
        ...rs,
        ...ms,
        ...(ms.approachLocal ? { approachLocal: Object.freeze({ ...(rs.approachLocal || {}), ...ms.approachLocal }) } : {}),
        ...(ms.contactLocal ? { contactLocal: Object.freeze({ ...(rs.contactLocal || {}), ...ms.contactLocal }) } : {}),
        ...(ms.exitLocal ? { exitLocal: Object.freeze({ ...(rs.exitLocal || {}), ...ms.exitLocal }) } : {}),
      });
    })
  );
}

export const MISTFEN_MARKET_V3_SPECS = Object.freeze({
  c4_mf_bld_floating_bamboo_herb_bazaar: laMistfenSpec(la34FloatingBambooHerbBazaar, [211, 141, 148], true),
  c4_mf_prem_alembic_elixir_apothecarion: laMistfenSpec(la34AlembicElixirApothecarion, [137, 170, 125]),
  c4_mf_furn_hundred_herb_drawer_cabinet: {
    build: buildHundredHerbDrawerCabinetV3,
    vs: 0.0160,
    span: [126, 104, 40],
  },
  c4_mf_furn_copper_gourd_alembic_still: atMistfenSpec(at405FurnCopperGourdAlembicStill, [70, 84, 29]),
  c4_mf_garment_veiled_bamboo_apothecary_hat: {
    build: buildVeiledBambooApothecaryHatV3,
    vs: 0.0065,
    span: [57, 73, 57],
  },
  c4_mf_garment_herb_pouch_sash_apron: {
    build: buildHerbPouchSashApronV3,
    vs: 0.0075,
    span: [45, 79, 21],
  },
  c4_mf_wep_jade_pestle_censer_wand: {
    build: buildJadePestleCenserWandV3,
    vs: 0.0060,
    span: [31, 112, 15],
  },
  c4_mf_inst_mist_bamboo_tube_zither: {
    build: buildMistBambooTubeZitherV3,
    vs: 0.0080,
    span: [89, 57, 25],
  },
  c4_mf_dish_herbal_tortoise_jelly_honey_bowl: {
    build: buildHerbalTortoiseJellyHoneyBowlV3,
    vs: 0.0050,
    span: [51, 23, 47],
  },
  c4_mf_dish_five_flower_cooling_tea_bamboo_jug: {
    build: buildFiveFlowerCoolingTeaBambooJugV3,
    vs: 0.0052,
    span: [56, 51, 38],
  },
  c4_mf_vessel_poled_bamboo_apothecary_raft: {
    build: buildPoledBambooApothecaryRaftV3,
    vs: 0.0250,
    isVessel: true,
    originY: -0.35,
    span: [77, 67, 215],
  },
  c4_mf_mon_lantern_spore_mire_toad: {
    build: buildLanternSporeMireToadV3,
    vs: 0.0200,
    span: [57, 44, 79],
  },
});

function makeCenteredBounds(span, vs, originY = 0) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({
      x: +(-w / 2).toFixed(5),
      y: +originY.toFixed(5),
      z: +(-d / 2).toFixed(5),
    }),
    max: Object.freeze({
      x: +(w / 2).toFixed(5),
      y: +(h + originY).toFixed(5),
      z: +(d / 2).toFixed(5),
    }),
  });
}

function buildAlignedMistfenBuildingSpatial(entry, bounds, cfg) {
  const base = entry.buildingMeta;
  const doorW = +(32 * cfg.vs).toFixed(4);
  const doorH = +(44 * cfg.vs).toFixed(4);
  const doorHalf = doorW * 0.5;
  const doorCx = cfg.doorCenterX ?? 0;
  const wallT = 0.42;
  const frontZ = +(bounds.max.z - (cfg.frontWallOffsetFromMaxZ ?? 0.88)).toFixed(4);
  const wallTopY = +(Math.max(3.5, bounds.max.y * 0.72)).toFixed(4);
  const r4 = (v) => Math.round(v * 10000) / 10000;

  const mkCol = (suffix, tag, minX, minY, minZ, maxX, maxY, maxZ) =>
    Object.freeze({
      id: `${entry.id}_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: entry.id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: r4(minX), y: r4(minY), z: r4(minZ) }),
        max: Object.freeze({ x: r4(maxX), y: r4(maxY), z: r4(maxZ) }),
      }),
    });

  const colliders = Object.freeze([
    mkCol('col_back_wall', 'exterior_wall_back', bounds.min.x + 0.25, 0, bounds.min.z + 0.25, bounds.max.x - 0.25, wallTopY, bounds.min.z + 0.25 + wallT),
    mkCol('col_left_wall', 'exterior_wall_left', bounds.min.x + 0.25, 0, bounds.min.z + 0.25 + wallT, bounds.min.x + 0.25 + wallT, wallTopY, frontZ - wallT),
    mkCol('col_right_wall', 'exterior_wall_right', bounds.max.x - 0.25 - wallT, 0, bounds.min.z + 0.25 + wallT, bounds.max.x - 0.25, wallTopY, frontZ - wallT),
    mkCol('col_front_left_pier', 'exterior_wall_front_left', bounds.min.x + 0.25, 0, frontZ - wallT, doorCx - doorHalf, wallTopY, frontZ),
    mkCol('col_front_right_pier', 'exterior_wall_front_right', doorCx + doorHalf, 0, frontZ - wallT, bounds.max.x - 0.25, wallTopY, frontZ),
    mkCol('col_front_lintel', 'exterior_door_lintel', doorCx - doorHalf, doorH, frontZ - wallT, doorCx + doorHalf, wallTopY, frontZ),
  ]);

  const portals = Object.freeze(
    base.portals.map((p) =>
      Object.freeze({
        ...p,
        width: doorW,
        height: doorH,
        center: Object.freeze({ x: doorCx, y: +(doorH * 0.5).toFixed(4), z: frontZ }),
      })
    )
  );

  const buildingMeta = Object.freeze({
    ...base,
    stories: cfg.stories ?? base.stories,
    doorClearWidthM: doorW,
    doorClearHeightM: doorH,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
    ...(cfg.isProceduralShell ? { interiorMode: 'procedural' } : {}),
  });

  return { colliders, buildingMeta };
}

let cachedApothecarionMeta = null;
function getApothecarionStaticMeta() {
  if (!cachedApothecarionMeta) {
    const h = buildAlembicElixirApothecarionV3(APOTHECARION_ID, { lodLevel: 1 });
    cachedApothecarionMeta = {
      shellSpec: h.shellSpec,
      foundationMeta: h.foundationMeta,
    };
    h.dispose?.();
  }
  return cachedApothecarionMeta;
}

export function upgradeMistfenMarketEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = MISTFEN_MARKET_V3_SPECS[entry.id];
  if (!cfg) return entry;

  const laSpatial = cfg.isLa ? buildLaMistfenSpatial(entry, cfg) : null;
  const originY = cfg.originY ?? 0;
  const bounds = laSpatial ? laSpatial.bounds : makeCenteredBounds(cfg.span, cfg.vs, originY);

  let colliders;
  let buildingMeta = entry.buildingMeta;
  if (laSpatial) {
    colliders = laSpatial.colliders;
    buildingMeta = laSpatial.buildingMeta;
  } else if (cfg.isBuilding && buildingMeta) {
    const aligned = buildAlignedMistfenBuildingSpatial(entry, bounds, cfg);
    colliders = aligned.colliders;
    buildingMeta = aligned.buildingMeta;
  } else {
    const colBounds =
      originY < 0
        ? Object.freeze({
            min: Object.freeze({ x: bounds.min.x, y: 0, z: bounds.min.z }),
            max: bounds.max,
          })
        : bounds;
    colliders = Object.freeze(
      entry.colliders.map((c) =>
        c.bounds
          ? Object.freeze({
              ...c,
              bounds: colBounds,
            })
          : c
      )
    );
  }

  const furnOverride = cfg.isAt ? null : (MISTFEN_FURNISHING_V32_OVERRIDES[entry.id] || null);
  const furnishingMeta = cfg.isAt
    ? Object.freeze({
        ...(entry.furnishingMeta || {}),
        ...(cfg.furnishingMeta || {}),
        interactionSockets: mergeMistfenAtSockets(
          entry.furnishingMeta?.interactionSockets ?? entry.interactionSockets,
          cfg.furnishingMeta?.interactionSockets
        ),
        colliders,
        heightM: bounds.max.y,
      })
    : entry.furnishingMeta
      ? Object.freeze({
          ...entry.furnishingMeta,
          ...(furnOverride || {}),
          colliders,
          heightM: bounds.max.y,
        })
      : undefined;

  const gripSockets = MISTFEN_GRIP_SOCKETS[entry.id] || undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  const creatureMeta = entry.creatureMeta
    ? Object.freeze({
        ...entry.creatureMeta,
        colliders,
        voxelSizeMeters: cfg.vs,
      })
    : undefined;

  const isVessel = Boolean(cfg.isVessel);
  const tags = isVessel
    ? Object.freeze(Array.from(new Set([...(entry.tags || []), 'rivercraft'])))
    : entry.tags;
  const vehicleMeta = isVessel
    ? Object.freeze({
        ...(entry.vehicleMeta || {}),
        kind: 'rivercraft',
        waterlineY: 0,
        draftMeters: +(-originY).toFixed(4),
      })
    : entry.vehicleMeta;
  const hullProfile = isVessel
    ? Object.freeze({
        ...(entry.hullProfile || {}),
        lengthMeters: +(bounds.max.z - bounds.min.z).toFixed(4),
        beamMeters: +(bounds.max.x - bounds.min.x).toFixed(4),
        draftMeters: +(-originY).toFixed(4),
      })
    : entry.hullProfile;

  const procMeta = !laSpatial && cfg.isProceduralShell ? getApothecarionStaticMeta() : null;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: cfg.vs,
  });

  const createInstance = () => {
    const inst = entry.createInstance();
    if (entry.category === 'furnishing' && inst && typeof inst === 'object') {
      inst.heightM = bounds.max.y;
      inst.voxelSize = cfg.vs;
    }
    return inst;
  };

  return Object.freeze({
    ...entry,
    tags,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    createInstance,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(laSpatial ? { allowSubmergedBelowZero: laSpatial.allowSubmergedBelowZero, ...(laSpatial.foundationMeta ? { foundationMeta: laSpatial.foundationMeta } : {}), ...laSpatial.extra } : {}),
    ...(procMeta
      ? {
          interiorMode: 'procedural',
          shellSpec: procMeta.shellSpec,
          foundationMeta: procMeta.foundationMeta,
        }
      : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(cfg.isAt ? { spec: cfg.spec, atomicSpec: cfg.atomicSpec, ...(cfg.spec?.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}) } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    ...(vehicleMeta ? { vehicleMeta } : {}),
    ...(hullProfile ? { hullProfile } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = cfg.build(entry.id, ctx);

      let isDisposed = false;
      const baseDispose = handle.dispose.bind(handle);
      let tracked = null;
      let cancelScope = null;
      const rawRelease = () => {
        if (isDisposed) return;
        isDisposed = true;
        if (typeof cancelScope === 'function') {
          const fn = cancelScope;
          cancelScope = null;
          fn();
        }
        baseDispose();
      };

      if (ctx?.scope) {
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(
            { dispose: rawRelease, isDisposed: () => isDisposed },
            {
              id: `v3_visual_${entry.id}_${Math.random().toString(36).slice(2, 7)}`,
              category: 'mesh',
              estimatedGpuBytes: Math.max(256, (handle.stats?.vertexCount ?? 64) * 32),
            }
          );
        } else if (typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
          cancelScope = ctx.scope.onDispose(() => {
            cancelScope = null;
            rawRelease();
          });
        }
      }

      const safeDispose = () => {
        if (tracked && !tracked.disposed) {
          tracked.dispose();
        } else {
          rawRelease();
        }
      };

      handle.dispose = safeDispose;
      handle.isDisposed = () => isDisposed;
      return handle;
    },
  });
}
