/**
 * @file src/content/packs/culinary_tableware/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 03 (Carbon-03):
 * Part 1/2 upgrade for `pack_c2_culinary_tableware_feasts` (12 newly sculpted V3 dishes at
 * 0.006m pitch; the 13th Part-1 entry `c2_dish_feast_greyharbor_seafood_paella_pan` remains
 * wired directly to the untouched official exemplar `./paella.js`).
 */

import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const DISH_V3_VS = 0.006;

/**
 * Stamps a hollow oval or circular dish/bowl/pot with raised wall thickness `wallT` and solid floor.
 */
function stampOvalVessel(g, cx, cz, y0, yRim, rx0, rz0, rxRim, rzRim, floorThick, wallT, outerMat, rimMat, matKey = 1) {
  const h = Math.max(1, yRim - y0);
  for (let y = y0; y <= yRim; y += 1) {
    const t = (y - y0) / h;
    const rx = rx0 + (rxRim - rx0) * t;
    const rz = rz0 + (rzRim - rz0) * t;
    const m = y >= yRim - 1 ? rimMat : outerMat;
    g.ellipsoid(cx, y, cz, rx, 0.55, rz, m, matKey);
    if (y >= y0 + floorThick) {
      const irx = Math.max(1, rx - wallT);
      const irz = Math.max(1, rz - wallT);
      for (let dz = -Math.ceil(irz); dz <= Math.ceil(irz); dz += 1) {
        for (let dx = -Math.ceil(irx); dx <= Math.ceil(irx); dx += 1) {
          if ((dx * dx) / (irx * irx) + (dz * dz) / (irz * irz) <= 1) {
            g.clear(Math.round(cx + dx), y, Math.round(cz + dz));
          }
        }
      }
    }
  }
}

/**
 * Fills an oval food/broth/ice bed inside a hollow vessel from `y0` to `y1`.
 */
function stampOvalBed(g, cx, cz, y0, y1, rx, rz, mat, matKey = 1) {
  for (let y = y0; y <= y1; y += 1) {
    const taper = 1 - Math.max(0, y - y0 - 1) * 0.03;
    g.ellipsoid(cx, y, cz, rx * taper, 0.55, rz * taper, mat, matKey);
  }
}

/**
 * Sweeps a plump organic curved roast/tuber/claw/fillet body along control points `[x, y, z, rx, ry, rz]`.
 */
function sweepOrganicVolume(g, samples, mat, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.5));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = a[4] + (b[4] - a[4]) * t;
      const rz = a[5] + (b[5] - a[5]) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, mat, matKey);
    }
  }
}

/**
 * Stamps a citrus lemon wedge standing cleanly on a solid food/ice surface.
 */
function stampLemonWedge(g, cx, yBase, cz, angle, rindMat, pithMat, pulpMat) {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  for (let dy = 0; dy <= 4; dy += 1) {
    const halfLen = Math.max(1, 4 - Math.floor(dy * 0.7));
    const col = dy === 0 ? rindMat : dy === 1 ? pithMat : pulpMat;
    strand(
      g,
      [
        [cx - ca * halfLen, yBase + dy, cz - sa * halfLen],
        [cx + ca * halfLen, yBase + dy, cz + sa * halfLen],
      ],
      col,
      dy <= 1 ? 1.2 : 0.8
    );
  }
}

// ============================================================================
// 1. c2_dish_ing_deshelled_armor_abalone_tray (冰盘鲜切活动铠甲贝柱生肉)
// ============================================================================
export function buildDeshelledArmorAbaloneTray(id, ctx = {}) {
  const g = grid(66, 26, 54, DISH_V3_VS);
  const darkOak = paint('timber', 0x4a311e);
  const traySlate = paint('ashlar', 0x3a424d);
  const brass = paint('metal', 0xcf9e46);
  const iceBase = paint('glaze', 0xc7e6f7);
  const iceFrost = paint('glaze', 0xe8f7ff);
  const abaloneShell = paint('scale', 0x4b6b69);
  const abaloneFoot = paint('glaze', 0xd6b489);
  const abaloneFlesh = paint('glaze', 0xf5ead4);
  const coralMuscle = paint('glaze', 0xdf7b5f);
  const shisoGreen = paint('silk', 0x3b7d3c);
  const shisoPurple = paint('silk', 0x6b325c);
  const bamboo = paint('timber', 0xc9a35e);

  // Stepped dark-oak & slate ice tray with brass corner brackets & raised chopstick rest
  g.box(6, 0, 6, 59, 2, 43, darkOak);
  g.box(4, 2, 4, 61, 7, 45, darkOak);
  g.clearBox(8, 4, 8, 57, 8, 41);
  g.box(8, 3, 8, 57, 4, 41, traySlate);
  for (const [bx, bz] of [[4, 4], [58, 4], [4, 42], [58, 42]]) {
    g.box(bx, 2, bz, bx + 3, 7, bz + 3, brass, 'metal_trim');
  }
  // Front chopstick bridge & tapered bamboo chopsticks touching tray base
  g.box(16, 0, 44, 22, 3, 49, traySlate);
  g.box(42, 0, 44, 48, 3, 49, traySlate);
  strand(g, [[11, 3, 46], [53, 3, 45]], bamboo, 0);
  strand(g, [[11, 3, 48], [53, 3, 48]], bamboo, 0);

  // Sculpted crushed-glacier ice mound with faceted crystal peaks
  stampOvalBed(g, 33, 24, 4, 8, 23, 15, iceBase);
  for (let i = 0; i < 42; i += 1) {
    const a = i * 2.399;
    const r = Math.sqrt(i) * 2.9;
    const ix = Math.round(33 + Math.cos(a) * r * 1.15);
    const iz = Math.round(24 + Math.sin(a) * r * 0.78);
    g.box(ix - 1, 8, iz - 1, ix + 1, 9 + (i % 3), iz + 1, i % 2 === 0 ? iceFrost : iceBase);
  }

  // Iridescent pried armor-abalone half-shell nestled into rear-left ice bed (rises to y=21)
  sweepOrganicVolume(
    g,
    [
      [15, 9, 17, 4, 2, 4],
      [18, 12, 16, 7, 3.5, 6],
      [23, 16, 15, 8, 4.5, 5.5],
      [27, 19, 15, 5, 3, 3.5],
    ],
    abaloneShell
  );
  // Broad ruffled shiso leaves fanning behind the sliced abalone
  drape(g, 14, 9, (u, v) => [24 + u, 9 + Math.floor(v * 0.7), 21 - Math.floor(v * 0.4)], shisoGreen);
  drape(g, 11, 8, (u, v) => [38 + u, 9 + Math.floor(v * 0.6), 20 - Math.floor(v * 0.35)], shisoPurple);

  // Five thick spiral-scored fresh abalone adductor medallions fanned diagonally across the ice
  for (let k = 0; k < 5; k += 1) {
    const sx = 19 + k * 7;
    const sz = 27 - (k % 2) * 2;
    const sy = 10 + (k === 2 ? 2 : k === 1 || k === 3 ? 1 : 0);
    g.ellipsoid(sx, sy, sz, 5.2, 2.4, 3.8, abaloneFoot);
    g.ellipsoid(sx, sy + 1, sz, 4.3, 2.2, 3.1, abaloneFlesh);
    strand(g, [[sx - 3, sy + 3, sz - 1], [sx + 3, sy + 3, sz + 1]], coralMuscle, 0);
    strand(g, [[sx - 2, sy + 3, sz + 2], [sx + 2, sy + 3, sz - 2]], abaloneFoot, 0);
  }

  // Two bright lemon wedges & sea-herb sprigs on the front-right ice
  stampLemonWedge(g, 45, 8, 30, 0.4, 0xf2c830, 0xfff7d6, 0xffe047);
  stampLemonWedge(g, 19, 8, 31, -0.5, 0xf2c830, 0xfff7d6, 0xffe047);

  return finish(id, g, ctx);
}

