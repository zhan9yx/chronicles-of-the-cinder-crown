import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_woodshadow_twin_huntknife';

// 林影双猎刀 — 便携主副成对猎刀组（VS = 1/128 m/voxel，总高约 0.7969 m，无底座交叠贴地）
const DIM_X = 50;
const DIM_Y = 106;
const DIM_Z = 18;
const VS = 1 / 128; // 0.0078125 m/voxel

export const atomicSpec = {
  version: 1,
  item: {
    tags: [
      'weapon',
      'hunting_blade',
      'twin_blades',
      'ranger',
      'dual_wield',
      'emerald_bough',
      'provenance',
      'portable_weapon_tool',
    ],
    mounts: [
      {
        kind: 'display',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.2422, 0.7969, 0.0703],
      },
      {
        kind: 'surface',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.2422, 0.7969, 0.0703],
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
  const cx = 25;
  const cz = 9;

  // 立即求值的 19 色材质色板（暗青碳钢 / 紫铜铆饰 / 鹿角箍首 / 胡桃木贴片 / 林影翠玉 / 暗革束带）
  const EDGE_BRIGHT = paint('metal', 0xecf2ee)(0, 0, 0);
  const STEEL_LIGHT = paint('metal', 0xb6c7be)(0, 0, 0);
  const FOREST_STEEL = paint('metal', 0x6f857b)(0, 0, 0);
  const CARBON_DARK = paint('metal', 0x364740)(0, 0, 0);
  const CARBON_DEEP = paint('metal', 0x202b27)(0, 0, 0);

  const COPPER_BRIGHT = paint('metal', 0xe38f5b)(0, 0, 0);
  const COPPER_MAIN = paint('metal', 0xc87446)(0, 0, 0);
  const COPPER_DEEP = paint('metal', 0x824424)(0, 0, 0);

  const ANTLER_LIGHT = paint('ashlar', 0xf2ead8)(0, 0, 0);
  const ANTLER_MAIN = paint('ashlar', 0xe6dcc6)(0, 0, 0);
  const ANTLER_SHADE = paint('ashlar', 0xc4b89e)(0, 0, 0);
  const ANTLER_GROOVE = paint('ashlar', 0x998d75)(0, 0, 0);

  const WALNUT_LIGHT = paint('timber', 0x825736)(0, 0, 0);
  const WALNUT_MAIN = paint('timber', 0x69452a)(0, 0, 0);
  const WALNUT_DARK = paint('timber', 0x472d1a)(0, 0, 0);

  const LEATHER_MAIN = paint('timber', 0x4a2f1d)(0, 0, 0);
  const LEATHER_DARK = paint('timber', 0x2e1c10)(0, 0, 0);

  const EMERALD_GLOW = 0x9ce37d;
  const EMERALD_CORE = 0x4e9c3e;

  const setVox = (x, y, z, col, mat = 'matte_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  // =========================================================================
  // 1. 成对微斜交叠贴地的主副双猎刀（无任何陈列底座，柄首直接于 y = 0 接地）
  //    s = -1: 主长猎刀（带锯齿刀背，自左下斜向右上方，tipY = 101）
  //    s = +1: 副剥皮钩刀（带剥皮钩齿，自右下斜向左上方，tipY = 95）
  // =========================================================================
  for (const s of [-1, 1]) {
    const zBase = cz + s * 2;
    const tipY = s === -1 ? 101 : 95;
    // 在 y = 49 处两刀中心精确交汇于 cx
    const axisX = (y) => cx + s * (12.0 - (y / 49.0) * 12.0);

    // 1a. 鹿角冠首柄尾与紫铜底盖 (y = 0..7，自然贴地 y = 0)
    for (let y = 0; y <= 7; y++) {
      const gx = Math.round(axisX(y));
      const rx = y === 0 ? 2.4 : y <= 3 ? 3.2 : 2.6;
      const rz = y === 0 ? 2.0 : y <= 3 ? 2.5 : 2.1;
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d2 <= 1.02) {
            if (y <= 1) {
              // 紫铜底盖保护鹿角端面
              setVox(gx + dx, y, zBase + dz, Math.abs(dx) >= 2 ? COPPER_DEEP : COPPER_MAIN, 'metallic_forged');
            } else {
              const groove = (dx + y) % 3 === 0 && d2 > 0.55;
              const col = groove ? ANTLER_GROOVE : dz > 0 ? ANTLER_LIGHT : y === 3 ? ANTLER_SHADE : ANTLER_MAIN;
              setVox(gx + dx, y, zBase + dz, col, 'matte_voxel');
            }
          }
        }
      }
    }

    // 1b. 全龙骨胡桃木贴片握柄 + 三枚紫铜铆钉 (y = 7..30)
    for (let y = 7; y <= 30; y++) {
      const gx = Math.round(axisX(y));
      const t = (y - 7) / 23;
      // 符合掌心曲线的微收腰胡桃木贴片
      const hw = Math.round(2.4 + Math.sin(t * Math.PI) * 0.6);
      const isRivetY = y === 12 || y === 19 || y === 26;

      for (let dx = -hw; dx <= hw; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === hw && Math.abs(dz) === 2) continue;
          const isTang = Math.abs(dx) === hw && dz === 0;
          const isRivet = isRivetY && dx === 0 && Math.abs(dz) === 2;
          if (isTang) {
            setVox(gx + dx, y, zBase + dz, CARBON_DARK, 'metallic_forged');
          } else if (isRivet) {
            setVox(gx + dx, y, zBase + dz, COPPER_BRIGHT, 'metallic_forged');
          } else {
            const grain = (y * 2 + dx * 3) % 5;
            const col = grain === 0 ? WALNUT_DARK : grain === 2 ? WALNUT_LIGHT : WALNUT_MAIN;
            setVox(gx + dx, y, zBase + dz, col, 'matte_voxel');
          }
        }
      }
    }

    // 1c. 紫铜护指格挡与鹿角刃根箍 (y = 30..36)
    for (let y = 30; y <= 33; y++) {
      const gx = Math.round(axisX(y));
      // 向刀刃方向伸出微弯紫铜护指
      const xLo = s === -1 ? -4 : -5;
      const xHi = s === -1 ? 5 : 4;
      for (let dx = xLo; dx <= xHi; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) >= 4 && Math.abs(dz) === 2) continue;
          const col = y === 33 ? COPPER_BRIGHT : Math.abs(dx) >= 4 ? COPPER_DEEP : COPPER_MAIN;
          setVox(gx + dx, y, zBase + dz, col, 'metallic_forged');
        }
      }
    }
    // 鹿角刃根箍 (y = 34..36)
    for (let y = 34; y <= 36; y++) {
      const gx = Math.round(axisX(y));
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 3 && Math.abs(dz) === 2) continue;
          const col = y === 36 ? ANTLER_LIGHT : dx === 0 ? ANTLER_SHADE : ANTLER_MAIN;
          setVox(gx + dx, y, zBase + dz, col, 'matte_voxel');
        }
      }
    }

    // 1d. 暗青碳钢单刃猎刀身 (y = 36..tipY)
    //     主刀 (s = -1): 刀背近根部开 4 枚林用锯齿；副刀 (s = +1): 刀背上部开剥皮钩齿
    const bladeLen = tipY - 36;
    const steps = bladeLen * 2;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      const yf = 36 + t * bladeLen;
      const iy = Math.round(yf);
      const bx = axisX(yf);

      // 宽厚渐收猎刀腹线
      const width =
        t < 0.74
          ? 6.4 + Math.sin(t * Math.PI * 1.1) * 1.5
          : Math.max(1.2, 7.2 * Math.pow((1 - t) / 0.26, 0.85));
      const wi = Math.max(1, Math.round(width));

      // 副刀剥皮钩齿缺口 (s === 1, t = 0.68..0.77)
      const gutHookCut = s === 1 && t > 0.68 && t < 0.77 ? 2 : 0;
      // 主刀脊背林用锯齿 (s === -1, t = 0.14..0.34)
      const sawTooth = s === -1 && t > 0.14 && t < 0.34 && iy % 3 === 0 ? -1 : 0;

      // 刃口朝向外侧 (-s 方向，使两刀交错呈张开双翼姿态)，刀背朝向内侧
      const edgeDir = -s;

      for (let i = gutHookCut + sawTooth; i < wi; i++) {
        const px = Math.round(bx + edgeDir * (i - 2.2));
        const fromEdge = wi - 1 - i;
        const hz = fromEdge === 0 ? 0 : fromEdge <= 2 ? 1 : 2;
        const isFuller = i === 2 && t > 0.12 && t < 0.66;

        for (let dz = -hz; dz <= hz; dz++) {
          if (isFuller && Math.abs(dz) === hz && hz >= 2) continue;
          let col;
          if (fromEdge === 0 || (gutHookCut > 0 && i === gutHookCut)) {
            col = EDGE_BRIGHT;
          } else if (fromEdge <= 2) {
            col = (iy + i) % 3 === 0 ? STEEL_LIGHT : FOREST_STEEL;
          } else if (isFuller) {
            col = CARBON_DEEP;
          } else {
            col = i <= 1 ? CARBON_DEEP : CARBON_DARK;
          }
          setVox(px, iy, zBase + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. 双刃交汇处巡林人束带与双叶紫铜翠玉扣 (y = 46..53, 紧扣双刃确保 100% 6 连通)
  // =========================================================================
  for (let y = 46; y <= 53; y++) {
    const hw = y >= 48 && y <= 51 ? 4 : 3;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.abs(dx) === hw && Math.abs(dz) === 3) continue;
        const isClasp = Math.abs(dx) <= 2 && y >= 48 && y <= 51 && Math.abs(dz) === 3;
        if (isClasp) {
          const isGem = dx === 0 && (y === 49 || y === 50);
          const col = isGem ? EMERALD_CORE : Math.abs(dx) === 2 ? COPPER_DEEP : COPPER_MAIN;
          setVox(cx + dx, y, cz + dz, col, isGem ? 'matte_voxel' : 'metallic_forged');
        } else {
          const isBorder = y === 46 || y === 53;
          setVox(cx + dx, y, cz + dz, isBorder ? COPPER_DEEP : (y + dx) % 2 === 0 ? LEATHER_MAIN : LEATHER_DARK, isBorder ? 'metallic_forged' : 'matte_voxel');
        }
      }
    }
  }
  // 前后双面林影翠玉光核 (emissive_rune)
  for (const sz of [-1, 1]) {
    setVox(cx, 49, cz + sz * 4, EMERALD_GLOW, 'emissive_rune');
    setVox(cx, 50, cz + sz * 4, EMERALD_CORE, 'matte_voxel');
    setVox(cx - 1, 50, cz + sz * 3, COPPER_BRIGHT, 'metallic_forged');
    setVox(cx + 1, 49, cz + sz * 3, COPPER_BRIGHT, 'metallic_forged');
  }

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
