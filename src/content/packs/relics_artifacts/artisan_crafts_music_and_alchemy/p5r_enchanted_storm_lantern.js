/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_enchanted_storm_lantern.js
 * Phase 5 工匠珍品微体素精雕：附魔风暴提灯（c8_art_enchanted_storm_lantern）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地厚重防风锻铜八角灯座（y=0 稳固着地）、四根镂空护笼锻铜秘银灯柱与防风透光灯壁、
 * 经 g.clear() 精准挖空的透空灯腔与中央多棱蓝金附魔电弧晶芯（配秘银聚焦爪与弧形电纹），
 * 顶部通风尖顶烟帽（含镂空排气槽）与拱形锻铜皮裹提环，
 * 善用 metallic_forged、emissive_rune、translucent_crystal 与 glass_window，保证 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_art_enchanted_storm_lantern';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.2422, 0.4609, 0.2422]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['artisan_craft', 'storm_lantern', 'lantern', 'enchanted', 'light_source', 'relic', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  subcategory: 'enchanted_storm_lantern',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_EMISSIVE = 'emissive_rune';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_GLASS = 'glass_window';

// 20 阶防风锻铜、秘银灯架、蓝金附魔电弧晶芯、风暴灯玻与皮裹提手色板（全整数 RGB）
const PAL = Object.freeze({
  // 防风锻铜灯座与尖顶烟帽（metallic_forged）
  bronzeSpec: 0xf5c878,
  bronzeBright: 0xd99b43,
  bronzeMid: 0xa66a24,
  bronzeDark: 0x6b4014,
  bronzeDeep: 0x3d220a,
  // 秘银护笼与符文镶环（metallic_forged）
  mithrilSpec: 0xf0f6ff,
  mithrilBright: 0xc4d4eb,
  mithrilMid: 0x8296b5,
  mithrilDark: 0x485873,
  // 蓝金附魔电弧晶芯（emissive_rune）
  arcCore: 0xf0ffff,
  arcCyan: 0x5eeeff,
  arcAzure: 0x2699ff,
  arcGoldBright: 0xffe46b,
  arcGoldMid: 0xf5a822,
  // 晶体外棱与风暴防风玻璃
  crystalBlue: 0x3b7be0,
  stormGlass: 0x9cd6f0,
  // 深铁排气格与提环皮裹握把
  ironSoot: 0x1e222b,
  leatherDark: 0x381e12,
  leatherWarm: 0x5c3420,
  verdigris: 0x3b7868,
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

function octDist(dx, dz) {
  return Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.7071);
}

/**
 * 构建厚重防风锻铜八角灯座与底缘铜绿包浆（y = 0..11，稳固着地 y = 0）。
 */
function buildOctagonalStormBase(g, cx, cz) {
  for (let y = 0; y <= 11; y += 1) {
    let r = 15.2;
    if (y === 0 || y === 1) r = 15.8;
    else if (y <= 3) r = 14.8;
    else if (y <= 5) r = 13.6;
    else if (y <= 8) r = 12.6;
    else if (y === 9) r = 13.4;
    else r = 12.8;

    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;

        const isOuter = od > r - 1.5;
        const isMithrilBand = (y === 4 || y === 9) && od > r - 1.3;
        const isVentSlot = (y === 6 || y === 7) && isOuter && (Math.abs(dx) <= 2 || Math.abs(dz) <= 2);
        const isCornerRib = isOuter && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1.2;

        if (isVentSlot) {
          setV(g, cx + dx, y, cz + dz, PAL.ironSoot, MAT_SOLID);
        } else if (isMithrilBand) {
          setV(g, cx + dx, y, cz + dz, y === 9 ? PAL.mithrilSpec : PAL.mithrilBright, MAT_FORGED);
        } else if (isCornerRib) {
          setV(g, cx + dx, y, cz + dz, y <= 2 ? PAL.bronzeDark : PAL.bronzeSpec, MAT_FORGED);
        } else if (y === 11 && od < 9.5) {
          const isRing = od > 7.5 || od < 4.2;
          setV(g, cx + dx, y, cz + dz, isRing ? PAL.mithrilBright : PAL.mithrilMid, MAT_FORGED);
        } else if (y === 2 && isOuter && ((dx + dz) & 3) === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.verdigris, MAT_SOLID);
        } else {
          const col = y === 0
            ? PAL.bronzeDeep
            : (isOuter ? (y >= 9 ? PAL.bronzeBright : PAL.bronzeMid) : PAL.bronzeDark);
          setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建镂空灯腔（先筑壳后 g.clear() 挖空）、四根护笼锻铜秘银灯柱、交叉护网与防风玻璃壁（y = 12..36）。
 */
function buildCageAndChamber(g, cx, cz) {
  // 1. 先搭建八角防风玻璃灯筒外壳并用 g.clear() 精准挖空内部气腔
  for (let y = 12; y <= 36; y += 1) {
    const rOut = 10.6;
    const rIn = 9.4;
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dz = -11; dz <= 11; dz += 1) {
        const od = octDist(dx, dz);
        if (od <= rOut) {
          if (od >= rIn) {
            setV(g, cx + dx, y, cz + dz, PAL.stormGlass, MAT_GLASS);
          } else {
            clearV(g, cx + dx, y, cz + dz);
          }
        }
      }
    }
  }

  // 2. 四根镂空防风护笼锻铜秘银角柱（cx ± 9, cz ± 9，y = 10..38）
  const corners = [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ];
  for (const [ox, oz] of corners) {
    for (let y = 10; y <= 38; y += 1) {
      const isCollar = y === 13 || y === 24 || y === 35;
      const rad = isCollar ? 2.2 : 1.5;
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.hypot(dx, dz) > rad) continue;
          const isOuterFace = Math.hypot(ox + dx, oz + dz) > Math.hypot(ox, oz);
          let col = PAL.bronzeMid;
          if (isCollar) {
            col = isOuterFace ? PAL.mithrilSpec : PAL.mithrilBright;
          } else if (isOuterFace) {
            col = PAL.bronzeSpec;
          } else {
            col = PAL.bronzeDark;
          }
          setV(g, cx + ox + dx, y, cz + oz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 3. 护笼中腰环箍（y = 24）与四面外侧菱形秘银防风护筋（步进填实确保 6-连通）
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dz = -12; dz <= 12; dz += 1) {
      const od = octDist(dx, dz);
      if (od >= 10.6 && od <= 11.7) {
        setV(g, cx + dx, 24, cz + dz, od > 11.2 ? PAL.mithrilBright : PAL.bronzeMid, MAT_FORGED);
      }
    }
  }
  for (let s = -8; s <= 8; s += 1) {
    const yUp = 24 + Math.round(Math.abs(s) * 1.15);
    const yDn = 24 - Math.round(Math.abs(s) * 1.15);
    for (const dy of [0, 1]) {
      if (yUp + dy <= 35) {
        setV(g, cx + s, yUp + dy, cz + 11, PAL.mithrilMid, MAT_FORGED);
        setV(g, cx + s, yUp + dy, cz - 11, PAL.mithrilMid, MAT_FORGED);
        setV(g, cx + 11, yUp + dy, cz + s, PAL.mithrilMid, MAT_FORGED);
        setV(g, cx - 11, yUp + dy, cz + s, PAL.mithrilMid, MAT_FORGED);
      }
      if (yDn - dy >= 13) {
        setV(g, cx + s, yDn - dy, cz + 11, PAL.mithrilMid, MAT_FORGED);
        setV(g, cx + s, yDn - dy, cz - 11, PAL.mithrilMid, MAT_FORGED);
        setV(g, cx + 11, yDn - dy, cz + s, PAL.mithrilMid, MAT_FORGED);
        setV(g, cx - 11, yDn - dy, cz + s, PAL.mithrilMid, MAT_FORGED);
      }
    }
  }
}

/**
 * 构建悬浮于镂空灯腔中央的多棱蓝金附魔电弧晶芯、上下发射杯与 6-连通秘银聚焦爪（y = 12..36）。
 */
function buildStormArcCrystalCore(g, cx, cz) {
  const midY = 24.5;

  // 1. 底部与顶部秘银发射座杯（y = 12..15 与 y = 34..36，稳固 6-连通连接灯座与顶盖）
  for (let y = 12; y <= 15; y += 1) {
    const r = y === 12 ? 4.8 : (y === 13 ? 3.8 : (y === 14 ? 2.6 : 1.6));
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const isArc = y >= 14 && d <= 1.6;
        setV(g, cx + dx, y, cz + dz, isArc ? PAL.arcGoldBright : (d > r - 1.2 ? PAL.mithrilBright : PAL.bronzeMid), isArc ? MAT_EMISSIVE : MAT_FORGED);
      }
    }
  }
  for (let y = 34; y <= 36; y += 1) {
    const r = y === 36 ? 4.4 : (y === 35 ? 3.2 : 1.8);
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const isArc = y === 34 && d <= 1.6;
        setV(g, cx + dx, y, cz + dz, isArc ? PAL.arcGoldBright : PAL.mithrilBright, isArc ? MAT_EMISSIVE : MAT_FORGED);
      }
    }
  }

  // 2. 四向 6-连通阶梯秘银聚焦爪（自底杯外扩再收合托住晶芯腰部）
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (const [dxD, dzD] of dirs) {
    let prevR = 3;
    for (let i = 0; i <= 7; i += 1) {
      const t = i / 7;
      const curR = Math.round(3 + Math.sin(t * Math.PI) * 3.0);
      const yLo = 13 + i;
      const yHi = 36 - i;
      const rMin = Math.min(prevR, curR);
      const rMax = Math.max(prevR, curR);
      for (let r = rMin; r <= rMax; r += 1) {
        const isTip = i >= 6;
        setV(g, cx + dxD * r, yLo, cz + dzD * r, isTip ? PAL.arcGoldBright : PAL.mithrilBright, isTip ? MAT_EMISSIVE : MAT_FORGED);
        setV(g, cx + dxD * r, yHi, cz + dzD * r, isTip ? PAL.arcGoldBright : PAL.mithrilBright, isTip ? MAT_EMISSIVE : MAT_FORGED);
      }
      prevR = curR;
    }
  }

  // 3. 多棱双尖蓝金附魔风暴晶芯（y = 15..34，八棱菱锥体，上下顶点与发射杯实心 6-连通）
  for (let y = 15; y <= 34; y += 1) {
    const ny = (y - midY) / 9.8;
    const r = Math.max(1.2, 5.4 * (1 - Math.abs(ny) * 0.80));
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;

        const ang = Math.atan2(dz, dx);
        const spiral = Math.sin(ang * 2 + y * 0.55);
        const isGoldArc = Math.abs(spiral) > 0.84 && od > r - 1.3;
        const isCore = od < r * 0.48 && Math.abs(ny) < 0.72;
        const isFacetRidge = Math.abs(Math.sin(ang * 4)) < 0.16 && od > r - 1.2;

        if (isCore) {
          setV(g, cx + dx, y, cz + dz, PAL.arcCore, MAT_EMISSIVE);
        } else if (isGoldArc) {
          setV(g, cx + dx, y, cz + dz, ((y & 1) === 0) ? PAL.arcGoldBright : PAL.arcGoldMid, MAT_EMISSIVE);
        } else if (isFacetRidge) {
          setV(g, cx + dx, y, cz + dz, PAL.arcCyan, MAT_EMISSIVE);
        } else if (od > r - 1.1) {
          setV(g, cx + dx, y, cz + dz, Math.abs(ny) > 0.65 ? PAL.arcCyan : PAL.crystalBlue, Math.abs(ny) > 0.65 ? MAT_EMISSIVE : MAT_CRYSTAL);
        } else {
          setV(g, cx + dx, y, cz + dz, PAL.arcAzure, MAT_EMISSIVE);
        }
      }
    }
  }

  // 4. 环绕晶芯腰部的水平秘银符文约束环（与四向聚焦爪及晶芯实心 6-连通）
  for (let a = 0; a < 96; a += 1) {
    const rad = (a / 96) * Math.PI * 2;
    const rx = Math.round(Math.cos(rad) * 6.0);
    const rz = Math.round(Math.sin(rad) * 6.0);
    const isSpark = (a % 12 === 0);
    setV(g, cx + rx, 24, cz + rz, isSpark ? PAL.arcGoldBright : PAL.mithrilSpec, isSpark ? MAT_EMISSIVE : MAT_FORGED);
    setV(g, cx + rx, 25, cz + rz, isSpark ? PAL.arcCyan : PAL.bronzeSpec, isSpark ? MAT_EMISSIVE : MAT_FORGED);
  }
  // 四向细桥连接晶芯中腰与外约束环
  for (const [dxD, dzD] of dirs) {
    for (let r = 4; r <= 6; r += 1) {
      setV(g, cx + dxD * r, 24, cz + dzD * r, PAL.arcGoldMid, MAT_EMISSIVE);
    }
  }
}

