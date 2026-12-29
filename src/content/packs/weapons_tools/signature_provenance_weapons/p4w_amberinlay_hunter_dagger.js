/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_amberinlay_hunter_dagger.js
 * Phase 4 Part B 便携武器精雕：琥珀镶嵌猎人短匕（c9_wpn_amberinlay_hunter_dagger）
 * 1.75m 人类便携林匠猎匕比例（全长约 0.475m，纯便携无木架/无陈列刀托，VS = 1/160m）。
 * 结构包含：黄铜雕花刀首配琥珀侧核与紧贴握柄尾环绳结、花梨木与白鹿角拼接全龙骨刀柄（正反双面镶嵌半透波罗的海琥珀蛋面宝石 translucent_crystal）、
 * 锻铜 S 形卷叶护手（metallic_forged）、波纹大马士革钢折花猎刃（含脊背五齿林用锯背、微凹反刃刀尖与嵌金血槽）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 160; // 0.00625m/体素（贴合原包 0.0056m 短匕精雕精度）
const DEFAULT_ID = 'c9_wpn_amberinlay_hunter_dagger';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.1688, 0.475, 0.0563]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'dagger', 'melee', 'artisan', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'hunter_dagger',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_TIMBER = 'timber';
const MAT_ANTLER = 'plaster';
const MAT_LEATHER = 'fur';
const MAT_STEEL = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_GLASS = 'glass';
const MAT_RUNE = 'emissive_rune';

// 22 阶大马士革折花钢、波罗的海琥珀、花梨木、白鹿角与锻铜色板（全整数 RGB）
const PAL = Object.freeze({
  // 大马士革折花钢与锋刃（forged_metal）
  damascusVoid: 0x33302e,
  damascusDark: 0x54504c,
  damascusMid: 0x85807a,
  damascusLight: 0xbdb9b2,
  keenEdge: 0xf2f0eb,
  // 锻铜护手、刀首与铆钉（brass）
  brassShadow: 0x634514,
  brassDark: 0x8a631f,
  brassMid: 0xc29234,
  brassBright: 0xe6be5c,
  brassHighlight: 0xf7df94,
  // 半透波罗的海琥珀（glass + 内核微光）
  amberDeep: 0x8c3b08,
  amberMid: 0xc96210,
  amberBright: 0xf0951f,
  amberGlow: 0xffcc4d,
  amberCore: 0xffe07d,
  // 花梨木握柄贴片
  roseDeep: 0x451c14,
  roseMid: 0x733222,
  roseWarm: 0x9c4b32,
  // 白鹿角护垫
  antlerRoot: 0xa69b86,
  antlerMid: 0xcfc4ae,
  antlerIvory: 0xebe3d1,
  // 尾绳深褐皮革
  leatherDark: 0x362216,
});

