/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_emeraldbough_recurve_longbow.js
 * Phase 4 Part B 便携武器精雕：翠枝反曲弓（c9_wpn_emeraldbough_recurve_longbow）
 * 1.75m 人类双手反曲长弓比例（全高约 1.56m，VS = 1/80m），纯便携无底座/无陈列台。
 * 结构包含：接地深色羚角与碧玉护弦垫下/上弓弰、百年紫杉心材与羚角复合双反曲弓臂、
 * 弓背脉银导槽与鎏金雕叶箍环、深绿软麂皮缠绕人体工学弓把与碧玉护箭台、
 * 对称舒展的活木脉银雕叶护翼、紧绷亚麻蜡弦（含中段护弦缠线）及搭弦待发的脉银柳叶镞翠羽长箭。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c9_wpn_emeraldbough_recurve_longbow';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.2375, 1.5625, 0.4375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'longbow', 'bow', 'ranged', 'provenance', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'longbow',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'timber';
const MAT_HORN = 'plaster';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FUR = 'fur';
const MAT_SILK = 'silk';
const MAT_FEATHER = 'feather';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';

// 22 阶紫杉心材、羚角、脉银、鎏金叶饰、软麂皮、碧玉、亚麻弦与翠羽色板（全整数 RGB）
const PAL = Object.freeze({
  // 百年紫杉心材
  yewDeep: 0x6b3f1e,
  yewMid: 0x8f5930,
  yewBright: 0xb37645,
  // 复合羚角腹层与弓弰
  hornDeep: 0x261c17,
  hornMid: 0x3d2e26,
  hornLight: 0x574438,
  // 脉银镶嵌与箭镞（metallic_forged）
  silverDark: 0x9aaec4,
  silverMid: 0xc8d9ea,
  silverBright: 0xedf4fc,
  // 鎏金叶纹箍环与护翼（metallic_forged）
  giltDeep: 0x856623,
  giltMid: 0xc7a048,
  giltBright: 0xe6c873,
  // 软麂皮弓把与缠线
  suedeDark: 0x1d3820,
  suedeMid: 0x315c34,
  suedeLight: 0x467848,
  // 碧玉护弦垫与箭台（translucent_crystal / emissive_rune）
  jadeDeep: 0x1a7a4a,
  jadeMid: 0x2ea866,
  jadeGlow: 0x7ef2b2,
  // 亚麻蜡弦与护弦缠线
  flaxLight: 0xf4efe2,
  flaxShade: 0xd9cfb8,
  // 桦木箭杆与翠绿尾羽
  shaftWood: 0xd4bf96,
  fletchBright: 0x56cf88,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.sx || iy < 0 || iy >= g.sy || iz < 0 || iz >= g.sz) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * 线性插值折线采样，返回给定 y 对应的中心 z 与局部斜率信息。
 */
function samplePolylineZ(pts, y) {
  if (y <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [y0, z0] = pts[i];
    const [y1, z1] = pts[i + 1];
    if (y >= y0 && y <= y1) {
      const t = (y - y0) / Math.max(1e-6, y1 - y0);
      return z0 + (z1 - z0) * t;
    }
  }
  return pts[pts.length - 1][1];
}

/**
 * 3D 连续扫描管体（支持椭圆截面与材质回调），确保高曲率处 6-连通无断层。
 */
function sweepTube3D(g, pts, rx0, rz0, rx1, rz1, colorFn, mat = MAT_SOLID, stepsPerSeg = 22) {
  const totalSegs = pts.length - 1;
  for (let s = 0; s < totalSegs; s += 1) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    for (let k = 0; k <= stepsPerSeg; k += 1) {
      const localT = k / stepsPerSeg;
      const globalT = (s + localT) / totalSegs;
      const px = x0 + (x1 - x0) * localT;
      const py = y0 + (y1 - y0) * localT;
      const pz = z0 + (z1 - z0) * localT;
      const rx = rx0 + (rx1 - rx0) * globalT;
      const rz = rz0 + (rz1 - rz0) * globalT;
      const ix0 = Math.floor(px - rx - 0.5);
      const ix1 = Math.ceil(px + rx + 0.5);
      const iy0 = Math.floor(py - 0.8);
      const iy1 = Math.ceil(py + 0.8);
      const iz0 = Math.floor(pz - rz - 0.5);
      const iz1 = Math.ceil(pz + rz + 0.5);
      for (let ix = ix0; ix <= ix1; ix += 1) {
        for (let iy = iy0; iy <= iy1; iy += 1) {
          for (let iz = iz0; iz <= iz1; iz += 1) {
            const dx = (ix - px) / Math.max(0.5, rx);
            const dy = (iy - py) / 1.1;
            const dz = (iz - pz) / Math.max(0.5, rz);
            if (dx * dx + dy * dy + dz * dz <= 1.05) {
              const col = typeof colorFn === 'function' ? colorFn(ix, iy, iz, globalT) : colorFn;
              setV(g, ix, iy, iz, col, mat);
            }
          }
        }
      }
    }
  }
}

