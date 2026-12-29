/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_broken_ancient_parapet.js
 * Phase 5 道路桥梁硬表面场景道具微体素精雕：残破古石护墙（c10_rdw_broken_ancient_parapet）
 * 纯硬质微体素精雕（VS = 1/32m，长约 2.56m，高约 1.38m，深约 1.09m），无水体/布料/任何植被。
 * 结构包含：风化灰白与暖褐条石错缝砌筑的古桥/官道矮护墙（y=0 稳固着地），左侧保留完整方雕柱头终端墩与阶梯状压顶石
 * （柱腹雕框、墙底排水孔与风化缺口均经 g.clear() 精准挖空，接缝嵌古铁燕尾榫扣 metallic_forged），
 * 右侧呈锯齿阶梯状自然崩塌断口，露出内部灰浆碎石芯，并在崩塌脚下散落多块斜倾大小条石残块与砂砾碎屑，
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c10_rdw_broken_ancient_parapet';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([2.5, 1.375, 0.9688]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['ruin', 'parapet', 'ancient_stone', 'bridge_wall', 'roadway_prop'],
    mounts: [
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'roadway_structure',
  subcategory: 'broken_ancient_parapet',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'ashlar';
const MAT_FORGED = 'forged_metal';

// 19 阶风化灰白石灰岩、暖褐砂岩、灰浆碎石芯与古锻铁榫扣色板（全整数 RGB）
const PAL = Object.freeze({
  // 风化灰白条石
  limeBright: 0xd6d2c7,
  limePale: 0xbcb8ac,
  limeMid: 0x9c988c,
  limeGrey: 0x7d7a71,
  limeDark: 0x5c5952,
  // 暖褐风化砂岩条石
  warmPale: 0xc9b89d,
  warmBuff: 0xb09b7d,
  warmOchre: 0x967e5e,
  warmTan: 0x7a654a,
  warmBrown: 0x594936,
  // 灰浆缝、碎石芯与砂砾碎屑
  mortarPale: 0xa69f92,
  mortarDust: 0x878074,
  mortarMid: 0x69635a,
  mortarDark: 0x4a4640,
  mortarDeep: 0x302d29,
  // 古铁燕尾榫扣与柱侧栓环（metallic_forged）
  ironSpec: 0x8a9199,
  ironMid: 0x4d5259,
  ironDark: 0x2b2e33,
  ironRust: 0x6e3d28,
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

function hash2(a, b) {
  let n = Math.imul(a, 374761393) + Math.imul(b, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  return (Math.imul(n, 1274126177) >>> 0) % 100;
}

function pickAshlarColor(course, blockIdx, isTop, isWeatherEdge) {
  const h = hash2(blockIdx * 17 + 13, course * 29 + 7);
  if (isWeatherEdge) return h > 50 ? PAL.limeBright : PAL.warmPale;
  if (isTop) return h > 55 ? PAL.limePale : PAL.warmBuff;
  if (h > 78) return PAL.warmBuff;
  if (h > 62) return PAL.warmOchre;
  if (h > 42) return PAL.limePale;
  if (h > 22) return PAL.limeMid;
  if (h > 10) return PAL.warmTan;
  return PAL.limeGrey;
}

/**
 * 构建左侧完整方雕柱头终端墩（x = cx - 38 .. cx - 25, y = 0..43，稳固着地 y = 0）。
 */
function buildTerminalPier(g, cx, cz) {
  const px = cx - 32;

  // 1. 柱墩基座（y = 0..7，宽 13×13 阶梯收束至 11×11）
  for (let y = 0; y <= 7; y++) {
    const hw = y <= 3 ? 6 : 5;
    for (let ox = -hw; ox <= hw; ox++) {
      for (let oz = -hw; oz <= hw; oz++) {
        if (y === 7 && (Math.abs(ox) === hw && Math.abs(oz) === hw)) continue;
        const isMortar = y === 3 && (Math.abs(ox) === hw || Math.abs(oz) === hw);
        let col = pickAshlarColor(Math.floor(y / 3), ox + 20, y === 7, false);
        if (y === 0) col = PAL.mortarDeep;
        else if (isMortar) col = PAL.mortarDark;
        setV(g, px + ox, y, cz + oz, col, MAT_SOLID);
      }
    }
  }

  // 2. 柱身（y = 8..34，截面 9×9，错缝条石砌筑）
  for (let y = 8; y <= 34; y++) {
    const course = Math.floor((y - 8) / 5);
    const localY = (y - 8) % 5;
    for (let ox = -4; ox <= 4; ox++) {
      for (let oz = -4; oz <= 4; oz++) {
        const onFace = Math.abs(ox) === 4 || Math.abs(oz) === 4;
        const isCorner = Math.abs(ox) === 4 && Math.abs(oz) === 4;
        const isHorizJoint = localY === 0 && onFace;
        const isVertJoint = onFace && !isCorner && ((course & 1) ? (ox === 0 || oz === 0) : (Math.abs(ox) === 2 || Math.abs(oz) === 2));
        if (isHorizJoint || isVertJoint) {
          setV(g, px + ox, y, cz + oz, PAL.mortarDark, MAT_SOLID);
        } else {
          const blk = Math.floor((ox + 5) / 4) + Math.floor((oz + 5) / 4) * 3;
          const col = pickAshlarColor(course + 3, blk, false, isCorner && localY >= 3);
          setV(g, px + ox, y, cz + oz, col, MAT_SOLID);
        }
      }
    }
  }

  // 柱身前/后/左三面内凹雕框（使用 g.clear() 精准浅雕 1 体素）
  for (let y = 14; y <= 29; y++) {
    for (let d = -2; d <= 2; d++) {
      clearV(g, px + d, y, cz + 4);
      clearV(g, px + d, y, cz - 4);
      clearV(g, px - 4, y, cz + d);
    }
  }

  // 3. 阶梯状方雕柱头与低矮方锥顶石（y = 35..43）
  const capTiers = [
    { y0: 35, y1: 36, hw: 5, col: PAL.limePale },
    { y0: 37, y1: 39, hw: 6, col: PAL.limeBright },
    { y0: 40, y1: 40, hw: 5, col: PAL.warmPale },
    { y0: 41, y1: 41, hw: 4, col: PAL.limePale },
    { y0: 42, y1: 42, hw: 3, col: PAL.warmBuff },
    { y0: 43, y1: 43, hw: 2, col: PAL.limeBright },
  ];
  for (const tier of capTiers) {
    for (let y = tier.y0; y <= tier.y1; y++) {
      for (let ox = -tier.hw; ox <= tier.hw; ox++) {
        for (let oz = -tier.hw; oz <= tier.hw; oz++) {
          if (y >= 41 && Math.abs(ox) === tier.hw && Math.abs(oz) === tier.hw) continue;
          const h = hash2(ox + y * 5, oz + 31);
          const col = h > 80 ? PAL.warmOchre : (h < 18 ? PAL.limeGrey : tier.col);
          setV(g, px + ox, y, cz + oz, col, MAT_SOLID);
        }
      }
    }
  }

  // 柱头右侧一处细微风化崩角（g.clear()）
  clearV(g, px + 6, 39, cz + 6);
  clearV(g, px + 6, 39, cz + 5);
  clearV(g, px + 5, 39, cz + 6);

  // 4. 柱身正面镶嵌一枚古锻铁拴马/挂灯铁环（z = cz + 5, y = 21..25，环孔用 g.clear() 挖空）
  for (let ox = -1; ox <= 1; ox++) {
    for (let oy = -1; oy <= 1; oy++) {
      setV(g, px + ox, 24 + oy, cz + 4, PAL.ironDark, MAT_FORGED);
    }
  }
  setV(g, px, 24, cz + 5, PAL.ironMid, MAT_FORGED);
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = -2; oy <= 2; oy++) {
      const d = Math.hypot(ox, oy);
      if (d <= 2.3 && d >= 1.1) {
        setV(g, px + ox, 22 + oy, cz + 5, (oy > 0) ? PAL.ironSpec : PAL.ironRust, MAT_FORGED);
      }
    }
  }
}

/**
 * 构建古石护墙主体、阶梯状压顶石、墙底排水孔与右侧锯齿崩塌断口（x = cx - 27 .. cx + 28, y = 0..31）。
 */
function buildParapetWallAndCollapse(g, cx, cz) {
  // 1. 墙基条石垫层（y = 0..4，x = cx - 27 .. cx + 25）
  for (let x = cx - 27; x <= cx + 25; x++) {
    // 右侧墙基逐步破碎收窄
    const collapseFactor = Math.max(0, (x - (cx + 10)) / 15);
    const maxY = Math.round(4 - collapseFactor * 3);
    const hwZ = Math.round(5 - collapseFactor * 1.5);
    for (let y = 0; y <= maxY; y++) {
      for (let oz = -hwZ; oz <= hwZ; oz++) {
        const isJoint = ((x - cx + 40) % 8 === 0) && Math.abs(oz) === hwZ;
        let col = pickAshlarColor(0, Math.floor((x + 40) / 8), y === maxY, false);
        if (y === 0) col = PAL.mortarDeep;
        else if (isJoint) col = PAL.mortarDark;
        setV(g, x, y, cz + oz, col, MAT_SOLID);
      }
    }
  }

  // 2. 护墙错缝条石主体（y = 5..25，右侧自 x = cx + 2 起呈阶梯锯齿崩塌断口）
  for (let x = cx - 27; x <= cx + 24; x++) {
    const dx = x - cx;
    // 自然阶梯崩塌上限曲线：dx <= 2 完整至 y=25，dx > 2 按砌石层阶梯跌落
    let wallTopY = 25;
    if (dx > 2 && dx <= 9) wallTopY = 25;
    else if (dx > 9 && dx <= 15) wallTopY = 19;
    else if (dx > 15 && dx <= 20) wallTopY = 14;
    else if (dx > 20) wallTopY = 9;

    for (let y = 5; y <= wallTopY; y++) {
      const course = Math.floor((y - 5) / 5);
      const localY = (y - 5) % 5;
      const offset = (course & 1) * 4;
      const blockIdx = Math.floor((x + 50 + offset) / 9);
      const localX = (x + 50 + offset) % 9;

      // 在崩塌断口边缘按块随机/确定性微调断口进深，露出内部灰浆碎石芯
      const breakDist = wallTopY - y;
      const isBreakEdge = (dx > 6 && dx >= (wallTopY === 25 ? 7 : wallTopY === 19 ? 13 : wallTopY === 14 ? 18 : 22));
      if (isBreakEdge && hash2(x * 3, y * 7) > 68) continue;

      for (let oz = -4; oz <= 4; oz++) {
        // 断口处保留内部灰浆碎石芯外露
        const isCore = Math.abs(oz) <= 2 && isBreakEdge;
        if (isBreakEdge && Math.abs(oz) === 4 && hash2(x + oz * 5, y) > 52) continue;

        const onFace = Math.abs(oz) === 4;
        const isMortar = onFace && (localY === 0 || localX === 0);
        if (isCore) {
          const h = hash2(x + 11, y * 13 + oz);
          const col = h > 65 ? PAL.mortarPale : (h > 30 ? PAL.mortarMid : PAL.warmBrown);
          setV(g, x, y, cz + oz, col, MAT_SOLID);
        } else if (isMortar) {
          setV(g, x, y, cz + oz, PAL.mortarDark, MAT_SOLID);
        } else {
          const col = pickAshlarColor(course + 1, blockIdx, false, breakDist === 0 && onFace);
          setV(g, x, y, cz + oz, col, MAT_SOLID);
        }
      }
    }
  }

  // 3. 墙底古桥排水拱孔（位于 x = cx - 14 .. cx - 10, y = 5..10，用 g.clear() 前后贯通挖空）
  for (let y = 5; y <= 10; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (y === 10 && Math.abs(dx) === 2) continue;
      for (let oz = -5; oz <= 5; oz++) {
        clearV(g, cx - 12 + dx, y, cz + oz);
      }
    }
  }

  // 4. 完整段阶梯状压顶石（x = cx - 27 .. cx + 8, y = 26..30，带双阶檐线与古铁燕尾榫扣）
  for (let x = cx - 27; x <= cx + 8; x++) {
    // 压顶石右端自 cx + 5 起呈断裂斜口
    const isBrokenTip = x >= cx + 5;
    const blockIdx = Math.floor((x + 40) / 10);
    const localX = (x + 40) % 10;

    for (let y = 26; y <= 30; y++) {
      const hwZ = y <= 27 ? 5 : (y <= 29 ? 4 : 3);
      for (let oz = -hwZ; oz <= hwZ; oz++) {
        if (isBrokenTip && (oz + (x - cx - 5) > 3)) continue;
        if (y === 30 && Math.abs(oz) === hwZ && (localX === 0 || localX === 9)) continue;
        const isSeam = localX === 0 && (y >= 26);
        const isIronCramp = y === 30 && Math.abs(oz) <= 1 && (localX === 0 || localX === 1 || localX === 9) && x < cx + 3;
        if (isIronCramp) {
          setV(g, x, y, cz + oz, localX === 0 ? PAL.ironRust : PAL.ironMid, MAT_FORGED);
        } else if (isSeam) {
          setV(g, x, y, cz + oz, PAL.mortarDark, MAT_SOLID);
        } else {
          const col = pickAshlarColor(7, blockIdx, y >= 29, y === 27 && Math.abs(oz) === hwZ);
          setV(g, x, y, cz + oz, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建右侧崩塌脚下散落的大小条石残块与砂砾碎屑坡堆（y = 0..14，稳固贴地 y = 0）。
 */
function buildFallenAshlarRubbleAndGrit(g, cx, cz) {
  // 1. 崩塌区贴地砂砾与碎石屑垫层（y = 0..5，自然包裹残石底部，使散落残块与主体构成连贯遗迹坡）
  for (let dx = 4; dx <= 41; dx++) {
    for (let dz = -15; dz <= 16; dz++) {
      const dist = Math.hypot((dx - 22) / 19.5, dz / 15.5);
      if (dist > 1.0) continue;
      const h = hash2(dx + 73, dz + 41);
      const maxY = Math.max(0, Math.round((1.0 - dist) * 5.2 + (h > 65 ? 1 : 0) - 0.6));
      for (let y = 0; y <= maxY; y++) {
        const hh = hash2(dx * 5 + y, dz * 7);
        let col = PAL.mortarDust;
        if (y === 0) col = PAL.mortarDeep;
        else if (hh > 78) col = PAL.limePale;
        else if (hh > 58) col = PAL.warmBuff;
        else if (hh > 35) col = PAL.mortarPale;
        else if (hh < 18) col = PAL.mortarDark;
        setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
      }
    }
  }

  // 2. 五块大小不一、呈自然倾斜角度砸落的古条石与压顶石残块（y = 0..13）
  const blocks = [
    // 斜靠在崩塌断口前的大块压顶石残段
    { x: cx + 19, y: 5, z: cz + 7,  hx: 5.5, hy: 3.2, hz: 4.0, yaw: 0.35, pitch: 0.25, colA: PAL.limePale, colB: PAL.warmPale },
    // 滚落至右侧较远处的厚重暖褐条石块
    { x: cx + 31, y: 3, z: cz + 1,  hx: 5.0, hy: 3.4, hz: 3.6, yaw: -0.45, pitch: 0.12, colA: PAL.warmBuff, colB: PAL.warmOchre },
    // 崩塌后侧（-Z）斜卧的灰白条石残块
    { x: cx + 22, y: 3, z: cz - 8,  hx: 4.6, hy: 2.8, hz: 3.2, yaw: 0.60, pitch: -0.18, colA: PAL.limeMid, colB: PAL.limeBright },
    // 护墙前脚滚落的方石残角
    { x: cx + 10, y: 2, z: cz + 10, hx: 3.4, hy: 2.4, hz: 3.0, yaw: -0.25, pitch: 0.15, colA: PAL.warmTan, colB: PAL.limeGrey },
    // 紧贴断口斜搭的断块
    { x: cx + 25, y: 7, z: cz - 1,  hx: 4.2, hy: 2.8, hz: 3.2, yaw: 0.22, pitch: -0.35, colA: PAL.limeBright, colB: PAL.warmBuff },
  ];

  for (const b of blocks) {
    const cy = Math.cos(b.yaw);
    const sy = Math.sin(b.yaw);
    const cp = Math.cos(b.pitch);
    const sp = Math.sin(b.pitch);
    const rMax = Math.ceil(Math.hypot(b.hx, b.hy, b.hz)) + 1;

    for (let dx = -rMax; dx <= rMax; dx++) {
      for (let dy = -rMax; dy <= rMax; dy++) {
        for (let dz = -rMax; dz <= rMax; dz++) {
          const wy = Math.round(b.y + dy);
          if (wy < 0) continue;
          // 逆旋转到残块局部坐标
          const rx1 = dx * cy + dz * sy;
          const rz1 = -dx * sy + dz * cy;
          const ry2 = dy * cp - rx1 * sp;
          const rx2 = dy * sp + rx1 * cp;

          if (Math.abs(rx2) > b.hx || Math.abs(ry2) > b.hy || Math.abs(rz1) > b.hz) continue;
          // 残块棱角微崩缺，避免死板长方体
          const edgeScore = Math.abs(rx2) / b.hx + Math.abs(ry2) / b.hy + Math.abs(rz1) / b.hz;
          if (edgeScore > 2.68 && hash2(dx + 20, dz + dy * 7) > 35) continue;

          const col = ry2 > b.hy * 0.45 ? b.colA : (ry2 < -b.hy * 0.45 ? PAL.mortarDark : b.colB);
          setV(g, b.x + dx, wy, b.z + dz, col, MAT_SOLID);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(88, 48, 40, VS);
  const cx = 42;
  const cz = 20;

  // 1. 左侧完整方雕柱头终端墩与古锻铁挂环（y = 0..43）
  buildTerminalPier(g, cx, cz);

  // 2. 古石护墙错缝条石主体、阶梯状压顶石、排水拱孔与右侧锯齿崩塌断口（y = 0..30）
  buildParapetWallAndCollapse(g, cx, cz);

  // 3. 右侧崩塌脚下散落大小条石残块与砂砾碎屑坡堆（y = 0..12）
  buildFallenAshlarRubbleAndGrit(g, cx, cz);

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