// ============================================================================
// 2. c2_dish_ing_muted_mandrake_tuber_basket (柳编篮净洗曼德拉甘甜块根)
// ============================================================================
export function buildMutedMandrakeTuberBasket(id, ctx = {}) {
  const g = grid(62, 42, 50, DISH_V3_VS);
  const willowDark = paint('timber', 0x5e3d20);
  const willowWeave = paint('thatch', 0x996b3b);
  const willowRim = paint('timber', 0xb8864f);
  const linen = paint('silk', 0xebe1c8);
  const moss = paint('silk', 0x46783e);
  const tuberSkin = paint('timber', 0xc79048);
  const tuberDark = paint('timber', 0x8f622c);
  const tuberFlesh = paint('endgrain', 0xf7eed7);
  const sealRed = paint('silk', 0xb02724);
  const goldRune = paint('metal', 0xe6b84c);
  const leafCrown = paint('silk', 0x3b803a);
  const steelBlade = paint('metal', 0xbcc8d4);

  // Woven oval willow market basket with braided rolled lip & overarching carry handle
  stampOvalVessel(g, 31, 24, 0, 14, 19, 14, 25, 19, 3, 2.6, willowWeave, willowRim);
  lathe(g, 31, 24, [[0, 16], [1, 17]], willowDark);
  // Overarching braided wicker handle rising cleanly to y = 39 (>= 0.23m)
  for (let i = 0; i <= 36; i += 1) {
    const t = i / 36;
    const ang = t * Math.PI;
    const hx = 31 + Math.cos(ang) * 23;
    const hy = 13 + Math.sin(ang) * 25;
    g.ellipsoid(hx, hy, 24, 1.8, 1.8, 2.4, i % 2 === 0 ? willowRim : willowDark);
  }

  // Folded cream linen liner draping slightly over front rim + damp forest moss bed
  stampOvalBed(g, 31, 24, 3, 11, 21, 15, linen);
  drape(g, 18, 6, (u, v) => [22 + u, 14 - v, 42 + Math.min(2, Math.floor(v * 0.5))], linen);
  g.ellipsoid(31, 12, 24, 18, 2, 12, moss);

  // Anthropoid plump mandrake tuber #1 (left-center, tilted upright with bifurcated root legs & crimson mute-talisman band)
  sweepOrganicVolume(
    g,
    [
      [21, 13, 24, 4.5, 3.5, 4],
      [23, 18, 23, 6.2, 5, 5.5],
      [24, 24, 22, 5.0, 4, 4.5],
    ],
    tuberSkin
  );
  // Forked root legs & curly rootlet whiskers
  strand(g, [[20, 15, 26], [17, 13, 31], [15, 13, 34]], tuberDark, 1.8);
  strand(g, [[24, 15, 27], [25, 13, 32], [27, 13, 35]], tuberDark, 1.8);
  strand(g, [[18, 20, 23], [13, 17, 26]], tuberDark, 1.2);
  // Crimson cloth sound-sealing talisman wrapped around mandrake neck + gold rune mark
  g.ellipsoid(24, 23, 22, 5.4, 1.6, 4.9, sealRed);
  drape(g, 4, 7, (u, v) => [27 + Math.floor(v * 0.4), 23 - v, 24 + u], sealRed);
  g.set(24, 23, 27, goldRune(24, 23, 27), 'metal_trim');
  // Trimmed green leaf tuft
  for (const [dx, dz] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) {
    strand(g, [[24, 27, 22], [24 + dx * 2, 31, 22 + dz * 2]], leafCrown, 1.2);
  }

  // Plump mandrake tuber #2 (right side) + freshly sliced starchy cross-section medallions & paring knife
  sweepOrganicVolume(
    g,
    [
      [37, 13, 21, 5, 4, 4.5],
      [41, 17, 20, 5.5, 4.5, 5],
      [44, 21, 19, 3.8, 3.5, 3.8],
    ],
    tuberSkin
  );
  g.ellipsoid(43, 20, 19, 4.2, 1.3, 4.2, sealRed);
  strand(g, [[44, 23, 19], [46, 27, 18]], leafCrown, 1.3);

  for (let s = 0; s < 3; s += 1) {
    const sx = 33 + s * 4;
    const sz = 29 + (s % 2) * 2;
    g.ellipsoid(sx, 13 + s, sz, 3.8, 1.4, 3.4, tuberDark);
    g.ellipsoid(sx, 14 + s, sz, 3.2, 1.2, 2.8, tuberFlesh);
  }
  // Herbalist paring knife resting across front basket rim
  strand(g, [[34, 15, 35], [44, 15, 38]], steelBlade, 1, 'metal_trim');
  strand(g, [[44, 15, 38], [51, 15, 40]], willowDark, 1.5);

  return finish(id, g, ctx);
}

