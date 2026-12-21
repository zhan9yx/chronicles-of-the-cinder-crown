/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_blacksteel_taildrake.js
 * Phase 5 霸主魔物顶级素材微体素精雕：黑钢尾龙重甲锤尾骨节素材（c7_apex_part_blacksteel_taildrake）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地锻铁承重垫枕（y=0 稳固着地）、三节嵌合玄黑钢鳞尾椎（含前断面椎管 g.clear() 挖空、
 * 暗铁肌腱槽、背脊倒刺与叠层黑钢甲片），以及末端膨大的多棱铁锤骨结（带暗红淬火锻纹与铆钉状骨瘤，
 * metallic_forged + emissive_rune 淬火暗红纹），经 pruneFloatingVoxels 确保 6-连通稳固落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c7_apex_part_blacksteel_taildrake';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.5156, 0.2656, 0.2266]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['monster_part', 'apex_part', 'blacksteel_taildrake', 'tail_hammer', 'heavy_plate', 'trophy', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  subcategory: 'blacksteel_taildrake_apex_trophy',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶玄黑钢鳞甲、打磨钢棱、暗铁肌腱槽、暗红淬火锻纹与古骨断面色板（全整数 RGB）
const PAL = Object.freeze({
  // 玄黑钢鳞甲与打磨亮棱（metallic_forged）
  steelBright: 0xd6dee8,
  steelBevel: 0x9aa4b5,
  steelMid: 0x5c6473,
  blackSteelLight: 0x3f4552,
  blackSteelMid: 0x2a2e38,
  blackSteelDark: 0x1b1e26,
  blackSteelDeep: 0x11131a,
  // 暗铁肌腱槽与关节软甲
  sinewDark: 0x261e20,
  sinewMid: 0x423033,
  sinewRidge: 0x5e4245,
  // 暗红淬火锻纹（暗红锻层 + 微弱余烬自发光）
  quenchDark: 0x591212,
  quenchCrimson: 0x961c18,
  quenchBright: 0xd93621,
  emberGlow: 0xff5a2b,
  // 椎骨断面与骨瘤根部
  boneBright: 0xdfd5be,
  boneMid: 0xb5a68a,
  boneDark: 0x736652,
  // 贴地锻铁承托垫枕与铜铆钉
  cradleIron: 0x232429,
  cradleWood: 0x3b2618,
  rivetBronze: 0xc98842,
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
 * 沿尾椎轴线给出中心曲线 (cy, cz)，使三节尾椎向末端重锤略微扬起并呈自然 S 形弧度。
 */
function spineCenter(x, cz) {
  const t = Math.max(0, Math.min(1, (x - 6) / 62));
  const cy = 9.5 + Math.pow(t, 1.45) * 9.5;
  const curZ = cz + Math.sin(t * Math.PI * 1.15) * 2.4;
  return { cy, curZ, t };
}

/**
 * 构建贴地双道重型锻铁承重垫枕（托住前段尾椎与重甲尾锤腹面，稳固着地 y = 0）。
 */
function buildGroundedChocks(g, cz) {
  const chocks = [
    { x0: 14, x1: 22, halfZ: 9.5, topY: 7 },
    { x0: 44, x1: 56, halfZ: 12.5, topY: 11 },
  ];
  for (const ch of chocks) {
    const midX = (ch.x0 + ch.x1) * 0.5;
    const { curZ } = spineCenter(midX, cz);
    for (let x = ch.x0; x <= ch.x1; x += 1) {
      for (let dz = -Math.ceil(ch.halfZ); dz <= Math.ceil(ch.halfZ); dz += 1) {
        const fz = Math.abs(dz) / ch.halfZ;
        if (fz > 1.0) continue;
        // 中央下凹呈 U 形鞍槽，两侧凸起护耳稳稳夹持尾体
        const saddleTop = ch.topY * (0.48 + 0.52 * fz * fz);
        for (let y = 0; y <= Math.ceil(saddleTop); y += 1) {
          if (y > saddleTop) continue;
          const isIronBand = x === ch.x0 || x === ch.x1 || y === 0 || fz > 0.86;
          const isRivet = (x === ch.x0 || x === ch.x1) && y === 2 && (Math.abs(dz) === Math.floor(ch.halfZ * 0.65));
          if (isRivet) {
            setV(g, x, y, curZ + dz, PAL.rivetBronze, MAT_FORGED);
          } else if (isIronBand) {
            setV(g, x, y, curZ + dz, y === 0 ? PAL.blackSteelDeep : PAL.cradleIron, MAT_FORGED);
          } else {
            setV(g, x, y, curZ + dz, PAL.cradleWood, MAT_SOLID);
          }
        }
      }
    }
  }
}

/**
 * 构建三节嵌合玄黑钢鳞尾椎（x = 6..41），含暗铁肌腱槽、叠层倒角黑钢鳞甲与背脊倒刺。
 */
function buildArticulatedTailVertebrae(g, cz) {
  // 1. 内部贯穿肌腱核柱与三段关节暗铁肌腱槽（x = 6..43）
  for (let x = 6; x <= 43; x += 1) {
    const { cy, curZ } = spineCenter(x, cz);
    const segFrac = ((x - 6) % 12) / 12;
    const isJointGroove = segFrac < 0.22 || x >= 41;
    const rx = isJointGroove ? 5.8 : 7.4;
    const ry = isJointGroove ? 5.2 : 6.8;

    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
      for (let dz = -Math.ceil(rx); dz <= Math.ceil(rx); dz += 1) {
        const u = (dy / ry) * (dy / ry) + (dz / rx) * (dz / rx);
        if (u > 1.0) continue;
        const py = cy + dy;
        if (py < 1) continue;

        if (x <= 7) {
          // 前断面截骨：外环白骨，内层暗骨髓
          const col = u > 0.52 ? PAL.boneBright : (u > 0.25 ? PAL.boneMid : PAL.boneDark);
          setV(g, x, py, curZ + dz, col, MAT_SOLID);
        } else if (isJointGroove) {
          // 暗铁肌腱槽（纵向筋束沟槽）
          const rib = ((Math.round(dy + dz * 1.4) & 3) === 0);
          const col = rib ? PAL.sinewRidge : (u > 0.72 ? PAL.sinewMid : PAL.sinewDark);
          setV(g, x, py, curZ + dz, col, MAT_SOLID);
        } else {
          setV(g, x, py, curZ + dz, PAL.blackSteelDeep, MAT_FORGED);
        }
      }
    }
  }

  // 用 g.clear() 精准挖空前断面中心椎管与髓腔（严禁 colorHex = 0）
  const { cy: rootY, curZ: rootZ } = spineCenter(6, cz);
  for (let x = 6; x <= 9; x += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (dy * dy + dz * dz <= 4) {
          clearV(g, x, rootY + dy, rootZ + dz);
        }
      }
    }
  }

  // 2. 三节嵌合玄黑钢鳞外甲环（seg 0, 1, 2，每节自前向后略微张开呈叠瓦锁甲）
  const segStarts = [8, 20, 31];
  for (let s = 0; s < segStarts.length; s += 1) {
    const xStart = segStarts[s];
    const segLen = 10;
    for (let lx = 0; lx < segLen; lx += 1) {
      const x = xStart + lx;
      const lt = lx / (segLen - 1); // 0 前缘 -> 1 后张叠缘
      const { cy, curZ } = spineCenter(x, cz);
      const flare = 1 + lt * 0.22 + s * 0.08;
      const radZ = 8.4 * flare;
      const radY = 7.4 * flare;

      for (let angDeg = 0; angDeg < 360; angDeg += 4) {
        const ang = (angDeg * Math.PI) / 180;
        const cosA = Math.cos(ang);
        const sinA = Math.sin(ang);
        // 六棱盾甲截面轮廓（非圆筒）
        const facetMod = 1 + 0.08 * Math.cos(ang * 6);
        const oz = cosA * radZ * facetMod;
        const oy = sinA * radY * facetMod;

        for (let thick = 0; thick <= 2; thick += 1) {
          const scale = 1 - thick * 0.14;
          const pz = curZ + oz * scale;
          const py = cy + oy * scale;
          if (py < 1) continue;

          const isOuter = thick === 0;
          const isRim = lx === 0 || lx === segLen - 1;
          const isFacetCrest = Math.abs(Math.sin(ang * 3)) < 0.16;
          // 侧腹肌腱凹缝（左右中线留出一条暗铁肌腱槽）
          const isLateralGroove = Math.abs(sinA) < 0.16 && lx >= 2 && lx <= segLen - 3;
          if (isLateralGroove) continue;

          // 暗红淬火锻纹（嵌于每节中后段凹槽）
          const isQuenchVein = isOuter && lx === Math.floor(segLen * 0.6) && Math.abs(cosA) > 0.35;

          let col = PAL.blackSteelMid;
          let mat = MAT_FORGED;
          if (isQuenchVein) {
            col = Math.abs(sinA) > 0.55 ? PAL.quenchBright : PAL.quenchCrimson;
            mat = Math.abs(sinA) > 0.55 ? MAT_EMISSIVE : MAT_SOLID;
          } else if (isOuter && isRim) {
            col = lx === segLen - 1 ? PAL.steelBevel : PAL.steelMid;
          } else if (isOuter && isFacetCrest) {
            col = PAL.steelBright;
          } else if (!isOuter) {
            col = PAL.blackSteelDeep;
          } else {
            col = sinA > 0.2 ? PAL.blackSteelLight : PAL.blackSteelDark;
          }
          setV(g, x, py, pz, col, mat);
        }
      }

      // 每节中央背脊倒刺鳍棘（向后上方倾斜，增强霸主龙尾剪影）
      if (lx >= 2 && lx <= segLen - 1) {
        const spT = (lx - 2) / (segLen - 3);
        const spikeH = Math.round(spT * (6.5 + s * 1.4));
        const topBaseY = cy + radY * 0.92;
        for (let sh = 0; sh <= spikeH; sh += 1) {
          const hw = Math.max(0, Math.round((1 - sh / (spikeH + 1)) * 1.6));
          for (let dz = -hw; dz <= hw; dz += 1) {
            const isTip = sh >= spikeH - 1;
            const col = isTip ? PAL.steelBright : (dz === 0 ? PAL.steelBevel : PAL.blackSteelLight);
            setV(g, x + Math.round(sh * 0.35), topBaseY + sh, curZ + dz, col, MAT_FORGED);
          }
        }
      }
    }
  }
}

