/**
 * @file src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js
 * 十七族平民常服上卷下篇（后十八件精灵、半身人、矮人、侏儒与半兽人民间日常及工坊服饰 V3 精雕实现）
 * 严格遵循单连通接地木制衣帽架、连续褶裥织物垂摆与双通道实时动态染色规范：
 *   一、精灵与半身人田园茶室服饰（茶室侍者褶裙、秋收麦穗绣衫、暖炉绒线披肩）
 *   二、矮人炉堡工坊与山国常服（矮人厚革锻裙、矿工铜扣肩衣、酿酒橡木桶裙、石匠防尘帆服、山国羊毛寒氅）
 *   三、侏儒齿轮钟表与飞行工装（侏儒齿轮工衣、钟表匠皮裙装、炼金防溅短袍、风镜软皮飞帽）
 *   四、半兽人边塞伐木与驮队常服（半兽毛皮坎肩、边塞狼皮猎氅、伐木厚格绒衫、驮队力夫腰封、雪原厚绑腿裤、铁荆巡山风帽）
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './civilianVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLASS = 'emissive_glass';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function finalizeGarmentPart2(id, g, ctx) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx);
  h.object3D.prunedFloatingVoxelCount = pr.pruned;
  return h;
}

function turnPost(g, cx, cz, profile, colorFn, mat = MAT_MATTE) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = (y - y0) / Math.max(1, y1 - y0);
      const r = Math.max(0.7, r0 + (r1 - r0) * t);
      g.ellipsoid(cx, y, cz, r, 0.65, r, colorFn, mat);
    }
  }
}

/**
 * 雕刻稳固落地（y = 0）的三足或四足车制硬木裁缝与帽匠展架
 */
function stampTripodStand(g, cx, cz, {
  topY = 104,
  legSpread = 13,
  woodHex = 0x543824,
  metalHex = 0xc59643,
  fourFoot = false,
} = {}) {
  const wood = paint('timber', woodHex);
  const metal = paint('metal', metalHex);

  turnPost(
    g,
    cx,
    cz,
    [
      [0, 4.2],
      [4, 3.6],
      [12, 2.8],
      [Math.round(topY * 0.48), 2.4],
      [topY - 5, 2.1],
    ],
    wood,
    MAT_MATTE
  );

  const count = fourFoot ? 4 : 3;
  for (let k = 0; k < count; k += 1) {
    const ang = (k * Math.PI * 2) / count + (fourFoot ? Math.PI / 4 : Math.PI / 6);
    const mx = Math.round(cx + Math.cos(ang) * (legSpread * 0.56));
    const mz = Math.round(cz + Math.sin(ang) * (legSpread * 0.56));
    const fx = clampInt(cx + Math.cos(ang) * legSpread, 4, g.dimX - 5);
    const fz = clampInt(cz + Math.sin(ang) * legSpread, 4, g.dimZ - 5);
    g.box(fx - 2, 0, fz - 2, fx + 2, 2, fz + 2, metal, MAT_METAL);
    strand(
      g,
      [
        [cx, 12, cz],
        [mx, 5, mz],
        [fx, 1, fz],
      ],
      wood,
      1.9,
      MAT_MATTE
    );
  }

  const collarY = Math.round(topY * 0.45);
  turnPost(g, cx, cz, [[collarY - 1, 3.0], [collarY + 2, 3.0]], metal, MAT_METAL);
  turnPost(
    g,
    cx,
    cz,
    [
      [topY - 6, 2.3],
      [topY - 3, 3.5],
      [topY, 1.3],
    ],
    metal,
    MAT_METAL
  );
  return { wood, metal };
}

/**
 * 雕刻收腰合体的成衣人台躯干壳层（内含与立柱相连的亚麻衬芯，必须在 drape 之前调用）
 */
function stampTailoredTorso(g, cx, cz, {
  yHip = 52,
  yWaist = 66,
  yChest = 82,
  yShoulder = 94,
  rxHip = 13.5,
  rzHip = 8.5,
  rxWaist = 11.4,
  rzWaist = 7.5,
  rxChest = 14.2,
  rzChest = 9.0,
  rxShoulder = 15.8,
  rzShoulder = 8.2,
  wall = 2.5,
  colorFn,
  linenFormColor = paint('plaster', 0xd6ccb8),
} = {}) {
  for (let y = yHip + 2; y <= yShoulder - 2; y += 1) {
    let rx;
    let rz;
    if (y <= yWaist) {
      const t = (y - yHip) / Math.max(1, yWaist - yHip);
      rx = rxHip + (rxWaist - rxHip) * t;
      rz = rzHip + (rzWaist - rzHip) * t;
    } else if (y <= yChest) {
      const t = (y - yWaist) / Math.max(1, yChest - yWaist);
      rx = rxWaist + (rxChest - rxWaist) * t;
      rz = rzWaist + (rzChest - rzWaist) * t;
    } else {
      const t = (y - yChest) / Math.max(1, yShoulder - yChest);
      rx = rxChest + (rxShoulder - rxChest) * t * 0.55;
      rz = rzChest + (rzShoulder - rzChest) * t;
    }
    g.ellipsoid(cx, y, cz, Math.max(3, rx - 1.8), 0.8, Math.max(2.5, rz - 1.8), linenFormColor, MAT_MATTE);
  }

  for (let y = yHip; y <= yShoulder; y += 1) {
    let rx;
    let rz;
    if (y <= yWaist) {
      const t = (y - yHip) / Math.max(1, yWaist - yHip);
      rx = rxHip + (rxWaist - rxHip) * t;
      rz = rzHip + (rzWaist - rzHip) * t;
    } else if (y <= yChest) {
      const t = (y - yWaist) / Math.max(1, yChest - yWaist);
      rx = rxWaist + (rxChest - rxWaist) * t;
      rz = rzWaist + (rzChest - rzWaist) * t;
    } else {
      const t = (y - yChest) / Math.max(1, yShoulder - yChest);
      rx = rxChest + (rxShoulder - rxChest) * t;
      rz = rzChest + (rzShoulder - rzChest) * t;
    }
    const ixMax = Math.ceil(rx + 1);
    const izMax = Math.ceil(rz + 1);
    for (let dz = -izMax; dz <= izMax; dz += 1) {
      for (let dx = -ixMax; dx <= ixMax; dx += 1) {
        const dOuter = Math.hypot(dx / rx, dz / rz);
        const dInner = Math.hypot(dx / Math.max(1, rx - wall), dz / Math.max(1, rz - wall));
        if (dOuter <= 1.0 && dInner >= 1.0) {
          const x = cx + dx;
          const z = cz + dz;
          g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z, dx, dz) : colorFn, MAT_MATTE);
        }
      }
    }
  }
}

/**
 * 雕刻自然垂落或微膨灯笼袖的双侧衣袖
 */
function stampSleeves(g, cx, cz, {
  yShoulder = 92,
  shoulderX = 15,
  len = 22,
  outSpread = 6,
  fwdTilt = 1,
  rTop = 4.6,
  rCuff = 3.8,
  puffAmp = 0,
  cuffRows = 4,
  sleeveColorFn,
  cuffColorFn,
} = {}) {
  for (const sx of [-1, 1]) {
    for (let s = 0; s <= len; s += 1) {
      const t = s / Math.max(1, len);
      const ax = Math.round(cx + sx * (shoulderX + outSpread * Math.pow(t, 0.88)));
      const ay = Math.round(yShoulder - s);
      const az = Math.round(cz + fwdTilt * Math.sin(t * Math.PI));
      const puff = puffAmp * Math.sin(t * Math.PI);
      const rad = rTop + (rCuff - rTop) * t + puff + (s >= len - cuffRows ? 0.5 : 0);
      const isCuff = cuffColorFn && s >= len - cuffRows;
      const colFn = isCuff ? cuffColorFn : sleeveColorFn;
      g.ellipsoid(
        ax,
        ay,
        az,
        rad,
        1.1,
        rad * 0.9,
        (x, y, z) => (typeof colFn === 'function' ? colFn(x, y, z, s, sx) : colFn),
        MAT_MATTE
      );
    }
  }
}

function weldLatestDrape(g, offset, colorFn, mat = MAT_MATTE) {
  const sheet = g.drapes?.[g.drapes.length - 1];
  if (!sheet) return;
  const isFn = typeof colorFn === 'function';
  const [ox, oy, oz] = offset;
  for (let i = 0; i < sheet.length; i += 1) {
    const idx = sheet[i];
    const x = idx % g.dimX;
    const y = Math.floor(idx / g._strideY);
    const z = Math.floor(idx / g.dimX) % g.dimZ;
    const nx = clampInt(x + ox, 2, g.dimX - 3);
    const ny = clampInt(y + oy, 2, g.dimY - 3);
    const nz = clampInt(z + oz, 2, g.dimZ - 3);
    if (!g.get(nx, ny, nz)) {
      g.set(nx, ny, nz, isFn ? colorFn(nx, ny, nz) : colorFn, mat);
    }
  }
}

/**
 * 连续平面褶裥布片（围裙前片、飘带、护耳垂片等，自带背面加固防 DRAPE_GAP）
 */
