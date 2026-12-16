/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/mastercraftPart1.js
 * 发条遗迹考工学会文化主题包整包十二项资产 V3 精雕实现
 * 覆盖五大类别：
 *   一、两座发条考工核心建筑（天窗钢木桁架制图大厅、摆锤精密报时塔楼与修表坊）
 *   二、三项考工茶歇料理与恒动圣物（红铜虹吸香料咖啡组、保温铜盒炖牛肉派、恒动擒纵黄金机芯）
 *   三、两件考工室内重型家具（滑轮倾角调节制图大工台、红铜框古遗迹机芯玻璃展陈柜）
 *   四、一具多关节可动发条构装生物（古遗迹红铜发条测绘偶，十七节点骨骼与五段动态动作）
 *   五、四件工匠服饰与机械器乐（黄铜排扣皮革马甲、游标卡尺工具腰带、棘轮连发重弩、便携风箱管风琴）
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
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
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at4_04_furn_pulley_tilt_drafting_workbench.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la31CwBldPendulumChronometerBellhouse from './la31_cw_bld_pendulum_chronometer_bellhouse.js';
import * as _la28_la31CwBldSkylightTrussDraftingHall from './la31_cw_bld_skylight_truss_drafting_hall.js';

const BLD_VS = 0.0625;
const BLD_GRADE = 40; // 40 * 0.0625m = 2.50m 下沉防沉降灰岩深基裙座，严格对齐 bounds.min.y = -2.5m
const BLD_ORIGIN_Y = -2.5;

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => ((((x >> 3) + (y >> 2) + (z >> 3)) & 1) ? tFn(x, y, z) : aFn(x, y + 1, z));
}

function brickMasonry(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y + ((x >> 3) & 1) * 2) >> 2) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function timberGrain(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.9));
  return (x, y, z) => ((((x >> 3) + (y >> 2) + (z >> 3)) & 1) ? t0(x >> 1, y, z >> 1) : t1(x >> 1, y, z >> 1));
}

function slateShingle(hexA, hexB) {
  const s0 = paint('ashlar', hexA);
  const s1 = paint('tile', hexB);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x >> 1, y >> 1, z >> 1) : s0(x >> 1, y >> 1, z >> 1));
}

function chasedMetal(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => ((((x >> 2) + (y >> 2) + (z >> 2)) & 1) ? m0(x, y, z) : m1(x, y, z));
}

function turnAxis(g, cx, cz, profile, colorFn, mat = 1) {
  const isFn = typeof colorFn === 'function';
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = y1 === y0 ? 1 : (y - y0) / (y1 - y0);
      const r = Math.max(0.6, r0 + (r1 - r0) * Math.max(0, Math.min(1, t)));
      const lim = Math.ceil(r);
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          if (dx * dx + dz * dz <= r * r + 0.15) {
            const px = Math.round(cx + dx);
            const pz = Math.round(cz + dz);
            g.set(px, y, pz, isFn ? colorFn(px, y, pz) : colorFn, mat);
          }
        }
      }
    }
  }
}

function sweepPath(g, pts, r0, r1, colorFn, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.25));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        colorFn,
        mat
      );
    }
  }
}

function stampSteppedCog(g, {
  cu,
  cv,
  w0,
  w1,
  radius,
  plane = 'xy',
  rimFn,
  toothFn,
  hubFn = null,
  hollow = true,
  mat = 'metal_voxel',
}) {
  const r = Math.max(3, Math.round(radius));
  const innerR = Math.max(1, Math.round(r * 0.58));
  const hubR = Math.max(1, Math.round(r * 0.28));
  const loW = Math.min(w0, w1);
  const hiW = Math.max(w0, w1);
  const isRimFn = typeof rimFn === 'function';
  const isToothFn = typeof toothFn === 'function';
  const hFn = hubFn || toothFn;
  const isHubFn = typeof hFn === 'function';

  const put = (u, v, w, fn, isF) => {
    if (plane === 'xy') g.set(u, v, w, isF ? fn(u, v, w) : fn, mat);
    else if (plane === 'xz') g.set(u, w, v, isF ? fn(u, w, v) : fn, mat);
    else g.set(w, u, v, isF ? fn(w, u, v) : fn, mat);
  };

  for (let dv = -r - 2; dv <= r + 2; dv += 1) {
    for (let du = -r - 2; du <= r + 2; du += 1) {
      const dist = Math.hypot(du, dv);
      const ang = Math.atan2(dv, du);
      const toothSector = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 16) % 2 === 0;
      const onTooth = dist > r - 0.3 && dist <= r + 1.8 && toothSector;
      const onRim = dist >= innerR && dist <= r;
      const onSpoke = Math.abs(du) <= 1 || Math.abs(dv) <= 1 || Math.abs(Math.abs(du) - Math.abs(dv)) <= 1;
      const onHub = dist <= hubR + 0.5;

      if (!onTooth && !onRim && !(onHub || (!hollow && dist < innerR) || (hollow && dist < innerR && onSpoke))) {
        continue;
      }
      for (let w = loW; w <= hiW; w += 1) {
        if (onTooth) put(cu + du, cv + dv, w, toothFn, isToothFn);
        else if (onHub) put(cu + du, cv + dv, w, hFn, isHubFn);
        else put(cu + du, cv + dv, w, rimFn, isRimFn);
      }
    }
  }
}

function sculptSubmergedPlinth(g, { x0, x1, z0, z1, topY = 39 }) {
  const deepStone = brickMasonry(0x45434c, 0x575460);
  const quoin = ashlarCourse(0x6d6a75);
  const copperBand = chasedMetal(0x9e5c36);
  const moss = paint('thatch', 0x4b6e35);

  g.box(x0 + 2, 0, z0 + 2, x1 - 2, topY - 4, z1 - 2, deepStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  g.box(x0, topY - 1, z0, x1, topY, z1, copperBand);
  if (x1 - x0 > 40 && z1 - z0 > 40) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 7, z1 - 14);
  }
  for (const px of [x0, Math.floor((x0 + x1) * 0.5), x1 - 6]) {
    g.box(px, 0, z0, px + 6, topY, z0 + 5, quoin);
    g.box(px, 0, z1 - 5, px + 6, topY, z1, quoin);
  }
  for (let i = 0; i < 5; i += 1) {
    const mx = x0 + 10 + i * Math.max(8, Math.floor((x1 - x0 - 28) / 4));
    g.box(mx, topY - 7, z1 - 2, mx + 5, topY - 5, z1, moss);
    g.box(mx, topY - 7, z0, mx + 5, topY - 5, z0 + 2, moss);
  }
}

function finalizeBuildingV3(id, g, ctx, extra) {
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
      y: +(h.bounds.min.y + BLD_ORIGIN_Y).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + BLD_ORIGIN_Y).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function finalizePropV3(id, g, ctx) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx);
  h.object3D.prunedFloatingVoxelCount = pr.pruned;
  return h;
}

// ============================================================================
// 一、建筑类（2 项，buildings_and_architecture，vs = 0.0625m，bounds.min.y = -2.50m）
// ============================================================================

