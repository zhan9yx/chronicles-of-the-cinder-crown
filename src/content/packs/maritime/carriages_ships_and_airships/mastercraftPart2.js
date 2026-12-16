/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/mastercraftPart2.js
 * 车马舰船与浮空飞艇大包下篇（后十四艘航海河运船只与浮空飞艇滑翔舟 V3 精雕实现 -> 整包 28/28 全量收官）
 * 严格保持黄金标杆 merchantWagon.js 与上篇 mastercraftPart1.js 零改动：
 *   一、八艘吃水龙骨水运舰船（北境战长船、平底运粮驳、银镜湖画舫、双体捕鱼船、乌篷渡客舟、灯塔巡逻艇、打捞绞盘船、蒸汽明轮船）
 *   二、六艘接地停泊浮空飞艇与滑翔飞行器（双桨魔导艇、彩绸热气球、风帆滑翔舟、齿轮观测艇、双翼巡山艇、礼宾浮空舫）
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_07_veh_inland_flatbottom_grainbarge.js';
import * as _atFwMod1 from './at2_07_veh_royal_ceremonial_skybarge.js';
import { upgrade as _wtHmUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _wtHmMod0 from './hm_02_steam_paddlewheel_riverboat.js';

const MAT_SOLID = 1;
const MAT_METAL = 'forged_hardware';
const MAT_GLOW = 'emissive_lantern';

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

function timberGrain(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function forgedMetal(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.86));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? m0(x, y, z) : m1(x, y, z));
}

function turnAxisY(g, cx, cz, profile, colorFn, mat = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = Math.max(0.7, r0 + (r1 - r0) * t);
      g.ellipsoid(cx, y, cz, r, 0.65, r, colorFn, mat);
    }
  }
}

function stampLantern(g, lx, ly, lz, metalFn, glowFn) {
  g.box(lx - 2, ly - 1, lz - 2, lx + 2, ly - 1, lz + 2, metalFn, MAT_METAL);
  g.box(lx - 1, ly, lz - 1, lx + 1, ly + 4, lz + 1, glowFn, MAT_GLOW);
  g.box(lx - 2, ly + 5, lz - 2, lx + 2, ly + 6, lz + 2, metalFn, MAT_METAL);
}

function stampSpokedWheelX(g, x0, x1, cy, cz, radius, spokeCount, rimFn, felloeFn, spokeFn, hubFn) {
  const xm = Math.round((x0 + x1) * 0.5);
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i * Math.PI * 2) / spokeCount;
    strand(
      g,
      [
        [xm, cy, cz],
        [xm, Math.round(cy + (radius - 2) * Math.sin(ang)), Math.round(cz + (radius - 2) * Math.cos(ang))],
      ],
      spokeFn,
      0.95,
      MAT_SOLID
    );
  }
  const ir = Math.ceil(radius) + 1;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d >= radius - 2.3 && d <= radius + 0.45) {
        const onOuter = d >= radius - 0.9;
        const py = clampIdx(cy + dy, 0, g.dimY - 1);
        const pz = clampIdx(cz + dz, 0, g.dimZ - 1);
        g.box(x0, py, pz, x1, py, pz, onOuter ? rimFn : felloeFn, onOuter ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  g.ellipsoid(xm, cy, cz, Math.max(2.0, (x1 - x0) * 0.8 + 1.4), 3.0, 3.0, hubFn, MAT_METAL);
}

function sculptWatercraftHull(g, {
  cx,
  zStern,
  zBow,
  draftY,
  deckY,
  maxHalfBeam,
  doubleEnded = false,
  flatBottom = false,
  sternSheer = 4,
  bowSheer = 5,
  keelFn,
  lowerFn,
  hullMainFn,
  hullAltFn,
  waleFn,
  deckFn,
}) {
  const len = zBow - zStern;
  for (let z = zStern; z <= zBow; z += 1) {
    const u = (z - zStern) / Math.max(1, len);
    let beamProfile;
    if (flatBottom) {
      beamProfile = u < 0.14 ? 0.58 + (u / 0.14) * 0.42 : u > 0.84 ? 0.55 + ((1 - u) / 0.16) * 0.45 : 1.0;
    } else if (doubleEnded) {
      beamProfile = Math.sin(Math.pow(u, 0.86) * Math.PI);
    } else {
      beamProfile = u < 0.24 ? 0.66 + (u / 0.24) * 0.34 : Math.sin(Math.pow(1 - (u - 0.24) / 0.76, 0.8) * Math.PI * 0.5);
    }
    const sheer = Math.round(
      Math.pow(Math.max(0, 0.26 - u) * 3.8, 2) * sternSheer +
      Math.pow(Math.max(0, u - 0.72) * 3.5, 2) * bowSheer
    );
    const keelRise = (!flatBottom && u > 0.85)
      ? Math.round(Math.pow((u - 0.85) / 0.15, 2) * Math.max(1, draftY - 3))
      : (doubleEnded && u < 0.15)
        ? Math.round(Math.pow((0.15 - u) / 0.15, 2) * Math.max(1, draftY - 3))
        : 0;
    const localDeckY = deckY + Math.floor(sheer * 0.45);
    const bulwarkTop = deckY + 4 + sheer;
    const halfB = Math.max(2, Math.round(2 + beamProfile * (maxHalfBeam - 2)));

    for (let y = keelRise; y <= bulwarkTop; y += 1) {
      const vt = Math.min(1, (y - keelRise) / Math.max(1, deckY - keelRise));
      const flareExp = flatBottom ? 0.25 : 0.62;
      const hw = (!flatBottom && y <= keelRise + 1)
        ? 1
        : Math.max(1, Math.round(1 + Math.pow(vt, flareExp) * (halfB - 1)));
      for (let dx = -hw; dx <= hw; dx += 1) {
        const adx = Math.abs(dx);
        const isShell = y <= keelRise + 2 || adx >= hw - 2 || z <= zStern + 2 || z >= zBow - 2;
        const isDeck = y >= localDeckY - 2 && y <= localDeckY;
        if (!isShell && !isDeck) continue;

        let col;
        if (isDeck && adx < hw - 2 && z > zStern + 2 && z < zBow - 2) {
          col = deckFn;
        } else if (y <= keelRise + 2) {
          col = keelFn;
        } else if (y < draftY) {
          col = lowerFn;
        } else if (y === draftY || y === bulwarkTop) {
          col = waleFn;
        } else {
          col = ((y >> 2) & 1) === 0 ? hullMainFn : hullAltFn;
        }
        g.set(cx + dx, y, z, col(cx + dx, y, z));
      }
    }
  }
}

/**
 * 雕刻流线纺锤形飞艇主气囊与立体金属箍带（纵向沿 Z 轴）
 */
function sculptDirigibleEnvelopeZ(g, {
  cx,
  cy,
  zTail,
  zNose,
  rxMax,
  ryMax,
  goreFns,
  ribFn,
  ribMat = MAT_METAL,
  ribSpacing = 14,
}) {
  const len = zNose - zTail;
  for (let z = zTail; z <= zNose; z += 1) {
    const u = (z - zTail) / Math.max(1, len);
    const prof = u < 0.58
      ? Math.pow(Math.sin((u / 0.58) * Math.PI * 0.5), 0.72)
      : Math.pow(Math.cos(((u - 0.58) / 0.42) * Math.PI * 0.5), 0.78);
    const rx = Math.max(2.0, rxMax * prof);
    const ry = Math.max(2.0, ryMax * prof);
    const ix = Math.ceil(rx) + 1;
    const iy = Math.ceil(ry) + 1;
    const onRib = (z - zTail) % ribSpacing === 0;

    for (let dy = -iy; dy <= iy; dy += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = Math.hypot(dx / rx, dy / ry);
        if (d > 1.0 || (rx > 6.5 && ry > 6.5 && d < 0.66)) continue;
        const ang = Math.atan2(dy, dx) + Math.PI;
        const sector = Math.floor((ang / (Math.PI * 2)) * 12);
        const onSeam = Math.abs(((ang / (Math.PI * 2)) * 12) % 1) < 0.08;
        const px = cx + dx;
        const py = cy + dy;
        if ((onRib || onSeam) && d >= 0.90) {
          g.set(px, py, z, ribFn(px, py, z), ribMat);
        } else {
          const fn = goreFns[sector % goreFns.length];
          g.set(px, py, z, fn(px, py, z), MAT_SOLID);
        }
      }
    }
  }
}

function finalizeGroundedPart2(id, g, ctx, extra = {}) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, extra);
  h.object3D.prunedFloatingVoxelCount = pr.pruned;
  return h;
}

const MAT_ROTOR = 'paddlewheel_rotor';

function makeGridLocalMapperP2(g, vs, originY) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minVX) minVX = x;
          if (y < minVY) minVY = y;
          if (z < minVZ) minVZ = z;
          if (x > maxVX) maxVX = x;
          if (y > maxVY) maxVY = y;
          if (z > maxVZ) maxVZ = z;
        }
      }
    }
  }
  const midX = (minVX + maxVX + 1) * 0.5;
  const midZ = (minVZ + maxVZ + 1) * 0.5;
  const span = [maxVX - minVX + 1, maxVY - minVY + 1, maxVZ - minVZ + 1];
  return {
    span,
    beamM: +(span[0] * vs).toFixed(4),
    heightM: +(span[1] * vs).toFixed(4),
    lengthM: +(span[2] * vs).toFixed(4),
    toX: (gx) => +(((gx + 0.5 - midX) * vs).toFixed(4)),
    toY: (gy) => +(((gy + 0.5 - minVY) * vs + originY).toFixed(4)),
    toZ: (gz) => +(((gz + 0.5 - midZ) * vs).toFixed(4)),
  };
}

function makeWatercraftMetaP2(mapper, originY, propulsion, extra = {}) {
  const draftMeters = +(-originY).toFixed(4);
  const hullProfile = Object.freeze({
    lengthMeters: mapper.lengthM,
    beamMeters: mapper.beamM,
    draftMeters,
    waterlineY: 0,
  });
  const vehicleMeta = Object.freeze({
    kind: 'watercraft',
    propulsion,
    groundingMode: 'waterline',
    waterlineY: 0,
    draftMeters,
    lengthMeters: mapper.lengthM,
    beamMeters: mapper.beamM,
  });
  return {
    waterlineY: 0,
    groundingMode: 'waterline',
    hullProfile,
    vehicleMeta,
    ...extra,
  };
}

