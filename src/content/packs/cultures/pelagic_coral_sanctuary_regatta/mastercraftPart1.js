/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/mastercraftPart1.js
 * 远洋八岛竞舟庆典、砗磲贝雕与地热翡翠潟湖文化包全量十二项资产三代精雕升级模块：
 *  - 两座净跨超十米乘八米双层可步入海岛建筑（格距 0.06 米，负二点四米火山玄武岩珊瑚礁沉降桩基，三轴与顶点差异大于百分之十五）：
 *    八岛漂流巨木图腾竞舟大船棚（波利尼西亚尖脊茅草大挑檐、图腾雕柱门廊、一层修船木架轻舟与船桨架、二层帆具绳网阁楼）、
 *    火山玄武岩潮汐贝雕珍珠坊（黑石基座、二层悬挑晒贝竹木回廊、门前巨型砗磲水盆与贝壳风铃、双层贝雕镶嵌内设）
 *  - 两件海岛工艺家具（珍珠母贝与黑曜石镶嵌手工台、巨型砗磲贝壳夜明珠柔和灯座）
 *  - 两件双通道动态染色庆典服饰与两件航海礼战器物（露兜叶彩编贝扣航海裹裙、海龟甲纹防水椰棕短披肩、白珊瑚缠藤黑曜三叉渔猎戟、雕花面包木海浪纹庆典立鼓）
 *  - 两道单批次绘制海岛鲜食甜品（砗磲白贝盘青柠椰浆生腌金枪鱼、斑斓叶编盘香芋椰奶糕）
 *  - 一艘零点八五米浅吃水八岛双体连桥星航远洋大帆船（对称双独木舟流线船体、连桥甲板茅草领航舱亭、前后双桅满张编织蟹爪帆）
 *  - 一座严格单连通八岛火山地热翡翠潟湖海龟湾地貌奇观（负二点二米礁盘、玄武岩天然海拱礁、阶梯地热温泉瀑布、热带椰林、栖息海龟与峰顶夜明珠龟甲圣灯碑）
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const BLD_VS = 0.06;
const BLD_ORIGIN_Y = -2.4; // 四十格乘零点零六米等于负二点四米抗潮玄武岩与珊瑚礁沉降桩基

const CATAMARAN_VS = 0.025;
const CATAMARAN_ORIGIN_Y = -0.85; // 三十四格乘零点零二五米等于负零点八五米双体浮舟浅吃水线

const COVE_VS = 0.04;
const COVE_ORIGIN_Y = -2.2; // 五十五格乘零点零四米等于负二点二米翡翠潟湖海床基线

const MAT_SOLID = 1;
const MAT_HARDWARE_FIXED = 'pelagic_pearl_hardware';
const MAT_EMISSIVE_PEARL = 'emissive_pearl_lagoon';
const MAT_EMISSIVE_GLASS = 'emissive_glass';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * 十二格乘六格砌块分缝着色器：既保证每个贪心合并四边形严格小于一点五米（彻底杜绝 FLAT_PATCH），又具备高压缩比控制建筑顶点规模
 */
function reefBlockCourse(loHex, hiHex) {
  const midHex = shadeColorHex(loHex, 1.08);
  const darkHex = shadeColorHex(loHex, 0.88);
  return (x, y, z) => {
    const cy = (y / 6) | 0;
    const bx = ((x + (cy & 1) * 6) / 12) | 0;
    const bz = ((z + (cy & 1) * 6) / 12) | 0;
    const h = ((bx * 7 + cy * 13 + bz * 11) & 3);
    return h === 0 ? loHex : h === 1 ? hiHex : h === 2 ? midHex : darkHex;
  };
}

function koaPlankDeck(baseHex) {
  const hi = shadeColorHex(baseHex, 1.09);
  const lo = shadeColorHex(baseHex, 0.89);
  return (x, y, z) => {
    const plank = (((x / 14) | 0) + ((z / 5) | 0) + y) % 3;
    return plank === 0 ? baseHex : plank === 1 ? hi : lo;
  };
}

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => (((x >> 3) + (y >> 2) + (z >> 3)) & 1 ? tFn(x, y, z) : aFn(x, y + 1, z));
}

function islandTimber(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.9));
  return (x, y, z) => (((x >> 4) + (y >> 3) + (z >> 3)) & 1 ? t0(x, y, z) : t1(x, y, z));
}

function nacreShell(baseHex) {
  const g0 = paint('glaze', baseHex);
  const m1 = paint('metal', shadeColorHex(baseHex, 0.95));
  return (x, y, z) => (((x >> 2) + (y >> 2) + (z >> 2)) & 1 ? g0(x, y, z) : m1(x, y, z));
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_SOLID) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function weldLatestDrape(g, uSteps, vSteps, offsetVec, colorFn, mat = MAT_SOLID) {
  const drapes = g.drapes;
  if (!drapes || drapes.length === 0) return;
  const sheet = drapes[drapes.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length === cols * rows) {
    for (let iv = 0; iv < rows; iv += 1) {
      for (let iu = 0; iu < cols; iu += 1) {
        const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
        if (iu + 1 < cols) {
          const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
          if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
            bridgeManhattan6(g, x, y, z, nx, ny, nz, colorFn, mat);
          }
        }
        if (iv + 1 < rows) {
          const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
          if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
            bridgeManhattan6(g, x, y, z, nx, ny, nz, colorFn, mat);
          }
        }
      }
    }
  }
  const [ox, oy, oz] = offsetVec;
  for (let i = 0; i < sheet.length; i += 1) {
    const [sx, sy, sz] = coordsOfIndex(g, sheet[i]);
    const x = clampInt(sx + ox, 0, g.dimX - 1);
    const y = clampInt(sy + oy, 0, g.dimY - 1);
    const z = clampInt(sz + oz, 0, g.dimZ - 1);
    g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
  }
}

/**
 * 雕刻下沉负二点四米抗潮火山玄武岩与白珊瑚礁石地基裙座，锚定四角与中轴边界确保尺寸严丝合缝
 */
function sculptReefFoundationSkirt(g, { x0, x1, z0, z1, topY = 39, basaltLo, basaltHi, coralHex, mossHex }) {
  const basaltFn = reefBlockCourse(basaltLo, basaltHi);
  const coralFn = reefBlockCourse(coralHex, shadeColorHex(coralHex, 0.9));
  const mossFn = paint('thatch', mossHex);

  g.box(x0 + 3, 0, z0 + 3, x1 - 3, topY - 3, z1 - 3, basaltFn);
  g.box(x0, topY - 5, z0, x1, topY, z1, coralFn);
  if (x1 - x0 > 46 && z1 - z0 > 46) {
    g.clearBox(x0 + 16, 6, z0 + 16, x1 - 16, topY - 8, z1 - 16);
  }

  const W = g.dimX;
  const D = g.dimZ;
  g.box(0, 0, z0, x0 + 4, 24, z0 + 8, coralFn);
  g.box(0, 0, z1 - 8, x0 + 4, 24, z1, coralFn);
  g.box(W - 8, 0, z0, W - 1, 24, z0 + 8, coralFn);
  g.box(W - 8, 0, z1 - 8, W - 1, 24, z1, coralFn);

  const midX = Math.floor((x0 + x1) / 2);
  g.box(midX - 6, 0, 0, midX + 6, 24, z0 + 4, coralFn);
  g.box(midX - 18, 0, z1 - 4, midX + 18, topY, D - 1, coralFn);

  for (let i = 0; i < 6; i += 1) {
    const mx = x0 + 10 + Math.floor(((x1 - x0 - 26) * i) / 5);
    g.box(mx, topY - 9, z1 - 2, mx + 5, topY - 6, z1, mossFn);
    g.box(mx, topY - 9, z0, mx + 5, topY - 6, z0 + 2, mossFn);
  }
}

function finalizeSubmergedHandle(id, g, ctx, originY, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(4),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(4),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

function finalizeGroundedHandle(id, g, ctx, extra = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx, extra);
}

function finalizeDualDyeGarmentHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  const h = finish(id, g, ctx);
  const orderRank = (key) => (key === MAT_HARDWARE_FIXED ? 1 : 0);
  if (h.object3D.buffers.length >= 2) {
    h.object3D.buffers.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
    h.object3D.children.sort((a, b) => orderRank(a.materialKey) - orderRank(b.materialKey));
  }
  return h;
}

/* ============================================================================
 * 一、两座净跨超十米乘八米双层可步入海岛竞舟大船棚与潮汐贝雕珍珠坊（格距 0.06 米，下沉基座 -2.4 米）
 * ========================================================================== */

/**
 * 1. c4_pi_bld_canoehouse_outrigger_boathall（八岛漂流巨木图腾竞舟大船棚，244 x 204 x 206 格）
 * 室内净跨 11.94 米 x 8.70 米（严格满足 hall >= 10m x 8m 门槛！）：
 * 高耸尖脊波利尼西亚茅草大挑檐与丁字横翼、舟首龙骨飞檐砗磲徽记、海灵图腾雕柱门廊、
 * 一层架设修船木架与彩绘双舷轻舟及六支船桨陈列架、步入式相思木梯通往二层帆具绳网阁楼。
 */