function stampDrapePanel(g, {
  cx,
  yTop,
  yBottom,
  uSteps = 30,
  vSteps = 38,
  topHalfW = 12,
  hemHalfW = 18,
  zTop,
  zFlare = 4.0,
  folds = 5,
  foldAmpTop = 0.5,
  foldAmpHem = 1.8,
  uMin = -1.0,
  uMax = 1.0,
  curveZ = 0,
  hemWave = 0,
  weldOffset = [0, 0, -1],
  colorFn,
} = {}) {
  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const tu = iu / Math.max(1, uSteps);
      const u = uMin + (uMax - uMin) * tu;
      const v = iv / Math.max(1, vSteps);
      const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(v, 0.88);
      const pleat = Math.sin(u * Math.PI * folds);
      const amp = foldAmpTop + (foldAmpHem - foldAmpTop) * v;
      const archZ = curveZ * (1 - u * u);
      const drop = hemWave ? Math.round(Math.cos(u * Math.PI * folds) * hemWave * v) : 0;

      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const py = clampInt(yTop - (yTop - yBottom) * v + drop, 3, g.dimY - 4);
      const pz = clampInt(zTop + archZ + zFlare * Math.pow(v, 1.12) + pleat * amp, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      const uApprox = (x - cx) / Math.max(5, hemHalfW * 0.85);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uApprox * Math.PI * folds)) * 4) / 4;
      const baseHex = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      return shadeColorHex(baseHex, 0.78 + 0.24 * crest);
    },
    MAT_MATTE
  );
  if (weldOffset) {
    weldLatestDrape(g, weldOffset, (x, y, z) => {
      const baseHex = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      return shadeColorHex(baseHex, 0.82);
    });
  }
}

/**
 * 连续环绕百褶裙摆、大氅或披肩织物（360 度或弧段包覆，零断洞）
 */
function stampCircularPleatedSkirt(g, {
  cx,
  cz,
  yTop,
  yBottom,
  angSteps = 54,
  vSteps = 40,
  rxTop = 12.2,
  rzTop = 8.0,
  rxHem = 20.5,
  rzHem = 14.0,
  folds = 10,
  pleatAmp = 1.5,
  angStartDeg = 0,
  angEndDeg = 360,
  hemScallop = 0,
  colorFn,
} = {}) {
  drape(
    g,
    angSteps,
    vSteps,
    (ia, iv) => {
      const ta = ia / Math.max(1, angSteps);
      const deg = angStartDeg + (angEndDeg - angStartDeg) * ta;
      const rad = (deg * Math.PI) / 180;
      const v = iv / Math.max(1, vSteps);
      const pleat = Math.sin(rad * folds) * pleatAmp * (0.25 + 0.75 * v);
      const rx = rxTop + (rxHem - rxTop) * Math.pow(v, 0.9) + pleat;
      const rz = rzTop + (rzHem - rzTop) * Math.pow(v, 0.9) + pleat * 0.82;
      const scallopY = hemScallop
        ? Math.round(Math.abs(Math.cos((rad * folds) / 2)) * hemScallop * v)
        : 0;
      const px = clampInt(cx + Math.cos(rad) * rx, 3, g.dimX - 4);
      const py = clampInt(yTop - (yTop - yBottom) * v + scallopY, 3, g.dimY - 4);
      const pz = clampInt(cz + Math.sin(rad) * rz, 3, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      const ang = Math.atan2(z - cz, x - cx);
      const crest = Math.round((0.5 + 0.5 * Math.sin(ang * folds)) * 4) / 4;
      const baseHex = typeof colorFn === 'function' ? colorFn(x, y, z, ang) : colorFn;
      return shadeColorHex(baseHex, 0.78 + 0.24 * crest);
    },
    MAT_MATTE
  );
  g.ellipsoid(cx, yTop, cz, rxTop + 0.8, 1.4, rzTop + 0.8, (x, y, z) => {
    const baseHex = typeof colorFn === 'function' ? colorFn(x, y, z, 0) : colorFn;
    return shadeColorHex(baseHex, 0.82);
  }, MAT_MATTE);
}

// ============================================================================
// 一、精灵与半身人田园茶室服饰（3 件）
// ============================================================================

// 19. 茶室侍者褶裙 (c11_wda_elf_teahouse_pleat_skirt)
function buildElfTeahousePleatSkirt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x739c8c, 0x3f4d45);
  const g = grid(58, 102, 42, 0.0068);
  const cx = 29;
  const cz = 21;

  const celadon = paint('silk', priHex);
  const celadonPale = paint('plaster', shadeColorHex(priHex, 1.16));
  const teaCloth = paint('silk', secHex);
  const jadeKnot = paint('glaze', 0x4ca982);
  const veinsilver = paint('metal', 0xd6e0ec);

  stampTripodStand(g, cx, cz, { topY: 96, legSpread: 13, woodHex: 0x5c422c, metalHex: 0xd6e0ec });

  // 高腰修身茶侍腰封基座（y = 68..84）
  stampTailoredTorso(g, cx, cz, {
    yHip: 68,
    yWaist: 77,
    yChest: 82,
    yShoulder: 85,
    rxHip: 12.2,
    rzHip: 8.0,
    rxWaist: 10.4,
    rzWaist: 6.8,
    rxChest: 10.8,
    rzChest: 7.0,
    rxShoulder: 10.6,
    rzShoulder: 6.8,
    colorFn: (x, y, z) => (y >= 74 && y <= 79 ? teaCloth(x, y, z) : celadonPale(x, y, z)),
  });

  // 双色细麻十四道定型百褶茶侍长裙（y = 20..73）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 73,
    yBottom: 20,
    angSteps: 60,
    vSteps: 48,
    rxTop: 11.4,
    rzTop: 7.5,
    rxHem: 20.5,
    rzHem: 14.2,
    folds: 14,
    pleatAmp: 1.5,
    colorFn: (x, y, z, ang) => {
      if (y <= 23) return teaCloth(x, y, z);
      if (y === 25) return celadonPale(x, y, z);
      const flute = Math.sin(ang * 14) > 0.25;
      return flute ? celadonPale(x, y, z) : celadon(x, y, z);
    },
  });

  // 腰前深色防烫折角侍茶小方巾（drape，y = 40..73）
  stampDrapePanel(g, {
    cx,
    yTop: 73,
    yBottom: 40,
    uSteps: 22,
    vSteps: 30,
    topHalfW: 8.5,
    hemHalfW: 11.0,
    zTop: cz + 8,
    zFlare: 4.4,
    curveZ: 1.2,
    folds: 3,
    foldAmpTop: 0.3,
    foldAmpHem: 1.0,
    colorFn: (x, y, z) => (y <= 43 ? celadonPale(x, y, z) : teaCloth(x, y, z)),
  });

  // 左腰翠叶蝴蝶侧结、银叶别针与双股垂坠丝绦
  g.box(cx - 11, 72, cz + 1, cx - 6, 75, cz + 6, jadeKnot, MAT_MATTE);
  g.set(cx - 9, 74, cz + 6, veinsilver(cx, 74, cz), MAT_METAL);
  for (const dx of [-2, 2]) {
    stampDrapePanel(g, {
      cx: cx - 9 + dx,
      yTop: 73,
      yBottom: 30,
      uSteps: 6,
      vSteps: 36,
      topHalfW: 1.4,
      hemHalfW: 2.2,
      zTop: cz + 4,
      zFlare: 3.0,
      folds: 1,
      foldAmpTop: 0.2,
      foldAmpHem: 0.8,
      weldOffset: [0, 0, -1],
      colorFn: (x, y, z) => (y <= 33 ? jadeKnot(x, y, z) : teaCloth(x, y, z)),
    });
  }

  return finalizeGarmentPart2(id, g, ctx);
}

