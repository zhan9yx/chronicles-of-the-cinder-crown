/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/p5r_cloisonne_tea_set.js
 * Phase 5 丰收工艺手作器物微体素精雕：景泰蓝掐丝珐琅茶具组（c9_har_cloisonne_tea_set）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地铜边漆木八角托盘与镂空鎏金提耳（y=0 稳固着地，托盘底足空隙、提耳孔、壶嘴孔与品茗盏内腔经 g.clear() 精准挖空）、
 * 铜胎掐丝宝蓝/松石绿/朱红缠枝纹圆茶壶（鎏金 S 形壶嘴、高拱鎏金提梁、掐丝莲瓣盖与翠玉鎏金珠钮）、
 * 以及托盘右侧并置的两只掐丝珐琅品茗小盏（metallic_forged 鎏金铜胎掐丝 + translucent_crystal 玻璃质珐琅珠钮与盏底釉光），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_har_cloisonne_tea_set';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.4297, 0.2969, 0.2891]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'artisan_craft', 'harvest_craft', 'cloisonne', 'tea_set', 'tableware', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  subcategory: 'cloisonne_tea_set',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'glaze';
const MAT_TRAY = 'timber';
const MAT_PORC = 'plaster';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';

// 20 阶黑红漆木、鎏金铜胎掐丝、景泰蓝宝蓝、松石绿、朱红缠枝纹与釉白瓷胎色板（全整数 RGB）
const PAL = Object.freeze({
  // 漆木托盘
  lacqDeep: 0x1c0d0c,
  lacqDark: 0x331412,
  lacqOxblood: 0x5c1d18,
  lacqEdge: 0x7a2b22,
  // 鎏金铜边、壶嘴、提梁与掐丝金线（metallic_forged）
  goldSpec: 0xfff2b8,
  goldBright: 0xf2c652,
  goldMid: 0xc9932c,
  bronzeDark: 0x825918,
  copperWarm: 0xb86635,
  // 景泰蓝宝蓝釉
  blueDeep: 0x102766,
  blueRoyal: 0x1a47a8,
  blueBright: 0x2f6ed6,
  // 松石绿釉
  turqDeep: 0x116b68,
  turqMid: 0x1fa69a,
  turqBright: 0x59d9c8,
  // 朱红与缠枝莲瓣釉
  vermDeep: 0x9c1e16,
  vermBright: 0xdb3a26,
  lotusPink: 0xf28b79,
  // 品茗小盏白瓷内胎与玻璃质玉钮
  porcWhite: 0xf5f0e4,
  porcCream: 0xdcd3bf,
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
 * 构建贴地铜边漆木八角托盘与两侧镂空鎏金提耳（y = 0..8，稳固着地 y = 0）。
 */
function buildLacquerBronzeTray(g, cx, cz) {
  const halfX = 24;
  const halfZ = 18;

  // 1. 托盘主体（y = 0..6，底部 y = 0..1 留四角承足，盘面位于 y = 2..4，围边升至 y = 6）
  for (let y = 0; y <= 6; y++) {
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // 八角斜切托盘轮廓
        if (Math.abs(dx) + Math.abs(dz) > halfX + halfZ - 6) continue;
        const onOuterEdge = Math.abs(dx) >= halfX - 1 || Math.abs(dz) >= halfZ - 1
          || Math.abs(dx) + Math.abs(dz) >= halfX + halfZ - 7;
        const onInnerRim = Math.abs(dx) === halfX - 2 || Math.abs(dz) === halfZ - 2
          || Math.abs(dx) + Math.abs(dz) === halfX + halfZ - 8;

        if (y <= 1) {
          // 贴地四角漆木承足与底框（先铺满，后用 g.clear() 挖出底足间镂空）
          setV(g, cx + dx, y, cz + dz, onOuterEdge ? PAL.bronzeDark : PAL.lacqDeep, onOuterEdge ? MAT_FORGED : MAT_TRAY);
        } else if (y <= 4) {
          // 托盘实心漆木底板 + 边缘鎏金镶边
          if (onOuterEdge) {
            setV(g, cx + dx, y, cz + dz, (y === 4) ? PAL.goldBright : PAL.goldMid, MAT_FORGED);
          } else if (y === 4 && onInnerRim) {
            // 盘面回纹金线装饰框
            setV(g, cx + dx, y, cz + dz, PAL.goldMid, MAT_FORGED);
          } else {
            const col = (y === 4) ? (((dx + dz) & 3) === 0 ? PAL.lacqEdge : PAL.lacqOxblood) : PAL.lacqDark;
            setV(g, cx + dx, y, cz + dz, col, MAT_TRAY);
          }
        } else {
          // 托盘立沿（y = 5..6，外铜边内漆木，顶部滚鎏金边）
          if (!onOuterEdge) continue;
          const col = (y === 6) ? PAL.goldSpec : PAL.goldBright;
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 2. 挖空托盘底部承足之间的空隙（y = 0..1，使用 g.clear()，保留四隅稳固贴地承足）
  for (let y = 0; y <= 1; y++) {
    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        clearV(g, cx + dx, y, cz + dz);
      }
    }
    for (let dx = -12; dx <= 12; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dz) > 10) clearV(g, cx + dx, y, cz + dz);
      }
    }
    for (let dz = -7; dz <= 7; dz++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        if (Math.abs(dx) > 16) clearV(g, cx + dx, y, cz + dz);
      }
    }
  }

  // 3. 托盘左右两侧鎏金镂空提耳（x = cx ± 25..27, y = 4..8）
  for (const s of [-1, 1]) {
    const hx = cx + s * 25;
    for (let y = 4; y <= 8; y++) {
      for (let dz = -6; dz <= 6; dz++) {
        for (let ox = 0; ox <= 2; ox++) {
          const isPost = Math.abs(dz) >= 5;
          const isTopBar = y >= 7;
          const isBase = y === 4 && ox === 0;
          if (!isPost && !isTopBar && !isBase) continue;
          const col = (y === 8 || ox === 2) ? PAL.goldSpec : PAL.goldMid;
          setV(g, hx + s * ox, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
    // 提耳握孔用 g.clear() 精准透空
    for (let y = 5; y <= 6; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        clearV(g, hx + s, y, cz + dz);
        clearV(g, hx + s * 2, y, cz + dz);
      }
    }
  }
}

/**
 * 构建景泰蓝掐丝缠枝纹圆茶壶、鎏金 S 形壶嘴、高拱鎏金提梁与珠钮盖（center = (cx - 6, cz - 1), y = 5..37）。
 */
function buildCloisonneTeapot(g, px, pz) {
  // 1. 鎏金圈足（y = 5..6）
  for (let y = 5; y <= 6; y++) {
    const r = y === 5 ? 7.2 : 6.6;
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const col = (d > r - 1.4) ? PAL.goldBright : PAL.bronzeDark;
          setV(g, px + dx, y, pz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 2. 圆润饱满的铜胎掐丝珐琅壶身（y = 7..22，赤道半径 10.4）
  for (let y = 7; y <= 22; y++) {
    const ny = (y - 14.5) / 8.0; // -0.94 .. +0.94
    const r = Math.max(4.8, 10.4 * Math.sqrt(Math.max(0.18, 1 - ny * ny * 0.78)));
    const rInt = Math.ceil(r) + 1;

    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        // 内部适当留实以保证高稳固度，表面绘制精细掐丝缠枝莲纹
        const ang = Math.atan2(dz, dx);
        const isCollarBand = y === 7 || y === 8 || y === 21 || y === 22;
        const isGoldRing = (y === 8 || y === 21) && d > r - 1.2;

        if (isGoldRing) {
          setV(g, px + dx, y, pz + dz, PAL.goldSpec, MAT_FORGED);
        } else if (isCollarBand) {
          // 壶肩/壶底仰覆莲瓣纹（松石绿与宝蓝交替 + 金丝分隔）
          const petal = Math.sin(ang * 8);
          if (Math.abs(petal) < 0.16) {
            setV(g, px + dx, y, pz + dz, PAL.goldBright, MAT_FORGED);
          } else {
            const col = petal > 0 ? PAL.turqMid : PAL.blueDeep;
            setV(g, px + dx, y, pz + dz, col, MAT_SOLID);
          }
        } else {
          // 壶腹缠枝莲纹：宝蓝地 + 鎏金掐丝卷草线 + 四朵朱红/松石绿莲花团纹
          const vineWave = Math.sin(ang * 4 + ny * 3.2);
          const lotusCenter = Math.cos(ang * 4);
          const distToFlower = Math.hypot((lotusCenter - 1.0) * 1.6, ny * 1.4);
          const isFiligree = Math.abs(vineWave) < 0.14 || (distToFlower > 0.42 && distToFlower < 0.56);

          if (isFiligree && d > r - 1.3) {
            setV(g, px + dx, y, pz + dz, PAL.goldBright, MAT_FORGED);
          } else if (distToFlower <= 0.42) {
            // 朱红与粉莲花芯团纹
            const col = distToFlower < 0.18 ? PAL.lotusPink : (distToFlower < 0.32 ? PAL.vermBright : PAL.vermDeep);
            setV(g, px + dx, y, pz + dz, col, MAT_SOLID);
          } else if (vineWave > 0.55) {
            // 松石绿缠枝卷叶
            const col = vineWave > 0.8 ? PAL.turqBright : PAL.turqMid;
            setV(g, px + dx, y, pz + dz, col, MAT_SOLID);
          } else {
            // 景泰蓝宝蓝釉底（按高度微调明暗层次）
            const col = ny > 0.25 ? PAL.blueBright : (ny < -0.35 ? PAL.blueDeep : PAL.blueRoyal);
            setV(g, px + dx, y, pz + dz, col, MAT_SOLID);
          }
        }
      }
    }
  }

  // 3. 掐丝莲瓣穹顶壶盖与翠玉鎏金珠钮（y = 22..30）
  for (let y = 22; y <= 27; y++) {
    const t = (y - 22) / 5;
    const r = Math.max(1.8, 6.2 * Math.cos(t * Math.PI * 0.44));
    const rInt = Math.ceil(r) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const ang = Math.atan2(dz, dx);
        if (y === 22 && d > r - 1.3) {
          setV(g, px + dx, y, pz + dz, PAL.goldSpec, MAT_FORGED);
        } else if (Math.abs(Math.sin(ang * 6)) < 0.16 && d > r - 1.2) {
          setV(g, px + dx, y, pz + dz, PAL.goldBright, MAT_FORGED);
        } else {
          const sec = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 6) % 3;
          const col = sec === 0 ? PAL.blueRoyal : (sec === 1 ? PAL.turqMid : PAL.vermBright);
          setV(g, px + dx, y, pz + dz, col, MAT_SOLID);
        }
      }
    }
  }
  // 珠钮金托与玻璃质松石玉珠钮（y = 27..30）
  for (let dx = -2; dx <= 2; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx, dz) <= 2.0) {
        setV(g, px + dx, 27, pz + dz, PAL.goldSpec, MAT_FORGED);
      }
    }
  }
  for (let y = 28; y <= 30; y++) {
    const r = y === 29 ? 1.8 : 1.2;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) <= r) {
          setV(g, px + dx, y, pz + dz, y === 30 ? PAL.turqBright : PAL.turqMid, MAT_CRYSTAL);
        }
      }
    }
  }

  // 4. 鎏金 S 形优雅壶嘴（自壶腹左侧 -X 伸出并上扬，y = 12..24）
  const spoutSteps = 60;
  for (let i = 0; i <= spoutSteps; i++) {
    const t = i / spoutSteps;
    const omt = 1 - t;
    const p0 = { x: -8.5,  y: 13.0 };
    const p1 = { x: -14.5, y: 14.0 };
    const p2 = { x: -15.0, y: 20.5 };
    const p3 = { x: -18.0, y: 23.8 };

    const sx = px + omt * omt * omt * p0.x + 3 * omt * omt * t * p1.x + 3 * omt * t * t * p2.x + t * t * t * p3.x;
    const sy = omt * omt * omt * p0.y + 3 * omt * omt * t * p1.y + 3 * omt * t * t * p2.y + t * t * t * p3.y;
    const r = Math.max(1.3, 2.9 * (1 - t * 0.52));

    const rInt = Math.ceil(r);
    for (let oy = -rInt; oy <= rInt; oy++) {
      for (let oz = -rInt; oz <= rInt; oz++) {
        const d = Math.hypot(oy, oz);
        if (d > r) continue;
        const col = (oy > 0 || t > 0.85) ? PAL.goldSpec : (t < 0.25 ? PAL.copperWarm : PAL.goldBright);
        setV(g, sx, sy + oy, pz + oz, col, MAT_FORGED);
      }
    }
  }
  // 壶嘴出水口微孔镂空（用 g.clear()）
  clearV(g, px - 18, 24, pz);

  // 5. 高拱鎏金提梁与双耳肩环（沿 Z 方向跨越壶顶，y = 20..36）
  for (const s of [-1, 1]) {
    // 肩部鎏金耳扣（x = px, z = pz + s * 8, y = 19..23）
    for (let y = 19; y <= 23; y++) {
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          setV(g, px + ox, y, pz + s * 8 + oz, (y >= 22) ? PAL.goldSpec : PAL.goldMid, MAT_FORGED);
        }
      }
    }
  }
  const archSteps = 90;
  for (let i = 0; i <= archSteps; i++) {
    const t = i / archSteps; // 0 (-Z耳) -> 1 (+Z耳)
    const ang = Math.PI * t;
    const az = pz - Math.cos(ang) * 8.4;
    const ay = 22.5 + Math.sin(ang) * 13.5;
    const isGrip = t > 0.34 && t < 0.66;
    const rx = isGrip ? 1.5 : 1.1;
    const ry = isGrip ? 1.5 : 1.1;
    for (let ox = -Math.ceil(rx); ox <= Math.ceil(rx); ox++) {
      for (let oy = -Math.ceil(ry); oy <= Math.ceil(ry); oy++) {
        if (Math.hypot(ox / rx, oy / ry) > 1.0) continue;
        const col = isGrip
          ? ((Math.round(i / 4) & 1) ? PAL.copperWarm : PAL.goldBright)
          : ((oy > 0) ? PAL.goldSpec : PAL.goldMid);
        setV(g, px + ox, ay + oy, az, col, MAT_FORGED);
      }
    }
  }
}