function setSafe(g, x, y, z, color, mat = MAT_STEEL) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function fillTube(g, points, radiusFn, colorFn, matFn = MAT_STEEL) {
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

  // 网格尺寸：X=32 (0.20m), Y=80 (0.50m), Z=16 (0.10m)
  const g = grid(32, 80, 16, VS);
  g.materialKeys = [MAT_STEEL];
  g._matIndexByKey = new Map([[MAT_STEEL, 1]]);
  _w7CraftPaint(g, 'metal');
  const cx = 16;
  const cz = 8;

  // ---------------------------------------------------------------------------
  // 1. 锻铜雕花刀首配琥珀侧核与尾环绳结（y = 0..7，底珠稳落 y = 0）
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 7; y += 1) {
    const rx = y === 0 ? 2.0 : y <= 2 ? 3.2 + y * 0.5 : 4.2 - (y - 3) * 0.18;
    const rz = y === 0 ? 1.6 : y <= 2 ? 2.4 + y * 0.4 : 3.2 - (y - 3) * 0.12;
    const ixLim = Math.ceil(rx);
    const izLim = Math.ceil(rz);
    for (let dx = -ixLim; dx <= ixLim; dx += 1) {
      for (let dz = -izLim; dz <= izLim; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.05) continue;
        const isAmberGem = y >= 2 && y <= 5 && Math.abs(dx) <= 1 && Math.abs(dz) >= izLim - 1;
        if (isAmberGem) {
          setSafe(g, cx + dx, y, cz + dz, y === 3 || y === 4 ? PAL.amberGlow : PAL.amberMid, MAT_GLASS);
        } else {
          const bCol = y === 0
            ? PAL.brassHighlight
            : y === 7 || norm > 0.78
            ? PAL.brassBright
            : ((dx + y) & 1) === 0
            ? PAL.brassMid
            : PAL.brassDark;
          setSafe(g, cx + dx, y, cz + dz, bCol, MAT_BRASS);
        }
      }
    }
  }
  // 刀首右侧黄铜小挂环与短皮绳结（紧贴刀首无悬浮）
  for (let dy = 1; dy <= 4; dy += 1) {
    setSafe(g, cx + 4, dy, cz, PAL.brassBright, MAT_BRASS);
    setSafe(g, cx + 5, dy, cz, dy === 2 || dy === 3 ? PAL.leatherDark : PAL.brassMid, dy === 2 || dy === 3 ? MAT_LEATHER : MAT_BRASS);
  }

  // ---------------------------------------------------------------------------
  // 2. 花梨木与白鹿角拼接全龙骨握柄 + 正反双面波罗的海琥珀蛋面宝石（y = 7..27）
  // ---------------------------------------------------------------------------
  for (let y = 7; y <= 27; y += 1) {
    const t = (y - 7) / 20;
    // 人体工学掌腹微膨曲线
    const rx = 3.6 + Math.sin(t * Math.PI) * 0.85;
    const rz = 2.8 + Math.sin(t * Math.PI) * 0.65;
    const ixLim = Math.ceil(rx);
    const izLim = Math.ceil(rz);

    const isAntlerBolster = y <= 10 || y >= 24;
    const isBrassSpacer = y === 11 || y === 23;

    for (let dx = -ixLim; dx <= ixLim; dx += 1) {
      for (let dz = -izLim; dz <= izLim; dz += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.06) continue;

        // 露出的全龙骨大马士革钢芯（左右侧棱 dx = ±ixLim, dz = 0）
        const onFullTang = Math.abs(dz) === 0 && Math.abs(dx) >= ixLim - 1;
        if (onFullTang && !isBrassSpacer) {
          setSafe(g, cx + dx, y, cz + dz, (y & 1) === 0 ? PAL.damascusLight : PAL.damascusDark, MAT_STEEL);
          continue;
        }

        if (isBrassSpacer) {
          setSafe(g, cx + dx, y, cz + dz, Math.abs(dz) >= izLim - 1 ? PAL.brassHighlight : PAL.brassMid, MAT_BRASS);
          continue;
        }

        if (isAntlerBolster) {
          // 白鹿角护垫，带细密鹿角根纹
          const grain = ((dx * 3 + y * 5 + dz * 7) & 7) === 0;
          const aCol = grain ? PAL.antlerRoot : Math.abs(dz) >= izLim - 1 ? PAL.antlerIvory : PAL.antlerMid;
          setSafe(g, cx + dx, y, cz + dz, aCol, MAT_ANTLER);
          continue;
        }

        // 正反双面波罗的海琥珀蛋面宝石（中心 y = 17, dx in -2..2, dy in -4..4）
        const adx = dx / 2.3;
        const ady = (y - 17) / 4.4;
        const aR2 = adx * adx + ady * ady;
        const onFrontBack = Math.abs(dz) >= izLim - 1;

        if (onFrontBack && aR2 <= 1.25) {
          if (aR2 > 0.86) {
            // 琥珀外圈黄铜包边镶口
            setSafe(g, cx + dx, y, cz + dz, PAL.brassBright, MAT_BRASS);
          } else if (aR2 <= 0.18) {
            // 琥珀内部温润微光松脂核
            setSafe(g, cx + dx, y, cz + dz, PAL.amberCore, MAT_RUNE);
          } else {
            const ambCol = aR2 < 0.45 ? PAL.amberGlow : aR2 < 0.7 ? PAL.amberBright : PAL.amberMid;
            setSafe(g, cx + dx, y, cz + dz, ambCol, MAT_GLASS);
          }
          // 蛋面宝石向外微凸 1 格增强宝石圆润立体感
          if (aR2 <= 0.55) {
            const sgnZ = dz >= 0 ? 1 : -1;
            setSafe(g, cx + dx, y, cz + sgnZ * (izLim + 1), aR2 <= 0.22 ? PAL.amberGlow : PAL.amberBright, MAT_GLASS);
          }
          continue;
        }

        // 花梨木掌片与三枚黄铜穿心铆钉
        const isRivet = onFrontBack && dx === 0 && (y === 12 || y === 22);
        if (isRivet) {
          setSafe(g, cx + dx, y, cz + dz, PAL.brassHighlight, MAT_BRASS);
        } else {
          const woodGrain = Math.sin(y * 0.55 + dx * 0.9) > 0.35;
          const wCol = woodGrain ? PAL.roseWarm : ((y + dx) & 3) === 0 ? PAL.roseDeep : PAL.roseMid;
          setSafe(g, cx + dx, y, cz + dz, wCol, MAT_TIMBER);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 锻铜 S 形卷叶护手（y = 26..33，左侧微下弯护指、右侧微上挑格挡）
  // ---------------------------------------------------------------------------
  // 中央护手方座与上缘铜箍
  for (let y = 27; y <= 32; y += 1) {
    const hw = y === 29 || y === 30 ? 6 : 5;
    const hd = y === 29 || y === 30 ? 4 : 3;
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -hd; dz <= hd; dz += 1) {
        const isBevel = Math.abs(dx) === hw || Math.abs(dz) === hd || y === 27 || y === 32;
        const isCenterAmber = Math.abs(dx) <= 1 && (y === 29 || y === 30) && Math.abs(dz) === hd;
        if (isCenterAmber) {
          setSafe(g, cx + dx, y, cz + dz, PAL.amberBright, MAT_GLASS);
        } else {
          const col = isBevel ? PAL.brassBright : ((dx + y) & 1) === 0 ? PAL.brassMid : PAL.brassDark;
          setSafe(g, cx + dx, y, cz + dz, col, MAT_BRASS);
        }
      }
    }
  }
  // 左侧（-x，刃侧）向下卷叶护指支臂
  fillTube(
    g,
    [
      [cx - 4, 29, cz],
      [cx - 9, 28, cz],
      [cx - 12, 26, cz],
      [cx - 11, 24, cz],
    ],
    (seg, t) => (seg === 0 ? 2.1 - t * 0.2 : seg === 1 ? 1.8 - t * 0.3 : 1.4 - t * 0.4),
    (x, y, z, seg, t) => (seg === 2 ? PAL.brassHighlight : y >= 28 ? PAL.brassBright : PAL.brassDark),
    MAT_BRASS
  );
  // 右侧（+x，脊侧）向上卷叶格挡支臂
  fillTube(
    g,
    [
      [cx + 4, 30, cz],
      [cx + 9, 31, cz],
      [cx + 12, 33, cz],
      [cx + 11, 35, cz],
    ],
    (seg, t) => (seg === 0 ? 2.1 - t * 0.2 : seg === 1 ? 1.8 - t * 0.3 : 1.4 - t * 0.4),
    (x, y, z, seg, t) => (seg === 2 ? PAL.brassHighlight : y >= 31 ? PAL.brassBright : PAL.brassDark),
    MAT_BRASS
  );

  // ---------------------------------------------------------------------------
  // 4. 波纹大马士革钢锯背猎刃（y = 32..75，全长 44 格 ≈ 0.275m）
  //    -x 侧为微弧锋利主刃，+x 侧为五齿锯背 + 上段凹弧反刃刀尖（clip point）
  // ---------------------------------------------------------------------------
  for (let y = 32; y <= 75; y += 1) {
    const t = (y - 32) / 43;

    // 刃缘（-x）先略微外鼓成丰满猎肚，随后流畅收尖至 y = 75
    let xEdge;
    if (y <= 56) {
      xEdge = -5 - Math.round(Math.sin(((y - 32) / 24) * Math.PI * 0.85) * 1.2);
    } else {
      const k = (y - 56) / 19;
      xEdge = Math.round(-6 * (1 - Math.pow(k, 1.35)));
    }

    // 刀背（+x）前段平直厚实，y = 58 起切出经典林猎微凹反刃（clip point）收尖至 x = 0
    let xSpine;
    if (y <= 58) {
      xSpine = 4;
    } else {
      const k = (y - 58) / 17;
      xSpine = Math.max(xEdge, Math.round(4 * Math.pow(1 - k, 1.45)));
    }

    const bladeW = Math.max(1, xSpine - xEdge + 1);
    const maxThick = y >= 68 ? 1 : 2;

    for (let dx = xEdge; dx <= xSpine; dx += 1) {
      const fromEdge = dx - xEdge;
      const fromSpine = xSpine - dx;
      const halfZ = fromEdge === 0 ? 0 : fromEdge === 1 ? Math.min(1, maxThick) : maxThick;

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const az = Math.abs(dz);
        const onOuter = az === halfZ;

        // 嵌金与琥珀细血槽（y = 36..57，靠近脊侧内 2 格）
        const inFuller = onOuter && y >= 36 && y <= 57 && fromSpine === 2 && bladeW >= 6;
        if (inFuller) {
          const fCol = (y % 6 === 0) ? PAL.amberBright : PAL.brassMid;
          setSafe(g, cx + dx, y, cz + dz, fCol, (y % 6 === 0) ? MAT_GLASS : MAT_BRASS);
          continue;
        }

        // 大马士革折花钢波纹算法（有机水波折锻明暗层）
        const wave = Math.sin(y * 0.45 + dx * 0.85 + Math.sin(y * 0.16) * 1.8);
        let sCol = PAL.damascusMid;
        if (fromEdge === 0 || (y >= 62 && fromSpine === 0)) {
          sCol = PAL.keenEdge;
        } else if (fromEdge === 1) {
          sCol = PAL.damascusLight;
        } else if (wave > 0.45) {
          sCol = PAL.damascusLight;
        } else if (wave > -0.15) {
          sCol = PAL.damascusMid;
        } else if (wave > -0.65) {
          sCol = PAL.damascusDark;
        } else {
          sCol = PAL.damascusVoid;
        }
        setSafe(g, cx + dx, y, cz + dz, sCol, MAT_STEEL);
      }
    }

    // 刀背五齿林用锯背锯齿（y = 38..57，每 4 格一齿锐利锯牙）
    if (y >= 38 && y <= 57) {
      const toothPhase = (y - 38) % 4;
      if (toothPhase === 0 || toothPhase === 1) {
        const tx = cx + xSpine + 1;
        setSafe(g, tx, y, cz, toothPhase === 1 ? PAL.keenEdge : PAL.damascusLight, MAT_STEEL);
        if (toothPhase === 0) {
          setSafe(g, tx, y, cz + 1, PAL.damascusDark, MAT_STEEL);
          setSafe(g, tx, y, cz - 1, PAL.damascusDark, MAT_STEEL);
        }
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

export const entryId = 'c9_wpn_amberinlay_hunter_dagger';
