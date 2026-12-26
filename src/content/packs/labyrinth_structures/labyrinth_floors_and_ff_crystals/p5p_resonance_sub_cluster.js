import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const id = 'c6_lab_resonance_sub_cluster';

// 共振副晶簇 — 迷宫以太共振副晶群（VS = 1/64 m/voxel，总高约 1.125 m，纯硬质微体素）
const DIM_X = 64;
const DIM_Y = 76;
const DIM_Z = 56;
const VS = 1 / 64; // 0.015625 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'labyrinth',
      'relic',
      'mana_crystal',
      'resonance_cluster',
      'relay_node',
      'harmonic_crystal',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.8125, 1.125, 0.625]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  role: 'resonance_sub_cluster',
  socketRole: 'tap_sub_crystal',
  actionId: 'harmonize_crystal_relay',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'harmonize_front',
      role: 'tap_sub_crystal',
      actionId: 'harmonize_crystal_relay',
      at: Object.freeze([0, 0.45, 0.46]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS, materialKeys: ['stone'] });
  const cx = 32;
  const cz = 28;

  // 立即求值的 21 色材质色板（斜裂玄武岩 / 锻造青铜音叉夹箍 / 紫晶与冰蓝六棱晶簇 / 共振符文脉络）
  const SCHIST_DARK = paint('ashlar', 0x1e222e)(0, 0, 0);
  const BASALT_DEEP = paint('ashlar', 0x2c3242)(0, 0, 0);
  const BASALT_MID = paint('ashlar', 0x424a61)(0, 0, 0);
  const BASALT_LIGHT = paint('ashlar', 0x5c6682)(0, 0, 0);
  const CRAG_EDGE = paint('ashlar', 0x7682a1)(0, 0, 0);

  const BRONZE_DARK = paint('metal', 0x5e4118)(0, 0, 0);
  const BRONZE_DEEP = paint('metal', 0x8f6629)(0, 0, 0);
  const BRONZE_MAIN = paint('metal', 0xc49543)(0, 0, 0);
  const BRONZE_GILT = paint('metal', 0xedd074)(0, 0, 0);
  const COPPER_PATINA = paint('metal', 0x3b7a6d)(0, 0, 0);

  const VIOLET_DEEP = 0x3b1778;
  const VIOLET_MID = 0x6d28d9;
  const VIOLET_BRIGHT = 0xa855f7;
  const VIOLET_TIP = 0xe9d5ff;

  const CYAN_DEEP = 0x075985;
  const CYAN_MID = 0x0284c7;
  const CYAN_BRIGHT = 0x38bdf8;
  const CYAN_TIP = 0xcffafe;

  const RUNE_WHITE = 0xf5f3ff;
  const RUNE_VIOLET = 0xc084fc;
  const RUNE_CYAN = 0x67e8f9;

  const setVox = (x, y, z, col, mat = 'stone') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  // =========================================================================
  // 1. 斜裂玄武岩碎石基座（四向天然断层岩脊，无平盘圆垫，自然接地 y = 0）
  // =========================================================================
  const stampCragRidge = (x0, z0, x1, z1, hPeak, r0, r1) => {
    const steps = Math.max(8, Math.ceil(Math.hypot(x1 - x0, z1 - z0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const px = x0 + (x1 - x0) * t;
      const pz = z0 + (z1 - z0) * t;
      const r = r0 + (r1 - r0) * t;
      // 斜裂阶梯岩层高度
      const cleavage = ((Math.round(px) - Math.round(pz)) % 5 === 0) ? 1 : 0;
      const h = Math.max(3, Math.round(hPeak * (1 - 0.62 * t)) + cleavage);

      for (let y = 0; y <= h; y++) {
        const taper = 1 - (y / (h + 4)) * 0.52;
        const ry = Math.max(1.5, r * taper);
        const ir = Math.ceil(ry + 1);
        for (let dx = -ir; dx <= ir; dx++) {
          for (let dz = -ir; dz <= ir; dz++) {
            // 棱角断层岩块轮廓
            const angDist = Math.abs(dx) * 0.82 + Math.abs(dz) * 1.02;
            const euc = Math.hypot(dx, dz);
            if (angDist <= ry * 1.18 && euc <= ry) {
              const vx = Math.round(px + dx);
              const vz = Math.round(pz + dz);
              const isCrest = y === h && euc >= ry - 1.3;
              const isStrata = (y + Math.floor((vx + vz) / 4)) % 4 === 0;
              let col;
              if (y <= 2) col = SCHIST_DARK;
              else if (isCrest) col = CRAG_EDGE;
              else if (isStrata) col = BASALT_DEEP;
              else if (dx + dz > 0) col = BASALT_LIGHT;
              else col = BASALT_MID;
              setVox(vx, y, vz, col, 'stone');
            }
          }
        }
      }
    }
  };

  // 四向不对称玄武岩斜裂岩脊
  stampCragRidge(cx - 2, cz - 1, cx - 22, cz - 9, 17, 10.5, 3.6);
  stampCragRidge(cx + 3, cz + 1, cx + 23, cz + 8, 16, 10.0, 3.4);
  stampCragRidge(cx - 1, cz - 2, cx + 6, cz - 18, 14, 8.8, 3.0);
  stampCragRidge(cx - 4, cz + 3, cx - 13, cz + 16, 13, 8.2, 2.8);
  stampCragRidge(cx + 5, cz + 4, cx + 14, cz + 15, 11, 6.8, 2.6);

  // 岩脊表面刻入微体素共振导能符文脉络 (emissive_rune)
  const runeVeins = [
    [[cx - 19, 6, cz - 8], [cx - 10, 12, cz - 4], [cx - 2, 16, cz - 1], RUNE_CYAN],
    [[cx + 20, 5, cz + 7], [cx + 11, 12, cz + 4], [cx + 3, 15, cz + 1], RUNE_VIOLET],
    [[cx + 5, 5, cz - 15], [cx + 2, 11, cz - 8], [cx, 15, cz - 2], RUNE_CYAN],
    [[cx - 11, 5, cz + 13], [cx - 6, 11, cz + 7], [cx - 2, 15, cz + 2], RUNE_VIOLET],
  ];
  for (const [p0, p1, p2, rCol] of runeVeins) {
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const omt = 1 - t;
      const rx = Math.round(omt * omt * p0[0] + 2 * omt * t * p1[0] + t * t * p2[0]);
      const ry = Math.round(omt * omt * p0[1] + 2 * omt * t * p1[1] + t * t * p2[1]);
      const rz = Math.round(omt * omt * p0[2] + 2 * omt * t * p1[2] + t * t * p2[2]);
      setVox(rx, ry, rz, i % 4 === 0 ? RUNE_WHITE : rCol, 'emissive_rune');
      setVox(rx, ry - 1, rz, BASALT_DEEP, 'stone');
    }
  }

  // =========================================================================
  // 2. 青铜接地锚箍与双侧共振音叉扣环 (metallic_forged, y = 8..34)
  // =========================================================================
  // 中央八角青铜接地共振箍 (紧抱晶簇根部 y = 12..15)
  for (let y = 12; y <= 15; y++) {
    for (let dx = -12; dx <= 12; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const ell = Math.hypot(dx / 11.2, dz / 9.2);
        if (ell >= 0.82 && ell <= 1.04) {
          const isTop = y === 15;
          const isRivet = (y === 13 || y === 14) && (Math.abs(dx) === 11 || Math.abs(dz) === 9);
          const col = isRivet ? BRONZE_GILT : isTop ? BRONZE_MAIN : (dx + dz) % 4 === 0 ? COPPER_PATINA : BRONZE_DEEP;
          setVox(cx + dx, y, cz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 四条青铜固定锚爪向下扣牢玄武岩基座
  for (const [bx, bz] of [[-11, -5], [11, 5], [4, -9], [-6, 9]]) {
    for (let y = 5; y <= 14; y++) {
      const out = y < 10 ? 1 : 0;
      const px = cx + bx + Math.sign(bx) * out;
      const pz = cz + bz + Math.sign(bz) * out;
      setVox(px, y, pz, y === 14 ? BRONZE_GILT : y % 3 === 0 ? BRONZE_DARK : BRONZE_MAIN, 'metallic_forged');
      setVox(px - Math.sign(bx), y, pz, BRONZE_DEEP, 'metallic_forged');
    }
  }

  // 双侧立体青铜共振音叉架 (U 型双叉股，垂直立于岩座两侧共鸣)
  const tuningForks = [
    { fx: cx - 12, fz: cz + 5, hStem: 18, hTop: 33, axisX: 1, axisZ: 0 },
    { fx: cx + 13, fz: cz - 4, hStem: 17, hTop: 31, axisX: 1, axisZ: 0 },
  ];
  for (const tf of tuningForks) {
    // 音叉柄脚深入岩座 (y = 9..hStem)
    for (let y = 9; y <= tf.hStem; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const col = y === tf.hStem ? BRONZE_GILT : y % 3 === 0 ? BRONZE_DARK : BRONZE_MAIN;
          setVox(tf.fx + dx, y, tf.fz + dz, col, 'metallic_forged');
        }
      }
    }
    // U 型横肩 (y = hStem..hStem + 1, span ±3)
    for (let d = -3; d <= 3; d++) {
      const px = tf.fx + d * tf.axisX;
      const pz = tf.fz + d * tf.axisZ;
      setVox(px, tf.hStem, pz, BRONZE_DEEP, 'metallic_forged');
      setVox(px, tf.hStem + 1, pz, Math.abs(d) === 3 ? BRONZE_GILT : BRONZE_MAIN, 'metallic_forged');
      setVox(px, tf.hStem, pz + 1, BRONZE_DARK, 'metallic_forged');
      setVox(px, tf.hStem, pz - 1, BRONZE_DARK, 'metallic_forged');
    }
    // 双根平行共鸣叉股向上升起 (y = hStem + 1..hTop)
    for (const side of [-3, 3]) {
      const px = tf.fx + side * tf.axisX;
      const pz = tf.fz + side * tf.axisZ;
      for (let y = tf.hStem + 1; y <= tf.hTop; y++) {
        const isTip = y >= tf.hTop - 1;
        setVox(px, y, pz, isTip ? BRONZE_GILT : BRONZE_MAIN, 'metallic_forged');
        setVox(px, y, pz + 1, isTip ? BRONZE_MAIN : BRONZE_DEEP, 'metallic_forged');
        if (y === tf.hTop - 4) {
          setVox(px, y, pz - 1, RUNE_CYAN, 'emissive_rune');
        }
      }
    }
  }

  // =========================================================================
  // 3. 七根倾角各异、长短错落的六棱尖顶蓝紫共振水晶柱 (y = 10..71)
  // =========================================================================
  const stampHexCrystal = ({ bx, by, bz, height, radius, tiltX, tiltZ, palette, collarY }) => {
    const [cDeep, cMid, cBright, cTip, cRune] = palette;
    const steps = height * 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const yf = by + t * height;
      const iy = Math.round(yf);
      const px = bx + tiltX * t * height;
      const pz = bz + tiltZ * t * height;

      // 柱身微膨，顶部 26% 削切收束为尖锐六棱锥顶
      let r;
      if (t < 0.74) {
        r = radius * (0.94 + Math.sin(t * Math.PI) * 0.12);
      } else {
        const u = (t - 0.74) / 0.26;
        r = Math.max(0.5, radius * (1 - u));
      }
      const ir = Math.ceil(r + 0.5);
      if (r <= 1.0 && iy > by) setVox(Math.round(px), iy - 1, Math.round(pz), cTip, 'emissive_rune');
      const onCollar = collarY != null && iy >= collarY && iy <= collarY + 2;

      for (let dx = -ir; dx <= ir; dx++) {
        for (let dz = -ir; dz <= ir; dz++) {
          // 正六边形截面的精确近似：max(|dx|, |dx|*0.5 + |dz|*0.866)
          const hexD = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866);
          if (hexD > r + 0.15) continue;

          const vx = Math.round(px + dx);
          const vz = Math.round(pz + dz);
          const isShell = hexD >= r - 0.9;

          if (onCollar && isShell) {
            setVox(vx, iy, vz, iy === collarY + 1 ? BRONZE_GILT : BRONZE_MAIN, 'metallic_forged');
            continue;
          }

          // 根部导能符文脉络 (t < 0.28)
          const isRootRune = t < 0.28 && isShell && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && (iy % 2 === 0);
          // 晶棱高亮脉络
          const isApex = t > 0.84;
          const isFacetLight = dx + dz > 0;
          const isRidge = isShell && (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1);

          let col;
          let mat = 'translucent_crystal';
          if (isApex) {
            col = t > 0.93 ? RUNE_WHITE : cTip;
            mat = 'emissive_rune';
          } else if (isRootRune) {
            col = cRune;
            mat = 'emissive_rune';
          } else if (isRidge && (iy % 4 === 0)) {
            col = cBright;
            mat = 'emissive_rune';
          } else if (isFacetLight) {
            col = t > 0.5 ? cBright : cMid;
          } else {
            col = t > 0.6 ? cMid : cDeep;
          }
          setVox(vx, iy, vz, col, mat);
        }
      }

      // 铜夹箍外扩 1 格装饰棱
      if (onCollar) {
        const cr = Math.ceil(r + 1.1);
        for (let dx = -cr; dx <= cr; dx++) {
          for (let dz = -cr; dz <= cr; dz++) {
            const hexD = Math.max(Math.abs(dx), Math.abs(dx) * 0.5 + Math.abs(dz) * 0.866);
            if (hexD > r + 0.15 && hexD <= r + 1.05) {
              setVox(Math.round(px + dx), iy, Math.round(pz + dz), iy === collarY + 1 ? BRONZE_GILT : BRONZE_DEEP, 'metallic_forged');
            }
          }
        }
      }
    }
  };

  const VIOLET_PAL = [VIOLET_DEEP, VIOLET_MID, VIOLET_BRIGHT, VIOLET_TIP, RUNE_VIOLET];
  const CYAN_PAL = [CYAN_DEEP, CYAN_MID, CYAN_BRIGHT, CYAN_TIP, RUNE_CYAN];

  // 1. 主高紫晶柱 (中心偏左，高达 y = 71，中下部带青铜共鸣箍)
  stampHexCrystal({
    bx: cx - 3, by: 12, bz: cz - 1,
    height: 59, radius: 5.2, tiltX: -0.10, tiltZ: -0.04,
    palette: VIOLET_PAL, collarY: 22,
  });
  // 2. 副高冰蓝晶柱 (中心偏右，高达 y = 61，带青铜共鸣箍)
  stampHexCrystal({
    bx: cx + 5, by: 12, bz: cz + 2,
    height: 49, radius: 4.5, tiltX: 0.15, tiltZ: 0.06,
    palette: CYAN_PAL, collarY: 20,
  });
  // 3. 左侧大倾角冰蓝共振晶柱
  stampHexCrystal({
    bx: cx - 9, by: 11, bz: cz - 4,
    height: 36, radius: 3.7, tiltX: -0.25, tiltZ: -0.10,
    palette: CYAN_PAL, collarY: null,
  });
  // 4. 右侧斜出紫晶柱
  stampHexCrystal({
    bx: cx + 10, by: 10, bz: cz - 3,
    height: 33, radius: 3.5, tiltX: 0.26, tiltZ: -0.12,
    palette: VIOLET_PAL, collarY: null,
  });
  // 5. 前左紫晶副刺
  stampHexCrystal({
    bx: cx - 6, by: 10, bz: cz + 6,
    height: 27, radius: 3.1, tiltX: -0.16, tiltZ: 0.23,
    palette: VIOLET_PAL, collarY: null,
  });
  // 6. 后右冰蓝副刺
  stampHexCrystal({
    bx: cx + 3, by: 10, bz: cz - 8,
    height: 28, radius: 3.1, tiltX: 0.11, tiltZ: -0.24,
    palette: CYAN_PAL, collarY: null,
  });
  // 7. 前右低矮紫晶芽柱
  stampHexCrystal({
    bx: cx + 7, by: 9, bz: cz + 8,
    height: 20, radius: 2.6, tiltX: 0.22, tiltZ: 0.22,
    palette: VIOLET_PAL, collarY: null,
  });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export const buildVisual = build;

export default {
  id,
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
};
