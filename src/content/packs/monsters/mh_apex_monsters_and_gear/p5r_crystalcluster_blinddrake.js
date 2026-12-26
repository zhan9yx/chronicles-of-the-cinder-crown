import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_part_crystalcluster_blinddrake';

// 晶簇盲龙多棱共生晶冠素材 — 霸主魔物顶级素材（VS = 1/80 m/voxel，宽约 0.78 m，高约 0.80 m）
const DIM_X = 72;
const DIM_Y = 72;
const DIM_Z = 64;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'apex_material',
      'trophy_material',
      'crystalcluster_blinddrake',
      'crystal_crown',
      'resonant_amethyst',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.775, 0.8, 0.5625]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.775, 0.8, 0.5625]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'apex_trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_blinddrake_crown',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.36, 0.42]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 36;
  const cz = 32;

  // 立即求值的 20 色材质色板（盲龙覆额骨甲 / 紫晶六棱晶刺 / 月白共振晶刺 / 粉紫共振光纹 / 锻银托架）
  const SCALE_PALE = paint('ashlar', 0xd5d2de)(0, 0, 0);
  const SCALE_MIST = paint('ashlar', 0xa8a4b8)(0, 0, 0);
  const SCALE_SLATE = paint('ashlar', 0x79748c)(0, 0, 0);
  const SCALE_INDIGO = paint('ashlar', 0x554e6b)(0, 0, 0);
  const SCALE_DARK = paint('ashlar', 0x39344a)(0, 0, 0);
  const SCALE_DEEP = paint('ashlar', 0x242030)(0, 0, 0);

  const AMETHYST_LIGHT = paint('ashlar', 0xc98cf0)(0, 0, 0);
  const AMETHYST_MID = paint('ashlar', 0x9952cc)(0, 0, 0);
  const AMETHYST_RICH = paint('ashlar', 0x6f2da8)(0, 0, 0);
  const AMETHYST_DEEP = paint('ashlar', 0x451a70)(0, 0, 0);

  const MOON_BRIGHT = paint('ashlar', 0xf6f3fc)(0, 0, 0);
  const MOON_WHITE = paint('ashlar', 0xe2daf2)(0, 0, 0);
  const MOON_LAVENDER = paint('ashlar', 0xc2b3de)(0, 0, 0);

  const GLOW_CORE = 0xffe6fa;
  const GLOW_PINK = 0xf279e6;
  const GLOW_VIOLET = 0xb83be8;

  const SILVER_BRIGHT = paint('metal', 0xedf2f7)(0, 0, 0);
  const SILVER_LIGHT = paint('metal', 0xc1ccd6)(0, 0, 0);
  const SILVER_MID = paint('metal', 0x8694a3)(0, 0, 0);
  const SILVER_DARK = paint('metal', 0x525d69)(0, 0, 0);

  const MAT_STONE = 'basalt_stone';
  const MAT_SILVER = 'metallic_forged';
  const MAT_RUNE = 'emissive_rune';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_STONE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // 6 邻接正交桥接，防止六棱晶刺尖端出现孤立体素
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

  // 1. 银扣托架底座（稳固贴地 y = 0..16，三向支足 + 中央托环 + 左右翼抱扣，metallic_forged）
  // 贴地三叉银基环与三向稳定锚足
  for (let y = 0; y <= 4; y++) {
    const rad = 13.5 - y * 0.8;
    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -14; dz <= 18; dz++) {
        const dRing = Math.hypot(dx / rad, dz / (rad * 1.08));
        const frontLeg = Math.abs(dx) <= 4 - y * 0.3 && dz >= 4 && dz <= 17 - y * 0.6;
        const sideLegs = dz <= 2 && dz >= -10 && Math.abs(Math.abs(dx) - (10 - dz * 0.45)) <= 3.6 - y * 0.35 && Math.abs(dx) <= 15;
        if (dRing > 1.0 && !frontLeg && !sideLegs) continue;
        // 中央内部保留银托底盘
        const isBevel = y === 4 || (y === 2 && (dRing > 0.88 || frontLeg || sideLegs));
        const col = y === 0
          ? SILVER_DARK
          : (isBevel ? SILVER_BRIGHT : (dRing > 0.72 ? SILVER_LIGHT : SILVER_MID));
        setVox(cx + dx, y, cz + dz, col, MAT_SILVER);
      }
    }
  }
  // 银足铆钉
  for (const [rx, rz] of [[0, 15], [-13, -7], [13, -7]]) {
    setVox(cx + rx, 4, cz + rz, SILVER_BRIGHT, MAT_SILVER);
  }

  // 中央托柱与后方承托支柱（y = 3..14）
  for (let y = 3; y <= 14; y++) {
    const r = 4.2 - Math.abs(y - 8) * 0.16;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const col = Math.abs(dx) <= 1 && dz > 0 ? SILVER_BRIGHT : (dz < -1 ? SILVER_DARK : SILVER_MID);
        setVox(cx + dx, y, cz + dz, col, MAT_SILVER);
      }
    }
  }

  // 前吻银托臂（从前锚足斜升托住盲龙吻部下缘）
  let prevFrontArm = [cx, 3, cz + 14];
  for (let k = 1; k <= 12; k++) {
    const f = k / 12;
    const py = Math.round(3 + f * 9);
    const pz = Math.round(cz + 14 + f * 4);
    bridgeOrtho(prevFrontArm[0], prevFrontArm[1], prevFrontArm[2], cx, py, pz, SILVER_LIGHT, MAT_SILVER);
    prevFrontArm = [cx, py, pz];
    for (let dx = -2; dx <= 2; dx++) {
      setVox(cx + dx, py, pz, Math.abs(dx) === 2 ? SILVER_DARK : SILVER_LIGHT, MAT_SILVER);
      setVox(cx + dx, py, pz - 1, SILVER_MID, MAT_SILVER);
    }
  }

  // 2. 霸主级无眼龙首覆额骨甲片（楔形流线覆额盾甲，无眼眶封闭式盲龙眉甲 + 分层颊甲 + 粉紫共振光纹）
  for (let z = cz - 12; z <= cz + 23; z++) {
    const fz = (z - (cz - 12)) / 35; // 0 = 后冠缘，1 = 前吻尖
    // 宽度轮廓：后颅宽阔，中段颊甲微展，前吻楔形收尖
    const halfW = fz < 0.35
      ? 14.5 + Math.sin((fz / 0.35) * Math.PI * 0.5) * 3.8
      : Math.max(2.6, 18.3 * Math.pow(1 - (fz - 0.35) / 0.65, 0.78));

    // 高度轮廓：后颅高耸隆起，向前吻平滑俯冲
    const crownTopY = 27.5 - fz * 11.5 + Math.sin(fz * Math.PI) * 3.2;
    const crownBotY = 10.5 + fz * 1.5;

    for (let dx = -Math.ceil(halfW + 1); dx <= Math.ceil(halfW + 1); dx++) {
      const x = cx + dx;
      const ax = Math.abs(dx);
      const nx = ax / Math.max(1, halfW);
      if (nx > 1.02) continue;

      // 覆额骨甲拱形剖面：中央高鼻脊、无眼光滑斜眉甲、两侧下垂颊甲护片
      const centralKeel = Math.exp(-Math.pow(nx / 0.24, 2)) * 2.6;
      const browArch = Math.cos(nx * Math.PI * 0.5) * 4.5;
      const plateLayerStep = (nx > 0.48 && nx < 0.78) ? -0.9 : 0; // 分层骨甲阶梯
      const topY = Math.round(crownTopY + centralKeel + browArch - 4.0 + plateLayerStep);
      const botY = Math.round(crownBotY + (1 - nx) * 2.5 - (nx > 0.72 ? 2.5 : 0));

      for (let y = botY; y <= topY; y++) {
        if (!inBounds(x, y, z)) continue;

        const isTopSurface = y >= topY - 1;
        const isEdge = nx > 0.84;

        // 骨甲缝隙共振粉紫光纹（3 道对称人字形裂隙光纹，穿行于无眼眉甲与额冠之间）
        const chevronA = Math.abs((z - (cz + 2)) * 0.55 + ax * 0.72 - 10.5);
        const chevronB = Math.abs((z - (cz - 5)) * 0.52 + ax * 0.68 - 9.0);
        const dorsalSeam = ax <= 1 && z >= cz - 8 && z <= cz + 14 && y >= topY - 1;
        const isResonantFissure = isTopSurface && (
          chevronA < 0.72
          || chevronB < 0.68
          || (dorsalSeam && (z % 2 === 0))
        ) && nx < 0.86;

        let col = SCALE_SLATE;
        let mat = MAT_STONE;

        if (isResonantFissure) {
          col = (ax <= 3 || chevronA < 0.35) ? GLOW_CORE : (y > 20 ? GLOW_PINK : GLOW_VIOLET);
          mat = MAT_RUNE;
        } else if (ax <= 2 && isTopSurface) {
          // 中央鼻脊高亮骨棱
          col = SCALE_PALE;
        } else if (nx > 0.46 && nx <= 0.54 && isTopSurface) {
          // 分层甲片接缝暗影线
          col = SCALE_DEEP;
        } else if (isTopSurface) {
          col = nx < 0.45 ? SCALE_MIST : (nx < 0.78 ? SCALE_SLATE : SCALE_INDIGO);
        } else if (isEdge) {
          col = y > botY + 2 ? SCALE_INDIGO : SCALE_DARK;
        } else {
          col = y <= botY + 1 ? SCALE_DEEP : SCALE_DARK;
        }

        setVox(x, y, z, col, mat);
      }
    }
  }

  // 左右银钢抱扣卡臂（从侧银足向上延伸并扣紧颊甲两侧，metallic_forged）
  for (const side of [-1, 1]) {
    let prevArm = [cx + side * 12, 3, cz - 5];
    const armPts = [
      [cx + side * 12, 3, cz - 5],
      [cx + side * 16, 9, cz - 2],
      [cx + side * 18, 15, cz + 1],
      [cx + side * 17, 19, cz + 3],
    ];
    for (let i = 1; i < armPts.length; i++) {
      const p0 = armPts[i - 1];
      const p1 = armPts[i];
      for (let k = 1; k <= 10; k++) {
        const f = k / 10;
        const px = Math.round(p0[0] + (p1[0] - p0[0]) * f);
        const py = Math.round(p0[1] + (p1[1] - p0[1]) * f);
        const pz = Math.round(p0[2] + (p1[2] - p0[2]) * f);
        bridgeOrtho(prevArm[0], prevArm[1], prevArm[2], px, py, pz, SILVER_LIGHT, MAT_SILVER);
        prevArm = [px, py, pz];
        for (let dz = -1; dz <= 1; dz++) {
          setVox(px, py, pz + dz, dz === 0 ? SILVER_BRIGHT : SILVER_MID, MAT_SILVER);
          setVox(px - side, py, pz + dz, SILVER_DARK, MAT_SILVER);
        }
      }
    }
  }

  // 3. 雕刻 7 根向后上方放射状生长的紫晶与月白六棱共振晶刺
  const sculptHexCrystalSpire = (cfg) => {
    const { ox, oy, oz, dx, dy, dz, len, baseR, isMoon } = cfg;
    const dLen = Math.hypot(dx, dy, dz) || 1;
    const ux = dx / dLen;
    const uy = dy / dLen;
    const uz = dz / dLen;

    // 构造与晶轴正交的局部基底 (vx, vy, vz) 和 (wx, wy, wz)
    const refX = Math.abs(ux) < 0.8 ? 1 : 0;
    const refY = Math.abs(ux) < 0.8 ? 0 : 1;
    const refZ = 0;
    // v = normalize(u x ref)
    let vx = uy * refZ - uz * refY;
    let vy = uz * refX - ux * refZ;
    let vz = ux * refY - uy * refX;
    const vLen = Math.hypot(vx, vy, vz) || 1;
    vx /= vLen; vy /= vLen; vz /= vLen;
    // w = u x v
    const wx = uy * vz - uz * vy;
    const wy = uz * vx - ux * vz;
    const wz = ux * vy - uy * vx;

    const steps = Math.ceil(len * 3.4);
    let prevCenter = [Math.round(ox), Math.round(oy), Math.round(oz)];

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx0 = ox + ux * len * t;
      const cy0 = oy + uy * len * t;
      const cz0 = oz + uz * len * t;
      const ix = Math.round(cx0);
      const iy = Math.round(cy0);
      const iz = Math.round(cz0);

      const coreCol = isMoon ? GLOW_CORE : GLOW_PINK;
      bridgeOrtho(prevCenter[0], prevCenter[1], prevCenter[2], ix, iy, iz, coreCol, MAT_RUNE);
      prevCenter = [ix, iy, iz];

      // 晶柱轮廓：前 74% 微收束呈六棱柱体，末 26% 陡峭收尖成多棱锥尖
      const rad = t < 0.74
        ? baseR * (1 - t * 0.24)
        : Math.max(0.55, baseR * 0.822 * Math.pow(1 - (t - 0.74) / 0.26, 0.88));

      const rr = Math.ceil(rad + 0.8);
      for (let rx = -rr; rx <= rr; rx++) {
        for (let ry = -rr; ry <= rr; ry++) {
          for (let rz = -rr; rz <= rr; rz++) {
            const x = ix + rx;
            const y = iy + ry;
            const z = iz + rz;
            if (!inBounds(x, y, z)) continue;

            // 投影到局部横截面 (a, b) 与轴向偏移 h
            const offX = x - cx0;
            const offY = y - cy0;
            const offZ = z - cz0;
            const h = offX * ux + offY * uy + offZ * uz;
            if (Math.abs(h) > 0.85) continue;

            const a = offX * vx + offY * vy + offZ * vz;
            const b = offX * wx + offY * wy + offZ * wz;
            // 六边形精确距离度量
            const hexDist = Math.max(
              Math.abs(a),
              Math.abs(a * 0.5 + b * 0.866025),
              Math.abs(a * 0.5 - b * 0.866025)
            );
            if (hexDist > rad) continue;

            const normD = hexDist / Math.max(0.5, rad);
            const facetAngle = Math.atan2(b, a);
            const facetIdx = Math.floor(((facetAngle + Math.PI) / (2 * Math.PI)) * 6) % 6;

            // 内芯粉紫共振荧光脉络 + 根部共振晶环 + 多棱切面明暗
            const isResonantCore = normD < 0.34 && t > 0.08 && t < 0.92;
            const isRidgeGlow = normD > 0.76 && Math.abs(Math.sin(facetAngle * 3)) < 0.16 && t > 0.15 && t < 0.78;
            const isBaseRing = t < 0.12 && normD > 0.72;

            let col;
            let mat = MAT_STONE;

            if (isResonantCore || isRidgeGlow) {
              col = (t > 0.65 || isMoon) ? GLOW_CORE : (facetIdx % 2 === 0 ? GLOW_PINK : GLOW_VIOLET);
              mat = MAT_RUNE;
            } else if (isBaseRing) {
              col = SCALE_INDIGO;
            } else if (isMoon) {
              // 月白共振晶刺
              if (facetIdx === 0 || facetIdx === 1 || t > 0.82) col = MOON_BRIGHT;
              else if (facetIdx === 2 || facetIdx === 5) col = MOON_WHITE;
              else col = MOON_LAVENDER;
            } else {
              // 紫晶六棱晶刺
              if (t > 0.82 || facetIdx === 0) col = AMETHYST_LIGHT;
              else if (facetIdx === 1 || facetIdx === 5) col = AMETHYST_MID;
              else if (facetIdx === 2 || facetIdx === 4) col = AMETHYST_RICH;
              else col = AMETHYST_DEEP;
            }

            setVox(x, y, z, col, mat);
          }
        }
      }
    }
  };

  // 7 根长短错落、交替紫晶与月白的六棱共振晶刺（放射状后上展开）
  const spires = [
    // 1. 中央主皇晶刺（最高，月白）
    { ox: cx, oy: 24, oz: cz - 1, dx: 0.0, dy: 0.89, dz: -0.46, len: 43, baseR: 4.3, isMoon: true },
    // 2. 内左紫晶主刺
    { ox: cx - 6, oy: 23, oz: cz - 2, dx: -0.34, dy: 0.82, dz: -0.46, len: 36, baseR: 3.7, isMoon: false },
    // 3. 内右月白次刺
    { ox: cx + 6, oy: 23, oz: cz - 2, dx: 0.36, dy: 0.80, dz: -0.48, len: 33, baseR: 3.5, isMoon: true },
    // 4. 中左月白晶刺
    { ox: cx - 11, oy: 21, oz: cz - 3, dx: -0.58, dy: 0.68, dz: -0.45, len: 29, baseR: 3.1, isMoon: true },
    // 5. 中右紫晶晶刺
    { ox: cx + 11, oy: 21, oz: cz - 3, dx: 0.60, dy: 0.65, dz: -0.46, len: 27, baseR: 3.0, isMoon: false },
    // 6. 外左颞侧紫晶副刺
    { ox: cx - 14, oy: 18, oz: cz - 2, dx: -0.78, dy: 0.44, dz: -0.44, len: 22, baseR: 2.5, isMoon: false },
    // 7. 外右颞侧月白副刺
    { ox: cx + 14, oy: 18, oz: cz - 2, dx: 0.79, dy: 0.42, dz: -0.44, len: 20, baseR: 2.4, isMoon: true },
  ];

  for (const sp of spires) {
    sculptHexCrystalSpire(sp);
  }

  // 4. 用 g.clear() 雕出吻部下颚内凹腔（保留厚实额顶与银钢托臂，不影响单连通性）
  for (let z = cz + 10; z <= cz + 15; z++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) + Math.abs(z - (cz + 12.5)) <= 3.6) {
        g.clear(cx + dx, 12, z);
        g.clear(cx + dx, 13, z);
      }
    }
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