// 20. 秋收麦穗绣衫 (c11_wda_hlf_harvest_wheat_blouse)
function buildHlfHarvestWheatBlouse(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xe8e0cf, 0xc97f2e);
  const g = grid(62, 108, 38, 0.0066);
  const cx = 31;
  const cz = 19;

  const creamCotton = paint('plaster', priHex);
  const creamShade = paint('silk', shadeColorHex(priHex, 0.88));
  const amberStitch = paint('silk', secHex);
  const wheatGold = paint('glaze', shadeColorHex(secHex, 1.18));
  const brass = paint('metal', 0xd6a648);

  stampTripodStand(g, cx, cz, { topY: 104, legSpread: 13, woodHex: 0x6b4428, metalHex: 0xd6a648 });

  // 暖白棉麻田园女衫衣身与胸前饱满金麦穗彩绣（y = 56..92）
  stampTailoredTorso(g, cx, cz, {
    yHip: 56,
    yWaist: 66,
    yChest: 81,
    yShoulder: 92,
    rxHip: 13.0,
    rzHip: 8.4,
    rxWaist: 10.8,
    rzWaist: 7.2,
    rxChest: 13.8,
    rzChest: 8.8,
    rxShoulder: 14.8,
    rzShoulder: 8.0,
    colorFn: (x, y, z, dx, dz) => {
      if (y >= 88 && Math.abs(dx) <= 7 && dz >= 4) return amberStitch(x, y, z);
      if (dz >= 6 && y >= 70 && y <= 86 && Math.abs(dx) <= 6) {
        const sheaf = (Math.abs(dx) === 2 || Math.abs(dx) === 5) && ((y + Math.abs(dx)) % 3 !== 0);
        if (sheaf) return wheatGold(x, y, z);
      }
      if (y >= 64 && y <= 67) return amberStitch(x, y, z);
      return (x + y) % 8 === 0 ? creamShade(x, y, z) : creamCotton(x, y, z);
    },
  });

  // 蓬松鼓起的半身人灯笼泡泡袖（puffAmp = 2.0）配麦穗刺绣束腕袖口
  stampSleeves(g, cx, cz, {
    yShoulder: 90,
    shoulderX: 14,
    len: 21,
    outSpread: 7,
    fwdTilt: 1,
    rTop: 4.5,
    rCuff: 3.4,
    puffAmp: 2.1,
    cuffRows: 4,
    sleeveColorFn: (x, y, z, s) => (s % 6 === 0 ? creamShade(x, y, z) : creamCotton(x, y, z)),
    cuffColorFn: amberStitch,
  });

  // 抽绳收腰荷叶褶裙摆（drape，y = 38..58）与腰前垂穗系绳
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 58,
    yBottom: 38,
    angSteps: 52,
    vSteps: 22,
    rxTop: 11.2,
    rzTop: 7.4,
    rxHem: 17.5,
    rzHem: 11.6,
    folds: 12,
    pleatAmp: 1.4,
    hemScallop: 2,
    colorFn: (x, y, z) => (y <= 41 ? amberStitch(x, y, z) : creamCotton(x, y, z)),
  });

  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 2, 65, cz + 8], [cx + s * 5, 50, cz + 11]], amberStitch, 1.0, MAT_MATTE);
    g.ellipsoid(cx + s * 5, 49, cz + 11, 1.6, 2.0, 1.6, wheatGold, MAT_MATTE);
  }
  g.ellipsoid(cx, 88, cz + 8, 1.5, 1.5, 1.2, brass, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// 21. 暖炉绒线披肩 (c11_wda_hlf_hearth_knit_shawl)
function buildHlfHearthKnitShawl(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x9e563c, 0xe6dbc4);
  const g = grid(62, 102, 42, 0.0064);
  const cx = 31;
  const cz = 21;

  const cinnamonYarn = paint('fur', priHex);
  const cableRib = paint('silk', shadeColorHex(priHex, 0.78));
  const crochetEdge = paint('plaster', secHex);
  const walnutBtn = paint('timber', 0x472b1a);
  const brass = paint('metal', 0xcf9f44);

  stampTripodStand(g, cx, cz, { topY: 98, legSpread: 13, woodHex: 0x5c3b23, metalHex: 0xcf9f44 });

  // 炉边温暖绒线内托肩座（y = 68..88）
  stampTailoredTorso(g, cx, cz, {
    yHip: 68,
    yWaist: 75,
    yChest: 82,
    yShoulder: 88,
    rxHip: 10.8,
    rzHip: 7.0,
    rxWaist: 11.4,
    rzWaist: 7.4,
    rxChest: 13.4,
    rzChest: 8.2,
    rxShoulder: 15.2,
    rzShoulder: 8.2,
    colorFn: cableRib,
  });

  // 粗棒针绞花麻花纹羊毛环形大披肩配奶油钩针波浪花边（drape，y = 32..87）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 87,
    yBottom: 32,
    angSteps: 56,
    vSteps: 46,
    rxTop: 14.2,
    rzTop: 8.2,
    rxHem: 23.0,
    rzHem: 14.8,
    folds: 11,
    pleatAmp: 1.5,
    hemScallop: 3,
    colorFn: (x, y, z, ang) => {
      if (y <= 36) return crochetEdge(x, y, z);
      const deg = ((ang * 180) / Math.PI + 360) % 360;
      const frontTrim = Math.abs(deg - 90) <= 7;
      if (frontTrim) return crochetEdge(x, y, z);
      const cable = ((Math.round(deg / 8) + (y >> 1)) % 3) === 0;
      return cable ? cableRib(x, y, z) : cinnamonYarn(x, y, z);
    },
  });

  // 翻折奶油绒线暖领圈（y = 87..93）与胸前大号车制胡桃木圆扣及绳绊
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 7.6);
    const pz = Math.round(cz + Math.sin(rad) * 6.2);
    g.ellipsoid(px, 89, pz, 2.1, 2.4, 2.1, crochetEdge, MAT_MATTE);
  }
  g.ellipsoid(cx, 83, cz + 10, 2.8, 2.8, 1.6, walnutBtn, MAT_MATTE);
  g.set(cx - 1, 83, cz + 11, brass(cx, 83, cz), MAT_METAL);
  g.set(cx + 1, 83, cz + 11, brass(cx, 83, cz), MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// ============================================================================
// 二、矮人炉堡工坊与山国常服（5 件）
// ============================================================================

// 22. 矮人厚革锻裙 (c11_wda_dwf_thick_forge_apron)
function buildDwfThickForgeApron(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x6b442b, 0x3d2e26);
  const g = grid(60, 100, 44, 0.0070);
  const cx = 30;
  const cz = 22;

  const oxhide = paint('timber', priHex);
  const oxhideDark = paint('timber', shadeColorHex(priHex, 0.76));
  const scorchBib = paint('silk', secHex);
  const brass = paint('metal', 0xd6a446);
  const forgedIron = paint('metal', 0x454c56);

  stampTripodStand(g, cx, cz, { topY: 95, legSpread: 13, woodHex: 0x4a301e, metalHex: 0x454c56, fourFoot: true });

  // 敦实矮人铁匠重革护腰座（y = 66..84）
  stampTailoredTorso(g, cx, cz, {
    yHip: 66,
    yWaist: 75,
    yChest: 81,
    yShoulder: 84,
    rxHip: 14.0,
    rzHip: 9.0,
    rxWaist: 12.6,
    rzWaist: 8.2,
    rxChest: 13.0,
    rzChest: 8.4,
    rxShoulder: 12.8,
    rzShoulder: 8.2,
    colorFn: (x, y, z) => (y >= 72 && y <= 78 ? scorchBib(x, y, z) : oxhide(x, y, z)),
  });

  // 熟牛皮压褶防火星护腿重锻裙（drape，y = 20..71）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 71,
    yBottom: 20,
    angSteps: 54,
    vSteps: 44,
    rxTop: 13.2,
    rzTop: 8.6,
    rxHem: 19.6,
    rzHem: 13.6,
    folds: 8,
    pleatAmp: 1.2,
    colorFn: (x, y, z) => (y <= 23 ? scorchBib(x, y, z) : oxhide(x, y, z)),
  });

  // 前侧加厚双层防飞溅焦黑牛皮挡火板配四角黄铜铆钉与工具分格插袋（drape，y = 18..73）
  stampDrapePanel(g, {
    cx,
    yTop: 73,
    yBottom: 18,
    uSteps: 26,
    vSteps: 46,
    topHalfW: 10.5,
    hemHalfW: 13.5,
    zTop: cz + 9,
    zFlare: 4.5,
    curveZ: 1.5,
    folds: 2,
    foldAmpTop: 0.2,
    foldAmpHem: 0.6,
    colorFn: (x, y, z) => (Math.abs(x - cx) >= 11 || y <= 20 ? oxhideDark(x, y, z) : scorchBib(x, y, z)),
  });
  for (const ry of [24, 42, 58, 70]) {
    const rv = (73 - ry) / 55;
    const rz = cz + 9 + Math.round(4.5 * Math.pow(rv, 1.12));
    for (const sx of [-1, 1]) {
      g.box(cx + sx * 9, ry, rz - 1, cx + sx * 9, ry, rz, brass, MAT_METAL);
    }
  }
  // 锻砧徽章大铜带扣 + 右胯皮环悬挂的铁匠长火钳与方头锻锤
  g.box(cx - 4, 72, cz + 9, cx + 4, 78, cz + 11, brass, MAT_METAL);
  g.box(cx + 13, 66, cz - 2, cx + 17, 73, cz + 4, oxhideDark, MAT_MATTE);
  strand(g, [[cx + 16, 68, cz + 1], [cx + 18, 40, cz + 2]], forgedIron, 1.3, MAT_METAL);
  g.box(cx + 15, 38, cz - 2, cx + 21, 43, cz + 6, forgedIron, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// 23. 矿工铜扣肩衣 (c11_wda_dwf_miner_buckle_jacket)
function buildDwfMinerBuckleJacket(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4b535c, 0x9c6e38);
  const g = grid(64, 106, 40, 0.0072);
  const cx = 32;
  const cz = 20;

  const tunnelCanvas = paint('plaster', priHex);
  const canvasDark = paint('silk', shadeColorHex(priHex, 0.78));
  const feltYoke = paint('fur', secHex);
  const copper = paint('metal', 0xc87642);
  const darkIron = paint('metal', 0x3b424c);
  const hempRope = paint('thatch', 0xc2a36b);

  stampTripodStand(g, cx, cz, { topY: 102, legSpread: 13, woodHex: 0x4d3422, metalHex: 0xc87642, fourFoot: true });

  // 宽厚矮人矿道夹克衣身与双肩防落石菱格厚毡护垫（y = 52..90）
  stampTailoredTorso(g, cx, cz, {
    yHip: 52,
    yWaist: 64,
    yChest: 78,
    yShoulder: 90,
    rxHip: 14.6,
    rzHip: 9.0,
    rxWaist: 13.4,
    rzWaist: 8.4,
    rxChest: 15.4,
    rzChest: 9.4,
    rxShoulder: 17.2,
    rzShoulder: 8.8,
    colorFn: (x, y, z, dx) => {
      if (y >= 80 || (y >= 74 && Math.abs(dx) >= 10)) return feltYoke(x, y, z);
      return (x + y) % 6 === 0 ? canvasDark(x, y, z) : tunnelCanvas(x, y, z);
    },
  });

  // 耐磨加厚护肘短粗矿工袖
  stampSleeves(g, cx, cz, {
    yShoulder: 88,
    shoulderX: 16,
    len: 22,
    outSpread: 6,
    fwdTilt: 1,
    rTop: 5.0,
    rCuff: 4.3,
    cuffRows: 5,
    sleeveColorFn: (x, y, z, s) => (s <= 6 ? feltYoke(x, y, z) : tunnelCanvas(x, y, z)),
    cuffColorFn: feltYoke,
  });

  // 夹克下摆耐磨工具围摆（drape，y = 34..54）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 54,
    yBottom: 34,
    angSteps: 50,
    vSteps: 22,
    rxTop: 14.2,
    rzTop: 8.8,
    rxHem: 17.8,
    rzHem: 11.4,
    folds: 8,
    pleatAmp: 1.0,
    angStartDeg: 105,
    angEndDeg: 435,
    colorFn: (x, y, z) => (y <= 36 ? feltYoke(x, y, z) : tunnelCanvas(x, y, z)),
  });

  // 胸前横扣三排红铜铆接搭扣 + 左胸铁笼琥珀安全矿灯 + 右腰盘绕下井麻绳圈
  for (const by of [60, 70, 80]) {
    g.box(cx - 6, by, cz + 9, cx + 6, by + 2, cz + 10, feltYoke, MAT_MATTE);
    g.box(cx - 2, by, cz + 10, cx + 2, by + 2, cz + 11, copper, MAT_METAL);
  }
  g.box(cx - 11, 66, cz + 10, cx - 7, 74, cz + 14, darkIron, MAT_METAL);
  g.ellipsoid(cx - 9, 70, cz + 12, 1.8, 2.6, 1.8, 0xffbe42, MAT_GLASS);
  turnPost(g, cx + 15, cz + 2, [[46, 3.8], [55, 3.8]], hempRope, MAT_MATTE);

  return finalizeGarmentPart2(id, g, ctx);
}

