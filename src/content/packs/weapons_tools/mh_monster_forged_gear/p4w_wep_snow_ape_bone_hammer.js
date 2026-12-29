/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_snow_ape_bone_hammer.js
 * Phase 4 Part B 便携武器精雕：雪猿骨锤（c6_mhg_wep_snow_ape_bone_hammer）
 * 1.75m 人类双手战锤比例（全长约 1.425m，锤头宽约 0.56m，厚约 0.24m，VS = 1/80m），无底座/陈列台。
 * 结构包含：冻骨配重锤尾与锻铁套箍、深褐兽皮缠柄与三段白毛雪猿毛箍及冰蓝兽筋绑扎、
 * 中央寒铁抱箍与顶冠冰晶尖刺（translucent_crystal）、右侧粗壮冻原股骨四叶关节重锤面（附冰霜裂纹符文 emissive_rune）、
 * 左侧铁箍骨砧与双根前弯冰晶破甲犬齿刺。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c6_mhg_wep_snow_ape_bone_hammer';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.5625, 1.425, 0.2125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'warhammer', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'warhammer',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'plaster';
const MAT_FUR = 'fur';
const MAT_SINEW = 'fabric';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'ice';
const MAT_RUNE = 'emissive_rune';

// 22 阶冻骨、雪白猿鬃、冰蓝兽筋、寒铁抱箍、冰晶尖齿与深褐兽皮色板（全整数 RGB）
const PAL = Object.freeze({
  // 冻原巨骨色阶
  boneCrevice: 0x82786a,
  boneShadow: 0xb0a694,
  boneMid: 0xcfc6b4,
  boneWarm: 0xe6dfd0,
  boneIvory: 0xf5f1e6,
  // 白毛雪猿毛领与护箍
  furShadow: 0xaab6c4,
  furSilver: 0xcfd9e3,
  furWhite: 0xebf1f7,
  // 冰蓝兽筋绑扎
  sinewDeep: 0x26658c,
  sinewMid: 0x4592c2,
  sinewBright: 0x7bc2eb,
  // 寒铁抱箍与铆钉
  steelShadow: 0x29323d,
  steelDark: 0x425061,
  steelMid: 0x677a8f,
  steelBright: 0x9db0c4,
  brassRivet: 0xc79a48,
  // 半透冰晶尖齿与顶棘
  iceDeep: 0x2482ad,
  iceMid: 0x52bce6,
  iceBright: 0xa8ecff,
  // 冰霜裂纹符文
  runeIce: 0x66e8ff,
  // 握柄深褐兽皮
  hideDark: 0x2e211a,
  hideMid: 0x4f392c,
  hideWarm: 0x705340,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function fillEllipsoid(g, ox, oy, oz, rx, ry, rz, colorFn, mat = MAT_SOLID) {
  const ix0 = Math.floor(ox - rx);
  const ix1 = Math.ceil(ox + rx);
  const iy0 = Math.floor(oy - ry);
  const iy1 = Math.ceil(oy + ry);
  const iz0 = Math.floor(oz - rz);
  const iz1 = Math.ceil(oz + rz);
  for (let x = ix0; x <= ix1; x += 1) {
    for (let y = iy0; y <= iy1; y += 1) {
      for (let z = iz0; z <= iz1; z += 1) {
        const nx = (x - ox) / Math.max(0.5, rx);
        const ny = (y - oy) / Math.max(0.5, ry);
        const nz = (z - oz) / Math.max(0.5, rz);
        const d2 = nx * nx + ny * ny + nz * nz;
        if (d2 <= 1.02) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z, d2) : colorFn;
          setSafe(g, x, y, z, col, mat);
        }
      }
    }
  }
}