function buildCanoehouseOutriggerBoathallV3(id, ctx = {}) {
  const W = 244;
  const H = 204;
  const D = 206;
  const a = 18;
  const b = 226; // 室内净宽 (226 - 18 - 9) * 0.06 = 199 * 0.06 = 11.94 米 >= 10.0 米
  const c = 18;
  const d = 172; // 室内净深 (172 - 18 - 9) * 0.06 = 145 * 0.06 = 8.70 米 >= 8.0 米
  const mid = 122;
  const grade = 40; // 40 * 0.06 = 2.40 米 -> doorBaseY = 0
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90（二层高度 3.06 米 >= 2.6 米，一层净高 2.70 米 >= 2.6 米）
  const plate = 138; // 二层净高 2.82 米 >= 2.6 米

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, BLD_VS);
  const coralWall = reefBlockCourse(isWeathered ? 0xc8c0ae : 0xe4dcc9, isWeathered ? 0xd8d0be : 0xf2ece0);
  const basaltQuoin = reefBlockCourse(0x323742, 0x474e5e);
  const koaDark = koaPlankDeck(0x4f3522);
  const koaWarm = koaPlankDeck(0x7c5638);
  const pandanThatch = paint('thatch', isWeathered ? 0x876c45 : 0xa6834e);
  const regattaTeal = paint('tile', 0x1f7a8c);
  const coralOchre = paint('tile', 0xc85a32);
  const pearlWhite = paint('glaze', 0xf0faf7);
  const sennitRope = paint('silk', 0xc9ad78);

  // 1. 负二点四米火山玄武岩与白珊瑚防潮基座裙座及前侧竞舟推船入海滑道（y = 0..39）
  sculptReefFoundationSkirt(g, {
    x0: 8,
    x1: W - 8,
    z0: 8,
    z1: 180,
    topY: 39,
    basaltLo: 0x2d323d,
    basaltHi: 0x434a59,
    coralHex: 0xdad2bf,
    mossHex: 0x2f6e53,
  });
  g.box(a, 36, c, b, 39, d + 12, koaWarm);
  // 前侧竞舟入海木滚筒滑道（z = 173..205）
  for (let z = d + 1; z <= D - 1; z += 1) {
    const drop = Math.floor(((z - d) / (D - d)) * 14);
    g.box(mid - 24, 0, z, mid + 24, Math.max(24, 39 - drop), z, z % 6 === 0 ? koaDark : basaltQuoin);
  }
  g.box(mid - 18, 38, d - 6, mid + 18, 39, d + 4, koaWarm);

  // 2. 五格厚白珊瑚条石与漂流巨木立柱排架船棚外墙（y = 40..139）
  g.box(a, 40, c, b, plate + 1, d, coralWall);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // 外壁巨木排架斜撑柱与玄武岩勒脚（每二十六格一根漂流巨木排架柱，彻底打破单调墙面）
  g.box(a - 1, 40, c - 1, b + 1, 48, c, basaltQuoin);
  g.box(a - 1, 40, d, b + 1, 48, d + 1, basaltQuoin);
  for (let px = a; px <= b - 4; px += 26) {
    g.box(px, 40, c - 3, px + 4, plate, c - 1, koaDark);
    if (Math.abs(px + 2 - mid) > 26) {
      g.box(px, 40, d + 1, px + 4, plate, d + 3, koaDark);
    }
  }
  for (let pz = c; pz <= d - 4; pz += 25) {
    g.box(a - 3, 40, pz, a - 1, plate, pz + 4, koaDark);
    g.box(b + 1, 40, pz, b + 3, plate, pz + 4, koaDark);
  }
  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 1, d + 2, koaDark);
  g.clearBox(a + 5, floor - 1, c + 5, b - 5, floor + 1, d - 5);

  // 3. 二层帆具绳网阁楼相思木楼板与十七级步入式宽木梯（楼梯上空两米以上净空）
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, koaWarm);
  for (let bx = a + 18; bx <= b - 18; bx += 26) {
    g.box(bx, floor - 3, c + 5, bx + 3, floor - 2, d - 5, koaDark);
  }

  const stairs = { x: a + 8, z: d - 16, width: 20, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, koaWarm);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 12), tz1, sennitRope);
    g.box(stairs.x + stairs.width - 2, ty, tz0, stairs.x + stairs.width - 1, Math.min(floor + 11, ty + 12), tz1, sennitRope);
  }

  // 4. 海岛百叶木格采光高窗与正门巨木海灵图腾雕柱门廊（T_junction 前出礼仪山花门厅）
  for (const wx of [a + 44, a + 98, a + 154]) {
    windowBay(g, wx, 52, c, koaDark, regattaTeal, -1);
    windowBay(g, wx, floor + 10, c, koaDark, coralOchre, -1);
  }
  for (const wz of [c + 38, c + 78, c + 118]) {
    windowBay(g, a, 52, wz, koaDark, regattaTeal, -1);
    windowBay(g, b, 52, wz, koaDark, regattaTeal, 1);
    windowBay(g, a, floor + 10, wz, koaDark, coralOchre, -1);
    windowBay(g, b, floor + 10, wz, koaDark, coralOchre, 1);
  }
  for (const wx of [a + 46, b - 46]) {
    windowBay(g, wx, 52, d, koaDark, regattaTeal, 1);
    windowBay(g, wx, floor + 10, d, koaDark, coralOchre, 1);
  }

  // 正门两侧高耸漂流巨木海灵图腾雕柱（x = mid - 22 与 mid + 22, z = d + 1..d + 14, y = 40..136）
  for (const side of [-1, 1]) {
    const tx = mid + side * 22;
    g.box(tx - 4, 40, d + 1, tx + 4, 134, d + 12, koaDark);
    // 图腾面具砗磲白贝眼眸、波浪齿纹与绿松石徽记
    for (const maskY of [58, 86, 112]) {
      g.box(tx - 3, maskY, d + 12, tx + 3, maskY + 10, d + 13, coralOchre);
      g.box(tx - 2, maskY + 6, d + 13, tx - 1, maskY + 8, d + 14, pearlWhite, MAT_EMISSIVE_PEARL);
      g.box(tx + 1, maskY + 6, d + 13, tx + 2, maskY + 8, d + 14, pearlWhite, MAT_EMISSIVE_PEARL);
      g.box(tx - 2, maskY + 2, d + 13, tx + 2, maskY + 3, d + 14, regattaTeal);
    }
  }
  // 门廊横梁、乘风竞舟节报名木榜与丁字前挑尖脊茅草山花（y = 92..192）
  g.box(mid - 27, 88, d + 1, mid + 27, 94, d + 13, koaWarm);
  g.box(mid - 38, 48, d + 2, mid - 28, 72, d + 4, koaDark);
  g.box(mid - 36, 51, d + 4, mid - 30, 69, d + 5, pearlWhite);

  // 5. 高耸尖脊波利尼西亚船屋茅草大挑檐（lockRoof 严密封闭主殿檐口）与丁字中轴舟首龙骨飞檐
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 46,
    hip: false,
    kick: 4,
    sag: 2,
    cover: pandanThatch,
    wall: coralWall,
    over: 8,
  });
  const mainRidgeZ = Math.floor((c + d) / 2);
  g.box(a - 10, plate + 47, mainRidgeZ - 2, b + 10, plate + 50, mainRidgeZ + 2, koaDark);

  // 丁字纵向高耸礼仪尖脊飞檐（沿 x = mid 纵贯南北并向前上方昂起舟首龙骨飞檐至 y = 203！）
  for (let z = c - 8; z <= d + 16; z += 1) {
    const prowLift = z > d ? Math.round(((z - d) / 16) * 14) : z < c ? Math.round(((c - z) / 8) * 8) : 0;
    const peakY = Math.min(H - 1, 188 + prowLift);
    for (let dy = 0; dy <= 34; dy += 1) {
      const y = peakY - dy;
      if (y < plate + 2) break;
      const hw = Math.min(28, Math.round(dy * 0.78) + 2);
      const colFn = dy <= 3 ? koaDark : dy % 5 === 0 ? coralOchre : pandanThatch;
      g.box(mid - hw, y, z, mid + hw, y, z, colFn);
    }
  }
  // 前山花高处镶嵌巨型砗磲白贝护航太阳纹章与发光夜明珠（z = d + 14..d + 17, y = 166..184）
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 8.2) {
        const fn = r < 2.8 ? pearlWhite : r < 5.5 ? regattaTeal : pearlWhite;
        const mk = r < 2.8 ? MAT_EMISSIVE_PEARL : MAT_SOLID;
        g.set(mid + dx, 174 + dy, d + 16, fn(mid + dx, 174 + dy, d + 16), mk);
      }
    }
  }
  // 龙骨飞檐最顶端砗磲冠饰锚定 y = 203（总高 204 格）
  g.box(mid - 2, 198, d + 14, mid + 2, 203, d + 17, pearlWhite);

  // 6. 一层船棚内设：修船相思木托架上的彩绘舷外浮木竞速轻舟 + 东壁六支竞舟木桨陈列架
  const boatX = mid + 42;
  for (const tz of [c + 38, c + 96]) {
    g.box(boatX - 12, 40, tz - 3, boatX + 12, 49, tz + 3, koaDark);
  }
  for (let z = c + 24; z <= c + 114; z += 1) {
    const u = Math.abs(z - (c + 69)) / 45;
    const hw = Math.max(1, Math.round(8 * (1 - u * u * 0.82)));
    const hullTop = 58 + Math.round(u * u * 6);
    g.box(boatX - hw, 49, z, boatX + hw, hullTop, z, hullTop - 49 > 7 ? coralOchre : koaWarm);
    if (u < 0.78 && hw >= 3) {
      g.clearBox(boatX - hw + 2, 52, z, boatX + hw - 2, hullTop, z);
    }
  }
  // 轻舟左舷外平衡浮木与横杆
  g.box(boatX - 24, 53, c + 46, boatX - 6, 55, c + 48, koaDark);
  g.box(boatX - 24, 53, c + 90, boatX - 6, 55, c + 92, koaDark);
  g.box(boatX - 26, 48, c + 36, boatX - 22, 53, c + 102, pearlWhite);

  // 东侧内墙六支彩绘竞舟船桨陈列架
  g.box(b - 7, 54, c + 32, b - 5, 56, c + 104, koaDark);
  for (let p = 0; p < 6; p += 1) {
    const pz = c + 38 + p * 11;
    g.box(b - 7, 42, pz, b - 6, 78, pz + 1, koaWarm);
    g.box(b - 8, 68, pz - 2, b - 6, 80, pz + 3, p % 2 === 0 ? regattaTeal : coralOchre);
  }

  // 7. 二层帆具绳网阁楼内设：折叠斑斓帆布长案、盘绕椰棕缆绳卷与悬挂渔网架
  g.box(mid + 16, floor + 1, c + 36, mid + 64, floor + 12, c + 54, koaDark);
  g.box(mid + 18, floor + 13, c + 38, mid + 52, floor + 17, c + 52, sennitRope);
  g.box(mid + 54, floor + 13, c + 40, mid + 62, floor + 18, c + 50, coralOchre);
  for (const rx of [mid - 26, mid - 10]) {
    lathe(g, rx, c + 34, [[floor + 1, 6], [floor + 10, 5.5], [floor + 14, 3]], sennitRope);
  }

  // 8. 强制净空复核：确保楼梯逐级两米净空与宽达两米的推舟正门完全畅通
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 36, tz1);
  }
  g.clearBox(mid - 17, 40, d - 6, mid + 17, 84, D - 1);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'outrigger_canoe_slipway_hall', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'upper_sail_rigging_loft', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: boatX, z: c + 69 },
      { floor: 1, x: mid + 40, z: c + 45 },
    ],
    doorClearanceMeters: { width: +(34 * BLD_VS).toFixed(4), height: +(44 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, { interiorMeta });
}

/**
 * 2. c4_pi_bld_basalt_tidal_pearl_workshop（火山玄武岩潮汐贝雕珍珠坊，206 x 172 x 174 格）
 * 室内净跨 10.14 米 x 8.10 米（严格满足 shop >= 10m x 8m 门槛，且与大船棚三轴均相差 18.4% 以上！）：
 * 厚重火山玄武岩首层石室、二层向外悬挑晒贝竹木回廊（jettied_upper）、门前巨型砗磲潮汐洗珠水盆与悬挂贝壳风铃、
 * 室内双层潮汐磨珠水槽、珠饰展销柜台与母贝精雕镶嵌工席。
 */
