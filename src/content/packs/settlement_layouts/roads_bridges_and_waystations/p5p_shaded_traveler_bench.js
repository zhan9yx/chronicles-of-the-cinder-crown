/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/p5p_shaded_traveler_bench.js
 * Phase 5 道路桥梁硬表面场景道具微体素精雕：遮阳驿道旅人长椅（c10_rdw_shaded_traveler_bench）
 * 纯硬质微体素精雕（VS = 1/32m，宽约 2.44m，高约 2.47m，深约 1.44m），无水体/布料模拟/任何植被。
 * 结构包含：贴地条石低台座（y=0 稳固着地）、硬木格栅靠背长椅与弧形扶手（座面与靠背格栅透空）、
 * 后方两根带石柱鞋与铁角码加固榫头的方木立柱、斜撑挑梁托起的纯硬表面双坡木瓦遮阳凉棚，
 * 以及挂于右侧立柱铁臂上的铜框驿站小灯笼（灯笼内腔经 g.clear() 挖空并嵌 emissive_glow 暖灯芯与 translucent_crystal 晶罩，metallic_forged 锻铁角码与铜框），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 0.02; // 0.02m/体素（严格满足室内外设施 0.02m 上限）
const DESIGN_VS = 1 / 32; // 原设计步长 0.03125m
const VSCALE = DESIGN_VS / VS; // 1.5625
const sLo = (v) => Math.round(v * VSCALE);
const sHi = (v) => Math.max(sLo(v), Math.round((v + 1) * VSCALE) - 1);
const DEFAULT_ID = 'c10_rdw_shaded_traveler_bench';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([2.4063, 2.4688, 1.3438]);