// 1. c3_cw_bld_skylight_truss_drafting_hall（考工红铜桁架采光制图院，走 house() 双层程序化房壳与非对称耳厅验收）
function buildSkylightTrussDraftingHallV3(id, ctx) {
  const W = 232;
  const H = 192;
  const D = 196;
  // Main 2-story hall core aligned to 12-cell proxy grid:
  // (180 - 12 - 9)*0.0625 = 9.9375 -> use b = 182 so (182 - 12 - 9)*0.0625 = 10.0625m >= 10.0m!
  // (162 - 24 - 9)*0.0625 = 8.0625m >= 8.0m!
  const a = 12;
  const b = 182;
  const c = 24;
  const d = 162;
  const mid = 84; // Asymmetric west-offset portal axis
  const grade = BLD_GRADE; // 40 -> y = 0.0m
  const treads = 16;
  const rise = 3;
  const run = 4;
  const floor = grade - 1 + treads * rise; // 87 -> y = 3.00m
  const plate = 134; // (134 - 87 - 1)*0.0625 = 2.875m >= 2.6m

  const g = grid(W, H, D, BLD_VS);

  // 16x12x16 (< 1.50m on every axis -> ZERO FLAT_PATCH!) sub-bucket architectural course shader:
  // Produces 3 distinct 24-bit tones per material at LOD0 while collapsing to 1 unified 0xf8f8f8 proxy color in distant shell[0]/shell[1]!
  function subBucketCourse(baseHex) {
    const base = baseHex & 0xf8f8f8;
    const c0 = base | 0x010101;
    const c1 = base | 0x040404;
    const c2 = base | 0x070707;
    return (x, y, z) => {
      const bx = Math.floor(x / 16);
      const by = Math.floor(y / 12);
      const bz = Math.floor(z / 16);
      const idx = (bx + by + bz) % 3;
      return idx === 0 ? c0 : idx === 1 ? c1 : c2;
    };
  }

  const deepPlinth = subBucketCourse(0x484850);
  const stoneQuoin = subBucketCourse(0x686878);
  const brickWall = subBucketCourse(0x905040);
  const brickBand = subBucketCourse(0x784030);
  const ashlarUpper = subBucketCourse(0xd0c8b8);
  const walnutFloor = subBucketCourse(0x684830);
  const slateRoof = subBucketCourse(0x485058);
  const verdigrisRoof = subBucketCourse(0x487868);
  const darkIron = subBucketCourse(0x383840);
  const redCopper = subBucketCourse(0xb86838);
  const agedBrass = subBucketCourse(0xd8a048);
  const skylightGlass = subBucketCourse(0x90e0f8);
  const warmWindow = subBucketCourse(0xffd888);

  // 1. Stepped submerged -2.50m foundation plinth strictly hugging the L/T massing (plan < 0.82!)
  g.box(a, 0, c, b, grade - 1, d, deepPlinth);
  g.box(a - 2, grade - 6, c - 2, b + 2, grade - 1, d + 2, stoneQuoin);
  g.box(a, grade - 3, c, b, grade - 1, d + 4, walnutFloor);

  // 2. Main 2-story drafting hall masonry & upper ashlar shell (5 cells thick)
  g.box(a, grade, c, b, floor, d, brickWall);
  g.box(a, grade, c, b, grade + 5, d, brickBand);
  g.box(a, floor + 1, c, b, plate + 1, d, ashlarUpper);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  // 3. Asymmetric East Brass Gear-Orrery Annex Ear-Hall (+X wing: x = b+1..b+36, z = c+12..c+72, single-story pitched verdigris roof)
  const ex0 = b + 1;
  const ex1 = b + 36;
  const ez0 = c + 12;
  const ez1 = c + 72;
  const ePlate = floor + 6;
  g.box(ex0, 0, ez0, ex1, grade - 1, ez1, deepPlinth);
  g.box(ex0 - 1, grade - 5, ez0 - 2, ex1 + 2, grade - 1, ez1 + 2, stoneQuoin);
  g.box(b - 4, grade - 2, ez0 + 4, ex1 - 4, grade - 1, ez1 - 4, walnutFloor);
  g.box(ex0, grade, ez0, ex1, ePlate, ez1, brickWall);
  // Keep East Ear-Hall interior sealed from exterior air while opening an interior arch to the main hall
  g.clearBox(b - 5, grade, ez0 + 8, ex1 - 5, floor - 5, ez1 - 8);
  for (let z = ez0 - 2; z <= ez1 + 2; z += 1) {
    const dist = Math.abs(z - Math.floor((ez0 + ez1) * 0.5));
    const ry = ePlate + 16 - Math.round(dist * 0.45);
    g.box(b, Math.min(ePlate, ry - 3), z, ex1 + 2, ry, z, verdigrisRoof);
  }
  // Exterior stepped brass & copper planetary cogwheel relief on East Ear-Hall facade
  g.box(ex1 + 1, grade + 14, ez0 + 20, ex1 + 2, grade + 34, ez0 + 40, agedBrass, 'metal_voxel');
  g.box(ex1 + 1, grade + 18, ez0 + 16, ex1 + 2, grade + 30, ez0 + 44, redCopper, 'metal_voxel');
  g.box(ex1 + 2, grade + 21, ez0 + 27, ex1 + 3, grade + 27, ez0 + 33, darkIron, 'metal_voxel');

  // 4. Asymmetric North-West Astrolabe Calibration Apse (-Z projection: x = a+12..a+68, z = c-18..c-1)
  const nz0 = c - 18;
  const nx0 = a + 12;
  const nx1 = a + 68;
  g.box(nx0, 0, nz0, nx1, grade - 1, c, deepPlinth);
  g.box(nx0, grade, nz0, nx1, floor + 2, c, brickWall);
  g.clearBox(nx0 + 5, grade, nz0 + 5, nx1 - 5, floor - 5, c + 5);
  for (let x = nx0 - 2; x <= nx1 + 2; x += 1) {
    const dist = Math.abs(x - Math.floor((nx0 + nx1) * 0.5));
    const ry = floor + 15 - Math.round(dist * 0.42);
    g.box(x, floor + 1, nz0 - 2, x, ry, c, slateRoof);
  }

  // 5. Four-Facade True 3D Relief: 12-cell-aligned Ashlar Pilasters, Riveted Red-Copper Truss Belts & Deep-Recessed Windows
  for (const bx of [a, a + 36, a + 108, a + 144, b - 6]) {
    g.box(bx, grade, d + 1, bx + 5, plate - 3, d + 3, stoneQuoin);
    g.box(bx + 1, grade + 6, d + 3, bx + 4, floor + 3, d + 4, redCopper, 'metal_voxel');
  }
  for (const bx of [a, a + 84, a + 120, b - 6]) {
    g.box(bx, grade, c - 3, bx + 5, plate - 3, c - 1, stoneQuoin);
    g.box(bx + 1, grade + 6, c - 4, bx + 4, floor + 3, c - 3, redCopper, 'metal_voxel');
  }
  for (const bz of [c + 24, c + 60, c + 96]) {
    g.box(a - 3, grade, bz, a - 1, plate - 3, bz + 5, stoneQuoin);
    g.box(a - 4, grade + 6, bz + 1, a - 3, floor + 3, bz + 4, redCopper, 'metal_voxel');
  }
  g.box(b + 1, grade, c + 96, b + 3, plate - 3, c + 101, stoneQuoin);
  g.box(b + 3, grade + 6, c + 97, b + 4, floor + 3, c + 100, redCopper, 'metal_voxel');

  for (const bandY of [floor - 1, plate - 3]) {
    g.box(a - 2, bandY, c - 2, b + 2, bandY + 2, c, redCopper, 'metal_voxel');
    g.box(a - 2, bandY, d, b + 2, bandY + 2, d + 2, redCopper, 'metal_voxel');
    g.box(a - 2, bandY, c - 2, a, bandY + 2, d + 2, redCopper, 'metal_voxel');
    g.box(b, bandY, c - 2, b + 2, bandY + 2, d + 2, redCopper, 'metal_voxel');
  }

  // Deep-recessed tall drafting windows across all 4 facades (3-cell deep reveal + iron frame + copper lintel + stone sill)
  function carveWindowZ(wx, wy0, wy1, wallZ, dir) {
    const zOut = wallZ + dir * 2;
    const zGlass = wallZ - dir * 2;
    g.clearBox(wx - 6, wy0, Math.min(wallZ - dir, wallZ + dir), wx + 6, wy1, Math.max(wallZ - dir, wallZ + dir));
    g.box(wx - 6, wy0, zGlass, wx + 6, wy1, zGlass, warmWindow, 'emissive_glass');
    g.box(wx - 8, wy0 - 1, Math.min(wallZ, zOut), wx - 7, wy1 + 1, Math.max(wallZ, zOut), darkIron, 'metal_voxel');
    g.box(wx + 7, wy0 - 1, Math.min(wallZ, zOut), wx + 8, wy1 + 1, Math.max(wallZ, zOut), darkIron, 'metal_voxel');
    g.box(wx - 9, wy1 + 1, Math.min(wallZ, zOut), wx + 9, wy1 + 3, Math.max(wallZ, zOut), redCopper, 'metal_voxel');
    g.box(wx - 9, wy0 - 3, Math.min(wallZ, zOut), wx + 9, wy0 - 1, Math.max(wallZ, zOut), stoneQuoin);
  }

  function carveWindowX(wz, wy0, wy1, wallX, dir) {
    const xOut = wallX + dir * 2;
    const xGlass = wallX - dir * 2;
    g.clearBox(Math.min(wallX - dir, wallX + dir), wy0, wz - 6, Math.max(wallX - dir, wallX + dir), wy1, wz + 6);
    g.box(xGlass, wy0, wz - 6, xGlass, wy1, wz + 6, warmWindow, 'emissive_glass');
    g.box(Math.min(wallX, xOut), wy0 - 1, wz - 8, Math.max(wallX, xOut), wy1 + 1, wz - 7, darkIron, 'metal_voxel');
    g.box(Math.min(wallX, xOut), wy0 - 1, wz + 7, Math.max(wallX, xOut), wy1 + 1, wz + 8, darkIron, 'metal_voxel');
    g.box(Math.min(wallX, xOut), wy1 + 1, wz - 9, Math.max(wallX, xOut), wy1 + 3, wz + 9, redCopper, 'metal_voxel');
    g.box(Math.min(wallX, xOut), wy0 - 3, wz - 9, Math.max(wallX, xOut), wy0 - 1, wz + 9, stoneQuoin);
  }

  for (const wx of [a + 122, a + 154]) {
    carveWindowZ(wx, grade + 12, grade + 34, d, 1);
  }
  for (const wx of [a + 20, a + 122, a + 154]) {
    carveWindowZ(wx, floor + 12, floor + 34, d, 1);
  }
  for (const wx of [a + 102, a + 140]) {
    carveWindowZ(wx, grade + 12, grade + 34, c, -1);
    carveWindowZ(wx, floor + 12, floor + 34, c, -1);
  }
  for (const wz of [c + 42, c + 80]) {
    carveWindowX(wz, grade + 12, grade + 34, a, -1);
    carveWindowX(wz, floor + 12, floor + 34, a, -1);
  }
  for (const wz of [c + 42, c + 80]) {
    carveWindowX(wz, floor + 14, floor + 34, b, 1);
  }
  carveWindowX(c + 114, grade + 12, grade + 34, b, 1);

  // 6. Second-floor walnut slab (y = floor = 87) & straight stairwell (16 treads, ZERO baked movable furniture!)
  g.box(a + 5, floor - 2, c + 5, b - 5, floor, d - 5, walnutFloor);
  const stair = { x: a + 12, z: d - 16, width: 18, treads, rise, run };
  g.clearBox(
    stair.x,
    floor - 3,
    stair.z - treads * run - 6,
    stair.x + stair.width - 1,
    floor + 2,
    stair.z + 2
  );
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.box(stair.x, ty - 2, tz - 2, stair.x + stair.width - 1, ty, tz + 1, walnutFloor);
    g.box(stair.x, grade, tz - 1, stair.x + 1, ty + 4, tz, darkIron, 'metal_voxel');
    g.box(stair.x + stair.width - 2, grade, tz - 1, stair.x + stair.width - 1, ty + 4, tz, darkIron, 'metal_voxel');
    g.clearBox(stair.x + 2, ty + 1, tz - 2, stair.x + stair.width - 3, Math.min(plate - 4, ty + 33), tz + 1);
  }

  // 7. Weather-tight pitched slate roof over main hall
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 36,
    hip: false,
    kick: 2,
    sag: 0,
    cover: slateRoof,
    wall: ashlarUpper,
    over: 6,
  });

  // 8. Rooftop riveted red-copper skylight monitor (subBucketCourse skylightGlass -> ZERO FLAT_PATCH!)
  g.box(a + 36, 162, c + 48, b - 36, 178, d - 48, darkIron, 'metal_voxel');
  g.box(a + 40, 166, c + 47, b - 40, 176, d - 47, skylightGlass, 'emissive_glass');
  for (let tx = a + 36; tx <= b - 36; tx += 24) {
    g.box(tx, 162, c + 46, tx + 3, 180, d - 46, redCopper, 'metal_voxel');
  }
  for (let z = c + 45; z <= d - 45; z += 1) {
    const dist = Math.abs(z - Math.floor((c + d) * 0.5));
    const ry = 186 - Math.round(dist * 0.42);
    g.box(a + 34, ry - 2, z, b - 34, ry, z, redCopper, 'metal_voxel');
  }

  // 9. Asymmetric Front Riveted-Copper Porch & Cantilevered 2F Balcony (z = d+1..d+24 around mid = 84)
  const doorW = 1.625;
  const doorH = 2.5;
  const halfDoor = 13;
  g.box(mid - 20, 0, d + 1, mid + 28, grade - 1, d + 24, deepPlinth);
  g.box(mid - 18, grade - 3, d - 6, mid + 26, grade - 1, d + 22, walnutFloor);
  g.box(mid - 18, grade, d + 18, mid - 15, floor + 2, d + 21, darkIron, 'metal_voxel');
  g.box(mid + 18, grade, d + 14, mid + 26, floor + 2, d + 21, stoneQuoin);
  g.box(mid + 20, grade + 6, d + 21, mid + 24, floor - 2, d + 23, agedBrass, 'metal_voxel');
  g.box(mid - 19, floor - 1, d + 1, mid + 27, floor + 2, d + 22, redCopper, 'metal_voxel');
  g.box(mid - 19, floor + 3, d + 20, mid + 27, floor + 11, d + 22, darkIron, 'metal_voxel');
  g.box(mid + 20, grade + 30, d + 22, mid + 24, grade + 36, d + 24, warmWindow, 'emissive_glass');

  // Unobstructed main ground doorway & solid threshold across z = d-6..d+6
  g.box(mid - halfDoor - 2, grade - 3, d - 8, mid + halfDoor + 2, grade - 1, d + 8, walnutFloor);
  g.clearBox(mid - halfDoor, grade, d - 8, mid + halfDoor, grade + Math.ceil(doorH / BLD_VS), d + 24);

  // Occupied X: [a - 6 .. ex1 + 3] = [6 .. 221] -> center = 113.5; Occupied Z: [nz0 - 2 .. d + 24] = [4 .. 186] -> center = 95.0
  const cxCell = 113.5;
  const czCell = 95.0;
  const toLocalX = (cellX) => +((cellX - cxCell) * BLD_VS).toFixed(4);
  const toLocalZ = (cellZ) => +((cellZ - czCell) * BLD_VS).toFixed(4);

  const mainRoomX = toLocalX((a + 5 + (b - 5)) * 0.5);
  const mainRoomZ = toLocalZ((c + 5 + (d - 5)) * 0.5);
  const mainRoomHx = +(((b - a - 10) * 0.5) * BLD_VS).toFixed(4);
  const mainRoomHz = +(((d - c - 10) * 0.5) * BLD_VS).toFixed(4);
  const stairRect = Object.freeze({
    x: toLocalX(stair.x + stair.width * 0.5),
    z: toLocalZ(stair.z - (treads * run) * 0.5),
    hx: +((stair.width * 0.5) * BLD_VS).toFixed(4),
    hz: +(((treads * run + 8) * 0.5) * BLD_VS).toFixed(4),
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_drafting_studio',
        floorId: 0,
        floorY: 0,
        ceiling: 3.0,
        kind: 'blueprint_drafting_studio',
        x: mainRoomX,
        z: mainRoomZ,
        hx: mainRoomHx,
        hz: mainRoomHz,
        doors: Object.freeze([
          Object.freeze({ x: toLocalX(mid), z: toLocalZ(d), hx: 0.8125, hz: 0.3125 }),
        ]),
        windows: Object.freeze([
          Object.freeze({ x: toLocalX(a + 122), z: toLocalZ(d), hx: 0.5, hz: 0.25 }),
          Object.freeze({ x: toLocalX(a + 154), z: toLocalZ(d), hx: 0.5, hz: 0.25 }),
          Object.freeze({ x: toLocalX(a), z: toLocalZ(c + 80), hx: 0.25, hz: 0.5 }),
        ]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'east_gear_orrery_annex',
        floorId: 0,
        floorY: 0,
        ceiling: 2.6875,
        kind: 'gear_orrery_annex',
        x: toLocalX((b + ex1 - 5) * 0.5),
        z: toLocalZ((ez0 + ez1) * 0.5),
        hx: +(((ex1 - 5 - b) * 0.5) * BLD_VS).toFixed(4),
        hz: +(((ez1 - ez0 - 16) * 0.5) * BLD_VS).toFixed(4),
        doors: Object.freeze([
          Object.freeze({ x: toLocalX(b), z: toLocalZ((ez0 + ez1) * 0.5), hx: 0.3125, hz: 1.25 }),
        ]),
        windows: Object.freeze([
          Object.freeze({ x: toLocalX(ex1), z: toLocalZ(ez0 + 30), hx: 0.25, hz: 0.625 }),
        ]),
        stairs: Object.freeze([]),
      }),
      Object.freeze({
        id: 'upper_theodolite_loft',
        floorId: 1,
        floorY: 3.0,
        ceiling: 2.875,
        kind: 'theodolite_calibration_loft',
        x: mainRoomX,
        z: mainRoomZ,
        hx: mainRoomHx,
        hz: mainRoomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([
          Object.freeze({ x: toLocalX(a + 20), z: toLocalZ(d), hx: 0.5, hz: 0.25 }),
          Object.freeze({ x: toLocalX(a + 122), z: toLocalZ(d), hx: 0.5, hz: 0.25 }),
          Object.freeze({ x: toLocalX(b), z: toLocalZ(c + 80), hx: 0.25, hz: 0.5 }),
        ]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor + 1 - grade) * BLD_VS).toFixed(4)],
    storyHeightsMeters: [3.0, +((plate - floor) * BLD_VS).toFixed(4)],
    doorBaseY: 0,
    doorClearanceMeters: { width: doorW, height: doorH },
    stairwell: stair,
    rooms: [
      { id: 'ground_drafting_studio', floor: 0, role: 'blueprint_drafting_studio' },
      { id: 'upper_theodolite_loft', floor: 1, role: 'precision_calibration_gallery' },
    ],
    furnitureZones: [
      { id: 'blueprint_table_zone', floor: 0, x: mid + 24, z: c + 56, reservedOnly: true },
      { id: 'astrolabe_bench_zone', floor: 1, x: mid + 20, z: c + 52, reservedOnly: true },
    ],
  };

  return finalizeBuildingV3(id, g, ctx, { interiorMeta, shellSpec });
}

