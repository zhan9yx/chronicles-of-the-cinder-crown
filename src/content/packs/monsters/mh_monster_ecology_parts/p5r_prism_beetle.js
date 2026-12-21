/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_prism_beetle.js
 * Phase 5 魔物生态素材微体素精雕：棱镜甲虫虹彩鞘翅甲壳素材（c6_mhe_part_prism_beetle）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地锻铜丝标本托环与四向铜爪座（y=0 稳固着地）、
 * 拱形前胸背甲盾与三角形宝石小盾片、前端弯曲分叉大颚角、
 * 以及半展开对称双瓣宝石虹彩鞘翅（青金/孔雀绿/紫罗兰折光切面，iridescent_scale + metallic_forged + emissive_rune 棱镜晶斑），
 * 鞘翅内弧经 g.clear() 精准挖空并保持 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c6_mhe_part_prism_beetle';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.3672, 0.3281, 0.3828]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'prism_beetle', 'iridescent_carapace', 'elytra', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'prism_beetle_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_IRID = 'iridescent_scale';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶虹彩折光甲壳、棱镜晶斑、锻铜标本托环与黑曜底座色板（全整数 RGB）
const PAL = Object.freeze({
  // 青金 / 蓝宝折光切面（iridescent_scale）
  lapisDeep: 0x16246e,
  lapisMid: 0x2446a8,
  lapisBright: 0x3b78e0,
  cyanCrest: 0x6ce2f0,
  // 孔雀绿 / 翡翠折光切面（iridescent_scale）
  peacockDeep: 0x0d4f4a,
  peacockMid: 0x168a78,
  peacockBright: 0x34c49c,
  // 紫罗兰 / 堇青折光切面（iridescent_scale）
  violetDeep: 0x3a1869,
  violetMid: 0x6b2eb8,
  violetBright: 0xa652e8,
  // 棱镜晶斑自发光（emissive_rune）
  prismCore: 0xe6ffff,
  prismCyan: 0x66f5ff,
  prismMagenta: 0xf078ff,
  // 深甲壳腹节与大颚角（metallic_forged）
  chitinDark: 0x191b26,
  chitinMid: 0x2c3247,
  chitinRim: 0x526082,
  // 锻铜丝标本托环与金铜镶边（metallic_forged）
  copperBright: 0xf0b265,
  copperMid: 0xc27a34,
  copperDeep: 0x7a441a,
  // 贴地黑曜木托座（matte_voxel）
  plinthDark: 0x241d19,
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
 * 构建底部贴地的铜丝标本托环与四向承托爪（y = 0..12，稳固着地 y = 0）。
 */
function buildSpecimenRingStand(g, cx, cz) {
  // 1. 贴地八角镂空铜丝标本托环（y = 0..4）
  const ringR = 13.5;
  for (let y = 0; y <= 4; y += 1) {
    for (let x = Math.floor(cx - ringR - 2); x <= Math.ceil(cx + ringR + 2); x += 1) {
      for (let z = Math.floor(cz - ringR - 2); z <= Math.ceil(cz + ringR + 2); z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const octD = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (octD > ringR + 0.6 || octD < ringR - 3.0) continue;

        const isOuterCopper = octD >= ringR - 1.0 || y === 3 || y === 4;
        if (isOuterCopper) {
          const isHighlight = y === 4 || (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1.2 && octD > ringR - 0.8);
          setV(g, x, y, z, isHighlight ? PAL.copperBright : (y === 0 ? PAL.copperDeep : PAL.copperMid), MAT_FORGED);
        } else {
          setV(g, x, y, z, PAL.plinthDark, MAT_SOLID);
        }
      }
    }
  }

  // 2. 十字铜丝底梁与中央立柱（确保托环与虫体腹甲稳固 6-连通）
  for (let i = -11; i <= 11; i += 1) {
    for (let w = -1; w <= 1; w += 1) {
      setV(g, cx + i, 1, cz + w, Math.abs(w) === 1 ? PAL.copperDeep : PAL.copperMid, MAT_FORGED);
      setV(g, cx + i, 2, cz + w, w === 0 ? PAL.copperBright : PAL.copperMid, MAT_FORGED);
      setV(g, cx + w, 1, cz + i, Math.abs(w) === 1 ? PAL.copperDeep : PAL.copperMid, MAT_FORGED);
      setV(g, cx + w, 2, cz + i, w === 0 ? PAL.copperBright : PAL.copperMid, MAT_FORGED);
    }
  }

  // 中央铜丝立柱（y = 1..11）与腹托杯
  for (let y = 1; y <= 11; y += 1) {
    const r = y <= 3 ? 3.2 : (y >= 9 ? 4.2 : 2.2);
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const col = y === 6 || y === 10 ? PAL.copperBright : (d > r - 1.0 ? PAL.copperMid : PAL.copperDeep);
        setV(g, cx + dx, y, cz + dz, col, MAT_FORGED);
      }
    }
  }

  // 3. 四向弧形铜丝标本托爪（自托环四角斜向上托住前胸与腹甲，y = 2..13）
  const clawAngles = [0.65, Math.PI - 0.65, Math.PI + 0.65, -0.65];
  for (const ang of clawAngles) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    for (let s = 0; s <= 16; s += 1) {
      const t = s / 16;
      const rad = ringR - 0.8 - t * 6.0 + Math.sin(t * Math.PI) * 1.6;
      const py = 2.5 + t * 10.5;
      const px = cx + cosA * rad;
      const pz = cz + sinA * rad;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = 0; oy <= 1; oy += 1) {
          if (Math.abs(ox) === 1 && oy === 1) continue;
          setV(g, px + ox, py + oy, pz, oy === 1 ? PAL.copperBright : PAL.copperMid, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建前胸背甲盾、腹甲体节与三角形宝石小盾片（y = 9..26）。
 */
function buildThoraxAndScutellum(g, cx, cz) {
  // 1. 腹甲基体与肋节（y = 9..17，贯穿中后段，支撑鞘翅根部与前胸）
  for (let y = 9; y <= 17; y += 1) {
    const ny = (y - 13) / 4.5;
    const rx = 9.2 * Math.sqrt(Math.max(0.2, 1 - ny * ny * 0.65));
    const rz = 13.5 * Math.sqrt(Math.max(0.25, 1 - ny * ny * 0.55));
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const u = (dx / rx) * (dx / rx) + (dz / rz) * (dz / rz);
        if (u > 1.0) continue;
        const seg = (Math.round(dz) % 4 === 0) && y >= 13;
        const col = seg ? PAL.chitinRim : (y >= 15 ? PAL.chitinMid : PAL.chitinDark);
        setV(g, cx + dx, y, cz - 1 + dz, col, MAT_FORGED);
      }
    }
  }

  // 2. 拱形前胸背甲盾（Pronotum，位于前方 z = cz + 2 .. cz + 14，y = 14..26）
  const pCz = cz + 7.5;
  for (let dz = -7; dz <= 7; dz += 1) {
    const tz = dz / 7; // -1 后缘(接鞘翅) -> +1 前缘(接头部)
    const halfW = (1 - tz * tz * 0.42) * (tz > 0 ? 9.8 - tz * 2.2 : 10.2);
    const domeTop = 25.5 - tz * tz * 4.2 - (tz > 0 ? tz * 2.4 : 0);
    const baseBot = 13.5 + Math.abs(tz) * 1.2;

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const fx = Math.abs(dx) / Math.max(1, halfW);
      if (fx > 1.0) continue;
      // 脊棱弧顶
      const crestH = domeTop - fx * fx * 7.5 + (fx < 0.14 ? 1.1 : 0);
      for (let y = Math.floor(baseBot); y <= Math.ceil(crestH); y += 1) {
        if (y > crestH) continue;
        const isShell = y >= Math.floor(crestH) - 1 || fx > 0.84 || Math.abs(tz) > 0.86;
        if (!isShell) {
          setV(g, cx + dx, y, pCz + dz, PAL.chitinDark, MAT_FORGED);
          continue;
        }
        // 前胸背甲折光切面：中脊孔雀绿 -> 侧翼青金 -> 边檐紫罗兰与铜金滚边
        if (fx > 0.90 || Math.abs(tz) > 0.90) {
          setV(g, cx + dx, y, pCz + dz, PAL.copperBright, MAT_FORGED);
        } else if (fx < 0.16 && Math.abs(dz) <= 2 && y >= Math.floor(crestH)) {
          setV(g, cx + dx, y, pCz + dz, PAL.prismCyan, MAT_EMISSIVE);
        } else if (fx < 0.34) {
          setV(g, cx + dx, y, pCz + dz, tz < 0 ? PAL.peacockBright : PAL.peacockMid, MAT_IRID);
        } else if (fx < 0.68) {
          setV(g, cx + dx, y, pCz + dz, y > 21 ? PAL.lapisBright : PAL.lapisMid, MAT_IRID);
        } else {
          setV(g, cx + dx, y, pCz + dz, PAL.violetMid, MAT_IRID);
        }
      }
    }
  }

  // 3. 三角形宝石小盾片（Scutellum，位于双鞘翅根部中央 z = cz - 4 .. cz + 2，y = 17..23）
  for (let dz = 0; dz <= 6; dz += 1) {
    const t = dz / 6; // 0 后尖 -> 1 前宽边
    const hw = Math.max(0.6, t * 4.2);
    const topY = 18.5 + t * 3.8;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      if (Math.abs(dx) > hw) continue;
      const fx = hw > 0 ? Math.abs(dx) / hw : 0;
      const py = Math.round(topY - fx * 1.4);
      for (let y = 16; y <= py; y += 1) {
        if (y === py && fx < 0.45 && dz >= 2 && dz <= 4) {
          setV(g, cx + dx, y, cz - 4 + dz, dz === 3 && Math.abs(dx) <= 1 ? PAL.prismCore : PAL.prismCyan, MAT_EMISSIVE);
        } else if (fx > 0.78) {
          setV(g, cx + dx, y, cz - 4 + dz, PAL.copperBright, MAT_FORGED);
        } else {
          setV(g, cx + dx, y, cz - 4 + dz, PAL.violetBright, MAT_IRID);
        }
      }
    }
  }
}

