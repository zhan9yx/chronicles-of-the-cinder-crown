/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_stone_mill_grinding_deck.js
 * Phase 5 乡村农田硬表面场景道具微体素精雕：石磨碾谷台（c10_frm_stone_mill_grinding_deck）
 * 纯硬质微体素精雕（VS = 1/32m，占地约 1.94m × 1.56m，高约 1.16m），无水体/布料/植被。
 * 结构包含：贴地圆形石砌高台座与环形集粉槽（y=0 稳固着地，石台侧龛与磨盘入粮眼经 g.clear() 精准挖空）、
 * 上下两片带放射磨齿纹的厚重花岗岩石磨盘、锻铁包腰铁箍与中心铁轴（metallic_forged）、
 * 侧伸木质推磨长杆与导面木槽，以及置于导面槽下方的盛满浅黄麦粉与木勺的铁箍木斗，
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c10_frm_stone_mill_grinding_deck';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([1.9688, 1.1563, 1.2813]);

export const furnishingMeta = Object.freeze({
  category: 'rural_craft_station',
  subcategory: 'stone_mill_grinding_deck',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'mill_handle',
      kind: 'control',
      approachLocal: { position: { x: -1.18, y: 0, z: 0.35 }, yawRad: Math.PI * 0.5 },
      contactLocal: { position: { x: -0.78, y: 0.94, z: 0 }, yawRad: Math.PI * 0.5 },
      exitLocal: { position: { x: -1.18, y: 0, z: 0.35 }, yawRad: Math.PI * 0.5 },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'stone_mill_grinding_control',
      kind: 'control',
      socket: 'mill_handle',
      at: [-0.78, 0.94, 0],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道（canonical keys from semantic_material_table.json）
const MAT_ASHLAR = 'ashlar';
const MAT_STONE = 'stone';
const MAT_TIMBER = 'timber';
const MAT_FLOUR = 'sand';
const MAT_FORGED = 'forged_metal';

// 20 阶砌石高台、花岗岩磨盘、锻铁铁箍轴件、老橡木推杆木斗与浅黄麦粉色板（全整数 RGB）
const PAL = Object.freeze({
  // 圆形石砌高台座
  masonLight: 0xa8a095,
  masonMid: 0x857d72,
  masonWarm: 0x94836e,
  masonDark: 0x5e5850,
  masonMortar: 0x3d3934,
  // 花岗岩石磨盘
  granitePale: 0xc2c5c9,
  graniteLight: 0x9a9fa6,
  graniteMid: 0x737880,
  graniteDark: 0x4b5057,
  // 锻铁包腰铁箍、中心轴与木斗铁箍（forged_metal）
  ironSpec: 0x949eab,
  ironLight: 0x666e7a,
  ironMid: 0x424852,
  ironDark: 0x262a30,
  // 老橡木推磨长杆、导面槽与木斗
  woodLight: 0xb58857,
  woodMid: 0x91663c,
  woodWarm: 0x784f2c,
  woodDark: 0x4d311a,
  // 浅黄麦粉与金黄谷粒
  flourCream: 0xf7f0d4,
  flourPale: 0xe8d9a8,
  grainGold: 0xd9a845,
});

function setV(g, x, y, z, color, mat = MAT_STONE) {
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

/**
 * 构建圆形石砌高台座、环形集粉石槽与侧向拱形储物龛（y = 0..20，稳固着地 y = 0）。
 */
function buildCircularStoneDeck(g, cx, cz) {
  // 1. 圆形石砌台体（y = 0..19，底部基脚半径 20.5，台身半径 19.2，顶沿微挑至 20.0）
  for (let y = 0; y <= 19; y++) {
    const rOut = y <= 2 ? 20.5 : (y >= 17 ? 20.0 : 19.2);
    const rInt = Math.ceil(rOut) + 1;
    const course = Math.floor(y / 4);
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;

        const ang = Math.atan2(dz, dx);
        const isRimWall = y >= 18 && d >= 17.6;
        const isTroughBed = y === 17 && d >= 14.0 && d < 17.6;

        // 顶部环形集粉槽凹腔（y = 18..19, 14.2 <= d < 17.6）保留在下方处理
        if (y >= 18 && d >= 14.2 && d < 17.6) {
          // 槽底撒有一层浅黄麦粉积尘
          if (y === 18 && (d < 15.6 || (dx > 8 && Math.abs(dz) < 5))) {
            setV(g, cx + dx, y, cz + dz, ((dx + dz) & 1) ? PAL.flourCream : PAL.flourPale, MAT_FLOUR);
          }
          continue;
        }

        if (y === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.masonMortar, MAT_ASHLAR);
        } else if (isTroughBed) {
          setV(g, cx + dx, y, cz + dz, PAL.masonLight, MAT_ASHLAR);
        } else if (isRimWall) {
          // 集粉槽石护沿（右侧 +X 处留出导面槽缺口）
          if (dx > 14 && Math.abs(dz) <= 3) continue;
          setV(g, cx + dx, y, cz + dz, y === 19 ? PAL.masonLight : PAL.masonMid, MAT_ASHLAR);
        } else {
          // 错缝砌石块与深灰灰缝
          const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12 + (course & 1) * 0.5);
          const isHorizJoint = (y % 4 === 0) && d > rOut - 1.2;
          const isVertJoint = Math.abs(Math.sin(((ang + Math.PI) * 6) + (course & 1) * Math.PI * 0.5)) < 0.08 && d > rOut - 1.2;
          if (isHorizJoint || isVertJoint) {
            setV(g, cx + dx, y, cz + dz, PAL.masonMortar, MAT_ASHLAR);
          } else {
            const h = hash2(seg + course * 17, course);
            let col = PAL.masonMid;
            if (h > 72) col = PAL.masonWarm;
            else if (h > 45) col = PAL.masonLight;
            else if (h < 22) col = PAL.masonDark;
            setV(g, cx + dx, y, cz + dz, col, MAT_ASHLAR);
          }
        }
      }
    }
  }

  // 2. 石台前侧（+Z）小型拱形置具凹龛（用 g.clear() 精准挖空，增添石砌厚重感）
  for (let y = 3; y <= 11; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = 13; dz <= 21; dz++) {
        const inRect = y <= 7 && Math.abs(dx) <= 4;
        const inArch = y > 7 && Math.hypot(dx / 4.5, (y - 7) / 4.2) <= 1.0;
        if (inRect || inArch) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }
}

