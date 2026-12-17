/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5p_honey_spin_extractor_vat.js
 * Phase 5 工匠工坊机械硬表面道具微体素精雕：离心摇蜜大木桶（c11_mch_honey_spin_extractor_vat）
 * 纯硬质微体素精雕（VS = 1/32m，占地约 1.44m × 1.50m，高约 1.72m），全实体硬表面工艺。
 * 结构包含：贴地三足锻铁重支架与下三角拉环（y=0 稳固着地）、铁箍橡木大圆桶（桶腔经 g.clear() 精准挖空）、
 * 桶口微露的不锈钢与黄铜蜂脾离心笼框及金黄蜂脾架、顶部锻铁横梁配啮合黄铜伞齿轮与右侧手摇曲柄握柄、
 * 桶底前侧黄铜蜜阀龙头，以及阀口下方盛满金珀色实体蜂蜜微体素的木接蜜盆（metallic_forged + translucent_crystal），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c11_mch_honey_spin_extractor_vat';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([1.3125, 1.7188, 1.5]);

export const furnishingMeta = Object.freeze({
  category: 'artisan_machine',
  subcategory: 'honey_spin_extractor_vat',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'extractor_crank',
      kind: 'control',
      approachLocal: { position: { x: 1.05, y: 0, z: 0.25 }, yawRad: -Math.PI * 0.5 },
      contactLocal: { position: { x: 0.68, y: 1.42, z: 0 }, yawRad: -Math.PI * 0.5 },
      exitLocal: { position: { x: 1.05, y: 0, z: 0.25 }, yawRad: -Math.PI * 0.5 },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'honey_extractor_crank_control',
      kind: 'control',
      socket: 'extractor_crank',
      at: [0.68, 1.42, 0],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';

// 20 阶橡木桶板、锻铁支架铁箍、不锈钢离心笼、黄铜伞齿轮蜜阀、蜂脾与金珀色实体蜂蜜色板（全整数 RGB）
const PAL = Object.freeze({
  // 橡木大圆桶与木接蜜盆
  oakLight: 0xbd8e59,
  oakMid: 0x996c3d,
  oakWarm: 0x7d532a,
  oakDark: 0x4f3218,
  // 锻铁三足支架、桶箍与顶部横梁（metallic_forged）
  ironSpec: 0x8c96a3,
  ironLight: 0x5c6470,
  ironMid: 0x3b414a,
  ironDark: 0x22262b,
  // 不锈钢蜂脾离心笼框与传动轴（metallic_forged）
  steelBright: 0xd9e3ed,
  steelMid: 0x9ba8b5,
  // 黄铜伞齿轮、蜜阀龙头与笼框铆件（metallic_forged）
  brassSpec: 0xfff0b0,
  brassBright: 0xe6b647,
  brassDark: 0x8f661d,
  // 桶内蜂脾架蜡房
  combCream: 0xf7e7a8,
  combGold: 0xe6b83c,
  combAmber: 0xc2831d,
  // 金珀色实体蜂蜜微体素（translucent_crystal）
  honeyBright: 0xffd952,
  honeyGold: 0xf2a91d,
  honeyAmber: 0xd4780d,
  honeyDeep: 0x994a08,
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
 * 构建三足锻铁重支架、下三角拉环与承桶圆托环（y = 0..16，稳固着地 y = 0）。
 */
function buildForgedIronTripod(g, cx, cz) {
  // 三足呈 120 度分布（避开正前 +Z 以便留出木接蜜盆与蜜阀操作空间：角度 -90°, 30°, 150°）
  const legAngles = [-Math.PI * 0.5, Math.PI / 6, Math.PI * 5 / 6];

  for (const ang of legAngles) {
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    const px = -uz;
    const pz = ux;

    // 贴地锻铁脚掌（y = 0..2，半径位于 r = 17.5）
    const fx = cx + ux * 17.5;
    const fz = cz + uz * 17.5;
    for (let y = 0; y <= 2; y++) {
      const r = y === 0 ? 3.2 : 2.3;
      for (let ox = -3; ox <= 3; ox++) {
        for (let oz = -3; oz <= 3; oz++) {
          if (Math.hypot(ox, oz) <= r) {
            setV(g, fx + ox, y, fz + oz, y === 2 ? PAL.ironLight : PAL.ironDark, MAT_FORGED);
          }
        }
      }
    }

    // 外撇锻铁主支腿（y = 2..16，从 r = 17.5 斜收至承桶环 r = 13.0）
    for (let y = 2; y <= 16; y++) {
      const t = (y - 2) / 14;
      const rad = 17.5 - t * 4.5;
      for (let dr = -1; dr <= 1; dr++) {
        for (let w = -1; w <= 1; w++) {
          if (Math.abs(dr) === 1 && Math.abs(w) === 1) continue;
          const x = cx + ux * (rad + dr) + px * w;
          const z = cz + uz * (rad + dr) + pz * w;
          const col = dr === 1 ? PAL.ironLight : (w === 0 ? PAL.ironMid : PAL.ironDark);
          setV(g, x, y, z, col, MAT_FORGED);
        }
      }
    }
  }

  // 下层水平加固拉环（y = 5..6，连接三根支腿，半径 15.8）与上层承桶托环（y = 14..16，半径 13.8）
  const rings = [
    { y0: 5,  y1: 6,  rIn: 14.4, rOut: 16.4 },
    { y0: 14, y1: 16, rIn: 11.8, rOut: 14.5 },
  ];
  for (const rg of rings) {
    for (let y = rg.y0; y <= rg.y1; y++) {
      const rInt = Math.ceil(rg.rOut) + 1;
      for (let dx = -rInt; dx <= rInt; dx++) {
        for (let dz = -rInt; dz <= rInt; dz++) {
          const d = Math.hypot(dx, dz);
          if (d >= rg.rIn && d <= rg.rOut) {
            const col = (y === rg.y1 && d > rg.rOut - 1.1) ? PAL.ironSpec : PAL.ironMid;
            setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
          }
        }
      }
    }
  }
}

/**
 * 构建铁箍橡木大圆桶、内胆不锈钢/黄铜蜂脾离心笼框与金黄蜂脾架（y = 14..45）。
 */
function buildOakVatAndCentrifugalCage(g, cx, cz) {
  const rOut = 14.2;
  const rIn = 11.8;

  // 1. 橡木桶底板（y = 14..17，中心略带锥形集蜜斜底）
  for (let y = 14; y <= 17; y++) {
    const r = y === 14 ? 13.2 : rOut;
    const rInt = Math.ceil(r) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        if (y === 17 && d < rIn - 0.5) {
          // 桶底内层蓄积金珀色实体蜂蜜薄层
          const col = d < 6.0 ? PAL.honeyGold : PAL.honeyAmber;
          setV(g, cx + dx, y, cz + dz, col, MAT_CRYSTAL);
        } else {
          setV(g, cx + dx, y, cz + dz, (dx % 4 === 0) ? PAL.oakDark : PAL.oakWarm, MAT_SOLID);
        }
      }
    }
  }

  // 2. 竖拼橡木桶壁与三道铆接锻铁桶箍（y = 18..44，内部空间用 g.clear() 精准挖空）
  for (let y = 18; y <= 44; y++) {
    const isHoop = y === 19 || y === 20 || y === 30 || y === 31 || y === 42 || y === 43;
    const rWall = isHoop ? rOut + 0.65 : rOut;
    const rInt = Math.ceil(rWall) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rWall) continue;
        if (d < rIn) {
          clearV(g, cx + dx, y, cz + dz);
          continue;
        }
        const ang = Math.atan2(dz, dx);
        if (isHoop && d >= rOut - 0.4) {
          const isRivet = (y === 20 || y === 31 || y === 43) && Math.cos(ang * 12) > 0.86;
          setV(g, cx + dx, y, cz + dz, isRivet ? PAL.ironSpec : ((y & 1) ? PAL.ironLight : PAL.ironMid), MAT_FORGED);
        } else if (y === 44) {
          // 桶口顶沿平滑橡木斜口
          setV(g, cx + dx, y, cz + dz, PAL.oakLight, MAT_SOLID);
        } else {
          // 橡木桶板竖向拼缝与温润木色阶梯
          const stave = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 20);
          const isSeam = Math.abs(Math.sin((ang + Math.PI) * 10)) < 0.08 && d > rOut - 1.0;
          let col = (stave & 1) ? PAL.oakMid : PAL.oakWarm;
          if (isSeam) col = PAL.oakDark;
          else if (stave % 5 === 0) col = PAL.oakLight;
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 3. 桶内中央不锈钢立轴与三向不锈钢/黄铜蜂脾离心笼框（y = 17..48，微微高出桶口可见！）
  for (let y = 17; y <= 49; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        setV(g, cx + dx, y, cz + dz, (dx + dz > 0) ? PAL.steelBright : PAL.steelMid, MAT_FORGED);
      }
    }
  }

  // 上下两道不锈钢离心笼框圆环（y = 22 与 y = 43，半径 9.6）+ 三道放射辐条
  for (const ry of [22, 43]) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const d = Math.hypot(dx, dz);
        if (d >= 8.5 && d <= 9.8) {
          setV(g, cx + dx, ry, cz + dz, ry === 43 ? PAL.steelBright : PAL.steelMid, MAT_FORGED);
        }
      }
    }
    for (let k = 0; k < 3; k++) {
      const a = k * (Math.PI * 2 / 3) + 0.35;
      for (let r = 1; r <= 9; r++) {
        setV(g, cx + Math.cos(a) * r, ry, cz + Math.sin(a) * r, PAL.brassBright, MAT_FORGED);
      }
    }
  }

  // 笼框内竖立的三片金黄蜂脾木框与蜜蜡房（y = 22..44，从桶口俯瞰清晰可见金黄蜂脾！）
  for (let k = 0; k < 3; k++) {
    const a = k * (Math.PI * 2 / 3) + 0.35;
    const nx = Math.cos(a);
    const nz = Math.sin(a);
    const tx = -nz;
    const tz = nx;
    const bx = cx + nx * 6.2;
    const bz = cz + nz * 6.2;

    for (let y = 22; y <= 44; y++) {
      for (let w = -5; w <= 5; w++) {
        const px = bx + tx * w;
        const pz = bz + tz * w;
        const isFrame = y === 22 || y === 44 || Math.abs(w) === 5;
        if (isFrame) {
          setV(g, px, y, pz, y === 44 ? PAL.brassSpec : PAL.oakLight, y === 44 ? MAT_FORGED : MAT_SOLID);
        } else {
          // 蜂脾蜡房六角网格质感
          const cell = ((y + Math.abs(w) * 2) % 3);
          const col = cell === 0 ? PAL.combCream : (cell === 1 ? PAL.combGold : PAL.combAmber);
          setV(g, px, y, pz, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建顶部锻铁横梁、啮合黄铜伞齿轮与右侧手摇曲柄传动装置（y = 43..55）。
 */
function buildTopBridgeBevelGearsAndCrank(g, cx, cz) {
  // 1. 跨越桶口的锻铁龙门横梁（x = cx - 15 .. cx + 15, y = 44..47）
  for (let x = cx - 15; x <= cx + 15; x++) {
    const isEndClamp = Math.abs(x - cx) >= 13;
    const y0 = isEndClamp ? 42 : 45;
    const y1 = Math.abs(x - cx) <= 4 ? 48 : 47;
    for (let y = y0; y <= y1; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && !isEndClamp && y === y1) continue;
        const col = (y === y1 && dz === 0) ? PAL.ironSpec : (isEndClamp ? PAL.ironDark : PAL.ironMid);
        setV(g, x, y, cz + dz, col, MAT_FORGED);
      }
    }
  }

  // 2. 水平大黄铜伞齿轮（装配于竖直主轴顶部 y = 49..51，半径 4.6）
  for (let y = 49; y <= 51; y++) {
    const rBase = y === 49 ? 4.6 : (y === 50 ? 4.2 : 3.2);
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const tooth = (y === 50 && Math.cos(ang * 10) > 0.35) ? 0.8 : 0;
        if (d <= rBase + tooth) {
          const col = d < 1.8 ? PAL.steelBright : (y === 51 || tooth > 0 ? PAL.brassSpec : PAL.brassBright);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 3. 垂直啮合小黄铜伞齿轮（装配于右侧水平摇柄轴 x = cx + 5..7, y = 48..54）
  for (let x = cx + 5; x <= cx + 7; x++) {
    const rBase = x === cx + 7 ? 3.2 : 2.6;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d = Math.hypot(dy, dz);
        const ang = Math.atan2(dz, dy);
        const tooth = (x === cx + 5 && Math.cos(ang * 8) > 0.35) ? 0.7 : 0;
        if (d <= rBase + tooth) {
          const col = d < 1.2 ? PAL.steelBright : (tooth > 0 ? PAL.brassSpec : PAL.brassDark);
          setV(g, x, 51 + dy, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }
  // 右侧轴承支座（连接横梁 y = 47 与水平轴 y = 51，位于 x = cx + 9..11）
  for (let x = cx + 9; x <= cx + 11; x++) {
    for (let y = 47; y <= 52; y++) {
      for (let dz = -1; dz <= 1; dz++) {
        setV(g, x, y, cz + dz, y === 52 ? PAL.ironSpec : PAL.ironDark, MAT_FORGED);
      }
    }
  }

  // 4. 水平不锈钢传动轴（x = cx + 6 .. cx + 18, y = 51）与手摇曲柄臂（向下弯折至 y = 43）+ 硬木握柄
  for (let x = cx + 6; x <= cx + 18; x++) {
    setV(g, x, 51, cz, PAL.steelBright, MAT_FORGED);
    setV(g, x, 50, cz, PAL.steelMid, MAT_FORGED);
  }
  // 锻铁曲柄臂（x = cx + 18, y = 43..51）
  for (let y = 43; y <= 51; y++) {
    setV(g, cx + 18, y, cz, y === 51 ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
    setV(g, cx + 18, y, cz + 1, PAL.ironDark, MAT_FORGED);
  }
  // 车削硬木手摇握柄（x = cx + 19 .. cx + 23, y = 43..44）
  for (let x = cx + 19; x <= cx + 23; x++) {
    for (let oy = 0; oy <= 1; oy++) {
      for (let oz = -1; oz <= 1; oz++) {
        if (x === cx + 23 && Math.abs(oz) === 1) continue;
        const isCap = x === cx + 23;
        setV(g, x, 43 + oy, cz + oz, isCap ? PAL.brassSpec : (oy === 1 ? PAL.oakLight : PAL.oakWarm), isCap ? MAT_FORGED : MAT_SOLID);
      }
    }
  }
}

/**
 * 构建桶底前侧黄铜蜜阀龙头与阀口下方盛满金珀色实体蜂蜜微体素的木接蜜盆（y = 0..19）。
 */
function buildBrassHoneyValveAndCatchTub(g, cx, cz) {
  // 1. 桶底前侧（+Z）黄铜蜜阀龙头（z = cz + 13 .. cz + 19, y = 14..19）
  // 法兰底盘
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (Math.hypot(dx, dy) <= 2.3) {
        setV(g, cx + dx, 16 + dy, cz + 14, PAL.brassDark, MAT_FORGED);
      }
    }
  }
  // 水平铜阀管
  for (let z = cz + 14; z <= cz + 19; z++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue;
        setV(g, cx + dx, 16 + dy, z, dy >= 0 ? PAL.brassBright : PAL.brassDark, MAT_FORGED);
      }
    }
  }
  // 阀体顶部黄铜闸门拨柄（z = cz + 17, y = 18..20）
  for (let y = 18; y <= 20; y++) {
    setV(g, cx, y, cz + 17, PAL.brassSpec, MAT_FORGED);
  }
  for (let dx = -2; dx <= 2; dx++) {
    setV(g, cx + dx, 20, cz + 17, PAL.brassBright, MAT_FORGED);
  }
  // 阀口向下弯嘴（z = cz + 19, y = 13..15）
  for (let y = 13; y <= 15; y++) {
    setV(g, cx, y, cz + 19, PAL.brassBright, MAT_FORGED);
    setV(g, cx - 1, y, cz + 19, PAL.brassDark, MAT_FORGED);
    setV(g, cx + 1, y, cz + 19, PAL.brassDark, MAT_FORGED);
  }

  // 2. 阀口下方实体金珀色蜂蜜垂柱（y = 9..12，与下方木接蜜盆内实体蜂蜜自然衔接，6-连通）
  for (let y = 9; y <= 12; y++) {
    setV(g, cx, y, cz + 19, (y & 1) ? PAL.honeyBright : PAL.honeyGold, MAT_CRYSTAL);
  }

  // 3. 贴地木接蜜盆（位于 (cx, cz + 19), y = 0..10，外径 8.8，盛满金珀色实体蜂蜜微体素）
  const tz = cz + 19;
  for (let y = 0; y <= 10; y++) {
    const rOut = 7.4 + (y / 10) * 1.4;
    const rIn = rOut - 1.3;
    const isHoop = y === 2 || y === 7;
    const rInt = Math.ceil(rOut) + 1;

    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;

        if (y === 0) {
          setV(g, cx + dx, y, tz + dz, PAL.oakDark, MAT_SOLID);
        } else if (d >= rIn) {
          if (isHoop) {
            setV(g, cx + dx, y, tz + dz, (y === 7) ? PAL.brassBright : PAL.ironMid, MAT_FORGED);
          } else {
            const ang = Math.atan2(dz, dx);
            const stave = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 14);
            const col = (y === 10) ? PAL.oakLight : ((stave & 1) ? PAL.oakMid : PAL.oakWarm);
            setV(g, cx + dx, y, tz + dz, col, MAT_SOLID);
          }
        } else if (y <= 8) {
          // 盆内实心金珀色实体蜂蜜微体素（表面 y = 8 呈同心暖金光泽）
          if (y === 8) {
            const col = d < 2.2 ? PAL.honeyBright : (d < 4.8 ? PAL.honeyGold : PAL.honeyAmber);
            setV(g, cx + dx, y, tz + dz, col, MAT_CRYSTAL);
          } else {
            setV(g, cx + dx, y, tz + dz, PAL.honeyDeep, MAT_SOLID);
          }
        } else {
          // 盆口上方 2 层留空（使用 g.clear()，突出盆沿与内部金珀蜜面）
          clearV(g, cx + dx, y, tz + dz);
        }
      }
    }
  }
  // 接蜜盆中央一圈微微隆起的落蜜金珀堆珠（y = 9）
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx, dz) <= 1.8) {
        setV(g, cx + dx, 9, tz + dz, (dx === 0 && dz === 0) ? PAL.honeyBright : PAL.honeyGold, MAT_CRYSTAL);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(62, 60, 58, VS);
  const cx = 27;
  const cz = 22;

  // 1. 三足锻铁重支架与承桶托环（y = 0..16）
  buildForgedIronTripod(g, cx, cz);

  // 2. 铁箍橡木大圆桶、不锈钢/黄铜蜂脾离心笼框与金黄蜂脾架（y = 14..49）
  buildOakVatAndCentrifugalCage(g, cx, cz);

  // 3. 顶部锻铁横梁、啮合黄铜伞齿轮与右侧手摇曲柄传动装置（y = 42..55）
  buildTopBridgeBevelGearsAndCrank(g, cx, cz);

  // 4. 桶底前侧黄铜蜜阀龙头与盛满金珀色实体蜂蜜的木接蜜盆（y = 0..20）
  buildBrassHoneyValveAndCatchTub(g, cx, cz);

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