// ============================================================================
// 3. c2_dish_wok_garlic_living_armor_stirfry (活动盾锅蒜香猛火爆炒贝柱)
// ============================================================================
export function buildWokGarlicLivingArmorStirfry(id, ctx = {}) {
  const g = grid(72, 30, 58, DISH_V3_VS);
  const darkIron = paint('metal', 0x2b303a);
  const shieldSteel = paint('metal', 0x4b5563);
  const brass = paint('metal', 0xd69e3e);
  const wokSauce = paint('glaze', 0x8c4419);
  const searCrust = paint('glaze', 0xb86425);
  const abaloneGold = paint('glaze', 0xebb463);
  const abaloneCore = paint('glaze', 0xf7e3be);
  const garlicClove = paint('glaze', 0xf5df8e);
  const redChili = paint('glaze', 0xd92e23);
  const greenPepper = paint('glaze', 0x458c39);
  const woodGrip = paint('timber', 0x6b4226);

  // Forged three-legged iron campfire trivet ring grounded at y=0
  lathe(g, 35, 29, [[2, 20], [4, 21]], darkIron, 'hammered_iron');
  lathe(g, 35, 29, [[2, 16], [4, 17]], darkIron, 'hammered_iron');
  for (let y = 2; y <= 4; y += 1) {
    for (let dz = -15; dz <= 15; dz += 1) {
      for (let dx = -15; dx <= 15; dx += 1) {
        if (dx * dx + dz * dz <= 225) g.clear(35 + dx, y, 29 + dz);
      }
    }
  }
  for (let k = 0; k < 4; k += 1) {
    const a = k * (Math.PI / 2) + Math.PI / 4;
    const lx = Math.round(35 + Math.cos(a) * 18);
    const lz = Math.round(29 + Math.sin(a) * 18);
    g.box(lx - 2, 0, lz - 2, lx + 2, 4, lz + 2, darkIron, 'hammered_iron');
  }

  // Inverted living-armor shield buckler wok with central brass boss & riveted loop handles
  lathe(g, 35, 29, [[1, 8], [3, 14]], brass, 'hammered_iron');
  stampOvalVessel(g, 35, 29, 3, 14, 14, 14, 26, 25, 2, 2.2, shieldSteel, darkIron, 'hammered_iron');
  for (let k = 0; k < 12; k += 1) {
    const a = (k * Math.PI) / 6;
    g.ellipsoid(35 + Math.cos(a) * 25, 13, 29 + Math.sin(a) * 24, 1.3, 1.3, 1.3, brass, 'hammered_iron');
  }
  for (const s of [-1, 1]) {
    const X = (d) => 35 + s * d;
    strand(
      g,
      [
        [X(25), 12, 23],
        [X(32), 16, 23],
        [X(33), 16, 29],
        [X(32), 16, 35],
        [X(25), 12, 35],
      ],
      darkIron,
      1.2,
      'hammered_iron'
    );
  }

  // Glossy garlic-butter wok-hei sauce pool
  stampOvalBed(g, 35, 29, 5, 10, 21, 20, wokSauce);

  // Eight cross-hatched Maillard-seared abalone chunks + roasted golden garlic cloves & blistered chili pods
  const chunks = [
    [26, 12, 24], [35, 13, 22], [43, 12, 25], [24, 12, 32],
    [33, 14, 30], [42, 13, 33], [30, 12, 37], [39, 12, 37],
  ];
  for (const [ i, [cx, cy, cz] ] of chunks.entries()) {
    g.ellipsoid(cx, cy, cz, 4.4, 2.8, 3.8, i % 2 === 0 ? searCrust : abaloneGold);
    g.ellipsoid(cx, cy + 1, cz, 3.4, 2.2, 2.8, abaloneCore);
    strand(g, [[cx - 2, cy + 3, cz - 1], [cx + 2, cy + 3, cz + 1]], searCrust, 0);
    strand(g, [[cx - 1, cy + 3, cz + 2], [cx + 2, cy + 3, cz - 2]], searCrust, 0);
  }
  for (let i = 0; i < 14; i += 1) {
    const a = i * 2.1;
    const r = 6 + (i % 4) * 3.8;
    const gx = Math.round(35 + Math.cos(a) * r);
    const gz = Math.round(29 + Math.sin(a) * r);
    if (i % 3 === 0) {
      strand(g, [[gx - 2, 12, gz], [gx + 1, 14, gz + 2], [gx + 4, 13, gz + 1]], redChili, 1.2);
    } else if (i % 3 === 1) {
      g.ellipsoid(gx, 12, gz, 2.2, 1.8, 1.6, garlicClove);
    } else {
      g.ellipsoid(gx, 13, gz, 2.0, 1.2, 2.2, greenPepper);
    }
  }

  // Forged iron wok spatula (chuan) resting diagonally from the stir-fry up over the right-rear rim (y -> 27)
  g.box(34, 11, 25, 42, 12, 31, shieldSteel, 'hammered_iron');
  strand(g, [[41, 12, 28], [52, 19, 18], [58, 23, 13]], darkIron, 1.1, 'hammered_iron');
  strand(g, [[58, 23, 13], [65, 27, 7]], woodGrip, 1.7);

  return finish(id, g, ctx);
}

// ============================================================================
// 4. c2_dish_copperpot_mandrake_cream_stew (黄铜双耳煲曼德拉浓香奶油汤)
// ============================================================================
export function buildCopperpotMandrakeCreamStew(id, ctx = {}) {
  const g = grid(66, 34, 58, DISH_V3_VS);
  const oakTrivet = paint('timber', 0x5c3c22);
  const redCopper = paint('metal', 0xb86234);
  const brassRim = paint('metal', 0xdea947);
  const darkIron = paint('metal', 0x32353d);
  const creamStew = paint('glaze', 0xf4e6c1);
  const creamSwirl = paint('glaze', 0xfcf7eb);
  const mandrakeGold = paint('glaze', 0xe0a548);
  const carrotOrange = paint('glaze', 0xe05e26);
  const crouton = paint('timber', 0x965f2c);
  const rosemary = paint('silk', 0x3d7d3e);
  const ladleWood = paint('timber', 0x7d512d);

  // Carved cross-lap oak table trivet
  g.box(14, 0, 14, 51, 3, 43, oakTrivet);
  g.clearBox(20, 0, 8, 45, 2, 14);

  // Deep hammered red-copper stockpot with brass rolled collar & riveted iron loop handles
  stampOvalVessel(g, 33, 28, 3, 21, 17, 17, 22, 22, 3, 2.4, redCopper, brassRim, 'copper_vessel');
  lathe(g, 33, 28, [[11, 21.5], [12, 22]], brassRim, 'copper_vessel');
  for (let k = 0; k < 10; k += 1) {
    const a = (k * Math.PI) / 5;
    g.set(Math.round(33 + Math.cos(a) * 22), 12, Math.round(28 + Math.sin(a) * 22), 0x3b2c24, 'copper_vessel');
  }
  for (const s of [-1, 1]) {
    const X = (d) => 33 + s * d;
    strand(
      g,
      [
        [X(21), 15, 23],
        [X(28), 19, 23],
        [X(29), 19, 28],
        [X(28), 19, 33],
        [X(21), 15, 33],
      ],
      darkIron,
      1.2,
      'copper_vessel'
    );
    for (const z of [23, 33]) {
      g.ellipsoid(X(22), 16, z, 1.5, 1.5, 1.5, brassRim, 'copper_vessel');
    }
  }

  // Rich velvety cream stew filling up to y=18 (3 voxels below raised brass rim)
  stampOvalBed(g, 33, 28, 6, 18, 19, 19, creamStew);
  for (let i = 0; i < 28; i += 1) {
    const t = i * 0.35;
    const r = 3 + i * 0.42;
    g.ellipsoid(33 + Math.cos(t) * r, 18, 28 + Math.sin(t) * r, 1.6, 0.9, 1.6, creamSwirl);
  }

  // Chunky braised mandrake root cubes, orange carrots, toasted garlic croutons & rosemary sprig
  const toppings = [
    [25, 24, mandrakeGold, 3.2], [38, 22, carrotOrange, 2.8], [30, 34, mandrakeGold, 3.4],
    [40, 32, crouton, 2.5], [23, 31, carrotOrange, 2.7], [34, 26, mandrakeGold, 3.0],
    [28, 20, crouton, 2.4], [42, 27, mandrakeGold, 2.9],
  ];
  for (const [tx, tz, mat, rad] of toppings) {
    g.ellipsoid(tx, 19, tz, rad, 2.2, rad * 0.9, mat);
  }
  strand(g, [[26, 20, 28], [33, 21, 29], [39, 20, 31]], rosemary, 1);
  for (let leaf = -2; leaf <= 2; leaf += 1) {
    strand(g, [[31 + leaf * 2, 21, 29], [32 + leaf * 2, 22, 26 + (leaf % 2) * 5]], rosemary, 0);
  }

  // Deep-bowled carved oak soup ladle dipping into stew & leaning over right-front rim (y -> 31)
  g.ellipsoid(37, 18, 33, 4.5, 2.2, 4.5, ladleWood);
  strand(g, [[40, 19, 35], [49, 25, 43], [56, 31, 49]], ladleWood, 1.4);

  return finish(id, g, ctx);
}

