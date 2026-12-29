/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/p5r_cinder_hound_flamefang.js
 * Phase 5 深井秘层首领遗物微体素精雕：烬犬炎牙遗物（c9_dws_rel_cinder_hound_flamefang）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地焦黑兽颌骨残座与侧生断齿（y=0 稳固着地，颌骨髓腔与锁链环孔经 g.clear() 精准镂空）、
 * 箍紧牙根的重型锻铁链箍与两侧垂落贴地的锻铁锁链环（metallic_forged），
 * 以及从颌槽冲天弯弧而起的粗壮焦炭黑曜犬齿巨牙（象牙焦炭渐变 + 纵棱刃脊 + 牙面炽橙余烬火纹 emissive_rune），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 保证整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_dws_rel_cinder_hound_flamefang';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3047, 0.4375, 0.1641]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'boss_relic', 'deepwell_secret', 'cinder_hound', 'flamefang', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'deepwell_boss_relic_flamefang',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'plaster';
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

// 19 阶黑曜焦炭犬齿、焦黑兽颌骨象牙渐变、锻铁链箍与炽橙余烬火纹色板（全整数 RGB）
const PAL = Object.freeze({
  // 焦炭黑曜犬齿表层
  obsDeep: 0x100e12,
  obsDark: 0x1e1a21,
  obsChar: 0x332b34,
  obsSlate: 0x4d434f,
  // 兽颌骨与象牙焦炭渐变
  ivoryBright: 0xede0c8,
  ivoryWarm: 0xd1bda0,
  boneAsh: 0x9c8b78,
  boneSoot: 0x63574e,
  jawChar: 0x2b2421,
  // 锻铁链箍与锁链环（metallic_forged）
  ironSpec: 0x99a3b0,
  ironLight: 0x6c7582,
  ironMid: 0x49505c,
  ironDark: 0x2e333b,
  ironDeep: 0x1a1d24,
  // 炽橙余烬火纹自发光（emissive_rune）
  emberWhite: 0xfff3c4,
  emberGold: 0xffc845,
  emberOrange: 0xff7b1c,
  emberFlame: 0xe6450f,
  emberCrimson: 0x9e1c0a,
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
 * 构建贴地焦黑兽颌骨底座、牙槽脊与侧生残断小犬齿（y = 0..18，稳固着地 y = 0）。
 */
function buildCharredJawboneBase(g, cx, cz) {
  // 1. 焦黑弧形下颌骨主体（沿 X 方向微拱展开，中央宽厚承托主炎牙，y = 0..14）
  for (let y = 0; y <= 14; y++) {
    const tY = y / 14;
    const halfX = 18.5 - tY * 4.5 + Math.sin(tY * Math.PI) * 1.6;
    const halfZ = 10.2 - tY * 2.4;
    for (let dx = -Math.ceil(halfX); dx <= Math.ceil(halfX); dx++) {
      // 颌骨随 |dx| 微微向 -Z 弯折，形成有机兽颌轮廓
      const archZ = -0.022 * dx * dx;
      const localHalfZ = Math.max(2.8, halfZ * (1 - 0.35 * (dx / halfX) * (dx / halfX)));
      const localMaxY = 14 - Math.floor(Math.abs(dx) * 0.28);
      if (y > localMaxY) continue;
      for (let dz = -Math.ceil(localHalfZ + 4); dz <= Math.ceil(localHalfZ + 4); dz++) {
        const nz = (dz - archZ) / localHalfZ;
        const nx = dx / halfX;
        const ell = nx * nx + nz * nz;
        if (ell > 1.0) continue;

        // 表面骨嵴起伏与焦化裂纹
        const ridge = Math.sin(dx * 0.45 + y * 0.35) * 0.12;
        if (ell > 0.96 + ridge && y > 2) continue;

        const isCrack = Math.abs(Math.sin(dx * 0.38 - y * 0.52 + dz * 0.25)) > 0.94 && y >= 3 && y <= 11 && ell > 0.62;
        if (isCrack) {
          setV(g, cx + dx, y, cz + dz, (y > 7) ? PAL.emberOrange : PAL.emberCrimson, MAT_EMISSIVE);
        } else if (y <= 2) {
          setV(g, cx + dx, y, cz + dz, PAL.jawChar, MAT_SOLID);
        } else if (y >= localMaxY - 2 && ell > 0.45) {
          // 颌骨上缘骨脊（烟熏象牙色过渡）
          const col = (Math.abs(dx) < 8) ? PAL.ivoryWarm : PAL.boneAsh;
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        } else if (y >= 7) {
          setV(g, cx + dx, y, cz + dz, ((dx + y) & 1) ? PAL.boneSoot : PAL.boneAsh, MAT_SOLID);
        } else {
          setV(g, cx + dx, y, cz + dz, (ell > 0.78) ? PAL.jawChar : PAL.boneSoot, MAT_SOLID);
        }
      }
    }
  }

  // 2. 颌骨后侧与底部骨髓腔凹槽（使用 g.clear() 精准挖空，塑造真实残骨层次）
  for (let y = 3; y <= 8; y++) {
    for (let dx = -12; dx <= -7; dx++) {
      for (let dz = -5; dz <= -2; dz++) {
        if ((dx + 9.5) * (dx + 9.5) / 6 + (y - 5.5) * (y - 5.5) / 6 < 1.0) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
    for (let dx = 8; dx <= 13; dx++) {
      for (let dz = -5; dz <= -2; dz++) {
        if ((dx - 10.5) * (dx - 10.5) / 6 + (y - 5.5) * (y - 5.5) / 6 < 1.0) {
          clearV(g, cx + dx, y, cz + dz);
        }
      }
    }
  }

  // 3. 左右两侧残留小前臼齿与断齿（y = 9..17，强化兽颌识别度）
  const sideTeeth = [
    { x0: -12, z0: 1, h: 7, leanX: -0.25 },
    { x0: 12, z0: 1, h: 6, leanX: 0.3 },
    { x0: 15, z0: -2, h: 4, leanX: 0.2 },
  ];
  for (const st of sideTeeth) {
    for (let dy = 0; dy <= st.h; dy++) {
      const t = dy / st.h;
      const r = Math.max(0.7, 2.3 * (1 - t * 0.75));
      const tx = st.x0 + dy * st.leanX;
      const rInt = Math.ceil(r);
      for (let ox = -rInt; ox <= rInt; ox++) {
        for (let oz = -rInt; oz <= rInt; oz++) {
          if (Math.hypot(ox, oz) > r) continue;
          const col = t > 0.65 ? PAL.ivoryBright : (t > 0.3 ? PAL.ivoryWarm : PAL.boneSoot);
          setV(g, cx + tx + ox, 10 + dy, cz + st.z0 + oz, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建粗壮弯曲的焦炭黑曜犬齿巨牙与炽橙余烬裂纹（y = 10..55）。
 */
function buildObsidianFlamefang(g, cx, cz) {
  // 沿光滑三次曲线参数化犬齿脊线：根部 (cx-2, 10, cz) -> 中腹向 +X/+Z 弧弯 -> 锐利尖端 (cx+13, 55, cz+5)
  const steps = 150;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 牙根 -> 1 牙尖
    const omt = 1 - t;
    // 三次贝塞尔脊线控制点
    const p0 = { x: -3.0, y: 10.0, z: -1.0 };
    const p1 = { x: -5.5, y: 27.0, z: -2.0 };
    const p2 = { x: 1.5,  y: 44.0, z: 1.5 };
    const p3 = { x: 14.0, y: 55.0, z: 4.5 };

    const sx = omt * omt * omt * p0.x + 3 * omt * omt * t * p1.x + 3 * omt * t * t * p2.x + t * t * t * p3.x;
    const sy = omt * omt * omt * p0.y + 3 * omt * omt * t * p1.y + 3 * omt * t * t * p2.y + t * t * t * p3.y;
    const sz = omt * omt * omt * p0.z + 3 * omt * omt * t * p1.z + 3 * omt * t * t * p2.z + t * t * t * p3.z;

    // 椭圆截面半轴：根部粗壮饱满，向尖端流畅收束并带前/后刃脊
    const rMain = Math.max(0.65, 8.8 * Math.pow(1 - t, 0.72));
    const rSide = Math.max(0.55, 6.4 * Math.pow(1 - t, 0.76));
    const rInt = Math.ceil(rMain) + 1;

    for (let ox = -rInt; ox <= rInt; ox++) {
      for (let oz = -rInt; oz <= rInt; oz++) {
        const ang = Math.atan2(oz, ox);
        // 纵向犬齿釉质血槽与内弯锯齿刃脊
        const flute = 1.0 + 0.08 * Math.cos(ang * 4) + (ox > 0 ? 0.12 * Math.exp(-oz * oz * 0.25) : 0);
        const norm = Math.hypot(ox / (rMain * flute), oz / (rSide * flute));
        if (norm > 1.0) continue;

        const vx = cx + sx + ox;
        const vy = sy;
        const vz = cz + sz + oz;

        // 炽橙余烬火纹（三条沿牙身扭曲上爬的主熔岩裂隙 + 牙根余烬光晕）
        const crack1 = Math.abs(Math.sin(ang * 2.0 + t * 7.5 + 0.4));
        const crack2 = Math.abs(Math.sin(ang * 3.0 - t * 9.0 + 1.2));
        const isDeepFissure = norm > 0.74 && t > 0.06 && t < 0.88 && (crack1 > 0.94 || (crack2 > 0.955 && t < 0.72));
        const isFissureRim = norm > 0.76 && t > 0.05 && t < 0.90 && (crack1 > 0.88 || (crack2 > 0.91 && t < 0.74));
        const isRootGlow = t < 0.14 && norm > 0.80 && Math.cos(ang * 6) > 0.5;

        if (isDeepFissure) {
          // 裂纹中心炽白金至亮橙余烬
          const col = (crack1 > 0.975 || t < 0.28) ? PAL.emberWhite : (t < 0.55 ? PAL.emberGold : PAL.emberOrange);
          setV(g, vx, vy, vz, col, MAT_EMISSIVE);
        } else if (isRootGlow) {
          setV(g, vx, vy, vz, PAL.emberOrange, MAT_EMISSIVE);
        } else if (isFissureRim) {
          // 裂纹边缘焦红余热
          setV(g, vx, vy, vz, (t < 0.45) ? PAL.emberFlame : PAL.emberCrimson, MAT_EMISSIVE);
        } else if (t > 0.78) {
          // 牙尖区域：象牙焦炭渐变过渡至锋利淡象牙刃锋
          const tipEdge = ox > 0 && Math.abs(oz) <= 1.2;
          const col = tipEdge ? PAL.ivoryBright : (t > 0.88 ? PAL.ivoryWarm : PAL.boneAsh);
          setV(g, vx, vy, vz, col, MAT_SOLID);
        } else if (ox > rMain * 0.42 && Math.abs(oz) < rSide * 0.45 && t > 0.35) {
          // 内弯前刃缘：烟熏象牙与灰白磨痕
          const col = t > 0.58 ? PAL.ivoryWarm : PAL.boneAsh;
          setV(g, vx, vy, vz, col, MAT_SOLID);
        } else {
          // 主体焦炭黑曜釉质（深黑曜至火山石板灰阶）
          const sheen = Math.cos(ang - 0.7);
          let col = PAL.obsDark;
          if (sheen > 0.65) col = PAL.obsSlate;
          else if (sheen > 0.15) col = PAL.obsChar;
          else if (sheen > -0.45) col = PAL.obsDark;
          else col = PAL.obsDeep;
          setV(g, vx, vy, vz, col, MAT_SOLID);
        }
      }
    }
  }
}

/**
 * 构建箍紧牙根的锻铁链箍、铆钉扣件与两侧垂落贴地的锻铁锁链环（y = 0..22）。
 */
function buildForgedIronCollarAndChains(g, cx, cz) {
  // 1. 牙根重型锻铁束牙箍环（环绕牙根 y = 13..21，带凹凸锻打棱与铆钉）
  for (let y = 13; y <= 21; y++) {
    const t = (y - 13) / 8;
    const oxCenter = -3.4 - t * 1.1;
    const ozCenter = -1.1 - t * 0.3;
    const isBandRim = y === 13 || y === 14 || y === 20 || y === 21;
    const rX = isBandRim ? 9.6 : 8.9;
    const rZ = isBandRim ? 7.6 : 7.0;
    const rInX = 7.4;
    const rInZ = 5.4;

    for (let dx = -11; dx <= 11; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        const outer = (dx / rX) * (dx / rX) + (dz / rZ) * (dz / rZ);
        const inner = (dx / rInX) * (dx / rInX) + (dz / rInZ) * (dz / rInZ);
        if (outer > 1.0 || inner < 0.88) continue;

        const ang = Math.atan2(dz, dx);
        const isRivet = (y === 17) && Math.cos(ang * 8) > 0.85 && outer > 0.82;
        const isRuneSlot = (y === 17) && Math.cos(ang * 4 + Math.PI / 4) > 0.88 && outer > 0.86;
        if (isRuneSlot) {
          setV(g, cx + oxCenter + dx, y, cz + ozCenter + dz, PAL.emberGold, MAT_EMISSIVE);
        } else if (isRivet) {
          setV(g, cx + oxCenter + dx, y, cz + ozCenter + dz, PAL.ironSpec, MAT_FORGED);
        } else if (isBandRim) {
          setV(g, cx + oxCenter + dx, y, cz + ozCenter + dz, (dz > 0) ? PAL.ironLight : PAL.ironMid, MAT_FORGED);
        } else {
          setV(g, cx + oxCenter + dx, y, cz + ozCenter + dz, (y & 1) ? PAL.ironDark : PAL.ironDeep, MAT_FORGED);
        }
      }
    }
  }

  // 2. 两侧锻铁锚环扣耳与垂落贴地的双节锻铁锁链环（y = 0..17，环孔用 g.clear() 精准镂空）
  const sides = [-1, 1];
  for (const s of sides) {
    const lugX = cx - 4 + s * 10;
    const lugZ = cz - 1;
    // 锻铁扣耳（牢牢桥接箍环与锁链）
    for (let y = 15; y <= 18; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        for (let oz = -2; oz <= 2; oz++) {
          if (Math.hypot(ox, oz) <= 2.1) {
            setV(g, lugX + ox, y, lugZ + oz, (y === 18) ? PAL.ironLight : PAL.ironMid, MAT_FORGED);
          }
        }
      }
    }

    // 上链环（竖向椭圆环，y = 7..16，与扣耳咬合）
    const topCenterX = lugX + s * 3;
    const topCenterY = 12;
    const topCenterZ = lugZ + 2;
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          const ringOut = (dx * dx) / 9 + (dy * dy) / 25;
          const ringIn = (dx * dx) / 2.2 + (dy * dy) / 9.5;
          if (ringOut <= 1.0 && Math.abs(dz) <= 1) {
            if (ringIn < 1.0) {
              clearV(g, topCenterX + dx, topCenterY + dy, topCenterZ + dz);
            } else {
              const col = (dy > 1) ? PAL.ironSpec : (dz > 0 ? PAL.ironLight : PAL.ironDark);
              setV(g, topCenterX + dx, topCenterY + dy, topCenterZ + dz, col, MAT_FORGED);
            }
          }
        }
      }
    }
    // 扣耳到上链环的正交桥接销（确保 6-连通）
    for (let bx = Math.min(lugX, topCenterX); bx <= Math.max(lugX, topCenterX); bx++) {
      for (let bz = lugZ; bz <= topCenterZ; bz++) {
        setV(g, bx, 15, bz, PAL.ironMid, MAT_FORGED);
        setV(g, bx, 16, bz, PAL.ironLight, MAT_FORGED);
      }
    }

    // 下链环（贴地斜卧锁链环，y = 0..8，与上链环咬合并稳固贴地 y = 0）
    const botCenterX = topCenterX + s * 2;
    const botCenterZ = topCenterZ + 3;
    for (let y = 0; y <= 8; y++) {
      const cy = 4;
      const dy = y - cy;
      for (let dz = -5; dz <= 5; dz++) {
        for (let dx = -2; dx <= 2; dx++) {
          const ringOut = (dz * dz) / 25 + (dy * dy) / 16;
          const ringIn = (dz * dz) / 9.0 + (dy * dy) / 4.2;
          if (ringOut <= 1.0 && Math.abs(dx) <= 1) {
            if (ringIn < 1.0 && y >= 2) {
              clearV(g, botCenterX + dx, y, botCenterZ + dz);
            } else {
              const col = y === 0 ? PAL.ironDeep : (y >= 6 ? PAL.ironLight : PAL.ironMid);
              setV(g, botCenterX + dx, y, botCenterZ + dz, col, MAT_FORGED);
            }
          }
        }
      }
    }
    // 上链环底部与下链环顶部的正交咬合节点（确保 6-连通）
    for (let y = 7; y <= 8; y++) {
      for (let bx = Math.min(topCenterX, botCenterX); bx <= Math.max(topCenterX, botCenterX); bx++) {
        for (let bz = topCenterZ; bz <= botCenterZ; bz++) {
          setV(g, bx, y, bz, PAL.ironDark, MAT_FORGED);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(60, 60, 44, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);
  const cx = 29;
  const cz = 20;

  // 1. 焦黑兽颌骨底座与侧生残断小犬齿（y = 0..17）
  buildCharredJawboneBase(g, cx, cz);

  // 2. 粗壮弯曲的焦炭黑曜犬齿巨牙与炽橙余烬火纹（y = 10..55）
  buildObsidianFlamefang(g, cx, cz);

  // 3. 锻铁束牙箍环与两侧垂落贴地的锻铁锁链环（y = 0..21）
  buildForgedIronCollarAndChains(g, cx, cz);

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
