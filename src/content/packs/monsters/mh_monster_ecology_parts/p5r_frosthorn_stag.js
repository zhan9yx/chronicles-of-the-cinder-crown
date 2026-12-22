import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_frosthorn_stag';

// 霜角鹿分叉冰晶巨角素材 — 魔物生态高阶素材（VS = 1/80 m/voxel，总宽约 0.91 m，高约 0.81 m）
const DIM_X = 76;
const DIM_Y = 70;
const DIM_Z = 48;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'trophy_material',
      'frosthorn_stag',
      'antler',
      'ice_crystal',
      'high_rank_material',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.9125, 0.8125, 0.4625]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.9125, 0.8125, 0.4625]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_antler',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.35, 0.38]),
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

  // 立即求值的 20 色材质色板（象牙白鹿角 / 霜蓝冰角渐变 / 冰晶棱簇 / 锻银扣环 / 额骨冠座）
  const IVORY_BRIGHT = paint('ashlar', 0xf7f2e6)(0, 0, 0);
  const IVORY_MAIN = paint('ashlar', 0xe8dfd0)(0, 0, 0);
  const IVORY_WARM = paint('ashlar', 0xcfc3ad)(0, 0, 0);
  const BONE_SHADE = paint('ashlar', 0xa89b86)(0, 0, 0);
  const BONE_DEEP = paint('ashlar', 0x7d7262)(0, 0, 0);

  const FROST_PALE = paint('ashlar', 0xd2ecf7)(0, 0, 0);
  const FROST_LIGHT = paint('ashlar', 0x9ad3ed)(0, 0, 0);
  const FROST_MID = paint('ashlar', 0x5ca9d6)(0, 0, 0);
  const FROST_DEEP = paint('ashlar', 0x3474a1)(0, 0, 0);
  const FROST_DARK = paint('ashlar', 0x1f4c70)(0, 0, 0);

  const ICE_WHITE = 0xf0fbff;
  const ICE_GLOW = 0xa8ecff;
  const ICE_CYAN = 0x4cc9f0;
  const ICE_DEEP = 0x1b7ea6;

  const SILVER_BRIGHT = paint('metal', 0xedf3f8)(0, 0, 0);
  const SILVER_MAIN = paint('metal', 0xbcc8d6)(0, 0, 0);
  const SILVER_MID = paint('metal', 0x7f8e9e)(0, 0, 0);
  const SILVER_DARK = paint('metal', 0x4a5563)(0, 0, 0);

  const FUR_SLATE = paint('ashlar', 0x627182)(0, 0, 0);
  const FUR_DARK = paint('ashlar', 0x3e4957)(0, 0, 0);

  const setVox = (x, y, z, col, mat = 'bone_antler') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  // 平滑分段曲线插值 + 立体骨环棱纹 + 正交防断连桥接
  const sculptAntlerCurve = (pts, opts = {}) => {
    const {
      ridgeFreq = 26,
      ridgeAmp = 0.14,
      frostStart = 0.35,
      frostEnd = 0.82,
      crystalTip = true,
    } = opts;

    const totalSegs = pts.length - 1;
    const subSteps = 22;
    let prevCenter = null;

    for (let seg = 0; seg < totalSegs; seg++) {
      const p0 = pts[Math.max(0, seg - 1)];
      const p1 = pts[seg];
      const p2 = pts[seg + 1];
      const p3 = pts[Math.min(totalSegs, seg + 2)];

      for (let st = 0; st <= subSteps; st++) {
        const u = st / subSteps;
        const tGlobal = (seg + u) / totalSegs;
        const u2 = u * u;
        const u3 = u2 * u;

        // Catmull-Rom 样条平滑插值
        const interp = (idx) =>
          0.5 * (
            2 * p1[idx] +
            (-p0[idx] + p2[idx]) * u +
            (2 * p0[idx] - 5 * p1[idx] + 4 * p2[idx] - p3[idx]) * u2 +
            (-p0[idx] + 3 * p1[idx] - 3 * p2[idx] + p3[idx]) * u3
          );

        const px = interp(0);
        const py = interp(1);
        const pz = interp(2);
        const baseR = Math.max(0.55, p1[3] + (p2[3] - p1[3]) * u);
        // 立体骨环棱纹起伏
        const ringWave = tGlobal < 0.82 ? 1 + ridgeAmp * Math.sin(tGlobal * ridgeFreq) : 1;
        const r = Math.max(0.55, baseR * ringWave);
        const ir = Math.ceil(r + 0.3);

        const icx = Math.round(px);
        const icy = Math.round(py);
        const icz = Math.round(pz);

        // 若半径极细且中心发生对角跳变，先正交桥接防止单连通断裂
        if (prevCenter && r < 1.35) {
          const [ox, oy, oz] = prevCenter;
          if (Math.abs(icx - ox) + Math.abs(icy - oy) + Math.abs(icz - oz) > 1) {
            const bridgeCol = tGlobal > frostEnd ? ICE_CYAN : FROST_LIGHT;
            const bridgeMat = tGlobal > frostEnd ? 'emissive_rune' : 'translucent_crystal';
            setVox(icx, oy, oz, bridgeCol, bridgeMat);
            setVox(icx, icy, oz, bridgeCol, bridgeMat);
          }
        }
        prevCenter = [icx, icy, icz];

        for (let dx = -ir; dx <= ir; dx++) {
          for (let dy = -ir; dy <= ir; dy++) {
            for (let dz = -ir; dz <= ir; dz++) {
              const dist = Math.hypot(dx, dy, dz);
              if (dist > r + 0.12) continue;

              const vx = icx + dx;
              const vy = icy + dy;
              const vz = icz + dz;
              if (vy < 0) continue;

              // 象牙白 -> 霜蓝 -> 冰晶渐变配色
              const isRidgeCrest = ringWave > 1.06 && dist >= r - 0.85;
              const isLit = dy + dz * 0.6 > 0;
              let col;
              let mat = 'bone_antler';

              if (crystalTip && tGlobal >= 0.86) {
                col = tGlobal >= 0.94 ? ICE_WHITE : isLit ? ICE_GLOW : ICE_CYAN;
                mat = tGlobal >= 0.90 || (dx === 0 && dz === 0) ? 'emissive_rune' : 'translucent_crystal';
              } else if (tGlobal >= frostEnd) {
                col = isLit ? FROST_PALE : FROST_MID;
              } else if (tGlobal >= frostStart) {
                const frac = (tGlobal - frostStart) / (frostEnd - frostStart);
                if (isRidgeCrest) col = frac > 0.5 ? FROST_PALE : IVORY_BRIGHT;
                else if (frac < 0.45) col = isLit ? FROST_PALE : FROST_LIGHT;
                else col = isLit ? FROST_LIGHT : dy < 0 ? FROST_DARK : FROST_DEEP;
              } else {
                if (isRidgeCrest) col = IVORY_BRIGHT;
                else col = isLit ? IVORY_MAIN : dy < -1 ? BONE_SHADE : IVORY_WARM;
              }

              setVox(vx, vy, vz, col, mat);
            }
          }
        }
      }
    }

    // 枝梢凝结立体冰晶棱簇 (emissive_rune 冰蓝内芯 + 霜白高光棱刺)
    if (crystalTip) {
      const tip = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      const tx = Math.round(tip[0]);
      const ty = Math.round(tip[1]);
      const tz = Math.round(tip[2]);
      const dirX = Math.sign(tip[0] - prev[0]);
      const dirY = Math.sign(tip[1] - prev[1]) || 1;
      const dirZ = Math.sign(tip[2] - prev[2]);

      // 中心冰蓝晶核
      setVox(tx, ty, tz, ICE_GLOW, 'emissive_rune');
      setVox(tx, ty + dirY, tz, ICE_WHITE, 'emissive_rune');
      setVox(tx + dirX, ty + dirY, tz, ICE_WHITE, 'emissive_rune');
      // 周围四向冰晶小棱片
      setVox(tx + 1, ty, tz, ICE_CYAN, 'translucent_crystal');
      setVox(tx - 1, ty, tz, ICE_CYAN, 'translucent_crystal');
      setVox(tx, ty, tz + 1, ICE_DEEP, 'translucent_crystal');
      setVox(tx, ty, tz - 1, ICE_DEEP, 'translucent_crystal');
      if (dirZ !== 0) {
        setVox(tx, ty, tz + dirZ, ICE_GLOW, 'emissive_rune');
      }
    }
  };

  // =========================================================================
  // 1. 额骨冠座 + 锻银扣环接地基座 (y = 0..13，稳固贴地 groundOffsetY = 0)
  // =========================================================================
  // 额骨颅冠穹顶 (x = cx - 12..cx + 12, y = 2..10, z = cz - 7..cz + 8)
  for (let dx = -12; dx <= 12; dx++) {
    for (let dz = -7; dz <= 8; dz++) {
      const norm = (dx * dx) / (12.5 * 12.5) + (dz * dz) / (8.0 * 8.0);
      if (norm > 1.0) continue;
      const archH = Math.round(2 + (1 - norm) * 7.2);
      const botY = dz > 5 ? 3 : 2;
      for (let y = botY; y <= archH; y++) {
        const isSuture = dx === 0 && y >= archH - 1;
        const isRim = norm > 0.78;
        let col;
        if (isSuture) col = BONE_DEEP;
        else if (isRim && y <= 4) col = FUR_SLATE;
        else if (y === archH) col = IVORY_BRIGHT;
        else if (y >= archH - 2) col = IVORY_MAIN;
        else col = BONE_SHADE;
        setVox(cx + dx, y, cz + dz, col, 'bone_antler');
      }
    }
  }

  // 双侧额骨角柄台与粗糙骨珠冠环 (coronet burr at cx ± 8, y = 7..13)
  for (const s of [-1, 1]) {
    const px = cx + s * 8;
    for (let y = 7; y <= 13; y++) {
      const r = y === 11 || y === 12 ? 4.4 : y === 13 ? 3.5 : 3.6;
      const ri = Math.ceil(r);
      for (let dx = -ri; dx <= ri; dx++) {
        for (let dz = -ri; dz <= ri; dz++) {
          const d = Math.hypot(dx, dz);
          if (d > r + 0.1) continue;
          const isBurrBead = (y === 11 || y === 12) && d >= r - 0.9 && ((dx + dz) % 2 === 0);
          const col = isBurrBead
            ? IVORY_BRIGHT
            : y === 8
              ? FUR_DARK
              : y === 9
                ? FUR_SLATE
                : d > r - 1.1
                  ? BONE_DEEP
                  : IVORY_WARM;
          setVox(px + dx, y, cz + dz, col, 'bone_antler');
        }
      }
    }
  }

  // 锻银扣环与四向贴地银爪座 (metallic_forged, y = 0..11，稳固贴地 y = 0)
  // 中央锻银底托脊与前后银爪脚
  for (let dx = -10; dx <= 10; dx++) {
    const isFootX = Math.abs(dx) >= 6 || Math.abs(dx) <= 2;
    for (let dz = -7; dz <= 7; dz++) {
      const ell = (dx * dx) / (10.5 * 10.5) + (dz * dz) / (7.5 * 7.5);
      if (ell > 1.05) continue;
      // 底部贴地环框 (y = 0..2)
      if (ell >= 0.58 || isFootX) {
        const isEdge = ell >= 0.85;
        setVox(cx + dx, 0, cz + dz, isEdge ? SILVER_DARK : SILVER_MID, 'metallic_forged');
        setVox(cx + dx, 1, cz + dz, isEdge ? SILVER_MAIN : SILVER_MID, 'metallic_forged');
        if (isEdge) {
          setVox(cx + dx, 2, cz + dz, (dx + dz) % 3 === 0 ? SILVER_BRIGHT : SILVER_MAIN, 'metallic_forged');
        }
      }
    }
  }
  // 跨额骨锻银束带与中央霜蓝符文铆钉 (x = cx - 2..cx + 2, y = 1..10)
  for (let dz = -7; dz <= 8; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      const norm = (dx * dx) / (12.5 * 12.5) + (dz * dz) / (8.0 * 8.0);
      if (norm > 1.02) continue;
      const archH = Math.round(2 + (1 - Math.min(1, norm)) * 7.2);
      const col = Math.abs(dx) === 2 ? SILVER_DARK : dx === 0 ? SILVER_BRIGHT : SILVER_MAIN;
      setVox(cx + dx, archH + 1, cz + dz, col, 'metallic_forged');
      if (Math.abs(dz) >= 6) {
        for (let y = 0; y <= archH + 1; y++) {
          setVox(cx + dx, y, cz + dz, y === 0 ? SILVER_DARK : col, 'metallic_forged');
        }
      }
    }
  }
  // 额心锻银菱形扣牌与冰蓝符文铆芯
  setVox(cx, 10, cz + 1, ICE_GLOW, 'emissive_rune');
  setVox(cx, 10, cz, ICE_CYAN, 'emissive_rune');
  setVox(cx - 1, 10, cz, SILVER_BRIGHT, 'metallic_forged');
  setVox(cx + 1, 10, cz, SILVER_BRIGHT, 'metallic_forged');

  // 左右角柄锻银紧固双扣环 (y = 9..11)
  for (const s of [-1, 1]) {
    const px = cx + s * 8;
    for (let y = 9; y <= 10; y++) {
      for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
          const d = Math.hypot(dx, dz);
          if (d >= 3.2 && d <= 4.3) {
            const isStud = dx === 0 && dz === 4 && y === 10;
            setVox(px + dx, y, cz + dz, isStud ? ICE_GLOW : y === 10 ? SILVER_BRIGHT : SILVER_MAIN, isStud ? 'emissive_rune' : 'metallic_forged');
          }
        }
      }
    }
    // 扣环向下垂连至银底座
    for (let y = 1; y <= 9; y++) {
      setVox(px + s * 2, y, cz + 3, SILVER_MAIN, 'metallic_forged');
      setVox(px + s * 2, y, cz - 3, SILVER_DARK, 'metallic_forged');
    }
  }

  // =========================================================================
  // 2. 双叉展开霜角鹿巨角主干 + 每侧 5 支优美弯弧尖枝 + 枝梢冰晶棱簇
  // =========================================================================
  for (const s of [-1, 1]) {
    // 轻微自然非对称偏置（真实魔物生态感）
    const asymY = s === 1 ? 2 : 0;
    const asymZ = s === 1 ? -1 : 1;

    // 主角干：自额骨角柄向外下方微展，随后优雅后弯再昂扬高举至王冠顶梢
    sculptAntlerCurve(
      [
        [cx + s * 8, 12, cz, 3.4],
        [cx + s * 17, 20 + asymY * 0.3, cz - 3 + asymZ, 3.1],
        [cx + s * 26, 33 + asymY * 0.5, cz - 7 + asymZ, 2.7],
        [cx + s * 29, 48 + asymY * 0.8, cz - 4 + asymZ, 2.1],
        [cx + s * 23, 61 + asymY, cz + 1 + asymZ, 0.9],
      ],
      { ridgeFreq: 28, ridgeAmp: 0.15, frostStart: 0.32, frostEnd: 0.78, crystalTip: true }
    );

    // 分枝 1：眉枝 (brow tine，自角基向前上方优雅勾挑)
    sculptAntlerCurve(
      [
        [cx + s * 13, 16, cz - 1, 2.2],
        [cx + s * 15, 22, cz + 9, 1.7],
        [cx + s * 12, 31 + asymY * 0.5, cz + 17, 0.8],
      ],
      { ridgeFreq: 18, ridgeAmp: 0.12, frostStart: 0.25, frostEnd: 0.72, crystalTip: true }
    );

    // 分枝 2：前中枝 (bez tine，自中下角干向前外侧扬起)
    sculptAntlerCurve(
      [
        [cx + s * 21, 26, cz - 5 + asymZ, 2.1],
        [cx + s * 27, 34, cz + 4 + asymZ, 1.5],
        [cx + s * 25, 45 + asymY * 0.5, cz + 12 + asymZ, 0.75],
      ],
      { ridgeFreq: 16, ridgeAmp: 0.11, frostStart: 0.18, frostEnd: 0.65, crystalTip: true }
    );

    // 分枝 3：外展高枝 (trez tine，向左右外廓大弧展开)
    sculptAntlerCurve(
      [
        [cx + s * 26, 36 + asymY * 0.5, cz - 6 + asymZ, 2.0],
        [cx + s * 33, 44 + asymY * 0.5, cz - 9 + asymZ, 1.4],
        [cx + s * 35, 55 + asymY, cz - 5 + asymZ, 0.75],
      ],
      { ridgeFreq: 14, ridgeAmp: 0.10, frostStart: 0.10, frostEnd: 0.58, crystalTip: true }
    );

    // 分枝 4：后侧霜晶副枝 (royal rear tine，向后上方轻灵分叉)
    sculptAntlerCurve(
      [
        [cx + s * 28, 45 + asymY * 0.7, cz - 5 + asymZ, 1.8],
        [cx + s * 26, 53 + asymY * 0.8, cz - 13 + asymZ, 1.2],
        [cx + s * 21, 61 + asymY, cz - 16 + asymZ, 0.7],
      ],
      { ridgeFreq: 12, ridgeAmp: 0.08, frostStart: 0.0, frostEnd: 0.45, crystalTip: true }
    );

    // 垂挂在主干与眉枝下缘的细小霜冰晶锥 (3-4 格，100% 垂直正交相连)
    const icicles = [
      [cx + s * 17, 18, cz - 3 + asymZ, 4],
      [cx + s * 26, 31, cz - 7 + asymZ, 5],
      [cx + s * 27, 32, cz + 4 + asymZ, 4],
    ];
    for (const [ix, iy, iz, len] of icicles) {
      for (let k = 0; k < len; k++) {
        const col = k === len - 1 ? ICE_WHITE : k === 0 ? FROST_LIGHT : ICE_GLOW;
        const mat = k >= len - 2 ? 'emissive_rune' : 'translucent_crystal';
        setVox(ix, iy - k, iz, col, mat);
        if (k === 0) {
          setVox(ix, iy + 1, iz, FROST_PALE, 'translucent_crystal');
        }
      }
    }
  }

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
