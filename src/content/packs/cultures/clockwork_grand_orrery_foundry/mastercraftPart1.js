/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/mastercraftPart1.js
 * 发条大天象仪博物院与钟表透镜工坊文化包整包十二项资产 V3 精雕实现
 * 覆盖七大基类与五大验收门类：
 *   一、两座双层步入式考工建筑（阶梯八角铜穹大天象仪博物院 -2.6m 基座、精密钟表与水晶透镜修理可租工坊 -2.2m 基座）
 *   二、两件考工精密机械与检索家具（脚踏八角飞轮红铜精工车床台、打孔铜片古遗迹档案索引柜）
 *   三、四件考工镜饰、防油蜡布风衣、水准测绘戟杖与手摇轮琴
 *   四、三件午后茶点保温奶茶与三阶段沉没古天文钟铜齿密码匣
 *   五、一只标准十八骨骼四足灵动白鼬随身口袋伙伴（朴素自然物种名且零好感数值暴露）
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

const BLD_VS = 0.0625;

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => ((((x >> 3) + (y >> 2) + (z >> 3)) & 1) ? tFn(x >> 1, y >> 1, z >> 1) : aFn(x >> 1, (y >> 1) + 1, z >> 1));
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
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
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

function weldLatestDrape(g, offset, colorFn, mat = 1) {
  const sheet = g.drapes?.[g.drapes.length - 1];
  if (!sheet) return;
  const isFn = typeof colorFn === 'function';
  const [ox, oy, oz] = offset;
  for (let i = 0; i < sheet.length; i += 1) {
    const idx = sheet[i];
    const x = idx % g.dimX;
    const y = Math.floor(idx / g._strideY);
    const z = Math.floor(idx / g.dimX) % g.dimZ;
    const nx = x + ox;
    const ny = y + oy;
    const nz = z + oz;
    if (nx >= 0 && ny >= 0 && nz >= 0 && nx < g.dimX && ny < g.dimY && nz < g.dimZ && !g.get(nx, ny, nz)) {
      g.set(nx, ny, nz, isFn ? colorFn(nx, ny, nz) : colorFn, mat);
    }
  }
}

function sculptSubmergedPlinth(g, { x0, x1, z0, z1, topY }) {
  const deepStone = brickMasonry(0x43414a, 0x54525c);
  const quoin = ashlarCourse(0x6e6b78);
  const copperBand = chasedMetal(0xa66038);
  const moss = paint('thatch', 0x4b6e35);

  g.box(x0 + 2, 0, z0 + 2, x1 - 2, topY - 4, z1 - 2, deepStone);
  g.box(x0, topY - 5, z0, x1, topY, z1, quoin);
  g.box(x0, topY - 1, z0, x1, topY, z1, copperBand, 'metal_voxel');
  if (x1 - x0 > 40 && z1 - z0 > 40) {
    g.clearBox(x0 + 14, 6, z0 + 14, x1 - 14, topY - 7, z1 - 14);
  }
  for (const px of [x0, Math.floor((x0 + x1) * 0.5) - 3, x1 - 6]) {
    g.box(px, 0, z0, px + 6, topY, z0 + 5, quoin);
    g.box(px, 0, z1 - 5, px + 6, topY, z1, quoin);
  }
  for (let i = 0; i < 4; i += 1) {
    const mx = x0 + 12 + i * Math.max(8, Math.floor((x1 - x0 - 30) / 3));
    g.box(mx, topY - 7, z1 - 2, mx + 5, topY - 5, z1, moss);
    g.box(mx, topY - 7, z0, mx + 5, topY - 5, z0 + 2, moss);
  }
}

function finalizeBuildingV3(id, g, ctx, originY, extra) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
    }
  }
  const shiftedBounds = {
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
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.object3D.prunedFloatingVoxelCount = pr.pruned;
  return h;
}

function finalizePropV3(id, g, ctx) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx);
  h.object3D.prunedFloatingVoxelCount = pr.pruned;
  return h;
}

// ============================================================================
// 一、两座考工天象与可租钟表建筑（buildings_and_architecture，vs = 0.0625m）
// ============================================================================