function finalizeSubmergedPart2(id, g, ctx, originY, extraFn = null) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const rawExtra = typeof extraFn === 'function' ? extraFn(makeGridLocalMapperP2(g, g.voxelSizeMeters, originY), g) : {};
  const { namedSubmeshes, ...extra } = rawExtra || {};
  const h = finish(id, g, ctx, extra);
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
    }
    if (namedSubmeshes && namedSubmeshes[buf.materialKey]) {
      const subName = namedSubmeshes[buf.materialKey];
      buf.name = subName;
      if (h.object3D.children?.[bi]) {
        h.object3D.children[bi].name = subName;
      }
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

// ============================================================================
// 一、八艘下沉吃水龙骨水运船只（realmGroup === 'seafaring', min.y < 0）
// ============================================================================

// 1. c11_veh_northland_keel_longship（北境战长船，vs = 0.028m，min.y = -0.336m）
function buildNorthlandKeelLongshipV3(id, ctx) {
  const vs = 0.028;
  const originY = -0.336; // 12 * 0.028m
  const g = grid(72, 120, 158, vs);
  const cx = 36;

  const tarKeel = timberGrain(0x261a13);
  const bogOak = timberGrain(0x3d281c);
  const clinkerOak = timberGrain(0x5e3e2a);
  const pinePlank = timberGrain(0x946442);
  const ashOar = timberGrain(0xc7aa7e);
  const crimsonSail = paint('silk', 0xb91c1c);
  const ivorySail = paint('silk', 0xf4efe4);
  const cobaltShield = paint('silk', 0x1e40af);
  const bronzeGold = forgedMetal(0xd99b26);
  const darkIron = forgedMetal(0x2b313d);
  const hempStay = paint('thatch', 0xb8a382);
  const emberEye = paint('glaze', 0xff9f1c);

  sculptWatercraftHull(g, {
    cx,
    zStern: 14,
    zBow: 144,
    draftY: 12,
    deckY: 22,
    maxHalfBeam: 18,
    doubleEnded: true,
    sternSheer: 6,
    bowSheer: 7,
    keelFn: tarKeel,
    lowerFn: bogOak,
    hullMainFn: clinkerOak,
    hullAltFn: bogOak,
    waleFn: bronzeGold,
    deckFn: pinePlank,
  });

  // 高昂弯曲盘龙战狼木雕船首像（z = 140..153, y = 26..58）与旋卷龙尾艉柱（z = 7..18, y = 26..52）
  strand(g, [[cx, 25, 141], [cx, 38, 149], [cx, 52, 152], [cx, 57, 146]], bogOak, 2.5);
  g.ellipsoid(cx, 56, 149, 3.2, 3.4, 4.6, bronzeGold, MAT_METAL);
  g.set(cx - 2, 57, 151, emberEye(cx, 57, 151), MAT_GLOW);
  g.set(cx + 2, 57, 151, emberEye(cx, 57, 151), MAT_GLOW);
  strand(g, [[cx, 25, 17], [cx, 38, 10], [cx, 50, 11], [cx, 48, 16]], bogOak, 2.3);

  // 划桨手横排坐凳、舷侧十四枚红蓝交替铁脐圆战盾与六对伸展白蜡木长划桨（拉满横向跨度 X >= 62！）
  for (let rz = 38; rz <= 118; rz += 16) {
    const u = (rz - 14) / 130;
    const hb = Math.max(6, Math.round(2 + Math.sin(Math.pow(u, 0.86) * Math.PI) * 16));
    g.box(cx - hb + 2, 23, rz - 1, cx + hb - 2, 25, rz + 1, pinePlank);
    for (const s of [-1, 1]) {
      const shieldFn = ((rz >> 4) & 1) === 0 ? crimsonSail : cobaltShield;
      g.box(cx + s * (hb - 1), 25, rz - 1, cx + s * hb, 27, rz + 1, bogOak);
      g.ellipsoid(cx + s * (hb + 1), 27, rz, 1.3, 4.2, 4.2, shieldFn);
      g.set(cx + s * (hb + 2), 27, rz, bronzeGold(cx, 27, rz), MAT_METAL);
      strand(g, [[cx + s * (hb - 1), 26, rz + 3], [cx + s * (hb + 14), 13, rz - 3]], ashOar, 1.1);
    }
  }
  // 右舷船尾侧挂巨型北境操舵桨与橡木舵耳座
  g.box(cx + 6, 24, 24, cx + 12, 28, 28, bogOak);
  strand(g, [[cx + 11, 28, 26], [cx + 15, 7, 17]], clinkerOak, 1.8);

  // 中央巨型松木主桅（z = 79, y = 10..115）、横帆桁杆与鼓风红白条纹北境大方帆（drape）
  strand(g, [[cx, 12, 79], [cx, 115, 78]], bogOak, 2.6);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 16, 27, 77], [cx, 96, 78]], hempStay, 1.0);
  }
  strand(g, [[cx, 106, 78], [cx, 34, 143]], hempStay, 1.0);
  strand(g, [[cx, 106, 78], [cx, 32, 18]], hempStay, 1.0);

  const halfW = 24;
  g.box(cx - halfW, 92, 78, cx + halfW, 94, 80, bogOak);
  g.box(cx - halfW, 42, 79, cx + halfW, 43, 81, bogOak);
  drape(
    g,
    halfW * 2,
    50,
    (iu, iv) => {
      const u = iu / (halfW * 2);
      const v = iv / 50;
      const belly = Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 10);
      return [cx - halfW + iu, 42 + iv, 80 + belly];
    },
    (ux, uy, uz) => (Math.floor((ux - (cx - halfW)) / 6) % 2 === 0 ? crimsonSail(ux, uy, uz) : ivorySail(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, halfW * 2, 50, [0, 0, -1], bogOak, MAT_SOLID);

  // 桅顶北境红金燕尾战旗
  g.box(cx, 111, 64, cx, 117, 78, crimsonSail);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) => {
    const halfPi = +(Math.PI / 2).toFixed(6);
    const clothParts = Object.freeze([
      Object.freeze({
        position: Object.freeze([mapper.toX(cx), +(mapper.toY(92) - 0.68).toFixed(4), mapper.toZ(85)]),
        size: Object.freeze([1.32, 1.36]),
        rotation: Object.freeze([0, 0, 0]),
        tint: 0xb91c1c,
        pin: 'top',
        amplitude: 0.13,
        phase: 0.0,
      }),
      Object.freeze({
        position: Object.freeze([mapper.toX(cx), mapper.toY(114), +(mapper.toZ(78) - 0.28).toFixed(4)]),
        size: Object.freeze([0.56, 0.18]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0xb91c1c,
        pin: 'left',
        amplitude: 0.16,
        phase: 1.2,
      }),
    ]);
    return makeWatercraftMetaP2(mapper, originY, 'sail_and_oar', { clothParts });
  });
}

// 2. c11_veh_inland_flatbottom_grainbarge（平底运粮驳，vs = 0.028m，min.y = -0.28m）
function buildInlandFlatbottomGrainbargeV3(id, ctx) {
  const vs = 0.028;
  const originY = -0.28; // 10 * 0.028m
  const g = grid(68, 68, 152, vs);
  const cx = 34;

  const pitchOak = timberGrain(0x3b261a);
  const canalPine = timberGrain(0x6e4830);
  const rubRail = timberGrain(0x4f3220);
  const deckWood = timberGrain(0x9e6b46);
  const burlapSack = paint('thatch', 0xd4c29e);
  const sackShade = paint('thatch', 0xb39a6f);
  const oliveTarp = paint('silk', 0x4d6b3c);
  const tarpRope = paint('thatch', 0xc9963b);
  const bambooMat = paint('thatch', 0x9c7b49);
  const darkIron = forgedMetal(0x333a45);
  const brass = forgedMetal(0xd99b26);
  const lampGlow = paint('glaze', 0xffc43d);

  sculptWatercraftHull(g, {
    cx,
    zStern: 12,
    zBow: 140,
    draftY: 10,
    deckY: 19,
    maxHalfBeam: 26,
    flatBottom: true,
    sternSheer: 2,
    bowSheer: 2,
    keelFn: pitchOak,
    lowerFn: rubRail,
    hullMainFn: canalPine,
    hullAltFn: rubRail,
    waleFn: darkIron,
    deckFn: deckWood,
  });

  // 船首双系缆铁桩、防撞麻绳护舷与立式运河撑篙信号桅（冲高至 y = 63 确保 Y >= 36！）
  for (const sx of [-10, 10]) {
    g.box(cx + sx - 2, 20, 130, cx + sx + 2, 26, 134, darkIron, MAT_METAL);
  }
  turnAxisY(g, cx, 126, [[20, 4.5], [24, 4.2]], tarpRope);
  strand(g, [[cx - 16, 20, 118], [cx - 16, 63, 118]], canalPine, 1.5);
  stampLantern(g, cx - 16, 56, 121, brass, lampGlow);
  g.box(cx - 16, 57, 118, cx - 16, 59, 121, darkIron, MAT_METAL);

  // 中舱成垛码放的饱满防潮麻袋粮包、橡木面粉桶与防雨油布苫盖（z = 48..116, y = 20..42）
  for (let layer = 0; layer < 3; layer += 1) {
    const sy = 21 + layer * 5;
    for (let sz = 52 + layer * 3; sz <= 110 - layer * 3; sz += 10) {
      for (const sx of [-11, 0, 11]) {
        if (layer === 2 && Math.abs(sx) > 8) continue;
        g.ellipsoid(cx + sx, sy, sz, 5.5, 3.2, 4.8, ((sz + layer) & 1) ? burlapSack : sackShade);
      }
    }
  }
  // 捆扎防雨绿帆布篷布（drape，z = 56..98）与船头两侧酒粮木桶
  drape(
    g,
    30,
    26,
    (iu, iv) => {
      const u = (iu / 30) * 2 - 1;
      const v = iv / 26;
      const archY = Math.round(24 + Math.cos(u * Math.PI * 0.5) * 16);
      return [
        clampIdx(cx + u * 17, 8, 54),
        clampIdx(archY, 21, 43),
        clampIdx(56 + v * 40, 52, 100),
      ];
    },
    (ux, uy, uz) => (uz % 10 === 0 ? tarpRope(ux, uy, uz) : oliveTarp(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 30, 26, [0, -1, 0], burlapSack, MAT_SOLID);
  for (const sx of [-11, 11]) {
    turnAxisY(g, cx + sx, 115, [[20, 4.0], [25, 4.6], [30, 4.0]], rubRail);
  }

  // 船尾竹篾拱棚舵房（z = 16..44, y = 20..46）与长柄摇橹大舵杆（z = 3..20）
  g.box(cx - 15, 20, 18, cx + 15, 32, 44, canalPine);
  g.clearBox(cx - 12, 22, 21, cx + 12, 32, 42);
  drape(
    g,
    28,
    24,
    (iu, iv) => {
      const u = (iu / 28) * 2 - 1;
      return [
        clampIdx(cx + u * 17, 10, 52),
        clampIdx(31 + Math.round(Math.cos(u * Math.PI * 0.5) * 13), 30, 46),
        clampIdx(16 + (iv / 24) * 30, 15, 47),
      ];
    },
    (ux, uy, uz) => (uz % 6 === 0 ? rubRail(ux, uy, uz) : bambooMat(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 28, 24, [0, -1, 0], canalPine, MAT_SOLID);
  strand(g, [[cx, 25, 20], [cx + 2, 14, 4]], pitchOak, 1.9);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) => {
    const meta = makeWatercraftMetaP2(mapper, originY, 'pole_and_scull');
    const vehicleRig = Object.freeze({
      ...meta.vehicleMeta,
      freeboardMeters: 0.252,
      helmDeckPos: Object.freeze([0, 0.28, -1.26]),
    });
    return { ...meta, vehicleRig };
  });
}

// 3. c11_veh_silverlake_painted_pleasureboat（银镜湖画舫，vs = 0.028m，min.y = -0.28m）
function buildSilverlakePaintedPleasureboatV3(id, ctx) {
  const vs = 0.028;
  const originY = -0.28; // 10 * 0.028m
  const g = grid(68, 96, 156, vs);
  const cx = 34;

  const darkTeak = timberGrain(0x3b1d14);
  const vermilionWood = paint('silk', 0x8f1d1d);
  const lacquerRed = paint('glaze', 0xb91c1c);
  const goldenDeck = timberGrain(0xb87333);
  const creamScreen = paint('silk', 0xfbf0d9);
  const jadeRoof = paint('tile', 0x0f766e);
  const azureRoof = paint('tile', 0x1e3a8a);
  const gildedGold = forgedMetal(0xeab308);
  const silkLantern = paint('glaze', 0xffe066);

  sculptWatercraftHull(g, {
    cx,
    zStern: 12,
    zBow: 144,
    draftY: 10,
    deckY: 20,
    maxHalfBeam: 22,
    flatBottom: false,
    sternSheer: 4,
    bowSheer: 5,
    keelFn: darkTeak,
    lowerFn: darkTeak,
    hullMainFn: vermilionWood,
    hullAltFn: lacquerRed,
    waleFn: gildedGold,
    deckFn: goldenDeck,
  });

  // 前甲板雕花朱漆凭栏赏景露台与茶案（z = 114..136, y = 21..30）
  for (const sx of [-14, 14]) {
    g.box(cx + sx, 21, 114, cx + sx + 1, 28, 132, lacquerRed);
  }
  g.box(cx - 5, 21, 120, cx + 5, 26, 128, darkTeak);

  // 一层朱漆雕柱花窗宴饮主舱（z = 28..112, y = 21..48）与宽展飞檐翠瓦廊顶（x = 9..59 -> X >= 51！）
  g.box(cx - 16, 21, 30, cx + 16, 46, 110, creamScreen);
  for (let pz = 30; pz <= 110; pz += 16) {
    g.box(cx - 17, 21, pz, cx - 15, 47, pz + 2, lacquerRed);
    g.box(cx + 15, 21, pz, cx + 17, 47, pz + 2, lacquerRed);
  }
  // 侧面发光镂空木格花窗
  for (let wz = 38; wz <= 98; wz += 16) {
    g.box(cx - 17, 28, wz, cx - 16, 40, wz + 8, silkLantern, MAT_GLOW);
    g.box(cx + 16, 28, wz, cx + 17, 40, wz + 8, silkLantern, MAT_GLOW);
  }

  // 一层四角飞翘翠绿琉璃挑檐（x = 9..59, z = 24..116, y = 46..52，直接逐格写入零碎盒污染！）
  for (let z = 24; z <= 116; z += 1) {
    const endKick = (z < 30 ? (30 - z) : z > 110 ? (z - 110) : 0);
    for (let dx = -25; dx <= 25; dx += 1) {
      const sideKick = Math.max(0, Math.abs(dx) - 18);
      const ey = 47 + Math.round((endKick + sideKick) * 0.45);
      const isEdge = Math.abs(dx) >= 24 || z <= 25 || z >= 115;
      const fn = isEdge ? gildedGold : jadeRoof;
      const mat = isEdge ? MAT_METAL : MAT_SOLID;
      for (let yy = 46; yy <= ey; yy += 1) {
        g.set(cx + dx, yy, z, fn(cx + dx, yy, z), mat);
      }
    }
  }
  for (const [lx, lz] of [[10, 26], [58, 26], [10, 114], [58, 114]]) {
    g.box(lx, 44, lz, lx, 48, lz, gildedGold, MAT_METAL);
    stampLantern(g, lx, 39, lz, gildedGold, silkLantern);
  }

  // 二层抚琴望湖重檐阁楼（z = 44..98, y = 49..72）与飞翘宝蓝金脊歇山重顶（y = 71..91）
  g.box(cx - 12, 47, 44, cx + 12, 70, 96, creamScreen);
  for (const pz of [44, 62, 78, 96]) {
    g.box(cx - 13, 47, pz, cx - 11, 71, pz + 2, lacquerRed);
    g.box(cx + 11, 47, pz, cx + 13, 71, pz + 2, lacquerRed);
  }
  g.box(cx - 13, 56, 52, cx + 13, 65, 88, silkLantern, MAT_GLOW);

  for (let z = 38; z <= 102; z += 1) {
    const zDist = Math.max(0, Math.abs(z - 70) - 22);
    for (let dx = -19; dx <= 19; dx += 1) {
      const slope = Math.round((19 - Math.abs(dx)) * 0.65);
      const kick = Math.round(Math.max(0, Math.abs(dx) - 14 + zDist * 0.6) * 0.5);
      const ry = 71 + slope + kick;
      const onRidge = Math.abs(dx) <= 1 || Math.abs(dx) >= 18;
      const fn = onRidge ? gildedGold : azureRoof;
      const mat = onRidge ? MAT_METAL : MAT_SOLID;
      for (let yy = 71; yy <= ry; yy += 1) {
        g.set(cx + dx, yy, z, fn(cx + dx, yy, z), mat);
      }
    }
  }
  turnAxisY(g, cx, 70, [[84, 3.2], [91, 1.2]], gildedGold, MAT_METAL);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) => {
    const meta = makeWatercraftMetaP2(mapper, originY, 'oar_and_pole');
    const vehicleRig = Object.freeze({
      ...meta.vehicleMeta,
      freeboardMeters: 0.28,
      helmDeckPos: Object.freeze([0, 0.31, -1.28]),
    });
    return { ...meta, vehicleRig };
  });
}

