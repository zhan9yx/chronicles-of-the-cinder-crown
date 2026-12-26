import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_greywing_stonebeast';

// 灰翼石兽岩翼骨片素材 — 魔物生态高阶素材（VS = 1/80 m/voxel，总宽约 0.93 m，高约 0.81 m）
const DIM_X = 80;
const DIM_Y = 66;
const DIM_Z = 48;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'trophy_material',
      'greywing_stonebeast',
      'wing_bone',
      'stone_plate',
      'quartz_vein',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.925, 0.8125, 0.2625]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.925, 0.8125, 0.2625]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_stone_wing',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.34, 0.36]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  // 立即求值的 19 色材质色板（岩化翼骨 / 叠层片麻岩翼片 / 锋利石爪 / 银灰石英矿脉）
  const BONE_PALE = paint('ashlar', 0xdcd8cf)(0, 0, 0);
  const BONE_LIGHT = paint('ashlar', 0xc2bcb1)(0, 0, 0);
  const BONE_MID = paint('ashlar', 0x9e988e)(0, 0, 0);
  const BONE_WEATHERED = paint('ashlar', 0x7b766e)(0, 0, 0);
  const BONE_CORE = paint('ashlar', 0x5c5750)(0, 0, 0);

  const GNEISS_HIGH = paint('ashlar', 0xa8acb2)(0, 0, 0);
  const GNEISS_LIGHT = paint('ashlar', 0x878c94)(0, 0, 0);
  const GNEISS_MID = paint('ashlar', 0x676c74)(0, 0, 0);
  const GNEISS_DARK = paint('ashlar', 0x4c5159)(0, 0, 0);
  const SLATE_SHADOW = paint('ashlar', 0x373b42)(0, 0, 0);
  const BASALT_DEEP = paint('ashlar', 0x26292f)(0, 0, 0);

  const CLAW_TIP = paint('ashlar', 0x464a52)(0, 0, 0);
  const CLAW_MID = paint('ashlar', 0x2e3138)(0, 0, 0);
  const CLAW_EDGE = paint('ashlar', 0x1b1e23)(0, 0, 0);

  const QUARTZ_GLEAM = paint('metal', 0xebf0f5)(0, 0, 0);
  const QUARTZ_SILVER = paint('metal', 0xc7d0d9)(0, 0, 0);
  const QUARTZ_ASH = paint('metal', 0x9aa4b0)(0, 0, 0);
  const QUARTZ_STEEL = paint('metal', 0x707b87)(0, 0, 0);
  const QUARTZ_DARK = paint('metal', 0x4e5761)(0, 0, 0);

  const MAT_STONE = 'basalt_stone';
  const MAT_VEIN = 'metallic_forged';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_STONE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // 确定性空间纹理扰动（营造片麻岩条带与矿脉微裂感）
  const waveBand = (x, y, z) => (
    Math.sin(x * 0.28 + y * 0.42 + z * 0.21) * 0.6
    + Math.cos(x * 0.17 - y * 0.31 + z * 0.37) * 0.4
  );

  // 分段二次/三次 Catmull-Rom 采样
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
    return [
      cr(p0[0], p1[0], p2[0], p3[0]),
      cr(p0[1], p1[1], p2[1], p3[1]),
      cr(p0[2], p1[2], p2[2], p3[2]),
      cr(p0[3], p1[3], p2[3], p3[3]),
    ];
  };

  // 6 邻接正交桥接，杜绝细尖石爪处出现对角孤立体素
  const bridgeOrtho = (x0, y0, z0, x1, y1, z1, col, mat) => {
    let cx = x0;
    let cy = y0;
    let cz = z0;
    while (cx !== x1 || cy !== y1 || cz !== z1) {
      if (cx !== x1) cx += cx < x1 ? 1 : -1;
      else if (cy !== y1) cy += cy < y1 ? 1 : -1;
      else if (cz !== z1) cz += cz < z1 ? 1 : -1;
      setVox(cx, cy, cz, col, mat);
    }
  };

  // 雕刻岩化翅骨主干/指骨（带骨棱隆起、岩化阴影与石英微脉）
  const sculptStoneBone = (pts, opts = {}) => {
    const steps = opts.steps || 120;
    const ridgeFreq = opts.ridgeFreq || 14;
    const isClaw = Boolean(opts.isClaw);
    const veinAlong = Boolean(opts.veinAlong);
    let prev = null;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const [px, py, pz, baseR] = evalCurve(pts, t);
      const ridge = isClaw ? 0 : Math.sin(t * Math.PI * ridgeFreq) * 0.22;
      const r = Math.max(0.65, baseR + ridge);
      const rx = Math.ceil(r + 0.6);
      const cx0 = Math.round(px);
      const cy0 = Math.round(py);
      const cz0 = Math.round(pz);

      if (prev) {
        const bridgeCol = isClaw ? CLAW_MID : BONE_MID;
        bridgeOrtho(prev[0], prev[1], prev[2], cx0, cy0, cz0, bridgeCol, MAT_STONE);
      }
      prev = [cx0, cy0, cz0];

      for (let dx = -rx; dx <= rx; dx++) {
        for (let dy = -rx; dy <= rx; dy++) {
          for (let dz = -rx; dz <= rx; dz++) {
            const x = cx0 + dx;
            const y = cy0 + dy;
            const z = cz0 + dz;
            if (!inBounds(x, y, z)) continue;
            // 略微扁化的翼骨横截面（前背厚、侧面棱角分明）
            const d = Math.sqrt(
              (dx * dx) / (r * r)
              + (dy * dy) / ((r * 1.08) * (r * 1.08))
              + (dz * dz) / ((r * 0.88) * (r * 0.88))
            );
            if (d > 1.0) continue;

            if (isClaw) {
              let col = CLAW_MID;
              let mat = MAT_STONE;
              if (t > 0.72 || dy < -r * 0.25) col = CLAW_EDGE;
              else if (dy > r * 0.25 && t < 0.65) col = CLAW_TIP;
              // 爪背细微石英矿脉反光
              if (veinAlong && dy >= r * 0.35 && Math.abs(dz) <= 0.7 && t > 0.12 && t < 0.7) {
                col = QUARTZ_SILVER;
                mat = MAT_VEIN;
              }
              setVox(x, y, z, col, mat);
            } else {
              const band = waveBand(x, y, z);
              let col = BONE_MID;
              let mat = MAT_STONE;
              if (dy > r * 0.38 || band > 0.45) col = BONE_PALE;
              else if (dy > 0 || band > 0.1) col = BONE_LIGHT;
              else if (dy < -r * 0.35 || band < -0.45) col = BONE_CORE;
              else col = BONE_WEATHERED;

              // 骨棱与石英微裂矿脉
              if (veinAlong && d > 0.68 && Math.abs(Math.sin(t * 24 + dz * 0.9)) > 0.92 && dy > -0.5) {
                col = dy > 0.5 ? QUARTZ_GLEAM : QUARTZ_SILVER;
                mat = MAT_VEIN;
              }
              setVox(x, y, z, col, mat);
            }
          }
        }
      }
    }
  };

  // 1. 厚实稳固的岩化翼根与肩胛断口基座（贴地 y = 0..16）
  for (let y = 0; y <= 16; y++) {
    const t = y / 16;
    const radX = 12.5 - t * 3.8 + Math.sin(y * 0.75) * 0.6;
    const radZ = 9.5 - t * 2.2 + Math.cos(y * 0.65) * 0.5;
    const centerX = 21 + t * 3.5;
    const centerZ = 24 - t * 0.8;
    for (let x = Math.floor(centerX - radX - 2); x <= Math.ceil(centerX + radX + 2); x++) {
      for (let z = Math.floor(centerZ - radZ - 2); z <= Math.ceil(centerZ + radZ + 2); z++) {
        if (!inBounds(x, y, z)) continue;
        const nx = (x - centerX) / radX;
        const nz = (z - centerZ) / radZ;
        // 多面岩块切削轮廓（非圆润圆柱）
        const facet = Math.abs(nx) * 0.35 + Math.abs(nz) * 0.25;
        const dist = Math.sqrt(nx * nx + nz * nz) + facet * 0.18;
        if (dist > 1.05) continue;

        const band = waveBand(x, y, z);
        let col = GNEISS_MID;
        let mat = MAT_STONE;

        if (y <= 2) {
          col = band > 0 ? GNEISS_DARK : BASALT_DEEP;
        } else if (dist > 0.82 && nx < -0.25 && y >= 4 && y <= 13) {
          // 翼根左侧钙化骨断口外环
          col = band > 0.1 ? BONE_LIGHT : BONE_MID;
        } else if (band > 0.42) {
          col = GNEISS_HIGH;
        } else if (band > 0.05) {
          col = GNEISS_LIGHT;
        } else if (band < -0.45) {
          col = SLATE_SHADOW;
        } else {
          col = GNEISS_DARK;
        }

        // 嵌入基座裂隙的银灰石英矿脉
        const veinSignal = Math.abs((x - centerX) * 0.55 - (y - 6) * 0.72 + Math.sin(z * 0.45) * 1.6);
        if (y >= 2 && y <= 14 && dist > 0.65 && veinSignal < 0.72) {
          col = y > 8 ? QUARTZ_GLEAM : QUARTZ_SILVER;
          mat = MAT_VEIN;
        }
        setVox(x, y, z, col, mat);
      }
    }
  }

  // 翼根右侧岩片承重托脚（y = 0..11，支撑展开翼片的后缘重量）
  for (let y = 0; y <= 11; y++) {
    const t = y / 11;
    const cxR = 39 + t * 5.5;
    const czR = 26 + t * 1.5;
    const rx = 9.5 - t * 2.5;
    const rz = 6.2 - t * 1.4;
    for (let x = Math.floor(cxR - rx - 1); x <= Math.ceil(cxR + rx + 1); x++) {
      for (let z = Math.floor(czR - rz - 1); z <= Math.ceil(czR + rz + 1); z++) {
        if (!inBounds(x, y, z)) continue;
        const nx = (x - cxR) / rx;
        const nz = (z - czR) / rz;
        if (nx * nx + nz * nz > 1.0) continue;
        const band = waveBand(x, y, z);
        let col = y <= 2 ? BASALT_DEEP : (band > 0.25 ? GNEISS_LIGHT : (band < -0.25 ? SLATE_SHADOW : GNEISS_DARK));
        let mat = MAT_STONE;
        if (y >= 3 && Math.abs((x - cxR) + (y - 5) * 0.8) < 0.75 && Math.abs(nz) > 0.55) {
          col = QUARTZ_ASH;
          mat = MAT_VEIN;
        }
        setVox(x, y, z, col, mat);
      }
    }
  }

  // 翼根底桥加强，确保主翼根与后侧岩托在贴地处连续厚实
  for (let y = 0; y <= 8; y++) {
    for (let x = 24; x <= 41; x++) {
      for (let z = 19; z <= 31; z++) {
        const edge = Math.abs(z - 25) / (6.2 - y * 0.22);
        if (edge > 1.0) continue;
        const band = waveBand(x, y, z);
        const col = y <= 1 ? BASALT_DEEP : (band > 0.3 ? GNEISS_MID : (band < -0.3 ? SLATE_SHADOW : GNEISS_DARK));
        setVox(x, y, z, col, MAT_STONE);
      }
    }
  }

  // 2. 定义半折展开岩翼的关键解剖坐标
  const P_ROOT = [20, 10, 23];
  const P_ELBOW = [17, 29, 21];
  const P_WRIST = [38, 52, 20];

  const P_F1_MID = [58, 56, 24];
  const P_F1_TIP = [75, 45, 29];

  const P_F2_MID = [56, 40, 26];
  const P_F2_TIP = [71, 25, 31];

  const P_F3_MID = [48, 25, 27];
  const P_F3_TIP = [59, 10, 31];

  const P_INNER_ANCHOR = [38, 12, 26];

  // 3. 叠层片麻岩翼片（先雕刻叠层石翼膜，再叠加突出翅骨与指骨关节，使层次分明）
  // 每个翼区由多层台阶状片麻岩板叠加而成，带下缘锯齿缺口与微裂银灰石英矿脉
  const sculptGneissWingBay = (a, b, c, bayIndex, scallopDepth = 0.16) => {
    const samplesU = 44;
    const samplesV = 44;
    for (let iu = 0; iu <= samplesU; iu++) {
      for (let iv = 0; iv <= samplesV - iu; iv++) {
        const u = iu / samplesU;
        const v = iv / samplesV;
        const w = 1 - u - v;

        // 翼片下缘（w 接近 0，沿 b->c 边）做成石兽翼膜的自然扇形弧缺与石片锯齿
        const edgeFactor = Math.sin(u * Math.PI);
        const featherNotch = Math.abs(Math.sin(u * Math.PI * 3.0 + bayIndex * 0.7)) * 0.045;
        if (w < scallopDepth * edgeFactor + featherNotch && u > 0.08 && v > 0.08) {
          continue;
        }

        // 翼片微微外拱，避免平板感
        const archZ = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 2.4;
        const px = a[0] * w + b[0] * u + c[0] * v;
        const py = a[1] * w + b[1] * u + c[1] * v;
        const pz = a[2] * w + b[2] * u + c[2] * v + archZ;

        // 叠层台阶厚度：靠近腕骨(w大)厚 3-4 体素，靠近外缘阶梯减薄至 2 体素
        const tier = Math.floor((1 - w) * 4.5);
        const tierStep = (tier % 2 === 0) ? 0.5 : -0.35;
        const halfThick = Math.max(0.85, 1.55 - (1 - w) * 0.55);

        const ix = Math.round(px);
        const iy = Math.round(py);
        for (let dz = -Math.ceil(halfThick); dz <= Math.ceil(halfThick); dz++) {
          const iz = Math.round(pz + dz + tierStep * 0.4);
          if (!inBounds(ix, iy, iz)) continue;
          if (Math.abs(dz) > halfThick + 0.15) continue;

          const band = waveBand(ix, iy, iz);
          const strata = Math.sin((1 - w) * 18 + bayIndex * 1.4 + band * 1.2);
          let col = GNEISS_MID;
          let mat = MAT_STONE;

          // 片麻岩叠层明暗：上阶亮灰、下阶暗页岩、接缝深玄武灰
          if (strata > 0.55) col = GNEISS_HIGH;
          else if (strata > 0.1) col = GNEISS_LIGHT;
          else if (strata > -0.35) col = GNEISS_MID;
          else if (strata > -0.72) col = GNEISS_DARK;
          else col = SLATE_SHADOW;

          // 外缘暗影压边增强剪影轮廓
          if (w < scallopDepth * edgeFactor + featherNotch + 0.09) {
            col = BASALT_DEEP;
          }

          // 微裂银灰石英矿脉：沿叠层裂隙穿梭
          const veinA = Math.abs(Math.sin(u * 13.5 - v * 9.2 + bayIndex * 2.1 + band * 0.9));
          const veinB = Math.abs(u * 1.15 - v * 0.85 + Math.sin(w * 11 + bayIndex) * 0.12);
          if ((veinA > 0.965 || veinB < 0.032) && Math.abs(dz) >= halfThick - 0.85 && w > 0.14) {
            col = strata > 0 ? QUARTZ_GLEAM : (band > 0 ? QUARTZ_SILVER : QUARTZ_STEEL);
            mat = MAT_VEIN;
          }

          setVox(ix, iy, iz, col, mat);
        }
      }
    }
  };

  // 三片主叠层岩翼区 + 根部折翼岩片
  sculptGneissWingBay(P_WRIST, P_F1_TIP, P_F2_TIP, 0, 0.15);
  sculptGneissWingBay(P_WRIST, P_F2_TIP, P_F3_TIP, 1, 0.17);
  sculptGneissWingBay(P_WRIST, P_F3_TIP, P_INNER_ANCHOR, 2, 0.12);
  sculptGneissWingBay(P_ELBOW, P_WRIST, P_INNER_ANCHOR, 3, 0.08);
  sculptGneissWingBay(P_ROOT, P_ELBOW, P_INNER_ANCHOR, 4, 0.04);

  // 4. 粗壮岩化主翅骨（肱骨 -> 肘关节 -> 前臂骨 -> 翼腕巨节）
  sculptStoneBone(
    [
      [21, 9, 23, 5.2],
      [18, 19, 22, 4.4],
      [17, 29, 21, 4.7],
      [25, 41, 20, 3.9],
      [38, 52, 20, 4.6],
    ],
    { steps: 140, ridgeFreq: 16, veinAlong: true }
  );

  // 肘部岩化骨刺（后伸石锥，强化侧面剪影层次）
  sculptStoneBone(
    [
      [17, 29, 21, 3.4],
      [10, 29, 20, 2.3],
      [5, 25, 19, 1.0],
    ],
    { steps: 60, isClaw: true, veinAlong: true }
  );

  // 翼腕巨型关节节结与石英矿簇护甲
  for (let dx = -5; dx <= 5; dx++) {
    for (let dy = -5; dy <= 5; dy++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.sqrt((dx * dx) / 24 + (dy * dy) / 26 + (dz * dz) / 20);
        if (d > 1.0) continue;
        const x = P_WRIST[0] + dx;
        const y = P_WRIST[1] + dy;
        const z = P_WRIST[2] + dz;
        let col = dy > 1 ? BONE_PALE : (dy < -1 ? BONE_CORE : BONE_LIGHT);
        let mat = MAT_STONE;
        if (d > 0.72 && Math.abs(dx - dy * 0.6) < 1.1 && dz <= 1) {
          col = QUARTZ_GLEAM;
          mat = MAT_VEIN;
        }
        setVox(x, y, z, col, mat);
      }
    }
  }

  // 翼腕顶锋利钩状石爪（大拇指岩爪）
  sculptStoneBone(
    [
      [38, 53, 20, 3.1],
      [33, 60, 23, 2.2],
      [26, 63, 26, 1.3],
      [21, 61, 28, 0.75],
    ],
    { steps: 80, isClaw: true, veinAlong: true }
  );

  // 翼腕副护爪（短而锐利，形成双钩剪影）
  sculptStoneBone(
    [
      [41, 54, 19, 2.1],
      [43, 61, 18, 1.3],
      [40, 64, 17, 0.75],
    ],
    { steps: 50, isClaw: true, veinAlong: false }
  );

  // 5. 三支放射状粗壮翼指骨 + 关节瘤 + 尖锐石爪
  // 第一翼指（主前缘，最长最粗）
  sculptStoneBone(
    [
      [38, 52, 20, 3.6],
      [48, 55, 22, 2.9],
      [58, 56, 24, 3.2],
      [67, 52, 27, 2.1],
      [75, 45, 29, 1.2],
    ],
    { steps: 130, ridgeFreq: 14, veinAlong: true }
  );
  // 第一翼指末端弯曲石爪
  sculptStoneBone(
    [
      [74, 46, 29, 1.35],
      [77, 42, 30, 0.9],
      [76, 38, 31, 0.7],
    ],
    { steps: 45, isClaw: true, veinAlong: false }
  );

  // 第二翼指（中段支撑）
  sculptStoneBone(
    [
      [38, 52, 20, 3.0],
      [48, 46, 23, 2.4],
      [56, 40, 26, 2.7],
      [64, 33, 29, 1.9],
      [71, 25, 31, 1.1],
    ],
    { steps: 120, ridgeFreq: 12, veinAlong: true }
  );
  // 第二翼指末端石爪
  sculptStoneBone(
    [
      [70, 26, 31, 1.2],
      [73, 22, 32, 0.85],
      [72, 18, 32, 0.7],
    ],
    { steps: 40, isClaw: true, veinAlong: false }
  );

  // 第三翼指（下缘承重骨）
  sculptStoneBone(
    [
      [38, 52, 20, 2.8],
      [43, 38, 24, 2.3],
      [48, 25, 27, 2.6],
      [54, 17, 29, 2.0],
      [59, 10, 31, 1.3],
    ],
    { steps: 110, ridgeFreq: 12, veinAlong: true }
  );
  // 第三翼指末端石爪
  sculptStoneBone(
    [
      [58, 11, 31, 1.25],
      [62, 7, 32, 0.9],
      [63, 4, 32, 0.75],
    ],
    { steps: 40, isClaw: true, veinAlong: false }
  );

  // 翼指中段粗壮关节瘤与矿脉镶嵌
  const knuckles = [
    [P_F1_MID, 3.3],
    [P_F2_MID, 2.9],
    [P_F3_MID, 2.8],
  ];
  for (const [pt, rad] of knuckles) {
    const r = Math.ceil(rad);
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dz = -r; dz <= r; dz++) {
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) / rad;
          if (d > 1.0) continue;
          const x = pt[0] + dx;
          const y = pt[1] + dy;
          const z = pt[2] + dz;
          let col = dy > 0.5 ? BONE_PALE : (dy < -0.8 ? BONE_CORE : BONE_MID);
          let mat = MAT_STONE;
          if (d > 0.74 && Math.abs(dx + dy) <= 1 && dz >= 0) {
            col = QUARTZ_SILVER;
            mat = MAT_VEIN;
          }
          setVox(x, y, z, col, mat);
        }
      }
    }
  }

  // 6. 翼片表面立体片麻岩鳞脊（强化正反两面光影与厚重分层感）
  const spineRidges = [
    [[26, 22, 23, 1.7], [38, 28, 25, 1.5], [52, 28, 28, 1.2]],
    [[30, 34, 22, 1.6], [44, 37, 24, 1.4], [60, 38, 28, 1.1]],
    [[34, 44, 21, 1.5], [49, 46, 24, 1.3], [65, 45, 28, 1.0]],
  ];
  for (const ridgePts of spineRidges) {
    let prev = null;
    for (let s = 0; s <= 56; s++) {
      const t = s / 56;
      const [px, py, pz, r] = evalCurve(ridgePts, t);
      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      if (prev) bridgeOrtho(prev[0], prev[1], prev[2], ix, iy, iz, GNEISS_DARK, MAT_STONE);
      prev = [ix, iy, iz];
      for (let dy = -1; dy <= 1; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dy) + Math.abs(dz) * 0.7 > r + 0.3) continue;
          const isVein = (dy === 0 && Math.abs(dz) === 2 && (s % 5 === 0 || s % 5 === 1));
          const col = isVein
            ? (s % 2 === 0 ? QUARTZ_GLEAM : QUARTZ_DARK)
            : (dy > 0 ? GNEISS_HIGH : (dy < 0 ? SLATE_SHADOW : GNEISS_MID));
          setVox(ix, iy + dy, iz + dz, col, isVein ? MAT_VEIN : MAT_STONE);
        }
      }
    }
  }

  // 7. 用 g.clear() 雕出肩胛骨断口处的深槽凹痕（保留厚实底壁与外圈，不破坏单连通性）
  for (let y = 6; y <= 11; y++) {
    for (let z = 22; z <= 25; z++) {
      const dist = Math.hypot(y - 8.5, z - 23.5);
      if (dist <= 1.8) {
        g.clear(10, y, z);
        g.clear(11, y, z);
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