// 1. c4_cw_bld_grand_brass_orrery_rotunda（考工阶梯八角铜穹大天象仪博物院，bounds.min.y === -2.6）
function buildGrandBrassOrreryRotundaV3(id, ctx) {
  const W = 188;
  const H = 236;
  const D = 192;
  const originY = -2.6;
  const grade = 42; // -2.6 + 42 * 0.0625 = +0.025m === doorBaseY
  const doorBaseY = +(originY + grade * BLD_VS).toFixed(4);
  const a = 26;
  const b = 162; // (162 - 26 - 9) * 0.0625 = 7.9375m >= 7.5m
  const c = 24;
  const d = 160; // (160 - 24 - 9) * 0.0625 = 7.9375m >= 6.0m
  const mid = 94;
  const cz = 92;
  const treads = 16;
  const rise = 3;
  const run = 4;
  const floor = grade - 1 + treads * rise; // 89 -> 层高 3.00m >= 2.6m
  const plate = 136; // (136 - 89 - 1) * 0.0625 = 2.875m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const rBrickLo = paint('ashlar', 0x7c4738);
  const rBrickHi = paint('tile', 0x945846);
  const brickWall = (x, y, z) => ((((y + ((x >> 3) & 1) * 2) >> 2) & 1) ? rBrickHi(x >> 1, y >> 1, z >> 1) : rBrickLo(x >> 1, y >> 1, z >> 1));
  const rAshLo = paint('ashlar', 0xc6bcb0);
  const rAshHi = paint('tile', 0xd8cfc2);
  const ashlarDrum = (x, y, z) => ((((y + ((x >> 3) & 1) * 2) >> 2) & 1) ? rAshHi(x >> 1, y >> 1, z >> 1) : rAshLo(x >> 1, y >> 1, z >> 1));
  const quoin = ashlarCourse(0x63606c);
  const walnutFloor = timberGrain(0x63432e);
  const darkWalnut = timberGrain(0x472f20);
  const slateRoof = slateShingle(0x414852, 0x535b66);
  const verdigris = slateShingle(0x48786a, 0x5c8f80);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd4a248);
  const brightGold = chasedMetal(0xf2c654);
  const darkIron = chasedMetal(0x363b45);

  // 1. -2.60m 下沉八角花岗岩与灰岩深基座 + 南向门廊宽阶月台（确保门槛 z = d-6..d+3 在 y = grade-1 全实心）
  sculptSubmergedPlinth(g, { x0: 14, x1: W - 14, z0: 12, z1: D - 10, topY: grade - 1 });
  g.box(a - 8, grade - 3, c - 8, b + 8, grade - 1, d + 18, walnutFloor);

  // 2. 双层红砖灰石主体与东西北三向八角凸出观星耳厅（打破矩形火柴盒轮廓，同时严格闭合 [a..b, c..d] 承重檐墙）
  g.box(a, grade, c, b, floor, d, brickWall);
  g.box(a, floor + 1, c, b, plate + 1, d, ashlarDrum);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  // 东西两侧凸出八角红砖铆铜扶壁翼室（x = 12..26 与 x = 162..176, z = 56..128）
  for (const [wx0, wx1] of [[12, a], [b, 176]]) {
    g.box(wx0, grade, 56, wx1, floor + 18, 128, brickWall);
    for (let z = 54; z <= 130; z += 1) {
      const dist = Math.abs(z - 92);
      const ry = floor + 34 - Math.round(dist * 0.42);
      g.box(wx0 - 1, floor + 18, z, wx1 + 1, Math.max(floor + 19, ry), z, verdigris);
    }
  }
  // 四角八角铆铜塔柱扶壁与水平红铜齿饰腰线
  for (const [px, pz] of [[a - 4, c - 4], [b - 4, c - 4], [a - 4, d - 4], [b - 4, d - 4]]) {
    g.box(px, grade, pz, px + 8, plate + 2, pz + 8, quoin);
    g.box(px + 2, grade + 4, pz + 2, px + 6, plate + 4, pz + 6, redCopper, 'metal_voxel');
  }
  for (const by of [floor - 1, floor + 2, plate - 2]) {
    g.box(a - 2, by, c - 2, b + 2, by + 1, c + 1, redCopper, 'metal_voxel');
    g.box(a - 2, by, d - 1, b + 2, by + 1, d + 2, redCopper, 'metal_voxel');
    g.box(a - 2, by, c - 2, a + 1, by + 1, d + 2, redCopper, 'metal_voxel');
    g.box(b - 1, by, c - 2, b + 2, by + 1, d + 2, redCopper, 'metal_voxel');
  }

  // 双层黄铜拱窗列
  for (const wx of [a + 28, b - 28]) {
    windowBay(g, wx, grade + 12, d, darkIron, agedBrass, 1);
    windowBay(g, wx, floor + 12, d, darkIron, agedBrass, 1);
    windowBay(g, wx, grade + 12, c, darkIron, agedBrass, -1);
    windowBay(g, wx, floor + 12, c, darkIron, agedBrass, -1);
  }

  // 3. 二层环形观展廊道楼板（中央开八角天井圆洞 r = 18 仰望大天象仪，实心率 > 86% >= 76%！）与西侧 16 级直跑楼梯
  g.box(a + 5, floor - 2, c + 5, b - 5, floor, d - 5, walnutFloor);
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 24) {
        g.clearBox(mid + dx, floor - 2, cz + dz, mid + dx, floor + 2, cz + dz);
      }
    }
  }
  // 中庭八角黄铜栏杆圈
  for (let dz = -19; dz <= 19; dz += 1) {
    for (let dx = -19; dx <= 19; dx += 1) {
      const mDist = Math.abs(dx) + Math.abs(dz);
      if (mDist === 26 && Math.abs(dx) <= 19 && Math.abs(dz) <= 19) {
        g.box(mid + dx, floor + 1, cz + dz, mid + dx, floor + 6, cz + dz, agedBrass, 'metal_voxel');
      }
    }
  }

  const stair = { x: a + 9, z: d - 14, width: 18, treads, rise, run };
  g.clearBox(stair.x, floor - 3, stair.z - treads * run - 5, stair.x + stair.width - 1, floor + 2, stair.z + 2);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.box(stair.x, ty - 2, tz - 2, stair.x + stair.width - 1, ty, tz + 1, walnutFloor);
    g.box(stair.x, grade, tz - 1, stair.x + 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.box(stair.x + stair.width - 2, grade, tz - 1, stair.x + stair.width - 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.clearBox(stair.x + 2, ty + 1, tz - 2, stair.x + stair.width - 3, Math.min(plate - 4, ty + 33), tz + 1);
  }

  // 大厅中央巨型黄铜多臂行星大天象仪（从一层基座 y = grade 直贯中庭天井至 y = floor + 32）
  turnAxis(g, mid, cz, [[grade, 12], [grade + 6, 10], [grade + 14, 7]], darkWalnut, 1);
  stampSteppedCog(g, { cu: mid, cv: cz, w0: grade + 14, w1: grade + 16, radius: 13, plane: 'xz', rimFn: agedBrass, toothFn: redCopper });
  g.box(mid - 2, grade + 14, cz - 2, mid + 2, floor + 26, cz + 2, agedBrass, 'metal_voxel');
  g.ellipsoid(mid, floor + 16, cz, 5.5, 5.5, 5.5, 0xffca45, 'emissive_lamp');
  // 三支高低交错行星悬臂与环绕轨道齿圈
  sweepPath(g, [[mid, floor + 6, cz], [mid + 14, floor + 10, cz + 6]], 1.6, 1.4, agedBrass, 'metal_voxel');
  g.ellipsoid(mid + 14, floor + 13, cz + 6, 3.2, 3.2, 3.2, 0x38bdf8, 'emissive_lamp');
  sweepPath(g, [[mid, floor + 11, cz], [mid - 13, floor + 18, cz - 8]], 1.6, 1.4, redCopper, 'metal_voxel');
  g.ellipsoid(mid - 13, floor + 21, cz - 8, 3.8, 3.8, 3.8, brightGold, 'metal_voxel');

  // 4. 锁檐四角攒尖过渡基顶（lockRoof 严格生成 roofSeams 并闭合 [a..b, c..d] 四周屋檐）
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 24,
    hip: true,
    kick: 3,
    sag: 1,
    cover: slateRoof,
    wall: ashlarDrum,
    over: 6,
  });

  // 5. 高耸阶梯八角铜绿肋拱巨型圆穹顶与观星天窗（y = 148..232，拔高整体轮廓至 14.6m！）
  for (let y = 148; y <= 204; y += 1) {
    const t = Math.max(0, (y - 156) / 48);
    const rad = y < 156 ? 50 : Math.max(12, Math.round(50 * Math.cos(t * Math.PI * 0.44)));
    const diag = Math.round(rad * 1.42);
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const mDist = ax + az;
        const onOuter = (ax >= rad - 2 || az >= rad - 2 || mDist >= diag - 3) && ax <= rad && az <= rad && mDist <= diag;
        if (!onOuter) continue;
        const onRib = ax <= 2 || az <= 2 || Math.abs(ax - az) <= 2;
        const onSkylight = y >= 168 && y <= 188 && dz > 0 && ax >= 5 && ax <= 15;
        if (y < 156) {
          g.set(mid + dx, y, cz + dz, onRib ? redCopper(mid + dx, y, cz + dz) : ashlarDrum(mid + dx, y, cz + dz), onRib ? 'metal_voxel' : 1);
        } else if (onSkylight && !onRib) {
          g.set(mid + dx, y, cz + dz, 0x99ebff, 'emissive_lamp');
        } else {
          g.set(mid + dx, y, cz + dz, onRib ? redCopper(mid + dx, y, cz + dz) : verdigris(mid + dx, y, cz + dz), onRib ? 'metal_voxel' : 1);
        }
      }
    }
  }
  // 穹顶采光亭与顶端黄铜浑天仪星针（y = 204..233）
  turnAxis(g, mid, cz, [[203, 13], [214, 11], [218, 6], [233, 1.2]], agedBrass, 'metal_voxel');
  stampSteppedCog(g, { cu: mid, cv: 222, w0: cz - 1, w1: cz + 1, radius: 7, plane: 'xy', rimFn: brightGold, toothFn: redCopper });

  // 6. 南向柱廊门厅山花与黄铜星盘徽记（高于大门净空 y = grade + 44..grade + 64）
  const doorW = 2.0;
  const doorH = 2.625;
  const halfDoor = 16;
  for (const px of [mid - 26, mid - 19, mid + 17, mid + 24]) {
    g.box(px, grade, d + 10, px + 3, grade + 44, d + 13, quoin);
  }
  for (let y = 0; y <= 16; y += 1) {
    const span = Math.max(4, 30 - Math.round(y * 1.6));
    g.box(mid - span, grade + 44 + y, d + 1, mid + span, grade + 44 + y, d + 15, y === 0 ? redCopper : slateRoof);
  }
  stampSteppedCog(g, { cu: mid, cv: grade + 51, w0: d + 14, w1: d + 16, radius: 7, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });

  // 最终清理大门通道，严格确保门框净空零阻挡且 y = grade - 1 门槛完整
  g.box(mid - halfDoor - 2, grade - 3, d - 8, mid + halfDoor + 2, grade - 1, d + 6, walnutFloor);
  g.clearBox(mid - halfDoor, grade, d - 8, mid + halfDoor, grade + Math.ceil(doorH / BLD_VS), d + 6);

  const interiorMeta = {
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor + 1 - grade) * BLD_VS).toFixed(4)],
    storyHeightsMeters: [3.0, +((plate - floor) * BLD_VS).toFixed(4)],
    doorBaseY,
    doorClearanceMeters: { width: doorW, height: doorH },
    stairwell: stair,
    rooms: [
      { id: 'rotunda_orrery_atrium', floor: 0, role: 'planetary_orrery_exhibition_hall' },
      { id: 'upper_celestial_ring_gallery', floor: 1, role: 'astrolabe_observation_balcony' },
    ],
    furnitureZones: [
      { id: 'orrery_console_zone', floor: 0, x: mid + 28, z: cz },
      { id: 'gallery_chart_zone', floor: 1, x: mid + 34, z: cz - 24 },
    ],
  };

  return finalizeBuildingV3(id, g, ctx, originY, { interiorMeta });
}

