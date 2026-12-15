/**
 * @file src/content/packs/culinary_tableware/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 05 (Carbon-04):
 * Part 2/2 upgrade for `pack_c2_culinary_tableware_feasts` (13 remaining C2 & C5 dishes,
 * flagons, tankards, steamers, tea stands, and campfire feasts at exact 0.006m pitch),
 * completing 100% 26/26 V3 Mastercraft coverage of the pack while keeping `paella.js`
 * and `mastercraftPart1.js` completely untouched.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const DISH_V3_VS = 0.006;

function dualMat(kindA, hexA, kindB, hexB, step = 3) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    ((Math.floor(x / step) + Math.floor(y / step) + Math.floor(z / step)) & 1)
      ? fnA(x, y, z)
      : fnB(x, y, z);
}

function sweepTube(g, pts, r0, r1, color, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.35));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        color,
        mat
      );
    }
  }
}

function stampHollowVessel(g, cfg) {
  const {
    cx,
    cz,
    y0,
    y1,
    rx0,
    rz0,
    rx1,
    rz1,
    wall = 2.0,
    floor = 2,
    outer,
    inner,
    lip,
    mat = 1,
    lipMat = 1,
  } = cfg;
  const spanY = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / spanY;
    const isTop = y === y1;
    const flare = isTop ? 0.85 : 0;
    const rx = rx0 + (rx1 - rx0) * t + flare;
    const rz = rz0 + (rz1 - rz0) * t + flare;
    const irx = Math.max(0, rx - wall);
    const irz = Math.max(0, rz - wall);
    const xLo = Math.max(0, Math.floor(cx - rx - 1));
    const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rx + 1));
    const zLo = Math.max(0, Math.floor(cz - rz - 1));
    const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 1));
    for (let z = zLo; z <= zHi; z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - cx) / Math.max(0.7, rx);
        const dz = (z - cz) / Math.max(0.7, rz);
        const d2 = dx * dx + dz * dz;
        if (d2 > 1.0) continue;
        const isFloor = y - y0 < floor;
        if (!isFloor && irx > 0.5 && irz > 0.5) {
          const idx = (x - cx) / irx;
          const idz = (z - cz) / irz;
          if (idx * idx + idz * idz < 1.0) continue;
        }
        const col = isTop && lip ? lip : !isFloor && d2 < 0.74 && inner ? inner : outer;
        const mk = isTop && lip ? lipMat : mat;
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mk);
      }
    }
  }
}

function stampTrayBase(g, x0, z0, x1, z1, topY, woodHex, inlayHex, metalHex = null) {
  const dark = paint('timber', shadeColorHex(woodHex, 0.76));
  const wood = paint('timber', woodHex);
  const inlay = paint('tile', inlayHex);
  g.box(x0, 0, z0, x1, Math.max(1, topY - 1), z1, dark);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, topY, z1 - 1, wood);
  g.box(x0 + 4, topY, z0 + 4, x1 - 4, topY, z1 - 4, inlay);
  if (metalHex !== null) {
    const trim = paint('metal', metalHex);
    for (const bx of [x0 + 1, x1 - 2]) {
      for (const bz of [z0 + 1, z1 - 2]) {
        g.box(bx, 0, bz, bx + 1, topY, bz + 1, trim, 'metal_trim');
      }
    }
  }
}

function stampCrystalGoblet(g, cx, cz, baseY, stemTopY, rimY, rRim, glassPaint, winePaint) {
  lathe(
    g,
    cx,
    cz,
    [
      [baseY, Math.max(3.2, rRim * 0.72)],
      [baseY + 1, 1.8],
      [stemTopY, 1.3],
    ],
    glassPaint
  );
  stampHollowVessel(g, {
    cx,
    cz,
    y0: stemTopY,
    y1: rimY,
    rx0: 2.2,
    rz0: 2.2,
    rx1: rRim,
    rz1: rRim,
    wall: 1.4,
    floor: 2,
    outer: glassPaint,
    inner: glassPaint,
    lip: glassPaint,
  });
  if (rimY - 3 > stemTopY) {
    g.ellipsoid(cx, rimY - 3, cz, Math.max(1.5, rRim - 1.7), 1.8, Math.max(1.5, rRim - 1.7), winePaint);
  }
}

function finishCulinaryPart2(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 13 Part 2 V3 Mastercraft Culinary & Banquet Builders (exact 0.006m pitch)
 * ========================================================================== */

