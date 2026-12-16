/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/mastercraftPart2.js
 * 巨兽素材锻造武具与防具包第二部分V3大师级精雕实现（后八把生态武器与八件魔物防具披风，合计十六项）：
 * 与第一部分十五把神兵及官方金标霜角大剑合璧，达成整包三十二项全量V3满贯收官。
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { GOLDEN_EXEMPLAR_FROSTHORN_ID } from './mastercraftPart1.js';

export { MASTER };

const MAT_SOLID = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_core';

function clampIdx(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function setV(g, x, y, z, colFn, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, typeof colFn === 'function' ? colFn(ix, iy, iz) : colFn, mat);
}

function resolveDyeHex(overrideVal, fallbackHex) {
  if (typeof overrideVal === 'number' && Number.isFinite(overrideVal)) {
    return (Math.trunc(overrideVal) & 0xffffff) >>> 0;
  }
  if (typeof overrideVal === 'string') {
    const clean = overrideVal.trim().replace(/^#/, '').replace(/^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return (Number.parseInt(clean, 16) & 0xffffff) >>> 0;
    }
  }
  return fallbackHex;
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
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

// 缝合布面与羽衣曲面，杜绝任何布面孔洞与断连
function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_SOLID) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampIdx(x + ox, 1, g.dimX - 2);
    const ly = clampIdx(y + oy, 1, g.dimY - 2);
    const lz = clampIdx(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

function revolveSteps(g, cx, cz, profile, color, mat = MAT_SOLID) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      g.ellipsoid(cx, y, cz, r, 0.55, r, color, mat);
    }
  }
}

function stampBevelPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_SOLID) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function finalizeGearHandle(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 第一组：后八把高生态辨识度魔物素材锻造神兵（序号十七至二十四）
 * ========================================================================== */

/**
 * 17. c6_mhg_wep_lantern_shark_staff（灯鲛魔导杖）
 * 惨白鲨鱼鳃骨颌框与锯齿鲛齿拱架、深海幽蓝冷光诱饵灯核、粗粝鲛皮缠柄与背鳍骨刺杖身。
 */
function buildLanternSharkStaff(id, ctx) {
  const g = grid(50, 192, 36, 0.008);
  const sharkHide = paint('scale', 0x263f52);
  const deepHide = paint('scale', 0x152430);
  const sharkBone = paint('plaster', 0xe8eff5);
  const agedCartilage = paint('timber', 0xb8c5d1);
  const abyssMetal = paint('metal', 0x567085);
  const lureCore = paint('glaze', 0x32dff2);
  const lureBright = paint('glaze', 0xa6fffb);

  const cx = 23;
  const cz = 18;

  // 尾端三叉尾鳍骨座与鲛皮防滑长杖杆（零至一百二十八格）
  revolveSteps(g, cx, cz, [[0, 4.2], [4, 2.8], [10, 2.2]], abyssMetal, MAT_METAL);
  for (const s of [-1, 1]) {
    strand(g, [[cx, 8, cz], [cx + s * 5, 2, cz]], sharkBone, 1.3);
  }

  for (let y = 10; y <= 128; y += 1) {
    const inGrip = (y >= 34 && y <= 58) || (y >= 72 && y <= 96);
    const isBoneJoint = y % 18 === 0;
    const col = isBoneJoint ? sharkBone : inGrip ? sharkHide : deepHide;
    g.ellipsoid(cx, y, cz, isBoneJoint ? 3.0 : 2.4, 0.9, isBoneJoint ? 3.0 : 2.4, col);
    // 杖杆背侧生长三枚锯齿鲨鱼背鳍骨刺
    if (y === 44 || y === 80 || y === 112) {
      strand(g, [[cx, y - 5, cz], [cx - 7, y + 2, cz], [cx, y + 7, cz]], sharkBone, 1.3);
      strand(g, [[cx - 5, y + 1, cz], [cx - 2, y + 1, cz]], sharkHide, 1.1);
    }
  }

  // 顶部惨白鲨鱼张颚鳃骨弯钩架（一百二十六至一百八十八格）与内列三角利齿
  revolveSteps(g, cx, cz, [[126, 3.6], [131, 4.4], [135, 3.2]], agedCartilage);
  // 左侧厚重背颚骨弓一直弯越顶空探向右侧悬吊诱饵灯核
  const jawPts = [
    [cx, 134, cz],
    [cx - 10, 146, cz],
    [cx - 13, 164, cz],
    [cx - 6, 181, cz],
    [cx + 6, 186, cz],
    [cx + 13, 177, cz],
  ];
  strand(g, jawPts, sharkBone, 2.2);
  // 下颚副鳃骨护托与内向鲨齿尖刺
  strand(g, [[cx, 133, cz], [cx + 9, 142, cz], [cx + 14, 153, cz]], sharkBone, 1.7);
  for (const [tx, ty, dx, dy] of [
    [cx - 11, 152, 3, 1],
    [cx - 11, 164, 3, -1],
    [cx - 5, 179, 2, -3],
    [cx + 8, 143, -2, 3],
    [cx + 12, 150, -3, 2],
  ]) {
    strand(g, [[tx, ty, cz], [tx + dx, ty + dy, cz]], sharkBone, 1.0);
  }
  // 前后鳃弓肋条增强三维立体厚度
  for (const sz of [-1, 1]) {
    strand(
      g,
      [
        [cx, 134, cz + sz * 2],
        [cx - 8, 152, cz + sz * 6],
        [cx - 9, 170, cz + sz * 4],
        [cx - 4, 180, cz],
      ],
      agedCartilage,
      1.2
    );
  }

  // 悬垂于颚弯中心的深海幽蓝发光诱饵晶核（通过顶索与底部导魔流光丝双重连通）
  const lx = cx + 8;
  const ly = 164;
  strand(g, [[cx + 13, 177, cz], [lx + 2, 171, cz], [lx, ly + 4, cz]], lureCore, 1.3, MAT_GLOW);
  strand(g, [[cx + 13, 152, cz], [lx + 1, 158, cz], [lx, ly - 4, cz]], agedCartilage, 1.1);
  g.ellipsoid(lx, ly, cz, 5.4, 6.2, 5.4, lureCore, MAT_GLOW);
  g.ellipsoid(lx, ly + 1, cz + 1, 3.2, 3.8, 3.2, lureBright, MAT_GLOW);

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 18. c6_mhg_wep_snow_ape_bone_hammer（雪猿骨锤）
 * 雪白御寒猿毛箍与冰蓝兽筋缠柄、粗壮冻原巨猿双髁股骨重击锤头及背侧寒冰獠牙破甲尖。
 */
function buildSnowApeBoneHammer(id, ctx) {
  const g = grid(68, 156, 44, 0.008);
  const femurBone = paint('plaster', 0xf3f0e6);
  const boneShadow = paint('timber', 0xc8c0ae);
  const whiteMane = paint('fur', 0xe6ebf2);
  const frostSinew = paint('silk', 0x4da6d9);
  const darkHide = paint('fur', 0x45342b);
  const frostIron = paint('metal', 0x607185);
  const glacialFang = paint('glaze', 0x7be0ff);

  const cx = 33;
  const cz = 22;

  // 锤柄尾端冻骨配重球与雪猿白毛皮缠握长柄（零至一百一十四格）
  g.ellipsoid(cx, 5, cz, 4.2, 4.8, 4.2, femurBone);
  revolveSteps(g, cx, cz, [[9, 3.6], [13, 3.2]], frostIron, MAT_METAL);
  for (let y = 13; y <= 112; y += 1) {
    const inFurCuff = (y >= 18 && y <= 26) || (y >= 62 && y <= 70) || (y >= 98 && y <= 108);
    const inSinew = y % 7 <= 1;
    const r = inFurCuff ? 3.5 : 2.6;
    const col = inFurCuff ? whiteMane : inSinew ? frostSinew : darkHide;
    g.ellipsoid(cx, y, cz, r, 0.9, r, col);
  }

  // 横贯顶端的粗壮雪猿冻原巨股骨重锤头（X=8..59, Y=110..146）
  // 中心熟铁冰纹抱箍与蓬松雪白猿鬃护领
  g.box(cx - 7, 112, cz - 8, cx + 7, 142, cz + 8, frostIron, MAT_METAL);
  g.ellipsoid(cx, 111, cz, 9.5, 4.5, 9.5, whiteMane);
  g.ellipsoid(cx, 144, cz, 6.5, 4.5, 6.5, whiteMane);
  g.ellipsoid(cx, 149, cz, 2.8, 4.2, 2.8, glacialFang, MAT_GLOW);

  // 右侧（+X）巨型双球髁股骨关节锤击端（X=34..61）
  for (let x = cx + 6; x <= 57; x += 1) {
    const u = (x - (cx + 6)) / 18;
    const neckPinch = 8.2 - Math.sin(u * Math.PI) * 1.8 + Math.pow(u, 2) * 3.6;
    g.ellipsoid(x, 127, cz, 1.4, neckPinch * 1.12, neckPinch, u > 0.65 ? femurBone : boneShadow);
  }
  // 股骨远端上下双鼓出关节骨髁锤面
  for (const [dy, dz] of [
    [6, -4],
    [6, 4],
    [-6, -4],
    [-6, 4],
  ]) {
    g.ellipsoid(57, 127 + dy, cz + dz, 4.6, 5.4, 5.2, femurBone);
  }
  // 冰蓝兽筋十字交叉绑扎锤颈
  strand(g, [[cx - 6, 115, cz + 8], [cx + 8, 139, cz + 8]], frostSinew, 1.3);
  strand(g, [[cx + 6, 115, cz + 8], [cx - 8, 139, cz + 8]], frostSinew, 1.3);

  // 左侧（-X）对称破冰重骨配成对前弯冰晶巨猿犬齿尖刺（X=7..27）
  for (let x = 15; x <= cx - 6; x += 1) {
    const u = (cx - 6 - x) / 12;
    const r = 8.4 - u * 1.6;
    g.ellipsoid(x, 127, cz, 1.4, r, r * 0.92, boneShadow);
  }
  for (const sz of [-4, 4]) {
    strand(
      g,
      [
        [17, 129, cz + sz],
        [11, 126, cz + sz],
        [7, 120, cz + sz],
      ],
      glacialFang,
      2.2,
      MAT_GLOW
    );
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 19. c6_mhg_shd_ironscale_pangolin_greatshield（铁鳞重盾）
 * 底部双趾破甲钢爪驻刺、五层叠瓦菱形乌亮穿山铁鳞弧面塔盾、中央隆起分击棱脊与背面皮带握把。
 */
function buildIronscalePangolinGreatshield(id, ctx) {
  const g = grid(74, 146, 28, 0.008);
  const ironScale = paint('scale', 0x525a66);
  const darkScale = paint('scale', 0x2c313a);
  const brightBevel = paint('metal', 0x9aa6b8);
  const clawBone = paint('plaster', 0xd6cfc0);
  const brassRivet = paint('metal', 0xd9a13b);
  const amberCore = paint('glaze', 0xffcb63);
  const saddleHide = paint('fur', 0x4d3424);

  const cx = 37;
  const cz = 14;

  // 1. 底部入地驻盾双爪破甲底刺（零至十八格）
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 11, 18, cz + 2],
        [cx + s * 12, 8, cz + 3],
        [cx + s * 12, 1, cz + 4],
      ],
      clawBone,
      2.3
    );
    g.set(cx + s * 12, 0, cz + 4, brightBevel(cx, 0, cz), MAT_METAL);
  }
  // 中央主驻地破岩尖棱
  strand(g, [[cx, 16, cz + 4], [cx, 4, cz + 5], [cx, 0, cz + 5]], brightBevel, 2.0, MAT_METAL);

  // 2. 弧面重型塔盾熟皮铁胎与五层叠瓦菱形穿山铁鳞甲面（十二至一百四十二格）
  for (let y = 12; y <= 141; y += 1) {
    const v = (y - 12) / 129;
    // 下窄上宽再收冠顶的威武重型塔盾轮廓
    const halfW =
      v < 0.15
        ? Math.round(14 + (v / 0.15) * 14)
        : v < 0.82
        ? Math.round(28 + Math.sin(((v - 0.15) / 0.67) * Math.PI) * 3)
        : Math.round(29 * (1 - ((v - 0.82) / 0.18) * 0.52));

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const u = Math.abs(dx) / Math.max(1, halfW);
      const archZ = Math.round(cz + 5 - Math.pow(u, 1.75) * 6);
      const onRim = Math.abs(dx) >= halfW - 2 || y <= 15 || y >= 138;
      const onCenterKeel = Math.abs(dx) <= 2;

      // 盾背熟牛皮衬层
      g.set(cx + dx, y, archZ - 2, saddleHide(cx + dx, y, archZ - 2));
      g.set(cx + dx, y, archZ - 1, darkScale(cx + dx, y, archZ - 1), MAT_METAL);

      // 正面五层菱形交错叠瓦穿山大铁鳞凸起浮雕
      const tierRow = Math.floor((y - 14) / 22);
      const localY = (y - 14) % 22;
      const scalePitch = 12;
      const shiftX = (tierRow & 1) ? 6 : 0;
      const cellDx = (((dx + 60 + shiftX) % scalePitch) - scalePitch * 0.5);
      const diamondEdge = Math.abs(cellDx) * 1.6 + localY * 0.65;
      const isScaleRidge = !onRim && diamondEdge >= 7.5 && diamondEdge <= 10.5;
      const scaleJut = !onRim && diamondEdge <= 10.5 ? 1 : 0;

      const frontCol = onCenterKeel
        ? brightBevel
        : onRim
        ? brassRivet
        : isScaleRidge
        ? brightBevel
        : ((tierRow + Math.floor((dx + 60 + shiftX) / scalePitch)) & 1)
        ? ironScale
        : darkScale;

      g.box(cx + dx, y, archZ, cx + dx, y, archZ + scaleJut, frontCol, MAT_METAL);
      if (onCenterKeel) {
        g.set(cx + dx, y, archZ + 2, Math.abs(dx) === 0 && y % 18 === 0 ? amberCore(cx, y, archZ) : brightBevel(cx + dx, y, archZ), Math.abs(dx) === 0 && y % 18 === 0 ? MAT_GLOW : MAT_METAL);
      }
    }
  }

  // 3. 盾面中央铁甲穿山兽首护心镜与盾背左臂挽带铁握把
  g.ellipsoid(cx, 84, cz + 7, 7.5, 9.5, 2.5, brassRivet, MAT_METAL);
  g.ellipsoid(cx, 84, cz + 8, 4.0, 5.5, 2.0, amberCore, MAT_GLOW);
  for (const hy of [58, 96]) {
    strand(
      g,
      [
        [cx - 12, hy, cz - 2],
        [cx - 8, hy, cz - 7],
        [cx + 8, hy, cz - 7],
        [cx + 12, hy, cz - 2],
      ],
      saddleHide,
      1.6
    );
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 20. c6_mhg_wep_gloomglow_medusa_staff（幽荧晶杖）
 * 四股螺旋缠升矿化触须导魔杖身、顶部钙化水母八瓣镂空伞盖骨笼与悬浮式青紫双色夜光髓晶核。
 */
function buildGloomglowMedusaStaff(id, ctx) {
  const g = grid(52, 194, 52, 0.008);
  const medusaBone = paint('plaster', 0xd9dcf0);
  const deepCarapace = paint('scale', 0x3f3569);
  const abyssHide = paint('fur', 0x241f3d);
  const astralSilver = paint('metal', 0x7b86ad);
  const cyanCore = paint('glaze', 0x56f0d1);
  const violetGlow = paint('glaze', 0xd69eff);

  const cx = 26;
  const cz = 26;

  // 1. 底部星银晶锥杖尾与缠绕四道螺旋矿化触须的修长杖杆（零至一百四十四格）
  revolveSteps(g, cx, cz, [[0, 1.4], [6, 3.4], [12, 2.4]], astralSilver, MAT_METAL);
  for (let y = 12; y <= 144; y += 1) {
    const inGrip = y >= 48 && y <= 98;
    g.ellipsoid(cx, y, cz, 2.3, 0.9, 2.3, inGrip ? abyssHide : deepCarapace);
    // 双股螺旋攀升的矿化水母触须骨脉
    if (y >= 20 && y <= 142) {
      const ang = (y - 20) * 0.11;
      for (const phase of [0, Math.PI]) {
        const tx = Math.round(cx + Math.cos(ang + phase) * 3.1);
        const tz = Math.round(cz + Math.sin(ang + phase) * 3.1);
        setV(g, tx, y, tz, y % 9 === 0 ? violetGlow : medusaBone, y % 9 === 0 ? MAT_GLOW : MAT_SOLID);
      }
    }
  }

  // 2. 顶部幽荧浮母钙化水母伞盖八肋镂空骨笼（一百四十四至一百九十格）与中央青紫双色夜光髓晶核
  revolveSteps(g, cx, cz, [[142, 4.2], [146, 5.8], [149, 3.6]], medusaBone);
  // 中央口腕晶柱直托夜光髓晶核（确保晶核百分百六邻域实心连通）
  revolveSteps(g, cx, cz, [[149, 2.4], [160, 2.2]], violetGlow, MAT_GLOW);
  g.ellipsoid(cx, 165, cz, 6.2, 7.6, 6.2, cyanCore, MAT_GLOW);
  g.ellipsoid(cx, 171, cz, 3.8, 4.2, 3.8, violetGlow, MAT_GLOW);

  // 伞顶帽冠（一百八十二至一百九十格）与八条向下垂拱的水母伞盖钙化骨肋（下沿接回一百四十六格骨托）
  g.ellipsoid(cx, 185, cz, 9.5, 4.2, 9.5, medusaBone);
  g.ellipsoid(cx, 189, cz, 4.2, 2.4, 4.2, violetGlow, MAT_GLOW);
  strand(g, [[cx, 172, cz], [cx, 184, cz]], cyanCore, 1.8, MAT_GLOW);

  for (let k = 0; k < 8; k += 1) {
    const ang = (k * Math.PI) / 4;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // 伞盖弧肋自伞顶外张至半径十六格，再内收焊接回杖颈骨环，杜绝悬空垂须断连
    strand(
      g,
      [
        [Math.round(cx + ca * 6), 185, Math.round(cz + sa * 6)],
        [Math.round(cx + ca * 14), 176, Math.round(cz + sa * 14)],
        [Math.round(cx + ca * 16), 162, Math.round(cz + sa * 16)],
        [Math.round(cx + ca * 11), 151, Math.round(cz + sa * 11)],
        [Math.round(cx + ca * 5), 146, Math.round(cz + sa * 5)],
      ],
      k % 2 === 0 ? medusaBone : deepCarapace,
      1.3
    );
    // 伞裙边缘夜光荧光晶珠
    g.ellipsoid(
      Math.round(cx + ca * 16),
      162,
      Math.round(cz + sa * 16),
      1.6,
      2.0,
      1.6,
      k % 2 === 0 ? cyanCore : violetGlow,
      MAT_GLOW
    );
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 21. c6_mhg_wep_redhorn_aurochs_greatsword（蛮角大剑）
 * 牛蹄铁骨环配重柄首、生牛皮交叉缠柄、成对血红冲撞弯牛角宽阔护手与粗犷骨脊黑钢砍山巨刃。
 */
function buildRedhornAurochsGreatsword(id, ctx) {
  const g = grid(68, 208, 24, 0.008);
  const crimsonHorn = paint('scale', 0xa62921);
  const darkHorn = paint('scale', 0x591511);
  const skullBone = paint('plaster', 0xe6d8c3);
  const blackSteel = paint('metal', 0x363b42);
  const honedEdge = paint('metal', 0xd8e2ed);
  const rawHide = paint('fur', 0x593726);
  const emberVein = paint('glaze', 0xf25c38);

  const cx = 34;
  const cz = 12;

  // 1. 铁蹄骨环柄首与生牛皮双手重剑长握柄（零至四十六格）
  g.ellipsoid(cx, 5, cz, 4.6, 4.8, 3.6, blackSteel, MAT_METAL);
  g.ellipsoid(cx, 5, cz, 2.8, 3.0, 4.0, crimsonHorn);
  for (let y = 10; y <= 45; y += 1) {
    const strap = y % 5 === 0;
    g.ellipsoid(cx, y, cz, strap ? 3.2 : 2.7, 0.9, strap ? 2.6 : 2.2, strap ? skullBone : rawHide);
  }

  // 2. 蛮牛头骨护手座与左右横张上挑的血红冲撞巨牛角护手（四十四至七十格，X=5..63）
  g.ellipsoid(cx, 49, cz, 6.8, 5.6, 5.2, skullBone);
  g.ellipsoid(cx, 50, cz + 4, 2.6, 3.0, 1.8, emberVein, MAT_GLOW);
  for (const s of [-1, 1]) {
    const hornPts = [];
    for (let k = 0; k <= 14; k += 1) {
      const u = k / 14;
      hornPts.push([
        cx + s * (5 + u * 23),
        48 - Math.sin(u * Math.PI * 0.55) * 3 + Math.pow(u, 2.2) * 19,
        cz + Math.sin(u * Math.PI) * 2,
      ]);
    }
    for (let k = 0; k < hornPts.length; k += 1) {
      const u = k / (hornPts.length - 1);
      const r = Math.max(1.1, 4.5 * (1 - u * 0.75));
      const col = u > 0.82 ? blackSteel : (k % 3 === 0) ? darkHorn : crimsonHorn;
      g.ellipsoid(
        Math.round(hornPts[k][0]),
        Math.round(hornPts[k][1]),
        Math.round(hornPts[k][2]),
        r,
        r,
        r * 0.88,
        col,
        u > 0.82 ? MAT_METAL : MAT_SOLID
      );
    }
  }

  // 3. 厚背黑钢开山巨刃与中脊蛮牛椎骨赤焰血槽（五十三至二百零四格）
  for (let y = 53; y <= 204; y += 1) {
    const u = (y - 53) / 151;
    // 上部微阔的斩马重劈大剑廓形，顶端斜切重劈剑锋
    const halfW =
      u < 0.82
        ? 8.5 + Math.pow(u, 0.85) * 3.8
        : Math.max(1.0, 12.3 * (1 - (u - 0.82) / 0.18));
    const hw = Math.round(halfW);

    for (let dx = -hw; dx <= hw; dx += 1) {
      const a = Math.abs(dx);
      const onBoneSpine = a <= 2 && u < 0.82 && (y % 9 < 5);
      const onEmberFuller = a === 3 && u > 0.05 && u < 0.78;
      const onRazorBevel = a >= hw - 2 || u >= 0.90;

      if (onEmberFuller) {
        setV(g, cx + dx, y, cz, emberVein, MAT_GLOW);
      } else if (onBoneSpine) {
        g.box(cx + dx, y, cz - 2, cx + dx, y, cz + 2, skullBone);
      } else {
        const zThick = a <= hw - 4 && u < 0.86 ? 1 : 0;
        const col = onRazorBevel ? honedEdge : blackSteel;
        g.box(cx + dx, y, cz - zThick, cx + dx, y, cz + zThick, col, MAT_METAL);
      }
    }
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 22. c6_mhg_wep_greywing_stonebeast_greatsword（石翼重剑）
 * 石兽利爪配重柄首、粗粝灰革握柄、展翼石雕护手、层叠石化飞羽骨板单侧宽厚巨剑身与冰蓝古符文脊槽。
 */
function buildGreywingStonebeastGreatsword(id, ctx) {
  const g = grid(58, 208, 24, 0.008);
  const stonePlume = paint('ashlar', 0x767c85);
  const darkSlate = paint('ashlar', 0x484d57);
  const paleStone = paint('plaster', 0xd5d9e2);
  const forgedEdge = paint('metal', 0xc9d4e3);
  const darkSteel = paint('metal', 0x525a66);
  const ashHide = paint('fur', 0x473a32);
  const runeAzure = paint('glaze', 0x8cc6ff);

  const cx = 28;
  const cz = 12;

  // 1. 石兽抓球柄首与防滑灰革双手握柄（零至四十六格）
  g.ellipsoid(cx, 5, cz, 4.2, 4.6, 3.8, darkSlate);
  g.ellipsoid(cx, 5, cz, 2.4, 2.6, 4.2, runeAzure, MAT_GLOW);
  for (let y = 10; y <= 45; y += 1) {
    const band = y % 6 === 0;
    g.ellipsoid(cx, y, cz, band ? 3.1 : 2.6, 0.9, band ? 2.6 : 2.1, band ? stonePlume : ashHide);
  }

  // 2. 石化羽翼折角护手（四十五至六十格）
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx, 48, cz],
        [cx + s * 11, 52, cz],
        [cx + s * 19, 59, cz],
      ],
      stonePlume,
      2.6
    );
    strand(g, [[cx + s * 7, 47, cz], [cx + s * 15, 44, cz]], paleStone, 1.6);
  }
  g.ellipsoid(cx, 50, cz, 5.2, 5.2, 4.2, darkSlate);

  // 3. 不对称灰翼石兽石化飞羽骨板巨剑身（五十四至二百零四格：左侧层叠石羽厚背，右侧宽阔锻钢劈刃，中央冰蓝符文脊槽）
  for (let y = 54; y <= 204; y += 1) {
    const u = (y - 54) / 150;
    // 左侧（-X）7层阶梯外翘石化飞羽翼尖轮廓
    const featherTier = (y - 54) % 20;
    const featherKick = u < 0.84 && featherTier >= 13 ? Math.round((featherTier - 12) * 0.55) : 0;
    const leftSpan =
      u < 0.85
        ? Math.round(8 + Math.sin(u * Math.PI * 0.8) * 3.5 + featherKick)
        : Math.max(1, Math.round(9 * (1 - (u - 0.85) / 0.15)));
    // 右侧（+X）流畅沉重弧形斩铁阔刃
    const rightSpan =
      u < 0.80
        ? Math.round(9 + Math.sin(u * Math.PI * 0.85) * 4.5)
        : Math.max(1, Math.round(12.5 * (1 - (u - 0.80) / 0.20)));

    for (let dx = -leftSpan; dx <= rightSpan; dx += 1) {
      const onRuneGroove = (dx === -1 || dx === 0) && u > 0.05 && u < 0.82 && (y % 7 !== 0);
      const onFeatherPlate = dx < -1;
      const onSharpEdge = dx >= rightSpan - 2 || (u >= 0.88 && dx <= -leftSpan + 1);

      if (onRuneGroove) {
        setV(g, cx + dx, y, cz, runeAzure, MAT_GLOW);
      } else if (onFeatherPlate) {
        const ridge = featherTier === 19 || dx === -leftSpan;
        const col = ridge ? paleStone : ((Math.floor((y - 54) / 20)) & 1) ? stonePlume : darkSlate;
        g.box(cx + dx, y, cz - 2, cx + dx, y, cz + 2, col);
      } else {
        const zThick = dx < rightSpan - 4 && u < 0.86 ? 1 : 0;
        const col = onSharpEdge ? forgedEdge : darkSteel;
        g.box(cx + dx, y, cz - zThick, cx + dx, y, cz + zThick, col, MAT_METAL);
      }
    }
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 23. c6_mhg_wep_sandstone_boa_bow（蟒脊复合弓）
 * 多节咬合砂岩土蟒脊椎骨节双反曲弓臂、蟒鳞皮虎口握把、上下张口毒牙蛇首弓弰与紧绷银筋弓弦。
 */
function buildSandstoneBoaBow(id, ctx) {
  const g = grid(56, 192, 22, 0.0075);
  const boaScales = paint('scale', 0xb88f56);
  const darkBoa = paint('scale', 0x6e512b);
  const vertebraBone = paint('plaster', 0xede2ca);
  const agedBone = paint('timber', 0xc4b393);
  const gripLeather = paint('fur', 0x523620);
  const amberEye = paint('glaze', 0xffbe42);
  const silverSinew = paint('metal', 0xdce6f2);

  const cz = 11;
  const midY = 96;

  // 1. 居中蟒鳞皮人体工学握把与骨制搭箭台（八十二至一百一十格）
  for (let y = 82; y <= 110; y += 1) {
    const swell = 1 + Math.sin(((y - 82) / 28) * Math.PI) * 0.35;
    g.ellipsoid(18, y, cz, 3.0 * swell, 0.9, 2.8 * swell, y % 5 === 0 ? boaScales : gripLeather);
  }
  g.box(16, 101, cz + 2, 21, 104, cz + 4, vertebraBone);

  // 2. 上下对称双反曲砂岩巨蟒咬合脊椎骨节弓臂与上下张口蛇首弓弰（四至一百八十八格）
  const upperTip = [38, 184, cz];
  const lowerTip = [38, 8, cz];

  for (const dir of [-1, 1]) {
    for (let step = 1; step <= 40; step += 1) {
      const u = step / 40;
      const py = Math.round(midY + dir * (12 + u * 78));
      // 双反曲弓臂S形蓄力曲线：先向前凸（X=12），中段向后弯（X=28），末端蛇首弓弰反翘向弦（X=38）
      const px = Math.round(
        18 - Math.sin(u * Math.PI * 1.15) * 7 + Math.pow(u, 2.1) * 23
      );

      // 每四步雕出一节咬合巨蟒椎骨横突与砂岩背鳞甲片
      const isVertebraNode = step % 4 === 0 && step < 36;
      const limbR = Math.max(1.5, 3.2 * (1 - u * 0.35));

      g.ellipsoid(px, py, cz, limbR, 1.3, limbR * 0.9, step % 2 === 0 ? boaScales : darkBoa);
      if (isVertebraNode) {
        g.ellipsoid(px - 1, py, cz, limbR + 1.2, 1.6, limbR + 1.0, vertebraBone);
        // 脊椎骨棘刺向外突出
        strand(g, [[px - 1, py, cz], [px - 5, py - dir * 2, cz]], agedBone, 1.1);
      }
    }

    // 弓弰末端张口砂蟒头骨、琥珀蛇眼与咬弦白骨毒牙
    const sy = dir > 0 ? 185 : 7;
    g.ellipsoid(36, sy, cz, 4.4, 3.6, 3.4, boaScales);
    g.ellipsoid(39, sy - dir * 1, cz, 3.2, 2.2, 2.6, vertebraBone);
    setV(g, 36, sy + dir * 1, cz + 3, amberEye, MAT_GLOW);
    setV(g, 36, sy + dir * 1, cz - 3, amberEye, MAT_GLOW);
  }

  // 3. 紧绷连接上下蛇首毒牙的银筋弓弦与中央缠弦护扣（形成完整闭合单连通回路）
  strand(g, [lowerTip, [38, midY, cz], upperTip], silverSinew, 0.8, MAT_METAL);
  g.box(37, midY - 3, cz - 1, 39, midY + 3, cz + 1, darkBoa);

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 24. c6_mhg_wep_jadescale_waterbeast_katana（翠鳞太刀）
 * 青铜浪纹柄头、碧玉鲛皮菱缠长刀柄、镂空海浪青铜锷盘配水兽背鳍刀簇、翠鳞护背与澄澈青芒弧刃。
 */
function buildJadescaleWaterbeastKatana(id, ctx) {
  const g = grid(40, 190, 18, 0.0075);
  const jadeScale = paint('scale', 0x269977);
  const deepJade = paint('scale', 0x145946);
  const tealWrap = paint('silk', 0x193f4d);
  const finBone = paint('plaster', 0xdbf2ea);
  const seaBronze = paint('metal', 0xb89242);
  const quenchedSteel = paint('metal', 0xd4e3ed);
  const razorEdge = paint('metal', 0xf5fbff);
  const tidalHamon = paint('glaze', 0x6ef7e8);

  const cx = 19;
  const cz = 9;

  // 1. 青铜浪冠柄头与碧玉鲛皮菱形丝缠双手太刀柄（二至四十四格）
  g.box(cx - 2, 2, cz - 2, cx + 2, 5, cz + 2, seaBronze, MAT_METAL);
  for (let y = 6; y <= 43; y += 1) {
    const shift = Math.round(((43 - y) / 37) * 1.5);
    const diamond = y % 4 === 0 || y % 4 === 1;
    const col = diamond ? tealWrap : jadeScale;
    g.ellipsoid(cx + shift, y, cz, 2.3, 0.9, 1.8, col);
  }

  // 2. 椭形青铜翻浪镂空刀锷与翠鳞水兽背鳍骨刀簇（四十四至五十四格）
  g.ellipsoid(cx, 45, cz, 6.2, 1.4, 4.6, seaBronze, MAT_METAL);
  g.box(cx - 2, 46, cz - 1, cx + 2, 51, cz + 1, seaBronze, MAT_METAL);
  // 刀根背侧张开的翠玉水兽鳍刺
  strand(g, [[cx - 2, 47, cz], [cx - 9, 53, cz], [cx - 3, 57, cz]], finBone, 1.3);
  strand(g, [[cx - 6, 52, cz], [cx - 2, 52, cz]], jadeScale, 1.1);

  // 3. 修长反曲太刀水纹薄刃：刀背嵌碧绿流线腹鳞，刃心浮现水波青芒刃纹（五十一至一百八十七格）
  for (let y = 51; y <= 187; y += 1) {
    const u = (y - 51) / 136;
    // 优雅太刀反曲弧度（向背侧-X微弯）
    const curveX = cx - Math.pow(u, 1.9) * 7.5;
    const width = u < 0.88 ? 5.2 - u * 0.7 : Math.max(0.8, 4.5 * (1 - (u - 0.88) / 0.12));
    const x0 = Math.round(curveX - width * 0.45);
    const x1 = Math.round(curveX + width * 0.55);

    for (let x = x0; x <= x1; x += 1) {
      const onJadeBack = x === x0 && u < 0.86;
      const onHamon = x === x0 + 2 && u > 0.04 && u < 0.85 && ((y >> 2) % 3 !== 0);
      const onRazor = x >= x1 - 1;

      if (onJadeBack) {
        const col = ((y >> 2) & 1) ? jadeScale : deepJade;
        g.box(x, y, cz - 1, x, y, cz + 1, col);
      } else if (onHamon) {
        setV(g, x, y, cz, tidalHamon, MAT_GLOW);
      } else {
        const col = onRazor ? razorEdge : quenchedSteel;
        setV(g, x, y, cz, col, MAT_METAL);
        if (!onRazor && u < 0.9) {
          setV(g, x, y, cz - 1, quenchedSteel, MAT_METAL);
          setV(g, x, y, cz + 1, quenchedSteel, MAT_METAL);
        }
      }
    }
  }

  return finalizeGearHandle(id, g, ctx);
}

/* ============================================================================
 * 第二组：八件魔物素材锻造防具与披风（支持双通道动态染色，单连通零悬空）
 * ========================================================================== */

/**
 * 25. c6_mhg_arm_redscale_cuirass（赤鳞胸甲）
 * 黑铁橡木武具立架、层叠铆接火红飞龙耐火胸鳞铠、胸心白骨分火龙脊与焰核、熟牛皮腰甲草摺与翼状肩鳞。
 */
function buildRedscaleCuirass(id, ctx = {}) {
  const g = grid(74, 106, 46, 0.0085);
  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0xb82e28);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0x4f2a22);

  const wyvernScale = paint('scale', primaryHex);
  const wyvernDeep = paint('scale', shadeColorHex(primaryHex, 0.58));
  const oiledHide = paint('fur', secondaryHex);
  const darkHide = paint('fur', shadeColorHex(secondaryHex, 0.6));
  const dragonBone = paint('plaster', 0xe6d9c3);
  const darkIron = paint('metal', 0x4b525c);
  const flameCore = paint('glaze', 0xff6f26);
  const oakStand = paint('timber', 0x543822);

  const cx = 37;
  const cz = 23;

  // 1. 猎人军械坊黑铁包角橡木胸甲立架（零至一百零二格）
  stampBevelPlinth(g, cx - 18, 0, cz - 13, cx + 18, 5, cz + 13, 3, darkIron, MAT_METAL);
  stampBevelPlinth(g, cx - 13, 5, cz - 9, cx + 13, 9, cz + 9, 2, oakStand);
  revolveSteps(g, cx, cz, [[9, 4.2], [28, 3.2], [96, 2.8], [102, 1.6]], oakStand);
  for (let dx = -19; dx <= 19; dx += 1) {
    g.ellipsoid(cx + dx, 84 - Math.round((dx * dx) / 95), cz, 2.2, 2.4, 3.0, oakStand);
  }

  // 2. 熟牛皮内衬躯干与层叠赤鳞飞龙耐火红鳞前后胸背铠（三十八至八十六格）
  for (let y = 38; y <= 86; y += 1) {
    const t = (y - 38) / 48;
    const rx = 13.5 - Math.sin(t * Math.PI * 0.5) * 1.4 + Math.pow(t, 1.4) * 5.8;
    const rz = 9.0 + Math.pow(t, 1.3) * 2.8;
    const tier = Math.floor((y - 38) / 7);
    const scaleLip = (y - 38) % 7 === 0;

    for (let deg = 0; deg < 360; deg += 4) {
      // 预留领口与双臂袖窿曲线
      const rad = (deg * Math.PI) / 180;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const pz = Math.round(cz + Math.sin(rad) * rz);
      if (y >= 72 && Math.abs(px - cx) >= 14) continue;
      const col = scaleLip ? wyvernDeep : (tier & 1) ? wyvernScale : oiledHide;
      g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, y >= 44 ? (scaleLip ? wyvernDeep : wyvernScale) : col);
    }
  }

  // 胸口中央凸起白骨分火龙脊棱与炽焰龙核晶石（四十六至八十四格，+Z正面）
  for (let y = 46; y <= 83; y += 1) {
    const rz = 10.5 + Math.pow((y - 38) / 48, 1.3) * 2.8;
    const jutZ = Math.round(cz + rz + (y % 6 === 0 ? 2 : 1));
    g.box(cx - 2, y, jutZ - 1, cx + 2, y, jutZ, dragonBone);
  }
  g.ellipsoid(cx, 70, cz + 14, 3.2, 4.2, 2.2, flameCore, MAT_GLOW);

  // 3. 骨扣锁接的双肩外翘飞龙翼鳞肩甲与四片分节熟皮红鳞护腰草摺（二十二至四十二格）
  for (const s of [-1, 1]) {
    for (let layer = 0; layer < 3; layer += 1) {
      const sy = 85 - layer * 5;
      const sx = cx + s * (18 + layer * 3);
      g.ellipsoid(sx, sy, cz, 6.2, 2.6, 8.2, layer % 2 === 0 ? wyvernScale : wyvernDeep);
      strand(g, [[sx + s * 4, sy + 1, cz - 3], [sx + s * 8, sy + 4, cz - 5]], dragonBone, 1.2);
    }
    // 肩带白骨扣
    g.box(cx + s * 10, 82, cz + 8, cx + s * 13, 87, cz + 11, dragonBone);

    // 左右分节垂挂熟牛皮镶赤鳞护胯甲裙（二十三至四十格）
    drape(
      g,
      10,
      18,
      (iu, iv) => {
        const u = iu / 10;
        const v = iv / 18;
        const ang = (0.18 + u * 0.68) * Math.PI * (s > 0 ? 1 : -1);
        return [
          clampIdx(cx + Math.sin(ang) * (13.5 + v * 3.5), 4, 69),
          clampIdx(40 - iv, 18, 50),
          clampIdx(cz + Math.cos(ang) * (9.5 + v * 2.2), 4, 41),
        ];
      },
      (x, y, z) => (y % 5 === 0 ? wyvernScale(x, y, z) : darkHide(x, y, z)),
      MAT_SOLID
    );
    weldLatestDrape(g, 10, 18, [-s, 0, 0], oiledHide, MAT_SOLID);
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 26. c6_mhg_arm_frosthorn_helm（霜角战盔）
 * 冰岩与熟铁胸甲展示座（确保总高超八十四格且单连通）、厚实雪绒护颈皮帘、
 * 熟铁冰蓝甲壳T字面甲兜鍪及两侧对称向前弯曲的分叉寒冰古鹿真角。
 */
function buildFrosthornHelm(id, ctx = {}) {
  const g = grid(76, 88, 50, 0.0068);
  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0x9fc7e0);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0xf2f0e8);

  const frostCarapace = paint('scale', primaryHex);
  const frostDeep = paint('scale', shadeColorHex(primaryHex, 0.62));
  const snowFur = paint('fur', secondaryHex);
  const winterHide = paint('fur', 0x3d4b59);
  const brushedIron = paint('metal', 0x6e7d8f);
  const darkIron = paint('metal', 0x38424d);
  const glacialGlow = paint('glaze', 0x66dcff);

  const cx = 38;
  const cz = 24;

  // 1. 熟铁与寒岩头盔胸托底座（零至二十八格）
  stampBevelPlinth(g, cx - 17, 0, cz - 14, cx + 17, 5, cz + 14, 3, darkIron, MAT_METAL);
  stampBevelPlinth(g, cx - 13, 5, cz - 10, cx + 13, 9, cz + 10, 2, frostDeep);
  revolveSteps(g, cx, cz, [[9, 6.5], [16, 4.5], [26, 7.5]], darkIron, MAT_METAL);

  // 2. 厚实防寒雪绒镶边护颈皮帘（二十至三十八格）
  for (let y = 20; y <= 37; y += 1) {
    const v = (37 - y) / 17;
    for (let deg = -145; deg <= 145; deg += 4) {
      // 正前方留出咽喉扣合间隙，后侧与两侧扇形披垂护颈
      const rad = ((deg - 90) * Math.PI) / 180;
      const rx = 10.5 + v * 5.2;
      const rz = 9.5 + v * 4.2;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const pz = Math.round(cz + Math.sin(rad) * rz);
      const isFurTrim = y <= 25 || Math.abs(deg) >= 132;
      g.box(px - 1, y, pz - 1, px + 1, y, pz + 1, isFurTrim ? snowFur : winterHide);
    }
  }
  // 内部实心盔颈支撑核确保头盔与底座完全连通
  revolveSteps(g, cx, cz, [[24, 7.8], [38, 9.2]], winterHide);

  // 3. 熟铁兜鍪穹顶、冰甲额冠棱脊与正面T字护鼻观瞄缝（三十四至六十一格）
  for (let y = 34; y <= 60; y += 1) {
    const t = Math.max(0, (y - 38) / 22);
    const r = 12.2 * Math.sqrt(Math.max(0.18, 1 - t * t * 0.82));
    const lim = Math.ceil(r + 2);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx / r, dz / (r * 1.06));
        if (d > 1.0 || (y < 57 && d < 0.74)) continue;
        // 正面+Z镌刻T形深邃观瞄眼缝与护鼻铁梁
        const isFront = dz > 0;
        const inEyeSlit = isFront && y >= 44 && y <= 46 && Math.abs(dx) >= 2 && Math.abs(dx) <= 8;
        const inBreathGap = isFront && y >= 35 && y <= 43 && Math.abs(dx) >= 2 && Math.abs(dx) <= 3;
        if (inEyeSlit || inBreathGap) {
          g.set(cx + dx, y, cz + dz, darkIron(cx + dx, y, cz + dz), MAT_METAL);
          continue;
        }
        const onCrest = Math.abs(dx) <= 2 && y >= 47;
        const onBrowBand = y >= 47 && y <= 49;
        const col = onCrest ? frostCarapace : onBrowBand ? brushedIron : y >= 50 ? frostCarapace : brushedIron;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), col === brushedIron ? MAT_METAL : MAT_SOLID);
      }
    }
  }
  // 额心寒冰棱晶（+Z正面）
  g.ellipsoid(cx, 50, cz + 13, 2.2, 3.2, 1.8, glacialGlow, MAT_GLOW);

  // 4. 两侧铆接对称向前上方弯曲的分叉霜角古鹿冰晶巨角（四十六至八十五格）
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 12, 48, cz + 1, 3.2, 3.2, 3.2, brushedIron, MAT_METAL);
    // 主鹿角干：向外掠出、向前拱曲再高耸向天
    strand(
      g,
      [
        [cx + s * 12, 48, cz + 1],
        [cx + s * 22, 56, cz + 5],
        [cx + s * 29, 69, cz + 9],
        [cx + s * 25, 84, cz + 5],
      ],
      snowFur,
      2.2
    );
    // 前挑眉叉冰角尖
    strand(
      g,
      [
        [cx + s * 20, 55, cz + 4],
        [cx + s * 23, 62, cz + 15],
      ],
      glacialGlow,
      1.5,
      MAT_GLOW
    );
    // 上部内收皇冠分叉冰尖
    strand(
      g,
      [
        [cx + s * 27, 68, cz + 8],
        [cx + s * 19, 79, cz + 4],
      ],
      frostCarapace,
      1.6
    );
    g.ellipsoid(cx + s * 25, 84, cz + 5, 1.8, 2.4, 1.8, glacialGlow, MAT_GLOW);
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 27. c6_mhg_arm_cragback_pauldrons（岩蜥肩甲）
 * 矮人石木胸背连梁展示架（确保单连通且总高超八十格）、交叉鞍革胸背锁扣带、
 * 不对称熔岩玄武粗石棘刺双肩甲（左肩重型撞山三棘岩壳、右肩三叠活动石鳞甲与背脊连接板）。
 */