// 4. c11_veh_catamaran_coral_fishingboat（双体捕鱼船，vs = 0.026m，min.y = -0.26m）
function buildCatamaranCoralFishingboatV3(id, ctx) {
  const vs = 0.026;
  const originY = -0.26; // 10 * 0.026m
  const g = grid(76, 108, 138, vs);
  const cx = 38;
  const xL = 14;
  const xR = 62;

  const darkCedar = timberGrain(0x4a3222);
  const coralCedar = timberGrain(0x8c5e3e);
  const bambooDeck = timberGrain(0xc79546);
  const lagoonTeal = paint('silk', 0x0d9488);
  const wovenSail = paint('thatch', 0xfce7b2);
  const amberStripe = paint('silk', 0xd97706);
  const coralRed = paint('silk', 0xe11d48);
  const hempLash = paint('thatch', 0xd6cfc2);
  const netMesh = paint('thatch', 0x78716c);
  const brass = forgedMetal(0xeab308);
  const harpoonIron = forgedMetal(0x334155);
  const waterGlow = paint('glaze', 0x38bdf8);

  // 左右对称双体破浪轻木窄浮舟（xL = 14, xR = 62 -> X 跨度 >= 60！）
  for (const hx of [xL, xR]) {
    sculptWatercraftHull(g, {
      cx: hx,
      zStern: 12,
      zBow: 126,
      draftY: 10,
      deckY: 19,
      maxHalfBeam: 7,
      doubleEnded: true,
      sternSheer: 4,
      bowSheer: 6,
      keelFn: darkCedar,
      lowerFn: darkCedar,
      hullMainFn: coralCedar,
      hullAltFn: bambooDeck,
      waleFn: lagoonTeal,
      deckFn: bambooDeck,
    });
    strand(g, [[hx, 23, 124], [hx, 34, 132]], lagoonTeal, 1.8);
  }

  // 五根粗硬木绑扎连通横梁与中央竹木渔甲板（x = 12..64, z = 28..108, y = 19..23，确保双舟 100% 刚性单连通！）
  for (const bz of [28, 48, 68, 88, 108]) {
    g.box(xL - 3, 19, bz - 2, xR + 3, 22, bz + 2, darkCedar);
    for (const lx of [xL, xR]) {
      g.box(lx - 3, 18, bz - 3, lx + 3, 23, bz + 3, hempLash);
    }
  }
  g.box(xL + 3, 21, 28, xR - 3, 23, 108, bambooDeck);

  // 甲板中央活水养鱼网舱、藤编蟹笼、右舷捕鱼铁叉架与左舷晾网木架（drape 渔网）
  g.box(cx - 8, 23, 40, cx + 8, 30, 56, darkCedar);
  g.box(cx - 6, 28, 42, cx + 6, 30, 54, waterGlow, MAT_GLOW);
  turnAxisY(g, cx - 12, 92, [[23, 4.5], [29, 5.2], [33, 3.2]], wovenSail);
  for (const hz of [84, 90, 96]) {
    strand(g, [[cx + 14, 23, hz], [cx + 16, 46, hz + 2]], harpoonIron, 1.0, MAT_METAL);
  }
  g.box(cx - 17, 23, 32, cx - 15, 46, 34, darkCedar);
  g.box(cx - 17, 23, 62, cx - 15, 46, 64, darkCedar);
  g.box(cx - 17, 44, 32, cx - 15, 46, 64, bambooDeck);
  drape(
    g,
    24,
    18,
    (iu, iv) => [
      cx - 16 + Math.round(Math.sin((iv / 18) * Math.PI) * 2),
      44 - iv,
      34 + Math.round((iu / 24) * 28),
    ],
    netMesh,
    MAT_SOLID
  );
  weldLatestDrape(g, 24, 18, [1, 0, 0], bambooDeck, MAT_SOLID);

  // 中央斜倾主桅（z = 72, y = 22..102）与南洋蟹爪大三角棕榈帆（drape）
  strand(g, [[cx, 22, 72], [cx, 102, 75]], darkCedar, 2.3);
  strand(g, [[cx, 32, 88], [cx, 98, 30]], bambooDeck, 1.6);
  strand(g, [[cx, 30, 88], [cx, 44, 24]], bambooDeck, 1.5);
  for (const hx of [xL, xR]) {
    strand(g, [[hx, 23, 70], [cx, 86, 74]], hempLash, 1.0);
  }

  drape(
    g,
    28,
    28,
    (iu, iv) => {
      const u = iu / 28;
      const v = iv / 28;
      const yTop = 32 + u * 66;
      const zTop = 88 - u * 58;
      const yBot = 30 + u * 14;
      const zBot = 88 - u * 64;
      return [
        cx + Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 8),
        clampIdx(yBot + v * (yTop - yBot), 28, 100),
        clampIdx(zBot + v * (zTop - zBot), 22, 90),
      ];
    },
    (ux, uy, uz) => {
      const band = (uy + uz) % 15;
      return band < 2 ? coralRed(ux, uy, uz) : band < 5 ? amberStripe(ux, uy, uz) : wovenSail(ux, uy, uz);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 28, 28, [-1, 0, 0], bambooDeck, MAT_SOLID);
  g.box(cx - 1, 23, 103, cx + 1, 25, 105, darkCedar);
  stampLantern(g, cx, 26, 104, brass, waterGlow);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) => {
    const halfPi = +(Math.PI / 2).toFixed(6);
    const clothParts = Object.freeze([
      Object.freeze({
        position: Object.freeze([mapper.toX(cx + 3), mapper.toY(62), +(mapper.toZ(72) - 0.59).toFixed(4)]),
        size: Object.freeze([1.18, 1.24]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0xfce7b2,
        pin: 'left',
        amplitude: 0.11,
        phase: 0.0,
      }),
      Object.freeze({
        position: Object.freeze([mapper.toX(cx), mapper.toY(99), +(mapper.toZ(75) - 0.31).toFixed(4)]),
        size: Object.freeze([0.62, 0.18]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0x0d9488,
        pin: 'left',
        amplitude: 0.15,
        phase: 1.1,
      }),
    ]);
    return makeWatercraftMetaP2(mapper, originY, 'sail', { clothParts });
  });
}

// 5. c11_veh_canopied_blackawn_ferry（乌篷渡客舟，vs = 0.025m，min.y = -0.25m）
function buildCanopiedBlackawnFerryV3(id, ctx) {
  const vs = 0.025;
  const originY = -0.25; // 10 * 0.025m
  const g = grid(58, 56, 142, vs);
  const cx = 29;

  const pitchFir = timberGrain(0x291d16);
  const riverCedar = timberGrain(0x634632);
  const gunwaleOak = timberGrain(0x855c3f);
  const seatPlank = timberGrain(0xa67856);
  const blackMat = paint('thatch', 0x26272b);
  const bambooRib = paint('thatch', 0x8f6b3e);
  const charcoalWeave = paint('silk', 0x3b3d45);
  const crimsonTassel = paint('silk', 0xb91c1c);
  const brass = forgedMetal(0xd99b26);
  const lanternAmber = paint('glaze', 0xffc43d);

  sculptWatercraftHull(g, {
    cx,
    zStern: 14,
    zBow: 130,
    draftY: 10,
    deckY: 18,
    maxHalfBeam: 16,
    doubleEnded: true,
    sternSheer: 5,
    bowSheer: 6,
    keelFn: pitchFir,
    lowerFn: pitchFir,
    hullMainFn: riverCedar,
    hullAltFn: gunwaleOak,
    waleFn: bambooRib,
    deckFn: seatPlank,
  });

  // 舱内对坐长条木客凳与舷侧外挑双木桨架及斜伸渡河脚划双桨（确保横向紧跨度 X >= 46！）
  g.box(cx - 11, 19, 44, cx - 7, 23, 96, seatPlank);
  g.box(cx + 7, 19, 44, cx + 11, 23, 96, seatPlank);
  for (const s of [-1, 1]) {
    g.box(cx + s * 14, 21, 30, cx + s * 17, 25, 34, gunwaleOak);
    strand(g, [[cx + s * 10, 24, 34], [cx + s * 24, 13, 22]], seatPlank, 1.3);
  }

  // 标志性桐油乌毡竹篾圆拱长船篷（z = 40..102, y = 21..44，drape 编织弧顶零断洞）
  drape(
    g,
    34,
    40,
    (iu, iv) => {
      const ang = (iu / 34) * Math.PI;
      const z = Math.round(40 + (iv / 40) * 62);
      return [
        clampIdx(cx - Math.round(Math.cos(ang) * 15), 8, 50),
        clampIdx(21 + Math.round(Math.sin(ang) * 21), 20, 44),
        z,
      ];
    },
    (ux, uy, uz) => ((uz % 8 === 0) ? bambooRib(ux, uy, uz) : (((ux + uz) & 1) ? blackMat(ux, uy, uz) : charcoalWeave(ux, uy, uz))),
    MAT_SOLID
  );
  weldLatestDrape(g, 34, 40, [0, -1, 0], riverCedar, MAT_SOLID);

  // 船头高挑铜顶引渡红穗灯柱（冲高至 y = 52 确保 Y >= 36！）与船尾弯柄大摇橹（z = 3..20）
  strand(g, [[cx, 20, 118], [cx, 51, 122]], gunwaleOak, 1.5);
  g.box(cx, 49, 122, cx, 51, 127, gunwaleOak);
  stampLantern(g, cx, 43, 127, brass, lanternAmber);
  g.box(cx, 39, 127, cx, 42, 127, crimsonTassel);
  strand(g, [[cx + 2, 24, 20], [cx + 4, 21, 12], [cx + 5, 11, 3]], seatPlank, 1.6);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) =>
    makeWatercraftMetaP2(mapper, originY, 'oar')
  );
}

