/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p4w_brass_coiled_hunt_horn.js
 * Phase 4 Part B 便携乐器精雕：黄铜盘旋狩猎号角（c8_art_brass_coiled_hunt_horn）
 * 1.75m 人类便携狩猎铜号比例（盘径约 0.48m，含喇叭口宽约 0.56m，VS = 1/80m），纯便携无木架/无底座。
 * 结构包含：双匝锤纹黄铜盘旋号管（metallic_forged）、四向车制铜撑柱与红铜接箍、
 * 指数展开中空黄铜大喇叭口（附银边红铜雕花口沿与深邃内膛）、车制镀银杯形吹嘴与吹管、
 * 缝线赤褐鞍革手握护套，以及紧贴号管缠系的森绿金穗狩猎挂绳。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c8_art_brass_coiled_hunt_horn';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.5125, 0.6, 0.3]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['instrument', 'horn', 'music', 'artisan', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'instrument',
  subcategory: 'brass_hunt_horn',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'brass';
const MAT_FORGED = 'brass';
const MAT_SILVER = 'forged_metal';
const MAT_LEATHER = 'fur';
const MAT_CORD = 'silk';

// 21 阶锤纹黄铜、古铜内膛、红铜接箍、镀银吹嘴、赤褐鞍革与森绿挂绳色板（全整数 RGB）
const PAL = Object.freeze({
  // 锤纹黄铜与内膛明暗色阶
  bronzeVoid: 0x362410,
  brassShadow: 0x5c3f18,
  brassDeep: 0x876022,
  brassMid: 0xb88930,
  brassBright: 0xdeb24e,
  brassHighlight: 0xf7da84,
  // 红铜雕花箍环
  copperDark: 0x7a3822,
  copperMid: 0xb05434,
  copperBright: 0xd97a52,
  // 镀银吹嘴与喇叭口沿饰边
  silverDark: 0x7c8791,
  silverMid: 0xb5c0c9,
  silverRim: 0xe6eef5,
  // 赤褐缝线鞍革手握护套
  leatherDark: 0x3b1f14,
  leatherRusset: 0x69341f,
  leatherTan: 0x8f4b2c,
  stitchCream: 0xdccbb0,
  // 森绿金穗狩猎挂绳
  cordDeep: 0x173624,
  cordGreen: 0x285c3c,
  cordLight: 0x448559,
  cordGold: 0xd9ae48,
  cordTrim: 0x997326,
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

  // 网格尺寸：X=54 (0.675m), Y=48 (0.60m), Z=32 (0.40m)
  const g = grid(54, 48, 32, VS);
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);
  _w7CraftPaint(g, 'metal');
  const cx = 22;
  const cy = 20;
  const cz = 14;

  // ---------------------------------------------------------------------------
  // 1. 双匝锤纹黄铜盘旋号管（t = 0..1，约 2.15 圈，底部自然落地 y = 0）
  // ---------------------------------------------------------------------------
  // 起点位于左上方（angleStart = 2.4 rad），顺时针盘旋两圈余至右下方喇叭咽喉
  const STEPS = 320;
  const angleStart = 2.45;
  const totalAngle = -Math.PI * 4.25; // 顺时针盘旋 2.125 圈

  const coilPoint = (t) => {
    const ang = angleStart + t * totalAngle;
    const R = 14.2 + t * 3.0; // 外圈半径约 17.2，cy=20 且管径约 2.8 => 底部恰好触地 y=0
    const x = cx + Math.cos(ang) * R;
    const y = cy + Math.sin(ang) * R;
    const z = cz - 2.6 + t * 5.2;
    return [x, y, z, ang, R];
  };

  for (let i = 0; i <= STEPS; i += 1) {
    const t = i / STEPS;
    const [px, py, pz, ang] = coilPoint(t);

    // 管径自吹管段 1.55 平滑渐粗至喇叭咽喉 2.85
    const baseR = 1.55 + Math.pow(t, 1.35) * 1.35;

    // 左侧外圈中下段（t in [0.58, 0.78]）包覆赤褐缝线鞍革手握护套
    const inLeatherGrip = t >= 0.58 && t <= 0.78;
    // 红铜接箍环位置
    const onCopperFerrule =
      Math.abs(t - 0.14) < 0.014 ||
      Math.abs(t - 0.42) < 0.014 ||
      Math.abs(t - 0.575) < 0.012 ||
      Math.abs(t - 0.785) < 0.012 ||
      Math.abs(t - 0.94) < 0.014;

    const r = inLeatherGrip ? baseR + 0.45 : onCopperFerrule ? baseR + 0.35 : baseR;
    const ri = Math.ceil(r);

    for (let dx = -ri; dx <= ri; dx += 1) {
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          if (dx * dx + dy * dy + dz * dz > r * r + 0.18) continue;
          const vx = Math.round(px + dx);
          const vy = Math.round(py + dy);
          const vz = Math.round(pz + dz);

          if (onCopperFerrule) {
            const cCol = dz > 0 ? PAL.copperBright : dy > 0 ? PAL.copperMid : PAL.copperDark;
            setSafe(g, vx, vy, vz, cCol, MAT_FORGED);
          } else if (inLeatherGrip) {
            // 缝线鞍革护套：内侧缝线 + 温暖赤褐皮面
            const innerSide = (vx - cx) * Math.cos(ang) + (vy - cy) * Math.sin(ang) < 0;
            const isStitch = innerSide && i % 5 === 0;
            const lCol = isStitch
              ? PAL.stitchCream
              : ((vx + vy + vz) & 3) === 0
              ? PAL.leatherDark
              : dz >= 0
              ? PAL.leatherTan
              : PAL.leatherRusset;
            setSafe(g, vx, vy, vz, lCol, isStitch ? MAT_CORD : MAT_LEATHER);
          } else {
            // 锤纹黄铜管身：自然高光与微锤纹变化
            const hammer = ((vx * 3 + vy * 5 + vz * 7) & 7) === 0;
            let bCol = PAL.brassMid;
            if (dy > 0 && dz > 0) bCol = hammer ? PAL.brassHighlight : PAL.brassBright;
            else if (dy < -1 || dz < -1) bCol = PAL.brassShadow;
            else bCol = hammer ? PAL.brassDeep : PAL.brassMid;
            setSafe(g, vx, vy, vz, bCol, MAT_FORGED);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. 四向车制黄铜撑柱（加固两匝盘管，确保刚性 6-连通）
  // ---------------------------------------------------------------------------
  for (const tInner of [0.08, 0.28, 0.48]) {
    const tOuter = tInner + 0.47;
    const p0 = coilPoint(tInner);
    const p1 = coilPoint(tOuter);
    fillTube(
      g,
      [
        [p0[0], p0[1], p0[2]],
        [p1[0], p1[1], p1[2]],
      ],
      (seg, t) => (Math.abs(t - 0.5) < 0.18 ? 1.55 : 1.15),
      (x, y, z, seg, t) => (Math.abs(t - 0.5) < 0.18 ? PAL.copperBright : PAL.brassDeep),
      MAT_FORGED
    );
  }

  // ---------------------------------------------------------------------------
  // 3. 指数展开中空黄铜大喇叭口（附银边红铜雕花口沿与深邃内膛）
  // ---------------------------------------------------------------------------
  const [bStartX, bStartY, bStartZ] = coilPoint(1.0);
  // 喇叭中心轴沿右下向外侧与前方（+x, -y 微倾, +z）自然展开
  const bellLen = 17;
  for (let s = 0; s <= bellLen * 2; s += 1) {
    const u = s / (bellLen * 2); // 0 = 咽喉, 1 = 喇叭口沿
    const ax = bStartX + u * 13.5;
    const ay = bStartY + Math.sin(u * Math.PI * 0.5) * 4.5 - u * 1.5;
    const az = bStartZ + u * 6.5;

    // 指数喇叭外半径（2.85 -> 8.6）与中空内膛半径
    const rOut = 2.85 + Math.pow(u, 2.2) * 5.8;
    const wallThick = u > 0.88 ? 1.55 : 1.35;
    const rIn = Math.max(0, rOut - wallThick);

    // 喇叭局部正交基（切向 T ≈ normalize(13.5, 1.5, 6.5)）
    const tx = 0.895;
    const ty = 0.10;
    const tz = 0.435;
    // 法向 N1（近竖直）、N2（水平横切）
    const n1x = -0.10;
    const n1y = 0.995;
    const n1z = 0.0;
    const n2x = -0.435;
    const n2y = -0.044;
    const n2z = 0.899;

    const ringSamples = Math.max(24, Math.ceil(rOut * 8));
    for (let k = 0; k < ringSamples; k += 1) {
      const phi = (k / ringSamples) * Math.PI * 2;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const rStepCount = Math.max(2, Math.ceil((rOut - rIn) * 2));
      for (let rs = 0; rs <= rStepCount; rs += 1) {
        const rr = rIn + (rs / rStepCount) * (rOut - rIn);
        const vx = ax + (n1x * cp + n2x * sp) * rr;
        const vy = ay + (n1y * cp + n2y * sp) * rr;
        const vz = az + (n1z * cp + n2z * sp) * rr;

        const isRim = u >= 0.93;
        const isGarland = u >= 0.80 && u < 0.93;
        const isInterior = rs === 0 && u > 0.25;

        let col = PAL.brassMid;
        let mat = MAT_FORGED;
        if (isRim) {
          const isSilver = k % 3 === 0;
          col = isSilver ? PAL.silverRim : PAL.brassHighlight;
          mat = isSilver ? MAT_SILVER : MAT_FORGED;
        } else if (isGarland) {
          col = (k + s) % 4 === 0 ? PAL.copperBright : PAL.brassBright;
        } else if (isInterior) {
          col = u < 0.65 ? PAL.bronzeVoid : PAL.brassShadow;
        } else {
          col = cp > 0.2 ? PAL.brassHighlight : cp < -0.3 ? PAL.brassDeep : PAL.brassMid;
        }
        setSafe(g, vx, vy, vz, col, mat);
      }
    }
    // 咽喉根部（u < 0.15）实心过渡防任何缝隙
    if (u < 0.15) {
      setSafe(g, ax, ay, az, PAL.brassDeep, MAT_FORGED);
    }
  }

  // ---------------------------------------------------------------------------
  // 4. 吹管延伸段与车制镀银杯形吹嘴（自起点左上方自然伸出）
  // ---------------------------------------------------------------------------
  const [mStartX, mStartY, mStartZ] = coilPoint(0.0);
  const mEndX = mStartX - 7.5;
  const mEndY = mStartY + 5.5;
  const mEndZ = mStartZ - 1.5;

  fillTube(
    g,
    [
      [mStartX, mStartY, mStartZ],
      [mStartX - 4.5, mStartY + 3.2, mStartZ - 0.8],
      [mEndX, mEndY, mEndZ],
    ],
    (seg, t) => (seg === 0 ? 1.5 - t * 0.25 : 1.25 + t * 0.15),
    (x, y, z, seg, t) => (seg === 1 && t > 0.55 ? PAL.silverMid : PAL.brassBright),
    (x, y, z, seg, t) => (seg === 1 && t > 0.55 ? MAT_SILVER : MAT_FORGED)
  );
  // 镀银杯形吹嘴喇叭唇口
  const cupPts = [
    [mEndX, mEndY, mEndZ],
    [mEndX - 2.2, mEndY + 1.6, mEndZ - 0.4],
  ];
  fillTube(
    g,
    cupPts,
    (seg, t) => 1.3 + t * 1.15,
    (x, y, z, seg, t) => (t > 0.7 ? PAL.silverRim : t > 0.35 ? PAL.silverMid : PAL.silverDark),
    MAT_SILVER
  );

  // ---------------------------------------------------------------------------
  // 5. 森绿金穗狩猎挂绳（紧贴盘管外圈与撑柱盘绕，无悬空散件）
  // ---------------------------------------------------------------------------
  const cordPts = [];
  for (let k = 0; k <= 24; k += 1) {
    const tt = 0.04 + (k / 24) * 0.36;
    const [px, py, pz, ang] = coilPoint(tt);
    // 紧贴外侧黄铜管螺旋缠绕挂绳
    const offR = 2.2;
    const twist = k * 0.85;
    cordPts.push([
      px + Math.cos(ang) * Math.cos(twist) * offR,
      py + Math.sin(ang) * Math.cos(twist) * offR,
      pz + Math.sin(twist) * offR,
    ]);
  }
  fillTube(
    g,
    cordPts,
    0.85,
    (x, y, z, seg) => (seg % 4 === 0 ? PAL.cordGold : seg % 2 === 0 ? PAL.cordGreen : PAL.cordDeep),
    (x, y, z, seg) => (seg % 4 === 0 ? MAT_FORGED : MAT_CORD)
  );
  // 挂绳收束金穗结（紧贴右侧撑柱处）
  const [knX, knY, knZ] = coilPoint(0.28);
  fillTube(
    g,
    [
      [knX, knY, knZ + 2],
      [knX + 1.5, knY - 4.5, knZ + 2.5],
    ],
    (seg, t) => (t < 0.3 ? 1.2 : 1.5 - t * 0.4),
    (x, y, z, seg, t) => (t > 0.45 ? PAL.cordGold : t > 0.25 ? PAL.cordTrim : PAL.cordLight),
    (x, y, z, seg, t) => (t > 0.45 ? MAT_FORGED : MAT_CORD)
  );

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

export const entryId = 'c8_art_brass_coiled_hunt_horn';