function buildCragbackPauldrons(id, ctx = {}) {
  const g = grid(84, 86, 46, 0.008);
  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0x6b6156);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0x63432e);

  const basaltScute = paint('ashlar', primaryHex);
  const basaltDark = paint('ashlar', shadeColorHex(primaryHex, 0.6));
  const saddleLeather = paint('fur', secondaryHex);
  const darkStrap = paint('fur', shadeColorHex(secondaryHex, 0.58));
  const hornSpike = paint('plaster', 0xd9cfb8);
  const ironBuckle = paint('metal', 0x5c646e);
  const magmaCrack = paint('glaze', 0xf28b30);

  const cx = 42;
  const cz = 23;

  // 1. 石木胸架底座与立柱 + 交叉锁胸皮带躯干模（零至七十四格）
  stampBevelPlinth(g, cx - 18, 0, cz - 13, cx + 18, 5, cz + 13, 3, basaltDark);
  stampBevelPlinth(g, cx - 13, 5, cz - 9, cx + 13, 9, cz + 9, 2, darkStrap);
  revolveSteps(g, cx, cz, [[9, 4.5], [24, 3.6]], darkStrap);
  for (let y = 24; y <= 62; y += 1) {
    const t = (y - 24) / 38;
    g.ellipsoid(cx, y, cz, 11.5 + t * 5.2, 0.9, 7.5 + t * 1.8, darkStrap);
  }

  // 前胸与后背X形交叉宽幅鞍革锁肩皮带与铁圆盘胸扣
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 17, 61, cz + 7], [cx, 44, cz + 10], [cx - s * 13, 29, cz + 7]], saddleLeather, 2.0);
    strand(g, [[cx + s * 17, 61, cz - 7], [cx, 46, cz - 10], [cx - s * 13, 29, cz - 7]], saddleLeather, 2.0);
  }
  g.ellipsoid(cx, 45, cz + 11, 4.2, 4.2, 1.8, ironBuckle, MAT_METAL);
  // 后背脊椎岩壳横桥连接左右双肩甲
  g.box(cx - 19, 57, cz - 11, cx + 19, 65, cz - 7, basaltScute);

  // 2. 左肩（-X，X=6..30）：巨型不对称铁山肩撞岩背巨蜥主肩壳与三根外挑破岩巨棘（高耸至八十二格）
  for (let tier = 0; tier < 3; tier += 1) {
    const px = cx - 21 - tier * 3;
    const py = 62 - tier * 7;
    g.ellipsoid(px, py, cz, 9.5, 5.2, 11.5 - tier * 1.2, tier % 2 === 0 ? basaltScute : basaltDark);
  }
  // 左肩岩缝炽热橙金矿脉与三支斜刺苍穹的粗犷岩角棘刺
  strand(g, [[cx - 19, 64, cz + 8], [cx - 27, 57, cz + 9]], magmaCrack, 1.1, MAT_GLOW);
  for (const [sx, sy, sz, tx, ty, tz, r] of [
    [cx - 20, 65, cz, cx - 28, 82, cz, 2.6],
    [cx - 25, 60, cz + 5, cx - 36, 73, cz + 8, 2.2],
    [cx - 24, 59, cz - 5, cx - 35, 71, cz - 7, 2.1],
  ]) {
    strand(g, [[sx, sy, sz], [tx, ty, tz]], hornSpike, r);
  }

  // 3. 右肩（+X，X=54..77）：灵活挥剑三叠阶梯玄武岩鳞甲片与短石棱刺
  for (let tier = 0; tier < 3; tier += 1) {
    const px = cx + 19 + tier * 3;
    const py = 61 - tier * 6;
    g.ellipsoid(px, py, cz, 8.2, 4.2, 10.2 - tier, tier % 2 === 0 ? basaltScute : basaltDark);
    strand(g, [[px + 3, py + 2, cz], [px + 9, py + 8, cz]], hornSpike, 1.6);
  }

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 28. c6_mhg_arm_thundermane_cape（雷鬃披风）
 * 游牧猎人木铜披风立架、防风暗青褶皱猎装长垂摆、高耸蓬松蓄电金鬃大护领、金蓝闪烁电弧丝与狮牙胸扣。
 */
