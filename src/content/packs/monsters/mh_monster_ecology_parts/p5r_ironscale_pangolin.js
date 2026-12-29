/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_ironscale_pangolin.js
 * Phase 5 魔物生态素材微体素精雕：铁鳞穿山甲叠层玄铁鳞甲片素材（c6_mhe_part_ironscale_pangolin）
 * 纯硬质微体素精雕（VS = 1/128m，宽约 0.37m，高约 0.40m），无水体/布料/植被。
 * 结构包含：贴地厚鞣革标本捆卷与双道铜铆皮带（forged_metal）、
 * 呈弧形卷曲叠瓦状错落排布的 4 层厚重菱形玄铁鳞甲（每片均具立起中脊棱线、斜向掘岩磨痕与打磨亮钢刃缘），
 * 以及双侧锻铜束夹与铭牌扣，整体实心 6-连通稳固贴地 y=0。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c6_mhe_part_ironscale_pangolin';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.3672, 0.3984, 0.2656]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'ironscale_pangolin', 'iron_scale', 'heavy_plate', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'ironscale_pangolin_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'fur';
const MAT_FORGED = 'scale';
const MAT_BRASS = 'brass';

// 18 阶玄铁鳞甲、打磨钢缘、矿锈包浆、锻铜铆带与鞣革标本卷色板（全整数 RGB）
const PAL = Object.freeze({
  // 玄铁鳞片与打磨金属刃缘（forged_metal）
  steelEdge: 0xf0f4fa,
  steelBevel: 0xd2dbe6,
  steelRidge: 0x9aa3b5,
  ironLight: 0x6f7787,
  ironMid: 0x4e5461,
  ironDark: 0x353942,
  ironDeep: 0x22252b,
  ironShadow: 0x15171c,
  // 掘岩矿锈与甲根真皮层
  orePatina: 0x6b4735,
  basaltBed: 0x3b3836,
  // 锻铜铆钉、皮带扣与侧束夹（forged_metal）
  copperBright: 0xe89c60,
  copperMid: 0xb86832,
  copperDeep: 0x753c18,
  // 鞣革标本卷与生皮缝线
  leatherDark: 0x2e190c,
  leatherMid: 0x4d2d18,
  leatherWarm: 0x6e4324,
  leatherLight: 0x8c5a34,
  cordTan: 0xc9aa82,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * 构建底部贴地的鞣革标本卷、双道铜铆捆扎带与甲根承托垫（y = 0..14）。
 */
function buildRivetedLeatherBundle(g, cx, cz) {
  // 1. 圆柱弧枕形鞣革标本卷主体（沿 X 轴略宽，底面 y = 0 平稳着地，y = 0..11）
  for (let y = 0; y <= 11; y += 1) {
    const dyNorm = (y - 5.2) / 5.8;
    const rz = Math.max(4.5, 16.5 * Math.sqrt(Math.max(0.18, 1 - dyNorm * dyNorm * 0.65)));
    const rx = y <= 1 ? 21.5 : (y >= 9 ? 19.5 : 22.5);
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        // 柔和圆角枕垫轮廓
        if (Math.pow(Math.abs(dx), 2.4) + Math.pow(Math.abs(dz), 2.4) > 1.02) continue;

        const onStrap1 = Math.abs(x - (cx - 10)) <= 2;
        const onStrap2 = Math.abs(x - (cx + 10)) <= 2;
        const onOuterSkin = Math.abs(dz) > 0.84 || y <= 1 || y >= 10;

        if ((onStrap1 || onStrap2) && onOuterSkin) {
          // 紧束标本卷的深棕厚皮带与外侧闪亮铜铆钉
          const isStrapEdge = Math.abs(Math.abs(x - cx) - 10) === 2;
          const isRivet = !isStrapEdge && (y === 4 || y === 8) && Math.abs(dz) > 0.88;
          if (isRivet) {
            setV(g, x, y, z, PAL.copperBright, MAT_BRASS);
          } else {
            setV(g, x, y, z, isStrapEdge ? PAL.leatherDark : PAL.leatherMid, MAT_SOLID);
          }
        } else if (Math.abs(dx) > 0.88 && y >= 2 && y <= 9) {
          // 标本卷左右端面同心卷革纹
          const ring = Math.round(Math.hypot((y - 5.5) * 1.1, (z - cz) * 0.45)) % 3;
          setV(g, x, y, z, ring === 0 ? PAL.leatherDark : (ring === 1 ? PAL.leatherWarm : PAL.cordTan), MAT_SOLID);
        } else {
          const grain = ((x * 5 + z * 7 + y * 3) & 7);
          const col = y === 0
            ? PAL.leatherDark
            : (grain <= 1 ? PAL.leatherMid : (grain >= 6 ? PAL.leatherLight : PAL.leatherWarm));
          setV(g, x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // 2. 双道捆扎皮带正前方的锻铜方扣与行会铜标牌（z = cz + 16..18, y = 3..8）
  for (const sx of [-10, 10]) {
    const bx = cx + sx;
    for (let y = 3; y <= 8; y += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const onFrame = Math.abs(dx) === 2 || y === 3 || y === 8;
        const isPin = dx === 0 && y >= 4 && y <= 7;
        if (onFrame) {
          setV(g, bx + dx, y, cz + 17, y === 8 ? PAL.copperBright : PAL.copperMid, 'brass');
        } else if (isPin) {
          setV(g, bx + dx, y, cz + 17, PAL.copperBright, 'brass');
        }
      }
    }
  }
  // 左右侧锻铜束夹（x = cx ± 23, y = 3..9）
  for (const s of [-1, 1]) {
    for (let y = 3; y <= 9; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        if (Math.abs(dz) === 4 && (y === 3 || y === 9)) continue;
        setV(g, cx + s * 23, y, cz + dz, y === 6 ? PAL.copperBright : PAL.copperDeep, 'brass');
      }
    }
  }

  // 3. 鞣革卷上方弧形深灰甲根真皮承托床（y = 8..16），稳固承接四层玄铁鳞甲根部
  for (let y = 8; y <= 16; y += 1) {
    const t = (y - 8) / 8;
    const rx = 18.5 - t * 3.5;
    const rz = 13.5 - t * 2.5;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      for (let z = Math.floor(cz - rz); z <= Math.ceil(cz + rz); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz > 1.0) continue;
        setV(g, x, y, z, ((x + z) & 1) === 0 ? PAL.basaltBed : PAL.ironDeep, ((x + z) & 1) === 0 ? 'stone' : 'scale');
      }
    }
  }
}

/**
 * 雕刻单片厚重弧形卷曲菱形玄铁鳞片（含立起中脊棱线、打磨亮钢边缘与斜向刮痕）。
 */
function sculptDiamondIronScale(g, cfg) {
  const {
    baseX, baseY, baseZ,
    height,
    maxHalfW,
    curlZ,     // 随高度向前/向后弧卷的 Z 偏移
    leanX,     // 向左/向右展扇的 X 倾斜
    thickness, // 中脊厚度
  } = cfg;

  const ySteps = Math.ceil(height * 1.5);
  for (let i = 0; i <= ySteps; i += 1) {
    const t = i / ySteps; // 0 = 鳞根，1 = 菱形鳞尖
    const y = baseY + t * height;
    // 菱形/铲形穿山甲鳞片轮廓：t = 0.28 处最宽，向尖端平滑锐收
    let wFactor;
    if (t < 0.28) {
      wFactor = 0.68 + (t / 0.28) * 0.32;
    } else {
      const u = (t - 0.28) / 0.72;
      wFactor = Math.pow(1 - u, 1.25);
    }
    const hw = maxHalfW * wFactor;
    if (hw < 0.45) continue;

    // 弧形卷曲轨迹：鳞片随高度自然向前上方拱卷（呈穿山甲卷甲弧度）
    const curX = baseX + leanX * Math.pow(t, 1.15);
    const curZ = baseZ + curlZ * Math.sin(t * Math.PI * 0.65);

    const wInt = Math.ceil(hw);
    for (let dx = -wInt; dx <= wInt; dx += 1) {
      const adx = Math.abs(dx);
      if (adx > hw + 0.2) continue;
      const fracX = hw > 0 ? adx / hw : 0;

      // 屋脊形横截面：中央立起锋利中脊棱线（dz 最厚），两侧斜坡削薄至打磨利缘
      const localThick = Math.max(0.8, thickness * (1 - 0.68 * fracX) * (1 - 0.35 * t));
      // 鳞片横向微拱弧度
      const archZ = -fracX * fracX * 1.6;

      for (let dz = -Math.ceil(localThick); dz <= Math.ceil(localThick); dz += 1) {
        if (Math.abs(dz) > localThick) continue;
        const px = curX + dx;
        const pz = curZ + archZ + dz;

        const isOuterFace = dz >= Math.floor(localThick) - 0.1;
        const isEdge = fracX >= 0.84 || t >= 0.91;
        const isBevel = fracX >= 0.66 || t >= 0.80;
        const isKeel = adx <= 1.1 && isOuterFace;
        // 掘岩斜向刮痕与锻打纹理
        const scratch = isOuterFace && (((Math.round(px * 0.8 + y * 1.2) % 9) === 0) && fracX > 0.22 && fracX < 0.62);
        const patina = isOuterFace && t < 0.22 && (((Math.round(px) + Math.round(y)) % 5) === 0);

        let col = PAL.ironMid;
        let mat = MAT_FORGED;
        if (isEdge) {
          col = PAL.steelEdge;
        } else if (isBevel && isOuterFace) {
          col = PAL.steelBevel;
        } else if (isKeel) {
          col = t > 0.55 ? PAL.steelBevel : PAL.steelRidge;
        } else if (scratch) {
          col = PAL.steelRidge;
        } else if (patina) {
          col = PAL.orePatina;
          mat = 'soil';
        } else if (!isOuterFace) {
          col = dz < 0 ? PAL.ironShadow : PAL.ironDeep;
        } else {
          // 玄铁主颊面锻打层次
          col = (t < 0.4) ? PAL.ironDark : (fracX < 0.35 ? PAL.ironLight : PAL.ironMid);
        }

        setV(g, px, y, pz, col, mat);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(62, 58, 54, VS);
  g.materialKeys = ['fur'];
  g._matIndexByKey = new Map([['fur', 1]]);
  _w7CraftPaint(g, 'fur');
  const cx = 31;
  const cz = 27;

  // 1. 贴地鞣革标本捆卷、双道铜铆捆扎带与甲根承托垫（y = 0..16）
  buildRivetedLeatherBundle(g, cx, cz);

  // 2. 四层弧形卷曲叠瓦状菱形玄铁鳞甲（由后至前逐层错缝叠压）
  const tiers = [
    // 第 1 层（后排最高主鳞冠，3 片大型弧卷玄铁鳞，拱起至 y = 53）
    { baseX: cx - 12, baseY: 11, baseZ: cz - 10, height: 32, maxHalfW: 8.2, curlZ: 6.5, leanX: -5.5, thickness: 2.3 },
    { baseX: cx + 12, baseY: 11, baseZ: cz - 10, height: 32, maxHalfW: 8.2, curlZ: 6.5, leanX: 5.5, thickness: 2.3 },
    { baseX: cx,      baseY: 12, baseZ: cz - 8,  height: 41, maxHalfW: 10.5, curlZ: 8.5, leanX: 0, thickness: 2.7 },

    // 第 2 层（中上叠瓦错缝层，2 片宽厚玄铁鳞，拱起至 y = 43）
    { baseX: cx - 8,  baseY: 10, baseZ: cz - 2,  height: 33, maxHalfW: 9.2, curlZ: 7.2, leanX: -3.5, thickness: 2.5 },
    { baseX: cx + 8,  baseY: 10, baseZ: cz - 2,  height: 33, maxHalfW: 9.2, curlZ: 7.2, leanX: 3.5, thickness: 2.5 },

    // 第 3 层（中下叠瓦扇展层，3 片紧密交叠玄铁鳞，拱起至 y = 33）
    { baseX: cx - 13, baseY: 9,  baseZ: cz + 3,  height: 22, maxHalfW: 7.0, curlZ: 5.5, leanX: -4.2, thickness: 2.1 },
    { baseX: cx + 13, baseY: 9,  baseZ: cz + 3,  height: 22, maxHalfW: 7.0, curlZ: 5.5, leanX: 4.2, thickness: 2.1 },
    { baseX: cx,      baseY: 9,  baseZ: cz + 5,  height: 25, maxHalfW: 8.6, curlZ: 6.0, leanX: 0, thickness: 2.4 },

    // 第 4 层（前缘护裙短鳞层，2 片厚重铲形护鳞，压于前皮带上方 y = 8..23）
    { baseX: cx - 7,  baseY: 8,  baseZ: cz + 10, height: 15, maxHalfW: 6.8, curlZ: 4.0, leanX: -2.0, thickness: 2.0 },
    { baseX: cx + 7,  baseY: 8,  baseZ: cz + 10, height: 15, maxHalfW: 6.8, curlZ: 4.0, leanX: 2.0, thickness: 2.0 },
  ];

  for (const sc of tiers) {
    sculptDiamondIronScale(g, sc);
  }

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

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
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

export const entryId = 'c6_mhe_part_ironscale_pangolin';