// 6. c11_veh_lighthouse_patrol_cutter（灯塔巡逻艇，vs = 0.028m，min.y = -0.336m）
function buildLighthousePatrolCutterV3(id, ctx) {
  const vs = 0.028;
  const originY = -0.336; // 12 * 0.028m
  const g = grid(64, 118, 152, vs);
  const cx = 32;

  const copperBottom = forgedMetal(0x9a4a26);
  const navyHull = paint('silk', 0x1e3a8a);
  const whiteTopside = paint('ashlar', 0xf1f5f9);
  const rescueStripe = paint('silk', 0xdc2626);
  const teakDeck = timberGrain(0x9a6b48);
  const spruceMast = timberGrain(0x704828);
  const cutterSail = paint('silk', 0xf8fafc);
  const brass = forgedMetal(0xeab308);
  const darkIron = forgedMetal(0x28303d);
  const hempLine = paint('thatch', 0xe5d3a8);
  const beaconBeam = paint('glaze', 0xfffbeb);

  sculptWatercraftHull(g, {
    cx,
    zStern: 14,
    zBow: 134,
    draftY: 12,
    deckY: 24,
    maxHalfBeam: 18,
    doubleEnded: false,
    sternSheer: 3,
    bowSheer: 6,
    keelFn: darkIron,
    lowerFn: copperBottom,
    hullMainFn: navyHull,
    hullAltFn: whiteTopside,
    waleFn: rescueStripe,
    deckFn: teakDeck,
  });

  // 左右舷外挑铸铁救援吊艇架与红白救生圈（x = 8..56 -> 确保 X 跨度 >= 48！）
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 16, 26, 46], [cx + s * 23, 38, 46], [cx + s * 24, 34, 46]], darkIron, 1.3, MAT_METAL);
    g.ellipsoid(cx + s * 24, 31, 46, 1.3, 3.6, 3.6, ((s > 0) ? rescueStripe : whiteTopside));
  }

  // 前甲板黄铜聚光探照灯塔台（z = 104..116, y = 25..50）与后部封闭巡航驾驶舱（z = 28..58）
  g.box(cx - 5, 25, 105, cx + 5, 40, 115, whiteTopside);
  g.box(cx - 6, 39, 104, cx + 6, 41, 116, brass, MAT_METAL);
  g.ellipsoid(cx, 45, 112, 4.2, 4.2, 4.6, brass, MAT_METAL);
  g.box(cx - 3, 43, 115, cx + 3, 47, 117, beaconBeam, MAT_GLOW);

  g.box(cx - 10, 25, 28, cx + 10, 36, 58, whiteTopside);
  g.box(cx - 11, 36, 27, cx + 11, 37, 59, teakDeck);
  g.box(cx - 7, 29, 58, cx + 7, 34, 59, 0x38bdf8, MAT_GLOW);

  // 斜伸包铜船首斜桅（z = 126..148）、高耸快艇单桅（z = 80, y = 14..114）与救援红斜杠纵帆 + 前三角帆（drape）
  strand(g, [[cx, 29, 126], [cx, 38, 148]], spruceMast, 1.8);
  strand(g, [[cx, 14, 80], [cx, 114, 77]], spruceMast, 2.4);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 16, 28, 79], [cx, 94, 78]], hempLine, 1.0);
  }
  strand(g, [[cx, 106, 77], [cx, 37, 146]], hempLine, 1.0);

  // 前三角破风帆（z = 81..144, y = 36..102）
  drape(
    g,
    24,
    24,
    (iu, iv) => {
      const u = iu / 24;
      const v = iv / 24;
      return [
        cx + Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 4),
        clampIdx(36 + u * 2 + v * (66 - u * 4), 34, 104),
        clampIdx(81 + u * 63 * (1 - v), 80, 145),
      ];
    },
    cutterSail,
    MAT_SOLID
  );
  weldLatestDrape(g, 24, 24, [0, -1, 0], spruceMast, MAT_SOLID);

  // 主桅斜桁快航大纵帆（z = 22..78, y = 40..106）
  strand(g, [[cx, 40, 78], [cx, 42, 20]], spruceMast, 1.6);
  strand(g, [[cx, 84, 78], [cx, 104, 28]], spruceMast, 1.5);
  drape(
    g,
    28,
    32,
    (iu, iv) => {
      const u = iu / 28;
      const v = iv / 32;
      const yTop = 103 - u * 18;
      const yBot = 42 - u * 2;
      return [
        cx + Math.round(Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 6),
        clampIdx(yBot + v * (yTop - yBot), 39, 105),
        clampIdx(22 + u * 56, 20, 79),
      ];
    },
    (ux, uy, uz) => (Math.abs((uy - 40) - (78 - uz)) <= 4 ? rescueStripe(ux, uy, uz) : cutterSail(ux, uy, uz)),
    MAT_SOLID
  );
  weldLatestDrape(g, 28, 32, [-1, 0, 0], spruceMast, MAT_SOLID);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) => {
    const halfPi = +(Math.PI / 2).toFixed(6);
    const clothParts = Object.freeze([
      Object.freeze({
        position: Object.freeze([mapper.toX(cx + 3), mapper.toY(70), +(mapper.toZ(78) - 0.73).toFixed(4)]),
        size: Object.freeze([1.46, 1.38]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0xf8fafc,
        pin: 'left',
        amplitude: 0.12,
        phase: 0.0,
      }),
      Object.freeze({
        position: Object.freeze([mapper.toX(cx + 2), mapper.toY(64), +(mapper.toZ(81) + 0.55).toFixed(4)]),
        size: Object.freeze([1.10, 1.16]),
        rotation: Object.freeze([0, -halfPi, 0]),
        tint: 0xf1f5f9,
        pin: 'left',
        amplitude: 0.10,
        phase: 0.8,
      }),
      Object.freeze({
        position: Object.freeze([mapper.toX(cx), mapper.toY(111), +(mapper.toZ(77) - 0.29).toFixed(4)]),
        size: Object.freeze([0.58, 0.18]),
        rotation: Object.freeze([0, halfPi, 0]),
        tint: 0xdc2626,
        pin: 'left',
        amplitude: 0.16,
        phase: 1.6,
      }),
    ]);
    return makeWatercraftMetaP2(mapper, originY, 'sail', { clothParts });
  });
}

// 7. c11_veh_deepwater_salvage_winchship（打捞绞盘船，vs = 0.028m，min.y = -0.364m）
function buildDeepwaterSalvageWinchshipV3(id, ctx) {
  const vs = 0.028;
  const originY = -0.364; // 13 * 0.028m
  const g = grid(68, 106, 154, vs);
  const cx = 34;

  const ironHull = forgedMetal(0x2b303a);
  const heavyOak = timberGrain(0x5c4033);
  const timberAlt = timberGrain(0x785543);
  const deckPlank = timberGrain(0x9c7259);
  const hazardRust = paint('silk', 0xc2410c);
  const bronzeBell = forgedMetal(0xd99b26);
  const steelChain = forgedMetal(0x64748b);
  const cyanLamp = paint('glaze', 0x38bdf8);

  sculptWatercraftHull(g, {
    cx,
    zStern: 24,
    zBow: 144,
    draftY: 13,
    deckY: 25,
    maxHalfBeam: 23,
    flatBottom: false,
    sternSheer: 3,
    bowSheer: 5,
    keelFn: ironHull,
    lowerFn: ironHull,
    hullMainFn: heavyOak,
    hullAltFn: timberAlt,
    waleFn: hazardRust,
    deckFn: deckPlank,
  });

  // 前部打捞指挥舵楼（z = 92..122, y = 26..48）与稳向信号桅横桁（x = 10..58 -> 确保 X >= 48，冲高 y = 102！）
  g.box(cx - 13, 26, 92, cx + 13, 44, 120, timberAlt);
  g.box(cx - 14, 44, 90, cx + 14, 46, 122, heavyOak);
  g.box(cx - 9, 34, 120, cx + 9, 41, 121, cyanLamp, MAT_GLOW);
  strand(g, [[cx, 26, 102], [cx, 102, 102]], heavyOak, 2.1);
  g.box(cx - 23, 82, 101, cx + 23, 84, 103, heavyOak);
  stampLantern(g, cx - 22, 75, 102, bronzeBell, cyanLamp);
  stampLantern(g, cx + 22, 75, 102, bronzeBell, cyanLamp);

  // 中甲板铸铁双滚筒棘轮大绞盘机组（z = 52..72, y = 26..44）
  g.box(cx - 14, 26, 52, cx + 14, 38, 72, ironHull, MAT_METAL);
  for (const sx of [-13, 13]) {
    g.ellipsoid(cx + sx, 36, 62, 2.2, 8.5, 8.5, bronzeBell, MAT_METAL);
  }
  for (let rx = cx - 10; rx <= cx + 10; rx += 2) {
    turnAxisY(g, rx, 62, [[31, 4.5], [40, 4.5]], steelChain, MAT_METAL);
  }

  // 船尾外探重型双梁 A 字包铁木吊架（z = 6..42, y = 26..86）与刚性防摇承托的青铜潜水钟（100% 单连通！）
  for (const sx of [-15, 15]) {
    strand(g, [[cx + sx, 26, 42], [cx + Math.sign(sx) * 5, 84, 10]], heavyOak, 2.5);
    strand(g, [[cx + sx, 26, 26], [cx + Math.sign(sx) * 5, 84, 10]], ironHull, 1.8, MAT_METAL);
  }
  g.box(cx - 8, 81, 8, cx + 8, 86, 14, ironHull, MAT_METAL);
  g.ellipsoid(cx, 83, 10, 2.5, 5.5, 5.5, bronzeBell, MAT_METAL);

  // 绞盘粗铁链经吊臂顶滑轮垂吊青铜深潜钟（z = 4..18, y = 24..54），并与船尾防撞托梁刚性连接确保零悬空！
  strand(g, [[cx, 38, 56], [cx, 85, 11], [cx, 52, 11]], steelChain, 1.5, MAT_METAL);
  g.box(cx - 9, 25, 11, cx + 9, 29, 26, ironHull, MAT_METAL);
  turnAxisY(g, cx, 11, [[26, 9.5], [34, 9.0], [46, 7.2], [52, 3.5]], bronzeBell, MAT_METAL);
  g.box(cx - 3, 38, 18, cx + 3, 43, 20, cyanLamp, MAT_GLOW);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) =>
    makeWatercraftMetaP2(mapper, originY, 'steam_winch')
  );
}

// 8. c11_veh_steam_paddlewheel_riverboat（蒸汽明轮船，vs = 0.028m，min.y = -0.308m，独立动态明轮转子 paddlewheel_rotor）
function stampKineticPaddlewheelX(g, x0, x1, cy, cz, radius, spokeCount, paddleRedFn, oakFloatFn, hubBrassFn) {
  const xm = Math.round((x0 + x1) * 0.5);
  for (let i = 0; i < spokeCount; i += 1) {
    const ang = (i * Math.PI * 2) / spokeCount;
    const tipY = Math.round(cy + radius * Math.sin(ang));
    const tipZ = Math.round(cz + radius * Math.cos(ang));
    const innerY = Math.round(cy + (radius - 2) * Math.sin(ang));
    const innerZ = Math.round(cz + (radius - 2) * Math.cos(ang));
    strand(g, [[xm, cy, cz], [xm, innerY, innerZ]], paddleRedFn, 0.9, MAT_ROTOR);
    // Transverse oak paddle float across wheel width at each spoke tip
    g.box(
      x0,
      clampIdx(tipY - 1, 1, g.dimY - 2),
      clampIdx(tipZ - 1, 1, g.dimZ - 2),
      x1,
      clampIdx(tipY + 1, 1, g.dimY - 2),
      clampIdx(tipZ + 1, 1, g.dimZ - 2),
      oakFloatFn,
      MAT_ROTOR
    );
  }
  const ir = Math.ceil(radius);
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      const d = Math.hypot(dy, dz);
      if ((d >= radius - 2.2 && d <= radius - 0.8) || (d >= radius * 0.56 - 0.7 && d <= radius * 0.56 + 0.7)) {
        const py = clampIdx(cy + dy, 1, g.dimY - 2);
        const pz = clampIdx(cz + dz, 1, g.dimZ - 2);
        g.set(x0 + 1, py, pz, paddleRedFn(x0 + 1, py, pz), MAT_ROTOR);
        g.set(x1 - 1, py, pz, paddleRedFn(x1 - 1, py, pz), MAT_ROTOR);
      }
    }
  }
  g.ellipsoid(xm, cy, cz, Math.max(2.0, (x1 - x0) * 0.65 + 1.0), 3.0, 3.0, hubBrassFn, MAT_ROTOR);
}

