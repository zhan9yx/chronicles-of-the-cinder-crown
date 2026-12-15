/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 03 (Carbon-05): Part 1 / 2 V3 Mastercraft Rework (16 Entries)
 * for `pack_c6_camp_feasts_and_tavern_dishes`.
 *
 * Covers 8 campfire cookware & tavern drinkware sets + 8 signature roasts & seafood platters:
 *   1. `c6_feast_cast_iron_camp_cauldron`
 *   2. `c6_feast_hand_crank_roast_spit`
 *   3. `c6_feast_stew_terracotta_pot`
 *   4. `c6_feast_three_tier_flatbread_rack`
 *   5. `c6_feast_mud_sealed_fruit_wine_jar`
 *   6. `c6_feast_long_spout_copper_teapot`
 *   7. `c6_feast_charcoal_fish_grill_net`
 *   8. `c6_feast_oak_malt_ale_keg`
 *   9. `c6_feast_salted_cod_fillet_steak`
 *  10. `c6_feast_honey_glazed_boar_ribs`
 *  11. `c6_feast_garlic_roasted_shrimp_tails`
 *  12. `c6_feast_crispy_skin_whole_roast_chicken`
 *  13. `c6_feast_black_pepper_thick_steak`
 *  14. `c6_feast_smoked_salmon_platter`
 *  15. `c6_feast_crispy_roast_goose_leg`
 *  16. `c6_feast_pan_seared_river_trout`
 */

import {
  finish,
  grid,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_IRON = 'hammered_iron';
const MAT_EMBER = 'emissive_ember';

/* ============================================================================
 * Quantized Directional Culinary & Cookware Surface Painters
 * ========================================================================== */

const M = {
  // Metals & Stoneware
  castIron: paint('metal', 0x2b2e36),
  wroughtIron: paint('metal', 0x454b56),
  steelBright: paint('metal', 0x7f8896),
  copperBody: paint('metal', 0xb85e30),
  copperBright: paint('metal', 0xd97e46),
  brassGold: paint('metal', 0xd19c3e),
  brassLight: paint('metal', 0xe8be62),
  pewter: paint('metal', 0x8b94a1),

  // Stones, Hearth & Charcoal
  hearthStone: paint('ashlar', 0x676a72),
  darkBasalt: paint('ashlar', 0x3b3e46),
  slatePlate: paint('tile', 0x2f343c),
  redBrick: paint('ashlar', 0x8d4632),
  charcoal: paint('ashlar', 0x201e1c),
  emberRed: paint('glaze', 0xd63b18),
  emberOrange: paint('glaze', 0xf5761e),
  emberGold: paint('glaze', 0xffc43d),

  // Woods, Wicker & Rope
  oakDark: paint('timber', 0x4e3320),
  oakWarm: paint('timber', 0x7a5132),
  oakHoney: paint('timber', 0xa67448),
  oakEndgrain: paint('endgrain', 0xb88655),
  walnutDark: paint('timber', 0x3d2618),
  strawRope: paint('thatch', 0xc9a35e),
  strawPale: paint('thatch', 0xdfc184),

  // Ceramics & Porcelain
  terracotta: paint('plaster', 0x9e5034),
  terracottaDark: paint('tile', 0x753823),
  ochreClay: paint('plaster', 0xc99c62),
  porcelain: paint('plaster', 0xf0ede6),
  porcelainShadow: paint('tile', 0xd4d0c5),
  cobaltRim: paint('glaze', 0x2d548a),
  celadon: paint('glaze', 0x88b09d),
  celadonDeep: paint('tile', 0x628a78),
  crimsonSilk: paint('silk', 0xa6262c),
  cinnabarWax: paint('glaze', 0xd42c24),

  // Meats, Roasts & Poultry Glazes
  searBark: paint('glaze', 0x422215),
  roastMahogany: paint('glaze', 0x78391d),
  amberGlaze: paint('glaze', 0xb86222),
  crispyGold: paint('glaze', 0xdc902c),
  honeyLacquer: paint('glaze', 0xe89e24),
  meatRosy: paint('glaze', 0xd86666),
  meatRuby: paint('glaze', 0xa8363a),
  fatCream: paint('glaze', 0xf0e3cc),
  boneIvory: paint('plaster', 0xf2ece0),

  // Seafood & Fish
  codWhite: paint('glaze', 0xf5f2e8),
  codFlake: paint('plaster', 0xe6dfc9),
  salmonCoral: paint('glaze', 0xe86e4c),
  salmonDeep: paint('glaze', 0xc94e32),
  salmonBlush: paint('glaze', 0xf4a88e),
  salmonFat: paint('plaster', 0xf7e6da),
  shrimpRed: paint('glaze', 0xdc4426),
  shrimpTangerine: paint('glaze', 0xf27a3a),
  troutOlive: paint('scale', 0x697349),
  troutSilver: paint('scale', 0xa6b2b8),
  troutGoldSkin: paint('scale', 0xc98b38),

  // Breads, Broths, Cheeses & Garnishes
  breadCrust: paint('glaze', 0xc48234),
  breadDeep: paint('glaze', 0x854b1e),
  breadCrumb: paint('plaster', 0xf0e0b8),
  ryeDark: paint('timber', 0x573d28),
  goldenBroth: paint('glaze', 0xd99b38),
  creamSoup: paint('glaze', 0xefe4ca),
  wineRuby: paint('glaze', 0x7d1c28),
  pepperSauce: paint('glaze', 0x4a2618),
  aleFoam: paint('plaster', 0xf5f2ea),
  butterPat: paint('glaze', 0xf7da64),
  creamCheese: paint('plaster', 0xf6f3eb),

  // Vegetables, Fruits & Herbs
  carrot: paint('glaze', 0xe36b26),
  potatoGold: paint('glaze', 0xd9ad5b),
  redCabbage: paint('silk', 0x732458),
  cabbageMagenta: paint('glaze', 0x9c326e),
  purpleOnion: paint('glaze', 0x873b75),
  tomatoRed: paint('glaze', 0xcf2929),
  lemonRind: paint('glaze', 0xf2d338),
  lemonPulp: paint('glaze', 0xfcf09c),
  limeRind: paint('glaze', 0x5ea135),
  limePulp: paint('glaze', 0xd9f08a),
  orangeSlice: paint('glaze', 0xf08826),
  garlicClove: paint('plaster', 0xebe0c5),
  almondSlice: paint('plaster', 0xe8cfa0),
  herbDark: paint('thatch', 0x356934),
  herbBright: paint('thatch', 0x5aa644),
  caperOlive: paint('glaze', 0x5d7330),
  berryBlue: paint('glaze', 0x363e7a),
};

/* ============================================================================
 * Connectivity & Sculpting Helpers
 * ========================================================================== */

function pruneToLargestComponent(g) {
  const { dimX, dimY, dimZ, cells } = g;
  const strideY = dimX * dimZ;
  const total = cells.length;
  const comp = new Int32Array(total);
  const queue = new Int32Array(total);
  let bestId = 0;
  let bestCount = 0;
  let curId = 0;

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || comp[i] !== 0) continue;
    curId += 1;
    let head = 0;
    let tail = 0;
    comp[i] = curId;
    queue[tail++] = i;
    while (head < tail) {
      const idx = queue[head++];
      const y = (idx / strideY) | 0;
      const rem = idx - y * strideY;
      const z = (rem / dimX) | 0;
      const x = rem - z * dimX;
      if (x > 0) {
        const n = idx - 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (x + 1 < dimX) {
        const n = idx + 1;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z > 0) {
        const n = idx - dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (z + 1 < dimZ) {
        const n = idx + dimX;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y > 0) {
        const n = idx - strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
      if (y + 1 < dimY) {
        const n = idx + strideY;
        if (cells[n] !== 0 && comp[n] === 0) { comp[n] = curId; queue[tail++] = n; }
      }
    }
    if (tail > bestCount) {
      bestCount = tail;
      bestId = curId;
    }
  }

  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && comp[i] !== bestId) {
      cells[i] = 0;
    }
  }
}

function evalColor(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function fillEllipticalDisc(g, cx, y, cz, rx, rz, color, mat = 1) {
  const x0 = Math.max(0, Math.floor(cx - rx - 0.5));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 0.5));
  const z0 = Math.max(0, Math.floor(cz - rz - 0.5));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 0.5));
  const iy = Math.round(y);
  if (iy < 0 || iy >= g.dimY) return;
  const invRx2 = 1 / Math.max(0.25, rx * rx);
  const invRz2 = 1 / Math.max(0.25, rz * rz);
  for (let z = z0; z <= z1; z += 1) {
    const dz2 = (z - cz) * (z - cz) * invRz2;
    for (let x = x0; x <= x1; x += 1) {
      const dx2 = (x - cx) * (x - cx) * invRx2;
      if (dx2 + dz2 <= 1.0) {
        g.set(x, iy, z, evalColor(color, x, iy, z), mat);
      }
    }
  }
}

/**
 * Watertight 6-connected elliptical lathe vessel with solid foot/floor and deep hollow interior.
 */
function latheHollowVessel(g, {
  cx,
  cz,
  profile,
  wall = 2.2,
  floorTopY = 3,
  outerColor,
  innerColor = null,
  rimColor = null,
  bandY = -1,
  bandColor = null,
  mat = 1,
}) {
  const rows = [];
  for (let i = 1; i < profile.length; i += 1) {
    const [yA, rxA, rzA = rxA] = profile[i - 1];
    const [yB, rxB, rzB = rxB] = profile[i];
    const span = Math.max(1, yB - yA);
    const start = i === 1 ? yA : yA + 1;
    for (let y = start; y <= yB; y += 1) {
      const t = (y - yA) / span;
      rows.push([y, rxA + (rxB - rxA) * t, rzA + (rzB - rzA) * t]);
    }
  }
  const topY = rows[rows.length - 1][0];
  for (let idx = 0; idx < rows.length; idx += 1) {
    const [y, rx, rz] = rows[idx];
    if (y < 0 || y >= g.dimY) continue;
    const prevRx = idx > 0 ? rows[idx - 1][1] : rx;
    const prevRz = idx > 0 ? rows[idx - 1][2] : rz;
    const effWallX = Math.max(wall, rx > prevRx ? rx - prevRx + 1.35 : wall);
    const effWallZ = Math.max(wall, rz > prevRz ? rz - prevRz + 1.35 : wall);
    const inRx = Math.max(0, rx - effWallX);
    const inRz = Math.max(0, rz - effWallZ);

    const x0 = Math.max(0, Math.floor(cx - rx - 0.5));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx + 0.5));
    const z0 = Math.max(0, Math.floor(cz - rz - 0.5));
    const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 0.5));

    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dOut = ((x - cx) * (x - cx)) / Math.max(0.25, rx * rx) +
          ((z - cz) * (z - cz)) / Math.max(0.25, rz * rz);
        if (dOut > 1.0) continue;

        if (y <= floorTopY || inRx <= 0.6 || inRz <= 0.6) {
          const col = (y === floorTopY && innerColor) ? innerColor : outerColor;
          g.set(x, y, z, evalColor(col, x, y, z), mat);
          continue;
        }

        const dIn = ((x - cx) * (x - cx)) / (inRx * inRx) +
          ((z - cz) * (z - cz)) / (inRz * inRz);
        if (dIn <= 1.0) continue;

        let col = outerColor;
        if (rimColor && y >= topY - 1) {
          col = rimColor;
        } else if (bandColor && Math.abs(y - bandY) <= 1) {
          col = bandColor;
        } else if (innerColor && dIn < 1.35) {
          col = innerColor;
        }
        g.set(x, y, z, evalColor(col, x, y, z), mat);
      }
    }
  }
}

/**
 * Multi-node organic tapered tube: each point is `[x, y, z, rx, ry, rz]`.
 */
function sculptTube(g, pts, color, mat = 1) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 2.2));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = (a[4] ?? a[3]) + ((b[4] ?? b[3]) - (a[4] ?? a[3])) * t;
      const rz = (a[5] ?? a[3]) + ((b[5] ?? b[3]) - (a[5] ?? a[3])) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, color, mat);
    }
  }
}

/**
 * Chamfered rectangular board/hearth slab with optional raised rim or routed juice groove.
 */
