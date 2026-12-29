/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_redbronze_smelt_greatsword.js
 * Phase 4 Part B 便携武器精雕：赤铜熔巨剑（c9_wpn_redbronze_smelt_greatsword）
 * 1.75m 人类双手巨剑比例（全长约 1.58m，炉角横挡宽约 0.49m，VS = 1/80m），纯便携无底座/无陈列台。
 * 结构包含：坩埚轮形赤铜黄铜配重剑首、耐火石棉皮条缠绕双手长柄与黄铜束腰环、
 * 嵌熔核火眼的锻砧赤铜上翘炉角横挡、耐火皮缠绕半剑握段与双前掠格挡钩、
 * 以及高锡赤铜包覆乌钢重芯的巨阔双刃剑身（含双面暗红发光导热火槽与赤铜寒光剑锋）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c9_wpn_redbronze_smelt_greatsword';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.4875, 1.575, 0.1375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'greatsword', 'sword', 'two_handed', 'bimetallic', 'melee', 'provenance', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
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
const MAT_SOLID = 'fur';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_RUNE = 'emissive_rune';

// 19 阶高锡赤铜、乌钢重芯、深炉黄铜、熔核火纹与耐火石棉皮色板（全整数 RGB）
const PAL = Object.freeze({
  // 高锡赤铜与锻白铜锋（metallic_forged）
  copperEdge: 0xf2dfd3,
  redBronzeBright: 0xe08454,
  redBronzeMid: 0xc96438,
  redBronzeDeep: 0x873b1d,
  redBronzeShadow: 0x592411,
  // 乌钢重芯（metallic_forged）
  steelLight: 0x9fa3ad,
  steelMid: 0x5c606b,
  steelDark: 0x373a42,
  steelCore: 0x22242b,
  // 深炉黄铜箍环与铆钉（metallic_forged）
  brassBright: 0xf0ca73,
  brassMid: 0xd9a84e,
  brassDeep: 0x946d28,
  // 导热火槽与坩埚熔核（emissive_rune）
  emberDeep: 0xb82912,
  emberMid: 0xe64822,
  emberBright: 0xff8c38,
  emberCore: 0xffd170,
  // 耐火石棉皮条缠柄
  asbestosLight: 0x69483a,
  asbestosMid: 0x4d342a,
  asbestosDark: 0x261915,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * 3D 连续扫描管体，用于护手炉角与双前掠格挡钩的实心 6-连通成型。
 */
function sweepTube3D(g, pts, rx0, rz0, rx1, rz1, colorFn, mat = MAT_FORGED, stepsPerSeg = 20) {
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
      const ry = Math.max(0.9, rx * 0.9);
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
 * 构建重型坩埚轮形赤铜配重剑首（y = 0..11）。
 */
function buildCruciblePommel(g, cx, cz) {
  const profile = [
    [0, 2.4, 2.2],
    [2, 3.8, 3.2],
    [5, 4.8, 3.8],
    [7, 4.8, 3.8],
    [9, 3.6, 3.0],
    [11, 2.6, 2.2],
  ];

  for (let y = 0; y <= 11; y += 1) {
    let rx = 2.6;
    let rz = 2.2;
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
        if (dx * dx + dz * dz > 1.05) continue;

        let col = PAL.redBronzeMid;
        if (y === 0 || y === 1 || y === 11) {
          col = PAL.redBronzeShadow;
        } else if (y === 5 || y === 6) {
          // 剑首中腰黄铜铆钉箍带
          col = Math.abs(x - cx) >= 4 || Math.abs(z - cz) >= 3 ? PAL.brassBright : PAL.brassMid;
        } else if (Math.abs(x - cx) >= rx - 1.0) {
          col = PAL.redBronzeBright;
        } else {
          col = PAL.redBronzeDeep;
        }
        setV(g, x, y, z, col, MAT_BRASS);
      }
    }
  }

  // 双面坩埚熔核火眼（y = 4..8, z = cz ± 4）
  for (const sz of [-1, 1]) {
    const zFace = cz + sz * 4;
    for (let y = 4; y <= 8; y += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        const dist = Math.abs(x - cx) + Math.abs(y - 6);
        if (dist > 2) continue;
        if (dist === 0) setV(g, x, y, zFace, PAL.emberCore, MAT_RUNE);
        else if (dist === 1) setV(g, x, y, zFace, PAL.emberBright, MAT_RUNE);
        else setV(g, x, y, zFace, PAL.brassDeep, MAT_BRASS);
      }
    }
  }
}

