/**
 * @file src/content/packs/culinary_tableware/camp_feasts_and_tavern_dishes/mastercraftPart2.js
 * Session 2 Voxel V3 Wave 05 (Carbon-10): Part 2 / 2 V3 Mastercraft Rework (16 Entries)
 * completing 32 / 32 full-pack V3 upgrade for `pack_c6_camp_feasts_and_tavern_dishes`.
 *
 * Covers 10 frontier monster delicacies & cheese fondue + 6 hearth breads, tarts & tavern drinks:
 *  17. `c6_feast_cumin_lamb_chop_skewers`
 *  18. `c6_feast_braised_meat_platter_bowl`
 *  19. `c6_feast_red_braised_wyvern_stew`
 *  20. `c6_feast_cream_wild_mushroom_soup`
 *  21. `c6_feast_crab_roe_baked_rice_crock`
 *  22. `c6_feast_crag_lizard_ragu_pasta`
 *  23. `c6_feast_golden_fried_shrimp_basket`
 *  24. `c6_feast_herbal_simmered_venison`
 *  25. `c6_feast_spicy_grilled_sand_scorpion`
 *  26. `c6_feast_mushroom_cheese_fondue_pot`
 *  27. `c6_feast_wheat_ear_round_boule`
 *  28. `c6_feast_berry_cream_tart`
 *  29. `c6_feast_honey_waffle_grid_cakes`
 *  30. `c6_feast_cinnamon_apple_lattice_pie`
 *  31. `c6_feast_iced_peach_nectar_pitcher`
 *  32. `c6_feast_spiced_mulled_wine_pewter_cup`
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_IRON = 'hammered_iron';
const MAT_EMBER = 'emissive_ember';
const MAT_GLASS = 'translucent_glass';

/* ============================================================================
 * Quantized Directional Culinary, Ceramic, Pastry & Beverage Painters
 * ========================================================================== */

const M = {
  // Metals & Cookware
  castIron: paint('metal', 0x2a2d35),
  wroughtIron: paint('metal', 0x464c58),
  steelBright: paint('metal', 0x86909e),
  silverSpoon: paint('metal', 0xc7d0dc),
  copperBody: paint('metal', 0xb85d2e),
  copperBright: paint('metal', 0xda7f47),
  brassGold: paint('metal', 0xd29d3c),
  brassLight: paint('metal', 0xebc266),
  pewterDark: paint('metal', 0x6f7784),
  pewterBody: paint('metal', 0x949eab),
  pewterBright: paint('metal', 0xbcc6d4),

  // Hearth, Stone, Charcoal & Embers
  darkBasalt: paint('ashlar', 0x353840),
  slatePlate: paint('tile', 0x2d323a),
  rockSaltBed: paint('plaster', 0xe5dfd2),
  charcoal: paint('ashlar', 0x211f1d),
  emberRed: paint('glaze', 0xd63b18),
  emberOrange: paint('glaze', 0xf5781e),
  emberGold: paint('glaze', 0xffc63f),

  // Woods, Bamboo & Wicker
  oakDark: paint('timber', 0x4d321f),
  oakWarm: paint('timber', 0x7a5132),
  oakHoney: paint('timber', 0xa77548),
  oakEndgrain: paint('endgrain', 0xba8858),
  walnutDark: paint('timber', 0x3b2417),
  rosewood: paint('timber', 0x4b1f1a),
  bambooGold: paint('thatch', 0xc8a05a),
  bambooPale: paint('thatch', 0xe0c386),
  wickerWarm: paint('thatch', 0xb68646),
  wickerDark: paint('thatch', 0x8a5e2d),
  linenCloth: paint('silk', 0xebe4d3),
  lacePaper: paint('plaster', 0xf7f5ef),

  // Ceramics, Clay & Glass
  terracotta: paint('plaster', 0x9e5034),
  terracottaDark: paint('tile', 0x733722),
  zishaPurple: paint('tile', 0x5d342c),
  zishaWarm: paint('plaster', 0x784438),
  enamelCrimson: paint('glaze', 0xa62624),
  enamelOrange: paint('glaze', 0xd65524),
  porcelain: paint('plaster', 0xf2efe8),
  porcelainShadow: paint('tile', 0xd6d2c7),
  cobaltBlue: paint('glaze', 0x264e8c),
  cobaltLight: paint('glaze', 0x4b77b8),
  celadon: paint('glaze', 0x89b29e),
  celadonDeep: paint('tile', 0x5f8775),
  crystalGlass: paint('glaze', 0xd5eff8),
  iceCube: paint('glaze', 0xeaf9ff),

  // Meats, Stews, Seafood & Glazes
  searBark: paint('glaze', 0x402114),
  roastMahogany: paint('glaze', 0x76371c),
  braiseAmber: paint('glaze', 0x9c481c),
  soyCaramel: paint('glaze', 0x5c2814),
  amberGlaze: paint('glaze', 0xbc6522),
  crispyGold: paint('glaze', 0xdc912c),
  pankoGold: paint('thatch', 0xe5a238),
  pankoLight: paint('thatch', 0xf4c564),
  meatRosy: paint('glaze', 0xd86868),
  meatRuby: paint('glaze', 0xa63538),
  collagenGold: paint('glaze', 0xe8b454),
  fatCream: paint('glaze', 0xf2e5ce),
  boneIvory: paint('plaster', 0xf3ede1),
  crabShellRed: paint('glaze', 0xd93822),
  crabRoeOrange: paint('glaze', 0xf06d1d),
  scorpionCrimson: paint('scale', 0xb8291b),
  scorpionAmber: paint('scale', 0xdc4e24),
  shrimpTailRed: paint('glaze', 0xe33e24),

  // Soups, Sauces, Cheese, Pasta & Bakery
  redWineBroth: paint('glaze', 0x6e1b22),
  mulledRuby: paint('glaze', 0x8b1c2a),
  herbalAmber: paint('glaze', 0xc27a29),
  creamSoup: paint('glaze', 0xf1e7cf),
  vanillaCream: paint('plaster', 0xfaf5e8),
  cheeseMelted: paint('glaze', 0xf3be3d),
  cheeseBlister: paint('glaze', 0xc9761e),
  cheesePale: paint('glaze', 0xf9e18b),
  butterPat: paint('glaze', 0xf9dc64),
  pastaGold: paint('glaze', 0xe8b84e),
  pastaLight: paint('plaster', 0xf4d27a),
  raguRed: paint('glaze', 0xb52d20),
  breadCrust: paint('glaze', 0xc27e30),
  breadMahogany: paint('glaze', 0x85491d),
  breadCrumb: paint('plaster', 0xf2e3bc),
  flourDust: paint('plaster', 0xf7f4ec),
  pastryGold: paint('glaze', 0xd99a42),
  waffleAmber: paint('glaze', 0xd18c34),
  honeySyrup: paint('glaze', 0xe89b1e),
  appleCinnamon: paint('glaze', 0xc7772c),
  peachPuree: paint('glaze', 0xf06854),
  peachNectar: paint('glaze', 0xf6a14e),

  // Vegetables, Mushrooms, Fruits & Spices
  mushroomUmber: paint('glaze', 0x6e4b35),
  mushroomCap: paint('glaze', 0x946b4d),
  mushroomGill: paint('plaster', 0xdfd2be),
  carrotOrange: paint('glaze', 0xe56d26),
  potatoGold: paint('glaze', 0xdcae5a),
  yamWhite: paint('plaster', 0xf2eee4),
  purpleOnion: paint('glaze', 0x8a3b76),
  eggSoy: paint('glaze', 0x8a5229),
  eggWhite: paint('plaster', 0xf6f3ec),
  eggYolk: paint('glaze', 0xf0971f),
  chiliRed: paint('glaze', 0xd1241c),
  cuminSeed: paint('thatch', 0xb8893c),
  cinnamonBark: paint('timber', 0x6e371c),
  starAnise: paint('timber', 0x4a2214),
  berryRuby: paint('glaze', 0xd12338),
  berryBright: paint('glaze', 0xf04356),
  blueberryDeep: paint('glaze', 0x313a78),
  lemonRind: paint('glaze', 0xf4d538),
  lemonPulp: paint('glaze', 0xfdf19e),
  limeRind: paint('glaze', 0x5ba334),
  limePulp: paint('glaze', 0xdaf08c),
  orangeSlice: paint('glaze', 0xf28a24),
  herbDark: paint('thatch', 0x326932),
  herbBright: paint('thatch', 0x5ca844),
  mintFresh: paint('thatch', 0x69c466),
  pepperBlack: paint('ashlar', 0x242120),
};

/* ============================================================================
 * Connectivity & Culinary Geometry Helpers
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

function latheSolid(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const span = Math.max(1, y1 - y0);
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / span;
      if (r >= 0.5) {
        fillEllipticalDisc(g, cx, y, cz, r, r, color, mat);
      }
    }
  }
}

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
 * 17. c6_feast_cumin_lamb_chop_skewers (孜然炙烤带骨羊小排铁签架)
 * ========================================================================== */
