/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_ironeater_lodestone_core.js
 * Phase 5 深井秘层首领遗物微体素精雕：噬铁兽磁石核心遗物（c9_dws_rel_ironeater_lodestone_core）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地陨铁与断齿碎钢磁聚爪座（y=0 稳固着地，爪隙与齿轮轴孔经 g.clear() 精准镂空）、
 * 中央多面体暗黑天然磁石球核（截角多面切面 + 磁核缝隙闪烁电紫磁力核脉 emissive_rune），
 * 以及表面吸附环绕的层叠断裂金属铁片、锈蚀铜铁残片与两枚缺口锻钢齿轮碎块（metallic_forged），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_dws_rel_ironeater_lodestone_core';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.25, 0.3281, 0.25]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'boss_relic', 'deepwell_secret', 'ironeater', 'lodestone_core', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'deepwell_boss_relic_lodestone_core',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'stone';
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶暗黑天然磁石、陨铁吸附铁片、锻钢锈铜齿轮碎块与电紫磁力纹路色板（全整数 RGB）
const PAL = Object.freeze({
  // 暗黑天然磁石多面球核
  lodeBlack: 0x0f1017,
  lodeChar: 0x1b1d29,
  lodeSlate: 0x2c3042,
  lodeIndigo: 0x3b3d59,
  lodeAsh: 0x525770,
  // 陨铁与吸附断裂金属铁片（metallic_forged）
  steelSpec: 0xb8c4d4,
  steelBright: 0x8491a3,
  steelMid: 0x566070,
  steelDark: 0x363d47,
  steelDeep: 0x1e2229,
  rustIron: 0x733c26,
  // 锻钢与氧化青铜齿轮碎块（metallic_forged）
  gearBrass: 0xd4a955,
  gearBronze: 0x8f662d,
  gearVerdigris: 0x3e7d6d,
  gearCopper: 0xa85532,
  // 电紫磁力核脉自发光（emissive_rune）
  magWhite: 0xf2e6ff,
  magLilac: 0xd18cff,
  magViolet: 0x9938ff,
  magElectric: 0x624aff,
  magCobalt: 0x3070ff,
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
 * 截角多面体天然磁石距离函数（棱角分明的十二/八面矿石切面，非光滑球或方块）。
 */
function polyLodestoneDist(dx, dy, dz) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const az = Math.abs(dz);
  const dBox = Math.max(ax, ay, az);
  const dOct = (ax + ay + az) * 0.61;
  const dDod = Math.max(ax + ay, ay + az, az + ax) * 0.72;
  const dSph = Math.hypot(dx, dy, dz);
  return Math.max(dBox * 1.05, dOct, dDod, dSph * 0.94);
}

/**
 * 构建贴地陨铁磁聚碎钢爪座（y = 0..16，稳固着地 y = 0）。
 */
function buildMagneticScrapBase(g, cx, cz) {
  // 1. 底层贴地磁聚陨铁碎环底座（y = 0..5）
  for (let y = 0; y <= 5; y++) {
    const rOut = 14.5 - y * 0.75;
    const rInt = Math.ceil(rOut) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const jagged = Math.sin(ang * 6) * 1.4 + Math.cos(ang * 3 + 0.5) * 1.1;
        if (d > rOut + jagged) continue;

        const isRingGlow = y === 4 && d > 5.0 && d < 8.5 && Math.cos(ang * 6) > 0.65;
        if (isRingGlow) {
          setV(g, cx + dx, y, cz + dz, PAL.magElectric, MAT_EMISSIVE);
        } else if (y === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.steelDeep, MAT_FORGED);
        } else {
          const isRust = ((Math.abs(dx * 3 + dz * 5 + y * 7)) % 11 === 0);
          const col = isRust ? PAL.rustIron : (d > rOut - 1.5 ? PAL.steelMid : PAL.steelDark);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 2. 四道斜向托举磁石球核的陨铁磁爪支臂（y = 2..17，中间镂空磁通腔）
  for (let arm = 0; arm < 4; arm++) {
    const baseAng = arm * (Math.PI / 2) + Math.PI / 4;
    const ux = Math.cos(baseAng);
    const uz = Math.sin(baseAng);
    const px = -uz;
    const pz = ux;

    for (let y = 2; y <= 17; y++) {
      const t = (y - 2) / 15;
      const rad = 13.5 - t * 3.8 + Math.sin(t * Math.PI) * 1.6;
      const halfW = y <= 7 ? 2.4 : 1.7;
      for (let dr = -2; dr <= 2; dr++) {
        for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w++) {
          if (Math.abs(w) > halfW) continue;
          const x = cx + ux * (rad + dr) + px * w;
          const z = cz + uz * (rad + dr) + pz * w;
          const isEdge = dr === 2 || Math.abs(w) >= halfW - 0.6;
          const col = isEdge ? PAL.steelBright : (dr === -2 ? PAL.steelDeep : PAL.steelMid);
          setV(g, x, y, z, col, MAT_FORGED);
        }
      }
    }
  }

  // 3. 底座中央磁通槽镂空（使用 g.clear()，保留 y=0..2 实心底板与四周磁爪支撑）
  for (let y = 3; y <= 7; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) <= 3.6) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }
  // 中央低矮磁力引流晶柱（连接底板与磁石底部，确保中心也稳固 6-连通）
  for (let y = 2; y <= 14; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= 2.1) {
          const col = d < 1.1 ? PAL.magLilac : PAL.magCobalt;
          setV(g, cx + dx, y, cz + dz, col, MAT_EMISSIVE);
        }
      }
    }
  }
}

