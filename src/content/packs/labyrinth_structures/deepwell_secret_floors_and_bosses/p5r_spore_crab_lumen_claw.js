/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_spore_crab_lumen_claw.js
 * Phase 5 深井秘层首领遗物微体素精雕：孢子蟹荧光巨螯（c9_dws_rel_spore_crab_lumen_claw）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地深色矿岩层理托座与锻铁标本卡扣（y=0 稳固着地，岩底凹龛与螯钳咬合缝经 g.clear() 精准挖空）、
 * 关节铆接层叠甲片腕节与厚重掌节、上下双支多层弧形甲壳钳刃与交错锯齿咬合面，
 * 以及嵌生于甲壳背槽与关节缝中的微光荧光菌结晶囊（translucent_crystal 晶囊外壳 + emissive_rune 荧光孢核 + metallic_forged 锻铁卡扣与甲棱），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_dws_rel_spore_crab_lumen_claw';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.4219, 0.3672, 0.1875]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'boss_relic', 'monster_part', 'deepwell_secret', 'spore_crab', 'lumen_claw', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'deepwell_boss_relic_lumen_claw',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'scale';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶深色矿岩托座、锻铁卡扣、深海甲壳层叠、锯齿骨牙、晶囊与荧光菌核色板（全整数 RGB）