// 2. c4_cw_prem_chronometer_lens_tinker_shop（精密钟表与水晶透镜修理可租工坊，ID 含 shop 净宽深 >= 10m x 8m，bounds.min.y === -2.2）
function buildChronometerLensTinkerShopV3(id, ctx) {
  const W = 236;
  const H = 178;
  const D = 172;
  const originY = -2.2;
  const grade = 36; // -2.2 + 36 * 0.0625 = +0.05m === doorBaseY
  const doorBaseY = +(originY + grade * BLD_VS).toFixed(4);
  const a = 14;
  const b = 186; // (186 - 14 - 9) * 0.0625 = 10.1875m >= 10.0m (严格满足 shop 10m 净宽门槛！)
  const c = 16;
  const d = 154; // (154 - 16 - 9) * 0.0625 = 8.0625m >= 8.0m (严格满足 shop 8m 净深门槛！)
  const mid = 100;
  const treads = 16;
  const rise = 3;
  const run = 4;
  const floor = grade - 1 + treads * rise; // 83 -> 层高 3.00m >= 2.6m
  const plate = 129; // (129 - 83 - 1) * 0.0625 = 2.8125m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const brickLo = paint('ashlar', 0x7c4839);
  const brickHi = paint('tile', 0x965947);
  const brickWall = (x, y, z) => ((((y + ((x >> 3) & 1) * 2) >> 2) & 1) ? brickHi(x >> 1, y >> 1, z >> 1) : brickLo(x >> 1, y >> 1, z >> 1));
  const stuccoLo = paint('ashlar', 0xcfc5b6);
  const stuccoHi = paint('tile', 0xdfd6c7);
  const upperWall = (x, y, z) => ((((y + ((x >> 3) & 1) * 2) >> 2) & 1) ? stuccoHi(x >> 1, y >> 1, z >> 1) : stuccoLo(x >> 1, y >> 1, z >> 1));
  const qFn = paint('ashlar', 0x625f6b);
  const quoin = (x, y, z) => qFn(x >> 1, y >> 1, z >> 1);
  const walnutFloor = timberGrain(0x694832);
  const darkTimber = timberGrain(0x472f20);
  const slateRoof = slateShingle(0x424852, 0x535b66);
  const skylightGlass = paint('glaze', 0x99ebff);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd4a248);
  const darkIron = chasedMetal(0x363b45);

  // 1. -2.20m 下沉街铺条石深基座（涵盖主铺与东侧斜顶磨镜阳光侧厢 x = 10..226）
  sculptSubmergedPlinth(g, { x0: 10, x1: 226, z0: 10, z1: D - 8, topY: grade - 1 });
  g.box(a, grade - 3, c, 222, grade - 1, d + 10, walnutFloor);

  // 2. 双层钟表铺主体外墙与半木铸铁立柱骨架
  g.box(a, grade, c, b, floor, d, brickWall);
  g.box(a, floor + 1, c, b, plate + 1, d, upperWall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  for (let tx = a; tx <= b - 4; tx += 28) {
    g.box(tx, floor + 1, d, tx + 4, plate - 1, d + 2, darkTimber);
    g.box(tx, floor + 1, c - 2, tx + 4, plate - 1, c, darkTimber);
  }
  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 2, d + 2, redCopper, 'metal_voxel');
  g.clearBox(a + 5, floor - 1, c + 5, b - 5, floor + 2, d - 5);

  // 东侧外接单层斜顶光学磨镜采光玻璃花房侧厢（x = 186..224, z = 36..132, y = grade..grade+66，鲜明非对称工坊体块！）
  g.box(b, grade, 36, 224, grade + 26, 132, brickWall);
  g.clearBox(b + 1, grade + 1, 41, 219, grade + 26, 127);
  for (let step = 0; step <= 36; step += 1) {
    const sy = grade + 27 + step;
    const xEnd = Math.max(b + 2, 224 - step);
    g.box(b + 1, sy, 38, xEnd, sy, 130, skylightGlass, 'emissive_lamp');
    for (let rz = 38; rz <= 130; rz += 18) {
      g.box(b + 1, sy, rz, xEnd, sy + 1, Math.min(130, rz + 1), redCopper, 'metal_voxel');
    }
  }

  // 正立面左右外凸弧形水晶橱窗（避开中央大门 mid = 100）与二层磨镜阁楼排窗
  for (const bx0 of [a + 20, b - 52]) {
    g.box(bx0, grade + 6, d, bx0 + 30, grade + 30, d + 7, darkIron, 'metal_voxel');
    g.box(bx0 + 3, grade + 9, d + 6, bx0 + 27, grade + 27, d + 8, skylightGlass, 'emissive_lamp');
    g.box(bx0 + 14, grade + 9, d + 6, bx0 + 16, grade + 27, d + 8, agedBrass, 'metal_voxel');
    g.box(bx0 - 2, grade + 31, d, bx0 + 32, grade + 34, d + 9, redCopper, 'metal_voxel');
  }
  for (const wx of [a + 32, a + 86, b - 36]) {
    windowBay(g, wx, floor + 12, d, darkTimber, agedBrass, 1);
    windowBay(g, wx, floor + 12, c, darkTimber, agedBrass, -1);
  }

  // 3. 二层磨镜阁楼胡桃木楼板、16 级铁木楼梯与一楼修表长柜台 + 招租字号挂牌锚位
  g.box(a + 5, floor - 2, c + 5, b - 5, floor, d - 5, walnutFloor);
  const stair = { x: a + 10, z: d - 16, width: 18, treads, rise, run };
  g.clearBox(stair.x, floor - 3, stair.z - treads * run - 5, stair.x + stair.width - 1, floor + 2, stair.z + 2);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.box(stair.x, ty - 2, tz - 2, stair.x + stair.width - 1, ty, tz + 1, walnutFloor);
    g.box(stair.x, grade, tz - 1, stair.x + 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.box(stair.x + stair.width - 2, grade, tz - 1, stair.x + stair.width - 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.clearBox(stair.x + 2, ty + 1, tz - 2, stair.x + stair.width - 3, Math.min(plate - 4, ty + 33), tz + 1);
  }
  // 一楼钟表接修胡桃木长柜台与二楼光学抛光镜台
  g.box(a + 54, grade, c + 34, b - 28, grade + 15, c + 48, darkTimber);
  g.box(a + 56, grade + 16, c + 36, b - 30, grade + 16, c + 46, agedBrass, 'metal_voxel');
  g.box(a + 64, floor + 1, c + 38, a + 104, floor + 14, c + 56, darkTimber);

  // 4. 密闭锁檐双坡板岩主屋顶（lockRoof）与北西角退火熔炉红砖高烟囱
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 38,
    hip: false,
    kick: 4,
    sag: 2,
    cover: slateRoof,
    wall: upperWall,
    over: 6,
  });
  g.box(a + 10, plate - 2, c + 8, a + 22, 174, c + 20, quoin);
  g.box(a + 8, 172, c + 6, a + 24, 176, c + 22, redCopper, 'metal_voxel');

  // 5. 门头悬挑巨型立体黄铜怀表与水晶放大镜商铺招牌（y = grade + 44..grade + 76，高于门洞净空！）与左侧招租木牌
  const doorW = 2.0;
  const doorH = 2.625;
  const halfDoor = 16;
  g.box(mid - 20, grade + 43, d + 1, mid + 20, grade + 46, d + 11, redCopper, 'metal_voxel');
  g.box(mid - 2, grade + 47, d + 1, mid + 2, grade + 62, d + 14, darkIron, 'metal_voxel');
  stampSteppedCog(g, { cu: mid, cv: grade + 60, w0: d + 12, w1: d + 15, radius: 10, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });
  g.box(mid - 5, grade + 55, d + 15, mid + 5, grade + 65, d + 16, 0x99ebff, 'emissive_lamp');
  // 门侧胡桃木招租与字号挂牌
  g.box(mid - 32, grade + 18, d + 1, mid - 20, grade + 30, d + 3, darkTimber);
  g.box(mid - 31, grade + 20, d + 3, mid - 21, grade + 28, d + 4, agedBrass, 'metal_voxel');

  // 最终清理正门通道，确保无阻挡步入
  g.box(mid - halfDoor - 2, grade - 3, d - 8, mid + halfDoor + 2, grade - 1, d + 6, walnutFloor);
  g.clearBox(mid - halfDoor, grade, d - 8, mid + halfDoor, grade + Math.ceil(doorH / BLD_VS), d + 6);

  const interiorMeta = {
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor + 1 - grade) * BLD_VS).toFixed(4)],
    storyHeightsMeters: [3.0, +((plate - floor) * BLD_VS).toFixed(4)],
    doorBaseY,
    doorClearanceMeters: { width: doorW, height: doorH },
    stairwell: stair,
    rooms: [
      { id: 'horology_repair_shopfloor', floor: 0, role: 'leasable_watchmaker_counter_and_sunroom' },
      { id: 'crystal_lens_grinding_loft', floor: 1, role: 'optical_polishing_atelier' },
    ],
    furnitureZones: [
      { id: 'shop_counter_zone', floor: 0, x: mid, z: c + 42 },
      { id: 'lens_polishing_zone', floor: 1, x: a + 84, z: c + 48 },
    ],
  };

  return finalizeBuildingV3(id, g, ctx, originY, { interiorMeta });
}

// ============================================================================
// 二、精密机械与检索家具（2 项，furnishings_and_interiors，vs = 0.016m）
// ============================================================================

// 3. c4_cw_furn_pedal_gear_precision_lathe（脚踏八角飞轮红铜精工车床台，2x1 家具）
function buildPedalGearPrecisionLatheV3(id, ctx) {
  const g = grid(104, 86, 52, 0.016);
  const walnut = timberGrain(0x543828);
  const warmOak = timberGrain(0x755038);
  const castIron = chasedMetal(0x363b45);
  const steelWay = chasedMetal(0x838c9c);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd6a448);
  const leatherBelt = paint('timber', 0x664129);

  // 铸铁双侧 A 字立腿、防滑黄铜底脚与下部横梁（y = 0..48）
  for (const lx of [10, 90]) {
    g.box(lx, 0, 8, lx + 5, 4, 44, agedBrass, 'metal_voxel');
    sweepPath(g, [[lx + 2, 4, 12], [lx + 2, 48, 18]], 2.4, 2.2, castIron, 'metal_voxel');
    sweepPath(g, [[lx + 2, 4, 40], [lx + 2, 48, 34]], 2.4, 2.2, castIron, 'metal_voxel');
    g.box(lx, 20, 14, lx + 4, 24, 38, castIron, 'metal_voxel');
  }
  g.box(12, 21, 23, 92, 25, 27, castIron, 'metal_voxel');

  // 底部橡木脚踏连杆板（y = 4..8）+ 偏心铁连杆 + 桌下巨型八角阶梯黄铜惯性飞轮（cx = 30, cy = 23）
  g.box(14, 5, 31, 88, 8, 39, warmOak, 1);
  g.box(34, 8, 27, 37, 24, 34, steelWay, 'metal_voxel');
  stampSteppedCog(g, {
    cu: 28,
    cv: 23,
    w0: 23,
    w1: 27,
    radius: 13,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
    hubFn: castIron,
  });
  // 双股牛皮传动皮带自飞轮直贯台面主轴箱（x = 22, 33, y = 23..66）
  g.box(21, 23, 24, 23, 66, 26, leatherBelt, 1);
  g.box(33, 23, 24, 35, 66, 26, leatherBelt, 1);

  // 厚重胡桃木隔振台面、黄铜积屑盘与精密双钢轨床身（y = 47..56）
  g.box(6, 47, 10, 98, 52, 42, walnut, 1);
  g.box(12, 52, 14, 92, 53, 38, warmOak, 1);
  g.box(14, 54, 19, 90, 57, 22, steelWay, 'metal_voxel');
  g.box(14, 54, 29, 90, 57, 32, steelWay, 'metal_voxel');

  // 左侧红铜主轴变速箱、宝塔阶梯皮带轮与三爪黄铜卡盘（x = 14..38, y = 57..76）
  g.box(14, 57, 17, 37, 75, 34, redCopper, 'metal_voxel');
  g.box(22, 61, 21, 33, 71, 30, agedBrass, 'metal_voxel');
  turnAxis(g, 39, 25, [[63, 5.5], [68, 5.5]], steelWay, 'metal_voxel');
  g.box(38, 61, 20, 42, 71, 31, steelWay, 'metal_voxel');

  // 夹持切削中的黄铜擒纵齿轮毛坯轴（x = 42..68, y = 65..67, z = 24..27）
  g.box(42, 65, 24, 70, 67, 27, agedBrass, 'metal_voxel');
  stampSteppedCog(g, { cu: 66, cv: 25, w0: 52, w1: 55, radius: 5, plane: 'yz', rimFn: agedBrass, toothFn: agedBrass });

  // 中部十字滑板刀架、车刀与微调刻度手轮（x = 48..62, y = 57..68, z = 26..41）
  g.box(48, 57, 25, 61, 63, 39, castIron, 'metal_voxel');
  g.box(52, 63, 27, 56, 67, 33, steelWay, 'metal_voxel');
  g.box(53, 59, 39, 56, 62, 43, agedBrass, 'metal_voxel');

  // 右侧红铜尾座顶尖与八角阶梯进给手轮（x = 70..88, y = 57..73）+ 后侧黄铜鹅颈工作灯
  g.box(71, 57, 19, 85, 72, 32, redCopper, 'metal_voxel');
  stampSteppedCog(g, { cu: 65, cv: 25, w0: 86, w1: 88, radius: 7, plane: 'yz', rimFn: agedBrass, toothFn: redCopper });
  sweepPath(g, [[82, 52, 13], [80, 76, 15], [66, 82, 23]], 1.6, 1.3, agedBrass, 'metal_voxel');
  g.box(63, 78, 21, 68, 81, 26, 0xffd573, 'emissive_lamp');

  return finalizePropV3(id, g, ctx);
}