function buildCuminLambChopSkewers(id, ctx) {
  const g = grid(94, 48, 58, 0.0055);

  // Dark walnut heat-insulating under-board (y = 0..3)
  sculptChamferBoard(g, {
    x0: 4, x1: 89, z0: 5, z1: 52, y0: 0, y1: 3,
    chamfer: 5,
    bodyColor: M.walnutDark,
    rimColor: M.oakWarm,
    grooveInset: 4,
    grooveColor: M.oakDark,
  });

  // Recessed black-basalt & terracotta charcoal sizzle trough (y = 4..9)
  sculptChamferBoard(g, {
    x0: 10, x1: 83, z0: 10, z1: 44, y0: 4, y1: 6,
    chamfer: 4,
    bodyColor: M.darkBasalt,
    rimColor: M.terracottaDark,
    rimH: 3,
  });

  // Charcoal lumps & glowing red-orange embers inside trough
  for (let x = 14; x <= 79; x += 3) {
    for (let z = 14; z <= 40; z += 3) {
      const h = ((x * 7 + z * 11) % 3);
      const isEmber = ((x + z) % 4 === 0);
      g.ellipsoid(
        x,
        7 + h * 0.4,
        z,
        2.1,
        1.4,
        2.0,
        isEmber ? ((x % 2 === 0) ? M.emberOrange : M.emberGold) : M.charcoal,
        isEmber ? MAT_EMBER : 1
      );
    }
  }

  // Wrought-iron A-frame leaning skewer rack at rear (z = 12..16, rising to y = 32)
  for (const sx of [13, 80]) {
    strand(g, [[sx, 7, 13], [sx, 31, 16]], M.wroughtIron, 1.35, MAT_IRON);
    strand(g, [[sx, 7, 38], [sx, 31, 16]], M.wroughtIron, 1.25, MAT_IRON);
  }
  strand(g, [[12, 31, 16], [81, 31, 16]], M.castIron, 1.45, MAT_IRON);

  // 4 angled flat-steel skewers resting from front rim (z=43, y=11) over rear iron bar (z=14, y=33)
  const skewerXs = [23, 39, 55, 71];
  for (let idx = 0; idx < skewerXs.length; idx += 1) {
    const sx = skewerXs[idx] + (idx % 2 === 0 ? -1 : 1);
    strand(g, [[sx, 10, 45], [sx, 34, 13], [sx, 38, 8]], M.steelBright, 0.9, MAT_IRON);
    // Forged ring grip at top-back of each skewer
    const ringPts = [];
    for (let a = 0; a <= 12; a += 1) {
      const th = (a / 12) * Math.PI * 2;
      ringPts.push([sx + Math.cos(th) * 2.4, 40 + Math.sin(th) * 2.4, 8]);
    }
    strand(g, ringPts, M.wroughtIron, 0, MAT_IRON);

    // 3 frenched lamb rib chops + purple onion & green chili chunks along each skewer
    for (let c = 0; c < 3; c += 1) {
      const u = 0.22 + c * 0.27;
      const cy = 10 + (34 - 10) * u;
      const cz = 45 + (13 - 45) * u;
      // Juicy lamb chop medallion (charred sear bark + amber fat cap + rosy center)
      g.ellipsoid(sx, cy, cz, 5.4, 3.3, 4.2, M.roastMahogany, 1);
      g.ellipsoid(sx + 0.6, cy + 1.0, cz + 0.5, 4.4, 2.5, 3.2, M.amberGlaze, 1);
      g.ellipsoid(sx - 2.6, cy + 0.6, cz, 2.2, 2.2, 2.8, M.fatCream, 1);
      g.ellipsoid(sx + 1.2, cy + 0.4, cz + 1.5, 2.5, 1.6, 1.8, M.meatRosy, 1);
      // Charred grill stripes & cumin/chili crust flecks
      strand(g, [[sx - 4, cy + 2, cz - 1], [sx + 4, cy + 2, cz + 1]], M.searBark, 0, 1);
      g.set(Math.round(sx - 1), Math.round(cy + 3), Math.round(cz), M.cuminSeed, 1);
      g.set(Math.round(sx + 2), Math.round(cy + 3), Math.round(cz - 1), M.chiliRed, 1);
      g.set(Math.round(sx), Math.round(cy + 3), Math.round(cz + 1), M.cuminSeed, 1);

      // Frenched curved ivory lamb rib bone arcing out from each chop
      const dir = (c + idx) % 2 === 0 ? 1 : -1;
      sculptTube(g, [
        [sx + dir * 3.5, cy + 0.5, cz, 1.3, 1.3, 1.3],
        [sx + dir * 7.0, cy + 4.0, cz - 0.8, 1.0, 1.0, 1.0],
      ], M.boneIvory, 1);

      // Alternating roasted purple onion petal & blistered green pepper between chops
      if (c < 2) {
        const vu = u + 0.135;
        const vy = 10 + (34 - 10) * vu;
        const vz = 45 + (13 - 45) * vu;
        g.ellipsoid(
          sx,
          vy,
          vz,
          3.4,
          1.9,
          2.2,
          c === 0 ? M.purpleOnion : M.herbBright,
          1
        );
      }
    }
  }

  // Front garnish ledge: fresh green lime wedge + small cumin-chili spice pinch dish
  sculptCitrusWedge(g, 16, 4, 48, 5, 0.35, M.limeRind, M.porcelain, M.limePulp);
  latheHollowVessel(g, {
    cx: 77, cz: 47,
    profile: [[4, 4.5, 4.5], [8, 6.0, 6.0]],
    wall: 1.6, floorTopY: 5,
    outerColor: M.porcelain, innerColor: M.porcelainShadow, mat: 1,
  });
  fillEllipticalDisc(g, 77, 7, 47, 4.2, 4.2, M.cuminSeed, 1);
  fillEllipticalDisc(g, 78, 8, 47, 2.4, 2.4, M.chiliRed, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 18. c6_feast_braised_meat_platter_bowl (浓油赤酱红烧卤肉青花大海碗)
 * ========================================================================== */
function buildBraisedMeatPlatterBowl(id, ctx) {
  const g = grid(74, 42, 72, 0.0056);
  const cx = 37;
  const cz = 36;

  // Woven bamboo coaster base (y = 0..3)
  latheSolid(g, cx, cz, [[0, 24], [2, 26], [3, 25]], M.bambooGold, 1);
  for (let a = 0; a < 24; a += 1) {
    const th = (a / 24) * Math.PI * 2;
    g.set(
      Math.round(cx + Math.cos(th) * 25),
      2,
      Math.round(cz + Math.sin(th) * 25),
      a % 2 === 0 ? M.wickerDark : M.bambooPale,
      1
    );
  }

  // Thick-walled blue-and-white floral porcelain deep sharing bowl (y = 3..23)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [3, 18, 18],
      [6, 21, 21],
      [13, 28, 28],
      [19, 32, 32],
      [23, 33.5, 33.5],
    ],
    wall: 2.8,
    floorTopY: 7,
    outerColor: M.porcelain,
    innerColor: M.porcelainShadow,
    rimColor: M.cobaltBlue,
    bandY: 15,
    bandColor: M.cobaltLight,
    mat: 1,
  });
  // Cobalt lotus scroll motifs around exterior belly
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 30.2);
    const rz = Math.round(cz + Math.sin(a) * 30.2);
    g.box(rx - 1, 17, rz - 1, rx + 1, 19, rz + 1, M.cobaltBlue, 1);
  }

  // Rich dark amber-caramel master braising stock filling interior up to y = 17
  for (let y = 8; y <= 17; y += 1) {
    const r = 17 + (y - 8) * 1.25;
    fillEllipticalDisc(g, cx, y, cz, r, r, y === 17 ? M.soyCaramel : M.searBark, 1);
  }

  // Stacked glossy layered red-braised pork belly cubes (五花大肉块: caramel skin, cream fat, ruby lean)
  const bellyCubes = [
    [cx - 8, 17, cz - 5, 10, 9, 9],
    [cx + 3, 17, cz - 7, 10, 9, 9],
    [cx - 3, 17, cz + 4, 10, 9, 9],
    [cx - 3, 24, cz - 2, 9, 8, 9],
  ];
  for (const [bx, by, bz, wx, wy, wz] of bellyCubes) {
    const x0 = Math.round(bx - wx * 0.5);
    const x1 = Math.round(bx + wx * 0.5);
    const z0 = Math.round(bz - wz * 0.5);
    const z1 = Math.round(bz + wz * 0.5);
    for (let dy = 0; dy < wy; dy += 1) {
      let layerCol = M.roastMahogany;
      if (dy >= wy - 2) layerCol = M.braiseAmber;
      else if (dy === wy - 3 || dy === 2) layerCol = M.fatCream;
      else if (dy >= 3 && dy <= wy - 4) layerCol = M.meatRuby;
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const edge = (x === x0 || x === x1) && (z === z0 || z === z1);
          if (!edge) g.set(x, by + dy, z, evalColor(layerCol, x, by + dy, z), 1);
        }
      }
    }
  }

  // Shingled fan of marbled braised beef-shank slices (花腱切片) along +X/+Z arc
  for (let s = 0; s < 4; s += 1) {
    const sx = cx + 11 + s * 2;
    const sz = cz + 2 + s * 3;
    g.ellipsoid(sx, 19 + s * 0.5, sz, 5.5, 2.2, 4.0, M.roastMahogany, 1);
    strand(g, [[sx - 3, 20 + s * 0.5, sz - 1], [sx + 3, 21 + s * 0.5, sz + 1]], M.collagenGold, 0, 1);
  }

  // Two halved soy-marinated soft-boiled eggs (流心卤蛋) at front-left
  for (const [ex, ez] of [[cx - 14, cz + 8], [cx - 5, cz + 15]]) {
    g.ellipsoid(ex, 18, ez, 5.2, 3.4, 4.4, M.eggSoy, 1);
    fillEllipticalDisc(g, ex, 20, ez, 4.5, 3.8, M.eggWhite, 1);
    g.ellipsoid(ex, 21, ez, 2.6, 1.6, 2.3, M.eggYolk, 1);
  }

  // Blanched emerald bok-choy hearts (青菜心) & star anise spice
  for (const [gx, gz, dx] of [[cx + 12, cz - 12, 4], [cx - 16, cz - 8, -4]]) {
    sculptTube(g, [
      [gx, 18, gz, 2.4, 1.8, 2.4],
      [gx + dx, 22, gz - 3, 3.2, 1.6, 2.8],
    ], M.herbBright, 1);
    g.ellipsoid(gx, 18, gz, 2.0, 1.6, 2.0, M.celadon, 1);
  }
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    strand(g, [[cx + 5, 21, cz + 13], [cx + 5 + Math.cos(a) * 3.2, 21, cz + 13 + Math.sin(a) * 3.2]], M.starAnise, 0, 1);
  }

  // White porcelain soup spoon resting diagonally on back-right bowl rim (reaching y = 37)
  sculptTube(g, [
    [cx + 9, 19, cz - 4, 3.8, 1.6, 3.2],
    [cx + 18, 24, cz - 14, 1.8, 1.3, 1.8],
    [cx + 28, 36, cz - 24, 1.5, 1.2, 1.5],
  ], M.porcelain, 1);
  strand(g, [[cx + 19, 25, cz - 15], [cx + 28, 37, cz - 24]], M.cobaltLight, 0, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 19. c6_feast_red_braised_wyvern_stew (红烩飞龙筋腩双耳陶煲)
 * ========================================================================== */
function buildRedBraisedWyvernStew(id, ctx) {
  const g = grid(80, 46, 66, 0.0058);
  const cx = 38;
  const cz = 33;

  // Braided straw trivet ring pad (y = 0..3)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [[0, 23, 21], [3, 25, 23]],
    wall: 5.5,
    floorTopY: 1,
    outerColor: M.bambooGold,
    innerColor: M.wickerDark,
    mat: 1,
  });

  // Heavy crimson-enamel cast-iron & hunter clay casserole pot (y = 3..24)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [3, 20, 18],
      [8, 26, 23],
      [18, 28, 25],
      [24, 27, 24],
    ],
    wall: 2.8,
    floorTopY: 7,
    outerColor: M.enamelCrimson,
    innerColor: M.castIron,
    rimColor: M.castIron,
    bandY: 20,
    bandColor: M.enamelOrange,
    mat: 1,
  });

  // Twin cast-iron loop ear handles on -X and +X
  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx + s * 26, 19, cz - 6, 1.7, 1.7, 1.7],
      [cx + s * 33, 21, cz - 4, 1.7, 1.7, 1.7],
      [cx + s * 33, 21, cz + 4, 1.7, 1.7, 1.7],
      [cx + s * 26, 19, cz + 6, 1.7, 1.7, 1.7],
    ], M.castIron, MAT_IRON);
  }

  // Tilted crimson casserole lid leaning against back-right rim & straw pad (reaching y = 41)
  for (let u = -14; u <= 14; u += 1) {
    for (let v = -14; v <= 14; v += 1) {
      const r2 = (u * u + v * v) / (14 * 14);
      if (r2 > 1.0) continue;
      const dome = Math.sqrt(Math.max(0, 1 - r2)) * 3.5;
      const lx = Math.round(cx + 20 + u * 0.55 + dome * 0.65);
      const ly = Math.round(22 - v * 1.15 + dome * 0.55);
      const lz = Math.round(cz - 14 + u * 0.72 - v * 0.35);
      if (ly >= 2) {
        g.ellipsoid(lx, ly, lz, 1.1, 1.1, 1.1, r2 > 0.84 ? M.castIron : M.enamelCrimson, 1);
      }
    }
  }
  g.ellipsoid(cx + 24, 26, cz - 14, 2.6, 2.6, 2.6, M.brassGold, MAT_IRON);

  // Rich burgundy red-wine tomato braise filling pot up to y = 20
  for (let y = 8; y <= 20; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 23.5, 20.5, M.redWineBroth, 1);
  }

  // Chunky seared wyvern tail-brisket cubes laced with golden collagen veins
  const wyvernChunks = [
    [cx - 8, 22, cz - 3, 6.2, 4.4, 5.4],
    [cx + 4, 22, cz - 5, 6.0, 4.6, 5.0],
    [cx - 2, 23, cz + 6, 6.4, 4.5, 5.2],
    [cx - 1, 26, cz - 1, 5.5, 4.0, 4.8],
    [cx + 10, 21, cz + 4, 5.2, 3.8, 4.6],
  ];
  for (const [mx, my, mz, rx, ry, rz] of wyvernChunks) {
    g.ellipsoid(mx, my, mz, rx, ry, rz, M.roastMahogany, 1);
    g.ellipsoid(mx, my + 1.2, mz, rx * 0.76, ry * 0.65, rz * 0.76, M.searBark, 1);
    strand(g, [[mx - rx * 0.6, my + 2, mz - 1], [mx + rx * 0.6, my + 2.5, mz + 1]], M.collagenGold, 0.8, 1);
  }

  // Golden potato wedges, sweet orange carrot chunks, sour-cream swirl & bay leaves
  for (const [px, pz] of [[cx - 14, cz + 4], [cx + 12, cz - 6], [cx - 11, cz - 10]]) {
    g.ellipsoid(px, 21.5, pz, 3.8, 2.5, 3.0, M.potatoGold, 1);
  }
  for (const [kx, kz] of [[cx - 10, cz + 11], [cx + 7, cz + 11], [cx + 2, cz - 12]]) {
    g.ellipsoid(kx, 21.5, kz, 3.2, 2.2, 2.8, M.carrotOrange, 1);
  }
  // Sour cream spiral swirl
  for (let s = 0; s <= 18; s += 1) {
    const a = (s / 18) * Math.PI * 2.5;
    const r = 1.2 + (s / 18) * 6.5;
    g.set(Math.round(cx - 2 + Math.cos(a) * r), 21, Math.round(cz + 2 + Math.sin(a) * r), M.vanillaCream, 1);
  }
  // Whole bay leaves
  g.ellipsoid(cx - 6, 28, cz + 1, 3.8, 1.0, 1.9, M.herbDark, 1);
  g.ellipsoid(cx + 6, 25, cz - 1, 3.4, 1.0, 1.8, M.herbBright, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 20. c6_feast_cream_wild_mushroom_soup (松茸野菌浓香奶油汤面包盅)
 * ========================================================================== */
function buildCreamWildMushroomSoup(id, ctx) {
  const g = grid(72, 44, 68, 0.0055);
  const cx = 36;
  const cz = 35;

  // Turned dark-walnut round charger plate (y = 0..5)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 24, 23],
      [2, 29, 28],
      [5, 33, 31],
    ],
    wall: 3.5,
    floorTopY: 3,
    outerColor: M.walnutDark,
    innerColor: M.oakWarm,
    rimColor: M.oakHoney,
    mat: 1,
  });

  // Hollowed golden sourdough boule bread-bowl (y = 4..25)
  latheHollowVessel(g, {
    cx: cx - 1,
    cz: cz + 1,
    profile: [
      [4, 17, 16],
      [9, 22, 21],
      [16, 23.5, 22.5],
      [22, 21.5, 20.5],
      [25, 19.5, 18.5],
    ],
    wall: 3.6,
    floorTopY: 9,
    outerColor: M.breadCrust,
    innerColor: M.breadCrumb,
    rimColor: M.breadCrumb,
    bandY: 14,
    bandColor: M.breadMahogany,
    mat: 1,
  });
  // Flour-dusted expansion scores on exterior bread boule
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const sx = cx - 1 + Math.cos(a) * 22.5;
    const sz = cz + 1 + Math.sin(a) * 21.5;
    strand(g, [[sx, 11, sz], [sx * 0.96 + (cx - 1) * 0.04, 20, sz * 0.96 + (cz + 1) * 0.04]], M.flourDust, 0.8, 1);
  }

  // Carved bread-lid cap leaning upright against back-left rim of plate (y = 4..36)
  for (let u = -10; u <= 10; u += 1) {
    for (let v = -10; v <= 10; v += 1) {
      const r2 = (u * u + v * v) / 100;
      if (r2 > 1.0) continue;
      const dome = Math.sqrt(Math.max(0, 1 - r2)) * 4.5;
      const lx = Math.round(cx - 20 + u * 0.45 - dome * 0.7);
      const ly = Math.round(18 - v * 1.15 + dome * 0.4);
      const lz = Math.round(cz - 14 + u * 0.82 - v * 0.25);
      if (ly >= 4) {
        g.ellipsoid(lx, ly, lz, 1.1, 1.1, 1.1, dome > 1.8 ? M.breadCrust : M.breadCrumb, 1);
      }
    }
  }
  g.ellipsoid(cx - 24, 32, cz - 14, 2.2, 2.4, 2.2, M.breadMahogany, 1);

  // Velvety ivory-cream mushroom soup filling bread bowl up to y = 22
  for (let y = 10; y <= 22; y += 1) {
    fillEllipticalDisc(g, cx - 1, y, cz + 1, 16.5, 15.5, M.creamSoup, 1);
  }

  // Sculpted sliced matsutake / wild umber mushrooms floating in relief (cap + gill + stem T-silhouette)
  const shrooms = [
    [cx - 6, 23, cz - 2, 0.3],
    [cx + 5, 23, cz + 2, -0.5],
    [cx - 2, 23, cz + 8, 1.1],
    [cx + 2, 24, cz - 6, -0.2],
  ];
  for (const [mx, my, mz, ang] of shrooms) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    // Curved brown mushroom cap slice
    for (let t = -5; t <= 5; t += 1) {
      const arch = Math.round(Math.sqrt(Math.max(0, 25 - t * t)) * 0.7);
      const px = Math.round(mx + ca * t);
      const pz = Math.round(mz + sa * t);
      g.box(px, my, pz, px + 1, my + 1 + (arch > 2 ? 1 : 0), pz + 1, Math.abs(t) >= 4 ? M.mushroomUmber : M.mushroomCap, 1);
    }
    // Stem & pale gill underside
    for (let s = 1; s <= 4; s += 1) {
      const sx = Math.round(mx - sa * s);
      const sz = Math.round(mz + ca * s);
      g.box(sx, my, sz, sx + 1, my + 1, sz + 1, M.mushroomGill, 1);
    }
  }

  // Golden toasted sourdough croutons, cracked black pepper & parsley sprig
  for (const [tx, tz] of [[cx - 9, cz + 5], [cx + 8, cz - 3], [cx + 4, cz + 9]]) {
    g.box(tx - 1, 22, tz - 1, tx + 2, 25, tz + 2, M.crispyGold, 1);
  }
  for (let p = 0; p < 14; p += 1) {
    const a = p * 2.1;
    const r = 3 + (p % 5) * 2.3;
    g.set(Math.round(cx - 1 + Math.cos(a) * r), 23, Math.round(cz + 1 + Math.sin(a) * r), M.pepperBlack, 1);
  }
  sculptHerbSprig(g, [[cx - 3, 24, cz], [cx, 27, cz + 2], [cx + 4, 26, cz]], M.herbDark, M.herbBright);

  // Brass soup spoon resting on right charger rim (y = 5..16)
  sculptTube(g, [
    [cx + 24, 6, cz + 12, 3.2, 1.3, 4.2],
    [cx + 26, 8, cz, 1.3, 1.1, 1.3],
    [cx + 25, 11, cz - 14, 1.4, 1.1, 1.4],
  ], M.brassGold, MAT_IRON);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 21. c6_feast_crab_roe_baked_rice_crock (金黄蟹黄芝士焗饭双耳砂盅)
 * ========================================================================== */