const PAL = Object.freeze({
  // 深色矿岩托座
  rockDeep: 0x16181f,
  rockDark: 0x242833,
  rockMid: 0x373d4c,
  rockEdge: 0x525a6e,
  // 锻铁标本卡扣与甲片铆钉（metallic_forged）
  clampSpec: 0xb5c2d1,
  clampMid: 0x6b7787,
  clampDark: 0x383f4a,
  // 孢子蟹多层弧形甲壳
  shellAbyss: 0x13192b,
  shellIndigo: 0x1e2b47,
  shellSlate: 0x2c4263,
  shellTeal: 0x295e70,
  shellViolet: 0x3d335c,
  shellEdge: 0x5d8299,
  // 锯齿螯咬合面骨齿
  toothIvory: 0xede6d5,
  toothWarm: 0xc4b89d,
  // 荧光菌结晶囊外壳（translucent_crystal）
  sacIce: 0xaef7ff,
  sacCyan: 0x45d4e0,
  // 荧光菌核自发光（emissive_rune）
  lumenWhite: 0xebfff9,
  lumenAqua: 0x42ffd5,
  lumenLime: 0x8cff5c,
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
 * 构建贴地深色矿岩层理托座与锻铁标本卡扣（y = 0..14，稳固着地 y = 0）。
 */
function buildMineralPlinthAndClamps(g, cx, cz) {
  // 1. 层状棱面深色矿岩托座（y = 0..10）
  for (let y = 0; y <= 10; y++) {
    const t = y / 10;
    const halfX = 21.0 - t * 4.5;
    const halfZ = 11.5 - t * 2.2;
    for (let dx = -Math.ceil(halfX) - 1; dx <= Math.ceil(halfX) + 1; dx++) {
      for (let dz = -Math.ceil(halfZ) - 1; dz <= Math.ceil(halfZ) + 1; dz++) {
        const ang = Math.atan2(dz, dx);
        const strata = Math.sin(ang * 5 + y * 0.4) * 1.1 + Math.cos(ang * 3) * 0.8;
        const norm = Math.hypot(dx / (halfX + strata), dz / (halfZ + strata * 0.6));
        if (norm > 1.0) continue;

        const isFissure = y >= 2 && y <= 8 && norm > 0.78 && Math.abs(Math.sin(dx * 0.35 + y * 0.6)) > 0.94;
        if (isFissure) {
          setV(g, cx + dx, y, cz + dz, PAL.lumenAqua, MAT_EMISSIVE);
        } else if (y === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.rockDeep, MAT_SOLID);
        } else if (y === 10 || (norm > 0.88 && (y === 4 || y === 7))) {
          setV(g, cx + dx, y, cz + dz, PAL.rockEdge, MAT_SOLID);
        } else {
          const col = ((y + Math.floor(Math.abs(dx) / 4)) & 1) ? PAL.rockDark : PAL.rockMid;
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 2. 矿岩前侧小型晶洞凹龛（用 g.clear() 精准挖空）
  for (let y = 2; y <= 6; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = 7; dz <= 11; dz++) {
        if ((dx * dx) / 14 + ((y - 4) * (y - 4)) / 5 < 1.0) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 3. 两组锻铁标本U形支架卡扣（分别在 x = cx - 12 与 x = cx + 2，稳固托住巨螯腕节与掌节）
  const clamps = [
    { x0: cx - 12, yTop: 15, halfZ: 8 },
    { x0: cx + 2,  yTop: 14, halfZ: 9 },
  ];
  for (const cl of clamps) {
    for (let y = 8; y <= cl.yTop; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        for (let dz = -cl.halfZ; dz <= cl.halfZ; dz++) {
          const isArm = Math.abs(dz) >= cl.halfZ - 2;
          const isBridge = y <= 10;
          if (!isArm && !isBridge) continue;
          const isRivet = isArm && y === cl.yTop - 1 && ox === 0;
          const col = isRivet ? PAL.clampSpec : (Math.abs(ox) === 2 ? PAL.clampDark : PAL.clampMid);
          setV(g, cl.x0 + ox, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建关节铆接甲片腕节与厚重多层甲壳掌节（x = cx - 22 .. cx + 7, y = 10..33）。
 */
function buildArmoredCarpusAndPalm(g, cx, cz) {
  // 1. 左侧腕节（节段重叠甲片 + 锻铁感甲壳铆钉脊，x = cx - 22 .. cx - 9, y = 11..24）
  const segCount = 3;
  for (let s = 0; s < segCount; s++) {
    const sx = cx - 20 + s * 4.5;
    const sy = 15 + s * 2.2;
    const rx = 4.2 + s * 0.6;
    const ry = 4.6 + s * 0.7;
    const rz = 5.4 + s * 0.9;
    for (let dx = -Math.ceil(rx) - 1; dx <= Math.ceil(rx) + 1; dx++) {
      for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
        for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz++) {
          const norm = Math.hypot(dx / rx, dy / ry, dz / rz);
          if (norm > 1.0) continue;
          const isOverlapRim = dx >= rx - 1.3 && norm > 0.78;
          const isRivetRidge = isOverlapRim && (Math.abs(dz) === 2 || Math.abs(dz) === 4) && dy > 0;
          if (isRivetRidge) {
            setV(g, sx + dx, sy + dy, cz + dz, PAL.clampSpec, MAT_FORGED);
          } else if (isOverlapRim) {
            setV(g, sx + dx, sy + dy, cz + dz, PAL.shellEdge, MAT_FORGED);
          } else if (dy > ry * 0.45) {
            setV(g, sx + dx, sy + dy, cz + dz, (s & 1) ? PAL.shellTeal : PAL.shellSlate, MAT_SOLID);
          } else if (dy < -ry * 0.35) {
            setV(g, sx + dx, sy + dy, cz + dz, PAL.shellAbyss, MAT_SOLID);
          } else {
            setV(g, sx + dx, sy + dy, cz + dz, PAL.shellIndigo, MAT_SOLID);
          }
        }
      }
    }
  }

  // 2. 厚重饱满的巨螯掌节（x = cx - 10 .. cx + 8, y = 11..33）
  const px = cx - 1;
  const py = 21;
  const rx = 11.2;
  const ry = 9.8;
  const rz = 9.2;
  for (let dx = -12; dx <= 12; dx++) {
    for (let dy = -11; dy <= 11; dy++) {
      for (let dz = -10; dz <= 10; dz++) {
        // 甲壳截面略呈背拱腹平的盾形
        const yScale = dy >= 0 ? ry : ry * 0.85;
        const plateStep = 1.0 + 0.06 * Math.sin(dx * 0.65) + (dy > 4 ? 0.05 * Math.cos(dz * 0.5) : 0);
        const norm = Math.hypot(dx / (rx * plateStep), dy / (yScale * plateStep), dz / (rz * plateStep));
        if (norm > 1.0) continue;

        const isDorsalCrest = dy > ry * 0.62 && Math.abs(dz) < 3.2 && norm > 0.82;
        const isPlateSeam = Math.abs(dx + 3) <= 0.7 && norm > 0.86;
        const isSideSpur = norm > 0.86 && Math.abs(dz) > rz * 0.72 && Math.abs(dy) < 2.2 && (Math.abs(dx) % 4 === 0);

        if (isPlateSeam) {
          setV(g, px + dx, py + dy, cz + dz, PAL.shellAbyss, MAT_SOLID);
        } else if (isSideSpur) {
          setV(g, px + dx, py + dy, cz + dz, PAL.clampSpec, MAT_FORGED);
        } else if (isDorsalCrest) {
          const col = (Math.abs(dx) % 3 === 0) ? PAL.shellEdge : PAL.shellTeal;
          setV(g, px + dx, py + dy, cz + dz, col, MAT_FORGED);
        } else if (dy > 2) {
          const col = (Math.abs(dz) > 5) ? PAL.shellViolet : PAL.shellSlate;
          setV(g, px + dx, py + dy, cz + dz, col, MAT_SOLID);
        } else if (dy < -4) {
          setV(g, px + dx, py + dy, cz + dz, PAL.shellAbyss, MAT_SOLID);
        } else {
          setV(g, px + dx, py + dy, cz + dz, PAL.shellIndigo, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建上下双支多层弧形甲壳钳刃与交错锯齿咬合面（x = cx + 4 .. cx + 28, y = 14..47）。
 */
function buildCurvedPincerBlades(g, cx, cz) {
  // 1. 下螯刃（不动指，自掌节下前方向 +X 伸展并向上弯勾，y = 14..38）
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const omt = 1 - t;
    const p0 = { x: 4.0,  y: 17.0, z: 0.0 };
    const p1 = { x: 15.0, y: 15.5, z: 1.0 };
    const p2 = { x: 25.0, y: 20.0, z: 1.5 };
    const p3 = { x: 27.5, y: 31.0, z: 0.5 };

    const bx = omt * omt * omt * p0.x + 3 * omt * omt * t * p1.x + 3 * omt * t * t * p2.x + t * t * t * p3.x;
    const by = omt * omt * omt * p0.y + 3 * omt * omt * t * p1.y + 3 * omt * t * t * p2.y + t * t * t * p3.y;
    const bz = omt * omt * omt * p0.z + 3 * omt * omt * t * p1.z + 3 * omt * t * t * p2.z + t * t * t * p3.z;

    const ry = Math.max(0.9, 5.2 * Math.pow(1 - t, 0.68));
    const rz = Math.max(0.8, 5.0 * Math.pow(1 - t, 0.72));
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz++) {
        const norm = Math.hypot(dy / ry, dz / rz);
        if (norm > 1.0) continue;
        const isOuterKeel = dy < -ry * 0.55 && Math.abs(dz) < 1.8;
        const isInnerRim = dy > ry * 0.52 && Math.abs(dz) < 2.2;
        if (t > 0.86) {
          setV(g, cx + bx, by + dy, cz + bz + dz, PAL.toothIvory, MAT_FORGED);
        } else if (isOuterKeel) {
          setV(g, cx + bx, by + dy, cz + bz + dz, PAL.shellEdge, MAT_FORGED);
        } else if (isInnerRim) {
          setV(g, cx + bx, by + dy, cz + bz + dz, PAL.shellTeal, MAT_SOLID);
        } else {
          const col = (Math.abs(dz) > rz * 0.65) ? PAL.shellViolet : PAL.shellIndigo;
          setV(g, cx + bx, by + dy, cz + bz + dz, col, MAT_SOLID);
        }
      }
    }

    // 下螯内咬合面锯齿骨牙（沿上缘交错突起）
    if (t > 0.14 && t < 0.80 && i % 13 === 0) {
      const toothH = 2.6 - t * 1.1;
      for (let ty = 1; ty <= Math.ceil(toothH); ty++) {
        const tr = Math.max(0.7, 1.5 - ty * 0.35);
        for (let ox = -1; ox <= 1; ox++) {
          for (let oz = -1; oz <= 1; oz++) {
            if (Math.hypot(ox, oz) <= tr) {
              setV(g, cx + bx + ox, by + ry * 0.75 + ty, cz + bz + oz, ty >= toothH - 0.6 ? PAL.toothIvory : PAL.toothWarm, MAT_SOLID);
            }
          }
        }
      }
    }
  }

  // 2. 上螯刃（动指，自掌节背侧关节高耸弧弯并向下勾刺，y = 26..47）
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const omt = 1 - t;
    const p0 = { x: 2.0,  y: 28.0, z: 0.0 };
    const p1 = { x: 11.0, y: 44.5, z: -1.0 };
    const p2 = { x: 24.5, y: 47.0, z: -0.5 };
    const p3 = { x: 28.5, y: 36.5, z: 0.2 };

    const bx = omt * omt * omt * p0.x + 3 * omt * omt * t * p1.x + 3 * omt * t * t * p2.x + t * t * t * p3.x;
    const by = omt * omt * omt * p0.y + 3 * omt * omt * t * p1.y + 3 * omt * t * t * p2.y + t * t * t * p3.y;
    const bz = omt * omt * omt * p0.z + 3 * omt * omt * t * p1.z + 3 * omt * t * t * p2.z + t * t * t * p3.z;

    const ry = Math.max(0.85, 4.9 * Math.pow(1 - t, 0.66));
    const rz = Math.max(0.75, 4.6 * Math.pow(1 - t, 0.72));
    for (let dy = -Math.ceil(ry) - 1; dy <= Math.ceil(ry) + 1; dy++) {
      for (let dz = -Math.ceil(rz) - 1; dz <= Math.ceil(rz) + 1; dz++) {
        const norm = Math.hypot(dy / ry, dz / rz);
        if (norm > 1.0) continue;
        const isDorsalRidge = dy > ry * 0.55 && Math.abs(dz) < 1.8;
        const isLumenPore = isDorsalRidge && i % 16 === 4 && t > 0.12 && t < 0.72;
        if (t > 0.86) {
          setV(g, cx + bx, by + dy, cz + bz + dz, PAL.toothIvory, MAT_FORGED);
        } else if (isLumenPore) {
          setV(g, cx + bx, by + dy, cz + bz + dz, PAL.lumenAqua, MAT_EMISSIVE);
        } else if (isDorsalRidge) {
          setV(g, cx + bx, by + dy, cz + bz + dz, PAL.shellEdge, MAT_FORGED);
        } else {
          const col = (dy < 0) ? PAL.shellTeal : ((Math.abs(dz) > rz * 0.6) ? PAL.shellViolet : PAL.shellSlate);
          setV(g, cx + bx, by + dy, cz + bz + dz, col, MAT_SOLID);
        }
      }
    }

    // 上螯内咬合面锯齿骨牙（沿下缘与下螯交错咬合）
    if (t > 0.18 && t < 0.78 && (i + 6) % 14 === 0) {
      const toothH = 2.8 - t * 1.1;
      for (let ty = 1; ty <= Math.ceil(toothH); ty++) {
        const tr = Math.max(0.7, 1.5 - ty * 0.35);
        for (let ox = -1; ox <= 1; ox++) {
          for (let oz = -1; oz <= 1; oz++) {
            if (Math.hypot(ox, oz) <= tr) {
              setV(g, cx + bx + ox, by - ry * 0.75 - ty, cz + bz + oz, ty >= toothH - 0.6 ? PAL.toothIvory : PAL.toothWarm, MAT_SOLID);
            }
          }
        }
      }
    }
  }
}

/**
 * 构建嵌生于巨螯甲壳背槽与关节缝中的微光荧光菌结晶囊簇（translucent_crystal + emissive_rune）。
 */
function buildBioluminescentSporeSacs(g, cx, cz) {
  const sacs = [
    // 主背甲大荧光菌晶囊（位于掌节背脊正中）
    { x: cx - 2,  y: 31, z: cz + 1,  rx: 4.2, ry: 4.8, rz: 4.0, coreCol: PAL.lumenAqua },
    // 副晶囊（掌节前侧与后侧簇生）
    { x: cx - 7,  y: 28, z: cz - 3,  rx: 3.1, ry: 3.6, rz: 3.0, coreCol: PAL.lumenLime },
    { x: cx + 3,  y: 29, z: cz + 5,  rx: 2.8, ry: 3.2, rz: 2.8, coreCol: PAL.lumenAqua },
    // 腕节关节缝微光菌囊
    { x: cx - 14, y: 23, z: cz + 2,  rx: 2.6, ry: 3.0, rz: 2.5, coreCol: PAL.lumenLime },
    // 上螯刃背脊嵌生小晶囊
    { x: cx + 11, y: 41, z: cz - 1,  rx: 2.4, ry: 2.8, rz: 2.3, coreCol: PAL.lumenAqua },
    // 下螯腹外侧嵌生微光囊
    { x: cx + 12, y: 18, z: cz + 5,  rx: 2.2, ry: 2.4, rz: 2.2, coreCol: PAL.lumenLime },
  ];

  for (const sac of sacs) {
    const rxi = Math.ceil(sac.rx) + 1;
    const ryi = Math.ceil(sac.ry) + 1;
    const rzi = Math.ceil(sac.rz) + 1;
    for (let dx = -rxi; dx <= rxi; dx++) {
      for (let dy = -ryi; dy <= ryi; dy++) {
        for (let dz = -rzi; dz <= rzi; dz++) {
          // 轻微八棱晶囊造型
          const ell = Math.hypot(dx / sac.rx, dy / sac.ry, dz / sac.rz);
          const facet = (Math.abs(dx) / sac.rx + Math.abs(dy) / sac.ry + Math.abs(dz) / sac.rz) * 0.62;
          const d = Math.max(ell, facet);
          if (d > 1.0) continue;

          if (d < 0.56) {
            // 晶囊内部炽亮荧光孢子核（emissive_rune）
            const col = d < 0.28 ? PAL.lumenWhite : sac.coreCol;
            setV(g, sac.x + dx, sac.y + dy, sac.z + dz, col, MAT_EMISSIVE);
          } else {
            // 半透明水青结晶囊壳（translucent_crystal）
            const col = (dy > 0) ? PAL.sacIce : PAL.sacCyan;
            setV(g, sac.x + dx, sac.y + dy, sac.z + dz, col, MAT_CRYSTAL);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(62, 54, 44, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  const cx = 27;
  const cz = 22;

  // 1. 贴地深色矿岩层理托座与锻铁标本卡扣（y = 0..15）
  buildMineralPlinthAndClamps(g, cx, cz);

  // 2. 关节铆接甲片腕节与厚重多层甲壳掌节（y = 11..33）
  buildArmoredCarpusAndPalm(g, cx, cz);

  // 3. 上下双支多层弧形甲壳钳刃与交错锯齿咬合面（y = 14..47）
  buildCurvedPincerBlades(g, cx, cz);

  // 4. 嵌生微光荧光菌结晶囊簇（y = 16..44）
  buildBioluminescentSporeSacs(g, cx, cz);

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