// 24. 酿酒橡木桶裙 (c11_wda_dwf_brewer_cask_kilt)
function buildDwfBrewerCaskKilt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x70492c, 0xc8b282);
  const g = grid(60, 100, 42, 0.0068);
  const cx = 30;
  const cz = 21;

  const maltWool = paint('timber', priHex);
  const staveDark = paint('silk', shadeColorHex(priHex, 0.74));
  const hopsTowel = paint('plaster', secHex);
  const brass = paint('metal', 0xdba948);
  const oakTap = paint('timber', 0x52331c);

  stampTripodStand(g, cx, cz, { topY: 96, legSpread: 13, woodHex: 0x573820, metalHex: 0xdba948, fourFoot: true });

  stampTailoredTorso(g, cx, cz, {
    yHip: 66,
    yWaist: 75,
    yChest: 81,
    yShoulder: 84,
    rxHip: 13.8,
    rzHip: 8.8,
    rxWaist: 12.4,
    rzWaist: 8.0,
    rxChest: 12.8,
    rzChest: 8.2,
    rxShoulder: 12.6,
    rzShoulder: 8.0,
    colorFn: (x, y, z) => (y >= 72 && y <= 78 ? staveDark(x, y, z) : hopsTowel(x, y, z)),
  });

  // 仿橡木桶板压褶格纹麦芽厚呢围裙（drape，y = 20..72）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 72,
    yBottom: 20,
    angSteps: 56,
    vSteps: 44,
    rxTop: 13.0,
    rzTop: 8.4,
    rxHem: 20.2,
    rzHem: 13.8,
    folds: 12,
    pleatAmp: 1.5,
    colorFn: (x, y, z, ang) => {
      const band = y >= 26 && y <= 29;
      if (band) return hopsTowel(x, y, z);
      const stave = Math.sin(ang * 12) < -0.25 || y % 9 === 0;
      return stave ? staveDark(x, y, z) : maltWool(x, y, z);
    },
  });

  // 左前腰斜掖防泼酒花麻布抹巾（drape，y = 34..72）
  stampDrapePanel(g, {
    cx: cx - 5,
    yTop: 72,
    yBottom: 34,
    uSteps: 18,
    vSteps: 32,
    topHalfW: 6.5,
    hemHalfW: 8.8,
    zTop: cz + 8,
    zFlare: 4.5,
    folds: 3,
    foldAmpTop: 0.3,
    foldAmpHem: 1.2,
    colorFn: (x, y, z) => (y <= 37 ? maltWool(x, y, z) : hopsTowel(x, y, z)),
  });

  // 麦穗铜带扣 + 右胯悬挂的橡木酒桶龙头木栓槌与长柄黄铜试酒勺
  g.box(cx - 3, 72, cz + 8, cx + 3, 77, cz + 10, brass, MAT_METAL);
  strand(g, [[cx + 14, 72, cz + 2], [cx + 16, 46, cz + 3]], brass, 1.0, MAT_METAL);
  g.ellipsoid(cx + 16, 44, cz + 4, 2.8, 2.2, 2.8, brass, MAT_METAL);
  g.box(cx + 12, 58, cz - 4, cx + 17, 68, cz + 1, oakTap, MAT_MATTE);

  return finalizeGarmentPart2(id, g, ctx);
}

// 25. 石匠防尘帆服 (c11_wda_dwf_mason_dustproof_coat)
function buildDwfMasonDustproofCoat(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x87898c, 0x454a52);
  const g = grid(62, 110, 40, 0.0074);
  const cx = 31;
  const cz = 20;

  const dustCanvas = paint('plaster', priHex);
  const canvasSeam = paint('silk', shadeColorHex(priHex, 0.82));
  const basaltTrim = paint('silk', secHex);
  const darkIron = paint('metal', 0x3b414a);
  const horn = paint('timber', 0x4f3824);

  stampTripodStand(g, cx, cz, { topY: 106, legSpread: 13, woodHex: 0x4a3423, metalHex: 0x3b414a, fourFoot: true });

  // 密织灰帆工装躯干与偏襟防石粉暗门襟（y = 52..93）
  stampTailoredTorso(g, cx, cz, {
    yHip: 52,
    yWaist: 65,
    yChest: 80,
    yShoulder: 93,
    rxHip: 14.2,
    rzHip: 8.8,
    rxWaist: 12.8,
    rzWaist: 8.2,
    rxChest: 15.0,
    rzChest: 9.0,
    rxShoulder: 16.6,
    rzShoulder: 8.5,
    colorFn: (x, y, z, dx, dz) => {
      if (dz >= 6 && dx >= 2 && dx <= 6) return basaltTrim(x, y, z);
      if (y >= 90) return basaltTrim(x, y, z);
      return (x + y) % 7 === 0 ? canvasSeam(x, y, z) : dustCanvas(x, y, z);
    },
  });

  // 高耸玄武灰防尘密闭立领（y = 93..100）与护腕长工袖
  for (let deg = 0; deg < 360; deg += 5) {
    if (deg > 78 && deg < 102) continue;
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 6.8);
    const pz = Math.round(cz + Math.sin(rad) * 5.6);
    g.box(px, 93, pz, px + 1, 99, pz + 1, basaltTrim, MAT_MATTE);
  }
  stampSleeves(g, cx, cz, {
    yShoulder: 91,
    shoulderX: 15,
    len: 24,
    outSpread: 6,
    fwdTilt: 1,
    rTop: 4.8,
    rCuff: 4.0,
    cuffRows: 6,
    sleeveColorFn: dustCanvas,
    cuffColorFn: basaltTrim,
  });

  // 双侧高开衩耐磨工装下摆（drape，y = 26..54）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 54,
    yBottom: 26,
    angSteps: 52,
    vSteps: 28,
    rxTop: 13.8,
    rzTop: 8.6,
    rxHem: 18.8,
    rzHem: 12.0,
    folds: 8,
    pleatAmp: 1.1,
    colorFn: (x, y, z) => (y <= 28 ? basaltTrim(x, y, z) : dustCanvas(x, y, z)),
  });

  // 偏襟角扣 + 左右重型石匠工具袋（插有精钢平扁凿、石工铁锤与木墨斗）
  for (const ty of [60, 70, 80, 89]) {
    g.box(cx + 3, ty, cz + 9, cx + 6, ty + 1, cz + 10, horn, MAT_MATTE);
  }
  for (const s of [-1, 1]) {
    g.box(cx + s * 13 - 3, 38, cz + 2, cx + s * 13 + 3, 50, cz + 8, basaltTrim, MAT_MATTE);
  }
  g.box(cx + 12, 50, cz + 4, cx + 15, 58, cz + 6, darkIron, MAT_METAL);
  g.box(cx - 15, 50, cz + 4, cx - 11, 55, cz + 7, horn, MAT_MATTE);

  return finalizeGarmentPart2(id, g, ctx);
}