function buildCrabRoeBakedRiceCrock(id, ctx) {
  const g = grid(74, 46, 64, 0.0055);
  const cx = 37;
  const cz = 32;

  // Dark slate & oak trivet coaster (y = 0..3)
  sculptChamferBoard(g, {
    x0: 10, x1: 64, z0: 8, z1: 56, y0: 0, y1: 3,
    chamfer: 8,
    bodyColor: M.slatePlate,
    rimColor: M.oakWarm,
  });

  // Orange-red & celadon stoneware gratin crock (y = 3..22)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [3, 18, 16],
      [7, 23, 20],
      [16, 26, 23],
      [22, 27, 24],
    ],
    wall: 2.8,
    floorTopY: 7,
    outerColor: M.enamelOrange,
    innerColor: M.porcelain,
    rimColor: M.celadon,
    bandY: 13,
    bandColor: M.terracottaDark,
    mat: 1,
  });

  // Sculpted red crab-claw side lug handles on -X and +X
  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx + s * 25, 16, cz - 5, 2.2, 2.0, 2.2],
      [cx + s * 32, 19, cz - 2, 2.4, 2.2, 2.4],
      [cx + s * 31, 21, cz + 4, 1.6, 1.6, 1.6],
    ], M.crabShellRed, 1);
    sculptTube(g, [
      [cx + s * 25, 15, cz + 4, 1.8, 1.7, 1.8],
      [cx + s * 30, 17, cz + 6, 1.3, 1.3, 1.3],
    ], M.crabRoeOrange, 1);
  }

  // Bubbling gratinated crab-roe & aged-cheese dome crust (y = 8..24)
  for (let y = 8; y <= 21; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 23.2, 20.2, y < 18 ? M.pastaLight : M.cheeseMelted, 1);
  }
  g.ellipsoid(cx, 21.5, cz, 22.5, 3.2, 19.5, M.cheeseMelted, 1);
  // Golden-brown gratin blister spots & rich orange crab-roe pockets
  for (let i = 0; i < 32; i += 1) {
    const a = i * 2.399;
    const r = Math.sqrt(i) * 3.5;
    const bx = cx + Math.cos(a) * r;
    const bz = cz + Math.sin(a) * (r * 0.85);
    const col = i % 3 === 0 ? M.crabRoeOrange : i % 2 === 0 ? M.cheeseBlister : M.cheesePale;
    g.ellipsoid(bx, 23.5, bz, 2.4, 1.3, 2.2, col, 1);
  }

  // Centerpiece whole crimson rock-crab carapace shell tilted atop gratin (y = 22..35)
  for (let u = -12; u <= 12; u += 1) {
    for (let v = -9; v <= 9; v += 1) {
      const d = (u * u) / 144 + (v * v) / 81;
      if (d > 1.0) continue;
      const dome = Math.sqrt(Math.max(0, 1 - d)) * 6.5;
      const sx = Math.round(cx - 2 + u);
      const sy = Math.round(23 + dome - v * 0.35);
      const sz = Math.round(cz - 2 + v);
      const col = d > 0.82 && (Math.abs(u) % 3 === 0)
        ? M.crabRoeOrange
        : dome > 4.8
          ? M.enamelCrimson
          : M.crabShellRed;
      g.ellipsoid(sx, sy, sz, 1.0, 1.0, 1.0, col, 1);
    }
  }
  // Crab carapace frontal eye-stalks & serrated anterolateral spines
  for (const s of [-1, 1]) {
    g.set(cx - 2 + s * 3, 28, cz + 7, M.pepperBlack, 1);
    for (let sp = 1; sp <= 3; sp += 1) {
      g.ellipsoid(cx - 2 + s * (8 + sp * 1.4), 25 + sp * 0.4, cz - 1 + sp * 2, 1.3, 0.9, 1.3, M.boneIvory, 1);
    }
  }

  // Silver spoon lifting a gooey cheese-pull scoop on front-right (reaching y = 39)
  sculptTube(g, [
    [cx + 10, 22, cz + 8, 3.4, 1.4, 2.8],
    [cx + 18, 28, cz + 15, 1.4, 1.2, 1.4],
    [cx + 26, 38, cz + 22, 1.5, 1.2, 1.5],
  ], M.silverSpoon, MAT_IRON);
  // Stretched melted cheese strands connecting spoon bowl to crock crust
  strand(g, [[cx + 9, 23, cz + 7], [cx + 12, 26, cz + 10]], M.cheesePale, 1.2, 1);
  strand(g, [[cx + 11, 22, cz + 9], [cx + 13, 26, cz + 11]], M.crabRoeOrange, 0.9, 1);

  // Chopped green scallion garnish
  for (let k = 0; k < 14; k += 1) {
    const a = k * 1.7;
    g.set(Math.round(cx + Math.cos(a) * 16), 24, Math.round(cz + Math.sin(a) * 14), M.herbBright, 1);
  }

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 22. c6_feast_crag_lizard_ragu_pasta (岩蜥肉酱手工宽管面深瓷盘)
 * ========================================================================== */