/**
 * 构建上下两片带放射磨齿纹的厚重花岗岩石磨盘、锻铁包腰铁箍与中心铁轴（y = 18..36）。
 */
function buildGraniteMillstonesAndIronBand(g, cx, cz) {
  // 1. 下磨盘（固定底盘，y = 18..25，半径 14.6）
  for (let y = 18; y <= 25; y++) {
    const r = y === 25 ? 14.2 : 14.6;
    const rInt = Math.ceil(r) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const ang = Math.atan2(dz, dx);
        const isFlute = d > r - 1.1 && Math.cos(ang * 24) > 0.35;
        const isSeamFlour = y === 25 && d > 13.0 && ((Math.abs(dx + dz)) % 3 !== 0);
        if (isSeamFlour) {
          setV(g, cx + dx, y, cz + dz, PAL.flourCream, MAT_FLOUR);
        } else {
          const speckle = hash2(dx + 50, dz + y * 13);
          let col = isFlute ? PAL.graniteDark : PAL.graniteMid;
          if (!isFlute && speckle > 78) col = PAL.granitePale;
          else if (!isFlute && speckle > 45) col = PAL.graniteLight;
          setV(g, cx + dx, y, cz + dz, col, MAT_STONE);
        }
      }
    }
  }

  // 2. 上磨盘（转动磨盘，y = 26..33，半径 13.8，顶部放射磨齿纹 + 锻铁包腰铁箍）
  for (let y = 26; y <= 33; y++) {
    const r = y === 33 ? 13.2 : 13.8;
    const rInt = Math.ceil(r) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const ang = Math.atan2(dz, dx);
        const isIronBand = (y === 28 || y === 29 || y === 30) && d >= r - 1.15;

        if (isIronBand) {
          const isRivet = y === 29 && Math.cos(ang * 12) > 0.85;
          setV(g, cx + dx, y, cz + dz, isRivet ? PAL.ironSpec : ((y === 30) ? PAL.ironLight : PAL.ironMid), MAT_FORGED);
        } else if (y === 33 && d >= 4.2 && d <= 12.6) {
          // 顶部放射状磨齿纹（16 道清晰放射刻槽）
          const ray = Math.cos(ang * 16 + d * 0.12);
          const col = ray > 0.45 ? PAL.graniteDark : (ray < -0.35 ? PAL.granitePale : PAL.graniteLight);
          setV(g, cx + dx, y, cz + dz, col, MAT_STONE);
        } else {
          const speckle = hash2(dx + 91, dz + y * 17);
          let col = PAL.graniteMid;
          if (speckle > 75) col = PAL.granitePale;
          else if (speckle > 42) col = PAL.graniteLight;
          else if (speckle < 18) col = PAL.graniteDark;
          setV(g, cx + dx, y, cz + dz, col, MAT_STONE);
        }
      }
    }
  }

  // 3. 上磨盘偏心漏斗形入粮磨眼（位于 (cx + 5, cz - 3)，用 g.clear() 挖空并填入金黄谷粒）
  const ex = cx + 5;
  const ez = cz - 3;
  for (let y = 30; y <= 33; y++) {
    const holeR = y === 33 ? 2.6 : (y === 32 ? 2.1 : 1.5);
    for (let ox = -3; ox <= 3; ox++) {
      for (let oz = -3; oz <= 3; oz++) {
        if (Math.hypot(ox, oz) <= holeR) {
          if (y === 30) {
            setV(g, ex + ox, y, ez + oz, PAL.grainGold, MAT_FLOUR);
          } else {
            clearV(g, ex + ox, y, ez + oz);
          }
        }
      }
    }
  }

  // 4. 锻铁中心轴座与方头铁轴芯（y = 32..36，位于磨盘正中心）
  for (let y = 32; y <= 36; y++) {
    const r = y <= 33 ? 3.2 : (y <= 35 ? 2.0 : 1.3);
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dz) <= r) {
          const col = y === 36 ? PAL.ironSpec : (y >= 34 ? PAL.ironLight : PAL.ironDark);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建木质推磨长杆（向 -X 伸展并带立式握柄）与右侧木质导面槽（+X）。
 */
function buildWoodenLeverAndFlourChute(g, cx, cz) {
  // 1. 磨盘左侧（-X）锻铁推杆套耳（锚定在上磨盘铁箍上，x = cx - 17 .. cx - 13, y = 27..31）
  for (let x = cx - 17; x <= cx - 13; x++) {
    for (let y = 27; y <= 31; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && (y === 27 || y === 31)) continue;
        setV(g, x, y, cz + dz, (y === 31 || x === cx - 17) ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
      }
    }
  }

  // 2. 老橡木推磨长杆（自 x = cx - 16 向左伸展至 x = cx - 32，y = 28..30，带纵向木纹肌理与锻铁加固箍）
  for (let x = cx - 32; x <= cx - 16; x++) {
    for (let y = 28; y <= 30; y++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dz) === 1 && y === 28 && x < cx - 20) continue;
        const isBand = x === cx - 29 || x === cx - 24 || x === cx - 18;
        const grain = hash2(x * 7 + y * 3, dz * 11 + x);
        let col;
        if (isBand) {
          col = y === 30 ? PAL.ironSpec : PAL.ironLight;
        } else if (y === 30) {
          col = grain > 45 ? PAL.woodLight : PAL.woodMid;
        } else if (dz === 0) {
          col = grain > 60 ? PAL.woodMid : PAL.woodWarm;
        } else {
          col = grain > 55 ? PAL.woodWarm : PAL.woodDark;
        }
        setV(g, x, y, cz + dz, col, isBand ? MAT_FORGED : MAT_TIMBER);
      }
    }
  }

  // 3. 推磨长杆末端的竖向圆木推柄（x = cx - 32 .. cx - 30, y = 26..36）
  for (let y = 26; y <= 36; y++) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        if (Math.abs(ox) === 1 && Math.abs(oz) === 1) continue;
        const isCap = y === 36 || y === 26;
        setV(g, cx - 31 + ox, y, cz + oz, isCap ? PAL.woodDark : (ox > 0 ? PAL.woodLight : PAL.woodWarm), MAT_TIMBER);
      }
    }
  }

  // 4. 右侧（+X）斜向下延伸的木质导面槽（从石台集粉槽缺口 x = cx + 15 伸至木斗上方 x = cx + 25, y = 18..15）
  for (let step = 0; step <= 11; step++) {
    const x = cx + 15 + step;
    const yBase = 17 - Math.floor(step * 0.22);
    for (let dz = -3; dz <= 3; dz++) {
      // 槽底板（木板）
      setV(g, x, yBase, cz + dz, Math.abs(dz) === 3 ? PAL.woodDark : PAL.woodMid, MAT_TIMBER);
      // 槽两侧挡板（yBase + 1..2）
      if (Math.abs(dz) === 3) {
        setV(g, x, yBase + 1, cz + dz, PAL.woodLight, MAT_TIMBER);
        setV(g, x, yBase + 2, cz + dz, PAL.woodWarm, MAT_TIMBER);
      } else if (Math.abs(dz) <= 2) {
        // 槽内流淌堆积的浅黄麦粉薄层（纯实体干燥面粉，非液体）
        setV(g, x, yBase + 1, cz + dz, ((x + dz) & 1) ? PAL.flourCream : PAL.flourPale, MAT_FLOUR);
      }
    }
  }
}