function buildThundermaneCape(id, ctx = {}) {
  const g = grid(72, 124, 44, 0.0085);
  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0x2b364f);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0xd9a22e);

  const stormCloth = paint('silk', primaryHex);
  const stormDeep = paint('silk', shadeColorHex(primaryHex, 0.62));
  const goldenMane = paint('fur', secondaryHex);
  const maneUmber = paint('fur', shadeColorHex(secondaryHex, 0.58));
  const lionFang = paint('plaster', 0xf5e8c4);
  const steppeBronze = paint('metal', 0xb88b38);
  const steppeWood = paint('timber', 0x593c24);
  const fulgurCyan = paint('glaze', 0x47dcff);

  const cx = 36;
  const cz = 23;

  // 1. 草原木铜三脚斗篷立架（零至一百二十格）
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = Math.round(cx + Math.cos(ang) * 14);
    const fz = Math.round(cz + Math.sin(ang) * 11);
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, steppeBronze, MAT_METAL);
    strand(g, [[fx, 2, fz], [Math.round((cx + fx) * 0.5), 8, Math.round((cz + fz) * 0.5)], [cx, 14, cz]], steppeWood, 2.0);
  }
  revolveSteps(g, cx, cz, [[0, 4.6], [14, 2.8], [112, 2.3], [118, 3.6], [121, 1.4]], steppeWood);
  for (let dx = -18; dx <= 18; dx += 1) {
    g.ellipsoid(cx + dx, 98 - Math.round((dx * dx) / 90), cz, 2.2, 2.4, 2.8, steppeWood);
  }

  // 2. 防风暗青猎装百褶大披风垂摆（十四至一百格，下摆织雷纹金边）
  drape(
    g,
    46,
    78,
    (iu, iv) => {
      const u = (iu / 46) * 2 - 1;
      const v = iv / 78;
      const halfW = 16 + 12 * Math.pow(v, 0.88);
      const zigHem = (Math.abs(iu % 6 - 3)) * 1.2;
      const py = clampIdx(100 - (84 - zigHem) * v, 12, 114);
      const wrap = Math.pow(Math.abs(u), 1.55) * 6.8 * (1 - 0.45 * v);
      const pleat = Math.cos(u * Math.PI * 6) * (0.7 + 2.3 * v);
      const pz = clampIdx(cz - 2 + wrap - 9.5 * Math.pow(v, 1.15) + pleat, 4, 39);
      return [clampIdx(cx + u * halfW, 4, 67), py, pz];
    },
    (x, y, z) => {
      if (y <= 21) return goldenMane(x, y, z);
      if (y <= 25 && ((x + y) % 5 === 0)) return fulgurCyan(x, y, z);
      return ((x >> 3) & 1) ? stormCloth(x, y, z) : stormDeep(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 46, 78, null, stormDeep, MAT_SOLID);

  // 3. 整张雷鬃山狮厚密耸立金鬃围领与放射鬃毛簇（八十八至一百一十五格）+ 闪烁青蓝电弧脉络
  for (let deg = -165; deg <= 165; deg += 7) {
    const distFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFront < 22) continue;
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.cos(rad) * 13.5);
    const bz = Math.round(cz - 1 + Math.sin(rad) * 8.5);
    g.ellipsoid(bx, 98, bz, 4.8, 5.8, 4.5, (deg & 1) ? goldenMane : maneUmber);
    // 向外炸立的尖锐狮鬃毛簇与蓄电青光丝
    const tipX = Math.round(cx + Math.cos(rad) * 19.5);
    const tipZ = Math.round(cz - 2 + Math.sin(rad) * 12.5);
    const tipY = 107 + (Math.abs(deg) % 3) * 3;
    const isArc = Math.abs(deg) % 21 === 0;
    strand(g, [[bx, 99, bz], [tipX, tipY, tipZ]], isArc ? fulgurCyan : goldenMane, isArc ? 1.1 : 1.7, isArc ? MAT_GLOW : MAT_SOLID);
  }

  // 胸前成对弯曲白骨狮牙对扣与铜链（九十二至九十九格，+Z正面）
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 10, 98, cz + 5], [cx + s * 3, 94, cz + 9]], lionFang, 1.8);
    g.ellipsoid(cx + s * 10, 98, cz + 5, 2.2, 2.2, 2.0, steppeBronze, MAT_METAL);
  }
  g.ellipsoid(cx, 94, cz + 9, 2.0, 2.0, 1.8, fulgurCyan, MAT_GLOW);

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 29. c6_mhg_arm_prism_greaves（晶壳护腿）
 * 锻造黑铁双足踏座（使左右成对护腿与甲虫腰带构成单连通整体）、哑光软革内裤衬、
 * 折光甲虫紫晶腹甲护胯带、棱面青紫虹彩折光护膝壳与外侧几丁质护胫板。
 */