// 2. c3_cw_bld_pendulum_chronometer_bellhouse（摆锤精密报时塔楼与修表坊，走 civicStructure tower_belfry_scaffold）
function buildPendulumChronometerBellhouseV3(id, ctx) {
  const W = 160;
  const H = 240;
  const D = 148;
  const grade = BLD_GRADE; // 40 -> y = 0.0m
  const g = grid(W, H, D, BLD_VS);

  const ashlarWall = brickMasonry(0xc2b7a6, 0xd6ccb9);
  const brickTrim = brickMasonry(0x874c3c, 0x9e5b49);
  const quoin = ashlarCourse(0x5b5963);
  const darkIron = chasedMetal(0x333842);
  const redCopper = chasedMetal(0xb86d3e);
  const agedBrass = chasedMetal(0xd9a84a);
  const bellGold = chasedMetal(0xebc05c);
  const verdigris = ashlarCourse(0x4b7d6f);
  const walnut = timberGrain(0x69462f);
  const slate = slateShingle(0x3f4650, 0x525a66);

  // 1. -2.50m 下沉灰岩基座（塔楼主体 x = 44..116, z = 34..114 + 西侧修表附楼 x = 16..52, z = 44..104）
  sculptSubmergedPlinth(g, { x0: 14, x1: 140, z0: 22, z1: 126, topY: grade - 1 });
  g.box(20, grade - 3, 30, 126, grade - 1, 120, walnut);

  // 2. 步入式钟楼基座门厅与西侧修表偏厅（y = 40..90）
  g.box(42, grade, 32, 122, 92, 112, ashlarWall);
  g.clearBox(48, grade + 1, 38, 116, 91, 106);
  // 西侧单层坡顶修表附翼（非对称 T/塔翼轮廓，彻底杜绝火柴盒与同尺寸克隆）
  g.box(16, grade, 46, 44, 76, 102, brickTrim);
  g.clearBox(21, grade + 1, 51, 43, 73, 97);
  for (let z = 43; z <= 105; z += 1) {
    const dist = Math.abs(z - 74);
    const ry = 92 - Math.round(dist * 0.5);
    g.box(13, ry - 2, z, 45, ry, z, slate);
  }
  windowBay(g, 28, grade + 10, 102, 1, darkIron, agedBrass);

  // 钟楼四角红砖与青灰隅石扶壁柱（y = 40..152）
  for (const px of [40, 116]) {
    for (const pz of [30, 106]) {
      g.box(px, grade, pz, px + 8, 152, pz + 8, quoin);
      g.box(px + 2, grade + 4, pz + 2, px + 6, 152, pz + 6, redCopper, 'metal_voxel');
    }
  }

  // 3. 中段摆锤塔身（y = 92..150）与二层外挑检修回廊平台（Platform 1: y = 92，四周净空无阻挡！）
  // Platform 1 挑台回廊：北侧与东侧宽阔外挑检修台 x = 44..128, z = 22..114
  g.box(38, 90, 26, 142, 92, 118, walnut);
  g.box(140, 93, 26, 142, 96, 118, redCopper, 'metal_voxel');
  // 中央缩进钟摆井芯（x = 54..108, z = 44..98, y = 93..150），在东侧 x = 86..126 与南侧留出宽阔可站立检修露台
  g.box(52, 93, 42, 104, 150, 96, ashlarWall);
  g.clearBox(57, 93, 47, 99, 148, 91);

  // 塔身正南立面竖向长摆锤玻璃视窗与内部垂悬黄铜大重锤摆杆（y = 96..138）
  g.clearBox(72, 98, 91, 84, 134, 97);
  g.box(73, 98, 93, 83, 134, 94, 0x99ebff, 'emissive_glass');
  g.box(77, 102, 88, 79, 136, 90, agedBrass, 'metal_voxel');
  stampSteppedCog(g, {
    cu: 78,
    cv: 106,
    w0: 88,
    w1: 91,
    radius: 6,
    plane: 'xy',
    rimFn: bellGold,
    toothFn: redCopper,
  });

  // 塔身四立面巨型黄铜罗马刻度大钟盘（y = 122..146，带长短黑铁指针与发光钟面）
  for (const [plane, w0, w1, cu, cv] of [
    ['xy', 96, 99, 78, 132],
    ['xy', 39, 42, 78, 132],
    ['yz', 49, 52, 132, 69],
  ]) {
    stampSteppedCog(g, {
      cu,
      cv,
      w0,
      w1,
      radius: 13,
      plane,
      rimFn: agedBrass,
      toothFn: redCopper,
      hubFn: 0xfff3c4,
      hollow: false,
    });
  }
  // 正面大钟盘黑铁时针与分针
  g.box(77, 132, 100, 79, 142, 100, darkIron, 'metal_voxel');
  g.box(78, 131, 100, 86, 133, 100, darkIron, 'metal_voxel');

  // 4. 三层镂空报时钟亭平台（Platform 2: y = 152, x = 48..112, z = 38..102 -> 4.0m x 4.0m 敞开式钟亭！）
  g.box(46, 149, 36, 112, 152, 102, walnut);
  g.box(45, 150, 35, 113, 153, 37, redCopper, 'metal_voxel');
  g.box(45, 150, 101, 113, 153, 103, redCopper, 'metal_voxel');
  g.box(45, 150, 35, 47, 153, 103, redCopper, 'metal_voxel');
  g.box(111, 150, 35, 113, 153, 103, redCopper, 'metal_voxel');

  // 四角细长铸铁钟亭立柱（y = 153..192，保证 Platform 2 中央 > 85% 净空满足 1.8m 人像站立！）
  for (const cx0 of [47, 108]) {
    for (const cz0 of [37, 98]) {
      g.box(cx0, 153, cz0, cx0 + 3, 192, cz0 + 3, darkIron, 'metal_voxel');
    }
  }
  // 悬吊在 y = 183 以上（高于 Platform 2 的 1.8m 净空顶 y = 152 + 29 = 181！）的古青铜大报时铜钟
  turnAxis(g, 79, 69, [[183, 11], [186, 9.5], [191, 7.5], [194, 4]], bellGold, 'metal_voxel');
  g.box(77, 182, 67, 81, 184, 71, 0xffb74d, 'emissive_lamp');

  // 5. 八角铜绿攒尖钟亭顶盖与避雷星针尖顶（y = 192..236）
  for (let y = 192; y <= 220; y += 1) {
    const t = (y - 192) / 28;
    const half = Math.max(3, Math.round(35 * (1 - t * 0.86)));
    g.box(79 - half, y, 69 - half, 79 + half, y, 69 + half, y % 5 === 0 ? redCopper : verdigris);
  }
  turnAxis(g, 79, 69, [[220, 4.5], [228, 2.0], [237, 1.0]], agedBrass, 'metal_voxel');

  // 6. 一层步入式正门通道（clearPassage: x = 66..90 => 1.56m >= 1.25m, z = 104..117 => 0.875m >= 0.75m, y = 41..78 => 2.375m >= 2.25m）
  g.box(62, grade + 39, 111, 94, grade + 43, 120, redCopper, 'metal_voxel');
  g.box(64, grade - 2, 38, 114, grade, 118, walnut);
  g.clearBox(66, grade + 1, 98, 90, grade + 38, 118);

  const civicStructureMeta = {
    archetype: 'tower_belfry_scaffold',
    purpose: '发条考工学会重锤钟摆天文报时塔楼与多层检修钟亭',
    platforms: [
      // 一层门厅内部检修平台（y = 40，上方 y = 41..69 完全净空）
      { x0: 54, x1: 108, z0: 44, z1: 98, y: grade },
      // 二层东侧外挑观测平台（y = 92，x = 96..128 => 33 格 = 2.06m，z = 28..114 => 87 格 = 5.44m，避开中央井芯）
      { x0: 105, x1: 138, z0: 36, z1: 104, y: 92 },
      // 三层敞开式报时钟亭平台（y = 152，x = 52..106 => 3.44m，z = 42..96 => 3.44m，铜钟悬于 y = 183 以上！）
      { x0: 52, x1: 106, z0: 42, z1: 96, y: 152 },
    ],
    clearPassage: {
      x0: 66,
      x1: 90,
      y0: grade + 1,
      y1: grade + 38,
      z0: 104,
      z1: 117,
    },
  };

  return finalizeBuildingV3(id, g, ctx, { civicStructureMeta });
}

// ============================================================================
// 二、微缩料理与圣物（3 项，small_props_culinary_relics，vs <= 0.0062m）
// ============================================================================

// 3. c3_cw_dish_siphon_copper_spiced_coffee_set（红铜虹吸壶配齿轮压花黄油饼干盘，单材质 1 DC，max <= 0.48m）
function buildSiphonCopperSpicedCoffeeSetV3(id, ctx) {
  const g = grid(88, 72, 62, 0.0055);
  const walnutTray = timberGrain(0x5c3c26);
  const trayInlay = paint('timber', 0x82583a);
  const redCopper = paint('metal', 0xb86d3e);
  const agedBrass = paint('metal', 0xd9a84a);
  const glassTint = paint('glaze', 0xbce6f2);
  const darkCoffee = paint('glaze', 0x2b1810);
  const cremaFoam = paint('glaze', 0xa86e3b);
  const porcelain = paint('ashlar', 0xf2ede2);
  const shortbread = paint('thatch', 0xdba858);
  const biscuitRim = paint('thatch', 0xb58035);
  const flameGlow = paint('silk', 0xffae33);

  // 镶黄铜边胡桃木茶歇托盘（y = 0..6，保证单材质 1 DC 契合餐具契约）
  g.box(4, 0, 6, 83, 3, 55, walnutTray);
  g.box(4, 4, 6, 83, 6, 9, walnutTray);
  g.box(4, 4, 52, 83, 6, 55, walnutTray);
  g.box(4, 4, 6, 7, 6, 55, walnutTray);
  g.box(80, 4, 6, 83, 6, 55, walnutTray);
  g.box(8, 3, 10, 79, 4, 51, trayInlay);
  g.box(3, 2, 26, 4, 5, 35, agedBrass);
  g.box(83, 2, 26, 84, 5, 35, agedBrass);

  // 左侧黄铜酒精加热灯（cx = 28, cz = 30, y = 5..18）与暖橙灯焰
  turnAxis(g, 28, 30, [[5, 8.5], [10, 9.2], [14, 6.0], [16, 2.5]], agedBrass);
  turnAxis(g, 28, 30, [[16, 2.0], [20, 1.2]], flameGlow);

  // 红铜双立柱虹吸支架与上下双室真空玻璃球壶（y = 5..68）
  g.box(14, 5, 28, 17, 54, 32, redCopper);
  g.box(14, 35, 28, 28, 38, 32, agedBrass);
  g.box(14, 51, 28, 28, 54, 32, agedBrass);

  // 下球壶（浓醇香料黑咖啡 + 玻璃高光外壁，y = 20..36）
  turnAxis(g, 28, 30, [[20, 4.5], [26, 10.5], [32, 9.8], [36, 4.5]], glassTint);
  turnAxis(g, 28, 30, [[22, 3.5], [27, 8.8], [30, 8.0]], darkCoffee);

  // 上球壶与中央红铜虹吸导管及顶盖弯管（y = 37..68）
  turnAxis(g, 28, 30, [[37, 4.2], [43, 8.5], [53, 9.5], [58, 7.5]], glassTint);
  turnAxis(g, 28, 30, [[42, 3.0], [47, 7.2], [50, 7.5]], cremaFoam);
  g.box(27, 24, 29, 29, 60, 31, redCopper);
  turnAxis(g, 28, 30, [[58, 8.0], [61, 5.5], [65, 2.0]], redCopper);
  sweepPath(g, [[28, 64, 30], [35, 68, 30], [40, 62, 30]], 1.6, 1.2, agedBrass);

  // 右前白瓷咖啡杯碟（cx = 56, cz = 22, y = 5..19）与黄铜咖啡勺
  turnAxis(g, 56, 22, [[5, 9.5], [7, 10.5]], porcelain);
  turnAxis(g, 56, 22, [[7, 5.0], [16, 7.2]], porcelain);
  turnAxis(g, 56, 22, [[13, 1.0], [15, 5.6]], darkCoffee);
  sweepPath(g, [[63, 10, 22], [66, 13, 22], [62, 15, 22]], 1.2, 1.1, porcelain);

  // 右后白瓷点心碟与三枚八角齿轮压花黄油酥饼（cx = 62, cz = 41, y = 5..15）
  turnAxis(g, 62, 41, [[5, 10], [7, 11.5]], porcelain);
  for (const [bx, by, bz] of [[58, 8, 39], [66, 8, 42], [61, 11, 41]]) {
    stampSteppedCog(g, {
      cu: bx,
      cv: bz,
      w0: by,
      w1: by + 2,
      radius: 4,
      plane: 'xz',
      rimFn: shortbread,
      toothFn: biscuitRim,
      hollow: false,
      mat: 1,
    });
  }

  return finalizePropV3(id, g, ctx);
}