// 26. 山国羊毛寒氅 (c11_wda_dwf_highland_wool_cloak)
function buildDwfHighlandWoolCloak(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x5c382c, 0xd8cfc0);
  const g = grid(54, 96, 36, 0.0095);
  const cx = 27;
  const cz = 18;

  const hwRaw = paint('fur', priHex);
  const heatherWool = (x, y, z) => hwRaw(x >> 2, y >> 2, z >> 2);
  const sdRaw = paint('silk', shadeColorHex(priHex, 0.72));
  const stripeDark = (x, y, z) => sdRaw(x >> 2, y >> 2, z >> 2);
  const liningRaw = paint('plaster', shadeColorHex(priHex, 0.60));
  const woolLining = (x, y, z) => liningRaw(x >> 2, y >> 2, z >> 2);
  const rfRaw = paint('fur', secHex);
  const ramFleece = (x, y, z) => rfRaw(x >> 2, y >> 2, z >> 2);
  const bronze = paint('metal', 0xc98c42);

  stampTripodStand(g, cx, cz, { topY: 92, legSpread: 11, woodHex: 0x472d1c, metalHex: 0xc98c42, fourFoot: true });

  stampTailoredTorso(g, cx, cz, {
    yHip: 58,
    yWaist: 65,
    yChest: 72,
    yShoulder: 79,
    rxHip: 9.8,
    rzHip: 6.4,
    rxWaist: 10.4,
    rzWaist: 6.8,
    rxChest: 12.0,
    rzChest: 7.2,
    rxShoulder: 13.8,
    rzShoulder: 7.0,
    wall: 2.0,
    colorFn: stripeDark,
  });
  // Open wearable front throat & cloak lining cavity before drapes
  g.clearBox(cx - 2, 72, cz + 4, cx + 2, 80, cz + 9);

  // 高岭重磅条纹盘羊呢御寒长氅（正面敞口露出内衬空腔，y = 19..65）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 65,
    yBottom: 19,
    angSteps: 36,
    vSteps: 30,
    rxTop: 12.6,
    rzTop: 7.4,
    rxHem: 18.0,
    rzHem: 11.2,
    folds: 6,
    pleatAmp: 0.75,
    angStartDeg: 108,
    angEndDeg: 432,
    colorFn: (x, y, z, ang) => {
      const deg = ((ang * 180) / Math.PI + 360) % 360;
      const frontEdge = Math.abs(deg - 108) <= 6 || Math.abs(deg - 72) <= 6;
      if (y <= 21 || frontEdge) return ramFleece(x, y, z);
      if (y >= 22 && y <= 24) return woolLining(x, y, z);
      return ((y >> 3) & 1) === 0 ? heatherWool(x, y, z) : stripeDark(x, y, z);
    },
  });

  // 肩部蓬松盘羊卷毛覆肩短披领（y = 63..80）与厚实卷毛护颈圈
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 80,
    yBottom: 63,
    angSteps: 34,
    vSteps: 13,
    rxTop: 12.0,
    rzTop: 7.0,
    rxHem: 16.4,
    rzHem: 10.2,
    folds: 7,
    pleatAmp: 0.6,
    angStartDeg: 106,
    angEndDeg: 434,
    hemScallop: 2,
    colorFn: ramFleece,
  });
  for (let deg = 20; deg <= 340; deg += 10) {
    if (deg > 72 && deg < 108) continue;
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 7.0),
      81,
      Math.round(cz + Math.sin(rad) * 5.6),
      2.1,
      2.2,
      2.1,
      ramFleece,
      MAT_MATTE
    );
  }

  // 双枚锤纹矮人山徽青铜圆盘胸针与连接铜链
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 6, 76, cz + 7, 2.2, 2.2, 1.3, bronze, MAT_METAL);
  }
  strand(g, [[cx - 6, 76, cz + 8], [cx, 72, cz + 9], [cx + 6, 76, cz + 8]], bronze, 0.8, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// ============================================================================
// 三、侏儒齿轮钟表与飞行工装（4 件）
// ============================================================================

// 27. 侏儒齿轮工衣 (c11_wda_gnm_cogwork_tool_tunic)
function buildGnmCogworkToolTunic(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2e636e, 0x855433);
  const g = grid(58, 104, 38, 0.0066);
  const cx = 29;
  const cz = 19;

  const tealTwill = paint('silk', priHex);
  const tealDark = paint('plaster', shadeColorHex(priHex, 0.78));
  const strapLeather = paint('timber', secHex);
  const brass = paint('metal', 0xdba848);
  const steelTool = paint('metal', 0x9aa4b2);

  stampTripodStand(g, cx, cz, { topY: 100, legSpread: 12, woodHex: 0x523622, metalHex: 0xdba848 });

  stampTailoredTorso(g, cx, cz, {
    yHip: 54,
    yWaist: 66,
    yChest: 80,
    yShoulder: 91,
    rxHip: 12.6,
    rzHip: 8.2,
    rxWaist: 10.8,
    rzWaist: 7.2,
    rxChest: 13.2,
    rzChest: 8.4,
    rxShoulder: 14.4,
    rzShoulder: 7.8,
    colorFn: (x, y, z, dx, dz) => {
      if (y >= 88 || (y >= 63 && y <= 67)) return strapLeather(x, y, z);
      if (dz >= 6 && Math.abs(dx - (y - 74) * 0.35) <= 1.8) return strapLeather(x, y, z);
      return (x + y) % 6 === 0 ? tealDark(x, y, z) : tealTwill(x, y, z);
    },
  });

  // 利落短袖机巧工衫袖口
  stampSleeves(g, cx, cz, {
    yShoulder: 89,
    shoulderX: 13,
    len: 15,
    outSpread: 5,
    fwdTilt: 1,
    rTop: 4.2,
    rCuff: 3.7,
    cuffRows: 3,
    sleeveColorFn: tealTwill,
    cuffColorFn: strapLeather,
  });

  // 多袋机巧短摆（drape，y = 36..55）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 55,
    yBottom: 36,
    angSteps: 48,
    vSteps: 22,
    rxTop: 12.0,
    rzTop: 7.8,
    rxHem: 16.2,
    rzHem: 10.6,
    folds: 8,
    pleatAmp: 1.0,
    colorFn: (x, y, z) => (y <= 38 ? strapLeather(x, y, z) : tealTwill(x, y, z)),
  });

  // 斜挎多孔零件皮带、插满的精密改锥镊子卡尺与翠绿单筒检验镜
  strand(g, [[cx - 11, 90, cz + 7], [cx + 11, 64, cz + 8]], strapLeather, 1.8, MAT_MATTE);
  for (const [tx, ty, col] of [[cx - 5, 83, brass], [cx - 1, 78, steelTool], [cx + 4, 73, brass]]) {
    g.box(tx, ty, cz + 9, tx + 1, ty + 6, cz + 10, col, MAT_METAL);
  }
  g.ellipsoid(cx - 7, 85, cz + 10, 1.8, 1.8, 1.6, 0x34f5a0, MAT_GLASS);
  g.ellipsoid(cx, 65, cz + 9, 2.8, 2.8, 1.4, brass, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// 28. 钟表匠皮裙装 (c11_wda_gnm_watchmaker_apron_suit)
function buildGnmWatchmakerApronSuit(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xded9cc, 0x8f5b34);
  const g = grid(58, 104, 40, 0.0066);
  const cx = 29;
  const cz = 20;

  const poplinShirt = paint('plaster', priHex);
  const shirtShade = paint('silk', shadeColorHex(priHex, 0.88));
  const suedeApron = paint('silk', secHex);
  const suedeDark = paint('timber', shadeColorHex(secHex, 0.76));
  const brass = paint('metal', 0xe2b24a);

  stampTripodStand(g, cx, cz, { topY: 100, legSpread: 12, woodHex: 0x4f321f, metalHex: 0xe2b24a });

  // 象牙细棉制表师衬衣与翻领（y = 54..92）
  stampTailoredTorso(g, cx, cz, {
    yHip: 54,
    yWaist: 66,
    yChest: 80,
    yShoulder: 92,
    rxHip: 12.4,
    rzHip: 8.0,
    rxWaist: 10.8,
    rzWaist: 7.2,
    rxChest: 13.2,
    rzChest: 8.4,
    rxShoulder: 14.4,
    rzShoulder: 7.8,
    colorFn: (x, y, z, dx, dz) => {
      if (dz >= 6 && y <= 84 && Math.abs(dx) <= 7) return suedeApron(x, y, z);
      if (y >= 63 && y <= 67) return suedeDark(x, y, z);
      return (x + y) % 7 === 0 ? shirtShade(x, y, z) : poplinShirt(x, y, z);
    },
  });

  // 挽至小臂的整洁白棉衬衣袖
  stampSleeves(g, cx, cz, {
    yShoulder: 90,
    shoulderX: 13,
    len: 18,
    outSpread: 5,
    fwdTilt: 1,
    rTop: 4.1,
    rCuff: 3.7,
    cuffRows: 4,
    sleeveColorFn: poplinShirt,
    cuffColorFn: suedeDark,
  });

  // 背带式麂皮制表师工作裙身（drape，y = 26..66）与防齿轮滚落翻折承接托兜
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 66,
    yBottom: 26,
    angSteps: 48,
    vSteps: 36,
    rxTop: 11.4,
    rzTop: 7.5,
    rxHem: 17.6,
    rzHem: 11.8,
    folds: 8,
    pleatAmp: 1.1,
    angStartDeg: -35,
    angEndDeg: 215,
    colorFn: (x, y, z) => (y <= 29 ? suedeDark(x, y, z) : suedeApron(x, y, z)),
  });

  // 背部交叉麂皮背带 + 腰前绒布分格承件槽（内盛微缩黄金齿轮）+ 胸挂单筒铜放大镜
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 6, 84, cz + 7], [cx + s * 6, 92, cz], [cx - s * 5, 67, cz - 8]], suedeDark, 1.4, MAT_MATTE);
  }
  g.box(cx - 9, 44, cz + 10, cx + 9, 52, cz + 14, suedeDark, MAT_MATTE);
  for (const gx of [-5, 0, 5]) {
    g.ellipsoid(cx + gx, 52, cz + 12, 1.6, 1.4, 1.6, brass, MAT_METAL);
  }
  strand(g, [[cx - 4, 92, cz + 5], [cx, 79, cz + 9], [cx + 4, 92, cz + 5]], suedeDark, 0.8, MAT_MATTE);
  g.ellipsoid(cx, 78, cz + 10, 2.0, 2.0, 1.6, 0xffcf5c, MAT_GLASS);

  return finalizeGarmentPart2(id, g, ctx);
}

// 29. 炼金防溅短袍 (c11_wda_gnm_alchemist_splash_robe)
function buildGnmAlchemistSplashRobe(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x5d3b54, 0x9aa39e);
  const g = grid(60, 108, 40, 0.0068);
  const cx = 30;
  const cz = 20;

  const waxPlum = paint('silk', priHex);
  const waxDark = paint('silk', shadeColorHex(priHex, 0.76));
  const acidShield = paint('plaster', secHex);
  const leatherLoop = paint('timber', 0x4f321e);
  const brass = paint('metal', 0xd6a446);

  stampTripodStand(g, cx, cz, { topY: 104, legSpread: 12, woodHex: 0x3b2622, metalHex: 0xd6a446 });

  // 蜂蜡防酸短袍躯干与斜襟双层灰胶防护前片（y = 52..93）
  stampTailoredTorso(g, cx, cz, {
    yHip: 52,
    yWaist: 66,
    yChest: 81,
    yShoulder: 93,
    rxHip: 12.8,
    rzHip: 8.2,
    rxWaist: 11.2,
    rzWaist: 7.4,
    rxChest: 13.6,
    rzChest: 8.6,
    rxShoulder: 14.8,
    rzShoulder: 8.0,
    colorFn: (x, y, z, dx, dz) => {
      if (dz >= 5 && dx >= -3 && dx <= 8) return acidShield(x, y, z);
      if (y >= 90) return acidShield(x, y, z);
      return (x + y) % 6 === 0 ? waxDark(x, y, z) : waxPlum(x, y, z);
    },
  });

  // 胶质防腐蚀长护袖
  stampSleeves(g, cx, cz, {
    yShoulder: 91,
    shoulderX: 14,
    len: 22,
    outSpread: 6,
    fwdTilt: 1,
    rTop: 4.3,
    rCuff: 3.9,
    cuffRows: 8,
    sleeveColorFn: waxPlum,
    cuffColorFn: acidShield,
  });

  // 双开衩防溅实验袍下摆（drape，y = 26..54）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 54,
    yBottom: 26,
    angSteps: 52,
    vSteps: 30,
    rxTop: 12.2,
    rzTop: 7.8,
    rxHem: 19.0,
    rzHem: 12.4,
    folds: 8,
    pleatAmp: 1.3,
    colorFn: (x, y, z, ang) => {
      const deg = ((ang * 180) / Math.PI + 360) % 360;
      if (y <= 28 || (deg >= 55 && deg <= 115)) return acidShield(x, y, z);
      return waxPlum(x, y, z);
    },
  });

  // 侧扣胡桃木排扣与左肋三支发光翠绿琥珀炼金试剂烧瓶挂箍
  for (const by of [62, 72, 82, 90]) {
    g.ellipsoid(cx + 7, by, cz + 8, 1.3, 1.3, 1.3, leatherLoop, MAT_MATTE);
  }
  g.box(cx - 13, 60, cz + 5, cx - 5, 64, cz + 9, leatherLoop, MAT_MATTE);
  for (const [vx, glow] of [[cx - 11, 0x34f5a0], [cx - 8, 0xfbbf24], [cx - 5, 0x38bdf8]]) {
    g.ellipsoid(vx, 58, cz + 9, 1.5, 2.6, 1.5, glow, MAT_GLASS);
    g.set(vx, 61, cz + 9, brass(vx, 61, cz + 9), MAT_METAL);
  }

  return finalizeGarmentPart2(id, g, ctx);
}