// 1. c2_dish_casserole_mistfen_lotus_duck_soup (雾沼莲藕老鸭慢煨陶砂锅)
export function buildMistfenLotusDuckCasserole(id, ctx = {}) {
  const g = grid(76, 42, 62, DISH_V3_VS);
  const strawMat = dualMat('thatch', 0xc99c52, 'thatch', 0xa67b38, 2);
  const clayPot = dualMat('ashlar', 0x6e4730, 'tile', 0x8a5a3c, 4);
  const darkRim = paint('ashlar', 0x452b1c);
  const duckSoup = dualMat('glaze', 0xe6ac2e, 'glaze', 0xf4c95d, 3);
  const duckLeg = dualMat('glaze', 0xa84b1c, 'glaze', 0xc96a2b, 2);
  const lotusRoot = paint('endgrain', 0xf2e3d5);
  const celadon = paint('glaze', 0x9ec7b8);

  // Braided straw trivet pad (y = 0..4) + deep belly stoneware casserole pot (cx = 36, cz = 33, y = 4..24)
  lathe(g, 36, 33, [[0, 22], [2, 24], [4, 21]], strawMat);
  stampHollowVessel(g, {
    cx: 36,
    cz: 33,
    y0: 4,
    y1: 24,
    rx0: 17,
    rz0: 17,
    rx1: 22,
    rz1: 22,
    wall: 2.5,
    floor: 3,
    outer: clayPot,
    inner: darkRim,
    lip: darkRim,
  });
  for (const s of [-1, 1]) {
    strand(g, [[36 + s * 22, 19, 29], [36 + s * 27, 22, 33], [36 + s * 22, 19, 37]], darkRim, 1.5);
  }

  // Clear golden duck broth + braised duck legs, perforated lotus-root coins & ruby goji berries
  g.ellipsoid(36, 20, 33, 19.5, 2.5, 19.5, duckSoup);
  sweepTube(g, [[28, 21, 31], [23, 27, 26]], 4.4, 1.8, duckLeg);
  g.ellipsoid(22, 28, 25, 2.0, 2.0, 2.0, 0xf5ecd8);
  sweepTube(g, [[42, 21, 36], [48, 26, 41]], 4.2, 1.8, duckLeg);

  for (const [lx, lz] of [[35, 27], [32, 39], [42, 29]]) {
    g.ellipsoid(lx, 22, lz, 4.2, 1.4, 4.2, lotusRoot);
    for (const [px, pz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
      g.clear(lx + px, 23, lz + pz);
    }
  }
  for (const [gx, gz] of [[37, 34], [29, 35], [40, 39], [35, 43]]) {
    g.ellipsoid(gx, 22, gz, 1.4, 1.2, 1.4, gx % 2 === 0 ? 0xdc2626 : 0x2f855a);
  }

  // Celadon porcelain ladle resting on front lip + tilted clay lid leaning against rear trivet (y = 3..38)
  sweepTube(g, [[38, 22, 42], [47, 30, 54]], 1.4, 1.2, celadon);
  g.ellipsoid(37, 21, 40, 3.6, 1.6, 3.6, celadon);
  for (let i = 0; i <= 16; i += 1) {
    const ly = 3 + i * 2.0;
    const lz = 9 + i * 0.45;
    g.ellipsoid(36, ly, lz, 17 - Math.abs(i - 8) * 0.7, 1.6, 2.2, clayPot);
  }
  g.ellipsoid(36, 20, 9, 3.0, 3.0, 3.0, darkRim);

  return finishCulinaryPart2(id, g, ctx);
}

// 2. c2_dish_tankard_copperanvil_peat_malt_ale (铜砧泥煤烈性麦酒锻铜箍橡木大酒杯)
export function buildCopperanvilPeatMaltTankard(id, ctx = {}) {
  const g = grid(72, 58, 56, DISH_V3_VS);
  stampTrayBase(g, 4, 5, 67, 50, 4, 0x3b2618, 0x4b5563, 0xb87333);
  const oakStave = dualMat('timber', 0x6e4423, 'timber', 0x523118, 3);
  const brassHoop = paint('metal', 0xd69e36);
  const forgedIron = paint('metal', 0x3a414c);
  const creamFoam = dualMat('glaze', 0xfaf6ec, 'glaze', 0xede2c8, 2);
  const jerky = paint('glaze', 0x6e2019);
  const barley = paint('thatch', 0xd9a738);

  // Heavy stave-coopered oak beer tankard with 3 forged brass hoops & D-handle (cx = 28, cz = 28, y = 5..46)
  lathe(g, 28, 28, [[5, 14.5], [22, 13.8], [44, 12.8]], oakStave);
  for (const hy of [9, 24, 39]) {
    lathe(g, 28, 28, [[hy, 14.8 - (hy - 9) * 0.04], [hy + 2, 14.8 - (hy - 9) * 0.04]], brassHoop, 'metal_trim');
  }
  sweepTube(
    g,
    [[14, 38, 28], [6, 36, 28], [6, 15, 28], [14, 13, 28]],
    2.4,
    2.4,
    forgedIron,
    'metal_trim'
  );

  // Billowing overflowing stout foam head with cascading foam drips down the side (y = 38..54)
  g.ellipsoid(28, 46, 28, 13.5, 6.5, 13.5, creamFoam);
  g.ellipsoid(25, 50, 26, 8.5, 4.5, 8.5, creamFoam);
  g.ellipsoid(32, 49, 31, 7.5, 4.0, 7.5, creamFoam);
  sweepTube(g, [[38, 45, 35], [40, 34, 37]], 2.2, 1.2, creamFoam);

  // Side copper dish of smoked jerky strips & toasted malted barley sheaf
  stampHollowVessel(g, {
    cx: 53,
    cz: 25,
    y0: 5,
    y1: 11,
    rx0: 7,
    rz0: 8,
    rx1: 9.5,
    rz1: 10.5,
    wall: 1.5,
    floor: 2,
    outer: brassHoop,
    inner: jerky,
    lip: brassHoop,
    mat: 'metal_trim',
    lipMat: 'metal_trim',
  });
  for (const jz of [21, 25, 29]) {
    sweepTube(g, [[49, 11, jz], [58, 14, jz + 1]], 1.8, 1.5, jerky);
  }
  strand(g, [[42, 5, 42], [63, 9, 43]], barley, 1.4);

  return finishCulinaryPart2(id, g, ctx);
}

// 3. c2_dish_flagon_emeraldbough_elderflower_mead (翠枝接骨木花蜜酒藤缠琉璃执壶组)
export function buildEmeraldboughElderflowerFlagon(id, ctx = {}) {
  const g = grid(76, 64, 58, DISH_V3_VS);
  stampTrayBase(g, 4, 5, 71, 52, 3, 0x5e4328, 0x7d5c38, 0xcbd5e1);
  const emeraldGlass = dualMat('glaze', 0x1f8a65, 'glaze', 0x4cc99b, 3);
  const silverVine = paint('metal', 0xd4dde8);
  const honeyMead = paint('glaze', 0xf6c445);

  // Bulbous emerald-glass flagon wrapped in spiraling silver-vine filigree (cx = 25, cz = 28, y = 4..60)
  lathe(
    g,
    25,
    28,
    [
      [4, 9.5],
      [14, 14.5],
      [25, 13.5],
      [36, 6.2],
      [49, 4.0],
      [54, 5.8],
      [60, 2.0],
    ],
    emeraldGlass
  );
  // Spiraling silver vine & arched vine handle
  const vinePts = [];
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const y = 7 + t * 38;
    const rad = t < 0.55 ? 14.8 : 14.8 - (t - 0.55) * 19;
    const ang = t * Math.PI * 3.2;
    vinePts.push([25 + Math.cos(ang) * rad, y, 28 + Math.sin(ang) * rad]);
  }
  sweepTube(g, vinePts, 1.3, 1.0, silverVine, 'metal_trim');
  sweepTube(g, [[19, 48, 28], [10, 36, 28], [13, 19, 28]], 1.8, 1.6, silverVine, 'metal_trim');

  // Two petal-rimmed stemmed goblets + elderflower honeycomb saucer
  stampCrystalGoblet(g, 50, 20, 4, 18, 32, 6.2, emeraldGlass, honeyMead);
  stampCrystalGoblet(g, 58, 34, 4, 18, 32, 6.2, emeraldGlass, honeyMead);

  stampHollowVessel(g, {
    cx: 43,
    cz: 42,
    y0: 4,
    y1: 9,
    rx0: 5.5,
    rz0: 5.5,
    rx1: 7.5,
    rz1: 7.5,
    wall: 1.4,
    floor: 2,
    outer: paint('ashlar', 0xf8fafc),
    inner: honeyMead,
    lip: silverVine,
    lipMat: 'metal_trim',
  });
  g.box(40, 8, 40, 46, 12, 44, honeyMead);
  for (const [fx, fz] of [[39, 44], [47, 41], [43, 46]]) {
    g.ellipsoid(fx, 11, fz, 2.0, 1.6, 2.0, 0xfefce8);
  }

  return finishCulinaryPart2(id, g, ctx);
}

