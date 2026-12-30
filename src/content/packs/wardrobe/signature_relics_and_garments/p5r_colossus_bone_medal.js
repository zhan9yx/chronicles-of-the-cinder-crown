/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/p5r_colossus_bone_medal.js
 * Phase 5 铭记遗物微体素精雕：巨像骨雕勋章（c9_sig_relic_colossus_bone_medal）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料模拟/植被（缎带采用纯实体微体素折褶精雕）。
 * 结构包含：贴地深红漆木阶梯陈列托架与前缘铭文小铜牌（y=0 稳固着地，底框拱隙、托架背窗与勋章穿环孔经 g.clear() 精准镂空）、
 * 斜倚于托架上的厚重象牙骨雕盾形勋章（外圈铆接古铜齿环 + 中央阳刻巨像战盔高浮雕 + 眼缝微光点 emissive_rune），
 * 以及顶部锻铜穿环、实体折褶绯红金边缎带与古铜横扣（forged_metal），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_sig_relic_colossus_bone_medal';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.2891, 0.4219, 0.2266]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'signature_relic', 'medal', 'colossus_bone', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'signature_relic',
  subcategory: 'colossus_bone_medal',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_colossus_bone_medal_inspect',
      kind: 'inspect',
      role: 'inspect_signature_relic',
      actionId: 'equip_or_inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.42 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.211, z: 0.1633 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.5 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