/**
 * 构建前端弯曲分叉大颚角与头部宝石复眼（z = cz + 12 .. cz + 26，y = 13..29）。
 */
function buildHeadAndMandibles(g, cx, cz) {
  const headZ = cz + 14.5;
  // 1. 头部甲壳与双侧棱镜复眼
  for (let y = 14; y <= 21; y += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -2; dz <= 4; dz += 1) {
        const d = (dx / 5.5) * (dx / 5.5) + ((y - 17.5) / 3.6) * ((y - 17.5) / 3.6) + ((dz - 0.5) / 3.5) * ((dz - 0.5) / 3.5);
        if (d > 1.0) continue;
        const isEye = Math.abs(dx) >= 4 && y >= 16 && y <= 19 && dz >= 0 && dz <= 2;
        if (isEye) {
          setV(g, cx + dx, y, headZ + dz, y === 18 ? PAL.prismCore : PAL.prismMagenta, MAT_EMISSIVE);
        } else {
          setV(g, cx + dx, y, headZ + dz, y >= 20 ? PAL.lapisMid : PAL.chitinMid, y >= 20 ? MAT_IRID : MAT_FORGED);
        }
      }
    }
  }

  // 2. 对称弯曲分叉大颚角（主弯弧向外展再内合上翘 + 中段内锯齿 + 末端双叉）
  for (const side of [-1, 1]) {
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      // 向外弧展再向中线内钩并向上翘起
      const px = cx + side * (3.6 + Math.sin(t * Math.PI * 0.92) * 6.8 - t * t * 3.8);
      const pz = headZ + 2.5 + t * 11.2;
      const py = 16.5 + Math.pow(t, 1.45) * 11.5;
      const r = Math.max(0.85, 2.2 * (1 - t * 0.62));

      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oy = -2; oy <= 2; oy += 1) {
          for (let oz = -2; oz <= 2; oz += 1) {
            if (Math.hypot(ox, oy, oz) > r) continue;
            const isRidge = oy >= Math.floor(r) - 0.2;
            const col = t > 0.84
              ? PAL.prismCyan
              : (isRidge ? (t > 0.45 ? PAL.cyanCrest : PAL.lapisBright) : (oy < 0 ? PAL.chitinDark : PAL.chitinMid));
            const mat = t > 0.84 ? MAT_EMISSIVE : (isRidge ? MAT_IRID : MAT_FORGED);
            setV(g, px + ox, py + oy, pz + oz, col, mat);
          }
        }
      }

      // 中段内侧锐利锯齿突刺
      if (i === 12 || i === 18) {
        for (let k = 1; k <= 3; k += 1) {
          setV(g, px - side * k, py + (k === 3 ? 1 : 0), pz + k * 0.4, k === 3 ? PAL.copperBright : PAL.chitinRim, MAT_FORGED);
        }
      }

      // 末端上分叉副角（t = 0.65..1.0）
      if (i >= 18) {
        const bt = (i - 18) / (steps - 18);
        const bx = px + side * bt * 2.8;
        const by = py + bt * 4.2;
        const bz = pz - bt * 1.2;
        setV(g, bx, by, bz, bt > 0.7 ? PAL.prismMagenta : PAL.violetBright, bt > 0.7 ? MAT_EMISSIVE : MAT_IRID);
        setV(g, bx, by - 1, bz, PAL.chitinMid, MAT_FORGED);
      }
    }
  }
}