/**
 * 构建顶部通气尖顶烟帽（含 g.clear() 镂空烟道与排气槽）与拱形锻铜皮裹提环（y = 36..57）。
 */
function buildVentilatedCapAndHandle(g, cx, cz) {
  // 1. 阶梯八角防风檐冠与通风尖顶烟帽（y = 36..51）
  for (let y = 36; y <= 51; y += 1) {
    let r = 13.8;
    if (y === 36) r = 13.4;
    else if (y === 37) r = 14.5;
    else if (y === 38) r = 13.2;
    else if (y <= 42) r = 11.4 - (y - 38) * 1.1;
    else if (y <= 46) r = 6.2;
    else if (y <= 49) r = 7.4 - (y - 46) * 1.8;
    else r = 2.0 - (y - 49) * 0.6;

    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      for (let dz = -Math.ceil(r); dz <= Math.ceil(r); dz += 1) {
        const od = octDist(dx, dz);
        if (od > r) continue;

        const isVentNeck = y >= 43 && y <= 45;
        if (isVentNeck && od < r - 1.6) {
          clearV(g, cx + dx, y, cz + dz);
          continue;
        }
        if (isVentNeck && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)) {
          clearV(g, cx + dx, y, cz + dz);
          continue;
        }

        const isOuter = od > r - 1.4;
        const isMithrilRim = (y === 37 || y === 42 || y === 47 || y >= 50) && isOuter;
        const isCornerRib = isOuter && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1.2;

        if (y === 51) {
          setV(g, cx + dx, y, cz + dz, PAL.mithrilSpec, MAT_FORGED);
        } else if (isMithrilRim) {
          setV(g, cx + dx, y, cz + dz, y === 37 || y >= 50 ? PAL.mithrilSpec : PAL.mithrilBright, MAT_FORGED);
        } else if (isCornerRib) {
          setV(g, cx + dx, y, cz + dz, PAL.bronzeSpec, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz + dz, isOuter ? PAL.bronzeMid : PAL.bronzeDeep, MAT_FORGED);
        }
      }
    }
  }

  // 2. 顶部拱形锻铜提环（自左右檐耳 cx ± 11, y = 39 弧形越过尖顶至 y = 57，顶冠裹防滑皮革）
  for (const side of [-1, 1]) {
    for (let oy = -1; oy <= 2; oy += 1) {
      for (let oz = -1; oz <= 1; oz += 1) {
        setV(g, cx + side * 11, 39 + oy, cz + oz, oy === 2 ? PAL.mithrilSpec : PAL.bronzeBright, MAT_FORGED);
      }
    }
  }
  const archSteps = 64;
  for (let i = 0; i <= archSteps; i += 1) {
    const ang = (i / archSteps) * Math.PI;
    const px = cx + Math.cos(ang) * 11.4;
    const py = 40.5 + Math.sin(ang) * 16.5;
    const isLeatherGrip = Math.abs(ang - Math.PI * 0.5) < 0.36;
    const thick = isLeatherGrip ? 1.5 : 1.05;

    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (Math.hypot(ox, oy, oz) > thick) continue;
          if (isLeatherGrip) {
            const band = ((Math.round(px) & 1) === 0);
            setV(g, px + ox, py + oy, cz + oz, band ? PAL.leatherWarm : PAL.leatherDark, MAT_SOLID);
          } else {
            const col = oy > 0 ? PAL.bronzeSpec : PAL.bronzeMid;
            setV(g, px + ox, py + oy, cz + oz, col, MAT_FORGED);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(40, 62, 40, VS));
  const cx = 20;
  const cz = 20;

  // 1. 贴地防风锻铜八角灯座（y = 0..11）
  buildOctagonalStormBase(g, cx, cz);

  // 2. 镂空灯腔、四根护笼锻铜秘银灯柱与防风灯玻（y = 10..38）
  buildCageAndChamber(g, cx, cz);

  // 3. 悬浮多棱蓝金附魔电弧晶芯、上下发射杯与 6-连通秘银聚焦爪（y = 12..36）
  buildStormArcCrystalCore(g, cx, cz);

  // 4. 通风尖顶烟帽（镂空通气槽）与拱形锻铜皮裹提环（y = 36..57）
  buildVentilatedCapAndHandle(g, cx, cz);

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

export const entryId = 'c8_art_enchanted_storm_lantern';
export const kineticParts = Object.freeze([]);