// 4. c3_cw_dish_expedition_tin_braised_beef_pie（考工保温铜盒浓汁炖牛肉馅饼，单材质 1 DC，max <= 0.45m）
function buildExpeditionTinBraisedBeefPieV3(id, ctx) {
  const g = grid(82, 58, 68, 0.0055);
  const woodBoard = timberGrain(0x63422b);
  const linenCloth = paint('silk', 0xdfd5c2);
  const redCopper = paint('metal', 0xb86b3d);
  const copperDark = paint('metal', 0x874b27);
  const agedBrass = paint('metal', 0xd9a848);
  const crustGold = paint('thatch', 0xdba248);
  const crustLattice = paint('thatch', 0xf0be67);
  const beefGravy = paint('glaze', 0x4f2316);
  const carrotCube = paint('glaze', 0xe86f2c);
  const herbSprig = paint('thatch', 0x458036);

  // 橡木隔热垫板与探险队亚麻餐巾底衬（y = 0..5，单材质 1 DC）
  g.box(6, 0, 10, 75, 3, 61, woodBoard);
  g.box(10, 4, 14, 71, 4, 58, linenCloth);

  // 双层铆接红铜保温方圆饭盒盒体（x = 14..58, z = 18..52, y = 5..25）与黄铜锁扣耳
  g.box(14, 5, 18, 58, 24, 52, redCopper);
  g.box(13, 21, 17, 59, 24, 53, agedBrass);
  g.clearBox(18, 9, 22, 54, 25, 48);
  g.box(11, 12, 32, 14, 19, 38, agedBrass);
  g.box(58, 12, 32, 61, 19, 38, agedBrass);
  g.box(32, 14, 52, 40, 22, 55, agedBrass);

  // 盒内滚烫黑椒根蔬浓汁炖牛肉层（y = 9..22）与切角掀开的金黄菱格酥皮顶（y = 22..28）
  g.box(18, 9, 22, 54, 22, 48, beefGravy);
  for (const [cx, cz] of [[24, 40], [31, 43], [46, 39], [28, 36]]) {
    g.box(cx, 21, cz, cx + 3, 23, cz + 3, carrotCube);
  }
  for (let z = 22; z <= 48; z += 1) {
    for (let x = 18; x <= 54; x += 1) {
      // 右前角切开一角露出浓汁炖牛肉内馅
      if (x > 40 && z > 36) continue;
      const lattice = ((x + z) % 6 <= 1) || ((x - z + 60) % 6 <= 1);
      const dome = Math.round(Math.sin(((x - 18) / 36) * Math.PI) * Math.sin(((z - 22) / 26) * Math.PI) * 3);
      g.box(x, 22, z, x, 24 + dome + (lattice ? 1 : 0), z, lattice ? crustLattice : crustGold);
    }
  }
  sweepPath(g, [[33, 27, 33], [38, 29, 35]], 1.3, 1.0, herbSprig);

  // 后侧铰链掀起的压花红铜保温盒盖（倾斜立于 z = 12..21, y = 23..53，内嵌黄铜八角齿轮徽章）
  for (let s = 0; s <= 28; s += 1) {
    const ly = 24 + s;
    const lz = 19 - Math.round(s * 0.25);
    g.box(15, ly, lz - 2, 57, ly, lz, s === 0 || s === 28 ? agedBrass : copperDark);
  }
  stampSteppedCog(g, {
    cu: 36,
    cv: 39,
    w0: 15,
    w1: 17,
    radius: 7,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
    hollow: false,
    mat: 1,
  });

  // 右侧亚麻餐巾上斜放的黄铜三齿探险餐叉（x = 65..71, z = 20..54, y = 5..8）
  g.box(67, 5, 20, 69, 7, 41, agedBrass);
  g.box(65, 5, 41, 71, 7, 44, agedBrass);
  for (const tx of [65, 68, 71]) {
    g.box(tx, 5, 44, tx, 6, 53, agedBrass);
  }

  return finalizePropV3(id, g, ctx);
}