function buildPrismGreaves(id, ctx = {}) {
  const g = grid(66, 104, 44, 0.008);
  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0x4f3b78);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0x54d1c9);

  const amethystChitin = paint('glaze', primaryHex);
  const deepChitin = paint('glaze', shadeColorHex(primaryHex, 0.56));
  const prismTeal = paint('glaze', secondaryHex);
  const prismViolet = paint('glaze', 0xc499ff);
  const buckskin = paint('fur', 0x342c45);
  const darkIron = paint('metal', 0x3b424f);
  const silverRivet = paint('metal', 0xa6b3c7);

  const cx = 33;
  const cz = 22;

  // 1. 黑铁双足武具踏座（零至七格）
  stampBevelPlinth(g, 8, 0, 10, 58, 5, 34, 3, darkIron, MAT_METAL);
  stampBevelPlinth(g, 12, 5, 13, 54, 7, 31, 2, deepChitin);

  // 2. 左右双腿软革内衬、外侧层叠紫晶甲虫护胫甲片与六棱折光青晶护膝壳（七至八十四格）
  for (const s of [-1, 1]) {
    const lx = cx + s * 11;

    for (let y = 7; y <= 84; y += 1) {
      const u = (y - 7) / 77;
      // 小腿肚微鼓、膝部收束、大腿渐粗的解剖轮廓
      const rLeg =
        u < 0.48
          ? 5.4 + Math.sin((u / 0.48) * Math.PI) * 1.4
          : 6.2 + ((u - 0.48) / 0.52) * 2.2;
      const zShift = Math.round(Math.sin(u * Math.PI) * 1.6);

      // 哑光软革内裤衬柱
      g.ellipsoid(lx, y, cz + zShift, rLeg, 0.9, rLeg * 1.05, buckskin);

      // 小腿前外侧三叠几丁质折光护胫壳（十二至四十六格）与大腿外侧护甲（五十八至八十格）
      const inShinPlate = y >= 12 && y <= 46;
      const inThighPlate = y >= 58 && y <= 80;
      if (inShinPlate || inThighPlate) {
        const segEdge = y % 11 === 0;
        for (let deg = -35; deg <= 155; deg += 8) {
          const ang = ((s > 0 ? deg : 180 - deg) * Math.PI) / 180;
          const px = Math.round(lx + Math.cos(ang) * (rLeg + 1.0));
          const pz = Math.round(cz + zShift + Math.sin(ang) * (rLeg * 1.05 + 1.0));
          const col = segEdge ? prismTeal : ((y >> 3) & 1) ? amethystChitin : deepChitin;
          setV(g, px, y, pz, col, segEdge ? MAT_GLOW : MAT_SOLID);
        }
      }
    }

    // 膝盖正前方突出的六棱尖锥折光晶壳护膝（四十七至五十七格，+Z前凸）
    g.ellipsoid(lx, 52, cz + 8, 5.2, 6.2, 2.8, amethystChitin);
    g.ellipsoid(lx, 52, cz + 10, 3.0, 4.0, 2.0, prismTeal, MAT_GLOW);
    setV(g, lx, 53, cz + 12, prismViolet, MAT_GLOW);
    // 脚踝护甲银扣
    g.box(lx - 5, 10, cz - 5, lx + 5, 12, cz + 6, silverRivet, MAT_METAL);
  }

  // 3. 顶部连接双腿的晶壳甲虫腹甲腰封与折光核心带扣（八十至九十九格）
  for (let y = 80; y <= 96; y += 1) {
    const t = (y - 80) / 16;
    g.ellipsoid(cx, y, cz, 18.5 - t * 1.2, 0.9, 9.8 - t * 0.8, y >= 93 ? silverRivet : amethystChitin, y >= 93 ? MAT_METAL : MAT_SOLID);
  }
  g.ellipsoid(cx, 88, cz + 10, 4.8, 5.5, 2.2, prismTeal, MAT_GLOW);
  revolveSteps(g, cx, cz, [[96, 6.0], [100, 2.2]], darkIron, MAT_METAL);

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 30. c6_mhg_arm_strigibear_plume_cloak（枭羽斗篷）
 * 林间硬木暗银斗篷立架、四层叠瓦斑纹夜栖猛兽消音灰黑飞羽大氅、双肩覆羽披肩与暗银兽爪骨胸扣。
 */