// ============================================================================
// 5. c2_dish_platter_roast_cockatrice_herbed_leg (雕花橡木盘迷迭香炭烤鸡蛇兽腿)
// ============================================================================
export function buildPlatterRoastCockatriceHerbedLeg(id, ctx = {}) {
  const g = grid(74, 30, 52, DISH_V3_VS);
  const chasedSilver = paint('metal', 0xc4cfd9);
  const darkSilver = paint('metal', 0x7c8794);
  const goldBead = paint('metal', 0xdba948);
  const jusGravy = paint('glaze', 0x6e2b14);
  const roastDark = paint('glaze', 0x7a2f15);
  const roastMahogany = paint('glaze', 0xb85221);
  const honeySkin = paint('glaze', 0xe68a32);
  const paperFrill = paint('silk', 0xf7f4eb);
  const marrowBone = paint('endgrain', 0xe8dec3);
  const roastPotato = paint('glaze', 0xd99b38);
  const cherryTomato = paint('glaze', 0xd92b24);
  const rosemary = paint('silk', 0x3d7d3b);

  // Chased oval silver banquet platter with beaded rim & shallow jus well
  stampOvalVessel(g, 37, 26, 0, 6, 26, 17, 33, 22, 2, 3.2, chasedSilver, darkSilver, 'silver_charger');
  for (let k = 0; k < 24; k += 1) {
    const a = (k * Math.PI) / 12;
    g.ellipsoid(37 + Math.cos(a) * 32, 6, 26 + Math.sin(a) * 21, 1.3, 1.0, 1.3, goldBead, 'silver_charger');
  }
  stampOvalBed(g, 35, 26, 2, 4, 27, 17, jusGravy);

  // Grand curved honey-glazed cockatrice thigh & drumstick rising diagonally to y=24
  sweepOrganicVolume(
    g,
    [
      [18, 9, 25, 8.5, 6.5, 7.5],
      [26, 12, 25, 10.5, 8.5, 9.0],
      [35, 13, 26, 9.0, 7.8, 8.0],
      [43, 13, 26, 6.2, 5.2, 5.5],
      [49, 14, 26, 3.8, 3.4, 3.6],
    ],
    roastMahogany
  );
  // Crisp blistered honey-glaze top crest & dark char underside accents
  sweepOrganicVolume(
    g,
    [
      [21, 15, 25, 6.5, 3.2, 5.5],
      [30, 18, 25, 7.5, 3.8, 6.2],
      [39, 17, 26, 5.5, 3.0, 4.8],
    ],
    honeySkin
  );
  for (let s = 0; s < 4; s += 1) {
    strand(g, [[22 + s * 5, 20 - Math.abs(s - 1), 21], [24 + s * 5, 21 - Math.abs(s - 1), 30]], roastDark, 0.9);
  }

  // Frilled white paper bone-manchette & articulated ivory knuckle bone protruding right-upward (y -> 22)
  lathe(g, 50, 26, [[12, 4.5], [15, 5.4], [17, 4.8]], paperFrill);
  strand(g, [[51, 15, 26], [60, 18, 26]], marrowBone, 2.0);
  g.ellipsoid(61, 19, 24, 2.5, 2.6, 2.4, marrowBone);
  g.ellipsoid(61, 18, 28, 2.5, 2.5, 2.4, marrowBone);

  // Golden roasted baby potatoes, vine cherry tomatoes & rosemary sprigs around platter well
  for (const [px, pz] of [[17, 34], [24, 36], [32, 37], [44, 17], [36, 15]]) {
    g.ellipsoid(px, 6.5, pz, 3.4, 2.6, 2.8, roastPotato);
  }
  for (const [tx, tz] of [[16, 18], [22, 15], [47, 34], [52, 31]]) {
    g.ellipsoid(tx, 6.5, tz, 2.6, 2.6, 2.6, cherryTomato);
    g.set(tx, 9, tz, rosemary(tx, 9, tz));
  }
  strand(g, [[24, 20, 25], [34, 22, 26], [42, 19, 28]], rosemary, 1.0);
  strand(g, [[46, 8, 34], [52, 8, 31]], rosemary, 0.9);

  return finish(id, g, ctx);
}

// ============================================================================
// 6. c2_dish_goblet_chilled_slime_berry_parfait (琉璃高脚盏冰镇史莱姆浆果冻)
// ============================================================================
export function buildGobletChilledSlimeBerryParfait(id, ctx = {}) {
  const g = grid(46, 58, 44, DISH_V3_VS);
  const silver = paint('metal', 0xc6d1dc);
  const goldTrim = paint('metal', 0xe0b24c);
  const crystal = paint('glaze', 0xd6f0fa);
  const crystalDeep = paint('glaze', 0x9bc9de);
  const berryCompote = paint('glaze', 0xb81d43);
  const slimeCyan = paint('glaze', 0x39c9d6);
  const slimeMint = paint('glaze', 0x72ebcf);
  const cream = paint('silk', 0xfaf6ed);
  const raspberry = paint('glaze', 0xd9234b);
  const mintLeaf = paint('silk', 0x399952);
  const wafer = paint('thatch', 0xdba65c);

  const cx = 23;
  const cz = 22;

  // Chased silver doily coaster + faceted crystal goblet foot & baluster knop stem
  lathe(g, cx, cz, [[0, 15], [1, 15.5], [2, 13]], silver, 'silver_trim');
  lathe(
    g,
    cx,
    cz,
    [
      [2, 11.5],
      [4, 9.5],
      [7, 3.8],
      [12, 2.8],
      [15, 5.2],
      [18, 2.8],
      [22, 3.6],
      [24, 7.5],
    ],
    crystal
  );
  lathe(g, cx, cz, [[15, 5.6], [16, 5.6]], goldTrim, 'silver_trim');

  // Fluted hollow crystal coupe bowl (y = 24 .. 40)
  stampOvalVessel(g, cx, cz, 24, 40, 7.5, 7.5, 16.5, 16.5, 2, 2.0, crystal, crystalDeep);
  for (let k = 0; k < 12; k += 1) {
    const a = (k * Math.PI) / 6;
    strand(
      g,
      [
        [cx + Math.cos(a) * 8, 25, cz + Math.sin(a) * 8],
        [cx + Math.cos(a) * 16.5, 39, cz + Math.sin(a) * 16.5],
      ],
      crystalDeep,
      0.8
    );
  }

  // Visible multi-layered parfait fillings: ruby berry compote -> cyan slime jelly -> mint-azure slime dome
  lathe(g, cx, cz, [[26, 7.5], [30, 11.0]], berryCompote);
  lathe(g, cx, cz, [[31, 11.2], [35, 13.5]], slimeCyan);
  lathe(g, cx, cz, [[36, 13.8], [39, 14.2]], slimeMint);

  // Swirled whipped-cream peak rising to y = 49 + fresh raspberries, rolled wafer biscuit & mint leaves
  for (let i = 0; i <= 36; i += 1) {
    const t = i / 36;
    const ang = t * Math.PI * 3.5;
    const r = (1 - t) * 10.5;
    const y = 39 + t * 9.5;
    g.ellipsoid(cx + Math.cos(ang) * r, y, cz + Math.sin(ang) * r, 3.2 - t * 1.4, 2.2, 3.2 - t * 1.4, cream);
  }
  for (const [bx, by, bz] of [[cx, 50, cz], [cx - 7, 42, cz + 5], [cx + 6, 42, cz - 5], [cx - 5, 41, cz - 7]]) {
    g.ellipsoid(bx, by, bz, 2.6, 2.8, 2.6, raspberry);
  }
  // Crisp rolled vanilla wafer straw & fresh mint leaves
  strand(g, [[cx - 3, 41, cz + 2], [cx - 12, 53, cz + 8]], wafer, 1.5);
  strand(g, [[cx + 2, 43, cz + 4], [cx + 9, 46, cz + 10]], mintLeaf, 1.3);
  strand(g, [[cx + 2, 43, cz + 4], [cx + 5, 47, cz + 12]], mintLeaf, 1.1);

  // Long slender silver parfait spoon dipping into the jelly & rising to y = 55
  strand(g, [[cx + 4, 38, cz - 2], [cx + 14, 51, cz - 10], [cx + 17, 55, cz - 12]], silver, 0.9, 'silver_trim');
  g.ellipsoid(cx + 17, 55, cz - 12, 1.6, 1.8, 1.2, silver, 'silver_trim');

  return finish(id, g, ctx);
}

