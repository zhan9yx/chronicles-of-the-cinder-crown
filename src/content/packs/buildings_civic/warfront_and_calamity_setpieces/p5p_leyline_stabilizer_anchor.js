/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p5p_leyline_stabilizer_anchor.js
 * Phase 5 战线与灾厄奇观微体素精雕：地脉稳定锚桩（c8_war_leyline_stabilizer_anchor）
 * 纯硬质微体素精雕（VS = 1/32m，占地约 1.16m × 1.16m，高约 2.31m），无水体/布料/植被。
 * 结构包含：四向斜插地面的重型铸铁锚爪底座（y=0 稳固着地，爪腹经 g.clear() 镂空减重，前侧配青铜稳态校准控制台）、
 * 四根对角布置的多节青铜液压缓冲导柱（带锻钢活塞杆与上下箍轭）、中段环绕的复合地脉谐振青铜环与八向符文发射节，
 * 以及贯穿塔心并昂首于顶部的多面翠青地脉稳态主晶柱（translucent_crystal 翠青晶壳 + emissive_rune 翠青地脉脉纹），
 * 经 pruneFloatingVoxels 保证 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c8_war_leyline_stabilizer_anchor';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([1.1563, 2.3125, 1.1563]);

export const furnishingMeta = Object.freeze({
  category: 'warfront_setpiece',
  subcategory: 'leyline_stabilizer_anchor',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'leyline_console',
      kind: 'control',
      approachLocal: { position: { x: 0, y: 0, z: 0.96 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0, y: 0.38, z: 0.44 }, yawRad: Math.PI },
      exitLocal: { position: { x: 0, y: 0, z: 0.96 }, yawRad: Math.PI },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'leyline_anchor_control',
      kind: 'control',
      socket: 'leyline_console',
      at: [0, 0.38, 0.44],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道
const MAT_SOLID = 'iron';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶重型锻铁、青铜液压导柱、翠青地脉晶柱与自发光脉纹色板（全整数 RGB）
const PAL = Object.freeze({
  // 重型铸铁锚爪与底座（iron）
  ironSpec: 0x8a95a3,
  ironLight: 0x626b78,
  ironMid: 0x434a54,
  ironDark: 0x2c3138,
  ironDeep: 0x1a1d22,
  // 锻造青铜与黄铜液压导柱/谐振环（metallic_forged）
  brassSpec: 0xf7e39c,
  bronzeBright: 0xd9a44a,
  bronzeMid: 0xa6732d,
  bronzeDark: 0x6e491c,
  bronzeDeep: 0x452d11,
  verdigris: 0x3b7a6c,
  // 翠青地脉稳态主晶柱外壳（translucent_crystal）
  jadePale: 0x9cf7dc,
  jadeBright: 0x46e0b3,
  tealMid: 0x1ba889,
  emeraldDeep: 0x0e6b5c,
  abyssTeal: 0x09423b,
  // 翠青地脉脉纹与核心自发光（emissive_rune）
  leyWhite: 0xe6fff7,
  leyMint: 0x7affd4,
  leyEmerald: 0x22e8a8,
  leyCyan: 0x18c4d9,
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

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * 构建贴地八角铸铁地脉锚座、中央地脉导流井与四向斜插地面的重型铸铁锚爪（y = 0..20，稳固着地 y = 0）。
 */
function buildCastIronAnchorBase(g, cx, cz) {
  // 1. 中央八角铸铁缓冲基盘（y = 0..11）
  for (let y = 0; y <= 11; y++) {
    const r = y <= 3 ? 11.4 : (y <= 7 ? 9.8 : 8.4);
    const rInt = Math.ceil(r) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const dist = Math.hypot(dx, dz);
        const onRim = od >= r - 1.1;
        const onBevel = y === 3 || y === 7 || y === 11;
        if (y >= 4 && y <= 10 && dist <= 4.0) {
          // 内部地脉聚能井（青铜导流壁 + 翠青地脉核心）
          if (dist <= 2.4) {
            const col = dist < 1.2 ? PAL.leyWhite : PAL.leyEmerald;
            setV(g, cx + dx, y, cz + dz, col, MAT_EMISSIVE);
          } else {
            setV(g, cx + dx, y, cz + dz, (y & 1) ? PAL.bronzeMid : PAL.bronzeDark, MAT_FORGED);
          }
        } else if (onRim && onBevel) {
          setV(g, cx + dx, y, cz + dz, PAL.bronzeBright, MAT_FORGED);
        } else if (y === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.ironDeep, MAT_SOLID);
        } else if (onRim) {
          const isVerd = ((Math.abs(dx) + Math.abs(dz) + y) % 7 === 0) && y <= 5;
          setV(g, cx + dx, y, cz + dz, isVerd ? PAL.verdigris : PAL.ironDark, MAT_FORGED);
        } else {
          const col = y >= 9 ? PAL.ironLight : PAL.ironMid;
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 2. 四向正交斜插地面的重型铸铁锚爪（0°, 90°, 180°, 270°，y = 0..19）
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [ux, uz] of dirs) {
    const px = -uz;
    const pz = ux;
    // 锚爪主体斜臂（从基座肩部 r=7, y=18 斜插至地面尖爪 r=18, y=0）
    for (let y = 0; y <= 18; y++) {
      const t = y / 18; // 0 在地面，1 在顶部肩座
      const rOuter = 18.0 - t * 8.6;
      const rInner = Math.max(5.5, rOuter - (y <= 3 ? 6.2 : 4.2));
      const halfW = y <= 2 ? 3.2 : (y <= 8 ? 2.5 : 2.1);
      for (let rad = Math.floor(rInner); rad <= Math.ceil(rOuter); rad++) {
        for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w++) {
          if (Math.abs(w) > halfW) continue;
          const x = cx + ux * rad + px * w;
          const z = cz + uz * rad + pz * w;
          const isSpine = Math.abs(w) <= 0.6;
          const isEdge = Math.abs(w) >= halfW - 0.8 || rad >= rOuter - 1.0;
          const isInnerVein = rad <= rInner + 0.9 && isSpine && y >= 2 && y <= 15;
          if (isInnerVein) {
            setV(g, x, y, z, (y % 3 === 0) ? PAL.leyMint : PAL.leyEmerald, MAT_EMISSIVE);
          } else if (y === 0 && rad >= rOuter - 2.2) {
            // 深入地面的锚爪楔尖
            setV(g, x, y, z, PAL.ironDeep, MAT_FORGED);
          } else if (isSpine && rad >= rOuter - 1.4) {
            // 锚爪脊背青铜加强筋与铆钉
            const col = (y % 4 === 0) ? PAL.brassSpec : PAL.bronzeMid;
            setV(g, x, y, z, col, MAT_FORGED);
          } else if (isEdge) {
            setV(g, x, y, z, y <= 4 ? PAL.ironDark : PAL.ironMid, MAT_FORGED);
          } else {
            setV(g, x, y, z, PAL.ironDark, MAT_SOLID);
          }
        }
      }
    }

    // 锚爪翼腹三角镂空减重孔（使用 g.clear() 精准挖空）
    for (let y = 3; y <= 7; y++) {
      const rCenter = 13.8 - (y - 3) * 0.65;
      for (let dr = -1; dr <= 1; dr++) {
        for (let w = -1; w <= 1; w++) {
          if (Math.abs(dr) + Math.abs(w) <= 1) {
            clearV(g, cx + ux * Math.round(rCenter + dr) + px * w, y, cz + uz * Math.round(rCenter + dr) + pz * w);
          }
        }
      }
    }

    // 锚爪顶肩青铜铰链销轴（y = 14..18）
    for (let w = -3; w <= 3; w++) {
      for (let y = 15; y <= 17; y++) {
        const x = cx + ux * 9 + px * w;
        const z = cz + uz * 9 + pz * w;
        const isCap = Math.abs(w) === 3;
        setV(g, x, y, z, isCap ? PAL.brassSpec : PAL.bronzeDark, MAT_FORGED);
      }
    }
  }

  // 3. 前侧 (+Z) 青铜地脉稳态校准控制台（与 control 交互挂点对齐，y = 7..15, z = cz + 12..15）
  for (let y = 7; y <= 14; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = 11; dz <= 14; dz++) {
        if (y === 14 && dz === 14) continue; // 顶部斜面
        const isFrame = Math.abs(dx) === 3 || y === 7 || y === 14;
        const isScreen = dz === 14 && Math.abs(dx) <= 1 && y >= 10 && y <= 12;
        if (isScreen) {
          setV(g, cx + dx, y, cz + dz, (dx === 0 && y === 11) ? PAL.leyWhite : PAL.leyCyan, MAT_EMISSIVE);
        } else if (isFrame) {
          setV(g, cx + dx, y, cz + dz, PAL.bronzeBright, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, PAL.ironDeep, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建四根对角布置的多节青铜液压缓冲导柱、锻钢活塞杆与三层箍轭（y = 8..56）。
 */
function buildHydraulicGuideColumns(g, cx, cz) {
  const diags = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];

  // 四根对角液压缓冲导柱（中心位于 (±6, ±6) 附近，贴合八角底座顶部）
  for (const [sx, sz] of diags) {
    const bx = cx + sx * 6;
    const bz = cz + sz * 6;

    for (let y = 8; y <= 55; y++) {
      // 分节液压缸套半径变化：下缸套(8..23)、中活塞杆(24..31)、中缓冲箍(32..40)、上活塞杆(41..47)、上阻尼缸(48..55)
      let r = 2.0;
      let isPiston = false;
      if (y <= 11 || (y >= 21 && y <= 23) || (y >= 32 && y <= 34) || (y >= 39 && y <= 40) || y >= 53) {
        r = 2.4;
      } else if ((y >= 24 && y <= 31) || (y >= 41 && y <= 47)) {
        r = 1.45;
        isPiston = true;
      }

      const rInt = Math.ceil(r);
      for (let dx = -rInt; dx <= rInt; dx++) {
        for (let dz = -rInt; dz <= rInt; dz++) {
          const d = Math.hypot(dx, dz);
          if (d > r) continue;
          const x = bx + dx;
          const z = bz + dz;
          if (isPiston) {
            // 高光锻钢活塞杆
            const col = (dx * sx + dz * sz > 0) ? PAL.ironSpec : PAL.ironLight;
            setV(g, x, y, z, col, MAT_FORGED);
          } else if (r >= 2.3) {
            // 青铜液压法兰盘与防尘密封圈
            const col = (y === 22 || y === 33 || y === 54) ? PAL.brassSpec : PAL.bronzeBright;
            setV(g, x, y, z, col, MAT_FORGED);
          } else {
            // 青铜液压缸体配铜绿纹理
            const isGroove = (y % 3 === 0) && d > r - 0.65;
            const col = isGroove ? PAL.bronzeDeep : ((y % 5 === 0) ? PAL.verdigris : PAL.bronzeMid);
            setV(g, x, y, z, col, MAT_FORGED);
          }
        }
      }
    }

    // 导柱与底座的加强斜撑脚（y = 0..10，确保四根导柱外缘也稳固扎根于地面）
    for (let y = 0; y <= 9; y++) {
      const t = y / 9;
      const distOut = 9.5 - t * 3.0;
      const fx = Math.round(cx + sx * distOut);
      const fz = Math.round(cz + sz * distOut);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          if (Math.abs(ox) + Math.abs(oz) <= 1) {
            const col = y === 0 ? PAL.ironDeep : (y % 3 === 0 ? PAL.bronzeDark : PAL.ironDark);
            setV(g, fx + ox, y, fz + oz, col, MAT_FORGED);
          }
        }
      }
    }
  }

  // 三层八角青铜箍轭（将四根液压导柱与中央晶柱牢牢锁紧，y = 17..19, 34..36, 51..54）
  const yokeBands = [
    { y0: 17, y1: 19, rOuter: 9.2, rInner: 5.0 },
    { y0: 34, y1: 36, rOuter: 8.8, rInner: 4.8 },
    { y0: 51, y1: 54, rOuter: 9.4, rInner: 4.6 },
  ];
  for (const band of yokeBands) {
    for (let y = band.y0; y <= band.y1; y++) {
      const rInt = Math.ceil(band.rOuter);
      for (let dx = -rInt; dx <= rInt; dx++) {
        for (let dz = -rInt; dz <= rInt; dz++) {
          const od = octDist(dx, dz);
          if (od > band.rOuter || od < band.rInner) continue;
          const isRim = od >= band.rOuter - 1.0;
          const isCardinal = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && isRim;
          if (isCardinal && y === Math.floor((band.y0 + band.y1) / 2)) {
            setV(g, cx + dx, y, cz + dz, PAL.leyEmerald, MAT_EMISSIVE);
          } else {
            const col = isRim ? PAL.bronzeBright : PAL.bronzeDark;
            setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
          }
        }
      }
    }
  }
}

/**
 * 构建中段环绕旋转地脉谐振青铜环与八向翠青谐振节（y = 30..41）。
 */
function buildResonanceBronzeRing(g, cx, cz) {
  // 主谐振环（双层镂空青铜圆环，外径 12.6，内径 9.6，y = 33..38）
  for (let y = 33; y <= 38; y++) {
    const isMidBand = y === 35 || y === 36;
    const rOut = isMidBand ? 12.6 : 11.8;
    const rIn = isMidBand ? 9.8 : 10.2;
    const rInt = Math.ceil(rOut) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut || d < rIn) continue;
        const ang = Math.atan2(dz, dx);
        const tooth = Math.cos(ang * 8);
        if (isMidBand && d > rOut - 1.0 && tooth > 0.78) {
          // 八向突出翠青地脉谐振发光节点
          setV(g, cx + dx, y, cz + dz, PAL.leyMint, MAT_EMISSIVE);
        } else if (y === 33 || y === 38) {
          setV(g, cx + dx, y, cz + dz, PAL.brassSpec, MAT_FORGED);
        } else if (isMidBand && d > rOut - 1.1) {
          setV(g, cx + dx, y, cz + dz, PAL.bronzeBright, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, (Math.abs(tooth) > 0.5) ? PAL.bronzeMid : PAL.bronzeDeep, MAT_FORGED);
        }
      }
    }
  }

  // 上下辅助细谐振轨道环（y = 30..31 与 y = 40..41），通过八根正交/对角支臂与主环连接
  for (const ry of [30, 40]) {
    for (let y = ry; y <= ry + 1; y++) {
      for (let dx = -12; dx <= 12; dx++) {
        for (let dz = -12; dz <= 12; dz++) {
          const d = Math.hypot(dx, dz);
          if (d >= 10.4 && d <= 11.4) {
            setV(g, cx + dx, y, cz + dz, (y === ry) ? PAL.bronzeDark : PAL.bronzeBright, MAT_FORGED);
          }
        }
      }
    }
  }

  // 四向径向正交导能桥臂（将外谐振环与中层箍轭 6-连通牢牢锚定，y = 34..37）
  const cardinals = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [ux, uz] of cardinals) {
    const px = -uz;
    const pz = ux;
    for (let rad = 8; rad <= 11; rad++) {
      for (let y = 34; y <= 37; y++) {
        for (let w = -1; w <= 1; w++) {
          const isCenter = w === 0 && (y === 35 || y === 36);
          setV(
            g,
            cx + ux * rad + px * w,
            y,
            cz + uz * rad + pz * w,
            isCenter ? PAL.leyEmerald : PAL.ironMid,
            isCenter ? MAT_EMISSIVE : MAT_FORGED,
          );
        }
      }
    }
    // 竖向连接副环与主环的青铜定位柱（y = 30..41, rad = 11）
    for (let y = 30; y <= 41; y++) {
      setV(g, cx + ux * 11, y, cz + uz * 11, (y % 2 === 0) ? PAL.brassSpec : PAL.bronzeDark, MAT_FORGED);
    }
  }
}