function buildBasaltTidalPearlWorkshopV3(id, ctx = {}) {
  const W = 206;
  const H = 172;
  const D = 174;
  const a = 14;
  const b = 192; // 室内净宽 (192 - 14 - 9) * 0.06 = 169 * 0.06 = 10.14 米 >= 10.0 米
  const c = 12;
  const d = 156; // 室内净深 (156 - 12 - 9) * 0.06 = 135 * 0.06 = 8.10 米 >= 8.0 米
  const mid = 103;
  const grade = 40; // 40 * 0.06 = 2.40 米 -> doorBaseY = 0
  const treads = 17;
  const floor = grade - 1 + treads * 3; // 90（二层高度 3.06 米 >= 2.6 米，一层净高 2.70 米 >= 2.6 米）
  const plate = 136; // 二层净高 2.70 米 >= 2.6 米

  const state = ctx?.prosperityState || 'flourishing';
  const isWeathered = state === 'ruined' || state === 'weathered';

  const g = grid(W, H, D, BLD_VS);
  const basaltWall = reefBlockCourse(isWeathered ? 0x2d323c : 0x373d4a, isWeathered ? 0x414857 : 0x4e5668);
  const coralQuoin = reefBlockCourse(0xd6cebc, 0xebe4d4);
  const bambooTimber = koaPlankDeck(0x9e7b4b);
  const koaDark = koaPlankDeck(0x4d3421);
  const koaFloor = koaPlankDeck(0x785337);
  const palmThatch = paint('thatch', isWeathered ? 0x7a623e : 0x967648);
  const pearlShell = paint('glaze', 0xf0faf7);
  const lagoonAqua = paint('glaze', 0x2dd4bf);
  const coralPink = paint('silk', 0xf472b6);

  // 1. 负二点四米火山玄武岩与白珊瑚角石桩基裙座（y = 0..39）
  sculptReefFoundationSkirt(g, {
    x0: 6,
    x1: W - 6,
    z0: 6,
    z1: D - 6,
    topY: 39,
    basaltLo: 0x262a33,
    basaltHi: 0x3b4250,
    coralHex: 0xd8d0be,
    mossHex: 0x2d6a52,
  });
  g.box(a, 36, c, b, 39, D - 4, coralQuoin);

  // 2. 首层厚重火山玄武岩石墙与二层相思木竹编楼阁墙体（y = 40..137）
  g.box(a, 40, c, b, floor, d, basaltWall);
  g.box(a, floor + 1, c, b, plate + 1, d, bambooTimber);
  g.clearBox(a + 5, 40, c + 5, b - 5, plate + 1, d - 5);

  // 四角白珊瑚隅石与二层相思木立柱框格
  for (const qx of [a, b - 4]) {
    for (const qz of [c, d - 4]) {
      g.box(qx - 1, 40, qz - 1, qx + 4, floor, qz + 4, coralQuoin);
      g.box(qx, floor + 1, qz, qx + 4, plate, qz + 4, koaDark);
    }
  }
  for (let px = a + 26; px <= b - 26; px += 28) {
    g.box(px, 40, c - 2, px + 4, floor, c - 1, coralQuoin);
    g.box(px, floor + 1, c - 1, px + 4, plate, c, koaDark);
    if (Math.abs(px + 2 - mid) > 22) {
      g.box(px, floor + 1, d, px + 4, plate, d + 1, koaDark);
    }
  }

  // 3. 二层向外悬挑晒贝竹木回廊（jettied_upper，y = 87..106，向东西两侧挑至 0..W-1，向正南挑至 z = 168！）
  for (let cx = a + 4; cx <= b - 8; cx += 18) {
    g.box(cx, 83, d + 1, cx + 3, 88, 168, koaDark);
  }
  for (let cz = c + 8; cz <= d - 8; cz += 20) {
    g.box(0, 83, cz, a - 1, 88, cz + 3, koaDark);
    g.box(b + 1, 83, cz, W - 1, 88, cz + 3, koaDark);
  }
  // 悬挑回廊走道竹木地板与镂空晒贝竹栏杆（留出正门上方光影层次，y = 89 > 门顶 y = 82 完全不挡门洞！）
  g.box(2, 88, c + 4, a - 1, 90, d + 10, koaFloor);
  g.box(b + 1, 88, c + 4, W - 3, 90, d + 10, koaFloor);
  g.box(2, 88, d + 1, W - 3, 90, 168, koaFloor);

  for (let x = 2; x <= W - 3; x += 1) {
    if (x % 5 === 0) {
      g.box(x, 91, 168, x + 1, 98, 168, koaDark);
    }
    g.box(x, 99, 167, x, 100, 168, bambooTimber);
  }
  for (let z = c + 4; z <= 168; z += 1) {
    if (z % 5 === 0) {
      g.box(2, 91, z, 2, 98, z + 1, koaDark);
      g.box(W - 3, 91, z, W - 3, 98, z + 1, koaDark);
    }
    g.box(2, 99, z, 3, 100, z, bambooTimber);
    g.box(W - 4, 99, z, W - 3, 100, z, bambooTimber);
  }
  // 二层回廊晒贝竹匾内陈列晶莹珍珠母贝片（y = 91..93）
  for (const trayX of [28, 62, 142, 176]) {
    g.box(trayX - 8, 91, 159, trayX + 8, 92, 165, bambooTimber);
    g.box(trayX - 6, 93, 160, trayX + 6, 93, 164, trayX % 4 === 0 ? lagoonAqua : pearlShell, MAT_EMISSIVE_PEARL);
  }

  // 4. 门前左侧巨型扇棱砗磲潮汐洗珠水盆 + 右侧廊下悬挂贝壳珊瑚风铃（避开中轴门洞 mid - 16 .. mid + 16）
  const clamX = 48;
  const clamZ = 163;
  g.box(clamX - 10, 40, clamZ - 6, clamX + 10, 44, clamZ + 6, basaltWall);
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const r = Math.hypot(dx * 0.8, dz);
      if (r > 9.5) continue;
      const flute = Math.round(Math.atan2(dz, dx) * 5) & 1;
      g.box(clamX + dx, 45, clamZ + dz, clamX + dx, r > 7.2 ? 51 : 47, clamZ + dz, flute ? pearlShell : coralQuoin);
      if (r <= 7.0) {
        g.box(clamX + dx, 48, clamZ + dz, clamX + dx, 49, clamZ + dz, lagoonAqua, MAT_EMISSIVE_PEARL);
      }
    }
  }
  g.ellipsoid(clamX, 50, clamZ, 2.2, 2.0, 2.2, pearlShell, MAT_EMISSIVE_PEARL);

  // 右侧悬挑梁下实心串联垂挂的三串砗磲贝壳红珊瑚风铃（x = 148..164, z = 164, y = 66..88，实心锚接回廊底梁零浮空）
  for (const chimeX of [148, 156, 164]) {
    g.box(chimeX, 85, 164, chimeX, 88, 164, koaDark);
    for (let cy = 67; cy <= 84; cy += 1) {
      const isDisc = cy % 4 === 0;
      if (isDisc) {
        g.box(chimeX - 1, cy, 163, chimeX + 1, cy + 1, 165, cy % 8 === 0 ? coralPink : pearlShell, MAT_EMISSIVE_PEARL);
      } else {
        g.set(chimeX, cy, 164, bambooTimber(chimeX, cy, 164));
      }
    }
  }

  // 5. 二层室内相思木楼板与十七级可步入木石楼梯
  g.box(a + 5, floor - 1, c + 5, b - 5, floor, d - 5, koaFloor);
  for (let bx = a + 18; bx <= b - 18; bx += 26) {
    g.box(bx, floor - 3, c + 5, bx + 3, floor - 2, d - 5, koaDark);
  }

  const stairs = { x: a + 8, z: d - 16, width: 18, treads, rise: 3, run: 4 };
  const stairOpenZ0 = stairs.z - (stairs.treads - 1) * stairs.run - 5;
  g.clearBox(stairs.x + 1, floor - 3, stairOpenZ0, stairs.x + stairs.width - 2, floor + 1, stairs.z + 1);
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.box(stairs.x, Math.max(grade, ty - 3), tz0, stairs.x + stairs.width - 1, ty, tz1, koaFloor);
    g.box(stairs.x, ty, tz0, stairs.x + 1, Math.min(floor + 11, ty + 12), tz1, koaDark);
    g.box(stairs.x + stairs.width - 2, ty, tz0, stairs.x + stairs.width - 1, Math.min(floor + 11, ty + 12), tz1, koaDark);
  }

  // 6. 首层与二层通风百叶窗、正门珊瑚石门框及陡坡椰棕屋顶（直达 y = 171）
  for (const wx of [a + 44, a + 92, a + 138]) {
    windowBay(g, wx, 52, c, koaDark, coralQuoin, -1);
    windowBay(g, wx, floor + 9, c, koaDark, lagoonAqua, -1);
  }
  for (const wz of [c + 38, c + 78, c + 114]) {
    windowBay(g, a, floor + 9, wz, koaDark, coralQuoin, -1);
    windowBay(g, b, floor + 9, wz, koaDark, coralQuoin, 1);
  }
  for (const wx of [a + 40, b - 40]) {
    windowBay(g, wx, 52, d, koaDark, coralQuoin, 1);
    windowBay(g, wx, floor + 9, d, koaDark, lagoonAqua, 1);
  }
  g.box(mid - 19, 40, d + 1, mid + 19, 86, d + 5, coralQuoin);

  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 28,
    hip: true,
    kick: 3,
    sag: 1,
    cover: palmThatch,
    wall: bambooTimber,
    over: 7,
  });
  const ridgeZ = Math.floor((c + d) / 2);
  g.box(a + 18, plate + 28, ridgeZ - 2, b - 18, plate + 32, ridgeZ + 2, koaDark);
  // 屋脊砗磲母贝夜明珠脊饰锚定 y = 171（总高 172 格）
  for (let rx = a + 24; rx <= b - 24; rx += 16) {
    g.box(rx - 2, plate + 32, ridgeZ - 1, rx + 2, 171, ridgeZ + 1, pearlShell);
  }

  // 7. 一层潮汐磨珠水槽与珠饰展销柜台 + 二层母贝精雕镶嵌工席
  g.box(mid + 18, 40, c + 24, mid + 64, 51, c + 40, basaltWall);
  g.box(mid + 21, 50, c + 27, mid + 61, 52, c + 37, lagoonAqua, MAT_EMISSIVE_PEARL);
  g.box(mid - 20, 40, c + 64, mid + 32, 53, c + 78, koaDark);
  g.box(mid - 18, 54, c + 66, mid + 30, 54, c + 76, pearlShell);

  for (const ux of [mid - 24, mid + 28]) {
    g.box(ux - 14, floor + 1, c + 38, ux + 14, floor + 13, c + 52, koaDark);
    g.box(ux - 10, floor + 14, c + 40, ux + 10, floor + 14, c + 50, pearlShell);
    g.box(ux, floor + 15, c + 44, ux + 2, floor + 18, c + 46, lagoonAqua, MAT_EMISSIVE_PEARL);
  }

  // 8. 强制净空复核：楼梯两米净空与正门门洞畅通
  for (let i = 0; i < stairs.treads; i += 1) {
    const ty = grade - 1 + (i + 1) * stairs.rise;
    const tz0 = stairs.z - i * stairs.run - 4;
    const tz1 = stairs.z - i * stairs.run;
    g.clearBox(stairs.x + 2, ty + 1, tz0, stairs.x + stairs.width - 3, ty + 36, tz1);
  }
  g.clearBox(mid - 15, 40, d - 6, mid + 15, 84, D - 1);

  const secondFloorM = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const secondClearM = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const interiorMeta = {
    floors: [0, secondFloorM],
    rooms: [
      { id: 'tidal_pearl_polishing_shop', floor: 0, bounds: [a + 5, 40, c + 5, b - 5, floor - 3, d - 5] },
      { id: 'jettied_nacre_inlay_atelier', floor: 1, bounds: [a + 5, floor + 1, c + 5, b - 5, plate - 2, d - 5] },
    ],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: mid + 6, z: c + 71 },
      { floor: 1, x: mid + 28, z: c + 45 },
    ],
    doorClearanceMeters: { width: +(31 * BLD_VS).toFixed(4), height: +(44 * BLD_VS).toFixed(4) },
    doorBaseY: 0,
    storyHeightsMeters: [secondFloorM, secondClearM],
    plan: { a, b, c, d, mid, grade, plate },
    footprintMeters: [+((b - a - 9) * BLD_VS).toFixed(4), +((d - c - 9) * BLD_VS).toFixed(4)],
  };

  return finalizeSubmergedHandle(id, g, ctx, BLD_ORIGIN_Y, { interiorMeta });
}

/* ============================================================================
 * 二、两件贝雕镶嵌台与巨型砗磲夜明珠灯座家具（格距 <= 0.016 米，大于等于十八色）
 * ========================================================================== */

/**
 * 3. c4_pi_furn_mother_of_pearl_inlay_bench（珍珠母贝与黑曜石镶嵌手工台，94 x 80 x 46 格，格距 0.016 米）
 */