// 4. c5_cul_copper_pot_beef_root_hot_stew (红铜双耳牛腩根茎热炖锅)
export function buildCopperPotBeefRootHotStew(id, ctx = {}) {
  const g = grid(76, 34, 60, DISH_V3_VS);
  stampTrayBase(g, 6, 6, 69, 53, 3, 0x5c3b22, 0x7a5132);
  const copper = dualMat('metal', 0xc86432, 'metal', 0xe08248, 3);
  const brass = paint('metal', 0xd9a63a);
  const stewGravy = dualMat('glaze', 0x6e2216, 'glaze', 0x8f331e, 3);
  const beefCube = dualMat('glaze', 0x4d1912, 'glaze', 0x75291d, 2);
  const carrot = paint('glaze', 0xea580c);
  const potato = paint('glaze', 0xeab308);
  const herb = paint('thatch', 0x2f855a);

  // Hand-hammered twin-ear copper braising pot (cx = 38, cz = 30, y = 4..21)
  stampHollowVessel(g, {
    cx: 38,
    cz: 30,
    y0: 4,
    y1: 21,
    rx0: 21,
    rz0: 17,
    rx1: 25,
    rz1: 20,
    wall: 2.3,
    floor: 3,
    outer: copper,
    inner: brass,
    lip: brass,
    mat: 'metal_trim',
    lipMat: 'metal_trim',
  });
  for (const s of [-1, 1]) {
    strand(
      g,
      [[38 + s * 25, 17, 25], [38 + s * 31, 21, 30], [38 + s * 25, 17, 35]],
      brass,
      1.4,
      'metal_trim'
    );
  }

  // Rich mahogany beef gravy + mounded braised beef brisket cubes, carrots, baby potatoes & rosemary
  g.ellipsoid(38, 18, 30, 22, 2.5, 17, stewGravy);
  for (const [bx, by, bz] of [[31, 22, 28], [43, 23, 27], [37, 24, 34], [30, 21, 36], [46, 21, 34]]) {
    g.box(bx - 4, by - 3, bz - 3, bx + 4, by + 3, bz + 3, beefCube);
  }
  for (const [cx, cz, col] of [
    [25, 27, carrot],
    [38, 22, potato],
    [49, 28, carrot],
    [42, 39, potato],
    [26, 33, potato],
    [35, 29, 0xf5efe6],
  ]) {
    g.ellipsoid(cx, 22, cz, 3.4, 2.8, 3.2, col);
  }
  strand(g, [[29, 26, 27], [38, 29, 31], [47, 26, 33]], herb, 1.1);

  return finishCulinaryPart2(id, g, ctx);
}

