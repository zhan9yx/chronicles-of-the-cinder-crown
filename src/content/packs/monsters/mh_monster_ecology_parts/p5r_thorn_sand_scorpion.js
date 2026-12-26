import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_thorn_sand_scorpion';

// 棘沙蝎节状毒尾钩针素材 — 魔物生态高阶素材（VS = 1/80 m/voxel，高约 0.93 m，深约 0.78 m）
const DIM_X = 56;
const DIM_Y = 74;
const DIM_Z = 68;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'trophy_material',
      'thorn_sand_scorpion',
      'venom_stinger',
      'segmented_tail',
      'amber_gland',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3375, 0.925, 0.775]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3375, 0.925, 0.775]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_scorpion_stinger',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.36, 0.42]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 28;

  // 立即求值的 20 色材质色板（沙金/赭褐甲壳 / 关节骨槽 / 琥珀毒腺荧光 / 漆黑金属毒针 / 黄铜基节卡扣）
  const SAND_HIGH = paint('ashlar', 0xe8c47a)(0, 0, 0);
  const SAND_GOLD = paint('ashlar', 0xd19f4f)(0, 0, 0);
  const SAND_MID = paint('ashlar', 0xb37c36)(0, 0, 0);
  const OCHRE_MID = paint('ashlar', 0x8f5925)(0, 0, 0);
  const OCHRE_DARK = paint('ashlar', 0x693d18)(0, 0, 0);
  const OCHRE_DEEP = paint('ashlar', 0x45260e)(0, 0, 0);

  const CHITIN_JOINT = paint('ashlar', 0x331d10)(0, 0, 0);
  const THORN_BONE = paint('ashlar', 0xdccaa4)(0, 0, 0);
  const THORN_BASE = paint('ashlar', 0x7c5128)(0, 0, 0);

  const AMBER_CORE = 0xfff0a6;
  const AMBER_GLOW = 0xffb326;
  const AMBER_DEEP = 0xd96b0b;

  const STINGER_SHEEN = paint('metal', 0x4a4d5c)(0, 0, 0);
  const STINGER_DARK = paint('metal', 0x2b2c36)(0, 0, 0);
  const STINGER_OBSIDIAN = paint('metal', 0x191a21)(0, 0, 0);
  const STINGER_JET = paint('metal', 0x0e0f14)(0, 0, 0);

  const BRASS_BRIGHT = paint('metal', 0xebc265)(0, 0, 0);
  const BRASS_MID = paint('metal', 0xc29238)(0, 0, 0);
  const BRASS_DARK = paint('metal', 0x8a611e)(0, 0, 0);
  const BRASS_SHADE = paint('metal', 0x593d11)(0, 0, 0);

  const MAT_CHITIN = 'scale_chitin';
  const MAT_METAL = 'metallic_forged';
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

  // Catmull-Rom 采样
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

  // 6 邻接正交桥接，避免棘刺与弯月毒针尖端产生孤立体素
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

  // 1. 雕刻基节黄铜卡扣底座（稳固贴地 y = 0..10，四向黄铜抓脚 + 铆钉抱箍）
  const baseZ = 21;
  // 贴地黄铜厚环与四角抓脚
  for (let y = 0; y <= 4; y++) {
    const rx = 12.2 - y * 0.7;
    const rz = 10.5 - y * 0.6;
    for (let dx = -13; dx <= 13; dx++) {
      for (let dz = -11; dz <= 11; dz++) {
        const d = Math.hypot(dx / rx, dz / rz);
        // 底座外轮廓带四向突出固定抓脚
        const lug = (Math.abs(dx) >= 6 && Math.abs(dz) >= 4 && Math.abs(dx) <= 12 && Math.abs(dz) <= 10);
        if (d > 1.0 && !(lug && y <= 2)) continue;
        // 内部实体保留以稳固托起蝎尾基节
        let col = BRASS_MID;
        if (y === 0) col = BRASS_SHADE;
        else if (y === 4 || (d > 0.84 && y >= 2)) col = BRASS_BRIGHT;
        else if (lug) col = y === 2 ? BRASS_BRIGHT : BRASS_DARK;
        else if (d < 0.75) col = BRASS_DARK;
        setVox(cx + dx, y, baseZ + dz, col, MAT_METAL);
      }
    }
  }
  // 抓脚黄铜铆钉
  for (const sx of [-10, 10]) {
    for (const sz of [-8, 8]) {
      setVox(cx + sx, 3, baseZ + sz, BRASS_BRIGHT, MAT_METAL);
    }
  }

  // 双侧黄铜卡扣立耳（从 y = 2 向上抱紧第一节蝎尾两侧至 y = 11）
  for (const side of [-1, 1]) {
    for (let y = 2; y <= 11; y++) {
      const clampX = cx + side * Math.round(9.2 - (y - 2) * 0.14);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 3) continue;
          const isRivet = (y === 6 || y === 9) && dz === 0 && dx === side;
          const col = isRivet
            ? BRASS_BRIGHT
            : (y === 11 ? BRASS_BRIGHT : (dz < -1 ? BRASS_SHADE : BRASS_MID));
          setVox(clampX + dx, y, baseZ - 1 + dz, col, MAT_METAL);
        }
      }
    }
  }

  // 2. 弯曲上翘的五节沙金/赭褐甲壳蝎尾主轴曲线
  // 中心线：[y, z, radiusX, radiusZ]
  const tailCurve = [
    [cx, 4, 21, 8.2],
    [cx, 13, 18, 7.6],
    [cx, 23, 15, 6.9],
    [cx, 34, 15, 6.2],
    [cx, 45, 19, 5.6],
    [cx, 54, 26, 5.0],
    [cx, 59, 34, 4.6],
  ];

  // 定义 5 节的曲线参数区间 [t0, t1]，节间自然收束形成骨节嵌槽
  const segments = [
    { t0: 0.00, t1: 0.20, spineLen: 7.5 },
    { t0: 0.20, t1: 0.40, spineLen: 7.0 },
    { t0: 0.40, t1: 0.60, spineLen: 6.4 },
    { t0: 0.60, t1: 0.80, spineLen: 5.8 },
    { t0: 0.80, t1: 1.00, spineLen: 5.0 },
  ];

  let prevTail = null;
  const thornAnchors = [];

  for (let segIdx = 0; segIdx < segments.length; segIdx++) {
    const seg = segments[segIdx];
    const subSteps = 32;
    for (let k = 0; k <= subSteps; k++) {
      const f = k / subSteps; // 单节内 0 -> 1
      const t = seg.t0 + (seg.t1 - seg.t0) * f;
      const [px, py, pz, baseR] = evalCurve(tailCurve, t);

      // 每节两头收窄成深嵌骨节槽，中段鼓起并带前缘叠甲棱边
      const isJointGroove = f < 0.13 || f > 0.89;
      const isOverlapRim = f >= 0.74 && f <= 0.89;
      const profileScale = isJointGroove
        ? 0.78
        : (isOverlapRim ? 1.08 : (0.94 + Math.sin(f * Math.PI) * 0.12));

      const rx = baseR * profileScale;
      const rz = baseR * profileScale * 0.92;
      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);

      if (prevTail) {
        bridgeOrtho(prevTail[0], prevTail[1], prevTail[2], ix, iy, iz, OCHRE_MID, MAT_CHITIN);
      }
      prevTail = [ix, iy, iz];

      const rMax = Math.ceil(Math.max(rx, rz) + 1);
      for (let dx = -rMax; dx <= rMax; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dz = -rMax; dz <= rMax; dz++) {
            const x = ix + dx;
            const y = iy + dy;
            const z = iz + dz;
            if (!inBounds(x, y, z) || y < 2) continue;

            // 略带六棱甲壳棱面的蝎尾横截面（外背隆脊、侧面棱角、内腹平凹）
            const nx = dx / rx;
            const nz = dz / rz;
            const keel = (nz < 0 && Math.abs(nx) < 0.35) ? -0.14 : 0;
            const d = Math.hypot(nx, nz) + Math.abs(nx) * 0.12 + keel;
            const dyLimit = 1.15;
            if (d > 1.0 || Math.abs(dy) > dyLimit) continue;

            let col = SAND_MID;
            let mat = MAT_CHITIN;

            if (isJointGroove) {
              // 骨节嵌槽深褐色软甲纹
              col = d > 0.7 ? CHITIN_JOINT : OCHRE_DEEP;
            } else if (isOverlapRim && d > 0.78) {
              // 节甲上缘沙金高光翻边
              col = nz < 0.2 ? SAND_HIGH : SAND_GOLD;
            } else {
              // 沙金背脊 -> 赭褐侧甲 -> 深褐腹甲渐变
              if (Math.abs(nx) < 0.32 && nz < -0.25) {
                col = SAND_HIGH;
              } else if (nz < 0.1) {
                col = Math.abs(nx) > 0.62 ? OCHRE_MID : SAND_GOLD;
              } else if (nz < 0.55) {
                col = Math.abs(nx) > 0.65 ? OCHRE_DARK : SAND_MID;
              } else {
                col = OCHRE_DEEP;
              }
            }

            // 第一节下端叠压黄铜抱箍横带（y = 6..8）
            if (segIdx === 0 && y >= 6 && y <= 8 && d > 0.84) {
              col = y === 7 ? BRASS_BRIGHT : BRASS_MID;
              mat = MAT_METAL;
            }

            setVox(x, y, z, col, mat);
          }
        }
      }

      // 在每节 62% 位置记录侧面棘刺与背脊短棘锚点
      if (k === Math.round(subSteps * 0.62)) {
        const [nx, ny, nz] = evalCurve(tailCurve, Math.min(1, t + 0.03));
        const ty = ny - py;
        const tz = nz - pz;
        const tLen = Math.hypot(ty, tz) || 1;
        thornAnchors.push({
          x: ix,
          y: iy,
          z: iz,
          rx,
          rz,
          ty: ty / tLen,
          tz: tz / tLen,
          len: seg.spineLen,
          segIdx,
        });
      }
    }
  }

  // 3. 每节双侧尖锐棘刺 + 节间骨槽凹纹 + 外背脊刺
  for (const a of thornAnchors) {
    // 双侧外展微上翘棘刺
    for (const side of [-1, 1]) {
      const startX = a.x + side * (a.rx * 0.72);
      const startY = a.y;
      const startZ = a.z - a.rz * 0.15;
      const endX = startX + side * a.len;
      const endY = startY + a.ty * (a.len * 0.65) + 2.2;
      const endZ = startZ + a.tz * (a.len * 0.45) - 2.0;

      const steps = Math.ceil(a.len * 3.5);
      let prevS = [Math.round(startX), Math.round(startY), Math.round(startZ)];
      for (let s = 1; s <= steps; s++) {
        const f = s / steps;
        const px = startX + (endX - startX) * f;
        const py = startY + (endY - startY) * f + Math.sin(f * Math.PI) * 1.1;
        const pz = startZ + (endZ - startZ) * f;
        const rad = Math.max(0.55, 2.05 * (1 - f * 0.76));
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        const isTip = f > 0.66;
        const col = isTip ? STINGER_DARK : (f > 0.32 ? THORN_BONE : THORN_BASE);
        const mat = isTip ? MAT_METAL : MAT_CHITIN;
        bridgeOrtho(prevS[0], prevS[1], prevS[2], ix, iy, iz, col, mat);
        prevS = [ix, iy, iz];

        const rr = Math.ceil(rad);
        for (let dx = -rr; dx <= rr; dx++) {
          for (let dy = -rr; dy <= rr; dy++) {
            for (let dz = -rr; dz <= rr; dz++) {
              if (Math.hypot(dx, dy, dz) > rad) continue;
              const c2 = isTip
                ? (dy > 0 ? STINGER_SHEEN : STINGER_JET)
                : (dy > 0 ? SAND_HIGH : col);
              setVox(ix + dx, iy + dy, iz + dz, c2, mat);
            }
          }
        }
      }
    }

    // 外背脊短刺（沿蝎尾外弧伸出）
    const outY = -a.tz;
    const outZ = a.ty;
    // 确保指向外背（朝 -z / +y 外弧方向）
    const signOut = (outZ < 0 || (Math.abs(outZ) < 0.2 && outY > 0)) ? 1 : -1;
    const oy = outY * signOut;
    const oz = outZ * signOut;
    let prevD = [a.x, Math.round(a.y + oy * a.rz * 0.7), Math.round(a.z + oz * a.rz * 0.7)];
    for (let k = 1; k <= 5; k++) {
      const f = k / 5;
      const px = a.x;
      const py = Math.round(a.y + oy * (a.rz * 0.75 + k * 0.9) + a.ty * k * 0.45);
      const pz = Math.round(a.z + oz * (a.rz * 0.75 + k * 0.9) + a.tz * k * 0.45);
      const col = f > 0.6 ? STINGER_OBSIDIAN : OCHRE_DARK;
      const mat = f > 0.6 ? MAT_METAL : MAT_CHITIN;
      bridgeOrtho(prevD[0], prevD[1], prevD[2], px, py, pz, col, mat);
      prevD = [px, py, pz];
      if (k <= 2) {
        setVox(px - 1, py, pz, OCHRE_MID, MAT_CHITIN);
        setVox(px + 1, py, pz, OCHRE_MID, MAT_CHITIN);
      }
    }
  }

  // 4. 末端膨大琥珀毒腺囊（telson 中心 (28, 60, 41)，双侧琥珀荧光脉络 + 赭褐骨肋包络）
  const telY = 60;
  const telZ = 41;
  for (let dx = -8; dx <= 8; dx++) {
    for (let dy = -8; dy <= 8; dy++) {
      for (let dz = -9; dz <= 9; dz++) {
        // 梨形膨大毒囊：后宽前收
        const taper = dz > 0 ? 1 - (dz / 13) * 0.35 : 1 + (dz / 16) * 0.08;
        const nx = dx / (7.6 * taper);
        const ny = dy / (7.2 * taper);
        const nz = dz / 8.8;
        const d = Math.hypot(nx, ny, nz);
        if (d > 1.0) continue;

        const x = cx + dx;
        const y = telY + dy;
        const z = telZ + dz;
        if (!inBounds(x, y, z)) continue;

        // 毒囊结构：中轴与底腹为赭褐/沙金骨肋，两侧膨大囊腔为发光琥珀毒腺 + 荧光脉络
        const isDorsalRib = Math.abs(dx) <= 2 && dy >= -1;
        const isVentralKeel = Math.abs(dx) <= 3 && dy <= -3;
        const isCrossRib = Math.abs(dz + 1) <= 1 && Math.abs(dx) <= 5 && dy >= 0;
        const isAmberSac = Math.abs(dx) >= 3 && Math.abs(dy) <= 4 && dz >= -5 && dz <= 4;
        const veinWave = Math.abs(Math.sin(dz * 0.65 + dy * 0.85) + Math.cos(dx * 0.7 - dz * 0.5));

        let col = OCHRE_MID;
        let mat = MAT_CHITIN;

        if (isAmberSac && !isCrossRib) {
          if (veinWave > 1.25 || (Math.abs(dx) >= 5 && Math.abs(dy) <= 2)) {
            col = AMBER_CORE;
          } else if (d > 0.75) {
            col = AMBER_GLOW;
          } else {
            col = AMBER_DEEP;
          }
          mat = MAT_RUNE;
        } else if (isDorsalRib) {
          col = dy > 3 ? SAND_HIGH : (Math.abs(dx) === 2 ? OCHRE_DARK : SAND_GOLD);
          // 毒囊背脊中心细脉
          if (dx === 0 && dy >= 4 && dz >= -3 && dz <= 4) {
            col = AMBER_GLOW;
            mat = MAT_RUNE;
          }
        } else if (isVentralKeel) {
          col = OCHRE_DEEP;
        } else if (isCrossRib) {
          col = SAND_MID;
        } else {
          col = dy > 1 ? SAND_GOLD : OCHRE_DARK;
        }

        setVox(x, y, z, col, mat);
      }
    }
  }

  // 毒囊腹侧短毒棘（毒腺下方副刺，经典毒蝎解剖特征）
  let prevSub = [cx, telY - 5, telZ + 5];
  for (let k = 1; k <= 5; k++) {
    const py = telY - 5 - Math.round(k * 0.5);
    const pz = telZ + 5 + k;
    const col = k >= 3 ? STINGER_DARK : OCHRE_DARK;
    bridgeOrtho(prevSub[0], prevSub[1], prevSub[2], cx, py, pz, col, k >= 3 ? MAT_METAL : MAT_CHITIN);
    prevSub = [cx, py, pz];
  }

  // 5. 弯月形漆黑金属毒刺针（aculeus，metallic_forged + 内凹琥珀毒液导槽 emissive_rune）
  const stingerCurve = [
    [cx, 62, 46, 3.6],
    [cx, 69, 51, 2.7],
    [cx, 71, 58, 2.1],
    [cx, 65, 64, 1.5],
    [cx, 56, 65, 1.05],
    [cx, 48, 61, 0.65],
  ];

  let prevSting = null;
  const stingSteps = 120;
  for (let s = 0; s <= stingSteps; s++) {
    const t = s / stingSteps;
    const [px, py, pz, baseR] = evalCurve(stingerCurve, t);
    const ix = Math.round(px);
    const iy = Math.round(py);
    const iz = Math.round(pz);
    if (prevSting) {
      bridgeOrtho(prevSting[0], prevSting[1], prevSting[2], ix, iy, iz, STINGER_OBSIDIAN, MAT_METAL);
    }
    prevSting = [ix, iy, iz];

    const r = Math.max(0.55, baseR);
    const rx = Math.ceil(r + 0.5);
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dy = -rx; dy <= rx; dy++) {
        for (let dz = -rx; dz <= rx; dz++) {
          const x = ix + dx;
          const y = iy + dy;
          const z = iz + dz;
          if (!inBounds(x, y, z)) continue;
          // 毒刺针略扁（X 轴窄、Y/Z 弯弧方向厚实锐利）
          const d = Math.hypot(dx / (r * 0.78), dy / r, dz / r);
          if (d > 1.0) continue;

          let col = STINGER_OBSIDIAN;
          let mat = MAT_METAL;

          // 外背弧高光金属棱、内凹弧嵌琥珀荧光毒液导槽
          const isInnerGroove = dx === 0 && t > 0.12 && t < 0.88 && (
            (t < 0.5 && dy < -r * 0.45) || (t >= 0.5 && dz < -r * 0.45)
          );
          if (isInnerGroove) {
            col = t > 0.62 ? AMBER_CORE : AMBER_GLOW;
            mat = MAT_RUNE;
          } else if (t > 0.84) {
            col = STINGER_JET;
          } else if (dy > r * 0.35 || dz > r * 0.35) {
            col = STINGER_SHEEN;
          } else if (Math.abs(dx) < r * 0.35) {
            col = STINGER_DARK;
          }
          setVox(x, y, z, col, mat);
        }
      }
    }
  }

  // 6. 用 g.clear() 雕出第一节底侧的解剖嵌槽凹纹（保留深厚主体，不破坏单连通性）
  for (let y = 10; y <= 13; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(y - 11.5) <= 2.4) {
        g.clear(cx + dx, y, 27);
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
