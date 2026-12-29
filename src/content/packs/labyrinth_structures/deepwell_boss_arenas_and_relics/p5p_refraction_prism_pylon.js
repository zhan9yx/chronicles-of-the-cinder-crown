/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p5p_refraction_prism_pylon.js
 * Phase 5 深井首领竞技场机关微体素精雕：折射棱镜塔柱（c8_dwb_mech_refraction_prism_pylon）
 * 纯硬质微体素精雕（VS = 1/32m，占地约 1.09m × 1.03m，高约 2.25m），无水体/布料/植被。
 * 结构包含：贴地三阶六角石座与前侧黄铜调角刻度盘（y=0 稳固着地）、三道 120 度对称弧形黄铜导光翼架
 * （翼腹经 g.clear() 精准镂空减重）、中央耸立的细长八面体虹彩折光主棱镜柱
 * （translucent_crystal 棱镜外壳 + iridescent_scale 折光棱脊 + emissive_rune 青金折射光芯），
 * 以及顶部黄铜调焦光圈环与虹膜叶片（metallic_forged），经 pruneFloatingVoxels 保证 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c8_dwb_mech_refraction_prism_pylon';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([1.0938, 2.25, 1.0313]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_mechanism',
  subcategory: 'refraction_prism_pylon',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'prism_dial',
      kind: 'control',
      approachLocal: { position: { x: 0, y: 0, z: 0.92 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0, y: 0.44, z: 0.42 }, yawRad: Math.PI },
      exitLocal: { position: { x: 0, y: 0, z: 0.92 }, yawRad: Math.PI },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'prism_alignment_control',
      kind: 'control',
      socket: 'prism_dial',
      at: [0, 0.44, 0.42],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道