// 30. 风镜软皮飞帽 (c11_wda_gnm_goggle_leather_aviator)
function buildGnmGoggleLeatherAviator(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x6e4228, 0xe3d6be);
  const g = grid(54, 90, 52, 0.0054);
  const cx = 27;
  const cz = 26;

  const leatherCap = paint('silk', priHex);
  const leatherSeam = paint('timber', shadeColorHex(priHex, 0.74));
  const shearling = paint('fur', secHex);
  const brass = paint('metal', 0xdba848);
  const woodHead = paint('timber', 0x573822);

  // 高挑车制胡桃木帽匠头托立座（y = 0..64，确保 Y 跨度 >= 82 格且全件单连通！）
  stampTripodStand(g, cx, cz, { topY: 56, legSpread: 13, woodHex: 0x4a2e1c, metalHex: 0xdba848, fourFoot: true });
  turnPost(g, cx, cz, [[48, 3.8], [55, 8.8], [62, 10.4], [68, 9.2]], woodHead, MAT_MATTE);

  // 绵羊绒内衬防寒软牛皮飞行风帽壳体（y = 58..82）
  for (let y = 58; y <= 82; y += 1) {
    const t = Math.max(0, (y - 62) / 20);
    const r = 13.8 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.88));
    const lim = Math.ceil(r + 1);
    for (let dz = -lim; dz <= lim; dz += 1) {
      for (let dx = -lim; dx <= lim; dx += 1) {
        const d = Math.hypot(dx, dz * 0.94);
        if (d <= r && (y >= 78 || d >= r - 2.6)) {
          // 正面敞开露脸视窗（y <= 67, dz > 5）
          if (y <= 67 && dz > 6 && Math.abs(dx) <= 7) continue;
          const onRidge = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
          const isFleeceRim = (y <= 60) || (y >= 67 && y <= 70 && dz > 6 && Math.abs(dx) <= 9);
          const fn = isFleeceRim ? shearling : onRidge ? leatherSeam : leatherCap;
          g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), MAT_MATTE);
        }
      }
    }
  }

  // 左右垂落贴颊绵羊绒滚边长护耳与下颌皮扣带（drape，y = 32..61）
  for (const sx of [-1, 1]) {
    stampDrapePanel(g, {
      cx: cx + sx * 12,
      yTop: 61,
      yBottom: 32,
      uSteps: 10,
      vSteps: 28,
      topHalfW: 2.2,
      hemHalfW: 1.5,
      zTop: cz,
      zFlare: 2.0,
      folds: 1,
      foldAmpTop: 0.2,
      foldAmpHem: 0.5,
      weldOffset: [-sx, 0, 0],
      colorFn: (x, y, z) => (y <= 35 || Math.abs(z - cz) >= 3 ? shearling(x, y, z) : leatherCap(x, y, z)),
    });
    g.ellipsoid(cx + sx * 11, 33, cz + 2, 1.3, 1.3, 1.3, brass, MAT_METAL);
  }

  // 额前紧扣的双筒斜切黄铜防风护目镜与翠绿水晶镜片（y = 69..76, z = cz + 11..16）
  g.box(cx - 11, 71, cz + 8, cx + 11, 74, cz + 12, leatherSeam, MAT_MATTE);
  for (const sx of [-1, 1]) {
    g.ellipsoid(cx + sx * 5, 72, cz + 13, 4.0, 3.8, 2.2, brass, MAT_METAL);
    g.ellipsoid(cx + sx * 5, 72, cz + 15, 2.6, 2.4, 1.2, 0x34f5a0, MAT_GLASS);
  }
  g.box(cx - 2, 72, cz + 13, cx + 2, 73, cz + 14, brass, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// ============================================================================
// 四、半兽人边塞伐木与驮队常服（6 件）
// ============================================================================

// 31. 半兽毛皮坎肩 (c11_wda_horc_fur_jerkin_vest)
function buildHorcFurJerkinVest(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x63452f, 0xbcb5a6);
  const g = grid(66, 110, 42, 0.0076);
  const cx = 33;
  const cz = 21;

  const rawhide = paint('timber', priHex);
  const rawhideSeam = paint('silk', shadeColorHex(priHex, 0.74));
  const badgerFur = paint('fur', secHex);
  const boneFang = paint('plaster', 0xede5d2);
  const darkIron = paint('metal', 0x3c424b);

  stampTripodStand(g, cx, cz, { topY: 106, legSpread: 14, woodHex: 0x452d1d, metalHex: 0x3c424b, fourFoot: true });

  // 粗犷宽肩半兽人猎户生牛皮无袖坎肩躯干与厚兽毛滚边（y = 52..94）
  stampTailoredTorso(g, cx, cz, {
    yHip: 52,
    yWaist: 65,
    yChest: 81,
    yShoulder: 94,
    rxHip: 14.8,
    rzHip: 9.0,
    rxWaist: 13.4,
    rzWaist: 8.4,
    rxChest: 16.4,
    rzChest: 9.6,
    rxShoulder: 18.6,
    rzShoulder: 9.0,
    colorFn: (x, y, z, dx, dz) => {
      if (y >= 88 || Math.abs(dx) >= 15) return badgerFur(x, y, z);
      if (dz >= 6 && Math.abs(dx) <= 3) return badgerFur(x, y, z);
      return (x + y) % 7 === 0 ? rawhideSeam(x, y, z) : rawhide(x, y, z);
    },
  });

  // 生皮猎装分片护胯下摆配冬兽毛底边（drape，y = 32..54）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 54,
    yBottom: 32,
    angSteps: 52,
    vSteps: 24,
    rxTop: 14.2,
    rzTop: 8.8,
    rxHem: 19.2,
    rzHem: 12.2,
    folds: 8,
    pleatAmp: 1.2,
    hemScallop: 2,
    colorFn: (x, y, z) => (y <= 35 ? badgerFur(x, y, z) : rawhide(x, y, z)),
  });

  // 胸前四道兽牙骨扣与腰间黑铁猎号挂环
  for (const by of [62, 71, 80, 88]) {
    g.box(cx - 4, by, cz + 9, cx + 4, by + 1, cz + 10, rawhideSeam, MAT_MATTE);
    g.box(cx - 2, by, cz + 10, cx + 2, by + 1, cz + 11, boneFang, MAT_MATTE);
  }
  g.box(cx - 15, 52, cz - 3, cx + 15, 56, cz + 10, rawhideSeam, MAT_MATTE);
  g.ellipsoid(cx, 54, cz + 10, 2.8, 2.4, 1.4, darkIron, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// 32. 边塞狼皮猎氅 (c11_wda_horc_frontier_wolfpelt_cape)
function buildHorcFrontierWolfpeltCape(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x52575e, 0xc4c7cc);
  const g = grid(56, 96, 36, 0.0095);
  const cx = 28;
  const cz = 18;

  const wpRaw = paint('fur', priHex);
  const wolfPelt = (x, y, z) => wpRaw(x >> 2, y >> 2, z >> 2);
  const sdRaw = paint('fur', shadeColorHex(priHex, 0.68));
  const spineDark = (x, y, z) => sdRaw(x >> 2, y >> 2, z >> 2);
  const hideRaw = paint('timber', shadeColorHex(priHex, 0.58));
  const curedHideLining = (x, y, z) => hideRaw(x >> 2, y >> 2, z >> 2);
  const smRaw = paint('fur', secHex);
  const silverMane = (x, y, z) => smRaw(x >> 2, y >> 2, z >> 2);
  const boneFang = paint('plaster', 0xf0e8d5);
  const blackIron = paint('metal', 0x363c45);

  stampTripodStand(g, cx, cz, { topY: 92, legSpread: 11, woodHex: 0x3d291a, metalHex: 0x363c45, fourFoot: true });

  stampTailoredTorso(g, cx, cz, {
    yHip: 58,
    yWaist: 65,
    yChest: 72,
    yShoulder: 79,
    rxHip: 10.0,
    rzHip: 6.4,
    rxWaist: 10.8,
    rzWaist: 6.8,
    rxChest: 12.8,
    rzChest: 7.4,
    rxShoulder: 14.6,
    rzShoulder: 7.2,
    wall: 2.0,
    colorFn: spineDark,
  });
  // Open wearable front throat & cured-hide lining cavity before drapes
  g.clearBox(cx - 2, 72, cz + 4, cx + 2, 80, cz + 9);

  // 整张灰狼厚皮硝制边塞长氅（背脊深色狼毫纹 + 野性锯齿毛尾下摆，正面敞口保留内衬空腔）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 65,
    yBottom: 19,
    angSteps: 36,
    vSteps: 30,
    rxTop: 12.8,
    rzTop: 7.4,
    rxHem: 18.6,
    rzHem: 11.4,
    folds: 7,
    pleatAmp: 0.8,
    angStartDeg: 108,
    angEndDeg: 432,
    hemScallop: 3,
    colorFn: (x, y, z, ang) => {
      const deg = ((ang * 180) / Math.PI + 360) % 360;
      const frontEdge = Math.abs(deg - 108) <= 6 || Math.abs(deg - 72) <= 6;
      if (Math.abs(x - cx) <= 3 && z < cz) return spineDark(x, y, z);
      if (y <= 21 || frontEdge) return silverMane(x, y, z);
      if (y === 22) return curedHideLining(x, y, z);
      return wolfPelt(x, y, z);
    },
  });

  // 双肩堆叠浓密银灰防风狼鬃披领（y = 62..81）与高耸兽毛护颈
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 81,
    yBottom: 62,
    angSteps: 36,
    vSteps: 14,
    rxTop: 12.4,
    rzTop: 7.2,
    rxHem: 17.2,
    rzHem: 10.6,
    folds: 7,
    pleatAmp: 0.65,
    angStartDeg: 106,
    angEndDeg: 434,
    hemScallop: 2,
    colorFn: (x, y, z) => (y >= 75 ? silverMane(x, y, z) : wolfPelt(x, y, z)),
  });
  for (let deg = 18; deg <= 342; deg += 10) {
    if (deg > 72 && deg < 108) continue;
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(cx + Math.cos(rad) * 7.2),
      82,
      Math.round(cz + Math.sin(rad) * 5.8),
      2.2,
      2.3,
      2.2,
      silverMane,
      MAT_MATTE
    );
  }

  // 黑铁锁链与双枚弯钩狼牙胸扣
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 6, 76, cz + 7, 1.9, 1.9, 1.4, blackIron, MAT_METAL);
    strand(g, [[cx + s * 6, 76, cz + 8], [cx + s * 4, 72, cz + 9]], boneFang, 0.9, MAT_MATTE);
  }
  strand(g, [[cx - 6, 75, cz + 8], [cx, 71, cz + 9], [cx + 6, 75, cz + 8]], blackIron, 0.8, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// 33. 伐木厚格绒衫 (c11_wda_horc_lumberjack_flannel)
function buildHorcLumberjackFlannel(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8f2d2a, 0x33373d);
  const g = grid(66, 108, 40, 0.0074);
  const cx = 33;
  const cz = 20;

  const flannelRed = paint('fur', priHex);
  const flannelMid = paint('silk', shadeColorHex(priHex, 0.72));
  const charcoalYoke = paint('plaster', secHex);
  const leatherBelt = paint('timber', 0x573720);
  const castIron = paint('metal', 0x464d57);
  const horn = paint('timber', 0x362518);

  const buffaloPlaid = (x, y, z) => {
    const bx = (x >> 2) & 1;
    const by = (y >> 2) & 1;
    if (bx === 1 && by === 1) return charcoalYoke(x, y, z);
    if (bx !== by) return flannelMid(x, y, z);
    return flannelRed(x, y, z);
  };

  stampTripodStand(g, cx, cz, { topY: 104, legSpread: 13, woodHex: 0x5c3c24, metalHex: 0x464d57, fourFoot: true });

  // 半兽人魁梧红黑粗格起绒伐木衫与双层炭黑扛木耐磨垫肩（y = 52..93）
  stampTailoredTorso(g, cx, cz, {
    yHip: 52,
    yWaist: 65,
    yChest: 80,
    yShoulder: 93,
    rxHip: 14.6,
    rzHip: 9.0,
    rxWaist: 13.6,
    rzWaist: 8.4,
    rxChest: 16.0,
    rzChest: 9.4,
    rxShoulder: 18.0,
    rzShoulder: 8.8,
    colorFn: (x, y, z) => (y >= 85 ? charcoalYoke(x, y, z) : buffaloPlaid(x, y, z)),
  });

  // 高挽至前臂的粗格法兰绒伐木卷袖
  stampSleeves(g, cx, cz, {
    yShoulder: 91,
    shoulderX: 17,
    len: 19,
    outSpread: 6,
    fwdTilt: 1,
    rTop: 5.0,
    rCuff: 4.5,
    cuffRows: 5,
    sleeveColorFn: buffaloPlaid,
    cuffColorFn: charcoalYoke,
  });

  // 弧形开衩法兰绒衫下摆（drape，y = 32..54）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 54,
    yBottom: 32,
    angSteps: 52,
    vSteps: 24,
    rxTop: 14.0,
    rzTop: 8.6,
    rxHem: 18.4,
    rzHem: 11.6,
    folds: 8,
    pleatAmp: 1.1,
    hemScallop: 3,
    colorFn: buffaloPlaid,
  });

  // 翻领、双胸袋、角扣门襟与挂伐木斧铁环的宽牛皮腰带
  for (const s of [-1, 1]) {
    g.box(cx + s * 7 - 3, 73, cz + 9, cx + s * 7 + 3, 81, cz + 10, charcoalYoke, MAT_MATTE);
  }
  for (const by of [62, 70, 78, 86]) {
    g.box(cx, by, cz + 8, cx, by, cz + 9, horn, MAT_MATTE);
  }
  for (let deg = 0; deg < 360; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.cos(rad) * 14.5);
    const bz = Math.round(cz + Math.sin(rad) * 9.0);
    g.box(bx, 53, bz, bx + 1, 57, bz + 1, leatherBelt, MAT_MATTE);
  }
  g.box(cx - 3, 53, cz + 9, cx + 3, 57, cz + 11, castIron, MAT_METAL);
  g.ellipsoid(cx + 15, 54, cz + 2, 2.2, 2.6, 2.2, castIron, MAT_METAL);

  return finalizeGarmentPart2(id, g, ctx);
}