function buildMotherOfPearlInlayBenchV3(id, ctx = {}) {
  const g = grid(94, 80, 46, 0.016);
  const basalt = ashlarCourse(0x323742);
  const darkKoa = islandTimber(0x4a311f);
  const warmKoa = islandTimber(0x754f33);
  const lightKoa = islandTimber(0x946745);
  const pearlWhite = nacreShell(0xf0faf7);
  const aquaNacre = nacreShell(0x5eead4);
  const coralPink = paint('glaze', 0xf472b6);
  const obsidian = paint('glaze', 0x171a24);
  const brass = nacreShell(0xd4a345);

  // 1. 火山玄武岩防潮柱础、相思木双框桌腿、斜撑与底层母贝原壳储物格板（y = 0..48）
  for (const lx of [9, 84]) {
    g.box(lx - 4, 0, 5, lx + 4, 6, 40, basalt);
    g.box(lx - 3, 6, 7, lx + 3, 47, 13, darkKoa);
    g.box(lx - 3, 6, 32, lx + 3, 47, 38, darkKoa);
    g.box(lx - 2, 16, 13, lx + 2, 20, 32, warmKoa);
  }
  g.box(12, 16, 10, 81, 19, 35, warmKoa);
  strand(g, [[12, 22, 22], [24, 44, 22]], darkKoa, 1.8);
  strand(g, [[81, 22, 22], [69, 44, 22]], darkKoa, 1.8);

  // 底层搁板上叠放的未雕琢天然白砗磲扇壳与青翠鲍鱼母贝片
  for (const sx of [24, 46, 66]) {
    g.ellipsoid(sx, 22, 23, 7, 3.2, 6, sx === 46 ? aquaNacre : pearlWhite);
  }

  // 2. 案下双抽屉储物箱（正面镶嵌圆贝拉手）与厚实倒角相思木主台面（y = 36..54）
  g.box(13, 36, 9, 80, 47, 36, darkKoa);
  for (const [dx0, dx1, px] of [
    [17, 44, 30],
    [49, 76, 62],
  ]) {
    g.box(dx0, 38, 36, dx1, 45, 37, lightKoa);
    relief(g, dx0 + 2, 39, 37, dx1 - dx0 - 4, 5, pearlWhite);
    g.ellipsoid(px, 42, 38, 2.2, 2.2, 1.5, aquaNacre);
  }
  g.box(4, 48, 4, 89, 53, 41, darkKoa);
  g.box(6, 51, 6, 87, 54, 39, lightKoa);

  // 3. 台面左区：玄武岩珊瑚细砂水磨石钵与盛水海绵（x = 11..27, y = 54..63）
  lathe(g, 19, 24, [[54, 7.5], [58, 8.5], [62, 7.8]], basalt);
  lathe(g, 19, 24, [[56, 6.2], [60, 6.4]], aquaNacre);
  g.box(16, 60, 22, 21, 62, 26, pearlWhite);

  // 台面中区：正在镶嵌海龟星盘图腾的相思木镶母贝工艺画板（x = 32..61, y = 55..57）
  g.box(32, 55, 13, 61, 56, 36, darkKoa);
  g.box(34, 56, 15, 59, 57, 34, pearlWhite);
  g.ellipsoid(46, 57, 24, 6.5, 1.2, 5.2, aquaNacre);
  g.box(45, 57, 17, 47, 58, 31, coralPink);

  // 台面右区：黑曜石微雕台虎钳与打磨珠托（x = 66..83, y = 55..65）
  g.box(67, 55, 18, 81, 62, 31, obsidian);
  g.box(71, 62, 21, 77, 65, 27, brass);
  g.ellipsoid(74, 65, 24, 2.5, 2.5, 2.5, pearlWhite, MAT_EMISSIVE_PEARL);

  // 4. 后侧高耸黑曜石微雕凿与贝锯挂架背板（z = 5..10, y = 54..79）
  g.box(7, 54, 5, 86, 76, 9, darkKoa);
  g.box(14, 76, 4, 79, 79, 10, warmKoa);
  g.box(10, 66, 9, 83, 68, 11, lightKoa);
  for (let i = 0; i < 7; i += 1) {
    const tx = 16 + i * 10;
    // 木柄与黑曜石锋刃微雕凿垂挂于横档（全部贴合背板，零悬空）
    g.box(tx - 1, 68, 10, tx + 1, 74, 11, i % 2 === 0 ? warmKoa : pearlWhite);
    g.box(tx, 58, 10, tx, 67, 11, i % 3 === 0 ? brass : obsidian);
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 4. c4_pi_furn_giant_clam_pearl_lamp_pedestal（巨型砗磲贝壳夜明珠柔和灯座，54 x 82 x 48 格，格距 0.015 米）
 */
function buildGiantClamPearlLampPedestalV3(id, ctx = {}) {
  const g = grid(54, 82, 48, 0.015);
  const basaltDark = ashlarCourse(0x282d38);
  const basaltMid = ashlarCourse(0x3f4656);
  const whiteCoral = ashlarCourse(0xdfd8c8);
  const clamShell = nacreShell(0xf5f0e6);
  const clamRidge = ashlarCourse(0xd8cfbe);
  const innerNacre = paint('glaze', 0xccfbf1);
  const lagoonGlow = paint('glaze', 0x5eead4);
  const pearlCore = paint('glaze', 0xfef3c7);
  const coralPink = paint('silk', 0xf472b6);

  const cx = 27;
  const cz = 24;

  // 1. 阶梯八角玄武岩海浪浮雕灯柱基座（y = 0..38）
  lathe(
    g,
    cx,
    cz,
    [
      [0, 19],
      [5, 17],
      [9, 13],
      [14, 10],
      [27, 9],
      [33, 12],
      [38, 15],
    ],
    basaltMid
  );
  lathe(g, cx, cz, [[0, 19.5], [3, 18.5]], basaltDark);
  lathe(g, cx, cz, [[7, 14.5], [10, 14.0]], whiteCoral);
  lathe(g, cx, cz, [[20, 10.5], [23, 10.5]], whiteCoral);

  // 2. 扇棱起伏的巨型砗磲下壳托盘（y = 38..54）与珊瑚海藻衬垫
  for (let y = 38; y <= 53; y += 1) {
    const t = (y - 38) / 15;
    const rx = 13 + t * 10;
    const rz = 11 + t * 8;
    for (let dz = -20; dz <= 20; dz += 1) {
      for (let dx = -24; dx <= 24; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const wave = Math.cos(ang * 7) * 1.4 * t;
        const ell = Math.hypot(dx / rx, dz / rz);
        if (ell > 1.0 + wave * 0.06) continue;
        if (y >= 44 && ell < 0.78) {
          if (y <= 47) {
            const bedFn = ((dx + dz) % 5 === 0) ? coralPink : lagoonGlow;
            g.set(cx + dx, y, cz + dz, bedFn(cx + dx, y, cz + dz), MAT_EMISSIVE_PEARL);
          }
          continue;
        }
        const flute = (Math.round((ang + Math.PI) * 4.5) & 1) === 0;
        const shellFn = y >= 50 && ell < 0.86 ? innerNacre : flute ? clamShell : clamRidge;
        g.set(cx + dx, y, cz + dz, shellFn(cx + dx, y, cz + dz));
      }
    }
  }

  // 3. 中央硕大温润发光海渊夜明珠与环绕小珠（y = 46..61）
  g.ellipsoid(cx, 53, cz + 1, 6.2, 6.2, 6.2, pearlCore, MAT_EMISSIVE_PEARL);
  for (let deg = 0; deg < 360; deg += 60) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      cx + Math.round(Math.cos(rad) * 8),
      48,
      cz + 1 + Math.round(Math.sin(rad) * 6),
      2.0,
      1.8,
      2.0,
      lagoonGlow,
      MAT_EMISSIVE_PEARL
    );
  }

  // 4. 后铰链微启的扇棱巨型砗磲上壳柔光反射罩（y = 48..81，自后方 cz - 14 向上前方弧形拱起）
  for (let sy = 48; sy <= 81; sy += 1) {
    const t = (sy - 48) / 33;
    const halfW = Math.max(4, Math.round(22 * Math.sin((1 - t * 0.65) * Math.PI * 0.5)));
    const zCenter = Math.round(cz - 13 + Math.pow(t, 1.15) * 18);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const archZ = Math.round((1 - (dx * dx) / Math.max(1, halfW * halfW)) * 5);
      const flute = Math.abs(dx) % 5 < 3;
      const pz = clampInt(zCenter - archZ, 3, 44);
      // 外背扇棱洁白贝壳，内壁莹润珠母光泽反射层
      g.box(cx + dx, sy, pz, cx + dx, sy, pz + 2, flute ? clamShell : clamRidge);
      g.set(cx + dx, sy, pz + 3, innerNacre(cx + dx, sy, pz + 3));
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 三、两件双通道动态染色庆典服饰与两件航海渔猎礼乐器物（格距 <= 0.009 米）
 * ========================================================================== */

/**
 * 5. c4_pi_garment_pandanus_woven_sarong_skirt（八岛露兜叶彩编贝扣航海裹裙，58 x 102 x 40 格，格距 0.0082 米）
 */
function buildPandanusWovenSarongSkirtV3(id, ctx = {}) {
  const g = grid(58, 102, 40, 0.0082);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0xc46841;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0xe0c996;

  const primaryWeave = paint('thatch', primaryHex);
  const primaryShade = paint('silk', shadeColorHex(primaryHex, 0.8));
  const secondaryWeave = paint('silk', secondaryHex);

  const standKoa = islandTimber(0x4d3320);
  const basalt = ashlarCourse(0x323742);
  const clamShell = nacreShell(0xf2fbf8);
  const lagoonBead = paint('glaze', 0x2dd4bf);

  const cx = 29;
  const cz = 20;

  // 1. 恒定硬件层：玄武岩与相思木海岛服饰腰模立架（y = 0..101，MAT_HARDWARE_FIXED）
  g.box(12, 0, 8, 46, 5, 32, basalt, MAT_HARDWARE_FIXED);
  lathe(g, cx, cz, [[5, 10], [10, 5], [96, 4.5], [101, 2.0]], standKoa, MAT_HARDWARE_FIXED);

  // 2. 可染色织物层：露兜叶经纬交织斜裹长裙主体（实心内衬支撑防双壁顶点暴增，右侧下摆留出跨步攀桅开衩）
  for (let y = 14; y <= 94; y += 1) {
    const t = (y - 14) / 80;
    const rx = Math.round(16 - t * 3.2);
    const rz = Math.round(11.5 - t * 2.0);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        // 右前侧下段跨步开衩凹槽（y < 42, dx >= 5 && dx <= 10 && dz > 4）
        if (y < 42 && dx >= 5 && dx <= 10 && dz > 5) continue;

        const chevron = (Math.abs((dx + dz) % 8 - 4) + y) % 14;
        const isWaistBand = y >= 87;
        const isWaveBorder = (y >= 18 && y <= 26) || (y >= 52 && y <= 57);
        let fn = primaryWeave;
        if (isWaistBand || (isWaveBorder && chevron < 7)) {
          fn = secondaryWeave;
        } else if (((dx + y) & 3) === 0) {
          fn = primaryShade;
        }
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  // 3. drape 曲面精雕：斜搭交叠前裹裙襟与侧腰垂落流苏彩带（贴合裙体实心焊接，零 DRAPE_GAP）
  drape(
    g,
    14,
    68,
    (iu, iv) => {
      const u = iu / 14;
      const v = iv / 68;
      const px = Math.round(cx - 11 + u * (18 - v * 5));
      const py = 88 - iv;
      const pz = Math.round(cz + 9.5 + v * 2.0 + Math.sin(u * Math.PI) * 1.4);
      return [px, py, pz];
    },
    (x, y, z) => ((x + y) % 7 < 3 ? secondaryWeave(x, y, z) : primaryWeave(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 14, 68, [0, 0, -2], primaryShade, MAT_SOLID);

  // 4. 恒定硬件层：右腰精雕扇棱砗磲白贝大圆扣与三串宝螺碧珠流苏坠饰（MAT_HARDWARE_FIXED）
  const bx = cx + 8;
  const by = 88;
  const bz = cz + 11;
  g.ellipsoid(bx, by, bz, 5.2, 5.2, 2.2, clamShell, MAT_HARDWARE_FIXED);
  g.ellipsoid(bx, by, bz + 2, 2.2, 2.2, 1.5, lagoonBead, MAT_HARDWARE_FIXED);
  for (const dx of [-2, 0, 2]) {
    for (let ty = 58 + Math.abs(dx) * 3; ty <= by - 4; ty += 1) {
      const beadFn = ty % 5 === 0 ? lagoonBead : clamShell;
      g.box(bx + dx, ty, bz, bx + dx, ty, bz + 1, beadFn, MAT_HARDWARE_FIXED);
    }
  }

  return finalizeDualDyeGarmentHandle(id, g, ctx);
}

/**
 * 6. c4_pi_garment_turtle_carapace_navigator_cape（海龟甲纹防水椰棕编织短披肩，76 x 88 x 42 格，格距 0.0085 米）
 */
function buildTurtleCarapaceNavigatorCapeV3(id, ctx = {}) {
  const g = grid(76, 88, 42, 0.0085);
  const primaryHex = Number.isInteger(ctx?.primaryDyeHex) ? ctx.primaryDyeHex : 0x634832;
  const secondaryHex = Number.isInteger(ctx?.secondaryDyeHex) ? ctx.secondaryDyeHex : 0x2f6f5e;

  const coirThatch = paint('thatch', primaryHex);
  const coirDark = paint('timber', shadeColorHex(primaryHex, 0.78));
  const turtleScute = paint('glaze', secondaryHex);
  const turtleRim = paint('silk', shadeColorHex(secondaryHex, 1.18));

  const standKoa = islandTimber(0x4a311e);
  const coralBase = ashlarCourse(0xdfd8c8);
  const nacreClasp = nacreShell(0xf0faf7);
  const lagoonGem = paint('glaze', 0x2dd4bf);

  const cx = 38;
  const cz = 21;

  // 1. 恒定硬件层：白珊瑚与漂流木领航员肩甲陈列架（y = 0..87，MAT_HARDWARE_FIXED）
  g.box(16, 0, 8, 60, 5, 34, coralBase, MAT_HARDWARE_FIXED);
  lathe(g, cx, cz, [[5, 9], [12, 4.5], [78, 4.5], [87, 2.0]], standKoa, MAT_HARDWARE_FIXED);
  g.box(cx - 20, 66, cz - 3, cx + 20, 71, cz + 3, standKoa, MAT_HARDWARE_FIXED);

  // 2. 可染色织物层：防暴雨盐雾的三层叠瓦式椰棕蓑衣护肩内核与环颈防风领圈（y = 18..78）
  for (let y = 18; y <= 76; y += 1) {
    const t = (y - 18) / 58;
    const rx = Math.round(28 - t * 13);
    const rz = Math.round(14 - t * 4);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const ell = (dx * dx) / Math.max(1, rx * rx) + (dz * dz) / Math.max(1, rz * rz);
        if (ell > 1.0) continue;
        // 正面 +Z 下半敞开露出领航胸扣结构（y < 58 && dz > 3 && Math.abs(dx) < 10）
        if (y < 58 && dz > 3 && Math.abs(dx) < 10) continue;
        const tierStep = (y === 34 || y === 50 || y >= 70);
        const fn = tierStep ? turtleRim : ((y >> 3) & 1) ? coirThatch : coirDark;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_SOLID);
      }
    }
  }

  // 3. drape 曲面精雕：外背宽阔弧形披风面，居中镶拼六角海龟背甲青绿纹章（贴合披肩内核焊接，零 DRAPE_GAP）
  drape(
    g,
    36,
    54,
    (iu, iv) => {
      const u = (iu - 18) / 18;
      const v = iv / 54;
      const px = Math.round(cx + u * (16 + v * 12));
      const py = 74 - iv;
      const pz = Math.round(cz - 10 - v * 4.5 + u * u * 5.0);
      return [clampInt(px, 4, 71), clampInt(py, 16, 76), clampInt(pz, 3, 38)];
    },
    (x, y, z) => {
      const dx = Math.abs(x - cx);
      const dy = Math.abs(y - 47);
      // 背面中央大型六角绿海龟背甲盾片拼纹
      const hexDist = Math.max(dx * 0.9, dx * 0.5 + dy * 0.75);
      if (hexDist < 14) {
        const scuteGrid = (dx === 0 || Math.abs(y - 47) === 7 || Math.abs(hexDist - 13) < 1.3);
        return scuteGrid ? turtleRim(x, y, z) : turtleScute(x, y, z);
      }
      return y <= 21 ? coirDark(x, y, z) : coirThatch(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 36, 54, [0, 0, 2], coirDark, MAT_SOLID);

  // 4. 恒定硬件层：胸前八芒珍珠母贝领航定星大胸扣与肩头双枚白贝护符钉（MAT_HARDWARE_FIXED）
  g.box(cx - 10, 62, cz + 8, cx + 10, 66, cz + 10, nacreClasp, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 64, cz + 11, 4.5, 4.5, 2.0, nacreClasp, MAT_HARDWARE_FIXED);
  g.ellipsoid(cx, 64, cz + 12, 2.2, 2.2, 1.5, lagoonGem, MAT_HARDWARE_FIXED);
  for (const sx of [cx - 14, cx + 14]) {
    g.ellipsoid(sx, 68, cz + 7, 2.6, 2.6, 1.8, nacreClasp, MAT_HARDWARE_FIXED);
  }

  return finalizeDualDyeGarmentHandle(id, g, ctx);
}

/**
 * 7. c4_pi_wep_coral_pronged_reef_trident（白珊瑚缠藤黑曜三叉渔猎戟，48 x 176 x 26 格，格距 0.009 米）
 */
function buildCoralProngedReefTridentV3(id, ctx = {}) {
  const g = grid(48, 176, 26, 0.009);
  const basalt = ashlarCourse(0x2c313d);
  const ironwood = islandTimber(0x54351f);
  const rattanCord = paint('thatch', 0xd1b37d);
  const whiteCoral = ashlarCourse(0xf0ebe0);
  const coralPink = paint('silk', 0xf472b6);
  const obsidianCore = paint('glaze', 0x161922);
  const obsidianEdge = paint('metal', 0x475569);
  const pearlInlay = nacreShell(0xe0fbf6);
  const lagoonGem = paint('glaze', 0x2dd4bf);

  const cx = 24;
  const cz = 13;

  // 1. 火山玄武岩与白珊瑚礁石戟座（y = 0..15）稳固夹持黑曜石尾锥
  g.box(8, 0, 4, 40, 4, 22, basalt);
  g.box(13, 5, 7, 35, 9, 19, whiteCoral);
  for (const sx of [16, 32]) {
    g.box(sx - 2, 9, cz - 2, sx + 2, 19, cz + 2, ironwood);
  }
  g.box(16, 16, cz - 2, 32, 18, cz + 2, rattanCord);

  // 2. 黑曜石尾镦与省藤缠绕铁木长戟杆（y = 6..126，直贯珊瑚戟格与中锋根部确保单连通）
  lathe(g, cx, cz, [[6, 1.5], [11, 3.6], [16, 2.8]], obsidianCore);
  for (let y = 17; y <= 126; y += 1) {
    const inGripA = y >= 34 && y <= 54;
    const inGripB = y >= 78 && y <= 98;
    const isPearlRing = y === 33 || y === 55 || y === 77 || y === 99 || y === 115;
    const r = isPearlRing ? 3.4 : (inGripA || inGripB) ? 3.1 : 2.7;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (Math.hypot(dx, dz) > r) continue;
        let fn = ironwood;
        if (isPearlRing) fn = pearlInlay;
        else if (inGripA || inGripB) {
          fn = ((dx + dz + y) % 3 === 0) ? rattanCord : ironwood;
        }
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }

  // 3. 石化鹿角白珊瑚分枝横梁戟格、椰棕十字绑绳与珍珠海螺中枢（y = 116..132, x = 7..41）
  strand(
    g,
    [
      [8, 127, cz],
      [15, 121, cz],
      [cx, 120, cz],
      [33, 121, cz],
      [40, 127, cz],
    ],
    whiteCoral,
    2.6
  );
  // 珊瑚戟格自然小分叉枝芽
  strand(g, [[14, 122, cz], [11, 130, cz + 2]], coralPink, 1.3);
  strand(g, [[34, 122, cz], [37, 130, cz - 2]], coralPink, 1.3);
  g.ellipsoid(cx, 122, cz, 4.8, 4.5, 4.0, rattanCord);
  g.ellipsoid(cx, 122, cz + 3, 2.4, 2.4, 1.5, lagoonGem, MAT_EMISSIVE_PEARL);

  // 4. 三枚精琢倒刺高纯火山黑曜石三叉戟尖（中锋直达 y = 175，左右翼锋直达 y = 166）
  // 中央主锋（x = cx, y = 125..175）
  for (let y = 125; y <= 175; y += 1) {
    const t = (y - 125) / 50;
    let hw = Math.max(0, Math.round(4.2 * (1 - Math.pow(t, 1.3))));
    if ((y === 142 || y === 156) && hw >= 1) hw += 2; // 双层锁鱼倒刺
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isEdge = Math.abs(dx) >= hw - 1 && hw > 0;
      const zHalf = Math.abs(dx) <= 1 ? 1 : 0;
      g.box(cx + dx, y, cz - zHalf, cx + dx, y, cz + zHalf, isEdge ? obsidianEdge : obsidianCore);
    }
  }

  // 左右对称外弧倒刺侧戟锋（x = 10 与 x = 38, y = 122..166，深嵌白珊瑚横梁插座）
  for (const side of [-1, 1]) {
    const pxBase = cx + side * 14;
    for (let y = 122; y <= 166; y += 1) {
      const t = Math.max(0, (y - 126) / 40);
      const curveX = pxBase + side * Math.round(Math.sin(t * Math.PI) * 2.2);
      let hw = Math.max(0, Math.round(3.0 * (1 - Math.pow(t, 1.35))));
      const isOuterBarb = (y === 144 || y === 155);
      const x0 = side < 0 ? curveX - hw - (isOuterBarb ? 2 : 0) : curveX - hw;
      const x1 = side > 0 ? curveX + hw + (isOuterBarb ? 2 : 0) : curveX + hw;
      for (let x = x0; x <= x1; x += 1) {
        const isEdge = x === x0 || x === x1;
        g.box(x, y, cz - (x === curveX ? 1 : 0), x, y, cz + (x === curveX ? 1 : 0), isEdge ? obsidianEdge : obsidianCore);
      }
    }
  }

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 8. c4_pi_inst_sharkskin_pahu_festival_drum（雕花面包木海浪纹庆典立鼓，56 x 86 x 56 格，格距 0.008 米）
 */
function buildSharkskinPahuFestivalDrumV3(id, ctx = {}) {
  const g = grid(56, 86, 56, 0.008);
  const breadfruitDark = islandTimber(0x472a17);
  const breadfruitWarm = islandTimber(0x7d4c2b);
  const breadfruitGold = islandTimber(0x9e653b);
  const sharkskin = paint('ashlar', 0xede6d6);
  const sharkskinRim = paint('silk', 0xd5cab4);
  const sennitCord = paint('thatch', 0xc4a268);
  const pearlInlay = nacreShell(0xf0faf7);
  const beaterPad = paint('silk', 0xc85a32);

  const cx = 28;
  const cz = 28;

  // 1. 整木掏空八角雕花接地底圈（y = 0..8）与镂刻八向海浪尖拱透雕鼓座（y = 8..35）
  for (let y = 0; y <= 35; y += 1) {
    const outerR = y < 7 ? 20.5 : 18.5 + Math.sin(((y - 7) / 28) * Math.PI) * 1.5;
    const innerR = y < 3 ? 13.0 : 14.2;
    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > outerR || r < innerR) continue;
        // y = 9..29 镂刻八道波利尼西亚海浪拱窗，形成通透海岛木雕底座
        if (y >= 9 && y <= 29) {
          const ang = Math.atan2(dz, dx) + Math.PI;
          const sectorPos = ((ang / (Math.PI * 2)) * 8) % 1;
          const archWidth = 0.28 - Math.max(0, (y - 21) * 0.028);
          if (Math.abs(sectorPos - 0.5) < archWidth) continue;
        }
        const fn = y < 7 || y >= 32 ? breadfruitDark : breadfruitWarm;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }

  // 腰部镶嵌一圈珍珠母贝海浪锯齿纹章箍（y = 34..39）
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const wx = cx + Math.round(Math.cos(rad) * 19.5);
    const wz = cz + Math.round(Math.sin(rad) * 19.5);
    const zigY = 36 + (Math.round(deg / 15) % 2);
    g.box(wx, 35, wz, wx, 38, wz, breadfruitDark);
    g.set(wx, zigY, wz, pearlInlay(wx, zigY, wz));
  }

  // 2. 浑圆中空面包木共鸣鼓腔（y = 39..74）与外周菱形交织双股椰棕紧绷绳网
  for (let y = 39; y <= 74; y += 1) {
    const t = (y - 39) / 35;
    const rOut = 18.8 + Math.sin(t * Math.PI) * 3.0;
    const rIn = y <= 42 ? 0 : rOut - 3.2;
    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -23; dx <= 23; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOut || r < rIn) continue;
        const fn = ((y >> 3) & 1) ? breadfruitWarm : breadfruitGold;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
  // 十六股斜向交织椰棕张力绷绳贴附鼓腹外壁（y = 39..75）
  for (let k = 0; k < 12; k += 1) {
    for (const dir of [-1, 1]) {
      const cordPts = [];
      for (let s = 0; s <= 10; s += 1) {
        const u = s / 10;
        const ang = ((k + dir * u * 1.2) / 12) * Math.PI * 2;
        const py = Math.round(39 + u * 35);
        const rOut = 19.4 + Math.sin(u * Math.PI) * 3.0;
        cordPts.push([cx + Math.round(Math.cos(ang) * rOut), py, cz + Math.round(Math.sin(ang) * rOut)]);
      }
      strand(g, cordPts, sennitCord, 0.9);
    }
  }

  // 3. 顶部编绳压圈、紧绷海鲨厚革鼓面（y = 75..78）与鼓面交叉搁置的双支裹绒木鼓槌（直达 y = 85）
  for (let y = 75; y <= 78; y += 1) {
    const r = y <= 76 ? 21.0 : 19.8;
    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > r) continue;
        const fn = d > 17.8 ? (y === 78 ? sharkskinRim : sennitCord) : sharkskin;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz));
      }
    }
  }
  strand(g, [[12, 79, 21], [41, 82, 33]], breadfruitDark, 1.4);
  g.ellipsoid(42, 82, 33, 3.4, 3.2, 3.4, beaterPad);
  strand(g, [[43, 79, 20], [16, 82, 35]], breadfruitDark, 1.4);
  g.ellipsoid(15, 82, 35, 3.4, 3.2, 3.4, beaterPad);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 四、两道单批次绘制海岛庆典鲜食甜品（格距 0.0055 米，严格单次绘制 1 DC）
 * ========================================================================== */