function buildStrigibearPlumeCloak(id, ctx = {}) {
  const g = grid(74, 120, 44, 0.0085);
  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0x454957);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0xc9c4b8);

  const slatePlume = paint('feather', primaryHex);
  const nightPlume = paint('feather', shadeColorHex(primaryHex, 0.56));
  const ashTipPlume = paint('feather', secondaryHex);
  const talonBone = paint('plaster', 0xe8e2d5);
  const darkSilver = paint('metal', 0x737b8a);
  const forestWood = paint('timber', 0x4f3622);
  const twilightGem = paint('glaze', 0x9b87f5);

  const cx = 37;
  const cz = 23;

  // 1. 幽林硬木与暗银三脚披风展示立架（零至一百一十六格）
  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) / 2 + Math.PI / 4;
    const fx = Math.round(cx + Math.cos(ang) * 14);
    const fz = Math.round(cz + Math.sin(ang) * 11);
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, darkSilver, MAT_METAL);
    strand(g, [[fx, 2, fz], [Math.round((cx + fx) * 0.5), 8, Math.round((cz + fz) * 0.5)], [cx, 14, cz]], forestWood, 2.0);
  }
  revolveSteps(g, cx, cz, [[0, 4.5], [14, 2.8], [108, 2.3], [114, 3.5], [117, 1.4]], forestWood);
  for (let dx = -19; dx <= 19; dx += 1) {
    g.ellipsoid(cx + dx, 96 - Math.round((dx * dx) / 92), cz, 2.2, 2.4, 2.8, forestWood);
  }

  // 2. 主体三层阶梯锯齿飞羽消音大氅（十四至九十八格，斑纹灰黑绒羽与灰白羽尖交叠）
  drape(
    g,
    48,
    76,
    (iu, iv) => {
      const u = (iu / 48) * 2 - 1;
      const v = iv / 76;
      const halfW = 17 + 13 * Math.pow(v, 0.85);
      // 模拟猛禽尾羽尖齿下摆
      const plumeTip = Math.round(Math.abs(Math.sin(u * Math.PI * 7)) * 5);
      const py = clampIdx(98 - (82 - plumeTip) * v, 12, 112);
      const wrap = Math.pow(Math.abs(u), 1.55) * 7.2 * (1 - 0.4 * v);
      const ripple = Math.cos(u * Math.PI * 7) * (0.8 + 2.1 * v);
      const pz = clampIdx(cz - 2 + wrap - 9.8 * Math.pow(v, 1.12) + ripple, 4, 39);
      return [clampIdx(cx + u * halfW, 4, 69), py, pz];
    },
    (x, y, z) => {
      const tierBand = (y - 14) % 24;
      if (tierBand <= 3) return ashTipPlume(x, y, z);
      if (tierBand <= 7) return nightPlume(x, y, z);
      return ((x + (y >> 2)) % 5 === 0) ? ashTipPlume(x, y, z) : slatePlume(x, y, z);
    },
    MAT_SOLID
  );
  weldLatestDrape(g, 48, 76, null, nightPlume, MAT_SOLID);

  // 3. 上层披覆双肩的锯齿飞羽短披肩（七十四至一百格）与耸立羽领
  drape(
    g,
    40,
    24,
    (iu, iv) => {
      const u = (iu / 40) * 2 - 1;
      const v = iv / 24;
      const featherNotch = Math.round(Math.abs(Math.sin(u * Math.PI * 6)) * 4);
      const halfW = 18 + 6 * v;
      const wrap = Math.pow(Math.abs(u), 1.5) * 7.0;
      return [
        clampIdx(cx + u * halfW, 4, 69),
        clampIdx(100 - (25 - featherNotch) * v, 65, 112),
        clampIdx(cz - 3 + wrap - 5.0 * v + Math.cos(u * Math.PI * 6) * 1.4, 4, 39),
      ];
    },
    (x, y, z) => (y <= 80 ? ashTipPlume(x, y, z) : slatePlume(x, y, z)),
    MAT_SOLID
  );
  weldLatestDrape(g, 40, 24, [0, 0, 1], nightPlume, MAT_SOLID);

  // 高耸夜羽护颈领与胸前成对暗银兽爪骨钩扣（九十二至一百零八格）
  for (let deg = -155; deg <= 155; deg += 5) {
    const distFront = Math.abs((((deg - 90 + 540) % 360) - 180));
    if (distFront < 26) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 9; h += 1) {
      const px = Math.round(cx + Math.cos(rad) * (8.5 + h * 0.25));
      const pz = Math.round(cz + Math.sin(rad) * (6.8 + h * 0.2));
      g.box(px, 99 + h, pz, px + 1, 99 + h, pz + 1, h >= 7 ? ashTipPlume : nightPlume);
    }
  }
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 9, 96, cz + 7, 2.6, 2.6, 2.0, darkSilver, MAT_METAL);
    for (const dy of [-2, 0, 2]) {
      strand(g, [[cx + s * 8, 96 + dy, cz + 8], [cx + s * 3, 94 + dy, cz + 10]], talonBone, 0.9);
    }
  }
  g.ellipsoid(cx, 95, cz + 10, 2.0, 2.4, 1.6, twilightGem, MAT_GLOW);

  return finalizeGearHandle(id, g, ctx);
}

/**
 * 31. c6_mhg_arm_magmacore_heavy_plate（熔核重铠 - V3.2 W02-C01 展架解耦与胸腰髋重塑版）
 * - 展台与穿戴件完全解耦：默认画廊态（displayStand !== false 且非 worn）仅配低调窄薄锻铁十字底座与内藏细立柱；
 *   试穿态（ctx.worn === true || ctx.mode === 'worn' || ctx.displayStand === false）完全剔除底座与立柱，输出纯净中空可穿戴重铠。
 * - 1.75m 英雄重甲体态：宽阔八角棱面六角玄武胸背龟甲（chest）-> 明显内收的锻铁束腰（waist）-> 外扩三叠铰接护胯甲裙与防火绗缝底衬（hip）。
 * - 摒弃同心椭球圈肩甲，改用三层叠压棱角攻城护肩、竖立护颈挡刃翼（haute-piece）与内嵌赤晶熔岩裂脉。
 */
const MAGMACORE_VS = 0.01;
const MAGMACORE_STAND_CLEAR_CELLS = 12; // 0.12m stand clearance below tasset hem

function makeExactUnitQuatV32(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);
  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  const r6 = (n) => {
    const v = Math.round(n * 1e6) / 1e6;
    return Object.is(v, -0) ? 0 : v;
  };
  return Object.freeze({
    x: r6(qx / len),
    y: r6(qy / len),
    z: r6(qz / len),
    w: r6(qw / len),
  });
}

function makeExactColMajorMat4V32(pos, quat) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;
  const r6 = (n) => {
    const v = Math.round(n * 1e6) / 1e6;
    return Object.is(v, -0) ? 0 : v;
  };
  return Object.freeze([
    r6(1 - (yy + zz)),
    r6(xy + wz),
    r6(xz - wy),
    0,
    r6(xy - wz),
    r6(1 - (xx + zz)),
    r6(yz + wx),
    0,
    r6(xz + wy),
    r6(yz - wx),
    r6(1 - (xx + yy)),
    0,
    r6(pos.x),
    r6(pos.y),
    r6(pos.z),
    1,
  ]);
}

function makeAvatarSocketV32(socketId, parentBoneId, pos, eulerRad = [0, 0, 0]) {
  const r4 = (n) => {
    const v = Math.round(Number(n) * 1e4) / 1e4;
    return Object.is(v, -0) ? 0 : v;
  };
  const position = Object.freeze({
    x: r4(pos.x ?? 0),
    y: r4(pos.y ?? 0),
    z: r4(pos.z ?? 0),
  });
  const rotation = makeExactUnitQuatV32(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  const localMatrix = makeExactColMajorMat4V32(position, rotation);
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix,
    matrix: localMatrix,
  });
}

const MAGMACORE_DISPLAY_STAND_SPEC = Object.freeze({
  decoupled: true,
  displayOnly: true,
  standHeightMeters: +(MAGMACORE_STAND_CLEAR_CELLS * MAGMACORE_VS).toFixed(4),
  tryOnOption: Object.freeze({ worn: true, displayStand: false }),
});

const MAGMACORE_ATTACHMENT_SOCKETS = Object.freeze([
  makeAvatarSocketV32('armor.chest', 'chest', { x: 0, y: 0, z: 0 }, [0, 0, 0]),
  makeAvatarSocketV32('armor.spine', 'spine', { x: 0, y: 0.01, z: 0 }, [0, 0, 0]),
  makeAvatarSocketV32('armor.pelvis', 'pelvis', { x: 0, y: 0, z: 0 }, [0, 0, 0]),
  makeAvatarSocketV32('armor.shoulder.L', 'shoulder.L', { x: -0.01, y: 0.01, z: 0 }, [0, 0, 0.08]),
  makeAvatarSocketV32('armor.shoulder.R', 'shoulder.R', { x: 0.01, y: 0.01, z: 0 }, [0, 0, -0.08]),
]);

const MAGMACORE_DISPLAY_SOCKETS = Object.freeze([
  makeAvatarSocketV32('display.stand_root', 'root', { x: 0, y: 0, z: 0 }, [0, 0, 0]),
  makeAvatarSocketV32('display.chest_anchor', 'chest', { x: 0, y: 0, z: 0 }, [0, 0, 0]),
  makeAvatarSocketV32('display.waist_girdle', 'spine', { x: 0, y: -0.01, z: 0 }, [0, 0, 0]),
  makeAvatarSocketV32('display.pauldron.L', 'shoulder.L', { x: -0.01, y: 0.01, z: 0 }, [0, 0, 0.08]),
  makeAvatarSocketV32('display.pauldron.R', 'shoulder.R', { x: 0.01, y: 0.01, z: 0 }, [0, 0, -0.08]),
]);

const MAGMACORE_REGION_CLEARANCE_METERS = Object.freeze({
  shoulder: 0.058,
  chest: 0.048,
  waist: 0.042,
  hip: 0.052,
});

const MAGMACORE_BODY_REGION_CLEARANCE = Object.freeze({
  CHEST: 0.048,
  BACK: 0.056,
  ABDOMEN: 0.042,
  PELVIS: 0.052,
  UPPER_ARM_L: 0.058,
  UPPER_ARM_R: 0.058,
});

function facetedPlateNorm(adx, adz, rx, rz) {
  const nx = adx / Math.max(1, rx);
  const nz = adz / Math.max(1, rz);
  const qnx = (Math.floor(adx / 4) * 4) / Math.max(1, rx);
  const qnz = (Math.floor(adz / 4) * 4) / Math.max(1, rz);
  return Math.max(nx, nz, (qnx + qnz) * 0.72);
}