// ============================================================================
// 7. c2_dish_shellbowl_steamed_mimic_crab_roe (原壳蒸拟态宝箱蟹黄芙蓉盅)
// ============================================================================
export function buildShellbowlSteamedMimicCrabRoe(id, ctx = {}) {
  const g = grid(68, 32, 58, DISH_V3_VS);
  const bambooWeave = paint('thatch', 0xc29b59);
  const bambooRim = paint('timber', 0x8f6b36);
  const crabCarapace = paint('scale', 0xc94224);
  const crabSpine = paint('glaze', 0xe86535);
  const chestOak = paint('timber', 0x5c381f);
  const brassLock = paint('metal', 0xe3b146);
  const eggCustard = paint('glaze', 0xf7e69e);
  const crabRoe = paint('glaze', 0xeb641c);
  const roePearl = paint('glaze', 0xff9a3d);
  const clawWhite = paint('glaze', 0xfaf4e8);
  const ginger = paint('glaze', 0xf2c957);
  const scallion = paint('silk', 0x439444);
  const porcelain = paint('glaze', 0xf2f5f7);

  // Woven round bamboo steamer base + front porcelain tasting spoon on bamboo rest
  stampOvalVessel(g, 34, 26, 0, 7, 22, 19, 23, 20, 2, 2.5, bambooWeave, bambooRim);
  g.box(18, 0, 46, 50, 2, 52, bambooRim);
  g.ellipsoid(25, 4, 49, 4.5, 1.8, 3.0, porcelain);
  strand(g, [[29, 4, 49], [46, 6, 49]], porcelain, 1.1);

  // Giant serrated orange-red mimic treasure-crab carapace bowl with brass treasure-chest lock plate!
  stampOvalVessel(g, 34, 26, 4, 18, 17, 14, 25, 20, 3, 2.8, crabCarapace, crabSpine);
  for (let k = 0; k < 10; k += 1) {
    const a = Math.PI * 0.15 + (k / 9) * Math.PI * 0.7;
    for (const s of [-1, 1]) {
      const sx = 34 + Math.cos(a) * 25;
      const sz = 26 + s * Math.sin(a) * 20;
      strand(g, [[sx, 16, sz], [34 + Math.cos(a) * 28, 20, 26 + s * Math.sin(a) * 22]], crabSpine, 1.3);
    }
  }
  // Mimic chest wood-band & miniature brass keyhole clasp on front of crab shell
  g.box(29, 9, 44, 39, 16, 46, chestOak);
  g.box(31, 10, 46, 37, 15, 47, brassLock, 'brass_trim');
  relief(g, 31, 10, 47, 6, 5, brassLock);

  // Silky golden steamed egg custard well + glistening mounded crab-roe pearls
  stampOvalBed(g, 34, 26, 8, 16, 21, 16, eggCustard);
  g.ellipsoid(34, 17.5, 26, 11, 3.2, 8.5, crabRoe);
  for (let i = 0; i < 36; i += 1) {
    const a = i * 2.4;
    const r = Math.sqrt(i) * 1.5;
    g.ellipsoid(34 + Math.cos(a) * r, 19 + (i % 2), 26 + Math.sin(a) * r * 0.75, 1.4, 1.2, 1.4, roePearl);
  }

  // Twin curved steamed crab pincers with exposed snow-white claw meat rising on left & right (y -> 29)
  for (const s of [-1, 1]) {
    sweepOrganicVolume(
      g,
      [
        [34 + s * 13, 16, 24, 3.2, 3.0, 3.0],
        [34 + s * 18, 21, 22, 3.8, 3.6, 3.2],
        [34 + s * 15, 27, 21, 2.4, 2.8, 2.2],
      ],
      crabCarapace
    );
    strand(g, [[34 + s * 17, 21, 24], [34 + s * 13, 25, 25]], crabSpine, 1.4);
    g.ellipsoid(34 + s * 12, 17.5, 28, 3.8, 2.2, 3.0, clawWhite);
  }

  // Fine ginger julienne & chopped scallion greens atop the roe crown
  for (let j = -2; j <= 2; j += 1) {
    strand(g, [[31 + j * 2, 20, 24], [34 + j * 2, 21, 28]], ginger, 0);
  }
  for (const [gx, gz] of [[32, 25], [35, 27], [34, 24], [37, 25]]) {
    g.ellipsoid(gx, 21, gz, 1.2, 1.0, 1.2, scallion);
  }

  return finish(id, g, ctx);
}

// ============================================================================
// 8. c2_dish_skillet_seared_myconid_steak (铸铁平底锅黄油煎荧光巨蕈排)
// ============================================================================
export function buildSkilletSearedMyconidSteak(id, ctx = {}) {
  const g = grid(80, 24, 54, DISH_V3_VS);
  const beechWood = paint('timber', 0x9c6e42);
  const darkWalnut = paint('timber', 0x54361f);
  const castIron = paint('metal', 0x2a2e36);
  const steelBlade = paint('metal', 0xc8d3de);
  const butterSauce = paint('glaze', 0xdba035);
  const sporeCyan = paint('glaze', 0x4ed4c4);
  const steakUmber = paint('glaze', 0x7d4928);
  const steakGold = paint('glaze', 0xb8733e);
  const charMark = paint('timber', 0x381e10);
  const butterPat = paint('glaze', 0xfae06b);
  const garlicWhite = paint('plaster', 0xf0e6d2);
  const asparagus = paint('silk', 0x4b8f3c);
  const tomato = paint('glaze', 0xd43226);

  // Carved oval beechwood serving board grounded at y=0
  stampOvalBed(g, 31, 27, 0, 2, 26, 21, beechWood);

  // Heavy cast-iron skillet with pouring spouts & long teardrop-hole handle extending along +X
  stampOvalVessel(g, 31, 27, 2, 11, 20, 20, 23, 23, 2, 2.4, castIron, castIron, 'cast_iron');
  g.clearBox(29, 9, 3, 33, 11, 6);
  g.clearBox(29, 9, 48, 33, 11, 51);
  g.box(52, 7, 24, 76, 10, 30, castIron, 'cast_iron');
  g.clearBox(70, 6, 26, 73, 11, 28);

  // Bubbling browned-butter pan jus
  stampOvalBed(g, 31, 27, 4, 7, 19, 19, butterSauce);

  // Thick-cut myconid cap steak with bioluminescent cyan gill underside & diamond grill-sear marks
  g.ellipsoid(29, 9, 26, 13.5, 2.5, 11.5, sporeCyan);
  g.ellipsoid(29, 11.5, 26, 13.0, 4.0, 11.0, steakUmber);
  g.ellipsoid(29, 13.5, 26, 11.2, 2.6, 9.4, steakGold);
  for (let k = -2; k <= 2; k += 1) {
    strand(g, [[21 + k * 3, 15, 20], [34 + k * 3, 15, 32]], charMark, 0.7);
    strand(g, [[21 + k * 3, 15, 32], [34 + k * 3, 15, 20]], charMark, 0.7);
  }
  // Melting golden herb-butter square pat & drip on top of hot steak
  g.box(26, 15, 24, 32, 18, 29, butterPat);
  strand(g, [[32, 16, 27], [37, 13, 29], [40, 8, 30]], butterPat, 1.1);

  // Charred green asparagus spears, halved roasted garlic bulb & blistered cherry tomatoes
  for (let a = 0; a < 3; a += 1) {
    const az = 36 + a * 2.5;
    strand(g, [[18, 8, Math.round(az)], [41, 10, Math.round(az - 2)]], asparagus, 1.1);
  }
  g.ellipsoid(41, 10, 19, 4.0, 3.5, 4.0, garlicWhite);
  g.ellipsoid(41, 12, 19, 3.0, 1.5, 3.0, steakGold);
  g.ellipsoid(18, 10, 18, 2.8, 2.8, 2.8, tomato);
  g.ellipsoid(23, 10, 15, 2.6, 2.6, 2.6, tomato);

  // Bone-handled steak knife resting angled from steak edge across skillet rim (y -> 21)
  strand(g, [[33, 13, 31], [45, 16, 42]], steelBlade, 1.0, 'cast_iron');
  strand(g, [[45, 16, 42], [54, 21, 49]], darkWalnut, 1.5);

  return finish(id, g, ctx);
}