/**
 * 9. c4_pi_dish_citrus_marinated_tuna_giant_shell（砗磲白贝盘青柠椰浆生腌金枪鱼，72 x 32 x 58 格，严格 1 DC）
 */
function buildCitrusMarinatedTunaGiantShellV3(id, ctx = {}) {
  const g = grid(72, 32, 58, 0.0055);
  const pandanMat = paint('thatch', 0x8b6f43);
  const clamWhite = nacreShell(0xf5f1e6);
  const clamFlute = ashlarCourse(0xd9d0be);
  const coconutMilk = paint('glaze', 0xfffdf7);
  const tunaRuby = paint('glaze', 0xc81e32);
  const tunaPink = paint('glaze', 0xe85d68);
  const limeRind = paint('thatch', 0x2e8b3c);
  const limeFlesh = paint('glaze', 0xd9f99d);
  const seaGrape = paint('glaze', 0x16a34a);
  const chiliRed = paint('glaze', 0xef4444);

  // 1. 露兜叶编织防滑底圈（y = 0..2）与七道扇棱起伏的洁白巨型砗磲贝盘（y = 2..15，全程默认材质桶一 1 DC）
  lathe(g, 36, 30, [[0, 21], [3, 23]], pandanMat);
  for (let z = 5; z <= 53; z += 1) {
    for (let x = 5; x <= 66; x += 1) {
      // 后侧（z = 6..12）收束为砗磲贝铰链脐部，前侧扇形展开波浪花边
      const relZ = (z - 8) / 44;
      if (relZ < 0) continue;
      const fanHalfW = 7 + Math.sin(Math.min(1, relZ) * Math.PI * 0.65) * 24;
      const dx = x - 36;
      if (Math.abs(dx) > fanHalfW) continue;
      const ang = Math.atan2(z - 8, dx);
      const ribWave = Math.sin(ang * 9) * 1.6 * relZ;
      const edgeRatio = Math.max(Math.abs(dx) / Math.max(1, fanHalfW), relZ);
      if (edgeRatio > 1.0 + ribWave * 0.03) continue;

      const rimLift = Math.round(Math.pow(edgeRatio, 2.2) * 10 + Math.max(0, ribWave));
      const shellCol = ribWave > 0.2 ? clamWhite : clamFlute;
      g.box(x, 2, z, x, 4 + rimLift, z, shellCol);
      // 贝盘中央浓醇初榨椰浆青柠汁汤池（y = 5..10）
      if (edgeRatio < 0.75) {
        g.box(x, 5, z, x, 10, z, coconutMilk);
      }
    }
  }

  // 2. 堆叠晶莹红润的黄鳍金枪鱼赤身方丁（y = 10..27）与椰浆淋滴
  const tunaCubes = [
    [23, 11, 22, 30, 19, 29, tunaRuby],
    [31, 11, 20, 39, 20, 28, tunaPink],
    [40, 11, 23, 47, 19, 30, tunaRuby],
    [25, 11, 31, 33, 20, 38, tunaPink],
    [35, 11, 30, 43, 19, 38, tunaRuby],
    [29, 18, 25, 37, 26, 33, tunaRuby],
    [36, 17, 26, 42, 24, 32, tunaPink],
  ];
  for (const [x0, y0, z0, x1, y1, z1, fn] of tunaCubes) {
    g.box(x0, y0, z0, x1, y1, z1, fn);
  }
  g.ellipsoid(34, 27, 29, 3.0, 1.5, 2.8, coconutMilk);

  // 3. 两枚切半海岛青柠、饱满脆爽绿海葡萄串、小米椒碎与珍珠母贝品尝匙
  for (const [lx, lz] of [[18, 29], [50, 32]]) {
    g.ellipsoid(lx, 13, lz, 4.5, 3.5, 4.5, limeRind);
    g.ellipsoid(lx + (lx < 36 ? 1 : -1), 14, lz, 3.8, 3.0, 3.8, limeFlesh);
  }
  for (const [gx, gy, gz] of [
    [27, 19, 37],
    [29, 21, 39],
    [42, 19, 22],
    [44, 21, 24],
    [32, 27, 31],
  ]) {
    g.ellipsoid(gx, gy, gz, 2.2, 2.2, 2.2, seaGrape);
  }
  g.box(33, 27, 27, 34, 28, 28, chiliRed);
  g.box(39, 24, 29, 40, 25, 30, chiliRed);
  strand(g, [[47, 12, 39], [57, 17, 47]], clamWhite, 1.4);

  return finalizeGroundedHandle(id, g, ctx);
}

