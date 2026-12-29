/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_silversinew_whitehorn_bow.js
 * Phase 4 Part B 便携武器精雕：银弦白角弓（c9_wpn_silversinew_whitehorn_bow）
 * 1.75m 人类草原骑射反曲复合弓比例（全高约 1.39m，VS = 1/80m），纯便携无底座/无陈列台。
 * 结构包含：接地雪白盘羊角雕纹下/上弓弰、深度反曲白岩羊角拼桦木胎骨弓臂（外覆朱红牛筋防潮漆纹与草原金箍）、
 * 白角金饰垫弦桥耳与对称银狼角翼、内凹深棕鞍革缠柄骑射弓把、
 * 紧绷脉银混编弓弦（含朱丝中段护弦缠线）及搭弦待发的朱白雕羽脉银破甲长箭。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 80; // 0.0125m/体素
const DEFAULT_ID = 'c9_wpn_silversinew_whitehorn_bow';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.2375, 1.3875, 0.4375]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'composite_bow', 'bow', 'veinsilver', 'horn_forged', 'ranged', 'provenance', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'composite_bow',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'plaster';
const MAT_WOOD = 'timber';
const MAT_LACQUER = 'glaze';
const MAT_LEATHER = 'fur';
const MAT_FEATHER = 'feather';
const MAT_SILK = 'silk';
const MAT_BRASS = 'brass';
const MAT_FORGED = 'forged_metal';
const MAT_RUNE = 'emissive_rune';

