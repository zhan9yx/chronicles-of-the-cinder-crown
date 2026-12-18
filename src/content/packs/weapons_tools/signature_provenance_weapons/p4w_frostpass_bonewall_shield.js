import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_frostpass_bonewall_shield';

// 霜关骨壁盾 — 便携单手大盾（VS = 1/64 m/voxel，总高约 1.0156 m，无底座）
const DIM_X = 38;
const DIM_Y = 70;
const DIM_Z = 24;
const VS = 1 / 64; // 0.015625 m/voxel

export const atomicSpec = {
  version: 1,
  item: {
    tags: [
      'weapon',
      'shield',
      'greatshield',
      'bone_forged',
      'cold_iron',
      'off_hand_shield',
      'provenance',
      'portable_weapon_tool',
    ],
    mounts: [
      {
        kind: 'display',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.4844, 1.0156, 0.2344],
      },
      {
        kind: 'surface',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.4844, 1.0156, 0.2344],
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
  const cx = 19;
  const cz = 10;

  // 立即求值的 19 色材质色板（巨兽宽肋骨 / 寒铁底板 / 冰蓝护心晶 / 羊毛厚毡 / 防寒冬皮）
  const BONE_BRIGHT = paint('ashlar', 0xf7f2e4)(0, 0, 0);
  const BONE_MAIN = paint('ashlar', 0xe3d8c2)(0, 0, 0);
  const BONE_AGED = paint('ashlar', 0xb8aa90)(0, 0, 0);
  const BONE_DEEP = paint('ashlar', 0x8a7d66)(0, 0, 0);

  const FROST_BRIGHT = paint('metal', 0xd8e2ed)(0, 0, 0);
  const FROST_STEEL = paint('metal', 0xbac6d4)(0, 0, 0);
  const COLD_IRON = paint('metal', 0x6c7a8a)(0, 0, 0);
  const DARK_IRON = paint('metal', 0x45505e)(0, 0, 0);
  const BLACK_IRON = paint('metal', 0x28303a)(0, 0, 0);

  const ICE_GLOW = 0x99e6ff;
  const ICE_CORE = 0x3894c9;
  const ICE_DEEP = 0x1d5b85;

  const FELT_LIGHT = paint('thatch', 0x82756b)(0, 0, 0);
  const FELT_MAIN = paint('thatch', 0x6e6259)(0, 0, 0);
  const FELT_DARK = paint('thatch', 0x524841)(0, 0, 0);

  const HIDE_LIGHT = paint('timber', 0x5c4636)(0, 0, 0);
  const HIDE_MAIN = paint('timber', 0x47362b)(0, 0, 0);
  const HIDE_DARK = paint('timber', 0x302620)(0, 0, 0);

  const WOOD_GRIP = paint('timber', 0x694c37)(0, 0, 0);

  const setVox = (x, y, z, col, mat = 'matte_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  const archZAt = (dx) => cz + Math.round((1 - (dx * dx) / (16 * 16)) * 3);

  // =========================================================================
  // 1. 双齿破冰寒铁底钉 (y = 0..5，自然接地 groundOffsetY = 0)
  // =========================================================================
  for (const offX of [-8, 8]) {
    const sx = cx + offX;
    const sz = archZAt(offX);
    for (let y = 0; y <= 5; y++) {
      const hw = y <= 1 ? 0 : y <= 3 ? 1 : 2;
      const hd = y <= 1 ? 0 : 1;
      for (let dx = -hw; dx <= hw; dx++) {
        for (let dz = -hd; dz <= hd; dz++) {
          const isTip = y <= 1 || Math.abs(dx) === hw;
          const col = isTip ? FROST_STEEL : y === 2 ? DARK_IRON : BLACK_IRON;
          setVox(sx + dx, y, sz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. 弧面寒铁底盾、三道横向黑铁铆箍与背衬厚毛毡 (y = 4..56)
  // =========================================================================
  for (let y = 4; y <= 56; y++) {
    const halfW = y < 10 ? 10 + Math.round(((y - 4) / 6) * 5) : 15;
    const isHoop =
      (y >= 14 && y <= 16) ||
      (y >= 31 && y <= 33) ||
      (y >= 48 && y <= 50);

    for (let dx = -halfW; dx <= halfW; dx++) {
      const az = archZAt(dx);
      const adx = Math.abs(dx);
      const isRim = adx >= halfW - 1 || y <= 5 || y >= 55;

      // 背面厚毛毡减震垫 (az - 2..az - 1)，边缘内缩 1 格露铁边
      if (adx <= halfW - 1 && y >= 6 && y <= 54) {
        const quilt = (dx + y) % 4 === 0 || (dx - y) % 4 === 0;
        const feltCol = quilt ? FELT_DARK : (y + dx) % 3 === 0 ? FELT_LIGHT : FELT_MAIN;
        setVox(cx + dx, y, az - 2, feltCol, 'matte_voxel');
        setVox(cx + dx, y, az - 1, FELT_DARK, 'matte_voxel');
      }

      // 主体寒铁盾板 (az..az + 1)
      let plateCol = COLD_IRON;
      if (isRim) {
        const rivet = (adx === halfW - 1 && y % 5 === 0) || (y === 55 && adx % 4 === 0);
        plateCol = rivet ? FROST_BRIGHT : BLACK_IRON;
      } else if (isHoop) {
        plateCol = y % 2 === 0 ? DARK_IRON : BLACK_IRON;
      } else {
        const forged = (dx * 3 + y * 5) % 7;
        plateCol = forged === 0 ? DARK_IRON : forged === 3 ? FROST_STEEL : COLD_IRON;
      }
      setVox(cx + dx, y, az, plateCol, 'metallic_forged');
      setVox(cx + dx, y, az + 1, isRim || isHoop ? BLACK_IRON : plateCol, 'metallic_forged');

      // 横向黑铁加固箍外凸层 (az + 2)
      if (isHoop && adx <= halfW) {
        const isBolt = y === 15 || y === 32 || y === 49;
        const hoopCol = isBolt && adx % 4 === 2 ? FROST_BRIGHT : BLACK_IRON;
        setVox(cx + dx, y, az + 2, hoopCol, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 3. 正面五根荒原巨兽宽肋骨立柱 + 寒铁束箍 + 顶缘外倾防攀骨刺 (y = 7..64)
  // =========================================================================
  const ribOffsets = [-11, -6, 0, 6, 11];
  for (const offX of ribOffsets) {
    const rx = cx + offX;
    const baseZ = archZAt(offX) + 2;
    const isCenter = offX === 0;
    const isInner = Math.abs(offX) === 6;

    // 纵向巨兽宽肋骨主体 (y = 7..55)
    for (let y = 7; y <= 55; y++) {
      const clamped =
        (y >= 14 && y <= 16) ||
        (y >= 31 && y <= 33) ||
        (y >= 48 && y <= 50);

      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = 0; dz <= 2; dz++) {
          // 肋骨截面圆角倒角：前外角略收圆
          if (Math.abs(dx) === 1 && dz === 2 && !clamped) continue;

          if (clamped) {
            const isCenterBolt = dx === 0 && dz === 2 && (y === 15 || y === 32 || y === 49);
            const clampCol = isCenterBolt ? FROST_BRIGHT : dz === 2 ? FROST_STEEL : DARK_IRON;
            setVox(rx + dx, y, baseZ + dz, clampCol, 'metallic_forged');
          } else {
            // 骨节纹理与骨髓纵沟
            const groove = (y + Math.abs(offX)) % 6 === 0 && Math.abs(dx) === 1;
            let boneCol;
            if (groove) {
              boneCol = BONE_DEEP;
            } else if (dz === 2) {
              boneCol = isCenter ? BONE_BRIGHT : BONE_MAIN;
            } else if (dz === 1) {
              boneCol = isCenter ? BONE_MAIN : BONE_AGED;
            } else {
              boneCol = BONE_AGED;
            }
            setVox(rx + dx, y, baseZ + dz, boneCol, 'matte_voxel');
          }
        }
      }
      // 铁箍左右延伸扣爪抓牢盾板
      if (clamped) {
        setVox(rx - 2, y, baseZ, DARK_IRON, 'metallic_forged');
        setVox(rx + 2, y, baseZ, DARK_IRON, 'metallic_forged');
      }
    }

    // 顶缘外倾防攀越锋锐骨刺 (y = 55..60/62/64，向前上方 +z 倾斜)
    const spikeTop = isCenter ? 64 : isInner ? 62 : 60;
    const spikeLen = spikeTop - 55;
    for (let s = 0; s <= spikeLen * 2; s++) {
      const t = s / (spikeLen * 2);
      const sy = Math.round(55 + t * spikeLen);
      const sz = Math.round(baseZ + 1 + t * 3.2);
      const hw = t < 0.45 ? 1 : 0;
      const hd = t < 0.65 ? 1 : 0;
      if (hd === 0 && sy > 55) setVox(rx, sy - 1, sz, BONE_MAIN, 'matte_voxel');
      for (let dx = -hw; dx <= hw; dx++) {
        for (let dz = -hd; dz <= hd; dz++) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1 && t > 0.25) continue;
          const col = t > 0.65 ? BONE_BRIGHT : dz > 0 ? BONE_MAIN : BONE_AGED;
          setVox(rx + dx, sy, sz + dz, col, 'matte_voxel');
        }
      }
    }
  }

  // =========================================================================
  // 4. 盾心寒铁八角护座与冰蓝符文护心晶 (y = 28..36, z = cz + 5..cz + 8)
  // =========================================================================
  const bossZ = archZAt(0) + 3; // cz + 6
  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = -4; dy <= 4; dy++) {
      const manh = Math.abs(dx) + Math.abs(dy);
      if (manh > 5) continue;
      const isOuter = manh === 5 || Math.abs(dx) === 3 || Math.abs(dy) === 4;
      setVox(cx + dx, 32 + dy, bossZ, isOuter ? BLACK_IRON : DARK_IRON, 'metallic_forged');
      if (manh <= 3) {
        setVox(cx + dx, 32 + dy, bossZ + 1, manh === 3 ? FROST_STEEL : BLACK_IRON, 'metallic_forged');
      }
    }
  }
  // 护座四角亮铁铆钉
  for (const sx of [-2, 2]) {
    for (const sy of [-2, 2]) {
      setVox(cx + sx, 32 + sy, bossZ + 1, FROST_BRIGHT, 'metallic_forged');
    }
  }
  // 冰蓝符文晶核 (棱面晶体)
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (Math.abs(dx) + Math.abs(dy) > 2) continue;
      const isCore = dx === 0 && Math.abs(dy) <= 1;
      setVox(cx + dx, 32 + dy, bossZ + 1, isCore ? ICE_CORE : ICE_DEEP, 'matte_voxel');
      if (Math.abs(dx) + Math.abs(dy) <= 1) {
        setVox(cx + dx, 32 + dy, bossZ + 2, isCore ? ICE_GLOW : ICE_CORE, isCore ? 'emissive_rune' : 'matte_voxel');
      }
    }
  }
  setVox(cx, 32, bossZ + 3, ICE_GLOW, 'emissive_rune');

  // =========================================================================
  // 5. 盾背防寒厚皮臂带、铁扣与寒铁木芯握把 (z = cz - 5..cz + 1)
  // =========================================================================
  // 双道冬皮臂带 (y = 23..25 与 y = 39..41)
  for (const sy of [24, 40]) {
    // 臂带左右锚点固定于盾背
    for (const side of [-1, 1]) {
      const ax = cx + side * 6;
      const az = archZAt(side * 6) - 2;
      for (let z = cz - 4; z <= az; z++) {
        for (let dy = -1; dy <= 1; dy++) {
          const isBuckle = side === 1 && z === cz - 3 && dy === 0;
          setVox(ax, sy + dy, z, isBuckle ? FROST_STEEL : HIDE_MAIN, isBuckle ? 'metallic_forged' : 'matte_voxel');
          setVox(ax - side, sy + dy, z, HIDE_DARK, 'matte_voxel');
        }
      }
    }
    // 臂带后桥段 (x = cx - 6..cx + 6, z = cz - 4..cz - 3)
    for (let dx = -6; dx <= 6; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const col = dy === 0 ? HIDE_LIGHT : HIDE_MAIN;
        setVox(cx + dx, sy + dy, cz - 4, col, 'matte_voxel');
        setVox(cx + dx, sy + dy, cz - 3, HIDE_DARK, 'matte_voxel');
      }
    }
    // 臂带中央铁扣
    setVox(cx, sy, cz - 5, FROST_STEEL, 'metallic_forged');
    setVox(cx - 1, sy, cz - 5, DARK_IRON, 'metallic_forged');
    setVox(cx + 1, sy, cz - 5, DARK_IRON, 'metallic_forged');
  }

  // 右侧寒铁包木竖向主握把 (x = cx + 6, y = 24..40, z = cz - 4..cz - 3)
  for (let y = 24; y <= 40; y++) {
    const isRing = y === 27 || y === 32 || y === 37;
    setVox(cx + 6, y, cz - 4, isRing ? FROST_STEEL : WOOD_GRIP, isRing ? 'metallic_forged' : 'matte_voxel');
    setVox(cx + 6, y, cz - 3, isRing ? DARK_IRON : HIDE_DARK, isRing ? 'metallic_forged' : 'matte_voxel');
    setVox(cx + 5, y, cz - 4, isRing ? DARK_IRON : HIDE_MAIN, isRing ? 'metallic_forged' : 'matte_voxel');
  }

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