// 34. 驮队力夫腰封 (c11_wda_horc_porter_wide_girdle)
function buildHorcPorterWideGirdle(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x7a4e2d, 0xb5a482);
  const g = grid(62, 98, 42, 0.0068);
  const cx = 31;
  const cz = 21;

  const oxhide = paint('timber', priHex);
  const oxhideDark = paint('timber', shadeColorHex(priHex, 0.74));
  const porterCanvas = paint('plaster', secHex);
  const brass = paint('metal', 0xd6a446);
  const castIron = paint('metal', 0x3d444e);
  const hempRope = paint('thatch', 0xc4a56c);

  // 商道木桩护腰托架（y = 0..94，确保 Y >= 48 格且单连通稳固接地）
  stampTripodStand(g, cx, cz, { topY: 94, legSpread: 13, woodHex: 0x4f331e, metalHex: 0x3d444e, fourFoot: true });

  // 多层铆铁加宽厚牛皮护腰封主体（y = 58..82）
  stampTailoredTorso(g, cx, cz, {
    yHip: 58,
    yWaist: 69,
    yChest: 78,
    yShoulder: 82,
    rxHip: 14.4,
    rzHip: 9.0,
    rxWaist: 13.0,
    rzWaist: 8.2,
    rxChest: 13.8,
    rzChest: 8.6,
    rxShoulder: 13.4,
    rzShoulder: 8.4,
    colorFn: (x, y, z) => ((y === 60 || y === 69 || y === 78) ? oxhideDark(x, y, z) : oxhide(x, y, z)),
  });

  // 下垂四片防磨帆布护胯围片（drape，y = 26..59）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 59,
    yBottom: 26,
    angSteps: 52,
    vSteps: 30,
    rxTop: 13.8,
    rzTop: 8.6,
    rxHem: 19.8,
    rzHem: 13.0,
    folds: 8,
    pleatAmp: 1.3,
    hemScallop: 2,
    colorFn: (x, y, z) => (y <= 29 ? oxhideDark(x, y, z) : porterCanvas(x, y, z)),
  });

  // 正面双排锻铜铆铁护腹大扣板 + 两侧铸铁栓货大挂钩与捆货麻绳卷
  g.box(cx - 7, 63, cz + 8, cx + 7, 76, cz + 10, oxhideDark, MAT_MATTE);
  for (const by of [66, 72]) {
    g.box(cx - 4, by - 1, cz + 10, cx + 4, by + 1, cz + 11, brass, MAT_METAL);
    g.set(cx - 1, by, cz + 11, castIron(cx, by, cz), MAT_METAL);
    g.set(cx + 1, by, cz + 11, castIron(cx, by, cz), MAT_METAL);
  }
  for (const s of [-1, 1]) {
    g.box(cx + s * 14, 62, cz - 2, cx + s * 16, 73, cz + 2, castIron, MAT_METAL);
  }
  turnPost(g, cx + 15, cz + 4, [[46, 3.6], [56, 3.6]], hempRope, MAT_MATTE);

  return finalizeGarmentPart2(id, g, ctx);
}

