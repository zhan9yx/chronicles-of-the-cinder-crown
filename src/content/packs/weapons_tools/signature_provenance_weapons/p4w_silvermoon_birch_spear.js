import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_silvermoon_birch_spear';

// 银月白桦枪 — 便携长杆柳叶翼叉枪（VS = 1/80 m/voxel，总高约 2.20 m，无底座）
const DIM_X = 44;
const DIM_Y = 180;
const DIM_Z = 20;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = {
  version: 1,
  item: {
    tags: [
      'weapon',
      'spear',
      'polearm',
      'veinsilver',
      'emerald_bough',
      'two_hand',
      'provenance',
      'portable_weapon_tool',
    ],
    mounts: [
      {
        kind: 'display',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.4125, 2.2, 0.1375],
      },
      {
        kind: 'surface',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.4125, 2.2, 0.1375],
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
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const cx = 22;
  const cz = 10;

  // 立即求值的 19 色材质色板（脉银高碳钢 / 蜂蜡白桦木 / 翠绿丝绦 / 鎏金缠绳 / 月光翠晶）
  const SILVER_EDGE = paint('metal', 0xf7fbff)(0, 0, 0);
  const VEINSILVER_LIGHT = paint('metal', 0xd4e3f0)(0, 0, 0);
  const VEINSILVER_MID = paint('metal', 0x92a8bd)(0, 0, 0);
  const STEEL_DARK = paint('metal', 0x4f6275)(0, 0, 0);
  const STEEL_DEEP = paint('metal', 0x334150)(0, 0, 0);

  const BIRCH_LIGHT = paint('timber', 0xf2ede0)(0, 0, 0);
  const BIRCH_MAIN = paint('timber', 0xe6decb)(0, 0, 0);
  const BIRCH_SHADE = paint('timber', 0xc9bfa8)(0, 0, 0);
  const BIRCH_BARK = paint('timber', 0x8f8573)(0, 0, 0);

  const EMERALD_BRIGHT = paint('silk', 0x3eb882)(0, 0, 0);
  const EMERALD_MAIN = paint('silk', 0x2c8a60)(0, 0, 0);
  const EMERALD_DEEP = paint('silk', 0x1c593e)(0, 0, 0);

  const GRIP_LIGHT = paint('timber', 0x3e7854)(0, 0, 0);
  const GRIP_MAIN = paint('timber', 0x2b573b)(0, 0, 0);

  const GOLD_BRIGHT = paint('metal', 0xebd06c)(0, 0, 0);
  const GOLD_CORD = paint('metal', 0xc9a84c)(0, 0, 0);
  const GOLD_DEEP = paint('metal', 0x8c6f27)(0, 0, 0);

  const MOON_GLOW = 0xa3fff0;
  const MOON_CORE = 0x48c9b0;

  const setVox = (x, y, z, col, mat = 'timber') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  // =========================================================================
  // 1. 脉银四棱枪尾镦 (butt-spike, y = 0..13，自然接地 groundOffsetY = 0)
  // =========================================================================
  for (let y = 0; y <= 13; y++) {
    const r = y <= 1 ? 0.6 : y <= 5 ? 1.5 : y <= 9 ? 2.6 : 2.2;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          const isCollar = y === 8 || y === 13;
          const isFacet = Math.abs(dx) === Math.abs(dz);
          let col;
          if (isCollar) {
            col = y === 8 ? GOLD_BRIGHT : GOLD_CORD;
          } else if (y <= 3) {
            col = SILVER_EDGE;
          } else {
            col = isFacet ? VEINSILVER_LIGHT : VEINSILVER_MID;
          }
          setVox(cx + dx, y, cz + dz, col, isCollar ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 2. 蜂蜡抛光白桦木枪杆 + 双段翠绿缠革金绳握区 (y = 14..122)
  // =========================================================================
  for (let y = 14; y <= 122; y++) {
    const inLowerGrip = y >= 36 && y <= 58;
    const inUpperGrip = y >= 78 && y <= 99;
    const inGrip = inLowerGrip || inUpperGrip;
    const r = inGrip ? 2.3 : 1.95;
    const ri = Math.ceil(r);

    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > r + 0.1) continue;

        if (inGrip) {
          const isEndRing = y === 36 || y === 58 || y === 78 || y === 99;
          const isSpiralGold = ((y + dx + dz) % 4 === 0) && d >= 1.5;
          if (isEndRing) {
            setVox(cx + dx, y, cz + dz, d > 1.7 ? GOLD_BRIGHT : GOLD_CORD, 'brass');
          } else if (isSpiralGold) {
            setVox(cx + dx, y, cz + dz, GOLD_CORD, 'brass');
          } else {
            const rib = (y + dx) % 2 === 0;
            setVox(cx + dx, y, cz + dz, rib ? GRIP_LIGHT : GRIP_MAIN, 'fur');
          }
        } else {
          // 白桦木皮特有横向皮孔纹与蜂蜡温润木纹
          const lenticel = y % 13 === 0 && Math.abs(dx) <= 1 && dz > 0;
          const lenticel2 = (y + 6) % 15 === 0 && dx < 0 && Math.abs(dz) <= 1;
          const shade = (y + dx * 2) % 7 === 0;
          const col = lenticel || lenticel2
            ? BIRCH_BARK
            : shade
              ? BIRCH_SHADE
              : dx + dz > 0
                ? BIRCH_LIGHT
                : BIRCH_MAIN;
          setVox(cx + dx, y, cz + dz, col, 'timber');
        }
      }
    }
  }

  // 枪杆装饰性脉银束环 (y = 67..69)
  for (let y = 67; y <= 69; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dz) <= 2.45) {
          const col = y === 68 ? GOLD_CORD : VEINSILVER_LIGHT;
          setVox(cx + dx, y, cz + dz, col, y === 68 ? 'brass' : 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 3. 枪颈金线束领与四股垂落翠绿丝穗 (y = 104..124，100% 6 连通贴合枪颈)
  // =========================================================================
  for (let y = 119; y <= 124; y++) {
    const r = y >= 122 ? 3.2 : 2.7;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) <= r + 0.1) {
          const col = y === 123 ? GOLD_BRIGHT : (dx + dz) % 2 === 0 ? GOLD_CORD : GOLD_DEEP;
          setVox(cx + dx, y, cz + dz, col, 'brass');
        }
      }
    }
  }

  // 四股饱满翠绿丝穗自金线束领垂落 (y = 105..121)，每格均与上一格共享边实现 100% 6 连通
  const tasselLocks = [
    { ox: -3, oz: 1, len: 16 },
    { ox: 3, oz: -1, len: 15 },
    { ox: -1, oz: -3, len: 14 },
    { ox: 1, oz: 3, len: 15 },
  ];
  for (const lock of tasselLocks) {
    let prevX = cx + Math.sign(lock.ox) * Math.max(1, Math.abs(lock.ox) - 1);
    let prevZ = cz + Math.sign(lock.oz) * Math.max(1, Math.abs(lock.oz) - 1);
    for (let i = 0; i <= lock.len; i++) {
      const y = 121 - i;
      const out = i >= 3 && i <= lock.len - 2 ? 1 : 0;
      const tx = cx + lock.ox + (Math.abs(lock.ox) >= 2 ? Math.sign(lock.ox) * out : 0);
      const tz = cz + lock.oz + (Math.abs(lock.oz) >= 2 ? Math.sign(lock.oz) * out : 0);
      const isTip = i === lock.len;
      const col = isTip ? GOLD_CORD : i % 3 === 0 ? EMERALD_BRIGHT : i % 3 === 1 ? EMERALD_MAIN : EMERALD_DEEP;

      setVox(tx, y, tz, col, isTip ? 'brass' : 'silk');
      // 保留前一步的 (prevX, y, prevZ) 作为正交桥，确保 100% 6 连通
      if (tx !== prevX || tz !== prevZ) {
        setVox(prevX, y, prevZ, EMERALD_MAIN, 'silk');
      }
      // 丝穗根部与中段双格厚实垂感
      if (i <= 10) {
        const innerX = cx + Math.sign(lock.ox) * Math.max(1, Math.abs(lock.ox) - 1);
        const innerZ = cz + Math.sign(lock.oz) * Math.max(1, Math.abs(lock.oz) - 1);
        setVox(innerX, y, tz, i % 2 === 0 ? EMERALD_MAIN : EMERALD_DEEP, 'silk');
        setVox(tx, y, innerZ, EMERALD_DEEP, 'silk');
      }
      prevX = tx;
      prevZ = tz;
    }
  }

  // =========================================================================
  // 4. 脉银枪銎护座、月光翠晶宝石与双侧新月挡叉 (y = 123..138)
  // =========================================================================
  for (let y = 123; y <= 132; y++) {
    const hw = y >= 125 && y <= 130 ? 4 : 3;
    const hd = y >= 125 && y <= 130 ? 4 : 3;
    for (let dx = -hw; dx <= hw; dx++) {
      for (let dz = -hd; dz <= hd; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - 2) continue;
        const isEdge = Math.abs(dx) === hw || Math.abs(dz) === hd;
        const col = isEdge ? VEINSILVER_LIGHT : y === 127 || y === 128 ? STEEL_DARK : VEINSILVER_MID;
        setVox(cx + dx, y, cz + dz, col, 'forged_metal');
      }
    }
  }

  // 前后双面月光翠晶护心珠 (y = 126..129, z = cz ± 4..5)
  for (const s of [-1, 1]) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const isCore = dx === 0 && dy === 0;
        const isCorner = Math.abs(dx) === 1 && Math.abs(dy) === 1;
        if (isCorner) {
          setVox(cx + dx, 128 + dy, cz + s * 4, GOLD_DEEP, 'brass');
        } else {
          setVox(cx + dx, 128 + dy, cz + s * 4, isCore ? MOON_CORE : STEEL_DEEP, isCore ? 'glass' : 'forged_metal');
        }
      }
    }
    setVox(cx, 128, cz + s * 5, MOON_GLOW, 'emissive_rune');
  }

  // 双侧新月形脉银挡叉 (crescent wing lugs: x = cx ± 4..cx ± 16, y = 126..138)
  for (const side of [-1, 1]) {
    const wingSteps = 34;
    let prevX = cx + side * 4;
    let prevY = 127;
    for (let i = 0; i <= wingSteps; i++) {
      const t = i / wingSteps;
      const iw = Math.round(cx + side * (4 + t * 12.0));
      const iy = Math.round(126.8 + Math.pow(t, 1.65) * 11.2);
      const thickY = t < 0.55 ? 1 : 0;
      const thickZ = t < 0.5 ? 1 : 0;

      for (let dy = -thickY; dy <= thickY; dy++) {
        for (let dz = -thickZ; dz <= thickZ; dz++) {
          const isOuterEdge = t > 0.72 || dy === thickY;
          const col = isOuterEdge ? SILVER_EDGE : dz === 0 ? VEINSILVER_LIGHT : VEINSILVER_MID;
          setVox(iw, iy + dy, cz + dz, col, 'forged_metal');
        }
      }
      if (iw !== prevX && iy !== prevY) {
        setVox(iw, prevY, cz, VEINSILVER_MID, 'forged_metal');
      }
      prevX = iw;
      prevY = iy;
    }
    // 挡叉根部新月鎏金饰点
    setVox(cx + side * 5, 128, cz + 1, GOLD_BRIGHT, 'brass');
    setVox(cx + side * 5, 128, cz - 1, GOLD_BRIGHT, 'brass');
  }

  // =========================================================================
  // 5. 脉银高碳钢柳叶长锋枪尖（立体起脊棱面 + 亮银锋刃, y = 132..175）
  // =========================================================================
  const bladeY0 = 132;
  const bladeY1 = 175;
  const bladeLen = bladeY1 - bladeY0;

  for (let y = bladeY0; y <= bladeY1; y++) {
    const t = (y - bladeY0) / bladeLen;
    const halfW = t < 0.96 ? Math.max(0.4, Math.sin(Math.pow(t, 0.68) * Math.PI) * 6.5) : 0;
    const hw = Math.round(halfW);
    const maxZ = t < 0.28 ? 3 : t < 0.76 ? 2 : t < 0.93 ? 1 : 0;

    for (let dx = -hw; dx <= hw; dx++) {
      const adx = Math.abs(dx);
      const frac = hw > 0 ? adx / hw : 0;

      let hz = 0;
      if (adx === 0) {
        hz = maxZ;
      } else if (frac < 0.45) {
        hz = Math.max(1, maxZ - 1);
      } else if (frac < 0.80 && maxZ >= 2) {
        hz = 1;
      } else {
        hz = 0;
      }

      for (let dz = -hz; dz <= hz; dz++) {
        let col;
        if (adx === 0 && Math.abs(dz) === hz) {
          col = t < 0.14 ? GOLD_BRIGHT : SILVER_EDGE;
        } else if (adx === hw || t > 0.92) {
          col = SILVER_EDGE;
        } else if (frac >= 0.65) {
          col = VEINSILVER_LIGHT;
        } else if (adx === 1 && t > 0.14 && t < 0.72) {
          col = STEEL_DARK;
        } else {
          const ripple = (y + adx * 2) % 4;
          col = ripple === 0 ? VEINSILVER_LIGHT : VEINSILVER_MID;
        }
        setVox(cx + dx, y, cz + dz, col, col === GOLD_BRIGHT ? 'brass' : 'forged_metal');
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