function buildCragLizardRaguPasta(id, ctx) {
  const g = grid(76, 40, 74, 0.0056);
  const cx = 38;
  const cz = 37;

  // Wide-rimmed vintage celadon-green-bordered white porcelain deep pasta plate (y = 0..13)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 19, 19],
      [3, 22, 22],
      [9, 29, 29],
      [13, 35, 35],
    ],
    wall: 3.4,
    floorTopY: 4,
    outerColor: M.porcelain,
    innerColor: M.porcelainShadow,
    rimColor: M.celadonDeep,
    bandY: 11,
    bandColor: M.celadon,
    mat: 1,
  });

  // Base pasta & rich tomato-chili ragu pool in deep well (y = 5..12)
  for (let y = 5; y <= 11; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 19 + (y - 5) * 0.9, 19 + (y - 5) * 0.9, y < 10 ? M.pastaGold : M.raguRed, 1);
  }

  // 18 individually sculpted diagonal-cut handmade rigatoni/penne tubes & ribbon loops piled in 3D
  for (let i = 0; i < 18; i += 1) {
    const layer = (i / 6) | 0;
    const a = (i % 6) * (Math.PI / 3) + layer * 0.52;
    const dist = (2.5 - layer) * 6.5 + (i % 2) * 2.0;
    const px = cx + Math.cos(a) * dist;
    const pz = cz + Math.sin(a) * dist;
    const py = 12 + layer * 3.8 + (i % 2) * 1.2;
    const yaw = a + 0.85 + layer * 0.4;
    const dx = Math.cos(yaw) * 4.8;
    const dz = Math.sin(yaw) * 4.8;
    const dy = (i % 3 === 0 ? 1.8 : -1.2);
    const tubeCol = i % 3 === 0 ? M.pastaLight : M.pastaGold;
    sculptTube(g, [
      [px - dx, py - dy, pz - dz, 2.3, 2.1, 2.3],
      [px + dx, py + dy, pz + dz, 2.3, 2.1, 2.3],
    ], tubeCol, 1);
    // Dark hollow bore openings at both diagonal-cut ends of each pasta tube
    g.set(Math.round(px - dx), Math.round(py - dy), Math.round(pz - dz), M.raguRed, 1);
    g.set(Math.round(px + dx), Math.round(py + dy), Math.round(pz + dz), M.raguRed, 1);
  }

  // Thick slow-simmered ruby crag-lizard meat ragu mound & minced loin chunks (y = 16..25)
  g.ellipsoid(cx, 19, cz, 13.5, 4.5, 13.5, M.raguRed, 1);
  for (let m = 0; m < 16; m += 1) {
    const a = m * 2.399;
    const r = Math.sqrt(m) * 3.2;
    const mx = cx + Math.cos(a) * r;
    const mz = cz + Math.sin(a) * r;
    const my = 21.5 - (r / 14) * 3.5;
    g.ellipsoid(mx, my, mz, 2.4, 1.8, 2.2, m % 2 === 0 ? M.roastMahogany : M.enamelCrimson, 1);
  }

  // Shaved snow-white aged hard-cheese curls & crispy fried sage / basil crown
  for (let c = 0; c < 14; c += 1) {
    const a = c * 1.9;
    const r = 2 + (c % 5) * 2.5;
    const sx = Math.round(cx + Math.cos(a) * r);
    const sz = Math.round(cz + Math.sin(a) * r);
    strand(g, [[sx, 23, sz], [sx + 2, 24, sz - 1]], M.vanillaCream, 0.7, 1);
  }
  sculptHerbSprig(g, [[cx - 3, 23, cz], [cx, 27, cz + 2], [cx + 4, 26, cz - 1]], M.herbDark, M.herbBright);
  g.ellipsoid(cx - 5, 25, cz - 2, 3.2, 1.0, 1.8, M.herbBright, 1);

  // Angled silver pasta fork twirling a raised pasta nest on the upper-right (reaching y = 36)
  for (const tOff of [-1.5, 0, 1.5]) {
    strand(g, [
      [cx + 6, 19, cz + 4 + tOff],
      [cx + 15, 25, cz + 12 + tOff * 0.7],
    ], M.silverSpoon, 0.6, MAT_IRON);
  }
  sculptTube(g, [
    [cx + 14, 25, cz + 12, 1.6, 1.2, 1.6],
    [cx + 27, 36, cz + 24, 1.6, 1.3, 1.6],
  ], M.silverSpoon, MAT_IRON);
  // Pasta ribbon wrapped around fork tines
  sculptTube(g, [
    [cx + 8, 20, cz + 3, 1.8, 1.8, 1.8],
    [cx + 11, 23, cz + 8, 1.8, 1.8, 1.8],
    [cx + 8, 18, cz + 9, 1.8, 1.8, 1.8],
  ], M.pastaLight, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 23. c6_feast_golden_fried_shrimp_basket (金丝酥炸凤尾大虾柳编食篮)
 * ========================================================================== */
function buildGoldenFriedShrimpBasket(id, ctx) {
  const g = grid(74, 50, 68, 0.0056);
  const cx = 37;
  const cz = 34;

  // Fine willow/bamboo woven oval basket (y = 0..17)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 21, 18],
      [4, 25, 21],
      [12, 30, 26],
      [17, 33, 28],
    ],
    wall: 2.8,
    floorTopY: 4,
    outerColor: M.wickerWarm,
    innerColor: M.bambooGold,
    rimColor: M.wickerDark,
    bandY: 10,
    bandColor: M.bambooPale,
    mat: 1,
  });
  // Arched braided willow ear handles on -X and +X
  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx + s * 31, 15, cz - 7, 1.6, 1.6, 1.6],
      [cx + s * 35, 22, cz, 1.6, 1.6, 1.6],
      [cx + s * 31, 15, cz + 7, 1.6, 1.6, 1.6],
    ], M.wickerDark, 1);
  }

  // White lace oil-absorbing liner paper with 4 pointed corners rising above basket rim
  for (let y = 5; y <= 14; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 22 + (y - 5) * 0.6, 18 + (y - 5) * 0.5, y < 11 ? M.lacePaper : M.herbBright, 1);
  }
  for (const [ang, hPeak] of [[0.65, 24], [2.45, 25], [3.85, 23], [5.55, 24]]) {
    for (let da = -0.32; da <= 0.32; da += 0.04) {
      const t = 1 - Math.abs(da) / 0.32;
      const topY = Math.round(16 + t * (hPeak - 16));
      for (let y = 14; y <= topY; y += 1) {
        const r = 27 + (y - 14) * 0.45;
        const px = Math.round(cx + Math.cos(ang + da) * r);
        const pz = Math.round(cz + Math.sin(ang + da) * (r * 0.84));
        g.set(px, y, pz, (y === topY && Math.round(da * 50) % 2 === 0) ? M.porcelainShadow : M.lacePaper, 1);
      }
    }
  }

  // Crisp shredded green cabbage cushion inside basket (y = 14..17)
  for (let i = 0; i < 28; i += 1) {
    const a = i * 1.85;
    const r = 5 + (i % 6) * 3.2;
    strand(g, [
      [cx + Math.cos(a) * r, 15, cz + Math.sin(a) * (r * 0.8)],
      [cx + Math.cos(a + 0.4) * (r + 3), 17, cz + Math.sin(a + 0.4) * (r * 0.8 + 2)],
    ], i % 2 === 0 ? M.mintFresh : M.herbBright, 0.9, 1);
  }

  // 5 tall teepee-stacked golden tempura/panko jumbo prawns with flared vermilion phoenix tails (up to y = 45)
  const prawns = [
    { ang: 0.2, rBase: 14, yTop: 42 },
    { ang: 1.45, rBase: 14, yTop: 44 },
    { ang: 2.75, rBase: 15, yTop: 41 },
    { ang: 4.05, rBase: 14, yTop: 45 },
    { ang: 5.25, rBase: 13, yTop: 39 },
  ];
  for (let idx = 0; idx < prawns.length; idx += 1) {
    const pr = prawns[idx];
    const ca = Math.cos(pr.ang);
    const sa = Math.sin(pr.ang);
    const bx = cx + ca * pr.rBase;
    const bz = cz + sa * (pr.rBase * 0.82);
    const tx = cx + ca * 3.2;
    const tz = cz + sa * 2.8;
    const mx = cx + ca * 10.5;
    const mz = cz + sa * 8.5;

    // Thick golden panko-crusted curved shrimp body
    sculptTube(g, [
      [bx, 16, bz, 4.6, 4.2, 4.6],
      [mx, 27, mz, 3.8, 3.8, 3.8],
      [tx, pr.yTop - 5, tz, 2.3, 2.3, 2.3],
    ], idx % 2 === 0 ? M.pankoGold : M.crispyGold, 1);

    // Crunchy golden panko crumb clusters along prawn exterior
    for (let c = 0; c < 8; c += 1) {
      const u = c / 7;
      const cxP = bx + (tx - bx) * u + ca * 2.2;
      const cyP = 17 + (pr.yTop - 6 - 17) * u;
      const czP = bz + (tz - bz) * u + sa * 2.2;
      g.ellipsoid(cxP, cyP, czP, 1.5, 1.2, 1.5, c % 2 === 0 ? M.pankoLight : M.amberGlaze, 1);
    }

    // Flared vermilion-red phoenix tail fan jutting proudly at top!
    for (const fan of [-2.2, 0, 2.2]) {
      strand(g, [
        [tx, pr.yTop - 5, tz],
        [tx + ca * 3.5 - sa * fan, pr.yTop, tz + sa * 3.5 + ca * fan],
      ], fan === 0 ? M.crabRoeOrange : M.shrimpTailRed, 1.1, 1);
    }
  }

  // Porcelain dipping sauce ramekin (sweet-chili / tartar) & fresh lemon wedge at front
  latheHollowVessel(g, {
    cx: cx + 14, cz: cz + 12,
    profile: [[15, 5.5, 5.5], [21, 7.0, 7.0]],
    wall: 1.7, floorTopY: 16,
    outerColor: M.porcelain, innerColor: M.porcelainShadow, mat: 1,
  });
  fillEllipticalDisc(g, cx + 14, 19, cz + 12, 5.0, 5.0, M.vanillaCream, 1);
  fillEllipticalDisc(g, cx + 14, 20, cz + 12, 3.0, 3.0, M.chiliRed, 1);
  sculptCitrusWedge(g, cx - 15, 16, cz + 12, 6, -0.4, M.lemonRind, M.porcelain, M.lemonPulp);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 24. c6_feast_herbal_simmered_venison (当归百草慢炖鹿肉滋补药盅)
 * ========================================================================== */