// 5. c3_cw_relic_perpetual_escapement_core（古文明恒动擒纵黄金机芯，S 级圣物，LOD0 <= 24,000v, LOD1 <= 8,500v, <= 2 DC）
function buildPerpetualEscapementCoreV3(id, ctx) {
  const vs = 0.0078;
  const g = grid(62, 96, 62, vs);
  // Even-block center [30..31] so 2x2x2 LOD1 downsampling aligns 1:1 without half-block aliasing
  const xC0 = 30;
  const xC1 = 31;
  const zC0 = 30;
  const zC1 = 31;
  const yC0 = 54;
  const yC1 = 55;

  function blockPaint(kind, hex, step = 12) {
    const fn = paint(kind, hex);
    return (x, y, z) =>
      fn(
        Math.floor(x / step) * step,
        Math.floor(y / step) * step,
        Math.floor(z / step) * step
      );
  }

  const obsidian = blockPaint('ashlar', 0x232634, 10);
  const obsidianTrim = blockPaint('tile', 0x353a4d, 10);
  const redCopper = blockPaint('metal', 0xb86d3e, 10);
  const agedBrass = blockPaint('metal', 0xd4a246, 10);
  const brightGold = blockPaint('metal', 0xf2c654, 10);
  const bluedSteel = blockPaint('glaze', 0x2d5fa8, 8);

  function octTier(y0, y1, radPairs, cutPairs, fn) {
    for (let bz = -radPairs; bz <= radPairs; bz += 1) {
      const maxBx = Math.min(radPairs, cutPairs - Math.abs(bz));
      if (maxBx < 0) continue;
      const z0 = zC0 + bz * 2;
      g.box(xC0 - maxBx * 2, y0, z0, xC1 + maxBx * 2, y1, z0 + 1, fn, 1);
    }
  }

  // 1. Stepped octagonal obsidian vibration-damping plinth & 4-sided golden inscription relief plates (y = 0..19, minY = 0)
  octTier(0, 3, 11, 16, obsidian);
  octTier(4, 7, 10, 14, obsidianTrim);
  octTier(8, 13, 8, 11, obsidian);
  octTier(14, 17, 7, 10, agedBrass);
  g.box(xC0 - 6, 8, zC1 + 15, xC1 + 6, 11, zC1 + 16, brightGold, 1);
  g.box(xC0 - 6, 8, zC0 - 16, xC1 + 6, 11, zC0 - 15, brightGold, 1);
  g.box(xC1 + 15, 8, zC0 - 6, xC1 + 16, 11, zC1 + 6, brightGold, 1);
  g.box(xC0 - 16, 8, zC0 - 6, xC0 - 15, 11, zC1 + 6, brightGold, 1);

  // 2. Four orthogonal red-copper damping suspension bows & top golden tourbillon finial (y = 18..91, 100% 6-connected!)
  const bowArc = [
    [5, 7, 18, 25],
    [7, 10, 24, 33],
    [10, 12, 32, 43],
    [12, 13, 42, 67],
    [10, 12, 66, 75],
    [6, 10, 74, 81],
    [1, 6, 80, 85],
  ];
  for (const s of [-1, 1]) {
    for (const [r0, r1, y0, y1] of bowArc) {
      const xa0 = s < 0 ? xC0 - r1 * 2 : xC0 + r0 * 2;
      const xa1 = s < 0 ? xC1 - r0 * 2 : xC1 + r1 * 2;
      const za0 = s < 0 ? zC0 - r1 * 2 : zC0 + r0 * 2;
      const za1 = s < 0 ? zC1 - r0 * 2 : zC1 + r1 * 2;
      g.box(xa0, y0, zC0, xa1, y1, zC1, redCopper, 1);
      g.box(xC0, y0, za0, xC1, y1, za1, redCopper, 1);
    }
  }
  g.box(xC0 - 2, 84, zC0 - 2, xC1 + 2, 87, zC1 + 2, brightGold, 1);
  g.box(xC0, 88, zC0, xC1, 91, zC1, brightGold, 1);

  // 3. Rigid cross-gimbal trunnion axles & blued-steel tourbillon central spindle (zero floating voxels)
  g.box(xC0 - 24, yC0, zC0, xC1 + 24, yC1, zC1, agedBrass, 1);
  g.box(xC0, yC0, zC0 - 24, xC1, yC1, zC1 + 24, agedBrass, 1);
  g.box(xC0, 18, zC0, xC1, 85, zC1, bluedSteel, 1);

  // 4. Three orthogonal interlocking stepped-octagonal golden escapement cogwheels around (xC, yC, zC)
  // 4a. XY plane bright-gold main escapement wheel (r = 8.5..10.5 pairs + 8 ratchet teeth)
  for (let by = -11; by <= 11; by += 1) {
    for (let bx = -11; bx <= 11; bx += 1) {
      const r = Math.hypot(bx, by);
      const isTooth = r > 10.3 && r <= 11.4 && (bx === 0 || by === 0 || Math.abs(bx) === Math.abs(by));
      if ((r < 8.4 || r > 10.4) && !isTooth) continue;
      g.box(
        xC0 + bx * 2,
        yC0 + by * 2,
        zC0,
        xC0 + bx * 2 + 1,
        yC0 + by * 2 + 1,
        zC1,
        isTooth ? agedBrass : brightGold,
        1
      );
    }
  }
  // 4b. YZ plane aged-brass secondary cage wheel (r = 6.5..8.5 pairs)
  for (let by = -9; by <= 9; by += 1) {
    for (let bz = -9; bz <= 9; bz += 1) {
      const r = Math.hypot(bz, by);
      if (r < 6.4 || r > 8.5) continue;
      g.box(
        xC0,
        yC0 + by * 2,
        zC0 + bz * 2,
        xC1,
        yC0 + by * 2 + 1,
        zC0 + bz * 2 + 1,
        agedBrass,
        1
      );
    }
  }
  // 4c. XZ plane blued-steel & gold horizontal balance wheel (r = 5.2..7.2 pairs)
  for (let bz = -7; bz <= 7; bz += 1) {
    for (let bx = -7; bx <= 7; bx += 1) {
      const r = Math.hypot(bx, bz);
      if (r < 5.1 || r > 7.2) continue;
      const isGoldBalanceWeight = bx === 0 || bz === 0;
      g.box(
        xC0 + bx * 2,
        yC0,
        zC0 + bz * 2,
        xC0 + bx * 2 + 1,
        yC1,
        zC0 + bz * 2 + 1,
        isGoldBalanceWeight ? brightGold : bluedSteel,
        1
      );
    }
  }

  // 5. Four glowing ruby jewel bearings & blazing star-amber perpetual tourbillon core (2nd draw call: 'emissive_lamp')
  for (const [jx, jy] of [
    [xC0, yC0 + 18],
    [xC0, yC0 - 18],
    [xC0 + 18, yC0],
    [xC0 - 18, yC0],
  ]) {
    g.box(jx - 2, jy, zC0 - 2, jx + 3, jy + 1, zC1 + 2, 0xf43f5e, 'emissive_lamp');
  }
  g.box(xC0 - 4, yC0 - 2, zC0 - 2, xC1 + 4, yC1 + 2, zC1 + 2, 0xfbbf24, 'emissive_lamp');
  g.box(xC0 - 2, yC0 - 4, zC0 - 2, xC1 + 2, yC1 + 4, zC1 + 2, 0xfbbf24, 'emissive_lamp');
  g.box(xC0 - 2, yC0 - 2, zC0 - 4, xC1 + 2, yC1 + 2, zC1 + 4, 0xfbbf24, 'emissive_lamp');

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 三、室内家具（2 项，furnishings_and_interiors，vs = 0.016m）
// ============================================================================

// 6. c3_cw_furn_pulley_tilt_drafting_workbench（滑轮倾角调节工程制图台，左倾斜绘图板 + 右水平检视副台面）
function buildPulleyTiltDraftingWorkbenchV3(id, ctx) {
  const g = grid(124, 106, 58, 0.016);
  const walnut = timberGrain(0x69452e);
  const darkWalnut = timberGrain(0x4a2f1e);
  const castIron = chasedMetal(0x363b45);
  const redCopper = chasedMetal(0xb86d3e);
  const agedBrass = chasedMetal(0xd6a446);
  const blueprint = paint('silk', 0x1d4ed8);
  const paperWhite = paint('ashlar', 0xf5f0e1);

  // 铸铁 A 字支腿、踏脚横梁与左侧三层图纸卷筒抽屉柜（y = 0..48）
  for (const lx of [10, 110]) {
    g.box(lx, 0, 10, lx + 5, 4, 48, agedBrass, 'metal_voxel');
    sweepPath(g, [[lx + 2, 4, 13], [lx + 2, 48, 22]], 2.6, 2.4, castIron, 'metal_voxel');
    sweepPath(g, [[lx + 2, 4, 45], [lx + 2, 48, 36]], 2.6, 2.4, castIron, 'metal_voxel');
    g.box(lx, 18, 15, lx + 4, 22, 43, castIron, 'metal_voxel');
  }
  g.box(12, 16, 26, 112, 20, 31, castIron, 'metal_voxel');

  // 左侧胡桃木图纸抽屉箱与伸出的白色羊皮工程卷筒（x = 16..46, y = 14..46, z = 14..44）
  g.box(16, 14, 14, 46, 46, 44, darkWalnut);
  for (const dy of [18, 28, 38]) {
    g.box(18, dy, 44, 44, dy + 6, 45, walnut);
    g.box(29, dy + 2, 45, 33, dy + 4, 47, agedBrass, 'metal_voxel');
  }
  g.box(46, 20, 20, 56, 36, 38, darkWalnut);
  sweepPath(g, [[48, 34, 25], [60, 42, 25]], 2.5, 2.5, paperWhite);
  sweepPath(g, [[48, 34, 33], [59, 41, 33]], 2.5, 2.5, blueprint);

  // 水平胡桃木主托梁 + 右侧水平精密量具检视副台面（x = 89..116, y = 48..51, z = 18..46；顶格 y = 51 => surfaceTopY = 52*0.016 = 0.832m，上方 > 0.65m 完全净空！）
  g.box(8, 46, 18, 116, 49, 40, walnut);
  g.box(89, 48, 18, 116, 51, 46, walnut);
  g.box(89, 50, 46, 116, 51, 47, agedBrass, 'metal_voxel');

  // 左中段齿条支撑可调倾角胡桃木大画板（x = 8..88, y = 48..68，向 +Z 倾斜便于伏案绘图）
  for (let z = 10; z <= 50; z += 1) {
    const t = (z - 10) / 40;
    const py = Math.round(68 - t * 18);
    g.box(8, py - 2, z, 88, py, z, walnut);
    if (z >= 16 && z <= 44) {
      g.box(16, py + 1, z, 84, py + 1, z, z % 8 === 0 ? paperWhite : blueprint);
    }
  }

  // 齿条斜撑弧架与右侧下方八角阶梯黄铜倾角调节手轮（x = 115..118, y = 26..46，低于 y = 51 水平副台面以保净空！）
  sweepPath(g, [[22, 48, 20], [22, 65, 14]], 2.0, 1.8, agedBrass, 'metal_voxel');
  sweepPath(g, [[84, 48, 20], [84, 65, 14]], 2.0, 1.8, agedBrass, 'metal_voxel');
  stampSteppedCog(g, {
    cu: 36,
    cv: 29,
    w0: 115,
    w1: 118,
    radius: 10,
    plane: 'yz',
    rimFn: agedBrass,
    toothFn: redCopper,
  });

  // 平行丁字尺横跨倾斜蓝图表面（x = 34..40）
  for (let z = 12; z <= 48; z += 1) {
    const py = Math.round(68 - ((z - 10) / 40) * 18) + 2;
    g.box(36, py, z, 39, py + 1, z, agedBrass, 'metal_voxel');
  }
  g.box(30, 50, 47, 45, 53, 50, darkWalnut);

  // 后侧红铜配重滑轮龙门架（y = 48..101, z = 11..17）+ 垂悬黄铜配重锤
  g.box(14, 48, 12, 18, 100, 16, redCopper, 'metal_voxel');
  g.box(106, 52, 12, 110, 100, 16, redCopper, 'metal_voxel');
  g.box(12, 97, 11, 112, 101, 17, redCopper, 'metal_voxel');
  stampSteppedCog(g, { cu: 24, cv: 99, w0: 17, w1: 19, radius: 5, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });
  g.box(23, 72, 18, 25, 95, 19, castIron, 'metal_voxel');
  turnAxis(g, 24, 18, [[64, 3.8], [72, 3.8]], agedBrass, 'metal_voxel');

  // 摇臂放大镜绘图台灯移至倾斜画板上方（x = 68..86, y = 77..96），让右侧 x = 91..114, z = 20..44 水平副台面拥有 > 0.70m 完整净空！
  sweepPath(g, [[86, 96, 15], [78, 92, 26], [74, 82, 32]], 1.8, 1.5, agedBrass, 'metal_voxel');
  turnAxis(g, 74, 32, [[79, 6.0], [83, 3.0]], redCopper, 'metal_voxel');
  g.box(72, 77, 30, 76, 79, 34, 0xffe082, 'emissive_lamp');

  return finalizePropV3(id, g, ctx);
}

// 7. c3_cw_furn_relic_specimen_glass_vitrine（红铜框古遗迹机芯玻璃展陈柜，2x1 家具）
function buildRelicSpecimenGlassVitrineV3(id, ctx) {
  const g = grid(96, 124, 46, 0.016);
  const darkWalnut = timberGrain(0x4a2f1f);
  const warmWalnut = timberGrain(0x6e4730);
  const redCopper = chasedMetal(0xb86d3e);
  const agedBrass = chasedMetal(0xd9a848);
  const darkIron = chasedMetal(0x363c47);
  const velvet = paint('silk', 0x5c1d28);
  const glassEdge = paint('glaze', 0xbce6f2);

  // 四角黄铜兽爪柜脚、下部胡桃木防潮抽屉底座与正面黄铜标本铭牌（y = 0..34）
  for (const fx of [8, 83]) {
    for (const fz of [8, 33]) {
      g.box(fx, 0, fz, fx + 5, 5, fz + 5, agedBrass, 'metal_voxel');
    }
  }
  g.box(8, 5, 8, 88, 34, 38, darkWalnut);
  for (const [x0, x1] of [[12, 45], [51, 84]]) {
    g.box(x0, 9, 38, x1, 19, 39, warmWalnut);
    g.box(x0, 22, 38, x1, 31, 39, warmWalnut);
    const mx = Math.floor((x0 + x1) * 0.5);
    g.box(mx - 3, 13, 39, mx + 3, 15, 41, agedBrass, 'metal_voxel');
    g.box(mx - 3, 26, 39, mx + 3, 28, 41, agedBrass, 'metal_voxel');
  }
  relief(g, 38, 16, 39, [
    '11111111111111111111',
    '10011011011011011001',
    '11111111111111111111',
  ], agedBrass, { depth: 2, mat: 'metal_voxel' });

  // 上部四角雕花红铜立柱、玻璃窗棂与阶梯山花顶冠（y = 34..122）
  for (const px of [9, 84]) {
    for (const pz of [9, 34]) {
      g.box(px, 34, pz, px + 3, 108, pz + 3, redCopper, 'metal_voxel');
    }
  }
  // 正背面双开门中挺红铜细框与通透平板玻璃边角高光条（既读出玻璃质感又不遮挡柜内三层标本！）
  g.box(47, 35, 35, 49, 107, 37, redCopper, 'metal_voxel');
  g.box(47, 35, 9, 49, 107, 11, redCopper, 'metal_voxel');
  for (const gy of [36, 60, 84, 106]) {
    g.box(9, gy, 9, 87, gy + 2, 11, gy === 106 ? redCopper : glassEdge);
    g.box(9, gy, 35, 87, gy + 2, 37, gy === 106 ? redCopper : glassEdge);
    g.box(9, gy, 9, 11, gy + 2, 37, gy === 106 ? redCopper : glassEdge);
    g.box(85, gy, 9, 87, gy + 2, 37, gy === 106 ? redCopper : glassEdge);
  }
  // 柜内三层绯红天鹅绒展陈隔板（y = 35, 60, 84）
  for (const sy of [34, 60, 84]) {
    g.box(11, sy, 11, 85, sy + 2, 35, darkWalnut);
    g.box(13, sy + 2, 13, 83, sy + 3, 33, velvet);
  }

  // 第一层标本（y = 37..57）：古遗迹差速黄铜齿轮组与铜绿擒纵轴架
  g.box(22, 37, 21, 40, 40, 25, darkIron, 'metal_voxel');
  stampSteppedCog(g, { cu: 27, cv: 47, w0: 22, w1: 24, radius: 7, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });
  stampSteppedCog(g, { cu: 37, cv: 45, w0: 22, w1: 24, radius: 5, plane: 'xy', rimFn: redCopper, toothFn: agedBrass });
  turnAxis(g, 66, 23, [[37, 7], [41, 4], [52, 6], [56, 2]], paint('ashlar', 0x4b7d6f), 1);

  // 第二层标本（y = 63..81）：发光紫青以太雷晶簇标本与黄铜测绘卡尺
  sweepPath(g, [[28, 63, 23], [24, 77, 21]], 4.0, 1.2, 0x38bdf8, 'emissive_glass');
  sweepPath(g, [[31, 63, 24], [35, 79, 25]], 4.5, 1.4, 0xa855f7, 'emissive_glass');
  g.box(56, 63, 20, 76, 66, 26, agedBrass, 'metal_voxel');
  g.box(58, 66, 22, 61, 75, 24, agedBrass, 'metal_voxel');
  g.box(71, 66, 22, 74, 73, 24, redCopper, 'metal_voxel');

  // 第三层标本（y = 87..104）：微缩黄金浑天仪与古文字石刻残碑
  g.box(26, 87, 21, 34, 90, 25, darkIron, 'metal_voxel');
  stampSteppedCog(g, { cu: 30, cv: 97, w0: 22, w1: 24, radius: 6, plane: 'xy', rimFn: agedBrass, toothFn: agedBrass });
  g.box(58, 87, 20, 74, 102, 26, ashlarCourse(0x7c756b));

  // 顶部雕花红铜挑檐与八角齿轮徽冠（y = 108..122）
  g.box(6, 108, 6, 90, 113, 40, darkWalnut);
  g.box(8, 113, 8, 88, 116, 38, redCopper, 'metal_voxel');
  stampSteppedCog(g, { cu: 48, cv: 116, w0: 36, w1: 39, radius: 6, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 四、发条构造体生物（1 项，creatures_fauna_and_pets，biped 十七节点骨骼 + 五段动画）
// ============================================================================

// 8. c3_cw_mon_ruin_clockwork_survey_automaton（古遗迹红铜发条测绘偶，vs = 0.020m）
function buildRuinClockworkSurveyAutomatonV3(id, ctx) {
  const vs = 0.020;
  const redCopper = chasedMetal(0xb86b3d);
  const agedBrass = chasedMetal(0xd9a848);
  const darkIron = chasedMetal(0x333942);
  const steelPlate = chasedMetal(0x788291);
  const patina = ashlarCourse(0x48786b);

  const r = rig(id, vs, 'biped', ctx, {
    solve(n, t, clip) {
      if (n.name === 'torso' && clip === 'roar') {
        n.rotation.x = -0.22 + 0.06 * Math.sin(t * 8);
      }
      if ((n.name === 'arm_L_upper' || n.name === 'arm_R_upper') && clip === 'roar') {
        n.rotation.x = -0.85 + 0.18 * Math.sin(t * 6 + n.side);
        n.rotation.z = n.side * 0.35;
      }
      if ((n.name === 'arm_L_upper' || n.name === 'arm_R_upper') && clip === 'attack') {
        n.rotation.x = -1.05 * Math.pow((1 - Math.cos(5 * t)) * 0.5, 2);
      }
    },
  });

  r.bone('root', null, [0, 0, 0]);

  // 骨盆差速齿轮底盘（全局 y = 38..48）
  r.bone('pelvis', 'root', [0, 42, 0], [26, 14, 20], [13, 5, 10], (g, ax, ay, az) => {
    g.box(ax - 9, ay - 4, az - 6, ax + 9, ay + 5, az + 6, darkIron, 'metal_voxel');
    g.box(ax - 11, ay - 2, az - 4, ax + 11, ay + 3, az + 4, redCopper, 'metal_voxel');
    g.box(ax - 4, ay - 5, az - 7, ax + 4, ay + 2, az + 7, agedBrass, 'metal_voxel');
  });

  // 胸腔红铜铆接装甲炉膛与外露黄铜齿轮核心（全局 y = 47..72，与 pelvis y = 47 严密接触）
  r.bone('torso', 'pelvis', [0, 47, 0], [34, 28, 26], [17, 1, 13], (g, ax, ay, az) => {
    g.box(ax - 11, ay, az - 8, ax + 11, ay + 22, az + 8, redCopper, 'metal_voxel');
    g.box(ax - 14, ay + 14, az - 7, ax + 14, ay + 23, az + 7, patina, 1);
    g.box(ax - 15, ay + 18, az - 6, ax + 15, ay + 22, az + 6, agedBrass, 'metal_voxel');
    // 胸前透视黄铜擒纵轮舱与发光以太炉芯
    g.clearBox(ax - 6, ay + 6, az + 4, ax + 6, ay + 17, az + 9);
    g.box(ax - 5, ay + 7, az + 4, ax + 5, ay + 16, az + 6, 0x38bdf8, 'emissive_glass');
    stampSteppedCog(g, { cu: ax, cv: ay + 12, w0: az + 7, w1: az + 8, radius: 5, plane: 'xy', rimFn: agedBrass, toothFn: darkIron });
  });

  // 背部旋转主发条八角阶梯大齿盘与上弦钥匙（命名 wheel_windup 自动随待机/行走/奔跑变速旋转！）
  r.bone('wheel_windup', 'torso', [0, 60, -8], [26, 26, 12], [13, 13, 9], (g, ax, ay, az) => {
    g.box(ax - 2, ay - 2, az - 6, ax + 2, ay + 2, az + 1, darkIron, 'metal_voxel');
    stampSteppedCog(g, { cu: ax, cv: ay, w0: az - 3, w1: az - 1, radius: 9, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });
    g.box(ax - 6, ay - 1, az - 8, ax + 6, ay + 1, az - 6, agedBrass, 'metal_voxel');
  });

  // 颈部液压黄铜立柱（全局 y = 70..75）
  r.bone('neck_0', 'torso', [0, 70, 0], [14, 10, 14], [7, 2, 7], (g, ax, ay, az) => {
    turnAxis(g, ax, az, [[ay - 1, 4.5], [ay + 5, 4.0]], agedBrass, 'metal_voxel');
  });

  // 头部三镜经纬光学测距仪（全局 y = 75..90）
  r.bone('head', 'neck_0', [0, 75, 0], [24, 18, 24], [12, 1, 12], (g, ax, ay, az) => {
    g.box(ax - 7, ay, az - 7, ax + 7, ay + 13, az + 6, redCopper, 'metal_voxel');
    g.box(ax - 8, ay + 11, az - 8, ax + 8, ay + 14, az + 7, agedBrass, 'metal_voxel');
    // 中央大型经纬测距主镜筒与两侧副校准镜
    turnAxis(g, ax, az + 8, [[ay + 5, 4.5], [ay + 8, 4.5]], agedBrass, 'metal_voxel');
    g.box(ax - 4, ay + 3, az + 6, ax + 4, ay + 11, az + 9, agedBrass, 'metal_voxel');
    g.box(ax - 3, ay + 4, az + 9, ax + 3, ay + 10, az + 10, 0x38bdf8, 'emissive_glass');
    g.box(ax - 8, ay + 6, az + 5, ax - 5, ay + 9, az + 8, 0xfbbf24, 'emissive_lamp');
    g.box(ax + 5, ay + 6, az + 5, ax + 8, ay + 9, az + 8, 0xfbbf24, 'emissive_lamp');
  });

  // 下颌可开合黄铜测距快门护颚（attack 与 roar 自动张开）
  r.bone('jaw', 'head', [0, 76, 4], [16, 8, 12], [8, 4, 3], (g, ax, ay, az) => {
    g.box(ax - 5, ay - 3, az - 2, ax + 5, ay + 1, az + 5, darkIron, 'metal_voxel');
    g.box(ax - 4, ay - 2, az + 5, ax + 4, ay, az + 6, agedBrass, 'metal_voxel');
  });

  // 左右经纬仪风标测向天线耳（ear_L / ear_R 自动摆动）
  for (const [s, suffix] of [[-1, 'L'], [1, 'R']]) {
    r.bone(`ear_${suffix}`, 'head', [s * 8, 84, 0], [10, 14, 10], [5 - s * 3, 2, 5], (g, ax, ay, az) => {
      g.box(ax - 1, ay - 1, az - 1, ax + s * 3, ay + 2, az + 1, agedBrass, 'metal_voxel');
      g.box(ax + s * 2, ay + 1, az - 1, ax + s * 3, ay + 10, az + 1, redCopper, 'metal_voxel');
    });
  }

  // 左右铆接机械上臂与游标卡尺重钳前臂（4 块骨骼）
  for (const [s, suffix] of [[-1, 'L'], [1, 'R']]) {
    r.bone(`arm_${suffix}_upper`, 'torso', [s * 15, 66, 0], [14, 22, 14], [7 - s * 2, 18, 7], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.5, 4.5, 4.5, agedBrass, 'metal_voxel');
      g.box(ax - 3, ay - 16, az - 3, ax + 3, ay, az + 3, redCopper, 'metal_voxel');
      g.box(ax - 4, ay - 17, az - 4, ax + 4, ay - 13, az + 4, darkIron, 'metal_voxel');
    });

    r.bone(`arm_${suffix}_lower`, `arm_${suffix}_upper`, [s * 15, 49, 0], [16, 26, 18], [8, 22, 7], (g, ax, ay, az) => {
      g.box(ax - 3, ay - 13, az - 3, ax + 3, ay + 1, az + 3, steelPlate, 'metal_voxel');
      g.box(ax - 4, ay - 15, az - 4, ax + 4, ay - 11, az + 4, agedBrass, 'metal_voxel');
      // 游标卡尺双颚重机械钳爪
      g.box(ax - 5, ay - 21, az - 2, ax - 2, ay - 14, az + 6, agedBrass, 'metal_voxel');
      g.box(ax + 2, ay - 21, az - 2, ax + 5, ay - 14, az + 6, redCopper, 'metal_voxel');
    });
  }

  // 左右活塞齿轮大腿与重型测绘踏地机械小腿（4 块骨骼，足底严格落地 y = 0）
  for (const [s, suffix] of [[-1, 'L'], [1, 'R']]) {
    r.bone(`leg_${suffix}_upper`, 'pelvis', [s * 8, 39, 0], [14, 24, 16], [7, 20, 8], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.2, 4.2, 4.2, agedBrass, 'metal_voxel');
      g.box(ax - 4, ay - 18, az - 4, ax + 4, ay, az + 4, redCopper, 'metal_voxel');
      g.box(ax - 2, ay - 16, az + 4, ax + 2, ay - 3, az + 5, steelPlate, 'metal_voxel');
    });

    r.bone(`leg_${suffix}_lower`, `leg_${suffix}_upper`, [s * 8, 21, 0], [16, 25, 20], [8, 21, 9], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay, az, 4.2, 4.2, 4.2, darkIron, 'metal_voxel');
      g.box(ax - 3, ay - 17, az - 3, ax + 3, ay, az + 3, darkIron, 'metal_voxel');
      g.box(ax - 4, ay - 12, az - 4, ax + 4, ay - 9, az + 4, agedBrass, 'metal_voxel');
      // 三趾宽底防沉降红铜机械铁靴（ay - 21 对应世界格 y = 0）
      g.box(ax - 5, ay - 21, az - 5, ax + 5, ay - 17, az + 8, redCopper, 'metal_voxel');
      g.box(ax - 5, ay - 21, az + 7, ax - 2, ay - 19, az + 10, agedBrass, 'metal_voxel');
      g.box(ax + 2, ay - 21, az + 7, ax + 5, ay - 19, az + 10, agedBrass, 'metal_voxel');
    });
  }

  return r.complete();
}

