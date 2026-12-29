/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_coral_tidepart_trident.js
 * Phase 4 Part B 便携武器精雕：珊瑚分潮三叉戟（c9_wpn_coral_tidepart_trident）
 * 1.75m 人类双手长柄三叉戟比例（全长约 2.10m，戟叉宽约 0.45m，VS = 1/80m），纯便携无底座/无陈列台。
 * 结构包含：铜绿海青铜船锚配重戟尾、乌木长杆与两段深青鲨皮金线缠握区、
 * 缠绕红珊瑚枝的浪卷鎏金横梁与中枢潮珠（translucent_crystal + emissive_rune）、
 * 中央阔刃分潮主戟尖（带倒钩与荧光潮纹血槽）及左右双弯倒刺海青铜侧戟叉（metallic_forged）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c9_wpn_coral_tidepart_trident';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.5125, 2.1, 0.1375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'trident', 'polearm', 'melee', 'artisan', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'trident',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'timber';
const MAT_SCALE = 'scale';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';

// 22 阶海青铜、铜绿包浆、猩红珊瑚、乌木长杆、深青鲨皮与潮珠荧光色板（全整数 RGB）
const PAL = Object.freeze({
  // 鎏金海青铜与锋刃（metallic_forged）
  bronzeShadow: 0x5c431d,
  bronzeDark: 0x8a682d,
  bronzeMid: 0xc29844,
  bronzeBright: 0xe6c36e,
  goldEdge: 0xf7ebd0,
  // 海蚀铜绿包浆（metallic_forged）
  patinaDeep: 0x1d4d47,
  patinaMid: 0x357a6f,
  patinaLight: 0x5eb09f,
  // 猩红深海珊瑚枝
  coralDark: 0x88132b,
  coralCrimson: 0xc91e42,
  coralBright: 0xeb4762,
  coralTip: 0xff8a99,
  // 乌木长杆
  ebonyVoid: 0x1c1411,
  ebonyDark: 0x30231e,
  ebonyMid: 0x4d3a32,
  // 深青鲨皮防滑缠握
  sharkDark: 0x182b33,
  sharkTeal: 0x284954,
  cordGold: 0xd9b052,
  // 潮珠半透海蓝晶与发光潮纹
  aquaMid: 0x26b2cc,
  pearlBright: 0xd9f7ff,
  runeAqua: 0x1fd9f0,
  runeBright: 0x9ef7ff,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function fillTube(g, points, radiusFn, colorFn, matFn = MAT_SOLID) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2.8));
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

  // 网格尺寸：X=46 (0.575m), Y=172 (2.15m), Z=18 (0.225m)
  const g = grid(46, 172, 18, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  _w7CraftPaint(g, 'timber');
  const cx = 23;
  const cz = 9;

  // ---------------------------------------------------------------------------
  // 1. 铜绿海青铜船锚配重戟尾（y = 0..13，底尖平稳落于 y = 0）
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 13; y += 1) {
    const r = y <= 6 ? 1.1 + (y / 6) * 2.4 : 3.5 - ((y - 6) / 7) * 1.1;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.1) continue;
        const isRing = y === 6 || y === 12 || y === 13;
        const col = y <= 1
          ? PAL.goldEdge
          : isRing
          ? PAL.bronzeBright
          : ((dx + y) & 2) === 0
          ? PAL.patinaMid
          : PAL.bronzeDark;
        setSafe(g, cx + dx, y, cz + dz, col, MAT_FORGED);
      }
    }
  }
  // 双侧上扬铜绿锚爪
  for (const side of [-1, 1]) {
    fillTube(
      g,
      [
        [cx + side * 2, 4, cz],
        [cx + side * 6, 7, cz],
        [cx + side * 7, 11, cz],
      ],
      (seg, t) => (seg === 0 ? 1.4 - t * 0.2 : 1.15 - t * 0.5),
      (x, y, z, seg, t) => (seg === 1 && t > 0.55 ? PAL.bronzeBright : seg === 0 ? PAL.patinaMid : PAL.patinaLight),
      MAT_FORGED
    );
  }

  // ---------------------------------------------------------------------------
  // 2. 乌木长杆、三道海青铜箍环、两段深青鲨皮缠握与攀附红珊瑚枝（y = 13..119）
  // ---------------------------------------------------------------------------
  for (let y = 13; y <= 119; y += 1) {
    const isFerrule =
      (y >= 40 && y <= 43) ||
      (y >= 76 && y <= 79) ||
      (y >= 111 && y <= 119);
    const isSharkGrip = (y >= 44 && y <= 75) || (y >= 80 && y <= 108);
    const r = isFerrule ? 2.65 : isSharkGrip ? 2.25 : 2.05;
    const ri = Math.ceil(r);

    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.12) continue;

        if (isFerrule) {
          const isPatina = (y % 3 === 0) && d >= r - 0.8;
          const col = isPatina ? PAL.patinaMid : d >= r - 0.8 ? PAL.bronzeBright : PAL.bronzeDark;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        } else if (isSharkGrip) {
          const angIdx = Math.round(Math.atan2(dz, dx) * 2.2);
          const cord = ((y + angIdx) % 6 + 6) % 6 === 0;
          const col = cord ? PAL.cordGold : ((y + dx + dz) & 1) === 0 ? PAL.sharkTeal : PAL.sharkDark;
          setSafe(g, cx + dx, y, cz + dz, col, cord ? MAT_FORGED : MAT_SCALE);
        } else {
          const grain = ((y * 3 + dx * 5) & 7) === 0;
          const col = grain ? PAL.ebonyMid : ((dx + dz) & 1) === 0 ? PAL.ebonyDark : PAL.ebonyVoid;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 上段长杆自然螺旋攀附的猩红海珊瑚细枝（y = 102..120）
  const coralVinePts = [];
  for (let k = 0; k <= 14; k += 1) {
    const t = k / 14;
    const ang = t * Math.PI * 2.2;
    coralVinePts.push([
      cx + Math.cos(ang) * 2.6,
      102 + t * 18,
      cz + Math.sin(ang) * 2.6,
    ]);
  }
  fillTube(
    g,
    coralVinePts,
    (seg, t) => 0.95 - (seg / 14) * 0.2,
    (x, y, z, seg) => (seg % 3 === 0 ? PAL.coralBright : seg % 2 === 0 ? PAL.coralCrimson : PAL.coralDark),
    MAT_SCALE
  );

  // ---------------------------------------------------------------------------
  // 3. 浪卷海青铜横梁、中枢半透潮珠与珊瑚簇（y = 117..131）
  // ---------------------------------------------------------------------------
  // 中枢海青铜戟冠座与前后两面半透海蓝潮珠
  for (let y = 118; y <= 128; y += 1) {
    const hw = y <= 120 || y >= 126 ? 5 : 6;
    const hd = y <= 120 || y >= 126 ? 3 : 4;
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -hd; dz <= hd; dz += 1) {
        const dCenter = Math.hypot(dx, y - 123);
        const onPearl = Math.abs(dz) >= hd - 1 && dCenter <= 2.4;
        if (onPearl) {
          const isCore = dCenter <= 1.1;
          setSafe(g, cx + dx, y, cz + dz, isCore ? PAL.runeBright : PAL.pearlBright, isCore ? MAT_RUNE : MAT_CRYSTAL);
          if (Math.abs(dz) === hd && dCenter <= 1.6) {
            const sgn = dz > 0 ? 1 : -1;
            setSafe(g, cx + dx, y, cz + sgn * (hd + 1), PAL.aquaMid, MAT_CRYSTAL);
          }
        } else {
          const isEdge = Math.abs(dx) === hw || y === 118 || y === 128;
          const col = isEdge ? PAL.bronzeBright : ((dx + y) & 2) === 0 ? PAL.patinaMid : PAL.bronzeMid;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 左右对称浪卷横梁弧臂（自中枢座向外下弯再上扬承托两侧戟叉）
  for (const side of [-1, 1]) {
    fillTube(
      g,
      [
        [cx + side * 4, 122, cz],
        [cx + side * 10, 121, cz],
        [cx + side * 15, 124, cz],
        [cx + side * 16, 130, cz],
      ],
      (seg, t) => (seg === 0 ? 2.5 - t * 0.2 : seg === 1 ? 2.3 - t * 0.3 : 1.9 - t * 0.2),
      (x, y, z, seg, t) => (y >= 125 ? PAL.bronzeBright : ((x + y) & 2) === 0 ? PAL.patinaLight : PAL.bronzeMid),
      MAT_FORGED
    );

    // 浪卷肩部生长的猩红分枝珊瑚簇（外掠增强海洋史诗轮廓）
    fillTube(
      g,
      [
        [cx + side * 13, 122, cz],
        [cx + side * 17, 120, cz + 1],
        [cx + side * 19, 124, cz + 1],
      ],
      (seg, t) => 1.35 - t * 0.55,
      (x, y, z, seg, t) => (seg === 1 && t > 0.5 ? PAL.coralTip : seg === 1 ? PAL.coralBright : PAL.coralCrimson),
      MAT_SCALE
    );
    fillTube(
      g,
      [
        [cx + side * 16, 121, cz],
        [cx + side * 18, 117, cz - 1],
      ],
      (seg, t) => 1.05 - t * 0.45,
      (x, y, z, seg, t) => (t > 0.5 ? PAL.coralBright : PAL.coralDark),
      MAT_SCALE
    );
  }

  // ---------------------------------------------------------------------------
  // 4. 中央阔刃分潮主戟尖（y = 127..167，菱形双刃 + 荧光潮纹血槽 + 双侧倒钩）
  // ---------------------------------------------------------------------------
  for (let y = 127; y <= 167; y += 1) {
    const t = (y - 127) / 40;
    const hw =
      y <= 133
        ? 4
        : y <= 150
        ? Math.round(4.5 - ((y - 133) / 17) * 0.8)
        : Math.max(1, Math.round(4.0 * (1 - (y - 150) / 17)));
    const maxZ = y >= 158 ? 1 : 2;

    for (let dx = -hw; dx <= hw; dx += 1) {
      const ax = Math.abs(dx);
      const fromEdge = hw - ax;
      const halfZ = fromEdge === 0 ? 0 : Math.min(maxZ, fromEdge);
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const onOuter = Math.abs(dz) === halfZ;
        const onRune = onOuter && ax === 0 && y >= 131 && y <= 155 && y % 4 !== 0;
        if (onRune) {
          setSafe(g, cx + dx, y, cz + dz, y % 8 <= 2 ? PAL.runeBright : PAL.runeAqua, MAT_RUNE);
        } else if (fromEdge === 0) {
          setSafe(g, cx + dx, y, cz + dz, PAL.goldEdge, MAT_FORGED);
        } else if (fromEdge === 1) {
          setSafe(g, cx + dx, y, cz + dz, PAL.bronzeBright, MAT_FORGED);
        } else {
          const col = ((y + ax) & 3) === 0 ? PAL.patinaDeep : PAL.patinaMid;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }
  // 主戟尖双侧下掠分潮倒钩（y = 148..154）
  for (const side of [-1, 1]) {
    fillTube(
      g,
      [
        [cx + side * 3, 152, cz],
        [cx + side * 7, 147, cz],
      ],
      (seg, t) => 1.15 - t * 0.55,
      (x, y, z, seg, t) => (t > 0.5 ? PAL.goldEdge : PAL.bronzeBright),
      MAT_FORGED
    );
  }

  // ---------------------------------------------------------------------------
  // 5. 左右双弯倒刺海青铜侧戟叉（y = 128..159）
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    // 优雅微外展再垂直上刺的侧叉刃身
    fillTube(
      g,
      [
        [cx + side * 16, 129, cz],
        [cx + side * 17, 140, cz],
        [cx + side * 15, 151, cz],
        [cx + side * 13, 159, cz],
      ],
      (seg, t) => (seg === 0 ? 1.85 - t * 0.2 : seg === 1 ? 1.65 - t * 0.3 : 1.35 - t * 0.85),
      (x, y, z, seg, t) => {
        if (seg === 2 && t > 0.45) return PAL.goldEdge;
        if (Math.abs(x - (cx + side * 16)) >= 1) return PAL.bronzeBright;
        return ((y) & 2) === 0 ? PAL.patinaMid : PAL.bronzeMid;
      },
      MAT_FORGED
    );
    // 侧叉内侧破浪倒刺钩（y = 145..149）
    fillTube(
      g,
      [
        [cx + side * 15, 148, cz],
        [cx + side * 11, 144, cz],
      ],
      (seg, t) => 1.05 - t * 0.5,
      (x, y, z, seg, t) => (t > 0.5 ? PAL.goldEdge : PAL.bronzeBright),
      MAT_FORGED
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

function _w7CraftPaint(g, defaultPreset = 'timber') {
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

export const entryId = 'c9_wpn_coral_tidepart_trident';