function buildHerbalSimmeredVenison(id, ctx) {
  const g = grid(76, 48, 64, 0.0058);
  const cx = 36;
  const cz = 31;

  // Carved dark rosewood presentation tray with corner feet (y = 0..4)
  sculptChamferBoard(g, {
    x0: 6, x1: 69, z0: 6, z1: 57, y0: 0, y1: 4,
    chamfer: 5,
    bodyColor: M.rosewood,
    rimColor: M.oakWarm,
    rimH: 1,
  });

  // Bulbous purple-clay Zisha double-ear medicinal claypot (y = 4..28)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [4, 17, 17],
      [9, 24, 24],
      [18, 25.5, 25.5],
      [24, 21.5, 21.5],
      [28, 22.5, 22.5],
    ],
    wall: 2.8,
    floorTopY: 8,
    outerColor: M.zishaPurple,
    innerColor: M.zishaWarm,
    rimColor: M.brassGold,
    bandY: 18,
    bandColor: M.terracottaDark,
    mat: 1,
  });

  // Twin Zisha loop ear handles with brass ring accents
  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx + s * 24, 21, cz - 3, 1.7, 1.7, 1.7],
      [cx + s * 29, 23, cz, 1.8, 1.8, 1.8],
      [cx + s * 24, 16, cz + 3, 1.7, 1.7, 1.7],
    ], M.zishaWarm, 1);
  }

  // Domed Zisha claypot lid tilted open on back-right shoulder (y = 18..43)
  for (let u = -12; u <= 12; u += 1) {
    for (let v = -12; v <= 12; v += 1) {
      const r2 = (u * u + v * v) / 144;
      if (r2 > 1.0) continue;
      const dome = Math.sqrt(Math.max(0, 1 - r2)) * 5.0;
      const lx = Math.round(cx + 15 + u * 0.65 + dome * 0.55);
      const ly = Math.round(29 - v * 0.85 + dome * 0.72);
      const lz = Math.round(cz - 11 + u * 0.65 - v * 0.45);
      if (ly >= 5) {
        g.ellipsoid(lx, ly, lz, 1.1, 1.1, 1.1, r2 > 0.85 ? M.brassGold : M.zishaPurple, 1);
      }
    }
  }
  // Gourd finial knob atop tilted lid
  sculptTube(g, [
    [cx + 18, 34, cz - 12, 2.4, 2.4, 2.4],
    [cx + 21, 39, cz - 14, 1.8, 1.8, 1.8],
  ], M.brassLight, MAT_IRON);

  // Clear luminous amber medicinal broth up to y = 24
  for (let y = 9; y <= 24; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 18.2, 18.2, M.herbalAmber, 1);
  }

  // Simmered tender venison rib & shank cuts emerging from broth
  const venisonCuts = [
    [cx - 6, 25, cz - 2, 5.6, 3.8, 4.8],
    [cx + 4, 25, cz + 4, 5.4, 3.6, 4.6],
    [cx - 2, 26, cz + 6, 4.8, 3.4, 4.2],
  ];
  for (const [vx, vy, vz, rx, ry, rz] of venisonCuts) {
    g.ellipsoid(vx, vy, vz, rx, ry, rz, M.roastMahogany, 1);
    g.ellipsoid(vx + 1, vy + 1, vz, rx * 0.65, ry * 0.55, rz * 0.65, M.braiseAmber, 1);
    // Bone tip on rib cut
    g.ellipsoid(vx - rx * 0.7, vy + 1.5, vz, 1.8, 1.6, 1.8, M.boneIvory, 1);
  }

  // White ginseng / yam discs (山药白参片), crimson red dates (红枣), wolfberries (枸杞) & angelica leaf
  for (const [yx, yz] of [[cx - 11, cz + 4], [cx + 2, cz - 9], [cx + 10, cz - 2]]) {
    fillEllipticalDisc(g, yx, 25, yz, 3.4, 2.8, M.yamWhite, 1);
    fillEllipticalDisc(g, yx, 26, yz, 2.8, 2.2, M.porcelainShadow, 1);
  }
  // Plump red jujube dates
  g.ellipsoid(cx - 8, 25.5, cz - 8, 3.2, 2.2, 2.2, M.enamelCrimson, 1);
  g.ellipsoid(cx + 8, 25.5, cz + 9, 3.2, 2.2, 2.2, M.enamelCrimson, 1);
  // Bright red goji wolfberries
  for (const [gx, gz] of [[cx - 3, cz - 4], [cx + 5, cz - 1], [cx - 6, cz + 9], [cx + 1, cz + 11]]) {
    g.ellipsoid(gx, 25.5, gz, 1.5, 1.2, 1.2, M.chiliRed, 1);
  }
  sculptHerbSprig(g, [[cx - 2, 26, cz + 1], [cx + 1, 29, cz + 2], [cx + 4, 28, cz]], M.herbDark, M.herbBright);

  // White porcelain medicinal spoon on front tray rest (z = 49..53)
  g.box(cx - 12, 5, 49, cx - 7, 7, 53, M.oakWarm, 1);
  sculptTube(g, [
    [cx + 6, 7, 51, 3.6, 1.4, 2.8],
    [cx - 4, 8, 51, 1.4, 1.1, 1.4],
    [cx - 16, 10, 51, 1.5, 1.2, 1.5],
  ], M.porcelain, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 25. c6_feast_spicy_grilled_sand_scorpion (香辣炭烤脆壳沙蝎猎奇铁盘)
 * ========================================================================== */
function buildSpicyGrilledSandScorpion(id, ctx) {
  const g = grid(88, 44, 58, 0.0056);
  const cx = 44;
  const cz = 29;

  // Charred desert-oak serving board (y = 0..3)
  sculptChamferBoard(g, {
    x0: 4, x1: 83, z0: 5, z1: 52, y0: 0, y1: 3,
    chamfer: 6,
    bodyColor: M.oakDark,
    rimColor: M.oakWarm,
  });

  // Heavy oval cast-iron sizzle platter with twin lug handles (y = 3..9)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [3, 33, 19],
      [6, 36, 21],
      [9, 38, 22],
    ],
    wall: 2.8,
    floorTopY: 5,
    outerColor: M.castIron,
    innerColor: M.wroughtIron,
    rimColor: M.wroughtIron,
    mat: MAT_IRON,
  });
  for (const s of [-1, 1]) {
    sculptTube(g, [
      [cx + s * 37, 8, cz - 5, 1.6, 1.5, 1.6],
      [cx + s * 41, 9, cz, 1.6, 1.5, 1.6],
      [cx + s * 37, 8, cz + 5, 1.6, 1.5, 1.6],
    ], M.castIron, MAT_IRON);
  }

  // Coarse golden-white desert rock-salt & chili-oil bed (y = 6..7)
  fillEllipticalDisc(g, cx, 6, cz, 33.5, 18.5, M.rockSaltBed, 1);
  fillEllipticalDisc(g, cx, 7, cz, 26.0, 14.0, M.amberGlaze, 1);

  // Twin bamboo grill skewers running beneath the roasted sand scorpion along X
  for (const zOff of [-3, 3]) {
    strand(g, [[14, 9, cz + zOff], [75, 10, cz + zOff]], M.bambooGold, 0.9, 1);
  }

  // Segmented roasted crimson-glazed giant sand scorpion body (facing -X, tail arching high at +X)
  for (let seg = 0; seg < 7; seg += 1) {
    const sx = 30 + seg * 4.4;
    const rx = 4.2 - seg * 0.22;
    const rz = 7.4 - seg * 0.45;
    const ry = 3.6 - seg * 0.16;
    const col = seg % 2 === 0 ? M.scorpionCrimson : M.scorpionAmber;
    g.ellipsoid(sx, 11.5, cz, rx, ry, rz, col, 1);
    // White toasted sesame seeds & chili-oil sheen on dorsal tergites
    g.set(Math.round(sx), Math.round(11.5 + ry), cz + (seg % 2 === 0 ? 1 : -1), M.flourDust, 1);
  }

  // 4 pairs of jointed crispy walking legs gripping the salt bed on -Z and +Z
  for (const side of [-1, 1]) {
    for (let leg = 0; leg < 4; leg += 1) {
      const lx = 33 + leg * 5.2;
      sculptTube(g, [
        [lx, 11, cz + side * 5.5, 1.4, 1.4, 1.4],
        [lx + 1.5, 14.5, cz + side * 11.5, 1.2, 1.2, 1.2],
        [lx - 0.5, 7.5, cz + side * 15.5, 1.0, 1.0, 1.0],
      ], M.scorpionAmber, 1);
    }

    // Open roasted front chelae pincers (双螯微张) reaching toward -X
    sculptTube(g, [
      [29, 11.5, cz + side * 4.5, 1.9, 1.7, 1.9],
      [22, 14.0, cz + side * 11.0, 2.2, 1.9, 2.2],
      [15, 16.5, cz + side * 9.0, 3.4, 2.4, 2.8],
    ], M.scorpionCrimson, 1);
    // Upper & lower open pincer fingers exposing white lobster-like meat at joint
    strand(g, [[14, 17, cz + side * 9.5], [9, 19, cz + side * 7.0]], M.crabShellRed, 1.2, 1);
    strand(g, [[14, 15.5, cz + side * 8.0], [10, 15.5, cz + side * 5.5]], M.scorpionAmber, 1.1, 1);
    g.set(15, 17, Math.round(cz + side * 8.5), M.fatCream, 1);
  }

  // Iconic 5-segment metasoma tail arching high overhead (y = 12 -> 39) with cleanly clipped detoxed tip!
  const tailNodes = [
    [57, 12, cz, 3.2, 3.0, 3.4],
    [64, 17, cz, 2.9, 2.8, 3.0],
    [68, 25, cz, 2.6, 2.6, 2.7],
    [65, 33, cz, 2.4, 2.4, 2.4],
    [58, 38, cz, 2.3, 2.2, 2.3],
    [51, 36, cz, 1.9, 1.8, 1.9],
  ];
  sculptTube(g, tailNodes, M.scorpionCrimson, 1);
  for (let n = 1; n < tailNodes.length - 1; n += 1) {
    const [nx, ny, nz] = tailNodes[n];
    g.ellipsoid(nx, ny, nz, 2.9, 1.5, 2.9, M.scorpionAmber, 1);
  }
  // Cleanly severed detoxed tail-tip showing snowy cooked meat core
  g.ellipsoid(50, 35.5, cz, 1.6, 1.6, 1.6, M.boneIvory, 1);

  // Dried red chili pods & fresh green lime wedges on the salt platter
  for (const [cxP, czP, dx] of [[25, cz - 14, -6], [48, cz + 14, 6], [62, cz - 12, 5]]) {
    sculptTube(g, [
      [cxP, 8, czP, 1.6, 1.3, 1.6],
      [cxP + dx, 9.5, czP + 2, 1.0, 0.9, 1.0],
    ], M.chiliRed, 1);
  }
  sculptCitrusWedge(g, 21, 8, cz, 5, 0.2, M.limeRind, M.porcelain, M.limePulp);
  sculptCitrusWedge(g, 71, 8, cz + 8, 5, -0.5, M.limeRind, M.porcelain, M.limePulp);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 26. c6_feast_mushroom_cheese_fondue_pot (山野菌菇热融芝士铜火锅组)
 * ========================================================================== */
