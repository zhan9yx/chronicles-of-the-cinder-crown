/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_shd_ironscale_pangolin_greatshield.js
 * Phase 4 Part B 便携巨盾精雕：铁鳞穿山甲巨盾（c6_mhg_shd_ironscale_pangolin_greatshield）
 * 1.75m 人类手持重型塔盾比例（高约 1.22m，宽约 0.69m，厚约 0.28m，VS = 1/64m），无底座。
 * 结构包含：底部双趾破甲钢爪驻刺、七层叠瓦深铁灰穿山甲背鳞弧面盾体、锻钢铆钉边框（metallic_forged）、
 * 中央隆起分击甲脊与骨刺护棱、中央青铜琥珀护心盾徽、背面双横梁橡木加固筋与皮革臂带/竖握柄。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 64; // 0.015625m/体素
const DEFAULT_ID = 'c6_mhg_shd_ironscale_pangolin_greatshield';

// 实际占位外包尺寸（米）：宽 ~0.69m、高 ~1.22m、深 ~0.28m
const SIZE_M = Object.freeze([0.703125, 1.265625, 0.265625]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'shield', 'greatshield', 'monster_forged', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'greatshield',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'scale';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_SCALE = 'scale';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_FUR = 'fur';
const MAT_GLAZE = 'glaze';

// 23 阶金属、铁鳞、角质骨刺、橡木与鞍革色板（全整数 RGB）
const PAL = Object.freeze({
  // 深铁灰穿山甲背鳞色阶
  scaleCrevice: 0x1b1e24,
  scaleCharcoal: 0x242830,
  scaleDeep: 0x313742,
  scaleMid: 0x464e5c,
  scaleSlate: 0x5c6676,
  scaleBevel: 0x7f8b9d,
  // 锻钢与青铜黄铜铆钉
  steelDark: 0x3a404a,
  steelMid: 0x667180,
  steelBright: 0x9aa6b8,
  bronzeTrim: 0x8e642a,
  brassRivet: 0xc9933b,
  // 角质与骨刺护棱
  boneRoot: 0x7a6b5b,
  boneMid: 0xb5a692,
  boneWarm: 0xcfc3ae,
  boneIvory: 0xe4dccb,
  // 背面橡木加固梁
  oakDark: 0x4a311e,
  oakMid: 0x6b472b,
  oakGrain: 0x855a38,
  // 熟牛皮衬里、臂带与缠皮握柄
  leatherDark: 0x352014,
  leatherSaddle: 0x593622,
  leatherWrap: 0x75492e,
  // 中央盾徽矿物镶嵌
  amberDeep: 0xb86b1a,
  amberHighlight: 0xe8a838,
});

function setSafe(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function fillTube(g, points, radius, colorFn, mat = MAT_SOLID) {
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(1, Math.ceil(dist * 2.5));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const px = a[0] + (b[0] - a[0]) * t;
      const py = a[1] + (b[1] - a[1]) * t;
      const pz = a[2] + (b[2] - a[2]) * t;
      const r = typeof radius === 'function' ? radius(i, t) : radius;
      const ri = Math.ceil(r);
      for (let dx = -ri; dx <= ri; dx += 1) {
        for (let dy = -ri; dy <= ri; dy += 1) {
          for (let dz = -ri; dz <= ri; dz += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.15) {
              const vx = Math.round(px + dx);
              const vy = Math.round(py + dy);
              const vz = Math.round(pz + dz);
              const col = typeof colorFn === 'function' ? colorFn(vx, vy, vz, t) : colorFn;
              setSafe(g, vx, vy, vz, col, mat);
            }
          }
        }
      }
    }
  }
}

