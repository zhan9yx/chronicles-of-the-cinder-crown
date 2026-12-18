import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_dunesea_gilt_shamshir';

// 沙海金曲刃 — 便携单手弯刀（VS = 1/80 m/voxel，总高约 1.05 m，无底座）
const DIM_X = 48;
const DIM_Y = 88;
const DIM_Z = 18;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = {
  version: 1,
  item: {
    tags: [
      'weapon',
      'scimitar',
      'shamshir',
      'saber',
      'cavalry',
      'one_handed',
      'provenance',
      'portable_weapon_tool',
    ],
    mounts: [
      {
        kind: 'display',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.475, 1.05, 0.1125],
      },
      {
        kind: 'surface',
        at: [0, 0, 0],
        rotation: [0, 0, 0, 1],
        sizeM: [0.475, 1.05, 0.1125],
      },
    ],
  },
};

export const furnishingMeta = {
  interactionSockets: [],
};

function clampInt(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v | 0;
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : ENTRY_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 28;
  const cz = 9;

  // 立即求值的 19 色材质色板（折叠花纹钢 / 瀚海错金 / 绿松石 / 绯红鞍革 / 羊角象牙）
  const WOOTZ_EDGE = paint('metal', 0xf7f6f0)(0, 0, 0);
  const WOOTZ_LIGHT = paint('metal', 0xd0d4dc)(0, 0, 0);
  const WOOTZ_MID = paint('metal', 0x8e95a3)(0, 0, 0);
  const WOOTZ_DARK = paint('metal', 0x4c5261)(0, 0, 0);
  const WOOTZ_SHADOW = paint('metal', 0x333845)(0, 0, 0);

  const GILT_BRIGHT = paint('metal', 0xf7d060)(0, 0, 0);
  const GILT_MAIN = paint('metal', 0xebb93e)(0, 0, 0);
  const GILT_DEEP = paint('metal', 0x9c721c)(0, 0, 0);
  const GILT_DARK = paint('metal', 0x6b4b12)(0, 0, 0);

  const TURQ_GLOW = 0x74f2e6;
  const TURQ_CORE = 0x20a89e;
  const TURQ_DEEP = 0x146e68;

  const LEATHER_LIGHT = paint('timber', 0x9c4530)(0, 0, 0);
  const LEATHER_MAIN = paint('timber', 0x7c3626)(0, 0, 0);
  const LEATHER_DARK = paint('timber', 0x471d14)(0, 0, 0);

  const HORN_LIGHT = paint('ashlar', 0xf2e9d6)(0, 0, 0);
  const HORN_MAIN = paint('ashlar', 0xebe0c8)(0, 0, 0);
  const HORN_SHADE = paint('ashlar', 0xc9b998)(0, 0, 0);
  const HORN_DEEP = paint('ashlar', 0x9e8c6c)(0, 0, 0);

  const setVox = (x, y, z, col, mat = 'matte_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  // =========================================================================
  // 1. 鹰喙羊角手枪式弯刀首 (y = 0..10)
  // =========================================================================
  // 弯弧颈身：自握柄下端 (cx, 10) 优雅前勾至 (cx + 6, 3)，底部稳触 y = 0
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const px = cx + (1 - t) * (1 - t) * 7.2 + 2 * (1 - t) * t * 3.8;
    const py = 2.6 * (1 - t) + 10.2 * t;
    const rx = 2.4 + (1 - t) * 0.7;
    const rz = 2.1 + (1 - t) * 0.5;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          const nd = (dx * dx) / (rx * rx) + (dy * dy) / (rx * rx) + (dz * dz) / (rz * rz);
          if (nd <= 1.0) {
            const vx = Math.round(px + dx);
            const vy = Math.round(py + dy);
            const vz = Math.round(cz + dz);
            if (vy < 0) continue;
            let col = HORN_MAIN;
            if (Math.abs(dz) >= 2 && vy <= 5) col = HORN_SHADE;
            else if (dx < 0 && t < 0.7) col = HORN_LIGHT;
            else if ((vx + vy) % 4 === 0) col = HORN_SHADE;
            setVox(vx, vy, vz, col, 'matte_voxel');
          }
        }
      }
    }
  }

  // 鹰首羽冠与眼眶浮雕
  for (let x = cx + 4; x <= cx + 9; x++) {
    for (let y = 1; y <= 5; y++) {
      for (let dz = -2; dz <= 2; dz++) {
        const dist = Math.hypot((x - (cx + 6.5)) / 2.8, (y - 3.0) / 2.2, dz / 2.4);
        if (dist <= 1.0) {
          const col = y === 5 ? HORN_LIGHT : Math.abs(dz) === 2 ? HORN_SHADE : HORN_MAIN;
          setVox(x, y, cz + dz, col, 'matte_voxel');
        }
      }
    }
  }
  // 冠羽刻槽
  setVox(cx + 5, 5, cz, HORN_DEEP, 'matte_voxel');
  setVox(cx + 4, 4, cz, HORN_DEEP, 'matte_voxel');
  setVox(cx + 6, 0, cz, HORN_SHADE, 'matte_voxel');
  setVox(cx + 7, 0, cz, HORN_SHADE, 'matte_voxel');

  // 错金鹰喙：向前下勾出锋利金喙 (cx + 8..cx + 12, y = 1..4)
  for (let i = 0; i <= 12; i++) {
    const bt = i / 12;
    const bx = Math.round(cx + 8 + bt * 4.2);
    const by = Math.round(4.1 - bt * bt * 3.1);
    const br = bt < 0.55 ? 1 : 0;
    for (let dz = -br; dz <= br; dz++) {
      setVox(bx, by, cz + dz, bt > 0.7 ? GILT_BRIGHT : GILT_MAIN, 'metallic_forged');
      if (bt < 0.75) setVox(bx, by - 1, cz + dz, GILT_DEEP, 'metallic_forged');
    }
  }
  setVox(cx + 10, 2, cz, GILT_DEEP, 'metallic_forged');
  setVox(cx + 11, 2, cz, GILT_MAIN, 'metallic_forged');
  setVox(cx + 12, 1, cz, GILT_BRIGHT, 'metallic_forged');
  // 喙根金边
  for (let y = 2; y <= 4; y++) {
    for (const s of [-1, 1]) {
      setVox(cx + 8, y, cz + s, GILT_DEEP, 'metallic_forged');
    }
  }

  // 双侧绿松石鹰眼嵌珠
  for (const s of [-1, 1]) {
    setVox(cx + 7, 3, cz + s * 2, GILT_DEEP, 'metallic_forged');
    setVox(cx + 7, 4, cz + s * 2, GILT_MAIN, 'metallic_forged');
    setVox(cx + 6, 3, cz + s * 2, TURQ_CORE, 'matte_voxel');
    setVox(cx + 6, 3, cz + s * 3, TURQ_GLOW, 'emissive_rune');
    setVox(cx + 7, 3, cz + s * 3, TURQ_DEEP, 'matte_voxel');
  }

  // 刀首颈部鎏金环箍 (y = 9..10)
  for (let x = cx - 2; x <= cx + 3; x++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot((x - (cx + 0.5)) / 2.6, dz / 2.3) <= 1.05) {
        setVox(x, 9, cz + dz, GILT_DEEP, 'metallic_forged');
        setVox(x, 10, cz + dz, Math.abs(dz) === 2 ? GILT_BRIGHT : GILT_MAIN, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 2. 绯红鞍革缠柄与错金丝箍 (y = 11..23)
  // =========================================================================
  for (let y = 11; y <= 23; y++) {
    const t = (y - 11) / 12;
    const rx = 2.25 - Math.sin(t * Math.PI) * 0.25;
    const rz = 1.85 - Math.sin(t * Math.PI) * 0.15;
    const isWire = y === 13 || y === 17 || y === 21;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 <= 1.02) {
          if (isWire && d2 > 0.45) {
            setVox(cx + dx, y, cz + dz, Math.abs(dx) >= 2 ? GILT_BRIGHT : GILT_MAIN, 'metallic_forged');
          } else {
            const stripe = (y + dx + dz) % 3;
            const col = stripe === 0 ? LEATHER_DARK : stripe === 1 ? LEATHER_MAIN : LEATHER_LIGHT;
            setVox(cx + dx, y, cz + dz, col, 'matte_voxel');
          }
        }
      }
    }
  }
  // 握柄双侧嵌金铆钉
  for (const ry of [15, 19]) {
    for (const s of [-1, 1]) {
      setVox(cx, ry, cz + s * 2, GILT_BRIGHT, 'metallic_forged');
    }
  }

  // =========================================================================
  // 3. 波斯式鎏金长耳护手与莲蕾格首 (y = 22..31)
  // =========================================================================
  // 护手中座与上下菱形长耳护舌 (langets)
  for (let y = 22; y <= 31; y++) {
    const dy = Math.abs(y - 26);
    const halfX = dy <= 1 ? 3 : dy <= 3 ? 2 : 1;
    const halfZ = dy <= 1 ? 3 : dy <= 3 ? 2 : 2;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= halfX + halfZ - (dy >= 4 ? 1 : 0)) {
          const isEdge = Math.abs(dx) === halfX || Math.abs(dz) === halfZ;
          const col = isEdge ? GILT_DEEP : dy <= 1 ? GILT_BRIGHT : GILT_MAIN;
          setVox(cx + dx, y, cz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 护手中座双侧大颗绿松石宝珠与浮雕金托
  for (const s of [-1, 1]) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const isCenter = dx === 0 && dy === 0;
        const isCorner = Math.abs(dx) === 1 && Math.abs(dy) === 1;
        if (isCorner) {
          setVox(cx + dx, 26 + dy, cz + s * 3, GILT_DARK, 'metallic_forged');
        } else {
          setVox(cx + dx, 26 + dy, cz + s * 3, isCenter ? TURQ_CORE : TURQ_DEEP, 'matte_voxel');
        }
      }
    }
    setVox(cx, 26, cz + s * 4, TURQ_GLOW, 'emissive_rune');
  }

  // 舒展微弧鎏金横格 (quillons: x = cx - 12..cx + 12)
  for (let dx = -12; dx <= 12; dx++) {
    const adx = Math.abs(dx);
    // 格臂末端略微朝刀刃方向上翘
    const archY = adx > 6 ? (adx - 6) * 0.18 : 0;
    const cyQ = 25.5 + archY;
    const halfY = adx <= 4 ? 1.3 : 0.9;
    const halfZ = adx <= 4 ? 1.8 : 1.1;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dy) <= halfY && Math.abs(dz) <= halfZ) {
          const col = Math.abs(dz) === 0 && dy >= 0 ? GILT_BRIGHT : adx % 3 === 0 ? GILT_DEEP : GILT_MAIN;
          setVox(cx + dx, Math.round(cyQ + dy), cz + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // 左右八棱莲蕾格首 (lotus-bud finials at cx ± 13..14)
  for (const side of [-1, 1]) {
    const fx = cx + side * 13;
    const fy = 27;
    for (let dx = -1; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          const lx = side === 1 ? dx : -dx;
          const dist = Math.hypot((lx - 0.3) / 1.8, dy / 1.8, dz / 1.8);
          if (dist <= 1.0) {
            const col = lx === 2 ? GILT_BRIGHT : dist > 0.78 ? GILT_DEEP : GILT_MAIN;
            setVox(fx + side * lx, fy + dy, cz + dz, col, 'metallic_forged');
          }
        }
      }
    }
    // 莲蕾顶嵌小绿松石点
    setVox(fx + side * 2, fy, cz, TURQ_CORE, 'matte_voxel');
  }

  // =========================================================================
  // 4. 瀚海花纹折叠钢深弧弯刃 + 错金刀背 + 5 枚绿松石脊珠 (y = 28..83)
  // =========================================================================
  const y0 = 28;
  const y1 = 83;
  const bladeLen = y1 - y0;

  const spineXAt = (t) => cx - 2.2 - Math.pow(t, 2.02) * 19.5;
  const widthAt = (t) => {
    if (t < 0.74) {
      return 6.6 + Math.sin(t * Math.PI * 1.08) * 1.4;
    }
    const u = (t - 0.74) / 0.26;
    return Math.max(1.2, 7.6 * Math.pow(1 - u, 0.85));
  };

  // 为确保大弧度弯刃每层 100% 6 连通，使用过采样步进 (0.35 voxel)
  const steps = bladeLen * 3;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const yf = y0 + t * bladeLen;
    const iy = Math.round(yf);
    const sx = spineXAt(t);
    const w = widthAt(t);
    const ex = sx + w;

    const xMin = Math.floor(sx);
    const xMax = Math.ceil(ex);

    for (let ix = xMin; ix <= xMax; ix++) {
      const frac = clampInt(Math.round(((ix - sx) / Math.max(1, w)) * 100), 0, 100) / 100;

      // 截面厚度：刀背厚实 (halfZ = 2 -> 1)，血槽略收窄，刃口收薄至单层锋刃
      let halfZ = 2;
      if (t > 0.76) {
        halfZ = frac > 0.55 ? 0 : 1;
      } else if (frac >= 0.84) {
        halfZ = 0; // 锋利单层刃口
      } else if (frac >= 0.62) {
        halfZ = 1; // 刃面斜坡
      } else if (frac >= 0.24 && frac <= 0.44 && t > 0.08 && t < 0.72) {
        halfZ = 1; // 凹陷血槽 (fuller)
      } else {
        halfZ = 2; // 刀背与脊梁
      }

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        let col = WOOTZ_MID;
        let mat = 'metallic_forged';

        if (frac <= 0.18 && t < 0.84) {
          // 刀背错金脊条
          const giltBand = (iy + Math.abs(dz)) % 4;
          col = giltBand === 0 ? GILT_DEEP : giltBand === 2 ? GILT_BRIGHT : GILT_MAIN;
        } else if (frac >= 0.86 || (t > 0.92 && frac >= 0.5)) {
          // 亮白锋刃
          col = WOOTZ_EDGE;
        } else if (frac >= 0.68) {
          // 刃区磨白与波浪锻纹
          const wave = Math.sin(yf * 0.48 + ix * 0.75);
          col = wave > 0.25 ? WOOTZ_EDGE : WOOTZ_LIGHT;
        } else if (frac >= 0.24 && frac <= 0.44 && t > 0.08 && t < 0.72) {
          // 血槽与错金云点
          const cloudDot = iy % 6 === 0 && Math.abs(dz) === 1;
          col = cloudDot ? GILT_MAIN : WOOTZ_SHADOW;
        } else {
          // 折叠花纹钢水波纹 (wootz damascus)
          const ripple = Math.sin(yf * 0.55 + ix * 0.9 + Math.sin(yf * 0.18) * 2.2);
          col = ripple > 0.4 ? WOOTZ_LIGHT : ripple < -0.35 ? WOOTZ_DARK : WOOTZ_MID;
        }

        setVox(ix, iy, cz + dz, col, mat);
      }
    }
  }

  // 刀背根部错金云纹包鞘（ricasso collar，衔接护手与弯刃，y = 28..33）
  for (let y = 28; y <= 33; y++) {
    const t = (y - y0) / bladeLen;
    const sx = Math.round(spineXAt(t));
    for (let dx = 0; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dz) === 2 && dx === 2) continue;
        const col = (y + dx) % 2 === 0 ? GILT_MAIN : GILT_DEEP;
        setVox(sx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // 刀背 5 枚绿松石嵌珠（带鎏金小托座，100% 与刀脊正交相连）
  for (const st of [0.15, 0.28, 0.41, 0.54, 0.67]) {
    const sy = Math.round(y0 + st * bladeLen);
    const sx = Math.round(spineXAt(st)) + 1;
    for (const s of [-1, 1]) {
      setVox(sx, sy - 1, cz + s * 2, GILT_DEEP, 'metallic_forged');
      setVox(sx, sy + 1, cz + s * 2, GILT_DEEP, 'metallic_forged');
      setVox(sx - 1, sy, cz + s * 2, GILT_MAIN, 'metallic_forged');
      setVox(sx + 1, sy, cz + s * 2, GILT_MAIN, 'metallic_forged');
      setVox(sx, sy, cz + s * 2, TURQ_CORE, 'matte_voxel');
      setVox(sx, sy, cz + s * 3, TURQ_GLOW, 'emissive_rune');
    }
  }

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}