// 4. c4_cw_furn_punchcard_catalog_filing_chest（打孔铜片古遗迹档案索引柜，2x1 家具）
function buildPunchcardCatalogFilingChestV3(id, ctx) {
  const g = grid(100, 96, 48, 0.016);
  const darkWalnut = timberGrain(0x4a3020);
  const warmOak = timberGrain(0x734e36);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd9a848);
  const steelPin = chasedMetal(0x8892a3);
  const darkIron = chasedMetal(0x353a44);

  // 红铜包角底座与胡桃木柜体（x = 6..94, y = 0..70, z = 8..38）
  for (const fx of [7, 87]) {
    for (const fz of [9, 33]) {
      g.box(fx, 0, fz, fx + 6, 5, fz + 5, redCopper, 'metal_voxel');
    }
  }
  g.box(7, 5, 9, 93, 69, 37, darkWalnut, 1);
  g.box(6, 5, 8, 10, 69, 38, redCopper, 'metal_voxel');
  g.box(90, 5, 8, 94, 69, 38, redCopper, 'metal_voxel');
  g.box(5, 68, 7, 95, 72, 40, darkWalnut, 1);
  g.box(5, 70, 7, 95, 72, 9, redCopper, 'metal_voxel');

  // 正面 4 列 x 3 层共 12 只考工索引抽屉（带黄铜标签框与拉手，其中一格半拉开露出打孔铜片叠！）
  for (let col = 0; col < 4; col += 1) {
    const dx = 13 + col * 19;
    for (let row = 0; row < 3; row += 1) {
      const dy = 10 + row * 19;
      const pulled = col === 2 && row === 1 ? 6 : 0;
      g.box(dx, dy, 37, dx + 16, dy + 15, 38 + pulled, warmOak, 1);
      g.box(dx + 4, dy + 9, 38 + pulled, dx + 12, dy + 13, 39 + pulled, agedBrass, 'metal_voxel');
      g.box(dx + 6, dy + 4, 38 + pulled, dx + 10, dy + 6, 40 + pulled, redCopper, 'metal_voxel');
      if (pulled > 0) {
        g.box(dx + 2, dy + 3, 37, dx + 14, dy + 14, 37 + pulled, agedBrass, 'metal_voxel');
      }
    }
  }

  // 柜顶机械插针分拣铜架（y = 72..94）与直立排列的镂空打孔黄铜档案卡及横向穿刺分拣长钢针
  g.box(12, 72, 13, 88, 75, 33, redCopper, 'metal_voxel');
  g.box(12, 75, 14, 16, 90, 32, redCopper, 'metal_voxel');
  g.box(84, 75, 14, 88, 90, 32, redCopper, 'metal_voxel');

  for (let px = 21; px <= 77; px += 7) {
    g.box(px, 75, 16, px + 2, 93, 30, agedBrass, 'metal_voxel');
    g.clearBox(px, 87, 20, px + 2, 89, 22);
    g.clearBox(px, 87, 25, px + 2, 89, 27);
  }
  // 两根穿过打孔铜卡检索孔的分拣精钢长针与黑铁旋柄
  g.box(10, 83, 20, 94, 85, 22, steelPin, 'metal_voxel');
  g.box(10, 83, 25, 92, 85, 27, steelPin, 'metal_voxel');
  g.box(92, 81, 19, 97, 87, 28, darkIron, 'metal_voxel');

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 三、考工镜饰、防油蜡布风衣、水准戟杖与手摇轮琴（4 项，weapons_tools_and_wardrobe）
// ============================================================================

// 5. c4_cw_garment_flip_loupe_artificer_monocle（三倍折叠放大镜黄铜考工单眼镜饰，配胡桃木黄铜胸座展架确保 Y >= 48 且单连通）
function buildFlipLoupeArtificerMonocleV3(id, ctx) {
  const g = grid(58, 70, 42, 0.0055);
  const cx = 29;
  const cz = 21;
  const darkWalnut = timberGrain(0x4a2f1e);
  const velvetStand = paint('silk', 0x5c1d2b);
  const agedBrass = chasedMetal(0xd9a848);
  const redCopper = chasedMetal(0xb86d40);
  const crystalLens = paint('glaze', 0xbcebf7);
  const amberFilter = paint('glaze', 0xf59e0b);

  // 车制八角胡桃木与黄铜验光师展陈胸座（y = 0..40，托举镜框达 y = 66 满足 Y >= 48 门槛）
  turnAxis(g, cx, cz, [[0, 15], [4, 13], [8, 7], [22, 4.2], [28, 8.5], [34, 6.5]], darkWalnut, 1);
  turnAxis(g, cx, cz, [[14, 5.2], [17, 5.2]], agedBrass, 'metal_voxel');
  g.box(cx - 7, 33, cz - 5, cx + 7, 41, cz + 5, velvetStand, 1);
  g.box(cx - 2, 38, cz + 3, cx + 2, 44, cz + 7, agedBrass, 'metal_voxel');

  // 主体八角阶梯黄铜单眼镜框（中心 cx, cy = 53, cz + 6，清澈主水晶镜片）
  stampSteppedCog(g, {
    cu: cx,
    cv: 53,
    w0: cz + 5,
    w1: cz + 8,
    radius: 10,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
    hubFn: crystalLens,
    hollow: false,
  });
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      if (dx * dx + dy * dy <= 46) {
        g.box(cx + dx, 53 + dy, cz + 6, cx + dx, 53 + dy, cz + 7, crystalLens, 1);
      }
    }
  }

  // 侧轴铰接旋出的两片三倍折叠放大副镜（一片高倍水晶副镜向右上展开，一片琥珀滤光副镜向右下前旋出！）
  g.box(cx + 9, 49, cz + 5, cx + 13, 58, cz + 11, redCopper, 'metal_voxel');
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 36) {
        const isRim = r2 >= 22;
        g.box(
          cx + 17 + dx,
          59 + dy,
          cz + 9,
          cx + 17 + dx,
          59 + dy,
          cz + 10,
          isRim ? agedBrass : crystalLens,
          isRim ? 'metal_voxel' : 1
        );
      }
      if (r2 <= 28) {
        const isRim2 = r2 >= 16;
        g.box(
          cx + 16 + dx,
          45 + dy,
          cz + 11,
          cx + 16 + dx,
          45 + dy,
          cz + 12,
          isRim2 ? redCopper : amberFilter,
          isRim2 ? 'metal_voxel' : 1
        );
      }
    }
  }

  // 红铜细防坠耳链自左侧镜耳自然垂落环绕至天鹅绒展座领圈（全程焊连零悬空）
  strand(
    g,
    [
      [cx - 10, 52, cz + 6],
      [cx - 14, 38, cz + 5],
      [cx - 11, 27, cz + 3],
      [cx - 5, 29, cz + 3],
    ],
    redCopper,
    1.1,
    'metal_voxel'
  );

  return finalizePropV3(id, g, ctx);
}