function buildSteamPaddlewheelRiverboatV3(id, ctx) {
  const vs = 0.028;
  const originY = -0.308; // 11 * 0.028m
  const g = grid(89, 108, 160, vs);
  const cx = 44;

  const ironKeel = forgedMetal(0x1e293b);
  const crimsonBottom = paint('silk', 0x7f1d1d);
  const packetWhite = paint('ashlar', 0xf1f5f9);
  const trimTeal = paint('silk', 0x0f766e);
  const paddleRed = paint('silk', 0xdc2626);
  const walnutDeck = timberGrain(0x7c4d2b);
  const brassBoiler = forgedMetal(0xeab308);
  const stackIron = forgedMetal(0x1f242d);
  const saloonGlow = paint('glaze', 0xffe066);

  // Streamlined river packet hull (outer beam cx +- 17 -> x = 27..61) leaving >= 15 cells (0.42m >= 0.35m)
  // unobstructed full-circle 360-degree sweep clearance to outboard paddlewheels at x = 6..12 and 76..82!
  sculptWatercraftHull(g, {
    cx,
    zStern: 12,
    zBow: 148,
    draftY: 11,
    deckY: 22,
    maxHalfBeam: 17,
    flatBottom: false,
    sternSheer: 3,
    bowSheer: 4,
    keelFn: ironKeel,
    lowerFn: crimsonBottom,
    hullMainFn: packetWhite,
    hullAltFn: packetWhite,
    waleFn: trimTeal,
    deckFn: walnutDeck,
  });

  // Compact central iron axle bearing journals along rotation axis (r <= 2.8 around y=23, z=78)
  g.box(24, 21, 76, 27, 25, 80, brassBoiler, MAT_METAL);
  g.box(61, 21, 76, 64, 25, 80, brassBoiler, MAT_METAL);

  // Isolated kinetic submesh 'paddlewheel_rotor': transverse iron drive-shaft + twin 12-spoke red/walnut side-wheels
  // Centered at (cy = 23, cz = 78), radius = 14 (bottom y = 8 >= 0, dipping below waterline y = 11; 0.42m hull clearance!)
  g.box(12, 22, 77, 24, 24, 79, stackIron, MAT_ROTOR);
  g.box(64, 22, 77, 76, 24, 79, stackIron, MAT_ROTOR);
  g.box(27, 22, 77, 61, 24, 79, stackIron, MAT_ROTOR);
  stampKineticPaddlewheelX(g, 6, 12, 23, 78, 14, 12, paddleRed, walnutDeck, brassBoiler);
  stampKineticPaddlewheelX(g, 76, 82, 23, 78, 14, 12, paddleRed, walnutDeck, brassBoiler);

  // Two-tier bright riverboat passenger saloon (x = 29..59, z = 28..126, y = 23..58) & 3rd-tier pilot house
  g.box(cx - 14, 23, 28, cx + 14, 40, 126, packetWhite);
  g.box(cx - 15, 40, 26, cx + 15, 42, 128, walnutDeck);
  g.box(cx - 12, 42, 34, cx + 12, 56, 118, packetWhite);
  g.box(cx - 14, 56, 32, cx + 14, 58, 120, trimTeal);

  for (let wz = 36; wz <= 112; wz += 14) {
    g.box(cx - 15, 28, wz, cx - 14, 36, wz + 7, saloonGlow, MAT_GLOW);
    g.box(cx + 14, 28, wz, cx + 15, 36, wz + 7, saloonGlow, MAT_GLOW);
    if (wz >= 40 && wz <= 106) {
      g.box(cx - 13, 46, wz, cx - 12, 53, wz + 6, saloonGlow, MAT_GLOW);
      g.box(cx + 12, 46, wz, cx + 13, 53, wz + 6, saloonGlow, MAT_GLOW);
    }
  }

  g.box(cx - 9, 58, 86, cx + 9, 72, 110, packetWhite);
  g.box(cx - 10, 72, 85, cx + 10, 74, 111, walnutDeck);
  g.box(cx - 7, 63, 110, cx + 7, 69, 111, saloonGlow, MAT_GLOW);

  // Twin tall black-iron & brass crown smokestacks (z = 68, y = 58..105) + tie-bar
  for (const sx of [-8, 8]) {
    turnAxisY(g, cx + sx, 68, [[58, 4.0], [98, 3.5], [103, 4.8], [105, 3.6]], stackIron, MAT_METAL);
    turnAxisY(g, cx + sx, 68, [[96, 4.2], [99, 4.2]], brassBoiler, MAT_METAL);
  }
  g.box(cx - 8, 86, 67, cx + 8, 88, 69, brassBoiler, MAT_METAL);

  return finalizeSubmergedPart2(id, g, ctx, originY, (mapper) => {
    const kineticParts = Object.freeze([
      Object.freeze({
        node: 'paddlewheel_rotor',
        mode: 'rotate',
        axis: Object.freeze([1, 0, 0]),
        pivot: Object.freeze([0, mapper.toY(23), mapper.toZ(78)]),
        speed: 1.15,
      }),
    ]);
    return makeWatercraftMetaP2(mapper, originY, 'steam_paddlewheel', {
      kineticParts,
      namedSubmeshes: { [MAT_ROTOR]: 'paddlewheel_rotor' },
    });
  });
}

// ============================================================================
// 二、六艘接地停泊浮空飞艇、热气球与滑翔舟（realmGroup === 'sky', min.y === 0）
// ============================================================================