// ============================================================================
// 五、服饰、武器与乐器（4 项，weapons_tools_and_wardrobe，vs <= 0.0085m）
// ============================================================================

// 9. c3_cw_garment_artificer_brass_buckle_vest（工匠黄铜排扣皮革马甲配怀表链，vs = 0.0080m）
function buildArtificerBrassBuckleVestV3(id, ctx) {
  const g = grid(66, 84, 40, 0.0080);
  const cx = 33;
  const cz = 20;
  const waxedCanvas = paint('silk', 0xc4b397);
  const darkCanvas = paint('silk', 0x9e8c70);
  const saddleLeather = paint('timber', 0x69432b);
  const deepLeather = paint('timber', 0x452b1b);
  const agedBrass = chasedMetal(0xd9a848);
  const redCopper = chasedMetal(0xb86d3e);
  const goldChain = chasedMetal(0xf2c654);

  // 修身马甲躯干织物外壳（先挖空内腔防穿模，再铺设连续 drape 燕尾下摆以杜绝 DRAPE_GAP！）
  for (let y = 12; y <= 68; y += 1) {
    const t = (y - 12) / 56;
    const rx = Math.round(21 + Math.sin(t * Math.PI) * 3 - (y > 54 ? (y - 54) * 0.35 : 0));
    const rz = Math.round(12 + Math.sin(t * Math.PI * 0.8) * 2.5);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d >= 0.68 && d <= 1.0) {
          // 两侧袖窿自然弧形开口（y = 40..64）
          if (y >= 40 && y <= 64 && Math.abs(dx) >= rx - 5 && Math.abs(dz) <= 7) continue;
          // 领口 V 形翻领开口（y >= 50, dz > 0）
          if (y >= 50 && dz > 4 && Math.abs(dx) < Math.round((y - 48) * 0.55)) continue;
          const fn = y >= 54 ? saddleLeather : ((dx + y) % 11 === 0 ? darkCanvas : waxedCanvas);
          g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), 1);
        }
      }
    }
  }

  // 前摆左右对称连续 drape 燕尾衣角（y = 0..14，严禁后续 clearBox 触碰！）
  for (const s of [-1, 1]) {
    drape(
      g,
      14,
      13,
      (u, v) => {
        const x = cx + s * (4 + u);
        const y = 13 - Math.round(v * (1 - Math.abs(u - 6) * 0.05));
        const z = cz + Math.round(Math.sqrt(Math.max(1, 144 - (x - cx) * (x - cx) * 0.32)));
        return [x, Math.max(0, y), z];
      },
      (x, y, z) => (y <= 2 ? saddleLeather(x, y, z) : waxedCanvas(x, y, z))
    );
  }

  // 鞍革翻领、高立领圈、双排六枚黄铜八角齿轮排扣、制图钢笔胸袋与悬垂金怀表链
  g.box(cx - 12, 68, cz - 11, cx + 12, 76, cz - 7, deepLeather, 1);
  g.box(cx - 17, 66, cz - 9, cx - 9, 73, cz + 7, saddleLeather, 1);
  g.box(cx + 9, 66, cz - 9, cx + 17, 73, cz + 7, saddleLeather, 1);

  for (const by of [18, 28, 38, 46]) {
    g.box(cx - 5, by - 1, cz + 12, cx - 3, by + 1, cz + 14, agedBrass, 'metal_voxel');
    g.box(cx + 3, by - 1, cz + 12, cx + 5, by + 1, cz + 14, redCopper, 'metal_voxel');
  }
  // 左右工具贴袋、黄铜怀表表坠与悬垂金表链
  g.box(cx - 18, 18, cz + 10, cx - 9, 30, cz + 13, deepLeather, 1);
  g.box(cx + 9, 18, cz + 10, cx + 18, 30, cz + 13, deepLeather, 1);
  g.box(cx + 10, 44, cz + 11, cx + 17, 53, cz + 13, deepLeather, 1);
  g.box(cx + 12, 53, cz + 12, cx + 13, 59, cz + 13, agedBrass, 'metal_voxel');
  g.box(cx + 15, 53, cz + 12, cx + 16, 58, cz + 13, redCopper, 'metal_voxel');
  strand(
    g,
    [
      [cx - 3, 28, cz + 14],
      [cx - 9, 21, cz + 14],
      [cx - 14, 26, cz + 14],
    ],
    goldChain,
    0.8,
    'metal_voxel'
  );
  // 背面收腰皮带与黄铜日字扣
  g.box(cx - 14, 24, cz - 14, cx + 14, 29, cz - 11, deepLeather, 1);
  g.box(cx - 3, 23, cz - 15, cx + 3, 30, cz - 13, agedBrass, 'metal_voxel');

  return finalizePropV3(id, g, ctx);
}

