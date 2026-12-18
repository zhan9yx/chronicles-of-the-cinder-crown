import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_verdant_fuller_stiletto';

// 青纹放血刺 — 便携单手破甲细刺（VS = 1/160 m/voxel，总高约 0.675 m，无底座）
const DIM_X = 36;
const DIM_Y = 112;
const DIM_Z = 24;
const VS = 1 / 160; // 0.00625 m/voxel

export const atomicSpec = {
  version: 1,
  item: {
    tags: [
      'weapon',
      'stiletto',
      'dagger',
      'armor_piercer',
      'clockwork_precision',
      'one_handed',
      'provenance',
      'portable_weapon_tool',
    ],
    mounts: [
      {
        kind: 'display',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.1688, 0.675, 0.1063],
      },
      {
        kind: 'surface',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.1688, 0.675, 0.1063],
      },
    ],
  },
};

export const furnishingMeta = {
  interactionSockets: [],
};

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : ENTRY_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 18;
  const cz = 12;

  // 立即求值的 19 色材质色板（青黑淬火韧钢 / 精雕古铜黄铜 / 翠玉导槽晶 / 黑鲨皮细柄）
  const NEEDLE_EDGE = paint('metal', 0xdff5f0)(0, 0, 0);
  const VERDANT_LIGHT = paint('metal', 0x8eb8b0)(0, 0, 0);
  const VERDANT_MID = paint('metal', 0x4a706a)(0, 0, 0);
  const VERDANT_DARK = paint('metal', 0x28423e)(0, 0, 0);
  const GROOVE_DEEP = paint('metal', 0x162624)(0, 0, 0);

  const BRASS_BRIGHT = paint('metal', 0xf2cb6b)(0, 0, 0);
  const BRASS_MAIN = paint('metal', 0xd6a644)(0, 0, 0);
  const BRASS_ANTIQUE = paint('metal', 0x87641e)(0, 0, 0);
  const BRASS_DARK = paint('metal', 0x543d10)(0, 0, 0);

  const EMERALD_GLOW = 0x85ffe0;
  const EMERALD_CORE = 0x2bb88a;
  const EMERALD_DEEP = 0x166e52;

  const SHAGREEN_LIGHT = paint('timber', 0x444a54)(0, 0, 0);
  const SHAGREEN_MAIN = paint('timber', 0x2e3238)(0, 0, 0);
  const SHAGREEN_DARK = paint('timber', 0x1f2226)(0, 0, 0);
  const SHAGREEN_DEEP = paint('timber', 0x141619)(0, 0, 0);

  const WALNUT_CORE = paint('timber', 0x8a643b)(0, 0, 0);
  const STEEL_RIVET = paint('metal', 0xb8c4c2)(0, 0, 0);
  const PATINA_TRIM = paint('metal', 0x3b8a74)(0, 0, 0);

  const setVox = (x, y, z, col, mat = 'matte_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  // =========================================================================
  // 1. 八角棱锤形精铜柄首 (y = 0..10，底部平齐自然接地 groundOffsetY = 0)
  // =========================================================================
  for (let y = 0; y <= 10; y++) {
    let r;
    if (y === 0) r = 1.6;
    else if (y <= 2) r = 2.6;
    else if (y <= 6) r = 3.9;
    else if (y <= 8) r = 3.1;
    else r = 2.5;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        // 八角棱面距离判定
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct <= r + 0.1) {
          const isFacet = Math.abs(dx) === Math.abs(dz);
          const isWaist = y === 4 || y === 5;
          let col;
          if (y === 9 || y === 10) {
            col = BRASS_ANTIQUE;
          } else if (isWaist && oct > r - 0.6 && (dx === 0 || dz === 0)) {
            col = EMERALD_CORE;
          } else if (isFacet || y === 0) {
            col = BRASS_BRIGHT;
          } else if (y === 3 || y === 7) {
            col = BRASS_DARK;
          } else {
            col = BRASS_MAIN;
          }
          setVox(cx + dx, y, cz + dz, col, col === EMERALD_CORE ? 'matte_voxel' : 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. 黑鲨皮缠丝细握柄与上下精铜箍 (y = 11..33)
  // =========================================================================
  for (let y = 11; y <= 33; y++) {
    const t = (y - 11) / 22;
    const rx = 2.9 - Math.sin(t * Math.PI) * 0.35;
    const rz = 2.6 - Math.sin(t * Math.PI) * 0.3;
    const isFerrule = y <= 12 || y >= 32;

    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.04) continue;

        if (isFerrule) {
          const col = y === 12 || y === 32 ? BRASS_BRIGHT : BRASS_ANTIQUE;
          setVox(cx + dx, y, cz + dz, col, 'metallic_forged');
        } else {
          // 螺旋嵌金丝与黑鲨皮颗粒质感
          const spiral = (y + dx + dz) % 5 === 0 && d2 > 0.55;
          const flute = (dx === 0 || dz === 0) && y % 4 === 0 && d2 > 0.65;
          if (spiral) {
            setVox(cx + dx, y, cz + dz, BRASS_MAIN, 'metallic_forged');
          } else if (flute) {
            setVox(cx + dx, y, cz + dz, WALNUT_CORE, 'matte_voxel');
          } else {
            const grain = (y * 3 + dx * 5 + dz * 7) & 3;
            const col = grain === 0 ? SHAGREEN_LIGHT : grain === 1 ? SHAGREEN_MAIN : grain === 2 ? SHAGREEN_DARK : SHAGREEN_DEEP;
            setVox(cx + dx, y, cz + dz, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. 八角雕花黄铜护手盘、横格格首与前后双侧镂空护指环 (y = 33..41)
  // =========================================================================
  // 中央八角护手座 (y = 34..40, cx - 4..cx + 4, cz - 4..cz + 4)
  for (let y = 34; y <= 40; y++) {
    const hw = y >= 35 && y <= 39 ? 4 : 3;
    const hd = y >= 35 && y <= 39 ? 4 : 3;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - 2) continue;
        const isEdge = Math.abs(dx) === hw || Math.abs(dz) === hd;
        const col = isEdge ? BRASS_ANTIQUE : y === 37 ? BRASS_BRIGHT : BRASS_MAIN;
        setVox(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // 护手盘前后双面翠玉宝珠嵌托 (z = cz ± 4..5)
  for (const s of [-1, 1]) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const isCore = dx === 0 && dy === 0;
        const isCorner = Math.abs(dx) === 1 && Math.abs(dy) === 1;
        if (isCorner) {
          setVox(cx + dx, 37 + dy, cz + s * 4, BRASS_DARK, 'metallic_forged');
        } else {
          setVox(cx + dx, 37 + dy, cz + s * 4, isCore ? EMERALD_CORE : EMERALD_DEEP, 'matte_voxel');
        }
      }
    }
    setVox(cx, 37, cz + s * 5, EMERALD_GLOW, 'emissive_rune');
  }

  // 左右舒展横格格臂与橡实八角格首 (x = cx - 13..cx + 13, y = 36..38)
  for (let dx = -12; dx <= 12; dx++) {
    const adx = Math.abs(dx);
    const hy = adx <= 5 ? 1 : 1;
    const hz = adx <= 5 ? 2 : 1;
    for (let dy = -hy; dy <= hy; dy++) {
      for (let dz = -hz; dz <= hz; dz++) {
        if (Math.abs(dy) === 1 && Math.abs(dz) === hz && adx > 4) continue;
        const col = dy === 1 && dz === 0 ? BRASS_BRIGHT : adx % 3 === 0 ? BRASS_ANTIQUE : BRASS_MAIN;
        setVox(cx + dx, 37 + dy, cz + dz, col, 'metallic_forged');
      }
    }
  }
  for (const side of [-1, 1]) {
    const fx = cx + side * 12;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const dist = Math.hypot(dx / 1.5, dy / 1.9, dz / 1.9);
          if (dist <= 1.0) {
            const col = dx === side ? BRASS_BRIGHT : dist > 0.78 ? BRASS_DARK : BRASS_ANTIQUE;
            setVox(fx + dx, 37 + dy, cz + dz, col, 'metallic_forged');
          }
        }
      }
    }
    setVox(fx + side * 1, 37, cz, STEEL_RIVET, 'metallic_forged');
  }

  // 前后对称镂空护指侧环 (anneaux: z = cz ± 2..cz ± 8，每步正交桥接确保 6 连通)
  for (const sz of [-1, 1]) {
    const steps = 28;
    let prevX = cx - 7;
    let prevZ = cz + sz * 1;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const angle = Math.PI * (1 - t); // PI -> 0
      const ix = Math.round(cx + Math.cos(angle) * 7.2);
      const iz = Math.round(cz + sz * (1.2 + Math.sin(angle) * 6.8));
      const isPeak = Math.abs(t - 0.5) < 0.14;
      const col = isPeak ? BRASS_BRIGHT : i % 3 === 0 ? BRASS_DARK : BRASS_ANTIQUE;

      setVox(ix, 37, iz, col, 'metallic_forged');
      setVox(ix, 36, iz, BRASS_DARK, 'metallic_forged');
      setVox(ix, 38, iz, BRASS_MAIN, 'metallic_forged');
      if (ix !== prevX && iz !== prevZ) {
        setVox(ix, 37, prevZ, BRASS_ANTIQUE, 'metallic_forged');
        setVox(ix, 38, prevZ, BRASS_MAIN, 'metallic_forged');
      }
      prevX = ix;
      prevZ = iz;
    }
    // 护环顶珠铜绿点缀
    setVox(cx, 37, cz + sz * 8, PATINA_TRIM, 'metallic_forged');
  }

  // =========================================================================
  // 4. 游标刻纹刃根 + 四棱青黑导槽破甲细刺 (y = 40..107)
  // =========================================================================
  // 强化八角游标刃根 (ricasso, y = 40..46)
  for (let y = 40; y <= 46; y++) {
    const span = y <= 42 ? 3 : 3;
    for (let dx = -span; dx <= span; dx++) {
      for (let dz = -span; dz <= span; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > span + 1) continue;
        const isTick = y % 2 === 0 && (Math.abs(dx) === span || Math.abs(dz) === span);
        const isCorner = Math.abs(dx) === Math.abs(dz) && Math.abs(dx) >= 2;
        const col = isTick ? BRASS_MAIN : isCorner ? VERDANT_LIGHT : VERDANT_DARK;
        setVox(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // 十字四棱破甲窄刺与深邃放血导流槽 (y = 46..107)
  const bladeY0 = 46;
  const bladeY1 = 107;
  const bladeLen = bladeY1 - bladeY0;

  for (let y = bladeY0; y <= bladeY1; y++) {
    const t = (y - bladeY0) / bladeLen;
    const span = t < 0.96 ? Math.max(1, Math.round(4.2 * (1 - Math.pow(t, 1.18)))) : 0;

    if (span === 0) {
      setVox(cx, y, cz, NEEDLE_EDGE, 'metallic_forged');
      continue;
    }

    // X 向与 Z 向正交四棱高刚度破甲立脊
    for (let d = -span; d <= span; d++) {
      const ad = Math.abs(d);
      const colX = ad === span ? NEEDLE_EDGE : ad === span - 1 ? VERDANT_LIGHT : VERDANT_MID;
      const colZ = ad === span ? NEEDLE_EDGE : ad === span - 1 ? VERDANT_LIGHT : VERDANT_MID;
      setVox(cx + d, y, cz, colX, 'metallic_forged');
      setVox(cx, y, cz + d, colZ, 'metallic_forged');
    }

    // 棱间凹陷青黑放血导流槽与精密导流孔
    if (span >= 2) {
      const coreR = Math.max(1, span - 2);
      const isFullerVent = y % 5 === 0 && t < 0.72;
      const isRunePip = (y === 49 || y === 55 || y === 61);
      for (let dx = -coreR; dx <= coreR; dx++) {
        for (let dz = -coreR; dz <= coreR; dz++) {
          if (dx === 0 || dz === 0) continue;
          let col;
          let mat = 'metallic_forged';
          if (isRunePip && Math.abs(dx) === 1 && Math.abs(dz) === 1) {
            col = EMERALD_GLOW;
            mat = 'emissive_rune';
          } else if (isFullerVent) {
            col = GROOVE_DEEP;
          } else {
            col = (y + dx + dz) % 3 === 0 ? VERDANT_DARK : VERDANT_MID;
          }
          setVox(cx + dx, y, cz + dz, col, mat);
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