// 5. c5_cul_silver_platter_herb_roast_goose (錾花银盘香草蜜烤整肥鹅)
export function buildSilverPlatterHerbRoastGoose(id, ctx = {}) {
  const g = grid(82, 34, 62, DISH_V3_VS);
  const silver = dualMat('metal', 0xcbd5e1, 'metal', 0x94a3b8, 4);
  const gooseGlaze = dualMat('glaze', 0x993216, 'glaze', 0xc95a22, 3);
  const apple = paint('glaze', 0xdc2626);
  const lemon = paint('glaze', 0xfacc15);
  const gravy = paint('glaze', 0x6e2614);

  // Foliate-scroll oval sterling-silver banquet platter (y = 0..6, floor = 3)
  stampHollowVessel(g, {
    cx: 41,
    cz: 31,
    y0: 0,
    y1: 6,
    rx0: 29,
    rz0: 19,
    rx1: 35,
    rz1: 24,
    wall: 2.5,
    floor: 3,
    outer: silver,
    inner: silver,
    lip: silver,
    mat: 'metal_trim',
    lipMat: 'metal_trim',
  });
  for (const s of [-1, 1]) {
    strand(g, [[41 + s * 35, 5, 26], [41 + s * 39, 7, 31], [41 + s * 35, 5, 36]], silver, 1.3, 'metal_trim');
  }

  // Plump honey-herb lacquered roast goose with lemon-herb stuffing & paper-frilled drumsticks (y = 2..29)
  g.ellipsoid(37, 14, 29, 17, 11.5, 12, gooseGlaze);
  g.ellipsoid(53, 12, 29, 4.0, 3.6, 4.0, lemon);
  strand(g, [[52, 13, 27], [57, 16, 31]], paint('thatch', 0x2f855a), 1.0);
  for (const s of [-1, 1]) {
    g.ellipsoid(35, 13, 29 + s * 11, 9.5, 4.8, 3.0, gooseGlaze);
    sweepTube(g, [[45, 16, 29 + s * 8], [57, 25, 29 + s * 5]], 4.4, 2.0, gooseGlaze);
    g.ellipsoid(59, 27, 29 + s * 5, 2.6, 2.6, 2.6, paint('silk', 0xf8fafc));
  }

  // Ring of roasted apples & shallots + miniature silver gravy boat on front platter bed
  for (const [ax, az, col] of [[18, 24, apple], [18, 36, 0xeab308], [30, 15, apple], [49, 16, 0xeab308], [62, 27, apple]]) {
    g.ellipsoid(ax, 6, az, 3.8, 3.4, 3.8, col);
  }
  stampHollowVessel(g, {
    cx: 43,
    cz: 46,
    y0: 2,
    y1: 10,
    rx0: 6.0,
    rz0: 3.8,
    rx1: 8.2,
    rz1: 5.0,
    wall: 1.5,
    floor: 2,
    outer: silver,
    inner: gravy,
    lip: silver,
    mat: 'metal_trim',
    lipMat: 'metal_trim',
  });

  return finishCulinaryPart2(id, g, ctx);
}

// 6. c5_cul_wicker_basket_orchard_fruit_grapes (庄园丰收果园葡萄鲜果柳编篮)
export function buildWickerBasketOrchardFruitGrapes(id, ctx = {}) {
  const g = grid(70, 54, 58, DISH_V3_VS);
  const wicker = dualMat('thatch', 0xb88444, 'timber', 0x8c5d2b, 2);
  const linen = paint('silk', 0xf4eee1);
  const purpleGrape = paint('glaze', 0x4c1d6e);
  const greenGrape = paint('glaze', 0x84cc16);
  const redApple = paint('glaze', 0xdc2626);
  const honeyPear = paint('glaze', 0xeab308);

  // Woven willow harvest basket + tall arched twisted-wicker overhead carry handle (y = 0..50)
  stampHollowVessel(g, {
    cx: 35,
    cz: 29,
    y0: 0,
    y1: 19,
    rx0: 21,
    rz0: 16,
    rx1: 28,
    rz1: 22,
    wall: 2.6,
    floor: 3,
    outer: wicker,
    inner: linen,
    lip: paint('timber', 0x6e441f),
  });
  g.ellipsoid(35, 13, 29, 24, 5, 18, linen);
  sweepTube(
    g,
    [[35, 18, 8], [35, 44, 13], [35, 50, 29], [35, 44, 45], [35, 18, 50]],
    2.2,
    2.0,
    wicker
  );

  // Orchard apples, tapered honey-pears, figs & cascading purple/green grape clusters spilling over rim
  for (const [ax, ay, az, col] of [
    [25, 22, 23, redApple],
    [44, 22, 24, honeyPear],
    [35, 24, 28, redApple],
    [28, 21, 35, 0x581c87],
  ]) {
    g.ellipsoid(ax, ay, az, 5.4, 5.2, 5.4, col);
    strand(g, [[ax, ay + 5, az], [ax + 1, ay + 8, az]], paint('timber', 0x4a2e16), 0.8);
  }
  // Cascading purple grape cluster (front-left) & jade-green grape cluster (front-right)
  for (let i = 0; i < 14; i += 1) {
    const gx = 20 + (i % 3) * 3;
    const gy = 22 - Math.floor(i / 3) * 2.5;
    const gz = 39 + Math.floor(i / 4) * 2.5;
    g.ellipsoid(gx, gy, gz, 2.4, 2.4, 2.4, purpleGrape);
  }
  for (let i = 0; i < 12; i += 1) {
    const gx = 44 + (i % 3) * 3;
    const gy = 22 - Math.floor(i / 3) * 2.3;
    const gz = 37 + Math.floor(i / 4) * 2.5;
    g.ellipsoid(gx, gy, gz, 2.3, 2.3, 2.3, greenGrape);
  }

  return finishCulinaryPart2(id, g, ctx);
}

