/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_sealing_wax_stamp_kit.js
 * Phase 5 工匠珍品微体素精雕：火漆印章礼盒套件（c8_art_sealing_wax_stamp_kit）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地敞盖胡桃木绒布内衬礼盒（y=0 稳固着地，内格经 g.clear() 精准挖空）、
 * 敞开盒盖内侧镶嵌的火漆徽章浮雕与黄铜合页、红木车削柄黄铜纹章火漆印章、
 * 绛红与金粉两根六棱火漆蜡条、微型三足镂空黄铜熔蜡小炉（炉膛内含暖橙蜡火微光点 emissive_rune）
 * 与横架于炉口的长柄铜熔勺（勺内盛融化绛红火漆，metallic_forged），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_art_sealing_wax_stamp_kit';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.4297, 0.2813, 0.2891]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['artisan_craft', 'wax_stamp_kit', 'sealing_wax', 'stationery', 'relic', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  subcategory: 'sealing_wax_stamp_kit',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶胡桃木、红木印柄、抛光黄铜、深绒内衬、绛红/金粉火漆与暖橙蜡火色板（全整数 RGB）
const PAL = Object.freeze({
  // 胡桃木礼盒与分隔条
  walnutDeep: 0x26150d,
  walnutDark: 0x3e2416,
  walnutMid: 0x5c3723,
  walnutWarm: 0x7c4e32,
  // 红木印章与熔勺手柄
  rosewoodDark: 0x4f1512,
  rosewoodBright: 0x8a2820,
  // 抛光黄铜包角、印头、三足小炉与熔勺（metallic_forged）
  brassSpec: 0xfff0b0,
  brassBright: 0xf0c254,
  brassMid: 0xc28c28,
  brassDark: 0x7d5514,
  brassDeep: 0x4d320a,
  // 深藏蓝/酒红丝绒内衬与羊皮纸盖衬
  velvetDeep: 0x1a1e36,
  velvetMid: 0x293052,
  parchment: 0xe6dac2,
  // 绛红火漆蜡条与融蜡
  waxCrimsonBright: 0xc9262e,
  waxCrimsonMid: 0x94161e,
  waxCrimsonDark: 0x5c0c12,
  // 金粉火漆蜡条
  waxGoldBase: 0xb87c24,
  // 暖橙蜡火微光点（emissive_rune）
  flameCore: 0xfff3b0,
  flameOrange: 0xff8c24,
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
 * 构建贴地胡桃木绒布内衬礼盒箱体、黄铜包角、分隔条与敞开盒盖（y = 0..35，稳固着地 y = 0）。
 */
function buildWalnutGiftCaseAndLid(g) {
  const x0 = 6;
  const x1 = 58;
  const z0 = 14;
  const z1 = 40;

  // 1. 四角黄铜短足垫（y = 0..1，稳固着地 y = 0）
  for (const [fx, fz] of [[x0 + 2, z0 + 2], [x1 - 2, z0 + 2], [x0 + 2, z1 - 2], [x1 - 2, z1 - 2]]) {
    for (let ox = -2; ox <= 2; ox += 1) {
      for (let oz = -2; oz <= 2; oz += 1) {
        setV(g, fx + ox, 0, fz + oz, PAL.brassDeep, MAT_FORGED);
        setV(g, fx + ox, 1, fz + oz, PAL.brassMid, MAT_FORGED);
      }
    }
  }

  // 2. 胡桃木盒体（y = 1..11，外包黄铜转角与前搭扣）
  for (let y = 1; y <= 11; y += 1) {
    const flare = (y === 2 || y === 11) ? 1 : 0;
    for (let x = x0 - flare; x <= x1 + flare; x += 1) {
      for (let z = z0 - flare; z <= z1 + flare; z += 1) {
        const isCorner = (x <= x0 + 3 || x >= x1 - 3) && (z <= z0 + 3 || z >= z1 - 3);
        const onOuter = x <= x0 || x >= x1 || z <= z0 || z >= z1;
        const isBrassCorner = isCorner && onOuter && (y <= 4 || y >= 9);

        if (isBrassCorner) {
          setV(g, x, y, z, y === 11 || y === 4 ? PAL.brassBright : PAL.brassMid, MAT_FORGED);
        } else if (y === 11 && (x === x0 + 1 || x === x1 - 1 || z === z0 + 1 || z === z1 - 1)) {
          setV(g, x, y, z, PAL.brassBright, MAT_FORGED);
        } else {
          const grain = ((x * 3 + y * 4 + z * 2) & 7);
          const col = y === 1
            ? PAL.walnutDeep
            : (grain <= 1 ? PAL.walnutDark : (grain >= 6 ? PAL.walnutWarm : PAL.walnutMid));
          setV(g, x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // 3. 使用 g.clear() 精准挖空盒内陈列槽（x = 9..55, y = 6..11, z = 17..37）
  for (let y = 6; y <= 11; y += 1) {
    for (let x = x0 + 3; x <= x1 - 3; x += 1) {
      for (let z = z0 + 3; z <= z1 - 3; z += 1) {
        clearV(g, x, y, z);
      }
    }
  }

  // 4. 深藏蓝丝绒内衬底垫（y = 5..6）与中央胡桃木镶铜分隔条（x = 34..35，左侧放印章蜡条、右侧放熔蜡炉）
  for (let x = x0 + 3; x <= x1 - 3; x += 1) {
    for (let z = z0 + 3; z <= z1 - 3; z += 1) {
      setV(g, x, 5, z, PAL.velvetDeep, MAT_SOLID);
      setV(g, x, 6, z, ((x + z) & 1) ? PAL.velvetMid : PAL.velvetDeep, MAT_SOLID);
    }
  }
  for (let z = z0 + 3; z <= z1 - 3; z += 1) {
    for (let y = 6; y <= 10; y += 1) {
      setV(g, 34, y, z, y === 10 ? PAL.brassBright : PAL.walnutDark, y === 10 ? MAT_FORGED : MAT_SOLID);
      setV(g, 35, y, z, y === 10 ? PAL.brassMid : PAL.walnutMid, y === 10 ? MAT_FORGED : MAT_SOLID);
    }
  }
  // 左侧横隔条（z = 27，分隔后排印章与前排两根火漆蜡条）
  for (let x = x0 + 3; x <= 33; x += 1) {
    for (let y = 6; y <= 9; y += 1) {
      setV(g, x, y, 27, y === 9 ? PAL.brassMid : PAL.walnutDark, y === 9 ? MAT_FORGED : MAT_SOLID);
    }
  }

  // 5. 正面中央黄铜礼盒锁扣（z = z1 + 1, x = 29..35, y = 5..10）
  for (let x = 29; x <= 35; x += 1) {
    for (let y = 5; y <= 10; y += 1) {
      const isCenter = x === 32 && (y === 7 || y === 8);
      setV(g, x, y, z1 + 1, isCenter ? PAL.brassSpec : (y === 5 || y === 10 ? PAL.brassBright : PAL.brassMid), MAT_FORGED);
    }
  }

  // 6. 后缘双黄铜管状合页与敞开胡桃木礼盒盖（y = 11..35，向后微倾 ~15 度）
  for (const hx of [16, 44]) {
    for (let x = hx; x <= hx + 4; x += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          setV(g, x, 11 + dy, z0 + dz, dy === 1 ? PAL.brassSpec : PAL.brassMid, MAT_FORGED);
        }
      }
    }
  }
  const lidH = 24;
  for (let u = 0; u <= lidH; u += 1) {
    const py = 11 + u;
    const frontZ = z0 - u * 0.25;
    for (let x = x0; x <= x1; x += 1) {
      const isFrame = x <= x0 + 3 || x >= x1 - 3 || u <= 2 || u >= lidH - 2;
      const isCornerBrass = (x <= x0 + 4 || x >= x1 - 4) && (u <= 4 || u >= lidH - 4);
      for (let d = 0; d <= 3; d += 1) {
        const pz = frontZ - d;
        if (d === 0 && !isFrame) continue;
        if (d === 1 && !isFrame) {
          // 盖内侧羊皮纸/绒布边框 + 中央绛红火漆纹章浮雕印记
          const cxL = 32;
          const cuL = 12;
          const distSeal = Math.hypot(x - cxL, u - cuL);
          const isRibbon = Math.abs(x - cxL) <= 18 && (u === 5 || u === 19);
          if (distSeal <= 5.2) {
            const isCrest = (Math.abs(x - cxL) <= 1 && Math.abs(u - cuL) <= 2)
              || (Math.abs(u - cuL) <= 1 && Math.abs(x - cxL) <= 2);
            const isWaxRim = distSeal >= 3.8;
            if (isCrest) {
              setV(g, x, py, pz, PAL.brassSpec, MAT_FORGED);
            } else {
              setV(g, x, py, pz, isWaxRim ? PAL.waxCrimsonBright : PAL.waxCrimsonMid, MAT_SOLID);
            }
          } else if (isRibbon) {
            setV(g, x, py, pz, PAL.brassMid, MAT_FORGED);
          } else if (x === x0 + 4 || x === x1 - 4 || u === 3 || u === lidH - 3) {
            setV(g, x, py, pz, PAL.brassBright, MAT_FORGED);
          } else {
            setV(g, x, py, pz, PAL.parchment, MAT_SOLID);
          }
        } else if (isCornerBrass && (d === 0 || d === 3 || x === x0 || x === x1 || u === lidH)) {
          setV(g, x, py, pz, d === 0 ? PAL.brassSpec : PAL.brassBright, MAT_FORGED);
        } else {
          const grain = ((x * 2 + u * 5) & 7);
          setV(g, x, py, pz, grain <= 1 ? PAL.walnutWarm : (grain >= 6 ? PAL.walnutDark : PAL.walnutMid), MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 雕刻左槽内的红木柄黄铜徽记火漆印章（横卧于绒布托枕上）与前排绛红/金粉两根火漆蜡条。
 */
function buildStampAndWaxSticks(g) {
  // 1. 红木柄黄铜徽记火漆印章（后左格 x = 11..32, z = 22, y = 7..13，左端为黄铜纹章印头、右端为红木车削柄）
  const sz = 22;
  const sy = 10;
  // 绒布承托垫枕（稳固支撑印章不悬空）
  for (let x = 14; x <= 29; x += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      setV(g, x, 7, sz + dz, PAL.velvetMid, MAT_SOLID);
    }
  }
  for (let x = 11; x <= 31; x += 1) {
    let rad = 2.2;
    let isBrass = false;
    if (x <= 15) {
      // 厚重圆柱黄铜纹章印头（x = 11..15）
      rad = x <= 13 ? 3.5 : 2.6;
      isBrass = true;
    } else if (x <= 18) {
      // 黄铜雕花颈箍
      rad = x === 17 ? 2.4 : 1.7;
      isBrass = true;
    } else {
      // 车削葫芦形红木印柄（x = 19..31）
      const ht = (x - 19) / 12;
      rad = 1.6 + Math.sin(ht * Math.PI) * 1.45 + (ht > 0.75 ? (ht - 0.75) * 2.2 : 0);
      if (x === 31) rad = 1.6;
    }

    for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy += 1) {
      for (let dz = -Math.ceil(rad); dz <= Math.ceil(rad); dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rad) continue;
        if (sy + dy < 7) continue;

        if (x === 11) {
          // 印章底面阴刻徽记纹章（十字星冠浮雕）
          const isEmblem = Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || d > 2.6;
          setV(g, x, sy + dy, sz + dz, isEmblem ? PAL.brassSpec : PAL.brassDeep, MAT_FORGED);
        } else if (isBrass) {
          setV(g, x, sy + dy, sz + dz, dy > 1 ? PAL.brassSpec : (dy < -1 ? PAL.brassDark : PAL.brassBright), MAT_FORGED);
        } else if (x === 31 && d <= 1.2) {
          // 红木柄尾黄铜顶珠
          setV(g, x, sy + dy, sz + dz, PAL.brassSpec, MAT_FORGED);
        } else {
          setV(g, x, sy + dy, sz + dz, dy > 0 ? PAL.rosewoodBright : PAL.rosewoodDark, MAT_SOLID);
        }
      }
    }
  }

  // 2. 前排两根六棱火漆蜡条（x = 11..31, z = 31 与 z = 35, y = 7..9）
  // 第一根：绛红火漆蜡条（z = 31）
  for (let x = 11; x <= 31; x += 1) {
    const isBand = x === 18 || x === 19;
    const isWick = x === 31;
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (dy === 2 && Math.abs(dz) === 1) continue;
        if (isWick) {
          if (dy === 1 && dz === 0) setV(g, x, 7 + dy, 31 + dz, PAL.parchment, MAT_SOLID);
          continue;
        }
        if (isBand) {
          setV(g, x, 7 + dy, 31 + dz, dy === 2 ? PAL.brassSpec : PAL.brassBright, MAT_FORGED);
        } else {
          const col = dy === 2 ? PAL.waxCrimsonBright : (dy === 0 ? PAL.waxCrimsonDark : PAL.waxCrimsonMid);
          setV(g, x, 7 + dy, 31 + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 第二根：金粉火漆蜡条（z = 35，暗金腊体缀闪亮金粉颗粒）
  for (let x = 11; x <= 31; x += 1) {
    const isBand = x === 22 || x === 23;
    const isWick = x === 31;
    for (let dy = 0; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (dy === 2 && Math.abs(dz) === 1) continue;
        if (isWick) {
          if (dy === 1 && dz === 0) setV(g, x, 7 + dy, 35 + dz, PAL.parchment, MAT_SOLID);
          continue;
        }
        if (isBand) {
          setV(g, x, 7 + dy, 35 + dz, PAL.waxCrimsonBright, MAT_SOLID);
        } else {
          const isGoldFleck = ((x * 5 + dy * 3 + dz * 7) % 5) === 0;
          setV(g, x, 7 + dy, 35 + dz, isGoldFleck ? PAL.brassSpec : PAL.waxGoldBase, isGoldFleck ? MAT_FORGED : MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 雕刻右槽内的微型三足黄铜熔蜡小炉（炉内含暖橙蜡火微光点）与架于炉口的长柄铜熔勺。
 */
function buildFurnaceAndMeltingSpoon(g) {
  const fx = 46;
  const fz = 27;

  // 1. 微型三足黄铜熔蜡小炉底盘与三足弯腿（y = 7..17）
  // 小蜡烛托盘（y = 7..8，稳固贴坐绒布台面）
  for (let dx = -6; dx <= 6; dx += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 6.2) continue;
      const isRim = d > 5.0;
      setV(g, fx + dx, 7, fz + dz, isRim ? PAL.brassBright : PAL.brassDark, MAT_FORGED);
      if (isRim || d <= 2.4) {
        setV(g, fx + dx, 8, fz + dz, d <= 2.4 ? PAL.parchment : PAL.brassSpec, d <= 2.4 ? MAT_SOLID : MAT_FORGED);
      }
    }
  }

  // 炉底中央微型茶蜡与暖橙蜡火微光点（emissive_rune，y = 9..13）
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.hypot(dx, dz) <= 2.1) {
        setV(g, fx + dx, 9, fz + dz, PAL.parchment, MAT_SOLID);
      }
    }
  }
  setV(g, fx, 10, fz, PAL.flameOrange, MAT_EMISSIVE);
  setV(g, fx, 11, fz, PAL.flameCore, MAT_EMISSIVE);
  setV(g, fx + 1, 11, fz, PAL.flameOrange, MAT_EMISSIVE);
  setV(g, fx - 1, 11, fz, PAL.flameOrange, MAT_EMISSIVE);
  setV(g, fx, 11, fz + 1, PAL.flameOrange, MAT_EMISSIVE);
  setV(g, fx, 11, fz - 1, PAL.flameOrange, MAT_EMISSIVE);
  setV(g, fx, 12, fz, PAL.flameCore, MAT_EMISSIVE);
  setV(g, fx, 13, fz, PAL.flameOrange, MAT_EMISSIVE);

  // 三根优雅黄铜炉足（120 度均布，稳固连接底盘 y = 7 至炉环 y = 16）
  for (let k = 0; k < 3; k += 1) {
    const ang = (k * 2 * Math.PI) / 3 + Math.PI * 0.5;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let y = 7; y <= 16; y += 1) {
      const r = 5.4 + Math.sin(((y - 7) / 9) * Math.PI) * 0.8;
      const px = fx + cosA * r;
      const pz = fz + sinA * r;
      setV(g, px, y, pz, y % 3 === 0 ? PAL.brassSpec : PAL.brassBright, MAT_FORGED);
      setV(g, px - cosA * 0.8, y, pz - sinA * 0.8, PAL.brassMid, MAT_FORGED);
    }
  }

  // 镂空通风黄铜炉身顶环（y = 14..16，内部用 g.clear() 保持炉膛通透可见蜡火）
  for (let y = 14; y <= 16; y += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 6.0 && d >= 4.4) {
          // 中层 y = 14 留出四向拱形观火孔
          if (y === 14 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) continue;
          setV(g, fx + dx, y, fz + dz, y === 16 ? PAL.brassSpec : PAL.brassMid, MAT_FORGED);
        }
      }
    }
  }

  // 2. 长柄铜熔勺（勺斗稳稳架于三足小炉顶环 y = 16..18，勺柄向左搭靠在中央分隔条上方）
  // 圆形深凹黄铜勺斗（中心 fx, fz, y = 15..18）
  for (let dx = -4; dx <= 4; dx += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      const d = Math.hypot(dx, dz);
      if (d > 4.2) continue;
      if (d <= 3.0) {
        // 勺底与融化绛红火漆池
        setV(g, fx + dx, 15, fz + dz, PAL.brassDark, MAT_FORGED);
        setV(g, fx + dx, 16, fz + dz, d <= 1.2 ? PAL.flameOrange : PAL.waxCrimsonBright, d <= 1.2 ? MAT_EMISSIVE : MAT_SOLID);
        if (d <= 2.2) {
          setV(g, fx + dx, 17, fz + dz, d <= 0.8 ? PAL.brassSpec : PAL.waxCrimsonBright, d <= 0.8 ? MAT_FORGED : MAT_SOLID);
        }
      } else {
        // 勺斗外沿铜壁与前侧尖嘴导流口
        setV(g, fx + dx, 16, fz + dz, PAL.brassMid, MAT_FORGED);
        setV(g, fx + dx, 17, fz + dz, PAL.brassSpec, MAT_FORGED);
      }
    }
  }
  // 前侧尖嘴导流口（+Z）
  setV(g, fx, 17, fz + 5, PAL.brassSpec, MAT_FORGED);
  setV(g, fx, 16, fz + 4, PAL.brassBright, MAT_FORGED);

  // 细长锻铜勺颈与红木防烫手柄（自勺斗左缘 x = 42 向左斜降搭在中央隔条 x = 34 上方）
  for (let x = 28; x <= 42; x += 1) {
    const t = (x - 28) / 14; // 0 红木手柄尾 -> 1 接铜勺斗
    const py = Math.round(11 + t * 6);
    const isHandle = x <= 35;
    if (isHandle) {
      for (let oy = 0; oy <= 1; oy += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (oy === 1 && Math.abs(oz) === 1) continue;
          const isCap = x === 28 || x === 35;
          setV(g, x, py + oy, fz + oz, isCap ? PAL.brassBright : (oy === 1 ? PAL.rosewoodBright : PAL.rosewoodDark), isCap ? MAT_FORGED : MAT_SOLID);
        }
      }
    } else {
      setV(g, x, py, fz, PAL.brassSpec, MAT_FORGED);
      setV(g, x, py - 1, fz, PAL.brassMid, MAT_FORGED);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(64, 40, 46, VS));

  // 1. 贴地敞盖胡桃木绒布内衬礼盒（y = 0..35）
  buildWalnutGiftCaseAndLid(g);

  // 2. 红木柄黄铜徽记火漆印章与两根绛红/金粉火漆蜡条
  buildStampAndWaxSticks(g);

  // 3. 微型三足黄铜熔蜡小炉（暖橙蜡火微光）与长柄铜熔勺
  buildFurnaceAndMeltingSpoon(g);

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

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}

export const entryId = 'c8_art_sealing_wax_stamp_kit';