function buildMushroomCheeseFonduePot(id, ctx) {
  const g = grid(80, 52, 76, 0.0058);
  const cx = 40;
  const cz = 38;

  // Round Lazy-Susan oak turntable tray with routed food ring (y = 0..4)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 30, 30],
      [2, 35, 35],
      [4, 36, 36],
    ],
    wall: 3.0,
    floorTopY: 3,
    outerColor: M.oakDark,
    innerColor: M.oakHoney,
    rimColor: M.oakWarm,
    mat: 1,
  });

  // Perforated copper & wrought-iron alcohol burner stand (y = 4..18)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [4, 15, 15],
      [10, 14, 14],
      [17, 16, 16],
    ],
    wall: 2.2,
    floorTopY: 5,
    outerColor: M.wroughtIron,
    innerColor: M.castIron,
    rimColor: M.brassGold,
    mat: MAT_IRON,
  });
  // Cutout flame windows around burner wall + glowing alcohol/ember flame core inside!
  for (let w = 0; w < 6; w += 1) {
    const a = (w / 6) * Math.PI * 2;
    for (let r = 10; r <= 16; r += 1) {
      const wx = Math.round(cx + Math.cos(a) * r);
      const wz = Math.round(cz + Math.sin(a) * r);
      for (let y = 8; y <= 13; y += 1) {
        g.clear(wx, y, wz);
      }
    }
  }
  latheSolid(g, cx, cz, [[5, 6.5], [8, 5.5]], M.brassGold, MAT_IRON);
  g.ellipsoid(cx, 10, cz, 4.2, 3.2, 4.2, M.emberOrange, MAT_EMBER);
  g.ellipsoid(cx, 12, cz, 2.6, 2.6, 2.6, M.emberGold, MAT_EMBER);

  // Hammered red-copper twin-handle fondue caquelon pot (y = 16..33)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [16, 15, 15],
      [21, 21, 21],
      [28, 22.5, 22.5],
      [33, 21, 21],
    ],
    wall: 2.6,
    floorTopY: 20,
    outerColor: M.copperBody,
    innerColor: M.steelBright,
    rimColor: M.copperBright,
    bandY: 26,
    bandColor: M.brassGold,
    mat: 1,
  });
  // Turned stub wooden side handle (-X) & brass loop ear (+X)
  sculptTube(g, [
    [cx - 21, 26, cz, 2.2, 2.2, 2.2],
    [cx - 26, 27, cz, 1.9, 1.9, 1.9],
  ], M.brassGold, MAT_IRON);
  sculptTube(g, [
    [cx - 26, 27, cz, 2.3, 2.3, 2.3],
    [cx - 36, 29, cz, 2.6, 2.6, 2.6],
  ], M.walnutDark, 1);
  sculptTube(g, [
    [cx + 21, 28, cz - 4, 1.5, 1.5, 1.5],
    [cx + 26, 29, cz, 1.5, 1.5, 1.5],
    [cx + 21, 28, cz + 4, 1.5, 1.5, 1.5],
  ], M.brassGold, MAT_IRON);

  // Thick bubbling melted alpine cheese inside copper pot (y = 21..31)
  for (let y = 21; y <= 30; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 18.2, 18.2, y === 30 ? M.cheeseMelted : M.cheesePale, 1);
  }
  for (let b = 0; b < 10; b += 1) {
    const a = b * 2.2;
    const r = 3 + (b % 4) * 3.5;
    g.ellipsoid(cx + Math.cos(a) * r, 31, cz + Math.sin(a) * r, 2.6, 1.4, 2.6, b % 2 === 0 ? M.cheesePale : M.cheeseMelted, 1);
    if (b % 3 === 0) g.set(Math.round(cx + Math.cos(a) * r), 32, Math.round(cz + Math.sin(a) * r), M.pepperBlack, 1);
  }

  // Two long wood-handled steel fondue forks dipping bread cube & roasted mushroom (reaching y = 49)
  const forks = [
    { bx: cx - 5, bz: cz - 3, tx: cx - 22, ty: 48, tz: cz - 20, food: 'bread' },
    { bx: cx + 6, bz: cz + 3, tx: cx + 24, ty: 49, tz: cz + 19, food: 'mushroom' },
  ];
  for (const fk of forks) {
    strand(g, [[fk.bx, 29, fk.bz], [fk.tx * 0.72 + cx * 0.28, 42, fk.tz * 0.72 + cz * 0.28]], M.steelBright, 0.8, MAT_IRON);
    sculptTube(g, [
      [fk.tx * 0.72 + cx * 0.28, 42, fk.tz * 0.72 + cz * 0.28, 1.6, 1.6, 1.6],
      [fk.tx, fk.ty, fk.tz, 2.0, 2.0, 2.0],
    ], M.rosewood, 1);
    if (fk.food === 'bread') {
      g.box(fk.bx - 3, 29, fk.bz - 3, fk.bx + 2, 34, fk.bz + 2, M.breadCrust, 1);
      g.box(fk.bx - 2, 29, fk.bz - 2, fk.bx + 1, 32, fk.bz + 1, M.cheeseMelted, 1);
    } else {
      g.ellipsoid(fk.bx, 33, fk.bz, 3.6, 2.4, 3.6, M.mushroomUmber, 1);
      g.ellipsoid(fk.bx, 31, fk.bz, 2.2, 2.0, 2.2, M.cheesePale, 1);
    }
  }

  // Alternating clusters of crusty sourdough bread cubes & roasted forest bolete mushrooms around turntable ring
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(a) * 26.5);
    const rz = Math.round(cz + Math.sin(a) * 26.5);
    if (k % 2 === 0) {
      g.box(rx - 3, 4, rz - 3, rx + 3, 9, rz + 3, M.breadCrust, 1);
      g.box(rx - 2, 9, rz - 2, rx + 2, 10, rz + 2, M.breadCrumb, 1);
    } else {
      latheSolid(g, rx, rz, [[4, 1.8], [7, 2.0]], M.mushroomGill, 1);
      g.ellipsoid(rx, 8.5, rz, 4.2, 2.4, 4.2, k % 3 === 0 ? M.mushroomUmber : M.mushroomCap, 1);
    }
  }

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 27. c6_feast_wheat_ear_round_boule (麦穗割纹脆壳酸种大圆欧包)
 * ========================================================================== */
function buildWheatEarRoundBoule(id, ctx) {
  const g = grid(80, 38, 64, 0.0056);

  // Heavy rustic oak bread cutting board with handle paddle on -X (y = 0..4)
  sculptChamferBoard(g, {
    x0: 14, x1: 75, z0: 6, z1: 57, y0: 0, y1: 4,
    chamfer: 5,
    bodyColor: M.oakWarm,
    rimColor: M.oakHoney,
    grooveInset: 3,
    grooveColor: M.oakDark,
  });
  g.box(4, 0, 25, 14, 4, 38, M.oakWarm, 1);
  g.clearBox(7, 0, 29, 10, 4, 34);

  // Folded cream linen bread cloth draped under the boule (y = 4..5)
  sculptChamferBoard(g, {
    x0: 18, x1: 56, z0: 11, z1: 51, y0: 4, y1: 5,
    chamfer: 3,
    bodyColor: M.linenCloth,
  });

  // High-domed hearth-baked golden-mahogany sourdough boule (cx=36, cz=30, y = 5..34, cut face at x <= 50)
  const bx = 35;
  const bz = 30;
  for (let z = bz - 19; z <= bz + 19; z += 1) {
    for (let x = bx - 19; x <= bx + 14; x += 1) {
      const r2 = ((x - bx) * (x - bx) + (z - bz) * (z - bz)) / (19 * 19);
      if (r2 > 1.0) continue;
      const h = Math.round(Math.pow(Math.max(0, 1 - r2), 0.58) * 28);
      for (let dy = 0; dy <= h; dy += 1) {
        const isCutFace = x === bx + 14;
        const isShell = dy >= h - 2 || r2 >= 0.84;
        let col = M.breadCrumb;
        if (isShell && !isCutFace) {
          const dust = ((x * 3 + z * 5 + dy) % 9 === 0) && dy > 10;
          col = dust ? M.flourDust : dy < 9 ? M.breadMahogany : M.breadCrust;
        } else if (isCutFace && ((x + dy * 2 + z * 3) % 7 === 0)) {
          col = M.pastaGold; // sourdough honeycomb alveolus pocket shadow
        }
        g.set(x, 5 + dy, z, evalColor(col, x, 5 + dy, z), 1);
      }
    }
  }

  // Raised 3D blossoming wheat-ear score relief arching across the sourdough crown!
  for (let k = -4; k <= 4; k += 1) {
    const wz = bz + k * 3;
    const wy = 32 - Math.abs(k) * 1.1;
    // Central expansion ear ridge exposing warm golden crumb
    g.box(bx - 3, Math.round(wy), wz - 1, bx - 1, Math.round(wy + 3), wz + 1, M.breadCrumb, 1);
    g.set(bx - 4, Math.round(wy + 3), wz, M.breadMahogany, 1);
    // Flanking wheat-grain leaf slashes on left & right of central stem
    for (const s of [-1, 1]) {
      strand(g, [
        [bx - 2, wy + 1, wz],
        [bx - 2 + s * 6, wy - 1, wz + 2],
      ], s === -1 ? M.flourDust : M.pastryGold, 1.0, 1);
    }
  }

  // Two freshly cut sourdough slices leaning at x = 52..63 (showing open crumb + crisp brown crust)
  for (let sl = 0; sl < 2; sl += 1) {
    const sxBase = 53 + sl * 5;
    for (let dz = -13; dz <= 13; dz += 1) {
      const hMax = Math.round(Math.sqrt(Math.max(0, 1 - (dz * dz) / 169)) * 18);
      for (let dy = 0; dy <= hMax; dy += 1) {
        const sx = Math.round(sxBase + dy * 0.28);
        const isCrust = dy >= hMax - 1 || Math.abs(dz) >= 12;
        for (let t = 0; t <= 2; t += 1) {
          g.set(sx + t, 5 + dy, bz + dz, isCrust ? M.breadCrust : M.breadCrumb, 1);
        }
      }
    }
  }

  // Small porcelain butter dish with salted golden butter curl (front-right)
  latheHollowVessel(g, {
    cx: 65, cz: 46,
    profile: [[5, 6.0, 6.0], [9, 7.5, 7.5]],
    wall: 1.7, floorTopY: 6,
    outerColor: M.porcelain, innerColor: M.porcelainShadow, mat: 1,
  });
  g.ellipsoid(65, 10, 46, 4.5, 2.8, 3.8, M.butterPat, 1);

  // Serrated steel bread knife with dark walnut riveted handle resting diagonally (front)
  sculptTube(g, [
    [22, 6, 51, 1.8, 1.5, 1.8],
    [35, 6, 49, 1.7, 1.4, 1.7],
  ], M.walnutDark, 1);
  for (let bxK = 35; bxK <= 60; bxK += 1) {
    const bzK = Math.round(49 - (bxK - 35) * 0.16);
    g.box(bxK, 6, bzK - 1, bxK, 6, bzK + 1, (bxK % 2 === 0) ? M.silverSpoon : M.steelBright, MAT_IRON);
  }

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 28. c6_feast_berry_cream_tart (鲜红树莓蓝莓香草奶油酥挞)
 * ========================================================================== */
function buildBerryCreamTart(id, ctx) {
  const g = grid(66, 48, 66, 0.0055);
  const cx = 33;
  const cz = 33;

  // High-footed white porcelain cake pedestal stand with gilt brass collar ring (y = 0..18)
  latheSolid(g, cx, cz, [
    [0, 17],
    [2, 16],
    [4, 9],
    [8, 5.5],
    [12, 5.5],
    [15, 10],
    [17, 28],
    [18, 29],
  ], M.porcelain, 1);
  latheSolid(g, cx, cz, [[9, 6.4], [11, 6.4]], M.brassGold, MAT_IRON);
  // Scalloped porcelain rim beads around pedestal plate at y = 18
  for (let k = 0; k < 24; k += 1) {
    const a = (k / 24) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(a) * 28.5, 18.5, cz + Math.sin(a) * 28.5, 2.0, 1.1, 2.0, k % 2 === 0 ? M.porcelain : M.brassLight, 1);
  }

  // Fluted 16-lobe golden shortcrust pastry tart shell (波浪曲奇塔壳, y = 19..28)
  for (let y = 19; y <= 28; y += 1) {
    const baseR = 20.5 + (y - 19) * 0.45;
    for (let z = cz - 26; z <= cz + 26; z += 1) {
      for (let x = cx - 26; x <= cx + 26; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = Math.cos(ang * 16) * 1.35;
        const maxR = baseR + flute;
        if (r > maxR) continue;
        if (y <= 21 || r >= maxR - 2.6) {
          g.set(x, y, z, evalColor(y >= 27 ? M.breadCrust : M.pastryGold, x, y, z), 1);
        }
      }
    }
  }

  // Snowy vanilla-bean pastry custard cream filling (y = 22..30)
  for (let y = 22; y <= 29; y += 1) {
    fillEllipticalDisc(g, cx, y, cz, 19.5, 19.5, M.vanillaCream, 1);
  }
  g.ellipsoid(cx, 29.5, cz, 18.5, 3.0, 18.5, M.vanillaCream, 1);

  // Outer ring & mid ring of glossy ruby strawberries/raspberries + piped cream rosettes
  for (let ring = 0; ring < 2; ring += 1) {
    const count = ring === 0 ? 12 : 7;
    const rad = ring === 0 ? 14.5 : 7.8;
    const by = ring === 0 ? 30 : 31;
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2 + ring * 0.4;
      const sx = cx + Math.cos(a) * rad;
      const sz = cz + Math.sin(a) * rad;
      // Conical strawberry / drupelet raspberry dome
      latheSolid(g, sx, sz, [
        [by, 3.6],
        [by + 3, 3.0],
        [by + 6, 1.4],
      ], k % 2 === 0 ? M.berryRuby : M.berryBright, 1);
      // Apricot glaze highlight & seed dimple
      g.set(Math.round(sx + 1), Math.round(by + 4), Math.round(sz + 1), M.honeySyrup, 1);

      // Wild indigo blueberries tucked between berries
      const ba = a + Math.PI / count;
      g.ellipsoid(
        cx + Math.cos(ba) * (rad + (ring === 0 ? 1.2 : -0.5)),
        by + 1.5,
        cz + Math.sin(ba) * (rad + (ring === 0 ? 1.2 : -0.5)),
        2.1,
        1.9,
        2.1,
        M.blueberryDeep,
        1
      );
    }
  }

  // Crown jewel berry at apex + fresh emerald mint leaves rising to y = 44
  latheSolid(g, cx, cz, [[31, 4.0], [36, 3.0], [40, 1.4]], M.berryBright, 1);
  for (const [dx, dz] of [[-4, -2], [4, 2], [0, -5]]) {
    sculptTube(g, [
      [cx, 37, cz, 1.1, 1.1, 1.1],
      [cx + dx * 1.4, 42, cz + dz * 1.4, 2.0, 0.8, 1.5],
    ], M.mintFresh, 1);
  }

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 29. c6_feast_honey_waffle_grid_cakes (琥珀蜂蜜黄油方格华夫饼叠盘)
 * ========================================================================== */
