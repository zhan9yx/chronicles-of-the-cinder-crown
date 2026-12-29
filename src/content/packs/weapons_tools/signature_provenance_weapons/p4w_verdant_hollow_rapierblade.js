/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_verdant_hollow_rapierblade.js
 * Phase 4 Part B 便携武器精雕：青纹镂空剑（c9_wpn_verdant_hollow_rapierblade）
 * 1.75m 人类单手轻灵花剑/细长剑比例（全长约 1.20m，双叶护手宽约 0.32m，VS = 1/128m），纯便携无底座/无陈列台。
 * 结构包含：脉银嵌翡翠水滴配重剑首、苔绿鹿皮螺旋缠绳握柄、
 * S 形鎏金雕叶护指弓与八肋真镂空立体花叶杯形护手（配不对称双叶横挡与碧玉主石）、
 * 以及脉银青钢折叠锻造的轻灵长刃（中段含三道真穿透菱格镂空减重窗、鎏金窗框与发光翠玉节结）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_wpn_verdant_hollow_rapierblade';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.3204, 1.2031, 0.164]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'rapier', 'longsword', 'veinsilver', 'hollow_blade', 'melee', 'provenance', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'rapier',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'forged_metal';
const MAT_GRIP = 'fur';
const MAT_WOOD = 'timber';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';

// 17 阶脉银青钢、雕叶鎏金、翠枝碧玉与苔绿鹿皮色板（全整数 RGB）
const PAL = Object.freeze({
  // 脉银与青钢折叠刃身（metallic_forged）
  silverEdge: 0xeef9f4,
  veinsilverBright: 0xc4e3d8,
  verdantSteel: 0x7ba899,
  emeraldSteel: 0x457365,
  deepEmeraldSteel: 0x26453c,
  // 雕叶鎏金护手与镂空窗框（metallic_forged）
  goldBright: 0xf0d584,
  goldMid: 0xc9a855,
  goldDeep: 0x8c702e,
  goldShadow: 0x5c481c,
  // 翠枝碧玉宝石与发光节结（translucent_crystal / emissive_rune）
  jadeDeep: 0x166e3d,
  jadeMid: 0x26a65b,
  jadeBright: 0x56db8b,
  jadeGlow: 0x99ffbe,
  // 苔绿鹿皮缠绳握柄与硬木芯
  deerLight: 0x67804a,
  deerMid: 0x4c6136,
  deerDark: 0x2c381e,
  woodCore: 0x7d573a,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * 3D 连续扫描管体，用于护指弓、杯形护手八道叶肋与双叶横挡的 6-连通成型。
 */
function sweepTube3D(g, pts, rx0, rz0, rx1, rz1, colorFn, mat = MAT_FORGED, stepsPerSeg = 22) {
  const segs = pts.length - 1;
  for (let s = 0; s < segs; s += 1) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    for (let k = 0; k <= stepsPerSeg; k += 1) {
      const lt = k / stepsPerSeg;
      const gt = (s + lt) / segs;
      const px = x0 + (x1 - x0) * lt;
      const py = y0 + (y1 - y0) * lt;
      const pz = z0 + (z1 - z0) * lt;
      const rx = rx0 + (rx1 - rx0) * gt;
      const rz = rz0 + (rz1 - rz0) * gt;
      const ry = Math.max(0.85, (rx + rz) * 0.45);
      for (let ix = Math.floor(px - rx - 0.5); ix <= Math.ceil(px + rx + 0.5); ix += 1) {
        for (let iy = Math.floor(py - ry - 0.5); iy <= Math.ceil(py + ry + 0.5); iy += 1) {
          for (let iz = Math.floor(pz - rz - 0.5); iz <= Math.ceil(pz + rz + 0.5); iz += 1) {
            const dx = (ix - px) / Math.max(0.5, rx);
            const dy = (iy - py) / Math.max(0.5, ry);
            const dz = (iz - pz) / Math.max(0.5, rz);
            if (dx * dx + dy * dy + dz * dz <= 1.05) {
              const col = typeof colorFn === 'function' ? colorFn(ix, iy, iz, gt) : colorFn;
              setV(g, ix, iy, iz, col, mat);
            }
          }
        }
      }
    }
  }
}

/**
 * 构建脉银与碧玉水滴配重剑首（y = 0..12）。
 */
function buildTeardropPommel(g, cx, cz) {
  const profile = [
    [0, 1.8, 1.8],
    [2, 3.0, 2.8],
    [5, 4.2, 3.8],
    [8, 3.8, 3.5],
    [10, 2.9, 2.6],
    [12, 2.3, 2.1],
  ];

  for (let y = 0; y <= 12; y += 1) {
    let rx = 2.3;
    let rz = 2.1;
    for (let i = 0; i < profile.length - 1; i += 1) {
      const [y0, rx0, rz0] = profile[i];
      const [y1, rx1, rz1] = profile[i + 1];
      if (y >= y0 && y <= y1) {
        const t = (y - y0) / Math.max(1, y1 - y0);
        rx = rx0 + (rx1 - rx0) * t;
        rz = rz0 + (rz1 - rz0) * t;
        break;
      }
    }
    for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x += 1) {
      for (let z = Math.floor(cz - rz - 0.5); z <= Math.ceil(cz + rz + 0.5); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        if (dx * dx + dz * dz > 1.04) continue;
        let col = PAL.veinsilverBright;
        if (y === 0 || y === 1) col = PAL.goldDeep;
        else if (y === 5 || y === 6) col = Math.abs(x - cx) >= 3 ? PAL.goldBright : PAL.goldMid;
        else if (y >= 11) col = PAL.goldMid;
        else col = ((x + y) & 1) === 0 ? PAL.veinsilverBright : PAL.verdantSteel;
        setV(g, x, y, z, col, MAT_FORGED);
      }
    }
  }

  // 双面碧玉水滴晶核（y = 4..8, z = cz ± 4）
  for (const sz of [-1, 1]) {
    const zFace = cz + sz * 4;
    for (let y = 4; y <= 8; y += 1) {
      for (let x = cx - 1; x <= cx + 1; x += 1) {
        if (Math.abs(x - cx) === 1 && (y === 4 || y === 8)) continue;
        if (x === cx && (y === 5 || y === 6)) {
          setV(g, x, y, zFace, PAL.jadeGlow, MAT_RUNE);
        } else {
          setV(g, x, y, zFace, PAL.jadeMid, MAT_CRYSTAL);
        }
      }
    }
  }
}