// ============================================================================
// 9. c2_dish_slate_frostserpent_sashimi_boat (青瓷冰船盘霜鳞水蛇厚切鱼腩)
// ============================================================================
export function buildSlateFrostserpentSashimiBoat(id, ctx = {}) {
  const g = grid(78, 28, 46, DISH_V3_VS);
  const blackSlate = paint('ashlar', 0x2c323b);
  const slateTrim = paint('tile', 0x434c59);
  const silverWave = paint('metal', 0xb8c7d6);
  const glacierIce = paint('glaze', 0xd4eefc);
  const icePeak = paint('glaze', 0xf0faff);
  const serpentPink = paint('glaze', 0xf29485);
  const serpentPearl = paint('glaze', 0xfaf5f2);
  const frostScale = paint('scale', 0x73bfd1);
  const wasabi = paint('glaze', 0x6ec454);
  const soyDish = paint('glaze', 0xd9e3de);
  const soyDark = paint('glaze', 0x361d10);
  const shiso = paint('silk', 0x3c8543);
  const bamboo = paint('timber', 0xc9a15b);

  // Carved black-slate boat hull with upturned wave-scroll prow (left, y->25) & high stern (right, y->21)
  for (let x = 10; x <= 66; x += 1) {
    const u = (x - 38) / 29;
    const halfW = Math.max(2, Math.round(14 * (1 - u * u * 0.78)));
    const rise = Math.round(u * u * 5);
    g.box(x, rise, 21 - halfW, x, 6 + rise, 21 + halfW, blackSlate);
    if (halfW > 4) {
      g.clearBox(x, 3 + rise, 21 - halfW + 2, x, 7 + rise, 21 + halfW - 2);
    }
  }
  g.box(20, 0, 12, 56, 2, 30, slateTrim);
  // Sculpted frost-serpent figurehead prow & silver wave crest
  sweepOrganicVolume(
    g,
    [
      [12, 7, 21, 3.2, 3.2, 3.0],
      [7, 14, 21, 2.8, 2.8, 2.6],
      [5, 21, 21, 2.4, 2.6, 2.2],
      [8, 25, 21, 1.8, 1.8, 1.8],
    ],
    blackSlate
  );
  strand(g, [[6, 16, 21], [9, 25, 21]], silverWave, 0.9, 'silver_trim');
  sweepOrganicVolume(
    g,
    [
      [65, 7, 21, 3.0, 2.8, 3.5],
      [71, 15, 21, 2.4, 2.4, 2.8],
      [73, 20, 21, 1.8, 2.0, 2.0],
    ],
    blackSlate
  );

  // Crushed glacier ice bed & tall crystalline ice-mountain backdrop behind sashimi
  for (let x = 16; x <= 58; x += 1) {
    const u = (x - 37) / 22;
    const hw = Math.max(2, Math.round(11 * (1 - u * u * 0.7)));
    g.box(x, 3, 21 - hw, x, 8, 21 + hw, glacierIce);
  }
  sweepOrganicVolume(
    g,
    [
      [26, 9, 16, 4.5, 4, 3.5],
      [33, 15, 15, 5.0, 6, 3.5],
      [38, 20, 15, 3.2, 4.5, 2.8],
    ],
    icePeak
  );

  // Shiso green cushion + 6 translucent pink-and-pearl frost-serpent sashimi slices + central sashimi rosette
  drape(g, 20, 6, (u, v) => [22 + u, 9 + Math.floor(v * 0.4), 21 - 2 + Math.floor(v * 0.5)], shiso);
  for (let k = 0; k < 6; k += 1) {
    const sx = 22 + k * 4.5;
    g.ellipsoid(sx, 11, 23, 2.6, 2.2, 4.6, k % 2 === 0 ? serpentPink : serpentPearl);
    g.ellipsoid(sx + 0.8, 12, 23, 1.8, 1.6, 3.8, k % 2 === 0 ? serpentPearl : serpentPink);
    g.set(Math.round(sx), 13, 20, frostScale(Math.round(sx), 13, 20));
  }
  // Coiled sashimi rose on raised ice pedestal + sculpted wasabi cone
  lathe(g, 48, 20, [[8, 4.5], [13, 3.5]], serpentPink);
  lathe(g, 48, 20, [[13, 2.5], [15, 1.5]], serpentPearl);
  lathe(g, 53, 25, [[8, 2.6], [12, 1.0]], wasabi);

  // Recessed porcelain soy-sauce dish on stern deck + bamboo chopsticks on front slate rest
  stampOvalVessel(g, 58, 20, 8, 12, 4.5, 4.5, 5.2, 5.2, 1, 1.4, soyDish, soyDish);
  g.ellipsoid(58, 9.5, 20, 3.5, 0.8, 3.5, soyDark);
  g.box(26, 0, 34, 32, 3, 39, slateTrim);
  g.box(46, 0, 34, 52, 3, 39, slateTrim);
  strand(g, [[18, 3, 36], [60, 3, 35]], bamboo, 0);
  strand(g, [[18, 3, 38], [60, 3, 38]], bamboo, 0);

  return finish(id, g, ctx);
}