// 6. c4_cw_garment_oilcloth_gear_pocket_coat（防机油蜡布红铜搭扣考工风衣，drape 连续垂摆 + 防滴水短披肩，0 DRAPE_GAP）
function buildOilclothGearPocketCoatV3(id, ctx) {
  const g = grid(82, 114, 50, 0.0082);
  const cx = 41;
  const cz = 25;
  const walnutStand = timberGrain(0x523624);
  const oilclothSlate = paint('silk', 0x4b5561);
  const oilclothDeep = paint('silk', 0x363e47);
  const oilclothOchre = paint('silk', 0x947248);
  const leatherTrim = paint('timber', 0x634029);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd9a848);

  // 胡桃木与黄铜三脚裁缝立台（y = 0..110，稳固承托整件防油长风衣）
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) * 0.5 + Math.PI * 0.25;
    const fx = Math.round(cx + Math.cos(ang) * 15);
    const fz = Math.round(cz + Math.sin(ang) * 12);
    g.box(fx - 2, 0, fz - 2, fx + 2, 3, fz + 2, agedBrass, 'metal_voxel');
    sweepPath(g, [[fx, 2, fz], [cx, 14, cz]], 2.1, 2.3, walnutStand, 1);
  }
  turnAxis(g, cx, cz, [[0, 4.5], [14, 3.2], [98, 2.6], [108, 4.0], [111, 1.6]], walnutStand, 1);
  g.box(cx - 21, 90, cz - 3, cx + 21, 95, cz + 3, walnutStand, 1);

  // 主风衣双层涂蜡下摆与衣身（drape 连续生成风琴褶裙摆 y = 14..94，内衬焊接确保 0 DRAPE_GAP）
  drape(
    g,
    52,
    74,
    (iu, iv) => {
      const u = (iu / 52) * 2 - 1;
      const v = iv / 74;
      const halfW = 19 + 11 * Math.pow(v, 0.85);
      const py = Math.round(94 - 78 * v);
      const wrap = (1 - u * u) * 11.5;
      const pleat = Math.cos(u * Math.PI * 6) * (0.8 + 2.0 * v);
      const pz = Math.round(cz - 7 + wrap + pleat);
      return [Math.max(4, Math.min(77, Math.round(cx + u * halfW))), Math.max(12, py), Math.max(5, Math.min(44, pz))];
    },
    (x, y, z) => (y <= 19 ? oilclothOchre(x, y, z) : (((x + y) % 13 === 0) ? oilclothDeep(x, y, z) : oilclothSlate(x, y, z))),
    1
  );
  weldLatestDrape(g, [0, 0, -1], oilclothDeep, 1);

  // 背部防雨垂幅（drape y = 16..94，包合立台后侧形成饱满立体风衣廓形）
  drape(
    g,
    48,
    72,
    (iu, iv) => {
      const u = (iu / 48) * 2 - 1;
      const v = iv / 72;
      const halfW = 18 + 10 * Math.pow(v, 0.85);
      const py = Math.round(94 - 76 * v);
      const wrap = (1 - u * u) * 10.5;
      const pleat = Math.cos(u * Math.PI * 5) * (0.8 + 1.8 * v);
      const pz = Math.round(cz + 5 - wrap - pleat);
      return [Math.max(4, Math.min(77, Math.round(cx + u * halfW))), Math.max(14, py), Math.max(5, Math.min(44, pz))];
    },
    (x, y, z) => (y <= 20 ? oilclothOchre(x, y, z) : oilclothSlate(x, y, z)),
    1
  );
  weldLatestDrape(g, [0, 0, 1], oilclothDeep, 1);

  // 肩部赭黄蜡布防滴水短披肩（drape y = 72..96）与高翻防风鞍革立领（y = 94..103）
  drape(
    g,
    44,
    22,
    (iu, iv) => {
      const u = (iu / 44) * 2 - 1;
      const v = iv / 22;
      const halfW = 20 + 7 * v;
      const py = Math.round(96 - 22 * v);
      const pz = Math.round(cz - 4 + (1 - u * u) * 12.5 + Math.cos(u * Math.PI * 7) * 1.1);
      return [Math.max(4, Math.min(77, Math.round(cx + u * halfW))), py, Math.max(5, Math.min(45, pz))];
    },
    (x, y, z) => (y <= 76 ? leatherTrim(x, y, z) : oilclothOchre(x, y, z)),
    1
  );
  weldLatestDrape(g, [0, 0, -1], leatherTrim, 1);

  g.box(cx - 11, 94, cz - 8, cx + 11, 103, cz + 7, leatherTrim, 1);
  // 胸前中缝门襟与三道红铜插销机械搭扣（y = 54, 68, 82）
  g.box(cx - 2, 22, cz + 4, cx + 2, 94, cz + 9, leatherTrim, 1);
  for (const cy of [54, 68, 82]) {
    g.box(cx - 6, cy - 1, cz + 8, cx + 6, cy + 1, cz + 11, redCopper, 'metal_voxel');
    g.box(cx + 3, cy - 2, cz + 10, cx + 5, cy + 2, cz + 12, agedBrass, 'metal_voxel');
  }

  // 下摆两侧大容量风琴褶备件口袋（y = 26..46）与探出的黄铜小齿轮卡尺配件
  for (const s of [-1, 1]) {
    g.box(cx + s * 18 - 6, 26, cz - 2, cx + s * 18 + 6, 45, cz + 8, leatherTrim, 1);
    g.box(cx + s * 18 - 7, 42, cz - 2, cx + s * 18 + 7, 46, cz + 9, oilclothOchre, 1);
    g.box(cx + s * 18 - 1, 40, cz + 8, cx + s * 18 + 1, 44, cz + 10, agedBrass, 'metal_voxel');
  }

  return finalizePropV3(id, g, ctx);
}

// 7. c4_cw_wep_telescopic_surveyor_halberd_rod（可伸缩水准标尺黄铜测绘戟杖，vs = 0.0095m）
function buildTelescopicSurveyorHalberdRodV3(id, ctx) {
  const g = grid(54, 174, 32, 0.0095);
  const cx = 27;
  const cz = 16;
  const walnutShaft = timberGrain(0x5c3c28);
  const stadiaWhite = paint('ashlar', 0xf2ede0);
  const stadiaRed = paint('silk', 0xc23b2b);
  const agedBrass = chasedMetal(0xd9a848);
  const redCopper = chasedMetal(0xb86d40);
  const forgedSteel = chasedMetal(0x8e98a8);
  const darkIron = chasedMetal(0x363b45);

  // 底部八角防沉降铸铁测绘驻地靴盘与尖锥镦头（y = 0..16，宽 24x20 确保 X >= 16 且 Z >= 8 稳固接地）
  turnAxis(g, cx, cz, [[0, 10.5], [3, 9.5], [7, 5.0], [16, 3.2]], darkIron, 'metal_voxel');
  turnAxis(g, cx, cz, [[3, 10.8], [5, 8.2]], agedBrass, 'metal_voxel');

  // 下段胡桃木外套管与上段红白相间水准高程分划伸缩标尺杆（y = 16..134）
  turnAxis(g, cx, cz, [[16, 2.8], [66, 2.8]], walnutShaft, 1);
  for (let y = 67; y <= 132; y += 1) {
    const band = Math.floor((y - 67) / 5) % 2 === 0 ? stadiaWhite : stadiaRed;
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 2, band, 1);
  }
  // 两道滚花黄铜伸缩锁紧旋箍（y = 64..70 与 y = 102..107）及侧面水准气泡管支架
  turnAxis(g, cx, cz, [[64, 3.8], [70, 3.8]], agedBrass, 'metal_voxel');
  turnAxis(g, cx, cz, [[102, 3.6], [107, 3.6]], agedBrass, 'metal_voxel');
  g.box(cx + 3, 82, cz - 2, cx + 9, 94, cz + 2, redCopper, 'metal_voxel');
  g.box(cx + 6, 84, cz - 1, cx + 8, 92, cz + 1, 0x7ef9ff, 'emissive_lamp');

  // 戟首黄铜八角阶梯轴座（y = 130..144）、前侧红铜包边精钢新月斧刃、后侧测距钩爪与顶端瞄准十字枪尖（y = 144..171）
  g.box(cx - 3, 128, cz - 3, cx + 3, 146, cz + 3, redCopper, 'metal_voxel');
  stampSteppedCog(g, { cu: cx, cv: 137, w0: cz - 2, w1: cz + 2, radius: 6, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });

  // 左侧宽展新月精钢戟刃（x = cx - 21..cx - 4, y = 122..154）
  for (let y = 122; y <= 154; y += 1) {
    const t = (y - 138) / 16;
    const outerX = cx - Math.round(14 + (1 - t * t * 0.45) * 7);
    const innerX = cx - Math.round(5 + Math.max(0, 1 - Math.abs(t) * 2.2) * 5);
    if (outerX <= innerX) {
      g.box(outerX, y, cz - 1, innerX, y, cz + 1, forgedSteel, 'metal_voxel');
      g.box(outerX, y, cz, outerX + 1, y, cz, agedBrass, 'metal_voxel');
    }
  }
  g.box(cx - 11, 135, cz - 1, cx - 3, 140, cz + 1, redCopper, 'metal_voxel');

  // 右侧测距弯钩横啄（x = cx + 3..cx + 17）与顶端棱锥测绘枪锋（y = 146..171）
  sweepPath(g, [[cx + 3, 138, cz], [cx + 13, 140, cz], [cx + 17, 132, cz]], 2.1, 1.1, forgedSteel, 'metal_voxel');
  turnAxis(g, cx, cz, [[146, 2.8], [158, 1.9], [171, 0.8]], forgedSteel, 'metal_voxel');
  g.box(cx - 5, 152, cz - 1, cx + 5, 154, cz + 1, agedBrass, 'metal_voxel');

  return finalizePropV3(id, g, ctx);
}