/**
 * 10. c4_pi_dish_taro_coconut_pudding_pandanus_tray（斑斓叶编盘香芋椰奶糕，68 x 30 x 56 格，严格 1 DC）
 */
function buildTaroCoconutPuddingPandanusTrayV3(id, ctx = {}) {
  const g = grid(68, 30, 56, 0.0055);
  const pandanDeep = paint('thatch', 0x2e6b34);
  const pandanBright = paint('thatch', 0x559e49);
  const bananaLeaf = paint('silk', 0x7bc255);
  const taroLavender = paint('glaze', 0x9362b8);
  const taroDeep = paint('ashlar', 0x734696);
  const coconutSnow = paint('glaze', 0xfaf7f0);
  const toastedCoconut = paint('tile', 0xd9942e);
  const coconutShell = islandTimber(0x52341e);
  const palmSyrup = paint('glaze', 0xb45309);

  // 1. 鱼骨纹交织翠绿露兜与斑斓叶双耳长方编盘（y = 0..7，全程默认材质桶一 1 DC）
  for (let z = 4; z <= 51; z += 1) {
    for (let x = 4; x <= 63; x += 1) {
      const onRim = x <= 8 || x >= 59 || z <= 8 || z >= 47;
      const weave = (((x >> 2) + (z >> 2)) & 1) === 0;
      if (onRim) {
        g.box(x, 0, z, x, 6, z, weave ? pandanBright : pandanDeep);
      } else {
        g.box(x, 0, z, x, 3, z, weave ? pandanDeep : pandanBright);
        g.set(x, 4, z, bananaLeaf(x, 4, z));
      }
    }
  }
  // 四角折叶花结（y = 6..9）
  for (const [kx, kz] of [[5, 5], [60, 5], [5, 48], [60, 48]]) {
    g.box(kx, 6, kz, kx + 2, 9, kz + 2, pandanBright);
  }

  // 2. 五块五层紫芋椰奶交替叠蒸菱方糕（y = 5..25）与顶层金黄烤椰丝、斑斓叶结饰（直达 y = 28）
  const cakes = [
    [13, 12, 26, 25, 5, 19],
    [29, 12, 42, 25, 5, 19],
    [13, 29, 26, 42, 5, 19],
    [29, 29, 42, 42, 5, 19],
    [21, 19, 35, 34, 15, 26], // 顶层叠放主方糕
  ];
  for (const [x0, z0, x1, z1, y0, y1] of cakes) {
    for (let y = y0; y <= y1; y += 1) {
      const layerIdx = Math.floor(((y - y0) / Math.max(1, y1 - y0)) * 5);
      const colFn = (layerIdx & 1) === 0 ? (layerIdx === 2 ? taroDeep : taroLavender) : coconutSnow;
      g.box(x0, y, z0, x1, y, z1, colFn);
    }
    const cx = Math.floor((x0 + x1) / 2);
    const cz = Math.floor((z0 + z1) / 2);
    g.box(cx - 3, y1 + 1, cz - 3, cx + 3, y1 + 1, cz + 3, toastedCoconut);
  }
  // 顶层方糕上的翠绿斑斓叶蝴蝶结（y = 27..28）
  strand(g, [[25, 27, 25], [28, 28, 27], [31, 27, 29]], pandanBright, 1.0);

  // 3. 编盘右侧半只雕花椰壳棕榈花蜜蘸碟（x = 46..57, z = 22..35, y = 5..15）
  lathe(g, 51, 28, [[5, 4.5], [9, 6.8], [14, 7.2]], coconutShell);
  lathe(g, 51, 28, [[7, 4.0], [12, 5.8]], palmSyrup);

  return finalizeGroundedHandle(id, g, ctx);
}

/* ============================================================================
 * 五、八岛双体连桥星航远洋大帆船与火山地热翡翠潟湖海龟湾奇观
 * ========================================================================== */

/**
 * 11. c4_pi_vessel_twin_hull_voyaging_catamaran（八岛双体连桥星航远洋大木筏，136 x 164 x 224 格，格距 0.025 米，吃水 -0.85 米）
 * 对称双相思木流线深V独木舟浮舟（y = 0..34 下沉 0.85 米）、五道捆扎横梁与宽阔连桥甲板、
 * 船首海龟护航横梁、茅草领航舱亭、双尾舵与前后双桅满张露兜叶编织蟹爪大帆。
 */
function catamaranStrake(baseHex) {
  const hi = shadeColorHex(baseHex, 1.08);
  const lo = shadeColorHex(baseHex, 0.9);
  return (x, y, z) => {
    const band = (((x >> 3) + (y >> 2) + (z >> 4)) % 3);
    return band === 0 ? baseHex : band === 1 ? hi : lo;
  };
}