function fillTube(g, points, radiusFn, colorFn, matFn = MAT_SOLID) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2.6));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const r = typeof radiusFn === 'function' ? radiusFn(i, t) : radiusFn;
      const ri = Math.ceil(r);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          for (let dz = -ri; dz <= ri; dz += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
              const vx = Math.round(px + dx);
              const vy = Math.round(py + dy);
              const vz = Math.round(pz + dz);
              const col = typeof colorFn === 'function' ? colorFn(vx, vy, vz, i, t) : colorFn;
              const mat = typeof matFn === 'function' ? matFn(vx, vy, vz, i, t) : matFn;
              setSafe(g, vx, vy, vz, col, mat);
            }
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=58 (0.725m), Y=118 (1.475m), Z=30 (0.375m)
  const g = _w7CraftPaint(grid(58, 118, 30, VS));
  g.materialKeys = [MAT_SOLID];
  g._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const cx = 29;
  const cz = 15;
  const headY = 94;

  // ---------------------------------------------------------------------------
  // 1. 锤柄尾端冻骨配重球与寒铁套箍（y = 0..10，底部平稳落地 y = 0）
  // ---------------------------------------------------------------------------
  fillEllipsoid(
    g,
    cx,
    3.5,
    cz,
    3.5,
    3.6,
    3.5,
    (x, y, z) => (y <= 1 ? PAL.boneWarm : ((x + y + z) & 3) === 0 ? PAL.boneShadow : PAL.boneIvory),
    MAT_SOLID
  );
  // 寒铁尾箍与黄铜铆钉（y = 7..10）
  for (let y = 7; y <= 10; y += 1) {
    const r = y === 8 || y === 9 ? 3.2 : 2.7;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        if (dx * dx + dz * dz <= r * r + 0.1) {
          const isRivet = y === 8 && ((Math.abs(dx) === 3 && dz === 0) || (dx === 0 && Math.abs(dz) === 3));
          const col = isRivet ? PAL.brassRivet : y === 9 ? PAL.steelBright : PAL.steelDark;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 深褐兽皮缠柄 + 冰蓝兽筋螺旋绑扎 + 三段雪猿白毛箍（y = 11..84）
  // ---------------------------------------------------------------------------
  for (let y = 11; y <= 84; y += 1) {
    const inFurCuff = (y >= 15 && y <= 21) || (y >= 48 && y <= 53) || (y >= 76 && y <= 83);
    const rBase = inFurCuff ? 3.4 : 2.35 + (y / 84) * 0.35;
    const ri = Math.ceil(rBase) + 1;
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        // 毛箍边缘略带蓬松不规则绒感
        const furJitter = inFurCuff ? (((dx * 3 + y * 5 + dz * 7) & 3) * 0.22) : 0;
        if (d > rBase + furJitter) continue;
        if (inFurCuff) {
          const fCol =
            d > rBase - 0.6
              ? (((dx + y + dz) & 1) === 0 ? PAL.furWhite : PAL.furSilver)
              : PAL.furShadow;
          setSafe(g, cx + dx, y, cz + dz, fCol, MAT_FUR);
        } else {
          // 冰蓝兽筋螺旋缠绕深褐防滑兽皮
          const spiral = ((y + Math.round(Math.atan2(dz, dx) * 2.2)) % 6 + 6) % 6;
          if (spiral === 0 || spiral === 1) {
            setSafe(g, cx + dx, y, cz + dz, spiral === 0 ? PAL.sinewBright : PAL.sinewMid, MAT_SINEW);
          } else {
            const hCol = spiral === 3 ? PAL.hideWarm : ((dx + y) & 1) === 0 ? PAL.hideMid : PAL.hideDark;
            setSafe(g, cx + dx, y, cz + dz, hCol, MAT_FUR);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 中央寒铁抱箍、雪白猿鬃护领与顶冠冰晶尖棘（y = 82..113）
  // ---------------------------------------------------------------------------
  // 下白毛护领（y = 82..86）
  fillEllipsoid(
    g,
    cx,
    84,
    cz,
    7.8,
    3.2,
    7.8,
    (x, y, z) => (((x + y + z) & 2) === 0 ? PAL.furWhite : ((x + z) & 1) === 0 ? PAL.furSilver : PAL.furShadow),
    MAT_FUR
  );

  // 中央寒铁重抱箍（x = cx-6..cx+6, y = 85..103, z = cz-6..cz+6）
  for (let x = cx - 6; x <= cx + 6; x += 1) {
    for (let y = 85; y <= 103; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const ax = Math.abs(x - cx);
        const ay = Math.abs(y - headY);
        const az = Math.abs(z - cz);
        if (ax === 6 && az === 6) continue; // 倒角八边形抱箍
        const isEdge = ax >= 5 || ay >= 8 || az >= 5;
        const isRivet = (ax === 5 || az === 5) && (ay === 6 || ay === 0) && ((ax + az) % 2 === 1);
        const col = isRivet
          ? PAL.brassRivet
          : isEdge
          ? PAL.steelMid
          : ((x + y) & 3) === 0
          ? PAL.steelShadow
          : PAL.steelDark;
        setSafe(g, x, y, z, col, MAT_FORGED);
      }
    }
  }

  // 正反两面冰蓝兽筋十字交叉绑扎锤颈
  for (const sideZ of [-1, 1]) {
    const zFace = cz + sideZ * 6.5;
    fillTube(
      g,
      [
        [cx - 6, 86, zFace],
        [cx + 6, 102, zFace],
      ],
      1.15,
      (x, y) => ((y & 1) === 0 ? PAL.sinewBright : PAL.sinewDeep),
      MAT_SINEW
    );
    fillTube(
      g,
      [
        [cx + 6, 86, zFace],
        [cx - 6, 102, zFace],
      ],
      1.15,
      (x, y) => ((y & 1) === 0 ? PAL.sinewMid : PAL.sinewDeep),
      MAT_SINEW
    );
  }

  // 顶部白毛冠簇（y = 103..107）与冰晶顶刺（y = 105..113）
  fillEllipsoid(
    g,
    cx,
    105,
    cz,
    5.4,
    2.6,
    5.4,
    (x, y, z) => (((x + z) & 1) === 0 ? PAL.furWhite : PAL.furSilver),
    MAT_FUR
  );
  fillTube(
    g,
    [
      [cx, 105, cz],
      [cx, 113, cz],
    ],
    (seg, t) => 2.4 - t * 1.9,
    (x, y, z, seg, t) => (t > 0.65 ? PAL.iceBright : t > 0.3 ? PAL.iceMid : PAL.iceDeep),
    MAT_CRYSTAL
  );

  // ---------------------------------------------------------------------------
  // 4. 右侧（+X）雪猿冻原巨股骨重击锤头（x = cx+5 .. cx+22）
  // ---------------------------------------------------------------------------
  for (let x = cx + 5; x <= cx + 19; x += 1) {
    const u = (x - (cx + 5)) / 14;
    // 股骨颈先微收后在远端大幅膨大
    const r = 6.2 - Math.sin(u * Math.PI) * 1.1 + Math.pow(u, 2) * 2.5;
    fillEllipsoid(
      g,
      x,
      headY,
      cz,
      1.2,
      r * 1.08,
      r * 0.96,
      (vx, vy, vz) => {
        if (u > 0.25 && u < 0.42) {
          // 股骨颈外圈寒铁加固铁箍
          return Math.abs(vy - headY) > r * 0.75 ? PAL.steelBright : PAL.steelDark;
        }
        const fissure = Math.abs(vy - headY) <= 1 && u > 0.48 && u < 0.82 && Math.abs(vz - cz) >= r * 0.75;
        if (fissure) return PAL.runeIce;
        return u > 0.62 ? PAL.boneWarm : ((vx + vy) & 3) === 0 ? PAL.boneShadow : PAL.boneMid;
      },
      MAT_SOLID
    );
  }
  // 将股骨颈加固铁箍外表面标为 metallic_forged、裂纹符文标为 emissive_rune
  for (let x = cx + 9; x <= cx + 11; x += 1) {
    for (let y = headY - 7; y <= headY + 7; y += 1) {
      for (let z = cz - 7; z <= cz + 7; z += 1) {
        const d = Math.hypot(y - headY, z - cz);
        if (d >= 5.3 && d <= 6.5) {
          setSafe(g, x, y, z, x === cx + 10 ? PAL.steelBright : PAL.steelMid, MAT_FORGED);
        }
      }
    }
  }
  for (const sideZ of [-1, 1]) {
    for (let x = cx + 12; x <= cx + 17; x += 1) {
      setSafe(g, x, headY, cz + sideZ * 6, PAL.runeIce, MAT_RUNE);
    }
  }

  // 股骨远端四叶膨大骨关节锤击面（x = cx + 19 .. cx + 23）
  for (const [dy, dz] of [
    [4.5, -3.5],
    [4.5, 3.5],
    [-4.5, -3.5],
    [-4.5, 3.5],
  ]) {
    fillEllipsoid(
      g,
      cx + 19,
      headY + dy,
      cz + dz,
      3.6,
      4.4,
      4.0,
      (x, y, z) => (x >= cx + 21 ? PAL.boneIvory : ((x + y + z) & 3) === 0 ? PAL.boneCrevice : PAL.boneWarm),
      MAT_SOLID
    );
  }

  // ---------------------------------------------------------------------------
  // 5. 左侧（-X）寒铁包头骨砧与成对前弯冰晶破冰犬齿刺（x = cx-22 .. cx-5）
  // ---------------------------------------------------------------------------
  for (let x = cx - 15; x <= cx - 5; x += 1) {
    const u = (cx - 5 - x) / 10;
    const r = 6.2 - u * 1.4;
    fillEllipsoid(
      g,
      x,
      headY,
      cz,
      1.2,
      r * 1.04,
      r * 0.92,
      (vx, vy) => (u > 0.7 ? PAL.steelMid : ((vx + vy) & 3) === 0 ? PAL.boneShadow : PAL.boneMid),
      u > 0.7 ? MAT_FORGED : MAT_SOLID
    );
  }
  // 成对前弯冰晶破甲巨猿犬齿刺（带寒铁根座）
  for (const sz of [-3, 3]) {
    fillTube(
      g,
      [
        [cx - 14, headY + 2, cz + sz],
        [cx - 19, headY, cz + sz],
        [cx - 22, headY - 5, cz + sz],
      ],
      (seg, t) => (seg === 0 ? 2.0 - t * 0.4 : 1.6 - t * 1.0),
      (x, y, z, seg, t) => {
        if (seg === 0 && t < 0.35) return PAL.steelDark;
        if (seg === 1 && t > 0.55) return PAL.iceBright;
        return seg === 1 ? PAL.iceMid : PAL.iceDeep;
      },
      (x, y, z, seg, t) => (seg === 0 && t < 0.35 ? MAT_FORGED : MAT_CRYSTAL)
    );
  }

  // 清除任何潜在孤立悬浮体素，确保 100% 连通
  if (typeof g.pruneFloatingVoxels === 'function') {
    g.pruneFloatingVoxels({ policy: 'ground' });
  }

  return finish(
    entryId,
    g,
    { ...ctx, lodLevel },
    { atomicSpec, furnishingMeta }
  );
}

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

export const entryId = 'c6_mhg_wep_snow_ape_bone_hammer';
export const kineticParts = Object.freeze([]);