// 35. 雪原厚绑腿裤 (c11_wda_horc_snowfield_puttee_pants)
function buildHorcSnowfieldPutteePants(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x434a52, 0xa89674);
  const g = grid(60, 104, 38, 0.0072);
  const cx = 30;
  const cz = 19;

  const tundraWool = paint('fur', priHex);
  const quiltSeam = paint('silk', shadeColorHex(priHex, 0.76));
  const putteeWrap = paint('plaster', secHex);
  const putteeCross = paint('timber', shadeColorHex(secHex, 0.8));
  const darkIron = paint('metal', 0x3b424c);
  const brass = paint('metal', 0xd6a446);

  stampTripodStand(g, cx, cz, { topY: 98, legSpread: 13, woodHex: 0x4a311e, metalHex: 0x3b424c, fourFoot: true });

  // 毛毡内衬高腰裤头与双扣皮腰带（y = 64..84）
  stampTailoredTorso(g, cx, cz, {
    yHip: 64,
    yWaist: 76,
    yChest: 81,
    yShoulder: 84,
    rxHip: 14.2,
    rzHip: 8.8,
    rxWaist: 12.6,
    rzWaist: 8.0,
    rxChest: 12.8,
    rzChest: 8.0,
    rxShoulder: 12.6,
    rzShoulder: 7.8,
    colorFn: (x, y, z) => (y >= 80 ? putteeWrap(x, y, z) : (y >= 75 && y <= 78 ? putteeCross(x, y, z) : tundraWool(x, y, z))),
  });
  g.box(cx - 3, 75, cz + 8, cx + 3, 79, cz + 10, brass, MAT_METAL);

  // 左右夹棉菱格防寒大腿裤管（y = 42..65）+ 小腿交叉缠绕防雪羊毛厚绑腿与攀冰铁扣（y = 16..42）
  for (const sx of [-1, 1]) {
    const lx = cx + sx * 7;
    for (let y = 16; y <= 65; y += 1) {
      const inPuttee = y <= 42;
      const rx = inPuttee ? 4.8 : 6.4;
      const rz = inPuttee ? 5.0 : 6.8;
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dx = -7; dx <= 7; dx += 1) {
          const dOut = Math.hypot(dx / rx, dz / rz);
          const dIn = Math.hypot(dx / (rx - 2.3), dz / (rz - 2.3));
          if (dOut <= 1.0 && dIn >= 1.0) {
            const x = lx + dx;
            const z = cz + dz;
            let col;
            if (inPuttee) {
              const band = ((x + y + z) % 5 === 0) || ((y - x + 60) % 5 === 0);
              col = band ? putteeCross(x, y, z) : putteeWrap(x, y, z);
            } else {
              col = ((x + y) % 5 === 0 || (x - y + 80) % 5 === 0) ? quiltSeam(x, y, z) : tundraWool(x, y, z);
            }
            g.set(x, y, z, col, MAT_MATTE);
          }
        }
      }
    }
    // 裤裆横梁与中央衣架主立柱严密桥接确保单连通 + 小腿外侧黑铁攀冰绑扣
    g.box(Math.min(cx, lx), 60, cz - 3, Math.max(cx, lx), 66, cz + 3, quiltSeam, MAT_MATTE);
    g.box(lx + sx * 4, 24, cz - 1, lx + sx * 5, 36, cz + 2, darkIron, MAT_METAL);
  }

  return finalizeGarmentPart2(id, g, ctx);
}

// 36. 铁荆巡山风帽 (c11_wda_horc_ironthorn_wind_hood)
function buildHorcIronthornWindHood(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x3b4d43, 0x8c5239);
  const g = grid(58, 98, 52, 0.0058);
  const cx = 29;
  const cz = 26;

  const pineFelt = paint('fur', priHex);
  const pineDark = paint('silk', shadeColorHex(priHex, 0.74));
  const rustTrim = paint('silk', secHex);
  const frostFur = paint('fur', shadeColorHex(secHex, 1.32));
  const blackIron = paint('metal', 0x363c45);
  const horn = paint('timber', 0x4f3520);
  const woodBust = paint('timber', 0x523622);

  // 高挑铁木肩颈帽托座（y = 0..66，确保 Y 跨度 >= 90 格且全件单连通！）
  stampTripodStand(g, cx, cz, { topY: 58, legSpread: 13, woodHex: 0x452c1b, metalHex: 0x363c45, fourFoot: true });
  turnPost(g, cx, cz, [[46, 4.2], [54, 11.0], [62, 9.6], [70, 8.8]], woodBust, MAT_MATTE);

  // 延伸护住锁骨与双肩的防暴雪覆肩短披领（drape，y = 36..62）
  stampCircularPleatedSkirt(g, {
    cx,
    cz,
    yTop: 62,
    yBottom: 36,
    angSteps: 52,
    vSteps: 24,
    rxTop: 12.2,
    rzTop: 9.8,
    rxHem: 20.4,
    rzHem: 16.0,
    folds: 8,
    pleatAmp: 1.2,
    hemScallop: 2,
    colorFn: (x, y, z) => (y <= 39 ? rustTrim(x, y, z) : pineFelt(x, y, z)),
  });

  // 防风厚呢尖顶巡山兜帽主体与防冻毛边视窗（y = 60..92）
  for (let y = 60; y <= 92; y += 1) {
    const t = (y - 60) / 32;
    const rx = 13.6 * (1 - Math.pow(t, 1.65) * 0.65);
    const rz = 14.8 * (1 - Math.pow(t, 1.55) * 0.52);
    const zBack = -Math.round(t * 5.0);
    const limX = Math.ceil(rx + 1);
    const limZ = Math.ceil(rz + 1);
    for (let dz = -limZ; dz <= limZ; dz += 1) {
      for (let dx = -limX; dx <= limX; dx += 1) {
        const d = Math.hypot(dx / Math.max(1, rx), dz / Math.max(1, rz));
        if (d <= 1.0 && (y >= 88 || d >= 0.74)) {
          // 正面留出清晰巡哨视野与半兽人呼吸护颚空间
          if (y >= 64 && y <= 80 && dz > 5 && Math.abs(dx) <= 6) continue;
          const isVisorFur = dz > 4 && y >= 63 && y <= 82 && Math.abs(dx) <= 8;
          const isSeam = Math.abs(dx) <= 1;
          const fn = isVisorFur ? frostFur : isSeam ? rustTrim : (y % 7 === 0 ? pineDark : pineFelt);
          g.set(cx + dx, y, cz + zBack + dz, fn(cx + dx, y, cz + zBack + dz), MAT_MATTE);
        }
      }
    }
  }

  // 喉前黑铁防风锁扣绊与角扣
  g.box(cx - 6, 59, cz + 10, cx + 6, 62, cz + 12, rustTrim, MAT_MATTE);
  g.box(cx - 2, 59, cz + 12, cx + 2, 62, cz + 13, blackIron, MAT_METAL);
  g.box(cx - 4, 55, cz + 12, cx + 4, 57, cz + 13, horn, MAT_MATTE);

  return finalizeGarmentPart2(id, g, ctx);
}

// ============================================================================
// PART 2 V3 注册表与无损升级入口（后 18 件服饰 -> 整包 36/36 全量收官）
// ============================================================================

export const PART2_CIVILIAN_WARDROBE_A_SPECS = Object.freeze({
  c11_wda_elf_teahouse_pleat_skirt: {
    build: buildElfTeahousePleatSkirt,
    vs: 0.0068,
    span: [45, 97, 31],
  },
  c11_wda_hlf_harvest_wheat_blouse: {
    build: buildHlfHarvestWheatBlouse,
    vs: 0.0066,
    span: [51, 105, 29],
  },
  c11_wda_hlf_hearth_knit_shawl: {
    build: buildHlfHearthKnitShawl,
    vs: 0.0064,
    span: [49, 99, 32],
  },
  c11_wda_dwf_thick_forge_apron: {
    build: buildDwfThickForgeApron,
    vs: 0.0070,
    span: [42, 96, 31],
  },
  c11_wda_dwf_miner_buckle_jacket: {
    build: buildDwfMinerBuckleJacket,
    vs: 0.0072,
    span: [53, 103, 27],
  },
  c11_wda_dwf_brewer_cask_kilt: {
    build: buildDwfBrewerCaskKilt,
    vs: 0.0068,
    span: [45, 97, 31],
  },
  c11_wda_dwf_mason_dustproof_coat: {
    build: buildDwfMasonDustproofCoat,
    vs: 0.0074,
    span: [51, 107, 27],
  },
  c11_wda_dwf_highland_wool_cloak: {
    build: buildDwfHighlandWoolCloak,
    vs: 0.0095,
    span: [37, 93, 24],
  },
  c11_wda_gnm_cogwork_tool_tunic: {
    build: buildGnmCogworkToolTunic,
    vs: 0.0066,
    span: [45, 101, 26],
  },
  c11_wda_gnm_watchmaker_apron_suit: {
    build: buildGnmWatchmakerApronSuit,
    vs: 0.0066,
    span: [45, 101, 29],
  },
  c11_wda_gnm_alchemist_splash_robe: {
    build: buildGnmAlchemistSplashRobe,
    vs: 0.0068,
    span: [49, 105, 28],
  },
  c11_wda_gnm_goggle_leather_aviator: {
    build: buildGnmGoggleLeatherAviator,
    vs: 0.0054,
    span: [29, 83, 31],
  },
  c11_wda_horc_fur_jerkin_vest: {
    build: buildHorcFurJerkinVest,
    vs: 0.0076,
    span: [41, 107, 27],
  },
  c11_wda_horc_frontier_wolfpelt_cape: {
    build: buildHorcFrontierWolfpeltCape,
    vs: 0.0095,
    span: [39, 93, 24],
  },
  c11_wda_horc_lumberjack_flannel: {
    build: buildHorcLumberjackFlannel,
    vs: 0.0074,
    span: [57, 105, 25],
  },
  c11_wda_horc_porter_wide_girdle: {
    build: buildHorcPorterWideGirdle,
    vs: 0.0068,
    span: [43, 95, 29],
  },
  c11_wda_horc_snowfield_puttee_pants: {
    build: buildHorcSnowfieldPutteePants,
    vs: 0.0072,
    span: [29, 99, 23],
  },
  c11_wda_horc_ironthorn_wind_hood: {
    build: buildHorcIronthornWindHood,
    vs: 0.0058,
    span: [43, 93, 35],
  },
});

export function upgradeCivilianWardrobeAPart2Entry(entry) {
  const cfg = PART2_CIVILIAN_WARDROBE_A_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