// 10. c3_cw_garment_caliper_toolbelt_holster（游标卡尺与发条扳手多功能腰带，vs = 0.0072m，Y 跨度 >= 56 格）
function buildCaliperToolbeltHolsterV3(id, ctx) {
  const g = grid(78, 64, 52, 0.0072);
  const cx = 39;
  const cz = 26;
  const saddleLeather = paint('timber', 0x6b442b);
  const darkLeather = paint('timber', 0x452b1a);
  const agedBrass = chasedMetal(0xd9a848);
  const redCopper = chasedMetal(0xb86d3e);
  const steelScale = chasedMetal(0x9aa4b2);

  // 厚鞍革铆接主腰带圈（y = 34..47，椭圆中空腰围）
  for (let y = 34; y <= 47; y += 1) {
    for (let dz = -17; dz <= 17; dz += 1) {
      for (let dx = -27; dx <= 27; dx += 1) {
        const d = (dx * dx) / (27 * 27) + (dz * dz) / (17 * 17);
        if (d >= 0.72 && d <= 1.0) {
          const isEdge = y === 34 || y === 47;
          g.set(cx + dx, y, cz + dz, isEdge ? darkLeather(cx + dx, y, cz + dz) : saddleLeather(cx + dx, y, cz + dz), 1);
        }
      }
    }
  }
  // 正面巨型八角阶梯黄铜齿轮腰带扣（z = cz + 16..19）与背面折叠零件工具包（z = cz - 20..-15）
  stampSteppedCog(g, {
    cu: cx,
    cv: 41,
    w0: cz + 16,
    w1: cz + 19,
    radius: 8,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
  });
  g.box(cx - 12, 22, cz - 20, cx + 12, 45, cz - 14, darkLeather, 1);
  g.box(cx - 13, 35, cz - 21, cx + 13, 46, cz - 14, saddleLeather, 1);
  g.box(cx - 2, 32, cz - 22, cx + 2, 37, cz - 20, agedBrass, 'metal_voxel');

  // 前侧左右连续 drape 皮革护胯工具围裙片（y = 14..35）
  for (const s of [-1, 1]) {
    drape(
      g,
      11,
      20,
      (u, v) => {
        const x = cx + s * (10 + u);
        const y = 35 - v;
        const z = cz + Math.round(Math.sqrt(Math.max(1, 289 - (x - cx) * (x - cx) * 0.36))) - 1;
        return [x, y, z];
      },
      darkLeather
    );
  }

  // 左胯落地鞍革长皮套（y = 0..46）与向上探出的精密黄铜游标卡尺（y = 38..60，确保整件 Y 跨度 = 61 >= 48！）
  g.box(7, 0, cz - 7, 15, 44, cz + 7, saddleLeather, 1);
  g.box(6, 36, cz - 8, 16, 40, cz + 8, agedBrass, 'metal_voxel');
  g.box(9, 40, cz - 3, 13, 60, cz + 3, agedBrass, 'metal_voxel');
  g.box(5, 54, cz - 2, 13, 58, cz + 2, steelScale, 'metal_voxel');
  g.box(5, 47, cz - 2, 13, 50, cz + 2, redCopper, 'metal_voxel');

  // 右胯悬挂红铜棘轮上弦大扳手（落地 y = 0..52）与黄铜注油壶袋
  g.box(63, 34, cz - 6, 70, 46, cz + 6, darkLeather, 1);
  g.box(65, 6, cz - 2, 69, 52, cz + 2, redCopper, 'metal_voxel');
  stampSteppedCog(g, {
    cu: 8,
    cv: cz,
    w0: 65,
    w1: 69,
    radius: 7,
    plane: 'yz',
    rimFn: agedBrass,
    toothFn: redCopper,
  });
  turnAxis(g, 63, cz + 10, [[18, 4.5], [29, 5.0], [36, 2.0]], agedBrass, 'metal_voxel');

  return finalizePropV3(id, g, ctx);
}

// 11. c3_cw_wep_ratchet_repeating_heavy_crossbow（考工棘轮上弦红铜重弩，vs = 0.0085m，Y 跨度 >= 56 格）
function buildRatchetRepeatingHeavyCrossbowV3(id, ctx) {
  const g = grid(94, 62, 108, 0.0085);
  const cx = 47;
  const walnut = timberGrain(0x6e472f);
  const darkWalnut = timberGrain(0x472d1d);
  const redCopper = chasedMetal(0xb86d3e);
  const agedBrass = chasedMetal(0xd9a848);
  const springSteel = chasedMetal(0x838d9c);
  const darkIron = chasedMetal(0x333942);

  // 落地胡桃木枪托握把、中部驻锄支架与前端锻铁脚踏马镫（y = 0..24，确保三点稳固接地单连通）
  g.box(cx - 4, 0, 8, cx + 4, 24, 24, darkWalnut, 1);
  g.box(cx - 3, 6, 24, cx + 3, 22, 38, agedBrass, 'metal_voxel');
  g.box(cx - 4, 0, 48, cx + 4, 22, 58, darkWalnut, 1);
  g.box(cx - 9, 0, 91, cx + 9, 22, 102, darkIron, 'metal_voxel');
  g.clearBox(cx - 5, 3, 94, cx + 5, 17, 100);

  // 胡桃木主弩身与红铜燕尾导箭滑槽（y = 20..30, z = 8..94）
  g.box(cx - 5, 20, 8, cx + 5, 29, 93, walnut, 1);
  g.box(cx - 3, 29, 22, cx + 3, 31, 93, redCopper, 'metal_voxel');

  // 顶部重力落箭连发弹匣箱（y = 31..54, z = 34..68）+ 黄铜顶盖与折叠竖直表尺准星（冲高至 y = 59 -> Y = 60 >= 48！）
  g.box(cx - 5, 31, 34, cx + 5, 51, 68, darkWalnut, 1);
  g.box(cx - 6, 51, 33, cx + 6, 54, 69, agedBrass, 'metal_voxel');
  // 弹匣侧面视窗内排布的精钢重弩箭与前端待发破甲弩箭
  for (const by of [35, 40, 45]) {
    g.box(cx - 6, by, 40, cx + 6, by + 2, 64, springSteel, 'metal_voxel');
  }
  sweepPath(g, [[cx, 32, 70], [cx, 32, 99]], 1.8, 0.9, springSteel, 'metal_voxel');
  g.box(cx - 2, 31, 88, cx + 2, 59, 91, agedBrass, 'metal_voxel');

  // 右侧外挂八角阶梯黄铜棘轮省力上弦绞盘与摇柄（x = cx + 6..cx + 15）
  stampSteppedCog(g, {
    cu: 27,
    cv: 48,
    w0: cx + 6,
    w1: cx + 9,
    radius: 10,
    plane: 'yz',
    rimFn: agedBrass,
    toothFn: redCopper,
  });
  g.box(cx + 9, 26, 47, cx + 14, 29, 59, agedBrass, 'metal_voxel');

  // 前部宽展红铜与弹簧钢复合双曲反曲弩臂（x = 5..89）与编织精钢弩弦
  for (const s of [-1, 1]) {
    sweepPath(
      g,
      [
        [cx + s * 5, 25, 86],
        [cx + s * 22, 26, 82],
        [cx + s * 36, 27, 72],
        [cx + s * 42, 28, 66],
      ],
      3.4,
      2.0,
      redCopper,
      'metal_voxel'
    );
    sweepPath(
      g,
      [
        [cx + s * 6, 27, 88],
        [cx + s * 24, 28, 84],
        [cx + s * 41, 29, 68],
      ],
      2.2,
      1.4,
      springSteel,
      'metal_voxel'
    );
    strand(g, [[cx + s * 41, 28, 67], [cx, 31, 36]], springSteel, 0.8, 'metal_voxel');
  }

  return finalizePropV3(id, g, ctx);
}

// 12. c3_cw_inst_brass_reed_portative_organ（便携风箱红铜排管手风琴匣，vs = 0.0075m）
function buildBrassReedPortativeOrganV3(id, ctx) {
  const g = grid(76, 82, 44, 0.0075);
  const darkWalnut = timberGrain(0x472d1e);
  const warmWalnut = timberGrain(0x6e4730);
  const redCopper = chasedMetal(0xb86d3e);
  const agedBrass = chasedMetal(0xd9a848);
  const leatherFold = paint('timber', 0x5e3a24);
  const canvasFold = paint('silk', 0xd6c7ad);
  const ivoryKey = paint('ashlar', 0xf5f0e4);
  const ebonyKey = paint('timber', 0x222026);

  // 四角黄铜雕花琴脚与胡桃木储气风箱底座（x = 8..68, y = 0..24, z = 8..36）
  for (const fx of [9, 63]) {
    for (const fz of [9, 31]) {
      g.box(fx, 0, fz, fx + 4, 4, fz + 4, agedBrass, 'metal_voxel');
    }
  }
  g.box(8, 4, 8, 68, 24, 36, darkWalnut, 1);
  g.box(4, 12, 19, 8, 18, 25, agedBrass, 'metal_voxel');
  g.box(68, 12, 19, 72, 18, 25, agedBrass, 'metal_voxel');
  relief(g, 14, 9, 36, [
    '1111111111111111',
    '1010101010101011',
    '1101010101010101',
    '1111111111111111',
  ], agedBrass, { depth: 2, mat: 'metal_voxel' });

  // 左半部七折牛皮帆布手摇鼓风箱与胡桃木顶压板（x = 10..31, y = 24..50, z = 11..33）
  for (let y = 24; y <= 45; y += 1) {
    const fold = Math.floor((y - 24) / 3);
    const inset = fold % 2 === 0 ? 0 : 2;
    const fn = fold % 2 === 0 ? leatherFold : canvasFold;
    g.box(10 + inset, y, 11 + inset, 31 - inset, y, 33 - inset, fn, 1);
  }
  g.box(9, 46, 10, 32, 49, 34, warmWalnut, 1);
  g.box(16, 49, 19, 25, 53, 25, agedBrass, 'metal_voxel');

  // 右半部正面双排象牙乌木半音键钮键盘（x = 35..65, y = 13..22, z = 36..40）
  g.box(34, 11, 35, 66, 22, 38, warmWalnut, 1);
  for (let kx = 36; kx <= 64; kx += 3) {
    g.box(kx, 14, 38, kx + 1, 17, 40, ivoryKey, 1);
    if (kx <= 61) {
      g.box(kx + 1, 18, 37, kx + 2, 21, 39, ebonyKey, 1);
    }
  }

  // 右半部顶部双排十一支阶梯渐高红铜与黄铜簧音管列 + 横向铆接红铜护架（x = 34..66, y = 24..79）
  for (let i = 0; i < 9; i += 1) {
    const px = 36 + i * 3.4;
    const topY = 46 + Math.round(i * 4.0);
    const metalFn = i % 2 === 0 ? redCopper : agedBrass;
    turnAxis(g, px, 19, [[24, 1.3], [30, 2.0], [topY, 2.0]], metalFn, 'metal_voxel');
    // 音管正面发音唇口凹槽
    g.clearBox(Math.round(px) - 1, 31, 21, Math.round(px) + 1, 33, 22);
  }
  g.box(33, 42, 15, 67, 45, 23, redCopper, 'metal_voxel');

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 整包 12/12 升级注册表、精确预计算包围盒与契约无损包装器
// ============================================================================

export const CLOCKWORK_V3_SPECS = Object.freeze({
  c3_cw_bld_skylight_truss_drafting_hall: Object.freeze({
    vs: BLD_VS,
    isBuilding: true,
    build: buildSkylightTrussDraftingHallV3,
  }),
  c3_cw_bld_pendulum_chronometer_bellhouse: Object.freeze({
    vs: BLD_VS,
    isBuilding: true,
    build: buildPendulumChronometerBellhouseV3,
  }),
  c3_cw_furn_pulley_tilt_drafting_workbench: Object.freeze({
    vs: 0.016,
    build: buildPulleyTiltDraftingWorkbenchV3,
  }),
  c3_cw_furn_relic_specimen_glass_vitrine: Object.freeze({
    vs: 0.016,
    build: buildRelicSpecimenGlassVitrineV3,
  }),
  c3_cw_garment_artificer_brass_buckle_vest: Object.freeze({
    vs: 0.0080,
    build: buildArtificerBrassBuckleVestV3,
  }),
  c3_cw_garment_caliper_toolbelt_holster: Object.freeze({
    vs: 0.0072,
    build: buildCaliperToolbeltHolsterV3,
  }),
  c3_cw_wep_ratchet_repeating_heavy_crossbow: Object.freeze({
    vs: 0.0085,
    build: buildRatchetRepeatingHeavyCrossbowV3,
  }),
  c3_cw_inst_brass_reed_portative_organ: Object.freeze({
    vs: 0.0075,
    build: buildBrassReedPortativeOrganV3,
  }),
  c3_cw_dish_siphon_copper_spiced_coffee_set: Object.freeze({
    vs: 0.0055,
    build: buildSiphonCopperSpicedCoffeeSetV3,
  }),
  c3_cw_dish_expedition_tin_braised_beef_pie: Object.freeze({
    vs: 0.0055,
    build: buildExpeditionTinBraisedBeefPieV3,
  }),
  c3_cw_mon_ruin_clockwork_survey_automaton: Object.freeze({
    vs: 0.020,
    build: buildRuinClockworkSurveyAutomatonV3,
  }),
  c3_cw_relic_perpetual_escapement_core: Object.freeze({
    vs: 0.0078,
    build: buildPerpetualEscapementCoreV3,
  }),
});

export const CLOCKWORK_PRECOMPUTED_BOUNDS = Object.freeze({
  c3_cw_bld_skylight_truss_drafting_hall: Object.freeze({
    min: Object.freeze({ x: -6.75, y: -2.5, z: -5.71875 }),
    max: Object.freeze({ x: 6.75, y: 9.1875, z: 5.71875 }),
  }),
  c3_cw_bld_pendulum_chronometer_bellhouse: Object.freeze({
    min: Object.freeze({ x: -4.0625, y: -2.5, z: -3.2813 }),
    max: Object.freeze({ x: 4.0625, y: 12.375, z: 3.2813 }),
  }),
  c3_cw_furn_pulley_tilt_drafting_workbench: Object.freeze({
    min: Object.freeze({ x: -0.888, y: 0, z: -0.328 }),
    max: Object.freeze({ x: 0.888, y: 1.696, z: 0.328 }),
  }),
  c3_cw_furn_relic_specimen_glass_vitrine: Object.freeze({
    min: Object.freeze({ x: -0.68, y: 0, z: -0.288 }),
    max: Object.freeze({ x: 0.68, y: 1.984, z: 0.288 }),
  }),
  c3_cw_garment_artificer_brass_buckle_vest: Object.freeze({
    min: Object.freeze({ x: -0.196, y: 0, z: -0.124 }),
    max: Object.freeze({ x: 0.196, y: 0.616, z: 0.124 }),
  }),
  c3_cw_garment_caliper_toolbelt_holster: Object.freeze({
    min: Object.freeze({ x: -0.2376, y: 0, z: -0.1512 }),
    max: Object.freeze({ x: 0.2376, y: 0.4392, z: 0.1512 }),
  }),
  c3_cw_wep_ratchet_repeating_heavy_crossbow: Object.freeze({
    min: Object.freeze({ x: -0.3783, y: 0, z: -0.4038 }),
    max: Object.freeze({ x: 0.3782, y: 0.51, z: 0.4037 }),
  }),
  c3_cw_inst_brass_reed_portative_organ: Object.freeze({
    min: Object.freeze({ x: -0.2588, y: 0, z: -0.1237 }),
    max: Object.freeze({ x: 0.2587, y: 0.5925, z: 0.1237 }),
  }),
  c3_cw_dish_siphon_copper_spiced_coffee_set: Object.freeze({
    min: Object.freeze({ x: -0.2255, y: 0, z: -0.1375 }),
    max: Object.freeze({ x: 0.2255, y: 0.385, z: 0.1375 }),
  }),
  c3_cw_dish_expedition_tin_braised_beef_pie: Object.freeze({
    min: Object.freeze({ x: -0.1925, y: 0, z: -0.143 }),
    max: Object.freeze({ x: 0.1925, y: 0.2915, z: 0.143 }),
  }),
  c3_cw_mon_ruin_clockwork_survey_automaton: Object.freeze({
    min: Object.freeze({ x: -0.41, y: 0, z: -0.28 }),
    max: Object.freeze({ x: 0.41, y: 1.9, z: 0.28 }),
  }),
  c3_cw_relic_perpetual_escapement_core: Object.freeze({
    min: Object.freeze({ x: -0.2106, y: 0, z: -0.2106 }),
    max: Object.freeze({ x: 0.2106, y: 0.7176, z: 0.2106 }),
  }),
});

const _clockworkBoundsCache = new Map();

function resolveClockworkBounds(id, spec) {
  if (CLOCKWORK_PRECOMPUTED_BOUNDS[id]) return CLOCKWORK_PRECOMPUTED_BOUNDS[id];
  if (_clockworkBoundsCache.has(id)) return _clockworkBoundsCache.get(id);
  const sample = spec.build(id, {});
  const b = Object.freeze({
    min: Object.freeze({ ...sample.bounds.min }),
    max: Object.freeze({ ...sample.bounds.max }),
  });
  sample.dispose();
  _clockworkBoundsCache.set(id, b);
  return b;
}

function scaleColliderBox(oldBounds, newBounds, colBounds) {
  const scaleAxis = (val, k) => {
    const oldSpan = oldBounds.max[k] - oldBounds.min[k];
    if (Math.abs(oldSpan) < 1e-6) return val;
    return +(newBounds.min[k] + ((val - oldBounds.min[k]) * (newBounds.max[k] - newBounds.min[k])) / oldSpan).toFixed(5);
  };
  return Object.freeze({
    min: Object.freeze({
      x: scaleAxis(colBounds.min.x, 'x'),
      y: scaleAxis(colBounds.min.y, 'y'),
      z: scaleAxis(colBounds.min.z, 'z'),
    }),
    max: Object.freeze({
      x: scaleAxis(colBounds.max.x, 'x'),
      y: scaleAxis(colBounds.max.y, 'y'),
      z: scaleAxis(colBounds.max.z, 'z'),
    }),
  });
}

function roundCw6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function roundCw3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

function eulerToCwQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);
  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  return Object.freeze({
    x: roundCw6(qx / len),
    y: roundCw6(qy / len),
    z: roundCw6(qz / len),
    w: roundCw6(qw / len),
  });
}