// ============================================================================
// 10. c2_dish_ironplate_spicy_salamander_loin (滋滋铁板椒麻炙火蜥蜴里脊)
// ============================================================================
export function buildIronplateSpicySalamanderLoin(id, ctx = {}) {
  const g = grid(72, 26, 52, DISH_V3_VS);
  const walnutBoard = paint('timber', 0x5e3b22);
  const walnutRim = paint('timber', 0x825331);
  const castIron = paint('metal', 0x282c34);
  const steelFork = paint('metal', 0xc9d4df);
  const chiliOil = paint('glaze', 0xc93b18);
  const sizzleAmber = paint('glaze', 0xff9d2e);
  const onionRing = paint('glaze', 0xf2e4c4);
  const charCrust = paint('timber', 0x4a1f12);
  const spiceBark = paint('glaze', 0x99341b);
  const rubyLoin = paint('glaze', 0xde352c);
  const redChili = paint('glaze', 0xe62222);
  const scallion = paint('silk', 0x4ca146);

  // Carved walnut insulating under-tray with raised side grab handles
  stampOvalBed(g, 36, 26, 0, 3, 31, 20, walnutBoard);
  for (const s of [-1, 1]) {
    g.box(36 + s * 30 - 2, 2, 19, 36 + s * 30 + 2, 6, 33, walnutRim);
  }

  // Sizzling oval cast-iron steak plate nested atop walnut board
  stampOvalVessel(g, 36, 26, 3, 9, 25, 16, 27, 18, 2, 2.2, castIron, castIron, 'cast_iron');
  stampOvalBed(g, 36, 26, 5, 7, 24, 15, chiliOil);

  // Caramelized sweet-onion ring bed
  for (const [ox, oz] of [[23, 24], [31, 28], [40, 23], [48, 27], [35, 31]]) {
    lathe(g, ox, oz, [[7, 4.5], [8, 4.8]], onionRing);
    g.ellipsoid(ox, 8, oz, 2.5, 1.0, 2.5, chiliOil);
  }

  // Five overlapping thick bias-cut spicy salamander loin medallions (charred spice crust + ruby rare center)
  for (let k = 0; k < 5; k += 1) {
    const lx = 22 + k * 7;
    const lz = 25 + ((k % 2) - 0.5) * 2;
    const ly = 10 + (k === 2 ? 2 : 1);
    g.ellipsoid(lx, ly, lz, 4.8, 3.2, 6.2, charCrust);
    g.ellipsoid(lx + 0.6, ly + 0.6, lz, 4.0, 2.8, 5.3, spiceBark);
    g.ellipsoid(lx + 1.0, ly + 1.0, lz, 3.0, 2.3, 4.2, rubyLoin);
    g.set(lx, ly + 3, Math.round(lz), scallion(lx, ly + 3, Math.round(lz)));
  }

  // Blistered crimson chili pods, sizzle oil-bubble arcs & two-prong carving fork pierced into right medallion (y -> 24)
  strand(g, [[17, 9, 31], [23, 11, 34], [29, 10, 33]], redChili, 1.2);
  strand(g, [[43, 9, 18], [49, 11, 17], [54, 10, 20]], redChili, 1.2);
  for (const [sx, sz] of [[26, 19], [38, 33], [46, 22]]) {
    strand(g, [[sx, 7, sz], [sx + 1, 12, sz]], sizzleAmber, 0.8);
  }
  // Two-tine steel steak fork angled up from loin #4
  strand(g, [[43, 12, 24], [49, 16, 24]], steelFork, 0.7, 'cast_iron');
  strand(g, [[43, 12, 27], [49, 16, 27]], steelFork, 0.7, 'cast_iron');
  strand(g, [[49, 16, 24], [49, 16, 27]], steelFork, 0.8, 'cast_iron');
  strand(g, [[49, 16, 25], [58, 22, 25], [63, 24, 25]], walnutRim, 1.4);

  return finish(id, g, ctx);
}

// ============================================================================
// 11. c2_dish_feast_morningstar_truffle_pheasant (晨星银盘松露蜜烤山雉王都御宴)
// ============================================================================
export function buildFeastMorningstarTrufflePheasant(id, ctx = {}) {
  const g = grid(78, 30, 56, DISH_V3_VS);
  const royalPorcelain = paint('glaze', 0xf2efe9);
  const goldRim = paint('metal', 0xe0af46);
  const silverBoat = paint('metal', 0xc9d3de);
  const truffleJus = paint('glaze', 0x592915);
  const roastUmber = paint('glaze', 0x853b17);
  const roastGold = paint('glaze', 0xc96e24);
  const honeyCrisp = paint('glaze', 0xeda03b);
  const legBone = paint('endgrain', 0xf5eedc);
  const blackTruffle = paint('ashlar', 0x2b2421);
  const truffleVein = paint('endgrain', 0x736257);
  const grapePurple = paint('glaze', 0x6e2b6b);
  const thyme = paint('silk', 0x45823f);

  // Footed Royal Morningstar white-porcelain banquet charger with chased gold rim
  stampOvalVessel(g, 38, 28, 0, 6, 28, 19, 35, 24, 2, 3.0, royalPorcelain, goldRim, 'gilded_trim');
  stampOvalBed(g, 36, 28, 2, 4, 28, 18, truffleJus);

  // Whole plump golden-glazed roast pheasant body (breast keel rising to y=24, tucked wings & twin drumsticks)
  sweepOrganicVolume(
    g,
    [
      [20, 10, 28, 7.5, 6.5, 7.0],
      [29, 13, 28, 11.0, 9.5, 9.5],
      [39, 12, 28, 9.5, 8.2, 8.5],
      [46, 10, 28, 5.5, 5.0, 5.5],
    ],
    roastGold
  );
  g.ellipsoid(32, 18, 28, 9.0, 4.2, 6.5, honeyCrisp);
  // Tucked roasted wings on both flanks
  for (const s of [-1, 1]) {
    sweepOrganicVolume(
      g,
      [
        [26, 12, 28 + s * 9, 4.5, 3.5, 2.4],
        [35, 11, 28 + s * 9.5, 4.0, 3.0, 2.2],
      ],
      roastUmber
    );
    // Plump drumstick + crossed ivory leg bone tip with gold ribbon
    sweepOrganicVolume(
      g,
      [
        [40, 13, 28 + s * 6.5, 5.2, 4.4, 3.6],
        [48, 15, 28 + s * 4.5, 3.2, 2.8, 2.5],
      ],
      honeyCrisp
    );
    strand(g, [[49, 15, 28 + s * 4], [56, 17, 28 + s * 2]], legBone, 1.5);
    g.ellipsoid(57, 17, 28 + s * 2, 2.0, 2.0, 2.0, legBone);
  }

  // Shingled black-truffle medallions across breast ridge & platter border
  for (let t = 0; t < 5; t += 1) {
    const tx = 25 + t * 4;
    g.ellipsoid(tx, 22 - Math.abs(t - 2) * 0.6, 28, 2.8, 0.9, 2.5, blackTruffle);
    g.set(tx, Math.round(23 - Math.abs(t - 2) * 0.6), 28, truffleVein(tx, 22, 28));
  }
  for (const [tx, tz] of [[16, 23], [19, 34], [25, 40]]) {
    g.ellipsoid(tx, 6, tz, 3.0, 1.2, 2.8, blackTruffle);
  }

  // Cluster of royal purple grapes cascading on front-left rim + thyme sprigs
  for (let i = 0; i < 9; i += 1) {
    const gx = 24 + (i % 4) * 2.4;
    const gz = 14 + Math.floor(i / 4) * 2.5;
    g.ellipsoid(gx, 6 + (i % 2) * 1.5, gz, 2.0, 2.0, 2.0, grapePurple);
  }
  strand(g, [[22, 7, 15], [30, 8, 17]], thyme, 1.0);

  // Footed silver gravy boat with pouring lip & ladle nestled on right end of charger (y -> 19)
  lathe(g, 59, 34, [[4, 3.5], [6, 2.2]], silverBoat, 'gilded_trim');
  stampOvalVessel(g, 59, 34, 6, 13, 4.5, 3.5, 7.0, 4.8, 2, 1.5, silverBoat, goldRim, 'gilded_trim');
  g.ellipsoid(59, 10.5, 34, 5.2, 1.2, 3.2, truffleJus);
  strand(g, [[60, 11, 34], [66, 18, 37]], silverBoat, 0.9, 'gilded_trim');

  return finish(id, g, ctx);
}