// 19 阶雪白盘羊角、朱红牛筋漆、草原鎏金、脉银弦镞、鞍革缠柄与桦木胎骨色板（全整数 RGB）
const PAL = Object.freeze({
  // 雪白盘羊角腹层与雕纹弓弰
  hornBright: 0xf5f1e6,
  hornMid: 0xdfd6c3,
  hornShadow: 0xb5aa95,
  // 朱红牛筋防潮漆背层
  lacquerBright: 0xe35644,
  lacquerMid: 0xc93b2b,
  lacquerDeep: 0x802117,
  // 草原鎏金箍环与桥耳饰（brass）
  goldBright: 0xf2ca66,
  goldMid: 0xd9a838,
  goldDeep: 0x8c681c,
  // 脉银混编弓弦与破甲箭镞（forged_metal / emissive_rune）
  silverGlow: 0xe8f3ff,
  silverBright: 0xdbe8f7,
  silverMid: 0xa9bfd9,
  silverDark: 0x6f849e,
  // 深棕鞍革骑射握把
  leatherLight: 0x7a4c35,
  leatherMid: 0x5c3826,
  leatherDark: 0x2e1c14,
  // 草原桦木胎骨与箭杆
  birchLight: 0xd9be94,
  birchMid: 0xb59164,
  birchDark: 0x876740,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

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

function sweepTube3D(g, pts, rx0, rz0, rx1, rz1, colorFn, mat = MAT_SOLID, stepsPerSeg = 20) {
  const segs = pts.length - 1;
  for (let s = 0; s < segs; s += 1) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    for (let k = 0; k <= stepsPerSeg; k += 1) {
      const lt = k / stepsPerSeg;
      const gt = (s + lt) / segs;
      const px = x0 + (x1 - x0) * lt;
      const py = y0 + (y1 - y0) * lt;
      const pz = z0 + (z1 - z0) * lt;
      const rx = rx0 + (rx1 - rx0) * gt;
      const rz = rz0 + (rz1 - rz0) * gt;
      for (let ix = Math.floor(px - rx - 0.5); ix <= Math.ceil(px + rx + 0.5); ix += 1) {
        for (let iy = Math.floor(py - 0.85); iy <= Math.ceil(py + 0.85); iy += 1) {
          for (let iz = Math.floor(pz - rz - 0.5); iz <= Math.ceil(pz + rz + 0.5); iz += 1) {
            const dx = (ix - px) / Math.max(0.5, rx);
            const dy = (iy - py) / 1.1;
            const dz = (iz - pz) / Math.max(0.5, rz);
            if (dx * dx + dy * dy + dz * dz <= 1.05) {
              const col = typeof colorFn === 'function' ? colorFn(ix, iy, iz, gt) : colorFn;
              setV(g, ix, iy, iz, col, mat);
            }
          }
        }
      }
    }
  }
}

/**
 * 构建雪白盘羊角雕纹下/上反曲弓弰（含脉银挂弦眼与草原金箍）。
 */
function buildWhitehornSiyah(g, cx, yBase, dir) {
  for (let step = 0; step <= 10; step += 1) {
    const y = yBase + dir * step;
    const zCenter = step <= 3 ? 10.5 + step * 0.5 : 12.0 + (step - 3) * 0.78;
    const halfX = step <= 1 ? 1.4 : (step <= 6 ? 1.9 : 2.2);
    const halfZ = step <= 1 ? 1.7 : (step <= 6 ? 2.2 : 2.4);
    const xLo = Math.floor(cx - halfX);
    const xHi = Math.ceil(cx + halfX);
    const zLo = Math.floor(zCenter - halfZ);
    const zHi = Math.ceil(zCenter + halfZ);

    for (let x = xLo; x <= xHi; x += 1) {
      for (let z = zLo; z <= zHi; z += 1) {
        const dx = (x - cx) / (halfX + 0.2);
        const dz = (z - zCenter) / (halfZ + 0.2);
        if (dx * dx + dz * dz > 1.06) continue;
        let col = PAL.hornBright;
        if (z <= zLo + 1) col = PAL.hornShadow;
        else if (Math.abs(x - cx) >= halfX - 0.6) col = PAL.hornMid;
        setV(g, x, y, z, col, MAT_SOLID);
      }
    }

    // 挂弦槽脉银护环与发光银点（step = 3..6）
    if (step >= 3 && step <= 6) {
      const zNock = Math.round(zCenter - 2);
      setV(g, cx - 1, y, zNock, PAL.silverMid, MAT_FORGED);
      setV(g, cx + 1, y, zNock, PAL.silverMid, MAT_FORGED);
      if (step === 4 || step === 5) {
        setV(g, cx, y, zNock, PAL.silverGlow, MAT_RUNE);
      } else {
        setV(g, cx, y, zNock, PAL.silverBright, MAT_FORGED);
      }
    }

    // 弓弰根部草原金箍（step = 8..10）
    if (step >= 8 && step <= 10) {
      const rx = 2.5;
      const rz = 2.7;
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        for (let z = Math.floor(zCenter - rz); z <= Math.ceil(zCenter + rz); z += 1) {
          const dx = (x - cx) / rx;
          const dz = (z - zCenter) / rz;
          const r2 = dx * dx + dz * dz;
          if (r2 >= 0.55 && r2 <= 1.12) {
            const col = step === 9 ? PAL.goldBright : (step === 8 ? PAL.goldMid : PAL.goldDeep);
            setV(g, x, y, z, col, MAT_BRASS);
          }
        }
      }
    }
  }
}

/**
 * 构建草原白岩羊角拼桦木胎骨与朱红牛筋防潮漆反曲弓臂（y = 8..102）。
 */
