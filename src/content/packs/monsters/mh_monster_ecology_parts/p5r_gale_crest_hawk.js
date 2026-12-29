/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_gale_crest_hawk.js
 * Phase 5 魔物生态素材微体素精雕：疾风冠鹰风羽冠翎与钩喙素材（c6_mhe_part_gale_crest_hawk）
 * 纯硬质微体素精雕（VS = 1/128m，全高约 0.56m，宽约 0.44m），无水体/布料/植被。
 * 结构包含：贴地双铜箍皮绳捆扎皮垫托座（metallic_forged）、前斜俯冲形态的焦金骨质鹰钩喙、
 * 五片立体分层舒展的弧形青玉风羽冠扇（银白金属光泽羽轴 + 带缺刻羽片层次），
 * 以及冠羽尖端与前缘流转的青白疾风微光纹（emissive_rune），整体实心 6-连通落地 y=0。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c6_mhe_part_gale_crest_hawk';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.336, 0.5469, 0.2812]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'gale_crest_hawk', 'wind_feather', 'raptor_beak', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'gale_crest_hawk_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'feather';
const MAT_LEATHER = 'fur';
const MAT_BEAK = 'plaster';
const MAT_FORGED = 'brass';
const MAT_RUNE = 'emissive_rune';

// 21 阶青玉风羽、金属羽轴、青白疾风微光、金骨鹰喙、锻铜箍与鞍革皮绳色板（全整数 RGB）
const PAL = Object.freeze({
  // 青玉风羽分层羽片
  tealDeep: 0x0d4f4c,
  tealMid: 0x168078,
  jadeMid: 0x1ea89c,
  jadeBright: 0x4cd4c4,
  seafoamEdge: 0x99f2e6,
  // 金属光泽中空羽轴（metallic_forged）
  rachisLight: 0xe2eef7,
  rachisMid: 0x9db4c7,
  // 冠羽尖端青白疾风微光纹（emissive_rune）
  windCyan: 0x22d3ee,
  windBright: 0x67e8f9,
  windGlow: 0xd9faff,
  // 鹰钩骨喙
  beakTip: 0x29221d,
  beakGoldDeep: 0xa6711c,
  beakGoldMid: 0xdca438,
  beakIvory: 0xf2dda0,
  // 锻铜束箍与铆钉（metallic_forged）
  bronzeDeep: 0x5c3c14,
  bronzeMid: 0xa6772e,
  bronzeBright: 0xe3ba66,
  // 捆扎鞍革与生皮绳
  leatherDark: 0x2e180b,
  leatherMid: 0x573119,
  leatherLight: 0x7d4b29,
  cordTan: 0xc2a278,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * 3D 连续扫描变径曲线管体，用于鹰钩骨喙与铜箍绑带的有机塑形。
 */
function sweepTaperedCurve(g, pts, colorFn, mat = MAT_SOLID, stepsPerSeg = 22) {
  const segs = pts.length - 1;
  for (let s = 0; s < segs; s += 1) {
    const [x0, y0, z0, r0] = pts[s];
    const [x1, y1, z1, r1] = pts[s + 1];
    for (let k = 0; k <= stepsPerSeg; k += 1) {
      const lt = k / stepsPerSeg;
      const gt = (s + lt) / segs;
      const px = x0 + (x1 - x0) * lt;
      const py = y0 + (y1 - y0) * lt;
      const pz = z0 + (z1 - z0) * lt;
      const rad = r0 + (r1 - r0) * lt;
      const ir = Math.ceil(rad) + 1;
      for (let ix = Math.floor(px - ir); ix <= Math.ceil(px + ir); ix += 1) {
        for (let iy = Math.floor(py - ir); iy <= Math.ceil(py + ir); iy += 1) {
          for (let iz = Math.floor(pz - ir); iz <= Math.ceil(pz + ir); iz += 1) {
            const d = Math.hypot(ix - px, iy - py, iz - pz);
            if (d <= rad + 0.15) {
              const col = typeof colorFn === 'function' ? colorFn(ix, iy, iz, gt, d / Math.max(0.5, rad)) : colorFn;
              setV(g, ix, iy, iz, col, mat);
            }
          }
        }
      }
    }
  }
}

/**
 * 构建贴地铜箍皮绳捆扎托座与羽轴束套（y = 0..19）。
 */
function buildBoundLeatherCradle(g, cx, cz) {
  // 1. 流线椭圆厚鞍革捆扎底垫（y = 0..8，贴地 y = 0，收边圆润）
  for (let y = 0; y <= 8; y += 1) {
    const shrink = y <= 1 ? 0.96 : (y >= 6 ? 1.0 - (y - 5) * 0.08 : 1.0);
    const rx = 16.5 * shrink;
    const rz = 13.5 * shrink;
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - cz) / rz;
        const r2 = dx * dx + dz * dz;
        if (r2 > 1.02) continue;

        // 底部与中腰两道锻铜护箍（y = 1..2 与 y = 5..6）
        const onRim = r2 >= 0.78;
        if (onRim && (y === 1 || y === 2 || y === 5 || y === 6)) {
          const isRivet = (Math.abs(Math.atan2(dz, dx) * 4 / Math.PI) % 1 < 0.14) && (y === 2 || y === 6);
          setV(g, x, y, z, isRivet ? PAL.bronzeBright : (y === 1 || y === 5 ? PAL.bronzeDeep : PAL.bronzeMid), MAT_FORGED);
        } else if (onRim && y === 3 || (onRim && y === 4)) {
          // 铜箍间斜向捆扎生皮绳
          const cord = ((x + z + y) % 3 === 0);
          setV(g, x, y, z, cord ? PAL.cordTan : PAL.leatherDark, MAT_SOLID);
        } else {
          // 鞍革表面自然压纹
          const stitch = r2 > 0.65 && r2 < 0.74 && ((x + z) & 1) === 0 && y >= 7;
          if (stitch) {
            setV(g, x, y, z, PAL.cordTan, MAT_SOLID);
          } else {
            const grain = ((x * 5 + z * 7 + y * 3) & 7);
            const col = y === 0 ? PAL.leatherDark : (grain <= 1 ? PAL.leatherDark : (grain >= 6 ? PAL.leatherLight : PAL.leatherMid));
            setV(g, x, y, z, col, MAT_SOLID);
          }
        }
      }
    }
  }

  // 2. 羽根束套（居中略偏后，y = 7..19，承托五片风羽冠扇）
  const qx = cx - 3;
  const qz = cz - 2;
  for (let y = 7; y <= 19; y += 1) {
    const t = (y - 7) / 12;
    const rx = 7.2 - t * 1.4;
    const rz = 6.2 - t * 1.2;
    const isBronzeRing = y === 10 || y === 11 || y === 17 || y === 18;
    for (let x = Math.floor(qx - rx - 1); x <= Math.ceil(qx + rx + 1); x += 1) {
      for (let z = Math.floor(qz - rz - 1); z <= Math.ceil(qz + rz + 1); z += 1) {
        const dx = (x - qx) / rx;
        const dz = (z - qz) / rz;
        const r2 = dx * dx + dz * dz;
        if (r2 > 1.02) continue;

        if (isBronzeRing && r2 >= 0.65) {
          const isGlowStud = (y === 17) && (Math.abs(x - qx) <= 1 || Math.abs(z - qz) <= 1) && r2 > 0.85;
          if (isGlowStud) {
            setV(g, x, y, z, PAL.windBright, MAT_RUNE);
          } else {
            setV(g, x, y, z, (y === 11 || y === 18) ? PAL.bronzeBright : PAL.bronzeDeep, MAT_FORGED);
          }
        } else {
          // 交叉生皮绳捆扎羽根
          const cross = ((x - qx + y) % 4 === 0) || ((z - qz - y + 40) % 4 === 0);
          setV(g, x, y, z, cross ? PAL.cordTan : (r2 > 0.7 ? PAL.leatherLight : PAL.leatherMid), MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建前右侧衬托的焦金骨质鹰钩喙与铜箍固定卡扣（y = 6..25）。
 */
function buildHookedRaptorBeak(g, cx, cz) {
  // 1. 鹰钩上喙主弧（从托座中右部向前上方昂起再猛烈向下勾弯成尖钩）
  sweepTaperedCurve(
    g,
    [
      [cx + 3.5, 9.0, cz + 1.5, 5.2],
      [cx + 8.5, 14.5, cz + 6.5, 4.4],
      [cx + 12.5, 17.5, cz + 12.5, 3.2],
      [cx + 14.5, 15.0, cz + 17.0, 2.0],
      [cx + 15.0, 10.5, cz + 18.5, 1.05],
      [cx + 14.5, 7.5, cz + 18.0, 0.55],
    ],
    (x, y, z, gt) => {
      if (gt > 0.78) return PAL.beakTip;
      if (gt > 0.52) return y > 14 ? PAL.beakGoldMid : PAL.beakGoldDeep;
      if (gt < 0.25) return PAL.beakIvory;
      return y > 13 ? PAL.beakIvory : PAL.beakGoldMid;
    },
    MAT_SOLID,
    24
  );

  // 2. 下喙骨托（紧贴上喙内腹，增加立体写实感）
  sweepTaperedCurve(
    g,
    [
      [cx + 4.5, 7.5, cz + 2.5, 3.8],
      [cx + 8.5, 10.0, cz + 7.5, 2.6],
      [cx + 11.5, 11.2, cz + 12.0, 1.5],
    ],
    (x, y, z, gt) => (gt > 0.65 ? PAL.beakGoldDeep : PAL.beakGoldMid),
    MAT_SOLID,
    18
  );

  // 3. 喙根压紧锻铜卡箍与皮绳绑带（确保钩喙与托座扎实机械固定）
  sweepTaperedCurve(
    g,
    [
      [cx + 1.0, 8.0, cz + 5.5, 1.3],
      [cx + 6.0, 14.8, cz + 5.2, 1.35],
      [cx + 10.5, 10.0, cz + 1.5, 1.3],
    ],
    (x, y, z, gt) => (gt > 0.35 && gt < 0.65 ? PAL.bronzeBright : PAL.bronzeMid),
    MAT_FORGED,
    16
  );

  // 4. 喙侧浅刻风纹气孔（鼻孔点缀）
  setV(g, cx + 10, 16, cz + 9, PAL.beakTip, MAT_SOLID);
  setV(g, cx + 10, 15, cz + 10, PAL.beakTip, MAT_SOLID);
}

/**
 * 雕刻单片三维弯曲风羽（含银白金属光泽羽轴、分层青玉羽片、自然缺刻与尖端青白疾风微光纹）。
 */
function sculptWindFeather(g, cfg) {
  const {
    baseX, baseY, baseZ,
    midX, midY, midZ,
    tipX, tipY, tipZ,
    vaneHalfW,
    vaneDirX, vaneDirZ,
    notchTs,
    isHero,
  } = cfg;

  const steps = 68;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 = 羽根，1 = 羽尖
    const omt = 1 - t;
    // 二次贝塞尔曲线计算羽轴中心
    const sx = omt * omt * baseX + 2 * omt * t * midX + t * t * tipX;
    const sy = omt * omt * baseY + 2 * omt * t * midY + t * t * tipY;
    const sz = omt * omt * baseZ + 2 * omt * t * midZ + t * t * tipZ;

    // 1. 金属光泽羽轴（根部粗、尖端细）
    const rShaft = 1.25 * (1 - t * 0.55);
    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (Math.hypot(ox, oy, oz) <= rShaft) {
            const col = t > 0.78 ? PAL.windBright : (oy >= 0 ? PAL.rachisLight : PAL.rachisMid);
            const mat = t > 0.85 ? MAT_RUNE : MAT_FORGED;
            setV(g, sx + ox, sy + oy, sz + oz, col, mat);
          }
        }
      }
    }

    // 2. 羽片（从 t = 0.14 开始展开，至 t = 0.99 优雅收尖）
    if (t < 0.14) continue;
    const vt = (t - 0.14) / 0.86;
    const env = Math.sin(Math.pow(vt, 0.72) * Math.PI);
    const localW = vaneHalfW * env;
    if (localW < 0.6) continue;

    // 羽片法向厚度方向（垂直于羽宽方向）
    const perpX = -vaneDirZ;
    const perpZ = vaneDirX;

    // 检查是否落在自然羽片缺刻位置（仅在外侧羽片留出锐利分叉缺口）
    let inNotch = false;
    for (const nt of notchTs) {
      if (Math.abs(t - nt) < 0.022) {
        inNotch = true;
        break;
      }
    }

    const wSteps = Math.ceil(localW * 2);
    for (let wi = -wSteps; wi <= wSteps; wi += 1) {
      const wNorm = wi / Math.max(1, wSteps); // -1..+1
      const wDist = wNorm * localW;
      // 模拟不对称破风羽片（前缘窄锐、后缘丰满）
      const sideScale = wNorm >= 0 ? 1.15 : 0.78;
      const wActual = wDist * sideScale;
      if (inNotch && wNorm > 0.48) continue;

      // 羽片微拱曲面弧度
      const arch = -0.35 * wNorm * wNorm * localW * 0.25;
      const fx = sx + vaneDirX * wActual + perpX * arch;
      const fy = sy - Math.abs(wNorm) * 0.9; // 羽枝斜向下倾
      const fz = sz + vaneDirZ * wActual + perpZ * arch;

      // 颜色与疾风微光分层
      const absW = Math.abs(wNorm);
      const isTipGlow = (t > 0.76 && absW > 0.25) || (t > 0.88) || (isHero && t > 0.55 && absW > 0.84);
      let col = PAL.jadeMid;
      let mat = MAT_SOLID;

      if (isTipGlow) {
        col = t > 0.88 ? PAL.windGlow : (absW > 0.7 ? PAL.windBright : PAL.windCyan);
        mat = MAT_RUNE;
      } else if (absW > 0.82) {
        col = PAL.seafoamEdge;
      } else if (t < 0.35) {
        col = absW < 0.45 ? PAL.tealDeep : PAL.tealMid;
      } else if (t < 0.65) {
        col = absW > 0.5 ? PAL.jadeBright : PAL.jadeMid;
      } else {
        col = absW > 0.45 ? PAL.seafoamEdge : PAL.jadeBright;
      }

      setV(g, fx, fy, fz, col, mat);
      // 靠近羽轴区域给 2 格厚度以保证稳固 6-连通且具立体感
      if (absW < 0.65) {
        setV(g, fx + perpX * 0.85, fy, fz + perpZ * 0.85, col, mat);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const rawG = grid(62, 76, 52, VS);
  rawG.materialKeys = [MAT_SOLID];
  rawG._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const g = _w7CraftPaint(rawG, 'feather');
  const cx = 30;
  const cz = 24;

  // 1. 贴地铜箍皮绳捆扎托座与羽根束套（y = 0..19）
  buildBoundLeatherCradle(g, cx, cz);

  // 2. 前右侧焦金骨质鹰钩喙与锻铜固定箍（y = 6..22）
  buildHookedRaptorBeak(g, cx, cz);

  // 3. 五片立体分层弧形青玉风羽冠扇（自羽根束套 (cx-3, 14, cz-2) 向上方呈扇形优雅舒展）
  const qx = cx - 3;
  const qz = cz - 2;
  const feathers = [
    // 主冠羽（最高，居中微向右后方优雅弧掠至 y = 71）
    {
      baseX: qx, baseY: 14, baseZ: qz,
      midX: qx - 4, midY: 45, midZ: qz - 3,
      tipX: qx + 5, tipY: 71, tipZ: qz + 4,
      vaneHalfW: 6.2, vaneDirX: 0.96, vaneDirZ: -0.28,
      notchTs: [0.46, 0.68], isHero: true,
    },
    // 左主翼翎（向左上方大幅弧展至 y = 60）
    {
      baseX: qx - 2, baseY: 14, baseZ: qz - 1,
      midX: qx - 14, midY: 39, midZ: qz - 5,
      tipX: qx - 21, tipY: 60, tipZ: qz - 2,
      vaneHalfW: 5.4, vaneDirX: 0.82, vaneDirZ: 0.57,
      notchTs: [0.52], isHero: true,
    },
    // 右主翼翎（向右上方优雅弧展至 y = 57）
    {
      baseX: qx + 2, baseY: 14, baseZ: qz - 2,
      midX: qx + 13, midY: 38, midZ: qz - 6,
      tipX: qx + 21, tipY: 57, tipZ: qz - 4,
      vaneHalfW: 5.2, vaneDirX: 0.85, vaneDirZ: -0.52,
      notchTs: [0.55], isHero: true,
    },
    // 左前副覆羽（形成前后纵深层次，弧展至 y = 44）
    {
      baseX: qx - 3, baseY: 14, baseZ: qz + 2,
      midX: qx - 12, midY: 30, midZ: qz + 7,
      tipX: qx - 16, tipY: 44, tipZ: qz + 11,
      vaneHalfW: 4.3, vaneDirX: 0.7, vaneDirZ: 0.71,
      notchTs: [0.58], isHero: false,
    },
    // 后中副覆羽（背侧补足 360 度立体冠扇层次，弧展至 y = 47）
    {
      baseX: qx + 1, baseY: 14, baseZ: qz - 3,
      midX: qx + 3, midY: 32, midZ: qz - 10,
      tipX: qx + 7, tipY: 47, tipZ: qz - 14,
      vaneHalfW: 4.5, vaneDirX: 0.98, vaneDirZ: 0.2,
      notchTs: [0.54], isHero: false,
    },
  ];

  for (const f of feathers) {
    sculptWindFeather(g, f);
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

function _w7CraftPaint(g, defaultPreset = 'feather') {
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

export const entryId = 'c6_mhe_part_gale_crest_hawk';