function shieldHalfWidth(y) {
  // 盾体主轮廓 y = 8..77（高 70 格 + 底部驻刺 8 格 = 78 格 = 1.21875m）
  if (y < 8 || y > 77) return 0;
  const v = (y - 8) / 69;
  if (v < 0.16) {
    // 底部破甲锥收窄段
    return Math.round(10 + (v / 0.16) * 9);
  }
  if (v < 0.78) {
    // 中上重型塔盾宽肩弧段
    const u = (v - 0.16) / 0.62;
    return Math.round(19 + Math.sin(u * Math.PI) * 3);
  }
  // 顶部穿山甲额冠收峰
  const u = (v - 0.78) / 0.22;
  return Math.max(7, Math.round(19 * (1 - u * 0.58)));
}

function shieldArchZ(dx, halfW, cz) {
  const u = Math.abs(dx) / Math.max(1, halfW);
  // 中心向前隆起、两侧温和后掠的弧面塔盾曲率
  return Math.round(cz + 3 - Math.pow(u, 1.75) * 4.2);
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const entryId = isId ? idOrCtx : (idOrCtx?.id || DEFAULT_ID);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  // 网格尺寸：X=48 (0.75m), Y=82 (1.28m), Z=24 (0.375m)
  const rawG = grid(48, 82, 24, VS);
  rawG.materialKeys = [MAT_SOLID];
  rawG._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const g = _w7CraftPaint(rawG, 'scale');
  const cx = 24;
  const cz = 11;

  // ---------------------------------------------------------------------------
  // 1. 底部三趾破甲驻地爪刺（y = 0..14，落地对齐 y = 0）
  // ---------------------------------------------------------------------------
  for (const side of [-1, 1]) {
    fillTube(
      g,
      [
        [cx + side * 7, 13, cz + 2],
        [cx + side * 8, 7, cz + 3],
        [cx + side * 8, 2, cz + 3],
        [cx + side * 8, 0, cz + 4],
      ],
      (seg, t) => (seg === 0 ? 1.8 - t * 0.2 : seg === 1 ? 1.6 - t * 0.3 : 1.2 - t * 0.4),
      (x, y, z) => (y <= 2 ? PAL.steelBright : y <= 6 ? PAL.boneIvory : y <= 10 ? PAL.boneWarm : PAL.boneRoot),
      MAT_PLASTER
    );
    // 爪根锻钢套箍
    for (let dy = 10; dy <= 13; dy += 1) {
      for (let ox = -2; ox <= 2; ox += 1) {
        setSafe(g, cx + side * 7 + ox, dy, cz + 3, PAL.steelMid, MAT_FORGED);
      }
    }
    // 落地钢尖加固
    setSafe(g, cx + side * 8, 0, cz + 3, PAL.steelMid, MAT_FORGED);
    setSafe(g, cx + side * 8, 0, cz + 4, PAL.steelBright, MAT_FORGED);
  }
  // 中央驻地锻钢尖棱
  fillTube(
    g,
    [
      [cx, 12, cz + 3],
      [cx, 5, cz + 4],
      [cx, 0, cz + 4],
    ],
    (seg, t) => (seg === 0 ? 1.9 - t * 0.3 : 1.5 - t * 0.6),
    (x, y) => (y <= 3 ? PAL.steelBright : PAL.steelMid),
    MAT_FORGED
  );

  // ---------------------------------------------------------------------------
  // 2. 弧面盾胎、熟牛皮背衬、七层叠瓦深铁灰穿山甲背鳞与锻钢铆钉边框
  // ---------------------------------------------------------------------------
  const TIER_H = 10;
  const SCALE_PITCH = 8;

  for (let y = 8; y <= 77; y += 1) {
    const halfW = shieldHalfWidth(y);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const az = shieldArchZ(dx, halfW, cz);
      const ax = Math.abs(dx);
      const onOuterRim = ax >= halfW - 1 || y <= 9 || y >= 76;
      const onInnerRim = !onOuterRim && (ax === halfW - 2 || y === 10 || y === 75);
      const onRim = onOuterRim || onInnerRim;
      const onCenterKeel = ax <= 2;

      // 盾背熟牛皮衬层 + 内层暗钢胎骨
      const linerCol = ((dx + y) & 3) === 0 ? PAL.leatherDark : PAL.leatherSaddle;
      setSafe(g, cx + dx, y, az - 2, linerCol, MAT_FUR);
      setSafe(g, cx + dx, y, az - 1, PAL.steelDark, MAT_FORGED);

      if (onRim) {
        // 锻钢铆钉边框（forged_metal）
        const rimCol = onOuterRim ? PAL.steelMid : PAL.steelDark;
        setSafe(g, cx + dx, y, az, rimCol, MAT_FORGED);
        setSafe(g, cx + dx, y, az + 1, onOuterRim ? PAL.steelBright : PAL.steelMid, MAT_FORGED);

        // 边框等距黄铜/青铜圆头铆钉
        const isSideRivet = onInnerRim && y >= 14 && y <= 72 && y % 8 === 0;
        const isTopBottomRivet = (y === 10 || y === 75) && ax % 6 === 0 && ax <= halfW - 3;
        if (isSideRivet || isTopBottomRivet) {
          setSafe(g, cx + dx, y, az + 2, PAL.brassRivet, MAT_BRASS);
        }
        continue;
      }

      // 叠瓦状穿山甲背鳞（7 层交错菱形甲片，向下压覆）
      const tierRow = Math.floor((y - 10) / TIER_H);
      const localY = (y - 10) % TIER_H; // 0 = 鳞片下缘尖端，9 = 上部被压覆根部
      const shiftX = (tierRow & 1) ? Math.floor(SCALE_PITCH / 2) : 0;
      const shiftedX = dx + 40 + shiftX;
      const scaleColIdx = Math.floor(shiftedX / SCALE_PITCH);
      const cellDx = (shiftedX % SCALE_PITCH) - (SCALE_PITCH - 1) * 0.5;

      // 菱形鳞片轮廓：底部尖锐外翘，上部内收
      const edgeMetric = Math.abs(cellDx) * 1.45 + localY * 0.55;
      const isCrevice = edgeMetric > 6.6 || localY === TIER_H - 1;
      const isBevelEdge = !isCrevice && (localY <= 1 || edgeMetric >= 5.2);
      const isMidRidge = !isCrevice && Math.abs(cellDx) <= 0.6 && localY <= 6;

      // 明暗错落的深铁灰鳞片色阶
      const checker = (tierRow * 3 + scaleColIdx) % 4;
      let scaleCol = PAL.scaleMid;
      if (isCrevice) {
        scaleCol = PAL.scaleCrevice;
      } else if (isBevelEdge) {
        scaleCol = PAL.scaleBevel;
      } else if (isMidRidge) {
        scaleCol = PAL.scaleSlate;
      } else if (checker === 0) {
        scaleCol = PAL.scaleDeep;
      } else if (checker === 1) {
        scaleCol = PAL.scaleMid;
      } else if (checker === 2) {
        scaleCol = PAL.scaleCharcoal;
      } else {
        scaleCol = PAL.scaleSlate;
      }

      // 下缘外翘形成真实叠瓦立体厚度
      const jut = isCrevice ? 0 : localY <= 2 ? 2 : localY <= 6 ? 1 : 0;
      for (let oz = 0; oz <= jut; oz += 1) {
        const layerCol = oz === jut ? scaleCol : PAL.scaleCharcoal;
        setSafe(g, cx + dx, y, az + oz, layerCol, MAT_SCALE);
      }

      // 中央隆起分击甲脊
      if (onCenterKeel) {
        const keelZ = az + (ax === 0 ? 3 : ax === 1 ? 2 : 1);
        for (let z = az; z <= keelZ; z += 1) {
          const kCol =
            z === keelZ && ax === 0
              ? PAL.steelBright
              : ax <= 1
              ? PAL.steelMid
              : PAL.steelDark;
          setSafe(g, cx + dx, y, z, kCol, MAT_FORGED);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 中央甲脊骨刺护棱与双肩侧翼骨刺（角质色阶 + 锻钢锚座）
  // ---------------------------------------------------------------------------
  for (const sy of [22, 34, 58, 69]) {
    const baseZ = shieldArchZ(0, shieldHalfWidth(sy), cz) + 3;
    // 锻钢锚座
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        setSafe(g, cx + dx, sy + dy, baseZ, PAL.bronzeTrim, MAT_BRASS);
      }
    }
    // 微微上挑的穿山甲骨刺
    fillTube(
      g,
      [
        [cx, sy, baseZ],
        [cx, sy + 1, baseZ + 2],
        [cx, sy + 3, baseZ + 3],
      ],
      (seg, t) => (seg === 0 ? 1.4 - t * 0.25 : 1.05 - t * 0.45),
      (x, y, z) => (z >= baseZ + 3 ? PAL.boneIvory : z >= baseZ + 2 ? PAL.boneWarm : PAL.boneRoot),
      MAT_PLASTER
    );
  }

  // 顶部额冠与双肩角质护棱刺
  for (const side of [-1, 1]) {
    const shY = 63;
    const shX = cx + side * (shieldHalfWidth(shY) - 1);
    const shZ = shieldArchZ(shieldHalfWidth(shY) - 1, shieldHalfWidth(shY), cz) + 1;
    fillTube(
      g,
      [
        [shX, shY, shZ],
        [shX + side * 2, shY + 2, shZ + 1],
        [shX + side * 3, shY + 4, shZ + 1],
      ],
      (seg, t) => (seg === 0 ? 1.4 - t * 0.3 : 1.0 - t * 0.4),
      (x, y) => (y >= shY + 3 ? PAL.boneIvory : y >= shY + 1 ? PAL.boneWarm : PAL.boneMid),
      MAT_PLASTER
    );

    // 冠顶侧棱钢棘
    const crY = 75;
    const crX = cx + side * 7;
    const crZ = shieldArchZ(7, shieldHalfWidth(crY), cz) + 1;
    fillTube(
      g,
      [
        [crX, crY, crZ],
        [crX + side * 1, crY + 2, crZ + 1],
      ],
      (seg, t) => 1.3 - t * 0.5,
      (x, y) => (y >= crY + 2 ? PAL.steelBright : PAL.steelMid),
      MAT_FORGED
    );
  }
  // 冠顶中央尖峰骨刺
  const crownZ = shieldArchZ(0, shieldHalfWidth(77), cz) + 2;
  fillTube(
    g,
    [
      [cx, 75, crownZ],
      [cx, 78, crownZ + 1],
      [cx, 80, crownZ + 1],
    ],
    (seg, t) => (seg === 0 ? 1.5 - t * 0.3 : 1.1 - t * 0.5),
    (x, y) => (y >= 79 ? PAL.boneIvory : y >= 77 ? PAL.boneWarm : PAL.steelMid),
    MAT_PLASTER
  );

  // ---------------------------------------------------------------------------
  // 4. 中央凸起护心盾徽（锻钢浮雕外环 + 黄铜铆钉 + 琥珀核心）
  // ---------------------------------------------------------------------------
  const bossY = 46;
  const bossZ = shieldArchZ(0, shieldHalfWidth(bossY), cz) + 3;
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const r2 = (dx * dx) / 25 + (dy * dy) / 36;
      if (r2 > 1.0) continue;
      const dome = Math.round(Math.sqrt(Math.max(0, 1 - r2)) * 2.6);
      const isOuterRing = r2 > 0.68;
      const isBrassRing = r2 > 0.38 && r2 <= 0.68;
      const col = isOuterRing
        ? PAL.steelDark
        : isBrassRing
        ? ((Math.abs(dx) + Math.abs(dy)) % 3 === 0 ? PAL.brassRivet : PAL.bronzeTrim)
        : r2 <= 0.14
        ? PAL.amberHighlight
        : PAL.amberDeep;
      const mat = r2 <= 0.38 ? MAT_GLAZE : isBrassRing ? MAT_BRASS : MAT_FORGED;
      for (let oz = 0; oz <= dome; oz += 1) {
        setSafe(g, cx + dx, bossY + dy, bossZ + oz, oz === dome ? col : PAL.steelDark, oz === dome ? mat : MAT_FORGED);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. 背面双道橡木加固横梁 + 锻钢锚扣 + 皮革臂带与竖向缠皮握柄
  // ---------------------------------------------------------------------------
  for (const beamY of [27, 53]) {
    const hw = shieldHalfWidth(beamY) - 4;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const az = shieldArchZ(dx, shieldHalfWidth(beamY), cz);
      const isBracket = Math.abs(dx) >= hw - 2 || Math.abs(dx) <= 1;
      for (let dy = -2; dy <= 2; dy += 1) {
        const isEdge = Math.abs(dy) === 2;
        const woodCol = isBracket
          ? (isEdge ? PAL.steelDark : PAL.steelMid)
          : isEdge
          ? PAL.oakDark
          : ((dx + dy) & 3) === 0
          ? PAL.oakGrain
          : PAL.oakMid;
        const mat = isBracket ? MAT_FORGED : MAT_TIMBER;
        // 紧贴盾背内凹面延伸至后侧形成坚实加固梁
        for (let z = az - 4; z <= az - 2; z += 1) {
          setSafe(g, cx + dx, beamY + dy, z, woodCol, mat);
        }
      }
      if (Math.abs(dx) === hw - 1) {
        setSafe(g, cx + dx, beamY, az - 5, PAL.brassRivet, MAT_BRASS);
      }
    }
  }

  // 左侧前臂皮革挽带（弧形贯通上下两点，带青铜扣具，连接至背面皮衬）
  const strapX = cx - 7;
  const strapBaseZ = shieldArchZ(-7, shieldHalfWidth(44), cz) - 2;
  for (const sy of [39, 45]) {
    fillTube(
      g,
      [
        [strapX - 3, sy, strapBaseZ],
        [strapX - 2, sy, strapBaseZ - 4],
        [strapX + 2, sy, strapBaseZ - 4],
        [strapX + 3, sy, strapBaseZ],
      ],
      1.15,
      (x, y, z) =>
        Math.abs(x - strapX) <= 1 && z <= strapBaseZ - 4
          ? PAL.bronzeTrim
          : ((x + y) & 1) === 0
          ? PAL.leatherSaddle
          : PAL.leatherWrap,
      MAT_FUR
    );
  }
  // 挽带后垫皮板（贴盾背）
  for (let dy = 37; dy <= 47; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      setSafe(g, strapX + dx, dy, strapBaseZ - 1, PAL.leatherDark, MAT_FUR);
    }
  }

  // 右侧竖向缠皮握柄（两端锻钢弯臂牢固铆接在上下两道橡木横梁上）
  const gripX = cx + 7;
  const gripBaseZ = shieldArchZ(7, shieldHalfWidth(40), cz) - 3;
  // 上下锻钢弯柄座
  for (const gy of [28, 52]) {
    fillTube(
      g,
      [
        [gripX, gy, gripBaseZ + 1],
        [gripX, gy, gripBaseZ - 4],
      ],
      1.3,
      PAL.steelMid,
      MAT_FORGED
    );
  }
  // 竖向钢芯缠皮握把柱
  fillTube(
    g,
    [
      [gripX, 28, gripBaseZ - 4],
      [gripX, 40, gripBaseZ - 5],
      [gripX, 52, gripBaseZ - 4],
    ],
    1.45,
    (x, y) => {
      if (y <= 31 || y >= 49) return PAL.steelDark;
      return (y & 1) === 0 ? PAL.leatherWrap : PAL.leatherDark;
    },
    MAT_FUR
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

export const entryId = 'c6_mhg_shd_ironscale_pangolin_greatshield';