/**
 * 构建上下对称的反曲羚角与碧玉护弦垫弓弰。
 */
function buildSiyahTip(g, cx, yBase, dir) {
  // dir = +1 为下弓弰（y = 0..10 接地），dir = -1 为上弓弰（y = 124..114）
  for (let step = 0; step <= 10; step += 1) {
    const y = yBase + dir * step;
    // 弰尖略向 -z 挑起以便挂弦，并向内衔接弓臂
    const zCenter = step <= 3 ? 10.5 + step * 0.45 : 11.8 + (step - 3) * 0.65;
    const halfX = step <= 1 ? 1.3 : (step <= 6 ? 1.8 : 2.1);
    const halfZ = step <= 1 ? 1.6 : (step <= 6 ? 2.1 : 2.3);
    const xLo = Math.floor(cx - halfX);
    const xHi = Math.ceil(cx + halfX);
    const zLo = Math.floor(zCenter - halfZ);
    const zHi = Math.ceil(zCenter + halfZ);
    for (let x = xLo; x <= xHi; x += 1) {
      for (let z = zLo; z <= zHi; z += 1) {
        const dx = (x - cx) / (halfX + 0.2);
        const dz = (z - zCenter) / (halfZ + 0.2);
        if (dx * dx + dz * dz > 1.05) continue;
        // 外侧弧脊用浅羚角，内侧用深羚角
        let col = PAL.hornMid;
        if (z <= zLo + 1) col = PAL.hornDeep;
        else if (Math.abs(x - cx) <= 0.5 && z >= zHi - 1) col = PAL.hornLight;
        setV(g, x, y, z, col, MAT_HORN);
      }
    }

    // 碧玉护弦垫镶块（step = 3..6，位于弓弰挂弦槽两侧及前脊）
    if (step >= 3 && step <= 6) {
      const zNock = Math.round(zCenter - 2);
      setV(g, cx - 1, y, zNock, PAL.jadeMid, MAT_CRYSTAL);
      setV(g, cx + 1, y, zNock, PAL.jadeMid, MAT_CRYSTAL);
      if (step === 4 || step === 5) {
        setV(g, cx, y, zNock, PAL.jadeGlow, MAT_RUNE);
      } else {
        setV(g, cx, y, zNock, PAL.jadeDeep, MAT_CRYSTAL);
      }
      // 外脊雕叶金饰点缀
      if (step === 5 || step === 6) {
        setV(g, cx, y, Math.round(zCenter + 2), PAL.giltBright, MAT_BRASS);
      }
    }

    // 弓弰与弓臂过渡鎏金叶箍（step = 8..10）
    if (step >= 8 && step <= 10) {
      const rx = 2.4;
      const rz = 2.6;
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        for (let z = Math.floor(zCenter - rz); z <= Math.ceil(zCenter + rz); z += 1) {
          const dx = (x - cx) / rx;
          const dz = (z - zCenter) / rz;
          const r2 = dx * dx + dz * dz;
          if (r2 >= 0.55 && r2 <= 1.12) {
            const col = step === 9 ? PAL.giltBright : (step === 8 ? PAL.giltMid : PAL.giltDeep);
            setV(g, x, y, z, col, MAT_BRASS);
          }
        }
      }
    }
  }
}