/**
 * 构建置于台边导面槽下方的铁箍木斗、浅黄麦粉堆与斜插木勺（x = cx + 24, z = cz, y = 0..16）。
 */
function buildWoodenFlourHopperBucket(g, bx, bz) {
  // 1. 倒梯形斜壁木斗（y = 0..12，底部 9×9，顶部外扩至 13×13，稳固贴地 y = 0）
  for (let y = 0; y <= 12; y++) {
    const hw = 4.5 + (y / 12) * 2.0;
    const hwInt = Math.ceil(hw);
    const isHoop = y === 3 || y === 9;
    for (let dx = -hwInt; dx <= hwInt; dx++) {
      for (let dz = -hwInt; dz <= hwInt; dz++) {
        if (Math.abs(dx) > hw || Math.abs(dz) > hw) continue;
        const onWall = Math.abs(dx) >= hw - 1.1 || Math.abs(dz) >= hw - 1.1;
        if (y === 0) {
          setV(g, bx + dx, y, bz + dz, PAL.woodDark, MAT_TIMBER);
        } else if (isHoop && onWall) {
          const isCorner = Math.abs(dx) >= hw - 1.1 && Math.abs(dz) >= hw - 1.1;
          setV(g, bx + dx, y, bz + dz, isCorner ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
        } else if (onWall) {
          const isSeam = (Math.abs(dx) === 2 || Math.abs(dz) === 2) && (y & 1);
          const col = isSeam ? PAL.woodDark : (y >= 11 ? PAL.woodLight : PAL.woodMid);
          setV(g, bx + dx, y, bz + dz, col, MAT_TIMBER);
        } else if (y >= 10) {
          // 斗内盛满浅黄麦粉
          setV(g, bx + dx, y, bz + dz, ((dx + dz + y) & 1) ? PAL.flourCream : PAL.flourPale, MAT_FLOUR);
        } else {
          // 斗内实心承托
          setV(g, bx + dx, y, bz + dz, PAL.woodWarm, MAT_TIMBER);
        }
      }
    }
  }

  // 木斗两侧木耳提手（z = bz ± 7, y = 9..11）
  for (const s of [-1, 1]) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let y = 9; y <= 11; y++) {
        setV(g, bx + dx, y, bz + s * 7, y === 11 ? PAL.woodLight : PAL.woodDark, MAT_TIMBER);
      }
    }
  }

  // 2. 冒尖堆起的浅黄麦粉锥堆（y = 12..15）
  for (let y = 12; y <= 15; y++) {
    const r = 5.4 - (y - 12) * 1.4;
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const col = (y >= 14 || ((dx + dz) & 1) === 0) ? PAL.flourCream : PAL.flourPale;
          setV(g, bx + dx, y, bz + dz, col, MAT_FLOUR);
        }
      }
    }
  }

  // 3. 斜插在麦粉堆中的小木面勺（增加生活烟火细节）
  for (let i = 0; i <= 5; i++) {
    setV(g, bx + 2 + Math.round(i * 0.6), 13 + Math.round(i * 0.7), bz + 2 + Math.round(i * 0.5), i >= 4 ? PAL.woodLight : PAL.woodWarm, MAT_TIMBER);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(68, 42, 54, VS);
  const cx = 36;
  const cz = 27;

  // 1. 圆形石砌高台座、环形集粉石槽与侧向拱形凹龛（y = 0..19）
  buildCircularStoneDeck(g, cx, cz);

  // 2. 上下两片带放射磨齿纹的花岗岩石磨盘、锻铁包腰铁箍与中心铁轴（y = 18..36）
  buildGraniteMillstonesAndIronBand(g, cx, cz);

  // 3. 左侧木质推磨长杆与右侧木质导面槽（y = 15..36）
  buildWoodenLeverAndFlourChute(g, cx, cz);

  // 4. 台边导面槽下方盛满浅黄麦粉的铁箍木斗（y = 0..16）
  buildWoodenFlourHopperBucket(g, cx + 24, cz);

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
