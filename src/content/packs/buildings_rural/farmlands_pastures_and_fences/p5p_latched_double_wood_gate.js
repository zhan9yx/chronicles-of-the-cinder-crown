/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_latched_double_wood_gate.js
 * Phase 5 乡村农田硬表面场景道具微体素精雕：带插销双开木栅门（c10_frm_latched_double_wood_gate）
 * 纯硬质微体素精雕（VS = 1/32m，宽约 2.63m，高约 1.66m，深约 0.72m），无水体/布料/植被。
 * 结构包含：贴地碎石门槛与左右切角石墩柱础（y=0 稳固着地）、粗壮方木门柱与四坡防雨柱帽、
 * 左右双扇呈自然微开角度的斜撑横梁木栅门（五根削尖栅板 + 三道横梁 + 对角斜撑木 + 木榫钉），
 * 以及锻铁长合页、中缝可滑动铁插销、插销扣耳与经 g.clear() 镂空环心的双侧铁拉环（metallic_forged），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c10_frm_latched_double_wood_gate';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([2.5938, 1.6563, 0.5313]);

export const furnishingMeta = Object.freeze({
  category: 'rural_fence_gate',
  subcategory: 'latched_double_wood_gate',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'gate_latch',
      kind: 'control',
      approachLocal: { position: { x: 0, y: 0, z: 0.85 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0, y: 0.81, z: 0.25 }, yawRad: Math.PI },
      exitLocal: { position: { x: 0, y: 0, z: 0.85 }, yawRad: Math.PI },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'wood_gate_latch_control',
      kind: 'control',
      socket: 'gate_latch',
      at: [0, 0.81, 0.25],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道
const MAT_STONE = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_FORGED = 'forged_metal';

// 19 阶石墩柱础、粗壮方木门柱、风化木栅板、斜撑横梁与锻铁五金色板（全整数 RGB）
const PAL = Object.freeze({
  // 石墩柱础与地槛条石
  stoneLight: 0xa6a198,
  stoneMid: 0x827d75,
  stoneWarm: 0x918373,
  stoneDark: 0x5c5852,
  stoneDeep: 0x3b3834,
  // 粗壮方木门柱与坡顶柱帽
  postLight: 0x8c633e,
  postMid: 0x6e4b2d,
  postWarm: 0x7d5330,
  postDark: 0x4f341e,
  postDeep: 0x332012,
  // 木栅门板、横梁、斜撑与木榫
  plankLight: 0xb88c5c,
  plankMid: 0x996f43,
  plankWarm: 0xa87a4a,
  plankDark: 0x6b4a2b,
  // 锻铁长合页、滑动插销、铁拉环与铆钉（metallic_forged）
  ironSpec: 0x8c96a3,
  ironLight: 0x5e6670,
  ironMid: 0x3d434a,
  ironDark: 0x24282e,
  ironRust: 0x663826,
});

function setV(g, x, y, z, color, mat = MAT_TIMBER) {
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

function woodGrain(x, y, z, light, mid, warm, dark) {
  const v = Math.abs(Math.imul(x, 19) + Math.imul(y, 5) + Math.imul(z, 31)) % 11;
  if (v === 0 || v === 7) return dark;
  if (v === 2 || v === 5) return light;
  if (v === 4 || v === 9) return warm;
  return mid;
}

/**
 * 构建左右粗壮方木门柱、切角石墩柱础、四坡防雨柱帽与低矮条石门槛（y = 0..52，稳固着地 y = 0）。
 */
function buildGatePostsAndStonePlinths(g, cx, cz) {
  // 1. 低矮条石地槛（连接左右石墩，y = 0..1，x = cx - 35 .. cx + 35）
  for (let dx = -34; dx <= 34; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      if (Math.abs(dz) === 4 && (Math.abs(dx) % 6 === 0)) continue;
      const isJoint = Math.abs(dx) % 9 === 0;
      for (let y = 0; y <= 1; y++) {
        if (y === 1 && (isJoint || Math.abs(dz) === 4)) continue;
        const col = y === 0 ? PAL.stoneDeep : (Math.abs(dx) % 3 === 0 ? PAL.stoneWarm : PAL.stoneMid);
        setV(g, cx + dx, y, cz + dz, col, MAT_STONE);
      }
    }
  }

  // 2. 左右对称门柱（x = cx - 36 与 x = cx + 36）
  for (const s of [-1, 1]) {
    const px = cx + s * 36;

    // 石墩柱础（y = 0..10，底部宽 11×11，上阶收至 9×9，带切角石缝）
    for (let y = 0; y <= 10; y++) {
      const hw = y <= 4 ? 5 : (y <= 8 ? 4 : 4);
      for (let ox = -hw; ox <= hw; ox++) {
        for (let oz = -hw; oz <= hw; oz++) {
          if (Math.abs(ox) === hw && Math.abs(oz) === hw && y >= 4) continue;
          if (y === 10 && (Math.abs(ox) === hw || Math.abs(oz) === hw)) continue;
          const isMortar = y === 4 && (Math.abs(ox) === hw || Math.abs(oz) === hw);
          let col = PAL.stoneMid;
          if (y === 0) col = PAL.stoneDeep;
          else if (isMortar) col = PAL.stoneDark;
          else if (y === 9 || y === 10) col = PAL.stoneLight;
          else if ((Math.abs(ox * 3 + oz * 5 + y) % 7) === 0) col = PAL.stoneWarm;
          setV(g, px + ox, y, cz + oz, col, MAT_STONE);
        }
      }
    }

    // 粗壮方木门柱身（y = 10..47，截面 7×7，四角倒棱）
    for (let y = 10; y <= 47; y++) {
      for (let ox = -3; ox <= 3; ox++) {
        for (let oz = -3; oz <= 3; oz++) {
          if (Math.abs(ox) === 3 && Math.abs(oz) === 3) continue;
          // 底部与顶部锻铁抱柱箍带（y = 11..12 与 y = 44..45）
          const isIronBand = (y === 11 || y === 12 || y === 44 || y === 45) && (Math.abs(ox) === 3 || Math.abs(oz) === 3);
          if (isIronBand) {
            const isBolt = (ox === 0 || oz === 0) && (y === 12 || y === 45);
            setV(g, px + ox, y, cz + oz, isBolt ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
          } else {
            const col = woodGrain(px + ox, y, cz + oz, PAL.postLight, PAL.postMid, PAL.postWarm, PAL.postDark);
            setV(g, px + ox, y, cz + oz, col, MAT_TIMBER);
          }
        }
      }
    }

    // 四坡防雨柱帽（y = 47..52，外挑飞檐 9×9 逐层收尖至顶钉）
    for (let dy = 0; dy <= 4; dy++) {
      const hw = 5 - dy;
      const y = 47 + dy;
      for (let ox = -hw; ox <= hw; ox++) {
        for (let oz = -hw; oz <= hw; oz++) {
          const onHipRidge = Math.abs(ox) === Math.abs(oz) && dy >= 1;
          const onEave = dy === 0 && (Math.abs(ox) === hw || Math.abs(oz) === hw);
          if (onHipRidge) {
            setV(g, px + ox, y, cz + oz, dy === 4 ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
          } else if (onEave) {
            setV(g, px + ox, y, cz + oz, PAL.postDeep, MAT_TIMBER);
          } else {
            const col = (dy >= 3) ? PAL.postLight : ((Math.abs(ox) + Math.abs(oz)) & 1 ? PAL.postWarm : PAL.postDark);
            setV(g, px + ox, y, cz + oz, col, MAT_TIMBER);
          }
        }
      }
    }
    // 柱帽顶锻铁避雨尖钉（y = 52）
    setV(g, px, 52, cz, PAL.ironSpec, MAT_FORGED);
  }
}

/**
 * 构建单扇微开角度的斜撑横梁木栅门、锻铁长合页、滑动插销与铁拉环。
 * side = -1 左扇（铰链在 cx - 32），side = +1 右扇（铰链在 cx + 32）。
 */
function buildGateLeaf(g, cx, cz, side, openAngleRad) {
  const pivotX = cx + side * 32.5;
  const pivotZ = cz;
  const leafLen = 31.0; // 单扇宽约 0.97m，合拢时中缝留约 1.5 体素余量
  const ca = Math.cos(openAngleRad);
  const sa = Math.sin(openAngleRad);

  // 门扇局部坐标 (u: 0 铰链端 -> leafLen 中缝端, y: 高度, t: 门扇法向厚度 [-2..+2])
  function leafToWorld(u, y, t) {
    const dir = -side; // 左扇向 +X 伸展，右扇向 -X 伸展
    const wx = pivotX + dir * u * ca - t * sa * dir;
    const wz = pivotZ + u * sa + t * ca;
    return [wx, y, wz];
  }

  // 1. 铰链端立梃 (u = 0..3) 与中缝端立梃 (u = leafLen - 3 .. leafLen)，高度 y = 6..40
  const stiles = [
    { u0: 0, u1: 3.2, yTop: 40 },
    { u0: leafLen - 3.2, u1: leafLen, yTop: 42 },
  ];
  for (const st of stiles) {
    for (let y = 6; y <= st.yTop; y++) {
      for (let u = st.u0; u <= st.u1; u += 0.5) {
        for (let t = -1.2; t <= 1.2; t += 0.6) {
          if (y === st.yTop && Math.abs(t) > 0.7) continue;
          const [wx, wy, wz] = leafToWorld(u, y, t);
          const col = woodGrain(Math.round(u * 2), y, Math.round(t * 2), PAL.postLight, PAL.postMid, PAL.postWarm, PAL.postDark);
          setV(g, wx, wy, wz, col, MAT_TIMBER);
        }
      }
    }
  }

  // 2. 三道水平横梁（底横梁 y = 9..12，中横梁 y = 23..26，顶横梁 y = 35..38）
  const rails = [
    { y0: 9,  y1: 12 },
    { y0: 23, y1: 26 },
    { y0: 35, y1: 38 },
  ];
  for (const rl of rails) {
    for (let y = rl.y0; y <= rl.y1; y++) {
      for (let u = 0; u <= leafLen; u += 0.5) {
        for (let t = -1.2; t <= 1.2; t += 0.6) {
          const [wx, wy, wz] = leafToWorld(u, y, t);
          const col = woodGrain(Math.round(u), y * 2, Math.round(t), PAL.plankLight, PAL.plankMid, PAL.plankWarm, PAL.plankDark);
          setV(g, wx, wy, wz, col, MAT_TIMBER);
        }
      }
    }
  }

  // 3. 对角斜撑木梁（从铰链端底角 (u=2, y=11) 斜撑至中缝端顶角 (u=leafLen-2, y=36)，t ∈ [-1.6, 0.2] 位于背面承力）
  const braceSteps = 80;
  for (let i = 0; i <= braceSteps; i++) {
    const f = i / braceSteps;
    const bu = 2.5 + f * (leafLen - 5.0);
    const by = 11.5 + f * 24.5;
    for (let dy = -1.6; dy <= 1.6; dy += 0.8) {
      for (let t = -1.6; t <= 0.4; t += 0.6) {
        const [wx, wy, wz] = leafToWorld(bu, by + dy, t);
        const col = (Math.abs(dy) > 1.2) ? PAL.postDark : PAL.postWarm;
        setV(g, wx, wy, wz, col, MAT_TIMBER);
      }
    }
  }

  // 4. 五根竖向削尖木栅板（分布在两立梃之间，带弧形缓升轮廓与木榫钉，t ∈ [0.2, 1.6] 位于正面）
  const picketPositions = [6.2, 11.0, 15.8, 20.6, 25.4];
  for (let idx = 0; idx < picketPositions.length; idx++) {
    const pu = picketPositions[idx];
    // 门扇顶部向中缝微拱上升
    const yPeak = 39 + Math.round(idx * 0.75);
    for (let y = 7; y <= yPeak; y++) {
      const taper = y >= yPeak - 2 ? (yPeak - y + 1) * 0.45 : 1.45;
      for (let du = -taper; du <= taper; du += 0.5) {
        for (let t = 0.0; t <= 1.5; t += 0.6) {
          const [wx, wy, wz] = leafToWorld(pu + du, y, t);
          const isPeg = t >= 1.1 && Math.abs(du) <= 0.4 && (y === 11 || y === 25 || y === 36);
          const col = isPeg
            ? PAL.postDeep
            : woodGrain(idx * 7 + Math.round(du * 2), y, Math.round(t * 2), PAL.plankLight, PAL.plankMid, PAL.plankWarm, PAL.plankDark);
          setV(g, wx, wy, wz, col, MAT_TIMBER);
        }
      }
    }
  }

  // 5. 上下两副重型锻铁长合页（y = 10..12 与 y = 36..38，从门柱环抱铰轴延伸至门扇横梁）
  const hingeYs = [10, 36];
  for (const hy of hingeYs) {
    // 门柱一侧的锻铁铰耳与圆轴（确保门扇与门柱 100% 6-连通）
    const postEdgeX = cx + side * 33;
    for (let y = hy - 1; y <= hy + 3; y++) {
      for (let ox = -2; ox <= 2; ox++) {
        for (let oz = -2; oz <= 2; oz++) {
          if (Math.hypot(ox, oz) <= 2.2) {
            const col = (y === hy + 3 || oz === 2) ? PAL.ironSpec : PAL.ironMid;
            setV(g, postEdgeX + ox, y, cz + oz, col, MAT_FORGED);
          }
        }
      }
    }
    // 延伸至门扇正反面的长条锻铁合页臂（u = 0 .. 18，矛头收尖 + 铁铆钉）
    for (let u = 0; u <= 18; u += 0.5) {
      const halfH = u > 15 ? 1.5 - (u - 15) * 0.35 : 1.3;
      for (let dy = -halfH; dy <= halfH; dy += 0.6) {
        for (let t = -1.8; t <= 2.0; t += 0.6) {
          if (Math.abs(t) < 1.1 && u > 2) continue; // 紧贴木梁正反两面
          const [wx, wy, wz] = leafToWorld(u, hy + 1 + dy, t);
          const isRivet = Math.abs(dy) <= 0.5 && (Math.abs(u - 5) < 0.6 || Math.abs(u - 10) < 0.6 || Math.abs(u - 15) < 0.6);
          const isRust = ((Math.round(u) + hy) % 9 === 0) && !isRivet;
          const col = isRivet ? PAL.ironSpec : (isRust ? PAL.ironRust : (t > 1.2 ? PAL.ironLight : PAL.ironDark));
          setV(g, wx, wy, wz, col, MAT_FORGED);
        }
      }
    }
  }

  // 6. 中缝铁拉环（每扇门中缝立梃正面 y = 19..23，环心经 g.clear() 精准镂空）
  const ringU = leafLen - 2.2;
  const ringY = 21;
  // 圆形铁底盘（t = 1.6..2.2）
  for (let du = -1.6; du <= 1.6; du += 0.5) {
    for (let dy = -1.6; dy <= 1.6; dy += 0.5) {
      if (Math.hypot(du, dy) <= 1.6) {
        const [wx, wy, wz] = leafToWorld(ringU + du, ringY + 2 + dy, 1.8);
        setV(g, wx, wy, wz, PAL.ironDark, MAT_FORGED);
      }
    }
  }
  // 垂挂锻铁拉环（外径 2.4，内径 1.2 镂空）
  for (let du = -2.5; du <= 2.5; du += 0.5) {
    for (let dy = -2.5; dy <= 2.5; dy += 0.5) {
      const d = Math.hypot(du, dy);
      if (d > 2.5) continue;
      const [wx, wy, wz] = leafToWorld(ringU + du, ringY - 1 + dy, 2.6);
      if (d < 1.25) {
        clearV(g, wx, wy, wz);
      } else {
        setV(g, wx, wy, wz, (dy > 0) ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
      }
    }
  }
  // 环扣挂耳（将拉环与底盘 6-连通）
  for (let t = 1.6; t <= 2.8; t += 0.5) {
    const [wx, wy, wz] = leafToWorld(ringU, ringY + 1.5, t);
    setV(g, wx, wy, wz, PAL.ironLight, MAT_FORGED);
  }

  // 7. 中缝可滑动铁插销（左扇装滑动插销滑轨与横栓手柄，右扇装插销扣耳）
  if (side === -1) {
    // 两个固定滑轨卡环（u = leafLen - 7 与 u = leafLen - 2，y = 24..27）
    for (const bu of [leafLen - 7.5, leafLen - 2.0]) {
      for (let dy = -1.5; dy <= 1.5; dy += 0.5) {
        for (let t = 1.4; t <= 3.0; t += 0.5) {
          const [wx, wy, wz] = leafToWorld(bu, 25.5 + dy, t);
          setV(g, wx, wy, wz, PAL.ironDark, MAT_FORGED);
        }
      }
    }
    // 水平可滑动锻铁插销主杆（u = leafLen - 10 .. leafLen + 2.5，略微伸出中缝）
    for (let u = leafLen - 10.0; u <= leafLen + 2.5; u += 0.5) {
      for (let dy = -0.6; dy <= 0.6; dy += 0.6) {
        for (let t = 2.0; t <= 2.8; t += 0.4) {
          const [wx, wy, wz] = leafToWorld(u, 25.5 + dy, t);
          setV(g, wx, wy, wz, (dy > 0) ? PAL.ironSpec : PAL.ironLight, MAT_FORGED);
        }
      }
    }
    // 插销后端竖向弯折推拉手柄（u = leafLen - 10, y = 25..29）
    for (let y = 25; y <= 29; y++) {
      const [wx, wy, wz] = leafToWorld(leafLen - 10.0, y, 2.8);
      setV(g, wx, wy, wz, y === 29 ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
      const [wx2, wy2, wz2] = leafToWorld(leafLen - 10.0, y, 3.3);
      if (y >= 28) setV(g, wx2, wy2, wz2, PAL.ironSpec, MAT_FORGED);
    }
  } else {
    // 右扇对应的锻铁插销扣耳（u = leafLen - 1.5 .. leafLen + 0.5, y = 24..27）
    for (let du = -1.5; du <= 0.5; du += 0.5) {
      for (let dy = -1.5; dy <= 1.5; dy += 0.5) {
        for (let t = 1.4; t <= 3.2; t += 0.5) {
          const isHole = Math.abs(dy) <= 0.6 && t >= 2.0 && t <= 2.6;
          const [wx, wy, wz] = leafToWorld(leafLen + du, 25.5 + dy, t);
          if (isHole) {
            clearV(g, wx, wy, wz);
          } else {
            setV(g, wx, wy, wz, t >= 2.8 ? PAL.ironSpec : PAL.ironMid, MAT_FORGED);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(88, 56, 36, VS);
  const cx = 44;
  const cz = 14;

  // 1. 左右粗壮方木门柱、石墩柱础、四坡防雨柱帽与低矮条石门槛（y = 0..52）
  buildGatePostsAndStonePlinths(g, cx, cz);

  // 2. 左扇木栅门（微开约 5 度，装滑动锻铁插销与铁拉环）
  buildGateLeaf(g, cx, cz, -1, 0.09);

  // 3. 右扇木栅门（微开约 15 度，装插销扣耳与铁拉环，形成自然迎客开合层次）
  buildGateLeaf(g, cx, cz, 1, 0.26);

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