function buildReflexedHornLimbs(g, cx) {
  // 鲜明的草原骑射深度反曲 M 型曲线（弓把显著内凹至 z = 21.5，上下弓腹猛烈前挺至 z = 28.5）
  const hornProfile = [
    [8, 15.5],
    [16, 21.5],
    [26, 26.8],
    [34, 28.5],
    [43, 25.0],
    [50, 22.4],
    [55, 21.5],
    [60, 22.4],
    [67, 25.0],
    [76, 28.5],
    [84, 26.8],
    [94, 21.5],
    [102, 15.5],
  ];

  let prevZLo = null;
  let prevZHi = null;

  for (let y = 8; y <= 102; y += 1) {
    const zC = samplePolylineZ(hornProfile, y);
    const distMid = Math.abs(y - 55) / 47;
    const halfX = 2.75 - 0.7 * distMid;
    const halfZ = 2.65 - 0.55 * distMid;

    let zLo = Math.floor(zC - halfZ);
    let zHi = Math.ceil(zC + halfZ);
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

        let col = PAL.birchMid;
        let mat = MAT_WOOD;
        if (z < zC - 0.4) {
          // 弓腹(-z)：雪白盘羊角厚层
          col = z <= zLo ? PAL.hornShadow : (Math.abs(x - cx) <= 1 ? PAL.hornBright : PAL.hornMid);
          mat = MAT_SOLID;
        } else if (z > zC + 0.55) {
          // 弓背(+z)：朱红与深朱牛筋防潮漆纹
          const band = ((y >> 2) & 3);
          if (band === 0 && Math.abs(x - cx) <= 1) {
            col = PAL.goldMid;
            mat = MAT_BRASS;
          } else if (band === 1 || band === 2) {
            col = z >= zHi ? PAL.lacquerBright : PAL.lacquerMid;
            mat = MAT_LACQUER;
          } else {
            col = PAL.lacquerDeep;
            mat = MAT_LACQUER;
          }
        } else {
          // 中央桦木胎骨夹层
          col = ((y + x) & 1) === 0 ? PAL.birchLight : PAL.birchDark;
          mat = MAT_WOOD;
        }
        setV(g, x, y, z, col, mat);
      }
    }

    // 上下白角金饰垫弦桥耳（y = 22..25 与 y = 85..88）
    if ((y >= 22 && y <= 25) || (y >= 85 && y <= 88)) {
      const isCenter = y === 23 || y === 24 || y === 86 || y === 87;
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        for (let z = Math.floor(zC - 3.2); z <= Math.ceil(zC + 2.6); z += 1) {
          if (Math.abs(x - cx) === 4 && !isCenter) continue;
          if (Math.abs(x - cx) <= 3 && z <= zC - 2) {
            setV(g, x, y, z, isCenter ? PAL.goldBright : PAL.goldMid, MAT_BRASS);
          } else if (Math.abs(x - cx) >= 3) {
            setV(g, x, y, z, isCenter ? PAL.hornBright : PAL.hornMid, MAT_SOLID);
          }
        }
      }
    }
  }
}

/**
 * 构建内凹深棕鞍革骑射握把、草原金箍与白角护箭垫（y = 45..65）。
 */
function buildCavalryGrip(g, cx) {
  const zGrip = 21.5;

  for (let y = 47; y <= 63; y += 1) {
    const t = (y - 55) / 8;
    const rx = 2.75 + 0.35 * t * t;
    const rz = 2.95 + 0.25 * t * t;
    for (let x = Math.floor(cx - rx - 0.4); x <= Math.ceil(cx + rx + 0.4); x += 1) {
      for (let z = Math.floor(zGrip - rz - 0.4); z <= Math.ceil(zGrip + rz + 0.4); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - zGrip) / rz;
        if (dx * dx + dz * dz > 1.04) continue;
        const wrap = ((y + Math.round((x - cx) * 0.7)) % 4 + 4) % 4;
        let col = PAL.leatherMid;
        if (wrap === 0) col = PAL.leatherDark;
        else if (wrap === 2) col = PAL.leatherLight;
        setV(g, x, y, z, col, MAT_LEATHER);
      }
    }
  }

  // 上下草原鎏金收口箍（y = 45..47 与 y = 63..65）
  for (const yc of [45, 46, 47, 63, 64, 65]) {
    const rx = 3.35;
    const rz = 3.45;
    const isOuter = yc === 45 || yc === 65;
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
      for (let z = Math.floor(zGrip - rz); z <= Math.ceil(zGrip + rz); z += 1) {
        const dx = (x - cx) / rx;
        const dz = (z - zGrip) / rz;
        const r2 = dx * dx + dz * dz;
        if (r2 >= 0.55 && r2 <= 1.08) {
          const col = isOuter ? PAL.goldDeep : (Math.abs(x - cx) >= 2.2 ? PAL.goldBright : PAL.goldMid);
          setV(g, x, yc, z, col, MAT_BRASS);
        }
      }
    }
  }

  // 弓把前脊白角银狼骨印与护箭台（y = 54..58, z = 24..26）
  for (let y = 54; y <= 58; y += 1) {
    for (let x = cx - 2; x <= cx + 2; x += 1) {
      for (let z = 24; z <= 26; z += 1) {
        if (Math.abs(x - cx) === 2 && (y === 54 || y === 58)) continue;
        if (x === cx && (y === 56) && z === 26) {
          setV(g, x, y, z, PAL.silverGlow, MAT_RUNE);
        } else if (Math.abs(x - cx) <= 1 && y >= 55 && y <= 57) {
          setV(g, x, y, z, PAL.hornBright, MAT_SOLID);
        } else {
          setV(g, x, y, z, PAL.goldMid, MAT_BRASS);
        }
      }
    }
  }
}