/**
 * 在多棱铁锤骨结表面雕刻单个铆钉状骨瘤（锥台/穹顶突刺 + 淬火暗红基环 + 亮钢顶冠）。
 */
function sculptOsteodermStud(g, bx, by, bz, nx, ny, nz, height, radius) {
  // 构造与法向正交的两个切向量
  const upX = Math.abs(ny) > 0.85 ? 1 : 0;
  const upY = Math.abs(ny) > 0.85 ? 0 : 1;
  const upZ = 0;
  let tx = upY * nz - upZ * ny;
  let ty = upZ * nx - upX * nz;
  let tz = upX * ny - upY * nx;
  const tLen = Math.hypot(tx, ty, tz) || 1;
  tx /= tLen; ty /= tLen; tz /= tLen;

  const ux = ny * tz - nz * ty;
  const uy = nz * tx - nx * tz;
  const uz = nx * ty - ny * tx;

  const steps = Math.max(4, Math.round(height * 1.6));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const curR = radius * (1 - t * 0.72);
    const px = bx + nx * (t * height);
    const py = by + ny * (t * height);
    const pz = bz + nz * (t * height);

    const ir = Math.ceil(curR);
    for (let a = -ir; a <= ir; a += 1) {
      for (let b = -ir; b <= ir; b += 1) {
        const d = Math.hypot(a, b);
        if (d > curR + 0.15) continue;
        const vx = px + tx * a + ux * b;
        const vy = py + ty * a + uy * b;
        const vz = pz + tz * a + uz * b;
        if (vy < 1) continue;

        let col = PAL.blackSteelLight;
        let mat = MAT_FORGED;
        if (t < 0.22 && d > curR * 0.65) {
          col = PAL.quenchCrimson;
          mat = MAT_SOLID;
        } else if (t > 0.75) {
          col = PAL.steelBright;
        } else if (t > 0.45) {
          col = PAL.steelBevel;
        } else {
          col = PAL.steelMid;
        }
        setV(g, vx, vy, vz, col, mat);
      }
    }
  }
}

