/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_riptide_seawyrm.js
 * Phase 4 Part B 便携武器精雕：激流海龙霸主装备-海蛇破浪弓（c7_apex_gear_riptide_seawyrm）
 * 1.75m 人类双手重反曲战弓比例（全高约 1.375m，深约 0.36m，宽约 0.14m，VS = 1/80m），无底座/陈列台。
 * 结构包含：多层海蛇逆浪鳞反向胶合双反曲弓臂（scale）、象牙海骨内腹（plaster）与古铜箍环（brass）、
 * 弓臂前缘半透海龙背鳍膜（glass）与深海荧光潮纹（emissive_rune）、
 * 鲨皮深蓝缠绕弓弣（fur）与海龙冠鳍护箭窗、象牙反曲弓梢与紧绷银蓝海蛇筋弓弦（silk）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c7_apex_gear_riptide_seawyrm';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.1375, 1.375, 0.4]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'bow', 'ranged', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'riptide_recurve_bow',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'scale';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_SCALE = 'scale';
const MAT_RUNE = 'emissive_rune';
const MAT_BONE = 'plaster';
const MAT_LEATHER = 'fur';
const MAT_STRING = 'silk';

// 22 阶深海逆浪鳞、海龙背鳍膜、荧光潮纹、象牙海骨、古铜箍环与海蛇筋色板（全整数 RGB）
const PAL = Object.freeze({
  // 海蛇逆浪鳞弓背（scale）
  scaleAbyss: 0x0c2436,
  scaleDeep: 0x133d57,
  scaleTeal: 0x1d687d,
  scaleAqua: 0x359ea8,
  scaleFoam: 0x7ad6d1,
  // 象牙海骨内腹与反曲弓梢（plaster）
  boneShadow: 0x99a6a8,
  boneWarm: 0xd4ddd9,
  boneIvory: 0xf0f5f2,
  // 半透海龙背鳍膜（glass）
  finDeep: 0x0d758a,
  finMid: 0x2cb5c2,
  finBright: 0x7ef0eb,
  finEdge: 0xc9fffc,
  // 深海荧光潮纹与箭窗潮珠（emissive_rune）
  runeCore: 0x1ee3f0,
  runeBright: 0xa6ffff,
  // 古铜与鎏金海战五金（brass）
  bronzeDark: 0x5c4224,
  bronzeMid: 0x966e38,
  brassBright: 0xd6a958,
  // 鲨皮缠绕弓弣（fur）与绷弦（silk）
  leatherVoid: 0x141d26,
  leatherNavy: 0x223647,
  leatherTeal: 0x325266,
  stringCore: 0x8ec4d4,
  stringSilver: 0xdcf4fa,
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

// 经典双反曲战弓纵剖中心线 z(y)（y = 0..109，对称中心 yMid = 54.5）
function bowCurveZ(y) {
  const yMid = 54.5;
  const u = Math.abs(y - yMid) / 54.5; // 0 = 弓弣中心, 1 = 弓梢尖端
  if (u <= 0.16) {
    // 中央弓弣略微内收便于稳定持握
    return 25.0 + (u / 0.16) * 2.5;
  }
  if (u <= 0.52) {
    // 强韧反曲主弓臂向外饱满拱起
    const k = (u - 0.16) / 0.36;
    return 27.5 + Math.sin(k * Math.PI * 0.72) * 3.8;
  }
  if (u <= 0.84) {
    // 弓臂向后优雅反弯蓄力
    const k = (u - 0.52) / 0.32;
    return 30.4 - Math.pow(k, 1.35) * 11.4;
  }
  // 反曲硬弓梢（siyah）向弦侧急收并微翘
  const k = (u - 0.84) / 0.16;
  return 19.0 - Math.pow(k, 1.1) * 9.5;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=24 (0.30m), Y=114 (1.425m), Z=42 (0.525m)
  const g = grid(24, 114, 42, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  _w7CraftPaint(g, 'scale');
  const cx = 12;
  const yMid = 54.5;

  // ---------------------------------------------------------------------------
  // 1. 双反曲海蛇逆浪鳞弓臂主体（y = 0..109，下梢精准落地 y = 0）
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 109; y += 1) {
    const u = Math.abs(y - yMid) / 54.5;
    const cz = bowCurveZ(y);
    const prevZ = y > 0 ? bowCurveZ(y - 1) : cz;
    const zLo = Math.min(Math.round(cz), Math.round(prevZ));
    const zHi = Math.max(Math.round(cz), Math.round(prevZ));
    for (let bz = zLo; bz <= zHi; bz += 1) {
      setSafe(g, cx, y, bz, u >= 0.84 ? PAL.boneWarm : PAL.scaleDeep, u >= 0.84 ? MAT_BONE : MAT_SCALE);
    }

    // 弓臂宽度（X向）与厚度（Z向）：中段宽厚有力，向双梢收细
    const halfX =
      u < 0.14
        ? 2.2
        : u < 0.78
        ? 2.8 - ((u - 0.14) / 0.64) * 1.1
        : Math.max(1.25, 1.8 * (1 - (u - 0.78) / 0.45));
    const halfZ =
      u < 0.14
        ? 2.5
        : u < 0.78
        ? 2.4 - ((u - 0.14) / 0.64) * 0.8
        : Math.max(1.45, 1.9 * (1 - (u - 0.78) / 0.45));

    const isGrip = Math.abs(y - yMid) <= 7.5;
    const isBronzeBand =
      Math.abs(Math.abs(y - yMid) - 8.5) <= 1.0 ||
      Math.abs(Math.abs(y - yMid) - 24.0) <= 1.0 ||
      Math.abs(Math.abs(y - yMid) - 43.0) <= 1.0;
    const isHornTip = u >= 0.84;

    const ixLim = Math.ceil(halfX);
    const izLim = Math.ceil(halfZ);

    for (let dx = -ixLim; dx <= ixLim; dx += 1) {
      for (let dz = -izLim; dz <= izLim; dz += 1) {
        const norm = (dx * dx) / (halfX * halfX) + (dz * dz) / (halfZ * halfZ);
        if (norm > 1.08) continue;

        if (isBronzeBand) {
          const bCol = Math.abs(dx) >= ixLim - 1 || dz > 0 ? PAL.brassBright : PAL.bronzeMid;
          setSafe(g, cx + dx, y, cz + dz, bCol, MAT_FORGED);
          continue;
        }

        if (isGrip) {
          // 鲨皮深蓝斜缠弓弣握把
          const wrapPhase = ((y + dx + dz) % 4 + 4) % 4;
          const gCol = wrapPhase === 0 ? PAL.leatherTeal : wrapPhase === 2 ? PAL.leatherNavy : PAL.leatherVoid;
          setSafe(g, cx + dx, y, cz + dz, gCol, MAT_LEATHER);
          continue;
        }

        if (isHornTip) {
          // 象牙海骨反曲弓梢
          const hCol = u > 0.94 ? PAL.boneIvory : dz > 0 ? PAL.boneWarm : PAL.boneShadow;
          setSafe(g, cx + dx, y, cz + dz, hCol, MAT_BONE);
          continue;
        }

        // 逆浪鳞胶合弓臂：前侧（+dz）为多层海蛇逆浪鳞，内腹（-dz）为象牙海骨，侧棱嵌入荧光潮纹
        if (dz >= 0) {
          const scaleRow = (y + Math.abs(dx) * 2) % 6;
          const onRuneLine = Math.abs(dx) === ixLim && dz === 0 && y % 4 !== 0;
          if (onRuneLine) {
            setSafe(g, cx + dx, y, cz + dz, y % 8 <= 2 ? PAL.runeBright : PAL.runeCore, MAT_RUNE);
          } else {
            let sCol = PAL.scaleTeal;
            if (scaleRow === 0) sCol = PAL.scaleAbyss;
            else if (scaleRow === 1) sCol = PAL.scaleFoam;
            else if (dz >= izLim - 1) sCol = PAL.scaleAqua;
            else sCol = PAL.scaleDeep;
            setSafe(g, cx + dx, y, cz + dz, sCol, MAT_SCALE);
          }
        } else {
          const bCol = dz <= -izLim + 1 ? PAL.boneWarm : PAL.boneShadow;
          setSafe(g, cx + dx, y, cz + dz, bCol, MAT_BONE);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 中央海龙冠鳍护箭窗与荧光潮珠（y = 44..65，向 +z 优雅展鳍）
  // ---------------------------------------------------------------------------
  for (let y = 45; y <= 64; y += 1) {
    const dy = Math.abs(y - yMid);
    const baseZ = bowCurveZ(y) + 2;
    const finDepth = Math.round(7.5 * Math.cos((dy / 10.5) * Math.PI * 0.5));
    for (let oz = 0; oz <= finDepth; oz += 1) {
      const z = baseZ + oz;
      const isSpineRib = dy <= 1.2 || oz === 0 || (dy >= 7.5 && oz <= 3);
      const isOuterEdge = oz === finDepth;
      const halfW = isSpineRib ? 2 : oz <= 2 ? 1 : 0;
      for (let dx = -halfW; dx <= halfW; dx += 1) {
        if (dy <= 1.5 && oz === 2 && Math.abs(dx) === 2) {
          // 箭窗两侧镶嵌深海荧光潮珠
          setSafe(g, cx + dx, y, z, PAL.runeBright, MAT_RUNE);
        } else if (isSpineRib) {
          const col = oz === finDepth ? PAL.brassBright : PAL.bronzeMid;
          setSafe(g, cx + dx, y, z, col, MAT_FORGED);
        } else {
          const fCol = isOuterEdge ? PAL.finEdge : oz >= finDepth - 2 ? PAL.finBright : oz >= 2 ? PAL.finMid : PAL.finDeep;
          setSafe(g, cx + dx, y, z, fCol, MAT_CRYSTAL);
        }
      }
    }
  }
  // 箭台侧向古铜护耳（x = cx ± 3..4，增强立体轮廓）
  for (const side of [-1, 1]) {
    fillTube(
      g,
      [
        [cx + side * 2, 54, 27],
        [cx + side * 4, 57, 29],
        [cx + side * 4, 52, 29],
      ],
      1.05,
      (x, y) => (y >= 56 ? PAL.brassBright : PAL.bronzeDark),
      MAT_FORGED
    );
  }

  // ---------------------------------------------------------------------------
  // 3. 上下弓臂前缘半透海龙背鳍膜（y = 14..38 与 y = 71..95，羽状浪脊剪影）
  // ---------------------------------------------------------------------------
  for (const [y0, y1] of [
    [14, 38],
    [71, 95],
  ]) {
    const span = y1 - y0;
    for (let y = y0; y <= y1; y += 1) {
      const t = (y - y0) / span;
      const baseZ = bowCurveZ(y) + 1;
      const wave = 1 + 0.35 * Math.sin(t * Math.PI * 5);
      const finLen = Math.max(1, Math.round(Math.sin(t * Math.PI) * 5.2 * wave));
      for (let oz = 1; oz <= finLen; oz += 1) {
        const isRib = oz <= 2 && ((y - y0) % 5 === 0);
        const isTip = oz === finLen;
        const col = isRib
          ? PAL.runeCore
          : isTip
          ? PAL.finEdge
          : oz >= finLen - 1
          ? PAL.finBright
          : oz >= 2
          ? PAL.finMid
          : PAL.finDeep;
        const mat = isRib ? MAT_RUNE : MAT_CRYSTAL;
        setSafe(g, cx, y, baseZ + oz, col, mat);
        if (oz <= 2) {
          setSafe(g, cx - 1, y, baseZ + oz, PAL.finDeep, MAT_CRYSTAL);
          setSafe(g, cx + 1, y, baseZ + oz, PAL.finDeep, MAT_CRYSTAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. 紧绷银蓝海蛇筋弓弦（贯通上下反曲弓梢，中央深蓝护弦缠线与黄铜箭扣）
  // ---------------------------------------------------------------------------
  const stringZ = Math.round(bowCurveZ(3)) + 1;
  // 上下弓梢弦槽挂环（物理连通弓梢与弓弦）
  for (const ny of [3, 106]) {
    const tipZ = Math.round(bowCurveZ(ny));
    for (let z = Math.min(tipZ, stringZ); z <= Math.max(tipZ, stringZ); z += 1) {
      setSafe(g, cx, ny, z, PAL.brassBright, MAT_FORGED);
    }
  }
  for (let y = 3; y <= 106; y += 1) {
    const isServing = Math.abs(y - yMid) <= 4.5;
    const isNockBead = Math.abs(y - yMid) <= 0.6;
    const col = isNockBead
      ? PAL.brassBright
      : isServing
      ? PAL.leatherNavy
      : (y & 1) === 0
      ? PAL.stringSilver
      : PAL.stringCore;
    const mat = isNockBead ? MAT_FORGED : isServing ? MAT_LEATHER : MAT_STRING;
    setSafe(g, cx, y, stringZ, col, mat);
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

function _w7CraftPaint(g, defaultPreset = 'scale') {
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

export const entryId = 'c7_apex_gear_riptide_seawyrm';
export const kineticParts = Object.freeze([]);
