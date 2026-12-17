/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/p5p_porous_pumice_scree_heap.js
 * Phase 5 火山地貌硬表面场景道具微体素精雕：多孔浮岩碎砾堆（c10_dsv_porous_pumice_scree_heap）
 * 纯硬质微体素精雕（VS = 1/32m，占地约 1.75m × 1.56m，高约 1.13m），无水体/布料/植被。
 * 结构包含：贴地风蚀火山砂砾坡堆与风蚀沟槽（y=0 稳固着地）、五块层叠错落的灰褐/赭红/浅灰多孔火山浮岩巨块
 * （表面蜂窝气孔凹坑与岩缝凹龛经 g.clear() 精准挖空），以及四簇嵌生于岩缝中的硫黄矿晶簇
 * （translucent_crystal 柠檬硫黄晶棱 + emissive_rune 地热微光晶核 + metallic_forged 黄铁矿硫化岩斑），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 32; // 0.03125m/体素
const DEFAULT_ID = 'c10_dsv_porous_pumice_scree_heap';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([1.7813, 1.1563, 1.5313]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['landform', 'volcanic', 'pumice', 'scree_heap', 'sulfur_crystal', 'biome_prop'],
    mounts: [
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'biome_landform',
  subcategory: 'volcanic_pumice_scree_heap',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶浅灰多孔浮岩、灰褐碎砾、赭红熔渣、黄铁矿斑与硫黄矿晶簇色板（全整数 RGB）
const PAL = Object.freeze({
  // 浅灰/米灰多孔浮岩
  pumicePale: 0xc9c3b8,
  pumiceBuff: 0xa89f91,
  pumiceAsh: 0x878077,
  pumiceTaupe: 0x6b6259,
  // 灰褐火山砂砾与深玄武基底
  screeLight: 0x73695f,
  screeMid: 0x544b43,
  screeDark: 0x3b3530,
  screeDeep: 0x24201d,
  // 赭红氧化火山浮岩/熔渣层
  ochreBright: 0xb55d3c,
  ochreMid: 0x8f4229,
  ochreRust: 0x6b2f1e,
  ochreChar: 0x472119,
  // 岩缝黄铁矿硫化斑点（metallic_forged）
  pyriteSpec: 0xd9c26f,
  pyriteDark: 0x786836,
  // 硫黄矿晶簇半透明晶棱（translucent_crystal）
  sulfPale: 0xf7ff8a,
  sulfLemon: 0xe6e035,
  sulfAmber: 0xc99c18,
  // 硫黄矿晶内部微光核（emissive_rune）
  glowWhite: 0xfffce0,
  glowSulfur: 0xffe84d,
  glowGold: 0xffb824,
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

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

/**
 * 构建贴地风蚀火山砂砾坡堆与风蚀沟槽（y = 0..14，稳固着地 y = 0）。
 */
function buildWindScouredScreeApron(g, cx, cz) {
  const rX = 27.5;
  const rZ = 24.5;
  for (let dx = -28; dx <= 28; dx++) {
    for (let dz = -25; dz <= 25; dz++) {
      const ang = Math.atan2(dz, dx);
      // 不规则火山碎砾裙边轮廓
      const lobe = 1.0 + 0.14 * Math.sin(ang * 3 + 0.6) + 0.08 * Math.cos(ang * 5 - 0.9);
      const norm = Math.hypot(dx / (rX * lobe), dz / (rZ * lobe));
      if (norm > 1.0) continue;

      // 风蚀砂砾沟槽（沿坡面向外辐射的浅风蚀槽）
      const gully = Math.pow(Math.abs(Math.sin(ang * 4 + norm * 2.2)), 3) * 2.4 * norm;
      const baseH = Math.max(1, Math.round((1.0 - Math.pow(norm, 1.35)) * 14.5 - gully));

      for (let y = 0; y <= baseH; y++) {
        const h = hash3(dx + 40, y, dz + 40);
        if (y === 0) {
          setV(g, cx + dx, y, cz + dz, PAL.screeDeep, MAT_SOLID);
        } else if (y === baseH) {
          // 坡面碎砾颗粒色阶（灰褐、浅灰浮岩屑、赭红熔渣混杂）
          let col = PAL.screeMid;
          if (gully > 1.3) col = PAL.screeDark;
          else if (h > 0.84) col = PAL.pumiceBuff;
          else if (h > 0.68) col = PAL.ochreRust;
          else if (h > 0.45) col = PAL.screeLight;
          else if (h < 0.18) col = PAL.screeDark;
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        } else {
          const col = (y % 4 === 0) ? PAL.ochreChar : (y < 4 ? PAL.screeDark : PAL.screeMid);
          setV(g, cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // 坡脚散布嵌入地表的独立棱角浮岩碎块（与碎砾裙边 6-连通）
  const pebbles = [
    { x: -19, z: 11, rx: 3.5, ry: 2.8, rz: 3.0, col: PAL.pumiceAsh },
    { x: 18,  z: 13, rx: 3.8, ry: 3.0, rz: 3.2, col: PAL.ochreMid },
    { x: -16, z: -14, rx: 4.0, ry: 3.2, rz: 3.4, col: PAL.pumiceTaupe },
    { x: 20,  z: -9, rx: 3.4, ry: 2.6, rz: 3.0, col: PAL.pumiceBuff },
    { x: 3,   z: 18, rx: 3.6, ry: 2.5, rz: 2.8, col: PAL.ochreRust },
  ];
  for (const pb of pebbles) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = 0; dy <= 4; dy++) {
        for (let dz = -4; dz <= 4; dz++) {
          const d = Math.hypot(dx / pb.rx, dy / pb.ry, dz / pb.rz);
          const facet = (Math.abs(dx) / pb.rx + Math.abs(dy) / pb.ry + Math.abs(dz) / pb.rz) * 0.62;
          if (Math.max(d, facet) <= 1.0) {
            setV(g, cx + pb.x + dx, dy, cz + pb.z + dz, dy >= 2 ? pb.col : PAL.screeDark, MAT_SOLID);
          }
        }
      }
    }
  }
}

/**
 * 雕刻一块多面棱角多孔火山浮岩巨块，并在表层使用 g.clear() 挖出蜂窝气孔凹坑。
 */
function buildPorousPumiceBoulder(g, ox, oy, oz, rx, ry, rz, tiltX, tiltZ, theme) {
  const ctX = Math.cos(tiltX);
  const stX = Math.sin(tiltX);
  const ctZ = Math.cos(tiltZ);
  const stZ = Math.sin(tiltZ);

  const bx = Math.ceil(rx) + 3;
  const by = Math.ceil(ry) + 3;
  const bz = Math.ceil(rz) + 3;

  // 第一遍：构筑层理分明的棱角浮岩巨块实体
  for (let dy = -by; dy <= by; dy++) {
    for (let dx = -bx; dx <= bx; dx++) {
      for (let dz = -bz; dz <= bz; dz++) {
        // 旋转到局部岩石坐标系
        const x1 = dx * ctZ - dy * stZ;
        const y1 = dx * stZ + dy * ctZ;
        const y2 = y1 * ctX - dz * stX;
        const z2 = y1 * stX + dz * ctX;

        const nx = x1 / rx;
        const ny = y2 / ry;
        const nz = z2 / rz;

        // 截角多面岩石体距离（自然火山裂面，避免球形或方块）
        const dEll = Math.hypot(nx, ny, nz);
        const dOct = (Math.abs(nx) + Math.abs(ny) + Math.abs(nz)) * 0.62;
        const dDod = Math.max(Math.abs(nx) + Math.abs(ny), Math.abs(ny) + Math.abs(nz), Math.abs(nz) + Math.abs(nx)) * 0.72;
        const ripple = Math.sin(x1 * 0.35 + y2 * 0.28) * 0.08 + Math.cos(z2 * 0.4 - y2 * 0.3) * 0.07;
        const dist = Math.max(dEll * 0.94, dOct, dDod) + ripple;
        if (dist > 1.0) continue;

        const wx = Math.round(ox + dx);
        const wy = Math.round(oy + dy);
        const wz = Math.round(oz + dz);
        if (wy < 1) continue;

        // 火山沉积条带（浅灰/赭红/灰褐交错层理）
        const strata = Math.sin(y2 * 0.42 + x1 * 0.14);
        const h = hash3(wx, wy, wz);
        let col = theme.mid;
        if (dist > 0.90 && ny > 0.35) {
          col = theme.top;
        } else if (strata > 0.52) {
          col = theme.bandA;
        } else if (strata < -0.58) {
          col = theme.bandB;
        } else if (ny < -0.35) {
          col = theme.shadow;
        } else if (h > 0.78) {
          col = theme.top;
        }
        setV(g, wx, wy, wz, col, MAT_SOLID);
      }
    }
  }

  // 第二遍：在巨块表层雕刻蜂窝气孔凹坑（使用 g.clear() 挖空表层 1..2 体素，保留内部实心连通）
  const poreStep = 4;
  for (let py = -by + 2; py <= by - 2; py += poreStep) {
    for (let px = -bx + 2; px <= bx - 2; px += poreStep) {
      for (let pz = -bz + 2; pz <= bz - 2; pz += poreStep) {
        const jx = px + Math.round((hash3(px + 7, py, pz) - 0.5) * 2.4);
        const jy = py + Math.round((hash3(px, py + 11, pz) - 0.5) * 2.4);
        const jz = pz + Math.round((hash3(px, py, pz + 13) - 0.5) * 2.4);

        const x1 = jx * ctZ - jy * stZ;
        const y1 = jx * stZ + jy * ctZ;
        const y2 = y1 * ctX - jz * stX;
        const z2 = y1 * stX + jz * ctX;
        const dShell = Math.hypot(x1 / rx, y2 / ry, z2 / rz);
        // 仅在岩石外表面壳层（0.82..1.05）挖气孔，避免穿透切断连通性
        if (dShell < 0.82 || dShell > 1.05) continue;

        const wx = Math.round(ox + jx);
        const wy = Math.round(oy + jy);
        const wz = Math.round(oz + jz);
        if (wy < 4) continue;

        const poreR = hash3(wx + 3, wy + 5, wz + 9) > 0.45 ? 1.5 : 1.1;
        const prInt = Math.ceil(poreR);
        for (let ox2 = -prInt; ox2 <= prInt; ox2++) {
          for (let oy2 = -prInt; oy2 <= prInt; oy2++) {
            for (let oz2 = -prInt; oz2 <= prInt; oz2++) {
              const pd = Math.hypot(ox2, oy2, oz2);
              if (pd <= poreR) {
                clearV(g, wx + ox2, wy + oy2, wz + oz2);
              } else if (pd <= poreR + 0.85 && oy2 <= 0) {
                // 气孔边缘微暗焦化阴影
                const nx2 = wx + ox2;
                const ny2 = wy + oy2;
                const nz2 = wz + oz2;
                if (g.get(nx2, ny2, nz2) !== 0) {
                  setV(g, nx2, ny2, nz2, theme.poreRim, MAT_SOLID);
                }
              }
            }
          }
        }
      }
    }
  }
}

/**
 * 在岩缝中构建一簇嵌生硫黄矿晶柱与黄铁矿基岩斑（translucent_crystal + emissive_rune + metallic_forged）。
 */
function buildSulfurCrystalCluster(g, ox, oy, oz, spikes) {
  // 岩缝基底黄铁矿硫化斑（将晶簇牢牢锚定在岩缝表面）
  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = -2; dy <= 1; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dy, dz) <= 3.1) {
          const col = ((dx + dz) & 1) ? PAL.pyriteSpec : PAL.pyriteDark;
          setV(g, ox + dx, oy + dy, oz + dz, col, MAT_FORGED);
        }
      }
    }
  }

  // 多根斜向生长的六棱/四棱硫黄矿晶柱
  for (const sp of spikes) {
    const len = sp.len;
    const steps = Math.ceil(len * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = ox + sp.dx * len * t;
      const sy = oy + sp.dy * len * t;
      const sz = oz + sp.dz * len * t;
      const r = Math.max(0.65, sp.r * (1 - Math.pow(t, 1.5) * 0.78));
      const rInt = Math.ceil(r);
      for (let ux = -rInt; ux <= rInt; ux++) {
        for (let uy = -rInt; uy <= rInt; uy++) {
          for (let uz = -rInt; uz <= rInt; uz++) {
            const d = Math.hypot(ux, uy, uz);
            if (d > r) continue;
            const norm = d / Math.max(0.5, r);
            if (t > 0.85 || norm < 0.45) {
              const col = t > 0.88 ? PAL.glowWhite : (t > 0.45 ? PAL.glowSulfur : PAL.glowGold);
              setV(g, sx + ux, sy + uy, sz + uz, col, MAT_EMISSIVE);
            } else {
              const col = t > 0.55 ? PAL.sulfPale : (t > 0.25 ? PAL.sulfLemon : PAL.sulfAmber);
              setV(g, sx + ux, sy + uy, sz + uz, col, MAT_CRYSTAL);
            }
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(60, 42, 54, VS);
  const cx = 30;
  const cz = 27;

  // 1. 贴地风蚀火山砂砾坡堆与风蚀沟槽（y = 0..14）
  buildWindScouredScreeApron(g, cx, cz);

  // 2. 五块层叠错落的灰褐/赭红/浅灰多孔火山浮岩巨块（表面蜂窝气孔用 g.clear() 挖空）
  const themePalePumice = {
    top: PAL.pumicePale,
    mid: PAL.pumiceBuff,
    bandA: PAL.pumiceAsh,
    bandB: PAL.ochreMid,
    shadow: PAL.pumiceTaupe,
    poreRim: PAL.screeDark,
  };
  const themeOchreScoria = {
    top: PAL.ochreBright,
    mid: PAL.ochreMid,
    bandA: PAL.pumiceBuff,
    bandB: PAL.ochreRust,
    shadow: PAL.ochreChar,
    poreRim: PAL.screeDeep,
  };
  const themeGreyBasaltPumice = {
    top: PAL.pumiceAsh,
    mid: PAL.pumiceTaupe,
    bandA: PAL.pumicePale,
    bandB: PAL.screeMid,
    shadow: PAL.screeDark,
    poreRim: PAL.screeDeep,
  };

  // 主峰巨块（浅灰赭纹多孔浮岩，y = 8..35）
  buildPorousPumiceBoulder(g, cx - 2, 20, cz - 3, 13.5, 15.0, 11.8, -0.18, 0.22, themePalePumice);
  // 前右赭红熔渣浮岩巨块（y = 5..24）
  buildPorousPumiceBoulder(g, cx + 11, 14, cz + 6, 10.5, 10.2, 9.6, 0.24, -0.28, themeOchreScoria);
  // 左侧浅灰多孔浮岩块（y = 4..21）
  buildPorousPumiceBoulder(g, cx - 13, 12, cz + 5, 9.8, 9.2, 8.8, 0.16, 0.34, themeGreyBasaltPumice);
  // 后右叠压浮岩块（y = 7..27）
  buildPorousPumiceBoulder(g, cx + 9, 17, cz - 9, 9.2, 10.5, 8.5, -0.22, -0.18, themePalePumice);
  // 前中低矮楔形赭灰岩块（与主峰之间形成深邃硫黄矿晶岩缝）
  buildPorousPumiceBoulder(g, cx - 1, 9, cz + 12, 8.6, 6.4, 6.8, 0.30, 0.12, themeOchreScoria);

  // 3. 四簇嵌生于浮岩巨块岩缝中的硫黄矿晶簇
  // 岩缝 1：主峰与前右赭红巨块之间（高光视觉焦点）
  buildSulfurCrystalCluster(g, cx + 5, 19, cz + 3, [
    { dx: 0.25, dy: 0.92, dz: 0.28, len: 8.5, r: 2.1 },
    { dx: 0.62, dy: 0.70, dz: 0.35, len: 6.8, r: 1.7 },
    { dx: -0.20, dy: 0.85, dz: 0.48, len: 6.2, r: 1.6 },
    { dx: 0.40, dy: 0.65, dz: -0.55, len: 5.4, r: 1.4 },
  ]);
  // 岩缝 2：主峰与左侧浮岩块之间
  buildSulfurCrystalCluster(g, cx - 9, 17, cz + 4, [
    { dx: -0.45, dy: 0.82, dz: 0.35, len: 7.4, r: 1.9 },
    { dx: -0.15, dy: 0.90, dz: 0.40, len: 5.8, r: 1.5 },
    { dx: -0.68, dy: 0.64, dz: -0.15, len: 5.2, r: 1.4 },
  ]);
  // 岩缝 3：前中楔岩与前右巨块之间的低位晶簇
  buildSulfurCrystalCluster(g, cx + 4, 11, cz + 11, [
    { dx: 0.18, dy: 0.78, dz: 0.60, len: 6.2, r: 1.7 },
    { dx: -0.35, dy: 0.72, dz: 0.58, len: 5.0, r: 1.4 },
  ]);
  // 岩缝 4：主峰与后右叠岩背侧岩缝
  buildSulfurCrystalCluster(g, cx + 4, 22, cz - 8, [
    { dx: 0.30, dy: 0.86, dz: -0.40, len: 7.0, r: 1.8 },
    { dx: -0.15, dy: 0.78, dz: -0.60, len: 5.5, r: 1.5 },
  ]);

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
