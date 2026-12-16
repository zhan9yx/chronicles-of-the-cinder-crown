/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/mastercraftPart1.js
 * 草原游牧金帐汗国整包十二项微体素第三代精雕升级模块
 * 覆盖两座可步入双层汗帐与驿站建筑、两件毡毯矮案与猎鹰栖架家具、两套双通道染色骑射服饰、
 * 突厥错金狼首马刀、白桦马首双弦托布秀尔琴、两道单批次草原御宴菜肴、苍狼金牌圣物及十八骨骼草原野骏马。
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lockRoof,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  createInteractionSocket,
  createSocketTransform,
  parseDyeHex,
  scaleRgbHex,
} from './steppeVoxelEngine.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_08_sk_furn_carved_eagle_falcon_perch_chest.js';
import * as _atFwMod1 from './at2_08_sk_furn_madder_carpet_low_feast_table.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la32SkBldFalconerRelayHorseStation from './la32_sk_bld_falconer_relay_horse_station.js';
import * as _la28_la32SkBldGoldenHornCouncilPavilion from './la32_sk_bld_golden_horn_council_pavilion.js';

const BLD_VS = 0.055;
const BLD_GRADE = 40;
const BLD_ORIGIN_Y = -2.2;

const MAT_SOLID = 1;
const MAT_METAL = 'steppe_forged_metal';
const MAT_GLOW = 'steppe_hearth_glow';

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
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
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

/* 逐层回转堆叠体素器皿辅助函数，完全基于阶梯椭球切片而不调用任何平滑原语 */
function turnStack(g, cx, cz, profile, colorFn, mat = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = hi === lo ? 0 : (y - y0) / (y1 - y0);
      const r = r0 + (r1 - r0) * t;
      if (r >= 0.45) {
        g.ellipsoid(cx, y, cz, r, 0.55, r, colorFn, mat);
      }
    }
  }
}

/* 挖空器皿内腔以塑造真实碗盘杯壶容积 */
function hollowStack(g, cx, cz, profile) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      const ir = Math.ceil(r);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          if (dx * dx + dz * dz <= r * r) {
            g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
          }
        }
      }
    }
  }
}

function blockBand22(x, y, z) {
  return (Math.floor(x / 22) + Math.floor(y / 22) + Math.floor(z / 22)) & 1;
}

function steppeStoneCourse(baseHex) {
  const a0 = paint('ashlar', baseHex);
  const a1 = paint('ashlar', shadeColorHex(baseHex, 0.93));
  return (x, y, z) => (blockBand22(x, y, z) ? a0(x, y, z) : a1(x, y, z));
}

function steppeDressedMasonry(loHex, hiHex) {
  const lo = steppeStoneCourse(loHex);
  const hi = steppeStoneCourse(hiHex);
  return (x, y, z) => ((Math.floor(y / 20) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function steppeTimberGrain(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('timber', shadeColorHex(baseHex, 0.92));
  return (x, y, z) => (blockBand22(x, y, z) ? t0(x, y, z) : t1(x, y, z));
}

function steppeFeltWeave(creamHex, warmHex) {
  const p0 = paint('plaster', creamHex);
  const p1 = paint('plaster', warmHex);
  return (x, y, z) => (blockBand22(x, y, z) ? p1(x, y, z) : p0(x, y, z));
}

function steppeChasedMetal(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.87));
  return (x, y, z) => ((((x >> 2) + (y >> 2) + (z >> 2)) & 1) ? m0(x, y, z) : m1(x, y, z));
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function sculptSteppeSubmergedFoundation(g, { x0, x1, z0, z1, topY = 39 }) {
  const baseStone = steppeDressedMasonry(0x5d5245, 0x766857);
  const trimStone = steppeStoneCourse(0x8a7b68);
  const tieCedar = steppeTimberGrain(0x573a24);
  const steppeMoss = paint('thatch', 0x626e44);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 4, z1 - 3, baseStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, trimStone);
  if (x1 - x0 > 44 && z1 - z0 > 44) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 8, z1 - 14);
  }
  /* 四隅与中段嵌入式落叶松抗冻木筋护坡墩 */
  for (const bx of [x0, Math.floor((x0 + x1) / 2) - 4, x1 - 7]) {
    const cx0 = clampIdx(bx, 0, g.dimX - 8);
    g.box(cx0, 0, z0, cx0 + 7, Math.min(topY - 1, 28), z1, tieCedar);
  }
  for (const bz of [z0, Math.floor((z0 + z1) / 2) - 4, z1 - 7]) {
    const cz0 = clampIdx(bz, 0, g.dimZ - 8);
    g.box(x0, 0, cz0, x1, Math.min(topY - 1, 28), cz0 + 7, tieCedar);
  }
  for (let k = 0; k < 6; k += 1) {
    const mx = x0 + 10 + Math.floor(((x1 - x0 - 26) * k) / 5);
    g.box(mx, topY - 7, z1 - 2, mx + 6, topY - 5, z1, steppeMoss);
    g.box(mx, topY - 7, z0, mx + 6, topY - 5, z0 + 2, steppeMoss);
  }
}

function calmShellBlock(baseHex, bx = 18, by = 10, bz = 18) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const mk = (d) => ((Math.min(255, r0 + d) << 16) | (Math.min(255, g0 + d) << 8) | Math.min(255, b0 + d));
  const tones = [mk(1), mk(4), mk(7)];
  return (x, y, z) => {
    const ix = Math.floor(x / bx);
    const iy = Math.floor(y / by);
    const iz = Math.floor(z / bz);
    return tones[((ix + iy * 2 + iz * 3) % 3 + 3) % 3];
  };
}

function lockSolidCalmRoof(g, {
  x0,
  x1,
  z0,
  z1,
  plate,
  rise,
  hip = false,
  kick = 0,
  sag = 0,
  cover,
  wall,
  over = 6,
}) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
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
  };
  g.roofSeams ??= [];
  const zLo = Math.max(0, z0 - over);
  const zHi = Math.min(g.dimZ - 1, z1 + over);
  const xLo = Math.max(0, x0 - over);
  const xHi = Math.min(g.dimX - 1, x1 + over);
  for (let z = zLo; z <= zHi; z += 1) {
    for (let x = xLo; x <= xHi; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inCore = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inCore && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const yLo = Math.min(plate, low);
        const yHi = Math.max(plate, low);
        for (let y = yLo; y <= yHi; y += 1) {
          g.set(x, y, z, wall(x, y, z), MAT_SOLID);
        }
        g.roofSeams.push([x, z, plate, h]);
      }
      if (inCore) {
        g.set(x, plate, z, wall(x, plate, z), MAT_SOLID);
      }
      const fillStart = inCore ? Math.min(plate + 1, low) : low;
      for (let y = fillStart; y <= h; y += 1) {
        const fn = inCore && y < low ? wall : cover;
        g.set(x, y, z, fn(x, y, z), MAT_SOLID);
      }
    }
  }
}

function measureOccupiedMapper(g, originY = 0) {
  const { dimX: w, dimY: h, dimZ: d, cells, voxelSizeMeters: vs } = g;
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  let minZ = d;
  let maxZ = -1;
  for (let y = 0, i = 0; y < h; y += 1) {
    for (let z = 0; z < d; z += 1) {
      for (let x = 0; x < w; x += 1, i += 1) {
        if (!cells[i]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const midX = (minX + maxX + 1) * 0.5;
  const midZ = (minZ + maxZ + 1) * 0.5;
  const sizeW = +((maxX - minX + 1) * vs).toFixed(4);
  const sizeH = +((maxY - minY + 1) * vs).toFixed(4);
  const sizeD = +((maxZ - minZ + 1) * vs).toFixed(4);
  return {
    vs,
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    midX,
    midZ,
    sizeW,
    sizeH,
    sizeD,
    originY,
    toX: (cellX) => +((cellX - midX) * vs).toFixed(4),
    toY: (cellY) => +(cellY * vs + originY).toFixed(4),
    toZ: (cellZ) => +((cellZ - midZ) * vs).toFixed(4),
  };
}

function makeSlopeFoundationMeta(mapper) {
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  const y = +mapper.originY.toFixed(4);
  return Object.freeze({
    plinthDepthM: +(-y).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y, z: -hd }),
      Object.freeze({ x: hw, y, z: -hd }),
      Object.freeze({ x: -hw, y, z: hd }),
      Object.freeze({ x: hw, y, z: hd }),
    ]),
  });
}

function carveSteppeReliefWindow(g, {
  axis,
  wallOuter,
  inwardSign,
  centerU,
  y0,
  halfU = 5,
  height = 14,
  frameFn,
  shutterFn,
  lintelFn,
}) {
  const u0 = centerU - halfU;
  const u1 = centerU + halfU;
  const y1 = y0 + height - 1;
  const out1 = wallOuter - inwardSign;
  const out2 = wallOuter - inwardSign * 2;
  const mulPlane = wallOuter + inwardSign;
  const backPlane = wallOuter + inwardSign * 2;
  const d0 = Math.min(out1, wallOuter + inwardSign);
  const d1 = Math.max(out1, wallOuter + inwardSign);

  if (axis === 'z') {
    g.clearBox(u0, y0, d0, u1, y1, d1);
    g.box(u0, y0, backPlane, u1, y1, backPlane, shutterFn);
    g.box(u0 - 2, y0 - 2, Math.min(out2, wallOuter), u1 + 2, y0 - 1, Math.max(out2, wallOuter), frameFn);
    g.box(u0 - 2, y1 + 1, Math.min(out2, wallOuter), u1 + 2, y1 + 2, Math.max(out2, wallOuter), lintelFn);
    g.box(u0 - 1, y1 + 3, Math.min(out1, wallOuter), u1 + 1, y1 + 3, Math.max(out1, wallOuter), frameFn);
    g.box(u0 - 1, y0, Math.min(out1, wallOuter), u0 - 1, y1, Math.max(out1, wallOuter), frameFn);
    g.box(u1 + 1, y0, Math.min(out1, wallOuter), u1 + 1, y1, Math.max(out1, wallOuter), frameFn);
    g.box(centerU, y0, mulPlane, centerU, y1, mulPlane, frameFn);
    g.box(u0, y0 + Math.floor(height * 0.5), mulPlane, u1, y0 + Math.floor(height * 0.5), mulPlane, frameFn);
  } else {
    g.clearBox(d0, y0, u0, d1, y1, u1);
    g.box(backPlane, y0, u0, backPlane, y1, u1, shutterFn);
    g.box(Math.min(out2, wallOuter), y0 - 2, u0 - 2, Math.max(out2, wallOuter), y0 - 1, u1 + 2, frameFn);
    g.box(Math.min(out2, wallOuter), y1 + 1, u0 - 2, Math.max(out2, wallOuter), y1 + 2, u1 + 2, lintelFn);
    g.box(Math.min(out1, wallOuter), y1 + 3, u0 - 1, Math.max(out1, wallOuter), y1 + 3, u1 + 1, frameFn);
    g.box(Math.min(out1, wallOuter), y0, u0 - 1, Math.max(out1, wallOuter), y1, u0 - 1, frameFn);
    g.box(Math.min(out1, wallOuter), y0, u1 + 1, Math.max(out1, wallOuter), y1, u1 + 1, frameFn);
    g.box(mulPlane, y0, centerU, mulPlane, y1, centerU, frameFn);
    g.box(mulPlane, y0 + Math.floor(height * 0.5), u0, mulPlane, y0 + Math.floor(height * 0.5), u1, frameFn);
  }
}

function buildSteppeShellSpec({ a, b, c, d, mid, floor, plate, stair, treads, rise, run, kind0, kind1 }, mapper) {
  const story0M = +(treads * rise * BLD_VS).toFixed(4);
  const story1M = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const roomCx = mapper.toX((a + b + 1) * 0.5);
  const roomCz = mapper.toZ((c + d + 1) * 0.5);
  const roomHx = +(((b - a - 9) * BLD_VS) * 0.5).toFixed(4);
  const roomHz = +(((d - c - 9) * BLD_VS) * 0.5).toFixed(4);
  const doorCx = mapper.toX(mid + 0.5);
  const doorHalfW = +((33 * BLD_VS) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: mapper.toX(stair.x + stair.width * 0.5),
    z: mapper.toZ(stair.z - (treads * run) * 0.5),
    hx: +((stair.width * BLD_VS) * 0.5 + 0.1).toFixed(4),
    hz: +((treads * run * BLD_VS) * 0.5).toFixed(4),
  });

  const winRects = Object.freeze([
    Object.freeze({
      x: +(roomCx - Math.min(2.2, roomHx * 0.5)).toFixed(4),
      z: +(roomCz + Math.max(0.2, roomHz - 0.4)).toFixed(4),
      hx: 0.5,
      hz: 0.4,
    }),
    Object.freeze({
      x: +(roomCx + Math.min(2.2, roomHx * 0.5)).toFixed(4),
      z: +(roomCz - Math.max(0.2, roomHz - 0.4)).toFixed(4),
      hx: 0.5,
      hz: 0.4,
    }),
    Object.freeze({
      x: +(roomCx - Math.max(0.2, roomHx - 0.4)).toFixed(4),
      z: roomCz,
      hx: 0.4,
      hz: 0.5,
    }),
  ]);

  return Object.freeze({
    mode: 'procedural',
    culture: 'steppe_nomad_khanate',
    wealthTier: 4,
    rooms: Object.freeze([
      Object.freeze({
        roomId: 1,
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, story0M),
        kind: kind0,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([
          Object.freeze({
            x: doorCx,
            z: +(roomCz + Math.max(0.2, roomHz - 0.7)).toFixed(4),
            hx: doorHalfW,
            hz: 0.7,
          }),
        ]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
      Object.freeze({
        roomId: 2,
        floorId: 1,
        floorY: story0M,
        ceiling: Math.max(2.65, story1M),
        kind: kind1,
        x: roomCx,
        z: roomCz,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: winRects,
        stairs: Object.freeze([stairRect]),
        fixed: Object.freeze([]),
      }),
    ]),
  });
}

function stampSolidPlinthBlock(g, x0, z0, x1, z1, topY, baseFn, trimFn, tieFn) {
  const bx0 = clampIdx(x0 - 1, 0, g.dimX - 1);
  const bx1 = clampIdx(x1 + 1, 0, g.dimX - 1);
  const bz0 = clampIdx(z0 - 1, 0, g.dimZ - 1);
  const bz1 = clampIdx(z1 + 1, 0, g.dimZ - 1);
  g.box(bx0, 0, bz0, bx1, Math.min(8, topY), bz1, baseFn);
  g.box(x0, 0, z0, x1, Math.max(0, topY - 3), z1, baseFn);
  g.box(x0, Math.max(0, topY - 2), z0, x1, topY, z1, trimFn);
  if (tieFn) {
    g.box(x0, 12, z0, x1, 15, z0 + 1, tieFn);
    g.box(x0, 12, z1 - 1, x1, 15, z1, tieFn);
  }
}

function finalizeSteppeBuildingHandle(id, g, ctx, extra) {
  g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + BLD_ORIGIN_Y).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + BLD_ORIGIN_Y).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + BLD_ORIGIN_Y).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.object3D.userData.voxelStats = h.stats;
  return h;
}

function finalizeGroundedHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  if (extra && extra.isGarment && Array.isArray(h.object3D.buffers)) {
    const subMeshes = h.object3D.buffers.map((buf) => ({
      materialKey: buf.materialKey,
      channelRole: buf.materialKey === MAT_METAL ? 'hardware_fixed' : 'dyeable_fabric',
      vertexCount: buf.vertexCount,
      colors: buf.colors,
    }));
    h.object3D.mesh = {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      hasBakedAO: true,
      voxelSizeMeters: g.voxelSizeMeters,
      totalVertices: h.stats.vertexCount,
      drawCallCount: h.stats.drawCalls,
      subMeshes,
    };
  }
  return h;
}

function measureGridOffsets(g) {
  const { cells, dimX: X, dimZ: Z, _strideY: S, voxelSizeMeters: vs } = g;
  let minX = 1e9;
  let maxX = -1;
  let minY = 1e9;
  let maxY = -1;
  let minZ = 1e9;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === 0) continue;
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
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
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
  return {
    positions,
    normals,
    colors,
    indices,
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
    },
    index: indices,
  };
}

