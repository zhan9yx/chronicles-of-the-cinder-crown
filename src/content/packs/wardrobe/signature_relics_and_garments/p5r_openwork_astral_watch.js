/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_openwork_astral_watch.js
 * Phase 5 铭记遗物微体素精雕：镂空星盘怀表（c9_sig_relic_openwork_astral_watch）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地深蓝漆木八角底座与双面透空拱形展架（y=0 稳固着地，底框空隙、拱架视窗、表盘下半镂空机芯腔与表环孔均经 g.clear() 精准挖空）、
 * 斜倚其中的双面镂空鎏金星盘怀表（上半深邃星蓝珐琅天穹盘嵌新月星点 + 下半透雕红铜黄铜发条摆轮齿轮组与红宝石轴承 + 交错黄铜赤道环 + 蓝钢星辰指针）、
 * 顶部洋葱表冠与鎏金提环，以及表盘正面薄拱半透明表镜晶罩（glass + forged_metal + emissive_rune），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_sig_relic_openwork_astral_watch';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3047, 0.3828, 0.2109]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'signature_relic', 'astral_watch', 'astrolabe', 'horology', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'signature_relic',
  subcategory: 'openwork_astral_watch',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_openwork_astral_watch_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'equip_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.41 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.1914, z: 0.1555 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.49 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