/**
 * 构建苔绿鹿皮螺旋缠绳握柄（y = 12..34）。
 */
function buildDeerhideGrip(g, cx, cz) {
  for (let y = 12; y <= 34; y += 1) {
    const t = (y - 12) / 22;
    const swell = Math.sin(Math.PI * t) * 0.35;
    const rx = 2.35 + swell;
    const rz = 2.05 + swell * 0.7;
    const isEndCap = y === 12 || y === 13 || y === 33 || y === 34;

    for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x += 1) {
      for (let z = Math.floor(cz - rz - 0.5); z <= Math.ceil(cz + rz + 0.5); z += 1) {
        const erx = isEndCap ? rx + 0.35 : rx;
        const erz = isEndCap ? rz + 0.35 : rz;
        const dx = (x - cx) / erx;
        const dz = (z - cz) / erz;
        if (dx * dx + dz * dz > 1.04) continue;

        if (isEndCap) {
          setV(g, x, y, z, (y === 12 || y === 34) ? PAL.goldDeep : PAL.goldBright, MAT_FORGED);
        } else {
          // 鹿皮斜向防滑缠绳与金丝嵌线
          const spiral = ((y + Math.round((x - cx) * 0.85)) % 4 + 4) % 4;
          if (spiral === 0 && (y % 8 === 0 || y % 8 === 4)) {
            setV(g, x, y, z, PAL.goldMid, MAT_FORGED);
          } else if (spiral === 0) {
            setV(g, x, y, z, PAL.deerDark, MAT_GRIP);
          } else if (spiral === 2) {
            setV(g, x, y, z, PAL.deerLight, MAT_GRIP);
          } else {
            const isCore = Math.abs(x - cx) < 1.2 && Math.abs(z - cz) < 1.2;
            setV(g, x, y, z, isCore ? PAL.woodCore : PAL.deerMid, isCore ? MAT_WOOD : MAT_GRIP);
          }
        }
      }
    }
  }
}

/**
 * 构建 S 形鎏金雕叶护指弓、八肋真镂空立体花叶杯形护手与不对称双叶横挡（y = 10..50）。
 */