// 材质通道
const MAT_SOLID = 'plaster';
const MAT_FORGED = 'brass';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶深红漆木、古铜齿环与铭牌、象牙巨像骨雕、绯红实体折褶缎带与铭文微光色板（全整数 RGB）
const PAL = Object.freeze({
  // 深红漆木陈列托架
  lacqDeep: 0x1f0a0c,
  lacqDark: 0x3b1216,
  lacqCrimson: 0x631c21,
  lacqBright: 0x87292d,
  // 古铜齿环、穿环、横扣与铭文小铜牌（forged_metal）
  brassSpec: 0xfff0b0,
  bronzeBright: 0xe0b24c,
  bronzeMid: 0xad7b28,
  bronzeDark: 0x6b4815,
  verdigris: 0x3b786a,
  // 厚重象牙骨雕与巨像战盔浮雕
  boneWhite: 0xf7f0df,
  boneIvory: 0xe6d8bc,
  boneWarm: 0xc9b48f,
  boneOchre: 0x9c8460,
  boneRecess: 0x5c4a35,
  // 实体雕琢折褶缎带
  ribDeep: 0x4a0c14,
  ribCrimson: 0x8c1926,
  ribScarlet: 0xc42934,
  ribGold: 0xe8bd51,
  // 战盔目缝与铜牌铭文微光点（emissive_rune）
  runeGold: 0xffe680,
  runeAmber: 0xff9933,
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

/**
 * 计算斜倚勋章局部坐标系 (u, v, w) 到世界体素坐标 (x, y, z) 的映射。
 * 勋章向后微仰约 16 度，面向 +Z 展示。
 */
function medalToWorld(cx, cz, u, v, w) {
  const tilt = 0.28; // ~16 deg backward lean
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const baseY = 25.0;
  const baseZ = cz + 2.0;
  const x = cx + u;
  const y = baseY + v * ct + w * st;
  const z = baseZ - v * st + w * ct;
  return [x, y, z];
}

/**
 * 构建深红漆木陈列托架、斜撑背架与前缘铭文小铜牌（y = 0..48，稳固着地 y = 0）。
 */
function buildLacquerEaselAndPlaque(g, cx, cz) {
  // 1. 两阶深红漆木斜切底座（y = 0..6）
  for (let y = 0; y <= 6; y++) {
    const halfX = y <= 2 ? 18 : 16;
    const halfZ = y <= 2 ? 14 : 12;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > halfX + halfZ - 4) continue;
        const onRim = Math.abs(dx) >= halfX - 1 || Math.abs(dz) >= halfZ - 1;
        if (y === 0) {
          setV(g, cx + dx, y, cz + dz, onRim ? PAL.bronzeDark : PAL.lacqDeep, onRim ? MAT_FORGED : 'timber');
        } else if (onRim && (y === 2 || y === 6)) {
          setV(g, cx + dx, y, cz + dz, PAL.bronzeBright, MAT_FORGED);
        } else {
          const col = (y >= 5) ? PAL.lacqBright : (onRim ? PAL.lacqDark : PAL.lacqCrimson);
          setV(g, cx + dx, y, cz + dz, col, 'timber');
        }
      }
    }
  }

  // 底座底部左右减重拱槽（用 g.clear() 挖空，保留四周实心着地承足）
  for (let y = 0; y <= 1; y++) {
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        clearV(g, cx + dx, y, cz + dz);
      }
    }
  }

  // 2. 底座前缘铭文小铜牌（y = 1..5, z = cz + 12..14, x = cx - 8 .. cx + 8）
  for (let y = 1; y <= 5; y++) {
    const zOff = 14 - Math.floor((y - 1) * 0.45);
    for (let dx = -8; dx <= 8; dx++) {
      const isBorder = Math.abs(dx) === 8 || y === 1 || y === 5;
      const isRivet = (Math.abs(dx) === 7) && (y === 2 || y === 4);
      const isInscription = (y === 3) && Math.abs(dx) <= 5 && ((dx + 10) % 2 === 0);
      if (isInscription) {
        setV(g, cx + dx, y, cz + zOff, PAL.runeGold, MAT_EMISSIVE);
      } else if (isRivet) {
        setV(g, cx + dx, y, cz + zOff, PAL.brassSpec, MAT_FORGED);
      } else if (isBorder) {
        setV(g, cx + dx, y, cz + zOff, PAL.bronzeBright, MAT_FORGED);
      } else {
        setV(g, cx + dx, y, cz + zOff, PAL.bronzeDark, MAT_FORGED);
      }
      // 背后实心衬托连接到底座
      setV(g, cx + dx, y, cz + zOff - 1, PAL.lacqDark, 'timber');
    }
  }

  // 3. 漆木斜倚背架与后支腿（承托斜倚的勋章与顶部缎带扣，y = 5..49）
  for (let y = 6; y <= 49; y++) {
    const t = (y - 6) / 43;
    const zBack = Math.round(cz + 3.5 - t * 11.5);
    const halfW = y <= 12 ? 12 : (y <= 38 ? 10 : 8);
    for (let dx = -halfW; dx <= halfW; dx++) {
      for (let oz = -2; oz <= 0; oz++) {
        const isEdge = Math.abs(dx) >= halfW - 1 || y === 49;
        const col = isEdge ? PAL.bronzeMid : (oz === 0 ? PAL.lacqCrimson : PAL.lacqDark);
        setV(g, cx + dx, y, zBack + oz, col, isEdge ? MAT_FORGED : 'timber');
      }
    }
  }

  // 背架中央镂空减重窗（用 g.clear() 精准挖空）
  for (let y = 14; y <= 34; y++) {
    const t = (y - 6) / 43;
    const zBack = Math.round(cz + 3.5 - t * 11.5);
    for (let dx = -5; dx <= 5; dx++) {
      for (let oz = -3; oz <= 0; oz++) {
        clearV(g, cx + dx, y, zBack + oz);
      }
    }
  }

  // 后侧双支腿（从背架中上部斜撑回底座后缘 y = 6, z = cz - 10，稳固三角支撑）
  for (const s of [-1, 1]) {
    for (let y = 6; y <= 34; y++) {
      const t = (y - 6) / 28;
      const lx = cx + s * (8 - Math.round(t * 2));
      const lz = Math.round(cz - 10 + t * 5.0);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const isTrim = y === 6 || y === 20 || y === 34;
          setV(g, lx + ox, y, lz + oz, isTrim ? PAL.bronzeMid : PAL.lacqDark, isTrim ? MAT_FORGED : 'timber');
        }
      }
    }
  }

  // 前下双古铜托钩（y = 6..12, z = cz + 5..9，托住勋章底缘）
  for (const s of [-1, 1]) {
    const hx = cx + s * 6;
    for (let y = 6; y <= 11; y++) {
      for (let z = cz + 4; z <= cz + 9; z++) {
        const isHookTip = z >= cz + 8 && y >= 8;
        const isLedge = y <= 8;
        if (!isHookTip && !isLedge) continue;
        for (let ox = -1; ox <= 1; ox++) {
          setV(g, hx + ox, y, z, (y === 11 || ox === 0) ? PAL.brassSpec : PAL.bronzeMid, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建厚重象牙骨雕盾形勋章、外圈铆接古铜齿环与中央阳刻巨像战盔浮雕。
 */
function buildColossusBoneShieldMedal(g, cx, cz) {
  // 盾形轮廓距离函数（在勋章局部平面 (u, v) 中，v ∈ [-15, +14]，上宽平拱、下尖收盾形）
  function shieldMetric(u, v) {
    if (v > 14.5 || v < -15.5) return 2.0;
    const tDown = Math.max(0, (4 - v) / 19.5); // 0 上半 -> 1 底尖
    const maxW = v >= 4
      ? 13.4 - Math.pow((v - 4) / 10.5, 2) * 2.4
      : Math.max(0.5, 13.4 * Math.pow(1 - tDown * 0.92, 0.72));
    const normU = Math.abs(u) / maxW;
    const normTop = v > 10 ? (v - 10) / 4.2 : 0;
    return Math.max(normU, normTop);
  }

  // 1. 盾形主体 + 外圈铆接古铜齿环（w ∈ [-2, +3]）
  for (let v = -17; v <= 16; v++) {
    for (let u = -17; u <= 17; u++) {
      const m = shieldMetric(u, v);
      const ang = Math.atan2(v, u);
      const tooth = Math.cos(ang * 12);
      const isOuterTooth = m > 0.98 && m <= 1.13 && tooth > 0.48 && v > -15 && v < 15;

      if (m > 1.0 && !isOuterTooth) continue;

      if (isOuterTooth) {
        // 外圈古铜齿环凸齿（forged_metal）
        for (let w = -1; w <= 2; w++) {
          const [wx, wy, wz] = medalToWorld(cx, cz, u, v, w);
          const col = w === 2 ? PAL.brassSpec : (w === 1 ? PAL.bronzeBright : PAL.bronzeDark);
          setV(g, wx, wy, wz, col, MAT_FORGED);
        }
        continue;
      }

      const isBronzeRim = m >= 0.84;
      const isInnerBead = m >= 0.76 && m < 0.84;
      const isRivet = isBronzeRim && m > 0.89 && m < 0.96 && Math.cos(ang * 12) > 0.82;

      for (let w = -2; w <= 3; w++) {
        // 背面平贴托架，正面有阶梯浮雕厚度
        if (w === 3 && !isBronzeRim && !isInnerBead) continue;
        const [wx, wy, wz] = medalToWorld(cx, cz, u, v, w);

        if (isRivet && w >= 2) {
          setV(g, wx, wy, wz, PAL.brassSpec, MAT_FORGED);
        } else if (isBronzeRim) {
          const isPatina = w === 1 && ((Math.abs(u + v)) % 9 === 0);
          const col = isPatina ? PAL.verdigris : (w >= 2 ? PAL.bronzeBright : (w >= 0 ? PAL.bronzeMid : PAL.bronzeDark));
          setV(g, wx, wy, wz, col, MAT_FORGED);
        } else if (isInnerBead) {
          // 象牙骨雕内框凸棱
          const col = w >= 2 ? PAL.boneWhite : PAL.boneOchre;
          setV(g, wx, wy, wz, col, MAT_SOLID);
        } else {
          // 象牙骨雕盾底（带细微骨纹与四周阴影凹槽）
          const isRecessedField = w === 2;
          if (isRecessedField) {
            const grain = ((Math.abs(u * 3 + v) % 7) === 0) ? PAL.boneOchre : PAL.boneWarm;
            setV(g, wx, wy, wz, m > 0.68 ? PAL.boneRecess : grain, MAT_SOLID);
          } else {
            setV(g, wx, wy, wz, PAL.boneIvory, MAT_SOLID);
          }
        }
      }
    }
  }

  // 2. 中央阳刻巨像战盔高浮雕（w = 3..6，清晰立体轮廓）
  for (let v = -10; v <= 10; v++) {
    for (let u = -9; u <= 9; u++) {
      const au = Math.abs(u);
      // 巨像战盔轮廓：穹顶冠脊 + 两侧上弯巨角 + 宽阔眉甲 + 护颊下颌
      const inDome = v >= 1 && v <= 8 && (u * u) / 36 + ((v - 1) * (v - 1)) / 49 <= 1.0;
      const inFace = v >= -8 && v <= 2 && au <= (5.8 - Math.max(0, (-2 - v) * 0.45));
      const inHorn = v >= 3 && v <= 9 && au >= 4.5 && au <= 8.6 && Math.abs(v - (3.5 + (au - 4.5) * 1.25)) <= 1.5;
      const inCrest = v >= 5 && v <= 10 && au <= 1.4;

      if (!inDome && !inFace && !inHorn && !inCrest) continue;

      // 战盔 T 形幽暗目缝与中央鼻梁护脊
      const isEyeSlit = v >= -1 && v <= 0 && au >= 1.4 && au <= 4.0;
      const isEyeEmber = v === 0 && (au === 2 || au === 3);
      const isMouthSlit = v >= -6 && v <= -2 && au <= 0.8;
      const isNasalRidge = v >= -5 && v <= 9 && au <= 1.1 && !isMouthSlit;
      const isBrowBar = v === 1 && au <= 5.5;

      const maxW = (inCrest || isNasalRidge || isBrowBar) ? 6 : (inHorn ? 5 : 5);
      for (let w = 3; w <= maxW; w++) {
        const [wx, wy, wz] = medalToWorld(cx, cz, u, v, w);
        if (isEyeEmber && w === 3) {
          setV(g, wx, wy, wz, PAL.runeAmber, MAT_EMISSIVE);
        } else if (isEyeSlit || isMouthSlit) {
          if (w === 3) setV(g, wx, wy, wz, PAL.boneRecess, MAT_SOLID);
        } else if (isCrestOrRidge(inCrest, isNasalRidge, isBrowBar) && w >= 5) {
          setV(g, wx, wy, wz, w === 6 ? PAL.boneWhite : PAL.boneIvory, MAT_SOLID);
        } else if (inHorn) {
          const col = (w === 5 && au > 6.5) ? PAL.brassSpec : (w === 5 ? PAL.boneWhite : PAL.boneWarm);
          setV(g, wx, wy, wz, col, au > 7.2 ? MAT_FORGED : MAT_SOLID);
        } else {
          const col = w >= 5 ? PAL.boneWhite : (w === 4 ? PAL.boneIvory : PAL.boneWarm);
          setV(g, wx, wy, wz, col, MAT_SOLID);
        }
      }
    }
  }
}

function isCrestOrRidge(a, b, c) {
  return a || b || c;
}

/**
 * 构建顶部锻铜穿环、实体雕琢折褶缎带与古铜横扣（y = 37..51，纯实体微体素）。
 */
function buildSuspensionRingAndPleatedRibbon(g, cx, cz) {
  // 1. 顶部锻铜穿环（位于盾顶 v = 14..18，环孔用 g.clear() 镂空）
  for (let dv = -3; dv <= 3; dv++) {
    for (let du = -4; du <= 4; du++) {
      const d = Math.hypot(du / 3.6, dv / 2.8);
      if (d > 1.0) continue;
      for (let dw = -1; dw <= 2; dw++) {
        const [wx, wy, wz] = medalToWorld(cx, cz, du, 16.5 + dv, dw);
        if (d < 0.48) {
          clearV(g, wx, wy, wz);
        } else {
          const col = dw >= 1 ? PAL.brassSpec : PAL.bronzeMid;
          setV(g, wx, wy, wz, col, MAT_FORGED);
        }
      }
    }
  }

  // 2. 实体雕琢的绯红金边折褶缎带（v = 18..27，带竖向波浪折褶与金线边饰）
  for (let v = 18; v <= 26; v++) {
    const t = (v - 18) / 8;
    const halfU = 7.5 + t * 2.2; // 向上微展的燕尾绶带轮廓
    for (let u = -Math.ceil(halfU); u <= Math.ceil(halfU); u++) {
      if (Math.abs(u) > halfU) continue;
      // 竖向波浪折褶深度（实体微体素褶皱起伏）
      const pleat = Math.sin(u * 1.45);
      const wFront = 1.6 + pleat * 0.9;
      const isGoldTrim = Math.abs(u) >= halfU - 1.5 && Math.abs(u) <= halfU - 0.4;
      const isCenterStripe = Math.abs(u) <= 1.0;

      for (let w = -2; w <= Math.ceil(wFront); w++) {
        const [wx, wy, wz] = medalToWorld(cx, cz, u, v, w);
        if (isGoldTrim || (isCenterStripe && v % 2 === 0)) {
          setV(g, wx, wy, wz, PAL.ribGold, MAT_FORGED);
        } else if (pleat > 0.35 && w >= 1) {
          setV(g, wx, wy, wz, PAL.ribScarlet, 'silk');
        } else if (pleat < -0.35) {
          setV(g, wx, wy, wz, PAL.ribDeep, 'silk');
        } else {
          setV(g, wx, wy, wz, PAL.ribCrimson, 'silk');
        }
      }
    }
  }

  // 3. 顶部古铜缎带横扣与双端饰钮（v = 26..28，牢牢铆接于漆木托架顶梁）
  for (let v = 26; v <= 28; v++) {
    for (let u = -11; u <= 11; u++) {
      for (let w = -2; w <= 3; w++) {
        if (Math.abs(u) === 11 && w === 3) continue;
        const [wx, wy, wz] = medalToWorld(cx, cz, u, v, w);
        const isEndCap = Math.abs(u) >= 10;
        const isGem = u === 0 && v === 27 && w === 3;
        if (isGem) {
          setV(g, wx, wy, wz, PAL.runeGold, MAT_EMISSIVE);
        } else if (isEndCap) {
          setV(g, wx, wy, wz, PAL.brassSpec, MAT_FORGED);
        } else {
          const col = (w >= 2 || v === 28) ? PAL.bronzeBright : PAL.bronzeDark;
          setV(g, wx, wy, wz, col, MAT_FORGED);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(48, 56, 40, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  const cx = 24;
  const cz = 20;

  // 1. 深红漆木阶梯陈列托架、斜撑背架与前缘铭文小铜牌（y = 0..49）
  buildLacquerEaselAndPlaque(g, cx, cz);

  // 2. 厚重象牙骨雕盾形勋章、外圈铆接古铜齿环与中央阳刻巨像战盔浮雕
  buildColossusBoneShieldMedal(g, cx, cz);

  // 3. 顶部锻铜穿环、实体雕琢折褶缎带与古铜横扣
  buildSuspensionRingAndPleatedRibbon(g, cx, cz);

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