/**
 * 构建单只掐丝珐琅品茗小盏（含鎏金圈足、珐琅外壁与 g.clear() 挖空的白瓷内腔，y = 5..13）。
 */
function buildCloisonneTeaCup(g, ux, uz, accentPrimary, accentSecondary) {
  // 圈足（y = 5..6）
  for (let y = 5; y <= 6; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dz) <= 3.1) {
          setV(g, ux + dx, y, uz + dz, PAL.goldMid, MAT_FORGED);
        }
      }
    }
  }

  // 敞口杯身（y = 7..13，外径 4.2 -> 5.5，内部白瓷内壁并挖空中心）
  for (let y = 7; y <= 13; y++) {
    const t = (y - 7) / 6;
    const rOut = 4.0 + t * 1.6;
    const rIn = rOut - 1.35;
    const rInt = Math.ceil(rOut) + 1;
    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dz = -rInt; dz <= rInt; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rOut) continue;

        if (y >= 8 && d < rIn - 0.6) {
          // 挖空品茗盏内腔（使用 g.clear()）
          clearV(g, ux + dx, y, uz + dz);
        } else if (y === 7 && d < rIn) {
          // 盏底釉面白瓷（中心嵌一点温润玉釉装饰）
          const isDot = d <= 1.2;
          setV(g, ux + dx, y, uz + dz, isDot ? PAL.turqBright : PAL.porcCream, isDot ? MAT_CRYSTAL : MAT_PORC);
        } else if (d < rIn) {
          // 白瓷内壁
          setV(g, ux + dx, y, uz + dz, y >= 12 ? PAL.porcWhite : PAL.porcCream, MAT_PORC);
        } else if (y === 13) {
          // 鎏金盏口沿
          setV(g, ux + dx, y, uz + dz, PAL.goldSpec, MAT_FORGED);
        } else {
          // 掐丝珐琅外壁（金丝菱格 + 宝蓝/松石绿/朱红纹饰）
          const ang = Math.atan2(dz, dx);
          const isWire = Math.abs(Math.sin(ang * 4)) < 0.2 || y === 7;
          if (isWire) {
            setV(g, ux + dx, y, uz + dz, PAL.goldBright, MAT_FORGED);
          } else {
            const isBand = (y === 10 || y === 11) && Math.cos(ang * 4) > 0.3;
            setV(g, ux + dx, y, uz + dz, isBand ? accentSecondary : accentPrimary, MAT_SOLID);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(60, 42, 44, VS);
  g.materialKeys = [MAT_SOLID];
  g._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const cx = 30;
  const cz = 22;

  // 1. 贴地铜边漆木八角托盘与两侧镂空鎏金提耳（y = 0..8）
  buildLacquerBronzeTray(g, cx, cz);

  // 2. 景泰蓝掐丝缠枝纹圆茶壶、鎏金 S 形壶嘴、高拱鎏金提梁与珠钮盖（y = 5..36）
  buildCloisonneTeapot(g, cx - 5, cz - 1);

  // 3. 两只掐丝珐琅品茗小盏（分置托盘右侧前后，y = 5..13）
  buildCloisonneTeaCup(g, cx + 13, cz + 7, PAL.blueRoyal, PAL.vermBright);
  buildCloisonneTeaCup(g, cx + 14, cz - 7, PAL.turqDeep, PAL.lotusPink);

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