const MAT_SOLID = 'stone';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_IRID = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶六角石座、锻造黄铜导光翼架、虹彩折光棱镜与青金折射光芯色板（全整数 RGB）
const PAL = Object.freeze({
  // 三阶六角古石座
  stonePale: 0x9aa0ad,
  stoneMid: 0x6c7382,
  stoneDark: 0x454a57,
  stoneDeep: 0x262933,
  // 锻造黄铜导光翼架与调焦光圈环（metallic_forged）
  brassSpec: 0xfff0b0,
  brassBright: 0xf0c254,
  brassMid: 0xc28e2b,
  brassDark: 0x7d5715,
  brassDeep: 0x4a310a,
  // 棱镜半透明水晶外壳（translucent_crystal）
  prismIce: 0xaef2ff,
  prismAzure: 0x4db8ff,
  prismSapphire: 0x246ee0,
  prismTeal: 0x2bd6b5,
  prismViolet: 0x8f52e8,
  // 虹彩棱脊切面（iridescent_scale）
  iridCyan: 0x62f5eb,
  iridMagenta: 0xd966ff,
  // 青金折射光芯自发光（emissive_rune）
  coreWhite: 0xf2ffff,
  coreCyan: 0x66f5ff,
  coreLapis: 0x2c8cff,
  coreGold: 0xffe066,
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

function hexDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(az, ax * 0.866025 + az * 0.5);
}

/**
 * 构建贴地三阶六角石座、导光符槽、前侧黄铜调角控制盘与中央聚光杯（y = 0..19，稳固着地 y = 0）。
 */
function buildHexagonalSteppedPedestal(g, cx, cz) {
  const tiers = [
    { y0: 0, y1: 5,  r: 15.0 },
    { y0: 6, y1: 11, r: 12.2 },
    { y0: 12, y1: 16, r: 9.4 },
  ];

  for (const tr of tiers) {
    for (let y = tr.y0; y <= tr.y1; y += 1) {
      const r = y === tr.y1 ? tr.r - 0.5 : tr.r;
      for (let dx = -Math.ceil(r + 2); dx <= Math.ceil(r + 2); dx += 1) {
        for (let dz = -Math.ceil(r + 2); dz <= Math.ceil(r + 2); dz += 1) {
          const hd = hexDist(dx, dz);
          if (hd > r) continue;

          const isOuter = hd > r - 1.4;
          const isBrassTrim = (y === tr.y1 || y === tr.y0 + 1) && isOuter;
          const ang = Math.atan2(dz, dx);
          // 沿六角三条主轴的青金导光凹槽
          const isLightChannel = y === tr.y1 && hd > 3.5 && hd < r - 1.4 && Math.abs(Math.sin(ang * 3)) < 0.14;

          if (isLightChannel) {
            setV(g, cx + dx, y, cz + dz, PAL.coreCyan, MAT_EMISSIVE);
          } else if (isBrassTrim) {
            setV(g, cx + dx, y, cz + dz, y === tr.y1 ? PAL.brassBright : PAL.brassMid, MAT_FORGED);
          } else {
            const block = ((Math.floor((dx + 20) / 3) + Math.floor((dz + 20) / 3) + y) & 1);
            const col = y === 0
              ? PAL.stoneDeep
              : (isOuter ? (block ? PAL.stonePale : PAL.stoneMid) : PAL.stoneDark);
            setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
          }
        }
      }
    }
  }

  // 第三阶顶面中央用 g.clear() 挖出聚光井环槽，保留中心晶座柱
  for (let y = 14; y <= 16; y += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > 3.2 && d < 6.2) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }
  // 中心聚光黄铜发射承杯（y = 14..18）
  for (let y = 14; y <= 18; y += 1) {
    const r = y <= 16 ? 3.4 : (y === 17 ? 4.4 : 3.2);
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const isCore = y >= 17 && d <= 2.0;
        setV(g, cx + dx, y, cz + dz, isCore ? PAL.coreCyan : (d > r - 1.1 ? PAL.brassSpec : PAL.brassMid), isCore ? MAT_EMISSIVE : MAT_FORGED);
      }
    }
  }

  // 正面（+Z）黄铜调角控制盘与分光准星（y = 10..16, z = cz + 10..cz + 13，对应 prism_dial 交互槽）
  for (let y = 10; y <= 16; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = 10; dz <= 12; dz += 1) {
        const d = Math.hypot(dx, y - 13);
        if (d > 3.4) continue;
        const isFront = dz === 12;
        if (isFront && d <= 1.4) {
          setV(g, cx + dx, y, cz + dz, d <= 0.6 ? PAL.coreWhite : PAL.coreGold, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, cz + dz, d > 2.4 ? PAL.brassSpec : PAL.brassDark, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建三道 120 度对称弧形黄铜导光翼架（自六角石座外展再向上聚拢托持顶部调焦光圈环，y = 5..62）。
 */
function buildThreeBrassLightWings(g, cx, cz) {
  // 角度 -90°(后), 30°(右前), 150°(左前)，让出正面 +Z 交互控制盘视野
  const wingAngles = [-Math.PI * 0.5, Math.PI / 6, (5 * Math.PI) / 6];

  for (const ang of wingAngles) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const tanX = -sinA;
    const tanZ = cosA;

    const steps = 76;
    let prevR = 13.0;
    let prevY = 6;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps; // 0 石座脚 -> 1 聚拢至顶光圈环
      // 优雅外展 S-弧线：下段外扩至 r = 16.0，中上段收束至 r = 9.5 接入调焦光圈环
      const curR = 13.0 + Math.sin(t * Math.PI * 0.85) * 3.8 - Math.pow(t, 1.55) * 4.2;
      const curY = Math.round(6 + t * 55);

      const yMin = Math.min(prevY, curY);
      const yMax = Math.max(prevY, curY);

      // 翼架径向厚度（外脊亮铜 + 内凹透槽 + 导光亮棱）
      for (let y = yMin; y <= yMax; y += 1) {
        for (let dr = -2; dr <= 2; dr += 1) {
          const rPos = curR + dr;
          // 翼腹镂空装饰窗（中段 dr === 0 周期性以 g.clear() 保持轻盈感）
          const isWindow = dr === 0 && t > 0.22 && t < 0.78 && ((Math.floor(t * 14) & 1) === 0);
          for (let w = -1; w <= 1; w += 1) {
            if (Math.abs(dr) === 2 && Math.abs(w) === 1) continue;
            const px = cx + cosA * rPos + tanX * w;
            const pz = cz + sinA * rPos + tanZ * w;
            if (isWindow && w === 0) {
              clearV(g, px, y, pz);
              continue;
            }
            const isInnerLightRail = dr === -2 && w === 0 && t > 0.14 && t < 0.88;
            if (isInnerLightRail) {
              setV(g, px, y, pz, ((i % 5 === 0) ? PAL.coreWhite : PAL.coreGold), MAT_EMISSIVE);
            } else {
              const col = dr === 2
                ? PAL.brassSpec
                : (w === 0 ? PAL.brassBright : (dr < 0 ? PAL.brassDark : PAL.brassMid));
              setV(g, px, y, pz, col, MAT_FORGED);
            }
          }
        }
      }
      prevR = curR;
      prevY = curY;
    }

    // 下、中两道水平黄铜撑臂连接翼架与中央棱镜基座（保证高强度 6-连通）
    for (const braceY of [18, 22]) {
      for (let r = 4.0; r <= 14.5; r += 0.7) {
        setV(g, cx + cosA * r, braceY, cz + sinA * r, PAL.brassBright, MAT_FORGED);
        setV(g, cx + cosA * r, braceY - 1, cz + sinA * r, PAL.brassDark, MAT_FORGED);
      }
    }
    // 顶部三道向心调焦撑臂接入光圈环与棱镜上颈（y = 58..60）
    for (let r = 4.2; r <= 10.5; r += 0.7) {
      setV(g, cx + cosA * r, 59, cz + sinA * r, PAL.brassSpec, MAT_FORGED);
      setV(g, cx + cosA * r, 58, cz + sinA * r, PAL.brassMid, MAT_FORGED);
    }
  }
}

/**
 * 构建顶部黄铜调焦光圈环与六瓣虹膜校准叶片（y = 57..63）。
 */
function buildFocusingApertureRing(g, cx, cz) {
  for (let y = 57; y <= 62; y += 1) {
    const rOut = (y === 59 || y === 60) ? 11.4 : 10.4;
    const rIn = (y === 59 || y === 60) ? 7.8 : 8.6;
    for (let dx = -12; dx <= 12; dx += 1) {
      for (let dz = -12; dz <= 12; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOut || d < rIn) continue;
        const ang = Math.atan2(dz, dx);
        const isAimStud = (y === 59 || y === 60) && d > rOut - 1.2 && Math.abs(Math.sin(ang * 3)) < 0.14;
        const isRim = d > rOut - 1.1 || d < rIn + 0.9;
        if (isAimStud) {
          setV(g, cx + dx, y, cz + dz, PAL.coreCyan, MAT_EMISSIVE);
        } else {
          const col = y === 62 || isRim ? PAL.brassSpec : (y === 57 ? PAL.brassDeep : PAL.brassBright);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 光圈环内缘 6 枚微伸向棱镜的黄铜调焦游标齿（y = 59..60）
  for (let k = 0; k < 6; k += 1) {
    const ang = (k * Math.PI) / 3;
    for (let r = 6.2; r <= 8.4; r += 0.7) {
      setV(g, cx + Math.cos(ang) * r, 60, cz + Math.sin(ang) * r, r < 7.0 ? PAL.coreGold : PAL.brassSpec, r < 7.0 ? MAT_EMISSIVE : MAT_FORGED);
    }
  }
}

/**
 * 构建中央细长八面体虹彩折光主棱镜柱（y = 17..71，外层 translucent_crystal + 虹彩棱脊 + 内芯 emissive_rune）。
 */
function buildIridescentRefractionPrism(g, cx, cz) {
  const botY = 17;
  const midY = 44;
  const topY = 71;

  for (let y = botY; y <= topY; y += 1) {
    // 细长双尖八面体包络：中部 y = 44 最宽（r = 6.8），向下收束至底座（r = 2.4），向上收锋成锐尖（r = 0.8）
    let r;
    if (y <= midY) {
      const t = (y - botY) / (midY - botY);
      r = 2.4 + Math.pow(t, 0.72) * 4.4;
    } else {
      const t = (y - midY) / (topY - midY);
      r = Math.max(0.75, 6.8 * Math.pow(1 - t * 0.90, 0.85));
    }

    const ir = Math.ceil(r + 1);
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        // 旋转 45 度交错的八面晶棱截面
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
        if (octD > r) continue;

        const ang = Math.atan2(dz, dx);
        const norm = octD / Math.max(0.6, r);
        const isCore = norm < 0.44 && y >= 20 && y <= 67;
        const isFacetRidge = norm > 0.80 && Math.abs(Math.sin(ang * 4)) < 0.16;

        if (isCore) {
          // 虹彩青金折射光芯（emissive_rune）
          const col = norm < 0.22 ? PAL.coreWhite : ((y % 4 === 0) ? PAL.coreCyan : PAL.coreLapis);
          setV(g, cx + dx, y, cz + dz, col, MAT_EMISSIVE);
        } else if (y >= topY - 2) {
          // 棱镜顶尖高能分光白青光点
          setV(g, cx + dx, y, cz + dz, PAL.coreWhite, MAT_EMISSIVE);
        } else if (isFacetRidge) {
          // 棱脊虹彩折光高光（iridescent_scale）
          setV(g, cx + dx, y, cz + dz, ((Math.floor(y / 5) + (dx > 0 ? 1 : 0)) & 1) ? PAL.iridCyan : PAL.iridMagenta, MAT_IRID);
        } else {
          // 半透明水晶多面分光渐变（translucent_crystal：青冰/天蓝/翡翠/紫罗兰折光切面）
          const band = Math.sin(ang * 2 + y * 0.22);
          let col = PAL.prismAzure;
          if (band > 0.65) col = PAL.prismIce;
          else if (band > 0.15) col = PAL.prismTeal;
          else if (band > -0.35) col = PAL.prismAzure;
          else if (band > -0.75) col = PAL.prismSapphire;
          else col = PAL.prismViolet;
          setV(g, cx + dx, y, cz + dz, col, MAT_CRYSTAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(38, 76, 38, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);
  const cx = 19;
  const cz = 19;

  // 1. 贴地三阶六角石座、导光符槽、前调角控制盘与中央聚光杯（y = 0..18）
  buildHexagonalSteppedPedestal(g, cx, cz);

  // 2. 三道 120 度对称弧形黄铜导光翼架（y = 6..61，翼腹镂空）
  buildThreeBrassLightWings(g, cx, cz);

  // 3. 顶部黄铜调焦光圈环与六瓣游标齿（y = 57..62）
  buildFocusingApertureRing(g, cx, cz);

  // 4. 细长八面体虹彩折光主棱镜柱（y = 17..71）
  buildIridescentRefractionPrism(g, cx, cz);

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