function buildBotanicalCupHilt(g, cx, cz) {
  // 1. S 形雕叶护指弓（自剑首上沿绕至杯形护手外缘，+X 侧）
  sweepTube3D(
    g,
    [
      [cx + 2.5, 11, cz],
      [cx + 9.5, 15, cz],
      [cx + 13.5, 24, cz],
      [cx + 12.5, 34, cz],
      [cx + 9.5, 41, cz],
    ],
    1.25,
    1.25,
    1.15,
    1.15,
    (x, y, z, t) => (t > 0.35 && t < 0.7 ? PAL.goldBright : PAL.goldMid),
    MAT_FORGED,
    22
  );

  // 2. 杯形护手底部实心底托（y = 33..37）与中央护刃支柱（y = 34..47）
  for (let y = 33; y <= 37; y += 1) {
    const r = 3.2 + (y - 33) * 0.95;
    for (let x = Math.floor(cx - r - 0.5); x <= Math.ceil(cx + r + 0.5); x += 1) {
      for (let z = Math.floor(cz - r - 0.5); z <= Math.ceil(cz + r + 0.5); z += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d <= r && (y <= 35 || d >= r - 1.8 || d <= 2.4)) {
          setV(g, x, y, z, d > r - 1.3 ? PAL.goldBright : PAL.goldDeep, MAT_FORGED);
        }
      }
    }
  }
  // 中央实心青钢护刃柱（确保柄与刃实心连通）
  for (let y = 34; y <= 48; y += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      for (let z = cz - 2; z <= cz + 2; z += 1) {
        if (Math.abs(x - cx) === 2 && Math.abs(z - cz) === 2) continue;
        setV(g, x, y, z, Math.abs(z - cz) === 2 ? PAL.emeraldSteel : PAL.deepEmeraldSteel, MAT_FORGED);
      }
    }
  }

  // 3. 八道真镂空雕叶肋骨拱弧（周向每 45° 一道，形成透空花叶笼杯）
  for (let i = 0; i < 8; i += 1) {
    const rad = (i * Math.PI) / 4;
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const isCardinal = (i % 2) === 0;
    sweepTube3D(
      g,
      [
        [cx + c * 4.5, 36, cz + s * 4.5],
        [cx + c * 8.2, 41, cz + s * 8.2],
        [cx + c * 9.5, 46.5, cz + s * 9.5],
      ],
      isCardinal ? 1.15 : 0.95,
      isCardinal ? 1.15 : 0.95,
      0.95,
      0.95,
      (x, y, z, t) => (isCardinal ? (t > 0.6 ? PAL.goldBright : PAL.goldMid) : PAL.veinsilverBright),
      MAT_FORGED,
      14
    );
  }

  // 4. 杯形护手中腰脉银环（y = 41）与顶部鎏金花冠口沿（y = 47）
  for (const [ry, radR, colRing] of [[41, 8.2, PAL.veinsilverBright], [47, 9.5, PAL.goldBright]]) {
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = cx + Math.cos(rad) * radR;
      const pz = cz + Math.sin(rad) * radR;
      setV(g, px, ry, pz, colRing, MAT_FORGED);
      setV(g, px, ry - 1, pz, ry === 47 ? PAL.goldMid : PAL.verdantSteel, MAT_FORGED);
    }
  }

  // 5. 前后杯壁碧玉主石徽记（z = cz ± 9, y = 40..44）
  for (const sz of [-1, 1]) {
    const zBoss = cz + sz * 9;
    for (let y = 40; y <= 44; y += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        const md = Math.abs(x - cx) + Math.abs(y - 42);
        if (md > 2) continue;
        if (md === 0) setV(g, x, y, zBoss, PAL.jadeGlow, MAT_RUNE);
        else if (md === 1) setV(g, x, y, zBoss, PAL.jadeBright, MAT_RUNE);
        else setV(g, x, y, zBoss, PAL.jadeDeep, MAT_CRYSTAL);
      }
    }
  }

  // 6. 左右对称微 S 形鎏金雕叶横挡（x = cx ± 4 .. cx ± 19）
  for (const s of [-1, 1]) {
    sweepTube3D(
      g,
      [
        [cx + s * 4, 41, cz],
        [cx + s * 11, 41.5, cz],
        [cx + s * 16.5, 43.5 + s * 1.5, cz],
        [cx + s * 19.5, 46.0 + s * 2.0, cz],
      ],
      1.6,
      1.3,
      0.8,
      0.8,
      (x, y, z, t) => (t > 0.72 ? PAL.goldBright : (t > 0.35 ? PAL.goldMid : PAL.goldShadow)),
      MAT_FORGED,
      18
    );
  }
}

/**
 * 构建脉银青钢折叠轻灵长刃（y = 45..153），含三道真穿透菱格镂空减重窗与发光翠玉节结。
 */