// 7. c5_cul_ruby_claret_carafe_twin_goblets (宝石红陈酿醒酒水晶壶配双高脚杯)
export function buildRubyClaretCarafeTwinGoblets(id, ctx = {}) {
  const g = grid(76, 60, 58, DISH_V3_VS);
  stampTrayBase(g, 4, 5, 71, 52, 4, 0x422817, 0x633c22, 0xd4a13a);
  const crystal = paint('glaze', 0xe2f1f8);
  const rubyClaret = dualMat('glaze', 0x7f1d1d, 'glaze', 0xb91c1c, 3);
  const brieCheese = paint('endgrain', 0xf7f1dc);

  // Wide-bellied crystal claret decanter filled with deep ruby vintage wine (cx = 24, cz = 27, y = 5..56)
  lathe(
    g,
    24,
    27,
    [
      [5, 10],
      [13, 16.5],
      [21, 15.5],
      [31, 6.5],
      [44, 3.6],
      [51, 5.8],
      [56, 2.4],
    ],
    crystal
  );
  lathe(g, 24, 27, [[7, 13.5], [15, 14.8], [21, 12.0]], rubyClaret);

  // Twin stemmed crystal claret goblets + wine-stained cork + white brie & grape saucer
  stampCrystalGoblet(g, 51, 20, 5, 19, 35, 6.8, crystal, rubyClaret);
  stampCrystalGoblet(g, 58, 36, 5, 19, 35, 6.8, crystal, rubyClaret);
  sweepTube(g, [[37, 6, 17], [42, 6, 21]], 2.2, 2.2, paint('timber', 0xb88b58));

  stampHollowVessel(g, {
    cx: 41,
    cz: 41,
    y0: 5,
    y1: 9,
    rx0: 6,
    rz0: 6,
    rx1: 8.5,
    rz1: 8.5,
    wall: 1.4,
    floor: 2,
    outer: paint('ashlar', 0x374151),
    inner: brieCheese,
    lip: paint('metal', 0xd4a13a),
    lipMat: 'metal_trim',
  });
  g.box(37, 8, 39, 44, 13, 44, brieCheese);
  g.ellipsoid(45, 10, 39, 2.2, 2.2, 2.2, rubyClaret);

  return finishCulinaryPart2(id, g, ctx);
}

// 8. c5_cul_castiron_skillet_sausage_butter_mash (铸铁长柄煎锅盘肠配黄油土豆泥)
export function buildCastironSkilletSausageButterMash(id, ctx = {}) {
  const g = grid(80, 26, 56, DISH_V3_VS);
  const castIron = dualMat('metal', 0x262a33, 'ashlar', 0x383e4a, 3);
  const burlapGrip = paint('thatch', 0xa87e4b);
  const sausage = (x, y, z) =>
    ((x + z) % 6 === 0)
      ? paint('glaze', 0x3d1610)(x, y, z)
      : paint('glaze', 0x9e3620)(x, y, z);
  const mash = dualMat('glaze', 0xf5e1a4, 'ashlar', 0xebd084, 2);
  const butter = paint('glaze', 0xfacc15);

  // Heavy black cast-iron round skillet (cx = 30, cz = 28, y = 0..11) + burlap-wrapped long handle to x = 76
  stampHollowVessel(g, {
    cx: 30,
    cz: 28,
    y0: 0,
    y1: 11,
    rx0: 22,
    rz0: 21,
    rx1: 25,
    rz1: 24,
    wall: 2.6,
    floor: 3,
    outer: castIron,
    inner: castIron,
    lip: castIron,
    mat: 'metal_trim',
    lipMat: 'metal_trim',
  });
  sweepTube(g, [[53, 8, 28], [62, 10, 28]], 3.0, 2.6, castIron, 'metal_trim');
  sweepTube(g, [[62, 10, 28], [76, 12, 28]], 3.2, 2.8, burlapGrip);

  // Coiled grilled Cumberland pork sausage spiral on left/front half of skillet (y = 3..16)
  const coilPts = [];
  for (let i = 0; i <= 26; i += 1) {
    const a = i * 0.46;
    const rad = 2.5 + i * 0.48;
    coilPts.push([24 + Math.cos(a) * rad, 8, 28 + Math.sin(a) * rad]);
  }
  sweepTube(g, coilPts, 3.6, 3.2, sausage);

  // Whipped creamy mashed-potato volcano mound + melting golden butter pat & scallions (cx = 39, cz = 25, y = 4..22)
  g.ellipsoid(39, 12, 25, 10.5, 9.0, 10.5, mash);
  g.box(37, 19, 23, 42, 22, 27, butter);
  for (const [sx, sz] of [[36, 26], [42, 22], [40, 29], [34, 22]]) {
    g.set(sx, 19, sz, 0x2f855a);
  }

  return finishCulinaryPart2(id, g, ctx);
}