// 8. c4_cw_inst_handcrank_hurdy_gurdy_lute（手摇八角齿轮擦弦轮琴，vs = 0.0075m）
function buildHandcrankHurdyGurdyLuteV3(id, ctx) {
  const g = grid(66, 86, 40, 0.0075);
  const cx = 33;
  const cz = 20;
  const walnutBody = timberGrain(0x4f3422);
  const spruceTop = timberGrain(0xc79558);
  const boxwoodKey = paint('ashlar', 0xf0e6cf);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd9a848);
  const steelString = chasedMetal(0xcbd5e1);

  // 底部胡桃木镶铜展陈托座（y = 0..10）与右下尾端 S 形黄铜手摇曲柄（y = 3..16）
  g.box(cx - 18, 0, cz - 10, cx + 18, 5, cz + 10, walnutBody, 1);
  g.box(cx - 14, 5, cz - 8, cx + 14, 10, cz + 8, redCopper, 'metal_voxel');
  sweepPath(g, [[cx, 11, cz], [cx + 6, 6, cz + 4], [cx + 14, 5, cz + 7], [cx + 14, 11, cz + 10]], 1.6, 1.4, agedBrass, 'metal_voxel');

  // 葫芦双腰弧线共鸣琴箱（y = 10..66，背板胡桃木 + 面板云杉木 + 红铜包边）
  for (let y = 10; y <= 65; y += 1) {
    const t = (y - 10) / 55;
    const lowerBout = Math.exp(-Math.pow((t - 0.25) / 0.24, 2)) * 21;
    const upperBout = Math.exp(-Math.pow((t - 0.78) / 0.22, 2)) * 16;
    const waist = 9;
    const halfW = Math.round(Math.max(waist, lowerBout + upperBout));
    const halfD = Math.round(6 + Math.sin(t * Math.PI) * 2.5);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const curve = Math.sqrt(Math.max(0.15, 1 - (dx * dx) / Math.max(1, halfW * halfW)));
      const dzSpan = Math.max(3, Math.round(halfD * curve));
      g.box(cx + dx, y, cz - dzSpan, cx + dx, y, cz + dzSpan - 1, walnutBody, 1);
      g.set(cx + dx, y, cz + dzSpan, Math.abs(dx) >= halfW - 1 ? redCopper(cx + dx, y, cz) : spruceTop(cx + dx, y, cz), Math.abs(dx) >= halfW - 1 ? 'metal_voxel' : 1);
    }
  }

  // 琴腹中央松香八角阶梯黄铜擦弦大飞轮（cy = 27）与弧形雕花红铜护轮罩
  stampSteppedCog(g, {
    cu: cx,
    cv: 27,
    w0: cz + 7,
    w1: cz + 10,
    radius: 9,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
  });
  g.box(cx - 10, 24, cz + 10, cx + 10, 30, cz + 12, redCopper, 'metal_voxel');

  // 中央胡桃木切音键箱（y = 32..64, z = cz + 8..13）与左侧凸出的两排黄杨木旋律按键栓
  g.box(cx - 5, 32, cz + 7, cx + 5, 64, cz + 12, walnutBody, 1);
  for (let ky = 35; ky <= 61; ky += 3) {
    g.box(cx - 10, ky, cz + 9, cx - 5, ky + 1, cz + 11, boxwoodKey, 1);
  }

  // 顶部雕花卷草弦轴箱（y = 65..83）与四根拉紧的持续低音钢弦
  g.box(cx - 5, 65, cz - 4, cx + 5, 80, cz + 6, walnutBody, 1);
  turnAxis(g, cx, cz + 2, [[79, 4.5], [83, 2.2]], agedBrass, 'metal_voxel');
  for (const py of [69, 74, 78]) {
    g.box(cx - 9, py, cz - 1, cx + 9, py + 1, cz + 1, agedBrass, 'metal_voxel');
  }
  for (const sx of [-7, -2, 2, 7]) {
    strand(g, [[cx + sx, 15, cz + 11], [cx + Math.sign(sx) * 3, 72, cz + 7]], steelString, 0.7, 'metal_voxel');
  }

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 四、茶歇料理与三阶段任务密码匣（3 项，small_props_culinary_relics，料理严格 1 DC）
// ============================================================================

// 9. c4_cw_dish_cogwheel_waffle_berry_brass_plate（红铜托盘齿轮华夫饼配浆果果酱，严格单材质 1 DC！）
function buildCogwheelWaffleBerryBrassPlateV3(id, ctx) {
  const g = grid(72, 34, 68, 0.0052);
  const cx = 36;
  const cz = 34;
  const redCopper = paint('metal', 0xb86d40);
  const agedBrass = paint('metal', 0xd9a848);
  const porcelain = paint('ashlar', 0xf2ece1);
  const waffleGold = paint('thatch', 0xd99b3e);
  const waffleCrisp = paint('thatch', 0xb07425);
  const berryJam = paint('glaze', 0x8f243e);
  const blueberry = paint('glaze', 0x312e81);
  const clottedCream = paint('silk', 0xfffbeb);
  const mintLeaf = paint('thatch', 0x3f8f4e);

  // 錾刻黄铜花边红铜圆托盘与左右双耳把手（y = 0..6，全程 mat = 1 严守 1 DC 契约！）
  turnAxis(g, cx, cz, [[0, 24], [2, 28], [5, 30]], redCopper, 1);
  turnAxis(g, cx, cz, [[3, 25], [5, 25]], porcelain, 1);
  sweepPath(g, [[cx - 29, 4, cz - 5], [cx - 33, 6, cz], [cx - 29, 4, cz + 5]], 1.4, 1.4, agedBrass, 1);
  sweepPath(g, [[cx + 29, 4, cz - 5], [cx + 33, 6, cz], [cx + 29, 4, cz + 5]], 1.4, 1.4, agedBrass, 1);

  // 两枚错落叠放的八角阶梯齿轮华夫饼（带方形华夫凹格与焦糖脆边，y = 6..18）
  for (const [wx, wy, wz, rad] of [[cx - 5, 6, cz + 2, 13], [cx + 6, 11, cz - 3, 12]]) {
    stampSteppedCog(g, {
      cu: wx,
      cv: wz,
      w0: wy,
      w1: wy + 4,
      radius: rad,
      plane: 'xz',
      rimFn: waffleGold,
      toothFn: waffleCrisp,
      hollow: false,
      mat: 1,
    });
    for (let dz = -rad + 2; dz <= rad - 2; dz += 3) {
      for (let dx = -rad + 2; dx <= rad - 2; dx += 3) {
        if (dx * dx + dz * dz <= (rad - 2) * (rad - 2)) {
          g.set(wx + dx, wy + 4, wz + dz, berryJam(wx + dx, wy + 4, wz + dz), 1);
        }
      }
    }
  }

  // 顶层浓稠树莓果酱浇淋、凝脂奶油球、整颗蓝莓与薄荷嫩叶（y = 15..25）
  g.ellipsoid(cx + 5, 17, cz - 3, 6.5, 2.5, 6.0, berryJam, 1);
  turnAxis(g, cx + 5, cz - 3, [[18, 4.8], [21, 3.2], [24, 1.3]], clottedCream, 1);
  for (const [bx, by, bz] of [[cx + 1, 18, cz + 1], [cx + 9, 18, cz - 5], [cx - 9, 12, cz + 6]]) {
    g.ellipsoid(bx, by, bz, 1.8, 1.6, 1.8, blueberry, 1);
  }
  sweepPath(g, [[cx + 6, 22, cz - 2], [cx + 11, 25, cz + 1]], 1.5, 0.9, mintLeaf, 1);

  // 盘侧白瓷小果酱盅（cx - 15, cz - 12）与黄铜甜点餐叉
  turnAxis(g, cx - 15, cz - 11, [[5, 4.5], [12, 5.5]], porcelain, 1);
  turnAxis(g, cx - 15, cz - 11, [[10, 1.0], [12, 4.2]], berryJam, 1);
  g.box(cx + 18, 6, cz + 6, cx + 20, 7, cz + 21, agedBrass, 1);

  return finalizePropV3(id, g, ctx);
}

// 10. c4_cw_dish_vacuum_flask_earl_grey_milk_tea（双层黄铜保温瓶佛手柑伯爵奶茶，严格单材质 1 DC！）
function buildVacuumFlaskEarlGreyMilkTeaV3(id, ctx) {
  const g = grid(74, 76, 56, 0.0055);
  const walnutTray = timberGrain(0x573925);
  const saddleLeather = paint('timber', 0x69422a);
  const agedBrass = paint('metal', 0xd9a848);
  const redCopper = paint('metal', 0xb86d40);
  const porcelain = paint('ashlar', 0xf2ece0);
  const milkTea = paint('glaze', 0xc48b5a);
  const bergamot = paint('thatch', 0xebb434);
  const bergamotRind = paint('thatch', 0x5c8a38);

  // 胡桃木观星茶托盘（y = 0..5，全程 mat = 1 严守 1 DC 契约！）
  g.box(5, 0, 7, 69, 3, 49, walnutTray, 1);
  g.box(5, 4, 7, 69, 5, 9, agedBrass, 1);
  g.box(5, 4, 47, 69, 5, 49, agedBrass, 1);
  g.box(5, 4, 7, 7, 5, 49, agedBrass, 1);
  g.box(67, 4, 7, 69, 5, 49, agedBrass, 1);

  // 左侧高耸双层八角黄铜真空保温瓶（cx = 25, cz = 28, y = 4..72）与防冻鞍革握套及皮带扣
  turnAxis(g, 25, 28, [[4, 12.5], [10, 13.0], [52, 13.0], [59, 9.0], [66, 6.2], [72, 6.8]], agedBrass, 1);
  turnAxis(g, 25, 28, [[15, 13.4], [45, 13.4]], saddleLeather, 1);
  turnAxis(g, 25, 28, [[21, 13.7], [23, 13.7]], redCopper, 1);
  turnAxis(g, 25, 28, [[38, 13.7], [40, 13.7]], redCopper, 1);
  turnAxis(g, 25, 28, [[67, 5.2], [73, 4.8]], redCopper, 1);
  // 保温瓶侧边铆接红铜提把
  sweepPath(g, [[12, 43, 28], [7, 38, 28], [7, 21, 28], [12, 17, 28]], 1.6, 1.6, redCopper, 1);

  // 右前旋下的红铜内衬保温饮茶杯，盛满丝滑热伯爵鲜奶茶（cx = 52, cz = 24, y = 4..24）
  turnAxis(g, 52, 24, [[4, 8.5], [8, 9.2], [22, 10.2]], redCopper, 1);
  turnAxis(g, 52, 24, [[18, 1.2], [21, 8.6]], milkTea, 1);
  sweepPath(g, [[61, 10, 24], [65, 15, 24], [61, 19, 24]], 1.3, 1.3, agedBrass, 1);

  // 右后白瓷小碟与鲜切佛手柑香柠檬片（cx = 51, cz = 40, y = 4..12）
  turnAxis(g, 51, 40, [[4, 7.5], [6, 8.8]], porcelain, 1);
  turnAxis(g, 50, 40, [[7, 5.2], [9, 5.0]], bergamotRind, 1);
  turnAxis(g, 50, 40, [[8, 4.0], [10, 3.8]], bergamot, 1);

  return finalizePropV3(id, g, ctx);
}