/**
 * 构建紫杉心材与羚角复合双反曲弓臂主体（含弓背脉银导槽与分段鎏金叶箍）。
 */
function buildCompositeBowLimbs(g, cx) {
  // 全弓中线（y = 0..124，中心 y = 62）
  const bowProfile = [
    [8, 14.5],
    [18, 20.5],
    [30, 25.5],
    [40, 26.8],
    [50, 24.5],
    [57, 22.8],
    [62, 22.0],
    [67, 22.8],
    [74, 24.5],
    [84, 26.8],
    [94, 25.5],
    [106, 20.5],
    [116, 14.5],
  ];

  let prevZLo = null;
  let prevZHi = null;

  for (let y = 8; y <= 116; y += 1) {
    const zC = samplePolylineZ(bowProfile, y);
    const distMid = Math.abs(y - 62) / 54; // 0 在弓把中心，1 在两端弰根
    // 弓臂截面：靠近弓把略厚且圆润，向两端渐变收窄为扁宽片状
    const halfX = 2.6 - 0.75 * distMid;
    const halfZ = 2.7 - 0.65 * distMid;

    let zLo = Math.floor(zC - halfZ);
    let zHi = Math.ceil(zC + halfZ);
    // 强制与上一层 z 范围重叠，保证大斜率反曲段 6-连通零断裂
    if (prevZLo !== null) {
      if (zLo > prevZHi - 1) zLo = prevZHi - 1;
      if (zHi < prevZLo + 1) zHi = prevZLo + 1;
    }
    prevZLo = zLo;
    prevZHi = zHi;

    const xLo = Math.floor(cx - halfX);
    const xHi = Math.ceil(cx + halfX);

    for (let x = xLo; x <= xHi; x += 1) {
      for (let z = zLo; z <= zHi; z += 1) {
        const dx = (x - cx) / (halfX + 0.25);
        const dz = (z - zC) / (Math.max(halfZ, (zHi - zLo) * 0.5) + 0.25);
        if (dx * dx + dz * dz > 1.08) continue;

        // 分层复合材质：腹层(-z)为深色羚角，核心与两侧为紫杉心材，背脊(+z)嵌脉银细槽
        let col = PAL.yewMid;
        let mat = MAT_SOLID;
        if (z < zC - 0.7) {
          col = (z <= zLo) ? PAL.hornDeep : PAL.hornMid;
          mat = MAT_HORN;
        } else if (z > zC + halfZ - 0.9 && Math.abs(x - cx) <= 0.6) {
          // 弓背中央脉银导槽（每隔几格带细微高光交替）
          col = ((y & 3) === 0) ? PAL.silverBright : PAL.silverMid;
          mat = MAT_FORGED;
        } else {
          // 紫杉心材木纹起伏
          const grain = (y * 3 + x * 5) & 7;
          col = grain <= 1 ? PAL.yewDeep : (grain >= 6 ? PAL.yewBright : PAL.yewMid);
        }
        setV(g, x, y, z, col, mat);
      }
    }

    // 弓臂中段对称鎏金嫩叶箍环（y = 28..30, 44..45, 79..80, 94..96）
    const isBand = (y >= 28 && y <= 30) || (y >= 94 && y <= 96) || (y >= 44 && y <= 45) || (y >= 79 && y <= 80);
    if (isBand) {
      const bRx = halfX + 0.55;
      const bRz = halfZ + 0.55;
      for (let x = Math.floor(cx - bRx); x <= Math.ceil(cx + bRx); x += 1) {
        for (let z = Math.floor(zC - bRz); z <= Math.ceil(zC + bRz); z += 1) {
          const dx = (x - cx) / bRx;
          const dz = (z - zC) / bRz;
          const r2 = dx * dx + dz * dz;
          if (r2 >= 0.68 && r2 <= 1.12) {
            const isCenter = y === 29 || y === 95;
            setV(g, x, y, z, isCenter ? PAL.giltBright : PAL.giltMid, MAT_BRASS);
          }
        }
      }
    }
  }
}