// 9. c11_veh_twinprop_magitech_airship（双桨魔导艇，vs = 0.028m，min.y = 0）
function buildTwinpropMagitechAirshipV3(id, ctx) {
  const vs = 0.028;
  const g = grid(88, 102, 152, vs);
  const cx = 44;

  const cradleOak = timberGrain(0x4a3222);
  const gondolaWood = timberGrain(0x784a2a);
  const sandbag = paint('thatch', 0xb49d75);
  const envIvory = paint('silk', 0xf1f5f9);
  const envCobalt = paint('silk', 0x1d4ed8);
  const envSlate = paint('silk', 0xcbd5e1);
  const crimsonFin = paint('silk', 0xdc2626);
  const brassRib = forgedMetal(0xd99626);
  const darkIron = forgedMetal(0x2b3340);
  const aetherCyan = paint('glaze', 0x38bdf8);

  // 1. 稳固云泊枕木着陆滑橇架与压舱沙袋（y = 0..10, z = 36..116）
  for (const sx of [-11, 11]) {
    g.box(cx + sx - 2, 0, 34, cx + sx + 2, 4, 118, cradleOak);
    for (const sz of [44, 76, 108]) {
      g.box(cx + sx - 2, 4, sz - 2, cx + sx + 2, 11, sz + 2, darkIron, MAT_METAL);
    }
  }
  g.box(cx - 14, 0, 42, cx + 14, 3, 48, cradleOak);
  g.box(cx - 14, 0, 104, cx + 14, 3, 110, cradleOak);
  g.ellipsoid(cx - 15, 5, 45, 3.2, 2.8, 4.0, sandbag);
  g.ellipsoid(cx + 15, 5, 107, 3.2, 2.8, 4.0, sandbag);

  // 2. 木铜混构流线吊舱（z = 34..120, y = 10..32）与前部魔晶全景领航窗
  sculptWatercraftHull(g, {
    cx,
    zStern: 34,
    zBow: 120,
    draftY: 14,
    deckY: 22,
    maxHalfBeam: 13,
    doubleEnded: false,
    sternSheer: 3,
    bowSheer: 4,
    keelFn: darkIron,
    lowerFn: cradleOak,
    hullMainFn: gondolaWood,
    hullAltFn: cradleOak,
    waleFn: brassRib,
    deckFn: gondolaWood,
  });
  for (let y = 0; y < 10; y += 1) {
    // 清理船形函数在 y < 10 写入的龙骨底尖，仅保留滑橇稳固落地 y = 0
    for (let z = 34; z <= 120; z += 1) {
      for (let x = cx - 8; x <= cx + 8; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
  // 重新加固吊舱底梁与滑橇支柱的刚性咬合
  g.box(cx - 11, 9, 40, cx + 11, 13, 112, cradleOak);
  g.box(cx - 10, 23, 44, cx + 10, 33, 108, gondolaWood);
  g.box(cx - 8, 25, 106, cx + 8, 31, 110, aetherCyan, MAT_GLOW);

  // 3. 两侧外展短翼吊架、发光以太涡轮舱与四叶黄铜螺旋桨（x = 7..81 -> X 跨度 >= 74！）
  g.box(10, 21, 72, 78, 25, 80, brassRib, MAT_METAL);
  for (const px of [10, 78]) {
    g.box(px - 3, 19, 66, px + 3, 27, 86, darkIron, MAT_METAL);
    g.ellipsoid(px, 23, 87, 3.0, 3.0, 3.0, aetherCyan, MAT_GLOW);
    g.box(px - 1, 11, 88, px + 1, 35, 90, brassRib, MAT_METAL);
    g.box(px - 9, 22, 88, px + 9, 24, 90, brassRib, MAT_METAL);
  }

  // 4. 六根黄铜斜撑吊索刚性连接顶部多棱流线主气囊（cy = 68, z = 12..142）与十字形红金尾安定翼
  for (const sz of [48, 76, 104]) {
    for (const sx of [-9, 9]) {
      strand(g, [[cx + sx, 32, sz], [cx + sx * 1.4, 52, sz]], brassRib, 1.5, MAT_METAL);
    }
  }
  sculptDirigibleEnvelopeZ(g, {
    cx,
    cy: 68,
    zTail: 12,
    zNose: 142,
    rxMax: 22,
    ryMax: 20,
    goreFns: [envIvory, envCobalt, envSlate],
    ribFn: brassRib,
    ribMat: MAT_METAL,
    ribSpacing: 14,
  });

  // 尾部十字垂直与水平方向安定舵面（z = 8..36, y = 46..96, x = cx - 26..cx + 26）
  for (let z = 10; z <= 36; z += 1) {
    const t = (36 - z) / 26;
    const span = Math.round(10 + t * 17);
    g.box(cx - 1, 68 - span, z, cx + 1, 68 + span, z, z <= 14 ? brassRib : crimsonFin, z <= 14 ? MAT_METAL : MAT_SOLID);
    g.box(cx - span, 67, z, cx + span, 69, z, z <= 14 ? brassRib : crimsonFin, z <= 14 ? MAT_METAL : MAT_SOLID);
  }

  return finalizeGroundedPart2(id, g, ctx);
}

// 10. c11_veh_striped_silk_aerostat（彩绸热气球，vs = 0.026m，球体直径 69 格确保 X >= 42 且 Z >= 64！）
function buildStripedSilkAerostatV3(id, ctx) {
  const vs = 0.026;
  const g = grid(78, 142, 78, vs);
  const cx = 39;
  const cz = 39;

  const oakCradle = timberGrain(0x5c3a21);
  const rattanBasket = paint('thatch', 0xb46927);
  const leatherRim = timberGrain(0x4a2816);
  const sandbag = paint('thatch', 0xcbbfa6);
  const silkRed = paint('silk', 0xdc2626);
  const silkGold = paint('silk', 0xfacc15);
  const silkBlue = paint('silk', 0x2563eb);
  const silkIvory = paint('silk', 0xf8fafc);
  const hempNet = paint('thatch', 0xd6b87c);
  const brass = forgedMetal(0xeab308);
  const darkIron = forgedMetal(0x2d3542);
  const flameGlow = paint('glaze', 0xff9f1c);

  // 橡木系留底座与藤编载人探险吊篮（y = 0..24, x/z = cx +- 13）
  g.box(cx - 15, 0, cz - 15, cx + 15, 3, cz + 15, oakCradle);
  g.box(cx - 13, 3, cz - 13, cx + 13, 22, cz + 13, rattanBasket);
  g.box(cx - 14, 20, cz - 14, cx + 14, 24, cz + 14, leatherRim);
  g.clearBox(cx - 10, 5, cz - 10, cx + 10, 25, cz + 10);

  // 八只外挂系留压舱沙袋与篮侧黄铜气压计罗盘
  for (const s of [-1, 1]) {
    for (const off of [-7, 7]) {
      g.ellipsoid(cx + s * 15, 13, cz + off, 2.4, 4.0, 2.4, sandbag);
      g.box(cx + s * 14, 16, cz + off - 1, cx + s * 15, 21, cz + off + 1, hempNet);
      g.ellipsoid(cx + off, 13, cz + s * 15, 2.4, 4.0, 2.4, sandbag);
      g.box(cx + off - 1, 16, cz + s * 14, cx + off + 1, 21, cz + s * 15, hempNet);
    }
  }

  // 四角锻铁吊篮立柱（y = 23..48）、黄铜承力方框与双喷嘴熊熊以太喷火炉（y = 36..47）
  for (const sx of [-12, 12]) {
    for (const sz of [-12, 12]) {
      strand(g, [[cx + sx, 23, cz + sz], [cx + Math.sign(sx) * 10, 49, cz + Math.sign(sz) * 10]], darkIron, 1.5, MAT_METAL);
    }
  }
  g.box(cx - 11, 46, cz - 11, cx + 11, 49, cz + 11, brass, MAT_METAL);
  g.clearBox(cx - 8, 45, cz - 8, cx + 8, 50, cz + 8);
  g.box(cx - 11, 38, cz - 2, cx + 11, 40, cz + 2, darkIron, MAT_METAL);
  turnAxisY(g, cx, cz, [[38, 3.8], [44, 3.0], [49, 4.5]], brass, MAT_METAL);
  g.ellipsoid(cx, 46, cz, 3.4, 5.0, 3.4, flameGlow, MAT_GLOW);

  // 十六瓣红黄蓝白拼缝饱满热气球彩绸巨囊（y = 48..134，赤道半径 34.5 -> 直径 69 >= 64！）
  const gores = [silkRed, silkGold, silkBlue, silkIvory];
  const aerostatRadius = (yy) => {
    const tt = (yy - 48) / 86;
    return tt < 0.58
      ? 11.0 + Math.pow(Math.sin((tt / 0.58) * Math.PI * 0.5), 0.82) * 23.5
      : Math.max(4.5, Math.cos(((tt - 0.58) / 0.42) * Math.PI * 0.48) * 34.5);
  };
  for (let y = 48; y <= 134; y += 1) {
    const r = aerostatRadius(y);
    const rPrev = y > 48 ? aerostatRadius(y - 1) : r;
    const rNext = y < 134 ? aerostatRadius(y + 1) : r;
    const wall = Math.max(2.6, Math.max(Math.abs(r - rPrev), Math.abs(r - rNext)) + 1.8);
    const ir = Math.ceil(r) + 1;
    const onHoop = (y - 48) % 12 === 0;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r || (y > 49 && y < 130 && d < r - wall)) continue;
        const ang = Math.atan2(dz, dx) + Math.PI;
        const idx = Math.floor((ang / (Math.PI * 2)) * 16);
        const onNet = onHoop || Math.abs(((ang / (Math.PI * 2)) * 16) % 1) < 0.08;
        const fn = (onNet && d >= r - 1.2) ? hempNet : gores[idx % gores.length];
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
  turnAxisY(g, cx, cz, [[133, 6.0], [137, 3.2], [140, 1.4]], brass, MAT_METAL);

  return finalizeGroundedPart2(id, g, ctx);
}

const SAIL_GLIDER_CLOTH_PARTS = Object.freeze([
  // Left & right double-sided taut wing-sail cloth membranes pinned ('top') along the swept bamboo leading-edge spars
  Object.freeze({
    position: Object.freeze([-0.96, 0.94, 0.08]),
    size: Object.freeze([1.56, 0.88]),
    rotation: Object.freeze([-1.45, 0.34, 0.13]),
    tint: 0xfef3c7,
    pin: 'top',
    amplitude: 0.09,
    phase: 0.0,
  }),
  Object.freeze({
    position: Object.freeze([0.96, 0.94, 0.08]),
    size: Object.freeze([1.56, 0.88]),
    rotation: Object.freeze([-1.45, -0.34, -0.13]),
    tint: 0xfef3c7,
    pin: 'top',
    amplitude: 0.09,
    phase: 0.45,
  }),
  // Dorsal kingpost crimson wind-streamer pennant
  Object.freeze({
    position: Object.freeze([0, 1.66, -0.08]),
    size: Object.freeze([0.52, 0.16]),
    rotation: Object.freeze([0, 1.570796, 0]),
    tint: 0xe11d48,
    pin: 'left',
    amplitude: 0.14,
    phase: 1.1,
  }),
]);

const SAIL_GLIDER_VEHICLE_RIG = Object.freeze({
  kind: 'sail_glider',
  groundingMode: 'launch_skids',
  minY: 0,
  wingspanMeters: 3.552,
  lengthMeters: 3.328,
  pilotSeatPos: Object.freeze([0, 0.48, 0.16]),
});

// 11. c11_veh_cliffcrosser_sail_glider（风帆滑翔舟，vs = 0.032m，min.y = 0，翼展 3.55m 真实载人尺度 + 双面翼帆 clothParts）
function buildCliffcrosserSailGliderV3(id, ctx) {
  const vs = 0.032;
  const g = grid(124, 58, 114, vs);
  const cx = 62;

  const launchTimber = timberGrain(0x4a3222);
  const balsaHull = timberGrain(0xd9c8ae);
  const bambooSpar = timberGrain(0x8c6232);
  const wingCream = paint('silk', 0xfef3c7);
  const wingEmerald = paint('silk', 0x059669);
  const tailCrimson = paint('silk', 0xe11d48);
  const brass = forgedMetal(0xd99b26);
  const darkIron = forgedMetal(0x334155);
  const windCrystal = paint('glaze', 0x7dd3fc);

  // 起飞斜木滑轨托架与双滑橇（y = 0..10, z = 20..96）
  for (const sx of [-10, 10]) {
    g.box(cx + sx - 2, 0, 20, cx + sx + 2, 3, 96, launchTimber);
    for (const sz of [32, 62, 88]) {
      g.box(cx + sx - 1, 3, sz - 2, cx + sx + 1, 11, sz + 2, darkIron, MAT_METAL);
    }
  }
  g.box(cx - 13, 0, 30, cx + 13, 2, 35, launchTimber);
  g.box(cx - 13, 0, 86, cx + 13, 2, 91, launchTimber);

  // 超轻白木独木舟式流线机身（z = 14..104, y = 10..25）与敞开飞行员座舱及水晶挡风镜
  for (let z = 14; z <= 104; z += 1) {
    const u = (z - 14) / 90;
    const hb = Math.max(2, Math.round(2 + Math.sin(Math.pow(u, 0.85) * Math.PI) * 10));
    for (let y = 10; y <= 24; y += 1) {
      for (let dx = -hb; dx <= hb; dx += 1) {
        const inCockpit = z >= 52 && z <= 78 && y >= 15 && Math.abs(dx) < hb - 2;
        if (inCockpit) continue;
        const isRim = y === 24 || Math.abs(dx) >= hb - 1;
        g.set(cx + dx, y, z, (isRim ? bambooSpar : balsaHull)(cx + dx, y, z));
      }
    }
  }
  g.box(cx - 6, 24, 77, cx + 6, 29, 81, windCrystal, MAT_GLOW);
  // 舟首黄铜测风叶轮杆
  strand(g, [[cx, 22, 102], [cx, 27, 110]], brass, 1.2, MAT_METAL);

  // 宽展后掠竹骨帆布滑翔双长翼（x = 6..118, z = 42..86, y = 24..34）与翼下斜撑木杆
  for (const s of [-1, 1]) {
    for (let span = 4; span <= 55; span += 1) {
      const t = span / 55;
      const wx = cx + s * span;
      const zLead = Math.round(84 - t * 20);
      const zTrail = Math.round(54 - t * 14);
      const dihedralY = Math.round(25 + t * 7);
      for (let z = zTrail; z <= zLead; z += 1) {
        const chordU = (z - zTrail) / Math.max(1, zLead - zTrail);
        const camber = Math.round(Math.sin(chordU * Math.PI) * 2);
        const onRib = span % 8 === 0 || z >= zLead - 2 || z === zTrail;
        const fn = onRib ? bambooSpar : (chordU > 0.62 ? wingEmerald : wingCream);
        g.set(wx, dihedralY + camber, z, fn(wx, dihedralY + camber, z));
        g.set(wx, dihedralY + camber + 1, z, fn(wx, dihedralY + camber + 1, z));
      }
    }
    strand(g, [[cx + s * 9, 14, 68], [cx + s * 32, 29, 68]], bambooSpar, 1.5);
  }

  // 背部高耸竹木张线主立桅（冲高至 y = 55 确保 Y >= 36！）与燕尾方向风舵（z = 8..30, y = 20..52）
  strand(g, [[cx, 22, 66], [cx, 55, 64]], bambooSpar, 1.9);
  for (const s of [-1, 1]) {
    strand(g, [[cx, 53, 64], [cx + s * 38, 30, 66]], bambooSpar, 1.0);
  }
  for (let z = 8; z <= 30; z += 1) {
    const h = Math.round(24 + ((30 - z) / 22) * 26);
    g.box(cx - 1, 22, z, cx + 1, h, z, z <= 12 ? bambooSpar : tailCrimson);
  }
  g.box(cx - 18, 23, 10, cx + 18, 25, 22, wingEmerald);

  return finalizeGroundedPart2(id, g, ctx, {
    clothParts: SAIL_GLIDER_CLOTH_PARTS,
    vehicleRig: SAIL_GLIDER_VEHICLE_RIG,
    vehicleMeta: SAIL_GLIDER_VEHICLE_RIG,
  });
}

// 12. c11_veh_copperanvil_gear_scoutcraft（齿轮观测艇，vs = 0.026m，min.y = 0）
function buildCopperanvilGearScoutcraftV3(id, ctx) {
  const vs = 0.026;
  const g = grid(84, 88, 122, vs);
  const cx = 42;

  const ironCradle = forgedMetal(0x28313e);
  const copperArmor = forgedMetal(0xb45309);
  const brassGear = forgedMetal(0xeab308);
  const steelBlade = forgedMetal(0x94a3b8);
  const walnutCabin = timberGrain(0x5c3820);
  const slateBag = paint('silk', 0x475569);
  const crimsonTail = paint('silk', 0xb91c1c);
  const lensCyan = paint('glaze', 0x38bdf8);

  // 铁铆检修着陆滑橇底座（y = 0..9, z = 26..96）
  for (const sx of [-13, 13]) {
    g.box(cx + sx - 2, 0, 26, cx + sx + 2, 3, 96, ironCradle, MAT_METAL);
    for (const sz of [36, 62, 86]) {
      g.box(cx + sx - 2, 3, sz - 2, cx + sx + 2, 10, sz + 2, copperArmor, MAT_METAL);
    }
  }
  g.box(cx - 15, 0, 34, cx + 15, 2, 39, ironCradle, MAT_METAL);
  g.box(cx - 15, 0, 84, cx + 15, 2, 89, ironCradle, MAT_METAL);

  // 铆接红铜与胡桃木装甲观测舱体（z = 18..102, y = 9..34）+ 前舱伸缩黄铜测绘望远镜球塔（z = 98..114）
  for (let z = 18; z <= 102; z += 1) {
    const u = (z - 18) / 84;
    const hb = Math.max(4, Math.round(4 + Math.sin(Math.pow(u, 0.85) * Math.PI) * 13));
    for (let y = 9; y <= 33; y += 1) {
      const col = (y <= 12 || y >= 31 || z % 12 === 0) ? copperArmor : walnutCabin;
      const mat = (y <= 12 || y >= 31 || z % 12 === 0) ? MAT_METAL : MAT_SOLID;
      g.box(cx - hb, y, z, cx + hb, y, z, col, mat);
    }
  }
  g.clearBox(cx - 10, 14, 34, cx + 10, 29, 86);
  g.ellipsoid(cx, 22, 104, 6.0, 6.0, 6.0, brassGear, MAT_METAL);
  strand(g, [[cx, 22, 106], [cx, 21, 115]], copperArmor, 2.6, MAT_METAL);
  g.ellipsoid(cx, 21, 115, 2.2, 2.2, 1.5, lensCyan, MAT_GLOW);

  // 舱体两侧外露八角锥齿轮传动组与涵道侧推风扇翼（x = 9..75 -> X 跨度 >= 66！）
  g.box(11, 20, 56, 73, 24, 64, ironCradle, MAT_METAL);
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 18, 22, 60, 2.0, 7.5, 7.5, brassGear, MAT_METAL);
    turnAxisY(g, cx + s * 29, 60, [[18, 7.5], [26, 7.5]], copperArmor, MAT_METAL);
    g.ellipsoid(cx + s * 29, 22, 60, 4.5, 2.0, 4.5, lensCyan, MAT_GLOW);
  }

  // 背部加压副浮囊（y = 34..58, z = 24..96）与顶部双层共轴反转四叶黄铜旋翼组（y = 58..84）
  sculptDirigibleEnvelopeZ(g, {
    cx,
    cy: 47,
    zTail: 22,
    zNose: 98,
    rxMax: 15,
    ryMax: 12,
    goreFns: [slateBag, copperArmor],
    ribFn: brassGear,
    ribMat: MAT_METAL,
    ribSpacing: 12,
  });
  g.box(cx - 8, 32, 36, cx + 8, 40, 84, copperArmor, MAT_METAL);
  turnAxisY(g, cx, 60, [[56, 4.5], [80, 2.8], [84, 1.5]], ironCradle, MAT_METAL);
  for (const [ry, fn] of [[68, brassGear], [78, steelBlade]]) {
    g.box(10, ry, 58, 74, ry + 1, 62, fn, MAT_METAL);
    g.box(cx - 2, ry, 28, cx + 2, ry + 1, 92, fn, MAT_METAL);
  }
  g.box(cx - 1, 44, 10, cx + 1, 64, 26, crimsonTail);

  return finalizeGroundedPart2(id, g, ctx);
}

// 13. c11_veh_biplane_balsa_patrolcraft（双翼巡山艇，vs = 0.026m，min.y = 0）
function buildBiplaneBalsaPatrolcraftV3(id, ctx) {
  const vs = 0.026;
  const g = grid(124, 62, 118, vs);
  const cx = 62;

  const spruceStrut = timberGrain(0x5c3820);
  const fuselageRed = paint('silk', 0x9a3412);
  const fuselageWarm = paint('silk', 0xc2410c);
  const wingLinen = paint('silk', 0xfef3c7);
  const forestGreen = paint('silk', 0x15803d);
  const rudderRed = paint('silk', 0xdc2626);
  const brass = forgedMetal(0xeab308);
  const darkIron = forgedMetal(0x28313e);
  const glassShield = paint('glaze', 0xbae6fd);

  // 前双轮起落架与机尾滑橇（严格三点接地 y = 0！）
  for (const sx of [-14, 14]) {
    stampSpokedWheelX(g, cx + sx - 1, cx + sx + 1, 8, 78, 8, 8, darkIron, spruceStrut, spruceStrut, brass);
    strand(g, [[cx + sx, 8, 78], [cx + Math.sign(sx) * 6, 17, 74]], darkIron, 1.5, MAT_METAL);
    strand(g, [[cx + sx, 8, 78], [cx + Math.sign(sx) * 6, 17, 84]], darkIron, 1.5, MAT_METAL);
  }
  g.box(cx - 15, 7, 77, cx + 15, 9, 79, darkIron, MAT_METAL);
  strand(g, [[cx, 15, 22], [cx, 1, 14]], spruceStrut, 1.6);
  g.box(cx - 1, 0, 12, cx + 1, 2, 17, darkIron, MAT_METAL);

  // 轻木机身（z = 16..104, y = 15..31）、串联双巡林员座舱、星型黄铜引擎罩与双叶大木螺旋桨（z = 105..110）
  for (let z = 16; z <= 104; z += 1) {
    const u = (z - 16) / 88;
    const hb = Math.max(2, Math.round(2 + Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI * 0.86), 0.75) * 8));
    const topY = 23 + Math.round(hb * 0.85);
    for (let y = 15; y <= topY; y += 1) {
      for (let dx = -hb; dx <= hb; dx += 1) {
        const inSeat = ((z >= 50 && z <= 60) || (z >= 66 && z <= 76)) && y >= 21 && Math.abs(dx) < hb - 2;
        if (inSeat) continue;
        const fn = y >= topY - 2 ? fuselageWarm : fuselageRed;
        g.set(cx + dx, y, z, fn(cx + dx, y, z));
      }
    }
  }
  g.box(cx - 4, 30, 61, cx + 4, 33, 63, glassShield, MAT_GLOW);
  g.box(cx - 4, 30, 77, cx + 4, 33, 79, glassShield, MAT_GLOW);

  // 机鼻黄铜散热整流罩与双叶胡桃木大螺旋桨
  g.ellipsoid(cx, 23, 104, 6.8, 6.8, 3.5, brass, MAT_METAL);
  g.box(cx - 2, 6, 107, cx + 2, 40, 109, spruceStrut);
  g.ellipsoid(cx, 23, 109, 2.6, 2.6, 2.2, brass, MAT_METAL);

  // 上下双层绷布轻木主翼（下翼 y = 17..20, z = 62..86；上翼 y = 41..44, z = 64..88；x = 6..118）及 N 字翼间立柱
  for (let x = 6; x <= 118; x += 1) {
    const isTip = x <= 12 || x >= 112;
    const onRoundel = Math.abs(Math.abs(x - cx) - 38) <= 6;
    for (let z = 62; z <= 86; z += 1) {
      const camber = Math.round(Math.sin(((z - 62) / 24) * Math.PI) * 1.5);
      const col = isTip || z >= 83 ? forestGreen : onRoundel && z >= 69 && z <= 79 ? rudderRed : wingLinen;
      g.box(x, 17 + camber, z, x, 18 + camber, z, col);
      g.box(x, 41 + camber, z + 2, x, 42 + camber, z + 2, col);
    }
  }
  for (const sx of [-44, -24, -9, 9, 24, 44]) {
    g.box(cx + sx - 1, 18, 67, cx + sx + 1, 42, 69, spruceStrut);
    g.box(cx + sx - 1, 18, 81, cx + sx + 1, 42, 83, spruceStrut);
    strand(g, [[cx + sx, 19, 68], [cx + sx, 42, 82]], spruceStrut, 1.0);
  }

  // 十字水平尾翼与红白条纹高耸垂直方向舵（冲高至 y = 55 确保 Y >= 36！）
  g.box(cx - 21, 22, 12, cx + 21, 24, 26, forestGreen);
  for (let z = 10; z <= 30; z += 1) {
    const topY = Math.round(25 + ((30 - z) / 20) * 30);
    const fn = z <= 15 ? wingLinen : rudderRed;
    g.box(cx - 1, 22, z, cx + 1, topY, z, fn);
  }

  return finalizeGroundedPart2(id, g, ctx);
}