/**
 * 构建弓把上下对称舒展的盘羊白角与草原金翼饰。
 */
function buildWhitehornWingOrnaments(g, cx) {
  for (const s of [-1, 1]) {
    // 上方雪白盘羊角弯翼
    sweepTube3D(
      g,
      [
        [cx + s * 2.0, 64, 23.0],
        [cx + s * 5.4, 69, 25.5],
        [cx + s * 8.4, 74, 25.5],
        [cx + s * 9.0, 79, 23.8],
      ],
      1.6,
      1.3,
      0.8,
      0.75,
      (x, y, z, t) => (t > 0.7 ? PAL.hornBright : (t < 0.22 ? PAL.goldMid : PAL.hornMid)),
      MAT_SOLID,
      18
    );
    // 下方雪白盘羊角弯翼
    sweepTube3D(
      g,
      [
        [cx + s * 2.0, 46, 23.0],
        [cx + s * 5.4, 41, 25.5],
        [cx + s * 8.4, 36, 25.5],
        [cx + s * 9.0, 31, 23.8],
      ],
      1.6,
      1.3,
      0.8,
      0.75,
      (x, y, z, t) => (t > 0.7 ? PAL.hornBright : (t < 0.22 ? PAL.goldMid : PAL.hornMid)),
      MAT_SOLID,
      18
    );
  }
}

/**
 * 构建紧绷脉银混编弓弦（z = 9, y = 4..106）与中段朱丝护弦缠线。
 */
function buildVeinsilverBowstring(g, cx) {
  const zStr = 9;
  for (let y = 4; y <= 106; y += 1) {
    const isServing = y >= 50 && y <= 62;
    if (isServing) {
      setV(g, cx, y, zStr, ((y & 1) === 0) ? PAL.lacquerDeep : PAL.lacquerMid, MAT_SILK);
    } else {
      const col = ((y & 3) === 0) ? PAL.silverGlow : (((y & 1) === 0) ? PAL.silverBright : PAL.silverMid);
      const mat = ((y & 7) === 0) ? MAT_RUNE : MAT_FORGED;
      setV(g, cx, y, zStr, col, mat);
    }
  }
  for (const yLoop of [4, 5, 105, 106]) {
    setV(g, cx, yLoop, zStr + 1, PAL.silverMid, MAT_FORGED);
    setV(g, cx - 1, yLoop, zStr + 1, PAL.lacquerDeep, MAT_SILK);
    setV(g, cx + 1, yLoop, zStr + 1, PAL.lacquerDeep, MAT_SILK);
  }
}

/**
 * 构建搭弦待发的朱白雕羽脉银破甲草原长箭（y = 56, z = 9..43）。
 */