export const furnishingMeta = Object.freeze({
  category: 'waystation_seating',
  subcategory: 'shaded_traveler_bench',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'bench_seat_left',
      kind: 'seat',
      approachLocal: { position: { x: -0.42, y: 0, z: 0.95 }, yawRad: Math.PI },
      contactLocal: { position: { x: -0.42, y: 0.53, z: 0.08 }, yawRad: 0 },
      exitLocal: { position: { x: -0.42, y: 0, z: 0.95 }, yawRad: 0 },
    },
    {
      id: 'bench_seat_right',
      kind: 'seat',
      approachLocal: { position: { x: 0.42, y: 0, z: 0.95 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0.42, y: 0.53, z: 0.08 }, yawRad: 0 },
      exitLocal: { position: { x: 0.42, y: 0, z: 0.95 }, yawRad: 0 },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'traveler_seat_left',
      kind: 'seat',
      socket: 'bench_seat_left',
      at: [-0.42, 0.53, 0.08],
      rotation: [0, 0, 0, 1],
    },
    {
      id: 'traveler_seat_right',
      kind: 'seat',
      socket: 'bench_seat_right',
      at: [0.42, 0.53, 0.08],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道（全语义对齐 docs/architecture_research/semantic_material_table.json）
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_FORGED = 'metallic_forged';
const MAT_BRASS = 'brass';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_GLOW = 'emissive_rune';

// 20 阶条石低台、硬木长椅、方木立柱、双坡木瓦、锻铁角码、铜框提灯与暖灯芯色板（全整数 RGB）
const PAL = Object.freeze({
  // 条石低台座
  stoneLight: 0xb3ada1,
  stoneMid: 0x8f897e,
  stoneDark: 0x69645c,
  stoneDeep: 0x423e39,
  // 方木立柱与凉棚构架
  postLight: 0x875d39,
  postMid: 0x6b4729,
  postDark: 0x4c311b,
  postDeep: 0x331f10,
  // 硬木格栅长椅与扶手
  benchBright: 0xc2935d,
  benchMid: 0xa37544,
  benchWarm: 0x875a31,
  // 双坡层叠木瓦凉棚
  shingleWarm: 0x7d4c32,
  shingleMid: 0x613b27,
  shingleDark: 0x45281a,
  // 锻铁角码、檐铁与铜框灯笼（metallic_forged）
  ironSpec: 0x8a94a1,
  ironDark: 0x2b3038,
  bronzeBright: 0xd9a84a,
  // 提灯暖色晶罩（translucent_crystal）
  lanternGlass: 0xffe4a3,
  // 驿站提灯暖灯芯（emissive_glow）
  flameWhite: 0xfff8db,
  flameAmber: 0xffa833,
});

function setV(g, x, y, z, color, mat = MAT_TIMBER) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  const ax = Math.max(0, sLo(rx));
  const bx = Math.min(g.dimX - 1, sHi(rx));
  const ay = Math.max(0, sLo(ry));
  const by = Math.min(g.dimY - 1, sHi(ry));
  const az = Math.max(0, sLo(rz));
  const bz = Math.min(g.dimZ - 1, sHi(rz));
  for (let iy = ay; iy <= by; iy += 1) {
    for (let iz = az; iz <= bz; iz += 1) {
      for (let ix = ax; ix <= bx; ix += 1) {
        g.set(ix, iy, iz, color, mat);
      }
    }
  }
}

function clearV(g, x, y, z) {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  const ax = Math.max(0, sLo(rx));
  const bx = Math.min(g.dimX - 1, sHi(rx));
  const ay = Math.max(0, sLo(ry));
  const by = Math.min(g.dimY - 1, sHi(ry));
  const az = Math.max(0, sLo(rz));
  const bz = Math.min(g.dimZ - 1, sHi(rz));
  for (let iy = ay; iy <= by; iy += 1) {
    for (let iz = az; iz <= bz; iz += 1) {
      for (let ix = ax; ix <= bx; ix += 1) {
        g.clear(ix, iy, iz);
      }
    }
  }
}

function hash2(a, b) {
  let n = Math.imul(a, 374761393) + Math.imul(b, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  return (Math.imul(n, 1274126177) >>> 0) % 100;
}

/**
 * 构建贴地条石低台座（y = 0..4，稳固着地 y = 0）。
 */
function buildAshlarPlatform(g, cx, cz) {
  const hx = 35;
  const hz = 18;
  for (let y = 0; y <= 4; y++) {
    const shrink = y === 4 ? 1 : 0;
    for (let dx = -(hx - shrink); dx <= hx - shrink; dx++) {
      for (let dz = -(hz - shrink); dz <= hz - shrink; dz++) {
        // 四角小斜切
        if (Math.abs(dx) + Math.abs(dz) > (hx - shrink) + (hz - shrink) - 2) continue;
        const isSeam = y === 4 && ((Math.abs(dx) % 10 === 0) || (Math.abs(dz) % 9 === 0));
        const isEdge = Math.abs(dx) >= hx - shrink - 1 || Math.abs(dz) >= hz - shrink - 1;
        if (y === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.stoneDeep, MAT_ASHLAR);
        } else if (isSeam) {
          setV(g, cx + dx, y, cz + dz, PAL.stoneDark, MAT_ASHLAR);
        } else {
          const h = hash2(Math.floor((dx + 50) / 10), Math.floor((dz + 30) / 9) + y);
          const col = isEdge ? (y >= 3 ? PAL.stoneLight : PAL.stoneMid) : (h > 60 ? PAL.stoneLight : (h < 25 ? PAL.stoneDark : PAL.stoneMid));
          setV(g, cx + dx, y, cz + dz, col, MAT_ASHLAR);
        }
      }
    }
  }
}

/**
 * 构建硬木格栅靠背长椅、弧形扶手与锻铁角码加固榫件（y = 4..34）。
 */
function buildHardwoodLatticeBench(g, cx, cz) {
  const zSeatCenter = cz + 2;

  // 1. 三组厚实硬木椅腿（左/中/右，x = cx - 22, cx, cx + 22，y = 4..16）与下横档
  const legXs = [cx - 22, cx, cx + 22];
  for (const lx of legXs) {
    for (let y = 4; y <= 16; y++) {
      for (const lz of [zSeatCenter - 6, zSeatCenter + 5]) {
        for (let ox = -1; ox <= 1; ox++) {
          for (let oz = -1; oz <= 1; oz++) {
            const isBracket = (y === 5 || y === 14 || y === 15) && (Math.abs(ox) === 1 || Math.abs(oz) === 1);
            setV(
              g,
              lx + ox,
              y,
              lz + oz,
              isBracket ? PAL.ironDark : (ox > 0 ? PAL.postLight : PAL.postMid),
              isBracket ? MAT_FORGED : MAT_TIMBER,
            );
          }
        }
      }
      // 侧向纵拉档（y = 8..10）
      if (y >= 8 && y <= 10) {
        for (let z = zSeatCenter - 5; z <= zSeatCenter + 4; z++) {
          setV(g, lx, y, z, PAL.postDark, MAT_TIMBER);
          setV(g, lx + 1, y, z, PAL.postMid, MAT_TIMBER);
        }
      }
    }
  }
  // 底部贯通水平承力横档（y = 8..10, x = cx - 22 .. cx + 22）
  for (let x = cx - 22; x <= cx + 22; x++) {
    for (let y = 8; y <= 10; y++) {
      setV(g, x, y, zSeatCenter - 2, y === 10 ? PAL.postLight : PAL.postDark, MAT_TIMBER);
      setV(g, x, y, zSeatCenter - 1, PAL.postMid, MAT_TIMBER);
    }
  }

  // 2. 四条带透气缝隙的硬木座面条板（y = 16..17, x = cx - 25 .. cx + 25）
  const seatZBands = [
    [zSeatCenter - 6, zSeatCenter - 4],
    [zSeatCenter - 2, zSeatCenter],
    [zSeatCenter + 2, zSeatCenter + 4],
    [zSeatCenter + 6, zSeatCenter + 7],
  ];
  for (const [z0, z1] of seatZBands) {
    for (let x = cx - 25; x <= cx + 25; x++) {
      for (let z = z0; z <= z1; z++) {
        for (let y = 16; y <= 17; y++) {
          const isBolt = y === 17 && (Math.abs(x - cx) === 22 || x === cx) && z === z0;
          const col = isBolt ? PAL.ironSpec : (y === 17 ? (((x + z) % 5 === 0) ? PAL.benchMid : PAL.benchBright) : PAL.benchWarm);
          setV(g, x, y, z, col, isBolt ? MAT_FORGED : MAT_TIMBER);
        }
      }
    }
  }

  // 3. 微向后倾的硬木格栅靠背（y = 17..34）
  // 下横梁 (y = 18..20) 与 弧顶上横梁 (y = 31..33)
  for (let x = cx - 24; x <= cx + 24; x++) {
    const archBonus = Math.round(Math.cos(((x - cx) / 24) * Math.PI * 0.5) * 1.5);
    for (let y = 18; y <= 20; y++) {
      setV(g, x, y, zSeatCenter - 7, PAL.benchWarm, MAT_TIMBER);
      setV(g, x, y, zSeatCenter - 6, PAL.benchMid, MAT_TIMBER);
    }
    for (let y = 31 + archBonus; y <= 33 + archBonus; y++) {
      setV(g, x, y, zSeatCenter - 10, PAL.benchWarm, MAT_TIMBER);
      setV(g, x, y, zSeatCenter - 9, y === 33 + archBonus ? PAL.benchBright : PAL.benchMid, MAT_TIMBER);
    }
  }
  // 左右与中央靠背主立柱 + 11 根均匀镂空硬木格栅竖条（y = 18..33）
  for (let x = cx - 24; x <= cx + 24; x++) {
    const dx = x - cx;
    const isMainStile = Math.abs(dx) >= 22 || Math.abs(dx) <= 1;
    const isSlat = !isMainStile && ((Math.abs(dx) % 4) <= 1);
    if (!isMainStile && !isSlat) continue;
    const archBonus = Math.round(Math.cos((dx / 24) * Math.PI * 0.5) * 1.5);
    for (let y = 18; y <= 32 + archBonus; y++) {
      const zTilt = zSeatCenter - 6 - Math.round(((y - 18) / 14) * 3.0);
      const col = isMainStile ? PAL.postMid : (y % 3 === 0 ? PAL.benchMid : PAL.benchBright);
      setV(g, x, y, zTilt, col, MAT_TIMBER);
      setV(g, x, y, zTilt - 1, PAL.benchWarm, MAT_TIMBER);
    }
  }

  // 4. 左右硬木扶手与前支柱（x = cx ± 24, y = 16..24）
  for (const s of [-1, 1]) {
    const ax = cx + s * 24;
    // 前立柱
    for (let y = 16; y <= 23; y++) {
      for (let ox = -1; ox <= 1; ox++) {
        setV(g, ax + ox, y, zSeatCenter + 5, ox === 0 ? PAL.postLight : PAL.postDark, MAT_TIMBER);
        setV(g, ax + ox, y, zSeatCenter + 6, PAL.postMid, MAT_TIMBER);
      }
    }
    // 扶手水平面（带前端微翘卷边，z = zSeatCenter - 8 .. zSeatCenter + 7, y = 23..24）
    for (let z = zSeatCenter - 8; z <= zSeatCenter + 7; z++) {
      const curlY = z >= zSeatCenter + 6 ? 1 : 0;
      for (let ox = -1; ox <= 1; ox++) {
        setV(g, ax + ox, 23 + curlY, z, PAL.benchWarm, MAT_TIMBER);
        setV(g, ax + ox, 24 + curlY, z, PAL.benchBright, MAT_TIMBER);
      }
    }
    // 扶手转角锻铁角码
    setV(g, ax, 22, zSeatCenter + 4, PAL.ironDark, MAT_FORGED);
    setV(g, ax, 22, zSeatCenter + 3, PAL.ironSpec, MAT_FORGED);
  }
}

/**
 * 构建后方两根方木立柱、铁角码加固榫头、双坡木瓦遮阳凉棚与柱侧铜框驿站小灯笼（y = 4..78）。
 */
function buildTimberCanopyAndLantern(g, cx, cz) {
  const zPost = cz - 11;

  // 1. 后方两根粗壮方木立柱与石柱鞋（x = cx ± 28, z = zPost, y = 4..63）
  for (const s of [-1, 1]) {
    const px = cx + s * 28;
    // 柱底切角石柱鞋（y = 4..9）
    for (let y = 4; y <= 9; y++) {
      const hw = y <= 6 ? 4 : 3;
      for (let ox = -hw; ox <= hw; ox++) {
        for (let oz = -hw; oz <= hw; oz++) {
          if (Math.abs(ox) === hw && Math.abs(oz) === hw) continue;
          setV(g, px + ox, y, zPost + oz, y === 9 ? PAL.stoneLight : PAL.stoneMid, MAT_ASHLAR);
        }
      }
    }
    // 方木立柱（y = 9..63，截面 5×5，顶部与底部配锻铁角码/抱箍）
    for (let y = 9; y <= 63; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        for (let oz = -2; oz <= 2; oz++) {
          const isCollar = (y === 10 || y === 11 || y === 59 || y === 60) && (Math.abs(ox) === 2 || Math.abs(oz) === 2);
          if (isCollar) {
            const isBolt = (ox === 0 || oz === 0) && (y === 11 || y === 60);
            setV(g, px + ox, y, zPost + oz, isBolt ? PAL.ironSpec : PAL.ironDark, MAT_FORGED);
          } else {
            const col = (Math.abs(ox) === 2 && Math.abs(oz) === 2) ? PAL.postDeep : ((ox + y) & 1 ? PAL.postMid : PAL.postDark);
            setV(g, px + ox, y, zPost + oz, col, MAT_TIMBER);
          }
        }
      }
    }

    // 向前方挑出的承重挑梁（y = 60..63, z = zPost - 10 .. zPost + 26）与斜撑雀替木
    for (let z = zPost - 10; z <= zPost + 26; z++) {
      for (let y = 60; y <= 63; y++) {
        if (y === 60 && (z < zPost - 6 || z > zPost + 22)) continue;
        for (let ox = -2; ox <= 2; ox++) {
          setV(g, px + ox, y, z, y === 63 ? PAL.postLight : PAL.postMid, MAT_TIMBER);
        }
      }
    }
    // 前斜撑木梁与锻铁角码加固榫头（从立柱 y = 47 向上斜撑至前挑梁 z = zPost + 13, y = 60）
    for (let step = 0; step <= 13; step++) {
      const bz = zPost + 2 + step;
      const by = 47 + step;
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = 0; oy <= 2; oy++) {
          const isIronJoint = step <= 2 || step >= 11;
          setV(
            g,
            px + ox,
            by + oy,
            bz,
            isIronJoint ? (oy === 2 ? PAL.ironSpec : PAL.ironDark) : PAL.benchWarm,
            isIronJoint ? MAT_FORGED : MAT_TIMBER,
          );
        }
      }
    }
    // 柱间横向斜撑与铁角码（向中心 cx 方向延伸）
    for (let step = 0; step <= 8; step++) {
      const bx = px - s * (2 + step);
      const by = 52 + step;
      for (let oz = -1; oz <= 1; oz++) {
        for (let oy = 0; oy <= 1; oy++) {
          const isIronJoint = step <= 1 || step >= 7;
          setV(g, bx, by + oy, zPost + oz, isIronJoint ? PAL.ironDark : PAL.postDark, isIronJoint ? MAT_FORGED : MAT_TIMBER);
        }
      }
    }
  }

  // 2. 贯通左右立柱的顶部承重横梁（前梁 z = zPost + 20，中脊梁 z = zPost + 8，后梁 z = zPost - 4）
  const purlins = [
    { z: zPost - 4,  y0: 62, y1: 64 },
    { z: zPost + 8,  y0: 72, y1: 75 },
    { z: zPost + 20, y0: 62, y1: 64 },
  ];
  for (const pr of purlins) {
    for (let x = cx - 35; x <= cx + 35; x++) {
      for (let y = pr.y0; y <= pr.y1; y++) {
        for (let oz = -1; oz <= 1; oz++) {
          setV(g, x, y, pr.z + oz, y === pr.y1 ? PAL.postLight : PAL.postDark, MAT_TIMBER);
        }
      }
    }
  }
  // 凉棚两侧山花三角支撑短柱（连接挑梁 y = 63 与屋脊梁 y = 73）
  for (const s of [-1, 1]) {
    const px = cx + s * 28;
    for (let y = 63; y <= 73; y++) {
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          setV(g, px + ox, y, zPost + 8 + oz, PAL.postMid, MAT_TIMBER);
        }
      }
    }
  }

  // 3. 纯硬表面双坡木瓦遮阳凉棚（x = cx - 38 .. cx + 38，前后坡度对称覆盖 z = zPost - 13 .. zPost + 29）
  const zRidge = zPost + 8;
  for (let x = cx - 38; x <= cx + 38; x++) {
    const isGableEnd = Math.abs(x - cx) >= 36;
    for (let dz = -21; dz <= 21; dz++) {
      const adz = Math.abs(dz);
      const roofY = Math.round(76 - adz * 0.66);
      const z = zRidge + dz;
      const shingleRow = Math.floor(adz / 3);
      const shingleCol = Math.floor((x + 50 + (shingleRow & 1) * 2) / 4);
      const isLapShadow = (adz % 3 === 0) && adz > 0;

      // 底层硬木望板（roofY - 1）
      setV(g, x, roofY - 1, z, isGableEnd ? PAL.postLight : PAL.postDark, MAT_TIMBER);
      // 上层交错木瓦（roofY .. roofY + 1）
      if (adz <= 1) {
        // 屋脊锻铁防水压脊条
        setV(g, x, roofY + 1, z, (x % 6 === 0) ? PAL.ironSpec : PAL.ironDark, MAT_FORGED);
        setV(g, x, roofY + 2, z, PAL.ironDark, MAT_FORGED);
      } else {
        const h = hash2(shingleCol * 13, shingleRow * 19);
        let col = PAL.shingleMid;
        if (isGableEnd) col = PAL.postMid;
        else if (isLapShadow) col = PAL.shingleDark;
        else if (h > 62) col = PAL.shingleWarm;
        else if (h < 25) col = PAL.shingleDark;
        const roofMat = isGableEnd ? MAT_TIMBER : MAT_TILE;
        setV(g, x, roofY, z, col, roofMat);
        if (!isLapShadow && (adz % 3 === 2)) {
          // 木瓦搭接微台阶质感
          setV(g, x, roofY + 1, z, col, roofMat);
        }
      }
    }
  }

  // 4. 挂于右侧立柱铁臂上的铜框驿站小灯笼（x = cx + 30 .. cx + 37, y = 42..57）
  const lx = cx + 35;
  const lz = zPost + 3;
  // 锻铁悬臂支架与卷涡斜撑（牢牢锚定在右侧立柱 x = cx + 28, z = zPost）
  for (let x = cx + 30; x <= lx; x++) {
    setV(g, x, 56, lz, PAL.ironDark, MAT_FORGED);
    setV(g, x, 57, lz, PAL.ironSpec, MAT_FORGED);
  }
  for (let z = zPost; z <= lz; z++) {
    setV(g, cx + 30, 56, z, PAL.ironDark, MAT_FORGED);
    setV(g, cx + 30, 57, z, PAL.ironSpec, MAT_FORGED);
  }
  for (let step = 0; step <= 4; step++) {
    setV(g, cx + 30 + step, 51 + step, lz, PAL.ironDark, MAT_FORGED);
  }
  // 吊环短链（y = 54..56）
  setV(g, lx, 55, lz, PAL.bronzeBright, MAT_BRASS);
  setV(g, lx, 54, lz, PAL.bronzeBright, MAT_BRASS);

  // 铜框灯笼烟帽（y = 51..53）
  for (let y = 51; y <= 53; y++) {
    const r = 54 - y;
    for (let ox = -r; ox <= r; ox++) {
      for (let oz = -r; oz <= r; oz++) {
        if (Math.abs(ox) === r && Math.abs(oz) === r && y > 51) continue;
        setV(g, lx + ox, y, lz + oz, y === 53 ? PAL.ironSpec : PAL.bronzeBright, y === 53 ? MAT_FORGED : MAT_BRASS);
      }
    }
  }
  // 铜框灯身（y = 44..50，四柱铜框 + 透光晶罩 + g.clear() 挖空内腔 + 中央暖灯芯 emissive_rune）
  for (let y = 44; y <= 50; y++) {
    for (let ox = -2; ox <= 2; ox++) {
      for (let oz = -2; oz <= 2; oz++) {
        const isCorner = Math.abs(ox) === 2 && Math.abs(oz) === 2;
        const isFace = Math.abs(ox) === 2 || Math.abs(oz) === 2;
        if (y === 44 || isCorner) {
          setV(g, lx + ox, y, lz + oz, PAL.bronzeBright, MAT_BRASS);
        } else if (isFace) {
          setV(g, lx + ox, y, lz + oz, PAL.lanternGlass, MAT_CRYSTAL);
        } else {
          clearV(g, lx + ox, y, lz + oz);
        }
      }
    }
  }
  // 内部暖灯芯（y = 45..48，底部座落于 y = 44 铜底盘确保 6-连通）
  for (let y = 45; y <= 48; y++) {
    setV(g, lx, y, lz, y >= 47 ? PAL.flameWhite : PAL.flameAmber, MAT_GLOW);
  }
  setV(g, lx + 1, 46, lz, PAL.flameAmber, MAT_GLOW);
  setV(g, lx - 1, 46, lz, PAL.flameAmber, MAT_GLOW);
  setV(g, lx, 46, lz + 1, PAL.flameAmber, MAT_GLOW);
  setV(g, lx, 46, lz - 1, PAL.flameAmber, MAT_GLOW);
  // 灯笼底部铜坠
  setV(g, lx, 43, lz, PAL.bronzeBright, MAT_BRASS);
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(Math.round(82 * VSCALE), Math.round(82 * VSCALE), Math.round(54 * VSCALE), VS);
  const cx = 41;
  const cz = 27;

  // 1. 贴地条石低台座（y = 0..4）
  buildAshlarPlatform(g, cx, cz);

  // 2. 硬木格栅靠背长椅与弧形扶手（y = 4..34）
  buildHardwoodLatticeBench(g, cx, cz);

  // 3. 后方两根方木立柱、铁角码加固榫头、双坡木瓦遮阳凉棚与铜框驿站小灯笼（y = 4..78）
  buildTimberCanopyAndLantern(g, cx, cz);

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