/**
 * 构建顶部四向青铜束晶爪冠与贯穿塔心的翠青地脉稳态主晶柱（y = 11..73）。
 */
function buildEmeraldLeylineSpire(g, cx, cz) {
  // 1. 顶部四向青铜束晶冠爪（y = 53..63，沿正交方向向上内收托举主晶柱）
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [ux, uz] of dirs) {
    const px = -uz;
    const pz = ux;
    for (let y = 53; y <= 63; y++) {
      const t = (y - 53) / 10;
      const rad = Math.round(7.4 - t * 2.4);
      const halfW = y <= 57 ? 1 : 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let w = -halfW; w <= halfW; w++) {
          if (y >= 61 && Math.abs(dr) > 0) continue;
          const x = cx + ux * (rad + dr) + px * w;
          const z = cz + uz * (rad + dr) + pz * w;
          const col = (y >= 61 || dr === 1) ? PAL.brassSpec : (dr === 0 ? PAL.bronzeBright : PAL.bronzeDark);
          setV(g, x, y, z, col, MAT_FORGED);
        }
      }
    }
  }

  // 2. 翠青地脉稳态主晶柱（y = 11..73，内嵌螺旋翠青地脉发光脉纹，外覆多面半透明翡翠晶壳）
  for (let y = 11; y <= 73; y++) {
    let r = 4.4;
    if (y < 18) {
      r = 3.2 + ((y - 11) / 7) * 1.3;
    } else if (y <= 54) {
      // 柱身轻微收腰与菱形脉动起伏
      r = 4.3 + Math.sin((y - 18) * 0.17) * 0.45;
    } else if (y <= 63) {
      // 冠部微膨晶腹
      r = 4.5 + Math.sin(((y - 54) / 9) * Math.PI) * 0.7;
    } else {
      // 顶端锐利八面体晶尖（y = 64..73）
      const t = (y - 63) / 10;
      r = Math.max(0.75, 4.6 * (1 - t * 0.86));
    }

    const rInt = Math.ceil(r) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const od = octDist(dx, dz);
        if (od > r) continue;
        const norm = od / Math.max(0.6, r);
        const ang = Math.atan2(dz, dx);
        const spiral = Math.sin(ang * 2 + y * 0.28);

        const isCore = norm < 0.42 && y >= 13 && y <= 69;
        const isVein = norm >= 0.76 && spiral > 0.74 && y >= 16 && y <= 68;

        if (y >= 71) {
          setV(g, cx + dx, y, cz + dz, PAL.leyWhite, MAT_EMISSIVE);
        } else if (isCore) {
          const col = norm < 0.2 ? PAL.leyWhite : ((y % 4 === 0) ? PAL.leyMint : PAL.leyEmerald);
          setV(g, cx + dx, y, cz + dz, col, MAT_EMISSIVE);
        } else if (isVein) {
          setV(g, cx + dx, y, cz + dz, (y % 2 === 0) ? PAL.leyMint : PAL.leyCyan, MAT_EMISSIVE);
        } else {
          // 翠青多面晶壳明暗切面（translucent_crystal）
          const facet = Math.sin(ang * 4 + y * 0.12);
          let col = PAL.tealMid;
          if (facet > 0.65) col = PAL.jadePale;
          else if (facet > 0.15) col = PAL.jadeBright;
          else if (facet > -0.35) col = PAL.tealMid;
          else if (facet > -0.75) col = PAL.emeraldDeep;
          else col = PAL.abyssTeal;
          setV(g, cx + dx, y, cz + dz, col, MAT_CRYSTAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(42, 78, 42, VS);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);
  const cx = 21;
  const cz = 21;

  // 1. 贴地八角铸铁地脉锚座、四向斜插铸铁锚爪与前侧校准控制台（y = 0..18）
  buildCastIronAnchorBase(g, cx, cz);

  // 2. 四根对角多节青铜液压缓冲导柱与三层八角箍轭（y = 0..55）
  buildHydraulicGuideColumns(g, cx, cz);

  // 3. 中段环绕地脉谐振青铜环与八向翠青谐振节（y = 30..41）
  buildResonanceBronzeRing(g, cx, cz);

  // 4. 顶部四向青铜束晶冠爪与翠青地脉稳态主晶柱（y = 11..73）
  buildEmeraldLeylineSpire(g, cx, cz);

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