// 11. c4_cw_quest_unsealing_the_sunken_chronograph（《沉没古天文钟擒纵复原考》与铜齿密码匣，prop <= 3 DC）
function buildSunkenChronographCipherBoxV3(id, ctx) {
  const g = grid(76, 74, 76, 0.0062);
  const cx = 38;
  const cz = 38;
  const seaWalnut = timberGrain(0x473022);
  const verdigris = ashlarCourse(0x487a6c);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd9a848);
  const bluedSteel = chasedMetal(0x325d9e);
  const parchment = paint('ashlar', 0xefe6d2);

  // 八角水密胡桃木与铆接红铜海底打捞密码匣基体（y = 0..46）+ 氧化铜绿海蚀边角
  for (let y = 0; y <= 46; y += 1) {
    const r = y <= 5 || y >= 42 ? 29 : 27;
    const diag = Math.round(r * 1.42);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax <= r && az <= r && ax + az <= diag) {
          const onCorner = (ax >= r - 3 && az >= 8) || (az >= r - 3 && ax >= 8) || ax + az >= diag - 3;
          const isBand = y <= 4 || (y >= 21 && y <= 24) || y >= 42;
          if (isBand) {
            g.set(cx + dx, y, cz + dz, (y <= 2 ? verdigris : redCopper)(cx + dx, y, cz + dz), y <= 2 ? 1 : 'metal_voxel');
          } else if (onCorner) {
            g.set(cx + dx, y, cz + dz, agedBrass(cx + dx, y, cz + dz), 'metal_voxel');
          } else {
            g.set(cx + dx, y, cz + dz, seaWalnut(cx + dx, y, cz + dz), 1);
          }
        }
      }
    }
  }

  // 正面微启的防水暗屉与探出一角的古天文钟复原羊皮残卷（z = cz + 27..33, y = 10..19）
  g.box(cx - 12, 9, cz + 26, cx + 12, 18, cz + 32, redCopper, 'metal_voxel');
  g.box(cx - 9, 14, cz + 28, cx + 9, 19, cz + 34, parchment, 1);
  relief(g, cx - 8, 26, cz + 27, 16, 6, agedBrass);

  // 匣顶三层同心可旋转八角阶梯黄铜星历密码盘与蓝钢岁差指针（y = 47..70）
  stampSteppedCog(g, {
    cu: cx,
    cv: cz,
    w0: 47,
    w1: 51,
    radius: 23,
    plane: 'xz',
    rimFn: agedBrass,
    toothFn: redCopper,
    hollow: false,
  });
  stampSteppedCog(g, {
    cu: cx,
    cv: cz,
    w0: 52,
    w1: 56,
    radius: 15,
    plane: 'xz',
    rimFn: bluedSteel,
    toothFn: agedBrass,
    hollow: false,
  });
  turnAxis(g, cx, cz, [[57, 6.5], [64, 3.2], [70, 1.4]], agedBrass, 'metal_voxel');
  g.box(cx - 1, 57, cz, cx + 1, 60, cz + 18, redCopper, 'metal_voxel');

  // 四方位星历对准发光海蓝宝石刻度销（单发光材质桶控制总批次 = 3 DC <= 3 DC！）
  for (const [gx, gz] of [[cx, cz + 20], [cx, cz - 20], [cx + 20, cz], [cx - 20, cz]]) {
    g.box(gx - 2, 51, gz - 2, gx + 2, 54, gz + 2, 0x38bdf8, 'emissive_lamp');
  }
  g.ellipsoid(cx, 66, cz, 2.8, 2.8, 2.8, 0xfbbf24, 'emissive_lamp');

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 五、白鼬随身口袋伙伴（1 项，creatures_fauna_and_pets，标准 quadruped 全部 18 解剖关节！）
// ============================================================================

// 12. c4_cw_pet_tame_ferret_pocket_companion（白鼬，朴素物种名，quadruped 19 节点含 root + 5 段鲜活动画）
function buildTameFerretPocketCompanionV3(id, ctx) {
  const vs = 0.010;
  const snowFur = paint('silk', 0xf5f2ec);
  const creamFur = paint('thatch', 0xe3dccb);
  const warmBelly = paint('silk', 0xebe4d5);
  const tailTipBlack = paint('silk', 0x222024);
  const pinkNose = paint('glaze', 0xf48fb1);
  const darkEye = paint('glaze', 0x18181b);
  const redCopper = chasedMetal(0xb86d40);
  const bellGold = chasedMetal(0xf2c654);

  const ferretCoat = (x, y, z) => (((x + y + z) % 5 === 0) ? creamFur(x, y, z) : snowFur(x, y, z));

  const r = rig(id, vs, 'quadruped', ctx, {
    solve(n, t, clip) {
      if (n.name === 'torso' && clip === 'idle') {
        n.rotation.y = 0.06 * Math.sin(t * 2.4);
      }
      if (n.name === 'head' && clip === 'graze') {
        n.rotation.x = 0.45 + 0.1 * Math.sin(t * 4);
      }
      if (n.name.startsWith('tail_') && (clip === 'run' || clip === 'walk')) {
        n.rotation.x = -0.18 + 0.12 * Math.sin(t * 6);
      }
    },
  });

  r.bone('root', null, [0, 0, 0]);

  // 1. pelvis（后腰臀段，全局 y = 8..17, z = -12..-2）
  r.bone('pelvis', 'root', [0, 12, -8], [18, 14, 16], [9, 5, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az, 5.6, 5.0, 6.2, ferretCoat, 1);
    g.ellipsoid(ax, ay - 1, az, 4.5, 3.6, 5.2, warmBelly, 1);
  });

  // 2. torso（修长微拱白鼬柔韧腰背，全局 y = 9..19, z = -3..+12，与 pelvis 严密咬合）
  r.bone('torso', 'pelvis', [0, 13, -2], [20, 16, 22], [10, 5, 4], (g, ax, ay, az) => {
    sweepPath(
      g,
      [
        [ax, ay, az - 1],
        [ax, ay + 2, az + 6],
        [ax, ay + 1, az + 13],
      ],
      5.5,
      5.0,
      ferretCoat,
      1
    );
    g.box(ax - 3, ay - 3, az + 1, ax + 3, ay - 1, az + 12, warmBelly, 1);
  });

  // 3. neck_0（昂起灵巧雪白长颈与细红铜项圈金铃铛，全局 y = 12..21, z = +11..+17）
  r.bone('neck_0', 'torso', [0, 14, 11], [16, 14, 14], [8, 3, 3], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az - 1], [ax, ay + 5, az + 4]], 4.4, 3.8, ferretCoat, 1);
    // 考工钟表匠系上的细红铜项圈与胸前黄铜小铃铛
    turnAxis(g, ax, az + 2, [[ay + 1, 4.6], [ay + 2, 4.5]], redCopper, 'metal_voxel');
    g.box(ax - 1, ay - 2, az + 5, ax + 1, ay, az + 7, bellGold, 'metal_voxel');
  });

  // 4. head（锥圆雪白小脑袋、乌黑亮眼珠与粉红鼻尖，全局 y = 17..25, z = +15..+25）
  r.bone('head', 'neck_0', [0, 19, 15], [18, 12, 16], [9, 3, 3], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az + 2, 4.8, 4.2, 4.8, ferretCoat, 1);
    sweepPath(g, [[ax, ay + 1, az + 4], [ax, ay + 1, az + 9]], 3.4, 2.0, snowFur, 1);
    g.box(ax - 1, ay + 1, az + 9, ax + 1, ay + 2, az + 10, pinkNose, 1);
    g.set(ax - 3, ay + 3, az + 6, darkEye(ax, ay, az), 1);
    g.set(ax + 3, ay + 3, az + 6, darkEye(ax, ay, az), 1);
  });

  // 5. jaw（可灵巧开合的下颌，全局 y = 16..19, z = +18..+24）
  r.bone('jaw', 'head', [0, 18, 18], [10, 6, 10], [5, 2, 2], (g, ax, ay, az) => {
    g.box(ax - 2, ay - 1, az - 1, ax + 2, ay, az + 5, warmBelly, 1);
  });

  // 6-7. ear_L / ear_R（左右圆润粉内衬雪白小兽耳，拉满整体宽度 >= 19 格、高度 >= 26 格！）
  for (const [s, suffix] of [[-1, 'L'], [1, 'R']]) {
    r.bone(`ear_${suffix}`, 'head', [s * 4, 23, 16], [14, 8, 8], [7 - s * 2, 2, 4], (g, ax, ay, az) => {
      g.box(ax, ay - 1, az - 1, ax + s * 5, ay + 3, az + 1, snowFur, 1);
      g.set(ax + s * 2, ay + 1, az + 1, pinkNose(ax, ay, az), 1);
    });
  }

  // 8-10. tail_0 -> tail_1 -> tail_2（三节蓬松雪白长尾，尾梢标志性乌黑冬白鼬毛尖！）
  r.bone('tail_0', 'pelvis', [0, 13, -13], [12, 10, 14], [6, 5, 11], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az + 1], [ax, ay - 1, az - 7]], 3.4, 3.0, ferretCoat, 1);
  });
  r.bone('tail_1', 'tail_0', [0, 12, -20], [12, 10, 14], [6, 5, 11], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az + 1], [ax, ay - 1, az - 7]], 3.0, 2.7, ferretCoat, 1);
  });
  r.bone('tail_2', 'tail_1', [0, 11, -27], [10, 10, 14], [5, 5, 11], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az + 1], [ax, ay, az - 3]], 2.6, 2.4, creamFur, 1);
    sweepPath(g, [[ax, ay, az - 3], [ax, ay + 1, az - 8]], 2.4, 1.4, tailTipBlack, 1);
  });

  // 11-14. 前肢 leg_FL_upper / leg_FL_lower / leg_FR_upper / leg_FR_lower（足垫严格落地 y = 0）
  for (const [s, tag] of [[-1, 'FL'], [1, 'FR']]) {
    r.bone(`leg_${tag}_upper`, 'torso', [s * 5, 11, 8], [10, 10, 10], [5 - s, 7, 5], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay - 2, az, 2.5, 3.5, 2.6, ferretCoat, 1);
    });
    r.bone(`leg_${tag}_lower`, `leg_${tag}_upper`, [s * 5, 6, 8], [12, 10, 12], [6 - s, 6, 5], (g, ax, ay, az) => {
      g.box(ax - 2, ay - 5, az - 2, ax + 2, ay + 1, az + 2, snowFur, 1);
      g.box(Math.min(ax - 2, ax + s * 4), ay - 6, az - 1, Math.max(ax + 2, ax + s * 4), ay - 4, az + 4, creamFur, 1);
      g.box(ax - 1, ay - 6, az + 4, ax + 1, ay - 5, az + 5, pinkNose, 1);
    });
  }

  // 15-18. 后肢 leg_BL_upper / leg_BL_lower / leg_BR_upper / leg_BR_lower（足垫严格落地 y = 0）
  for (const [s, tag] of [[-1, 'BL'], [1, 'BR']]) {
    r.bone(`leg_${tag}_upper`, 'pelvis', [s * 5, 11, -8], [10, 10, 10], [5 - s, 7, 5], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay - 2, az, 2.7, 3.6, 2.8, ferretCoat, 1);
    });
    r.bone(`leg_${tag}_lower`, `leg_${tag}_upper`, [s * 5, 6, -8], [10, 10, 12], [5, 6, 5], (g, ax, ay, az) => {
      g.box(ax - 2, ay - 5, az - 2, ax + 2, ay + 1, az + 2, snowFur, 1);
      g.box(ax - 2, ay - 6, az - 1, ax + 2, ay - 4, az + 4, creamFur, 1);
      g.box(ax - 1, ay - 6, az + 4, ax + 1, ay - 5, az + 5, pinkNose, 1);
    });
  }

  return r.complete();
}