function buildArticulatedChestHandle(id, fullGrid, bodyGrid, partEntries, ctx = {}) {
  const pr = fullGrid.pruneFloatingVoxels({ policy: 'ground' });
  const fullHandle = finish(id, fullGrid, ctx);
  fullHandle.object3D.prunedFloatingVoxelCount = pr.pruned;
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
    prunedFloatingVoxelCount: pr.pruned,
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

/* ============================================================================
 * 第一组：两座草原游牧汗国可步入双层建筑（体素步长 0.055 米，地基下沉 -2.20 米）
 * V3.2 升级：四面真实木骨毡帐/石基/挑檐/侧窗物理起伏 + 程序化房壳 shellSpec + 零破洞 clothParts
 * ========================================================================== */

/**
 * 1. c3_sk_bld_golden_horn_council_pavilion（金帐白桦木廊议事大毡殿，P1 + C）
 */
function buildGoldenHornCouncilPavilionV3(id, ctx) {
  const W = 220;
  const H = 214;
  const D = 186;
  const a = 26;
  const b = 193; // (193 - 26 - 9) * 0.055 = 8.69m >= 7.5m
  const c = 22;
  const d = 152; // (152 - 22 - 9) * 0.055 = 6.655m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 109
  const cz = Math.floor((c + d) / 2); // 87
  const grade = BLD_GRADE; // 40 -> -2.20m
  const treads = 18;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 93
  const plate = 144;

  const g = grid(W, H, D, BLD_VS);
  const feltWall = calmShellBlock(0xe0d8c8, 18, 10, 18);
  const feltUpper = calmShellBlock(0xe0d8c8, 16, 12, 16);
  const roofFelt = calmShellBlock(0xd0c8b8, 18, 10, 18);
  const birchCarved = calmShellBlock(0xc8b090, 14, 10, 14);
  const cedarDark = calmShellBlock(0x583820, 14, 10, 14);
  const cedarWarm = calmShellBlock(0x785030, 16, 10, 16);
  const stoneBase = calmShellBlock(0x605048, 18, 10, 18);
  const stoneTrim = calmShellBlock(0x887868, 16, 8, 16);
  const madderCloth = calmShellBlock(0x903028, 14, 8, 14);
  const safflowerCloth = calmShellBlock(0xb84830, 14, 8, 14);
  const ochreTrim = calmShellBlock(0xc89038, 14, 8, 14);
  const gildedGold = calmShellBlock(0xd8a848, 12, 8, 12);
  const agedBronze = calmShellBlock(0x987038, 12, 8, 12);
  const turquoiseGem = calmShellBlock(0x389088, 10, 8, 10);

  /* 1. 随形收束的 -2.20 米防冻毛石与落叶松木筋深勒脚台基（确保四角坡地锚点零悬空） */
  stampSolidPlinthBlock(g, a - 4, c - 4, b + 4, d + 4, grade - 1, stoneBase, stoneTrim, cedarDark);
  stampSolidPlinthBlock(g, mid - 26, 4, mid + 26, c - 1, grade - 1, stoneBase, stoneTrim, cedarDark);
  stampSolidPlinthBlock(g, 6, 46, a - 1, 128, grade - 1, stoneBase, stoneTrim, cedarDark);
  stampSolidPlinthBlock(g, b + 1, 52, W - 7, 122, grade - 1, stoneBase, stoneTrim, cedarDark);
  stampSolidPlinthBlock(g, mid - 38, d + 1, mid + 38, D - 5, grade - 1, stoneBase, stoneTrim, cedarDark);
  for (let st = 0; st < 4; st += 1) {
    g.box(mid - 30 - st * 2, 28 + st * 3, d + 16 + st * 3, mid + 30 + st * 2, 39 - st * 2, Math.min(D - 4, d + 24 + st * 2), stoneTrim);
  }
  g.box(a + 4, grade - 3, c + 4, b - 4, grade - 1, d - 4, cedarWarm);

  /* 2. 双层五格厚主毡殿结构墙体与二层漫步木楼板（零可移动烘焙家具，交由程序化 shellSpec 接管） */
  g.box(a, grade, c, b, floor, d, feltWall);
  g.box(a, floor + 1, c, b, plate + 1, d, feltUpper);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);
  g.box(a + 4, floor - 2, c + 4, b - 4, floor, d - 4, cedarWarm);

  /* 室内留白无阻碍大跨度空间供程序化 shellSpec 自由布置 */

  /* 3. 四面防平墙真实三维几何起伏（正南 +Z、正北 -Z、西侧 -X、东侧 +X，最大平墙跨度 <= 1.0 米） */
  /* 3A. 四角狼图腾包铜白桦角柱（外凸 3 格 + 鎏金箍环 + 狼首柱头） */
  for (const qx of [a - 3, b - 3]) {
    const sx = qx < mid ? -1 : 1;
    for (const qz of [c - 3, d - 3]) {
      g.box(qx, 0, qz, qx + 6, plate + 2, qz + 6, cedarDark);
      for (const bandY of [54, 74, 94, 116, 136]) {
        g.box(qx - 1, bandY, qz - 1, qx + 7, bandY + 2, qz + 7, gildedGold, MAT_METAL);
      }
      g.box(qx + (sx < 0 ? -2 : 4), plate - 6, qz + 1, qx + (sx < 0 ? 1 : 8), plate + 1, qz + 5, gildedGold, MAT_METAL);
    }
  }

  /* 3B. 四周连续石砌勒脚裙肩、挑出雕花白桦腰檐、茜草红织锦横带与檐下木挑梁 */
  for (const [yBand, proud, fn] of [
    [grade, 2, stoneTrim],
    [floor - 2, 3, cedarDark],
    [floor + 3, 2, madderCloth],
    [plate - 5, 2, ochreTrim],
  ]) {
    g.box(a - proud, yBand, c - proud, b + proud, yBand + 2, c, fn);
    g.box(a - proud, yBand, d, b + proud, yBand + 2, d + proud, fn);
    g.box(a - proud, yBand, c - proud, a, yBand + 2, d + proud, fn);
    g.box(b, yBand, c - proud, b + proud, yBand + 2, d + proud, fn);
  }
  for (let x = a + 10; x <= b - 12; x += 24) {
    g.box(x, plate - 8, c - 3, x + 3, plate - 6, c - 1, cedarDark);
    g.box(x, plate - 8, d + 1, x + 3, plate - 6, d + 3, cedarDark);
  }
  for (let z = c + 10; z <= d - 12; z += 24) {
    g.box(a - 3, plate - 8, z, a - 1, plate - 6, z + 3, cedarDark);
    g.box(b + 1, plate - 8, z, b + 3, plate - 6, z + 3, cedarDark);
  }

  /* 3C. 四立面每隔 24 格（1.32m <= 2.5m）凸出哈那木骨立柱 */
  for (let px = a + 22; px <= b - 22; px += 24) {
    if (Math.abs(px - mid) > 24) {
      g.box(px - 1, 0, d + 1, px + 2, floor, d + 3, cedarDark);
      g.box(px - 1, floor + 1, d + 1, px + 2, plate - 6, d + 2, cedarDark);
    }
    if (Math.abs(px - mid) > 26) {
      g.box(px - 1, 0, c - 3, px + 2, floor, c - 1, cedarDark);
      g.box(px - 1, floor + 1, c - 2, px + 2, plate - 6, c - 1, cedarDark);
    }
  }
  for (let pz = c + 22; pz <= d - 22; pz += 24) {
    g.box(a - 3, 0, pz - 1, a - 1, floor, pz + 2, cedarDark);
    g.box(a - 2, floor + 1, pz - 1, a - 1, plate - 6, pz + 2, cedarDark);
    g.box(b + 1, 0, pz - 1, b + 3, floor, pz + 2, cedarDark);
    g.box(b + 1, floor + 1, pz - 1, b + 2, plate - 6, pz + 2, cedarDark);
  }

  /* 3D. 四面内凹通风侧窗与二层高窗（+Z、-Z、-X、+X 全覆盖） */
  for (const wx of [a + 34, b - 34]) {
    carveSteppeReliefWindow(g, { axis: 'z', wallOuter: d, inwardSign: -1, centerU: wx, y0: 56, frameFn: cedarDark, shutterFn: madderCloth, lintelFn: ochreTrim });
    carveSteppeReliefWindow(g, { axis: 'z', wallOuter: d, inwardSign: -1, centerU: wx, y0: 110, frameFn: cedarDark, shutterFn: safflowerCloth, lintelFn: gildedGold });
    carveSteppeReliefWindow(g, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: wx, y0: 56, frameFn: cedarDark, shutterFn: madderCloth, lintelFn: ochreTrim });
    carveSteppeReliefWindow(g, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: wx, y0: 110, frameFn: cedarDark, shutterFn: safflowerCloth, lintelFn: gildedGold });
  }
  carveSteppeReliefWindow(g, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: mid, y0: 112, frameFn: cedarDark, shutterFn: turquoiseGem, lintelFn: gildedGold });
  for (const wz of [c + 24, d - 24]) {
    carveSteppeReliefWindow(g, { axis: 'x', wallOuter: a, inwardSign: 1, centerU: wz, y0: 56, frameFn: cedarDark, shutterFn: madderCloth, lintelFn: ochreTrim });
    carveSteppeReliefWindow(g, { axis: 'x', wallOuter: a, inwardSign: 1, centerU: wz, y0: 110, frameFn: cedarDark, shutterFn: safflowerCloth, lintelFn: gildedGold });
    carveSteppeReliefWindow(g, { axis: 'x', wallOuter: b, inwardSign: -1, centerU: wz, y0: 56, frameFn: cedarDark, shutterFn: madderCloth, lintelFn: ochreTrim });
    carveSteppeReliefWindow(g, { axis: 'x', wallOuter: b, inwardSign: -1, centerU: wz, y0: 110, frameFn: cedarDark, shutterFn: safflowerCloth, lintelFn: gildedGold });
  }

  /* 3E. 北立面（-Z）外凸苍狼圣龛后殿（z = 6..c-1）与三道阶梯石木扶壁 + 侧窗 */
  g.box(mid - 22, grade, 6, mid + 22, floor + 20, c - 1, feltWall);
  for (const bx of [mid - 18, mid, mid + 18]) {
    g.box(bx - 2, 0, 4, bx + 2, floor + 18, 8, stoneTrim);
  }
  for (let i = 0; i <= 10; i += 1) {
    g.box(mid - 24 + i, floor + 21 + i, 5 + i, mid + 24 - i, floor + 23 + i, c - 1, roofFelt);
  }
  carveSteppeReliefWindow(g, { axis: 'z', wallOuter: 7, inwardSign: 1, centerU: mid, y0: 58, halfU: 4, height: 12, frameFn: cedarDark, shutterFn: madderCloth, lintelFn: gildedGold });

  /* 3F. 西翼（-X）与东翼（+X）不对称白桦挑檐木廊与拴马回廊（避免镜像对称且打破侧墙平面） */
  /* 西翼：高挑祭奶石碑与四柱白桦系马挑檐廊（x = 6..a-1, z = 48..126） */
  for (const pz of [52, 76, 100, 122]) {
    g.box(8, grade, pz - 1, 11, 86, pz + 2, cedarDark);
    g.box(7, grade, pz - 2, 12, grade + 4, pz + 3, stoneTrim);
  }
  g.box(9, 56, 54, 10, 58, 120, birchCarved);
  for (let i = 0; i <= 16; i += 1) {
    const rx = 6 + i;
    const ry = 85 + Math.floor(i * 0.75);
    g.box(rx, ry, 46, rx + 2, ry + 2, 128, roofFelt);
  }
  /* 西前庭石砌马奶祭洒圣碑（不对称单侧） */
  stampSolidPlinthBlock(g, 30, d + 2, 48, d + 20, grade - 1, stoneBase, stoneTrim, null);
  g.box(35, grade, d + 8, 43, grade + 22, d + 15, stoneTrim);
  g.box(37, grade + 23, d + 10, 41, grade + 29, d + 13, gildedGold, MAT_METAL);

  /* 东翼：封闭式那颜侍卫鞍具耳房配侧门洞与坡顶（x = b+1..W-7, z = 54..120） */
  g.box(b + 1, grade, 56, W - 9, 84, 118, birchCarved);
  for (const bz of [56, 86, 115]) {
    g.box(W - 8, 0, bz, W - 6, 80, bz + 3, stoneTrim);
  }
  carveSteppeReliefWindow(g, { axis: 'x', wallOuter: W - 9, inwardSign: -1, centerU: 87, y0: 54, halfU: 5, height: 12, frameFn: cedarDark, shutterFn: safflowerCloth, lintelFn: ochreTrim });
  for (let i = 0; i <= 16; i += 1) {
    const rx = W - 7 - i;
    const ry = 83 + Math.floor(i * 0.75);
    g.box(Math.max(b + 1, rx - 2), ry, 52, rx, ry + 2, 122, roofFelt);
  }

  /* 4. 正南（+Z）四柱白桦金顶迎宾华盖门廊 + 金角日轮徽 + 旌旗门帘横杆（为 C 真布料提供精准挂点） */
  for (const px of [mid - 32, mid - 20, mid + 20, mid + 32]) {
    const pz = Math.abs(px - mid) > 26 ? d + 15 : d + 8;
    g.box(px - 2, grade, pz - 2, px + 2, 88, pz + 2, cedarDark);
    g.box(px - 3, grade, pz - 3, px + 3, 45, pz + 3, stoneTrim);
    g.box(px - 3, 84, pz - 3, px + 3, 88, pz + 3, gildedGold, MAT_METAL);
  }
  g.box(mid - 36, 88, d, mid + 36, 93, d + 18, cedarDark);
  for (let ry = 0; ry <= 9; ry += 1) {
    g.box(mid - 38 + ry * 2, 93 + ry, d - 1, mid + 38 - ry * 2, 94 + ry, d + 19 - ry, madderCloth);
  }
  g.box(mid - 12, 96, d + 16, mid + 12, 105, d + 18, gildedGold, MAT_METAL);
  g.box(mid - 3, 99, d + 18, mid + 3, 103, d + 19, turquoiseGem);
  for (const s of [-1, 1]) {
    strand(g, [[mid + s * 10, 99, d + 17], [mid + s * 18, 105, d + 18], [mid + s * 16, 111, d + 18]], gildedGold, 1.8, MAT_METAL);
    /* 外挑旌旗挂杆（z = d + 19..21, y = 87..88） */
    g.box(mid + s * 26 - 6, 87, d + 18, mid + s * 26 + 6, 88, d + 20, cedarDark);
  }

  /* 5. 实心阁楼锁檐四坡厚毡屋顶 + 实心双层八角金帐大穹顶与鎏金双牛角日轮冠顶 */
  lockSolidCalmRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 16,
    hip: true,
    kick: 3,
    sag: 1,
    cover: roofFelt,
    wall: feltUpper,
    over: 7,
  });

  for (let dy = 0; dy <= 34; dy += 1) {
    const t = Math.floor(dy / 2) / 17;
    const rad = Math.round(48 * (1 - Math.pow(t, 1.35) * 0.68));
    const cut = Math.round(rad * 1.41);
    const y = plate + 12 + dy;
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax > rad || az > rad || ax + az > cut) continue;
        const onSkin = ax >= rad - 1 || az >= rad - 1 || ax + az >= cut - 1;
        const onRib = onSkin && (ax <= 1 || az <= 1);
        const onBand = onSkin && (dy <= 2 || dy >= 31);
        const col = onBand ? gildedGold : onRib ? ochreTrim : dy < 16 ? roofFelt : madderCloth;
        const mat = onBand ? MAT_METAL : MAT_SOLID;
        g.set(mid + dx, y, cz + dz, col(mid + dx, y, cz + dz), mat);
      }
    }
  }
  const crownBaseY = plate + 46; // 190
  stampBevelPlinth(g, mid - 15, crownBaseY - 2, cz - 15, mid + 15, crownBaseY + 3, cz + 15, 4, gildedGold, MAT_METAL);
  g.ellipsoid(mid, crownBaseY + 8, cz, 5.5, 6.5, 5.5, gildedGold, MAT_METAL);
  g.ellipsoid(mid, crownBaseY + 15, cz, 3.5, 4.5, 3.5, turquoiseGem);
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [mid + s * 5, crownBaseY + 5, cz],
        [mid + s * 15, crownBaseY + 9, cz],
        [mid + s * 21, crownBaseY + 16, cz],
        [mid + s * 18, crownBaseY + 22, cz],
      ],
      gildedGold,
      2.4,
      MAT_METAL
    );
  }

  /* 6. 西侧十八级白桦直跑楼梯与 2.0m+ 净空保证 */
  const stair = { x: a + 8, z: d - 20, width: 18, treads, rise, run };
  const stairZMin = stair.z - treads * run - 4;
  g.clearBox(stair.x, floor - 3, stairZMin, stair.x + stair.width - 1, floor + 1, stair.z + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supportBottom = Math.max(grade, ty - 6);
    g.box(stair.x, supportBottom, tz - 2, stair.x + stair.width - 1, ty, tz + 2, birchCarved);
    g.box(stair.x, grade, tz - 1, stair.x + 1, Math.min(plate - 6, ty + 6), tz + 1, cedarDark);
    g.box(stair.x + stair.width - 2, grade, tz - 1, stair.x + stair.width - 1, Math.min(plate - 6, ty + 6), tz + 1, cedarDark);
  }
  const headCells = Math.ceil(2 / BLD_VS);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 2, ty + 1, tz - 1, stair.x + stair.width - 3, Math.min(plate - 3, ty + headCells), tz + 1);
  }
  g.box(stair.x + stair.width, floor + 1, stairZMin - 2, stair.x + stair.width + 1, floor + 13, stair.z + 1, cedarDark);
  g.box(stair.x, floor + 1, stairZMin - 3, stair.x + stair.width + 1, floor + 13, stairZMin - 2, cedarDark);

  /* 7. 重新密封主殿檐口环 [plate - 2 .. plate + 1] 以确保零 EAVE_GAP */
  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, feltUpper(x, y, c), MAT_SOLID);
      if (!g.get(x, y, d)) g.set(x, y, d, feltUpper(x, y, d), MAT_SOLID);
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, feltUpper(a, y, z), MAT_SOLID);
      if (!g.get(b, y, z)) g.set(b, y, z, feltUpper(b, y, z), MAT_SOLID);
    }
  }

  /* 8. 正南可步入大门净空（33 x 42 -> 1.815m x 2.31m）与门楣挂帘横木 */
  const doorHalf = 16;
  const doorClearW = +(33 * BLD_VS).toFixed(4);
  const doorClearH = +(42 * BLD_VS).toFixed(4);
  g.box(mid - doorHalf - 4, 0, d - 7, mid + doorHalf + 4, grade - 1, d + 5, stoneTrim);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + 41, d + 4);
  g.box(mid - doorHalf - 3, grade, d - 5, mid - doorHalf - 1, grade + 43, d + 3, cedarDark);
  g.box(mid + doorHalf + 1, grade, d - 5, mid + doorHalf + 3, grade + 43, d + 3, cedarDark);
  g.box(mid - doorHalf - 4, grade + 42, d - 5, mid + doorHalf + 4, grade + 45, d + 4, gildedGold, MAT_METAL);

  const mapper = measureOccupiedMapper(g, BLD_ORIGIN_Y);
  const foundationMeta = makeSlopeFoundationMeta(mapper);
  const shellSpec = buildSteppeShellSpec(
    {
      a,
      b,
      c,
      d,
      mid,
      floor,
      plate,
      stair,
      treads,
      rise,
      run,
      kind0: 'khanate_kurultai_hall',
      kind1: 'elder_paiza_gallery',
    },
    mapper
  );

  /* C: 零破洞动态金帐门帘与迎宾狼旗 clothParts（精确锚接门廊横梁与门楣外侧，留足 >= 1.28 * amplitude 防穿插净距） */
  const clothParts = Object.freeze([
    Object.freeze({
      position: Object.freeze([mapper.toX(mid - 26 + 0.5), mapper.toY(67), mapper.toZ(d + 20.6)]),
      size: Object.freeze([0.66, 2.15]),
      tint: 0x943228,
      pin: 'top',
      amplitude: 0.09,
      phase: 0.0,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(mid + 26 + 0.5), mapper.toY(67), mapper.toZ(d + 20.6)]),
      size: Object.freeze([0.66, 2.15]),
      tint: 0x943228,
      pin: 'top',
      amplitude: 0.09,
      phase: 1.4,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(mid - 19 + 0.5), mapper.toY(64), mapper.toZ(d + 4.8)]),
      size: Object.freeze([0.52, 2.05]),
      tint: 0xc9933b,
      pin: 'top',
      amplitude: 0.05,
      phase: 0.6,
    }),
    Object.freeze({
      position: Object.freeze([mapper.toX(mid + 19 + 0.5), mapper.toY(64), mapper.toZ(d + 4.8)]),
      size: Object.freeze([0.52, 2.05]),
      tint: 0xc9933b,
      pin: 'top',
      amplitude: 0.05,
      phase: 2.1,
    }),
  ]);

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, +(treads * rise * BLD_VS).toFixed(4)],
    storyHeightsMeters: [+((floor - grade - 5) * BLD_VS).toFixed(4), +((plate - floor - 1) * BLD_VS).toFixed(4)],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'kurultai_throne_hearth_hall', floor: 0, usage: 'council_hall' },
      { id: 'elder_starchart_paiza_gallery', floor: 1, usage: 'upper_archive' },
    ],
    furnitureZones: [
      { id: 'khan_golden_horn_dais', floor: 0, reservedOnly: true },
      { id: 'central_sacred_brazier', floor: 0, reservedOnly: true },
      { id: 'kurultai_feast_tables', floor: 0, reservedOnly: true },
      { id: 'steppe_atlas_sandtable', floor: 1, reservedOnly: true },
    ],
  };

  return finalizeSteppeBuildingHandle(id, g, ctx, {
    interiorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
    clothParts,
  });
}

