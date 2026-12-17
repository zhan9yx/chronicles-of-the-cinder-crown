import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_clarity_mana_draught';

// 澄明魔力秘饮瓶 — 炼金珍品蓝晶魔力药水（VS = 1/128 m/voxel，高约 0.52 m，宽约 0.23 m）
const DIM_X = 44;
const DIM_Y = 68;
const DIM_Z = 44;
const VS = 1 / 128; // 0.0078125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'relic_artifact',
      'alchemy_elixir',
      'mana_potion',
      'clarity_draught',
      'crystal_flask',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.2266, 0.5156, 0.2578]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.2266, 0.5156, 0.2578]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'alchemy_elixir',
  role: 'precious_artifact',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_clarity_mana_draught',
      role: 'inspect_artifact',
      actionId: 'examine_elixir',
      at: Object.freeze([0, 0.24, 0.24]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 22;
  const cz = 22;

  // 立即求值的 20 色材质色板（六棱水晶瓶壁与菱形瓶塞 / 湛蓝月白实体药液 / 星辉荧光内芯 / 锻铜星月托座 / 绀蓝珐琅）
  const CRYSTAL_BRIGHT = paint('ashlar', 0xf0f9ff)(0, 0, 0);
  const CRYSTAL_CLEAR = paint('ashlar', 0xcce8ff)(0, 0, 0);
  const CRYSTAL_BLUE = paint('ashlar', 0x99cbf2)(0, 0, 0);
  const CRYSTAL_SHADE = paint('ashlar', 0x6ba6d9)(0, 0, 0);

  const MANA_ABYSS = paint('ashlar', 0x102c66)(0, 0, 0);
  const MANA_COBALT = paint('ashlar', 0x1a4ca3)(0, 0, 0);
  const MANA_AZURE = paint('ashlar', 0x2b75d4)(0, 0, 0);
  const MANA_SKY = paint('ashlar', 0x62aaf0)(0, 0, 0);
  const MANA_PALE = paint('ashlar', 0xbde0ff)(0, 0, 0);

  const GLOW_CORE = 0xf7fcff;
  const GLOW_MOON = 0xd4f0ff;
  const GLOW_ICE = 0x78d2ff;
  const GLOW_AZURE = 0x2ea0ff;

  const BRONZE_BRIGHT = paint('metal', 0xf0c975)(0, 0, 0);
  const BRONZE_GOLD = paint('metal', 0xcf9b42)(0, 0, 0);
  const BRONZE_MID = paint('metal', 0x9c6b27)(0, 0, 0);
  const BRONZE_DARK = paint('metal', 0x694516)(0, 0, 0);
  const BRONZE_SHADE = paint('metal', 0x422a0c)(0, 0, 0);

  const ENAMEL_NAVY = paint('ashlar', 0x18254a)(0, 0, 0);
  const ENAMEL_MID = paint('ashlar', 0x2d437a)(0, 0, 0);

  const MAT_MATTE = 'matte_voxel';
  const MAT_CRYSTAL = 'translucent_crystal';
  const MAT_BRONZE = 'metallic_forged';
  const MAT_RUNE = 'emissive_rune';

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

  // 六棱切面距离函数
  const hexDist = (dx, dz) => Math.max(
    Math.abs(dx),
    Math.abs(dx * 0.5 + dz * 0.8660254),
    Math.abs(dx * 0.5 - dz * 0.8660254)
  );

  // 6 邻接正交桥接，防止星月托臂与细颈铜环出现孤立体素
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

  // 泪滴棱面细颈水晶瓶外径剖面（y = 6..49）
  const teardropRadiusAt = (y) => {
    if (y < 6) return 8.0;
    if (y <= 18) {
      // 泪滴圆润饱满下腹
      const t = (y - 6) / 12;
      return 6.8 + Math.sin(t * Math.PI * 0.54) * 6.9;
    }
    if (y <= 36) {
      // 泪滴平滑收束至纤细瓶颈
      const t = (y - 18) / 18;
      return 13.7 - Math.pow(t, 1.15) * 9.5;
    }
    if (y <= 46) {
      // 细长优雅瓶颈
      const t = (y - 36) / 10;
      return 4.2 - Math.sin(t * Math.PI) * 0.45;
    }
    // 瓶口六棱微翻唇
    const t = (y - 46) / 3;
    return 4.2 + t * 1.6;
  };

  // 1. 锻铜星月托座（稳固贴地 y = 0..17，六芒星底盘 + 绀蓝珐琅镶圈 + 四向上弯星月托臂，metallic_forged）
  for (let y = 0; y <= 7; y++) {
    const rBase = y <= 2
      ? 12.2 - y * 0.7
      : (y <= 5 ? 10.6 - (y - 2) * 0.85 : 8.2 + (y - 5) * 0.65);
    const rr = Math.ceil(rBase + 2);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const dHex = hexDist(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 底座外缘 6 向星角微凸
        const starTip = y <= 2 ? Math.max(0, Math.cos(ang * 6)) * 1.4 : 0;
        if (dHex > rBase + starTip) continue;
        if (y >= 5 && dHex < rBase - 2.4) continue;

        let col = BRONZE_MID;
        let mat = MAT_BRONZE;
        if (y === 0) {
          col = BRONZE_SHADE;
        } else if (y === 3 && dHex > rBase - 1.6 && dHex < rBase - 0.3) {
          // 底座腰部绀蓝珐琅细圈
          col = ENAMEL_NAVY;
          mat = MAT_MATTE;
        } else if (y === 2 || y === 7 || starTip > 0.85) {
          col = BRONZE_BRIGHT;
        } else if (dHex > rBase - 1.5) {
          col = BRONZE_GOLD;
        } else {
          col = BRONZE_DARK;
        }
        setVox(cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // 四向弧形锻铜新月抱臂（从底座 y = 4 沿泪滴下腹向上轻抱至 y = 18）
  for (let arm = 0; arm < 4; arm++) {
    const baseAng = (arm * Math.PI) / 2;
    const ca = Math.cos(baseAng);
    const sa = Math.sin(baseAng);
    let prev = null;
    for (let s = 0; s <= 36; s++) {
      const t = s / 36;
      const py = 4 + t * 15;
      const rSurf = teardropRadiusAt(py) + 0.55;
      const hScale = hexDist(ca, sa);
      const px = cx + (ca / hScale) * rSurf;
      const pz = cz + (sa / hScale) * rSurf;
      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      if (prev) {
        bridgeOrtho(prev[0], prev[1], prev[2], ix, iy, iz, BRONZE_GOLD, MAT_BRONZE);
      }
      prev = [ix, iy, iz];
      setVox(ix, iy, iz, t > 0.65 ? BRONZE_BRIGHT : BRONZE_GOLD, MAT_BRONZE);
      // 托臂侧向新月双翼（中下段较宽，向上收成弯月尖角）
      const wingW = t < 0.7 ? 1 : 0;
      if (wingW > 0) {
        const tx = Math.round(-sa);
        const tz = Math.round(ca);
        setVox(ix + tx, iy, iz + tz, t < 0.3 ? BRONZE_DARK : BRONZE_MID, MAT_BRONZE);
        setVox(ix - tx, iy, iz - tz, t < 0.3 ? BRONZE_DARK : BRONZE_MID, MAT_BRONZE);
      }
    }
  }

  // 2. 六棱泪滴细颈水晶瓶（translucent_crystal）+ 瓶内实心雕刻湛蓝与月白星辉魔力药液
  for (let y = 6; y <= 49; y++) {
    const rOut = teardropRadiusAt(y);
    const wallThick = y >= 35 ? 1.45 : 1.85;
    const rIn = Math.max(1.8, rOut - wallThick);
    const rr = Math.ceil(rOut + 1);

    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const d = hexDist(dx, dz);
        if (d > rOut) continue;

        const x = cx + dx;
        const z = cz + dz;
        const ang = Math.atan2(dz, dx);

        if (d >= rIn || y <= 7) {
          // 六棱切面透明水晶瓶壁（translucent_crystal）
          const onHexEdge = Math.abs(Math.sin(ang * 3)) < 0.16;
          let col = CRYSTAL_CLEAR;
          if (onHexEdge || y === 49) col = CRYSTAL_BRIGHT;
          else if (dz < -rOut * 0.35) col = CRYSTAL_SHADE;
          else if (y > 32) col = CRYSTAL_BLUE;
          setVox(x, y, z, col, MAT_CRYSTAL);
        } else if (y <= 28) {
          // 瓶内纯实体微体素分层雕刻湛蓝与月白星辉魔力药液
          const meniscus = 26.8 + Math.cos(dx * 0.32 - dz * 0.32) * 0.85;
          if (y > meniscus) continue;

          const normR = d / Math.max(1, rIn);
          const swirl = Math.sin(ang * 2.0 + y * 0.28) * 2.4;
          const levelY = y + swirl;

          // 星辉荧光微粒与月白核心旋涡（emissive_rune）
          const starHash = Math.abs(Math.sin(x * 17.13 + y * 53.71 + z * 29.47) * 43758.5453) % 1;
          const isStarMote = normR < 0.86 && starHash > 0.945;
          const isCoreSwirl = normR < 0.56 && (Math.abs(Math.sin(ang * 2.0 - y * 0.34)) > 0.58 || normR < 0.25);
          const isCrest = y >= meniscus - 1.1;

          let col = MANA_AZURE;
          let mat = MAT_MATTE;

          if (isCrest) {
            col = normR < 0.52 ? GLOW_CORE : GLOW_MOON;
            mat = MAT_RUNE;
          } else if (isStarMote) {
            col = starHash > 0.975 ? GLOW_CORE : GLOW_MOON;
            mat = MAT_RUNE;
          } else if (isCoreSwirl) {
            if (levelY > 21) col = GLOW_MOON;
            else if (levelY > 15) col = GLOW_ICE;
            else col = GLOW_AZURE;
            mat = MAT_RUNE;
          } else if (levelY < 12) {
            col = MANA_ABYSS;
          } else if (levelY < 16.5) {
            col = MANA_COBALT;
          } else if (levelY < 21) {
            col = MANA_AZURE;
          } else if (levelY < 24.5) {
            col = MANA_SKY;
          } else {
            col = MANA_PALE;
          }

          setVox(x, y, z, col, mat);
        }
      }
    }
  }

  // 托座正面星月徽饰（y = 11..15, 紧贴瓶身前侧）
  const emblemZ = Math.round(cz + teardropRadiusAt(13) + 0.8);
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      const dist = Math.hypot(dx, dy);
      if (dist > 2.3) continue;
      // 弯月环包一颗发光星点
      const isMoon = dist >= 1.2 && (dx <= 0 || Math.abs(dy) >= 1);
      const isStar = dx === 1 && dy === 0;
      if (!isMoon && !isStar) continue;
      setVox(cx + dx, 13 + dy, emblemZ, isStar ? GLOW_CORE : BRONZE_BRIGHT, isStar ? MAT_RUNE : MAT_BRONZE);
      setVox(cx + dx, 13 + dy, emblemZ - 1, BRONZE_MID, MAT_BRONZE);
    }
  }

  // 3. 细颈锻铜颈环与正面新月小吊坠（y = 40..47，metallic_forged）
  for (const ringY of [42, 46]) {
    const rNeck = teardropRadiusAt(ringY) + 0.45;
    let prevN = null;
    for (let a = 0; a <= 64; a++) {
      const ang = (a / 64) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const hScale = hexDist(ca, sa);
      const nx = Math.round(cx + (ca / hScale) * rNeck);
      const nz = Math.round(cz + (sa / hScale) * rNeck);
      if (prevN) {
        bridgeOrtho(prevN[0], ringY, prevN[1], nx, ringY, nz, BRONZE_GOLD, MAT_BRONZE);
      }
      prevN = [nx, nz];
      setVox(nx, ringY, nz, BRONZE_BRIGHT, MAT_BRONZE);
      setVox(nx, ringY - 1, nz, ringY === 42 ? BRONZE_DARK : ENAMEL_MID, ringY === 42 ? MAT_BRONZE : MAT_MATTE);
    }
  }
  // 颈环正面垂挂细铜链与新月符坠（沿前肩紧密贴合，确保单连通）
  let prevTag = [cx, 42, Math.round(cz + teardropRadiusAt(42) + 0.5)];
  for (let py = 41; py >= 35; py--) {
    const pz = Math.round(cz + teardropRadiusAt(py) + 0.6);
    bridgeOrtho(prevTag[0], prevTag[1], prevTag[2], cx, py, pz, BRONZE_GOLD, MAT_BRONZE);
    prevTag = [cx, py, pz];
    if (py <= 37) {
      setVox(cx - 1, py, pz, BRONZE_BRIGHT, MAT_BRONZE);
      setVox(cx + 1, py, pz, BRONZE_BRIGHT, MAT_BRONZE);
      if (py === 36) setVox(cx, py, pz + 1, GLOW_ICE, MAT_RUNE);
    }
  }

  // 4. 水晶菱形瓶塞（y = 47..65，translucent_crystal 八面菱晶 + 锻铜镶托 + 月白荧光晶芯）
  // 塞入瓶颈的磨砂水晶塞柱（y = 47..50）
  for (let y = 47; y <= 50; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (hexDist(dx, dz) > 2.8) continue;
        setVox(cx + dx, y, cz + dz, y === 50 ? CRYSTAL_BRIGHT : CRYSTAL_BLUE, MAT_CRYSTAL);
      }
    }
  }
  // 瓶塞颈部锻铜镶托环（y = 50..51）
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -4; dz <= 4; dz++) {
      const d = hexDist(dx, dz);
      if (d < 2.2 || d > 3.8) continue;
      setVox(cx + dx, 50, cz + dz, BRONZE_DARK, MAT_BRONZE);
      setVox(cx + dx, 51, cz + dz, BRONZE_BRIGHT, MAT_BRONZE);
    }
  }
  // 高耸多棱菱形水晶瓶塞主体（y = 51..65，中腰 y = 57 最宽 r = 5.6，上下收尖呈经典八面钻石切面）
  for (let y = 51; y <= 65; y++) {
    const rDia = y <= 57
      ? 2.2 + ((y - 51) / 6) * 3.5
      : Math.max(0.6, 5.7 * (1 - (y - 57) / 8.5));
    const rr = Math.ceil(rDia + 0.6);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        // 菱形八面切面（L1 菱形 + 轻微六角倒角）
        const dDia = (Math.abs(dx) + Math.abs(dz)) * 0.78 + Math.max(Math.abs(dx), Math.abs(dz)) * 0.26;
        if (dDia > rDia) continue;

        const isCore = dDia < rDia * 0.38 && y >= 54 && y <= 61;
        const isEdge = dDia > rDia * 0.76 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
        let col = CRYSTAL_CLEAR;
        let mat = MAT_CRYSTAL;

        if (isCore) {
          col = (y >= 56 && y <= 59) ? GLOW_CORE : GLOW_ICE;
          mat = MAT_RUNE;
        } else if (isEdge || y >= 63) {
          col = CRYSTAL_BRIGHT;
        } else if (dz < -1) {
          col = CRYSTAL_SHADE;
        } else if (y < 56) {
          col = CRYSTAL_BLUE;
        }
        setVox(cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // 5. 用 g.clear() 雕出锻铜底座底面中心浅凹（保留稳固贴地外环，不破坏单连通性）
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.hypot(dx, dz) <= 3.1) {
        g.clear(cx + dx, 0, cz + dz);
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
