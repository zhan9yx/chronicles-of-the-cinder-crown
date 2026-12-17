import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_quill_crystal_inkstand';

// 鹅毛笔水晶墨水台 - 工匠珍品黄铜水晶羽毛笔墨水座（VS = 1/128 m/voxel）
const DIM_X = 64;
const DIM_Y = 58;
const DIM_Z = 42;
const VS = 1 / 128; // 0.0078125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'relic_artifact',
      'artisan_craft',
      'quill_inkstand',
      'crystal_inkwell',
      'writing_instrument',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.4141, 0.4297, 0.2344]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.4141, 0.4297, 0.2344]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  role: 'precious_artifact',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_quill_inkstand',
      role: 'inspect_artifact',
      actionId: 'examine_inkstand',
      at: Object.freeze([0, 0.2, 0.24]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // 立即求值的 21 色高工艺色板（胡桃木 / 锻造黄铜与镀金 / 切角水晶 / 实心深靛蓝墨水 / 雪白镶金羽毛）
  const WOOD_DARK = paint('timber', 0x3b2316)(0, 0, 0);
  const WOOD_MID = paint('timber', 0x5c3722)(0, 0, 0);
  const WOOD_WARM = paint('timber', 0x7a4a2d)(0, 0, 0);
  const WOOD_HIGH = paint('timber', 0x99623e)(0, 0, 0);

  const GOLD_BRIGHT = paint('metal', 0xfae08c)(0, 0, 0);
  const BRASS_LIGHT = paint('metal', 0xe6be5c)(0, 0, 0);
  const BRASS_MID = paint('metal', 0xc29238)(0, 0, 0);
  const BRASS_DARK = paint('metal', 0x875f1e)(0, 0, 0);
  const BRASS_SHADE = paint('metal', 0x543910)(0, 0, 0);

  const CRYSTAL_BRIGHT = paint('ashlar', 0xf2fbff)(0, 0, 0);
  const CRYSTAL_CLEAR = paint('ashlar', 0xcfe8f7)(0, 0, 0);
  const CRYSTAL_ICE = paint('ashlar', 0x98c4e0)(0, 0, 0);

  const INK_ABYSS = paint('ashlar', 0x0e1430)(0, 0, 0);
  const INK_INDIGO = paint('ashlar', 0x1a285c)(0, 0, 0);
  const INK_SHEEN = paint('ashlar', 0x2d488f)(0, 0, 0);

  const FEATHER_SNOW = paint('silk', 0xfcfbf7)(0, 0, 0);
  const FEATHER_IVORY = paint('silk', 0xede8dc)(0, 0, 0);
  const FEATHER_SHADE = paint('silk', 0xd1cbbd)(0, 0, 0);
  const QUILL_SHAFT = paint('plaster', 0xf5ecd6)(0, 0, 0);

  const FELT_DEEP = paint('silk', 0x1e2c4a)(0, 0, 0);
  const FELT_MID = paint('silk', 0x2c4066)(0, 0, 0);

  const MAT_MATTE = 'matte_voxel';
  const MAT_METAL = 'metallic_forged';
  const MAT_CRYSTAL = 'translucent_crystal';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_MATTE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // 6 邻接正交桥接，确保羽轴、羽片、铰链与雕花框体严格单连通无孤立体素
  const bridgeOrtho = (x0, y0, z0, x1, y1, z1, col, mat) => {
    let x = Math.round(x0);
    let y = Math.round(y0);
    let z = Math.round(z0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    const tz = Math.round(z1);
    setVox(x, y, z, col, mat);
    while (x !== tx || y !== ty || z !== tz) {
      if (x !== tx) x += x < tx ? 1 : -1;
      else if (y !== ty) y += y < ty ? 1 : -1;
      else if (z !== tz) z += z < tz ? 1 : -1;
      setVox(x, y, z, col, mat);
    }
  };

  // =========================================================================
  // 1. 雕花胡桃木与黄铜双槽墨水台托盘（稳固贴地 y = 0..8，x = 5..57，z = 6..35）
  // =========================================================================
  const xMin = 5;
  const xMax = 57;
  const zMin = 6;
  const zMax = 35;

  // 1a. 底座贴地外框与四隅黄铜卷足（y = 0..1）
  for (let z = zMin; z <= zMax; z++) {
    for (let x = xMin; x <= xMax; x++) {
      const dxEdge = Math.min(x - xMin, xMax - x);
      const dzEdge = Math.min(z - zMin, zMax - z);
      if (dxEdge + dzEdge < 3) continue;

      const isCornerFoot = (dxEdge <= 5 && dzEdge <= 5);
      const isOuterRing = (dxEdge <= 3 || dzEdge <= 3);
      if (isCornerFoot) {
        setVox(x, 0, z, dxEdge <= 1 || dzEdge <= 1 ? BRASS_DARK : BRASS_MID, MAT_METAL);
        setVox(x, 1, z, dxEdge === 0 || dzEdge === 0 ? BRASS_LIGHT : BRASS_MID, MAT_METAL);
      } else if (isOuterRing) {
        setVox(x, 0, z, WOOD_DARK, MAT_MATTE);
        setVox(x, 1, z, WOOD_MID, MAT_MATTE);
      } else {
        setVox(x, 1, z, WOOD_DARK, MAT_MATTE);
      }
    }
  }

  // 1b. 阶梯雕花胡桃木主体台座（y = 2..6）
  for (let y = 2; y <= 6; y++) {
    const inset = y === 2 ? 0 : (y === 3 ? 1 : (y <= 5 ? 2 : 1));
    for (let z = zMin + inset; z <= zMax - inset; z++) {
      for (let x = xMin + inset; x <= xMax - inset; x++) {
        const dxEdge = Math.min(x - (xMin + inset), (xMax - inset) - x);
        const dzEdge = Math.min(z - (zMin + inset), (zMax - inset) - z);
        if (dxEdge + dzEdge < 2) continue;

        const isEdge = dxEdge === 0 || dzEdge === 0;
        let col = WOOD_MID;
        if (y === 6) {
          const inVelvet = x >= xMin + 5 && x <= xMax - 5 && z >= zMin + 4 && z <= 25;
          if (inVelvet) {
            col = ((x + z) & 1) === 0 ? FELT_MID : FELT_DEEP;
          } else {
            col = isEdge ? WOOD_HIGH : WOOD_WARM;
          }
        } else if (y === 3 && isEdge && !isLod1 && ((x + z) % 3 === 0)) {
          col = WOOD_HIGH;
        } else if (y === 2) {
          col = isEdge ? WOOD_WARM : WOOD_DARK;
        } else {
          col = isEdge ? WOOD_WARM : WOOD_MID;
        }
        setVox(x, y, z, col, MAT_MATTE);
      }
    }
  }

  // 1c. 前缘弧形搁笔长凹槽（使用 g.clear() 掏槽，位于 z = 28..31，x = 12..50）
  for (let x = 12; x <= 50; x++) {
    for (let z = 28; z <= 31; z++) {
      g.clear(x, 6, z);
      if (z === 29 || z === 30) {
        g.clear(x, 5, z);
      }
    }
    setVox(x, 4, 29, WOOD_WARM, MAT_MATTE);
    setVox(x, 4, 30, WOOD_WARM, MAT_MATTE);
  }
  // 凹槽两端黄铜笔托小鞍座（x = 18 和 x = 44，y = 5..7）
  for (const bx of [18, 44]) {
    for (let dz = -2; dz <= 2; dz++) {
      const z = 29 + dz;
      setVox(bx, 5, z, BRASS_MID, MAT_METAL);
      if (Math.abs(dz) >= 1) {
        setVox(bx, 6, z, BRASS_LIGHT, MAT_METAL);
      }
      if (Math.abs(dz) === 2) {
        setVox(bx, 7, z, GOLD_BRIGHT, MAT_METAL);
      }
    }
  }

  // 1d. 托盘外圈黄铜雕花护栏、嵌条与四隅小铜珠（y = 6..8）
  for (let z = zMin + 1; z <= zMax - 1; z++) {
    for (let x = xMin + 1; x <= xMax - 1; x++) {
      const dxEdge = Math.min(x - (xMin + 1), (xMax - 1) - x);
      const dzEdge = Math.min(z - (zMin + 1), (zMax - 1) - z);
      if (dxEdge + dzEdge < 2) continue;

      const onRim = dxEdge === 0 || dzEdge === 0;
      const isCorner = dxEdge <= 2 && dzEdge <= 2;
      if (onRim) {
        setVox(x, 7, z, isCorner ? GOLD_BRIGHT : BRASS_MID, MAT_METAL);
        if (z < zMax - 2) {
          const isPost = isCorner || (x % 4 === 0 && dzEdge === 0) || (z % 4 === 0 && dxEdge === 0);
          if (isPost) {
            setVox(x, 8, z, isCorner ? GOLD_BRIGHT : BRASS_LIGHT, MAT_METAL);
          } else if (!isLod1 && ((x + z) & 1) === 0) {
            setVox(x, 8, z, BRASS_DARK, MAT_METAL);
          }
        }
      }
    }
  }

  // 双槽之间的黄铜分界浮雕饰条（x = 32，z = 10..25，y = 6..7）
  for (let z = 10; z <= 25; z++) {
    setVox(32, 6, z, BRASS_MID, MAT_METAL);
    if (!isLod1 || z % 2 === 0) {
      setVox(32, 7, z, z === 17 || z === 18 ? GOLD_BRIGHT : BRASS_LIGHT, MAT_METAL);
    }
  }

  // 左侧墨水瓶八角黄铜底座嵌槽（cx = 19, cz = 17, y = 6..8）
  const inkX = 19;
  const inkZ = 17;
  for (let dx = -9; dx <= 9; dx++) {
    for (let dz = -9; dz <= 9; dz++) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      if (oct >= 7.1 && oct <= 8.6) {
        setVox(inkX + dx, 6, inkZ + dz, BRASS_DARK, MAT_METAL);
        setVox(inkX + dx, 7, inkZ + dz, oct >= 7.9 ? BRASS_LIGHT : BRASS_MID, MAT_METAL);
        if (!isLod1 && (Math.abs(dx) === 8 || Math.abs(dz) === 8) && ((dx + dz) & 1) === 0) {
          setVox(inkX + dx, 8, inkZ + dz, GOLD_BRIGHT, MAT_METAL);
        }
      }
    }
  }

  // =========================================================================
  // 2. 多面体切角水晶墨水瓶（左侧槽位 ix = 19, iz = 17, y = 6..25）
  //    内含实心深靛蓝墨水体素 + 翻开的黄铜铰链瓶盖（纯实体体素）
  // =========================================================================
  for (let y = 6; y <= 21; y++) {
    let rOuter = 7.2;
    if (y === 6) rOuter = 6.2;
    else if (y === 7) rOuter = 6.8;
    else if (y >= 17 && y <= 19) rOuter = 7.2 - (y - 16) * 0.95;
    else if (y >= 20) rOuter = 4.1;

    const rInner = y <= 8 ? 0 : (y <= 16 ? Math.max(0, rOuter - 1.55) : Math.max(0, rOuter - 1.35));
    const span = Math.ceil(rOuter) + 1;

    for (let dx = -span; dx <= span; dx++) {
      for (let dz = -span; dz <= span; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rOuter) continue;

        const isFacetRidge = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1
          || Math.abs(dx) <= 0.5
          || Math.abs(dz) <= 0.5;

        if (y <= 8) {
          const col = oct > rOuter - 1.1 ? CRYSTAL_BRIGHT : (y === 8 ? CRYSTAL_ICE : CRYSTAL_CLEAR);
          setVox(inkX + dx, y, inkZ + dz, col, MAT_CRYSTAL);
        } else if (y <= 16) {
          if (oct >= rInner) {
            const col = isFacetRidge && oct > rOuter - 0.9
              ? CRYSTAL_BRIGHT
              : (dz > 0 ? CRYSTAL_CLEAR : CRYSTAL_ICE);
            setVox(inkX + dx, y, inkZ + dz, col, MAT_CRYSTAL);
          } else {
            let inkCol = INK_INDIGO;
            if (y <= 11) inkCol = INK_ABYSS;
            else if (y === 16) inkCol = (oct < rInner - 1.4 ? INK_SHEEN : INK_INDIGO);
            else if (dz > 1 && dx < 1) inkCol = INK_SHEEN;
            setVox(inkX + dx, y, inkZ + dz, inkCol, MAT_MATTE);
          }
        } else if (oct >= rInner) {
          const col = (y === 17 || isFacetRidge) ? CRYSTAL_BRIGHT : CRYSTAL_CLEAR;
          setVox(inkX + dx, y, inkZ + dz, col, MAT_CRYSTAL);
        }
      }
    }
  }

  // 2b. 黄铜八角瓶颈箍环（y = 20..22）
  for (let y = 20; y <= 22; y++) {
    const rNeckOut = y === 22 ? 4.8 : 4.4;
    const rNeckIn = 2.7;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct >= rNeckIn && oct <= rNeckOut) {
          const col = y === 22
            ? (oct > rNeckOut - 0.9 ? GOLD_BRIGHT : BRASS_LIGHT)
            : (dz > 0 ? BRASS_MID : BRASS_DARK);
          setVox(inkX + dx, y, inkZ + dz, col, MAT_METAL);
        }
      }
    }
  }

  // 确保瓶颈中心蘸墨孔完全贯通至墨面（g.clear）
  for (let y = 17; y <= 22; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.hypot(dx, dz) <= 2.2) {
          g.clear(inkX + dx, y, inkZ + dz);
        }
      }
    }
  }

  // 2c. 后侧黄铜铰链与翻开的穹顶黄铜瓶盖（向 -Z 后仰约 115 度，y = 22..30）
  const hingeZ = inkZ - 4;
  for (let dx = -2; dx <= 2; dx++) {
    setVox(inkX + dx, 22, hingeZ, BRASS_LIGHT, MAT_METAL);
    setVox(inkX + dx, 23, hingeZ, GOLD_BRIGHT, MAT_METAL);
    setVox(inkX + dx, 23, hingeZ - 1, BRASS_MID, MAT_METAL);
  }
  const lidCenterY = 26.2;
  const lidCenterZ = hingeZ - 2.6;
  const tilt = 0.42;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  for (let u = -4; u <= 4; u++) {
    for (let v = -4; v <= 4; v++) {
      const r2d = Math.hypot(u, v);
      if (r2d > 4.2) continue;
      const dome = Math.max(0, 1.8 * (1 - (r2d / 4.3) * (r2d / 4.3)));
      const wy = lidCenterY + v * ct + dome * st;
      const wz = lidCenterZ - v * st - dome * ct;
      const isRim = r2d > 3.2;
      const col = isRim ? GOLD_BRIGHT : (dome > 1.1 ? BRASS_LIGHT : BRASS_MID);
      bridgeOrtho(inkX + u, wy, wz, inkX + u, wy, wz + 0.8, col, MAT_METAL);
    }
  }
  bridgeOrtho(inkX, 26, lidCenterZ - 1, inkX, 27, lidCenterZ - 3, BRASS_LIGHT, MAT_METAL);
  setVox(inkX, 27, lidCenterZ - 3, GOLD_BRIGHT, MAT_METAL);
  setVox(inkX, 28, lidCenterZ - 3, GOLD_BRIGHT, MAT_METAL);

  // =========================================================================
  // 3. 右侧斜角黄铜笔座（px = 44, pz = 18, y = 6..18）
  // =========================================================================
  const penBaseX = 44;
  const penBaseZ = 18;

  for (let y = 6; y <= 10; y++) {
    const r = y <= 7 ? 6.4 : (y === 8 ? 5.6 : (y === 9 ? 4.5 : 3.6));
    const span = Math.ceil(r) + 1;
    for (let dx = -span; dx <= span; dx++) {
      for (let dz = -span; dz <= span; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > r) continue;
        const isRim = oct > r - 1.05;
        let col = BRASS_MID;
        if (y === 7 && isRim) col = GOLD_BRIGHT;
        else if (y === 10 || (isRim && dz > 0)) col = BRASS_LIGHT;
        else if (dz < -1) col = BRASS_DARK;
        setVox(penBaseX + dx, y, penBaseZ + dz, col, MAT_METAL);
      }
    }
  }

  for (let y = 10; y <= 18; y++) {
    const t = (y - 10) / 8;
    const cxTube = penBaseX - 1.2 + t * 2.6;
    const czTube = penBaseZ + 0.5 - t * 1.1;
    const rOuter = y === 18 ? 3.2 : (2.7 - t * 0.35);
    const rInner = y >= 13 ? 1.45 : 0;

    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter || r < rInner) continue;
        const col = y === 18
          ? GOLD_BRIGHT
          : (y === 14 ? BRASS_SHADE : (dz > 0 ? BRASS_LIGHT : BRASS_MID));
        setVox(cxTube + dx, y, czTube + dz, col, MAT_METAL);
      }
    }
  }

  // =========================================================================
  // 4. 修长雪白镶金羽毛鹅毛笔（插在斜角铜笔座中，y = 12..54）
  // =========================================================================
  const quillPoint = (t) => {
    const x = 43.2 + t * 10.6 + Math.sin(t * Math.PI) * 1.8;
    const y = 12.0 + t * 41.5;
    const z = 18.4 - t * 3.8 - Math.sin(t * Math.PI) * 1.2;
    return [x, y, z];
  };

  let prevShaft = null;
  const shaftSteps = isLod1 ? 48 : 72;
  for (let i = 0; i <= shaftSteps; i++) {
    const t = i / shaftSteps;
    const [qx, qy, qz] = quillPoint(t);
    const ix = Math.round(qx);
    const iy = Math.round(qy);
    const iz = Math.round(qz);

    const isNibCollar = t <= 0.24;
    const col = isNibCollar
      ? (t > 0.17 ? GOLD_BRIGHT : BRASS_LIGHT)
      : (t < 0.34 && (i % 4 === 0) ? GOLD_BRIGHT : QUILL_SHAFT);
    const mat = isNibCollar || (t < 0.34 && (i % 4 === 0)) ? MAT_METAL : MAT_MATTE;

    if (prevShaft) {
      bridgeOrtho(prevShaft[0], prevShaft[1], prevShaft[2], ix, iy, iz, col, mat);
    } else {
      setVox(ix, iy, iz, col, mat);
    }
    prevShaft = [ix, iy, iz];

    if (t >= 0.12 && t <= 0.24) {
      const rCollar = t >= 0.18 && t <= 0.21 ? 1.55 : 1.2;
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.hypot(dx, dz) <= rCollar) {
            const cCol = (dx + dz >= 0) ? GOLD_BRIGHT : BRASS_MID;
            setVox(ix + dx, iy, iz + dz, cCol, MAT_METAL);
          }
        }
      }
    }
  }

  // 4b. 修长雪白镶金羽片（每条羽枝从羽轴正交桥接向外伸展，确保零浮空体素）
  const vaneSteps = isLod1 ? 36 : 64;
  for (let i = 0; i <= vaneSteps; i++) {
    const u = i / vaneSteps;
    const t = 0.26 + u * 0.73;
    const [sx, sy, sz] = quillPoint(t);

    const env = Math.sin(Math.pow(u, 0.72) * Math.PI);
    const wLeft = Math.max(0.6, env * 5.8);
    const wRight = Math.max(0.6, env * 3.8);

    const inNotchLeft = !isLod1 && (
      (u > 0.34 && u < 0.38) || (u > 0.64 && u < 0.68)
    );
    const inNotchRight = !isLod1 && (u > 0.48 && u < 0.52);

    const vx = -0.84;
    const vz = 0.54;

    let prevL = [sx, sy, sz];
    const maxL = Math.ceil(wLeft);
    for (let k = 1; k <= maxL; k++) {
      if (inNotchLeft && k > wLeft * 0.55) break;
      const frac = k / Math.max(1, wLeft);
      const px = sx + vx * k;
      const py = sy + frac * 1.4;
      const pz = sz + vz * k - frac * frac * 1.1;

      const isGoldEdge = frac > 0.82 && (u > 0.12 && u < 0.92);
      const isGoldVein = !isLod1 && Math.abs(frac - 0.45) < 0.12 && (i % 7 === 0);
      let col = FEATHER_SNOW;
      let mat = MAT_MATTE;
      if (isGoldEdge || isGoldVein) {
        col = frac > 0.9 ? GOLD_BRIGHT : BRASS_LIGHT;
        mat = MAT_METAL;
      } else if (frac > 0.58) {
        col = FEATHER_IVORY;
      }
      bridgeOrtho(prevL[0], prevL[1], prevL[2], px, py, pz, col, mat);
      prevL = [px, py, pz];
      if (k <= wLeft * 0.7) {
        setVox(px, py, pz - 1, FEATHER_SHADE, MAT_MATTE);
      }
    }

    let prevR = [sx, sy, sz];
    const maxR = Math.ceil(wRight);
    for (let k = 1; k <= maxR; k++) {
      if (inNotchRight && k > wRight * 0.52) break;
      const frac = k / Math.max(1, wRight);
      const px = sx - vx * k;
      const py = sy - frac * 0.9;
      const pz = sz - vz * k - frac * frac * 0.8;

      const isGoldEdge = frac > 0.78 && (u > 0.15 && u < 0.90);
      let col = FEATHER_IVORY;
      let mat = MAT_MATTE;
      if (isGoldEdge) {
        col = GOLD_BRIGHT;
        mat = MAT_METAL;
      } else if (frac < 0.45) {
        col = FEATHER_SNOW;
      } else {
        col = FEATHER_SHADE;
      }
      bridgeOrtho(prevR[0], prevR[1], prevR[2], px, py, pz, col, mat);
      prevR = [px, py, pz];
    }
  }

  // =========================================================================
  // 5. 用 g.clear() 雕出底座底面中心浅凹（保留稳固贴地外环与四隅铜足，y = 0）
  // =========================================================================
  for (let x = xMin + 8; x <= xMax - 8; x++) {
    for (let z = zMin + 6; z <= zMax - 6; z++) {
      g.clear(x, 0, z);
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