function buildHoneyWaffleGridCakes(id, ctx) {
  const g = grid(72, 42, 70, 0.0055);
  const cx = 36;
  const cz = 35;

  // Celadon-bordered white porcelain breakfast plate (y = 0..7)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 22, 22],
      [2, 27, 27],
      [5, 32, 32],
      [7, 34, 34],
    ],
    wall: 3.4,
    floorTopY: 3,
    outerColor: M.porcelain,
    innerColor: M.porcelainShadow,
    rimColor: M.celadon,
    mat: 1,
  });

  // Pool of golden wildflower honey on plate floor (y = 4)
  fillEllipticalDisc(g, cx + 2, 4, cz + 2, 24, 23, M.honeySyrup, 1);

  // 3 stacked thick square waffle grid cakes rotated at offset angles, each with true recessed 3D pockets!
  const layers = [
    { y0: 5, y1: 11, ang: 0.08, ox: -1, oz: 0, half: 16 },
    { y0: 12, y1: 18, ang: 0.52, ox: 1, oz: -1, half: 15.5 },
    { y0: 19, y1: 25, ang: -0.24, ox: 0, oz: 1, half: 15 },
  ];
  for (let lIdx = 0; lIdx < layers.length; lIdx += 1) {
    const L = layers[lIdx];
    const ca = Math.cos(L.ang);
    const sa = Math.sin(L.ang);
    for (let z = cz - 22; z <= cz + 22; z += 1) {
      for (let x = cx - 22; x <= cx + 22; x += 1) {
        const ux = (x - (cx + L.ox)) * ca + (z - (cz + L.oz)) * sa;
        const uz = -(x - (cx + L.ox)) * sa + (z - (cz + L.oz)) * ca;
        if (Math.abs(ux) > L.half || Math.abs(uz) > L.half) continue;
        // Rounded corners
        if (Math.abs(ux) > L.half - 2 && Math.abs(uz) > L.half - 2 &&
            Math.hypot(Math.abs(ux) - (L.half - 2), Math.abs(uz) - (L.half - 2)) > 2.2) {
          continue;
        }
        const onOuterBorder = Math.abs(ux) >= L.half - 2.2 || Math.abs(uz) >= L.half - 2.2;
        const gx = Math.abs(Math.round(ux + 30)) % 6;
        const gz = Math.abs(Math.round(uz + 30)) % 6;
        const onGridRib = onOuterBorder || gx <= 1 || gz <= 1;

        const topY = onGridRib ? L.y1 : L.y1 - 3;
        for (let y = L.y0; y <= topY; y += 1) {
          const col = (y === L.y1 && onGridRib)
            ? M.crispyGold
            : (!onGridRib && y === topY)
              ? M.honeySyrup // amber honey pooled inside deep waffle pockets!
              : M.waffleAmber;
          g.set(x, y, z, evalColor(col, x, y, z), 1);
        }
      }
    }
  }

  // Melting square yellow butter pat atop the 3rd waffle (y = 26..31)
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const rx = Math.round(cx + dx * 0.9 - dz * 0.3);
      const rz = Math.round(cz + dx * 0.3 + dz * 0.9);
      g.box(rx, 26, rz, rx, 30, rz, M.butterPat, 1);
    }
  }

  // Cascading amber honey streams dripping down two sides of the waffle stack onto the plate!
  for (const [ang, len] of [[0.85, 22], [2.35, 21], [-1.1, 20]]) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    strand(g, [
      [cx + ca * 4, 29, cz + sa * 4],
      [cx + ca * 15, 25, cz + sa * 15],
      [cx + ca * 17, 14, cz + sa * 17],
      [cx + ca * 20, 5, cz + sa * 20],
    ], M.honeySyrup, 1.3, 1);
  }

  // Fresh halved crimson strawberries, wild blueberries & mint leaf crown (reaching y = 38)
  const berries = [
    [cx - 7, 26, cz - 5],
    [cx + 7, 26, cz + 5],
    [cx + 18, 5, cz - 11],
  ];
  for (const [bx, by, bz] of berries) {
    latheSolid(g, bx, bz, [[by, 3.8], [by + 4, 2.8], [by + 7, 1.3]], M.berryBright, 1);
    g.set(bx, by + 7, bz, M.mintFresh, 1);
  }
  for (const [ux, uy, uz] of [[cx - 3, 27, cz + 7], [cx + 8, 27, cz - 4], [cx - 17, 6, cz + 12]]) {
    g.ellipsoid(ux, uy, uz, 2.2, 2.0, 2.2, M.blueberryDeep, 1);
  }
  sculptHerbSprig(g, [[cx - 1, 30, cz], [cx + 2, 35, cz - 2], [cx + 5, 37, cz]], M.herbDark, M.mintFresh);

  // Silver breakfast fork resting on front-right plate floor & rim
  sculptTube(g, [
    [cx + 13, 5, cz + 20, 2.2, 1.1, 2.8],
    [cx + 23, 7, cz + 13, 1.3, 1.1, 1.3],
    [cx + 31, 9, cz + 5, 1.4, 1.1, 1.4],
  ], M.silverSpoon, MAT_IRON);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 30. c6_feast_cinnamon_apple_lattice_pie (肉桂苹果编织花格热酥派)
 * ========================================================================== */
