import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_lab_levitation_anchor_stele';

// 浮空锚定石碑 — 迷宫重力浮空锚定符文碑（VS = 1/64 m/voxel，总高约 1.6875 m）
const DIM_X = 62;
const DIM_Y = 112;
const DIM_Z = 62;
const VS = 1 / 64; // 0.015625 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'labyrinth',
      'relic',
      'stele',
      'gravity_anchor',
      'mana_crystal',
      'floating_stele',
      'runic_monolith',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.8906, 1.6875, 0.8906]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  role: 'gravity_anchor_stele',
  socketRole: 'stabilize_anchor',
  actionId: 'charge_gravity_stele',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'stabilize_front',
      role: 'stabilize_anchor',
      actionId: 'charge_gravity_stele',
      at: Object.freeze([0, 0.72, 0.52]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 31;
  const cz = 31;

  // 立即求值的 20 色材质色板（玄武岩石碑 / 锻造青铜锚爪 / 锻铁拉链 / 翠青重力晶核与符文）
  const BEDROCK_DARK = paint('ashlar', 0x1f232c)(0, 0, 0);
  const BASALT_DEEP = paint('ashlar', 0x2e3442)(0, 0, 0);
  const BASALT_MAIN = paint('ashlar', 0x464e61)(0, 0, 0);
  const BASALT_LIGHT = paint('ashlar', 0x5c667d)(0, 0, 0);
  const TRIM_STONE = paint('ashlar', 0x768299)(0, 0, 0);
  const CAP_STONE = paint('ashlar', 0x94a0b8)(0, 0, 0);

  const BRONZE_DARK = paint('metal', 0x593d18)(0, 0, 0);
  const BRONZE_DEEP = paint('metal', 0x8a6126)(0, 0, 0);
  const BRONZE_MAIN = paint('metal', 0xc29342)(0, 0, 0);
  const BRONZE_GILT = paint('metal', 0xedd074)(0, 0, 0);
  const VERDIGRIS = paint('metal', 0x3e7d6d)(0, 0, 0);

  const IRON_DARK = paint('metal', 0x262c36)(0, 0, 0);
  const IRON_MID = paint('metal', 0x485263)(0, 0, 0);

  const RUNE_GLOW = 0xa7f3d0;
  const EMERALD_BRIGHT = 0x34d399;
  const EMERALD_MAIN = 0x10b981;
  const EMERALD_DEEP = 0x047857;
  const CYAN_BRIGHT = 0x38bdf8;
  const CYAN_MAIN = 0x0284c7;
  const CYAN_DEEP = 0x0369a1;

  const setVox = (x, y, z, col, mat = 'stone_basalt') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  const clearVox = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.clear(ix, iy, iz);
  };

  const ashlarTone = (x, y, z, dark, mid, light) => {
    const course = (y >> 2) & 1;
    const block = ((x + course * 3) >> 2) + ((z + course * 2) >> 2);
    if (y % 4 === 0 && (x + z) % 3 === 0) return dark;
    return (block & 1) === 0 ? mid : light;
  };

  // =========================================================================
  // 1. 稳固重型三阶玄武岩石质锚座 (y = 0..16，自然接地 groundOffsetY = 0)
  // =========================================================================
  // 第一阶：八角切角重型基岩座 (y = 0..5, ±23)
  for (let y = 0; y <= 5; y++) {
    const hw = y === 5 ? 22 : 23;
    const cut = 34;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hw; dz <= hw; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > cut) continue;
        const isEdge = Math.abs(dx) === hw || Math.abs(dz) === hw || Math.abs(dx) + Math.abs(dz) === cut;
        const col = y === 5 && isEdge
          ? TRIM_STONE
          : ashlarTone(cx + dx, y, cz + dz, BEDROCK_DARK, BASALT_DEEP, BASALT_MAIN);
        setVox(cx + dx, y, cz + dz, col, 'stone_basalt');
      }
    }
  }

  // 第二阶：玄武岩阶台与重力回路刻槽 (y = 6..11, ±19)
  for (let y = 6; y <= 11; y++) {
    const hw = 19;
    const cut = 28;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hw; dz <= hw; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > cut) continue;
        const isRim = Math.abs(dx) === hw || Math.abs(dz) === hw || Math.abs(dx) + Math.abs(dz) === cut;
        if (y === 8 && isRim && (Math.abs(dx) <= 10 || Math.abs(dz) <= 10)) {
          const pulse = (dx + dz) % 3 === 0;
          setVox(cx + dx, y, cz + dz, pulse ? CYAN_BRIGHT : EMERALD_MAIN, 'emissive_rune');
        } else if (y === 11 && isRim) {
          setVox(cx + dx, y, cz + dz, TRIM_STONE, 'stone_basalt');
        } else {
          setVox(cx + dx, y, cz + dz, ashlarTone(cx + dx, y, cz + dz, BASALT_DEEP, BASALT_MAIN, BASALT_LIGHT), 'stone_basalt');
        }
      }
    }
  }

  // 第三阶：碑身承重切角台座与青铜护缘 (y = 12..16, ±14)
  for (let y = 12; y <= 16; y++) {
    const hw = y >= 15 ? 13 : 14;
    const cut = hw * 2 - 4;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hw; dz <= hw; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > cut) continue;
        const isRim = Math.abs(dx) === hw || Math.abs(dz) === hw || Math.abs(dx) + Math.abs(dz) === cut;
        if (y === 16 && isRim) {
          setVox(cx + dx, y, cz + dz, (dx + dz) % 2 === 0 ? BRONZE_MAIN : BRONZE_DEEP, 'metallic_forged');
        } else {
          setVox(cx + dx, y, cz + dz, isRim ? CAP_STONE : TRIM_STONE, 'stone_basalt');
        }
      }
    }
  }

  // =========================================================================
  // 2. 四向锻造青铜锚爪 + 斜拉锚链（紧扣四角基岩与碑身中箍，y = 0..50）
  // =========================================================================
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // 2a. 四角重型青铜锚爪座与下钩爪齿 (紧扣阶台并直探 y = 0 抓地)
      for (let step = 0; step <= 11; step++) {
        const t = step / 11;
        const ax = cx + sx * Math.round(14 + t * 13);
        const az = cz + sz * Math.round(14 + t * 13);
        const topY = Math.round(14 - t * 9);
        const botY = t > 0.65 ? 0 : Math.round(5 - t * 5);
        const r = t < 0.35 ? 2 : t < 0.8 ? 2 : 1;
        for (let dx = -r; dx <= r; dx++) {
          for (let dz = -r; dz <= r; dz++) {
            if (Math.abs(dx) + Math.abs(dz) > r + 1) continue;
            for (let y = botY; y <= topY; y++) {
              const isEdge = y === topY || Math.abs(dx) === r;
              const isPatina = y <= 2 && (dx + dz) % 3 === 0;
              const col = isPatina
                ? VERDIGRIS
                : isEdge
                  ? BRONZE_GILT
                  : y % 3 === 0
                    ? BRONZE_DEEP
                    : BRONZE_MAIN;
              setVox(ax + dx, y, az + dz, col, 'metallic_forged');
            }
          }
        }
      }

      // 锚座顶部青铜拉环墩 (x = cx ± 17, z = cz ± 17, y = 11..15)
      const px = cx + sx * 17;
      const pz = cz + sz * 17;
      for (let y = 11; y <= 15; y++) {
        for (let dx = -2; dx <= 2; dx++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
            const col = y === 15 ? BRONZE_GILT : (dx + dz) % 2 === 0 ? BRONZE_MAIN : BRONZE_DARK;
            setVox(px + dx, y, pz + dz, col, 'metallic_forged');
          }
        }
      }

      // 2b. 四根绷紧锻铁青铜斜拉锚链 (由 (cx±17, 15, cz±17) 斜拉至碑身中箍 (cx±11, 50, cz±8))
      const chainSteps = 44;
      let prevX = px;
      let prevY = 15;
      let prevZ = pz;
      for (let i = 0; i <= chainSteps; i++) {
        const t = i / chainSteps;
        const ix = Math.round(cx + sx * (17 - t * 6.2));
        const iy = Math.round(15 + t * 35);
        const iz = Math.round(cz + sz * (17 - t * 9.0));
        const isBronzeLink = i % 5 === 0;
        const linkCol = isBronzeLink ? BRONZE_MAIN : i % 2 === 0 ? IRON_MID : IRON_DARK;

        setVox(ix, iy, iz, linkCol, 'metallic_forged');
        setVox(ix, iy + 1, iz, isBronzeLink ? BRONZE_DEEP : IRON_DARK, 'metallic_forged');
        setVox(ix - sx, iy, iz, IRON_DARK, 'metallic_forged');
        // 正交桥接斜步，保障 100% 6 连通
        if (ix !== prevX) setVox(ix, prevY, prevZ, IRON_DARK, 'metallic_forged');
        if (iz !== prevZ) setVox(ix, prevY, iz, IRON_MID, 'metallic_forged');
        prevX = ix;
        prevY = iy;
        prevZ = iz;
      }
    }
  }

  // =========================================================================
  // 3. 削切分层双柱方尖石碑体 + 中段镂空浮空晶室 (y = 17..77)
  // =========================================================================
  // 碑座下过渡基座 (y = 17..22)
  for (let y = 17; y <= 22; y++) {
    const hw = 12;
    const hd = 9;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const isEdge = Math.abs(dx) === hw || Math.abs(dz) === hd;
        const col = y === 22 && isEdge
          ? BRONZE_MAIN
          : ashlarTone(cx + dx, y, cz + dz, BASALT_DEEP, BASALT_MAIN, BASALT_LIGHT);
        setVox(cx + dx, y, cz + dz, col, y === 22 && isEdge ? 'metallic_forged' : 'stone_basalt');
      }
    }
  }

  // 碑身主干双翼立柱 + 中段镂空窗框 (y = 23..68)
  for (let y = 23; y <= 68; y++) {
    const t = (y - 23) / 45;
    // 轻微收分，营造高耸方尖碑挺拔轮廓
    const outerX = Math.round(12 - t * 1.2);
    const outerZ = Math.round(9 - t * 1.0);
    const isBronzeBand =
      (y >= 31 && y <= 33) ||
      (y >= 49 && y <= 52) ||
      (y >= 65 && y <= 67);

    for (let dx = -outerX; dx <= outerX; dx++) {
      for (let dz = -outerZ; dz <= outerZ; dz++) {
        // 四角削切倒角
        if (Math.abs(dx) >= outerX && Math.abs(dz) >= outerZ) continue;
        // 中段镂空浮空晶室先留白，后面用 g.clear 彻底净空
        if (Math.abs(dx) <= 4) continue;

        const isOuterEdge = Math.abs(dx) === outerX || Math.abs(dz) === outerZ;
        const isInnerWall = Math.abs(dx) === 5;
        // 前后双面竖向重力符文刻槽 (x = cx ± 8, z = cz ± outerZ)
        const isRuneGroove =
          Math.abs(Math.abs(dx) - 8) <= 0 &&
          Math.abs(dz) === outerZ &&
          y >= 25 &&
          y <= 64 &&
          !isBronzeBand;

        if (isBronzeBand && (isOuterEdge || isInnerWall)) {
          const isMidRing = y === 32 || y === 50 || y === 51 || y === 66;
          const col = isMidRing ? BRONZE_GILT : BRONZE_MAIN;
          setVox(cx + dx, y, cz + dz, col, 'metallic_forged');
        } else if (isRuneGroove) {
          const glyph = y % 4 === 0 ? RUNE_GLOW : y % 2 === 0 ? CYAN_BRIGHT : EMERALD_BRIGHT;
          setVox(cx + dx, y, cz + dz, glyph, 'emissive_rune');
        } else if (isInnerWall && Math.abs(dz) <= 2 && y % 6 === 0) {
          setVox(cx + dx, y, cz + dz, BRONZE_DEEP, 'metallic_forged');
        } else {
          const col = isOuterEdge
            ? TRIM_STONE
            : ashlarTone(cx + dx, y, cz + dz, BASALT_DEEP, BASALT_MAIN, BASALT_LIGHT);
          setVox(cx + dx, y, cz + dz, col, 'stone_basalt');
        }
      }
    }

    // 铜箍外凸 1 格加强肋
    if (isBronzeBand) {
      for (const side of [-1, 1]) {
        for (let dz = -(outerZ - 1); dz <= outerZ - 1; dz++) {
          setVox(cx + side * (outerX + 1), y, cz + dz, y % 2 === 0 ? BRONZE_MAIN : BRONZE_DEEP, 'metallic_forged');
        }
      }
    }
  }

  // 显式使用 g.clear() 净空中段镂空槽 (x = cx - 4..cx + 4, y = 23..67)
  for (let y = 23; y <= 67; y++) {
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -9; dz <= 9; dz++) {
        clearVox(cx + dx, y, cz + dz);
      }
    }
  }

  // 上横梁檐口与鎏金浮雕带 (y = 68..77)
  for (let y = 68; y <= 77; y++) {
    const hw = y >= 74 && y <= 76 ? 13 : 11;
    const hd = y >= 74 && y <= 76 ? 10 : 8;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const isEdge = Math.abs(dx) === hw || Math.abs(dz) === hd;
        if (y === 75 && isEdge) {
          const reliefBit = (dx + dz) % 2 === 0;
          setVox(cx + dx, y, cz + dz, reliefBit ? BRONZE_GILT : BRONZE_MAIN, 'metallic_forged');
        } else if (y === 72 && Math.abs(dz) === hd && Math.abs(dx) <= 7) {
          setVox(cx + dx, y, cz + dz, Math.abs(dx) % 2 === 0 ? CYAN_BRIGHT : EMERALD_BRIGHT, 'emissive_rune');
        } else if (y === 77) {
          setVox(cx + dx, y, cz + dz, isEdge ? CAP_STONE : TRIM_STONE, 'stone_basalt');
        } else {
          setVox(cx + dx, y, cz + dz, isEdge ? TRIM_STONE : ashlarTone(cx + dx, y, cz + dz, BASALT_DEEP, BASALT_MAIN, BASALT_LIGHT), 'stone_basalt');
        }
      }
    }
  }

  // =========================================================================
  // 4. 中段镂空槽内：浮空磁芯重力晶核 + 环绕青铜约束箍 + 导能针尖 (y = 23..67)
  // =========================================================================
  const coreY = 45;

  // 上下青铜导能发射锥与发光能量轴针（保持视觉悬空感同时确保 100% 6 连通）
  for (const dir of [-1, 1]) {
    const baseY = dir === -1 ? 23 : 67;
    for (let step = 0; step <= 6; step++) {
      const y = baseY - dir * step;
      const r = step <= 1 ? 3 : step <= 3 ? 2 : 1;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.abs(dx) + Math.abs(dz) > r + 1) continue;
          if (step <= 3) {
            setVox(cx + dx, y, cz + dz, step === 3 ? BRONZE_GILT : BRONZE_MAIN, 'metallic_forged');
          } else if (dx === 0 && dz === 0) {
            setVox(cx, y, cz, step === 6 ? RUNE_GLOW : CYAN_BRIGHT, 'emissive_rune');
          }
        }
      }
    }
  }

  // 环绕晶核赤道的八角青铜磁约束箍 (y = 44..46，左右锚入双柱 x = cx ± 5)
  for (let y = 44; y <= 46; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const d = Math.hypot(dx, dz);
        const onRing = d >= 4.4 && d <= 6.1;
        const onBridge = Math.abs(dx) >= 4 && Math.abs(dz) <= 1;
        if (onRing || onBridge) {
          const col = y === 45 ? BRONZE_GILT : (dx + dz) % 2 === 0 ? BRONZE_MAIN : BRONZE_DEEP;
          setVox(cx + dx, y, cz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 多面削切双尖翠青反重力晶核 (y = 30..60, 赤道半径 4.2)
  for (let y = 30; y <= 60; y++) {
    const dy = Math.abs(y - coreY);
    const t = dy / 15;
    const rad = Math.max(0.4, (1 - Math.pow(t, 1.12)) * 4.4);
    const ri = Math.ceil(rad);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        // 八面/菱形晶面轮廓
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;
        const isRidge = Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0;
        const isEquator = dy <= 1;
        let col;
        let mat = 'stone_basalt';
        if (isEquator && oct >= rad - 0.8) {
          col = RUNE_GLOW;
          mat = 'emissive_rune';
        } else if (dy >= 12) {
          col = RUNE_GLOW;
          mat = 'emissive_rune';
        } else if (isRidge && oct >= rad - 1.0) {
          col = (dx + y) % 2 === 0 ? EMERALD_BRIGHT : CYAN_BRIGHT;
          mat = 'emissive_rune';
        } else if (dx + dz > 0) {
          col = dy < 6 ? EMERALD_MAIN : CYAN_MAIN;
        } else {
          col = dy < 6 ? EMERALD_DEEP : CYAN_DEEP;
        }
        setVox(cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // =========================================================================
  // 5. 顶部微裂分节浮空碑冠 + 竖向导能柱串联 (y = 78..107)
  // =========================================================================
  // 中央竖向导能能量柱（贯穿两道微裂悬浮缝隙，保证单连通且视觉具磁悬浮感）
  for (let y = 77; y <= 94; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        const isRod = Math.abs(dx) === 1 && Math.abs(dz) === 1;
        const isCore = Math.abs(dx) + Math.abs(dz) <= 1;
        if (isCore) {
          const glow = y % 3 === 0 ? RUNE_GLOW : y % 2 === 0 ? CYAN_BRIGHT : EMERALD_BRIGHT;
          setVox(cx + dx, y, cz + dz, glow, 'emissive_rune');
        } else if (isRod) {
          setVox(cx + dx, y, cz + dz, y % 4 === 0 ? BRONZE_GILT : BRONZE_MAIN, 'metallic_forged');
        }
      }
    }
  }

  // 第一悬浮分节碑冠 (y = 81..88，与下檐口留出 3 格磁悬浮裂隙 y = 78..80)
  for (let y = 81; y <= 88; y++) {
    const hw = Math.round(9 - ((y - 81) / 7) * 2);
    const hd = Math.round(7 - ((y - 81) / 7) * 1.5);
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        if (Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const isEdge = Math.abs(dx) === hw || Math.abs(dz) === hd;
        if ((y === 81 || y === 88) && isEdge) {
          setVox(cx + dx, y, cz + dz, BRONZE_MAIN, 'metallic_forged');
        } else if (y === 84 && isEdge && (dx === 0 || dz === 0)) {
          setVox(cx + dx, y, cz + dz, CYAN_BRIGHT, 'emissive_rune');
        } else {
          setVox(cx + dx, y, cz + dz, isEdge ? CAP_STONE : ashlarTone(cx + dx, y, cz + dz, BASALT_DEEP, BASALT_MAIN, BASALT_LIGHT), 'stone_basalt');
        }
      }
    }
  }

  // 第二悬浮分节方尖碑顶锥 (y = 92..107，与下分节留出 3 格磁悬浮裂隙 y = 89..91)
  for (let y = 92; y <= 107; y++) {
    const t = (y - 92) / 15;
    const hw = y === 107 ? 0 : Math.max(1, Math.round(6.5 * (1 - t)));
    const hd = y === 107 ? 0 : Math.max(1, Math.round(5.5 * (1 - t)));
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        if (hw >= 2 && hd >= 2 && Math.abs(dx) === hw && Math.abs(dz) === hd) continue;
        const isApex = y >= 103;
        const isBottomRim = y === 92 && (Math.abs(dx) === hw || Math.abs(dz) === hd);
        const isRuneVein = (dx === 0 || dz === 0) && y >= 95 && y <= 101 && (Math.abs(dx) === hw || Math.abs(dz) === hd);

        if (isApex) {
          setVox(cx + dx, y, cz + dz, y >= 106 ? RUNE_GLOW : BRONZE_GILT, y >= 106 ? 'emissive_rune' : 'metallic_forged');
        } else if (isBottomRim) {
          setVox(cx + dx, y, cz + dz, BRONZE_GILT, 'metallic_forged');
        } else if (isRuneVein) {
          setVox(cx + dx, y, cz + dz, y % 2 === 0 ? EMERALD_BRIGHT : CYAN_BRIGHT, 'emissive_rune');
        } else {
          setVox(cx + dx, y, cz + dz, ashlarTone(cx + dx, y, cz + dz, BASALT_DEEP, BASALT_MAIN, CAP_STONE), 'stone_basalt');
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