/**
 * 构建耐火石棉皮条缠绕双手长柄与黄铜束腰环（y = 11..35）。
 */
function buildTwoHandGrip(g, cx, cz) {
  for (let y = 11; y <= 35; y += 1) {
    const t = (y - 11) / 24;
    const swell = Math.sin(Math.PI * t) * 0.35;
    const rx = 2.5 + swell;
    const rz = 2.05 + swell * 0.6;
    const isWaistRing = y >= 22 && y <= 24;
    const isEndCollar = y === 11 || y === 12 || y === 34 || y === 35;

    for (let x = Math.floor(cx - rx - 0.6); x <= Math.ceil(cx + rx + 0.6); x += 1) {
      for (let z = Math.floor(cz - rz - 0.6); z <= Math.ceil(cz + rz + 0.6); z += 1) {
        const erx = isWaistRing || isEndCollar ? rx + 0.45 : rx;
        const erz = isWaistRing || isEndCollar ? rz + 0.45 : rz;
        const dx = (x - cx) / erx;
        const dz = (z - cz) / erz;
        if (dx * dx + dz * dz > 1.04) continue;

        if (isWaistRing) {
          setV(g, x, y, z, y === 23 ? PAL.brassBright : PAL.brassDeep, MAT_BRASS);
        } else if (isEndCollar) {
          setV(g, x, y, z, (y === 11 || y === 35) ? PAL.brassDeep : PAL.brassMid, MAT_BRASS);
        } else {
          // 耐火石棉皮条斜缠纹理
          const wrap = ((y + Math.round((x - cx) * 0.7)) % 4 + 4) % 4;
          let col = PAL.asbestosMid;
          if (wrap === 0) col = PAL.asbestosDark;
          else if (wrap === 2) col = PAL.asbestosLight;
          setV(g, x, y, z, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建铜砧深炉横挡、双面熔炉火核与上翘赤铜炉角翼臂（y = 34..47）。
 */
function buildFoundryCrossguard(g, cx, cz) {
  // 1. 中央厚重铜砧锻匣（x = cx - 6..cx + 6, y = 35..44, z = cz - 4..cz + 4）
  for (let y = 35; y <= 44; y += 1) {
    for (let x = cx - 6; x <= cx + 6; x += 1) {
      for (let z = cz - 4; z <= cz + 4; z += 1) {
        if ((y === 35 || y === 44) && (Math.abs(x - cx) === 6 || Math.abs(z - cz) === 4)) continue;
        const isCornerRivet = (y === 37 || y === 42) && Math.abs(x - cx) === 4 && Math.abs(z - cz) === 4;
        const isFrame = y === 35 || y === 44 || Math.abs(x - cx) === 6;
        let col = PAL.redBronzeDeep;
        if (isCornerRivet) col = PAL.brassBright;
        else if (isFrame) col = PAL.redBronzeShadow;
        else if (Math.abs(z - cz) === 4) col = PAL.redBronzeMid;
        setV(g, x, y, z, col, MAT_BRASS);
      }
    }
  }

  // 2. 双面深炉熔核火匣（x = cx - 3..cx + 3, y = 37..42, z = cz ± 5）
  for (const sz of [-1, 1]) {
    const zCore = cz + sz * 5;
    for (let y = 37; y <= 42; y += 1) {
      for (let x = cx - 3; x <= cx + 3; x += 1) {
        const dx = Math.abs(x - cx);
        const dy = Math.abs(y - 39.5);
        if (dx === 3 && dy > 1.6) continue;
        if (dx <= 1 && dy <= 0.8) {
          setV(g, x, y, zCore, PAL.emberCore, MAT_RUNE);
        } else if (dx <= 2 && dy <= 1.6) {
          setV(g, x, y, zCore, PAL.emberBright, MAT_RUNE);
        } else if (dx <= 2) {
          setV(g, x, y, zCore, PAL.emberMid, MAT_RUNE);
        } else {
          setV(g, x, y, zCore, PAL.brassMid, MAT_BRASS);
        }
      }
    }
  }

  // 3. 左右上翘深炉赤铜犄角横挡翼臂（x = cx ± 5 .. cx ± 19）
  for (const s of [-1, 1]) {
    sweepTube3D(
      g,
      [
        [cx + s * 5, 39.5, cz],
        [cx + s * 11, 40.5, cz],
        [cx + s * 16, 43.0, cz],
        [cx + s * 18.5, 46.5, cz],
      ],
      2.6,
      2.5,
      1.3,
      1.4,
      (x, y, z, t) => {
        if (t > 0.82) return PAL.copperEdge;
        if (t > 0.45 && t < 0.56) return PAL.brassMid;
        if (Math.abs(z - cz) >= 2) return PAL.redBronzeBright;
        return y >= 41 ? PAL.redBronzeMid : PAL.redBronzeDeep;
      },
      MAT_BRASS,
      20
    );
  }
}

/**
 * 构建耐火皮缠绕半剑握段（Ricasso）与双前掠赤铜格挡钩（y = 44..62）。
 */
function buildRicassoAndParryHooks(g, cx, cz) {
  // 1. 半剑握段（y = 44..56, 宽约 9 格，缠耐火石棉皮并包乌钢侧护条）
  for (let y = 44; y <= 56; y += 1) {
    const hw = 4;
    const hz = 2;
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      const dx = Math.abs(x - cx);
      for (let z = cz - hz; z <= cz + hz; z += 1) {
        const dz = Math.abs(z - cz);
        if (dx === hw && dz === hz) continue;
        if (y === 55 || y === 56) {
          // 半剑握段上端黄铜束箍
          setV(g, x, y, z, dz === hz ? PAL.brassBright : PAL.brassMid, MAT_BRASS);
        } else if (dx === hw) {
          setV(g, x, y, z, PAL.steelLight, MAT_FORGED);
        } else if (dx === hw - 1 && dz === hz) {
          setV(g, x, y, z, PAL.redBronzeDeep, MAT_BRASS);
        } else {
          const wrap = ((y + dx) % 3 + 3) % 3;
          setV(g, x, y, z, wrap === 0 ? PAL.asbestosDark : (wrap === 1 ? PAL.asbestosMid : PAL.asbestosLight), MAT_SOLID);
        }
      }
    }
  }

  // 2. 双前掠格挡钩（自 y = 55 处向外上方斜掠至 x = cx ± 13, y = 62）
  for (const s of [-1, 1]) {
    sweepTube3D(
      g,
      [
        [cx + s * 4, 55.5, cz],
        [cx + s * 9, 57.5, cz],
        [cx + s * 12.5, 61.5, cz],
      ],
      1.8,
      1.5,
      0.85,
      0.9,
      (x, y, z, t) => (t > 0.72 ? PAL.copperEdge : (t > 0.3 ? PAL.redBronzeBright : PAL.redBronzeMid)),
      MAT_BRASS,
      16
    );
  }
}

/**
 * 构建高锡赤铜包覆乌钢重芯的巨阔剑身与双面发光导热火槽（y = 56..125）。
 */
function buildSmeltGreatswordBlade(g, cx, cz) {
  const yStart = 56;
  const yTip = 125;
  const totalLen = yTip - yStart;

  for (let y = yStart; y <= yTip; y += 1) {
    const t = (y - yStart) / totalLen;
    let halfW;
    if (t < 0.74) {
      // 巨阔主刃段（halfW: 6.8 -> 5.6）
      halfW = 6.8 - (t / 0.74) * 1.2;
    } else {
      // 菱面破甲剑尖收束
      const u = (t - 0.74) / 0.26;
      halfW = 5.6 * Math.pow(1 - u, 1.15);
    }
    const iw = Math.round(halfW);
    const inEmberChannel = y >= 59 && y <= 104;

    for (let dx = -iw; dx <= iw; dx += 1) {
      const x = cx + dx;
      const adx = Math.abs(dx);
      const fracX = iw > 0 ? adx / iw : 0;

      // 横截面厚度：中轴乌钢厚芯(dz=2..3)经赤铜包颊向极薄锻白铜锋(dz=0)收薄
      let maxDz;
      if (iw === 0) {
        maxDz = 0;
      } else if (t > 0.90) {
        maxDz = adx === 0 ? 1 : 0;
      } else if (adx <= 1) {
        maxDz = inEmberChannel && adx === 0 ? 1 : 2;
      } else if (fracX < 0.62) {
        maxDz = t < 0.78 ? 2 : 1;
      } else if (fracX < 0.86) {
        maxDz = 1;
      } else {
        maxDz = 0;
      }

      for (let dz = -maxDz; dz <= maxDz; dz += 1) {
        const z = cz + dz;
        const adz = Math.abs(dz);

        let col = PAL.redBronzeMid;
        let mat = MAT_BRASS;

        if (iw === 0 || adx === iw) {
          // 锻白高锡赤铜刃锋
          col = PAL.copperEdge;
          mat = MAT_BRASS;
        } else if (fracX >= 0.74) {
          // 高锡赤铜宽刃坡
          col = (adz === 0 && (y & 3) === 0) ? PAL.copperEdge : PAL.redBronzeBright;
          mat = MAT_BRASS;
        } else if (fracX >= 0.45) {
          // 赤铜包覆颊板与铆棱
          col = adz === maxDz ? PAL.redBronzeMid : PAL.redBronzeDeep;
          mat = MAT_BRASS;
        } else if (inEmberChannel && adx === 0 && adz === maxDz) {
          // 导热火槽底壁暗红火脉（实心嵌入血槽）
          const pulse = (y % 6);
          if (pulse === 0 || pulse === 1) col = PAL.emberCore;
          else if (pulse === 2 || pulse === 5) col = PAL.emberBright;
          else col = PAL.emberMid;
          mat = MAT_RUNE;
        } else if (inEmberChannel && adx === 1 && adz === maxDz) {
          // 夹护火槽的乌钢重芯护棱
          col = (y % 6 === 0) ? PAL.emberDeep : PAL.steelCore;
          mat = (y % 6 === 0) ? MAT_RUNE : MAT_FORGED;
        } else if (adx === 2 && inEmberChannel && adz === maxDz) {
          col = PAL.steelLight;
          mat = MAT_FORGED;
        } else if (!inEmberChannel && adx === 0 && adz === maxDz) {
          // 剑尖中脊亮钢棱线
          col = PAL.steelLight;
          mat = MAT_FORGED;
        } else {
          col = adz === maxDz ? PAL.steelMid : PAL.steelDark;
          mat = MAT_FORGED;
        }

        setV(g, x, y, z, col, mat);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(44, 130, 16, VS));
  const cx = 22;
  const cz = 8;

  // 1. 接地坩埚轮形赤铜配重剑首与熔核火眼（y = 0..11）
  buildCruciblePommel(g, cx, cz);

  // 2. 耐火石棉皮条缠绕双手长柄与黄铜束腰环（y = 11..35）
  buildTwoHandGrip(g, cx, cz);

  // 3. 铜砧深炉横挡、双面熔炉火核与上翘赤铜炉角（y = 34..47）
  buildFoundryCrossguard(g, cx, cz);

  // 4. 耐火皮缠绕半剑握段与双前掠格挡钩（y = 44..62）
  buildRicassoAndParryHooks(g, cx, cz);

  // 5. 高锡赤铜包覆乌钢重芯巨阔剑身与双面发光导热火槽（y = 56..125）
  buildSmeltGreatswordBlade(g, cx, cz);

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
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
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

export const entryId = 'c9_wpn_redbronze_smelt_greatsword';