function sculptChamferBoard(g, {
  x0, x1, z0, z1, y0, y1,
  chamfer = 4,
  bodyColor,
  rimColor = null,
  rimH = 0,
  grooveInset = 0,
  grooveColor = null,
  mat = 1,
}) {
  for (let y = y0; y <= y1 + rimH; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      const dz = Math.min(z - z0, z1 - z);
      for (let x = x0; x <= x1; x += 1) {
        const dx = Math.min(x - x0, x1 - x);
        if (dx + dz < chamfer) continue;
        const onRim = dx <= 1 || dz <= 1;
        if (y > y1 && !onRim) continue;
        if (grooveInset > 0 && y === y1 &&
            (dx === grooveInset || dz === grooveInset) &&
            dx >= grooveInset && dz >= grooveInset) {
          if (grooveColor) {
            g.set(x, y, z, evalColor(grooveColor, x, y, z), mat);
          }
          continue;
        }
        const col = (onRim && rimColor) ? rimColor : bodyColor;
        g.set(x, y, z, evalColor(col, x, y, z), mat);
      }
    }
  }
}

/**
 * Sculpt a segmented citrus wedge (lemon/lime/orange) sitting upright or tilted.
 */
function sculptCitrusWedge(g, cx, yBase, cz, radius, angleRad, rindCol, pithCol, pulpCol) {
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);
  for (let u = -radius; u <= radius; u += 1) {
    const hMax = Math.floor(Math.sqrt(Math.max(0, radius * radius - u * u)));
    for (let h = 0; h <= hMax; h += 1) {
      for (let w = -1; w <= 1; w += 1) {
        const x = Math.round(cx + cosA * u - sinA * w);
        const z = Math.round(cz + sinA * u + cosA * w);
        const y = Math.round(yBase + (radius - h));
        const rDist = Math.hypot(u, h);
        const col = rDist >= radius - 1.1
          ? rindCol
          : (rDist >= radius - 2.0 || u === 0)
            ? pithCol
            : pulpCol;
        g.set(x, y, z, evalColor(col, x, y, z), 1);
      }
    }
  }
}

/**
 * Sculpt a leafy rosemary / dill / thyme herb sprig arching over protein.
 */
function sculptHerbSprig(g, pts, stemCol, leafCol) {
  strand(g, pts, stemCol, 0, 1);
  for (let i = 1; i < pts.length; i += 1) {
    const [px, py, pz] = pts[i];
    const side = i % 2 === 0 ? 1 : -1;
    strand(g, [[px, py, pz], [px + side * 2, py + 1, pz + 1]], leafCol, 0, 1);
    strand(g, [[px, py, pz], [px - side, py + 1, pz - 2]], leafCol, 0, 1);
  }
}

