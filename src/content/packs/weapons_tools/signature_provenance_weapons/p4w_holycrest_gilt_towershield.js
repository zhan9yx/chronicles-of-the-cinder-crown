import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_holycrest_gilt_towershield';

// 圣冠金塔盾 — 便携全身高塔盾（VS = 1/64 m/voxel，总高约 1.0469 m，无底座）
const DIM_X = 38;
const DIM_Y = 72;
const DIM_Z = 22;
const VS = 1 / 64; // 0.015625 m/voxel

export const atomicSpec = {
  version: 1,
  item: {
    tags: [
      'weapon',
      'shield',
      'towershield',
      'bimetallic',
      'morningstar',
      'off_hand_shield',
      'provenance',
      'portable_weapon_tool',
    ],
    mounts: [
      {
        kind: 'display',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.4844, 1.0469, 0.1875],
      },
      {
        kind: 'surface',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.4844, 1.0469, 0.1875],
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

  // 立即求值的 19 色材质色板（晨星精钢 / 皇室鎏金 / 日轮红晶 / 白橡木胎 / 鞍革臂箍）
  const PLATINUM_BRIGHT = paint('metal', 0xf4f7fc)(0, 0, 0);
  const STEEL_LIGHT = paint('metal', 0xcad3e0)(0, 0, 0);
  const STEEL_MID = paint('metal', 0x8692a3)(0, 0, 0);
  const STEEL_DARK = paint('metal', 0x454e5c)(0, 0, 0);
  const STEEL_DEEP = paint('metal', 0x2d3440)(0, 0, 0);

  const GILT_BRIGHT = paint('metal', 0xfbe07a)(0, 0, 0);
  const GILT_MAIN = paint('metal', 0xebc048)(0, 0, 0);
  const GILT_DEEP = paint('metal', 0x9e7620)(0, 0, 0);
  const GILT_DARK = paint('metal', 0x6b4d12)(0, 0, 0);

  const RUBY_GLOW = 0xff8282;
  const RUBY_CORE = 0xc92c34;
  const RUBY_DEEP = 0x7d161d;

  const OAK_LIGHT = paint('timber', 0xad8a5e)(0, 0, 0);
  const OAK_MAIN = paint('timber', 0x94724a)(0, 0, 0);
  const OAK_DARK = paint('timber', 0x6e5234)(0, 0, 0);

  const LEATHER_LIGHT = paint('timber', 0x78482e)(0, 0, 0);
  const LEATHER_MAIN = paint('timber', 0x5e3824)(0, 0, 0);
  const LEATHER_DARK = paint('timber', 0x331d12)(0, 0, 0);

  const setVox = (x, y, z, col, mat = 'matte_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  const archZAt = (dx) => cz + Math.round((1 - (dx * dx) / (16 * 16)) * 3);

  const halfWidthAt = (y) => {
    if (y < 10) return 10 + Math.round(((y - 4) / 6) * 5);
    if (y <= 55) return 15;
    const u = (y - 55) / 11;
    return Math.max(4, Math.round(15 * Math.cos(u * 1.28)));
  };

  // =========================================================================
  // 1. 三枚接地驻防精钢底齿 (y = 0..4，自然接地 groundOffsetY = 0)
  // =========================================================================
  for (const offX of [-9, 0, 9]) {
    const sx = cx + offX;
    const sz = archZAt(offX);
    for (let y = 0; y <= 4; y++) {
      const hw = y === 0 ? 0 : y <= 2 ? 1 : 2;
      const hd = y <= 1 ? 0 : 1;
      for (let dx = -hw; dx <= hw; dx++) {
        for (let dz = -hd; dz <= hd; dz++) {
          const isEdge = y <= 1 || Math.abs(dx) === hw;
          const col = isEdge ? STEEL_LIGHT : y === 2 ? STEEL_MID : STEEL_DARK;
          setVox(sx + dx, y, sz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. 圣堂拱顶全身塔盾主体：白橡木胎 + 精钢镀面 + 鎏金包边 + 窥视横缝 (y = 4..66)
  // =========================================================================
  for (let y = 4; y <= 66; y++) {
    const halfW = halfWidthAt(y);
    for (let dx = -halfW; dx <= halfW; dx++) {
      const az = archZAt(dx);
      const adx = Math.abs(dx);

      // 窥视横缝开槽 (y = 51..52, |dx| <= 7)
      if (y >= 51 && y <= 52 && adx <= 7) continue;

      const isOuterRim = adx >= halfW - 1 || y <= 5 || y >= 65;
      const isInnerBead = adx === halfW - 2 || y === 6 || y === 64;
      const isCenterSpine = adx === 0;
      const isMidFlute = adx === 1 && y >= 10 && y <= 48;

      // 背层白橡木拼板 (az - 2..az - 1)
      if (adx <= halfW - 1 && y >= 5 && y <= 64) {
        const plankSeam = (dx + 16) % 4 === 0;
        const grain = (y + dx * 2) % 5 === 0;
        const isBackStrap = y === 17 || y === 34 || y === 58;
        if (isBackStrap) {
          setVox(cx + dx, y, az - 2, adx % 4 === 0 ? GILT_MAIN : STEEL_DARK, 'metallic_forged');
          setVox(cx + dx, y, az - 1, STEEL_DEEP, 'metallic_forged');
        } else {
          const oakCol = plankSeam ? OAK_DARK : grain ? OAK_LIGHT : OAK_MAIN;
          setVox(cx + dx, y, az - 2, oakCol, 'matte_voxel');
          setVox(cx + dx, y, az - 1, OAK_DARK, 'matte_voxel');
        }
      }

      // 前层厚钢盾板与鎏金包边 (az..az + 1)
      let faceCol = STEEL_LIGHT;
      if (isOuterRim) {
        const rivet = (adx === halfW - 1 && y % 5 === 0) || (y === 65 && adx % 3 === 0);
        faceCol = rivet ? GILT_BRIGHT : GILT_MAIN;
      } else if (isInnerBead) {
        faceCol = GILT_DEEP;
      } else if (isCenterSpine) {
        faceCol = PLATINUM_BRIGHT;
      } else if (isMidFlute) {
        faceCol = STEEL_MID;
      } else {
        // 细腻拉丝精钢高光带
        const sheen = (y + Math.abs(dx) * 2) % 9;
        faceCol = sheen === 0 ? PLATINUM_BRIGHT : sheen === 4 ? STEEL_MID : STEEL_LIGHT;
      }

      setVox(cx + dx, y, az, isOuterRim ? GILT_DEEP : STEEL_DARK, 'metallic_forged');
      setVox(cx + dx, y, az + 1, faceCol, 'metallic_forged');

      // 外圈鎏金浮雕包边略微凸起 1 层 (az + 2)
      if (isOuterRim && y >= 5) {
        const rimHighlight = (adx === halfW && y % 6 === 0) || y === 66;
        setVox(cx + dx, y, az + 2, rimHighlight ? GILT_BRIGHT : GILT_MAIN, 'metallic_forged');
      }
    }
  }

  // 窥视横缝上下鎏金护眉棱 (y = 49..50 下沿，y = 53..54 上眉檐)
  for (let dx = -9; dx <= 9; dx++) {
    const az = archZAt(dx);
    const adx = Math.abs(dx);
    // 上方外凸挡箭护眉
    setVox(cx + dx, 53, az + 2, adx % 3 === 0 ? GILT_BRIGHT : GILT_MAIN, 'metallic_forged');
    setVox(cx + dx, 54, az + 2, GILT_DEEP, 'metallic_forged');
    if (adx <= 8) {
      setVox(cx + dx, 53, az + 3, GILT_BRIGHT, 'metallic_forged');
    }
    // 下方斜面护沿
    setVox(cx + dx, 50, az + 2, GILT_DEEP, 'metallic_forged');
    setVox(cx + dx, 49, az + 2, GILT_DARK, 'metallic_forged');
  }

  // 拱顶中央圣冠鎏金顶饰 (y = 65..67，增加拱顶辨识度)
  const topZ = archZAt(0) + 1;
  setVox(cx, 66, topZ, GILT_BRIGHT, 'metallic_forged');
  setVox(cx, 66, topZ + 1, GILT_BRIGHT, 'metallic_forged');
  setVox(cx - 1, 66, topZ, GILT_MAIN, 'metallic_forged');
  setVox(cx + 1, 66, topZ, GILT_MAIN, 'metallic_forged');

  // =========================================================================
  // 3. 正面高浮雕：晨星八芒日轮 + 绯红日心宝石 + 五尖圣冠徽章 (y = 20..46)
  // =========================================================================
  const sunY = 30;
  // 八芒日轮金芒（贴合弧面 archZAt(dx) + 2，正交连续）
  const rayDirs = [
    [1, 0, 9],
    [-1, 0, 9],
    [0, 1, 8],
    [0, -1, 10],
    [1, 1, 7],
    [-1, 1, 7],
    [1, -1, 8],
    [-1, -1, 8],
  ];
  for (const [rx, ry, len] of rayDirs) {
    for (let s = 1; s <= len; s++) {
      const px = rx * s;
      const py = sunY + ry * s;
      const az = archZAt(px) + 2;
      const isTip = s >= len - 1;
      const col = isTip ? GILT_BRIGHT : s % 2 === 0 ? GILT_MAIN : GILT_DEEP;
      setVox(cx + px, py, az, col, 'metallic_forged');
      // 对角线正交补齐与加粗基部
      if (rx !== 0 && ry !== 0 && s < len) {
        setVox(cx + px, py - ry, archZAt(px) + 2, GILT_MAIN, 'metallic_forged');
      }
      if (s <= 4 && rx === 0) {
        setVox(cx - 1, py, archZAt(-1) + 2, GILT_MAIN, 'metallic_forged');
        setVox(cx + 1, py, archZAt(1) + 2, GILT_MAIN, 'metallic_forged');
      }
      if (s <= 4 && ry === 0) {
        setVox(cx + px, py - 1, az, GILT_MAIN, 'metallic_forged');
        setVox(cx + px, py + 1, az, GILT_MAIN, 'metallic_forged');
      }
    }
  }

  // 日轮中央八角鎏金护托与绯红日心晶核 (y = 27..33)
  const centerZ = archZAt(0) + 2;
  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = -3; dy <= 3; dy++) {
      const m = Math.abs(dx) + Math.abs(dy);
      if (m > 4) continue;
      const az = archZAt(dx) + 2;
      if (m >= 3) {
        setVox(cx + dx, sunY + dy, az, m === 4 ? GILT_DEEP : GILT_BRIGHT, 'metallic_forged');
      } else {
        setVox(cx + dx, sunY + dy, az, m === 2 ? RUBY_DEEP : RUBY_CORE, 'matte_voxel');
        if (m <= 1) {
          setVox(cx + dx, sunY + dy, az + 1, m === 0 ? RUBY_GLOW : RUBY_CORE, m === 0 ? 'emissive_rune' : 'matte_voxel');
        }
      }
    }
  }
  setVox(cx, sunY, centerZ + 1, RUBY_GLOW, 'emissive_rune');

  // 五尖晨星圣冠高浮雕 (y = 38..46)
  // 冠箍基座 (x = cx - 6..cx + 6, y = 38..40)
  for (let dx = -6; dx <= 6; dx++) {
    const az = archZAt(dx) + 2;
    for (let y = 38; y <= 40; y++) {
      const isGem = y === 39 && (dx === -4 || dx === 0 || dx === 4);
      const col = isGem ? RUBY_CORE : y === 40 ? GILT_BRIGHT : y === 38 ? GILT_DEEP : GILT_MAIN;
      setVox(cx + dx, y, az, col, isGem ? 'matte_voxel' : 'metallic_forged');
      if (Math.abs(dx) <= 4 && y === 39) {
        setVox(cx + dx, y, az + 1, isGem ? RUBY_GLOW : GILT_MAIN, isGem ? 'emissive_rune' : 'metallic_forged');
      }
    }
  }
  // 五枚竖尖圣冠尖刺 (offX = -5, -3, 0, 3, 5)
  const spires = [
    [-5, 43],
    [-3, 44],
    [0, 46],
    [3, 44],
    [5, 43],
  ];
  for (const [sx, topY] of spires) {
    const az = archZAt(sx) + 2;
    for (let y = 41; y <= topY; y++) {
      const isPeak = y === topY;
      setVox(cx + sx, y, az, isPeak ? PLATINUM_BRIGHT : GILT_MAIN, 'metallic_forged');
      if (sx === 0 && y <= 44) {
        setVox(cx - 1, y, az, GILT_DEEP, 'metallic_forged');
        setVox(cx + 1, y, az, GILT_DEEP, 'metallic_forged');
        setVox(cx, y, az + 1, y === 44 ? PLATINUM_BRIGHT : GILT_BRIGHT, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 4. 盾背双道鞍革臂箍、鎏金带扣与精钢竖握把 (z = cz - 4..cz + 1)
  // =========================================================================
  for (const sy of [26, 41]) {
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
        const col = dy === 0 ? LEATHER_LIGHT : LEATHER_MAIN;
        setVox(cx + dx, sy + dy, cz - 4, col, 'matte_voxel');
        setVox(cx + dx, sy + dy, cz - 3, LEATHER_DARK, 'matte_voxel');
      }
    }
    // 臂带中央鎏金扣环
    setVox(cx, sy, cz - 5, GILT_BRIGHT, 'metallic_forged');
    setVox(cx - 1, sy, cz - 5, GILT_DEEP, 'metallic_forged');
    setVox(cx + 1, sy, cz - 5, GILT_DEEP, 'metallic_forged');
  }

  // 右侧精钢竖向主握把 (x = cx + 6, y = 26..41)
  for (let y = 26; y <= 41; y++) {
    const isWrap = y % 2 === 0;
    setVox(cx + 6, y, cz - 4, isWrap ? LEATHER_LIGHT : STEEL_MID, isWrap ? 'matte_voxel' : 'metallic_forged');
    setVox(cx + 6, y, cz - 3, STEEL_DARK, 'metallic_forged');
    setVox(cx + 5, y, cz - 4, isWrap ? LEATHER_DARK : STEEL_DEEP, isWrap ? 'matte_voxel' : 'metallic_forged');
  }

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