// 14. c11_veh_royal_ceremonial_skybarge（礼宾浮空舫，vs = 0.028m，min.y = 0）
function buildRoyalCeremonialSkybargeV3(id, ctx) {
  const vs = 0.028;
  const g = grid(88, 104, 156, vs);
  const cx = 44;

  const marblePlinth = paint('ashlar', 0xcbd5e1);
  const slateStep = paint('ashlar', 0x64748b);
  const royalNavy = paint('silk', 0x1e3a8a);
  const platinumHull = paint('ashlar', 0xf8fafc);
  const royalPurple = paint('silk', 0x7e22ce);
  const crimsonBanner = paint('silk', 0xe11d48);
  const creamSilk = paint('silk', 0xfef3c7);
  const gildedGold = forgedMetal(0xfacc15);
  const antiqueGold = forgedMetal(0xd97706);
  const skyCrystal = paint('glaze', 0x38bdf8);

  // 云泊白银石阶停泊台座（y = 0..10, z = 30..124，稳固承托礼宾浮空舫船底）
  g.box(cx - 20, 0, 30, cx + 20, 4, 124, slateStep);
  g.box(cx - 16, 4, 34, cx + 16, 10, 120, marblePlinth);

  // 白金镶金边皇家礼宾画舫主船身（z = 14..144, y = 10..30）与船首鎏金天鹅凤首像（z = 140..151）
  for (let z = 14; z <= 144; z += 1) {
    const u = (z - 14) / 130;
    const beam = u < 0.22 ? 0.65 + (u / 0.22) * 0.35 : Math.sin(Math.pow(1 - (u - 0.22) / 0.78, 0.78) * Math.PI * 0.5);
    const hb = Math.max(2, Math.round(2 + beam * 18));
    const sheer = Math.round(Math.pow(Math.max(0, 0.25 - u) * 3.5, 2) * 5 + Math.pow(Math.max(0, u - 0.75) * 3.5, 2) * 6);
    for (let y = 10; y <= 26 + sheer; y += 1) {
      const vt = Math.min(1, (y - 10) / 14);
      const hw = Math.max(2, Math.round(2 + Math.pow(vt, 0.55) * (hb - 2)));
      const fn = (y === 10 || y === 18 || y >= 25 + sheer) ? gildedGold : y < 18 ? royalNavy : platinumHull;
      const mat = (y === 10 || y === 18 || y >= 25 + sheer) ? MAT_METAL : MAT_SOLID;
      g.box(cx - hw, y, z, cx + hw, y, z, fn, mat);
    }
  }
  strand(g, [[cx, 26, 140], [cx, 38, 149], [cx, 45, 146]], gildedGold, 2.4, MAT_METAL);

  // 船舷两侧外展鎏金浮空魔晶导流翼与涵道推进器（x = 6..82 -> X 跨度 = 77 >= 42！）
  for (const s of [-1, 1]) {
    for (let span = 18; span <= 38; span += 1) {
      const t = (span - 18) / 20;
      const z0 = Math.round(54 + t * 8);
      const z1 = Math.round(96 - t * 12);
      const wy = Math.round(21 + t * 5);
      for (let z = z0; z <= z1; z += 1) {
        const isEdge = z <= z0 + 2 || z >= z1 - 2 || span >= 36;
        g.box(cx + s * span, wy, z, cx + s * span, wy + 1, z, isEdge ? gildedGold : skyCrystal, isEdge ? MAT_METAL : MAT_GLOW);
      }
    }
    turnAxisY(g, cx + s * 25, 48, [[18, 5.2], [26, 5.2]], antiqueGold, MAT_METAL);
  }

  // 雕花紫金皇家敞轩礼宾阁（z = 26..104, y = 27..54）与悬垂礼宾红金绶带旗
  g.box(cx - 14, 27, 28, cx + 14, 52, 102, creamSilk);
  for (let pz = 28; pz <= 102; pz += 18) {
    g.box(cx - 15, 27, pz, cx - 13, 53, pz + 2, gildedGold, MAT_METAL);
    g.box(cx + 13, 27, pz, cx + 15, 53, pz + 2, gildedGold, MAT_METAL);
  }
  g.box(cx - 16, 51, 26, cx + 16, 54, 104, royalPurple);
  for (let wz = 36; wz <= 92; wz += 18) {
    g.box(cx - 15, 34, wz, cx - 14, 46, wz + 8, skyCrystal, MAT_GLOW);
    g.box(cx + 14, 34, wz, cx + 15, 46, wz + 8, skyCrystal, MAT_GLOW);
  }
  g.box(cx - 17, 24, 62, cx - 16, 50, 72, crimsonBanner);
  g.box(cx + 16, 24, 62, cx + 17, 50, 72, crimsonBanner);

  // 六根鎏金飞拱立柱托举上方紫绸金棱皇家华盖浮空主囊（cy = 79, z = 20..136）与皇冠尖顶（y = 95..102）
  for (const sz of [38, 68, 96]) {
    for (const sx of [-11, 11]) {
      strand(g, [[cx + sx, 53, sz], [cx + sx * 1.2, 69, sz]], gildedGold, 1.6, MAT_METAL);
    }
  }
  sculptDirigibleEnvelopeZ(g, {
    cx,
    cy: 79,
    zTail: 20,
    zNose: 136,
    rxMax: 19,
    ryMax: 15,
    goreFns: [royalPurple, creamSilk, crimsonBanner],
    ribFn: gildedGold,
    ribMat: MAT_METAL,
    ribSpacing: 14,
  });
  turnAxisY(g, cx, 78, [[93, 5.0], [98, 3.0], [102, 1.2]], gildedGold, MAT_METAL);

  return finalizeGroundedPart2(id, g, ctx);
}

// ============================================================================
// V3 PART 2/2 注册表与无损升级适配器（后 14 艘舰船与飞艇 -> 整包 28/28 全量 V3！）
// ============================================================================

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeSubmergedBounds(span, vs, originY) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: originY, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: +(h + originY).toFixed(5), z: +(d / 2).toFixed(5) }),
  });
}