function finalizeDish(id, g, ctx) {
  pruneToLargestComponent(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * 1. c6_feast_cast_iron_camp_cauldron (三脚架吊钩生铁野营浓汤锅)
 * ========================================================================== */
function buildCastIronCampCauldron(id, ctx) {
  const g = grid(84, 88, 80, 0.0075);
  const cx = 42;
  const cz = 40;

  // Compacted basalt/ash hearth pad uniting tripod feet and stone ring (y = 0..2)
  fillEllipticalDisc(g, cx, 0, cz, 34, 32, M.darkBasalt, 1);
  fillEllipticalDisc(g, cx, 1, cz, 32, 30, 0x262422, 1);
  fillEllipticalDisc(g, cx, 2, cz, 24, 22, 0x201e1c, 1);

  // Ring of 12 irregular river cobbles around campfire
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    const r = 19.5 + (k % 3);
    g.ellipsoid(
      cx + Math.cos(a) * r,
      4,
      cz + Math.sin(a) * r,
      3.8,
      3.2,
      3.6,
      k % 2 === 0 ? M.hearthStone : M.darkBasalt,
      1
    );
  }

  // Criss-crossed charred split oak logs + glowing red-gold embers
  sculptTube(g, [[cx - 13, 4, cz - 7, 2.5, 2.1, 2.5], [cx + 13, 5, cz + 8, 2.3, 2.0, 2.3]], M.walnutDark, 1);
  sculptTube(g, [[cx - 11, 5, cz + 10, 2.3, 2.0, 2.3], [cx + 12, 4, cz - 9, 2.5, 2.0, 2.5]], M.oakDark, 1);
  g.ellipsoid(cx + 13, 5, cz + 8, 1.8, 1.6, 1.8, M.oakEndgrain, 1);
  for (let i = 0; i < 18; i += 1) {
    const a = i * 2.399;
    const r = Math.sqrt(i) * 3.3;
    const eCol = i % 3 === 0 ? M.emberGold : i % 2 === 0 ? M.emberOrange : M.emberRed;
    g.ellipsoid(cx + Math.cos(a) * r, 3.5 + (i % 2), cz + Math.sin(a) * r, 2.2, 1.5, 2.2, eCol, MAT_EMBER);
  }

  // Forged iron tripod legs planted on hearth apron converging at apex y = 80
  const apex = [cx, 80, cz];
  for (const ang of [-0.42, 1.68, 3.76]) {
    const fx = cx + Math.cos(ang) * 30.5;
    const fz = cz + Math.sin(ang) * 28.5;
    g.ellipsoid(fx, 2, fz, 2.5, 1.6, 2.5, M.castIron, MAT_IRON);
    sculptTube(g, [
      [fx, 2, fz, 1.6, 1.6, 1.6],
      [cx + Math.cos(ang) * 16, 42, cz + Math.sin(ang) * 15, 1.5, 1.5, 1.5],
      [apex[0], apex[1], apex[2], 1.4, 1.4, 1.4],
    ], M.wroughtIron, MAT_IRON);
  }
  // Forged iron apex collar, S-hook & suspension chain down to bail handle (y = 56..82)
  g.ellipsoid(cx, 81, cz, 3.2, 2.5, 3.2, M.brassGold, MAT_IRON);
  for (let cy = 57; cy <= 79; cy += 4) {
    const rx = cy % 8 === 1 ? 2.0 : 1.2;
    const rz = cy % 8 === 1 ? 1.2 : 2.0;
    g.ellipsoid(cx, cy, cz, rx, 2.3, rz, M.steelBright, MAT_IRON);
  }

  // Suspended round-bellied cast-iron cauldron (y = 15..42) + 3 belly feet
  for (const a of [0.5, 2.6, 4.7]) {
    sculptTube(g, [
      [cx + Math.cos(a) * 9, 6, cz + Math.sin(a) * 9, 1.6, 1.6, 1.6],
      [cx + Math.cos(a) * 12, 17, cz + Math.sin(a) * 12, 2.0, 2.0, 2.0],
    ], M.castIron, MAT_IRON);
  }
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [15, 10.5, 10.5],
      [19, 16.5, 16.5],
      [27, 20.0, 20.0],
      [35, 18.5, 18.5],
      [39, 17.0, 17.0],
      [42, 19.5, 19.5],
    ],
    wall: 2.2,
    floorTopY: 18,
    outerColor: M.castIron,
    innerColor: M.wroughtIron,
    rimColor: M.wroughtIron,
    bandY: 30,
    bandColor: M.wroughtIron,
    mat: MAT_IRON,
  });

  // Side ring lugs + overarching iron bail handle meeting suspension chain at y = 57
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 19.5, 38, cz, 2.0, 2.4, 2.4, M.brassGold, MAT_IRON);
    sculptTube(g, [
      [cx + s * 18.5, 39, cz, 1.3, 1.3, 1.3],
      [cx + s * 14.5, 51, cz, 1.2, 1.2, 1.2],
      [cx, 58, cz, 1.3, 1.3, 1.3],
    ], M.wroughtIron, MAT_IRON);
  }

  // Simmering golden bone-marrow stew inside cauldron (y = 19..38)
  for (let y = 19; y <= 37; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 15.0, 15.0, M.goldenBroth, 1);
  }
  fillEllipticalDisc(g, cx - 2, 38, cz + 1, 8.5, 7.5, M.creamSoup, 1);
  sculptTube(g, [
    [cx - 6, 35, cz - 4, 3.4, 2.8, 3.4],
    [cx - 1, 45, cz + 1, 2.7, 2.4, 2.7],
  ], M.boneIvory, 1);
  g.ellipsoid(cx - 1, 46, cz + 1, 1.6, 1.2, 1.6, M.meatRuby, 1);
  g.ellipsoid(cx - 6, 39, cz - 4, 4.8, 3.2, 4.2, M.roastMahogany, 1);
  g.ellipsoid(cx + 6, 39, cz + 4, 4.4, 3.0, 3.8, M.amberGlaze, 1);
  g.ellipsoid(cx + 6, 39, cz - 5, 3.4, 2.4, 3.0, M.potatoGold, 1);
  g.ellipsoid(cx - 5, 39, cz + 6, 3.0, 2.2, 2.8, M.carrot, 1);
  sculptHerbSprig(g, [[cx - 1, 39, cz + 5], [cx + 2, 41, cz + 7], [cx + 5, 40, cz + 9]], M.herbDark, M.herbBright);

  // Carved oak soup ladle resting across cauldron rim (+X/+Z)
  g.ellipsoid(cx + 4, 38, cz + 3, 3.6, 2.2, 3.6, M.oakWarm, 1);
  sculptTube(g, [
    [cx + 7, 39, cz + 5, 1.3, 1.3, 1.3],
    [cx + 24, 48, cz + 15, 1.5, 1.5, 1.5],
  ], M.oakHoney, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 2. c6_feast_hand_crank_roast_spit (手摇齿轮炭火旋转烤肉架)
 * ========================================================================== */
function buildHandCrankRoastSpit(id, ctx) {
  const g = grid(130, 88, 72, 0.0065);
  const cz = 36;

  sculptChamferBoard(g, {
    x0: 12, x1: 106, z0: 14, z1: 58, y0: 0, y1: 7,
    chamfer: 5,
    bodyColor: M.hearthStone,
    rimColor: M.darkBasalt,
    rimH: 5,
    mat: 1,
  });
  g.box(18, 7, 20, 100, 10, 52, M.charcoal, 1);
  for (let x = 22; x <= 96; x += 6) {
    for (let z = 23; z <= 49; z += 6) {
      const eCol = ((x + z) % 12 === 0) ? M.emberGold : M.emberOrange;
      g.ellipsoid(x, 11, z, 3.2, 1.8, 2.8, eCol, MAT_EMBER);
    }
  }
  sculptChamferBoard(g, {
    x0: 40, x1: 78, z0: 25, z1: 47, y0: 11, y1: 13,
    chamfer: 3,
    bodyColor: M.copperBody,
    rimColor: M.copperBright,
    rimH: 2,
    mat: MAT_IRON,
  });
  g.box(43, 13, 28, 75, 14, 44, M.amberGlaze, 1);

  for (const ux of [18, 100]) {
    for (const s of [-1, 1]) {
      sculptTube(g, [
        [ux, 11, cz + s * 17, 2.2, 2.2, 2.2],
        [ux, 34, cz + s * 8, 1.9, 1.9, 1.9],
        [ux, 52, cz, 2.1, 2.1, 2.1],
      ], M.castIron, MAT_IRON);
      sculptTube(g, [
        [ux, 52, cz, 1.8, 1.8, 1.8],
        [ux, 61, cz + s * 5, 1.5, 1.5, 1.5],
      ], M.wroughtIron, MAT_IRON);
    }
    g.box(ux - 1, 28, cz - 10, ux + 1, 30, cz + 10, M.brassGold, MAT_IRON);
  }

  sculptTube(g, [[8, 56, cz, 1.5, 1.5, 1.5], [112, 56, cz, 1.5, 1.5, 1.5]], M.steelBright, MAT_IRON);
  for (const [fx, dir] of [[33, 1], [85, -1]]) {
    g.ellipsoid(fx, 56, cz, 2.4, 3.6, 3.6, M.wroughtIron, MAT_IRON);
    for (const [dy, dz] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) {
      sculptTube(g, [
        [fx, 56 + dy, cz + dz, 1.0, 1.0, 1.0],
        [fx + dir * 10, 56 + dy, cz + dz, 0.9, 0.9, 0.9],
      ], M.steelBright, MAT_IRON);
    }
  }

  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    g.ellipsoid(105, 56 + Math.sin(a) * 9.5, cz + Math.cos(a) * 9.5, 1.4, 1.6, 1.6, M.brassLight, MAT_IRON);
  }
  for (let r = 2; r <= 8; r += 2) {
    for (let k = 0; k < 20; k += 1) {
      const a = (k / 20) * Math.PI * 2;
      g.set(105, Math.round(56 + Math.sin(a) * r), Math.round(cz + Math.cos(a) * r), M.brassGold, MAT_IRON);
    }
  }
  sculptTube(g, [
    [111, 56, cz, 1.6, 1.6, 1.6],
    [113, 72, cz, 1.5, 1.5, 1.5],
    [125, 72, cz, 2.5, 2.5, 2.5],
  ], M.oakWarm, 1);
  g.ellipsoid(112, 64, cz, 1.6, 8.5, 1.6, M.wroughtIron, MAT_IRON);

  sculptTube(g, [[34, 55, cz, 3.2, 3.0, 3.0], [90, 57, cz, 2.8, 2.8, 2.8]], M.boneIvory, 1);
  sculptTube(g, [
    [39, 55, cz, 7.5, 8.0, 7.5],
    [52, 57, cz + 1, 13.5, 14.5, 13.0],
    [66, 56, cz - 1, 15.0, 16.0, 14.2],
    [80, 55, cz, 9.5, 10.0, 9.2],
  ], M.roastMahogany, 1);

  sculptTube(g, [
    [43, 62, cz, 6.0, 4.5, 6.2],
    [59, 68, cz, 11.5, 5.5, 10.8],
    [75, 64, cz, 8.0, 4.5, 8.0],
  ], M.crispyGold, 1);
  for (let x = 45; x <= 76; x += 5) {
    strand(g, [[x, 71, cz - 8], [x + 4, 73, cz], [x + 8, 70, cz + 8]], M.searBark, 1, 1);
    strand(g, [[x + 6, 70, cz - 8], [x + 2, 73, cz], [x - 2, 71, cz + 8]], M.honeyLacquer, 1, 1);
  }

  g.ellipsoid(61, 56, cz + 11, 6.5, 6.0, 3.5, M.meatRosy, 1);
  g.ellipsoid(61, 56, cz + 12, 4.2, 4.0, 2.2, M.meatRuby, 1);
  g.ellipsoid(61, 61, cz + 11, 6.2, 1.8, 2.8, M.fatCream, 1);
  sculptHerbSprig(g, [[53, 72, cz - 2], [58, 75, cz + 1], [64, 74, cz + 3]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 3. c6_feast_stew_terracotta_pot (粗陶双耳慢煨红酒炖肉砂锅)
 * ========================================================================== */
function buildStewTerracottaPot(id, ctx) {
  const g = grid(70, 46, 60, 0.0065);
  const cx = 33;
  const cz = 30;

  fillEllipticalDisc(g, cx, 0, cz, 20, 19, M.oakDark, 1);
  fillEllipticalDisc(g, cx, 1, cz, 21, 20, M.strawRope, 1);
  for (let k = 0; k < 22; k += 1) {
    const a = (k / 22) * Math.PI * 2;
    g.ellipsoid(
      cx + Math.cos(a) * 18.5,
      3,
      cz + Math.sin(a) * 17.5,
      2.8,
      2.2,
      2.8,
      k % 2 === 0 ? M.strawRope : M.strawPale,
      1
    );
  }

  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [3, 13.5, 13.5],
      [7, 18.0, 18.0],
      [14, 21.0, 21.0],
      [21, 19.5, 19.5],
      [23, 18.0, 18.0],
      [25, 20.0, 20.0],
    ],
    wall: 2.2,
    floorTopY: 6,
    outerColor: M.terracotta,
    innerColor: M.terracottaDark,
    rimColor: M.terracottaDark,
    bandY: 17,
    bandColor: M.terracottaDark,
    mat: 1,
  });

  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx + s * 19.5, 14, cz - 4, 1.7, 1.7, 1.7],
      [cx + s * 25.0, 18, cz - 3, 1.6, 1.8, 1.6],
      [cx + s * 25.0, 19, cz + 3, 1.6, 1.8, 1.6],
      [cx + s * 19.5, 16, cz + 4, 1.7, 1.7, 1.7],
    ], M.terracottaDark, 1);
  }

  for (let y = 7; y <= 21; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 16.0, 16.0, y >= 20 ? M.wineRuby : M.pepperSauce, 1);
  }
  fillEllipticalDisc(g, cx - 2, 22, cz + 2, 8.5, 7.0, M.goldenBroth, 1);
  g.ellipsoid(cx - 4, 23, cz + 3, 2.8, 1.4, 2.5, M.butterPat, 1);

  g.ellipsoid(cx - 6, 23, cz - 3, 4.8, 3.4, 4.0, M.roastMahogany, 1);
  g.ellipsoid(cx + 2, 23, cz + 5, 4.4, 3.2, 3.8, M.searBark, 1);
  sculptTube(g, [[cx - 7, 22, cz - 2, 2.0, 1.8, 1.8], [cx - 10, 28, cz - 5, 1.7, 1.7, 1.7]], M.boneIvory, 1);
  g.ellipsoid(cx - 1, 23, cz - 7, 3.4, 2.4, 3.0, M.carrot, 1);
  g.ellipsoid(cx - 8, 22, cz + 5, 3.0, 2.2, 2.8, M.carrot, 1);
  g.ellipsoid(cx + 6, 22, cz - 2, 3.6, 2.5, 3.2, M.potatoGold, 1);
  sculptHerbSprig(g, [[cx - 4, 24, cz + 1], [cx - 1, 26, cz + 3], [cx + 2, 25, cz + 5]], M.herbDark, M.herbBright);

  // Half-tilted domed terracotta lid propped against +X/-Z rim (y = 21..38)
  for (let u = -13; u <= 13; u += 1) {
    for (let v = -13; v <= 13; v += 1) {
      const r2 = (u * u + v * v) / (13 * 13);
      if (r2 > 1.0) continue;
      const dome = Math.sqrt(Math.max(0, 1 - r2)) * 5.0;
      const lx = Math.round(cx + 10 + u * 0.82);
      const ly = Math.round(26 + u * 0.48 + dome);
      const lz = Math.round(cz - 4 + v);
      g.ellipsoid(lx, ly, lz, 1.05, 1.05, 1.05, r2 > 0.8 ? M.terracottaDark : M.terracotta, 1);
    }
  }
  sculptTube(g, [
    [cx + 12, 31, cz - 4, 2.0, 2.0, 2.0],
    [cx + 14, 35, cz - 4, 3.0, 2.3, 3.0],
  ], M.terracottaDark, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 4. c6_feast_three_tier_flatbread_rack (三层锻铁麦香烤饼陈列架)
 * ========================================================================== */
function buildThreeTierFlatbreadRack(id, ctx) {
  const g = grid(68, 94, 68, 0.0065);
  const cx = 34;
  const cz = 34;

  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.35;
    const fx = cx + Math.cos(a) * 24;
    const fz = cz + Math.sin(a) * 24;
    g.ellipsoid(fx, 2, fz, 3.0, 1.8, 3.0, M.castIron, MAT_IRON);
    g.ellipsoid(cx + Math.cos(a) * 26.5, 4.5, cz + Math.sin(a) * 26.5, 2.0, 2.2, 2.0, M.brassGold, MAT_IRON);
    sculptTube(g, [
      [fx, 2, fz, 1.8, 1.6, 1.8],
      [cx + Math.cos(a) * 13, 6, cz + Math.sin(a) * 13, 1.6, 1.5, 1.6],
      [cx, 10, cz, 2.2, 2.0, 2.2],
    ], M.wroughtIron, MAT_IRON);
  }

  sculptTube(g, [[cx, 7, cz, 2.5, 1.8, 2.5], [cx, 80, cz, 1.8, 1.8, 1.8]], M.castIron, MAT_IRON);
  for (const by of [12, 40, 66, 79]) {
    g.ellipsoid(cx, by, cz, 3.4, 2.0, 3.4, M.brassGold, MAT_IRON);
  }
  for (let k = 0; k < 20; k += 1) {
    const a = (k / 20) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(a) * 5.5, 85 + Math.sin(a) * 5.0, cz, 1.4, 1.4, 1.4, M.brassLight, MAT_IRON);
  }

  const tiers = [
    { y: 12, r: 26.5, wood: M.oakDark, rim: M.oakWarm },
    { y: 40, r: 21.5, wood: M.oakWarm, rim: M.oakHoney },
    { y: 66, r: 16.5, wood: M.oakHoney, rim: M.oakWarm },
  ];
  for (const t of tiers) {
    for (let k = 0; k < 4; k += 1) {
      const a = (k / 4) * Math.PI * 2 + 0.78;
      sculptTube(g, [
        [cx, t.y - 4, cz, 1.4, 1.4, 1.4],
        [cx + Math.cos(a) * (t.r - 4), t.y, cz + Math.sin(a) * (t.r - 4), 1.2, 1.2, 1.2],
      ], M.wroughtIron, MAT_IRON);
    }
    latheHollowVessel(g, {
      cx,
      cz,
      profile: [
        [t.y, t.r - 2.5, t.r - 2.5],
        [t.y + 2, t.r, t.r],
        [t.y + 4, t.r + 0.8, t.r + 0.8],
      ],
      wall: 2.1,
      floorTopY: t.y + 2,
      outerColor: t.wood,
      innerColor: M.oakEndgrain,
      rimColor: t.rim,
      mat: 1,
    });
  }

  // Tier 1 (y = 15): Sesame round naans + scallion flatbread + garlic oil cup
  for (const [nx, nz, rx, rz] of [[cx - 10, cz - 6, 9, 7.5], [cx + 9, cz - 7, 8.5, 8]]) {
    g.ellipsoid(nx, 16.5, nz, rx, 2.3, rz, M.breadCrust, 1);
    g.ellipsoid(nx, 18.0, nz, rx - 2, 1.4, rz - 2, M.breadCrumb, 1);
    for (let s = 0; s < 8; s += 1) {
      const a = s * 1.9;
      g.set(Math.round(nx + Math.cos(a) * (rx * 0.55)), 19, Math.round(nz + Math.sin(a) * (rz * 0.55)), s % 3 === 0 ? M.searBark : M.fatCream, 1);
    }
  }
  sculptChamferBoard(g, {
    x0: cx - 13, x1: cx + 3, z0: cz + 4, z1: cz + 17, y0: 15, y1: 17,
    chamfer: 3, bodyColor: M.crispyGold, rimColor: M.breadDeep, mat: 1,
  });
  for (let i = 0; i < 7; i += 1) {
    g.set(cx - 11 + i * 2, 18, cz + 7 + (i % 3) * 2, M.herbBright, 1);
  }
  latheHollowVessel(g, {
    cx: cx + 12, cz: cz + 10,
    profile: [[15, 4.5, 4.5], [20, 5.8, 5.8]],
    wall: 1.6, floorTopY: 16,
    outerColor: M.porcelain, innerColor: M.porcelainShadow, rimColor: M.cobaltRim, mat: 1,
  });
  fillEllipticalDisc(g, cx + 12, 18, cz + 10, 3.8, 3.8, M.honeyLacquer, 1);

  // Tier 2 (y = 43): Curved flaky croissants + whipped butter ramekin
  for (const [ox, oz, rot] of [[cx - 9, cz - 5, 0.3], [cx + 9, cz - 4, -0.8], [cx - 3, cz + 10, 1.8]]) {
    const pts = [];
    for (let j = -3; j <= 3; j += 1) {
      const a = rot + j * 0.42;
      const thick = 3.0 - Math.abs(j) * 0.55;
      pts.push([ox + Math.cos(a) * 6.0, 45.2 + (3 - Math.abs(j)) * 0.35, oz + Math.sin(a) * 6.0, thick, thick * 0.82, thick]);
    }
    sculptTube(g, pts, M.crispyGold, 1);
  }
  latheHollowVessel(g, {
    cx: cx + 9, cz: cz + 8,
    profile: [[43, 4.0, 4.0], [47, 5.0, 5.0]],
    wall: 1.5, floorTopY: 44,
    outerColor: M.porcelain, innerColor: M.porcelainShadow, rimColor: M.brassGold, mat: 1,
  });
  g.ellipsoid(cx + 9, 47.5, cz + 8, 3.4, 2.3, 3.4, M.butterPat, 1);

  // Tier 3 (y = 69): Herb focaccia wedges & cherry tomato halves
  for (const [fx0, fx1, fz0, fz1] of [[cx - 11, cx - 2, cz - 9, cz + 7], [cx + 2, cx + 11, cz - 7, cz + 9]]) {
    sculptChamferBoard(g, {
      x0: fx0, x1: fx1, z0: fz0, z1: fz1, y0: 69, y1: 72,
      chamfer: 2, bodyColor: M.breadCrust, rimColor: M.breadDeep, mat: 1,
    });
    g.ellipsoid((fx0 + fx1) * 0.5, 73, (fz0 + fz1) * 0.5 - 2, 1.9, 1.3, 1.9, M.tomatoRed, 1);
    g.ellipsoid((fx0 + fx1) * 0.5 + 1, 73, (fz0 + fz1) * 0.5 + 2, 1.6, 1.2, 1.6, M.herbBright, 1);
  }

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 5. c6_feast_mud_sealed_fruit_wine_jar (泥封红绸陈年果酒粗陶坛)
 * ========================================================================== */