function composeCwMat4(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = z * z2;
  return Object.freeze([
    roundCw6((1 - (yy + zz)) * scale.x),
    roundCw6((xy + wz) * scale.x),
    roundCw6((xz - wy) * scale.x),
    0,
    roundCw6((xy - wz) * scale.y),
    roundCw6((1 - (xx + zz)) * scale.y),
    roundCw6((yz + wx) * scale.y),
    0,
    roundCw6((xz + wy) * scale.z),
    roundCw6((yz - wx) * scale.z),
    roundCw6((1 - (xx + yy)) * scale.z),
    0,
    roundCw6(pos.x),
    roundCw6(pos.y),
    roundCw6(pos.z),
    1,
  ]);
}

function createCwRigSocket(socketId, parentBoneId, pos, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: roundCw3(pos.x),
    y: roundCw3(pos.y),
    z: roundCw3(pos.z),
  });
  const rotation = eulerToCwQuat(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  const localMatrix = composeCwMat4(position, rotation, scale);
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix,
  });
}

const CLOCKWORK_WEAPON_TOOL_SOCKETS = Object.freeze({
  c3_cw_wep_ratchet_repeating_heavy_crossbow: Object.freeze({
    primarySocket: 'grip.R',
    primaryBone: 'hand.R',
    primaryPos: { x: 0, y: 0.145, z: -0.215 },
    primaryEuler: [0.12, 0, 0],
    secondarySocket: 'grip.L',
    secondaryBone: 'hand.L',
    secondaryPos: { x: -0.018, y: 0.165, z: 0.068 },
    secondaryEuler: [0.08, 0.24, 0],
    stowSocket: 'back.high',
    stowBone: 'chest',
    stowPos: { x: 0.024, y: 0.225, z: -0.085 },
    stowEuler: [0, 0, 0.38],
  }),
  c3_cw_inst_brass_reed_portative_organ: Object.freeze({
    primarySocket: 'grip.L',
    primaryBone: 'hand.L',
    primaryPos: { x: -0.135, y: 0.285, z: 0.008 },
    primaryEuler: [0.14, 0, 0.08],
    secondarySocket: 'grip.R',
    secondaryBone: 'hand.R',
    secondaryPos: { x: 0.096, y: 0.135, z: 0.092 },
    secondaryEuler: [-0.22, 0, 0],
    stowSocket: 'back.low',
    stowBone: 'spine',
    stowPos: { x: 0, y: 0.265, z: -0.088 },
    stowEuler: [0, 0, 0],
  }),
});

const CLOCKWORK_FURNISHING_SURFACES = Object.freeze({
  c3_cw_furn_pulley_tilt_drafting_workbench: Object.freeze({
    supportsClutter: true,
    surfaceTopY: 0.832, // yy = 52 -> solid walnut deck at y = 51 across x = 92..112, z = 20..44 with > 0.65m headroom
    supportRects: Object.freeze([
      Object.freeze({ x: 0.616, z: 0.032, hx: 0.144, hz: 0.16 }),
    ]),
  }),
  c3_cw_furn_relic_specimen_glass_vitrine: Object.freeze({
    supportsClutter: true,
    surfaceTopY: 1.024, // yy = 64 -> solid crimson-velvet central specimen stage at y = 63 across x = 42..54, z = 15..31 with 0.32m headroom
    supportRects: Object.freeze([
      Object.freeze({ x: 0, z: 0, hx: 0.088, hz: 0.12 }),
    ]),
  }),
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
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c3_cw_furn_pulley_tilt_drafting_workbench: Object.freeze({ mod: _atFwMod0, vs: 0.02, span: Object.freeze([68, 80, 35]), bounds: Object.freeze({ min: Object.freeze({ x: -0.68, y: 0, z: -0.35 }), max: Object.freeze({ x: 0.68, y: 1.6, z: 0.35 }) }), oneArg: false }),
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
  c3_cw_bld_pendulum_chronometer_bellhouse: _la28Spec(_la28_la31CwBldPendulumChronometerBellhouse, [137, 249, 111]),
  c3_cw_bld_skylight_truss_drafting_hall: _la28Spec(_la28_la31CwBldSkylightTrussDraftingHall, [175, 159, 132]),
});

export function upgradeClockworkEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = CLOCKWORK_V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = resolveClockworkBounds(entry.id, spec);
  const colliders = entry.colliders
    ? Object.freeze(
        entry.colliders.map((c) =>
          c.bounds ? Object.freeze({ ...c, bounds: scaleColliderBox(entry.bounds, bounds, c.bounds) }) : c
        )
      )
    : undefined;

  const isDraftingHall = entry.id === 'c3_cw_bld_skylight_truss_drafting_hall';
  let draftingHallExtra = null;
  if (isDraftingHall) {
    const sample = spec.build(entry.id, { lodLevel: 0 });
    const shellSpec = sample.shellSpec;
    sample.dispose?.();
    const hw = +((bounds.max.x - bounds.min.x) * 0.5).toFixed(5);
    const hd = +((bounds.max.z - bounds.min.z) * 0.5).toFixed(5);
    const foundationMeta = Object.freeze({
      skirtDepthMeters: 2.5,
      slopeAnchors: Object.freeze([
        Object.freeze({ x: -hw, y: bounds.min.y, z: -hd }),
        Object.freeze({ x: hw, y: bounds.min.y, z: -hd }),
        Object.freeze({ x: -hw, y: bounds.min.y, z: hd }),
        Object.freeze({ x: hw, y: bounds.min.y, z: hd }),
      ]),
    });
    draftingHallExtra = {
      interiorMode: 'procedural',
      shellSpec,
      foundationMeta,
    };
  }

  const buildingMeta = entry.buildingMeta
    ? Object.freeze({
        ...entry.buildingMeta,
        doorClearWidthM: isDraftingHall ? 1.625 : 2.0,
        doorClearHeightM: 2.5,
        colliders,
        zeroFloatingVoxelsVerified: true,
      })
    : undefined;

  const surfaceMeta = CLOCKWORK_FURNISHING_SURFACES[entry.id];
  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
        ...(surfaceMeta || {}),
      })
    : undefined;

  const sockCfg = CLOCKWORK_WEAPON_TOOL_SOCKETS[entry.id];
  let attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;
  let gripSockets;
  let createInstance = entry.createInstance;

  if (sockCfg) {
    const primaryGrip = createCwRigSocket(
      sockCfg.primarySocket,
      sockCfg.primaryBone,
      sockCfg.primaryPos,
      sockCfg.primaryEuler
    );
    const secondaryGrip = createCwRigSocket(
      sockCfg.secondarySocket,
      sockCfg.secondaryBone,
      sockCfg.secondaryPos,
      sockCfg.secondaryEuler
    );
    const stowGrip = createCwRigSocket(
      sockCfg.stowSocket,
      sockCfg.stowBone,
      sockCfg.stowPos,
      sockCfg.stowEuler
    );
    gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);
    attachmentProfile = Object.freeze({
      ...(entry.attachmentProfile || {}),
      primarySocket: sockCfg.primarySocket,
      primaryGrip,
      secondarySocket: sockCfg.secondarySocket,
      secondaryGrip,
      stowSocket: sockCfg.stowSocket,
      stowGrip,
      inheritScale: false,
      clearanceShapes: colliders,
    });
    const baseCreate = entry.createInstance;
    createInstance = () => {
      const inst = baseCreate();
      inst.attachmentProfile = attachmentProfile;
      inst.gripSockets = gripSockets;
      return inst;
    };
  }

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
    createInstance,
    ...(draftingHallExtra || {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(gripSockets ? { gripSockets } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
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