/**
 * 构建人体工学深绿软麂皮弓把、上下鎏金收口与碧玉护箭台。
 */
function buildErgonomicRiserAndGrip(g, cx) {
  const gripCenterZ = 22.0;

  // 弓把主体软麂皮螺旋缠带（y = 52..72）
  for (let y = 52; y <= 72; y += 1) {
    const t = (y - 62) / 10; // -1..+1
    // 人体工学中段微收腰、上下渐丰满
    const rx = 2.85 + 0.35 * t * t;
    const rz = 3.05 + 0.25 * t * t;
    for (let x = Math.floor(cx - rx - 0.4); x <= Math.ceil(cx + rx + 0.4); x += 1) {
      for (let z = Math.floor(gripCenterZ - rz - 0.4); z <= Math.ceil(gripCenterZ + rz + 0.4); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - gripCenterZ) / rz;
        if (dx * dx + dz * dz > 1.04) continue;
        // 斜向螺旋皮带纹理
        const spiral = ((y + Math.round((x - cx) * 0.7) + Math.round((z - gripCenterZ) * 0.6)) % 4 + 4) % 4;
        let col = PAL.suedeMid;
        if (spiral === 0) col = PAL.suedeDark;
        else if (spiral === 2) col = PAL.suedeLight;
        setV(g, x, y, z, col, MAT_FUR);
      }
    }
  }

  // 弓把上下鎏金雕叶收口箍（y = 50..52 与 y = 72..74）
  for (const yCollar of [50, 51, 52, 72, 73, 74]) {
    const zC = yCollar <= 52 ? 23.4 : 23.4;
    const rx = 3.4;
    const rz = 3.5;
    const isOuterEdge = yCollar === 50 || yCollar === 74;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      for (let z = Math.floor(zC - rz); z <= Math.ceil(zC + rz); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - zC) / rz;
        const r2 = dx * dx + dz * dz;
        if (r2 >= 0.55 && r2 <= 1.08) {
          const col = isOuterEdge ? PAL.giltDeep : (Math.abs(x - cx) >= 2.2 ? PAL.giltBright : PAL.giltMid);
          setV(g, x, yCollar, z, col, MAT_BRASS);
        }
      }
    }
  }

  // 弓把前脊与侧翼碧玉护箭台（y = 61..66, z = 24..27）
  for (let y = 61; y <= 66; y += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      for (let z = 24; z <= 27; z += 1) {
        if (Math.abs(x - cx) === 2 && (y === 61 || y === 66 || z === 27)) continue;
        // 外框鎏金托座，中枢碧玉宝石与发光翠芯
        if (y === 61 || y === 66 || Math.abs(x - cx) === 2) {
          setV(g, x, y, z, PAL.giltMid, MAT_BRASS);
        } else if (x === cx && (y === 63 || y === 64) && z >= 26) {
          setV(g, x, y, z, PAL.jadeGlow, MAT_RUNE);
        } else {
          setV(g, x, y, z, z === 27 ? PAL.jadeMid : PAL.jadeDeep, MAT_CRYSTAL);
        }
      }
    }
  }
}

/**
 * 构建上下对称舒展的活木脉银与鎏金雕叶护翼，赋予翠枝反曲弓极高辨识度。
 */