function buildCinnamonAppleLatticePie(id, ctx) {
  const g = grid(74, 40, 70, 0.0056);
  const cx = 37;
  const cz = 35;

  // Twin-lug scalloped stoneware pie baking dish (y = 0..15)
  latheHollowVessel(g, {
    cx,
    cz,
    profile: [
      [0, 21, 21],
      [4, 24, 24],
      [11, 29, 29],
      [15, 31, 31],
    ],
    wall: 2.8,
    floorTopY: 4,
    outerColor: M.terracotta,
    innerColor: M.porcelain,
    rimColor: M.porcelain,
    bandY: 9,
    bandColor: M.terracottaDark,
    mat: 1,
  });
  // Twin ceramic scalloped lug ears on -X and +X
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 32, 14, cz, 3.2, 1.6, 6.5, M.porcelain, 1);
  }

  // Crimped golden wave pastry crust rim around dish lip (y = 15..18)
  for (let k = 0; k < 28; k += 1) {
    const a = (k / 28) * Math.PI * 2;
    const r = 29.2 + (k % 2) * 1.2;
    g.ellipsoid(
      cx + Math.cos(a) * r,
      16.5,
      cz + Math.sin(a) * r,
      2.6,
      1.8,
      2.6,
      k % 2 === 0 ? M.pastryGold : M.breadCrust,
      1
    );
  }

  // Domed bubbling spiced caramel-cinnamon apple chunk filling inside pie (y = 5..21)
  for (let z = cz - 27; z <= cz + 27; z += 1) {
    for (let x = cx - 27; x <= cx + 27; x += 1) {
      const r2 = ((x - cx) * (x - cx) + (z - cz) * (z - cz)) / (27 * 27);
      if (r2 > 1.0) continue;
      const domeTop = Math.round(14 + (1 - r2) * 7.5);
      for (let y = 5; y <= domeTop; y += 1) {
        const isAppleCube = (((x >> 2) + (z >> 2)) % 2 === 0);
        const col = y === domeTop
          ? (isAppleCube ? M.appleCinnamon : M.braiseAmber)
          : M.pastryGold;
        g.set(x, y, z, evalColor(col, x, y, z), 1);
      }
    }
  }

  // True 3D over-and-under woven lattice pastry strips arching over the apple dome!
  const pitch = 9;
  for (let z = cz - 27; z <= cz + 27; z += 1) {
    for (let x = cx - 27; x <= cx + 27; x += 1) {
      const r2 = ((x - cx) * (x - cx) + (z - cz) * (z - cz)) / (27.5 * 27.5);
      if (r2 > 1.0) continue;
      const u = (x - cx + z - cz) * 0.7071;
      const v = (x - cx - (z - cz)) * 0.7071;
      const mu = ((Math.round(u) % pitch) + pitch) % pitch;
      const mv = ((Math.round(v) % pitch) + pitch) % pitch;
      const iu = Math.floor((u + 90) / pitch);
      const iv = Math.floor((v + 90) / pitch);
      const onU = mu <= 3;
      const onV = mv <= 3;
      if (!onU && !onV) continue;

      const baseY = Math.round(15 + (1 - r2) * 7.5);
      const uOver = (iu + iv) % 2 === 0;
      const lift = (onU && onV) ? 2 : ((onU && uOver) || (onV && !uOver) ? 1 : 0);
      const col = (onU && (!onV || uOver)) ? M.pastryGold : M.crispyGold;
      g.box(x, baseY, z, x, baseY + 1 + lift, z, col, 1);
    }
  }

  // Scoop of melting vanilla cream ball + whole rolled cinnamon bark quills on top (reaching y = 36)
  g.ellipsoid(cx - 3, 26, cz - 2, 6.2, 4.8, 6.2, M.vanillaCream, 1);
  fillEllipticalDisc(g, cx - 3, 23, cz - 2, 7.8, 7.4, M.creamSoup, 1);
  sculptTube(g, [
    [cx - 8, 24, cz - 6, 1.5, 1.5, 1.5],
    [cx + 5, 35, cz + 3, 1.5, 1.5, 1.5],
  ], M.cinnamonBark, 1);
  sculptTube(g, [
    [cx - 1, 24, cz - 8, 1.4, 1.4, 1.4],
    [cx - 6, 32, cz + 4, 1.4, 1.4, 1.4],
  ], M.roastMahogany, 1);
  sculptHerbSprig(g, [[cx - 2, 30, cz - 2], [cx, 33, cz], [cx + 3, 32, cz - 2]], M.herbDark, M.mintFresh);

  // Silver triangular pie server spatula resting on front-right rim (reaching y = 31)
  for (let u = 0; u <= 12; u += 1) {
    const hw = Math.round((12 - u) * 0.35) + 1;
    const sx = cx + 8 + u;
    const sz = cz + 8 + Math.round(u * 0.6);
    g.box(sx, 20 + Math.round(u * 0.2), sz - hw, sx, 20 + Math.round(u * 0.2), sz + hw, M.silverSpoon, MAT_IRON);
  }
  sculptTube(g, [
    [cx + 20, 23, cz + 15, 1.6, 1.4, 1.6],
    [cx + 31, 31, cz + 25, 1.9, 1.7, 1.9],
  ], M.walnutDark, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 31. c6_feast_iced_peach_nectar_pitcher (冰镇蜜桃果肉清露玻璃扎壶组)
 * ========================================================================== */
function buildIcedPeachNectarPitcher(id, ctx) {
  const g = grid(76, 62, 58, 0.0056);

  // Woven rattan & teak summer serving tray (y = 0..5)
  sculptChamferBoard(g, {
    x0: 5, x1: 70, z0: 6, z1: 51, y0: 0, y1: 3,
    chamfer: 5,
    bodyColor: M.bambooGold,
    rimColor: M.oakWarm,
    rimH: 2,
  });

  // Tall faceted crystal-glass cold pitcher at left-center (cx=28, cz=27, y = 4..52)
  const px = 28;
  const pz = 27;
  latheHollowVessel(g, {
    cx: px,
    cz: pz,
    profile: [
      [4, 13, 13],
      [10, 16.5, 16.5],
      [28, 17, 17],
      [40, 13.5, 13.5],
      [50, 15.5, 15.5],
    ],
    wall: 2.0,
    floorTopY: 7,
    outerColor: M.crystalGlass,
    innerColor: M.iceCube,
    rimColor: M.iceCube,
    mat: MAT_GLASS,
  });
  // Wide pouring lip spout on +X front-right of pitcher rim (y = 48..53)
  sculptTube(g, [
    [px + 13, 48, pz, 3.0, 2.2, 3.5],
    [px + 18, 52, pz, 2.2, 1.8, 2.6],
  ], M.crystalGlass, MAT_GLASS);
  // Sweeping glass D-handle on -X side of pitcher (y = 16..46)
  sculptTube(g, [
    [px - 14, 44, pz, 2.0, 2.0, 2.0],
    [px - 22, 38, pz, 2.0, 2.0, 2.0],
    [px - 22, 22, pz, 2.0, 2.0, 2.0],
    [px - 16, 16, pz, 2.0, 2.0, 2.0],
  ], M.crystalGlass, MAT_GLASS);

  // Layered crushed blush-pink peach puree (bottom) + amber-orange peach nectar + ice cubes & peach wedges inside!
  for (let y = 8; y <= 41; y += 1) {
    const r = y < 28 ? 13.8 : 13.8 - ((y - 28) / 14) * 3.0;
    const col = y <= 18 ? M.peachPuree : y <= 23 ? M.crabRoeOrange : M.peachNectar;
    fillEllipticalDisc(g, px, y, pz, r, r, col, 1);
  }
  // Floating crystal ice cubes & ripe peach wedges at nectar surface (y = 39..45)
  for (const [ix, iz] of [[px - 4, pz - 3], [px + 4, pz + 2], [px - 1, pz + 5]]) {
    g.box(ix - 2, 40, iz - 2, ix + 2, 44, iz + 2, M.iceCube, MAT_GLASS);
  }
  sculptCitrusWedge(g, px + 3, 41, pz - 4, 5, 0.3, M.peachPuree, M.peachNectar, M.butterPat);
  // Fresh peach crescent & emerald mint sprig perched on pitcher rim (reaching y = 58!)
  sculptCitrusWedge(g, px - 4, 49, pz + 12, 6, 0.5, M.peachPuree, M.peachNectar, M.lemonPulp);
  sculptHerbSprig(g, [[px, 50, pz + 11], [px + 2, 55, pz + 13], [px + 5, 58, pz + 11]], M.herbDark, M.mintFresh);

  // Two matching faceted glass tumblers on right side of rattan tray (y = 4..25)
  for (const [gx, gz] of [[54, 19], [57, 37]]) {
    latheHollowVessel(g, {
      cx: gx,
      cz: gz,
      profile: [
        [4, 6.8, 6.8],
        [15, 7.8, 7.8],
        [24, 8.6, 8.6],
      ],
      wall: 1.7,
      floorTopY: 6,
      outerColor: M.crystalGlass,
      innerColor: M.iceCube,
      mat: MAT_GLASS,
    });
    for (let y = 7; y <= 19; y += 1) {
      fillEllipticalDisc(g, gx, y, gz, 5.6, 5.6, y <= 11 ? M.peachPuree : M.peachNectar, 1);
    }
    g.box(gx - 2, 18, gz - 2, gx + 1, 21, gz + 1, M.iceCube, MAT_GLASS);
    g.set(gx + 3, 21, gz, M.mintFresh, 1);
  }

  // Half a ripe blush-gold sun peach sitting on front-center tray showing crimson pit hollow (y = 4..13)
  g.ellipsoid(43, 8, 41, 6.2, 4.5, 5.8, M.peachPuree, 1);
  fillEllipticalDisc(g, 43, 11, 41, 5.6, 5.2, M.peachNectar, 1);
  g.ellipsoid(43, 11.5, 41, 2.2, 1.4, 1.8, M.enamelCrimson, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * 32. c6_feast_spiced_mulled_wine_pewter_cup (香料热红酒雕花锡双耳杯壶组)
 * ========================================================================== */
function buildSpicedMulledWinePewterCup(id, ctx) {
  const g = grid(76, 58, 60, 0.0056);

  // Engraved scalloped oval pewter serving tray (y = 0..4)
  latheHollowVessel(g, {
    cx: 38,
    cz: 30,
    profile: [
      [0, 29, 21],
      [2, 33, 24],
      [4, 34, 25],
    ],
    wall: 2.8,
    floorTopY: 2,
    outerColor: M.pewterDark,
    innerColor: M.pewterBody,
    rimColor: M.pewterBright,
    mat: MAT_IRON,
  });

  // Left-rear: Classical hammered pewter mulled-wine warmer carafe/flagon (cx=24, cz=26, y = 3..54)
  const fx = 24;
  const fz = 26;
  latheHollowVessel(g, {
    cx: fx,
    cz: fz,
    profile: [
      [3, 11, 11],
      [7, 8.5, 8.5],
      [16, 15, 15],
      [27, 14, 14],
      [36, 8.5, 8.5],
      [43, 10.5, 10.5],
    ],
    wall: 2.4,
    floorTopY: 9,
    outerColor: M.pewterBody,
    innerColor: M.mulledRuby,
    rimColor: M.pewterBright,
    bandY: 22,
    bandColor: M.brassGold,
    mat: MAT_IRON,
  });
  // Hinged domed pewter lid & brass finial spire atop carafe (y = 43..54)
  latheSolid(g, fx, fz, [[43, 9.8], [47, 7.2], [50, 3.0]], M.pewterBright, MAT_IRON);
  latheSolid(g, fx, fz, [[50, 1.8], [54, 1.2]], M.brassLight, MAT_IRON);
  // Scrolled pewter carafe handle (-X) & curved pouring spout (+X)
  sculptTube(g, [
    [fx - 9, 41, fz, 1.7, 1.7, 1.7],
    [fx - 17, 35, fz, 1.8, 1.8, 1.8],
    [fx - 16, 20, fz, 1.8, 1.8, 1.8],
    [fx - 12, 16, fz, 1.7, 1.7, 1.7],
  ], M.pewterDark, MAT_IRON);
  sculptTube(g, [
    [fx + 11, 28, fz, 2.2, 2.2, 2.2],
    [fx + 16, 40, fz, 1.7, 1.7, 1.7],
    [fx + 18, 45, fz, 1.5, 1.5, 1.5],
  ], M.pewterBright, MAT_IRON);

  // Right-front: Ornate double-handled high-footed pewter mulled-wine goblet (cx=52, cz=33, y = 3..36)
  const gx = 52;
  const gz = 33;
  latheSolid(g, gx, gz, [
    [3, 9.5],
    [5, 8.5],
    [8, 4.0],
    [12, 5.2], // knopped stem
    [16, 3.8],
  ], M.pewterBody, MAT_IRON);
  latheSolid(g, gx, gz, [[11, 5.6], [13, 5.6]], M.brassGold, MAT_IRON);
  latheHollowVessel(g, {
    cx: gx,
    cz: gz,
    profile: [
      [16, 6.5, 6.5],
      [22, 12.0, 12.0],
      [30, 13.5, 13.5],
      [35, 14.2, 14.2],
    ],
    wall: 2.1,
    floorTopY: 19,
    outerColor: M.pewterBody,
    innerColor: M.pewterDark,
    rimColor: M.pewterBright,
    bandY: 27,
    bandColor: M.brassGold,
    mat: MAT_IRON,
  });
  // Twin S-scroll pewter ear handles on -X and +X of the goblet
  for (const s of [-1, 1]) {
    sculptTube(g, [
      [gx + s * 13, 33, gz, 1.4, 1.4, 1.4],
      [gx + s * 19, 31, gz, 1.5, 1.5, 1.5],
      [gx + s * 17, 22, gz, 1.5, 1.5, 1.5],
      [gx + s * 11, 20, gz, 1.4, 1.4, 1.4],
    ], M.pewterBright, MAT_IRON);
  }

  // Steaming deep-ruby spiced mulled wine inside goblet (y = 20..32)
  for (let y = 20; y <= 32; y += 1) {
    fillEllipticalDisc(g, gx, y, gz, 10.8, 10.8, y === 32 ? M.mulledRuby : M.redWineBroth, 1);
  }

  // Floating sweet orange wheel studded with cloves, whole star anise & angled cinnamon quill (up to y = 43)
  fillEllipticalDisc(g, gx - 3, 33, gz + 2, 5.2, 5.2, M.orangeSlice, 1);
  fillEllipticalDisc(g, gx - 3, 33, gz + 2, 3.8, 3.8, M.emberGold, 1);
  g.set(gx - 5, 34, gz + 2, M.starAnise, 1);
  g.set(gx - 1, 34, gz + 3, M.starAnise, 1);
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    strand(g, [[gx + 4, 33, gz - 3], [gx + 4 + Math.cos(a) * 3.0, 33, gz - 3 + Math.sin(a) * 3.0]], M.starAnise, 0, 1);
  }
  sculptTube(g, [
    [gx + 2, 29, gz + 1, 1.5, 1.5, 1.5],
    [gx + 9, 43, gz + 7, 1.5, 1.5, 1.5],
  ], M.cinnamonBark, 1);

  // Extra spiced orange wedge & cinnamon stick garnish on front of pewter tray
  sculptCitrusWedge(g, 36, 4, 45, 5, -0.3, M.orangeSlice, M.porcelain, M.honeySyrup);
  sculptTube(g, [
    [25, 4, 44, 1.4, 1.4, 1.4],
    [35, 5, 40, 1.4, 1.4, 1.4],
  ], M.cinnamonBark, 1);

  return finalizeDish(id, g, ctx);
}

/* ============================================================================
 * Part 2 Mastercraft Upgrade Table (16 Entries -> 32 / 32 Full-Pack V3)
 * ========================================================================== */

export const PART2_BUILDERS = Object.freeze({
  c6_feast_cumin_lamb_chop_skewers: { vs: 0.0055, span: [86, 43, 49], build: buildCuminLambChopSkewers },
  c6_feast_braised_meat_platter_bowl: { vs: 0.0056, span: [67, 38, 67], build: buildBraisedMeatPlatterBowl },
  c6_feast_red_braised_wyvern_stew: { vs: 0.0058, span: [69, 40, 52], build: buildRedBraisedWyvernStew },
  c6_feast_cream_wild_mushroom_soup: { vs: 0.0055, span: [67, 35, 63], build: buildCreamWildMushroomSoup },
  c6_feast_crab_roe_baked_rice_crock: { vs: 0.0055, span: [69, 40, 49], build: buildCrabRoeBakedRiceCrock },
  c6_feast_crag_lizard_ragu_pasta: { vs: 0.0056, span: [71, 38, 71], build: buildCragLizardRaguPasta },
  c6_feast_golden_fried_shrimp_basket: { vs: 0.0056, span: [73, 47, 57], build: buildGoldenFriedShrimpBasket },
  c6_feast_herbal_simmered_venison: { vs: 0.0058, span: [64, 42, 52], build: buildHerbalSimmeredVenison },
  c6_feast_spicy_grilled_sand_scorpion: { vs: 0.0056, span: [85, 41, 48], build: buildSpicyGrilledSandScorpion },
  c6_feast_mushroom_cheese_fondue_pot: { vs: 0.0058, span: [75, 52, 73], build: buildMushroomCheeseFonduePot },
  c6_feast_wheat_ear_round_boule: { vs: 0.0056, span: [72, 36, 52], build: buildWheatEarRoundBoule },
  c6_feast_berry_cream_tart: { vs: 0.0055, span: [61, 43, 61], build: buildBerryCreamTart },
  c6_feast_honey_waffle_grid_cakes: { vs: 0.0055, span: [69, 39, 69], build: buildHoneyWaffleGridCakes },
  c6_feast_cinnamon_apple_lattice_pie: { vs: 0.0056, span: [71, 37, 65], build: buildCinnamonAppleLatticePie },
  c6_feast_iced_peach_nectar_pitcher: { vs: 0.0056, span: [67, 60, 46], build: buildIcedPeachNectarPitcher },
  c6_feast_spiced_mulled_wine_pewter_cup: { vs: 0.0056, span: [69, 55, 51], build: buildSpicedMulledWinePewterCup },
});

export function upgradeCampFeastPart2Entry(entry) {
  const spec = PART2_BUILDERS[entry.id];
  if (!spec) return entry;
  return upgrade(entry, spec.build, spec.vs, spec.span);
}