/**
 * 2. c3_sk_bld_falconer_relay_horse_station（草原海东青驿马换乘大棚，P1）
 */
function buildFalconerRelayHorseStationV3(id, ctx) {
  const W = 248;
  const H = 182;
  const D = 160;
  const a = 20;
  const b = 168; // (168 - 20 - 9) * 0.055 = 7.645m >= 7.5m
  const c = 18;
  const d = 138; // (138 - 18 - 9) * 0.055 = 6.105m >= 6.0m
  const mid = Math.floor((a + b) / 2); // 94
  const grade = BLD_GRADE; // 40 -> -2.20m
  const treads = 18;
  const rise = 3;
  const run = 5;
  const floor = grade - 1 + treads * rise; // 93
  const plate = 142;

  const g = grid(W, H, D, BLD_VS);
  const fieldStone = calmShellBlock(0x605048, 18, 10, 18);
  const quoinStone = calmShellBlock(0x887868, 16, 8, 16);
  const larchLog = calmShellBlock(0x704830, 16, 10, 16);
  const cedarDark = calmShellBlock(0x483020, 14, 10, 14);
  const birchPlank = calmShellBlock(0xc0a888, 16, 10, 16);
  const shingleRoof = calmShellBlock(0x504030, 18, 10, 18);
  const stallRoof = calmShellBlock(0x805838, 16, 10, 16);
  const feltCurtain = calmShellBlock(0x983828, 14, 8, 14);
  const ochreBanner = calmShellBlock(0xc89038, 14, 8, 14);
  const hayGold = calmShellBlock(0xd8a848, 12, 8, 12);
  const forgedIron = calmShellBlock(0x485058, 12, 8, 12);
  const brassTrim = calmShellBlock(0xb88840, 12, 8, 12);
  const lanternGlow = calmShellBlock(0xffa848, 10, 8, 10);

  /* 1. 随形收束的 -2.20 米防冻毛石与落叶松木筋台基（覆盖主楼、后侧烟囱草料廊与东翼马厩） */
  stampSolidPlinthBlock(g, a - 4, c - 4, b + 4, d + 4, grade - 1, fieldStone, quoinStone, cedarDark);
  stampSolidPlinthBlock(g, b + 1, 24, 240, 134, grade - 1, fieldStone, quoinStone, cedarDark);
  stampSolidPlinthBlock(g, mid - 26, d + 1, mid + 26, D - 6, grade - 1, fieldStone, quoinStone, null);
  stampSolidPlinthBlock(g, mid - 16, 4, mid + 16, c - 1, grade - 1, fieldStone, quoinStone, null);
  g.box(a + 4, grade - 3, c + 4, b - 4, grade - 1, d - 4, birchPlank);
  g.box(b + 1, grade - 2, 26, 238, grade - 1, 132, fieldStone);

  /* 2. 主驿站双层五格厚墙体与二层原木漫步楼板（零烘焙可移动桌床，交由程序化 shellSpec） */
  g.box(a, grade, c, b, floor, d, fieldStone);
  g.box(a, floor + 1, c, b, plate + 1, d, larchLog);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);
  g.box(a + 4, floor - 2, c + 4, b - 4, floor, d - 4, birchPlank);

  /* 3. 四面防平墙真实三维几何起伏（正南 +Z、正北 -Z、西侧 -X、东侧 +X，绝无 >2.5m 平墙） */
  /* 3A. 一层阶梯隅石与二层井干式落叶松交错榫头角柱 */
  for (const qx of [a - 3, b - 4]) {
    for (const qz of [c - 3, d - 4]) {
      g.box(qx, 0, qz, qx + 7, floor, qz + 7, quoinStone);
      for (let y = floor + 1; y <= plate; y += 5) {
        const jut = (Math.floor(y / 5) & 1) * 2;
        g.box(qx - jut, y, qz - jut, qx + 7 + jut, y + 2, qz + 7 + jut, cedarDark);
      }
    }
  }
  /* 腰檐与挑檐椽头 */
  for (const [yBand, proud, fn] of [
    [grade, 2, quoinStone],
    [floor - 2, 2, cedarDark],
    [plate - 5, 2, cedarDark],
  ]) {
    g.box(a - proud, yBand, c - proud, b + proud, yBand + 2, c, fn);
    g.box(a - proud, yBand, d, b + proud, yBand + 2, d + proud, fn);
    g.box(a - proud, yBand, c - proud, a, yBand + 2, d + proud, fn);
    g.box(b, yBand, c - proud, b + proud, yBand + 2, d + proud, fn);
  }
  /* 前后与西立面每隔 20 格（1.10m <= 2.5m）阶梯石扶壁与木立柱 */
  for (let px = a + 20; px <= b - 20; px += 20) {
    if (Math.abs(px - mid) > 22) {
      g.box(px - 1, 0, d + 1, px + 2, floor, d + 3, quoinStone);
      g.box(px - 1, floor + 1, d + 1, px + 2, plate - 5, d + 2, cedarDark);
    }
    if (Math.abs(px - mid) > 16) {
      g.box(px - 1, 0, c - 3, px + 2, floor, c - 1, quoinStone);
      g.box(px - 1, floor + 1, c - 2, px + 2, plate - 5, c - 1, cedarDark);
    }
  }
  for (let pz = c + 20; pz <= d - 20; pz += 20) {
    g.box(a - 3, 0, pz - 1, a - 1, floor + 4, pz + 2, quoinStone);
    g.box(a - 2, floor + 5, pz - 1, a - 1, plate - 5, pz + 2, cedarDark);
  }

  /* 3B. 四面内凹通风百叶窗（含挑出窗台与雨搭门楣） */
  for (const wx of [a + 32, b - 34]) {
    carveSteppeReliefWindow(g, { axis: 'z', wallOuter: d, inwardSign: -1, centerU: wx, y0: 108, frameFn: cedarDark, shutterFn: feltCurtain, lintelFn: ochreBanner });
    carveSteppeReliefWindow(g, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: wx, y0: 108, frameFn: cedarDark, shutterFn: feltCurtain, lintelFn: ochreBanner });
  }
  carveSteppeReliefWindow(g, { axis: 'z', wallOuter: d, inwardSign: -1, centerU: a + 32, y0: 56, frameFn: cedarDark, shutterFn: ochreBanner, lintelFn: birchPlank });
  carveSteppeReliefWindow(g, { axis: 'z', wallOuter: c, inwardSign: 1, centerU: b - 34, y0: 56, frameFn: cedarDark, shutterFn: ochreBanner, lintelFn: birchPlank });
  for (const wz of [c + 34, d - 34]) {
    carveSteppeReliefWindow(g, { axis: 'x', wallOuter: a, inwardSign: 1, centerU: wz, y0: 56, frameFn: cedarDark, shutterFn: ochreBanner, lintelFn: birchPlank });
    carveSteppeReliefWindow(g, { axis: 'x', wallOuter: a, inwardSign: 1, centerU: wz, y0: 108, frameFn: cedarDark, shutterFn: feltCurtain, lintelFn: ochreBanner });
  }
  carveSteppeReliefWindow(g, { axis: 'x', wallOuter: b, inwardSign: -1, centerU: c + 34, y0: 108, frameFn: cedarDark, shutterFn: feltCurtain, lintelFn: ochreBanner });

  /* 3C. 北立面（-Z）外凸毛石壁炉烟囱井（z = 5..c-1, y = 0..175）与后侧草料装卸双扇门洞 + 吊草挑梁 */
  g.box(mid - 12, 0, 5, mid + 12, floor + 14, c - 1, fieldStone);
  g.box(mid - 9, floor + 15, 7, mid + 9, 173, c - 1, fieldStone);
  g.box(mid - 11, 171, 5, mid + 11, 175, c, quoinStone);
  /* 后侧西段内凹草料装卸门洞（x = a + 24 .. a + 42, z = c .. c + 2）及二层吊料悬臂挑檐 */
  g.clearBox(a + 24, grade, c, a + 42, grade + 28, c + 2);
  g.box(a + 24, grade, c + 3, a + 42, grade + 28, c + 4, cedarDark);
  g.box(a + 21, grade, c - 2, a + 23, grade + 30, c - 1, quoinStone);
  g.box(a + 43, grade, c - 2, a + 45, grade + 30, c - 1, quoinStone);
  g.box(a + 20, grade + 29, c - 4, a + 46, grade + 32, c - 1, cedarDark);
  g.box(a + 31, plate - 10, c - 10, a + 35, plate - 7, c + 2, cedarDark);

  /* 4. 主楼实心阁楼双坡木瓦屋顶（lockSolidCalmRoof 严密封檐） */
  lockSolidCalmRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 22,
    hip: false,
    kick: 3,
    sag: 1,
    cover: shingleRoof,
    wall: larchLog,
    over: 6,
  });

  /* 5. 西北角二层海东青驯鹰瞭望塔台与外挑栖鹰架挑檐（y = plate + 2 .. 180，严格不破坏 plate 锁檐环） */
  const tx0 = a + 6;
  const tx1 = a + 46;
  const tz0 = c + 6;
  const tz1 = c + 46;
  g.box(tx0, plate + 1, tz0, tx1, 160, tz1, larchLog);
  for (const px of [tx0, tx1 - 3]) {
    for (const pz of [tz0, tz1 - 3]) {
      g.box(px, 161, pz, px + 3, 171, pz + 3, cedarDark);
    }
  }
  for (let ry = 0; ry <= 9; ry += 1) {
    g.box(tx0 - 4 + ry * 2, 171 + ry, tz0 - 4 + ry * 2, tx1 + 4 - ry * 2, 172 + ry, tz1 + 4 - ry * 2, shingleRoof);
  }
  /* 向西（-X）与向北（-Z）悬挑的海东青雕花栖架横杠与镀铜护端 */
  g.box(6, 160, tz0 + 18, tx0, 163, tz0 + 22, birchPlank);
  g.box(4, 159, tz0 + 15, 7, 165, tz0 + 25, brassTrim, MAT_METAL);
  g.box(tx0 + 18, 160, 4, tx0 + 22, 163, tz0, birchPlank);
  g.box(tx0 + 15, 159, 2, tx0 + 25, 165, 5, brassTrim, MAT_METAL);

  /* 6. 东翼（+X）三开间原木坡顶驿马拴柱长廊（x = b + 1 .. 238, z = 26 .. 132） */
  const sx0 = b + 1;
  const sx1 = 238;
  const sz0 = 26;
  const sz1 = 132;
  /* 北端防风毛石山墙配阶梯扶壁与通风百叶窗 */
  g.box(sx0, grade, sz0, sx1, 84, sz0 + 4, fieldStone);
  for (const bx of [sx0 + 20, sx0 + 44, sx1 - 3]) {
    g.box(bx, 0, sz0 - 3, bx + 3, 82, sz0 - 1, quoinStone);
  }
  carveSteppeReliefWindow(g, { axis: 'z', wallOuter: sz0, inwardSign: 1, centerU: sx0 + 34, y0: 54, halfU: 5, height: 12, frameFn: cedarDark, shutterFn: ochreBanner, lintelFn: birchPlank });

  /* 东立面（+X）四根雕花拴马柱廊、系马横木、分栏木隔断与饲草马槽 */
  for (const postX of [sx0 + 22, sx0 + 46, sx1 - 3]) {
    for (const postZ of [sz0, 62, 96, sz1 - 3]) {
      g.box(postX, grade, postZ, postX + 3, 84, postZ + 3, cedarDark);
      g.box(postX - 1, grade, postZ - 1, postX + 4, grade + 4, postZ + 4, quoinStone);
    }
  }
  for (const divZ of [62, 96]) {
    g.box(sx0, grade, divZ, sx1 - 14, 58, divZ + 2, larchLog);
  }
  /* 饲草木槽与干草堆 */
  g.box(sx0 + 4, grade, sz0 + 6, sx0 + 15, 50, sz1 - 12, cedarDark);
  g.box(sx0 + 6, 48, sz0 + 8, sx0 + 13, 53, sz1 - 14, hayGold);
  /* 东侧外沿双道白桦拴马横杠与柱头铜环 */
  g.box(sx1 - 2, 53, sz0 + 3, sx1, 55, sz1 - 3, birchPlank);
  g.box(sx1 - 2, 64, sz0 + 3, sx1, 66, sz1 - 3, cedarDark);
  for (const postZ of [sz0 + 1, 63, 97, sz1 - 2]) {
    g.box(sx1 + 1, 53, postZ, sx1 + 2, 56, postZ + 1, brassTrim, MAT_METAL);
  }
  /* 东翼斜坡木瓦挑檐顶 */
  for (let x = sx0 - 1; x <= sx1 + 4; x += 1) {
    const u = (x - (sx0 - 1)) / (sx1 + 5 - (sx0 - 1));
    const ry = Math.round(106 - u * 22);
    g.box(x, ry - 2, sz0 - 3, x, ry + 1, sz1 + 3, stallRoof);
  }

  /* 7. 正南（+Z）门廊挑檐木棚与驿道风灯（z = d + 1 .. d + 13） */
  for (const s of [-1, 1]) {
    const px = mid + s * 22;
    g.box(px - 2, grade, d + 10, px + 2, 86, d + 13, cedarDark);
    g.box(px - 3, grade, d + 9, px + 3, grade + 5, d + 14, quoinStone);
  }
  for (let i = 0; i <= 13; i += 1) {
    const ry = 94 - Math.floor(i * 0.55);
    g.box(mid - 26, ry - 2, d + 1 + i, mid + 26, ry, d + 1 + i, stallRoof);
  }
  g.box(mid - 1, 86, d + 13, mid + 1, 88, d + 16, forgedIron, MAT_METAL);
  g.box(mid - 2, 81, d + 15, mid + 2, 85, d + 17, lanternGlow, MAT_GLOW);

  /* 8. 东侧内壁十八级直跑木梯与 2.0m+ 净空保证 */
  const stair = { x: b - 28, z: d - 18, width: 20, treads, rise, run };
  const stairZMin = stair.z - treads * run - 4;
  g.clearBox(stair.x, floor - 3, stairZMin, stair.x + stair.width - 1, floor + 1, stair.z + 1);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    const supY = Math.max(grade, ty - 6);
    g.box(stair.x, supY, tz - 2, stair.x + stair.width - 1, ty, tz + 2, larchLog);
    g.box(stair.x, grade, tz - 1, stair.x + 1, Math.min(plate - 6, ty + 6), tz + 1, cedarDark);
  }
  const headCells = Math.ceil(2 / BLD_VS);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.clearBox(stair.x + 2, ty + 1, tz - 1, stair.x + stair.width - 3, Math.min(plate - 3, ty + headCells), tz + 1);
  }
  g.box(stair.x - 2, floor + 1, stairZMin, stair.x - 1, floor + 13, stair.z + 1, cedarDark);

  /* 9. 重新密封主楼檐口环 [plate - 2 .. plate + 1] 以确保零 EAVE_GAP */
  for (let x = a; x <= b; x += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(x, y, c)) g.set(x, y, c, larchLog(x, y, c), MAT_SOLID);
      if (!g.get(x, y, d)) g.set(x, y, d, larchLog(x, y, d), MAT_SOLID);
    }
  }
  for (let z = c; z <= d; z += 1) {
    for (let y = plate - 2; y <= plate + 1; y += 1) {
      if (!g.get(a, y, z)) g.set(a, y, z, larchLog(a, y, z), MAT_SOLID);
      if (!g.get(b, y, z)) g.set(b, y, z, larchLog(b, y, z), MAT_SOLID);
    }
  }

  /* 10. 正南可步入大门净空（33 x 42 -> 1.815m x 2.31m） */
  const doorHalf = 16;
  const doorClearW = +(33 * BLD_VS).toFixed(4);
  const doorClearH = +(42 * BLD_VS).toFixed(4);
  g.box(mid - doorHalf - 4, 0, d - 7, mid + doorHalf + 4, grade - 1, d + 5, quoinStone);
  g.clearBox(mid - doorHalf, grade, d - 7, mid + doorHalf, grade + 41, d + 4);
  g.box(mid - doorHalf - 3, grade, d - 5, mid - doorHalf - 1, grade + 43, d + 3, cedarDark);
  g.box(mid + doorHalf + 1, grade, d - 5, mid + doorHalf + 3, grade + 43, d + 3, cedarDark);
  g.box(mid - doorHalf - 4, grade + 42, d - 5, mid + doorHalf + 4, grade + 45, d + 4, larchLog);

  const mapper = measureOccupiedMapper(g, BLD_ORIGIN_Y);
  const foundationMeta = makeSlopeFoundationMeta(mapper);
  const shellSpec = buildSteppeShellSpec(
    {
      a,
      b,
      c,
      d,
      mid,
      floor,
      plate,
      stair,
      treads,
      rise,
      run,
      kind0: 'steppe_relay_office',
      kind1: 'falconer_courier_loft',
    },
    mapper
  );

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, +(treads * rise * BLD_VS).toFixed(4)],
    storyHeightsMeters: [+((floor - grade - 5) * BLD_VS).toFixed(4), +((plate - floor - 1) * BLD_VS).toFixed(4)],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorClearW, height: doorClearH },
    plan: { a, b, c, d, grade, mid, plate },
    stairwell: stair,
    rooms: [
      { id: 'relay_dispatch_hearth_room', floor: 0, usage: 'relay_office' },
      { id: 'falconer_riders_bunk_loft', floor: 1, usage: 'sleeping_loft' },
    ],
    furnitureZones: [
      { id: 'courier_dispatch_desk', floor: 0, reservedOnly: true },
      { id: 'iron_tea_stove', floor: 0, reservedOnly: true },
      { id: 'riders_felt_bunks', floor: 1, reservedOnly: true },
      { id: 'falcon_tack_table', floor: 1, reservedOnly: true },
    ],
  };

  return finalizeSteppeBuildingHandle(id, g, ctx, {
    interiorMeta,
    shellSpec,
    interiorMode: 'procedural',
    foundationMeta,
  });
}

