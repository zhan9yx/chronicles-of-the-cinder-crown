import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_mist_scythe_mantis';

// 迷雾镰螳弯月骨镰素材 — 魔物生态高阶素材（VS = 1/80 m/voxel，总宽约 0.79 m，高约 0.93 m）
const DIM_X = 76;
const DIM_Y = 74;
const DIM_Z = 48;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'trophy_material',
      'mist_scythe_mantis',
      'scythe_blade',
      'serrated_chitin',
      'glowing_vein',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7875, 0.925, 0.1625]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7875, 0.925, 0.1625]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_mantis_scythe',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.38, 0.34]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 38;
  const cz = 24;

  // 立即求值的 20 色材质色板（翠青/雾白甲壳 / 青碧荧光脉纹 / 银白锐刃 / 深棕皮带 / 锻铜扣环）
  const JADE_DEEP = paint('ashlar', 0x164a42)(0, 0, 0);
  const JADE_MID = paint('ashlar', 0x267567)(0, 0, 0);
  const JADE_BRIGHT = paint('ashlar', 0x45a38e)(0, 0, 0);
  const CELADON_SOFT = paint('ashlar', 0x8cc7b8)(0, 0, 0);
  const MIST_PALE = paint('ashlar', 0xc9e0da)(0, 0, 0);
  const MIST_WHITE = paint('ashlar', 0xe8f3f0)(0, 0, 0);

  const RUNE_CORE = 0xd6fff4;
  const RUNE_GLOW = 0x5ff5d0;
  const RUNE_MIST = 0x1db89a;

  const EDGE_GLEAM = paint('metal', 0xf2f8fa)(0, 0, 0);
  const EDGE_SILVER = paint('metal', 0xc2d2d9)(0, 0, 0);
  const EDGE_STEEL = paint('metal', 0x859aa3)(0, 0, 0);

  const LEATHER_DEEP = paint('ashlar', 0x2b1911)(0, 0, 0);
  const LEATHER_DARK = paint('ashlar', 0x47291b)(0, 0, 0);
  const LEATHER_MID = paint('ashlar', 0x693e28)(0, 0, 0);
  const LEATHER_WARM = paint('ashlar', 0x8a5638)(0, 0, 0);

  const BRONZE_BRIGHT = paint('metal', 0xe3b868)(0, 0, 0);
  const BRONZE_MID = paint('metal', 0xb8863d)(0, 0, 0);
  const BRONZE_DARK = paint('metal', 0x7d5723)(0, 0, 0);
  const BRONZE_SHADE = paint('metal', 0x4f3514)(0, 0, 0);

  const MAT_CHITIN = 'scale_chitin';
  const MAT_METAL = 'metallic_forged';
  const MAT_RUNE = 'emissive_rune';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_CHITIN) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // Catmull-Rom 曲线采样（支持任意维度控制点）
  const evalCurve = (pts, t) => {
    const n = pts.length - 1;
    const u = Math.max(0, Math.min(1, t)) * n;
    const i = Math.min(n - 1, Math.floor(u));
    const f = u - i;
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[Math.min(n, i + 1)];
    const p3 = pts[Math.min(n, i + 2)];
    const f2 = f * f;
    const f3 = f2 * f;
    const cr = (a, b, c, d) => 0.5 * (
      (2 * b)
      + (-a + c) * f
      + (2 * a - 5 * b + 4 * c - d) * f2
      + (-a + 3 * b - 3 * c + d) * f3
    );
    const dim = pts[0].length;
    const out = new Array(dim);
    for (let k = 0; k < dim; k++) {
      out[k] = cr(p0[k], p1[k], p2[k], p3[k]);
    }
    return out;
  };

  // 6 邻接正交桥接，确保细锯齿倒刺与锐利镰尖零离散体素
  const bridgeOrtho = (x0, y0, z0, x1, y1, z1, col, mat) => {
    let x = x0;
    let y = y0;
    let z = z0;
    while (x !== x1 || y !== y1 || z !== z1) {
      if (x !== x1) x += x < x1 ? 1 : -1;
      else if (y !== y1) y += y < y1 ? 1 : -1;
      else if (z !== z1) z += z < z1 ? 1 : -1;
      setVox(x, y, z, col, mat);
    }
  };

  // 1. 雕刻成对交叉的镰螳前肢基节（从 y = 0 稳固贴地交叉上升至膝关节）
  const sculptForelimbShaft = (side) => {
    // side = -1: 左下脚 -> 交叉中心 -> 右上膝；side = +1: 右下脚 -> 交叉中心 -> 左上膝
    const zOff = side < 0 ? 1.5 : -1.5;
    const pts = [
      [cx + side * 17, 1, cz + zOff * 1.4, 3.6],
      [cx + side * 10, 9, cz + zOff * 1.2, 3.3],
      [cx, 18, cz + zOff, 3.2],
      [cx - side * 9, 26, cz + zOff * 0.6, 3.3],
      [cx - side * 15, 34, cz + zOff * 0.3, 3.7],
    ];

    let prev = null;
    for (let s = 0; s <= 110; s++) {
      const t = s / 110;
      const [px, py, pz, baseR] = evalCurve(pts, t);
      const segRing = Math.sin(t * Math.PI * 10) * 0.22;
      const r = baseR + segRing;
      const rx = Math.ceil(r + 0.5);
      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      if (prev) bridgeOrtho(prev[0], prev[1], prev[2], ix, iy, iz, JADE_MID, MAT_CHITIN);
      prev = [ix, iy, iz];

      for (let dx = -rx; dx <= rx; dx++) {
        for (let dy = -rx; dy <= rx; dy++) {
          for (let dz = -rx; dz <= rx; dz++) {
            const x = ix + dx;
            const y = iy + dy;
            const z = iz + dz;
            if (!inBounds(x, y, z)) continue;
            const d = Math.sqrt(
              (dx * dx) / (r * r)
              + (dy * dy) / ((r * 0.92) * (r * 0.92))
              + (dz * dz) / ((r * 0.85) * (r * 0.85))
            );
            if (d > 1.0) continue;

            // 外缘翠青甲壳、内腹雾白过渡，带青碧荧光细纹
            let col = JADE_MID;
            let mat = MAT_CHITIN;
            const outerSide = dx * (-side) > 0.6;
            if (y <= 2) {
              col = JADE_DEEP;
            } else if (d > 0.72 && Math.abs(dz) <= 1 && outerSide && t > 0.12 && t < 0.88) {
              col = t > 0.5 ? RUNE_GLOW : RUNE_MIST;
              mat = MAT_RUNE;
            } else if (dx * side > r * 0.3) {
              col = MIST_PALE;
            } else if (dy > r * 0.25) {
              col = JADE_BRIGHT;
            } else if (dy < -r * 0.35) {
              col = JADE_DEEP;
            } else {
              col = CELADON_SOFT;
            }
            setVox(x, y, z, col, mat);
          }
        }
      }
    }

    // 底部稳固贴地节蹄与侧向防倾支刺（y = 0..4）
    const fx = Math.round(cx + side * 17);
    const fz = Math.round(cz + zOff * 1.4);
    for (let y = 0; y <= 4; y++) {
      const rFoot = 4.6 - y * 0.45;
      for (let dx = -5; dx <= 5; dx++) {
        for (let dz = -5; dz <= 5; dz++) {
          const d = Math.hypot(dx / (rFoot * 1.15), dz / (rFoot * 0.95));
          if (d > 1.0) continue;
          const isRim = y === 1 && d > 0.72;
          const col = isRim ? BRONZE_MID : (y === 0 ? JADE_DEEP : (d > 0.65 ? JADE_MID : MIST_PALE));
          setVox(fx + dx, y, fz + dz, col, isRim ? MAT_METAL : MAT_CHITIN);
        }
      }
    }

    // 膝关节球状节结与外侧甲壳护棘
    const kx = Math.round(cx - side * 15);
    const ky = 34;
    const kz = Math.round(cz + zOff * 0.3);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dz = -4; dz <= 4; dz++) {
          const d = Math.hypot(dx / 4.2, dy / 4.0, dz / 3.6);
          if (d > 1.0) continue;
          let col = dy > 1 ? MIST_WHITE : (dy < -1 ? JADE_DEEP : JADE_BRIGHT);
          let mat = MAT_CHITIN;
          if (d > 0.76 && Math.abs(dy) <= 1 && Math.abs(dz) <= 1 && dx * (-side) > 1) {
            col = RUNE_CORE;
            mat = MAT_RUNE;
          }
          setVox(kx + dx, ky + dy, kz + dz, col, mat);
        }
      }
    }
    // 膝外侧短棘（正交桥接保证单连通）
    let prevSpur = [kx - side * 3, ky - 1, kz];
    for (let k = 0; k <= 5; k++) {
      const sx = kx - side * (3 + k);
      const sy = ky - 1 + Math.round(k * 0.4);
      const col = k >= 4 ? EDGE_GLEAM : (k >= 2 ? CELADON_SOFT : JADE_MID);
      const mat = k >= 4 ? MAT_METAL : MAT_CHITIN;
      bridgeOrtho(prevSpur[0], prevSpur[1], prevSpur[2], sx, sy, kz, col, mat);
      prevSpur = [sx, sy, kz];
      if (k <= 3) {
        setVox(sx, sy - 1, kz, JADE_DEEP, MAT_CHITIN);
      }
    }
  };

  sculptForelimbShaft(-1);
  sculptForelimbShaft(1);

  // 2. 交叉中心处的深棕皮带捆扎与锻铜扣环（y = 13..23，兼顾双轴稳固固定）
  // 中心斜向皮带束
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const x = cx + dx;
        const y = 18 + dy;
        const z = cz + dz;
        const wrapA = Math.abs(dx - dy * 0.85);
        const wrapB = Math.abs(dx + dy * 0.85);
        const inStrap = (wrapA <= 2.3 || wrapB <= 2.3) && Math.hypot(dx / 6.2, dy / 5.4) <= 1.05;
        if (!inStrap) continue;
        const distZ = Math.abs(dz);
        if (distZ > 4.6) continue;
        if (distZ < 2.2 && Math.hypot(dx, dy) < 2.5) continue;

        const isEdge = wrapA > 1.7 && wrapB > 1.7;
        const isStitch = (Math.abs(dx) + Math.abs(dy)) % 3 === 0 && distZ >= 3.5;
        let col = LEATHER_MID;
        if (isEdge) col = LEATHER_DEEP;
        else if (isStitch) col = LEATHER_WARM;
        else if (dy < -1) col = LEATHER_DARK;
        setVox(x, y, z, col, MAT_CHITIN);
      }
    }
  }

  // 前后双面锻铜方扣与中心铆钉（metallic_forged）
  for (const faceZ of [cz + 5, cz - 5]) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        const onFrame = Math.abs(dx) === 3 || Math.abs(dy) === 3 || Math.abs(dx) === 2 && Math.abs(dy) === 2;
        const onPin = dx === 0 && Math.abs(dy) <= 2;
        if (!onFrame && !onPin) continue;
        const col = onPin
          ? BRONZE_BRIGHT
          : (dy > 1 ? BRONZE_BRIGHT : (dy < -1 ? BRONZE_DARK : BRONZE_MID));
        setVox(cx + dx, 18 + dy, faceZ, col, MAT_METAL);
      }
    }
  }

  // 下方横向皮带拉索 + 铜扣（连接双脚内侧 y = 4..7，增强整体结构稳定感）
  for (let x = cx - 14; x <= cx + 14; x++) {
    const sag = Math.round(Math.cos(((x - cx) / 14) * Math.PI * 0.5) * 1.6);
    const by = 6 - sag;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dy) === 1 && Math.abs(dz) === 2) continue;
        const isBuckle = Math.abs(x - cx) <= 2;
        let col = dy > 0 ? LEATHER_WARM : (dy < 0 ? LEATHER_DEEP : LEATHER_DARK);
        let mat = MAT_CHITIN;
        if (isBuckle) {
          col = (x === cx && dy === 0) ? BRONZE_BRIGHT : (dy < 0 ? BRONZE_SHADE : BRONZE_MID);
          mat = MAT_METAL;
        }
        setVox(x, by + dy, cz + dz, col, mat);
      }
    }
  }

  // 两侧膝下皮带铜扣环（紧箍前肢与镰刃过渡处）
  for (const side of [-1, 1]) {
    const zOff = side < 0 ? 1.5 : -1.5;
    const rxC = Math.round(cx - side * 12);
    const ryC = 29;
    const rzC = Math.round(cz + zOff * 0.45);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
          const d = Math.hypot(dx, dz);
          if (d < 2.2 || d > 4.2) continue;
          const isBuckle = Math.abs(dy) <= 1 && Math.abs(dx) <= 1 && dz * side > 2;
          const col = isBuckle
            ? BRONZE_BRIGHT
            : (dy === 0 ? LEATHER_MID : LEATHER_DARK);
          setVox(rxC + dx, ryC + dy, rzC + dz, col, isBuckle ? MAT_METAL : MAT_CHITIN);
        }
      }
    }
  }

  // 3. 雕刻成对修长弯月骨镰刃（翠青刃脊 + 青碧荧光脉纹 + 雾白刃腹 + 银白锐刃 + 内侧细密倒刺）
  const sculptCrescentScythe = (side) => {
    // side = -1: 从左膝(23, 34, 22)向左外弯拱再高弧内收至右侧尖端(43, 66, 22)
    // side = +1: 从右膝(53, 34, 26)向右外弯拱再高弧内收至左侧尖端(33, 64, 26)
    // 两侧在 Z 轴错开 4 体素，使顶部弯月双镰交错重叠而不互穿
    const zBase = side < 0 ? cz - 2 : cz + 2;
    const yPeakBoost = side < 0 ? 2 : 0;

    // 刃脊曲线控制点：[x, y, z, bladeWidth, spineHalfThick]
    const spinePts = [
      [cx + side * 15, 34, zBase, 6.2, 2.5],
      [cx + side * 26, 44, zBase, 7.6, 2.3],
      [cx + side * 27, 57 + yPeakBoost * 0.5, zBase, 7.2, 2.0],
      [cx + side * 14, 68 + yPeakBoost, zBase, 5.6, 1.6],
      [cx - side * 1, 70 + yPeakBoost, zBase, 3.4, 1.2],
      [cx - side * 9, 65 + yPeakBoost, zBase, 1.5, 0.85],
    ];

    const steps = 150;
    let prevSpine = null;
    let prevEdge = null;
    const barbAnchors = [];

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const [sx, sy, sz, width, thick] = evalCurve(spinePts, t);
      const tNext = Math.min(1, t + 0.01);
      const [nx, ny] = evalCurve(spinePts, tNext);
      const tx = nx - sx;
      const ty = ny - sy;
      const tLen = Math.hypot(tx, ty) || 1;
      // 指向弯月凹侧（内刃方向）的单位法向量
      // 对 side = -1（逆时针向上向右弯），内侧法向量为 (+ty, -tx)
      // 对 side = +1（顺时针向上向左弯），内侧法向量为 (-ty, +tx)
      const inX = (side < 0 ? ty : -ty) / tLen;
      const inY = (side < 0 ? -tx : tx) / tLen;

      const isx = Math.round(sx);
      const isy = Math.round(sy);
      const isz = Math.round(sz);
      if (prevSpine) {
        bridgeOrtho(prevSpine[0], prevSpine[1], prevSpine[2], isx, isy, isz, JADE_MID, MAT_CHITIN);
      }
      prevSpine = [isx, isy, isz];

      // 沿刃宽 w = 0 (外背刃脊) -> width (内凹锐刃) 逐层铺设横截面
      const wSteps = Math.max(4, Math.ceil(width * 2.2));
      let edgePt = [isx, isy, isz];

      for (let iw = 0; iw <= wSteps; iw++) {
        const fw = iw / wSteps; // 0 = 刃脊，1 = 锐刃尖边
        const px = sx + inX * (fw * width);
        const py = sy + inY * (fw * width);
        // 刃面厚度：刃脊饱满，向内刃收薄成 1 体素锋利银刃
        const localThick = Math.max(0.45, thick * Math.pow(1 - fw, 0.72));
        const dzMax = Math.ceil(localThick);

        const ix = Math.round(px);
        const iy = Math.round(py);
        if (iw === wSteps) edgePt = [ix, iy, isz];

        for (let dz = -dzMax; dz <= dzMax; dz++) {
          if (Math.abs(dz) > localThick + 0.15) continue;
          const iz = isz + dz;
          if (!inBounds(ix, iy, iz)) continue;

          let col = MIST_PALE;
          let mat = MAT_CHITIN;

          if (fw >= 0.84) {
            // 银白锐刃边缘（metallic_forged）
            col = (fw >= 0.93 || t > 0.78) ? EDGE_GLEAM : EDGE_SILVER;
            mat = MAT_METAL;
          } else if (fw >= 0.68) {
            col = MIST_WHITE;
          } else if (fw >= 0.44) {
            col = (Math.abs(dz) >= dzMax && dz !== 0) ? MIST_PALE : CELADON_SOFT;
          } else if (fw >= 0.22) {
            // 刃脊下侧嵌青碧荧光脉纹（emissive_rune）
            const inVein = fw >= 0.24 && fw <= 0.36 && Math.abs(dz) >= Math.max(1, dzMax - 1) && t > 0.06 && t < 0.86;
            if (inVein) {
              col = (s % 7 === 0) ? RUNE_CORE : (s % 2 === 0 ? RUNE_GLOW : RUNE_MIST);
              mat = MAT_RUNE;
            } else {
              col = JADE_BRIGHT;
            }
          } else {
            // 外背翠青厚甲脊
            col = (fw < 0.09) ? JADE_DEEP : JADE_MID;
          }

          setVox(ix, iy, iz, col, mat);
        }
      }

      if (prevEdge) {
        bridgeOrtho(prevEdge[0], prevEdge[1], prevEdge[2], edgePt[0], edgePt[1], edgePt[2], EDGE_SILVER, MAT_METAL);
      }
      prevEdge = edgePt;

      // 记录内侧细密倒刺锚点（9 枚渐细倒刺）
      if (s >= 18 && s <= 122 && (s - 18) % 13 === 0) {
        barbAnchors.push({
          x: edgePt[0],
          y: edgePt[1],
          z: edgePt[2],
          inX,
          inY,
          tx: tx / tLen,
          ty: ty / tLen,
          len: Math.max(2.6, 5.2 * (1 - t * 0.55)),
        });
      }
    }

    // 雕刻内侧细密弯曲倒刺（略微向刃根回勾，配银白锐尖）
    for (const b of barbAnchors) {
      const dirX = b.inX * 0.78 - b.tx * 0.62;
      const dirY = b.inY * 0.78 - b.ty * 0.62;
      const dLen = Math.hypot(dirX, dirY) || 1;
      const ux = dirX / dLen;
      const uy = dirY / dLen;
      const bSteps = Math.ceil(b.len * 3);
      let prevB = [b.x, b.y, b.z];
      for (let k = 1; k <= bSteps; k++) {
        const f = k / bSteps;
        const bx = Math.round(b.x + ux * b.len * f);
        const by = Math.round(b.y + uy * b.len * f);
        const bz = b.z;
        const isTip = f > 0.58;
        const col = isTip ? EDGE_GLEAM : (f > 0.25 ? EDGE_SILVER : MIST_WHITE);
        const mat = isTip || f > 0.35 ? MAT_METAL : MAT_CHITIN;
        bridgeOrtho(prevB[0], prevB[1], prevB[2], bx, by, bz, col, mat);
        prevB = [bx, by, bz];
        // 倒刺根部加厚 1 层确保强壮
        if (f < 0.4) {
          setVox(bx, by, bz + 1, MIST_PALE, MAT_CHITIN);
          setVox(bx, by, bz - 1, MIST_PALE, MAT_CHITIN);
        }
      }
    }

    // 刃背外侧 4 枚甲壳小锯棘（打破外弧单调感）
    for (const tSpur of [0.16, 0.32, 0.48, 0.64]) {
      const [sx, sy, sz] = evalCurve(spinePts, tSpur);
      const [nx, ny] = evalCurve(spinePts, tSpur + 0.01);
      const tx = nx - sx;
      const ty = ny - sy;
      const tLen = Math.hypot(tx, ty) || 1;
      const outX = (side < 0 ? -ty : ty) / tLen;
      const outY = (side < 0 ? tx : -tx) / tLen;
      let prevS = [Math.round(sx), Math.round(sy), Math.round(sz)];
      for (let k = 1; k <= 4; k++) {
        const px = Math.round(sx + (outX * 0.75 + (tx / tLen) * 0.5) * k);
        const py = Math.round(sy + (outY * 0.75 + (ty / tLen) * 0.5) * k);
        const pz = Math.round(sz);
        const col = k >= 3 ? EDGE_STEEL : JADE_DEEP;
        const mat = k >= 3 ? MAT_METAL : MAT_CHITIN;
        bridgeOrtho(prevS[0], prevS[1], prevS[2], px, py, pz, col, mat);
        prevS = [px, py, pz];
      }
    }
  };

  sculptCrescentScythe(-1);
  sculptCrescentScythe(1);

  // 4. 用 g.clear() 在铜扣框内侧雕出细微镂空凹槽（保留内里皮带背板，不影响单连通性）
  for (const faceZ of [cz + 5, cz - 5]) {
    g.clear(cx - 1, 19, faceZ);
    g.clear(cx + 1, 19, faceZ);
    g.clear(cx - 1, 17, faceZ);
    g.clear(cx + 1, 17, faceZ);
  }

  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g);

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