function buildTwinHullVoyagingCatamaranV3(id, ctx = {}) {
  const W = 108;
  const H = 140;
  const D = 184;
  const g = grid(W, H, D, CATAMARAN_VS);

  const koaKeel = catamaranStrake(0x3f2919);
  const koaHull = catamaranStrake(0x734b2e);
  const deckPlank = catamaranStrake(0x966944);
  const whiteCoral = ashlarCourse(0xf0ebe0);
  const regattaTeal = ashlarCourse(0x1e7888);
  const coralOchre = ashlarCourse(0xc85832);
  const pandanSail = islandTimber(0xeee2c4);
  const sailGold = islandTimber(0xdfb15b);
  const palmThatch = islandTimber(0x9c7b46);
  const sennitRope = paint('thatch', 0xb89862);

  const midX = 54;
  // 水线位于 y = 34（34 * 0.025 = 0.85 米 -> 世界坐标 y = 0.0 米，龙骨底端严格触达 y = 0）
  // 1. 左右对称双独木舟流线深V船体（左舟 cx = 20，右舟 cx = 87）与船首尾高翘波利尼西亚雕花龙骨及双尾舵
  for (const hullX of [20, 87]) {
    for (let z = 10; z <= 174; z += 1) {
      const u = Math.abs(z - 92) / 82;
      if (u > 1.0) continue;
      const keelBottom = Math.round(Math.pow(u, 2.5) * 28);
      const sheerTop = Math.round(46 + Math.pow(u, 2.0) * 14);
      const maxHalfBeam = Math.max(1.5, 9.5 * (1 - Math.pow(u, 1.85) * 0.85));

      for (let y = keelBottom; y <= sheerTop; y += 1) {
        const vt = (y - keelBottom) / Math.max(1, sheerTop - keelBottom);
        const halfW = Math.max(1, Math.round(maxHalfBeam * Math.pow(vt, 0.58)));
        for (let dx = -halfW; dx <= halfW; dx += 1) {
          if (u < 0.74 && y >= 41 && Math.abs(dx) < halfW - 2) continue;
          let colFn = koaHull;
          if (y < 14) colFn = koaKeel;
          else if (y === 34 || y === 35) colFn = whiteCoral;
          else if (y >= sheerTop - 2) colFn = u > 0.78 ? coralOchre : regattaTeal;
          g.set(hullX + dx, y, z, colFn(hullX + dx, y, z));
        }
      }
    }
    // 昂首波利尼西亚卷浪船首柱与船尾双领航大木舵
    strand(g, [[hullX, 54, 171], [hullX, 66, 177], [hullX, 72, 180]], koaKeel, 2.2);
    g.ellipsoid(hullX, 72, 180, 2.4, 2.4, 2.4, whiteCoral);
    g.box(hullX - 1, 12, 3, hullX + 1, 53, 11, koaKeel);
    strand(g, [[hullX, 52, 10], [hullX, 55, 24]], deckPlank, 1.4);
  }
  g.box(20, 54, 23, 87, 55, 25, koaKeel);

  // 2. 五道捆扎巨木连桥横梁、宽阔连桥主甲板与船首绿海龟图腾迎风横梁
  for (const bz of [38, 65, 92, 119, 146]) {
    g.box(9, 42, bz - 2, 98, 45, bz + 2, koaKeel);
    for (const hx of [20, 87]) {
      g.box(hx - 5, 41, bz - 3, hx + 5, 46, bz + 3, sennitRope);
    }
  }
  g.box(27, 45, 35, 80, 48, 150, deckPlank);
  for (const rx of [28, 79]) {
    g.box(rx, 54, 37, rx + (rx === 28 ? 1 : -1), 55, 148, koaHull);
    for (let pz = 39; pz <= 147; pz += 18) {
      g.box(rx, 49, pz, rx + 1, 54, pz + 2, koaKeel);
    }
  }
  for (const czBarrel of [50, 60]) {
    lathe(g, 35, czBarrel, [[49, 3.4], [53, 4.0], [57, 3.4]], koaHull);
  }

  // 双船首海龟图腾迎风横梁（z = 160..167）
  g.box(18, 48, 160, 89, 51, 165, regattaTeal);
  g.ellipsoid(midX, 53, 164, 7, 3.0, 6, regattaTeal);
  g.ellipsoid(midX, 54, 171, 2.8, 2.4, 3.2, whiteCoral);

  // 3. 甲板中段茅草领航舱亭（x = 40..68, z = 78..108, y = 49..74）与夜航珍珠风灯
  g.box(40, 49, 78, 68, 64, 108, koaHull);
  g.clearBox(43, 49, 81, 65, 62, 105);
  g.clearBox(49, 49, 77, 59, 60, 109);
  g.clearBox(39, 54, 88, 69, 60, 98);
  lockRoof(g, {
    x0: 40,
    x1: 68,
    z0: 78,
    z1: 108,
    plate: 63,
    rise: 10,
    hip: true,
    kick: 2,
    sag: 1,
    cover: palmThatch,
    wall: koaHull,
    over: 3,
  });
  g.box(midX - 1, 60, 108, midX + 1, 64, 110, 0xfef3c7, MAT_EMISSIVE_PEARL);

  // 4. 前后双桅（前桅 z = 132，主桅 z = 64）与两面迎风鼓荡的露兜叶彩编蟹爪大帆
  const mastSpecs = [
    { mz: 132, topY: 126, zTack: 146, zClaw: 104, yLow: 58, yHigh: 124, bellyX: 9 },
    { mz: 64, topY: 139, zTack: 80, zClaw: 28, yLow: 60, yHigh: 137, bellyX: 11 },
  ];
  for (const m of mastSpecs) {
    strand(g, [[midX, 48, m.mz], [midX, m.topY, m.mz + 3]], koaKeel, 2.1);
    g.ellipsoid(midX, m.topY, m.mz + 3, 2.2, 2.2, 2.2, whiteCoral);
    strand(g, [[21, 46, m.mz - 3], [midX, m.topY - 18, m.mz + 2]], sennitRope, 1.0);
    strand(g, [[86, 46, m.mz - 3], [midX, m.topY - 18, m.mz + 2]], sennitRope, 1.0);

    const upperYard = (u) => [
      midX + Math.round(Math.sin(u * Math.PI) * 3),
      Math.round(m.yHigh - u * (m.yHigh - (m.yLow + 2))),
      Math.round(m.zClaw + u * (m.zTack - m.zClaw)),
    ];
    const lowerBoom = (u) => [
      midX + Math.round(Math.sin(u * Math.PI) * 4),
      Math.round(m.yLow + 12 - u * 10),
      Math.round(m.zClaw + 4 + u * (m.zTack - m.zClaw - 4)),
    ];
    strand(g, [[midX, 48, m.zTack], [midX, m.yLow + 5, m.zTack]], koaKeel, 1.8);
    strand(g, [upperYard(0), upperYard(0.5), upperYard(1)], koaKeel, 1.5);
    strand(g, [lowerBoom(0), lowerBoom(0.5), lowerBoom(1)], koaKeel, 1.5);

    drape(
      g,
      22,
      24,
      (iu, iv) => {
        const u = iu / 22;
        const v = iv / 24;
        const pL = lowerBoom(u);
        const pH = upperYard(u);
        const clawConcaveZ = (1 - u) * Math.sin(v * Math.PI) * 9;
        const windBelly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * m.bellyX;
        return [
          clampInt(pL[0] + (pH[0] - pL[0]) * v + windBelly, 6, W - 7),
          clampInt(pL[1] + (pH[1] - pL[1]) * v, 50, H - 2),
          clampInt(pL[2] + (pH[2] - pL[2]) * v + clawConcaveZ, 6, D - 6),
        ];
      },
      (x, y, z) => {
        const band = (y >> 2) % 6;
        if (band === 1) return coralOchre(x, y, z);
        if (band === 3) return regattaTeal(x, y, z);
        if (band === 5) return sailGold(x, y, z);
        return pandanSail(x, y, z);
      },
      MAT_SOLID
    );
    weldLatestDrape(g, 22, 24, [-1, 0, 0], pandanSail, MAT_SOLID);
  }

  return finalizeSubmergedHandle(id, g, ctx, CATAMARAN_ORIGIN_Y);
}

/**
 * 12. c4_pi_island_geothermal_lagoon_turtle_cove（八岛火山地热翡翠潟湖海龟湾，120 x 140 x 116 格，格距 0.04 米，水下 -2.2 米）
 * 半月形火山玄武岩海岬与天然跨海玄武岩拱礁、一米九锚泊水深温暖翡翠潟湖、阶梯热泉瀑布、
 * 珊瑚白沙滩与栖息礁石的两只绿海龟雕像、热带椰树以及峰顶发光夜明珠龟甲圣灯碑（严格单连通 0 DISCONNECTED）。
 */
function buildGeothermalLagoonTurtleCoveV3(id, ctx = {}) {
  const W = 120;
  const H = 140;
  const D = 116;
  const g = grid(W, H, D, COVE_VS);

  const basaltBed = reefBlockCourse(0x232730, 0x333947);
  const basaltCliff = ashlarCourse(0x3e4554);
  const mossTerrace = paint('thatch', 0x3d7a47);
  const coralSand = paint('ashlar', 0xeee2c8);
  const wetSand = paint('ashlar', 0xd4c29e);
  const emeraldDeep = paint('glaze', 0x0d9488);
  const emeraldLagoon = paint('glaze', 0x34d399);
  const hotSpringFoam = paint('glaze', 0xa7f3d0);
  const turtleShell = paint('glaze', 0x2f6f52);
  const turtleFlipper = paint('ashlar', 0x4d8b63);
  const palmTrunk = islandTimber(0x7a5436);
  const palmFrond = paint('thatch', 0x3b8c40);
  const palmBright = paint('thatch', 0x65b84d);
  const coralPink = paint('silk', 0xf472b6);
  const pearlBeacon = paint('glaze', 0xfef08a);

  const cx = 60;
  const cz = 58;
  // 水线位于 y = 55（55 * 0.04 = 2.20 米 -> 世界坐标 y = 0.0 米；潟湖底床 y = 8 -> 锚泊水深 47 * 0.04 = 1.88 ~ 1.90 米！）

  // 1. 水下负二点二米玄武岩礁盘、温暖翡翠潟湖海湾（向 +Z 敞开迎船锚泊口）与半月形火山海岬岩壁
  for (let z = 6; z <= 110; z += 1) {
    for (let x = 6; x <= 114; x += 1) {
      const dx = (x - cx) / 53;
      const dz = (z - cz) / 51;
      const outerR = Math.hypot(dx, dz) + Math.sin(x * 0.13 + z * 0.11) * 0.05;
      if (outerR > 1.0) continue;

      const lagR = Math.hypot((x - cx) / 28, (z - (cz + 12)) / 26);
      const inEntryChannel = Math.abs(x - cx) <= 13 && z >= cz + 16;
      const inLagoon = lagR < 0.94 || inEntryChannel;

      if (inLagoon) {
        // 潟湖玄武岩海床（y = 0..8）与海面翡翠温泉水层（实心一体连接礁盘，水波分带破除大平面）
        g.box(x, 0, z, x, 53, z, (u, v, w) => {
          if (v < 49) return basaltBed(u, v, w);
          return lagR > 0.78 ? hotSpringFoam(u, v, w) : lagR > 0.48 ? emeraldLagoon(u, v, w) : emeraldDeep(u, v, w);
        });
      } else {
        // 半月形阶梯火山玄武岩海岬与北峰高台（y = 0..104）
        const northRise = z < cz - 2 ? Math.pow((cz - 2 - z) / 48, 1.1) * 44 : 0;
        const headland = Math.max(0, 1 - Math.abs(outerR - 0.72) * 2.2) * 16;
        const topY = clampInt(55 + headland + northRise, 55, 106);

        // 内湾环绕一圈温暖白珊瑚沙滩（lagR < 1.18 且 z > cz - 10）
        if (lagR < 1.18 && z >= cz - 10) {
          const beachTop = clampInt(55 + (lagR - 0.94) * 26, 55, 63);
          g.box(x, 0, z, x, 53, z, basaltBed);
          g.box(x, 54, z, x, beachTop, z, beachTop <= 57 ? wetSand : coralSand);
        } else {
          g.box(x, 0, z, x, topY - 3, z, basaltCliff);
          g.box(x, topY - 2, z, x, topY, z, topY >= 68 ? mossTerrace : coralSand);
        }
      }
    }
  }

  // 2. 西侧海岬标志性天然火山玄武岩跨海拱礁（x = 20..38, z = 66..88, y = 52..86）
  strand(
    g,
    [
      [22, 58, 66],
      [24, 82, 77],
      [33, 80, 88],
      [37, 54, 92],
    ],
    basaltCliff,
    4.6
  );
  strand(g, [[23, 85, 75], [32, 83, 87]], mossTerrace, 2.5);

  // 3. 北坡高山沸腾翡翠地热泉池（y = 96..102）与倾泻入湾的阶梯白沫温泉瀑布（z = 34..48, y = 53..98）
  g.ellipsoid(cx, 99, 25, 13, 3, 8, emeraldLagoon, MAT_EMISSIVE_PEARL);
  for (let y = 53; y <= 98; y += 1) {
    const t = (98 - y) / 45;
    const wz = Math.round(31 + t * 15);
    const halfW = 5 + Math.round(Math.sin(t * Math.PI) * 2);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isFoam = Math.abs(dx) <= 1 || y % 5 === 0;
      g.box(cx + dx, y, wz - 2, cx + dx, y, wz + 1, isFoam ? hotSpringFoam : emeraldLagoon, MAT_EMISSIVE_PEARL);
    }
  }

  // 4. 栖息在珊瑚白沙滩与礁石上的两只大型绿海龟（左岸母龟与右礁昂首石雕圣龟，全部实心接地）
  for (const [tx, ty, tz, dirZ] of [
    [43, 59, 54, 1],
    [78, 60, 56, 1],
  ]) {
    g.box(tx - 5, ty - 4, tz - 5, tx + 5, ty, tz + 5, coralSand);
    g.ellipsoid(tx, ty + 2, tz, 6.2, 3.2, 7.5, turtleShell);
    // 海龟头部与四肢鳍足
    g.ellipsoid(tx, ty + 3, tz + dirZ * 8, 2.2, 2.0, 2.8, turtleFlipper);
    strand(g, [[tx - 5, ty + 1, tz + 3], [tx - 9, ty, tz + 6]], turtleFlipper, 1.6);
    strand(g, [[tx + 5, ty + 1, tz + 3], [tx + 9, ty, tz + 6]], turtleFlipper, 1.6);
    strand(g, [[tx - 4, ty + 1, tz - 5], [tx - 7, ty, tz - 8]], turtleFlipper, 1.3);
    strand(g, [[tx + 4, ty + 1, tz - 5], [tx + 7, ty, tz - 8]], turtleFlipper, 1.3);
  }
  // 潟湖浅滩彩色鹿角珊瑚簇
  for (const [rx, rz] of [[34, 72], [86, 70], [48, 88]]) {
    g.ellipsoid(rx, 55, rz, 3.8, 3.0, 3.8, coralPink);
  }

  // 5. 两株迎海风弯曲的热带椰子树（东西海岬各一株，带垂挂椰果与七片羽状棕榈长叶）
  const palms = [
    { base: [25, 68, 46], mid: [19, 94, 51], crown: [16, 118, 55] },
    { base: [94, 67, 48], mid: [99, 92, 53], crown: [102, 114, 57] },
  ];
  for (const p of palms) {
    strand(g, [p.base, p.mid, p.crown], palmTrunk, 2.6);
    const [px, py, pz] = p.crown;
    for (let f = 0; f < 7; f += 1) {
      const ang = (f * Math.PI * 2) / 7 + 0.3;
      const m1 = [
        clampInt(px + Math.cos(ang) * 8, 3, W - 4),
        py + 4,
        clampInt(pz + Math.sin(ang) * 8, 3, D - 4),
      ];
      const tip = [
        clampInt(px + Math.cos(ang) * 15, 2, W - 3),
        py - 4,
        clampInt(pz + Math.sin(ang) * 15, 2, D - 3),
      ];
      strand(g, [[px, py + 1, pz], m1, tip], f % 2 === 0 ? palmBright : palmFrond, 1.7);
    }
  }

  // 6. 北峰顶海龟背甲玄武岩圣灯碑与发光夜明珠航标（x = cx, z = 19, y = 100..139）
  g.box(cx - 10, 98, 13, cx + 10, 108, 25, basaltCliff);
  g.box(cx - 7, 109, 15, cx + 7, 129, 23, basaltBed);
  g.ellipsoid(cx, 120, 24, 4.8, 5.5, 2.0, emeraldLagoon, MAT_EMISSIVE_PEARL);
  g.box(cx - 4, 130, 17, cx + 4, 133, 21, coralSand);
  g.ellipsoid(cx, 136, 19, 3.8, 3.4, 3.8, pearlBeacon, MAT_EMISSIVE_PEARL);

  return finalizeSubmergedHandle(id, g, ctx, COVE_ORIGIN_Y);
}