export const TRANSPORT_PART2_V3_SPECS = Object.freeze({
  c11_veh_northland_keel_longship: {
    build: buildNorthlandKeelLongshipV3,
    vs: 0.028,
    originY: -0.336,
    span: [67, 118, 147],
    propulsion: 'sail_and_oar',
    clothParts: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 1.574, 0.112]), size: Object.freeze([1.32, 1.36]), rotation: Object.freeze([0, 0, 0]), tint: 0xb91c1c, pin: 'top', amplitude: 0.13, phase: 0 }),
      Object.freeze({ position: Object.freeze([0, 2.87, -0.364]), size: Object.freeze([0.56, 0.18]), rotation: Object.freeze([0, 1.570796, 0]), tint: 0xb91c1c, pin: 'left', amplitude: 0.16, phase: 1.2 }),
    ]),
  },
  c11_veh_inland_flatbottom_grainbarge: {
    build: buildInlandFlatbottomGrainbargeV3,
    vs: 0.028,
    originY: -0.28,
    span: [53, 65, 138],
    propulsion: 'pole_and_scull',
  },
  c11_veh_silverlake_painted_pleasureboat: {
    build: buildSilverlakePaintedPleasureboatV3,
    vs: 0.028,
    originY: -0.28,
    span: [53, 92, 133],
    propulsion: 'oar_and_pole',
  },
  c11_veh_catamaran_coral_fishingboat: {
    build: buildCatamaranCoralFishingboatV3,
    vs: 0.026,
    originY: -0.26,
    span: [63, 105, 122],
    propulsion: 'sail',
    clothParts: Object.freeze([
      Object.freeze({ position: Object.freeze([0.078, 1.365, -0.603]), size: Object.freeze([1.18, 1.24]), rotation: Object.freeze([0, 1.570796, 0]), tint: 0xfce7b2, pin: 'left', amplitude: 0.11, phase: 0 }),
      Object.freeze({ position: Object.freeze([0, 2.327, -0.245]), size: Object.freeze([0.62, 0.18]), rotation: Object.freeze([0, 1.570796, 0]), tint: 0x0d9488, pin: 'left', amplitude: 0.15, phase: 1.1 }),
    ]),
  },
  c11_veh_canopied_blackawn_ferry: {
    build: buildCanopiedBlackawnFerryV3,
    vs: 0.025,
    originY: -0.25,
    span: [51, 53, 129],
    propulsion: 'oar',
  },
  c11_veh_lighthouse_patrol_cutter: {
    build: buildLighthousePatrolCutterV3,
    vs: 0.028,
    originY: -0.336,
    span: [51, 117, 136],
    propulsion: 'sail',
    clothParts: Object.freeze([
      Object.freeze({ position: Object.freeze([0.084, 1.638, -0.828]), size: Object.freeze([1.46, 1.38]), rotation: Object.freeze([0, 1.570796, 0]), tint: 0xf8fafc, pin: 'left', amplitude: 0.12, phase: 0 }),
      Object.freeze({ position: Object.freeze([0.056, 1.47, 0.536]), size: Object.freeze([1.1, 1.16]), rotation: Object.freeze([0, -1.570796, 0]), tint: 0xf1f5f9, pin: 'left', amplitude: 0.1, phase: 0.8 }),
      Object.freeze({ position: Object.freeze([0, 2.786, -0.416]), size: Object.freeze([0.58, 0.18]), rotation: Object.freeze([0, 1.570796, 0]), tint: 0xdc2626, pin: 'left', amplitude: 0.16, phase: 1.6 }),
    ]),
  },
  c11_veh_deepwater_salvage_winchship: {
    build: buildDeepwaterSalvageWinchshipV3,
    vs: 0.028,
    originY: -0.364,
    span: [49, 105, 143],
    propulsion: 'steam_winch',
  },
  c11_veh_steam_paddlewheel_riverboat: {
    build: buildSteamPaddlewheelRiverboatV3,
    vs: 0.028,
    originY: -0.308,
    span: [79, 106, 137],
    propulsion: 'steam_paddlewheel',
    kineticParts: Object.freeze([
      Object.freeze({ node: 'paddlewheel_rotor', mode: 'rotate', axis: Object.freeze([1, 0, 0]), pivot: Object.freeze([0, 0.35, -0.056]), speed: 1.15 }),
    ]),
  },
  c11_veh_twinprop_magitech_airship: {
    build: buildTwinpropMagitechAirshipV3,
    vs: 0.028,
    span: [87, 96, 132],
  },
  c11_veh_striped_silk_aerostat: {
    build: buildStripedSilkAerostatV3,
    vs: 0.026,
    span: [69, 141, 69],
  },
  c11_veh_cliffcrosser_sail_glider: {
    build: buildCliffcrosserSailGliderV3,
    vs: 0.032,
    span: [111, 57, 104],
    clothParts: SAIL_GLIDER_CLOTH_PARTS,
    vehicleRig: SAIL_GLIDER_VEHICLE_RIG,
  },
  c11_veh_copperanvil_gear_scoutcraft: {
    build: buildCopperanvilGearScoutcraftV3,
    vs: 0.026,
    span: [73, 85, 108],
  },
  c11_veh_biplane_balsa_patrolcraft: {
    build: buildBiplaneBalsaPatrolcraftV3,
    vs: 0.026,
    span: [113, 56, 102],
  },
  c11_veh_royal_ceremonial_skybarge: {
    build: buildRoyalCeremonialSkybargeV3,
    vs: 0.028,
    span: [77, 103, 138],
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
  c11_veh_inland_flatbottom_grainbarge: Object.freeze({ mod: _atFwMod0, vs: 0.032, span: Object.freeze([57, 46, 143]), bounds: Object.freeze({ min: Object.freeze({ x: -0.912, y: 0, z: -2.288 }), max: Object.freeze({ x: 0.912, y: 1.472, z: 2.288 }) }), oneArg: false }),
  c11_veh_royal_ceremonial_skybarge: Object.freeze({ mod: _atFwMod1, vs: 0.03, span: Object.freeze([85, 81, 141]), bounds: Object.freeze({ min: Object.freeze({ x: -1.275, y: 0, z: -2.115 }), max: Object.freeze({ x: 1.275, y: 2.43, z: 2.115 }) }), oneArg: false }),
});


const _WT_HM_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _wtHmR5 = (n) => +n.toFixed(5);

function _wtHmColor(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const cleaned = val.trim().replace(/^#/, '0x');
    const parsed = Number.parseInt(cleaned, 16);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function _isWtHmAtomicV1(a) {
  return Boolean(a && typeof a === 'object' && a.version === 1 && ('ports' in a) !== ('item' in a));
}

function _collectWtHmChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectWtHmChildNames(child, out);
  }
  return out;
}

function _finalizeWtHmHandle(handle, cfg) {
  if (!handle) return handle;
  const mod = cfg.mod;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos || scanSeen.has(pos)) continue;
        scanSeen.add(pos);
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (pos && !seenPos.has(pos)) {
            seenPos.add(pos);
            for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          }
          if (buf?.bounds?.min && buf.bounds.max && !seenBounds.has(buf.bounds)) {
            seenBounds.add(buf.bounds);
            buf.bounds.min.y = _wtHmR5(buf.bounds.min.y + deltaY);
            buf.bounds.max.y = _wtHmR5(buf.bounds.max.y + deltaY);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max && !seenBounds.has(handle.object3D.bounds)) {
        seenBounds.add(handle.object3D.bounds);
        handle.object3D.bounds.min.y = _wtHmR5(handle.object3D.bounds.min.y + deltaY);
        handle.object3D.bounds.max.y = _wtHmR5(handle.object3D.bounds.max.y + deltaY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max && !seenBounds.has(bb)) {
            seenBounds.add(bb);
            bb.min.y = _wtHmR5(bb.min.y + deltaY);
            bb.max.y = _wtHmR5(bb.max.y + deltaY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectWtHmChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _WT_HM_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || typeof p.color === 'string' || typeof p.tint === 'string'))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
          });
        }
        return Object.freeze({ ...p, tint });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) =>
        p &&
        ((!Array.isArray(p.position) && Number.isFinite(p.cx)) ||
          (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') ||
          typeof p.color === 'string' ||
          typeof p.tint === 'string')
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _wtHmColor(p.tint ?? p.colorHex ?? p.tintHex ?? p.color, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return Object.freeze({ ...p, tint, pin });
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? cfg.vs ?? 0.05,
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
  if (!handle.facilities && mod?.facilities) handle.facilities = mod.facilities;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  const rawAtomic = handle.atomicSpec ?? mod?.atomicSpec;
  if (rawAtomic !== undefined) {
    if (cfg.atomicV1 && _isWtHmAtomicV1(rawAtomic)) {
      handle.atomicSpec = rawAtomic;
    } else {
      handle.atomicMetadata = handle.atomicMetadata ?? rawAtomic;
      delete handle.atomicSpec;
    }
  }
  if (cfg.waterLayout) {
    handle.waterLayout = cfg.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildWtHmDelegate(idOrCtx, maybeCtx, cfg) {
  const opts = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : (maybeCtx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  return _finalizeWtHmHandle(cfg.mod.build(mergedCtx), cfg);
}

function _upgradeWtHmEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _wtHmUpgrade(base, (idOrCtx, maybeCtx) => _buildWtHmDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const bounds = cfg.bounds;
  const halfW = _wtHmR5((bounds.max.x - bounds.min.x) * 0.5);
  const halfD = _wtHmR5((bounds.max.z - bounds.min.z) * 0.5);
  const heightM = _wtHmR5(bounds.max.y - bounds.min.y);
  let colliders = up.colliders;
  let buildingMeta = up.buildingMeta;
  if (base.buildingMeta) {
    const baseCol = base.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: base.id, floorId: 0, revision: 1, tag: 'structure_solid' };
    colliders = Object.freeze([
      Object.freeze({
        ...baseCol,
        id: `${base.id}_wthm_solid`,
        isTrigger: false,
        bounds,
      }),
    ]);
    buildingMeta = Object.freeze({
      ...base.buildingMeta,
      stories: 1,
      foundationSkirtDepthM: 0,
      floors: Object.freeze([
        Object.freeze({
          ...(base.buildingMeta.floors?.[0] || { id: `${base.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
          minX: -halfW,
          maxX: halfW,
          minZ: -halfD,
          maxZ: halfD,
          y: 0,
        }),
      ]),
      colliders,
      portals: Object.freeze(
        (base.buildingMeta.portals || []).map((p, idx) =>
          idx === 0 ? Object.freeze({ ...p, position: Object.freeze({ x: 0, y: 0, z: halfD }) }) : p
        )
      ),
      zeroFloatingVoxelsVerified: true,
    });
  }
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
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : { heightM }),
      ...(colliders ? { colliders } : {}),
    };
    if (cfg.atomicV1 && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  } else if (base.buildingMeta && mergedFm) {
    mergedFm = Object.freeze({ ...mergedFm, colliders, heightM });
  }
  const modSpec = cfg.mod.spec;
  const modAtomic = cfg.mod.atomicSpec;
  const waterBasin = modSpec?.waterBasin ?? cfg.waterBasin;
  const out = {
    ...up,
    bounds,
    colliders,
    allowSubmergedBelowZero: false,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(modSpec ? { spec: modSpec } : {}),
    ...(cfg.mod.facadePlan ? { facadePlan: cfg.mod.facadePlan } : {}),
    ...(cfg.mod.interiorMeta ? { interiorMeta: cfg.mod.interiorMeta } : {}),
    ...(cfg.mod.facilities ? { facilities: cfg.mod.facilities } : {}),
    ...(cfg.mod.kineticMetadata ? { kineticMetadata: cfg.mod.kineticMetadata } : {}),
    ...(cfg.atomicV1 && _isWtHmAtomicV1(modAtomic) ? { atomicSpec: modAtomic } : {}),
    ...(!cfg.atomicV1 && modAtomic ? { atomicMetadata: modAtomic } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(waterBasin ? { waterBasin } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (!cfg.atomicV1) delete out.atomicSpec;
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

const _WT_HM_DELEGATES = Object.freeze({
  c11_veh_steam_paddlewheel_riverboat: Object.freeze({ mod: _wtHmMod0, vs: 0.04, span: Object.freeze([89, 115, 182]), bounds: Object.freeze({ min: Object.freeze({ x: -1.78, y: 0, z: -3.64 }), max: Object.freeze({ x: 1.78, y: 4.6, z: 3.64 }) }) }),
});

export function upgradeTransportPart2Entry(entry) {
  if (entry?.id && Object.hasOwn(_WT_HM_DELEGATES, entry.id)) {
    return _upgradeWtHmEntry(entry, _WT_HM_DELEGATES[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = TRANSPORT_PART2_V3_SPECS[entry.id];
  if (!spec) return entry;

  const bounds =
    typeof spec.originY === 'number'
      ? makeSubmergedBounds(spec.span, spec.vs, spec.originY)
      : makeGroundedBounds(spec.span, spec.vs);

  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds,
          })
        : c
    )
  );

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  let w05Extras = {};
  if (spec.vehicleRig) {
    w05Extras = {
      vehicleRig: spec.vehicleRig,
      vehicleMeta: spec.vehicleRig,
      ...(spec.clothParts ? { clothParts: spec.clothParts } : {}),
    };
  }
  if (spec.propulsion) {
    const beamM = +(spec.span[0] * spec.vs).toFixed(4);
    const lengthM = +(spec.span[2] * spec.vs).toFixed(4);
    const draftMeters = +(-spec.originY).toFixed(4);
    const watercraftMeta = Object.freeze({
      kind: 'watercraft',
      propulsion: spec.propulsion,
      groundingMode: 'waterline',
      waterlineY: 0,
      draftMeters,
      lengthMeters: lengthM,
      beamMeters: beamM,
    });
    w05Extras = {
      waterlineY: 0,
      groundingMode: 'waterline',
      hullProfile: Object.freeze({
        lengthMeters: lengthM,
        beamMeters: beamM,
        draftMeters,
        waterlineY: 0,
      }),
      vehicleMeta: watercraftMeta,
      vehicleRig: watercraftMeta,
      ...(spec.clothParts ? { clothParts: spec.clothParts } : {}),
      ...(spec.kineticParts ? { kineticParts: spec.kineticParts } : {}),
    };
  }

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...w05Extras,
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