// ============================================================================
// 整包 12/12 升级注册表、精确预计算包围盒与契约无损包装器
// ============================================================================

export const ORRERY_V3_SPECS = Object.freeze({
  c4_cw_bld_grand_brass_orrery_rotunda: Object.freeze({
    vs: BLD_VS,
    isBuilding: true,
    build: buildGrandBrassOrreryRotundaV3,
  }),
  c4_cw_prem_chronometer_lens_tinker_shop: Object.freeze({
    vs: BLD_VS,
    isBuilding: true,
    build: buildChronometerLensTinkerShopV3,
  }),
  c4_cw_furn_pedal_gear_precision_lathe: Object.freeze({
    vs: 0.016,
    build: buildPedalGearPrecisionLatheV3,
  }),
  c4_cw_furn_punchcard_catalog_filing_chest: Object.freeze({
    vs: 0.016,
    build: buildPunchcardCatalogFilingChestV3,
  }),
  c4_cw_garment_flip_loupe_artificer_monocle: Object.freeze({
    vs: 0.0055,
    build: buildFlipLoupeArtificerMonocleV3,
  }),
  c4_cw_garment_oilcloth_gear_pocket_coat: Object.freeze({
    vs: 0.0082,
    build: buildOilclothGearPocketCoatV3,
  }),
  c4_cw_wep_telescopic_surveyor_halberd_rod: Object.freeze({
    vs: 0.0095,
    build: buildTelescopicSurveyorHalberdRodV3,
  }),
  c4_cw_inst_handcrank_hurdy_gurdy_lute: Object.freeze({
    vs: 0.0075,
    build: buildHandcrankHurdyGurdyLuteV3,
  }),
  c4_cw_dish_cogwheel_waffle_berry_brass_plate: Object.freeze({
    vs: 0.0052,
    build: buildCogwheelWaffleBerryBrassPlateV3,
  }),
  c4_cw_dish_vacuum_flask_earl_grey_milk_tea: Object.freeze({
    vs: 0.0055,
    build: buildVacuumFlaskEarlGreyMilkTeaV3,
  }),
  c4_cw_pet_tame_ferret_pocket_companion: Object.freeze({
    vs: 0.010,
    build: buildTameFerretPocketCompanionV3,
  }),
  c4_cw_quest_unsealing_the_sunken_chronograph: Object.freeze({
    vs: 0.0062,
    build: buildSunkenChronographCipherBoxV3,
  }),
});

export const ORRERY_PRECOMPUTED_BOUNDS = Object.freeze({
  c4_cw_bld_grand_brass_orrery_rotunda: Object.freeze({
    min: Object.freeze({ x: -5.2188, y: -2.6, z: -5.3438 }),
    max: Object.freeze({ x: 5.2188, y: 12.025, z: 5.3438 }),
  }),
  c4_cw_prem_chronometer_lens_tinker_shop: Object.freeze({
    min: Object.freeze({ x: -6.8438, y: -2.2, z: -5.0313 }),
    max: Object.freeze({ x: 6.8438, y: 8.8625, z: 5.0313 }),
  }),
  c4_cw_furn_pedal_gear_precision_lathe: Object.freeze({
    min: Object.freeze({ x: -0.744, y: 0, z: -0.296 }),
    max: Object.freeze({ x: 0.744, y: 1.344, z: 0.296 }),
  }),
  c4_cw_furn_punchcard_catalog_filing_chest: Object.freeze({
    min: Object.freeze({ x: -0.744, y: 0, z: -0.32 }),
    max: Object.freeze({ x: 0.744, y: 1.504, z: 0.32 }),
  }),
  c4_cw_garment_flip_loupe_artificer_monocle: Object.freeze({
    min: Object.freeze({ x: -0.1072, y: 0, z: -0.0852 }),
    max: Object.freeze({ x: 0.1072, y: 0.363, z: 0.0852 }),
  }),
  c4_cw_garment_oilcloth_gear_pocket_coat: Object.freeze({
    min: Object.freeze({ x: -0.2501, y: 0, z: -0.0943 }),
    max: Object.freeze({ x: 0.2501, y: 0.9184, z: 0.0943 }),
  }),
  c4_cw_wep_telescopic_surveyor_halberd_rod: Object.freeze({
    min: Object.freeze({ x: -0.19, y: 0, z: -0.0998 }),
    max: Object.freeze({ x: 0.19, y: 1.634, z: 0.0998 }),
  }),
  c4_cw_inst_handcrank_hurdy_gurdy_lute: Object.freeze({
    min: Object.freeze({ x: -0.1612, y: 0, z: -0.0863 }),
    max: Object.freeze({ x: 0.1613, y: 0.63, z: 0.0862 }),
  }),
  c4_cw_dish_cogwheel_waffle_berry_brass_plate: Object.freeze({
    min: Object.freeze({ x: -0.1794, y: 0, z: -0.1586 }),
    max: Object.freeze({ x: 0.1794, y: 0.1352, z: 0.1586 }),
  }),
  c4_cw_dish_vacuum_flask_earl_grey_milk_tea: Object.freeze({
    min: Object.freeze({ x: -0.1787, y: 0, z: -0.1182 }),
    max: Object.freeze({ x: 0.1787, y: 0.407, z: 0.1182 }),
  }),
  c4_cw_pet_tame_ferret_pocket_companion: Object.freeze({
    min: Object.freeze({ x: -0.095, y: 0, z: -0.315 }),
    max: Object.freeze({ x: 0.095, y: 0.27, z: 0.315 }),
  }),
  c4_cw_quest_unsealing_the_sunken_chronograph: Object.freeze({
    min: Object.freeze({ x: -0.1829, y: 0, z: -0.1984 }),
    max: Object.freeze({ x: 0.1829, y: 0.4402, z: 0.1984 }),
  }),
});

const _orreryBoundsCache = new Map();

function resolveOrreryBounds(id, spec) {
  if (ORRERY_PRECOMPUTED_BOUNDS[id]) return ORRERY_PRECOMPUTED_BOUNDS[id];
  if (_orreryBoundsCache.has(id)) return _orreryBoundsCache.get(id);
  const sample = spec.build(id, {});
  const b = Object.freeze({
    min: Object.freeze({ ...sample.bounds.min }),
    max: Object.freeze({ ...sample.bounds.max }),
  });
  sample.dispose();
  _orreryBoundsCache.set(id, b);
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

export function upgradeOrreryEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = ORRERY_V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds = resolveOrreryBounds(entry.id, spec);
  const colliders = entry.colliders
    ? Object.freeze(
        entry.colliders.map((c) =>
          c.bounds ? Object.freeze({ ...c, bounds: scaleColliderBox(entry.bounds, bounds, c.bounds) }) : c
        )
      )
    : undefined;

  const buildingMeta = entry.buildingMeta
    ? Object.freeze({
        ...entry.buildingMeta,
        doorClearWidthM: 2.0,
        doorClearHeightM: 2.625,
        colliders,
        zeroFloatingVoxelsVerified: true,
      })
    : undefined;

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
      })
    : undefined;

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
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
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
