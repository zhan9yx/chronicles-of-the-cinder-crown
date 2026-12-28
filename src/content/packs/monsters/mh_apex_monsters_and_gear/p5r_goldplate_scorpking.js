import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_part_goldplate_scorpking';

// 金甲蝎王黄金重甲螯盾素材 — 霸主魔物顶级素材（VS = 1/80 m/voxel，宽约 0.63 m，高约 0.90 m）
const DIM_X = 68;
const DIM_Y = 74;
const DIM_Z = 56;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'apex_material',
      'trophy_material',
      'goldplate_scorpking',
      'gilded_chela',
      'armor_shield_claw',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.625, 0.9, 0.3875]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.625, 0.9, 0.3875]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'apex_trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_scorpking_chela',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.38, 0.36]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 34;
  const cz = 28;

  // 立即求值的 20 色材质色板（鎏金重甲护板 / 暗铜锯齿锐缘 / 底层黑褐甲壳 / 琥珀毒晶荧光 / 骨金脊棱）
  const GOLD_GLEAM = paint('metal', 0xfff0a8)(0, 0, 0);
  const GOLD_BRIGHT = paint('metal', 0xf2c85b)(0, 0, 0);
  const GOLD_ROYAL = paint('metal', 0xd69f2e)(0, 0, 0);
  const GOLD_BURNISHED = paint('metal', 0xad781b)(0, 0, 0);
  const GOLD_AGED = paint('metal', 0x805411)(0, 0, 0);
  const GOLD_DEEP = paint('metal', 0x543509)(0, 0, 0);

  const EDGE_SHEEN = paint('metal', 0xd9cfc0)(0, 0, 0);
  const EDGE_BRONZE = paint('metal', 0x6b5134)(0, 0, 0);
  const EDGE_DARK = paint('metal', 0x2c221b)(0, 0, 0);

  const CHITIN_SAND = paint('ashlar', 0xc29e65)(0, 0, 0);
  const CHITIN_OCHRE = paint('ashlar', 0x946b38)(0, 0, 0);
  const CHITIN_BRONZE = paint('ashlar', 0x6b4822)(0, 0, 0);
  const CHITIN_UMBER = paint('ashlar', 0x472f17)(0, 0, 0);
  const CHITIN_DARK = paint('ashlar', 0x2e1e10)(0, 0, 0);
  const CHITIN_OBSIDIAN = paint('ashlar', 0x1c130c)(0, 0, 0);

  const AMBER_CORE = 0xfff3b0;
  const AMBER_GLOW = 0xffad1f;
  const AMBER_DEEP = 0xd95f08;

  const CREST_IVORY = paint('ashlar', 0xe8d9b5)(0, 0, 0);
  const CREST_WARM = paint('ashlar', 0xc7ae7c)(0, 0, 0);

  const MAT_CHITIN = 'scale_chitin';
  const MAT_GOLD = 'metallic_forged';
  const MAT_RUNE = 'emissive_rune';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_CHITIN) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // Catmull-Rom 曲线采样
  const evalCurve = (pts, t) => {
    const n = pts.length - 1;
    const u = Math.max(0, Math.min(1, t)) * n;
    const i = Math.min(n - 1, Math.floor(u));
    const f = u - i;
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[Math.min(n, i + 1)];
    const p3 = pts[Math.min(n, i + 2)];
    const f2 = f * f;
    const f3 = f2 * f;
    const cr = (a, b, c, d) => 0.5 * (
      (2 * b)
      + (-a + c) * f
      + (2 * a - 5 * b + 4 * c - d) * f2
      + (-a + 3 * b - 3 * c + d) * f3
    );
    const dim = pts[0].length;
    const out = new Array(dim);
    for (let k = 0; k < dim; k++) {
      out[k] = cr(p0[k], p1[k], p2[k], p3[k]);
    }
    return out;
  };

  // 6 邻接正交桥接，防止锯齿与王冠棘尖出现孤立体素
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

  // 1. 腕节基座与鎏金四向稳固护箍（贴地 y = 0..13）
  for (let y = 0; y <= 13; y++) {
    const t = y / 13;
    const rx = 13.0 - t * 2.2 + (y <= 3 ? (3 - y) * 1.1 : 0);
    const rz = 10.5 - t * 1.4 + (y <= 3 ? (3 - y) * 0.9 : 0);
    for (let dx = -17; dx <= 17; dx++) {
      for (let dz = -14; dz <= 14; dz++) {
        const d = Math.hypot(dx / rx, dz / rz);
        // 底部四向王权金爪锚足（y = 0..3）
        const spur = y <= 3 && Math.abs(dx) >= 7 && Math.abs(dz) >= 5 && Math.abs(dx) <= 15 && Math.abs(dz) <= 12;
        if (d > 1.0 && !spur) continue;

        let col = CHITIN_UMBER;
        let mat = MAT_CHITIN;

        if (y <= 4 || (y >= 9 && y <= 11 && d > 0.78)) {
          // 底部与腕节上环为锻金护箍
          col = y === 0
            ? GOLD_DEEP
            : (y === 4 || y === 11 ? GOLD_GLEAM : (spur ? GOLD_ROYAL : (d > 0.82 ? GOLD_BRIGHT : GOLD_BURNISHED)));
          mat = MAT_GOLD;
        } else if (d > 0.85) {
          col = y % 2 === 0 ? CHITIN_BRONZE : CHITIN_DARK;
        } else {
          col = CHITIN_OBSIDIAN;
        }
        setVox(cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // 2. 霸主级鎏金巨螯盾掌（manus，y = 11..43，盾形外鼓 + 四层王冠式阶梯层叠黄金护板 + 琥珀毒晶缝隙）
  for (let y = 11; y <= 43; y++) {
    const ty = (y - 11) / 32; // 0 = 腕根，1 = 螯掌上肩
    // 盾形轮廓：中上段最宽阔，略向左偏（主固定螯一侧更厚重）
    const swell = Math.sin(ty * Math.PI * 0.82 + 0.15);
    const halfX = 10.5 + swell * 10.5;
    const halfZ = 7.8 + swell * 4.8;
    const shiftX = -1.5 * Math.sin(ty * Math.PI);

    // 4 层王冠阶梯护板（每层高 8 体素，层间形成深槽与琥珀毒晶发光缝隙）
    const tierPhase = ((y - 11) % 8) / 8;
    const isTierSeam = tierPhase < 0.18 && y > 13 && y < 41;
    const tierOutset = isTierSeam ? -0.9 : (0.35 + tierPhase * 0.85);

    for (let dx = -Math.ceil(halfX + 4); dx <= Math.ceil(halfX + 4); dx++) {
      for (let dz = -Math.ceil(halfZ + 4); dz <= Math.ceil(halfZ + 4); dz++) {
        const x = Math.round(cx + shiftX + dx);
        const z = cz + dz;
        if (!inBounds(x, y, z)) continue;

        const nx = dx / halfX;
        const nz = dz / halfZ;

        // 王冠形三峰隆脊（背甲 +z 侧高耸如王冠棱面，内腹 -z 侧平实护盾感）
        const crownWave = nz > 0
          ? (Math.exp(-Math.pow(nx / 0.25, 2)) * 0.18 + Math.exp(-Math.pow((Math.abs(nx) - 0.58) / 0.18, 2)) * 0.12)
          : 0;
        const effRad = 1.0 + (tierOutset * 0.08) + crownWave;
        const d = Math.hypot(nx * 0.96, nz * (nz > 0 ? 0.92 : 1.08));
        if (d > effRad) continue;

        const isOuterShell = d > effRad - 0.22;
        const isDorsalCrown = nz > -0.15;

        let col = CHITIN_DARK;
        let mat = MAT_CHITIN;

        if (isTierSeam && isOuterShell && isDorsalCrown) {
          // 阶梯黄金护板缝隙中嵌琥珀毒晶光纹（emissive_rune）
          const pulse = Math.abs(nx) < 0.78;
          if (pulse) {
            col = Math.abs(nx) < 0.25 ? AMBER_CORE : (Math.abs(nx) < 0.55 ? AMBER_GLOW : AMBER_DEEP);
            mat = MAT_RUNE;
          } else {
            col = CHITIN_OBSIDIAN;
          }
        } else if (isOuterShell && isDorsalCrown) {
          // 阶梯层叠黄金护板（metallic_forged）
          const onRim = tierPhase > 0.78;
          const onCrest = Math.abs(nx) < 0.18 && nz > 0.55;
          if (onCrest && onRim) col = GOLD_GLEAM;
          else if (onRim || onCrest) col = GOLD_BRIGHT;
          else if (Math.abs(nx) < 0.52) col = GOLD_ROYAL;
          else if (Math.abs(nx) < 0.82) col = GOLD_BURNISHED;
          else col = GOLD_AGED;
          mat = MAT_GOLD;
        } else if (isOuterShell && !isDorsalCrown) {
          // 螯盾背面暗褐厚甲与骨金脊筋
          const backRib = Math.abs(nx) < 0.22 || Math.abs(Math.abs(nx) - 0.55) < 0.1;
          if (backRib && !isTierSeam) {
            col = ty > 0.5 ? CREST_IVORY : CREST_WARM;
          } else if (isTierSeam) {
            col = CHITIN_OBSIDIAN;
          } else {
            col = Math.abs(nx) > 0.65 ? CHITIN_BRONZE : CHITIN_OCHRE;
          }
        } else {
          col = CHITIN_UMBER;
        }

        // 螯掌外缘纵向毒晶脉槽
        if (isOuterShell && Math.abs(Math.abs(nx) - 0.36) < 0.06 && nz > 0.5 && y > 16 && y < 39) {
          col = (y % 4 === 0) ? AMBER_CORE : AMBER_GLOW;
          mat = MAT_RUNE;
        }

        setVox(x, y, z, col, mat);
      }
    }
  }

  // 螯掌双侧王冠金刺（左右各 3 枚向上外展的鎏金厚甲棘刺）
  for (const side of [-1, 1]) {
    for (const [sy, len] of [[20, 6.2], [29, 7.4], [38, 6.5]]) {
      const startX = cx + side * (side < 0 ? 18 : 17);
      const startZ = cz + 2;
      let prev = [startX, sy, startZ];
      const steps = Math.ceil(len * 3);
      for (let k = 1; k <= steps; k++) {
        const f = k / steps;
        const px = Math.round(startX + side * len * f);
        const py = Math.round(sy + len * 0.68 * f);
        const pz = Math.round(startZ + 1.5 * f);
        const rad = Math.max(0.55, 2.0 * (1 - f * 0.72));
        const col = f > 0.6 ? GOLD_GLEAM : (f > 0.3 ? GOLD_BRIGHT : GOLD_BURNISHED);
        bridgeOrtho(prev[0], prev[1], prev[2], px, py, pz, col, MAT_GOLD);
        prev = [px, py, pz];
        const rr = Math.ceil(rad);
        for (let dx = -rr; dx <= rr; dx++) {
          for (let dy = -rr; dy <= rr; dy++) {
            for (let dz = -rr; dz <= rr; dz++) {
              if (Math.hypot(dx, dy, dz) > rad) continue;
              setVox(px + dx, py + dy, pz + dz, dy > 0 ? GOLD_GLEAM : col, MAT_GOLD);
            }
          }
        }
      }
    }
  }

  // 3. 雕刻巨螯双钳（左主固定巨螯 + 右可动副螯，中间留出霸气弯月钳口 + 锋利锯齿咬合缘）
  const sculptPincerJaw = (pts, isPrimary) => {
    const steps = 130;
    let prevCore = null;
    const toothAnchors = [];

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const [px, py, pz, rx, rz] = evalCurve(pts, t);
      const tNext = Math.min(1, t + 0.015);
      const [nx, ny] = evalCurve(pts, tNext);
      const tx = nx - px;
      const ty = ny - py;
      const tLen = Math.hypot(tx, ty) || 1;
      // 指向钳口内侧（两钳相对咬合面）的法向量
      // 左主钳向上向右弯，内侧朝 (+ty, -tx)；右副钳向上向左弯，内侧朝 (-ty, +tx)
      const inX = (isPrimary ? ty : -ty) / tLen;
      const inY = (isPrimary ? -tx : tx) / tLen;

      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      if (prevCore) {
        bridgeOrtho(prevCore[0], prevCore[1], prevCore[2], ix, iy, iz, GOLD_ROYAL, MAT_GOLD);
      }
      prevCore = [ix, iy, iz];

      const rMax = Math.ceil(Math.max(rx, rz) + 0.8);
      const plateStep = Math.sin(t * Math.PI * 10);

      for (let dx = -rMax; dx <= rMax; dx++) {
        for (let dy = -rMax; dy <= rMax; dy++) {
          for (let dz = -rMax; dz <= rMax; dz++) {
            const x = ix + dx;
            const y = iy + dy;
            const z = iz + dz;
            if (!inBounds(x, y, z)) continue;
            const d = Math.hypot(dx / rx, dy / rx, dz / rz);
            if (d > 1.0) continue;

            // 判断是否在钳口内侧咬合缘
            const dotIn = (dx * inX + dy * inY) / Math.max(0.5, rx);
            let col = GOLD_ROYAL;
            let mat = MAT_GOLD;

            if (t > 0.82) {
              // 螯尖漆黑暗铜锐钩
              col = dz > 0 ? EDGE_SHEEN : EDGE_DARK;
              mat = MAT_GOLD;
            } else if (dotIn > 0.55) {
              // 内侧锋利暗铜咬合刃缘
              col = dotIn > 0.78 ? EDGE_SHEEN : EDGE_BRONZE;
              mat = MAT_GOLD;
            } else if (plateStep < -0.78 && d > 0.76 && dz > -0.5 && t > 0.1 && t < 0.78) {
              // 螯指节甲缝隙嵌琥珀毒晶纹
              col = dz > 1 ? AMBER_CORE : AMBER_GLOW;
              mat = MAT_RUNE;
            } else if (dz < -rz * 0.45) {
              // 背腹暗褐甲壳底衬
              col = plateStep > 0 ? CHITIN_BRONZE : CHITIN_DARK;
              mat = MAT_CHITIN;
            } else if (plateStep > 0.55 || (dotIn < -0.45 && dz > 0)) {
              col = GOLD_GLEAM;
            } else if (dz > 0) {
              col = GOLD_BRIGHT;
            } else {
              col = GOLD_BURNISHED;
            }

            setVox(x, y, z, col, mat);
          }
        }
      }

      // 记录内侧咬合锯齿（每侧 7 枚交错尖齿）
      const toothStart = isPrimary ? 22 : 26;
      if (s >= toothStart && s <= 106 && (s - toothStart) % 13 === 0) {
        toothAnchors.push({
          x: Math.round(px + inX * rx * 0.8),
          y: Math.round(py + inY * rx * 0.8),
          z: iz,
          inX,
          inY,
          len: Math.max(2.2, 4.4 * (1 - t * 0.45)),
        });
      }
    }

    // 雕刻锋利锯齿咬合齿（正交桥接保证单连通）
    for (const th of toothAnchors) {
      let prevT = [th.x, th.y, th.z];
      const tSteps = Math.ceil(th.len * 3);
      for (let k = 1; k <= tSteps; k++) {
        const f = k / tSteps;
        const bx = Math.round(th.x + th.inX * th.len * f);
        const by = Math.round(th.y + th.inY * th.len * f);
        const col = f > 0.55 ? EDGE_SHEEN : (f > 0.25 ? EDGE_BRONZE : EDGE_DARK);
        bridgeOrtho(prevT[0], prevT[1], prevT[2], bx, by, th.z, col, MAT_GOLD);
        prevT = [bx, by, th.z];
        if (f < 0.45) {
          setVox(bx, by, th.z + 1, EDGE_BRONZE, MAT_GOLD);
          setVox(bx, by, th.z - 1, EDGE_DARK, MAT_GOLD);
        }
      }
    }
  };

  // 左主固定巨螯（粗壮高拱，钩尖指右）
  sculptPincerJaw(
    [
      [cx - 12, 39, cz + 1, 6.2, 5.4],
      [cx - 17, 50, cz + 1, 5.0, 4.4],
      [cx - 14, 61, cz + 1, 4.0, 3.5],
      [cx - 3, 69, cz + 1, 2.8, 2.5],
      [cx + 6, 68, cz + 1, 1.7, 1.6],
      [cx + 9, 64, cz + 1, 0.9, 0.9],
    ],
    true
  );

  // 右可动副螯（强健内扣，与主螯形成王冠钳口）
  sculptPincerJaw(
    [
      [cx + 12, 39, cz, 5.2, 4.6],
      [cx + 17, 49, cz, 4.2, 3.8],
      [cx + 14, 58, cz, 3.2, 2.9],
      [cx + 7, 62, cz, 2.0, 1.9],
      [cx + 3, 59, cz, 1.0, 1.0],
    ],
    false
  );

  // 4. 钳口虎口处的琥珀毒晶核簇（点睛霸主高阶素材能量核）
  for (const [ox, oy, oz] of [[0, 42, cz + 2], [-3, 41, cz + 3], [3, 41, cz + 3]]) {
    for (let dy = 0; dy <= 3; dy++) {
      const col = dy >= 2 ? AMBER_CORE : (dy === 1 ? AMBER_GLOW : AMBER_DEEP);
      setVox(cx + ox, oy + dy, oz, col, MAT_RUNE);
      if (dy <= 1) {
        setVox(cx + ox, oy + dy, oz - 1, CHITIN_SAND, MAT_CHITIN);
      }
    }
  }

  // 5. 用 g.clear() 雕出腕节后侧的关节断口凹槽（保留厚实前壁，不破坏单连通性）
  for (let y = 5; y <= 8; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (Math.abs(dx) + Math.abs(y - 6.5) <= 3.2) {
        g.clear(cx + dx, y, cz - 9);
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