function buildMudSealedFruitWineJar(id, ctx) {
  const g = grid(72, 68, 58, 0.0072);
  const jx = 27;
  const jz = 29;

  sculptChamferBoard(g, {
    x0: 4, x1: 68, z0: 7, z1: 51, y0: 0, y1: 3,
    chamfer: 5,
    bodyColor: M.walnutDark,
    rimColor: M.oakWarm,
    rimH: 1,
    mat: 1,
  });

  // Braided straw cushion ring cradling wine jar foot (y = 4..7)
  for (let k = 0; k < 22; k += 1) {
    const a = (k / 22) * Math.PI * 2;
    g.ellipsoid(
      jx + Math.cos(a) * 14.5,
      5,
      jz + Math.sin(a) * 14.5,
      3.0,
      2.2,
      3.0,
      k % 2 === 0 ? M.strawRope : M.strawPale,
      1
    );
  }
  fillEllipticalDisc(g, jx, 4, jz, 13.5, 13.5, M.strawRope, 1);

  // Plump high-shouldered terracotta fruit-wine amphora jar (y = 4..50)
  latheHollowVessel(g, {
    cx: jx,
    cz: jz,
    profile: [
      [4, 11.0, 11.0],
      [11, 16.5, 16.5],
      [24, 20.5, 20.5],
      [35, 19.5, 19.5],
      [43, 12.5, 12.5],
      [47, 10.5, 10.5],
      [50, 12.5, 12.5],
    ],
    wall: 2.2,
    floorTopY: 8,
    outerColor: M.terracotta,
    innerColor: M.terracottaDark,
    rimColor: M.terracottaDark,
    mat: 1,
  });

  // Woven diamond straw-rope protective belly net around y = 12..37
  const jarRadiusAtY = (y) => {
    if (y < 24) return 11 + ((y - 4) / 20) * 9.8;
    if (y < 35) return 20.8 - ((y - 24) / 11) * 1.2;
    return 19.6 - ((y - 35) / 8) * 7.0;
  };
  for (const bandY of [12, 24, 36]) {
    const r = jarRadiusAtY(bandY) + 0.7;
    for (let k = 0; k < 32; k += 1) {
      const a = (k / 32) * Math.PI * 2;
      g.ellipsoid(jx + Math.cos(a) * r, bandY, jz + Math.sin(a) * r, 1.1, 1.0, 1.1, M.strawRope, 1);
    }
  }
  for (let k = 0; k < 6; k += 1) {
    const baseA = (k / 6) * Math.PI * 2;
    for (const dir of [-1, 1]) {
      const pts = [];
      for (let s = 0; s <= 6; s += 1) {
        const y = 12 + (s / 6) * 24;
        const a = baseA + dir * (s / 6) * 0.78;
        const r = jarRadiusAtY(y) + 0.8;
        pts.push([jx + Math.cos(a) * r, y, jz + Math.sin(a) * r]);
      }
      strand(g, pts, M.strawPale, 0, 1);
    }
  }

  // Pleated crimson silk seal cloth draped over jar mouth & tied at neck (y = 43..55)
  for (let y = 49; y <= 53; y += 1) {
    fillEllipticalDisc(g, jx, y, jz, 13.0 - (y - 49) * 0.5, 13.0 - (y - 49) * 0.5, M.crimsonSilk, 1);
  }
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    const drop = k % 3 === 0 ? 8 : 5;
    strand(g, [
      [jx + Math.cos(a) * 12, 51, jz + Math.sin(a) * 12],
      [jx + Math.cos(a) * 13.5, 47, jz + Math.sin(a) * 13.5],
      [jx + Math.cos(a) * 14.5, 51 - drop, jz + Math.sin(a) * 14.5],
    ], M.crimsonSilk, 1.3, 1);
  }
  for (let k = 0; k < 28; k += 1) {
    const a = (k / 28) * Math.PI * 2;
    g.set(Math.round(jx + Math.cos(a) * 12.2), 46, Math.round(jz + Math.sin(a) * 12.2), evalColor(M.strawRope, jx, 46, jz), 1);
  }
  // Hanging wooden vintage tag on +Z
  strand(g, [[jx + 4, 46, jz + 11], [jx + 5, 38, jz + 18]], M.strawRope, 1, 1);
  g.box(jx + 3, 33, jz + 18, jx + 8, 39, jz + 19, M.oakHoney, 1);
  g.box(jx + 4, 34, jz + 19, jx + 7, 37, jz + 19, M.cinnabarWax, 1);

  // Ochre clay mud dome crown & stamped square cinnabar seal on top (y = 53..61)
  g.ellipsoid(jx, 55, jz, 9.8, 4.2, 9.8, M.ochreClay, 1);
  g.box(jx - 4, 58, jz - 4, jx + 4, 60, jz + 4, M.cinnabarWax, 1);
  relief(g, jx - 4, 58, jz + 4, 8, 2, M.brassLight);

  // Two rustic ceramic wine tasting bowls on +X side of board + wild berries & mint
  for (const [bx, bz, rTop] of [[55, 20, 8.5], [54, 38, 7.8]]) {
    latheHollowVessel(g, {
      cx: bx,
      cz: bz,
      profile: [
        [4, rTop * 0.55, rTop * 0.55],
        [7, rTop * 0.85, rTop * 0.85],
        [12, rTop, rTop],
      ],
      wall: 1.8,
      floorTopY: 5,
      outerColor: M.terracottaDark,
      innerColor: M.porcelain,
      rimColor: M.porcelainShadow,
      mat: 1,
    });
    for (let y = 6; y <= 9; y += 1) {
      fillEllipticalDisc(g, bx, y, bz, rTop - 2.1, rTop - 2.1, M.wineRuby, 1);
    }
  }
  for (const [fx, fz, col] of [[45, 29, M.cinnabarWax], [48, 31, M.berryBlue], [44, 33, M.berryBlue]]) {
    g.ellipsoid(fx, 5, fz, 2.0, 1.8, 2.0, col, 1);
  }
  sculptHerbSprig(g, [[44, 5, 30], [47, 7, 29], [49, 6, 27]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 6. c6_feast_long_spout_copper_teapot (锤纹长嘴黄铜煮茶壶配炭炉)
 * ========================================================================== */
function buildLongSpoutCopperTeapot(id, ctx) {
  const g = grid(82, 62, 54, 0.0062);
  const sx = 31;
  const sz = 26;

  sculptChamferBoard(g, {
    x0: 4, x1: 77, z0: 5, z1: 49, y0: 0, y1: 3,
    chamfer: 4,
    bodyColor: M.walnutDark,
    rimColor: M.oakWarm,
    rimH: 2,
    mat: 1,
  });
  for (const [bx, bz] of [[7, 8], [74, 8], [7, 46], [74, 46]]) {
    g.box(bx - 1, 4, bz - 1, bx + 1, 5, bz + 1, M.brassGold, MAT_IRON);
  }

  // Red-clay charcoal wind-stove (y = 4..19) with glowing draft window on +Z
  latheHollowVessel(g, {
    cx: sx,
    cz: sz,
    profile: [
      [4, 13, 13],
      [8, 16, 16],
      [15, 14.5, 14.5],
      [19, 15.5, 15.5],
    ],
    wall: 2.5,
    floorTopY: 7,
    outerColor: M.terracotta,
    innerColor: M.terracottaDark,
    rimColor: M.brassGold,
    mat: 1,
  });
  g.clearBox(sx - 4, 7, sz + 9, sx + 4, 13, sz + 17);
  fillEllipticalDisc(g, sx, 8, sz, 11, 11, M.charcoal, 1);
  for (const [ex, ez, col] of [[sx - 3, sz + 3, M.emberOrange], [sx + 3, sz + 4, M.emberGold], [sx, sz, M.emberRed]]) {
    g.ellipsoid(ex, 10, ez, 2.8, 1.9, 2.8, col, MAT_EMBER);
  }
  for (const a of [0.4, 2.5, 4.6]) {
    g.ellipsoid(sx + Math.cos(a) * 13, 20, sz + Math.sin(a) * 13, 2.0, 1.6, 2.0, M.castIron, MAT_IRON);
  }

  // Hammered brass-copper teapot seated atop wind-stove (y = 20..45)
  latheHollowVessel(g, {
    cx: sx,
    cz: sz,
    profile: [
      [20, 11, 11],
      [26, 16.8, 16.8],
      [34, 15.8, 15.8],
      [40, 10.0, 10.0],
      [43, 8.8, 8.8],
      [45, 10.8, 10.8],
    ],
    wall: 2.2,
    floorTopY: 23,
    outerColor: M.copperBody,
    innerColor: M.copperBright,
    rimColor: M.brassLight,
    bandY: 30,
    bandColor: M.brassGold,
    mat: MAT_IRON,
  });
  g.ellipsoid(sx, 46, sz, 9.0, 3.2, 9.0, M.brassGold, MAT_IRON);
  g.ellipsoid(sx, 49, sz, 4.5, 2.2, 4.5, M.copperBright, MAT_IRON);
  sculptTube(g, [[sx, 50, sz, 1.8, 1.8, 1.8], [sx, 55, sz, 2.4, 2.8, 2.4]], M.brassLight, MAT_IRON);

  // Walnut-wrapped handle (-X) + S-curved long gooseneck brass spout (+X)
  sculptTube(g, [
    [sx - 10, 42, sz, 1.6, 1.6, 1.6],
    [sx - 20, 40, sz, 1.8, 1.8, 1.8],
    [sx - 21, 31, sz, 2.1, 2.1, 2.1],
    [sx - 15, 25, sz, 1.7, 1.7, 1.7],
  ], M.walnutDark, 1);
  sculptTube(g, [
    [sx + 14.5, 28, sz, 2.8, 2.8, 2.8],
    [sx + 22, 31, sz, 2.0, 2.0, 2.0],
    [sx + 28, 41, sz, 1.6, 1.6, 1.6],
    [sx + 34, 50, sz, 1.4, 1.4, 1.4],
    [sx + 38, 52, sz, 1.2, 1.2, 1.2],
  ], M.brassGold, MAT_IRON);
  strand(g, [[sx + 11, 39, sz], [sx + 20, 40, sz], [sx + 27, 41, sz]], M.brassLight, 1.1, MAT_IRON);

  // Two celadon-glazed porcelain teacups on +X tray
  for (const [tx, tz] of [[61, 18], [62, 36]]) {
    fillEllipticalDisc(g, tx, 4, tz, 8.2, 8.2, M.celadonDeep, 1);
    latheHollowVessel(g, {
      cx: tx,
      cz: tz,
      profile: [
        [5, 4.5, 4.5],
        [8, 6.8, 6.8],
        [13, 7.6, 7.6],
      ],
      wall: 1.6,
      floorTopY: 6,
      outerColor: M.celadon,
      innerColor: M.porcelain,
      rimColor: M.porcelain,
      mat: 1,
    });
    for (let y = 7; y <= 10; y += 1) {
      fillEllipticalDisc(g, tx, y, tz, 5.4, 5.4, M.honeyLacquer, 1);
    }
    g.set(tx + 1, 11, tz, M.herbBright, 1);
  }
  sculptCitrusWedge(g, 53, 4, 28, 4, 0.5, M.lemonRind, M.porcelain, M.lemonPulp);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 7. c6_feast_charcoal_fish_grill_net (炭火铁丝夹网盐烤鲜鱼)
 * ========================================================================== */
function buildCharcoalFishGrillNet(id, ctx) {
  const g = grid(110, 38, 66, 0.0055);

  for (const [fx, fz] of [[12, 14], [74, 14], [12, 52], [74, 52]]) {
    g.box(fx - 3, 0, fz - 3, fx + 3, 4, fz + 3, M.castIron, MAT_IRON);
  }
  sculptChamferBoard(g, {
    x0: 8, x1: 78, z0: 10, z1: 56, y0: 3, y1: 11,
    chamfer: 4,
    bodyColor: M.redBrick,
    rimColor: M.castIron,
    rimH: 4,
    mat: 1,
  });
  sculptTube(g, [[8, 10, 25, 1.4, 1.4, 1.4], [3, 9, 27, 1.4, 1.4, 1.4], [3, 9, 39, 1.4, 1.4, 1.4], [8, 10, 41, 1.4, 1.4, 1.4]], M.wroughtIron, MAT_IRON);

  g.box(13, 11, 15, 73, 13, 51, M.charcoal, 1);
  for (let x = 16; x <= 70; x += 6) {
    for (let z = 18; z <= 48; z += 6) {
      const col = ((x + z) % 12 === 0) ? M.emberGold : ((x * z) % 5 === 0 ? M.emberRed : M.emberOrange);
      g.ellipsoid(x, 14, z, 3.0, 1.5, 2.8, col, MAT_EMBER);
    }
  }

  strand(g, [[5, 16, 8], [81, 16, 8], [81, 16, 58], [5, 16, 58], [5, 16, 8]], M.wroughtIron, 1.2, MAT_IRON);
  for (let x = 11; x <= 75; x += 8) {
    strand(g, [[x, 16, 9], [x, 16, 57]], M.steelBright, 0, MAT_IRON);
  }
  for (let z = 14; z <= 52; z += 8) {
    strand(g, [[6, 16, z], [80, 16, z]], M.steelBright, 0, MAT_IRON);
  }

  for (const hz of [29, 37]) {
    sculptTube(g, [[80, 16, hz, 1.3, 1.3, 1.3], [88, 17, hz, 1.3, 1.3, 1.3]], M.wroughtIron, MAT_IRON);
    sculptTube(g, [[88, 17, hz, 2.2, 2.0, 2.2], [106, 19, hz, 2.5, 2.2, 2.5]], M.oakWarm, 1);
  }
  g.box(85, 15, 27, 88, 19, 39, M.brassGold, MAT_IRON);

  const fishes = [
    { z: 23, dir: 1, cx0: 20, cx1: 66 },
    { z: 43, dir: -1, cx0: 66, cx1: 20 },
  ];
  for (const f of fishes) {
    const headX = f.cx0;
    const midX = (f.cx0 + f.cx1) * 0.5;
    const tailBaseX = f.cx1 - f.dir * 7;
    sculptTube(g, [
      [headX, 19, f.z, 3.2, 2.8, 2.4],
      [headX + f.dir * 11, 20.5, f.z + 0.8, 6.2, 4.8, 5.2],
      [midX, 21.5, f.z - 0.6, 8.2, 5.6, 6.2],
      [tailBaseX, 19.5, f.z + 0.5, 3.2, 2.6, 2.4],
    ], M.troutGoldSkin, 1);
    sculptTube(g, [
      [headX + f.dir * 9, 24.5, f.z, 3.5, 1.8, 2.6],
      [midX, 26.0, f.z, 5.5, 2.0, 3.0],
      [tailBaseX - f.dir * 5, 23.0, f.z, 2.5, 1.5, 2.0],
    ], M.troutOlive, 1);
    sculptTube(g, [
      [midX - f.dir * 8, 25.5, f.z + 2.2, 2.6, 1.4, 1.6],
      [midX + f.dir * 8, 25.5, f.z + 2.2, 2.6, 1.4, 1.6],
    ], M.codWhite, 1);
    g.set(Math.round(headX + f.dir * 3), 21, Math.round(f.z + 2), M.castIron, 1);
    g.set(Math.round(headX + f.dir * 3), 21, Math.round(f.z - 2), M.castIron, 1);
    for (const [dy, dz] of [[5, -4], [3, -3], [0, 0], [-2, 3], [4, 4]]) {
      strand(g, [
        [tailBaseX, 20, f.z],
        [f.cx1 + f.dir * 4, Math.max(17, 21 + dy), f.z + dz],
      ], M.troutSilver, 1.0, 1);
    }
    for (let sx = 26; sx <= 60; sx += 8) {
      strand(g, [[sx, 16, f.z - 8], [sx, 27, f.z], [sx, 16, f.z + 8]], M.searBark, 0, 1);
    }
    for (let sx = 28; sx <= 58; sx += 5) {
      g.set(sx, 27, Math.round(f.z + (sx % 2 === 0 ? 1 : -1)), M.fatCream, 1);
    }
  }
  for (const x of [27, 43, 59]) {
    strand(g, [[x, 16, 9], [x, 27, 17], [x, 28, 33], [x, 27, 49], [x, 16, 57]], M.wroughtIron, 0, MAT_IRON);
  }
  sculptCitrusWedge(g, 44, 23, 33, 8, 0.25, M.lemonRind, M.porcelain, M.lemonPulp);
  sculptHerbSprig(g, [[33, 21, 33], [37, 25, 34], [41, 24, 32]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 8. c6_feast_oak_malt_ale_keg (铜箍橡木龙头麦酒桶配木酒杯)
 * ========================================================================== */
function buildOakMaltAleKeg(id, ctx) {
  const g = grid(68, 66, 82, 0.0072);
  const cx = 33;

  sculptChamferBoard(g, {
    x0: 7, x1: 59, z0: 5, z1: 76, y0: 0, y1: 4,
    chamfer: 4,
    bodyColor: M.walnutDark,
    rimColor: M.oakWarm,
    rimH: 1,
    mat: 1,
  });
  g.box(14, 4, 48, 52, 5, 73, M.slatePlate, 1);

  for (const sz0 of [14, 39]) {
    for (let z = sz0; z <= sz0 + 5; z += 1) {
      for (let x = 12; x <= 54; x += 1) {
        const dx = x - cx;
        const cradleTop = Math.min(21, Math.round(11 + (dx * dx) / 30));
        g.box(x, 4, z, x, cradleTop, z, M.oakDark, 1);
      }
    }
    g.box(12, 5, sz0 + 1, 54, 8, sz0 + 4, M.oakWarm, 1);
  }

  // Horizontal coopered oak barrel along Z (z = 8..50, center y = 32)
  const cy = 32;
  for (let z = 8; z <= 50; z += 1) {
    const u = (z - 29) / 21;
    const rad = 19.8 - 3.6 * u * u;
    const isHoop = (z >= 11 && z <= 14) || (z >= 20 && z <= 22) || (z >= 36 && z <= 38) || (z >= 44 && z <= 47);
    const isHead = z <= 10 || z >= 48;
    const inHead = z === 8 || z === 50;

    const x0 = Math.max(0, Math.floor(cx - rad - 1.5));
    const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rad + 1.5));
    const y0 = Math.max(4, Math.floor(cy - rad - 1.5));
    const y1 = Math.min(g.dimY - 1, Math.ceil(cy + rad + 1.5));

    for (let y = y0; y <= y1; y += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const d = Math.hypot(x - cx, y - cy);
        if (isHoop && d <= rad + 1.0 && d >= rad - 1.4) {
          const hoopCol = (z <= 14 || z >= 44) ? M.copperBody : M.wroughtIron;
          g.set(x, y, z, evalColor(hoopCol, x, y, z), MAT_IRON);
          continue;
        }
        if (d > rad) continue;
        if (inHead && d < rad - 2.2) continue;
        if (!isHead && d < rad - 2.6) continue;
        const col = (z === 9 || z === 10 || z === 48 || z === 49) && d < rad - 2.2
          ? M.oakEndgrain
          : M.oakHoney;
        g.set(x, y, z, evalColor(col, x, y, z), 1);
      }
    }
  }

  sculptTube(g, [[cx, 50, 29, 2.8, 1.8, 2.8], [cx, 56, 29, 2.2, 2.0, 2.2]], M.brassGold, MAT_IRON);

  sculptTube(g, [
    [cx, 27, 49, 3.0, 3.0, 2.0],
    [cx, 27, 59, 1.8, 1.8, 1.8],
    [cx, 22, 60, 1.5, 1.8, 1.5],
  ], M.brassGold, MAT_IRON);
  sculptTube(g, [[cx, 27, 56, 1.4, 1.4, 1.4], [cx, 34, 56, 1.4, 1.4, 1.4]], M.brassLight, MAT_IRON);
  sculptTube(g, [[cx - 4, 34, 56, 1.4, 1.4, 1.4], [cx + 4, 34, 56, 1.4, 1.4, 1.4]], M.oakDark, 1);
  sculptTube(g, [[cx, 22, 60, 1.1, 1.1, 1.1], [cx, 15, 60, 1.4, 1.4, 1.4]], M.honeyLacquer, 1);

  latheHollowVessel(g, {
    cx,
    cz: 61,
    profile: [
      [5, 8.6, 8.6],
      [12, 9.6, 9.6],
      [20, 8.8, 8.8],
    ],
    wall: 2.0,
    floorTopY: 7,
    outerColor: M.oakWarm,
    innerColor: M.oakDark,
    rimColor: M.brassGold,
    bandY: 10,
    bandColor: M.brassGold,
    mat: 1,
  });
  sculptTube(g, [
    [cx + 8.5, 17, 61, 1.5, 1.5, 1.5],
    [cx + 14.5, 16, 61, 1.6, 1.6, 1.6],
    [cx + 14.5, 9, 61, 1.6, 1.6, 1.6],
    [cx + 8.5, 8, 61, 1.5, 1.5, 1.5],
  ], M.oakDark, 1);
  for (let y = 8; y <= 18; y += 1) {
    fillEllipticalDisc(g, cx, y, 61, 6.8, 6.8, M.goldenBroth, 1);
  }
  g.ellipsoid(cx, 21, 61, 8.5, 3.4, 8.5, M.aleFoam, 1);
  g.ellipsoid(cx - 2.5, 23.5, 60, 5.4, 2.8, 5.4, M.creamCheese, 1);
  sculptTube(g, [[cx - 7, 21, 64, 1.9, 1.8, 1.9], [cx - 8.5, 14, 66, 1.4, 1.6, 1.4]], M.aleFoam, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 9. c6_feast_salted_cod_fillet_steak (香煎盐渍鳕鱼厚排瓷盘)
 * ========================================================================== */
function buildSaltedCodFilletSteak(id, ctx) {
  const g = grid(82, 30, 66, 0.0055);
  const cx = 41;
  const cz = 33;

  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 25, 19],
      [2, 27, 20.5],
      [5, 34, 26],
      [8, 38, 29],
    ],
    wall: 4.5,
    floorTopY: 3,
    outerColor: M.porcelain,
    innerColor: M.porcelainShadow,
    rimColor: M.cobaltRim,
    mat: 1,
  });
  fillEllipticalDisc(g, cx, 4, cz, 28, 20, M.porcelain, 1);
  fillEllipticalDisc(g, cx, 5, cz, 23, 16, M.goldenBroth, 1);
  fillEllipticalDisc(g, cx - 3, 5, cz + 2, 14, 10, M.butterPat, 1);

  sculptTube(g, [[cx - 24, 7, cz - 8, 1.8, 1.6, 1.8], [cx + 22, 8, cz + 11, 1.5, 1.5, 1.5]], M.herbDark, 1);
  sculptTube(g, [[cx - 21, 8, cz - 3, 1.8, 1.6, 1.8], [cx + 24, 9, cz + 5, 1.5, 1.5, 1.5]], M.herbBright, 1);
  g.ellipsoid(cx + 23, 8.5, cz + 11.5, 2.4, 1.8, 2.0, M.caperOlive, 1);
  g.ellipsoid(cx + 25, 9.5, cz + 5.5, 2.4, 1.8, 2.0, M.caperOlive, 1);

  for (let seg = 0; seg < 6; seg += 1) {
    const sx = cx - 14 + seg * 5.2;
    const arch = Math.sin((seg / 5) * Math.PI) * 2.2;
    const flakeCol = seg % 2 === 0 ? M.codWhite : M.codFlake;
    for (let z = -10; z <= 9; z += 1) {
      const zTilt = Math.round(z * 0.28);
      const h = Math.round(10 + arch - (z * z) / 36);
      g.box(
        Math.round(sx + zTilt),
        6,
        Math.round(cz + z),
        Math.round(sx + 4 + zTilt),
        Math.max(8, 6 + h),
        Math.round(cz + z),
        flakeCol,
        1
      );
    }
  }

  for (let z = -9; z <= 8; z += 1) {
    const zTilt = Math.round(z * 0.28);
    for (let x = -13; x <= 14; x += 1) {
      const u = x / 14;
      const v = z / 9;
      if (u * u + v * v > 1.08) continue;
      const arch = Math.round((1 - 0.45 * u * u - 0.55 * v * v) * 3.5 + (Math.abs(u) > 0.82 ? 1.2 : 0));
      const skinY = 16 + arch;
      const skinCol = ((x + z) % 5 === 0) ? M.breadDeep : M.crispyGold;
      g.box(cx + x + zTilt, skinY - 1, cz + z, cx + x + zTilt, skinY, cz + z, skinCol, 1);
    }
  }

  sculptChamferBoard(g, {
    x0: cx - 4, x1: cx + 5, z0: cz - 4, z1: cz + 4, y0: 20, y1: 22,
    chamfer: 2, bodyColor: M.butterPat, rimColor: M.honeyLacquer, mat: 1,
  });
  sculptHerbSprig(g, [[cx - 6, 20, cz - 1], [cx, 24, cz + 1], [cx + 7, 22, cz + 3]], M.herbDark, M.herbBright);

  sculptCitrusWedge(g, cx + 19, 6, cz - 9, 7, -0.4, M.lemonRind, M.porcelain, M.lemonPulp);
  sculptCitrusWedge(g, cx - 19, 6, cz + 10, 6, 0.7, M.lemonRind, M.porcelain, M.lemonPulp);
  for (const [px, pz] of [[cx + 10, cz - 12], [cx - 11, cz + 13], [cx + 15, cz + 2]]) {
    g.ellipsoid(px, 6.5, pz, 1.6, 1.4, 1.6, M.caperOlive, 1);
  }

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 10. c6_feast_honey_glazed_boar_ribs (蜂蜜琥珀釉烤野猪排木砧板)
 * ========================================================================== */
function buildHoneyGlazedBoarRibs(id, ctx) {
  const g = grid(100, 38, 66, 0.006);

  sculptChamferBoard(g, {
    x0: 10, x1: 89, z0: 6, z1: 59, y0: 0, y1: 6,
    chamfer: 5,
    bodyColor: M.oakHoney,
    rimColor: M.oakDark,
    grooveInset: 4,
    grooveColor: M.honeyLacquer,
    mat: 1,
  });
  for (const [hx0, hx1, dir] of [[3, 10, -1], [89, 96, 1]]) {
    sculptTube(g, [
      [dir < 0 ? hx1 : hx0, 4, 23, 1.8, 1.8, 1.8],
      [dir < 0 ? hx0 + 1 : hx1 - 1, 6, 25, 1.7, 1.7, 1.7],
      [dir < 0 ? hx0 + 1 : hx1 - 1, 6, 40, 1.7, 1.7, 1.7],
      [dir < 0 ? hx1 : hx0, 4, 42, 1.8, 1.8, 1.8],
    ], M.castIron, MAT_IRON);
  }

  fillEllipticalDisc(g, 46, 7, 32, 26, 15, M.honeyLacquer, 1);

  for (let r = 0; r < 7; r += 1) {
    const rx = 22 + r * 7.5;
    sculptTube(g, [
      [rx, 8, 49, 1.7, 1.5, 1.7],
      [rx + 0.5, 16, 37, 2.0, 2.0, 2.0],
      [rx + 1.0, 25, 23, 1.9, 1.9, 1.9],
      [rx + 1.4, 30, 15, 1.7, 1.6, 1.7],
    ], M.boneIvory, 1);
  }

  for (let r = 0; r < 6; r += 1) {
    const mx = 23 + r * 7.5;
    const isCarvedFront = r === 0;
    sculptTube(g, [
      [mx + 2, 10, 44, 4.4, 3.8, 3.8],
      [mx + 2.4, 17, 35, 4.8, 5.2, 4.6],
      [mx + 2.8, 23, 25, 4.5, 4.6, 4.2],
    ], isCarvedFront ? M.meatRosy : M.roastMahogany, 1);
    sculptTube(g, [
      [mx + 2.2, 14, 42, 3.6, 2.2, 3.2],
      [mx + 2.6, 21.5, 34, 4.0, 2.5, 3.8],
      [mx + 3.0, 26.5, 25, 3.5, 2.2, 3.4],
    ], r % 2 === 0 ? M.honeyLacquer : M.amberGlaze, 1);
    if (r % 2 === 1) {
      g.ellipsoid(mx + 3, 27.5, 26, 2.4, 1.4, 2.2, M.searBark, 1);
    }
  }
  sculptTube(g, [[20.5, 11, 42, 1.6, 2.8, 2.8], [21.2, 20, 28, 1.6, 3.2, 3.2]], M.meatRuby, 1);
  sculptTube(g, [[20.2, 14, 38, 1.3, 1.2, 2.0], [20.8, 22, 27, 1.3, 1.2, 2.0]], M.fatCream, 1);

  latheHollowVessel(g, {
    cx: 77, cz: 22,
    profile: [[7, 5.5, 5.5], [14, 7.2, 7.2], [17, 6.2, 6.2]],
    wall: 1.9, floorTopY: 9,
    outerColor: M.terracottaDark, innerColor: M.porcelain, rimColor: M.ochreClay, mat: 1,
  });
  for (let y = 10; y <= 15; y += 1) {
    fillEllipticalDisc(g, 77, y, 22, 4.4, 4.4, M.honeyLacquer, 1);
  }
  g.box(74, 15, 20, 79, 18, 25, M.strawPale, 1);
  g.box(74, 14, 20, 79, 16, 25, M.honeyLacquer, 1);
  g.box(75, 17, 24, 79, 19, 27, M.steelBright, MAT_IRON);
  sculptTube(g, [[77, 18, 26, 1.5, 1.5, 1.5], [82, 10, 48, 1.9, 1.9, 1.9]], M.oakDark, 1);

  g.ellipsoid(72, 10, 44, 5.2, 4.0, 5.2, M.garlicClove, 1);
  fillEllipticalDisc(g, 72, 13, 44, 4.2, 4.2, M.crispyGold, 1);
  sculptHerbSprig(g, [[34, 24, 32], [44, 29, 30], [54, 27, 28]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 11. c6_feast_garlic_roasted_shrimp_tails (蒜蓉黄油焗大虾铸铁双耳浅锅)
 * ========================================================================== */
function buildGarlicRoastedShrimpTails(id, ctx) {
  const g = grid(86, 32, 74, 0.0055);
  const cx = 43;
  const cz = 37;

  fillEllipticalDisc(g, cx, 0, cz, 26, 26, M.walnutDark, 1);
  fillEllipticalDisc(g, cx, 1, cz, 28, 28, M.oakDark, 1);
  fillEllipticalDisc(g, cx, 2, cz, 28, 28, M.oakWarm, 1);

  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [3, 25, 25],
      [6, 28, 28],
      [13, 31, 31],
    ],
    wall: 2.8,
    floorTopY: 6,
    outerColor: M.castIron,
    innerColor: M.wroughtIron,
    rimColor: M.wroughtIron,
    mat: MAT_IRON,
  });
  for (const s of [-1, 1]) {
    const X = (d) => cx + s * d;
    strand(g, [
      [X(29), 10, cz - 7],
      [X(38), 13, cz - 6],
      [X(39), 13, cz],
      [X(38), 13, cz + 6],
      [X(29), 10, cz + 7],
    ], M.castIron, 1.6, MAT_IRON);
    g.ellipsoid(X(30), 11, cz - 7, 1.8, 1.8, 1.8, M.brassGold, MAT_IRON);
    g.ellipsoid(X(30), 11, cz + 7, 1.8, 1.8, 1.8, M.brassGold, MAT_IRON);
  }

  for (let y = 7; y <= 9; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 26.5, 26.5, y === 9 ? M.butterPat : M.goldenBroth, 1);
  }
  for (let i = 0; i < 48; i += 1) {
    const a = i * 2.399;
    const r = Math.sqrt(i) * 3.5;
    const gx = Math.round(cx + Math.cos(a) * r);
    const gz = Math.round(cz + Math.sin(a) * r);
    g.set(gx, 10, gz, i % 4 === 0 ? M.herbBright : i % 3 === 0 ? M.cinnabarWax : M.garlicClove, 1);
  }

  for (let k = 0; k < 6; k += 1) {
    const baseA = (k / 6) * Math.PI * 2 + 0.2;
    const p = (u, y, v) => [
      cx + Math.cos(baseA) * u - Math.sin(baseA) * v,
      y,
      cz + Math.sin(baseA) * u + Math.cos(baseA) * v,
    ];
    const shellPts = [];
    for (let j = 0; j <= 8; j += 1) {
      const t = (j / 8) * Math.PI * 1.15;
      const rad = 4.2 - j * 0.26;
      const u = 14 + Math.cos(t) * 6.2;
      const v = Math.sin(t) * 5.8;
      const y = 11.5 + Math.sin((j / 8) * Math.PI) * 2.8 + (j >= 7 ? 2.2 : 0);
      shellPts.push([...p(u, y, v), rad, rad * 0.88, rad]);
    }
    sculptTube(g, shellPts, k % 2 === 0 ? M.shrimpRed : M.shrimpTangerine, 1);
    for (let j = 1; j <= 5; j += 1) {
      const t = (j / 8) * Math.PI * 1.15;
      const [mx, my, mz] = p(14 + Math.cos(t) * 6.2, 14.5 + Math.sin((j / 8) * Math.PI) * 2.2, Math.sin(t) * 5.8);
      g.ellipsoid(mx, my, mz, 2.2, 1.4, 2.2, M.codWhite, 1);
      if (j % 2 === 0) g.ellipsoid(mx, my + 1.2, mz, 1.4, 1.0, 1.4, M.crispyGold, 1);
    }
    const tailOrigin = p(8.5, 15, -2.5);
    for (const s of [-2.5, 0, 2.5]) {
      strand(g, [tailOrigin, p(6.5, 23, -3.5 + s)], M.shrimpRed, 1.1, 1);
    }
  }

  g.ellipsoid(cx, 13, cz, 5.5, 4.5, 5.5, M.lemonRind, 1);
  fillEllipticalDisc(g, cx, 17, cz, 4.2, 4.2, M.lemonPulp, 1);
  g.set(cx, 18, cz, M.searBark, 1);

  for (const [bx, bz, tiltX] of [[cx - 17, cz - 16, -1], [cx + 18, cz + 16, 1]]) {
    for (let h = 0; h <= 14; h += 1) {
      const sx = bx + tiltX * Math.round(h * 0.55);
      const sy = 10 + h;
      g.ellipsoid(sx, sy, bz, 4.6, 1.4, 3.0, M.breadCrust, 1);
      g.ellipsoid(sx, sy, bz, 3.4, 1.2, 2.0, h > 9 ? M.butterPat : M.breadCrumb, 1);
    }
  }

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 12. c6_feast_crispy_skin_whole_roast_chicken (脆皮填料整只烤春鸡铜盘)
 * ========================================================================== */
function buildCrispySkinWholeRoastChicken(id, ctx) {
  const g = grid(90, 46, 68, 0.006);
  const cx = 45;
  const cz = 34;

  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 28, 20],
      [3, 31, 22],
      [9, 35, 26],
      [11, 37, 27.5],
    ],
    wall: 2.8,
    floorTopY: 3,
    outerColor: M.copperBody,
    innerColor: M.steelBright,
    rimColor: M.brassGold,
    mat: MAT_IRON,
  });
  for (const s of [-1, 1]) {
    const X = (d) => cx + s * d;
    strand(g, [
      [X(35), 9, cz - 7],
      [X(42), 13, cz - 5],
      [X(43), 13, cz],
      [X(42), 13, cz + 5],
      [X(35), 9, cz + 7],
    ], M.brassLight, 1.6, MAT_IRON);
  }

  for (let y = 4; y <= 6; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 30, 21, M.goldenBroth, 1);
  }
  const veggies = [
    [cx - 21, cz - 9, M.potatoGold, 4.6],
    [cx - 23, cz + 7, M.carrot, 4.0],
    [cx - 12, cz - 15, M.garlicClove, 3.8],
    [cx - 10, cz + 15, M.potatoGold, 4.5],
    [cx + 12, cz - 15, M.carrot, 4.0],
    [cx + 13, cz + 15, M.garlicClove, 3.8],
    [cx + 22, cz - 8, M.potatoGold, 4.4],
    [cx + 21, cz + 9, M.carrot, 3.8],
  ];
  for (const [vx, vz, vCol, vr] of veggies) {
    g.ellipsoid(vx, 8.5, vz, vr, 3.2, vr * 0.85, vCol, 1);
  }

  sculptTube(g, [
    [cx - 17, 15, cz, 7.5, 7.0, 8.0],
    [cx - 7, 19, cz, 13.5, 11.5, 12.5],
    [cx + 5, 18, cz, 12.5, 10.5, 11.8],
    [cx + 15, 14, cz, 7.0, 6.5, 8.0],
  ], M.roastMahogany, 1);
  sculptTube(g, [
    [cx - 11, 25, cz, 7.0, 4.5, 6.5],
    [cx - 1, 28, cz, 9.5, 5.2, 8.2],
    [cx + 8, 25, cz, 6.5, 4.0, 6.2],
  ], M.crispyGold, 1);
  g.ellipsoid(cx - 2, 31, cz, 6.8, 2.2, 5.0, M.honeyLacquer, 1);

  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx - 10, 17, cz + s * 11, 4.2, 4.0, 2.8],
      [cx - 1, 15, cz + s * 13, 4.8, 3.6, 2.8],
      [cx + 6, 13, cz + s * 11, 2.6, 2.2, 2.0],
    ], M.amberGlaze, 1);
    g.ellipsoid(cx + 7, 13, cz + s * 11, 2.0, 1.8, 1.8, M.searBark, 1);
  }

  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx + 6, 17, cz + s * 9, 6.2, 6.0, 5.4],
      [cx + 15, 24, cz + s * 7, 5.2, 5.0, 4.6],
      [cx + 22, 31, cz + s * 4.5, 2.8, 2.8, 2.6],
    ], M.amberGlaze, 1);
    sculptTube(g, [
      [cx + 22, 31, cz + s * 4.5, 2.0, 2.0, 2.0],
      [cx + 27, 36, cz + s * 3.2, 2.4, 2.4, 2.4],
    ], M.boneIvory, 1);
  }
  strand(g, [[cx + 23, 32, cz - 5], [cx + 23, 32, cz + 5]], M.strawPale, 1.1, 1);
  g.ellipsoid(cx + 17, 16, cz, 4.2, 3.6, 4.2, M.lemonRind, 1);
  sculptHerbSprig(g, [[cx + 16, 18, cz], [cx + 21, 21, cz - 1], [cx + 25, 20, cz + 1]], M.herbDark, M.herbBright);
  sculptHerbSprig(g, [[cx - 6, 32, cz - 1], [cx, 35, cz + 1], [cx + 5, 33, cz + 2]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 13. c6_feast_black_pepper_thick_steak (黑胡椒炙烤厚切战斧牛排)
 * ========================================================================== */
function buildBlackPepperThickSteak(id, ctx) {
  const g = grid(98, 34, 68, 0.0055);

  sculptChamferBoard(g, {
    x0: 4, x1: 93, z0: 6, z1: 61, y0: 0, y1: 4,
    chamfer: 6,
    bodyColor: M.walnutDark,
    rimColor: M.oakWarm,
    rimH: 2,
    mat: 1,
  });
  sculptChamferBoard(g, {
    x0: 10, x1: 87, z0: 11, z1: 56, y0: 5, y1: 7,
    chamfer: 4,
    bodyColor: M.slatePlate,
    rimColor: M.darkBasalt,
    mat: 1,
  });

  sculptTube(g, [
    [32, 12, 23, 3.2, 2.6, 3.0],
    [54, 13, 19, 2.8, 2.4, 2.6],
    [74, 15, 21, 2.5, 2.1, 2.4],
    [89, 17, 25, 2.6, 2.1, 2.5],
  ], M.boneIvory, 1);
  g.ellipsoid(52, 13, 19, 3.2, 2.6, 2.8, M.amberGlaze, 1);

  for (let y = 8; y <= 19; y += 1) {
    const bulge = Math.sin(((y - 8) / 11) * Math.PI) * 1.6;
    fillEllipticalDisc(g, 36, y, 28, 17 + bulge, 10.5 + bulge * 0.6, y <= 10 || y >= 18 ? M.searBark : M.meatRosy, 1);
  }
  sculptTube(g, [
    [20, 13, 22, 2.4, 3.8, 2.4],
    [34, 13, 17, 2.8, 4.0, 2.4],
    [49, 13, 21, 2.4, 3.8, 2.4],
  ], M.fatCream, 1);
  for (let d = -16; d <= 16; d += 6) {
    strand(g, [[24 + d * 0.5, 20, 21], [38 + d * 0.5, 20, 35]], M.charcoal, 0, 1);
    strand(g, [[38 + d * 0.5, 20, 21], [24 + d * 0.5, 20, 35]], M.charcoal, 0, 1);
  }

  for (let s = 0; s < 3; s += 1) {
    const sx = 24 + s * 9;
    for (let u = 0; u < 6; u += 1) {
      for (let w = 0; w < 11; w += 1) {
        const px = sx + u + Math.round(w * 0.32);
        const pz = 38 + w;
        for (let py = 8; py <= 16 - s; py += 1) {
          const isCrust = py === 8 || py === 16 - s || w === 0 || w === 10;
          const isCore = py >= 10 && py <= 14 - s && w >= 3 && w <= 7;
          const col = isCrust ? M.searBark : isCore ? M.meatRuby : M.meatRosy;
          g.set(px, py, pz, evalColor(col, px, py, pz), 1);
        }
      }
    }
  }

  fillEllipticalDisc(g, 35, 20, 28, 5.2, 4.5, M.butterPat, 1);
  fillEllipticalDisc(g, 35, 21, 28, 4.4, 3.8, M.butterPat, 1);
  sculptHerbSprig(g, [[30, 21, 27], [36, 25, 28], [43, 23, 30]], M.herbDark, M.herbBright);

  latheHollowVessel(g, {
    cx: 71, cz: 41,
    profile: [[8, 6.0, 5.0], [13, 8.5, 7.0], [19, 9.8, 7.8]],
    wall: 2.0, floorTopY: 10,
    outerColor: M.copperBody, innerColor: M.steelBright, rimColor: M.brassGold, mat: MAT_IRON,
  });
  sculptTube(g, [[79, 18, 41, 1.5, 1.5, 1.5], [84, 21, 41, 1.5, 1.5, 1.5], [82, 13, 41, 1.5, 1.5, 1.5]], M.brassLight, MAT_IRON);
  for (let y = 11; y <= 17; y += 1) {
    fillEllipticalDisc(g, 71, y, 41, 7.2, 5.4, M.pepperSauce, 1);
  }
  for (const [tx, tz] of [[56, 29], [61, 33], [55, 36]]) {
    g.ellipsoid(tx, 11, tz, 3.4, 3.2, 3.4, M.tomatoRed, 1);
    g.set(tx, 14, tz, M.herbBright, 1);
  }
  strand(g, [[56, 14, 29], [59, 16, 32], [61, 14, 33], [55, 14, 36]], M.herbDark, 0, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 14. c6_feast_smoked_salmon_platter (冷熏红鲑鱼玫瑰卷冷餐拼盘 - AUDIT #10)
 * ========================================================================== */
function buildSmokedSalmonPlatter(id, ctx) {
  const g = grid(98, 28, 66, 0.0055);

  sculptChamferBoard(g, {
    x0: 11, x1: 86, z0: 11, z1: 54, y0: 0, y1: 2,
    chamfer: 5,
    bodyColor: M.celadonDeep,
    mat: 1,
  });
  sculptChamferBoard(g, {
    x0: 6, x1: 91, z0: 6, z1: 59, y0: 2, y1: 5,
    chamfer: 6,
    bodyColor: M.celadon,
    rimColor: M.porcelain,
    rimH: 2,
    mat: 1,
  });
  for (const [hx, dir] of [[6, -1], [91, 1]]) {
    sculptTube(g, [
      [hx, 5, 24, 1.6, 1.6, 1.6],
      [hx + dir * 4, 8, 27, 1.7, 1.7, 1.7],
      [hx + dir * 4, 8, 38, 1.7, 1.7, 1.7],
      [hx, 5, 41, 1.6, 1.6, 1.6],
    ], M.brassGold, MAT_IRON);
  }

  const roses = [
    [27, 25, 9.0],
    [44, 22, 9.5],
    [29, 43, 8.5],
  ];
  for (const [rx, rz, maxR] of roses) {
    fillEllipticalDisc(g, rx, 6, rz, maxR, maxR, M.salmonDeep, 1);
    for (let step = 0; step <= 68; step += 1) {
      const t = (step / 68) * Math.PI * 4.4;
      const rad = 1.2 + (step / 68) * (maxR - 1.2);
      const flare = (step / 68) * 1.8;
      const px = Math.round(rx + Math.cos(t) * (rad + flare * 0.3));
      const pz = Math.round(rz + Math.sin(t) * (rad + flare * 0.3));
      const hTop = Math.round(16 - (step / 68) * 4.5 + Math.sin(t * 3) * 0.8);
      const ribbonCol = step % 9 === 0
        ? M.salmonFat
        : step % 4 === 0
          ? M.salmonBlush
          : M.salmonCoral;
      g.box(px, 6, pz, px + 1, hTop, pz + 1, ribbonCol, 1);
    }
    g.ellipsoid(rx + maxR - 1, 8, rz, 1.7, 1.5, 1.7, M.caperOlive, 1);
  }

  for (let i = 0; i < 4; i += 1) {
    const sx0 = 43 + i * 6;
    const mainCol = i % 2 === 0 ? M.salmonCoral : M.salmonBlush;
    for (let dz = 0; dz < 17; dz += 1) {
      const u = dz / 16;
      const arch = Math.round(Math.sin(u * Math.PI) * 4.2);
      const skew = Math.round((dz - 8) * 0.38);
      for (let dx = 0; dx < 6; dx += 1) {
        const px = sx0 + dx + skew;
        const pz = 35 + dz;
        const yBot = 6 + (dx < 2 && i > 0 ? 2 : 0);
        const yTop = yBot + 2 + arch;
        const isFatLine = (dz % 5 === 2) || (dx === 5);
        const col = dx === 0 ? M.salmonDeep : isFatLine ? M.salmonFat : mainCol;
        g.box(px, yBot, pz, px, yTop, pz, col, 1);
      }
    }
  }

  for (const [ox, oz, orad] of [[37, 33, 5.5], [56, 31, 5.0]]) {
    for (let k = 0; k < 22; k += 1) {
      const a = (k / 22) * Math.PI * 2;
      const px = Math.round(ox + Math.cos(a) * orad);
      const pz = Math.round(oz + Math.sin(a) * orad);
      g.set(px, 12, pz, k % 3 === 0 ? M.porcelain : M.purpleOnion, 1);
      g.set(px, 11, pz, M.purpleOnion, 1);
    }
  }

  latheHollowVessel(g, {
    cx: 74, cz: 21,
    profile: [[6, 6.5, 6.5], [13, 8.5, 8.5]],
    wall: 1.9, floorTopY: 8,
    outerColor: M.porcelain, innerColor: M.porcelainShadow, rimColor: M.cobaltRim, mat: 1,
  });
  g.ellipsoid(74, 14, 21, 6.4, 3.8, 6.4, M.creamCheese, 1);
  g.ellipsoid(74, 18, 21, 3.6, 3.0, 3.6, M.aleFoam, 1);
  g.set(74, 21, 21, M.herbBright, 1);

  for (let b = 0; b < 3; b += 1) {
    const bx = 70 + b * 4;
    const by = 6 + b * 2;
    for (let u = 0; u <= 11; u += 1) {
      for (let v = 0; v <= 11 - u; v += 1) {
        g.box(bx + u, by, 37 + v, bx + u, by + 2, 37 + v, (u === 0 || v === 0) ? M.walnutDark : M.ryeDark, 1);
      }
    }
    g.set(bx + 3, by + 3, 40, M.strawPale, 1);
    g.set(bx + 5, by + 3, 39, M.fatCream, 1);
  }

  sculptCitrusWedge(g, 60, 7, 18, 7, 0.45, M.lemonRind, M.porcelain, M.lemonPulp);
  sculptHerbSprig(g, [[46, 13, 42], [51, 16, 43], [57, 15, 45]], M.herbDark, M.herbBright);
  sculptHerbSprig(g, [[23, 14, 23], [27, 18, 25], [31, 16, 27]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 15. c6_feast_crispy_roast_goose_leg (脆皮油封烤鹅腿配酸紫甘蓝)
 * ========================================================================== */
function buildCrispyRoastGooseLeg(id, ctx) {
  const g = grid(84, 42, 72, 0.0055);
  const cx = 42;
  const cz = 36;

  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 23, 19],
      [3, 26, 22],
      [7, 34, 28],
      [10, 38, 31],
    ],
    wall: 3.5,
    floorTopY: 4,
    outerColor: M.porcelain,
    innerColor: M.porcelainShadow,
    rimColor: M.porcelain,
    mat: 1,
  });
  for (let k = 0; k < 28; k += 1) {
    const a = (k / 28) * Math.PI * 2;
    const rx = cx + Math.cos(a) * 37.5;
    const rz = cz + Math.sin(a) * 30.5;
    g.ellipsoid(rx, 10.5, rz, 2.5, 1.2, 2.5, k % 2 === 0 ? M.porcelain : M.brassLight, 1);
  }

  fillEllipticalDisc(g, cx, 5, cz, 28, 22, M.wineRuby, 1);
  fillEllipticalDisc(g, cx + 6, 6, cz + 4, 18, 13, M.honeyLacquer, 1);
  g.ellipsoid(cx - 12, 9, cz + 6, 11.5, 4.5, 9.5, M.creamSoup, 1);
  g.ellipsoid(cx - 12, 12, cz + 6, 7.0, 2.2, 5.8, M.butterPat, 1);

  g.ellipsoid(cx + 3, 10, cz - 4, 16, 5.0, 12, M.redCabbage, 1);
  for (let s = 0; s < 16; s += 1) {
    const a = s * 0.9;
    const r1 = 4 + (s % 4) * 3;
    const r2 = 8 + ((s + 2) % 4) * 2.5;
    strand(g, [
      [cx + 3 + Math.cos(a) * r1, 13 + (s % 3), cz - 4 + Math.sin(a) * (r1 * 0.75)],
      [cx + 3 + Math.cos(a + 0.7) * r2, 14 + ((s + 1) % 2), cz - 4 + Math.sin(a + 0.7) * (r2 * 0.75)],
      [cx + 3 + Math.cos(a + 1.4) * 13, 10, cz - 4 + Math.sin(a + 1.4) * 9.5],
    ], s % 2 === 0 ? M.cabbageMagenta : M.purpleOnion, 1.2, 1);
  }

  sculptTube(g, [
    [cx - 17, 15, cz - 1, 9.5, 7.0, 8.8],
    [cx - 6, 18, cz, 11.0, 7.8, 9.5],
    [cx + 6, 22, cz + 1, 8.2, 6.8, 7.4],
    [cx + 16, 28, cz + 2, 4.6, 4.5, 4.4],
  ], M.roastMahogany, 1);
  sculptTube(g, [
    [cx - 14, 19.5, cz - 1, 7.5, 3.8, 6.8],
    [cx - 4, 23.0, cz, 8.8, 4.2, 7.5],
    [cx + 7, 26.5, cz + 1, 6.2, 3.4, 5.5],
  ], M.amberGlaze, 1);
  sculptTube(g, [
    [cx - 10, 22.5, cz - 0.5, 5.5, 2.2, 4.5],
    [cx + 2, 26.0, cz + 0.5, 5.8, 2.4, 4.5],
  ], M.crispyGold, 1);
  sculptTube(g, [
    [cx + 16, 28, cz + 2, 2.6, 2.6, 2.6],
    [cx + 25, 35, cz + 3, 2.4, 2.4, 2.4],
    [cx + 27, 37, cz + 3, 3.3, 3.0, 3.3],
  ], M.boneIvory, 1);

  sculptCitrusWedge(g, cx + 15, 7, cz + 12, 7, -0.5, M.orangeSlice, M.porcelain, M.honeyLacquer);
  sculptCitrusWedge(g, cx + 21, 7, cz + 6, 6, 0.2, M.orangeSlice, M.porcelain, M.butterPat);
  sculptHerbSprig(g, [[cx - 5, 26, cz], [cx, 29, cz + 2], [cx + 5, 28, cz - 1]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 16. c6_feast_pan_seared_river_trout (杏仁焦香黄油煎溪鳟鱼)
 * ========================================================================== */
function buildPanSearedRiverTrout(id, ctx) {
  const g = grid(98, 28, 60, 0.0055);
  const cx = 49;
  const cz = 30;

  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 34, 17],
      [2, 37, 19],
      [5, 43, 23],
      [8, 46, 26],
    ],
    wall: 3.8,
    floorTopY: 3,
    outerColor: M.porcelain,
    innerColor: M.porcelainShadow,
    rimColor: M.cobaltRim,
    mat: 1,
  });
  fillEllipticalDisc(g, cx, 4, cz, 39, 19, M.porcelain, 1);
  fillEllipticalDisc(g, cx, 5, cz, 34, 15, M.goldenBroth, 1);
  fillEllipticalDisc(g, cx + 3, 5, cz - 1, 22, 10, M.amberGlaze, 1);

  const trouts = [
    { zOff: -7.5, dir: 1, headX: 20, tailX: 78, curveSign: -1 },
    { zOff: 7.5, dir: -1, headX: 78, tailX: 20, curveSign: 1 },
  ];
  for (const tr of trouts) {
    const ptsBody = [];
    const ptsBack = [];
    for (let s = 0; s <= 8; s += 1) {
      const t = s / 8;
      const x = tr.headX + (tr.tailX - tr.headX) * t;
      const sWave = Math.sin(t * Math.PI * 1.4) * 2.4 * tr.curveSign;
      const z = cz + tr.zOff + sWave;
      const profile = t < 0.22
        ? 0.45 + (t / 0.22) * 0.55
        : Math.max(0.28, 1.0 - ((t - 0.22) / 0.78) * 0.74);
      const rx = 4.5 * profile + 1.2;
      const ry = 4.8 * profile + 1.0;
      const rz = 4.6 * profile + 1.0;
      ptsBody.push([x, 8.5 + ry * 0.45, z, rx, ry, rz]);
      if (s >= 1 && s <= 6) {
        ptsBack.push([x, 11.5 + ry * 0.65, z - tr.curveSign * 0.5, rx * 0.75, 1.8, rz * 0.65]);
      }
    }
    sculptTube(g, ptsBody, M.troutGoldSkin, 1);
    sculptTube(g, ptsBack, M.troutOlive, 1);

    for (const frac of [0.28, 0.44, 0.60]) {
      const sx = Math.round(tr.headX + (tr.tailX - tr.headX) * frac);
      const sz = Math.round(cz + tr.zOff);
      strand(g, [[sx - 2, 15, sz - 3], [sx + 2, 16, sz + 3]], M.searBark, 0, 1);
      g.set(sx, 15, sz, M.codWhite, 1);
    }

    g.set(Math.round(tr.headX + tr.dir * 3), 11, Math.round(cz + tr.zOff + 2), M.castIron, 1);
    g.set(Math.round(tr.headX + tr.dir * 3), 11, Math.round(cz + tr.zOff - 2), M.castIron, 1);
    const tbX = tr.tailX - tr.dir * 4;
    const tbZ = cz + tr.zOff;
    for (const [dy, dz] of [[5, -3.5], [2, -2], [0, 0], [3, 2.5], [5, 3.5]]) {
      strand(g, [[tbX, 9, tbZ], [tr.tailX + tr.dir * 4, 10 + dy, tbZ + dz]], M.troutSilver, 1.0, 1);
    }
  }

  for (let i = 0; i < 22; i += 1) {
    const ax = 30 + (i * 17) % 38;
    const az = cz + ((i % 2 === 0 ? -7 : 7) + ((i * 3) % 5) - 2);
    g.ellipsoid(ax, 16.2, az, 2.2, 0.9, 1.5, i % 3 === 0 ? M.crispyGold : M.almondSlice, 1);
    if (i % 3 === 1) {
      g.set(ax + 1, 17, az, M.herbBright, 1);
    }
  }

  sculptCitrusWedge(g, cx, 6, cz, 8, 0.3, M.limeRind, M.porcelain, M.limePulp);
  sculptCitrusWedge(g, cx - 29, 6, cz + 5, 7, -0.5, M.limeRind, M.porcelain, M.limePulp);
  sculptHerbSprig(g, [[cx - 8, 14, cz - 1], [cx - 3, 18, cz + 1], [cx + 4, 17, cz - 1]], M.herbDark, M.herbBright);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * Part 1 Mastercraft Upgrade Table (16 Entries)
 * ========================================================================== */

export const PART1_BUILDERS = Object.freeze({
  c6_feast_cast_iron_camp_cauldron: { vs: 0.0075, span: [69, 84, 65], build: buildCastIronCampCauldron },
  c6_feast_hand_crank_roast_spit: { vs: 0.0065, span: [121, 77, 45], build: buildHandCrankRoastSpit },
  c6_feast_stew_terracotta_pot: { vs: 0.0065, span: [53, 38, 43], build: buildStewTerracottaPot },
  c6_feast_three_tier_flatbread_rack: { vs: 0.0065, span: [55, 91, 56], build: buildThreeTierFlatbreadRack },
  c6_feast_mud_sealed_fruit_wine_jar: { vs: 0.0072, span: [65, 61, 45], build: buildMudSealedFruitWineJar },
  c6_feast_long_spout_copper_teapot: { vs: 0.0062, span: [74, 58, 45], build: buildLongSpoutCopperTeapot },
  c6_feast_charcoal_fish_grill_net: { vs: 0.0055, span: [107, 32, 53], build: buildCharcoalFishGrillNet },
  c6_feast_oak_malt_ale_keg: { vs: 0.0072, span: [53, 59, 72], build: buildOakMaltAleKeg },
  c6_feast_salted_cod_fillet_steak: { vs: 0.0055, span: [77, 26, 59], build: buildSaltedCodFilletSteak },
  c6_feast_honey_glazed_boar_ribs: { vs: 0.006, span: [94, 32, 54], build: buildHoneyGlazedBoarRibs },
  c6_feast_garlic_roasted_shrimp_tails: { vs: 0.0055, span: [81, 26, 63], build: buildGarlicRoastedShrimpTails },
  c6_feast_crispy_skin_whole_roast_chicken: { vs: 0.006, span: [89, 39, 55], build: buildCrispySkinWholeRoastChicken },
  c6_feast_black_pepper_thick_steak: { vs: 0.0055, span: [90, 27, 56], build: buildBlackPepperThickSteak },
  c6_feast_smoked_salmon_platter: { vs: 0.0055, span: [96, 22, 54], build: buildSmokedSalmonPlatter },
  c6_feast_crispy_roast_goose_leg: { vs: 0.0055, span: [79, 41, 65], build: buildCrispyRoastGooseLeg },
  c6_feast_pan_seared_river_trout: { vs: 0.0055, span: [93, 20, 53], build: buildPanSearedRiverTrout },
});

export function upgradeCampFeastPart1Entry(entry) {
  const spec = PART1_BUILDERS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