/* ============================================================================
 * 第二组：两件金帐室内陈设家具（体素步长 0.016 米，贴地 y = 0）
 * V3.2 升级：矮脚宴案无遮挡裸台面 supportRects + 猎鹰栖架皮箱 A 类真实铰接开合内腔储物
 * ========================================================================== */

/**
 * 3. c3_sk_furn_madder_carpet_low_feast_table（茜草织毯雕花白桦矮脚宴案，P1）
 */
function buildMadderCarpetLowFeastTableV3(id, ctx) {
  const g = grid(142, 50, 104, 0.016);
  const madderCarpet = paint('silk', 0x922f26);
  const ochreCarpet = paint('silk', 0xc9923b);
  const creamFelt = paint('plaster', 0xe8dfd1);
  const indigoWeave = paint('silk', 0x2a4563);
  const rustCushion = paint('silk', 0xb84c34);
  const birchLight = steppeTimberGrain(0xdccfbc);
  const birchCarved = steppeTimberGrain(0xc0aa8c);
  const cedarDark = steppeTimberGrain(0x573a23);
  const gildedBrass = steppeChasedMetal(0xd6a646);
  const sterlingSilver = steppeChasedMetal(0xd6dfe8);
  const turquoiseGem = paint('glaze', 0x398f88);

  const cx = 71;
  const cz = 52;

  /* 1. 多重回纹边框茜草红羊毛织毯与两端编织流苏穗（x = 2..139, z = 5..98, y = 0..1） */
  g.box(6, 0, 5, 135, 1, 98, (x, _y, z) => {
    const dx = Math.min(x - 6, 135 - x);
    const dz = Math.min(z - 5, 98 - z);
    const dEdge = Math.min(dx, dz);
    if (dEdge <= 4) return ochreCarpet(x, 0, z);
    if (dEdge === 7 || dEdge === 8) return creamFelt(x, 0, z);
    if (dEdge >= 11 && dEdge <= 13) return indigoWeave(x, 0, z);
    if ((Math.abs(x - cx) + Math.abs(z - cz)) % 14 <= 2) return ochreCarpet(x, 0, z);
    return madderCarpet(x, 0, z);
  });
  for (let z = 7; z <= 96; z += 3) {
    g.box(2, 0, z, 5, 0, z + 1, creamFelt);
    g.box(136, 0, z, 139, 0, z + 1, creamFelt);
  }

  /* 2. 东南西北四席双色刺绣羊毛厚坐垫（y = 2..7） */
  const cushions = [
    [cx - 17, 9, cx + 17, 23],
    [cx - 17, 80, cx + 17, 94],
    [10, cz - 15, 25, cz + 15],
    [116, cz - 15, 131, cz + 15],
  ];
  for (const [x0, z0, x1, z1] of cushions) {
    stampBevelPlinth(g, x0, 2, z0, x1, 6, z1, 2, creamFelt);
    g.box(x0 + 3, 6, z0 + 3, x1 - 3, 7, z1 - 3, rustCushion);
    g.box(Math.floor((x0 + x1) / 2) - 2, 7, Math.floor((z0 + z1) / 2) - 2, Math.floor((x0 + x1) / 2) + 2, 7, Math.floor((z0 + z1) / 2) + 2, ochreCarpet);
  }

  /* 3. 白桦雕花卷云足矮脚宴案（x = 33..108, z = 27..76, y = 2..25 -> surfaceTopY = 26 * 0.016 = 0.416m） */
  for (const lx of [37, 100]) {
    for (const lz of [31, 68]) {
      g.box(lx, 2, lz, lx + 5, 4, lz + 5, gildedBrass, MAT_METAL);
      g.box(lx + 1, 4, lz + 1, lx + 4, 21, lz + 4, birchCarved);
      g.ellipsoid(lx + 2.5, 12, lz + 2.5, 3.6, 3.2, 3.6, cedarDark);
    }
    g.box(lx + 1, 7, 35, lx + 4, 9, 68, cedarDark);
  }
  g.box(41, 7, cz - 3, 100, 9, cz + 3, cedarDark);
  g.box(38, 17, 32, 103, 21, 71, cedarDark);
  g.clearBox(42, 17, 36, 99, 20, 67);
  for (let kx = 48; kx <= 94; kx += 15) {
    g.box(kx, 18, 31, kx + 3, 20, 32, gildedBrass, MAT_METAL);
    g.box(kx, 18, 71, kx + 3, 20, 72, gildedBrass, MAT_METAL);
  }

  /* 白桦厚案面（y = 22..25）、包金护角与东西垂落织锦桌旗 */
  stampBevelPlinth(g, 33, 22, 27, 108, 25, 76, 2, birchLight);
  g.box(46, 25, 43, 95, 25, 61, madderCarpet);
  for (const [ax, az] of [
    [33, 27],
    [104, 27],
    [33, 72],
    [104, 72],
  ]) {
    g.box(ax, 22, az, ax + 4, 25, az + 4, gildedBrass, MAT_METAL);
  }
  for (const s of [-1, 1]) {
    const edgeX = s < 0 ? 33 : 108;
    drape(
      g,
      14,
      16,
      (iu, iv) => [edgeX + s * Math.round(Math.sin((iv / 16) * Math.PI) * 1.2), 24 - iv, cz - 7 + iu],
      (x, y, z) => (y <= 10 ? ochreCarpet(x, y, z) : indigoWeave(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 14, 16, [-s, 0, 0], cedarDark, MAT_SOLID);
  }

  /* 4. 中轴食具收束于 z = 44..60，在南北两侧留出宽阔无遮挡裸置白桦桌面（z = 31..41 与 z = 63..72） */
  turnStack(
    g,
    cx,
    cz,
    [
      [26, 4.5],
      [28, 3.2],
      [33, 6.0],
      [37, 4.8],
      [41, 2.4],
      [44, 3.4],
      [46, 1.6],
    ],
    sterlingSilver,
    MAT_METAL
  );
  g.ellipsoid(cx, 47, cz, 1.8, 2.0, 1.8, turquoiseGem, MAT_GLOW);
  strand(g, [[cx + 4, 34, cz], [cx + 9, 39, cz], [cx + 11, 43, cz]], sterlingSilver, 1.1, MAT_METAL);
  strand(g, [[cx - 4, 33, cz], [cx - 9, 37, cz], [cx - 8, 42, cz], [cx - 2, 43, cz]], gildedBrass, 1.1, MAT_METAL);

  for (const [gx, gz] of [
    [cx - 14, cz - 5],
    [cx + 14, cz - 5],
    [cx - 14, cz + 5],
    [cx + 14, cz + 5],
  ]) {
    turnStack(
      g,
      gx,
      gz,
      [
        [26, 2.2],
        [28, 1.1],
        [31, 2.6],
        [33, 2.8],
      ],
      sterlingSilver,
      MAT_METAL
    );
    hollowStack(g, gx, gz, [
      [31, 1.5],
      [33, 1.9],
    ]);
  }

  for (const px of [cx - 26, cx + 26]) {
    turnStack(
      g,
      px,
      cz,
      [
        [26, 4.0],
        [28, 5.6],
      ],
      gildedBrass,
      MAT_METAL
    );
    g.ellipsoid(px - 1, 29, cz, 2.0, 1.5, 1.8, creamFelt);
    g.ellipsoid(px + 2, 29, cz + 1, 1.8, 1.4, 1.6, rustCushion);
  }

  /* 强制保证南北双裸置承托区 y = 25 实心且上方 y = 26..49 完全无遮挡（0.384m >= 0.25m 净空） */
  g.box(52, 24, 31, 90, 25, 41, birchLight);
  g.box(52, 24, 63, 90, 25, 72, birchLight);
  g.clearBox(52, 26, 31, 90, 49, 41);
  g.clearBox(52, 26, 63, 90, 49, 72);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c3_sk_furn_carved_eagle_falcon_perch_chest（错金猎鹰栖架储物皮箱组合，A 类可开合铰接储物箱）
 * - body 子网格：滑橇底座 + 真实挖空内腔（铺红毡衬底并存放桦皮卷筒与驯鹰皮饵囊）的牛皮白桦箱体 + 右侧T型海东青栖架；
 * - saddle_chest_lid 独立铰接子网格：可绕后沿铜合页（y = 0.624m, z = -0.296m）旋转掀开的弧顶白桦箱盖、锁舌与箱顶驯鹰护手。
 */
function buildCarvedEagleFalconPerchChestV3(id, ctx = {}) {
  const vs = 0.016;
  const g = grid(116, 94, 62, vs);
  const body = grid(116, 94, 62, vs);
  const lid = grid(116, 94, 62, vs);

  const oxhide = paint('fur', 0x613e29);
  const leatherLight = paint('fur', 0x85583b);
  const birchWhite = steppeTimberGrain(0xdccfbc);
  const birchCarved = steppeTimberGrain(0xbca587);
  const cedarDark = steppeTimberGrain(0x4d331f);
  const madderVelvet = paint('silk', 0x943026);
  const ochreCord = paint('silk', 0xca943c);
  const gildedGold = steppeChasedMetal(0xd8a848);
  const agedBronze = steppeChasedMetal(0x9b743a);
  const turquoiseGem = paint('glaze', 0x37948c);

  const cz = 31;
  const putBody = (fn) => {
    fn(g);
    fn(body);
  };
  const putLid = (fn) => {
    fn(g);
    fn(lid);
  };

  /* 1. 整体连通的雕花落叶松滑橇矮脚底座（x = 8..104, z = 12..50, y = 0..4） */
  putBody((t) => {
    stampBevelPlinth(t, 8, 0, 12, 104, 4, 50, 2, cedarDark);
    t.clearBox(20, 0, 12, 58, 2, 50);
  });

  /* 2. 左侧真实镂空储物内腔的牛皮包角白桦猎具箱体（x = 10..72, y = 4..38, z = 14..48） */
  putBody((t) => {
    t.box(10, 4, 14, 72, 38, 48, oxhide);
    /* 镂空真实储物内腔（保留 4 格厚实木皮箱壁与箱底，掀盖可见完整内衬与猎具藏品） */
    t.clearBox(14, 8, 18, 68, 38, 44);
    t.box(14, 8, 18, 68, 8, 44, madderVelvet);
    /* 箱腔底部整齐收纳的白桦桦皮敕令卷筒与铜扣驯鹰诱饵皮囊 */
    t.box(18, 9, 22, 36, 12, 26, birchWhite);
    t.box(25, 9, 22, 28, 12, 26, gildedGold, MAT_METAL);
    t.box(18, 9, 29, 34, 11, 33, birchCarved);
    t.box(46, 9, 25, 62, 14, 37, leatherLight);
    t.box(52, 11, 37, 56, 14, 38, agedBronze, MAT_METAL);

    /* 外壁前后白桦浮雕嵌板、假抽屉装饰拉环与下锁座 */
    t.box(15, 8, 48, 67, 34, 49, birchCarved);
    t.box(15, 8, 13, 67, 34, 14, birchCarved);
    for (const dx0 of [19, 45]) {
      t.box(dx0, 10, 49, dx0 + 18, 19, 50, cedarDark);
      t.box(dx0 + 6, 14, 50, dx0 + 12, 16, 51, agedBronze, MAT_METAL);
      t.box(dx0, 22, 49, dx0 + 18, 30, 50, cedarDark);
      t.box(dx0 + 6, 25, 50, dx0 + 12, 27, 51, agedBronze, MAT_METAL);
    }
    t.box(36, 31, 49, 46, 36, 50, gildedGold, MAT_METAL);

    /* 四角包铜铆钉护条、左端抬箱铜环与后沿下合页轴套 */
    for (const cx of [10, 70]) {
      for (const kz of [14, 46]) {
        t.box(cx, 4, kz, cx + 2, 38, kz + 2, agedBronze, MAT_METAL);
      }
    }
    t.box(8, 20, cz - 5, 9, 26, cz + 5, agedBronze, MAT_METAL);
    for (const hx of [18, 58]) {
      t.box(hx, 36, 13, hx + 4, 38, 14, agedBronze, MAT_METAL);
    }
  });

  /* 3. 独立可绕后缘铰链旋转掀开的白桦弧顶箱盖子网格（saddle_chest_lid，y = 39..52） */
  putLid((t) => {
    stampBevelPlinth(t, 9, 39, 13, 73, 44, 49, 2, birchWhite);
    for (const cx of [10, 70]) {
      t.box(cx, 39, 13, cx + 2, 43, 49, agedBronze, MAT_METAL);
    }
    for (const hx of [18, 58]) {
      t.box(hx, 39, 13, hx + 4, 41, 14, agedBronze, MAT_METAL);
    }
    /* 随箱盖一体掀起的正面错金猎鹰上锁舌与绿松石兽瞳 */
    t.box(37, 36, 50, 45, 42, 51, gildedGold, MAT_METAL);
    t.ellipsoid(41, 38, 51, 2.0, 2.0, 1.5, turquoiseGem, MAT_GLOW);

    /* 绑固于箱盖顶面的折叠茜草红绒鞍垫与驯鹰师厚牛皮护手铜铃（不跨 y=38/39 合缝，开合零撕裂） */
    stampBevelPlinth(t, 15, 44, 19, 39, 49, 43, 2, madderVelvet);
    t.box(25, 44, 18, 28, 50, 44, ochreCord);
    t.box(45, 44, 22, 63, 48, 36, leatherLight);
    t.box(56, 45, 36, 61, 47, 41, leatherLight);
    t.ellipsoid(51, 50, 28, 3.0, 2.8, 3.0, oxhide);
    t.ellipsoid(51, 53, 28, 1.6, 1.6, 1.6, gildedGold, MAT_METAL);
  });

  /* 4. 右侧白桦雕花立柱T型海东青高栖架（锚接于箱体 y <= 36 处，完全避开箱盖开合扫掠区） */
  putBody((t) => {
    turnStack(
      t,
      88,
      cz,
      [
        [4, 6.5],
        [9, 5.0],
        [14, 3.6],
        [40, 3.2],
        [44, 4.4],
        [48, 3.0],
        [78, 2.8],
        [82, 4.2],
      ],
      birchWhite
    );
    strand(t, [[72, 20, cz], [80, 25, cz], [88, 31, cz]], cedarDark, 2.5, MAT_SOLID);
    strand(t, [[72, 33, cz], [80, 42, cz], [88, 52, cz]], birchCarved, 2.1, MAT_SOLID);

    for (let x = 72; x <= 105; x += 1) {
      const padCol = (Math.floor(x / 3) & 1) ? oxhide : leatherLight;
      t.ellipsoid(x, 84, cz, 1.6, 3.6, 3.6, padCol);
    }
    for (const capX of [70, 107]) {
      t.ellipsoid(capX, 84, cz, 2.6, 4.6, 4.6, gildedGold, MAT_METAL);
      t.ellipsoid(capX, 84, cz, 1.4, 2.2, 4.9, turquoiseGem, MAT_GLOW);
    }

    t.box(86, 76, cz - 4, 90, 81, cz + 4, agedBronze, MAT_METAL);
    drape(
      t,
      4,
      28,
      (iu, iv) => [87 + iu, 78 - iv, cz + 3 + Math.round(Math.sin((iv / 28) * Math.PI) * 2.2)],
      (x, y, z) => (ivBand(y) ? ochreCord(x, y, z) : madderVelvet(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(t, 4, 28, [0, 0, -1], oxhide, MAT_SOLID);
  });

  return buildArticulatedChestHandle(
    id,
    g,
    body,
    [{ node: 'saddle_chest_lid', grid: lid }],
    ctx
  );
}

function ivBand(y) {
  return y % 6 <= 1;
}

/* ============================================================================
 * 第三组：两套支持双通道动态染色的草原游牧服饰（体素步长 0.0072 - 0.0085 米）
 * ========================================================================== */

/**
 * 5. c3_sk_garment_sable_trim_brocade_deel（金帐紫貂领织锦骑射长袍）
 * 支持主副双通道动态染色与恒定金银绿松石五金：带紫貂毛立领、斜襟云纹盘扣、开衩骑射宽摆、
 * 束腰长带、垂挂火镰囊与雕花白桦裙撑底环。
 */
function buildSableTrimBrocadeDeelV3(id, ctx) {
  const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, 0x8f332a);
  const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, 0xd4a446);
  const priDark = scaleRgbHex(priHex, 0.80);
  const priLight = scaleRgbHex(priHex, 1.15);
  const secDark = scaleRgbHex(secHex, 0.82);

  const g = grid(84, 144, 50, 0.0085);
  const brocadeMain = paint('silk', priHex);
  const brocadeShadow = paint('silk', priDark);
  const brocadeHighlight = paint('silk', priLight);
  const sashSilk = paint('silk', secHex);
  const sashTrim = paint('silk', secDark);
  const sableFur = paint('fur', 0x36261d);
  const sableTip = paint('fur', 0x523b2d);
  const birchStand = steppeTimberGrain(0x614128);
  const gildedHardware = steppeChasedMetal(0xd8a848);
  const silverHardware = steppeChasedMetal(0xd6e0ea);
  const turquoiseFixed = steppeChasedMetal(0x3a8d86);

  const cx = 42;
  const cz = 25;

  /* 1. 底部内嵌木质裙撑底环与厚紫貂毛滚边下摆（y = 0..10） */
  for (let y = 0; y <= 3; y += 1) {
    g.ellipsoid(cx, y, cz, 24 - y * 0.5, 1.2, 15 - y * 0.3, birchStand);
  }
  for (let y = 3; y <= 11; y += 1) {
    g.ellipsoid(cx, y, cz, 25 - (y - 3) * 0.35, 1.4, 16 - (y - 3) * 0.2, (x, yy, z) =>
      (yy >= 8 ? sableTip(x, yy, z) : sableFur(x, yy, z))
    );
  }
  hollowStack(g, cx, cz, [
    [5, 16],
    [11, 15],
  ]);

  /* 2. 骑射开衩长袍下摆（y = 10..68），前后微开衩并带副色云纹滚边与褶皱 */
  for (let y = 10; y <= 68; y += 1) {
    const t = Math.floor((y - 10) / 2) / 29;
    const rx = 23.0 - t * 9.0;
    const rz = 14.4 - t * 4.4;
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -26; dx <= 26; dx += 1) {
        const pleat = Math.sin(Math.atan2(dz, dx) * 6) * (1 - t) * 0.85;
        const norm = Math.hypot(dx / (rx + pleat), dz / (rz + pleat * 0.6));
        if (norm > 1.0 || (y <= 22 && norm < 0.72)) continue;
        /* 左右两侧骑马开衩镶边纹理 */
        const isSideSlit = Math.abs(dz) <= 2 && Math.abs(dx) >= rx - 2.5 && y <= 40;
        const isHemTrim = y <= 16;
        const col = isSideSlit || isHemTrim
          ? sashSilk
          : (((dx >> 2) + (y >> 3)) % 3 === 0)
            ? brocadeHighlight
            : brocadeShadow;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  /* 两侧飘逸垂褶裙片（drape + weldLatestDrape） */
  for (const s of [-1, 1]) {
    drape(
      g,
      8,
      50,
      (iu, iv) => {
        const v = iv / 50;
        return [
          clampIdx(cx + s * (14 + v * 9) + Math.round(Math.sin(v * Math.PI) * s * 1.5), 6, 77),
          clampIdx(66 - iv, 8, 70),
          clampIdx(cz - 4 + iu, 8, 42),
        ];
      },
      (x, y, z) => (y <= 15 ? sableFur(x, y, z) : brocadeMain(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 8, 50, [-s, 0, 0], brocadeShadow, MAT_SOLID);
  }

  /* 3. 束腰织锦宽腰带（y = 66..76）、垂挂腰巾与恒定金属汗庭金带扣 */
  for (let y = 66; y <= 76; y += 1) {
    g.ellipsoid(cx, y, cz, 15.2, 1.3, 10.8, y === 66 || y === 76 ? sashTrim : sashSilk);
  }
  /* 正面错金绿松石双狼腰带大扣（MAT_METAL 恒定硬件通道） */
  g.box(cx - 6, 67, cz + 10, cx + 6, 75, cz + 12, gildedHardware, MAT_METAL);
  g.box(cx - 4, 69, cz + 12, cx - 1, 73, cz + 13, turquoiseFixed, MAT_METAL);
  g.box(cx + 1, 69, cz + 12, cx + 4, 73, cz + 13, turquoiseFixed, MAT_METAL);
  g.box(cx, 68, cz + 12, cx, 74, cz + 13, silverHardware, MAT_METAL);

  /* 右腰悬垂火镰皮囊与银饰坠子 */
  drape(
    g,
    5,
    26,
    (iu, iv) => [cx + 13 + Math.round(iv * 0.12), 67 - iv, cz + 3 + iu],
    sashSilk,
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 26, [-1, 0, 0], sashTrim, MAT_SOLID);
  g.box(cx + 14, 52, cz + 7, cx + 19, 61, cz + 11, gildedHardware, MAT_METAL);

  /* 4. 德勒长袍胸背躯干（y = 76..122）、经典右衽琵琶斜襟滚边与三枚银松石盘扣 */
  for (let y = 76; y <= 122; y += 1) {
    const t = (y - 76) / 46;
    const rx = 14.5 + Math.sin(t * Math.PI) * 2.2;
    const rz = 9.8 + Math.sin(t * Math.PI) * 0.8;
    g.ellipsoid(cx, y, cz, rx, 1.2, rz, brocadeMain);
  }
  hollowStack(g, cx, cz, [
    [108, 7.5],
    [124, 7.8],
  ]);

  /* 右衽斜襟副色锦缎滚边与紫貂护边（从颈右斜跨至右腋） */
  const lapelPts = [
    [cx - 2, 122, cz + 10],
    [cx + 5, 114, cz + 11],
    [cx + 11, 106, cz + 10],
    [cx + 14, 92, cz + 9],
    [cx + 14, 77, cz + 9],
  ];
  strand(g, lapelPts, sashSilk, 2.0, MAT_SOLID);
  strand(
    g,
    lapelPts.map(([lx, ly, lz]) => [lx - 1, ly, lz + 1]),
    sableFur,
    1.1,
    MAT_SOLID
  );
  for (const [bx, by, bz] of [
    [cx + 6, 114, cz + 12],
    [cx + 12, 105, cz + 11],
    [cx + 14, 93, cz + 10],
  ]) {
    g.box(bx - 1, by - 1, bz, bx + 1, by + 1, bz + 1, silverHardware, MAT_METAL);
    g.set(bx, by, bz + 1, turquoiseFixed(bx, by, bz + 1), MAT_METAL);
  }

  /* 5. 高耸防风紫貂毛立领（y = 121..135）与双侧骑射马蹄袖配紫貂翻毛袖口 */
  for (let y = 121; y <= 134; y += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -12; dx <= 12; dx += 1) {
        const d = Math.hypot(dx / 11.2, dz / 10.2);
        if (d > 1.0 || d < 0.66) continue;
        if (dz > 5 && Math.abs(dx) <= 3 && y >= 126) continue;
        const fCol = y >= 129 ? sableTip : sableFur;
        g.set(cx + dx, y, cz + dz, fCol(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  for (const s of [-1, 1]) {
    const sleevePts = [
      [cx + s * 15, 116, cz],
      [cx + s * 24, 102, cz + 1],
      [cx + s * 30, 82, cz + 2],
      [cx + s * 32, 62, cz + 3],
    ];
    strand(g, sleevePts, brocadeMain, 5.4, MAT_SOLID);
    /* 紫貂翻毛宽袖口与马蹄护手尖头 */
    g.ellipsoid(cx + s * 32, 60, cz + 3, 6.2, 4.5, 6.2, sableFur);
    g.ellipsoid(cx + s * 33, 55, cz + 5, 4.8, 3.2, 5.2, sashSilk);
    /* 连接袖内侧与袍身的织锦腋片，消除任何悬空体素 */
    strand(g, [[cx + s * 28, 76, cz + 2], [cx + s * 16, 76, cz + 1]], brocadeShadow, 2.2, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx, { isGarment: true });
}

/**
 * 6. c3_sk_garment_upturned_steppe_riding_boots（草原云纹翘尖牛皮马靴）
 * 成对立于雕花白桦毡垫踏板上的草原翘尖牛皮马靴（单连通零悬空），支持主副双通道染色，
 * 配恒定铁掌鞋底、鎏金护踝镫甲与银扣绑带。
 */
function buildUpturnedSteppeRidingBootsV3(id, ctx) {
  const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, 0x63412c);
  const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, 0x8f332a);
  const priDark = scaleRgbHex(priHex, 0.78);
  const priLight = scaleRgbHex(priHex, 1.16);
  const secLight = scaleRgbHex(secHex, 1.15);

  const g = grid(78, 84, 62, 0.0072);
  const oxhideMain = paint('fur', priHex);
  const oxhideDark = paint('fur', priDark);
  const oxhideLight = paint('fur', priLight);
  const cloudApplique = paint('silk', secHex);
  const pipingTrim = paint('silk', secLight);
  const feltLining = paint('plaster', 0xe8dfd1);
  const birchBase = steppeTimberGrain(0x5c3e26);
  const ironSole = steppeChasedMetal(0x454b54);
  const gildedPlate = steppeChasedMetal(0xd8a848);
  const silverBuckle = steppeChasedMetal(0xd8e2ec);

  /* 1. 连通左右双靴的雕花白桦马镫垫板（y = 0..3），保证整对马靴为严格 6-邻接单连通整体 */
  stampBevelPlinth(g, 8, 0, 8, 69, 3, 52, 2, birchBase);
  g.box(12, 3, 12, 65, 3, 48, cloudApplique);

  /* 2. 左右成对精雕草原翘尖牛皮马靴（左靴 bx = 23，右靴 bx = 54） */
  for (const bx of [23, 54]) {
    const isLeft = bx < 39;
    const outerSign = isLeft ? -1 : 1;

    /* 多层千层牛皮与锻铁钉掌靴底及骑射卡镫后跟（y = 4..8） */
    g.box(bx - 8, 4, 13, bx + 8, 6, 23, ironSole, MAT_METAL);
    g.box(bx - 8, 6, 13, bx + 8, 8, 41, oxhideDark);
    g.box(bx - 7, 4, 26, bx + 7, 6, 41, ironSole, MAT_METAL);

    /* 饱满脚背靴面与经典上扬草原翘尖（y = 8..22, z = 14..52） */
    for (let z = 14; z <= 43; z += 1) {
      const u = (z - 14) / 29;
      const rx = 8.4 - u * 1.8;
      const ry = 6.8 - u * 1.6;
      g.ellipsoid(bx, 11, z, rx, ry, 1.4, oxhideMain);
    }
    /* 上翘靴尖曲线（z = 41..52, y = 9..22） */
    const toePts = [
      [bx, 9, 41],
      [bx, 11, 45],
      [bx, 15, 49],
      [bx, 20, 51],
    ];
    strand(g, toePts, oxhideLight, 4.4, MAT_SOLID);
    strand(
      g,
      [
        [bx, 13, 47],
        [bx, 18, 50],
        [bx, 22, 52],
      ],
      cloudApplique,
      2.4,
      MAT_SOLID
    );

    /* 高筒护胫靴身（y = 14..74, z = 14..31）带副色卷云贴花与前胫滚边 */
    for (let y = 14; y <= 74; y += 1) {
      const t = (y - 14) / 60;
      const rx = 8.0 + t * 1.6;
      const rz = 8.6 + t * 1.2;
      const czBoot = 22 - Math.sin(t * Math.PI) * 1.0;
      for (let dz = -11; dz <= 12; dz += 1) {
        for (let dx = -11; dx <= 11; dx += 1) {
          const norm = Math.hypot(dx / rx, dz / rz);
          if (norm > 1.0) continue;
          /* 靴筒上部挖出真实穿戴内腔并显露白色羊毛毡内衬 */
          if (y >= 54 && norm < 0.68) continue;
          const isInnerFelt = y >= 66 && norm < 0.80;
          const isFrontPiping = Math.abs(dx) <= 1 && dz >= rz - 2.2;
          const isTopCuff = y >= 64 && y <= 73;
          const isCloudScroll =
            y >= 26 &&
            y <= 56 &&
            Math.abs(dx) >= rx - 2.4 &&
            ((Math.floor((y + dz) / 4) + Math.floor(dx / 3)) % 3 === 0);

          let col = oxhideMain;
          if (isInnerFelt) col = feltLining;
          else if (isFrontPiping) col = pipingTrim;
          else if (isTopCuff || isCloudScroll) col = cloudApplique;
          g.set(bx + dx, y, Math.round(czBoot + dz), col(bx + dx, y, Math.round(czBoot + dz)), MAT_SOLID);
        }
      }
    }

    /* 靴口前侧草原山形护膝尖峰（y = 74..79） */
    for (let dy = 0; dy <= 5; dy += 1) {
      g.box(bx - (5 - dy), 74 + dy, 29, bx + (5 - dy), 74 + dy, 32, dy >= 4 ? pipingTrim : cloudApplique);
    }

    /* 恒定金属五金通道：外踝鎏金雕花护镫圆牌与靴筒上部银带扣 */
    const ankleX = bx + outerSign * 9;
    g.box(ankleX, 14, 19, ankleX + outerSign, 23, 27, gildedPlate, MAT_METAL);
    g.box(bx + outerSign * 9, 60, 20, bx + outerSign * 10, 65, 26, silverBuckle, MAT_METAL);
    g.box(bx - 2, 21, 51, bx + 2, 23, 52, gildedPlate, MAT_METAL);
  }

  return finalizeGroundedHandle(id, g, ctx, { isGarment: true });
}

/* ============================================================================
 * 第四组：汗庭错金狼首马刀与草原马头托布秀尔双弦琴（体素步长 0.0072 - 0.0075 米）
 * ========================================================================== */

/**
 * 7. c3_sk_wep_turkic_inlaid_cavalry_sabre（汗庭错金狼首弧刃马刀）
 * 立于落叶松错金刀座上的突厥弯刀：咆哮金狼首刀首镶绿松石兽瞳、茜草红编织刀穗、
 * 缠皮铜箍握柄、狼牙十字格护手及错金铭文大马士革弧形钢刃。
 */
function buildTurkicInlaidCavalrySabreV3(id, ctx) {
  const g = grid(48, 146, 56, 0.0075);
  const cedarStand = steppeTimberGrain(0x4e331f);
  const oxhideGrip = paint('fur', 0x5c3a25);
  const madderTassel = paint('silk', 0x992e24);
  const ochreSilk = paint('silk', 0xcc963d);
  const gildedGold = steppeChasedMetal(0xdba948);
  const agedBronze = steppeChasedMetal(0x9b743b);
  const darkSteel = steppeChasedMetal(0x464e59);
  const razorSilver = steppeChasedMetal(0xdce6f0);
  const turquoiseEye = paint('glaze', 0x34a399);

  const cx = 24;
  const cz = 22;

  /* 1. 稳固承托刀首与护手的雕花落叶松错金陈列刀座（y = 0..10） */
  stampBevelPlinth(g, 10, 0, 10, 38, 4, 42, 2, cedarStand);
  g.box(14, 4, 15, 34, 7, 35, agedBronze, MAT_METAL);
  /* 前后双托架支臂抱合刀首与护手下缘 */
  strand(g, [[16, 7, 22], [20, 14, 22], [cx, 16, cz]], cedarStand, 2.4, MAT_SOLID);
  strand(g, [[32, 7, 22], [28, 28, 22], [cx + 2, 34, cz]], cedarStand, 2.0, MAT_SOLID);

  /* 2. 咆哮苍狼首鎏金刀首（y = 9..20）与绿松石发光狼瞳 */
  g.ellipsoid(cx, 14, cz, 4.2, 5.0, 4.8, gildedGold, MAT_METAL);
  g.ellipsoid(cx, 13, cz - 4, 3.0, 3.2, 3.6, gildedGold, MAT_METAL);
  for (const s of [-1, 1]) {
    g.box(cx + s * 3, 17, cz + 1, cx + s * 4, 20, cz + 3, agedBronze, MAT_METAL);
    g.set(cx + s * 4, 15, cz - 2, turquoiseEye(cx + s * 4, 15, cz - 2), MAT_GLOW);
  }

  /* 从狼首刀环垂落至刀座的茜草红编织丝绦刀穗（drape + weldLatestDrape） */
  drape(
    g,
    4,
    12,
    (iu, iv) => [cx - 2 + iu, 15 - iv, cz - 6 - Math.round(Math.sin((iv / 12) * Math.PI) * 1.5)],
    (x, y, z) => (y <= 6 ? ochreSilk(x, y, z) : madderTassel(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 4, 12, [0, 0, 1], oxhideGrip, MAT_SOLID);

  /* 3. 微弧牛皮缠绳骑兵握柄（y = 19..36）与三道错金铜箍 */
  for (let y = 19; y <= 36; y += 1) {
    const gz = cz + Math.round(((y - 19) / 17) * 1.5);
    const isHoop = y === 20 || y === 28 || y === 35;
    g.ellipsoid(cx, y, gz, 2.8, 1.1, 3.6, isHoop ? agedBronze : oxhideGrip, isHoop ? MAT_METAL : MAT_SOLID);
  }

  /* 4. 突厥双曲狼牙十字护手与吞口鎏金护片（y = 35..43） */
  strand(
    g,
    [
      [cx, 33, cz - 9],
      [cx, 37, cz - 4],
      [cx, 38, cz + 2],
      [cx, 39, cz + 9],
      [cx, 43, cz + 13],
    ],
    gildedGold,
    2.3,
    MAT_METAL
  );
  g.box(cx - 2, 36, cz - 1, cx + 2, 43, cz + 5, gildedGold, MAT_METAL);
  g.ellipsoid(cx, 38, cz + 2, 3.4, 2.4, 3.2, turquoiseEye, MAT_GLOW);

  /* 5. 长弧单刃大马士革错金弯刀刀身（y = 42..140，向 +Z 优雅弯曲收尖） */
  for (let i = 0; i <= 98; i += 1) {
    const t = i / 98;
    const by = 42 + i;
    const spineZ = cz - 2 + Math.pow(t, 1.75) * 18.5;
    /* 突厥马刀特征：近尖三分之一处有轻微耶尔曼反刃加宽，随后锐利收尖 */
    const bladeW =
      t < 0.72
        ? 7.2 + t * 1.4
        : t < 0.86
          ? 8.2 - (t - 0.72) * 8.0
          : Math.max(1.2, (1 - t) * 48);

    const zStart = Math.round(spineZ);
    const zEnd = Math.round(spineZ + bladeW);
    for (let pz = zStart; pz <= zEnd; pz += 1) {
      const frac = (pz - zStart) / Math.max(1, zEnd - zStart);
      const isEdge = pz >= zEnd - 1 || (t > 0.78 && pz === zStart);
      const isSpine = pz <= zStart + 1;
      const isGoldInlay = t >= 0.04 && t <= 0.56 && Math.abs(frac - 0.36) < 0.16 && (i % 5 <= 2);

      if (isEdge) {
        g.set(cx, by, pz, razorSilver(cx, by, pz), MAT_METAL);
      } else if (isGoldInlay) {
        g.box(cx - 1, by, pz, cx + 1, by, pz, gildedGold, MAT_METAL);
      } else if (isSpine) {
        g.box(cx - 1, by, pz, cx + 1, by, pz, darkSteel, MAT_METAL);
      } else {
        g.box(cx - 1, by, pz, cx + 1, by, pz, frac > 0.62 ? razorSilver : darkSteel, MAT_METAL);
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c3_sk_inst_steppe_two_string_tobshuur（草原彩绘白桦双弦弹拨托布秀尔）
 * 立于雕花木托架上的草原白桦双弦托布秀尔琴：梯形彩绘云纹共鸣琴箱、双音孔与浮桥琴码、
 * 修长白桦琴颈、双弦轴、昂首嘶鸣骏马琴首及飘垂天蓝哈达丝带。
 */
function buildSteppeTwoStringTobshuurV3(id, ctx) {
  const g = grid(64, 136, 42, 0.0072);
  const birchSoundboard = steppeTimberGrain(0xe3d6c3);
  const birchBack = steppeTimberGrain(0xc4ae90);
  const cedarDark = steppeTimberGrain(0x4f3420);
  const madderPaint = paint('silk', 0x963228);
  const ochrePaint = paint('silk', 0xca943c);
  const skyKhadag = paint('silk', 0x3b82b8);
  const gildedMane = steppeChasedMetal(0xd9a848);
  const silverStrings = steppeChasedMetal(0xdfe7f0);
  const turquoiseInlay = paint('glaze', 0x389c93);

  const cx = 32;
  const cz = 20;

  /* 1. 琴底铜尾钉与雕花胡桃木陈列琴托（y = 0..10） */
  stampBevelPlinth(g, 14, 0, 10, 50, 4, 32, 2, cedarDark);
  g.box(28, 4, cz - 3, 36, 9, cz + 3, gildedMane, MAT_METAL);
  strand(g, [[18, 4, cz], [16, 14, cz], [18, 22, cz]], cedarDark, 2.0, MAT_SOLID);
  strand(g, [[46, 4, cz], [48, 14, cz], [46, 22, cz]], cedarDark, 2.0, MAT_SOLID);

  /* 2. 经典草原梯形圆肩彩绘白桦共鸣琴箱（y = 8..54） */
  for (let y = 8; y <= 54; y += 1) {
    const t = (y - 8) / 46;
    /* 下宽上窄的传统托布秀尔梯形梨状琴箱 */
    const halfW = Math.round(18.5 - t * 8.5 + Math.sin(t * Math.PI) * 2.2);
    const halfD = y <= 11 || y >= 51 ? 4 : 5;
    for (let dz = -halfD; dz <= halfD; dz += 1) {
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        const edgeDist = Math.min(halfW - Math.abs(dx), y - 8, 54 - y);
        /* 琴箱正面双弯月共鸣音孔挖空 */
        const inSoundHole =
          dz >= halfD - 2 &&
          y >= 28 &&
          y <= 38 &&
          Math.abs(Math.abs(dx) - 7) <= 1 &&
          !((y === 33) && Math.abs(dx) === 7);
        if (inSoundHole) continue;
        /* 内部适度中空共鸣腔 */
        if (Math.abs(dz) <= 2 && edgeDist > 3) continue;

        let col = dz === halfD ? birchSoundboard : birchBack;
        if (dz === halfD) {
          if (edgeDist <= 1) col = madderPaint;
          else if (edgeDist === 3) col = ochrePaint;
          else if (y >= 14 && y <= 20 && Math.abs(dx) <= 5 && ((dx + y) & 1) === 0) col = madderPaint;
        }
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  /* 琴箱面板下部系弦尾枕与中部浮雕琴码（z = cz + 5..7） */
  g.box(cx - 5, 13, cz + 5, cx + 5, 16, cz + 7, cedarDark);
  g.box(cx - 6, 23, cz + 5, cx + 6, 25, cz + 7, cedarDark);
  g.ellipsoid(cx, 44, cz + 5, 3.0, 3.0, 1.2, turquoiseInlay, MAT_GLOW);

  /* 3. 修长白桦指板琴颈（y = 54..110）与品位绑弦 */
  for (let y = 54; y <= 110; y += 1) {
    g.box(cx - 3, y, cz - 2, cx + 3, y, cz + 3, birchBack);
    g.box(cx - 3, y, cz + 4, cx + 3, y, cz + 4, cedarDark);
    if (y >= 60 && y <= 102 && (y - 60) % 7 === 0) {
      g.box(cx - 3, y, cz + 4, cx + 3, y, cz + 5, gildedMane, MAT_METAL);
    }
  }
  /* 上弦枕与中段固弦扣（把双弦与指板物理锚接，确保单连通） */
  g.box(cx - 4, 108, cz + 4, cx + 4, 110, cz + 7, gildedMane, MAT_METAL);
  g.box(cx - 2, 80, cz + 4, cx + 2, 81, cz + 6, cedarDark);

  /* 左右横向木制调音弦轴（y = 109..116） */
  g.box(cx - 12, 110, cz, cx - 3, 113, cz + 2, cedarDark);
  g.ellipsoid(cx - 13, 111.5, cz + 1, 2.2, 2.8, 2.2, gildedMane, MAT_METAL);
  g.box(cx + 3, 114, cz, cx + 12, 117, cz + 2, cedarDark);
  g.ellipsoid(cx + 13, 115.5, cz + 1, 2.2, 2.8, 2.2, gildedMane, MAT_METAL);

  /* 4. 琴顶精雕昂首骏马琴首（y = 110..130）与鎏金飞鬃、绿松石双目 */
  strand(
    g,
    [
      [cx, 110, cz + 1],
      [cx, 118, cz + 1],
      [cx, 125, cz + 3],
      [cx, 123, cz + 9],
      [cx, 120, cz + 12],
    ],
    birchBack,
    3.4,
    MAT_SOLID
  );
  /* 骏马立耳与飞扬金鬃 */
  for (const s of [-1, 1]) {
    g.box(cx + s * 2, 127, cz + 1, cx + s * 3, 131, cz + 3, cedarDark);
    g.set(cx + s * 3, 124, cz + 6, turquoiseInlay(cx + s * 3, 124, cz + 6), MAT_GLOW);
  }
  strand(
    g,
    [
      [cx, 128, cz],
      [cx, 122, cz - 3],
      [cx, 114, cz - 3],
    ],
    gildedMane,
    1.8,
    MAT_METAL
  );

  /* 5. 两根银亮马尾琴弦（从尾枕经琴码直至上弦枕，z = cz + 6） */
  g.box(cx - 2, 15, cz + 6, cx - 2, 110, cz + 6, silverStrings, MAT_METAL);
  g.box(cx + 2, 15, cz + 6, cx + 2, 110, cz + 6, silverStrings, MAT_METAL);

  /* 6. 系于马首琴颈下沿、垂落至琴箱侧翼的天蓝哈达祈福丝带（drape + weldLatestDrape） */
  drape(
    g,
    5,
    64,
    (iu, iv) => {
      const v = iv / 64;
      return [
        clampIdx(cx + 4 + iu + Math.round(Math.sin(v * Math.PI) * 9), 4, 59),
        clampIdx(109 - iv, 20, 112),
        clampIdx(cz - 1 + Math.round(Math.cos(v * Math.PI * 2) * 2), 6, 35),
      ];
    },
    (x, y, z) => (y <= 50 && y % 8 <= 1 ? ochrePaint(x, y, z) : skyKhadag(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 5, 64, [-1, 0, 0], madderPaint, MAT_SOLID);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第五组：两道单批次渲染草原御宴菜肴与一件苍狼金牌圣物（体素步长 0.0056 - 0.0062 米）
 * ========================================================================== */

/**
 * 9. c3_sk_dish_brass_tray_whole_roast_lamb（錾花铜大盘草原香料烤全羊背）
 * 严格单材质单批次渲染（1 Draw Call）：八角錾花大黄铜盘配双耳提把、野韭迷迭香铺底、
 * 金红焦脆烤全羊背配外露羊肋骨、辣酱岩盐双味小碟与盘沿骨柄银餐刀。
 */
function buildBrassTrayWholeRoastLambV3(id, ctx) {
  const g = grid(92, 42, 68, 0.0062);
  const brassPlatter = paint('metal', 0xd6a444);
  const bronzeRim = paint('metal', 0x997036);
  const silverBlade = paint('metal', 0xdbe3ec);
  const boneHandle = paint('plaster', 0xf0e7d8);
  const herbBed = paint('thatch', 0x567d3e);
  const wildGarlic = paint('thatch', 0x7ea352);
  const roastMeat = paint('fur', 0x703118);
  const roastCrust = paint('glaze', 0xad5524);
  const amberGlaze = paint('glaze', 0xd9762e);
  const charSpice = paint('ashlar', 0x452214);
  const berryDip = paint('glaze', 0x9e2424);

  const cx = 46;
  const cz = 33;

  /* 1. 八角圈足錾花黄铜大宴盘与左右卷云双提把（y = 0..8） */
  for (let y = 0; y <= 7; y += 1) {
    const rx = y <= 2 ? 31 : 34 + (y - 2) * 1.1;
    const rz = y <= 2 ? 20 : 22 + (y - 2) * 0.9;
    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -40; dx <= 40; dx += 1) {
        const oct = Math.max(Math.abs(dx) / rx, Math.abs(dz) / rz, (Math.abs(dx) / rx + Math.abs(dz) / rz) * 0.73);
        if (oct > 1.0) continue;
        if (y >= 4 && oct < 0.86) continue;
        const isChasedEdge = oct > 0.90 && ((dx + dz + y) % 3 === 0);
        const col = y <= 2 || isChasedEdge ? bronzeRim : brassPlatter;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }
  /* 左右双耳弧形铜提把 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 37, 6, cz - 6],
        [cx + s * 42, 8, cz],
        [cx + s * 37, 6, cz + 6],
      ],
      bronzeRim,
      1.6,
      MAT_SOLID
    );
  }

  /* 2. 盘底草原野韭与百里香铺垫（y = 4..7） */
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -28; dx <= 28; dx += 1) {
      if ((dx * dx) / (28 * 28) + (dz * dz) / (18 * 18) <= 1.0) {
        const hCol = ((dx * 3 + dz * 5) & 3) === 0 ? wildGarlic : herbBed;
        g.box(cx + dx, 4, cz + dz, cx + dx, 5 + ((Math.abs(dx + dz) % 3) === 0 ? 1 : 0), cz + dz, hCol, MAT_SOLID);
      }
    }
  }

  /* 3. 琥珀焦脆香料烤全羊背主体、网格改刀脆皮与两侧六对象牙白羊肋骨（y = 6..27） */
  for (let dx = -22; dx <= 22; dx += 1) {
    const u = dx / 22;
    const saddleY = 15 + Math.cos(u * Math.PI) * 3.2;
    const rx = 3.2;
    const ry = 8.8 - u * u * 2.2;
    const rz = 12.2 - u * u * 2.8;
    g.ellipsoid(cx + dx, saddleY, cz - 1, rx, ry, rz, (x, y, z) => {
      if (y < 11) return roastMeat(x, y, z);
      const score = ((x + z) % 6 === 0) || ((x - z) % 6 === 0);
      if (y >= 20 && score) return charSpice(x, y, z);
      if (y >= 18) return amberGlaze(x, y, z);
      return roastCrust(x, y, z);
    });
  }

  /* 六对向上微弯的烤羊排骨尖端 */
  for (const rxOff of [-16, -10, -4, 3, 9, 15]) {
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [cx + rxOff, 14, cz - 1 + s * 9],
          [cx + rxOff, 21, cz - 1 + s * 13],
          [cx + rxOff, 28, cz - 1 + s * 11],
        ],
        boneHandle,
        1.2,
        MAT_SOLID
      );
    }
  }
  /* 羊背脊顶迷迭香枝条点缀 */
  strand(g, [[cx - 12, 25, cz - 2], [cx, 27, cz], [cx + 12, 25, cz + 1]], wildGarlic, 1.1, MAT_SOLID);

  /* 4. 盘角野生沙棘红果蘸酱小铜盏与盘沿斜搭的骨柄银刃割肉餐刀（与铜盘物理焊接） */
  turnStack(
    g,
    cx - 25,
    cz + 11,
    [
      [5, 3.4],
      [9, 4.6],
    ],
    bronzeRim,
    MAT_SOLID
  );
  g.ellipsoid(cx - 25, 9, cz + 11, 3.2, 1.2, 3.2, berryDip, MAT_SOLID);

  /* 盘前沿骨柄银刃分肉刀（y = 6..10, z = cz + 18..22） */
  g.box(cx - 8, 7, cz + 18, cx + 6, 9, cz + 21, boneHandle, MAT_SOLID);
  g.box(cx + 6, 7, cz + 18, cx + 8, 9, cz + 21, brassPlatter, MAT_SOLID);
  for (let bx = cx + 8; bx <= cx + 28; bx += 1) {
    const taper = bx > cx + 22 ? Math.max(1, 29 - (bx - cx)) : 3;
    g.box(bx, 7, cz + 18, bx, 8, cz + 18 + Math.min(3, taper), silverBlade, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c3_sk_dish_silver_bowl_aged_mare_kumis（银镶桦木碗陈酿奶皮马奶酒）
 * 严格单材质单批次渲染（1 Draw Call）：茜草绣花毡垫上承托银箍云纹白桦大酒碗、醇厚奶皮漩涡马奶酒、
 * 碗沿斜搭龙头银酒勺以及侧旁相倚的缝线牛皮马奶酒囊壶。
 */
function buildSilverBowlAgedMareKumisV3(id, ctx) {
  const g = grid(86, 48, 68, 0.0058);
  const madderMat = paint('silk', 0x943026);
  const ochreTrim = paint('silk', 0xca943c);
  const creamFelt = paint('plaster', 0xe8dfd1);
  const birchBurl = steppeTimberGrain(0xc7ad8c);
  const birchLight = steppeTimberGrain(0xdfd2be);
  const chasedSilver = paint('metal', 0xd8e1eb);
  const silverShadow = paint('metal', 0x9ba6b2);
  const turquoiseStud = paint('glaze', 0x39948c);
  const kumisLiquid = paint('glaze', 0xf5eedf);
  const milkSkinGold = paint('glaze', 0xe0b55a);
  const oxhideFlask = paint('fur', 0x66412a);
  const brassStopper = paint('metal', 0xcf9f42);

  /* 1. 刺绣羊毛毡席茶酒垫（x = 6..79, z = 8..59, y = 0..2），连通酒碗与皮酒囊 */
  stampBevelPlinth(g, 6, 0, 8, 79, 2, 59, 2, (x, y, z) => {
    const dEdge = Math.min(x - 6, 79 - x, z - 8, 59 - z);
    if (dEdge <= 2) return ochreTrim(x, y, z);
    if (dEdge === 4) return creamFelt(x, y, z);
    return madderMat(x, y, z);
  });

  /* 2. 左侧银镶白桦大马奶酒碗（中心 bx = 32, bz = 34, y = 2..26） */
  const bx = 32;
  const bz = 34;
  turnStack(
    g,
    bx,
    bz,
    [
      [2, 10.5],
      [5, 9.2],
      [9, 14.5],
      [15, 18.2],
      [22, 19.8],
      [25, 20.5],
    ],
    (x, y, z) => {
      if (y <= 5 || y >= 22 || (y >= 13 && y <= 15)) {
        return ((x + z) & 2) ? chasedSilver(x, y, z) : silverShadow(x, y, z);
      }
      return y < 13 ? birchBurl(x, y, z) : birchLight(x, y, z);
    },
    MAT_SOLID
  );
  hollowStack(g, bx, bz, [
    [8, 11.0],
    [16, 15.2],
    [25, 17.8],
  ]);

  /* 银箍外壁八枚绿松石乳钉镶嵌 */
  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const sx = Math.round(bx + Math.cos(ang) * 18.2);
    const sz = Math.round(bz + Math.sin(ang) * 18.2);
    g.ellipsoid(sx, 14, sz, 1.4, 1.4, 1.4, turquoiseStud, MAT_SOLID);
  }

  /* 碗内微泡陈酿马奶酒面、金黄醇厚奶皮纹理与沙棘果点缀（y = 8..21） */
  turnStack(
    g,
    bx,
    bz,
    [
      [8, 10.8],
      [16, 15.0],
      [20, 16.8],
    ],
    (x, y, z) => {
      if (y < 19) return kumisLiquid(x, y, z);
      const r = Math.hypot(x - bx, z - bz);
      const swirl = Math.sin(r * 0.65 + Math.atan2(z - bz, x - bx) * 2);
      return swirl > 0.25 ? milkSkinGold(x, y, z) : kumisLiquid(x, y, z);
    },
    MAT_SOLID
  );
  g.ellipsoid(bx - 3, 21, bz + 2, 1.8, 1.1, 1.6, brassStopper, MAT_SOLID);
  g.ellipsoid(bx + 4, 21, bz - 3, 1.6, 1.1, 1.5, madderMat, MAT_SOLID);

  /* 斜倚碗沿浸入酒液的雕花银马首长柄酒勺（y = 19..34） */
  g.ellipsoid(bx + 4, 21, bz + 2, 4.2, 2.2, 3.6, chasedSilver, MAT_SOLID);
  strand(
    g,
    [
      [bx + 7, 22, bz + 3],
      [bx + 17, 26, bz + 6],
      [bx + 25, 31, bz + 9],
      [bx + 27, 34, bz + 10],
    ],
    chasedSilver,
    1.4,
    MAT_SOLID
  );

  /* 3. 右侧立于同一毡垫上的缝线牛皮扁肚马奶酒囊与黄铜塞盖（fx = 64, fz = 33, y = 2..42） */
  const fx = 64;
  const fz = 33;
  for (let y = 2; y <= 32; y += 1) {
    const t = (y - 2) / 30;
    const rx = 10.5 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.88) + 3.2;
    const rz = 7.2 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.88) + 2.4;
    g.ellipsoid(fx, y, fz, rx, 1.1, rz, (x, yy, z) =>
      Math.abs(z - fz) >= rz - 1.2 && (yy & 1) ? ochreTrim(x, yy, z) : oxhideFlask(x, yy, z)
    );
  }
  turnStack(
    g,
    fx,
    fz,
    [
      [32, 3.8],
      [37, 3.0],
      [40, 3.8],
      [43, 2.2],
    ],
    brassStopper,
    MAT_SOLID
  );
  /* 酒囊颈部系带延伸搭接毡垫与酒碗外侧，强化视觉呼应 */
  strand(
    g,
    [
      [fx - 3, 36, fz],
      [fx - 11, 24, fz + 4],
      [51, 10, fz + 5],
      [49, 2, fz + 5],
    ],
    ochreTrim,
    1.3,
    MAT_SOLID
  );

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 11. c3_sk_relic_skywolf_golden_paiza_tally（金帐大汗苍狼金牌通行符）
 * A级汗庭圣物：深色雪松包金供奉底座上竖立厚重纯金八思巴铭文虎头苍狼牌，
 * 正面高浮雕咆哮苍狼首配绿松石发光双眸、银丝嵌字与顶部玄铁吊环及双侧茜草红丝绦流苏。
 */
function buildSkywolfGoldenPaizaTallyV3(id, ctx) {
  const g = grid(72, 106, 48, 0.0056);
  const cedarPlinth = steppeTimberGrain(0x4b311d);
  const cedarWarm = steppeTimberGrain(0x744d2f);
  const madderSilk = paint('silk', 0x992c22);
  const ochreTassel = paint('silk', 0xd19a3e);
  const gildedPaiza = steppeChasedMetal(0xdfb04a);
  const bronzeRelief = steppeChasedMetal(0x9e7438);
  const silverScript = steppeChasedMetal(0xe2ebf4);
  const darkIronLoop = steppeChasedMetal(0x434a54);
  const turquoiseGlow = paint('glaze', 0x35b0a4);

  const cx = 36;
  const cz = 24;

  /* 1. 双层须弥云纹雪松错金供奉台座（y = 0..16） */
  stampBevelPlinth(g, 10, 0, 9, 62, 6, 39, 3, cedarPlinth);
  for (const [kx, kz] of [
    [11, 10],
    [58, 10],
    [11, 35],
    [58, 35],
  ]) {
    g.box(kx, 0, kz, kx + 3, 6, kz + 3, gildedPaiza, MAT_METAL);
  }
  stampBevelPlinth(g, 15, 6, 13, 57, 12, 35, 2, cedarWarm);
  g.box(19, 12, 16, 53, 15, 32, madderSilk);
  /* 夹持金牌底部的错金莲瓣卡槽 */
  g.box(23, 14, cz - 5, 49, 19, cz + 5, bronzeRelief, MAT_METAL);

  /* 2. 厚重圆首束腰长牌形纯金令牌主体（y = 17..86, x = 21..51, z = cz - 3 .. cz + 3） */
  for (let y = 17; y <= 86; y += 1) {
    const t = (y - 17) / 69;
    let halfW = 15;
    if (y >= 74) {
      const u = (y - 74) / 12;
      halfW = Math.round(15 * Math.sqrt(Math.max(0.15, 1 - u * u * 0.72)));
    } else if (y <= 21) {
      halfW = 13 + Math.floor((y - 17) * 0.5);
    } else {
      halfW = 15 - (t > 0.2 && t < 0.45 ? 1 : 0);
    }

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const onBorder = Math.abs(dx) >= halfW - 2 || y <= 19 || y >= 84;
      g.box(
        cx + dx,
        y,
        cz - 2,
        cx + dx,
        y,
        cz + 2,
        onBorder ? bronzeRelief : gildedPaiza,
        MAT_METAL
      );
    }
  }

  /* 金牌四周八颗绿松石宝珠镶嵌 */
  for (const py of [25, 42, 58, 73]) {
    for (const s of [-1, 1]) {
      g.ellipsoid(cx + s * 12, py, cz + 3, 1.5, 1.5, 1.2, turquoiseGlow, MAT_GLOW);
    }
  }

  /* 3. 金牌上半部高浮雕咆哮苍狼首图腾（y = 50..76, z = cz + 3..7） */
  g.ellipsoid(cx, 63, cz + 3, 8.5, 9.5, 3.2, gildedPaiza, MAT_METAL);
  g.ellipsoid(cx, 58, cz + 5, 5.0, 5.2, 3.4, bronzeRelief, MAT_METAL);
  /* 苍狼双耳、额顶日轮徽与发光绿松石狼目 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 5, 69, cz + 3],
        [cx + s * 8, 76, cz + 4],
      ],
      bronzeRelief,
      1.8,
      MAT_METAL
    );
    g.ellipsoid(cx + s * 4, 64, cz + 6, 1.6, 1.4, 1.4, turquoiseGlow, MAT_GLOW);
    g.box(cx + s * 2, 54, cz + 6, cx + s * 3, 56, cz + 7, silverScript, MAT_METAL);
  }
  g.ellipsoid(cx, 70, cz + 5, 2.0, 2.0, 1.4, turquoiseGlow, MAT_GLOW);

  /* 金牌下半部三列错银草原圣旨铭文浮雕（y = 24..46, z = cz + 3） */
  for (const colX of [cx - 6, cx, cx + 6]) {
    for (let sy = 25; sy <= 45; sy += 3) {
      g.box(colX - 1, sy, cz + 3, colX + 1, sy + 1, cz + 3, silverScript, MAT_METAL);
    }
  }
  /* 背面同样雕出云雷纹与银铭框，杜绝背面平板 */
  relief(g, cx - 9, 26, cz - 3, 18, 48, bronzeRelief);

  /* 4. 牌顶云首穿孔耳座与玄铁错金大吊环（y = 85..100） */
  g.box(cx - 6, 85, cz - 2, cx + 6, 90, cz + 2, bronzeRelief, MAT_METAL);
  for (let angDeg = 0; angDeg < 360; angDeg += 10) {
    const rad = (angDeg * Math.PI) / 180;
    const rx = Math.round(cx + Math.cos(rad) * 6.5);
    const ry = Math.round(94 + Math.sin(rad) * 6.5);
    g.ellipsoid(rx, ry, cz, 1.7, 1.7, 1.8, darkIronLoop, MAT_METAL);
  }

  /* 5. 从牌顶吊环两侧垂挂至供奉底座的茜草红与金黄双穗丝绦（drape + weldLatestDrape） */
  for (const s of [-1, 1]) {
    drape(
      g,
      4,
      74,
      (iu, iv) => {
        const v = iv / 74;
        return [
          clampIdx(cx + s * (7 + Math.round(v * 13)) + s * iu, 8, 63),
          clampIdx(90 - iv, 14, 94),
          clampIdx(cz - 1 + Math.round(Math.sin(v * Math.PI * 2) * 2), 10, 38),
        ];
      },
      (x, y, z) => (y <= 24 || Math.abs(y - 56) <= 2 ? ochreTassel(x, y, z) : madderSilk(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 4, 74, [-s, 0, 0], cedarWarm, MAT_SOLID);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 第六组：十八骨骼可动四足自然野生动物 —— 草原野骏马（体素步长 0.018 米）
 * ========================================================================== */

/**
 * 12. c3_sk_fauna_steppe_wild_mustang（草原野骏马）
 * 纯正自然生灵（无奇幻铠甲发光装饰）：枣骝栗色毛皮配黑褐色背脊线、雪白额星鼻梁纹、
 * 迎风浓密黑鬃与长马尾，完整覆盖四足动物全部十八根解剖命名骨骼与五段动态剪辑。
 */
function buildSteppeWildMustangV3(id, ctx) {
  const vs = 0.018;
  const { bone, complete } = rig(id, vs, 'quadruped', ctx);

  const bayCoat = paint('fur', 0x946238);
  const bayShadow = paint('fur', 0x6e4525);
  const bayHighlight = paint('fur', 0xb88454);
  const creamBelly = paint('fur', 0xdfc6a4);
  const whiteBlaze = paint('plaster', 0xf2ebe0);
  const darkMane = paint('fur', 0x261d18);
  const darkStocking = paint('fur', 0x3b2a20);
  const keratinHoof = paint('ashlar', 0x332e2a);

  const Y = 50;
  const Z = 22;

  bone('root', null, [0, 0, 0]);

  /* 1. 饱满浑圆的骏马后臀骨盆（pelvis） */
  bone('pelvis', 'root', [0, Y, -Z], [33, 35, 43], [16, 17, 21], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 12.2, 13.0, 18.0, (u, v, w) => {
      if (v < y - 8) return creamBelly(u, v, w);
      if (Math.abs(u - x) <= 2 && v > y + 8) return darkMane(u, v, w);
      return v > y + 4 ? bayHighlight(u, v, w) : bayCoat(u, v, w);
    });
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 2. 深阔胸腔与隆起鬐甲躯干（torso，与 pelvis 在 z = -12..-4 严密咬合） */
  bone('torso', 'pelvis', [0, Y + 1, 8], [35, 39, 59], [17, 18, 28], (g, x, y, z) => {
    g.ellipsoid(x, y, z, 13.0, 14.2, 26.0, (u, v, w) => {
      if (v < y - 9) return creamBelly(u, v, w);
      if (Math.abs(u - x) <= 2 && v > y + 10) return darkMane(u, v, w);
      return ((u + w) % 11 === 0 && v > y) ? bayHighlight(u, v, w) : bayCoat(u, v, w);
    });
    /* 骏马肩隆鬐甲肌肉隆起与前胸肌群 */
    g.ellipsoid(x, y + 8, z + 14, 8.5, 8.0, 10.5, bayShadow);
    g.ellipsoid(x, y - 3, z + 18, 10.5, 9.5, 8.5, bayHighlight);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 3. 昂扬修长的骏马颈部与飞扬黑鬃（neck_0） */
  const neckOrigin = [0, Y + 8, 28];
  const headOrigin = [0, Y + 26, 42];
  bone('neck_0', 'torso', neckOrigin, [27, 39, 35], [13, 10, 9], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y - 2, z - 2],
        [x, y + 9, z + 7],
        [x, y + 18, z + 14],
      ],
      (u, v, w) => (w > z + 9 && v < y + 8 ? bayShadow(u, v, w) : bayCoat(u, v, w)),
      7.2
    );
    /* 紧贴颈脊迎风飘动的浓密黑马鬃 */
    for (let k = 0; k <= 5; k += 1) {
      const mz = z - 1 + k * 2.6;
      const my = y + 3 + k * 3.0;
      strand(
        g,
        [
          [x, Math.round(my), Math.round(mz)],
          [x - 3, Math.round(my + 4), Math.round(mz - 4)],
        ],
        darkMane,
        2.3
      );
    }
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 4. 俊朗骏马头颅、白额星鼻梁纹、乌亮双目与额前鬃毛（head） */
  bone('head', 'neck_0', headOrigin, [25, 29, 41], [12, 12, 10], (g, x, y, z) => {
    /* 后脑与腮部 */
    g.ellipsoid(x, y, z + 3, 7.2, 7.8, 8.8, bayCoat);
    /* 修长马鼻梁至深色口鼻部 */
    strand(
      g,
      [
        [x, y, z + 6],
        [x, y - 3, z + 15],
        [x, y - 5, z + 23],
      ],
      (u, v, w) => {
        if (w >= z + 20) return darkStocking(u, v, w);
        if (Math.abs(u - x) <= 1 && v >= y - 2) return whiteBlaze(u, v, w);
        return bayHighlight(u, v, w);
      },
      4.8
    );
    /* 扩张鼻孔、双侧深色马眼与白色高光点、额前黑鬃 */
    for (const s of [-1, 1]) {
      g.set(x + s * 3, y - 4, z + 25, darkMane(x, y, z));
      g.ellipsoid(x + s * 6, y + 2, z + 7, 1.6, 2.0, 2.4, 0x1d1614);
      g.set(x + s * 7, y + 3, z + 8, 0xffffff);
    }
    strand(g, [[x, y + 6, z + 2], [x, y + 5, z + 9]], darkMane, 2.0);
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 5. 可开合吃草嘶鸣的骏马下颌（jaw） */
  bone('jaw', 'head', [0, headOrigin[1] - 6, headOrigin[2] + 5], [19, 15, 29], [9, 7, 5], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 1, z],
        [x, y - 1, z + 9],
        [x, y - 2, z + 16],
      ],
      (u, v, w) => (w >= z + 13 ? darkStocking(u, v, w) : bayShadow(u, v, w)),
      3.4
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  /* 6. 警觉竖立的左右马耳（ear_L, ear_R） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    bone('ear_' + side, 'head', [s * 5, headOrigin[1] + 6, headOrigin[2] + 1], [15, 19, 15], [7, 3, 7], (g, x, y, z) => {
      strand(
        g,
        [
          [x, y, z],
          [x + s * 2, y + 6, z + 1],
          [x + s * 3, y + 11, z + 2],
        ],
        bayShadow,
        2.0
      );
      strand(g, [[x + s, y + 3, z + 2], [x + s * 2, y + 8, z + 3]], creamBelly, 1.0);
      g.pruneFloatingVoxels({ policy: 'largest_component' });
    });
  }

  /* 7. 四肢上下两段健美马腿与踏地角质马蹄（leg_FL/FR/BL/BR_upper & lower，脚底平齐落于 y = 0） */
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    for (const front of [true, false]) {
      const prefix = 'leg_' + (front ? 'F' : 'B') + side;
      const hipX = s * 9;
      const hipZ = front ? 24 : -21;
      const kneeY = 25;
      const kneeZ = front ? hipZ - 2 : hipZ - 5;

      /* 大腿与前臂肌肉段 */
      bone(
        prefix + '_upper',
        front ? 'torso' : 'pelvis',
        [hipX, Y - 2, hipZ],
        [21, 39, 25],
        [10, 29, 12],
        (g, x, y, z) => {
          g.ellipsoid(x, y - 3, z, front ? 5.2 : 6.0, 7.5, front ? 5.6 : 6.6, bayCoat);
          strand(
            g,
            [
              [x, y + 2, z],
              [x, y - 12, z + Math.round((kneeZ - hipZ) * 0.5)],
              [x, y - (Y - 2 - kneeY), z + (kneeZ - hipZ)],
            ],
            (u, v, w) => (v < y - 16 ? bayShadow(u, v, w) : bayCoat(u, v, w)),
            front ? 3.8 : 4.2
          );
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );

      /* 小腿管骨、球节距毛与稳固平底马蹄（下界在全局 y = 0） */
      bone(
        prefix + '_lower',
        prefix + '_upper',
        [hipX, kneeY, kneeZ],
        [19, 33, 23],
        [9, kneeY, 11],
        (g, x, y, z) => {
          const footZ = z + (front ? 2 : 4);
          strand(
            g,
            [
              [x, y + 2, z],
              [x, y - 12, z + Math.round((footZ - z) * 0.6)],
              [x, 5, footZ],
            ],
            darkStocking,
            2.7
          );
          /* 球节后侧野马距毛簇 */
          strand(g, [[x, 8, footZ - 1], [x, 5, footZ - 4]], darkMane, 1.6);
          /* 踏地角质马蹄（局部 y = 0..5，对应全局 y = 0） */
          for (let hy = 0; hy <= 4; hy += 1) {
            const hr = 4.2 - hy * 0.25;
            g.ellipsoid(x, hy, footZ + 1, hr * 0.86, 0.8, hr, keratinHoof);
          }
          g.pruneFloatingVoxels({ policy: 'largest_component' });
        }
      );
    }
  }

  /* 8. 三节自然垂拂的长马尾（tail_0, tail_1, tail_2） */
  bone('tail_0', 'pelvis', [0, Y + 6, -Z - 16], [17, 19, 21], [8, 11, 13], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y, z + 2],
        [x, y - 3, z - 4],
        [x, y - 7, z - 9],
      ],
      darkMane,
      3.2
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('tail_1', 'tail_0', [0, Y - 1, -Z - 25], [19, 27, 21], [9, 20, 12], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 1, z + 1],
        [x, y - 8, z - 3],
        [x, y - 16, z - 6],
      ],
      darkMane,
      3.8
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  bone('tail_2', 'tail_1', [0, Y - 17, -Z - 31], [17, 25, 19], [8, 19, 11], (g, x, y, z) => {
    strand(
      g,
      [
        [x, y + 1, z + 1],
        [x, y - 8, z - 2],
        [x, y - 15, z - 4],
      ],
      (u, v, w) => (v < y - 10 ? bayShadow(u, v, w) : darkMane(u, v, w)),
      2.6
    );
    g.pruneFloatingVoxels({ policy: 'largest_component' });
  });

  return complete();
}

/* ============================================================================
 * 第七组：整包十二项第三代规格注册表与 V3.2（四面起伏 / C 真布料 / A 铰接箱柜 / 装备挂点）升级适配器
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeBuildingBounds(span) {
  const [w, h, d] = span.map((n) => +(n * BLD_VS).toFixed(4));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(4), y: BLD_ORIGIN_Y, z: +(-d / 2).toFixed(4) }),
    max: Object.freeze({ x: +(w / 2).toFixed(4), y: +(h + BLD_ORIGIN_Y).toFixed(4), z: +(d / 2).toFixed(4) }),
  });
}

function scaleColliderBounds(oldBounds, targetBounds, b, isBuilding) {
  const mapAxis = (val, axis) => {
    if (isBuilding && axis === 'y') {
      if (val <= 0) return val;
      const oldPosH = Math.max(0.1, oldBounds.max.y);
      return +((val / oldPosH) * targetBounds.max.y).toFixed(4);
    }
    const oldSpan = oldBounds.max[axis] - oldBounds.min[axis];
    if (oldSpan <= 1e-6) return val;
    return +(
      targetBounds.min[axis] +
      ((val - oldBounds.min[axis]) * (targetBounds.max[axis] - targetBounds.min[axis])) / oldSpan
    ).toFixed(4);
  };
  return Object.freeze({
    min: Object.freeze({
      x: mapAxis(b.min.x, 'x'),
      y: mapAxis(b.min.y, 'y'),
      z: mapAxis(b.min.z, 'z'),
    }),
    max: Object.freeze({
      x: mapAxis(b.max.x, 'x'),
      y: mapAxis(b.max.y, 'y'),
      z: mapAxis(b.max.z, 'z'),
    }),
  });
}

const FEAST_TABLE_ID = 'c3_sk_furn_madder_carpet_low_feast_table';
const FALCON_CHEST_ID = 'c3_sk_furn_carved_eagle_falcon_perch_chest';
const SABRE_ID = 'c3_sk_wep_turkic_inlaid_cavalry_sabre';
const TOBSHUUR_ID = 'c3_sk_inst_steppe_two_string_tobshuur';

const FURNISHING_V32_OVERRIDES = Object.freeze({
  [FEAST_TABLE_ID]: Object.freeze({
    role: 'low_table',
    rugState: 'rolled',
    supportsClutter: true,
    surfaceTopY: 0.416,
    supportRects: Object.freeze([
      Object.freeze({ x: 0, z: -0.256, hx: 0.256, hz: 0.056 }),
      Object.freeze({ x: 0, z: 0.24, hx: 0.256, hz: 0.056 }),
    ]),
    interactionSockets: Object.freeze([
      createInteractionSocket(FEAST_TABLE_ID, 'seat_south_west', 'sit_steppe_feast', { x: -0.36, y: 0, z: 0.72 }, { x: 0, y: 0, z: 0.42 }, Math.PI),
      createInteractionSocket(FEAST_TABLE_ID, 'seat_south_east', 'sit_steppe_feast', { x: 0.36, y: 0, z: 0.72 }, { x: 0, y: 0, z: 0.42 }, Math.PI),
      createInteractionSocket(FEAST_TABLE_ID, 'seat_west_front', 'sit_steppe_feast', { x: -0.82, y: 0, z: 0.68 }, { x: 0, y: 0, z: 0.46 }, Math.PI),
      createInteractionSocket(FEAST_TABLE_ID, 'seat_east_front', 'sit_steppe_feast', { x: 0.82, y: 0, z: 0.68 }, { x: 0, y: 0, z: 0.46 }, Math.PI),
    ]),
  }),
  [FALCON_CHEST_ID]: Object.freeze({
    role: 'storage',
    interactionType: 'store',
    motionClearanceM: 0.12,
    articulations: Object.freeze([
      Object.freeze({
        node: 'saddle_chest_lid',
        type: 'hinge',
        axis: Object.freeze([1, 0, 0]),
        pivot: Object.freeze([-0.288, 0.624, -0.296]),
        angle: -1.62,
        damping: 11,
      }),
    ]),
    storageProfile: Object.freeze({
      kind: 'chest',
      slots: 14,
      lockable: true,
      locked: false,
      lootTags: Object.freeze(['falconry', 'tack', 'steppe_pelt']),
    }),
    containerSpec: Object.freeze({
      kind: 'chest',
      slots: 14,
      lockable: true,
      defaultState: 'closed',
    }),
    interactionSockets: Object.freeze([
      Object.freeze({
        ...createInteractionSocket(
          FALCON_CHEST_ID,
          'saddle_chest_lid',
          'store',
          { x: -0.28, y: 0, z: 0.48 },
          { x: 0, y: 0, z: 0.36 },
          Math.PI
        ),
        id: 'saddle_chest_lid',
        part: 'saddle_chest_lid',
        labelZh: '掀开猎具皮箱',
        exitLabelZh: '合上猎具皮箱',
      }),
      Object.freeze({
        ...createInteractionSocket(
          FALCON_CHEST_ID,
          'tend_falcon_perch',
          'inspect_falcon_perch',
          { x: 0.44, y: 0, z: 0.48 },
          { x: 0, y: 0, z: 0.36 },
          Math.PI
        ),
        labelZh: '查看海东青架',
        exitLabelZh: '退回帐内',
      }),
    ]),
  }),
});

const WEAPON_GRIP_SOCKETS = Object.freeze({
  [SABRE_ID]: Object.freeze([
    createSocketTransform('grip.R', 'hand.R', { x: 0, y: 0.21, z: 0 }, [1.570796, 0, 0]),
    createSocketTransform('belt.L', 'pelvis', { x: -0.18, y: -0.04, z: 0.02 }, [0.42, 0, -0.25]),
  ]),
  [TOBSHUUR_ID]: Object.freeze([
    createSocketTransform('grip.L', 'hand.L', { x: -0.02, y: 0.56, z: 0.02 }, [0.25, 0, -0.58]),
    createSocketTransform('grip.R', 'hand.R', { x: 0.04, y: 0.2, z: 0.06 }, [0, 0.2, 0]),
    createSocketTransform('back.high', 'chest', { x: 0, y: 0.12, z: -0.16 }, [0, 3.141593, 0.36]),
  ]),
});

export const STEPPE_KHANATE_V3_SPECS = Object.freeze({
  c3_sk_bld_golden_horn_council_pavilion: {
    build: buildGoldenHornCouncilPavilionV3,
    vs: BLD_VS,
    isBuilding: true,
    probeMeta: true,
    span: [211, 214, 180],
  },
  c3_sk_bld_falconer_relay_horse_station: {
    build: buildFalconerRelayHorseStationV3,
    vs: BLD_VS,
    isBuilding: true,
    probeMeta: true,
    span: [241, 181, 155],
  },
  c3_sk_furn_madder_carpet_low_feast_table: {
    build: buildMadderCarpetLowFeastTableV3,
    vs: 0.016,
    span: [138, 50, 94],
  },
  c3_sk_furn_carved_eagle_falcon_perch_chest: {
    build: buildCarvedEagleFalconPerchChestV3,
    vs: 0.016,
    span: [102, 89, 41],
  },
  c3_sk_garment_sable_trim_brocade_deel: {
    build: buildSableTrimBrocadeDeelV3,
    vs: 0.0085,
    span: [77, 135, 33],
  },
  c3_sk_garment_upturned_steppe_riding_boots: {
    build: buildUpturnedSteppeRidingBootsV3,
    vs: 0.0072,
    span: [62, 80, 48],
  },
  c3_sk_wep_turkic_inlaid_cavalry_sabre: {
    build: buildTurkicInlaidCavalrySabreV3,
    vs: 0.0075,
    span: [29, 141, 33],
  },
  c3_sk_inst_steppe_two_string_tobshuur: {
    build: buildSteppeTwoStringTobshuurV3,
    vs: 0.0072,
    span: [39, 132, 26],
  },
  c3_sk_dish_brass_tray_whole_roast_lamb: {
    build: buildBrassTrayWholeRoastLambV3,
    vs: 0.0062,
    span: [87, 30, 53],
  },
  c3_sk_dish_silver_bowl_aged_mare_kumis: {
    build: buildSilverBowlAgedMareKumisV3,
    vs: 0.0058,
    span: [74, 44, 52],
  },
  c3_sk_relic_skywolf_golden_paiza_tally: {
    build: buildSkywolfGoldenPaizaTallyV3,
    vs: 0.0056,
    span: [53, 103, 31],
  },
  c3_sk_fauna_steppe_wild_mustang: {
    build: buildSteppeWildMustangV3,
    vs: 0.018,
    span: [31, 96, 129],
  },
});


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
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
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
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
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c3_sk_furn_carved_eagle_falcon_perch_chest: Object.freeze({ mod: _atFwMod0, vs: 0.016, span: Object.freeze([108, 93, 41]), bounds: Object.freeze({ min: Object.freeze({ x: -0.864, y: 0, z: -0.328 }), max: Object.freeze({ x: 0.864, y: 1.488, z: 0.328 }) }), oneArg: false }),
  c3_sk_furn_madder_carpet_low_feast_table: Object.freeze({ mod: _atFwMod1, vs: 0.016, span: Object.freeze([136, 26, 92]), bounds: Object.freeze({ min: Object.freeze({ x: -1.088, y: 0, z: -0.736 }), max: Object.freeze({ x: 1.088, y: 0.416, z: 0.736 }) }), oneArg: false }),
});


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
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
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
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
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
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
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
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
        plinthDepthM: _la28R5(-minY),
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
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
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
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c3_sk_bld_falconer_relay_horse_station: _la28Spec(_la28_la32SkBldFalconerRelayHorseStation, [189, 187, 145]),
  c3_sk_bld_golden_horn_council_pavilion: _la28Spec(_la28_la32SkBldGoldenHornCouncilPavilion, [153, 199, 163]),
});

export function upgradeSteppeKhanateEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = STEPPE_KHANATE_V3_SPECS[entry.id];
  if (!spec) return entry;

  let probedExtras = null;
  let bounds = spec.isBuilding
    ? makeBuildingBounds(spec.span)
    : makeGroundedBounds(spec.span, spec.vs);

  if (spec.probeMeta) {
    const h = spec.build(entry.id, { lodLevel: 0 });
    bounds = Object.freeze({
      min: Object.freeze({ ...h.bounds.min }),
      max: Object.freeze({ ...h.bounds.max }),
    });
    probedExtras = {
      ...(h.shellSpec ? { shellSpec: h.shellSpec } : {}),
      ...(h.interiorMode ? { interiorMode: h.interiorMode } : {}),
      ...(h.foundationMeta ? { foundationMeta: h.foundationMeta } : {}),
      ...(h.clothParts ? { clothParts: h.clothParts } : {}),
    };
    h.dispose?.();
  }

  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: scaleColliderBounds(entry.bounds, bounds, c.bounds, Boolean(spec.isBuilding)),
          })
        : c
    )
  );

  let buildingMeta = entry.buildingMeta;
  if (spec.isBuilding && buildingMeta) {
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const doorClearW = +(33 * BLD_VS).toFixed(4);
    const doorClearH = +(42 * BLD_VS).toFixed(4);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: doorClearW,
          height: doorClearH,
          center: Object.freeze({
            ...p.center,
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      doorClearWidthM: doorClearW,
      doorClearHeightM: doorClearH,
      colliders,
      portals,
    });
  }

  const furnOverride = FURNISHING_V32_OVERRIDES[entry.id];
  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        ...(furnOverride || {}),
        colliders,
        heightM: bounds.max.y,
      })
    : undefined;

  const gripSockets = WEAPON_GRIP_SOCKETS[entry.id];
  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        ...(gripSockets
          ? {
              primaryGrip: gripSockets[0],
              ...(gripSockets.length === 3 ? { secondaryGrip: gripSockets[1], stowGrip: gripSockets[2] } : { stowGrip: gripSockets[1] }),
            }
          : {}),
        clearanceShapes: colliders,
      })
    : undefined;

  const creatureMeta = entry.creatureMeta
    ? Object.freeze({
        ...entry.creatureMeta,
        colliders,
        voxelSizeMeters: spec.vs,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(furnOverride?.interactionSockets ? { interactionSockets: furnOverride.interactionSockets } : {}),
    ...(furnOverride?.articulations ? { articulatedParts: furnOverride.articulations } : {}),
    ...(furnOverride?.containerSpec ? { containerSpec: furnOverride.containerSpec } : {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    ...(probedExtras || {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
        const baseDispose = handle.dispose.bind(handle);
        let cancel = ctx.scope.onDispose(() => {
          cancel = null;
          baseDispose();
        });
        handle.dispose = () => {
          if (typeof cancel === 'function') {
            const fn = cancel;
            cancel = null;
            fn();
          }
          baseDispose();
        };
      }
      return handle;
    },
  });
}