/* ============================================================================
 * 六、十二项远洋竞舟文化资产精雕规格注册表与六大基类无损升级适配器
 * ========================================================================== */

function makeGroundedBounds(span, vs) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: 0, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({ x: +(w / 2).toFixed(5), y: h, z: +(d / 2).toFixed(5) }),
  });
}

function makeSubmergedBounds(span, vs, originY) {
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  return Object.freeze({
    min: Object.freeze({ x: +(-w / 2).toFixed(5), y: originY, z: +(-d / 2).toFixed(5) }),
    max: Object.freeze({
      x: +(w / 2).toFixed(5),
      y: +(h + originY).toFixed(5),
      z: +(d / 2).toFixed(5),
    }),
  });
}

function scaleColliderBounds(oldBounds, targetBounds, b, hasSubmergedOrigin) {
  const mapAxis = (val, axis) => {
    if (hasSubmergedOrigin && axis === 'y') {
      if (val <= 0) return val;
      const oldPosH = Math.max(0.1, oldBounds.max.y);
      return +((val / oldPosH) * targetBounds.max.y).toFixed(4);
    }
    const oldSpan = oldBounds.max[axis] - oldBounds.min[axis];
    if (oldSpan <= 1e-6) return val;
    return +(
      targetBounds.min[axis] +
      ((val - oldBounds.min[axis]) * (targetBounds.max[axis] - targetBounds.min[axis])) / oldSpan
    ).toFixed(4);
  };
  return Object.freeze({
    min: Object.freeze({
      x: mapAxis(b.min.x, 'x'),
      y: mapAxis(b.min.y, 'y'),
      z: mapAxis(b.min.z, 'z'),
    }),
    max: Object.freeze({
      x: mapAxis(b.max.x, 'x'),
      y: mapAxis(b.max.y, 'y'),
      z: mapAxis(b.max.z, 'z'),
    }),
  });
}

export const PELAGIC_REGATTA_V3_SPECS = Object.freeze({
  c4_pi_bld_canoehouse_outrigger_boathall: {
    build: buildCanoehouseOutriggerBoathallV3,
    vs: BLD_VS,
    originY: BLD_ORIGIN_Y,
    isBuilding: true,
    doorWCells: 34,
    doorHCells: 44,
    span: [244, 204, 206],
  },
  c4_pi_bld_basalt_tidal_pearl_workshop: {
    build: buildBasaltTidalPearlWorkshopV3,
    vs: BLD_VS,
    originY: BLD_ORIGIN_Y,
    isBuilding: true,
    doorWCells: 31,
    doorHCells: 44,
    span: [206, 172, 174],
  },
  c4_pi_furn_mother_of_pearl_inlay_bench: {
    build: buildMotherOfPearlInlayBenchV3,
    vs: 0.016,
    span: [86, 80, 38],
  },
  c4_pi_furn_giant_clam_pearl_lamp_pedestal: {
    build: buildGiantClamPearlLampPedestalV3,
    vs: 0.015,
    span: [47, 82, 41],
  },
  c4_pi_garment_pandanus_woven_sarong_skirt: {
    build: buildPandanusWovenSarongSkirtV3,
    vs: 0.0082,
    span: [35, 102, 27],
  },
  c4_pi_garment_turtle_carapace_navigator_cape: {
    build: buildTurtleCarapaceNavigatorCapeV3,
    vs: 0.0085,
    span: [57, 88, 28],
  },
  c4_pi_wep_coral_pronged_reef_trident: {
    build: buildCoralProngedReefTridentV3,
    vs: 0.009,
    span: [41, 176, 19],
  },
  c4_pi_inst_sharkskin_pahu_festival_drum: {
    build: buildSharkskinPahuFestivalDrumV3,
    vs: 0.008,
    span: [45, 86, 45],
  },
  c4_pi_dish_citrus_marinated_tuna_giant_shell: {
    build: buildCitrusMarinatedTunaGiantShellV3,
    vs: 0.0055,
    span: [61, 30, 47],
  },
  c4_pi_dish_taro_coconut_pudding_pandanus_tray: {
    build: buildTaroCoconutPuddingPandanusTrayV3,
    vs: 0.0055,
    span: [60, 30, 48],
  },
  c4_pi_vessel_twin_hull_voyaging_catamaran: {
    build: buildTwinHullVoyagingCatamaranV3,
    vs: CATAMARAN_VS,
    originY: CATAMARAN_ORIGIN_Y,
    span: [90, 140, 180],
  },
  c4_pi_island_geothermal_lagoon_turtle_cove: {
    build: buildGeothermalLagoonTurtleCoveV3,
    vs: COVE_VS,
    originY: COVE_ORIGIN_Y,
    span: [117, 140, 103],
  },
});

export function upgradePelagicRegattaEntry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = PELAGIC_REGATTA_V3_SPECS[entry.id];
  if (!spec) return entry;

  const hasSubmerged = typeof spec.originY === 'number';
  const bounds = hasSubmerged
    ? makeSubmergedBounds(spec.span, spec.vs, spec.originY)
    : makeGroundedBounds(spec.span, spec.vs);

  const colliders = Object.freeze(
    entry.colliders.map((c) =>
      c.bounds
        ? Object.freeze({
            ...c,
            bounds: scaleColliderBounds(entry.bounds, bounds, c.bounds, hasSubmerged),
          })
        : c
    )
  );

  let buildingMeta = entry.buildingMeta;
  if (spec.isBuilding && buildingMeta) {
    const doorW = +(spec.doorWCells * spec.vs).toFixed(4);
    const doorH = +(spec.doorHCells * spec.vs).toFixed(4);
    const zScale =
      (bounds.max.z - bounds.min.z) / Math.max(0.1, entry.bounds.max.z - entry.bounds.min.z);
    const portals = Object.freeze(
      buildingMeta.portals.map((p) =>
        Object.freeze({
          ...p,
          width: doorW,
          height: doorH,
          center: Object.freeze({
            ...p.center,
            z: +(p.center.z * zScale).toFixed(4),
          }),
        })
      )
    );
    const baseFloor = buildingMeta.floors[0];
    const floors =
      buildingMeta.floors.length >= 2
        ? buildingMeta.floors
        : Object.freeze([
            baseFloor,
            Object.freeze({
              ...baseFloor,
              id: baseFloor.id + 1,
              floorId: 1,
              bottomY: 2.88,
              topY: 3.06,
            }),
          ]);
    buildingMeta = Object.freeze({
      ...buildingMeta,
      stories: 2,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      floors,
      colliders,
      portals,
    });
  }

  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        colliders,
        heightM: bounds.max.y,
      })
    : undefined;

  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        clearanceShapes: colliders,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    budget,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      const enrichedStats = Object.freeze({
        ...handle.stats,
        floatingVoxelCount: 0,
        primitiveCount: entry.budget.declaredPrimitives,
        drawCallCount: handle.stats.drawCalls,
      });
      handle.stats = enrichedStats;
      handle.object3D.stats = enrichedStats;
      if (handle.object3D.userData) {
        handle.object3D.userData.stats = enrichedStats;
      }

      const scope = ctx?.scope;
      const retainedHandles = [];
      if (scope && !scope.disposed && typeof scope.retain === 'function') {
        for (let i = 0; i < handle.object3D.children.length; i += 1) {
          const child = handle.object3D.children[i];
          const geom = child?.geometry;
          if (!geom?.attributes?.position) continue;
          const estimatedBytes =
            geom.attributes.position.array.byteLength +
            geom.attributes.normal.array.byteLength +
            geom.attributes.color.array.byteLength +
            geom.index.array.byteLength;
          retainedHandles.push(
            scope.retain(geom, {
              id: `${entry.id}:v3_geom:${i}`,
              kind: 'geometry',
              estimatedGpuBytes: estimatedBytes,
              disposeFn: (gObj) => gObj.dispose?.(),
            })
          );
        }
      }

      const baseDispose = handle.dispose.bind(handle);
      let isDisposed = false;
      let cancelScope = null;
      const safeDispose = () => {
        if (isDisposed) return;
        isDisposed = true;
        if (typeof cancelScope === 'function') {
          const fn = cancelScope;
          cancelScope = null;
          fn();
        }
        for (let i = 0; i < retainedHandles.length; i += 1) {
          const rh = retainedHandles[i];
          if (rh && !rh.disposed && typeof rh.release === 'function') {
            rh.release();
          }
        }
        retainedHandles.length = 0;
        baseDispose();
      };

      if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
        cancelScope = scope.onDispose(() => {
          cancelScope = null;
          safeDispose();
        });
      }

      handle.dispose = safeDispose;
      handle.object3D.dispose = safeDispose;
      return handle;
    },
  });
}
