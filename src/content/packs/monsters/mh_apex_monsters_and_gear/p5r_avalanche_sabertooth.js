import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_part_avalanche_sabertooth';

// 雪崩剑齿虎冰霜长犬牙素材 — 霸主魔物顶级素材（VS = 1/80 m/voxel，宽约 0.74 m，高约 0.90 m）
const DIM_X = 68;
const DIM_Y = 72;
const DIM_Z = 56;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'apex_material',
      'trophy_material',
      'avalanche_sabertooth',
      'saber_fang',
      'frost_crystal',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7375, 0.9, 0.45]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.7375, 0.9, 0.45]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'apex_trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_sabertooth_fangs',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.36, 0.38]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 34;
  const cz = 26;

  // 立即求值的 20 色材质色板（象牙乳白犬牙 / 霜蓝锯齿刃缘 / 霜冻雪白颌骨 / 寒霜荧光冰晶 / 银钢箍环托架）
  const IVORY_BRIGHT = paint('ashlar', 0xfaf6eb)(0, 0, 0);
  const IVORY_CREAM = paint('ashlar', 0xede5d3)(0, 0, 0);
  const IVORY_WARM = paint('ashlar', 0xd6cab3)(0, 0, 0);
  const IVORY_SHADE = paint('ashlar', 0xb3a58d)(0, 0, 0);

  const JAW_SNOW = paint('ashlar', 0xf0f4f8)(0, 0, 0);
  const JAW_PALE = paint('ashlar', 0xd4dde6)(0, 0, 0);
  const JAW_SHADE = paint('ashlar', 0x9aa9b8)(0, 0, 0);
  const JAW_DEEP = paint('ashlar', 0x677787)(0, 0, 0);

  const FROST_WHITE = paint('ashlar', 0xe0f5ff)(0, 0, 0);
  const FROST_PALE = paint('ashlar', 0xa8dcf5)(0, 0, 0);
  const FROST_LIGHT = paint('ashlar', 0x6cbde6)(0, 0, 0);
  const FROST_MID = paint('ashlar', 0x3b8ec4)(0, 0, 0);
  const FROST_DEEP = paint('ashlar', 0x1e5c8a)(0, 0, 0);

  const ICE_CORE = 0xe8fdff;
  const ICE_GLOW = 0x7ae6ff;
  const ICE_DEEP = 0x25a8db;

  const STEEL_BRIGHT = paint('metal', 0xe6eef5)(0, 0, 0);
  const STEEL_SILVER = paint('metal', 0xb4c2cf)(0, 0, 0);
  const STEEL_MID = paint('metal', 0x7b8b99)(0, 0, 0);
  const STEEL_DARK = paint('metal', 0x495561)(0, 0, 0);

  const MAT_BONE = 'matte_voxel';
  const MAT_STEEL = 'metallic_forged';
  const MAT_FROST = 'emissive_rune';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_BONE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // Catmull-Rom 采样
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

  // 6 邻接正交桥接，防止锯齿刃缘与冰晶棱刺尖端产生孤立体素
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

  // 1. 银钢箍环托架底座（稳固贴地 y = 0..10，双支脚拱桥 + 铆钉抱箍托起颌骨断片）
  // 贴地前后双滑轨钢足 + 中央拱形横梁
  for (const side of [-1, 1]) {
    const footX = cx + side * 16;
    for (let y = 0; y <= 5; y++) {
      const rx = 5.4 - y * 0.45;
      const rz = 11.5 - y * 0.8;
      for (let dx = -6; dx <= 6; dx++) {
        for (let dz = -12; dz <= 12; dz++) {
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.0) continue;
          const isRim = y === 4 || (y === 1 && d > 0.8);
          const col = y === 0
            ? STEEL_DARK
            : (isRim ? STEEL_BRIGHT : (d > 0.72 ? STEEL_SILVER : STEEL_MID));
          setVox(footX + dx, y, cz + dz, col, MAT_STEEL);
        }
      }
    }
    // 钢足前后铆钉
    for (const rz of [-9, 9]) {
      setVox(footX, 3, cz + rz, STEEL_BRIGHT, MAT_STEEL);
    }
  }

  // 连接双钢足的弧拱银钢横梁（y = 2..7，下方留出弧形镂空）
  for (let x = cx - 16; x <= cx + 16; x++) {
    const u = (x - cx) / 16;
    const archY = Math.round(2 + (1 - u * u) * 3);
    for (let y = archY; y <= archY + 3; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.abs(dz) === 4 && (y === archY || y === archY + 3)) continue;
        const isCenterMedallion = Math.abs(x - cx) <= 2 && Math.abs(dz) >= 3;
        const col = isCenterMedallion
          ? STEEL_BRIGHT
          : (y === archY + 3 ? STEEL_BRIGHT : (y === archY ? STEEL_DARK : STEEL_SILVER));
        setVox(x, y, cz + dz, col, MAT_STEEL);
      }
    }
  }

  // 2. 霜冻雪白颌骨断片（y = 5..21，弧形上颌骨拱 + 两侧犬齿牙槽隆起 + 4 枚门齿残根）
  for (let x = cx - 22; x <= cx + 22; x++) {
    const nx = (x - cx) / 22;
    // 上颌骨呈马蹄弧形向前微凸，两侧犬齿牙槽厚重膨大
    const archZ = cz + Math.round((1 - nx * nx) * 6.5 - 3);
    const socketBulge = Math.exp(-Math.pow((Math.abs(x - cx) - 14) / 4.5, 2));
    const boneTopY = Math.round(16 + socketBulge * 5.2 - nx * nx * 2.5);
    const boneBotY = Math.round(6 + (1 - socketBulge) * 1.5);
    const halfThickZ = 5.2 + socketBulge * 3.0;

    for (let y = boneBotY; y <= boneTopY; y++) {
      for (let dz = -Math.ceil(halfThickZ + 1); dz <= Math.ceil(halfThickZ + 1); dz++) {
        const z = archZ + dz;
        if (!inBounds(x, y, z)) continue;
        const ny = (y - (boneBotY + boneTopY) * 0.5) / ((boneTopY - boneBotY) * 0.5 + 0.5);
        const nz = dz / halfThickZ;
        // 颌骨后缘带自然断裂锯齿
        const fracNoise = Math.sin(x * 0.55 + y * 0.7) * 0.14;
        const d = Math.hypot(ny * 0.92, nz) + (nz < -0.3 ? fracNoise : 0);
        if (d > 1.02) continue;

        let col = JAW_PALE;
        let mat = MAT_BONE;
        if (y >= boneTopY - 2 && nz > -0.2) {
          col = JAW_SNOW;
        } else if (y <= boneBotY + 2 || nz < -0.55) {
          col = JAW_DEEP;
        } else if (d > 0.75 && ny < 0) {
          col = JAW_SHADE;
        }

        // 颌骨断裂缝隙中渗出的寒霜微光脉纹
        const crack = Math.abs(Math.sin(x * 0.38 - y * 0.52 + z * 0.25));
        if (crack > 0.965 && d > 0.78 && y >= 9 && y <= 17) {
          col = y > 13 ? ICE_GLOW : ICE_DEEP;
          mat = MAT_FROST;
        }
        setVox(x, y, z, col, mat);
      }
    }
  }

  // 颌骨前缘中央 4 枚短小冰霜门齿（正交桥接确保单连通）
  for (const ixOff of [-5, -2, 2, 5]) {
    const ix = cx + ixOff;
    const iz = cz + 6 - Math.round(Math.abs(ixOff) * 0.2);
    let prevInc = [ix, 15, iz];
    for (let dy = 0; dy <= 5; dy++) {
      const col = dy >= 4 ? FROST_PALE : (dy >= 2 ? IVORY_CREAM : IVORY_WARM);
      const nz = iz + (dy >= 3 ? 1 : 0);
      bridgeOrtho(prevInc[0], prevInc[1], prevInc[2], ix, 16 + dy, nz, col, MAT_BONE);
      prevInc = [ix, 16 + dy, nz];
      if (dy <= 2) {
        setVox(ix, 16 + dy, iz - 1, IVORY_SHADE, MAT_BONE);
      }
    }
  }

  // 3. 银钢卡箍抱环（从底座左右钢足向上抱紧双犬齿牙根与颌骨槽，metallic_forged）
  for (const side of [-1, 1]) {
    const sx = cx + side * 14;
    const sz = cz + 1;
    // 左右竖向银钢卡箍抱臂（y = 4..21）
    for (let y = 4; y <= 21; y++) {
      const rBand = 6.2 + (y < 10 ? (10 - y) * 0.25 : 0);
      for (let dx = -7; dx <= 7; dx++) {
        for (let dz = -8; dz <= 8; dz++) {
          const d = Math.hypot(dx / rBand, dz / (rBand * 1.05));
          // 在牙根上下形成两道厚重水平银钢箍环 + 左右竖向立柱
          const inUpperRing = y >= 17 && y <= 20 && d >= 0.72 && d <= 1.08;
          const inLowerRing = y >= 7 && y <= 10 && d >= 0.76 && d <= 1.08;
          const inStrut = Math.abs(dz) <= 2 && Math.abs(dx - side * 5) <= 1.6 && y >= 4 && y <= 20;
          if (!inUpperRing && !inLowerRing && !inStrut) continue;
          const isRivet = (y === 19 || y === 8) && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d > 0.92;
          const col = isRivet
            ? STEEL_BRIGHT
            : (y === 20 || y === 10 ? STEEL_BRIGHT : (dz < -2 ? STEEL_DARK : STEEL_SILVER));
          setVox(sx + dx, y, sz + dz, col, MAT_STEEL);
        }
      }
    }
  }

  // 4. 双支霸主级弯曲修长剑齿虎上犬牙（扁平剑刃截面 + 象牙乳白过渡至霜蓝锯齿刃缘 + 寒霜微光）
  const sculptSaberFang = (side) => {
    // 两侧微不对称：左侧略高 2 体素，微向外展、向前上方优雅弯弧
    const hBoost = side < 0 ? 2 : 0;
    const rootX = cx + side * 14;
    const rootZ = cz + 1;

    // 剑齿中轴曲线：[x, y, z, halfThickX, halfChordZ]
    // 扁平剑齿：X 轴较薄（halfThickX），Z 轴宽阔成刀片状（halfChordZ）
    const fangPts = [
      [rootX, 16, rootZ, 3.8, 5.4],
      [rootX + side * 3.5, 29, rootZ + 4, 3.3, 5.0],
      [rootX + side * 6.5, 43, rootZ + 9, 2.7, 4.4],
      [rootX + side * 8.2, 56 + hBoost * 0.6, rootZ + 14, 2.0, 3.4],
      [rootX + side * 8.8, 65 + hBoost, rootZ + 18, 1.3, 2.2],
      [rootX + side * 8.2, 69 + hBoost, rootZ + 22, 0.75, 1.05],
    ];

    const steps = 150;
    let prevCore = null;
    const serrationAnchors = [];
    const crystalAnchors = [];

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const [px, py, pz, rx, rz] = evalCurve(fangPts, t);
      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      if (prevCore) {
        bridgeOrtho(prevCore[0], prevCore[1], prevCore[2], ix, iy, iz, IVORY_CREAM, MAT_BONE);
      }
      prevCore = [ix, iy, iz];

      const rXMax = Math.ceil(rx + 0.6);
      const rZMax = Math.ceil(rz + 0.6);

      for (let dx = -rXMax; dx <= rXMax; dx++) {
        for (let dz = -rZMax; dz <= rZMax; dz++) {
          // 剑齿横截面：前缘(+dz)饱满圆润，后缘(-dz)收锐成薄刀刃
          const nx = dx / Math.max(0.65, rx);
          const nz = dz / Math.max(0.75, rz);
          const bladeNarrow = nz < 0 ? 1 + nz * 0.48 : 1;
          const d = Math.hypot(nx / Math.max(0.35, bladeNarrow), nz);
          if (d > 1.0) continue;

          const x = ix + dx;
          const y = iy;
          const z = iz + dz;
          if (!inBounds(x, y, z)) continue;

          // 色彩分层：前腹象牙乳白 -> 侧翼浅霜蓝 -> 后缘深霜蓝锯齿刃，夹带寒霜荧光冰纹
          const frostMix = t * 0.55 + Math.max(0, -nz) * 0.65;
          const enamelFlute = Math.sin(dx * 1.4 + t * 8) * 0.12;
          let col = IVORY_CREAM;
          let mat = MAT_BONE;

          if (frostMix > 0.88) {
            col = t > 0.78 ? FROST_WHITE : FROST_DEEP;
          } else if (frostMix > 0.72) {
            col = FROST_MID;
          } else if (frostMix > 0.56) {
            col = FROST_LIGHT;
          } else if (frostMix > 0.42) {
            col = FROST_PALE;
          } else if (nz > 0.45 && Math.abs(nx) < 0.55) {
            col = IVORY_BRIGHT;
          } else if (enamelFlute > 0.05) {
            col = IVORY_CREAM;
          } else if (Math.abs(nx) > 0.68) {
            col = IVORY_SHADE;
          } else {
            col = IVORY_WARM;
          }

          // 牙侧寒霜裂纹微光（沿象牙与霜蓝交界带蜿蜒）
          const glowBand = Math.abs(frostMix - 0.52 + Math.sin(t * 16 + side) * 0.06);
          if (glowBand < 0.055 && d > 0.75 && t > 0.14 && t < 0.88) {
            col = t > 0.55 ? ICE_CORE : ICE_GLOW;
            mat = MAT_FROST;
          }

          setVox(x, y, z, col, mat);
        }
      }

      // 记录后刃锯齿（11 枚细密霜蓝锯齿，沿凹后缘 -z 方向突出）
      if (s >= 22 && s <= 128 && (s - 22) % 10 === 0) {
        serrationAnchors.push({
          x: ix,
          y: iy,
          z: Math.round(pz - rz),
          t,
        });
      }

      // 记录牙侧凝结冰晶棱刺锚点（每支犬牙外侧 3 簇立体冰棱）
      if (s === 28 || s === 64 || s === 96) {
        crystalAnchors.push({
          x: Math.round(px + side * rx * 0.8),
          y: iy,
          z: iz,
          len: s === 28 ? 9.5 : (s === 64 ? 7.8 : 5.8),
          tiltY: s === 28 ? 0.68 : (s === 64 ? 0.82 : 0.92),
        });
      }
    }

    // 雕刻霜蓝锯齿刃缘（每枚向后下方斜突 2-3 体素并正交桥接）
    for (const st of serrationAnchors) {
      const len = st.t > 0.7 ? 2 : 3;
      let prev = [st.x, st.y, st.z];
      for (let k = 1; k <= len; k++) {
        const tz = st.z - k;
        const ty = st.y - Math.round(k * 0.5);
        const col = k === len ? FROST_WHITE : (k === 1 ? FROST_MID : FROST_LIGHT);
        bridgeOrtho(prev[0], prev[1], prev[2], st.x, ty, tz, col, MAT_BONE);
        prev = [st.x, ty, tz];
      }
    }

    // 雕刻牙侧凝结冰晶棱刺（六棱/菱形剖面，外霜白/霜蓝 + 内芯 emissive_rune 寒霜微光）
    for (const cr of crystalAnchors) {
      const dirX = side * 0.78;
      const dirY = cr.tiltY;
      const dirZ = 0.25;
      const dLen = Math.hypot(dirX, dirY, dirZ);
      const ux = dirX / dLen;
      const uy = dirY / dLen;
      const uz = dirZ / dLen;

      const cSteps = Math.ceil(cr.len * 3.2);
      let prevC = [cr.x, cr.y, cr.z];
      for (let k = 0; k <= cSteps; k++) {
        const f = k / cSteps;
        const px = cr.x + ux * cr.len * f;
        const py = cr.y + uy * cr.len * f;
        const pz = cr.z + uz * cr.len * f;
        const rad = Math.max(0.55, 2.35 * (1 - f * 0.78));
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        bridgeOrtho(prevC[0], prevC[1], prevC[2], ix, iy, iz, ICE_GLOW, MAT_FROST);
        prevC = [ix, iy, iz];

        const rr = Math.ceil(rad);
        for (let dx = -rr; dx <= rr; dx++) {
          for (let dy = -rr; dy <= rr; dy++) {
            for (let dz = -rr; dz <= rr; dz++) {
              // 菱形冰晶棱面距离
              const d = (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) / (rad * 1.38);
              if (d > 1.0) continue;
              const isCore = d < 0.45 || f > 0.75;
              let col = FROST_LIGHT;
              let mat = MAT_BONE;
              if (isCore) {
                col = f > 0.65 ? ICE_CORE : ICE_GLOW;
                mat = MAT_FROST;
              } else if (dy > 0) {
                col = FROST_WHITE;
              } else if (dz < 0) {
                col = FROST_DEEP;
              } else {
                col = FROST_PALE;
              }
              setVox(ix + dx, iy + dy, iz + dz, col, mat);
            }
          }
        }
      }
    }
  };

  sculptSaberFang(-1);
  sculptSaberFang(1);

  // 5. 颌骨中央凝结的寒霜晶簇（呼应两侧犬牙冰棱，强化霸主级冰霜主题）
  for (const [ox, oy, oz, len] of [
    [0, 17, cz + 2, 7.2],
    [-4, 16, cz + 1, 5.4],
    [4, 16, cz + 1, 5.2],
  ]) {
    let prev = [cx + ox, oy, oz];
    for (let k = 1; k <= Math.ceil(len * 2.5); k++) {
      const f = k / Math.ceil(len * 2.5);
      const px = Math.round(cx + ox + ox * 0.25 * f);
      const py = Math.round(oy + len * f);
      const pz = Math.round(oz + 1.5 * f);
      const rad = Math.max(0.55, 1.9 * (1 - f * 0.75));
      bridgeOrtho(prev[0], prev[1], prev[2], px, py, pz, ICE_GLOW, MAT_FROST);
      prev = [px, py, pz];
      const rr = Math.ceil(rad);
      for (let dx = -rr; dx <= rr; dx++) {
        for (let dz = -rr; dz <= rr; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > rad * 1.2) continue;
          const isInner = dx === 0 && dz === 0;
          setVox(
            px + dx,
            py,
            pz + dz,
            isInner ? ICE_CORE : (dz > 0 ? FROST_WHITE : FROST_MID),
            isInner ? MAT_FROST : MAT_BONE
          );
        }
      }
    }
  }

  // 6. 用 g.clear() 雕出颌骨后缘鼻腔凹窝（保留厚实前壁，确保单连通性）
  for (let dx = -3; dx <= 3; dx++) {
    for (let y = 10; y <= 13; y++) {
      if (Math.abs(dx) + Math.abs(y - 11.5) <= 3.2) {
        g.clear(cx + dx, y, cz - 2);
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