function buildLeafWingGuards(g, cx) {
  for (const s of [-1, 1]) {
    // 上方鎏金与脉银主叶翼（自弓把上箍向外上方舒展）
    sweepTube3D(
      g,
      [
        [cx + s * 2.0, 73, 24.0],
        [cx + s * 5.2, 78, 26.2],
        [cx + s * 8.2, 84, 26.5],
        [cx + s * 9.0, 89, 25.0],
      ],
      1.55,
      1.35,
      0.85,
      0.75,
      (x, y, z, t) => (t > 0.65 ? PAL.giltBright : (z >= 26 ? PAL.giltMid : PAL.giltDeep)),
      MAT_BRASS,
      18
    );
    // 上方叶翼内侧嫩绿碧玉叶脉点缀（实心贴合叶翼）
    sweepTube3D(
      g,
      [
        [cx + s * 3.5, 76, 25.2],
        [cx + s * 6.5, 81, 26.2],
      ],
      0.85,
      0.75,
      0.65,
      0.65,
      (x, y, z, t) => (t > 0.5 ? PAL.jadeMid : PAL.jadeDeep),
      MAT_CRYSTAL,
      12
    );

    // 下方脉银与鎏金对称叶翼（自弓把下箍向外下方舒展）
    sweepTube3D(
      g,
      [
        [cx + s * 2.0, 51, 24.0],
        [cx + s * 5.2, 46, 26.2],
        [cx + s * 8.2, 40, 26.5],
        [cx + s * 9.0, 35, 25.0],
      ],
      1.55,
      1.35,
      0.85,
      0.75,
      (x, y, z, t) => (t > 0.65 ? PAL.silverBright : (z >= 26 ? PAL.silverMid : PAL.silverDark)),
      MAT_FORGED,
      18
    );
    // 下方叶翼内侧碧玉叶脉点缀
    sweepTube3D(
      g,
      [
        [cx + s * 3.5, 48, 25.2],
        [cx + s * 6.5, 43, 26.2],
      ],
      0.85,
      0.75,
      0.65,
      0.65,
      (x, y, z, t) => (t > 0.5 ? PAL.jadeMid : PAL.jadeDeep),
      MAT_CRYSTAL,
      12
    );
  }
}

/**
 * 构建紧绷亚麻蜡弦（z = 9）及上下弓弰挂弦扣、中段深绿护弦缠线。
 */
function buildTautBowstring(g, cx) {
  const zStr = 9;
  for (let y = 4; y <= 120; y += 1) {
    const isServing = y >= 57 && y <= 69;
    const col = isServing
      ? (((y & 1) === 0) ? PAL.suedeDark : PAL.suedeMid)
      : (((y & 3) === 0) ? PAL.flaxShade : PAL.flaxLight);
    setV(g, cx, y, zStr, col, isServing ? MAT_FUR : MAT_SILK);
  }
  // 上下挂弦环与弓弰 6-连通牢靠衔接
  for (const yLoop of [4, 5, 119, 120]) {
    setV(g, cx, yLoop, zStr + 1, PAL.flaxShade, MAT_SILK);
    setV(g, cx - 1, yLoop, zStr + 1, PAL.suedeDark, MAT_FUR);
    setV(g, cx + 1, yLoop, zStr + 1, PAL.suedeDark, MAT_FUR);
  }
}

/**
 * 构建搭弦待发的脉银柳叶镞翠羽长箭（y = 63, z = 9..43，与弓弦和碧玉护箭台双点实心连接）。
 */