// 材质通道
const MAT_SOLID = 'brass';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶深蓝漆木、鎏金黄铜红铜机芯、蓝钢指针、星蓝珐琅天穹、晶罩与星光红宝石色板（全整数 RGB）
const PAL = Object.freeze({
  // 深蓝漆木拱形展架
  lacqDeep: 0x0b1224,
  lacqNavy: 0x132242,
  lacqRoyal: 0x1f3666,
  lacqRim: 0x33528c,
  // 鎏金表壳、黄铜赤道环、红铜齿轮与蓝钢星辰指针（forged_metal）
  goldSpec: 0xfff3ba,
  goldBright: 0xf2c652,
  brassMid: 0xc4912b,
  bronzeDark: 0x7d5716,
  copperRose: 0xc96b43,
  bluedSteel: 0x4573b8,
  // 深邃星蓝珐琅天穹盘
  skyAbyss: 0x0a1333,
  skyCobalt: 0x152b6e,
  skyAzure: 0x264ea6,
  // 半透明表镜晶罩（glass）
  glassIce: 0xd9f4ff,
  glassBlue: 0x8ccdf5,
  // 星辰点缀、新月刻度与红宝石轴承（emissive_rune）
  starWhite: 0xf7fbff,
  starGold: 0xffe273,
  starCyan: 0x6be8ff,
  rubyBright: 0xff3b6b,
  rubyDeep: 0xb81442,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * 斜倚怀表局部坐标 (u, v, w) 到世界体素坐标 (x, y, z) 的映射（向后微仰约 14 度）。
 */
function watchToWorld(cx, cz, u, v, w) {
  const tilt = 0.24;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const baseY = 24.5;
  const baseZ = cz + 1.0;
  const x = cx + u;
  const y = baseY + v * ct + w * st;
  const z = baseZ - v * st + w * ct;
  return [x, y, z];
}

/**
 * 构建贴地深蓝漆木八角底座与双面透空拱形展架（y = 0..48，稳固着地 y = 0）。
 */
function buildNavyLacquerArchStand(g, cx, cz) {
  // 1. 两阶深蓝漆木八角底座（y = 0..6）
  for (let y = 0; y <= 6; y++) {
    const halfX = y <= 2 ? 19 : 17;
    const halfZ = y <= 2 ? 13 : 11;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > halfX + halfZ - 5) continue;
        const onRim = Math.abs(dx) >= halfX - 1 || Math.abs(dz) >= halfZ - 1;
        const isStarInlay = y === 6 && dz === halfZ - 2 && (dx === 0 || Math.abs(dx) === 5 || Math.abs(dx) === 10);
        if (isStarInlay) {
          setV(g, cx + dx, y, cz + dz, dx === 0 ? PAL.starGold : PAL.starCyan, MAT_EMISSIVE);
        } else if (y === 0) {
          setV(g, cx + dx, y, cz + dz, onRim ? PAL.bronzeDark : PAL.lacqDeep, onRim ? MAT_FORGED : 'timber');
        } else if (onRim && (y === 2 || y === 6)) {
          setV(g, cx + dx, y, cz + dz, PAL.goldBright, MAT_FORGED);
        } else {
          const col = y >= 5 ? PAL.lacqRim : (onRim ? PAL.lacqNavy : PAL.lacqRoyal);
          setV(g, cx + dx, y, cz + dz, col, 'timber');
        }
      }
    }
  }

  // 底座底部减重镂空（使用 g.clear()，保留四周稳固着地底框）
  for (let y = 0; y <= 1; y++) {
    for (let dx = -11; dx <= 11; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        clearV(g, cx + dx, y, cz + dz);
      }
    }
  }

  // 2. 深蓝漆木双面透空拱形展架（两根侧柱 + 顶部高拱券，y = 6..48，中间大幅镂空透出怀表双面）
  for (let y = 6; y <= 48; y++) {
    for (let dx = -19; dx <= 19; dx++) {
      const inOuterRect = y <= 28 && Math.abs(dx) <= 18.5;
      const inOuterArch = y > 28 && Math.hypot(dx / 18.5, (y - 28) / 20.0) <= 1.0;
      if (!inOuterRect && !inOuterArch) continue;

      const inInnerRect = y <= 28 && Math.abs(dx) <= 14.5;
      const inInnerArch = y > 28 && Math.hypot(dx / 14.5, (y - 28) / 16.0) <= 1.0;
      if (inInnerRect || inInnerArch) continue;

      const zCenter = Math.round(cz - (y - 22) * 0.22);
      const isOuterTrim = (y <= 28 && Math.abs(dx) >= 17.5)
        || (y > 28 && Math.hypot(dx / 18.5, (y - 28) / 20.0) >= 0.91);
      const isInnerTrim = (y <= 28 && Math.abs(dx) <= 15.4)
        || (y > 28 && Math.hypot(dx / 14.5, (y - 28) / 16.0) <= 1.09);

      for (let oz = -2; oz <= 2; oz++) {
        const isGoldEdge = (isOuterTrim || isInnerTrim) && Math.abs(oz) >= 1;
        const col = isGoldEdge
          ? (oz === 2 ? PAL.goldSpec : PAL.brassMid)
          : (Math.abs(oz) === 2 ? PAL.lacqRoyal : PAL.lacqNavy);
        setV(g, cx + dx, y, zCenter + oz, col, isGoldEdge ? MAT_FORGED : 'timber');
      }
    }
  }

  // 3. 顶部拱心鎏金挂钩（y = 41..45）与底部双鎏金托爪（y = 6..12），将怀表与拱形展架牢牢 6-连通锚定
  for (let y = 41; y <= 45; y++) {
    const zHook = Math.round(cz - (y - 22) * 0.22);
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -1; dz <= 2; dz++) {
        setV(g, cx + dx, y, zHook + dz, (dx === 0 || y === 45) ? PAL.goldSpec : PAL.goldBright, MAT_FORGED);
      }
    }
  }
  for (const s of [-1, 1]) {
    const hx = cx + s * 7;
    for (let y = 6; y <= 12; y++) {
      for (let dz = -1; dz <= 6; dz++) {
        if (y > 9 && dz < 2) continue;
        for (let ox = -1; ox <= 1; ox++) {
          setV(g, hx + ox, y, cz + dz, (y === 12 || ox === 0) ? PAL.goldSpec : PAL.brassMid, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建双面镂空鎏金星盘怀表：外圈表壳、洋葱表冠与提环、星蓝天穹盘、透雕齿轮摆轮、赤道环、星辰指针与表镜晶罩。
 */
function buildOpenworkAstralWatch(g, cx, cz) {
  const R_OUT = 14.4;
  const R_IN = 11.4;

  // 1. 鎏金双面表壳外圈与 12 小时星标刻度（w ∈ [-3, +3]）
  for (let v = -15; v <= 15; v++) {
    for (let u = -15; u <= 15; u++) {
      const d = Math.hypot(u, v);
      if (d > R_OUT || d < R_IN) continue;
      const ang = Math.atan2(v, u);
      const isFlute = Math.cos(ang * 24) > 0.3;
      const isHourMark = d >= R_IN + 0.4 && d <= R_IN + 1.6 && Math.cos(ang * 12) > 0.88;

      for (let w = -3; w <= 3; w++) {
        if (Math.abs(w) === 3 && (d > R_OUT - 1.1 || d < R_IN + 0.6)) continue;
        const [wx, wy, wz] = watchToWorld(cx, cz, u, v, w);
        if (isHourMark && w === 2) {
          const isQuarter = Math.cos(ang * 4) > 0.9;
          setV(g, wx, wy, wz, isQuarter ? PAL.starGold : PAL.starCyan, MAT_EMISSIVE);
        } else if (Math.abs(w) >= 2) {
          setV(g, wx, wy, wz, (w > 0 && d < R_OUT - 0.8) ? PAL.goldSpec : PAL.goldBright, MAT_FORGED);
        } else {
          setV(g, wx, wy, wz, isFlute ? PAL.brassMid : PAL.bronzeDark, MAT_FORGED);
        }
      }
    }
  }

  // 2. 表盘内腔先做双面透空清理（g.clear()），再分层次精雕天穹盘与发条摆轮齿轮组
  for (let v = -11; v <= 11; v++) {
    for (let u = -11; u <= 11; u++) {
      if (Math.hypot(u, v) < R_IN - 0.4) {
        for (let w = -2; w <= 2; w++) {
          const [wx, wy, wz] = watchToWorld(cx, cz, u, v, w);
          clearV(g, wx, wy, wz);
        }
      }
    }
  }

  // 3. 上半深邃星蓝珐琅天穹盘（v >= 1，半月形双面珐琅天盘，嵌鎏金新月与星光点）
  for (let v = 1; v <= 11; v++) {
    for (let u = -11; u <= 11; u++) {
      const d = Math.hypot(u, v);
      if (d >= R_IN) continue;
      const arcBorder = 1.0 + Math.cos(u * 0.28) * 2.2;
      if (v < arcBorder) continue;

      const isBorderRim = v < arcBorder + 1.1;
      const inMoonOuter = Math.hypot(u + 4.0, v - 6.2) <= 2.6;
      const inMoonCut = Math.hypot(u + 2.8, v - 6.7) <= 2.2;
      const isCrescent = inMoonOuter && !inMoonCut;
      const isStar = !isCrescent && (
        (u === 4 && v === 7)
        || (u === 7 && v === 5)
        || (u === 1 && v === 9)
        || (u === -7 && v === 4)
        || (u === 3 && v === 4)
      );

      for (let w = -1; w <= 0; w++) {
        const [wx, wy, wz] = watchToWorld(cx, cz, u, v, w);
        if (isBorderRim) {
          setV(g, wx, wy, wz, PAL.goldBright, MAT_FORGED);
        } else if (isCrescent && w === 0) {
          setV(g, wx, wy, wz, PAL.starGold, MAT_EMISSIVE);
        } else if (isStar && w === 0) {
          setV(g, wx, wy, wz, (u > 0) ? PAL.starWhite : PAL.starCyan, MAT_EMISSIVE);
        } else {
          const col = d < 5.5 ? PAL.skyAzure : (d < 8.5 ? PAL.skyCobalt : PAL.skyAbyss);
          setV(g, wx, wy, wz, col, 'glaze');
        }
      }
    }
  }

  // 4. 下半透雕发条摆轮齿轮组（3 枚咬合齿轮 + 红宝石轴承 + 镂空夹板桥，双面可见）
  const gears = [
    { gu: -4.2, gv: -4.2, r: 4.8, teeth: 10, w: -1, col: PAL.copperRose, rim: PAL.goldBright, jewel: PAL.rubyBright },
    { gu: 4.5,  gv: -3.6, r: 4.4, teeth: 12, w: 0,  col: PAL.goldBright, rim: PAL.goldSpec,   jewel: PAL.rubyDeep },
    { gu: 0.2,  gv: -7.5, r: 3.1, teeth: 8,  w: -1, col: PAL.brassMid,   rim: PAL.copperRose, jewel: PAL.rubyBright },
  ];
  for (const gr of gears) {
    const rInt = Math.ceil(gr.r) + 2;
    for (let du = -rInt; du <= rInt; du++) {
      for (let dv = -rInt; dv <= rInt; dv++) {
        const u = gr.gu + du;
        const v = gr.gv + dv;
        if (Math.hypot(u, v) >= R_IN + 0.3) continue;
        const d = Math.hypot(du, dv);
        const ang = Math.atan2(dv, du);
        const isTooth = Math.cos(ang * gr.teeth) > 0.35;
        const rMax = isTooth ? gr.r + 0.9 : gr.r;
        if (d > rMax) continue;

        const isSpoke = d <= 1.6 || d >= gr.r - 1.2 || Math.abs(Math.cos(ang * 3)) > 0.72;
        if (!isSpoke) continue;

        const [wx, wy, wz] = watchToWorld(cx, cz, u, v, gr.w);
        if (d <= 1.1) {
          setV(g, wx, wy, wz, gr.jewel, MAT_EMISSIVE);
        } else {
          setV(g, wx, wy, wz, d >= gr.r - 0.8 ? gr.rim : gr.col, MAT_FORGED);
        }
      }
    }
  }

  // 水平与竖向鎏金机芯夹板桥（将齿轮、表壳内圈与中央轴心牢固 6-连通桥接）
  for (let u = -11; u <= 11; u++) {
    const [wx, wy, wz] = watchToWorld(cx, cz, u, 0, -1);
    setV(g, wx, wy, wz, Math.abs(u) <= 2 ? PAL.goldSpec : PAL.brassMid, MAT_FORGED);
  }
  for (let v = -11; v <= 3; v++) {
    const [wx, wy, wz] = watchToWorld(cx, cz, 0, v, -1);
    setV(g, wx, wy, wz, PAL.brassMid, MAT_FORGED);
  }

  // 5. 交错黄铜赤道环与黄道偏心星盘环（w = +1）
  for (let a = 0; a < 120; a++) {
    const ang = (a / 120) * Math.PI * 2;
    const eu = Math.cos(ang) * 7.6 + 1.4;
    const ev = Math.sin(ang) * 7.6 + 1.2;
    if (Math.hypot(eu, ev) < R_IN + 0.5) {
      const [wx, wy, wz] = watchToWorld(cx, cz, eu, ev, 1);
      setV(g, wx, wy, wz, (a % 15 === 0) ? PAL.starGold : PAL.goldBright, (a % 15 === 0) ? MAT_EMISSIVE : MAT_FORGED);
    }
    const qu = Math.cos(ang) * 10.6;
    const qv = Math.sin(ang) * 4.4;
    const rotU = qu * 0.866 - qv * 0.5;
    const rotV = qu * 0.5 + qv * 0.866;
    if (Math.hypot(rotU, rotV) < R_IN + 0.5) {
      const [wx, wy, wz] = watchToWorld(cx, cz, rotU, rotV, 1);
      setV(g, wx, wy, wz, PAL.brassMid, MAT_FORGED);
    }
  }

  // 6. 蓝钢星辰指针与中央红宝石表轴（w = +2）
  const hands = [
    { len: 7.2, ang: Math.PI * 0.78, col: PAL.bluedSteel },
    { len: 10.2, ang: Math.PI * 0.18, col: PAL.bluedSteel },
    { len: 9.0, ang: -Math.PI * 0.58, col: PAL.goldSpec },
  ];
  for (const h of hands) {
    const steps = Math.ceil(h.len * 2);
    for (let i = 0; i <= steps; i++) {
      const r = (i / steps) * h.len;
      const hu = Math.cos(h.ang) * r;
      const hv = Math.sin(h.ang) * r;
      const [wx, wy, wz] = watchToWorld(cx, cz, hu, hv, 2);
      const isTip = i >= steps - 1;
      setV(g, wx, wy, wz, isTip ? PAL.starWhite : h.col, isTip ? MAT_EMISSIVE : MAT_FORGED);
    }
  }
  for (let w = -1; w <= 2; w++) {
    for (let du = -1; du <= 1; du++) {
      for (let dv = -1; dv <= 1; dv++) {
        if (Math.abs(du) + Math.abs(dv) <= 1) {
          const [wx, wy, wz] = watchToWorld(cx, cz, du, dv, w);
          const isCap = w === 2 && du === 0 && dv === 0;
          setV(g, wx, wy, wz, isCap ? PAL.rubyBright : PAL.goldSpec, isCap ? MAT_EMISSIVE : MAT_FORGED);
        }
      }
    }
  }

  // 7. 半透明薄拱表镜晶罩（覆盖正面 w = +3，glass）
  for (let v = -12; v <= 12; v++) {
    for (let u = -12; u <= 12; u++) {
      const d = Math.hypot(u, v);
      if (d > R_IN + 0.6) continue;
      const domeW = d < 7.5 ? 3.5 : 3.0;
      const [wx, wy, wz] = watchToWorld(cx, cz, u, v, domeW);
      const sheen = Math.abs(u - v - 2.5) < 2.0;
      setV(g, wx, wy, wz, sheen ? PAL.glassIce : PAL.glassBlue, MAT_CRYSTAL);
    }
  }

  // 8. 顶部洋葱表冠（v = 14..17）与镂空鎏金提环（v = 16..22，衔接展架顶部挂钩）
  for (let v = 14; v <= 17; v++) {
    const r = v === 16 ? 2.6 : 1.9;
    for (let du = -3; du <= 3; du++) {
      for (let dw = -3; dw <= 3; dw++) {
        if (Math.hypot(du, dw) <= r) {
          const [wx, wy, wz] = watchToWorld(cx, cz, du, v, dw);
          setV(g, wx, wy, wz, (v === 16 || dw > 0) ? PAL.goldSpec : PAL.brassMid, MAT_FORGED);
        }
      }
    }
  }
  for (let dv = -3; dv <= 3; dv++) {
    for (let du = -4; du <= 4; du++) {
      const d = Math.hypot(du / 4.0, dv / 3.2);
      if (d > 1.0) continue;
      for (let dw = -1; dw <= 1; dw++) {
        const [wx, wy, wz] = watchToWorld(cx, cz, du, 19.5 + dv, dw);
        if (d < 0.52) {
          clearV(g, wx, wy, wz);
        } else {
          setV(g, wx, wy, wz, dw >= 0 ? PAL.goldSpec : PAL.goldBright, MAT_FORGED);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(48, 54, 38, VS);
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);
  const cx = 24;
  const cz = 19;

  // 1. 深蓝漆木八角底座与双面透空拱形展架（y = 0..48）
  buildNavyLacquerArchStand(g, cx, cz);

  // 2. 双面镂空鎏金星盘怀表、星蓝天穹盘、透雕齿轮组与表镜晶罩
  buildOpenworkAstralWatch(g, cx, cz);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export const buildVisual = build;

export default {
  id: DEFAULT_ID,
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
};