function buildSteppeWarArrow(g, cx) {
  const ay = 56;

  // 1. 白角箭尾扣与朱金扎线（z = 9..11）
  setV(g, cx, ay, 9, PAL.hornBright, MAT_SOLID);
  setV(g, cx, ay, 10, PAL.goldMid, MAT_BRASS);
  setV(g, cx, ay + 1, 10, PAL.hornMid, MAT_SOLID);
  setV(g, cx, ay - 1, 10, PAL.hornMid, MAT_SOLID);

  // 2. 草原桦木箭杆（z = 11..35，与弓弦和弓把护箭台双点实心连接）
  for (let z = 11; z <= 35; z += 1) {
    const col = ((z % 5) === 0) ? PAL.birchDark : PAL.birchLight;
    setV(g, cx, ay, z, col, MAT_WOOD);
    setV(g, cx, ay + 1, z, PAL.birchMid, MAT_WOOD);
    if (z >= 20 && z <= 26) {
      setV(g, cx, ay - 1, z, PAL.birchMid, MAT_WOOD);
    }
  }

  // 3. 三向朱红与雪白草原雕羽尾羽（z = 11..20）
  for (let z = 11; z <= 20; z += 1) {
    const t = (z - 11) / 9;
    const span = Math.round(3.6 * Math.sin(Math.PI * (0.15 + 0.85 * t)));
    for (let d = 1; d <= span; d += 1) {
      const fCol = d === span ? PAL.hornBright : (z <= 14 ? PAL.lacquerBright : PAL.lacquerMid);
      setV(g, cx - d, ay, z, fCol, MAT_FEATHER);
      setV(g, cx + d, ay, z, fCol, MAT_FEATHER);
      setV(g, cx, ay + 1 + d, z, fCol, MAT_FEATHER);
    }
  }
  setV(g, cx - 1, ay, 20, PAL.goldMid, MAT_BRASS);
  setV(g, cx + 1, ay, 20, PAL.goldMid, MAT_BRASS);
  setV(g, cx, ay + 2, 20, PAL.goldMid, MAT_BRASS);

  // 4. 箭镞鎏金套箍（z = 34..35）
  for (let z = 34; z <= 35; z += 1) {
    setV(g, cx - 1, ay, z, PAL.goldMid, MAT_BRASS);
    setV(g, cx + 1, ay, z, PAL.goldMid, MAT_BRASS);
    setV(g, cx, ay + 1, z, PAL.goldBright, MAT_BRASS);
    setV(g, cx, ay - 1, z, PAL.goldDeep, MAT_BRASS);
  }

  // 5. 脉银三棱破甲箭镞（z = 36..43）
  for (let dz = 0; dz <= 7; dz += 1) {
    const z = 36 + dz;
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

  const rawG = grid(28, 114, 46, VS);
  rawG.materialKeys = [MAT_SOLID];
  rawG._matIndexByKey = new Map([[MAT_SOLID, 1]]);
  const g = _w7CraftPaint(rawG, 'plaster');
  const cx = 14;

  // 1. 接地雪白盘羊角雕纹下弓弰（y = 0..10）与顶峰上弓弰（y = 110..100）
  buildWhitehornSiyah(g, cx, 0, 1);
  buildWhitehornSiyah(g, cx, 110, -1);

  // 2. 草原白角拼桦木胎骨与朱红牛筋防潮漆深度反曲弓臂
  buildReflexedHornLimbs(g, cx);

  // 3. 内凹深棕鞍革骑射握把、草原金箍与白角护箭台
  buildCavalryGrip(g, cx);

  // 4. 弓把上下对称舒展的盘羊白角翼饰
  buildWhitehornWingOrnaments(g, cx);

  // 5. 紧绷脉银混编弓弦与中段朱丝缠线
  buildVeinsilverBowstring(g, cx);

  // 6. 搭弦待发的朱白雕羽脉银破甲草原长箭
  buildSteppeWarArrow(g, cx);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export default build;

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

export const entryId = 'c9_wpn_silversinew_whitehorn_bow';