function buildHollowRapierBlade(g, cx, cz) {
  const yStart = 45;
  const yTip = 153;
  const totalLen = yTip - yStart;

  // 三道真镂空菱格窗的中心高度与半高
  const windows = [
    { cy: 59, hy: 4.5 },
    { cy: 74, hy: 4.5 },
    { cy: 89, hy: 4.2 },
  ];

  for (let y = yStart; y <= yTip; y += 1) {
    const t = (y - yStart) / totalLen; // 0..1
    let halfW;
    if (t < 0.48) {
      // 下半镂空宽腹段（halfW: 6.2 -> 5.0）
      halfW = 6.2 - (t / 0.48) * 1.2;
    } else {
      // 上半轻灵细剑锥锋段（平滑收尖至 0）
      const u = (t - 0.48) / 0.52;
      halfW = 5.0 * Math.pow(1 - u, 1.18);
    }
    const iw = Math.round(halfW);
    const inUpperFuller = y >= 97 && y <= 126;

    // 检查当前 y 是否落入镂空窗区域
    let winMatch = null;
    for (const w of windows) {
      const dy = Math.abs(y - w.cy);
      if (dy <= w.hy + 1.5) {
        winMatch = { dy, hy: w.hy };
        break;
      }
    }

    for (let dx = -iw; dx <= iw; dx += 1) {
      const x = cx + dx;
      const adx = Math.abs(dx);
      const fracX = iw > 0 ? adx / iw : 0;

      // 判断是否位于真穿透菱格镂空孔洞内（直接跳过写入，形成真正 3D 透空！）
      if (winMatch && winMatch.dy <= winMatch.hy) {
        const holeHalfX = (1 - winMatch.dy / (winMatch.hy + 0.5)) * 2.1;
        if (adx <= holeHalfX) {
          continue;
        }
      }

      // 横截面厚度（轻灵菱面截面）
      let maxDz;
      if (iw === 0) {
        maxDz = 0;
      } else if (t > 0.88) {
        maxDz = adx === 0 ? 1 : 0;
      } else if (adx <= 1) {
        maxDz = inUpperFuller && adx === 0 ? 1 : 2;
      } else if (fracX < 0.62) {
        maxDz = t < 0.65 ? 2 : 1;
      } else if (fracX < 0.85) {
        maxDz = 1;
      } else {
        maxDz = 0;
      }

      // 判断是否为镂空窗的鎏金菱格包框
      const isWinFrame =
        winMatch !== null &&
        adx <= Math.ceil((1 - Math.min(winMatch.dy, winMatch.hy) / (winMatch.hy + 1.5)) * 2.1) + 1;

      for (let dz = -maxDz; dz <= maxDz; dz += 1) {
        const z = cz + dz;
        const adz = Math.abs(dz);

        let col = PAL.verdantSteel;
        let mat = MAT_FORGED;

        if (iw === 0 || adx === iw) {
          // 极亮脉银锋刃
          col = PAL.silverEdge;
        } else if (isWinFrame && adz >= maxDz - 1) {
          // 镂空窗外圈雕叶鎏金包框
          col = adz === maxDz ? PAL.goldBright : PAL.goldMid;
        } else if (fracX >= 0.72) {
          // 脉银刃坡
          col = ((y & 3) === 0 && adz === 0) ? PAL.silverEdge : PAL.veinsilverBright;
        } else if (inUpperFuller && adx === 0 && adz === maxDz) {
          // 上半剑身深青钢血槽
          col = PAL.deepEmeraldSteel;
        } else if (!inUpperFuller && !winMatch && adx === 0 && adz === maxDz) {
          // 剑脊中线脉银高光棱
          col = PAL.veinsilverBright;
        } else {
          col = adz === maxDz ? PAL.verdantSteel : PAL.emeraldSteel;
        }

        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 三道镂空窗之间的发光翠玉叶节嵌饰（y = 52, 66..67, 81..82, 95）
  for (const ny of [52, 66, 81, 95]) {
    for (const sz of [-1, 1]) {
      setV(g, cx, ny, cz + sz * 2, PAL.jadeGlow, MAT_RUNE);
      setV(g, cx - 1, ny, cz + sz, PAL.jadeMid, MAT_CRYSTAL);
      setV(g, cx + 1, ny, cz + sz, PAL.jadeMid, MAT_CRYSTAL);
      setV(g, cx, ny + 1, cz + sz * 2, PAL.jadeBright, MAT_RUNE);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(48, 160, 26, VS));
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
  const cx = 24;
  const cz = 13;

  // 1. 接地脉银嵌翡翠水滴配重剑首（y = 0..12）
  buildTeardropPommel(g, cx, cz);

  // 2. 苔绿鹿皮螺旋缠绳握柄（y = 12..34）
  buildDeerhideGrip(g, cx, cz);

  // 3. S 形雕叶护指弓、八肋真镂空立体花叶杯形护手与不对称双叶横挡（y = 10..50）
  buildBotanicalCupHilt(g, cx, cz);

  // 4. 脉银青钢折叠轻灵长刃与三道真穿透菱格镂空减重窗（y = 45..153）
  buildHollowRapierBlade(g, cx, cz);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export default build;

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

export const entryId = 'c9_wpn_verdant_hollow_rapierblade';