/**
 * 构建多面体暗黑天然磁石球核与电紫磁力裂缝核脉（center = (cx, 27, cz), R ≈ 13.5）。
 */
function buildFacetedLodestoneCore(g, cx, cy, cz) {
  const R = 13.4;
  const rInt = Math.ceil(R) + 2;
  for (let dy = -rInt; dy <= rInt; dy++) {
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const pd = polyLodestoneDist(dx, dy, dz);
        if (pd > R) continue;

        const norm = pd / R;
        const ang = Math.atan2(dz, dx);
        const elev = Math.atan2(dy, Math.hypot(dx, dz));

        // 磁石多向磁力裂缝纹路（赤道锯齿裂谷 + 两条斜向经线磁裂）
        const riftEq = Math.abs(dy - Math.sin(ang * 3 + 0.4) * 2.4);
        const riftDiag1 = Math.abs(dx * 0.72 + dy * 0.55 - dz * 0.42 + Math.sin(elev * 4) * 1.4);
        const riftDiag2 = Math.abs(-dx * 0.45 + dy * 0.62 + dz * 0.64 + Math.cos(ang * 2) * 1.5);

        const isHotCore = norm < 0.48;
        const isMainRift = norm > 0.72 && (riftEq < 1.05 || riftDiag1 < 0.95 || riftDiag2 < 0.92);
        const isRiftRim = norm > 0.75 && (riftEq < 1.75 || riftDiag1 < 1.65 || riftDiag2 < 1.60);

        if (isHotCore) {
          setV(g, cx + dx, cy + dy, cz + dz, PAL.magViolet, MAT_EMISSIVE);
        } else if (isMainRift) {
          const intense = riftEq < 0.5 || riftDiag1 < 0.45 || riftDiag2 < 0.45;
          const col = intense ? PAL.magWhite : ((Math.abs(dx + dy) & 1) ? PAL.magLilac : PAL.magViolet);
          setV(g, cx + dx, cy + dy, cz + dz, col, MAT_EMISSIVE);
        } else if (isRiftRim) {
          setV(g, cx + dx, cy + dy, cz + dz, ((dx + dz) & 1) ? PAL.magElectric : PAL.magCobalt, MAT_EMISSIVE);
        } else {
          // 暗黑天然磁石多面切面明暗阶梯
          const shade = (dx * 0.45 + dy * 0.7 + dz * 0.55) / R;
          const ridge = norm > 0.91 && (Math.abs(Math.abs(dx) - Math.abs(dy)) < 1.0 || Math.abs(Math.abs(dx) - Math.abs(dz)) < 1.0);
          let col = PAL.lodeChar;
          if (ridge) col = PAL.lodeAsh;
          else if (shade > 0.45) col = PAL.lodeIndigo;
          else if (shade > 0.05) col = PAL.lodeSlate;
          else if (shade > -0.40) col = PAL.lodeChar;
          else col = PAL.lodeBlack;
          setV(g, cx + dx, cy + dy, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 在磁石球核表面吸附绘制一枚局部坐标系下的断裂锻钢齿轮碎块（带轮齿与 g.clear() 镂空轴孔）。
 */
function buildBrokenGearShard(g, ox, oy, oz, uAxis, vAxis, nAxis, radius, arcStart, arcEnd, toothCount, palette) {
  const rInt = Math.ceil(radius) + 3;
  for (let u = -rInt; u <= rInt; u++) {
    for (let v = -rInt; v <= rInt; v++) {
      const d = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      // 限制在断裂弧段内
      let a = ang;
      while (a < arcStart) a += Math.PI * 2;
      if (a > arcEnd) continue;

      const isTooth = Math.cos(ang * toothCount) > 0.35;
      const rOuter = isTooth ? radius + 2.0 : radius;
      if (d > rOuter) continue;

      for (let t = -1; t <= 1; t++) {
        const vx = ox + u * uAxis[0] + v * vAxis[0] + t * nAxis[0];
        const vy = oy + u * uAxis[1] + v * vAxis[1] + t * nAxis[1];
        const vz = oz + u * uAxis[2] + v * vAxis[2] + t * nAxis[2];

        if (d < 2.2) {
          // 齿轮轴孔镂空（仅清理齿轮自身厚度层）
          if (t >= 0) clearV(g, vx, vy, vz);
        } else if (d < 3.6) {
          setV(g, vx, vy, vz, palette.hub, MAT_FORGED);
        } else if (d > radius - 0.5) {
          setV(g, vx, vy, vz, (t === 1) ? palette.toothSpec : palette.tooth, MAT_FORGED);
        } else {
          // 轮辐镂空窗口
          const isSpoke = Math.abs(Math.cos(ang * 3)) > 0.45 || d > radius - 2.0;
          if (!isSpoke && t >= 0) {
            clearV(g, vx, vy, vz);
          } else {
            const col = ((Math.abs(u + v)) % 5 === 0) ? palette.patina : palette.body;
            setV(g, vx, vy, vz, col, MAT_FORGED);
          }
        }
      }
    }
  }
}

/**
 * 构建吸附环绕磁石球核的层叠断裂金属铁片、锈蚀碎刃与锻钢齿轮碎块（y = 10..46）。
 */
function buildAdheredMetalShardsAndGears(g, cx, cy, cz) {
  // 1. 吸附于前右肩的断裂青铜锻钢大齿轮碎块（斜贴磁石表面，6-连通咬合）
  buildBrokenGearShard(
    g,
    cx + 9, cy + 5, cz + 8,
    [0.65, -0.35, -0.67],
    [0.32, 0.93, -0.17],
    [0.69, -0.10, 0.72],
    7.8,
    -2.2,
    1.85,
    10,
    {
      hub: PAL.gearCopper,
      body: PAL.gearBronze,
      tooth: PAL.gearBrass,
      toothSpec: PAL.steelSpec,
      patina: PAL.gearVerdigris,
    },
  );

  // 2. 吸附于后左腰的断裂暗钢重齿轮碎块
  buildBrokenGearShard(
    g,
    cx - 10, cy - 3, cz - 7,
    [0.62, 0.25, -0.74],
    [-0.18, 0.96, 0.21],
    [-0.76, -0.02, -0.65],
    7.2,
    -1.6,
    2.3,
    9,
    {
      hub: PAL.rustIron,
      body: PAL.steelDark,
      tooth: PAL.steelMid,
      toothSpec: PAL.steelBright,
      patina: PAL.gearVerdigris,
    },
  );

  // 3. 环绕磁石球核磁力线斜向吸附的 8 组层叠断裂金属铁片与碎甲棱片
  const shards = [
    { az: 0.2,  el: -0.25, len: 9.5, wid: 3.4, tilt: 0.45, colA: PAL.steelBright, colB: PAL.steelMid },
    { az: 1.05, el: 0.35,  len: 10.0, wid: 3.0, tilt: -0.35, colA: PAL.steelSpec, colB: PAL.steelDark },
    { az: 1.95, el: -0.15, len: 8.8, wid: 3.6, tilt: 0.55, colA: PAL.gearBronze, colB: PAL.rustIron },
    { az: 2.85, el: 0.45,  len: 9.2, wid: 3.2, tilt: -0.4, colA: PAL.steelBright, colB: PAL.steelDeep },
    { az: -2.4, el: -0.30, len: 9.6, wid: 3.2, tilt: 0.30, colA: PAL.steelMid, colB: PAL.gearVerdigris },
    { az: -1.5, el: 0.28,  len: 10.2, wid: 3.5, tilt: -0.5, colA: PAL.steelSpec, colB: PAL.steelMid },
    { az: -0.6, el: 0.58,  len: 8.5, wid: 2.8, tilt: 0.35, colA: PAL.gearCopper, colB: PAL.steelDark },
    { az: 0.55, el: 0.85,  len: 8.2, wid: 2.6, tilt: -0.25, colA: PAL.steelSpec, colB: PAL.steelBright },
  ];

  for (const s of shards) {
    const ce = Math.cos(s.el);
    const nx = Math.cos(s.az) * ce;
    const ny = Math.sin(s.el);
    const nz = Math.sin(s.az) * ce;

    // 切向正交基
    let tx = -Math.sin(s.az);
    let ty = 0;
    let tz = Math.cos(s.az);
    let bx = ny * tz - nz * ty;
    let by = nz * tx - nx * tz;
    let bz = nx * ty - ny * tx;
    const bLen = Math.hypot(bx, by, bz) || 1;
    bx /= bLen; by /= bLen; bz /= bLen;

    const ct = Math.cos(s.tilt);
    const st = Math.sin(s.tilt);
    const ux = tx * ct + bx * st;
    const uy = ty * ct + by * st;
    const uz = tz * ct + bz * st;
    const vx = -tx * st + bx * ct;
    const vy = -ty * st + by * ct;
    const vz = -tz * st + bz * ct;

    // 吸附起点紧贴磁石外壳（rBase = 11.8），确保与核心牢固 6-连通并斜向外翘出断刃轮廓
    const rBase = 11.8;
    const baseX = cx + nx * rBase;
    const baseY = cy + ny * rBase;
    const baseZ = cz + nz * rBase;

    const lSteps = Math.ceil(s.len * 2);
    for (let i = 0; i <= lSteps; i++) {
      const f = i / lSteps; // 0 根部贴核 -> 1 外翘断锋
      const along = (f - 0.35) * s.len;
      const lift = Math.max(0, (f - 0.25) * 4.6); // 尾端沿磁力线外翘
      const halfW = s.wid * (1 - 0.65 * Math.pow(f, 1.3));
      const wSteps = Math.ceil(halfW * 2);
      for (let j = -wSteps; j <= wSteps; j++) {
        const w = (j / Math.max(1, wSteps)) * halfW;
        for (let thick = 0; thick <= 1; thick++) {
          const px = baseX + ux * along + vx * w + nx * (lift + thick * 1.1);
          const py = baseY + uy * along + vy * w + ny * (lift + thick * 1.1);
          const pz = baseZ + uz * along + vz * w + nz * (lift + thick * 1.1);
          const isEdge = Math.abs(w) >= halfW - 0.7 || f > 0.82;
          const col = isEdge ? s.colA : s.colB;
          setV(g, px, py, pz, col, MAT_FORGED);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(54, 54, 54, VS);
  g.materialKeys = [MAT_SOLID];
  g._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const cx = 27;
  const cy = 27;
  const cz = 27;

  // 1. 贴地陨铁磁聚碎钢爪座（y = 0..17）
  buildMagneticScrapBase(g, cx, cz);

  // 2. 多面体暗黑天然磁石球核与电紫磁力核脉（y = 13..41）
  buildFacetedLodestoneCore(g, cx, cy, cz);

  // 3. 表面吸附层叠断裂金属铁片与两枚缺口锻钢齿轮碎块（y = 12..46）
  buildAdheredMetalShardsAndGears(g, cx, cy, cz);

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