// 9. c5_cul_two_tier_porcelain_berry_scone_stand (双层描金白瓷野莓司康下午茶架)
export function buildTwoTierPorcelainBerrySconeStand(id, ctx = {}) {
  const g = grid(62, 66, 62, DISH_V3_VS);
  const porcelain = paint('ashlar', 0xf6f7fa);
  const brass = paint('metal', 0xd9a638);
  const scone = dualMat('glaze', 0xd99438, 'tile', 0xf2c97d, 2);
  const cream = paint('glaze', 0xfffbeb);
  const berryRed = paint('glaze', 0xdc2626);
  const berryBlue = paint('glaze', 0x312e81);

  // Footed base, lower scalloped gold-rimmed tier (y = 0..10, r = 27) & upper tier (y = 32..37, r = 20)
  lathe(g, 31, 31, [[0, 13], [3, 10], [6, 26], [8, 27]], porcelain);
  lathe(g, 31, 31, [[8, 27.5], [9, 27.5]], brass, 'metal_trim');
  lathe(g, 31, 31, [[32, 18], [35, 20]], porcelain);
  lathe(g, 31, 31, [[35, 20.5], [36, 20.5]], brass, 'metal_trim');

  // Turned brass center spindle column (y = 8..54) + top brass finger-carry loop (y = 54..63)
  lathe(
    g,
    31,
    31,
    [
      [8, 3.5],
      [19, 2.2],
      [22, 3.8],
      [33, 2.5],
      [46, 2.0],
      [53, 3.2],
    ],
    brass,
    'metal_trim'
  );
  sweepTube(
    g,
    [[31, 53, 27], [31, 61, 26], [31, 63, 31], [31, 61, 36], [31, 53, 35]],
    1.5,
    1.5,
    brass,
    'metal_trim'
  );

  // Lower tier: 4 split golden scones with clotted cream & jam + 2 porcelain jam/cream ramekins
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + 0.35;
    const sx = Math.round(31 + Math.cos(a) * 16);
    const sz = Math.round(31 + Math.sin(a) * 16);
    g.ellipsoid(sx, 12, sz, 5.2, 4.5, 5.2, scone);
    g.ellipsoid(sx, 14, sz, 4.8, 1.5, 4.8, cream);
    g.ellipsoid(sx, 16, sz, 2.6, 1.4, 2.6, berryRed);
  }
  for (const s of [-1, 1]) {
    lathe(g, 31 + s * 15, 31 - s * 4, [[8, 3.8], [15, 4.2]], porcelain);
    g.ellipsoid(31 + s * 15, 15, 31 - s * 4, 3.2, 1.2, 3.2, s > 0 ? berryRed : cream);
  }

  // Upper tier: 4 wild-berry tarts topped with glazed strawberries, raspberries & blueberries
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2;
    const tx = Math.round(31 + Math.cos(a) * 11);
    const tz = Math.round(31 + Math.sin(a) * 11);
    lathe(g, tx, tz, [[36, 3.8], [40, 4.8]], scone);
    g.ellipsoid(tx, 42, tz, 2.8, 3.0, 2.8, berryRed);
    g.ellipsoid(tx + 2, 41, tz + 1, 1.6, 1.6, 1.6, berryBlue);
    g.ellipsoid(tx - 2, 41, tz - 1, 1.6, 1.6, 1.6, berryBlue);
  }

  return finishCulinaryPart2(id, g, ctx);
}

// 10. c5_cul_bamboo_steamer_crab_roe_soup_buns (青竹蒸笼金黄蟹粉灌汤小笼包)
export function buildBambooSteamerCrabRoeSoupBuns(id, ctx = {}) {
  const g = grid(78, 38, 64, DISH_V3_VS);
  const bamboo = dualMat('thatch', 0xc99c56, 'timber', 0xad7e3b, 3);
  const bambooHoop = paint('timber', 0x734b22);
  const lotusPad = paint('silk', 0x2d7a3e);
  const bunDough = dualMat('glaze', 0xf7f2e6, 'ashlar', 0xe8dec8, 2);
  const crabRoe = paint('glaze', 0xf97316);

  // Round woven bamboo steamer basket (cx = 34, cz = 33, y = 0..17) + perforated lotus-leaf liner
  stampHollowVessel(g, {
    cx: 34,
    cz: 33,
    y0: 0,
    y1: 17,
    rx0: 25,
    rz0: 25,
    rx1: 25,
    rz1: 25,
    wall: 2.6,
    floor: 4,
    outer: bamboo,
    inner: bamboo,
    lip: bambooHoop,
  });
  lathe(g, 34, 33, [[7, 25.5], [9, 25.5]], bambooHoop);
  g.ellipsoid(34, 8, 33, 21.5, 1.5, 21.5, lotusPad);

  // 6 plump 18-pleat soup dumplings (`xiaolongbao`) oozing golden-orange crab-roe oil at the crown
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    const bx = Math.round(34 + Math.cos(a) * 12.5);
    const bz = Math.round(33 + Math.sin(a) * 12.5);
    g.ellipsoid(bx, 13, bz, 5.8, 4.8, 5.8, bunDough);
    lathe(g, bx, bz, [[16, 3.6], [19, 1.8]], bunDough);
    g.ellipsoid(bx, 19, bz, 1.8, 1.4, 1.8, crabRoe);
  }

  // Leaning woven bamboo steamer dome lid on right-rear + ginger-vinegar dipping saucer on front wooden mat
  for (let i = 0; i <= 15; i += 1) {
    const ly = 2 + i * 2.1;
    const lx = 60 + i * 0.4;
    g.ellipsoid(lx, ly, 26, 2.2, 1.8, 17 - Math.abs(i - 7.5) * 0.8, i % 4 === 0 ? bambooHoop : bamboo);
  }
  g.box(52, 0, 38, 72, 3, 56, bambooHoop);
  stampHollowVessel(g, {
    cx: 62,
    cz: 47,
    y0: 3,
    y1: 9,
    rx0: 5.5,
    rz0: 5.5,
    rx1: 7.5,
    rz1: 7.5,
    wall: 1.5,
    floor: 2,
    outer: paint('ashlar', 0xf8fafc),
    inner: paint('glaze', 0x3b1d14),
    lip: paint('ashlar', 0xf8fafc),
  });
  strand(g, [[60, 8, 46], [64, 9, 48]], 0xfacc15, 0.8);

  return finishCulinaryPart2(id, g, ctx);
}