function buildNockedArrow(g, cx) {
  const ay = 63;

  // 1. 箭尾扣（z = 9..11）牢牢扣在亚麻弦上
  setV(g, cx, ay, 9, PAL.hornLight, MAT_HORN);
  setV(g, cx, ay, 10, PAL.giltMid, MAT_BRASS);
  setV(g, cx, ay + 1, 10, PAL.hornMid, MAT_HORN);
  setV(g, cx, ay - 1, 10, PAL.hornMid, MAT_HORN);

  // 2. 桦木箭杆（z = 11..35，位于 y = 63..64 形成实心圆杆并与弓把碧玉护箭台相连）
  for (let z = 11; z <= 35; z += 1) {
    const col = ((z % 5) === 0) ? PAL.yewBright : PAL.shaftWood;
    setV(g, cx, ay, z, col, MAT_SOLID);
    setV(g, cx, ay + 1, z, PAL.shaftWood, MAT_SOLID);
    // 在护箭台处与弓把侧脊紧密贴合
    if (z >= 21 && z <= 27) {
      setV(g, cx, ay - 1, z, PAL.shaftWood, MAT_SOLID);
    }
  }

  // 3. 三向翠绿与雪白尾羽（z = 11..20）
  for (let z = 11; z <= 20; z += 1) {
    const t = (z - 11) / 9; // 0 在箭尾，1 在前缘
    const span = Math.round(3.6 * Math.sin(Math.PI * (0.15 + 0.85 * t)));
    for (let d = 1; d <= span; d += 1) {
      const fCol = d === span ? PAL.fletchBright : (z <= 13 ? PAL.flaxLight : PAL.jadeMid);
      // 左右水平双羽
      setV(g, cx - d, ay, z, fCol, MAT_FEATHER);
      setV(g, cx + d, ay, z, fCol, MAT_FEATHER);
      // 上方主羽
      setV(g, cx, ay + 1 + d, z, fCol, MAT_FEATHER);
    }
  }
  // 尾羽前缘金线缠扎箍（z = 20..21）
  setV(g, cx - 1, ay, 20, PAL.giltMid, MAT_BRASS);
  setV(g, cx + 1, ay, 20, PAL.giltMid, MAT_BRASS);
  setV(g, cx, ay + 2, 20, PAL.giltMid, MAT_BRASS);

  // 4. 箭镞鎏金套箍（z = 34..35）
  for (let z = 34; z <= 35; z += 1) {
    setV(g, cx - 1, ay, z, PAL.giltMid, MAT_BRASS);
    setV(g, cx + 1, ay, z, PAL.giltMid, MAT_BRASS);
    setV(g, cx, ay + 1, z, PAL.giltBright, MAT_BRASS);
    setV(g, cx, ay - 1, z, PAL.giltDeep, MAT_BRASS);
  }

  // 5. 脉银破风柳叶箭镞（z = 36..43）
  for (let dz = 0; dz <= 7; dz += 1) {
    const z = 36 + dz;
    // 柳叶形轮廓：dz = 1..2 最宽，前端锐利收尖
    let hw;
    if (dz === 0) hw = 1;
    else if (dz === 1 || dz === 2) hw = 2;
    else if (dz <= 4) hw = 1;
    else hw = 0;

    for (let dx = -hw; dx <= hw; dx += 1) {
      const isEdge = Math.abs(dx) === hw || dz >= 6;
      const col = isEdge ? PAL.silverBright : (dx === 0 ? PAL.silverMid : PAL.silverDark);
      setV(g, cx + dx, ay, z, col, MAT_FORGED);
      if (dz <= 4 && Math.abs(dx) <= Math.max(0, hw - 1)) {
        setV(g, cx + dx, ay + 1, z, PAL.silverMid, MAT_FORGED);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(28, 128, 46, VS));
  const cx = 14;

  // 1. 接地深色羚角下弓弰（y = 0..10）与顶峰上弓弰（y = 124..114）
  buildSiyahTip(g, cx, 0, 1);
  buildSiyahTip(g, cx, 124, -1);

  // 2. 百年紫杉心材与羚角双反曲复合弓臂（含弓背脉银导槽与鎏金箍环）
  buildCompositeBowLimbs(g, cx);

  // 3. 人体工学深绿软麂皮弓把与碧玉护箭台
  buildErgonomicRiserAndGrip(g, cx);

  // 4. 弓把上下对称舒展的活木鎏金与脉银雕叶护翼
  buildLeafWingGuards(g, cx);

  // 5. 紧绷亚麻蜡弦与中段护弦缠线
  buildTautBowstring(g, cx);

  // 6. 搭弦待发的脉银柳叶镞翠羽长箭
  buildNockedArrow(g, cx);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export default build;

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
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

export const entryId = 'c9_wpn_emeraldbough_recurve_longbow';