/**
 * 构建末端膨大的霸主级多棱铁锤骨结（x = 40..66），带暗红淬火锻纹与 12 枚铆钉状骨瘤。
 */
function buildApexTailHammer(g, cz) {
  const hx = 53.5;
  const { cy: hy, curZ: hz } = spineCenter(hx, cz);
  const rx = 13.8;
  const ry = 13.5;
  const rz = 12.6;

  // 1. 多棱重甲铁锤主体（八棱切面 + 锤腰内收颈部 + 末端锤冠棱面）
  for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        const nx = dx / rx;
        const ny = dy / ry;
        const nz = dz / rz;
        // 前半略收窄与尾椎过渡，后半宽厚呈多棱重锤
        const taper = nx < 0 ? (1 + nx * 0.28) : (1 - nx * 0.08);
        const effY = ny / Math.max(0.55, taper);
        const effZ = nz / Math.max(0.55, taper);

        // 八棱晶体/重锤超椭球判据（棱角分明、非光秃圆球）
        const angYZ = Math.atan2(effY, effZ);
        const facetMod = 1 + 0.09 * Math.cos(angYZ * 4) + 0.05 * Math.cos(angYZ * 8);
        const normDist = Math.pow(Math.abs(nx), 2.2) + Math.pow(Math.hypot(effY, effZ) / facetMod, 2.3);
        if (normDist > 1.02) continue;

        const py = hy + dy;
        if (py < 1) continue;
        const isSurface = normDist > 0.80;

        if (!isSurface) {
          setV(g, hx + dx, py, hz + dz, PAL.blackSteelDeep, MAT_FORGED);
          continue;
        }

        // 多棱交界锐棱与暗红淬火锻纹脉络
        const isRidge = Math.abs(Math.sin(angYZ * 4)) < 0.14 || Math.abs(nx - 0.18) < 0.07 || Math.abs(nx + 0.32) < 0.07;
        const quenchWave = Math.sin(dx * 0.52 + dy * 0.38 - dz * 0.44) + Math.cos(dy * 0.55 + dz * 0.42);
        const isQuenchCrack = Math.abs(quenchWave) < 0.14 && dx > -9 && dx < 11;
        const isEmberCore = Math.abs(quenchWave) < 0.055 && dx > -6 && dx < 9;

        let col = PAL.blackSteelMid;
        let mat = MAT_FORGED;
        if (isEmberCore) {
          col = PAL.emberGlow;
          mat = MAT_EMISSIVE;
        } else if (isQuenchCrack) {
          col = Math.abs(quenchWave) < 0.095 ? PAL.quenchBright : PAL.quenchDark;
          mat = Math.abs(quenchWave) < 0.095 ? MAT_EMISSIVE : MAT_SOLID;
        } else if (isRidge) {
          col = dy > 0 ? PAL.steelBright : PAL.steelBevel;
        } else {
          // 锻打鳞甲深浅切面
          const plate = ((Math.floor((dx + 20) / 4) + Math.floor((angYZ + Math.PI) * 1.6)) & 1);
          col = dy > 3
            ? (plate ? PAL.steelMid : PAL.blackSteelLight)
            : (plate ? PAL.blackSteelMid : PAL.blackSteelDark);
        }

        setV(g, hx + dx, py, hz + dz, col, mat);
      }
    }
  }

  // 2. 锤体周身 12 枚铆钉状骨瘤突刺（左右四象限锤面 + 背脊双巨瘤 + 末端冲击巨棘）
  const studs = [
    // 末端正后冲击主骨瘤
    { ox: 12.2, oy: 1.5, oz: 0, nx: 1, ny: 0.1, nz: 0, h: 4.8, r: 3.1 },
    // 锤冠背脊前后双巨瘤
    { ox: -1.5, oy: 12.0, oz: 0, nx: 0.1, ny: 1, nz: 0, h: 5.2, r: 2.8 },
    { ox: 6.5,  oy: 11.2, oz: 0, nx: 0.35, ny: 0.94, nz: 0, h: 5.0, r: 2.6 },
    // 左侧 4 枚铆钉状骨瘤
    { ox: -3.0, oy: 5.5,  oz: 10.2, nx: -0.1, ny: 0.42, nz: 0.9, h: 4.2, r: 2.4 },
    { ox: 5.5,  oy: 5.2,  oz: 10.0, nx: 0.25, ny: 0.40, nz: 0.88, h: 4.4, r: 2.5 },
    { ox: -2.0, oy: -4.8, oz: 10.0, nx: -0.1, ny: -0.35, nz: 0.93, h: 3.8, r: 2.3 },
    { ox: 6.2,  oy: -4.2, oz: 9.6,  nx: 0.3, ny: -0.32, nz: 0.9, h: 4.0, r: 2.4 },
    // 右侧 4 枚对称铆钉状骨瘤
    { ox: -3.0, oy: 5.5,  oz: -10.2, nx: -0.1, ny: 0.42, nz: -0.9, h: 4.2, r: 2.4 },
    { ox: 5.5,  oy: 5.2,  oz: -10.0, nx: 0.25, ny: 0.40, nz: -0.88, h: 4.4, r: 2.5 },
    { ox: -2.0, oy: -4.8, oz: -10.0, nx: -0.1, ny: -0.35, nz: -0.93, h: 3.8, r: 2.3 },
    { ox: 6.2,  oy: -4.2, oz: -9.6,  nx: 0.3, ny: -0.32, nz: -0.9, h: 4.0, r: 2.4 },
    // 下后缘斜向破甲副瘤
    { ox: 9.8,  oy: -6.5, oz: 0, nx: 0.72, ny: -0.69, nz: 0, h: 3.8, r: 2.4 },
  ];
  for (const st of studs) {
    const nLen = Math.hypot(st.nx, st.ny, st.nz) || 1;
    sculptOsteodermStud(
      g,
      hx + st.ox,
      hy + st.oy,
      hz + st.oz,
      st.nx / nLen,
      st.ny / nLen,
      st.nz / nLen,
      st.h,
      st.r,
    );
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(76, 44, 42, VS));
  const cz = 21;

  // 1. 贴地双道锻铁承重垫枕（y = 0..11）
  buildGroundedChocks(g, cz);

  // 2. 三节嵌合玄黑钢鳞尾椎（x = 6..43，含前断面椎管挖空与暗铁肌腱槽）
  buildArticulatedTailVertebrae(g, cz);

  // 3. 末端膨大多棱铁锤骨结（含暗红淬火锻纹与 12 枚铆钉状骨瘤）
  buildApexTailHammer(g, cz);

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

function _w7CraftPaint(g, defaultPreset = 'metal') {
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

export const entryId = 'c7_apex_part_blacksteel_taildrake';