// 11. c5_cul_oak_board_aged_cheese_cured_ham (橡木熟食拼盘陈年奶酪与风干火腿)
export function buildOakBoardAgedCheeseCuredHam(id, ctx = {}) {
  const g = grid(80, 28, 56, DISH_V3_VS);
  const oakBoard = dualMat('timber', 0x7d512d, 'timber', 0x633e20, 4);
  const cheesePaste = paint('glaze', 0xf6c945);
  const cheeseRind = paint('ashlar', 0xb87e1e);
  const curedHam = (x, y, z) =>
    ((x + y) % 5 === 0)
      ? paint('glaze', 0xf5e6d8)(x, y, z)
      : paint('glaze', 0xa8232c)(x, y, z);
  const steel = paint('metal', 0xcbd5e1);

  // Thick rustic paddle-handled oak charcuterie board (x = 4..64 board + x = 64..76 handle, y = 0..5)
  g.box(4, 0, 6, 64, 5, 49, oakBoard);
  g.box(64, 1, 22, 76, 4, 33, oakBoard);
  g.clearBox(70, 0, 26, 73, 5, 29);

  // Aged golden hard-cheese wheel with cut wedge missing + cut wedge slice resting alongside (y = 6..24)
  for (let y = 6; y <= 23; y += 1) {
    for (let dz = -13; dz <= 13; dz += 1) {
      for (let dx = -13; dx <= 13; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > 169) continue;
        if (dx > 1 && dz > 0 && dz < dx * 1.1) continue;
        const isRind = d2 > 132 || y === 23;
        g.set(22 + dx, y, 24 + dz, (isRind ? cheeseRind : cheesePaste)(22 + dx, y, 24 + dz));
      }
    }
  }
  // Cut cheese wedge on board
  for (let i = 0; i <= 10; i += 1) {
    g.box(31 + i, 6, 36, 32 + i, 12, 36 + Math.max(1, Math.floor(i * 0.7)), cheesePaste);
  }

  // Folded ruffled ribbons of marbled dry-cured prosciutto ham + green olives, walnuts & cheese knife
  for (let f = 0; f < 3; f += 1) {
    const zBase = 14 + f * 9;
    drape(
      g,
      14,
      8,
      (u, v) => [
        42 + u,
        6 + Math.round(Math.abs(Math.sin(u * 0.55)) * 7),
        zBase + v,
      ],
      curedHam
    );
  }
  for (const [ox, oz, col] of [[37, 15, 0x4d7c0f], [39, 20, 0x4d7c0f], [14, 41, 0x784820], [20, 42, 0x784820]]) {
    g.ellipsoid(ox, 8, oz, 2.4, 2.0, 2.4, col);
  }
  sweepTube(g, [[43, 7, 43], [52, 7, 43]], 1.6, 1.6, paint('timber', 0x3f2514));
  g.box(52, 6, 41, 62, 8, 45, steel, 'metal_trim');

  return finishCulinaryPart2(id, g, ctx);
}

// 12. c5_cul_earthen_stove_spiced_mulled_wine (红泥小火炉温香料热红酒陶壶组)
export function buildEarthenStoveSpicedMulledWine(id, ctx = {}) {
  const g = grid(72, 52, 58, DISH_V3_VS);
  stampTrayBase(g, 4, 5, 67, 52, 3, 0x3b3532, 0x524c48, 0xc87d32);
  const redClay = dualMat('ashlar', 0x9e3b24, 'tile', 0xb84e32, 3);
  const chestnutPot = dualMat('glaze', 0x5c2618, 'glaze', 0x7d3622, 3);
  const mulledWine = paint('glaze', 0x881337);
  const embers = dualMat('glaze', 0xff4d00, 'glaze', 0xffb703, 2);

  // Red-clay charcoal wind-brazier stove with front draft doorway & glowing red charcoal embers (cx = 26, cz = 28, y = 4..24)
  stampHollowVessel(g, {
    cx: 26,
    cz: 28,
    y0: 4,
    y1: 23,
    rx0: 12,
    rz0: 12,
    rx1: 15,
    rz1: 15,
    wall: 2.8,
    floor: 3,
    outer: redClay,
    inner: redClay,
    lip: redClay,
  });
  g.clearBox(22, 7, 38, 30, 16, 45);
  g.ellipsoid(26, 9, 28, 10, 3.2, 10, embers);

  // Iron stove grate + chestnut-glazed mulled-wine pot resting solidly atop stove rim (y = 22..48)
  lathe(g, 26, 28, [[22, 15.5], [23, 14.5]], paint('metal', 0x3b424d), 'metal_trim');
  stampHollowVessel(g, {
    cx: 26,
    cz: 28,
    y0: 23,
    y1: 44,
    rx0: 13,
    rz0: 13,
    rx1: 14,
    rz1: 14,
    wall: 2.2,
    floor: 3,
    outer: chestnutPot,
    inner: mulledWine,
    lip: paint('metal', 0xc88a32),
    lipMat: 'metal_trim',
  });
  g.ellipsoid(26, 40, 28, 11.5, 2.5, 11.5, mulledWine);
  sweepTube(g, [[13, 39, 28], [7, 33, 28], [13, 27, 28]], 1.8, 1.8, chestnutPot);
  g.ellipsoid(24, 42, 27, 4.5, 1.2, 4.5, 0xf97316);
  sweepTube(g, [[28, 41, 30], [34, 48, 33]], 1.3, 1.2, paint('timber', 0x6e3b1e));

  // Two double-ear earthenware mulled-wine mugs on right half of hearth tray
  for (const [mx, mz] of [[52, 21], [54, 38]]) {
    stampHollowVessel(g, {
      cx: mx,
      cz: mz,
      y0: 4,
      y1: 17,
      rx0: 5.5,
      rz0: 5.5,
      rx1: 6.5,
      rz1: 6.5,
      wall: 1.5,
      floor: 2,
      outer: chestnutPot,
      inner: mulledWine,
      lip: chestnutPot,
    });
    g.ellipsoid(mx, 14, mz, 4.8, 1.8, 4.8, mulledWine);
  }

  return finishCulinaryPart2(id, g, ctx);
}