/**
 * 雕刻单侧半展开宝石虹彩鞘翅（立体拱壳 + 多面折光色块 + 棱镜晶斑 + 内弧 g.clear() 挖空）。
 */
function buildIridescentElytron(g, cx, cz, side) {
  // 鞘翅由根部（小盾片旁）向后外侧呈约 38 度半展开，并向下弧弯形成优雅穹顶壳面
  const rootX = cx + side * 2.2;
  const rootY = 20.5;
  const rootZ = cz + 1.0;

  const uSteps = 44; // 沿翅长方向（0 翅根 -> 1 翅尖）
  const vSteps = 26; // 沿翅宽方向（-1 内缝缘 -> +1 外肋缘）

  // 1. 先绘制厚壳外体素层
  for (let ui = 0; ui <= uSteps; ui += 1) {
    const u = ui / uSteps;
    // 翅宽包络：水滴宝石盾形，前中宽大，末端优雅收尖
    const halfW = Math.sin(Math.pow(u, 0.72) * Math.PI) * 10.6 + (1 - u) * 1.2;
    // 翅脊纵向拱弧：前段高昂隆起，中后段略向后下方舒展并微翘翅尖
    const spineX = rootX + side * (u * 18.5 + Math.sin(u * Math.PI) * 3.8);
    const spineZ = rootZ - u * 19.5 - Math.sin(u * Math.PI) * 2.2;
    const spineY = rootY + Math.sin(u * Math.PI * 0.85) * 16.5 - u * 1.5;

    // 翅宽方向的局部切向量（垂直于半展开主轴，带外倾角）
    const vxDir = side * 0.64;
    const vzDir = 0.77;

    for (let vi = -vSteps; vi <= vSteps; vi += 1) {
      const v = vi / vSteps; // -1..+1
      const wDist = v * halfW;
      // 鞘翅横向穹顶拱度（中央高，边缘下弯）
      const archY = (1 - v * v) * 4.6 * Math.sin(Math.max(0.08, u) * Math.PI) - Math.abs(v) * 1.8;

      const px = spineX + vxDir * wDist;
      const pz = spineZ + vzDir * wDist;
      const topY = spineY + archY;

      // 壳厚 2.6 体素（翅根更厚以保证稳固连接）
      const shellThick = u < 0.18 ? 3.5 : 2.3;

      // 多面棱镜折光切面分类（Voronoi/晶格折面感，避免平淡单色）
      const facetVal = Math.sin(u * 11.5 + v * 4.2) + Math.cos(u * 7.0 - v * 6.5);
      const isGoldRim = Math.abs(v) > 0.88 || u > 0.94 || (u < 0.08 && Math.abs(v) < 0.9);
      const isRib = Math.abs(v) < 0.08 || Math.abs(Math.abs(v) - 0.52) < 0.06;

      // 3 处对称棱镜发光晶斑
      const dSpot1 = Math.hypot((u - 0.34) * 2.6, (v - 0.12) * 1.8);
      const dSpot2 = Math.hypot((u - 0.60) * 2.8, (v + 0.18) * 2.0);
      const dSpot3 = Math.hypot((u - 0.78) * 3.2, (v - 0.05) * 2.4);
      const isPrismSpot = dSpot1 < 0.24 || dSpot2 < 0.22 || dSpot3 < 0.19;
      const isPrismCore = dSpot1 < 0.11 || dSpot2 < 0.10 || dSpot3 < 0.09;

      for (let dy = 0; dy <= Math.ceil(shellThick); dy += 1) {
        const py = topY - dy;
        const isSurface = dy === 0;
        let col = PAL.lapisMid;
        let mat = MAT_IRID;

        if (!isSurface) {
          // 鞘翅内衬深黑曜金属层
          col = dy === 1 ? PAL.chitinMid : PAL.chitinDark;
          mat = MAT_FORGED;
        } else if (isGoldRim) {
          col = Math.abs(v) > 0.93 ? PAL.copperBright : PAL.copperMid;
          mat = MAT_FORGED;
        } else if (isPrismSpot) {
          col = isPrismCore ? PAL.prismCore : (dSpot2 < 0.22 ? PAL.prismMagenta : PAL.prismCyan);
          mat = MAT_EMISSIVE;
        } else if (isRib) {
          col = u < 0.5 ? PAL.cyanCrest : PAL.peacockBright;
          mat = MAT_IRID;
        } else if (facetVal > 0.75) {
          col = v > 0 ? PAL.peacockBright : PAL.cyanCrest;
        } else if (facetVal > 0.15) {
          col = u < 0.45 ? PAL.peacockMid : PAL.lapisBright;
        } else if (facetVal > -0.45) {
          col = v < 0 ? PAL.lapisMid : PAL.violetBright;
        } else if (facetVal > -1.05) {
          col = u > 0.5 ? PAL.violetMid : PAL.lapisDeep;
        } else {
          col = v > 0 ? PAL.violetDeep : PAL.peacockDeep;
        }

        setV(g, px, py, pz, col, mat);
      }
    }
  }

  // 2. 用 g.clear() 精准挖空鞘翅中后段下方多余内凹体素，保留轻盈薄壁穹壳视觉
  for (let ui = 10; ui <= uSteps - 4; ui += 1) {
    const u = ui / uSteps;
    const halfW = Math.sin(Math.pow(u, 0.72) * Math.PI) * 7.2;
    const spineX = rootX + side * (u * 18.5 + Math.sin(u * Math.PI) * 3.8);
    const spineZ = rootZ - u * 19.5 - Math.sin(u * Math.PI) * 2.2;
    const spineY = rootY + Math.sin(u * Math.PI * 0.85) * 16.5 - u * 1.5;
    const vxDir = side * 0.64;
    const vzDir = 0.77;

    for (let vi = -14; vi <= 14; vi += 1) {
      const v = vi / 18;
      const wDist = v * halfW;
      const archY = (1 - v * v) * 4.6 * Math.sin(u * Math.PI) - Math.abs(v) * 1.8;
      const px = spineX + vxDir * wDist;
      const pz = spineZ + vzDir * wDist;
      const hollowY = spineY + archY - 3.6;
      if (hollowY > 19.5) {
        clearV(g, px, hollowY, pz);
        clearV(g, px, hollowY - 1, pz);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(66, 48, 56, VS));
  const cx = 33;
  const cz = 26;

  // 1. 贴地铜丝标本托环与四向承托爪（y = 0..13）
  buildSpecimenRingStand(g, cx, cz);

  // 2. 腹甲、拱形前胸背甲盾与三角形宝石小盾片（y = 9..26）
  buildThoraxAndScutellum(g, cx, cz);

  // 3. 头部宝石复眼与前端弯曲分叉大颚角（y = 14..32）
  buildHeadAndMandibles(g, cx, cz);

  // 4. 半展开对称双瓣宝石虹彩鞘翅（左/右对称精雕）
  buildIridescentElytron(g, cx, cz, -1);
  buildIridescentElytron(g, cx, cz, 1);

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

function _w7CraftPaint(g, defaultPreset = 'scale') {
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

export const entryId = 'c6_mhe_part_prism_beetle';