// ============================================================================
// 12. c2_dish_feast_steppe_roast_lamb_kumis_tray (金帐铜盘手把烤羊排与皮囊马奶酒)
// ============================================================================
export function buildFeastSteppeRoastLambKumisTray(id, ctx = {}) {
  const g = grid(80, 36, 58, DISH_V3_VS);
  const chasedCopper = paint('metal', 0xc98838);
  const bronzeDark = paint('metal', 0x875820);
  const silverBowl = paint('metal', 0xcbd5e0);
  const lambChar = paint('glaze', 0x5c2212);
  const lambRoast = paint('glaze', 0xa6441e);
  const cuminCrust = paint('thatch', 0xd67e2c);
  const ribBone = paint('endgrain', 0xf5eedc);
  const saddleLeather = paint('timber', 0x6e4225);
  const kumisMilk = paint('glaze', 0xf7f5ed);
  const naanBread = paint('thatch', 0xdfb268);
  const wildLeek = paint('silk', 0x4c8c3e);
  const chiliSpice = paint('glaze', 0xc93022);

  // Hammered steppe copper banquet tray with chased octagonal-pattern rim & loop handles
  stampOvalVessel(g, 40, 29, 0, 6, 30, 20, 35, 24, 2, 2.8, chasedCopper, bronzeDark, 'chased_copper');
  for (const s of [-1, 1]) {
    const X = (d) => 40 + s * d;
    strand(
      g,
      [
        [X(34), 4, 24],
        [X(38), 7, 24],
        [X(39), 7, 29],
        [X(38), 7, 34],
        [X(34), 4, 34],
      ],
      bronzeDark,
      1.1,
      'chased_copper'
    );
  }
  stampOvalBed(g, 40, 29, 2, 4, 31, 20, bronzeDark, 'chased_copper');

  // Whole cumin-crusted charcoal-roasted rack of lamb ribs (left-center) with 6 arching ivory rib bones (y -> 27)
  sweepOrganicVolume(
    g,
    [
      [18, 9, 24, 5.5, 4.8, 5.5],
      [26, 11, 25, 7.0, 6.0, 6.8],
      [36, 11, 25, 7.2, 6.0, 6.8],
      [44, 9, 24, 5.5, 4.8, 5.5],
    ],
    lambRoast
  );
  sweepOrganicVolume(
    g,
    [
      [20, 14, 25, 4.5, 2.4, 4.8],
      [31, 16, 25, 5.5, 2.8, 5.2],
      [42, 14, 25, 4.5, 2.4, 4.8],
    ],
    cuminCrust
  );
  for (let r = 0; r < 6; r += 1) {
    const rx = 20 + r * 4.6;
    g.ellipsoid(rx, 8, 29, 1.8, 2.8, 4.0, lambChar);
    strand(
      g,
      [
        [Math.round(rx), 13, 27],
        [Math.round(rx), 21, 24],
        [Math.round(rx), 27 - (r === 0 || r === 5 ? 2 : 0), 19],
      ],
      ribBone,
      1.2
    );
  }

  // Sesame-stamped steppe naan flatbread rounds & wild-leek/chili spice dip on front-left
  g.ellipsoid(25, 6, 38, 8.5, 1.8, 6.5, naanBread);
  g.ellipsoid(33, 7.5, 39, 7.5, 1.8, 5.8, naanBread);
  g.set(33, 9, 39, chiliSpice(33, 9, 39));
  stampOvalVessel(g, 45, 39, 4, 9, 4.5, 4.5, 5.5, 5.5, 1, 1.4, silverBowl, silverBowl, 'chased_copper');
  g.ellipsoid(45, 7, 39, 3.8, 1.2, 3.8, chiliSpice);
  strand(g, [[16, 6, 33], [22, 7, 31]], wildLeek, 1.1);

  // Stitched nomad leather kumis saddle-flask with brass neck & stopper (y -> 34) + chased silver kumis bowl
  sweepOrganicVolume(
    g,
    [
      [56, 8, 21, 6.5, 5.0, 5.0],
      [57, 16, 21, 7.2, 6.5, 5.2],
      [57, 24, 21, 4.0, 4.0, 3.6],
    ],
    saddleLeather
  );
  lathe(g, 57, 21, [[27, 2.6], [31, 2.2], [34, 2.8]], chasedCopper, 'chased_copper');
  strand(g, [[51, 16, 21], [57, 30, 21], [63, 16, 21]], bronzeDark, 0.8, 'chased_copper');

  stampOvalVessel(g, 58, 34, 4, 12, 5.5, 5.5, 8.0, 8.0, 2, 1.6, silverBowl, chasedCopper, 'chased_copper');
  stampOvalBed(g, 58, 34, 6, 10, 6.2, 6.2, kumisMilk);

  return finish(id, g, ctx);
}

// ============================================================================
// Exact Measured LOD0 Tight Spans for Part 1/2 (12 Newly Upgraded V3 Dishes)
// ============================================================================

export const PART1_CULINARY_V3_CONFIGS = Object.freeze({
  c2_dish_ing_deshelled_armor_abalone_tray: {
    build: buildDeshelledArmorAbaloneTray,
    span: [58, 23, 46],
  },
  c2_dish_ing_muted_mandrake_tuber_basket: {
    build: buildMutedMandrakeTuberBasket,
    span: [51, 40, 40],
  },
  c2_dish_wok_garlic_living_armor_stirfry: {
    build: buildWokGarlicLivingArmorStirfry,
    span: [69, 29, 51],
  },
  c2_dish_copperpot_mandrake_cream_stew: {
    build: buildCopperpotMandrakeCreamStew,
    span: [61, 33, 45],
  },
  c2_dish_platter_roast_cockatrice_herbed_leg: {
    build: buildPlatterRoastCockatriceHerbedLeg,
    span: [67, 24, 45],
  },
  c2_dish_goblet_chilled_slime_berry_parfait: {
    build: buildGobletChilledSlimeBerryParfait,
    span: [35, 57, 34],
  },
  c2_dish_shellbowl_steamed_mimic_crab_roe: {
    build: buildShellbowlSteamedMimicCrabRoe,
    span: [53, 30, 50],
  },
  c2_dish_skillet_seared_myconid_steak: {
    build: buildSkilletSearedMyconidSteak,
    span: [72, 23, 46],
  },
  c2_dish_slate_frostserpent_sashimi_boat: {
    build: buildSlateFrostserpentSashimiBoat,
    span: [72, 27, 33],
  },
  c2_dish_ironplate_spicy_salamander_loin: {
    build: buildIronplateSpicySalamanderLoin,
    span: [65, 26, 41],
  },
  c2_dish_feast_morningstar_truffle_pheasant: {
    build: buildFeastMorningstarTrufflePheasant,
    span: [71, 24, 49],
  },
  c2_dish_feast_steppe_roast_lamb_kumis_tray: {
    build: buildFeastSteppeRoastLambKumisTray,
    span: [80, 35, 49],
  },
});

export function upgradePart1CulinaryEntry(entry) {
  const cfg = PART1_CULINARY_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, DISH_V3_VS, cfg.span);
}