// 13. c5_cul_campfire_rack_grilled_trout_skewers (野营木叉斜插炭烤鲜溪鳟鱼排)
export function buildCampfireRackGrilledTroutSkewers(id, ctx = {}) {
  const g = grid(78, 46, 62, DISH_V3_VS);
  const slateBase = paint('ashlar', 0x373f47);
  const cobble = dualMat('ashlar', 0x68707a, 'tile', 0x828a94, 3);
  const embers = dualMat('glaze', 0xea580c, 'glaze', 0xfacc15, 2);
  const ash = paint('ashlar', 0x27272a);
  const woodRack = paint('timber', 0x5c3a21);
  const bambooSkewer = paint('timber', 0xc9a259);
  const troutSkin = (x, y, z) =>
    ((x + y) % 6 === 0)
      ? paint('glaze', 0x451a03)(x, y, z)
      : paint('scale', 0xd98a2b)(x, y, z);

  // River-cobble campfire ring & glowing wood-ember hearth bed (y = 0..10)
  g.box(4, 0, 5, 73, 4, 56, slateBase);
  g.ellipsoid(36, 6, 31, 24, 3.2, 18, ash);
  g.ellipsoid(36, 8, 31, 17, 2.5, 12, embers);
  for (let a = 0; a < 12; a += 1) {
    const ang = (a * Math.PI) / 6;
    g.ellipsoid(36 + Math.cos(ang) * 23, 6, 31 + Math.sin(ang) * 17, 4.5, 3.2, 4.2, cobble);
  }

  // Y-forked wooden camp spit-rack on rear side of fire pit (z = 13, y = 4..28)
  for (const fx of [16, 56]) {
    sweepTube(g, [[fx, 4, 15], [fx, 25, 15]], 2.2, 2.0, woodRack);
    sweepTube(g, [[fx, 21, 15], [fx - 3, 28, 15]], 1.5, 1.2, woodRack);
    sweepTube(g, [[fx, 21, 15], [fx + 3, 28, 15]], 1.5, 1.2, woodRack);
  }
  sweepTube(g, [[13, 24, 15], [59, 24, 15]], 1.8, 1.8, woodRack);

  // Three angled bamboo skewers piercing whole crispy char-grilled brook trouts leaning over the coals (y = 5..42)
  for (const sx of [24, 36, 48]) {
    sweepTube(g, [[sx, 5, 48], [sx, 26, 26], [sx, 41, 10]], 1.1, 0.9, bambooSkewer);
    // Whole arched grilled brook trout body + tail fin along skewer
    sweepTube(
      g,
      [[sx, 14, 39], [sx, 24, 28], [sx, 33, 19]],
      3.2,
      4.6,
      troutSkin
    );
    strand(g, [[sx - 3, 12, 41], [sx, 15, 38], [sx + 3, 12, 41]], troutSkin, 1.2);
  }

  // Side flat stone garnish plate with coarse sea-salt mound & fresh lime wedges
  g.ellipsoid(63, 6, 44, 8.5, 2.2, 7.5, cobble);
  g.ellipsoid(61, 8, 43, 3.5, 2.0, 3.5, 0xf1f5f9);
  g.ellipsoid(66, 9, 46, 3.2, 2.6, 2.4, paint('glaze', 0x65a30d));

  return finishCulinaryPart2(id, g, ctx);
}

export const PART2_CULINARY_V3_CONFIGS = Object.freeze({
  c2_dish_casserole_mistfen_lotus_duck_soup: {
    build: buildMistfenLotusDuckCasserole,
    span: [57, 37, 52],
  },
  c2_dish_tankard_copperanvil_peat_malt_ale: {
    build: buildCopperanvilPeatMaltTankard,
    span: [64, 55, 46],
  },
  c2_dish_flagon_emeraldbough_elderflower_mead: {
    build: buildEmeraldboughElderflowerFlagon,
    span: [68, 61, 48],
  },
  c5_cul_copper_pot_beef_root_hot_stew: {
    build: buildCopperPotBeefRootHotStew,
    span: [65, 31, 48],
  },
  c5_cul_silver_platter_herb_roast_goose: {
    build: buildSilverPlatterHerbRoastGoose,
    span: [81, 30, 49],
  },
  c5_cul_wicker_basket_orchard_fruit_grapes: {
    build: buildWickerBasketOrchardFruitGrapes,
    span: [57, 53, 47],
  },
  c5_cul_ruby_claret_carafe_twin_goblets: {
    build: buildRubyClaretCarafeTwinGoblets,
    span: [68, 57, 48],
  },
  c5_cul_castiron_skillet_sausage_butter_mash: {
    build: buildCastironSkilletSausageButterMash,
    span: [74, 23, 49],
  },
  c5_cul_two_tier_porcelain_berry_scone_stand: {
    build: buildTwoTierPorcelainBerrySconeStand,
    span: [55, 65, 55],
  },
  c5_cul_bamboo_steamer_crab_roe_soup_buns: {
    build: buildBambooSteamerCrabRoeSoupBuns,
    span: [64, 36, 51],
  },
  c5_cul_oak_board_aged_cheese_cured_ham: {
    build: buildOakBoardAgedCheeseCuredHam,
    span: [73, 24, 44],
  },
  c5_cul_earthen_stove_spiced_mulled_wine: {
    build: buildEarthenStoveSpicedMulledWine,
    span: [64, 50, 48],
  },
  c5_cul_campfire_rack_grilled_trout_skewers: {
    build: buildCampfireRackGrilledTroutSkewers,
    span: [70, 42, 52],
  },
});

export function upgradePart2CulinaryEntry(entry) {
  const cfg = PART2_CULINARY_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, DISH_V3_VS, cfg.span);
}