function buildMagmacoreHeavyPlate(id, ctx = {}) {
  const isWorn = Boolean(
    ctx?.worn === true || ctx?.mode === 'worn' || ctx?.displayStand === false
  );
  const isDistant = (ctx?.lodLevel ?? 0) >= 1;
  const vs = MAGMACORE_VS;
  const g = grid(64, 84, 38, vs);

  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0x3b3533);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0x70291c);

  // Sculptural plate palette (18+ distinct tones, crisp planar facets for LOD0 <= 24k & LOD1 <= 8k!)
  const bas0 = shadeColorHex(primaryHex, 0.54);
  const bas1 = shadeColorHex(primaryHex, 0.78);
  const bas2 = shadeColorHex(primaryHex, 1.00);
  const bas3 = shadeColorHex(primaryHex, 1.22);
  const bas4 = shadeColorHex(primaryHex, 1.42);
  const boneRidge = 0x8f7e72;

  const pad0 = shadeColorHex(secondaryHex, 0.62);
  const pad1 = shadeColorHex(secondaryHex, 0.90);
  const pad2 = shadeColorHex(secondaryHex, 1.18);
  const strapHide = 0x3d2419;

  const ironDark = 0x2a2e36;
  const ironMid = 0x484f5c;
  const ironBright = 0x6b7485;
  const ironEdge = 0x8b95a8;
  const brassRivet = 0xc9933b;

  const magmaOrange = 0xff591f;
  const magmaAmber = 0xff942e;
  const magmaGold = 0xffd45c;

  const cx = 32;
  const cz = 19;

  // 1. Torso: Cinched Waist Girdle (y = 35..41) -> Broad Octagonal-Faceted Chest & Tortoise Carapace (y = 42..73)
  //    Waist span = 25 cells (0.25m); Bare chest carapace span = 37 cells (0.37m); Hip span = 39 cells (0.39m)!
  const torsoCourses = [
    [34, 35, 13, 9, 10, 'girdle_low'],
    [36, 41, 12, 9, 9, 'girdle_cinch'], // Cinched forged-iron waist minimum: X=25 (0.25m)!
    [42, 47, 14, 10, 11, 'abdomen_lame'],
    [48, 53, 16, 12, 13, 'lower_chest'],
    [54, 65, 18, 13, 14, 'main_chest'], // Broad heroic chest: bare torso X=37 (0.37m)!
    [66, 69, 17, 12, 13, 'collar_yoke'],
    [70, 73, 14, 10, 11, 'gorget_base'],
  ];

  for (const [y0, y1, rx, rzF, rzB, kind] of torsoCourses) {
    for (let y = y0; y <= y1; y += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const adx = Math.abs(dx);
        for (let dz = -rzB; dz <= rzF; dz += 1) {
          const adz = Math.abs(dz);
          const rz = dz >= 0 ? rzF : rzB;
          const outN = facetedPlateNorm(adx, adz, rx, rz);
          if (outN > 1.0) continue;

          let col = bas1;
          let mat = MAT_SOLID;

          if (kind === 'girdle_cinch' || y >= 72) {
            mat = MAT_METAL;
            col = (y <= 37 || y >= 72) ? ironEdge : (y <= 39) ? ironDark : ironMid;
          } else if (dz <= -(rzB - 2) && outN >= 0.88) {
            // Dorsal Hexagonal Tortoise Carapace with glowing magma scute seams!
            const onHorizFissure = (y === 50 || y === 60) && adx <= 12;
            const onVertFissure = y >= 48 && y <= 66 && adx === 6;
            if (onHorizFissure || onVertFissure) {
              col = y >= 58 ? magmaGold : magmaOrange;
              mat = MAT_GLOW;
            } else if (adx <= 2) {
              col = boneRidge;
            } else {
              col = y >= 61 ? bas3 : y >= 51 ? bas2 : bas1;
            }
          } else if (dz >= rzF - 2 && outN >= 0.88) {
            // Front Faceted Pectoral Breastplate & Abdominal Lames
            if (y === 46) {
              col = ironMid;
              mat = MAT_METAL;
            } else if (y >= 54 && (adx <= 3 || adx === 10)) {
              col = bas4;
            } else {
              col = y >= 54 ? bas2 : bas1;
            }
          } else {
            col = bas0;
          }

          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // Clean uniform hollow wearable torso cavity (eliminates hidden internal ledges while keeping full avatar fit!)
  if (!isDistant || isWorn) g.clearBox(cx - 8, 36, cz - 5, cx + 7, 73, cz + 4);
  // Deep sculpted armhole openings on upper flanks (y = 56..67)
  g.clearBox(cx - 20, 56, cz - 5, cx - 15, 67, cz + 4);
  g.clearBox(cx + 14, 56, cz - 5, cx + 19, 67, cz + 4);
  // Front throat V-notch at collar top
  g.clearBox(cx - 4, 71, cz + 5, cx + 4, 79, cz + 12);

  // Raised dorsal vertebral tortoise-scute keel bosses (-Z)
  for (const [sy, sz] of [[48, -14], [56, -15], [64, -15]]) {
    g.box(cx - 2, sy - 1, cz + sz, cx + 2, sy + 2, cz + sz, bas3, MAT_SOLID);
  }

  // Cinched waist octagonal dwarf-forged belt buckle & glowing ember core (+Z at y = 37..41)
  g.box(cx - 4, 37, cz + 9, cx + 4, 41, cz + 10, ironBright, MAT_METAL);
  g.box(cx - 2, 38, cz + 11, cx + 2, 40, cz + 11, brassRivet, MAT_METAL);
  g.set(cx, 39, cz + 11, magmaGold, MAT_GLOW);

  // Sternum Hexagonal Magma-Furnace Vent Grille (+Z at y = 54..65)
  g.box(cx - 5, 54, cz + 13, cx + 5, 65, cz + 13, ironMid, MAT_METAL);
  g.box(cx - 4, 55, cz + 13, cx + 4, 64, cz + 13, magmaOrange, MAT_GLOW);
  g.box(cx - 2, 57, cz + 13, cx + 2, 62, cz + 13, magmaGold, MAT_GLOW);
  g.box(cx - 5, 54, cz + 14, cx + 5, 54, cz + 14, ironEdge, MAT_METAL);
  g.box(cx - 5, 65, cz + 14, cx + 5, 65, cz + 14, ironEdge, MAT_METAL);
  for (const gx of (isDistant ? [cx - 5, cx + 5] : [cx - 5, cx - 2, cx + 2, cx + 5])) {
    g.box(gx, 55, cz + 14, gx, 64, cz + 14, ironDark, MAT_METAL);
  }

  // 2. Flared Multi-Plate Hinged Faulds, Tassets & Fireproof Quilted Under-Skirt (y = 12..34)
  //    Flush solid-backed lames over single clean hollow hip cavity -> zero trapped air pockets, hip span = 39 cells (0.39m)!
  const hipCourses = [
    [28, 33, 15, 10, true],
    [22, 27, 17, 11, true],
    [16, 21, 19, 12, true],  // Flared hip tasset Lame 3: X span = 39 cells (0.39m >> 0.25m waist)!
    [12, 15, 18, 11, false], // Crimson-russet quilted fireproof gambeson under-skirt hem
  ];

  for (let cIdx = 0; cIdx < hipCourses.length; cIdx += 1) {
    const [y0, y1, hRx, hRz, hasTasset] = hipCourses[cIdx];
    const padRx = hasTasset ? hRx - 1 : hRx;
    const padRz = hasTasset ? hRz - 1 : hRz;
    for (let y = y0; y <= y1; y += 1) {
      for (let dx = -padRx; dx <= padRx; dx += 1) {
        for (let dz = -padRz; dz <= padRz; dz += 1) {
          if (facetedPlateNorm(Math.abs(dx), Math.abs(dz), padRx, padRz) > 1.0) continue;
          const col = y <= 13 ? pad2 : ((cx + dx) >> 3) & 1 ? pad1 : pad0;
          g.set(cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }

      if (!hasTasset) continue;
      const isRim = y <= y0 + 1;
      for (const s of [-1, 1]) {
        for (let adx = 7; adx <= hRx; adx += 1) {
          for (let dz = -hRz; dz <= hRz; dz += 1) {
            const adz = Math.abs(dz);
            const outN = facetedPlateNorm(adx, adz, hRx, hRz);
            if (outN > 1.0 || outN < 0.84) continue;
            if (adx <= 8 && y < 24) continue;
            const isRivet = !isDistant && y === y0 + 2 && adx === hRx && adz === 4;
            const mat = (isRim || isRivet) ? MAT_METAL : MAT_SOLID;
            const col = isRivet ? brassRivet : isRim ? ironBright : cIdx === 1 ? bas2 : bas1;
            g.set(cx + s * adx, y, cz + dz, col, mat);
          }
        }
      }
    }
  }

  // Carve single clean hollow hip/leg cavity + front/rear riding stride splits!
  if (!isDistant || isWorn) g.clearBox(cx - 12, 12, cz - 7, cx + 11, 35, cz + 6);
  g.clearBox(cx - 4, 12, cz - 15, cx + 3, 25, cz + 14);

  // Front divided fauld apron (y = 21..34) & Rear tail-guard plate (y = 20..34)
  g.box(cx - 4, 28, cz + 9, cx + 4, 34, cz + 11, bas2, MAT_SOLID);
  g.box(cx - 3, 21, cz + 10, cx + 3, 27, cz + 12, bas1, MAT_SOLID);
  g.box(cx - 3, 21, cz + 12, cx + 3, 22, cz + 12, ironBright, MAT_METAL);
  g.box(cx - 5, 27, cz - 11, cx + 5, 34, cz - 9, bas1, MAT_SOLID);
  g.box(cx - 4, 20, cz - 12, cx + 4, 26, cz - 10, ironMid, MAT_METAL);

  // 3. Layered Overlapping Angular Siege Pauldrons & Haute-Piece Neck-Guards (ZERO concentric ellipsoids!)
  //    3 solidly connected angular stepped tiers spanning X = 59 cells (0.59m)!
  for (const s of [-1, 1]) {
    const yx0 = s < 0 ? cx - 20 : cx + 12;
    const yx1 = s < 0 ? cx - 12 : cx + 20;
    g.box(yx0, 67, cz - 6, yx1, 72, cz + 6, ironMid, MAT_METAL);

    // (A) Upright Haute-Piece Blade-Catching Neck Guard Fin (|dx| = 13..14, y = 73..81)
    const hx0 = Math.min(cx + s * 13, cx + s * 14);
    const hx1 = Math.max(cx + s * 13, cx + s * 14);
    g.box(hx0, 73, cz - 7, hx1, 79, cz + 6, bas3, MAT_SOLID);
    g.box(hx0, 80, cz - 5, hx1, 81, cz + 4, ironEdge, MAT_METAL);

    // (B) Three Angular Overlapping Siege Pauldron Lames (quantized in 4-cell planar courses!)
    const tiers = [
      // Tier 0: Upper Swept Hexagonal Basalt Siege Carapace + Magma Seam (|dx| = 14..26)
      { u0: 14, u1: 26, yTop: 76, stepEvery: 4, zHalf: 10, magmaU: 17, colMain: bas3, colRidge: bas4 },
      // Tier 1: Middle Overlapping Deltoid Siege Plate (|dx| = 17..28, overlaps Tier 0 & Yoke!)
      { u0: 17, u1: 28, yTop: 70, stepEvery: 4, zHalf: 8, magmaU: -1, colMain: bas2, colRidge: bas3 },
      // Tier 2: Lower Articulated Upper-Arm Guard Lame (|dx| = 20..29, overlaps Tier 1 solidly -> X span = 59!)
      { u0: 20, u1: 29, yTop: 66, stepEvery: 4, zHalf: 7, magmaU: -1, colMain: bas1, colRidge: bas2 },
    ];

    for (const t of tiers) {
      for (let u = t.u0; u <= t.u1; u += 1) {
        const x = cx + s * u;
        const dropOut = Math.floor((u - t.u0) / t.stepEvery) * 2;
        const hornKick = (t.magmaU > 0 && u >= t.u1 - 2) ? 1 : 0;
        const localZ = u >= t.u1 - 2 ? Math.max(4, t.zHalf - 2) : t.zHalf;
        const ridgeY = t.yTop - dropOut + hornKick;

        for (let dz = -localZ; dz <= localZ; dz += 1) {
          const pitchDrop = Math.floor(Math.abs(dz) / 4) * 2;
          const pyTop = ridgeY - pitchDrop;
          const pyBot = pyTop - 2;
          const isRim = u === t.u1 || Math.abs(dz) === localZ;
          const isMagma = u === t.magmaU && Math.abs(dz) >= 2 && Math.abs(dz) <= localZ - 2;

          for (let py = pyBot; py <= pyTop; py += 1) {
            if (isMagma && py === pyTop) {
              g.set(x, py, cz + dz, magmaAmber, MAT_GLOW);
              continue;
            }
            const mat = isRim ? MAT_METAL : MAT_SOLID;
            const col = isRim
              ? (py === pyTop ? ironEdge : ironMid)
              : Math.abs(dz) <= 2
                ? t.colRidge
                : t.colMain;
            g.set(x, py, cz + dz, col, mat);
          }
        }
      }
    }
  }

  // 4. Beveled Armored Gorget Collar around Open Hollow Neck Cavity (y = 74..78)
  g.box(cx - 10, 74, cz - 8, cx + 10, 77, cz + 7, ironDark, MAT_METAL);
  g.box(cx - 10, 78, cz - 8, cx + 10, 78, cz + 7, ironEdge, MAT_METAL);
  g.clearBox(cx - 7, 73, cz - 5, cx + 7, 79, cz + 4);
  g.clearBox(cx - 4, 73, cz + 4, cx + 4, 79, cz + 9);

  // 5. Display-Only Understated Armourer's Rack (placed last when !isWorn; omitted 100% when isWorn!)
  if (!isWorn) {
    g.box(cx - 8, 0, cz - 2, cx + 8, 1, cz + 2, ironDark, MAT_METAL);
    g.box(cx - 2, 0, cz - 6, cx + 2, 1, cz + 6, ironDark, MAT_METAL);
    g.box(cx - 4, 2, cz - 3, cx + 4, 2, cz + 3, ironMid, MAT_METAL);
    g.box(cx - 1, 3, cz - 1, cx + 1, 68, cz + 1, strapHide, MAT_SOLID);
    g.box(cx - 11, 67, cz - 1, cx + 11, 68, cz + 1, strapHide, MAT_SOLID);
  }

  g.pruneFloatingVoxels({ policy: 'largest_component' });

  const standMeta = Object.freeze({
    ...MAGMACORE_DISPLAY_STAND_SPEC,
    includedInBuild: !isWorn,
  });

  const h = finish(id, g, ctx, {
    displayStand: standMeta,
    wornMode: isWorn,
    regionClearanceMeters: MAGMACORE_REGION_CLEARANCE_METERS,
    attachmentSockets: MAGMACORE_ATTACHMENT_SOCKETS,
    displaySockets: MAGMACORE_DISPLAY_SOCKETS,
  });

  if (isWorn) {
    const yLift = +(MAGMACORE_STAND_CLEAR_CELLS * vs).toFixed(4);
    for (const buf of h.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yLift;
      }
    }
    const shiftedBounds = {
      min: {
        x: h.bounds.min.x,
        y: +(h.bounds.min.y + yLift).toFixed(4),
        z: h.bounds.min.z,
      },
      max: {
        x: h.bounds.max.x,
        y: +(h.bounds.max.y + yLift).toFixed(4),
        z: h.bounds.max.z,
      },
    };
    h.bounds = shiftedBounds;
    h.object3D.bounds = shiftedBounds;
  }

  return h;
}

/**
 * 32. c6_mhg_arm_ironscale_sabatons（铁鳞战靴）
 * 铆钉锻铁铁砧踏台（连接左右成对重型战靴保持单连通且总高超六十八格）、
 * 靴尖三趾破岩穿山兽爪铁包头、顺脚背与胫骨层叠铆合的乌钢穿山鳞片及黄铜方扣厚皮绑带。
 */
function buildIronscaleSabatons(id, ctx = {}) {
  const g = grid(66, 74, 52, 0.0072);
  const primaryHex = resolveDyeHex(ctx?.primaryDyeHex, 0x4f5661);
  const secondaryHex = resolveDyeHex(ctx?.secondaryDyeHex, 0xc9963e);

  const pangolinIron = paint('scale', primaryHex);
  const darkIronScale = paint('scale', shadeColorHex(primaryHex, 0.56));
  const brightSteel = paint('metal', 0x9aa6b8);
  const brassBuckle = paint('metal', secondaryHex);
  const digClaw = paint('plaster', 0xd6cfc0);
  const greasedHide = paint('fur', 0x473123);
  const anvilBase = paint('metal', 0x2b3038);

  // 1. 铆钉锻铁铁砧陈列踏台（零至六格，稳固焊接左右成对铁鳞重战靴）
  stampBevelPlinth(g, 6, 0, 7, 60, 4, 46, 3, anvilBase, MAT_METAL);
  stampBevelPlinth(g, 10, 4, 10, 56, 6, 43, 2, darkIronScale, MAT_METAL);
  for (const [rx, rz] of [
    [12, 12],
    [54, 12],
    [12, 41],
    [54, 41],
  ]) {
    setV(g, rx, 6, rz, brassBuckle, MAT_METAL);
  }

  // 2. 左右成对穿山铁鳞重装战靴（六至七十格）
  for (const side of [-1, 1]) {
    const bx = 33 + side * 13;
    const bzHeel = side < 0 ? 18 : 16;

    // (A) 厚重防刺钢底与脚掌五叠关节穿山乌钢鳞甲（六至二十二格）
    g.box(bx - 6, 6, bzHeel - 5, bx + 6, 11, bzHeel + 4, anvilBase, MAT_METAL);
    for (let step = 0; step <= 18; step += 1) {
      const u = step / 18;
      const sz = bzHeel + 3 + step;
      const hw = Math.round(6.2 - Math.pow(Math.max(0, u - 0.55) / 0.45, 1.5) * 2.8);
      const archH = Math.round(11 * (1 - u * 0.48));
      const isLameRidge = step % 4 === 0;
      const col = isLameRidge ? brightSteel : ((Math.floor(step / 4)) & 1) ? pangolinIron : darkIronScale;
      g.box(bx - hw, 6, sz, bx + hw, 6 + archH, sz, col, MAT_METAL);
    }

    // (B) 靴尖三趾破岩掘地兽爪铁包头（Z=bzHeel+21..bzHeel+27）
    for (const clawOff of [-3, 0, 3]) {
      strand(
        g,
        [
          [bx + clawOff, 10, bzHeel + 20],
          [bx + clawOff, 8, bzHeel + 24],
          [bx + clawOff, 6, bzHeel + 26],
        ],
        digClaw,
        1.3
      );
    }

    // (C) 油鞣牛皮小腿靴筒与前侧层叠菱形穿山铁鳞胫甲、后侧双道黄铜方扣锁带（十一至七十格）
    for (let y = 11; y <= 67; y += 1) {
      const t = (y - 11) / 56;
      const calfR = 5.8 + Math.sin(t * Math.PI * 0.85) * 1.3 + t * 0.9;
      g.ellipsoid(bx, y, bzHeel, calfR, 0.9, calfR * 1.06, greasedHide);

      // 正前方与外侧覆满叠瓦穿山乌钢鳞甲片
      const scaleRow = Math.floor((y - 11) / 8);
      const isScaleLip = (y - 11) % 8 === 0;
      for (let deg = 15; deg <= 165; deg += 10) {
        const rad = (deg * Math.PI) / 180;
        const px = Math.round(bx + Math.cos(rad) * (calfR + 0.9));
        const pz = Math.round(bzHeel + Math.sin(rad) * (calfR * 1.06 + 0.9));
        const col = isScaleLip ? brightSteel : (scaleRow & 1) ? pangolinIron : darkIronScale;
        setV(g, px, y, pz, col, MAT_METAL);
      }

      // 靴筒上部内掏靴口凹腔，增加真实穿戴立体层次
      if (y >= 62) {
        g.clearBox(bx - 3, y, bzHeel - 3, bx + 3, y, bzHeel + 3);
      }
    }

    // 踝部与小腿双道防脱皮带及外侧黄铜方扣、靴顶尖角护膝沿（高至七十格）
    for (const strapY of [22, 46]) {
      g.ellipsoid(bx, strapY, bzHeel, 7.0, 1.6, 7.4, greasedHide);
      g.box(bx + side * 6, strapY - 2, bzHeel - 2, bx + side * 8, strapY + 2, bzHeel + 2, brassBuckle, MAT_METAL);
    }
    g.box(bx - 4, 67, bzHeel + 5, bx + 4, 70, bzHeel + 8, brightSteel, MAT_METAL);
  }

  return finalizeGearHandle(id, g, ctx);
}

/* ============================================================================
 * PART 2 十六项魔物锻造武具与防具规格注册表及无损升级器
 * ========================================================================== */

export const PART2_MONSTER_FORGED_V3_SPECS = Object.freeze({
  c6_mhg_wep_lantern_shark_staff: {
    vs: 0.008,
    build: buildLanternSharkStaff,
    span: [31, 189, 15],
  },
  c6_mhg_wep_snow_ape_bone_hammer: {
    vs: 0.008,
    build: buildSnowApeBoneHammer,
    span: [57, 153, 23],
  },
  c6_mhg_shd_ironscale_pangolin_greatshield: {
    vs: 0.008,
    build: buildIronscalePangolinGreatshield,
    span: [63, 142, 14],
  },
  c6_mhg_wep_gloomglow_medusa_staff: {
    vs: 0.008,
    build: buildGloomglowMedusaStaff,
    span: [35, 192, 35],
  },
  c6_mhg_wep_redhorn_aurochs_greatsword: {
    vs: 0.008,
    build: buildRedhornAurochsGreatsword,
    span: [55, 204, 11],
  },
  c6_mhg_wep_greywing_stonebeast_greatsword: {
    vs: 0.008,
    build: buildGreywingStonebeastGreatsword,
    span: [43, 204, 9],
  },
  c6_mhg_wep_sandstone_boa_bow: {
    vs: 0.0075,
    build: buildSandstoneBoaBow,
    span: [39, 185, 9],
  },
  c6_mhg_wep_jadescale_waterbeast_katana: {
    vs: 0.0075,
    build: buildJadescaleWaterbeastKatana,
    span: [17, 186, 9],
  },
  c6_mhg_arm_redscale_cuirass: {
    vs: 0.0085,
    build: buildRedscaleCuirass,
    span: [67, 103, 30],
  },
  c6_mhg_arm_frosthorn_helm: {
    vs: 0.0068,
    build: buildFrosthornHelm,
    span: [63, 87, 32],
  },
  c6_mhg_arm_cragback_pauldrons: {
    vs: 0.008,
    build: buildCragbackPauldrons,
    span: [74, 85, 27],
  },
  c6_mhg_arm_thundermane_cape: {
    vs: 0.0085,
    build: buildThundermaneCape,
    span: [57, 122, 27],
  },
  c6_mhg_arm_prism_greaves: {
    vs: 0.008,
    build: buildPrismGreaves,
    span: [51, 101, 25],
  },
  c6_mhg_arm_strigibear_plume_cloak: {
    vs: 0.0085,
    build: buildStrigibearPlumeCloak,
    span: [61, 118, 25],
  },
  c6_mhg_arm_magmacore_heavy_plate: {
    vs: MAGMACORE_VS,
    build: buildMagmacoreHeavyPlate,
    span: [59, 82, 30],
  },
  c6_mhg_arm_ironscale_sabatons: {
    vs: 0.0072,
    build: buildIronscaleSabatons,
    span: [55, 71, 40],
  },
});

export function upgradeMonsterForgedPart2Entry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  // 官方金标绝对零改动保护：霜角大剑绝不在此处拦截或重包装
  if (entry.id === GOLDEN_EXEMPLAR_FROSTHORN_ID) return entry;
  const cfg = PART2_MONSTER_FORGED_V3_SPECS[entry.id];
  if (!cfg) return entry;
  if (entry.id === 'c6_mhg_arm_magmacore_heavy_plate') {
    const upgradedGarmentMeta = Object.freeze({
      ...entry.garmentMeta,
      clearanceByRegion: MAGMACORE_BODY_REGION_CLEARANCE,
      regionClearanceMeters: MAGMACORE_REGION_CLEARANCE_METERS,
      displayStand: MAGMACORE_DISPLAY_STAND_SPEC,
      attachmentSockets: MAGMACORE_ATTACHMENT_SOCKETS,
      displaySockets: MAGMACORE_DISPLAY_SOCKETS,
      tryOnProfile: Object.freeze({
        avatarHeightMeters: 1.75,
        shoulderSpanMeters: 0.59,
        chestWidthMeters: 0.37,
        waistWidthMeters: 0.25,
        hipWidthMeters: 0.39,
        displayBoundsMinY: 0,
        wornBoundsMinY: +(MAGMACORE_STAND_CLEAR_CELLS * MAGMACORE_VS).toFixed(4),
      }),
    });
    return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
      garmentMeta: upgradedGarmentMeta,
      displayStand: MAGMACORE_DISPLAY_STAND_SPEC,
      attachmentSockets: MAGMACORE_ATTACHMENT_SOCKETS,
      displaySockets: MAGMACORE_DISPLAY_SOCKETS,
    });
  }
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
