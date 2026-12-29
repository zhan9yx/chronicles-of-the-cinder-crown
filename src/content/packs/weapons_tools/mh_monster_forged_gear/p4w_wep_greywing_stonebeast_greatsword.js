/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_wep_greywing_stonebeast_greatsword.js
 * Phase 4 Part B 便携武器精雕：灰翼石兽大剑（c6_mhg_wep_greywing_stonebeast_greatsword）
 * 1.75m 人类双手大剑比例（全长约 1.575m，石翼护手宽约 0.55m，厚约 0.13m，VS = 1/80m），无底座。
 * 结构包含：石爪配重剑首、粗革交叉缠绕双手剑柄、展开层叠石翼护手与中央金纹拱心石、
 * 灰岩羽翼状锯齿宽大剑刃（青灰岩甲羽脊 + 锻钢刃口 metallic_forged + 浅金石纹嵌槽）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c6_mhg_wep_greywing_stonebeast_greatsword';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.5625, 1.575, 0.1125]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'greatsword', 'melee', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'greatsword',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'stone';
const MAT_CLAW = 'plaster';
const MAT_FEATHER = 'feather';
const MAT_LEATHER = 'fur';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';

// 22 阶青灰岩甲、石化飞羽、锻钢刃口、浅金石纹与粗革色板（全整数 RGB）
const PAL = Object.freeze({
  // 青灰岩甲与石化飞羽色阶
  stoneCrevice: 0x2a3036,
  stoneDark: 0x3f4850,
  stoneSlate: 0x56626c,
  stoneMid: 0x707d87,
  stoneAsh: 0x8f9ba3,
  stonePale: 0xb4bec4,
  stoneChalk: 0xd2d8dc,
  // 锻钢刃口与护手铁箍
  steelShadow: 0x2d333b,
  steelDark: 0x454e59,
  steelMid: 0x6f7c8a,
  steelBright: 0xa4b2bf,
  edgeSilver: 0xdde6ed,
  // 浅金石纹嵌槽与古铜铆钉
  bronzeDark: 0x7d6134,
  goldDeep: 0xa88642,
  goldVein: 0xd4b262,
  goldBright: 0xf2d991,
  // 石爪角质色阶
  clawBase: 0x52575e,
  clawTip: 0xc9c4b8,
  // 双手防滑皮革缠柄
  leatherDark: 0x2e1e16,
  leatherMid: 0x4f3526,
  leatherWarm: 0x6e4c36,
  leatherCord: 0x8f684b,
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

function bladeHalfWidth(y) {
  if (y < 40 || y > 125) return 0;
  if (y <= 45) return 8;
  if (y <= 104) {
    // 宽厚重剑刃身，带羽翼状轻微外扩与上收
    const t = (y - 45) / 59;
    return Math.round(10 + Math.sin(t * Math.PI) * 1.6 - t * 1.4);
  }
  // 重型破甲菱形剑尖收束至 y = 125
  const t = (y - 104) / 21;
  return Math.max(1, Math.round(9 * (1 - Math.pow(t, 1.1))));
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=58 (0.725m), Y=130 (1.625m), Z=20 (0.25m)
  const rawG = grid(58, 130, 20, VS);
  rawG.materialKeys = ['stone'];
  rawG._matIndexByKey = new Map([['stone', 1]]);
  const g = _w7CraftPaint(rawG, 'ashlar');
  const cx = 29;
  const cz = 10;

  // ---------------------------------------------------------------------------
  // 1. 石爪配重剑首（y = 0..11，三趾石爪紧握浅金岩核，底爪贴地 y = 0）
  // ---------------------------------------------------------------------------
  // 中央岩核配重球（y = 3..9）
  for (let y = 3; y <= 9; y += 1) {
    const dy = y - 6;
    const r = Math.sqrt(Math.max(0, 10 - dy * dy));
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dz = -ri; dz <= ri; dz += 1) {
        if (dx * dx + dz * dz <= r * r + 0.15) {
          const isVein = Math.abs(dx) === 0 || (Math.abs(dy) <= 1 && Math.abs(dz) >= 2);
          const col = isVein ? PAL.goldVein : ((dx + y) & 1) === 0 ? PAL.stoneSlate : PAL.stoneDark;
          setSafe(g, cx + dx, y, cz + dz, col, isVein ? MAT_BRASS : MAT_SOLID);
        }
      }
    }
  }
  // 底部中央主石爪（落地 y = 0）与左右抱爪
  fillTube(
    g,
    [
      [cx, 6, cz],
      [cx, 2, cz],
      [cx, 0, cz],
    ],
    (seg, t) => (seg === 0 ? 2.1 - t * 0.5 : 1.5 - t * 0.5),
    (x, y) => (y <= 1 ? PAL.clawTip : y <= 3 ? PAL.stonePale : PAL.clawBase),
    (x, y) => (y <= 1 ? MAT_CLAW : MAT_SOLID)
  );
  for (const side of [-1, 1]) {
    fillTube(
      g,
      [
        [cx + side * 2, 10, cz],
        [cx + side * 4, 6, cz],
        [cx + side * 3, 2, cz],
        [cx + side * 1, 1, cz],
      ],
      (seg, t) => (seg === 0 ? 1.5 : seg === 1 ? 1.35 : 1.0 - t * 0.25),
      (x, y) => (y <= 2 ? PAL.clawTip : y <= 5 ? PAL.stoneAsh : PAL.stoneDark),
      (x, y) => (y <= 2 ? MAT_CLAW : MAT_SOLID)
    );
  }
  // 剑首铁箍座
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if ((dx * dx) / 9 + (dz * dz) / 4 <= 1.05) {
        setSafe(g, cx + dx, 10, cz + dz, Math.abs(dx) >= 2 ? PAL.goldDeep : PAL.steelDark, Math.abs(dx) >= 2 ? MAT_BRASS : MAT_FORGED);
        setSafe(g, cx + dx, 11, cz + dz, PAL.steelMid, MAT_FORGED);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 皮革缠绕双手剑柄（y = 12..34，粗粝斜缠防滑革柄 + 中段铁箍）
  // ---------------------------------------------------------------------------
  for (let y = 12; y <= 34; y += 1) {
    const isMidBand = y === 22 || y === 23;
    const isBolster = y >= 33;
    const rx = isMidBand ? 2.9 : isBolster ? 3.4 : 2.4;
    const rz = isMidBand ? 2.4 : isBolster ? 2.7 : 2.0;
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        if (isMidBand || isBolster) {
          const isGold = (dx === 0 || dz === 0) && norm > 0.65;
          const col = isGold ? PAL.goldDeep : PAL.steelDark;
          setSafe(g, cx + dx, y, cz + dz, col, isGold ? MAT_BRASS : MAT_FORGED);
        } else {
          const ribA = (y + dx + dz) % 4 === 0;
          const ribB = (y - dx + dz + 16) % 4 === 0;
          const col = ribA && ribB
            ? PAL.leatherCord
            : ribA
            ? PAL.leatherWarm
            : ribB
            ? PAL.leatherMid
            : PAL.leatherDark;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_LEATHER);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 石翼展开形护手（y = 33..52，中央拱心石块 + 左右三层展开石化飞羽翼）
  // ---------------------------------------------------------------------------
  // 中央拱心岩块与锻铁抱箍
  for (let y = 34; y <= 43; y += 1) {
    const hw = y <= 36 ? 7 : y <= 40 ? 9 : 8;
    const hd = y <= 36 ? 3 : y <= 40 ? 4 : 3;
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -hd; dz <= hd; dz += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const onFrame = ax >= hw - 1 || y === 34 || y === 43;
        const onGoldSigil = az === hd && ((ax === 0 && Math.abs(y - 38) <= 3) || (Math.abs(y - 38) === 0 && ax <= 2) || (ax === 1 && Math.abs(y - 38) === 1));
        if (onGoldSigil) {
          setSafe(g, cx + dx, y, cz + dz, ax === 0 && y === 38 ? PAL.goldBright : PAL.goldVein, MAT_BRASS);
        } else if (onFrame) {
          setSafe(g, cx + dx, y, cz + dz, PAL.steelMid, MAT_FORGED);
        } else {
          const sCol = ((dx + y) & 3) === 0 ? PAL.stoneDark : PAL.stoneSlate;
          setSafe(g, cx + dx, y, cz + dz, sCol, MAT_SOLID);
        }
      }
    }
  }

  // 左右三层展开石化飞羽翼护手（主翼羽、次翼羽、下覆羽）
  for (const side of [-1, 1]) {
    // 翼根锻钢锚带
    fillTube(
      g,
      [
        [cx + side * 6, 39, cz],
        [cx + side * 12, 41, cz],
      ],
      2.6,
      (x, y) => (Math.abs(y - 40) <= 1 ? PAL.bronzeDark : PAL.steelDark),
      (x, y) => (Math.abs(y - 40) <= 1 ? MAT_BRASS : MAT_FORGED)
    );

    // 上层主飞羽（最外展、微微上扬）
    fillTube(
      g,
      [
        [cx + side * 7, 40, cz],
        [cx + side * 14, 43, cz],
        [cx + side * 20, 48, cz],
        [cx + side * 22, 52, cz],
      ],
      (seg, t) => (seg === 0 ? 2.5 - t * 0.3 : seg === 1 ? 2.1 - t * 0.5 : 1.5 - t * 0.8),
      (x, y, z, seg, t) => {
        if (seg === 2 && t > 0.45) return PAL.stoneChalk;
        if (seg >= 1) return ((Math.round(x) + Math.round(y)) % 3 === 0) ? PAL.stoneAsh : PAL.stonePale;
        return PAL.stoneMid;
      },
      MAT_FEATHER
    );

    // 中层次飞羽（平行错落展开）
    fillTube(
      g,
      [
        [cx + side * 7, 38, cz],
        [cx + side * 14, 39, cz],
        [cx + side * 19, 42, cz],
      ],
      (seg, t) => (seg === 0 ? 2.2 - t * 0.4 : 1.7 - t * 0.8),
      (x, y, z, seg, t) => (seg === 1 && t > 0.5 ? PAL.stonePale : PAL.stoneSlate),
      MAT_FEATHER
    );

    // 下层短覆羽（微向下护指）
    fillTube(
      g,
      [
        [cx + side * 6, 36, cz],
        [cx + side * 12, 35, cz],
        [cx + side * 15, 34, cz],
      ],
      (seg, t) => (seg === 0 ? 1.8 - t * 0.3 : 1.3 - t * 0.6),
      (x, y, z, seg, t) => (seg === 1 && t > 0.4 ? PAL.stoneAsh : PAL.stoneDark),
      MAT_FEATHER
    );

    // 翼脊浅金石纹镶线
    fillTube(
      g,
      [
        [cx + side * 9, 41, cz + 2],
        [cx + side * 16, 45, cz + 1],
      ],
      0.85,
      PAL.goldVein,
      MAT_BRASS
    );
    fillTube(
      g,
      [
        [cx + side * 9, 41, cz - 2],
        [cx + side * 16, 45, cz - 1],
      ],
      0.85,
      PAL.goldVein,
      MAT_BRASS
    );
  }

  // ---------------------------------------------------------------------------
  // 4. 灰岩羽翼状锯齿大剑刃：青灰岩甲羽脊 + 锻钢双刃（forged_metal）+ 浅金石纹嵌槽
  // ---------------------------------------------------------------------------
  for (let y = 41; y <= 125; y += 1) {
    const hw = bladeHalfWidth(y);
    for (let dx = -hw; dx <= hw; dx += 1) {
      const ax = Math.abs(dx);
      const fromEdge = hw - ax;
      const maxThick = y > 110 ? Math.max(1, Math.round((126 - y) * 0.24)) : 3;
      const halfZ = fromEdge === 0 ? 0 : Math.min(maxThick, fromEdge);

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const az = Math.abs(dz);
        const onOuter = az === halfZ;

        // 浅金石纹嵌槽：沿岩甲与锻钢刃交界处雕刻 V 字羽纹金槽（y = 46..108）
        const segY = (y - 46) % 12;
        const onGoldGroove =
          onOuter &&
          y >= 46 &&
          y <= 108 &&
          (
            (ax === 4 && segY >= 2 && segY <= 8) ||
            (ax === 3 && (segY === 1 || segY === 2)) ||
            (ax === 2 && segY === 0)
          );

        if (onGoldGroove) {
          const gCol = segY === 4 || segY === 5 ? PAL.goldBright : segY === 0 ? PAL.goldDeep : PAL.goldVein;
          setSafe(g, cx + dx, y, cz + dz, gCol, MAT_BRASS);
          continue;
        }

        // 青灰岩甲羽脊（中央 ax <= 3，呈人字叠瓦石化飞羽纹）
        const onStoneCarapace = y >= 43 && y <= 114 && ax <= (y > 104 ? 2 : 3);
        if (onStoneCarapace) {
          const chevron = (y - ax * 2 + 40) % 9;
          let stCol = PAL.stoneSlate;
          if (chevron === 0) {
            stCol = PAL.stoneCrevice;
          } else if (chevron === 1) {
            stCol = PAL.stonePale;
          } else if (ax === 0) {
            stCol = PAL.stoneAsh;
          } else if (chevron <= 4) {
            stCol = PAL.stoneMid;
          } else {
            stCol = PAL.stoneDark;
          }
          setSafe(g, cx + dx, y, cz + dz, stCol, MAT_SOLID);
          continue;
        }

        // 锻钢双刃口（forged_metal）
        let mCol = PAL.steelMid;
        if (fromEdge === 0) {
          mCol = PAL.edgeSilver;
        } else if (fromEdge === 1) {
          mCol = PAL.steelBright;
        } else if (fromEdge === 2) {
          mCol = PAL.steelMid;
        } else {
          mCol = ((y + ax) & 5) === 0 ? PAL.steelShadow : PAL.steelDark;
        }
        setSafe(g, cx + dx, y, cz + dz, mCol, MAT_FORGED);
      }

      // 中央隆起青灰岩甲龙骨脊（正反两面凸起 1 格）
      if (y >= 45 && y <= 108 && ax <= 1) {
        const ridgeZ = (y > 100 ? 2 : 3) + (ax === 0 ? 1 : 0);
        const rCol = ax === 0 ? ((y % 9 === 1) ? PAL.stoneChalk : PAL.stonePale) : PAL.stoneSlate;
        setSafe(g, cx + dx, y, cz + ridgeZ, rCol, MAT_SOLID);
        setSafe(g, cx + dx, y, cz - ridgeZ, rCol, MAT_SOLID);
      }
    }

    // 羽翼状灰岩锯齿刃齿（对称 5 组向上斜掠的石化羽尖锯齿，y = 52, 65, 78, 91, 103）
    if (y === 52 || y === 65 || y === 78 || y === 91 || y === 103) {
      const bw = bladeHalfWidth(y);
      const barbLen = y >= 91 ? 2 : 3;
      for (const side of [-1, 1]) {
        fillTube(
          g,
          [
            [cx + side * (bw - 2), y, cz],
            [cx + side * (bw + barbLen), y + 4, cz],
          ],
          (seg, t) => 1.35 - t * 0.75,
          (x, yy, z, seg, t) => (t > 0.65 ? PAL.edgeSilver : t > 0.3 ? PAL.stonePale : PAL.stoneMid),
          (x, yy, z, seg, t) => (t > 0.65 ? MAT_FORGED : MAT_SOLID)
        );
      }
    }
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

export const entryId = 'c6_mhg_wep_greywing_stonebeast_greatsword';
