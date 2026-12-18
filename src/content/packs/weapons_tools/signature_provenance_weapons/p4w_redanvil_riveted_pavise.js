import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_redanvil_riveted_pavise';

// 赤砧铆方盾 — 便携坑道重装帕维斯方盾（VS = 1/64 m/voxel，总高约 0.9688 m，无底座）
const DIM_X = 40;
const DIM_Y = 66;
const DIM_Z = 22;
const VS = 1 / 64; // 0.015625 m/voxel

export const atomicSpec = {
  version: 1,
  item: {
    tags: [
      'weapon',
      'shield',
      'pavise',
      'bimetallic',
      'copperanvil',
      'off_hand_shield',
      'provenance',
      'portable_weapon_tool',
    ],
    mounts: [
      {
        kind: 'display',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.5156, 0.9688, 0.2344],
      },
      {
        kind: 'surface',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.5156, 0.9688, 0.2344],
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
  const cx = 20;
  const cz = 10;

  // 立即求值的 19 色材质色板（矮人锻铁 / 锤纹赤铜 / 黄铜铆钉 / 炉火琥珀 / 橡木背板 / 重革臂带）
  const STEEL_BRIGHT = paint('metal', 0xe6e0dc)(0, 0, 0);
  const IRON_LIGHT = paint('metal', 0xa6aab2)(0, 0, 0);
  const IRON_MID = paint('metal', 0x616670)(0, 0, 0);
  const IRON_DARK = paint('metal', 0x3b404a)(0, 0, 0);
  const IRON_DEEP = paint('metal', 0x262930)(0, 0, 0);

  const COPPER_BRIGHT = paint('metal', 0xe07a4f)(0, 0, 0);
  const COPPER_MAIN = paint('metal', 0xc95e36)(0, 0, 0);
  const COPPER_DEEP = paint('metal', 0x82361a)(0, 0, 0);
  const COPPER_DARK = paint('metal', 0x57220f)(0, 0, 0);

  const BRASS_BRIGHT = paint('metal', 0xf7d469)(0, 0, 0);
  const BRASS_MAIN = paint('metal', 0xdba83b)(0, 0, 0);

  const AMBER_GLOW = 0xffe074;
  const AMBER_CORE = 0xe69c28;
  const AMBER_DEEP = 0x9c5c10;

  const OAK_LIGHT = paint('timber', 0x94704c)(0, 0, 0);
  const OAK_MAIN = paint('timber', 0x7d5c3c)(0, 0, 0);
  const OAK_DARK = paint('timber', 0x594028)(0, 0, 0);

  const LEATHER_MAIN = paint('timber', 0x523426)(0, 0, 0);
  const LEATHER_DARK = paint('timber', 0x2b1a13)(0, 0, 0);

  const setVox = (x, y, z, col, mat = 'matte_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  const archZAt = (dx) => cz + Math.round((1 - (dx * dx) / (17 * 17)) * 3);

  // =========================================================================
  // 1. 双齿坑道驻防破岩铁齿 (y = 0..4，自然接地 groundOffsetY = 0)
  // =========================================================================
  for (const offX of [-10, 10]) {
    const sx = cx + offX;
    const sz = archZAt(offX);
    for (let y = 0; y <= 4; y++) {
      const hw = y === 0 ? 0 : y <= 2 ? 1 : 2;
      const hd = y <= 1 ? 0 : 1;
      for (let dx = -hw; dx <= hw; dx++) {
        for (let dz = -hd; dz <= hd; dz++) {
          const isEdge = y <= 1 || Math.abs(dx) === hw;
          const col = isEdge ? IRON_LIGHT : y === 2 ? IRON_MID : IRON_DEEP;
          setVox(sx + dx, y, sz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. 双层锻铁 + 宽赤铜边框重铆帕维斯方盾（含右上角弩枪架射缺口）(y = 4..61)
  // =========================================================================
  for (let y = 4; y <= 61; y++) {
    const halfW = y <= 6 || y >= 59 ? 14 : 16;
    for (let dx = -halfW; dx <= halfW; dx++) {
      // 右上角坑道弩枪架射缺口 (dx = 7..11, y = 55..61)
      if (dx >= 7 && dx <= 11 && y >= 55) continue;

      const az = archZAt(dx);
      const adx = Math.abs(dx);

      const isNotchEdge =
        (y === 54 && dx >= 6 && dx <= 12) ||
        (y >= 54 && (dx === 6 || dx === 12));
      const isCopperFrame =
        adx >= halfW - 2 || y <= 6 || y >= 59 || isNotchEdge;
      const isOuterFrameRim = adx === halfW || y === 4 || y === 61;
      const isCrossBand = Math.abs(y - 32) <= 1 || adx <= 1;

      // 背层橡木厚胎板与横向铁箍 (az - 2..az - 1)
      if (adx <= halfW - 1 && y >= 5 && y <= 60) {
        const isBackStrap = y === 15 || y === 32 || y === 49;
        if (isBackStrap) {
          setVox(cx + dx, y, az - 2, adx % 4 === 0 ? BRASS_MAIN : IRON_DARK, 'metallic_forged');
          setVox(cx + dx, y, az - 1, IRON_DEEP, 'metallic_forged');
        } else {
          const seam = (dx + 16) % 4 === 0;
          const grain = (y * 2 + dx) % 5 === 0;
          const oakCol = seam ? OAK_DARK : grain ? OAK_LIGHT : OAK_MAIN;
          setVox(cx + dx, y, az - 2, oakCol, 'matte_voxel');
          setVox(cx + dx, y, az - 1, OAK_DARK, 'matte_voxel');
        }
      }

      // 前层双层锻铁与赤铜宽边框 (az..az + 1)
      let faceCol = IRON_MID;
      if (isCopperFrame) {
        faceCol = isOuterFrameRim ? COPPER_DEEP : (dx + y) % 5 === 0 ? COPPER_BRIGHT : COPPER_MAIN;
      } else if (isCrossBand) {
        faceCol = (dx + y) % 3 === 0 ? COPPER_DARK : COPPER_DEEP;
      } else {
        const hammer = (dx * 5 + y * 3) % 7;
        faceCol = hammer === 0 ? IRON_LIGHT : hammer === 3 ? IRON_DARK : IRON_MID;
      }

      setVox(cx + dx, y, az, isCopperFrame ? COPPER_DARK : IRON_DEEP, 'metallic_forged');
      setVox(cx + dx, y, az + 1, faceCol, 'metallic_forged');

      // 宽赤铜边框凸起浮雕层 (az + 2)
      if (isCopperFrame) {
        const frameCol = isOuterFrameRim ? COPPER_DEEP : COPPER_MAIN;
        setVox(cx + dx, y, az + 2, frameCol, 'metallic_forged');
      }
    }
  }

  // 四周赤铜边框凸起黄铜圆铆钉
  for (let y = 10; y <= 55; y += 9) {
    for (const dx of [-15, 15]) {
      const az = archZAt(dx) + 2;
      setVox(cx + dx, y, az, BRASS_MAIN, 'metallic_forged');
      setVox(cx + dx, y, az + 1, BRASS_BRIGHT, 'metallic_forged');
    }
  }
  for (const dx of [-11, -5, 0, 5, 11]) {
    setVox(cx + dx, 5, archZAt(dx) + 3, BRASS_BRIGHT, 'metallic_forged');
  }
  for (const dx of [-11, -5, 0, 4]) {
    setVox(cx + dx, 60, archZAt(dx) + 3, BRASS_BRIGHT, 'metallic_forged');
  }

  // 上部矮人炉火信号符文灯槽 (y = 48..51, x = cx - 9..cx + 3)
  for (let dx = -9; dx <= 3; dx++) {
    const az = archZAt(dx) + 2;
    setVox(cx + dx, 51, az, COPPER_DEEP, 'metallic_forged');
    setVox(cx + dx, 48, az, COPPER_DEEP, 'metallic_forged');
    if (dx === -9 || dx === 3) {
      setVox(cx + dx, 49, az, COPPER_MAIN, 'metallic_forged');
      setVox(cx + dx, 50, az, COPPER_MAIN, 'metallic_forged');
    } else {
      const bright = Math.abs(dx + 3) % 3 === 0;
      setVox(cx + dx, 49, az, bright ? AMBER_GLOW : AMBER_CORE, bright ? 'emissive_rune' : 'matte_voxel');
      setVox(cx + dx, 50, az, AMBER_CORE, 'matte_voxel');
    }
  }

  // =========================================================================
  // 3. 盾心高耸立体双角矮人铁砧盾脐 (y = 24..39, z = cz + 4..cz + 8)
  // =========================================================================
  // 3a. 赤铜梯形砧座基台 (y = 24..27, x = cx - 6..cx + 6)
  for (let y = 24; y <= 27; y++) {
    const hw = y <= 25 ? 6 : 5;
    for (let dx = -hw; dx <= hw; dx++) {
      const az = archZAt(dx) + 2;
      for (let dz = 0; dz <= 2; dz++) {
        if (Math.abs(dx) === hw && dz === 2) continue;
        const col = dz === 2 ? COPPER_BRIGHT : y === 24 ? COPPER_DARK : COPPER_DEEP;
        setVox(cx + dx, y, az + dz, col, 'metallic_forged');
      }
    }
  }

  // 3b. 锻铁收腰砧腹 + 中央炉火印记 (y = 28..33, x = cx - 4..cx + 4)
  for (let y = 28; y <= 33; y++) {
    const hw = y === 30 || y === 31 ? 3 : 4;
    for (let dx = -hw; dx <= hw; dx++) {
      const az = archZAt(dx) + 2;
      for (let dz = 0; dz <= 3; dz++) {
        if (Math.abs(dx) === hw && dz === 3) continue;
        const col = dz === 3 ? IRON_MID : dz === 2 ? IRON_DARK : IRON_DEEP;
        setVox(cx + dx, y, az + dz, col, 'metallic_forged');
      }
    }
  }
  // 砧腹中央矮人炉火宝石印
  const waistZ = archZAt(0) + 5;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = 29; dy <= 32; dy++) {
      const isCore = dx === 0 && (dy === 30 || dy === 31);
      setVox(cx + dx, dy, waistZ, isCore ? AMBER_GLOW : AMBER_DEEP, isCore ? 'emissive_rune' : 'matte_voxel');
    }
  }
  setVox(cx, 30, waistZ + 1, AMBER_GLOW, 'emissive_rune');
  setVox(cx, 31, waistZ + 1, AMBER_CORE, 'matte_voxel');

  // 3c. 宽厚淬钢砧面 (y = 34..38, x = cx - 7..cx + 5) + 右侧锥形砧角 (x = cx + 6..cx + 10)
  for (let y = 34; y <= 38; y++) {
    const xMin = y === 38 ? -6 : -7;
    const xMax = y === 38 ? 4 : 5;
    for (let dx = xMin; dx <= xMax; dx++) {
      const az = archZAt(dx) + 2;
      for (let dz = 0; dz <= 4; dz++) {
        if ((dx === xMin || dx === xMax) && dz === 4) continue;
        const isTopFace = y === 38 || dz === 4;
        const col = isTopFace ? STEEL_BRIGHT : dz === 3 ? IRON_LIGHT : IRON_MID;
        setVox(cx + dx, y, az + dz, col, 'metallic_forged');
      }
    }
  }
  // 左侧方尾砧踵小凸角 (x = cx - 9..cx - 8, y = 35..37)
  for (let dx = -9; dx <= -8; dx++) {
    const az = archZAt(dx) + 2;
    for (let y = 35; y <= 37; y++) {
      for (let dz = 0; dz <= 2; dz++) {
        setVox(cx + dx, y, az + dz, y === 37 ? STEEL_BRIGHT : IRON_LIGHT, 'metallic_forged');
      }
    }
  }
  // 右侧锥形砧角 (x = cx + 6..cx + 10, y = 35..37，逐层收尖并紧贴弧面确保 6 连通)
  for (let dx = 6; dx <= 10; dx++) {
    const t = (dx - 6) / 4;
    const az = archZAt(dx) + 2;
    const yLo = t < 0.5 ? 35 : 36;
    const yHi = t < 0.75 ? 37 : 36;
    const zMax = Math.max(1, Math.round(3 - t * 2));
    for (let y = yLo; y <= yHi; y++) {
      for (let dz = 0; dz <= zMax; dz++) {
        const col = dz === zMax || dx >= 9 ? STEEL_BRIGHT : IRON_LIGHT;
        setVox(cx + dx, y, az + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 4. 盾背重型牛皮臂带、黄铜带扣与锻铁握把 (z = cz - 4..cz + 1)
  // =========================================================================
  for (const sy of [24, 39]) {
    for (const side of [-1, 1]) {
      const ax = cx + side * 6;
      const az = archZAt(side * 6) - 2;
      for (let z = cz - 4; z <= az; z++) {
        for (let dy = -1; dy <= 1; dy++) {
          setVox(ax, sy + dy, z, LEATHER_MAIN, 'matte_voxel');
          setVox(ax - side, sy + dy, z, LEATHER_DARK, 'matte_voxel');
        }
      }
    }
    for (let dx = -6; dx <= 6; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        setVox(cx + dx, sy + dy, cz - 4, dy === 0 ? LEATHER_MAIN : LEATHER_DARK, 'matte_voxel');
        setVox(cx + dx, sy + dy, cz - 3, LEATHER_DARK, 'matte_voxel');
      }
    }
    // 中央黄铜卡扣
    setVox(cx, sy, cz - 5, BRASS_BRIGHT, 'metallic_forged');
    setVox(cx - 1, sy, cz - 5, BRASS_MAIN, 'metallic_forged');
    setVox(cx + 1, sy, cz - 5, BRASS_MAIN, 'metallic_forged');
  }

  // 右侧锻铁包革竖向主握把 (x = cx + 6, y = 24..39)
  for (let y = 24; y <= 39; y++) {
    const isBand = y === 27 || y === 32 || y === 36;
    setVox(cx + 6, y, cz - 4, isBand ? COPPER_MAIN : LEATHER_MAIN, isBand ? 'metallic_forged' : 'matte_voxel');
    setVox(cx + 6, y, cz - 3, IRON_DEEP, 'metallic_forged');
    setVox(cx + 5, y, cz - 4, IRON_DARK, 'metallic_forged');
  }

  // 盾背下方折叠式驻地斜撑卡座 (y = 11..15)
  for (let y = 11; y <= 15; y++) {
    const az = archZAt(0) - 2;
    setVox(cx - 2, y, az - 1, IRON_DARK, 'metallic_forged');
    setVox(cx + 2, y, az - 1, IRON_DARK, 'metallic_forged');
    if (y === 13) {
      for (let dx = -2; dx <= 2; dx++) {
        setVox(cx + dx, y, az - 2, COPPER_DEEP, 'metallic_forged');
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
