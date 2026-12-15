/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 05 (Carbon-01):
 * Part 1/2 upgrade for `pack_c11_tavern_banquets_and_regional_snacks` (18 assets):
 * - 10 Regional Street Hot Snacks (`c11_family_regional_street_snacks`)
 * - 8 Expedition March Portable Rations (`c11_family_march_portable_rations`)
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
} from '../../../../core/VoxelV3SurfaceCraft.js';

/**
 * Sweeps a 6-connected organic volume along `[x, y, z, rx, ry, rz]` control points.
 */
function sweepVolume(g, samples, mat, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.8));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        a[3] + (b[3] - a[3]) * t,
        a[4] + (b[4] - a[4]) * t,
        a[5] + (b[5] - a[5]) * t,
        mat,
        matKey
      );
    }
  }
}

/**
 * Stamps a 6-connected barycentric triangular slab / leaf / liner / wedge between 3 3D points.
 */
function stampTriSheet(g, p0, p1, p2, fillMat, edgeMat, radius = 0.85, matKey = 1) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(6, Math.ceil(Math.max(d01, d02, d12) * 1.75));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = steps === 0 ? 0 : j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      const col = isEdge ? edgeMat : fillMat;
      if (radius <= 0.6) {
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);
        g.set(ix, iy, iz, typeof col === 'function' ? col(ix, iy, iz) : col, matKey);
      } else {
        g.ellipsoid(px, py, pz, radius, radius, radius, col, matKey);
      }
    }
  }
}

/**
 * Footed rectangular hardwood serving board grounded at `y = 0` with beveled rim.
 */
function stampFootedWoodBoard(g, x0, x1, z0, z1, hTop, woodMat, rimMat) {
  g.box(x0 + 3, 0, z0 + 2, x0 + 7, 1, z1 - 2, rimMat);
  g.box(x1 - 7, 0, z0 + 2, x1 - 3, 1, z1 - 2, rimMat);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, hTop, z1 - 1, woodMat);
  g.box(x0, 2, z0 + 2, x1, hTop + 1, z0 + 2, rimMat);
  g.box(x0, 2, z1 - 2, x1, hTop + 1, z1 - 2, rimMat);
  g.box(x0 + 2, 2, z0, x0 + 2, hTop + 1, z1, rimMat);
  g.box(x1 - 2, 2, z0, x1 - 2, hTop + 1, z1, rimMat);
  g.box(x0 + 2, 2, z0 + 2, x1 - 2, hTop, z1 - 2, woodMat);
}

/**
 * Sculpts a small round dipping saucer with recessed sauce surface.
 */
function stampDippingSaucer(g, cx, y0, cz, r, ceramicMat, sauceMat, matKey = 1) {
  lathe(
    g,
    cx,
    cz,
    [
      [y0, r * 0.62],
      [y0 + 2, r * 0.85],
      [y0 + 5, r],
    ],
    ceramicMat,
    matKey
  );
  for (let y = y0 + 3; y <= y0 + 5; y += 1) {
    g.ellipsoid(cx, y, cz, r - 1.6, 0.8, r - 1.6, y === y0 + 3 ? sauceMat : sauceMat);
  }
  g.ellipsoid(cx, y0 + 4.4, cz, r - 1.8, 0.8, r - 1.8, sauceMat);
}

// ============================================================================
// Group A — 10 Regional Street Hot Snacks
// ============================================================================

// 1. c11_snk_charcoal_cumin_skewers (炭烤孜然肉串)
export function buildCharcoalCuminSkewers(id, ctx = {}) {
  const g = grid(74, 28, 48, 0.0058);
  const steppeWood = paint('timber', 0x7c4f2b);
  const darkWood = paint('timber', 0x4a2d18);
  const ironTrough = paint('metal', 0x333842);
  const emberCoal = paint('ashlar', 0x2b2322);
  const emberGlow = paint('glaze', 0xff5a1f);
  const searedLamb = paint('glaze', 0x8f3e1e);
  const lambFat = paint('glaze', 0xefc068);
  const cuminCrust = paint('thatch', 0xc9882c);
  const chiliRed = paint('glaze', 0xd62e22);
  const onionViolet = paint('glaze', 0x9c4d8c);
  const lemonGold = paint('glaze', 0xfce046);
  const lemonPith = paint('endgrain', 0xfff8d6);

  // Notched steppe wooden base tray grounded at y = 0..4
  stampFootedWoodBoard(g, 3, 70, 5, 42, 4, steppeWood, darkWood);

  // Narrow riveted iron charcoal grill trough on left-center (x = 7..52, z = 10..37, y = 4..13)
  g.box(7, 4, 10, 52, 6, 37, ironTrough, 'hammered_iron');
  for (const z of [10, 37]) {
    g.box(7, 6, z, 52, 12, z + (z === 10 ? 1 : -1), ironTrough, 'hammered_iron');
  }
  for (const x of [7, 52]) {
    g.box(x, 6, 10, x + (x === 7 ? 1 : -1), 12, 37, ironTrough, 'hammered_iron');
  }
  // Air-draft vent slots along front/back iron trough wall
  for (let vx = 14; vx <= 46; vx += 8) {
    g.clearBox(vx, 8, 10, vx + 3, 9, 11);
    g.clearBox(vx, 8, 36, vx + 3, 9, 37);
  }
  // Glowing charcoal bed inside trough (y = 6..9)
  g.box(9, 6, 12, 50, 8, 35, (x, y, z) => ((x * 3 + z * 5 + y) % 7 < 2 ? emberGlow(x, y, z) : emberCoal(x, y, z)));

  // 6 sizzling lamb-and-fat skewers laid across the iron trough along Z (with twisted iron ring handles in front)
  const skewerXs = [13, 19, 25, 31, 37, 43];
  for (let i = 0; i < skewerXs.length; i += 1) {
    const sx = skewerXs[i];
    const zShift = (i % 2) * 1;
    strand(g, [[sx, 13, 4], [sx, 13, 42]], ironTrough, 0.7, 'hammered_iron');
    g.ellipsoid(sx, 13, 4, 1.8, 1.4, 1.8, ironTrough, 'hammered_iron');
    // 5 alternating chunks of seared cumin lamb and blistered golden tail-fat per skewer
    for (let c = 0; c < 5; c += 1) {
      const cz = 14 + c * 4.6 + zShift;
      const isFat = c === 1 || c === 3;
      g.ellipsoid(
        sx,
        14.2,
        cz,
        2.6,
        2.4,
        2.2,
        (x, y, z) => {
          if (y >= 16 && (x + z) % 4 === 0) return chiliRed(x, y, z);
          if (y >= 16 && (x + z) % 3 === 0) return cuminCrust(x, y, z);
          return isFat ? lambFat(x, y, z) : searedLamb(x, y, z);
        }
      );
    }
  }

  // Right-side garnish deck (x = 55..67): sliced purple onion arcs, cumin-chili spice mound & 2 upright lemon wedges
  g.ellipsoid(60, 6.5, 16, 4.2, 2.5, 4.2, cuminCrust);
  g.ellipsoid(60, 8.2, 16, 2.5, 1.4, 2.5, chiliRed);
  for (const oz of [25, 30]) {
    strand(g, [[55, 5.5, oz], [58, 7.5, oz + 2], [62, 5.5, oz]], onionViolet, 1.1);
  }
  // Upright standing lemon wedges raising silhouette to y = 20
  stampTriSheet(g, [57, 5, 33], [66, 5, 36], [62, 19, 35], lemonPith, lemonGold, 1.1);
  stampTriSheet(g, [55, 5, 22], [64, 5, 25], [59, 16, 23], lemonPith, lemonGold, 1.0);

  return finish(id, g, ctx);
}

// 2. c11_snk_crispy_onion_meatpie (脆壳洋葱肉饼)
export function buildCrispyOnionMeatpie(id, ctx = {}) {
  const g = grid(68, 30, 54, 0.0058);
  const beechWood = paint('timber', 0x9e6b3b);
  const walnutRim = paint('timber', 0x5e3b1e);
  const brass = paint('metal', 0xd6a648);
  const parchment = paint('silk', 0xf2ead8);
  const flakyGold = paint('glaze', 0xe8a838);
  const amberCrust = paint('glaze', 0xb05e1e);
  const beefFilling = paint('glaze', 0x6b2c1a);
  const purpleOnion = paint('glaze', 0x963b7c);
  const scallionGreen = paint('glaze', 0x4ca83e);
  const celadon = paint('glaze', 0xdde3d5);
  const darkVinegar = paint('glaze', 0x2e1a16);

  // Turned round beechwood paddle board with handle tab & brass eyelet (y = 0..4)
  lathe(g, 30, 27, [[0, 21], [1, 23], [4, 23]], walnutRim);
  lathe(g, 30, 27, [[4, 21.5], [4, 2]], beechWood);
  g.box(50, 1, 22, 63, 4, 32, walnutRim);
  g.box(51, 4, 23, 62, 4, 31, beechWood);
  lathe(g, 59, 27, [[4, 2.5], [6, 2.2]], brass, 'hammered_iron');

  // Folded greaseproof parchment liner on board (y = 5)
  drape(g, 26, 24, (u, v) => [15 + u, 5, 14 + v], parchment);

  // Pie 1 (back-left): Whole puffed spiral-laminated crispy golden meat pie (y = 5..19)
  lathe(
    g,
    23,
    21,
    [
      [5, 9.5],
      [8, 11.2],
      [13, 10.5],
      [17, 7.2],
      [18, 2.0],
    ],
    (x, y, z) => {
      const r = Math.hypot(x - 23, z - 21);
      return Math.round(r + y * 0.6) % 3 === 0 ? amberCrust(x, y, z) : flakyGold(x, y, z);
    }
  );
  // Rope-crimped pastry edge & toasted spiral crown
  for (let a = 0; a < 14; a += 1) {
    const th = (a * Math.PI * 2) / 14;
    g.ellipsoid(23 + Math.cos(th) * 11, 9, 21 + Math.sin(th) * 11, 1.4, 1.2, 1.4, amberCrust);
  }

  // Pie 2 (front-right): Halved pie with one half resting flat and second half propped tilted up (y -> 23) exposing juicy onion-beef filling!
  for (let z = 25; z <= 36; z += 1) {
    for (let x = 25; x <= 44; x += 1) {
      const d = Math.hypot(x - 34.5, z - 25);
      if (d > 10.5) continue;
      const h = Math.max(7, Math.round(15 - d * 0.45));
      for (let y = 5; y <= h; y += 1) {
        const isCutFace = z === 25 && d < 8.8 && y >= 7 && y <= h - 2;
        const col = isCutFace
          ? (x + y) % 4 === 0
            ? scallionGreen
            : (x + y) % 3 === 0
              ? purpleOnion
              : beefFilling
          : y === h && Math.round(d) % 3 === 0
            ? amberCrust
            : flakyGold;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }
  // Tilted-up cut half leaning against Whole Pie 1 (rising to y = 24, exposing upward-facing savory meat & scallion interior!)
  stampTriSheet(g, [26, 6, 24], [42, 6, 24], [33, 23, 16], flakyGold, amberCrust, 1.8);
  stampTriSheet(
    g,
    [28, 8, 25],
    [40, 8, 25],
    [33, 21, 18],
    (x, y, z) => ((x + y) % 4 === 0 ? scallionGreen(x, y, z) : (x + z) % 3 === 0 ? purpleOnion(x, y, z) : beefFilling(x, y, z)),
    flakyGold,
    1.2
  );

  // Ceramic aged-vinegar dipping saucer + pickled green gherkin spears on right side
  stampDippingSaucer(g, 45, 4, 18, 5.8, celadon, darkVinegar);
  sweepVolume(g, [[44, 6, 34, 1.6, 1.4, 1.6], [50, 7, 29, 1.4, 1.3, 1.4]], scallionGreen);
  sweepVolume(g, [[46, 6, 37, 1.5, 1.3, 1.5], [52, 6.5, 32, 1.3, 1.2, 1.3]], scallionGreen);

  return finish(id, g, ctx);
}

// 3. c11_snk_harbor_fish_potatowedge (海港炸鱼薯角)
export function buildHarborFishPotatowedge(id, ctx = {}) {
  const g = grid(66, 36, 52, 0.0058);
  const willowWicker = paint('thatch', 0x9c6d3e);
  const darkWicker = paint('timber', 0x634121);
  const checkWhite = paint('silk', 0xf5efe2);
  const checkRed = paint('silk', 0xc93b2b);
  const batterGold = paint('glaze', 0xf0ad35);
  const batterCrisp = paint('glaze', 0xb8681a);
  const codFlake = paint('endgrain', 0xfcfaf2);
  const potatoSkin = paint('timber', 0x8f5626);
  const potatoGold = paint('glaze', 0xf5c84c);
  const tartarCream = paint('glaze', 0xfaf7eb);
  const herbFlecks = paint('glaze', 0x4aa33e);
  const lemonYellow = paint('glaze', 0xffe03b);

  // Oblique-rimmed woven willow snack basket grounded at y = 0 (back rim higher y=20, front rim lower y=12)
  for (let y = 0; y <= 20; y += 1) {
    const grow = Math.min(1, y / 14);
    const rx = 18 + grow * 8;
    const rz = 14 + grow * 6;
    for (let z = 6; z <= 46; z += 1) {
      const rimCap = Math.round(12 + ((46 - z) / 40) * 8);
      if (y > rimCap) continue;
      for (let x = 6; x <= 60; x += 1) {
        const d = Math.hypot((x - 33) / rx, (z - 26) / rz);
        if (d > 1.0) continue;
        if (y >= 4 && d < 0.86) continue;
        const weave = (x + z + y * 2) % 5 === 0 || y === rimCap ? darkWicker : willowWicker;
        g.set(x, y, z, weave(x, y, z));
      }
    }
  }

  // Red-and-cream checkered greaseproof paper liner + tall triangular corner peaks (y -> 31)
  const checkMat = (x, y, z) => ((Math.floor(x / 3) + Math.floor((z + y) / 3)) % 2 === 0 ? checkWhite(x, y, z) : checkRed(x, y, z));
  g.ellipsoid(33, 6, 26, 21, 2.5, 16, checkMat);
  stampTriSheet(g, [14, 10, 14], [28, 12, 10], [12, 31, 9], checkMat, checkWhite, 0.9);
  stampTriSheet(g, [38, 12, 10], [52, 10, 15], [53, 29, 10], checkMat, checkWhite, 0.9);

  // Three golden beer-battered crispy cod fillets piled at savory oblique angles (y = 8..27)
  sweepVolume(
    g,
    [
      [18, 9, 28, 4.2, 3.0, 3.8],
      [25, 16, 22, 4.6, 3.2, 4.0],
      [33, 24, 16, 3.4, 2.5, 3.2],
    ],
    (x, y, z) => ((x * 3 + y * 5 + z) % 6 === 0 ? batterCrisp(x, y, z) : batterGold(x, y, z))
  );
  sweepVolume(
    g,
    [
      [25, 9, 33, 4.0, 2.8, 3.6],
      [34, 15, 25, 4.4, 3.2, 3.8],
      [43, 22, 18, 3.0, 2.4, 2.8],
    ],
    (x, y, z) => (x > 40 && y > 20 ? codFlake(x, y, z) : (x + z) % 5 === 0 ? batterCrisp(x, y, z) : batterGold(x, y, z))
  );
  sweepVolume(
    g,
    [
      [16, 9, 21, 3.6, 2.6, 3.4],
      [23, 14, 17, 3.8, 2.8, 3.4],
      [29, 19, 14, 2.8, 2.2, 2.6],
    ],
    batterGold
  );

  // Skin-on roasted potato wedges dusted with coarse sea salt & parsley on right half
  const wedges = [
    [[37, 9, 34, 2.6, 2.2, 2.4], [46, 14, 29, 2.2, 2.0, 2.0]],
    [[34, 9, 37, 2.5, 2.2, 2.2], [43, 13, 35, 2.2, 1.8, 2.0]],
    [[41, 10, 27, 2.5, 2.2, 2.2], [50, 16, 23, 2.0, 1.8, 1.8]],
    [[40, 12, 32, 2.4, 2.0, 2.2], [49, 18, 28, 1.8, 1.6, 1.8]],
  ];
  for (const w of wedges) {
    sweepVolume(g, w, (x, y, z) => (y <= 11 ? potatoSkin(x, y, z) : (x + z) % 7 === 0 ? herbFlecks(x, y, z) : potatoGold(x, y, z)));
  }

  // Petite tartar white-sauce ramekin & bright yellow lemon wedge tucked in front
  stampDippingSaucer(g, 24, 7, 36, 5.2, darkWicker, tartarCream);
  g.set(24, 12, 36, herbFlecks(24, 12, 36));
  g.set(25, 12, 35, herbFlecks(25, 12, 35));
  stampTriSheet(g, [31, 8, 37], [38, 8, 38], [35, 16, 38], codFlake, lemonYellow, 0.95);

  return finish(id, g, ctx);
}

// 4. c11_snk_griddle_oyster_omelet (铁板煎鲜蚝烙)
export function buildGriddleOysterOmelet(id, ctx = {}) {
  const g = grid(70, 26, 54, 0.0058);
  const charredTrivet = paint('timber', 0x52341e);
  const trivetRim = paint('timber', 0x331f11);
  const castIron = paint('metal', 0x2a2e38);
  const starchCrisp = paint('glaze', 0xb56824);
  const eggGold = paint('glaze', 0xf2be38);
  const eggFluff = paint('glaze', 0xffe070);
  const oysterPearl = paint('glaze', 0xdedad0);
  const oysterMantle = paint('scale', 0x454954);
  const sweetChili = paint('glaze', 0xd93022);
  const scallion = paint('glaze', 0x46a33c);
  const porcelain = paint('glaze', 0xf2eee4);

  // Fitted wooden heat-trivet tray with side saucer alcove (y = 0..4)
  lathe(g, 30, 27, [[0, 21], [3, 23], [4, 23]], charredTrivet);
  g.box(46, 0, 18, 63, 4, 36, trivetRim);
  g.box(47, 4, 19, 62, 4, 35, charredTrivet);

  // Sizzling twin-eared cast-iron round skillet (y = 4..11)
  lathe(g, 30, 27, [[4, 19], [6, 21.5], [11, 22.5]], castIron, 'hammered_iron');
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [30 - 5, 9, 27 + s * 21],
        [30 - 4, 12, 27 + s * 25],
        [30 + 4, 12, 27 + s * 25],
        [30 + 5, 9, 27 + s * 21],
      ],
      castIron,
      1.1,
      'hammered_iron'
    );
  }

  // Crispy amber sweet-potato starch lace skirt & fluffy golden omelet mound (y = 8..16)
  lathe(g, 30, 27, [[8, 20], [10, 19.5]], starchCrisp);
  for (let a = 0; a < 18; a += 1) {
    const th = (a * Math.PI * 2) / 18;
    g.ellipsoid(30 + Math.cos(th) * 18.5, 11, 27 + Math.sin(th) * 18.5, 2.2, 1.2, 2.2, starchCrisp);
  }
  g.ellipsoid(
    30,
    11.5,
    27,
    17.5,
    4.5,
    17.5,
    (x, y, z) => ((x * 3 + z * 2 + y) % 5 === 0 ? eggFluff(x, y, z) : eggGold(x, y, z))
  );

  // 9 plump pearlescent oysters with dark ruffled mantles embedded across the golden egg
  const oysters = [
    [30, 16, 27],
    [22, 15, 23],
    [38, 15, 23],
    [23, 15, 32],
    [37, 15, 32],
    [30, 15, 18],
    [30, 15, 36],
    [19, 14, 28],
    [41, 14, 28],
  ];
  for (const [ox, oy, oz] of oysters) {
    g.ellipsoid(ox, oy, oz, 3.3, 2.3, 2.6, oysterMantle);
    g.ellipsoid(ox, oy + 0.6, oz, 2.7, 2.1, 2.1, oysterPearl);
  }

  // Glossy sweet-chili red sauce zigzag ribbons & chopped emerald scallion / cilantro
  for (const dz of [-6, 0, 6]) {
    strand(g, [[18, 13, 27 + dz], [26, 16, 28 + dz], [34, 16, 26 + dz], [41, 13, 27 + dz]], sweetChili, 0.9);
  }
  for (let i = 0; i < 24; i += 1) {
    const a = i * 2.399;
    const r = Math.sqrt(i) * 3.0;
    const gx = Math.round(30 + Math.cos(a) * r);
    const gz = Math.round(27 + Math.sin(a) * r);
    const gy = 11.5 + 4.3 * Math.sqrt(Math.max(0, 1 - (r / 17.5) ** 2));
    g.ellipsoid(gx, gy, gz, 1.1, 1.0, 1.1, scallion);
  }

  // Side white porcelain sweet-chili garlic dipping dish (y = 4..12) + spatulate wooden server resting on pan lip (y -> 21)
  stampDippingSaucer(g, 55, 4, 27, 6.0, porcelain, sweetChili);
  sweepVolume(g, [[43, 12, 17, 2.4, 1.0, 2.0], [56, 20, 10, 1.3, 1.0, 1.3]], charredTrivet);

  return finish(id, g, ctx);
}

// 5. c11_snk_cheesy_baked_mashbowl (芝士焗烤薯泥)
export function buildCheesyBakedMashbowl(id, ctx = {}) {
  const g = grid(62, 38, 52, 0.0058);
  const coasterOak = paint('timber', 0x6e472b);
  const darkOak = paint('timber', 0x422918);
  const terracotta = paint('tile', 0xb85532);
  const clayRim = paint('ashlar', 0x82371d);
  const creamyMash = paint('glaze', 0xfff2ba);
  const meltedCheddar = paint('glaze', 0xf2ad2c);
  const tigerBlister = paint('glaze', 0x994516);
  const smokedBacon = paint('glaze', 0xb52b28);
  const parsley = paint('glaze', 0x4ca33e);
  const spoonWood = paint('timber', 0xc29258);

  // Chamfered wooden coaster trivet grounded at y = 0..3
  lathe(g, 31, 26, [[0, 18], [3, 20]], darkOak);
  lathe(g, 31, 26, [[3, 18.5], [3, 2]], coasterOak);

  // Deep twin-eared terracotta gratin bowl (y = 3..20)
  lathe(
    g,
    31,
    26,
    [
      [3, 13.5],
      [7, 16.5],
      [15, 19.5],
      [19, 20.5],
      [20, 19.5],
    ],
    (x, y, z) => (y >= 18 ? clayRim(x, y, z) : terracotta(x, y, z))
  );
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [31 + s * 19, 15, 21],
        [31 + s * 25, 17, 22],
        [31 + s * 25, 17, 30],
        [31 + s * 19, 15, 31],
      ],
      clayRim,
      1.5
    );
  }

  // Billowing gratinated cheddar-crust potato mash dome (y = 16..25) with tiger-spot broiled blisters
  g.ellipsoid(
    31,
    18.5,
    26,
    18.0,
    6.8,
    18.0,
    (x, y, z) => {
      if (y < 21) return creamyMash(x, y, z);
      const patch = Math.sin(x * 0.45) + Math.cos(z * 0.48);
      return patch > 1.05 ? tigerBlister(x, y, z) : patch < -0.9 ? creamyMash(x, y, z) : meltedCheddar(x, y, z);
    }
  );

  // Crispy smoked bacon bits & chopped green parsley across the blistered cheese dome
  for (let i = 0; i < 18; i += 1) {
    const a = i * 2.4;
    const r = Math.sqrt(i) * 3.3;
    const bx = Math.round(31 + Math.cos(a) * r);
    const bz = Math.round(26 + Math.sin(a) * r);
    g.ellipsoid(bx, 24.2 - (r / 18) * 2.2, bz, 1.5, 1.1, 1.2, i % 3 === 0 ? parsley : smokedBacon);
  }

  // Carved wooden spoon lifting a warm stretching cheese-pull scoop (rising diagonally to y = 34!)
  g.ellipsoid(35, 25, 24, 4.2, 2.2, 3.4, spoonWood);
  g.ellipsoid(35, 26.5, 24, 3.4, 2.0, 2.8, meltedCheddar);
  // Stretching golden cheese strands bridging the lifted spoon back to the gratin surface
  strand(g, [[33, 25, 24], [32, 22, 25]], creamyMash, 1.1);
  strand(g, [[36, 25, 25], [36, 21, 26]], meltedCheddar, 1.0);
  sweepVolume(g, [[37, 25, 23, 1.6, 1.3, 1.6], [51, 34, 14, 1.3, 1.1, 1.3]], spoonWood);

  return finish(id, g, ctx);
}

// 6. c11_snk_candied_hawthorn_sticks (竹签糖渍山楂)
export function buildCandiedHawthornSticks(id, ctx = {}) {
  const g = grid(54, 66, 48, 0.0058);
  const darkBaseWood = paint('timber', 0x4f321d);
  const brass = paint('metal', 0xdba844);
  const goldenStraw = paint('thatch', 0xd9b354);
  const redCord = paint('silk', 0xc92424);
  const bambooStick = paint('timber', 0xc8ba7a);
  const hawthornRed = paint('glaze', 0xd91e24);
  const candyAmber = paint('glaze', 0xf7b838);
  const sesameWhite = paint('endgrain', 0xfff8e8);
  const tangerine = paint('glaze', 0xff8424);
  const celadon = paint('glaze', 0x6fa192);

  // Broad weighted wooden & celadon tabletop stand grounded at y = 0..7 (radius 18 -> 37+ cells wide!)
  lathe(g, 27, 24, [[0, 18.5], [2, 19.5], [4, 17.5], [7, 13.0]], darkBaseWood);
  lathe(g, 27, 24, [[6, 11.5], [13, 10.5]], celadon);

  // Tightly bound golden rice-straw target pillar rising to y = 35 with twin red binding cords & brass collar
  lathe(g, 27, 24, [[12, 8.2], [24, 7.6], [34, 6.8], [35, 4.5]], goldenStraw);
  lathe(g, 27, 24, [[13, 8.8], [14, 8.8]], brass, 'hammered_iron');
  lathe(g, 27, 24, [[20, 8.2], [21, 8.2]], redCord);
  lathe(g, 27, 24, [[29, 7.5], [30, 7.5]], redCord);

  // Five candied hawthorn skewers fanning radially out of the straw pillar (y -> 63!)
  const skewers = [
    { bx: 27, by: 28, bz: 24, tx: 27, ty: 63, tz: 24 },
    { bx: 24, by: 26, bz: 23, tx: 11, ty: 58, tz: 18 },
    { bx: 30, by: 26, bz: 23, tx: 43, ty: 58, tz: 18 },
    { bx: 24, by: 25, bz: 26, tx: 14, ty: 55, tz: 34 },
    { bx: 30, by: 25, bz: 26, tx: 40, ty: 55, tz: 34 },
  ];
  for (let s = 0; s < skewers.length; s += 1) {
    const sk = skewers[s];
    strand(g, [[sk.bx, sk.by, sk.bz], [sk.tx, sk.ty, sk.tz]], bambooStick, 0.85);
    // 5 glossy rock-sugar-glazed crimson hawthorns (middle berry is a candied tangerine segment on alternating sticks)
    for (let b = 0; b < 5; b += 1) {
      const t = 0.30 + b * 0.155;
      const cx = sk.bx + (sk.tx - sk.bx) * t;
      const cy = sk.by + (sk.ty - sk.by) * t;
      const cz = sk.bz + (sk.tz - sk.bz) * t;
      const isCitrus = b === 2 && s % 2 === 1;
      g.ellipsoid(
        cx,
        cy,
        cz,
        3.1,
        2.9,
        3.1,
        (x, y, z) => {
          if ((x * 5 + y * 3 + z * 7) % 13 === 0) return sesameWhite(x, y, z);
          if (y < cy - 1.5) return candyAmber(x, y, z);
          return isCitrus ? tangerine(x, y, z) : hawthornRed(x, y, z);
        }
      );
      // Amber sugar-glaze drip flange linking adjacent berries along the bamboo stick
      g.ellipsoid(cx, cy - 2.3, cz, 2.0, 0.9, 2.0, candyAmber);
    }
  }

  return finish(id, g, ctx);
}

// 7. c11_snk_sesame_naan_meatpocket (芝麻烤馕夹肉)
export function buildSesameNaanMeatpocket(id, ctx = {}) {
  const g = grid(68, 32, 52, 0.0058);
  const carvedWalnut = paint('timber', 0x7d5130);
  const darkWalnut = paint('timber', 0x4d2f1a);
  const brass = paint('metal', 0xd6a446);
  const naanGold = paint('glaze', 0xe3a844);
  const naanChar = paint('glaze', 0x8c4d1e);
  const sesame = paint('endgrain', 0xfaf5e6);
  const braisedBeef = paint('glaze', 0x6b2818);
  const beefHighlight = paint('glaze', 0x9c3d24);
  const greenPepper = paint('glaze', 0x4aa63c);
  const redOnion = paint('glaze', 0xb82e4b);
  const yogurtDip = paint('glaze', 0xf7f3e8);

  // Carved walnut trencher grounded at y = 0..4 with brass corner tacks
  stampFootedWoodBoard(g, 4, 63, 5, 46, 4, carvedWalnut, darkWalnut);
  for (const [bx, bz] of [[6, 7], [61, 7], [6, 44], [61, 44]]) {
    g.box(bx, 4, bz, bx + 1, 5, bz + 1, brass, 'hammered_iron');
  }

  // Helper to sculpt a half-moon sesame tandoor flatbread pocket stuffed with shredded braised beef & peppers
  const buildPocket = (cx, cz, tiltZ, heightTop) => {
    for (let u = -13; u <= 13; u += 1) {
      const hArc = Math.sqrt(Math.max(0, 1 - (u / 13.5) ** 2));
      const maxH = Math.round(6 + hArc * (heightTop - 6));
      for (let y = 5; y <= maxH; y += 1) {
        const vProg = (y - 5) / Math.max(1, heightTop - 5);
        const zCenter = cz + vProg * tiltZ;
        const halfThick = 4.6 - vProg * 0.8;
        for (let dz = -5; dz <= 5; dz += 1) {
          if (Math.abs(dz) > halfThick) continue;
          const ix = Math.round(cx + u);
          const iz = Math.round(zCenter + dz);
          const isCrust = Math.abs(dz) >= halfThick - 1.5 || Math.abs(u) >= 11 || y <= 7;
          if (isCrust) {
            const col =
              (ix * 7 + y * 3 + iz * 5) % 11 === 0
                ? sesame
                : (ix + y) % 6 === 0
                  ? naanChar
                  : naanGold;
            g.set(ix, y, iz, col(ix, y, iz));
          } else {
            const fillCol =
              (ix + y + iz) % 7 === 0
                ? greenPepper
                : (ix * 2 + y) % 8 === 0
                  ? redOnion
                  : (ix + iz) % 2 === 0
                    ? braisedBeef
                    : beefHighlight;
            g.set(ix, y, iz, fillCol(ix, y, iz));
          }
        }
      }
    }
    // Overflowing shredded braised beef chunks & pepper dice crowning the pocket mouth
    for (let u = -8; u <= 8; u += 3) {
      const topY = Math.round(6 + Math.sqrt(Math.max(0, 1 - (u / 13.5) ** 2)) * (heightTop - 6));
      const zC = cz + ((topY - 5) / (heightTop - 5)) * tiltZ;
      g.ellipsoid(cx + u, topY + 1, zC, 2.4, 2.0, 2.4, u % 2 === 0 ? braisedBeef : beefHighlight);
      g.ellipsoid(cx + u + 1, topY + 2.2, zC, 1.2, 1.0, 1.2, u % 3 === 0 ? redOnion : greenPepper);
    }
  };

  // Two leaning stuffed sesame naan pockets + spiced yogurt brass dip bowl on right
  buildPocket(23, 18, -5, 25);
  buildPocket(31, 33, -4, 23);

  stampDippingSaucer(g, 53, 4, 23, 6.2, brass, yogurtDip, 'hammered_iron');
  g.set(53, 9, 23, redOnion(53, 9, 23));
  g.set(54, 9, 24, greenPepper(54, 9, 24));

  return finish(id, g, ctx);
}

// 8. c11_snk_braised_tofu_claypot (卤汁豆腐砂锅)
export function buildBraisedTofuClaypot(id, ctx = {}) {
  const g = grid(64, 38, 56, 0.0058);
  const strawTrivet = paint('thatch', 0xc9a856);
  const strawBind = paint('timber', 0x876a2e);
  const darkClay = paint('ashlar', 0x332d2c);
  const clayGlaze = paint('glaze', 0x524542);
  const chiliBroth = paint('glaze', 0xc4381e);
  const amberOil = paint('glaze', 0xe87a24);
  const silkyTofu = paint('endgrain', 0xfaf5e8);
  const braisedTofu = paint('glaze', 0xe6be6a);
  const shiitake = paint('timber', 0x4d2e1e);
  const garlicSprout = paint('glaze', 0x48a83e);
  const porcelain = paint('glaze', 0xf2efe9);

  // Braided straw ring trivet grounded at y = 0..5
  for (let a = 0; a < 36; a += 1) {
    const th = (a * Math.PI * 2) / 36;
    g.ellipsoid(
      30 + Math.cos(th) * 16.5,
      2.4,
      28 + Math.sin(th) * 16.5,
      3.4,
      2.5,
      3.4,
      a % 4 === 0 ? strawBind : strawTrivet
    );
  }
  lathe(g, 30, 28, [[2, 16], [5, 15]], strawTrivet);

  // Bellied dark-glazed earthenware claypot with twin loop handles (y = 4..21)
  lathe(
    g,
    30,
    28,
    [
      [4, 14.5],
      [10, 19.0],
      [17, 19.5],
      [20, 18.0],
      [21, 19.2],
    ],
    (x, y, z) => (y >= 18 ? clayGlaze(x, y, z) : darkClay(x, y, z))
  );
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [30 + s * 18, 15, 24],
        [30 + s * 23, 18, 25],
        [30 + s * 23, 18, 31],
        [30 + s * 18, 15, 32],
      ],
      darkClay,
      1.4
    );
  }

  // Bubbling spicy red-oil broth surface (y = 17..19)
  lathe(
    g,
    30,
    28,
    [
      [17, 17.2],
      [19, 17.0],
    ],
    (x, y, z) => ((x * 3 + z * 5) % 6 < 2 ? amberOil(x, y, z) : chiliBroth(x, y, z))
  );

  // 9 neatly cubed tender tofu blocks + scored shiitake mushroom & halved braised egg floating in broth
  for (let gx = -1; gx <= 1; gx += 1) {
    for (let gz = -1; gz <= 1; gz += 1) {
      if (gx === 1 && gz === -1) continue;
      const tx = 28 + gx * 7 + (gz % 2);
      const tz = 28 + gz * 6;
      g.box(tx - 2, 18, tz - 2, tx + 2, 23, tz + 2, (x, y, z) => (y === 23 ? silkyTofu(x, y, z) : braisedTofu(x, y, z)));
      g.set(tx, 24, tz, garlicSprout(tx, 24, tz));
    }
  }
  // Cross-scored dark shiitake mushroom cap & halved golden-yolk egg
  g.ellipsoid(36, 22, 22, 4.0, 2.4, 4.0, shiitake);
  strand(g, [[34, 24, 22], [38, 24, 22]], silkyTofu, 0.6);
  strand(g, [[36, 24, 20], [36, 24, 24]], silkyTofu, 0.6);
  g.ellipsoid(22, 21.5, 33, 3.6, 2.2, 3.0, silkyTofu);
  g.ellipsoid(22, 22.8, 33, 2.0, 1.4, 1.8, amberOil);

  // Chopped green garlic sprouts & porcelain soup spoon resting across front rim (y -> 28)
  for (const [sx, sz] of [[25, 25], [31, 32], [35, 29], [29, 21]]) {
    strand(g, [[sx, 20, sz], [sx + 3, 22, sz + 2]], garlicSprout, 0.8);
  }
  g.ellipsoid(33, 21, 36, 3.2, 1.5, 2.5, porcelain);
  sweepVolume(g, [[35, 21, 37, 1.3, 1.1, 1.3], [46, 28, 45, 1.1, 1.0, 1.1]], porcelain);

  // Tilted claypot lid leaning solidly against back rim & pot wall (y -> 34)
  stampTriSheet(g, [18, 20, 12], [42, 20, 12], [30, 33, 7], clayGlaze, darkClay, 1.6);
  g.ellipsoid(30, 28, 8, 2.4, 2.4, 2.4, darkClay);

  return finish(id, g, ctx);
}

// 9. c11_snk_garlic_butter_prawns (蒜香黄油烤虾)
export function buildGarlicButterPrawns(id, ctx = {}) {
  const g = grid(70, 28, 54, 0.0058);
  const oakPlatter = paint('timber', 0x6b4326);
  const darkRim = paint('timber', 0x3d2514);
  const blackIron = paint('metal', 0x282d36);
  const herbButter = paint('glaze', 0xf2c94c);
  const mincedGarlic = paint('glaze', 0xfff3bf);
  const prawnShell = paint('glaze', 0xeb5a28);
  const prawnTail = paint('glaze', 0xc92e1e);
  const prawnMeat = paint('endgrain', 0xfcf5eb);
  const parsley = paint('glaze', 0x4eb542);
  const crouton = paint('glaze', 0xd48e32);
  const limeGreen = paint('glaze', 0x6ac438);

  // Oval oak underliner board grounded at y = 0..4
  for (let y = 0; y <= 4; y += 1) {
    g.ellipsoid(35, y, 27, y === 0 ? 25 : 27, 1.0, y === 0 ? 18 : 20, y >= 3 ? oakPlatter : darkRim);
  }

  // Sizzling twin-handled cast-iron skillet (y = 4..11) filled with bubbling golden garlic-parsley butter
  lathe(g, 35, 27, [[4, 20], [6, 22], [11, 23]], blackIron, 'hammered_iron');
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [35 + s * 22, 9, 23],
        [35 + s * 28, 11, 24],
        [35 + s * 28, 11, 30],
        [35 + s * 22, 9, 31],
      ],
      blackIron,
      1.2,
      'hammered_iron'
    );
  }
  lathe(
    g,
    35,
    27,
    [
      [8, 20.5],
      [10, 20.5],
    ],
    (x, y, z) => ((x * 5 + z * 3) % 7 === 0 ? parsley(x, y, z) : herbButter(x, y, z))
  );

  // 6 large butterfly-split coral-red king prawns arranged in radial pinwheel with raised tail fans (y -> 23)
  for (let k = 0; k < 6; k += 1) {
    const a = (k * Math.PI) / 3 + 0.25;
    const p = (u, y, v) => [35 + Math.cos(a) * u - Math.sin(a) * v, y, 27 + Math.sin(a) * u + Math.cos(a) * v];
    // Curved segmented prawn body + snow-white split back heaped with golden minced garlic
    sweepVolume(
      g,
      [
        [...p(6, 12, -2), 2.8, 2.2, 2.8],
        [...p(12, 13, 2), 2.6, 2.2, 2.6],
        [...p(16, 15, -1), 2.0, 1.9, 2.0],
        [...p(18, 20, -4), 1.4, 1.4, 1.4],
      ],
      (x, y, z) => (y >= 14 && y <= 16 ? mincedGarlic(x, y, z) : (x + z) % 3 === 0 ? prawnMeat(x, y, z) : prawnShell(x, y, z))
    );
    // Raised crimson tail fan & dark prawn eye
    stampTriSheet(g, p(18, 19, -4), p(20, 23, -2), p(20, 22, -6), prawnTail, prawnShell, 0.75);
    const eye = p(5, 14, -3);
    g.set(Math.round(eye[0]), Math.round(eye[1]), Math.round(eye[2]), 0x1e1820);
  }

  // Central toasted garlic-butter bread cubes & fresh green lime wedge rising in center (y = 11..21)
  g.box(31, 11, 24, 35, 15, 28, crouton);
  g.box(35, 11, 27, 39, 16, 31, crouton);
  stampTriSheet(g, [32, 11, 29], [38, 11, 24], [35, 21, 26], mincedGarlic, limeGreen, 1.0);

  return finish(id, g, ctx);
}

// 10. c11_snk_steaming_bamboo_porkbuns (街头热腾肉包)
export function buildSteamingBambooPorkbuns(id, ctx = {}) {
  const g = grid(68, 38, 56, 0.0058);
  const bambooGold = paint('timber', 0xd6b468);
  const rattanDark = paint('timber', 0x87622b);
  const steamerDeck = paint('thatch', 0xb89348);
  const lotusLiner = paint('glaze', 0x3b7d38);
  const bunDough = paint('glaze', 0xfaf7f0);
  const bunPleat = paint('silk', 0xe3dccb);
  const porkFilling = paint('glaze', 0x7d3620);
  const celadon = paint('glaze', 0x74a697);
  const chiliVinegar = paint('glaze', 0xc92c22);

  // Round woven bamboo steamer basket grounded at y = 0..17 + connected frontbamboo saucer lug
  lathe(
    g,
    30,
    27,
    [
      [0, 20.5],
      [17, 20.5],
    ],
    (x, y, z) => (y === 3 || y === 10 || y === 16 ? rattanDark(x, y, z) : bambooGold(x, y, z))
  );
  // Carve interior steamer cavity above deck y = 11
  for (let y = 12; y <= 17; y += 1) {
    for (let z = 8; z <= 46; z += 1) {
      for (let x = 11; x <= 49; x += 1) {
        if (Math.hypot(x - 30, z - 27) < 18.2) g.clear(x, y, z);
      }
    }
  }
  lathe(g, 30, 27, [[10, 18.5], [11, 18.5]], steamerDeck);
  g.ellipsoid(30, 12, 27, 17.5, 1.0, 17.5, lotusLiner);

  // Five plump 18-pleat snow-white steamed pork buns inside the steamer (y = 12..23)
  const buns = [
    [30, 27],
    [22, 20],
    [38, 20],
    [22, 34],
    [38, 34],
  ];
  for (let i = 0; i < buns.length; i += 1) {
    const [bx, bz] = buns[i];
    g.ellipsoid(
      bx,
      16.5,
      bz,
      6.4,
      5.2,
      6.4,
      (x, y, z) => {
        const ang = Math.atan2(z - bz, x - bx) + (y - 14) * 0.14;
        const pleat = Math.sin(ang * 16);
        return y > 16 && pleat > 0.55 ? bunPleat(x, y, z) : bunDough(x, y, z);
      }
    );
    // Twisted top crown dimple (front-right bun slightly parted showing savory pork & scallion juice!)
    g.ellipsoid(bx, 21.5, bz, 1.8, 1.2, 1.8, i === 4 ? porkFilling : bunPleat);
    if (i === 4) g.set(bx + 1, 22, bz, lotusLiner(bx + 1, 22, bz));
  }

  // Woven domed bamboo steamer lid propped open at an angle on the back-right rim (y -> 35!)
  for (let u = -15; u <= 15; u += 1) {
    for (let v = -15; v <= 15; v += 1) {
      const r = Math.hypot(u, v);
      if (r > 15.5) continue;
      const dome = Math.sqrt(Math.max(0, 1 - (r / 16) ** 2)) * 3.5;
      const wx = Math.round(44 + u * 0.65 - v * 0.25);
      const wy = Math.round(23 + v * 0.68 + dome);
      const wz = Math.round(16 + v * 0.58 + u * 0.2);
      const col = r > 13.5 ? rattanDark : Math.round(u + v) % 4 === 0 ? steamerDeck : bambooGold;
      g.ellipsoid(wx, wy, wz, 1.1, 1.1, 1.1, col);
    }
  }

  // Connected front-right bamboo coaster lug + celadon chili-vinegar dipping saucer (y = 0..9)
  g.box(46, 0, 32, 61, 3, 47, rattanDark);
  g.box(47, 3, 33, 60, 3, 46, bambooGold);
  stampDippingSaucer(g, 54, 3, 40, 5.8, celadon, chiliVinegar);

  return finish(id, g, ctx);
}

// ============================================================================
// Group B — 8 Expedition March Portable Rations
// ============================================================================

// 11. c11_snk_waxsealed_smoked_jerky (蜡封熏牛肉干)
export function buildWaxsealedSmokedJerky(id, ctx = {}) {
  const g = grid(66, 30, 50, 0.0058);
  const frontierOak = paint('timber', 0x734b2c);
  const darkOak = paint('timber', 0x472d18);
  const waxCloth = paint('silk', 0xdfd2b4);
  const smokedJerky = paint('timber', 0x6e2319);
  const jerkyChar = paint('ashlar', 0x3b130e);
  const jerkyHighlight = paint('glaze', 0x993526);
  const hempTwine = paint('thatch', 0xc7a25c);
  const redBeeswax = paint('glaze', 0xc41e28);
  const goldWax = paint('glaze', 0xebad34);
  const stoneware = paint('ashlar', 0x8a7968);
  const rosemary = paint('glaze', 0x488239);

  // Frontier oak ration board grounded at y = 0..4 + folded wax-linen wrapping cloth
  stampFootedWoodBoard(g, 4, 61, 5, 44, 4, frontierOak, darkOak);
  drape(g, 36, 26, (u, v) => [9 + u, 5, 11 + v], waxCloth);

  // Cross-tied bundle of 7 thick fibrous smoked beef/venison jerky strips stacked into a rugged pyramid (y = 6..21)
  const strips = [
    [13, 8, 17, 43, 8, 19],
    [12, 8, 23, 44, 8, 24],
    [13, 8, 29, 43, 8, 30],
    [14, 12, 19, 42, 12, 21],
    [14, 12, 26, 42, 12, 27],
    [15, 16, 21, 41, 16, 25],
    [17, 19, 24, 39, 19, 23],
  ];
  for (let i = 0; i < strips.length; i += 1) {
    const [x0, y0, z0, x1, y1, z1] = strips[i];
    sweepVolume(
      g,
      [
        [x0, y0, z0, 2.4, 2.0, 2.4],
        [(x0 + x1) * 0.5, y0 + 0.6, (z0 + z1) * 0.5 + (i % 2 ? 1 : -1), 2.6, 2.1, 2.5],
        [x1, y1, z1, 2.2, 1.9, 2.2],
      ],
      (x, y, z) => ((x + y) % 5 === 0 ? jerkyChar(x, y, z) : i % 2 === 0 ? smokedJerky(x, y, z) : jerkyHighlight(x, y, z))
    );
  }

  // Crisscross hemp twine lashings around the jerky bundle + embossed wax guild seal medallion on top
  for (const tx of [24, 32]) {
    strand(
      g,
      [
        [tx, 6, 15],
        [tx, 14, 15],
        [tx, 21, 23],
        [tx, 14, 32],
        [tx, 6, 32],
      ],
      hempTwine,
      1.0
    );
  }
  strand(g, [[17, 20, 23], [39, 20, 23]], hempTwine, 1.0);
  g.ellipsoid(28, 21.5, 23, 4.2, 1.6, 4.0, goldWax);
  g.ellipsoid(28, 22.4, 23, 2.8, 1.2, 2.8, redBeeswax);

  // Wax-sealed stoneware spice crock on right (x = 52, z = 22, y = 4..24) + rosemary sprig & peppercorns
  lathe(g, 52, 22, [[4, 5.2], [11, 6.8], [18, 5.5], [20, 6.0]], stoneware);
  lathe(g, 52, 22, [[19, 6.2], [23, 4.8], [24, 3.0]], redBeeswax);
  strand(g, [[46, 6, 31], [52, 8, 35], [57, 9, 38]], rosemary, 1.0);
  for (const [px, pz] of [[46, 35], [48, 37], [44, 36]]) {
    g.ellipsoid(px, 5.5, pz, 1.1, 1.0, 1.1, jerkyChar);
  }

  return finish(id, g, ctx);
}

// 12. c11_snk_honey_oat_trailcake (蜂蜜燕麦烤饼)
export function buildHoneyOatTrailcake(id, ctx = {}) {
  const g = grid(66, 34, 52, 0.0058);
  const tinBox = paint('metal', 0x626b78);
  const brass = paint('metal', 0xd6a442);
  const waxPaper = paint('silk', 0xf4ecd8);
  const oatGold = paint('thatch', 0xdba038);
  const honeyGlaze = paint('glaze', 0xf7c945);
  const oatToast = paint('timber', 0x995e1e);
  const almondCream = paint('endgrain', 0xfaefd4);
  const pumpkinSeed = paint('glaze', 0x52993e);
  const berryDot = paint('glaze', 0xb8322c);

  // Rolled-rim rectangular tinned-iron march ration box grounded at y = 0..12
  g.box(8, 0, 14, 56, 2, 43, tinBox, 'hammered_iron');
  for (const z of [14, 43]) g.box(8, 2, z, 56, 12, z + (z === 14 ? 1 : -1), tinBox, 'hammered_iron');
  for (const x of [8, 56]) g.box(x, 2, 14, x + (x === 8 ? 1 : -1), 12, 43, tinBox, 'hammered_iron');
  g.box(29, 5, 43, 35, 10, 45, brass, 'hammered_iron');

  // Hinged embossed tin lid flipped open along rear rim z = 14 (rising cleanly to y = 31!)
  for (let v = 0; v <= 20; v += 1) {
    const ly = Math.round(12 + v * 0.92);
    const lz = Math.round(14 - v * 0.35);
    g.box(9, ly, lz, 55, ly + 1, lz + 1, v === 0 || v === 20 ? brass : tinBox, 'hammered_iron');
  }
  relief(g, 18, 17, 10, 28, 9, brass);

  // Crinkled wax-parchment liner draping out over front-left & right corners
  g.box(10, 2, 16, 54, 4, 41, waxPaper);
  stampTriSheet(g, [10, 10, 16], [10, 10, 38], [3, 17, 27], waxPaper, almondCream, 0.85);

  // Five thick pressed honey-oat-nut energy bricks stacked & angled inside the tin box (y = 4..23)
  const cakeMat = (x, y, z) => {
    const h = (x * 7 + y * 5 + z * 3) % 17;
    if (h === 0) return almondCream(x, y, z);
    if (h === 3) return pumpkinSeed(x, y, z);
    if (h === 7) return berryDot(x, y, z);
    if (y >= 17 && (x + z) % 4 === 0) return honeyGlaze(x, y, z);
    return (x + y) % 5 === 0 ? oatToast(x, y, z) : oatGold(x, y, z);
  };
  g.box(13, 4, 19, 29, 11, 35, cakeMat);
  g.box(32, 4, 19, 49, 11, 35, cakeMat);
  g.box(15, 11, 20, 31, 18, 36, cakeMat);
  // Two angled top bars leaning up to y = 23 with glossy honey drizzle
  for (let s = 0; s <= 14; s += 1) {
    const bx = 33 + s;
    const by = Math.round(11 + s * 0.75);
    g.box(bx, by, 21, bx + 2, by + 4, 37, cakeMat);
  }
  strand(g, [[18, 19, 24], [24, 19, 29], [28, 19, 25]], honeyGlaze, 1.0);

  return finish(id, g, ctx);
}

// 13. c11_snk_oilherb_fish_preserve (油浸香草鱼罐)
export function buildOilherbFishPreserve(id, ctx = {}) {
  const g = grid(64, 46, 50, 0.0058);
  const teakBoard = paint('timber', 0x7d5332);
  const darkTeak = paint('timber', 0x4d311b);
  const ceramicJar = paint('glaze', 0xf0ede4);
  const glassTint = paint('glaze', 0xc9e3dc);
  const wireBail = paint('metal', 0x4b5361);
  const oliveOil = paint('glaze', 0xe8ad28);
  const smokedFish = paint('scale', 0xdba04c);
  const fishSkin = paint('scale', 0x7a5c3e);
  const rosemary = paint('glaze', 0x3b8c38);
  const chiliPod = paint('glaze', 0xc92c24);
  const sourdough = paint('thatch', 0xd69f54);
  const toastCrust = paint('timber', 0x8f5624);

  // Grooved shipboard teak serving base grounded at y = 0..4
  stampFootedWoodBoard(g, 5, 59, 6, 44, 4, teakBoard, darkTeak);

  // Wide-mouth thick preserve jar on back-left (cx = 25, cz = 22, y = 4..31)
  lathe(
    g,
    25,
    22,
    [
      [4, 11.5],
      [9, 14.2],
      [23, 14.2],
      [27, 12.2],
      [30, 12.8],
    ],
    (x, y, z) => (y >= 11 && y <= 24 ? glassTint(x, y, z) : ceramicJar(x, y, z))
  );
  // Spring-wire bail clasp collar & tilted hinged ceramic lid at rear (y -> 43!)
  lathe(g, 25, 22, [[27, 13.3], [28, 13.3]], wireBail, 'hammered_iron');
  strand(g, [[12, 27, 22], [10, 21, 29], [16, 21, 34]], wireBail, 0.9, 'hammered_iron');
  for (let v = 0; v <= 13; v += 1) {
    const ly = Math.round(30 + v * 0.95);
    const lz = Math.round(11 - v * 0.3);
    g.ellipsoid(25, ly, lz, 9.5 - Math.abs(v - 6.5) * 0.5, 1.4, 2.2, v === 1 ? oliveOil : ceramicJar);
  }

  // Golden olive-oil bath inside open mouth + upright smoked fish fillets, rosemary & red chili pod jutting to y = 35
  lathe(g, 25, 22, [[26, 11.0], [29, 11.0]], oliveOil);
  const fillets = [
    [21, 20],
    [26, 19],
    [29, 24],
    [22, 25],
  ];
  for (let i = 0; i < fillets.length; i += 1) {
    const [fx, fz] = fillets[i];
    sweepVolume(
      g,
      [
        [fx, 26, fz, 2.5, 2.2, 2.0],
        [fx + (i % 2 ? 1 : -1), 34 + (i % 2), fz, 2.0, 1.8, 1.6],
      ],
      (x, y, z) => (z > fz ? fishSkin(x, y, z) : smokedFish(x, y, z))
    );
  }
  strand(g, [[25, 28, 22], [30, 36, 26]], rosemary, 0.95);
  sweepVolume(g, [[19, 28, 23, 1.4, 1.4, 1.4], [16, 33, 26, 0.9, 0.9, 0.9]], chiliPod);

  // Three shingled crisp grilled sourdough toast slices on right-front tray (x = 39..55, z = 16..39, y = 4..15)
  for (let t = 0; t < 3; t += 1) {
    const tx = 40 + t * 4;
    const tz = 18 + t * 5;
    stampTriSheet(g, [tx, 5, tz], [tx + 12, 5, tz + 3], [tx + 5, 14, tz + 10], sourdough, toastCrust, 1.3);
  }

  return finish(id, g, ctx);
}

// 14. c11_snk_saltcured_duckleg_pack (盐焗风干鸭腿)
export function buildSaltcuredDucklegPack(id, ctx = {}) {
  const g = grid(68, 32, 52, 0.0058);
  const cattailStraw = paint('thatch', 0xb88b4a);
  const strawRim = paint('timber', 0x785326);
  const bayLeaf = paint('glaze', 0x3f7d36);
  const amberDuck = paint('glaze', 0xc45e22);
  const duckGlaze = paint('glaze', 0xeb8e34);
  const curedDark = paint('glaze', 0x752c14);
  const legBone = paint('endgrain', 0xf5eedc);
  const saltLinen = paint('silk', 0xf2ece0);
  const pepperRed = paint('glaze', 0xc72c26);

  // Breathable woven cattail-straw oval travel basket grounded at y = 0..13 with twin braided carry loops (y -> 20)
  for (let y = 0; y <= 13; y += 1) {
    const rx = 24 + y * 0.45;
    const rz = 16 + y * 0.35;
    for (let z = 6; z <= 46; z += 1) {
      for (let x = 6; x <= 62; x += 1) {
        const d = Math.hypot((x - 34) / rx, (z - 26) / rz);
        if (d > 1.0 || (y >= 4 && d < 0.87)) continue;
        const c = (x + z + y) % 4 === 0 || y === 13 ? strawRim : cattailStraw;
        g.set(x, y, z, c(x, y, z));
      }
    }
  }
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [34 + s * 27, 12, 22],
        [34 + s * 30, 19, 24],
        [34 + s * 30, 19, 28],
        [34 + s * 27, 12, 30],
      ],
      strawRim,
      1.3
    );
  }
  g.ellipsoid(34, 5.5, 26, 22, 2.0, 14, bayLeaf);

  // Two glossy wind-cured confit duck legs with hemp-wrapped exposed knuckle bones jutting upward (y -> 28)
  const sculptDuckLeg = (xThigh, zThigh, xBone, yBone, zBone) => {
    g.ellipsoid(
      xThigh,
      12,
      zThigh,
      8.5,
      5.2,
      5.8,
      (x, y, z) => (y > 14 ? duckGlaze(x, y, z) : (x + z) % 6 === 0 ? curedDark(x, y, z) : amberDuck(x, y, z))
    );
    sweepVolume(
      g,
      [
        [xThigh + 4, 13, zThigh, 5.0, 4.2, 4.2],
        [(xThigh + xBone) * 0.5 + 3, 19, (zThigh + zBone) * 0.5, 3.0, 2.8, 2.8],
      ],
      amberDuck
    );
    sweepVolume(
      g,
      [
        [(xThigh + xBone) * 0.5 + 3, 19, (zThigh + zBone) * 0.5, 2.0, 2.0, 2.0],
        [xBone, yBone, zBone, 1.8, 1.8, 1.8],
      ],
      legBone
    );
    g.ellipsoid(xBone, yBone, zBone, 2.3, 2.0, 2.3, legBone);
    // Hemp twine wrapping & tucked bay leaf at ankle
    g.ellipsoid((xThigh + xBone) * 0.5 + 4, 21, (zThigh + zBone) * 0.5, 2.4, 1.5, 2.4, cattailStraw);
  };

  sculptDuckLeg(24, 22, 43, 27, 18);
  sculptDuckLeg(27, 31, 46, 25, 30);

  // Tied coarse sea-salt linen pouch & Sichuan red peppercorn cluster tucked on left side (x = 16, z = 28)
  g.ellipsoid(15, 10, 28, 4.8, 4.2, 4.5, saltLinen);
  lathe(g, 15, 28, [[13, 2.2], [15, 3.2]], cattailStraw);
  for (const [px, pz] of [[20, 27], [22, 26], [33, 18], [35, 27]]) {
    g.ellipsoid(px, 16, pz, 1.1, 1.0, 1.1, pepperRed);
  }

  return finish(id, g, ctx);
}

// 15. c11_snk_lotusleaf_sticky_rolls (荷叶糯米鸡卷)
export function buildLotusleafStickyRolls(id, ctx = {}) {
  const g = grid(66, 30, 52, 0.0058);
  const greenBamboo = paint('timber', 0x8ea858);
  const goldBamboo = paint('timber', 0xc9a856);
  const rattanTie = paint('timber', 0x5e4220);
  const lotusOlive = paint('thatch', 0x4d7538);
  const lotusBrown = paint('timber', 0x6e5c32);
  const strawTwine = paint('thatch', 0xe0c070);
  const stickyRice = paint('glaze', 0xe8cfa0);
  const soyRice = paint('glaze', 0xb87838);
  const saltedYolk = paint('glaze', 0xff7b1c);
  const lapCheong = paint('glaze', 0xc42e28);

  // Lashed 7-culm bamboo raft tray grounded at y = 0..5
  for (let i = 0; i < 7; i += 1) {
    const cz = 11 + i * 5;
    sweepVolume(g, [[6, 2.5, cz, 2.5, 2.5, 2.6], [60, 2.5, cz, 2.5, 2.5, 2.6]], i % 2 === 0 ? greenBamboo : goldBamboo);
  }
  for (const lx of [11, 55]) {
    g.box(lx, 0, 8, lx + 2, 5, 44, rattanTie);
  }

  // Two intact square-pillow lotus-leaf parcels tied in cross-knots with straw twine (y = 5..23)
  const leafShade = (x, y, z) => ((x + z * 2 + y) % 7 < 2 ? lotusBrown(x, y, z) : lotusOlive(x, y, z));
  const buildParcel = (x0, x1, z0, z1, yTop) => {
    g.box(x0, 5, z0, x1, yTop, z1, leafShade);
    g.ellipsoid((x0 + x1) * 0.5, yTop, (z0 + z1) * 0.5, (x1 - x0) * 0.48, 2.4, (z1 - z0) * 0.48, leafShade);
    const mx = Math.round((x0 + x1) * 0.5);
    const mz = Math.round((z0 + z1) * 0.5);
    g.box(mx - 1, 5, z0 - 1, mx + 1, yTop + 2, z1 + 1, strawTwine);
    g.box(x0 - 1, 5, mz - 1, x1 + 1, yTop + 2, mz + 1, strawTwine);
    strand(g, [[mx, yTop + 2, mz], [mx - 3, yTop + 5, mz - 2]], strawTwine, 0.8);
    strand(g, [[mx, yTop + 2, mz], [mx + 3, yTop + 5, mz + 2]], strawTwine, 0.8);
  };

  buildParcel(12, 30, 12, 26, 20);
  buildParcel(34, 52, 12, 26, 18);

  // Third unfolded lotus-leaf parcel in front (z = 28..42) exposing glossy sticky rice, orange salted yolk & sausage!
  drape(g, 30, 14, (u, v) => [17 + u, 5 + (u < 4 || u > 26 ? 2 : 0), 28 + v], leafShade);
  sweepVolume(
    g,
    [
      [23, 10, 35, 4.5, 4.2, 4.8],
      [41, 10, 35, 4.5, 4.2, 4.8],
    ],
    (x, y, z) => ((x * 3 + y + z) % 4 === 0 ? soyRice(x, y, z) : stickyRice(x, y, z))
  );
  g.ellipsoid(31, 13.5, 35, 3.0, 2.2, 2.8, saltedYolk);
  g.ellipsoid(26, 13.0, 34, 2.0, 1.6, 2.0, lapCheong);
  g.ellipsoid(37, 13.0, 36, 2.2, 1.6, 2.0, rattanTie);

  return finish(id, g, ctx);
}

// 16. c11_snk_nut_cranberry_pemmican (坚果蔓越莓块)
export function buildNutCranberryPemmican(id, ctx = {}) {
  const g = grid(62, 32, 50, 0.0058);
  const birchWhite = paint('plaster', 0xebe3d3);
  const birchLenticel = paint('timber', 0x5c4636);
  const birchInner = paint('timber', 0xc99e67);
  const rootStitch = paint('thatch', 0x7d5832);
  const pemmicanDark = paint('glaze', 0x66361a);
  const mapleAmber = paint('glaze', 0xb86e2e);
  const cranberryRuby = paint('glaze', 0xc91e38);
  const pineNut = paint('endgrain', 0xf7ebd2);
  const pistachio = paint('glaze', 0x62a844);
  const boneKnife = paint('endgrain', 0xf2ead8);

  // Stitched white-birchbark ranger ration container grounded at y = 0..13
  const barkExt = (x, y, z) => (y % 4 === 1 && (x + z) % 7 < 3 ? birchLenticel(x, y, z) : birchWhite(x, y, z));
  g.box(9, 0, 10, 52, 3, 40, birchInner);
  for (const z of [10, 40]) g.box(9, 2, z, 52, 13, z + (z === 10 ? 1 : -1), barkExt);
  for (const x of [9, 52]) g.box(x, 2, 10, x + (x === 9 ? 1 : -1), 13, 40, barkExt);
  // Spruce-root whip-stitching along rim & corner overlaps
  for (let x = 11; x <= 50; x += 5) {
    g.box(x, 12, 9, x + 1, 14, 12, rootStitch);
    g.box(x, 12, 39, x + 1, 14, 42, rootStitch);
  }

  // Jeweled mosaic pemmican shader (dark tallow-venison base studded with ruby cranberries, pine nuts & walnuts)
  const pemmicanMosaic = (x, y, z) => {
    const h = (x * 11 + y * 7 + z * 5) % 19;
    if (h === 0 || h === 1) return cranberryRuby(x, y, z);
    if (h === 4 || h === 5) return pineNut(x, y, z);
    if (h === 9) return pistachio(x, y, z);
    return (x + y + z) % 4 === 0 ? mapleAmber(x, y, z) : pemmicanDark(x, y, z);
  };

  // Four thick high-calorie pemmican blocks stacked & tilted to y = 26 inside the birchbark box
  g.box(13, 3, 14, 29, 14, 28, pemmicanMosaic);
  g.box(31, 3, 15, 47, 13, 29, pemmicanMosaic);
  g.box(16, 3, 29, 34, 12, 38, pemmicanMosaic);
  // Angled upper pemmican slab leaning across the bottom blocks (y -> 26!)
  for (let s = 0; s <= 15; s += 1) {
    const bx = 20 + s;
    const by = Math.round(13 + s * 0.72);
    g.box(bx, by, 17, bx + 3, by + 4, 31, pemmicanMosaic);
  }

  // Carved bone ration knife resting diagonally across the front-right birchbark rim (y -> 20)
  sweepVolume(g, [[34, 12, 33, 2.2, 0.9, 1.6], [47, 15, 38, 1.8, 0.9, 1.4]], boneKnife);
  sweepVolume(g, [[47, 15, 38, 1.8, 1.5, 1.8], [57, 19, 43, 1.6, 1.4, 1.6]], rootStitch);

  return finish(id, g, ctx);
}

// 17. c11_snk_dwarven_rye_hardtack (矮人黑麦硬饼)
export function buildDwarvenRyeHardtack(id, ctx = {}) {
  const g = grid(66, 32, 52, 0.0058);
  const mineOak = paint('timber', 0x694528);
  const ironStrap = paint('metal', 0x3b424f);
  const copperRivet = paint('metal', 0xd4963b);
  const darkRye = paint('thatch', 0x633c20);
  const ryeCrust = paint('timber', 0x3d2212);
  const ryeCrumb = paint('endgrain', 0x8f5c36);
  const waxRind = paint('glaze', 0xd63228);
  const agedCheese = paint('glaze', 0xf7d454);
  const pewter = paint('metal', 0x8f99a8);
  const maltPaste = paint('glaze', 0x452614);

  // Copper-riveted iron-bound dwarven mine ration plank grounded at y = 0..4
  stampFootedWoodBoard(g, 4, 61, 5, 46, 4, mineOak, ryeCrust);
  for (const x of [4, 59]) {
    g.box(x, 1, 5, x + 2, 5, 46, ironStrap, 'hammered_iron');
    for (const z of [9, 25, 41]) g.set(x + 1, 5, z, copperRivet(x, 5, z), 'hammered_iron');
  }

  // Stack of 3 flat square stamped dwarven rye hardtack biscuits (x = 9..31, z = 11..33, y = 4..18)
  const hardtackShade = (x, y, z, topY) => {
    if (y === topY) {
      const lx = x - 20;
      const lz = z - 22;
      if (lx === 0 || lz === 0 || (Math.abs(lx) % 4 === 0 && Math.abs(lz) % 4 === 0)) return ryeCrust(x, y, z);
    }
    return (x + z + y) % 5 === 0 ? ryeCrumb(x, y, z) : darkRye(x, y, z);
  };
  for (let k = 0; k < 3; k += 1) {
    const y0 = 5 + k * 4;
    const sh = k % 2;
    g.box(10 + sh, y0, 12 + sh, 30 + sh, y0 + 3, 32 + sh, (x, y, z) => hardtackShade(x, y, z, y0 + 3));
  }

  // Fourth hardtack biscuit propped leaning upright against the stack (rising to y = 27!) showing cross-anvil stamp
  for (let h = 0; h <= 20; h += 1) {
    const bx = Math.round(35 - h * 0.35);
    const by = 5 + h;
    g.box(bx, by, 13, bx + 3, by + 1, 32, (x, y, z) =>
      z === 22 || h === 10 || (h % 5 === 0 && (z - 13) % 5 === 0) ? ryeCrust(x, y, z) : darkRye(x, y, z)
    );
  }

  // Wax-rinded yellow mountain cheese wedge on front-right (y = 5..17) + lidded pewter malt-paste pot (y = 5..21)
  stampTriSheet(g, [39, 5, 29], [56, 5, 31], [45, 5, 42], agedCheese, waxRind, 1.2);
  for (let y = 6; y <= 15; y += 1) {
    stampTriSheet(g, [39, y, 29], [56, y, 31], [45, y, 42], agedCheese, y <= 7 ? waxRind : agedCheese, 0.9);
  }
  g.box(39, 5, 29, 56, 15, 31, waxRind);

  lathe(g, 49, 17, [[5, 5.5], [15, 6.2], [17, 5.5]], pewter, 'hammered_iron');
  g.ellipsoid(49, 16.5, 17, 4.5, 1.2, 4.5, maltPaste);
  // Propped pewter lid knob touching side of pot
  g.ellipsoid(55, 12, 17, 1.8, 5.0, 4.8, pewter, 'hammered_iron');

  return finish(id, g, ctx);
}

// 18. c11_snk_hunter_spiced_sausage (猎人辣味肉肠)
export function buildHunterSpicedSausage(id, ctx = {}) {
  const g = grid(68, 48, 50, 0.0058);
  const butcherOak = paint('timber', 0x8c5e36);
  const darkOak = paint('timber', 0x54361d);
  const sausageRed = paint('glaze', 0x8f2820);
  const sausageMarbling = paint('endgrain', 0xf5ead8);
  const chiliSpeck = paint('glaze', 0xd63624);
  const hempCord = paint('thatch', 0xd4b26a);
  const garlicWhite = paint('silk', 0xf5f0e4);
  const mustardGold = paint('glaze', 0xf0be32);
  const stoneware = paint('ashlar', 0x5c524a);
  const rosemary = paint('glaze', 0x458c3b);
  const knifeSteel = paint('metal', 0x8e98a8);

  // Heavy oak camp chopping & drying board grounded at y = 0..5
  stampFootedWoodBoard(g, 4, 63, 5, 44, 5, butcherOak, darkOak);

  // Low forked timber camp-drying rack mortised solidly into the rear half of the oak board (y = 5..44!)
  for (const px of [13, 53]) {
    sweepVolume(g, [[px, 5, 16, 2.5, 2.5, 2.5], [px, 39, 16, 2.1, 2.1, 2.1]], darkOak);
    sweepVolume(g, [[px, 5, 24, 1.8, 1.8, 1.8], [px, 26, 17, 1.5, 1.5, 1.5]], darkOak);
    // Y-fork prongs cradling the crossbar
    sweepVolume(g, [[px, 38, 16, 1.8, 1.8, 1.8], [px, 44, 13, 1.3, 1.3, 1.3]], darkOak);
    sweepVolume(g, [[px, 38, 16, 1.8, 1.8, 1.8], [px, 44, 19, 1.3, 1.3, 1.3]], darkOak);
  }
  sweepVolume(g, [[9, 41, 16, 1.9, 1.9, 1.9], [57, 41, 16, 1.9, 1.9, 1.9]], butcherOak);

  const sausageMat = (x, y, z) => {
    const h = (x * 7 + y * 5 + z * 3) % 13;
    if (h === 0) return sausageMarbling(x, y, z);
    if (h === 4) return chiliSpeck(x, y, z);
    return sausageRed(x, y, z);
  };

  // Two plump U-looped smoked hunter sausages suspended by hemp twine from the wooden crossbar (y = 14..41)
  for (const cx of [25, 39]) {
    strand(g, [[cx - 5, 42, 16], [cx - 5, 36, 16]], hempCord, 0.95);
    strand(g, [[cx + 5, 42, 16], [cx + 5, 36, 16]], hempCord, 0.95);
    sweepVolume(
      g,
      [
        [cx - 5, 36, 16, 2.4, 2.4, 2.4],
        [cx - 6, 23, 17, 3.1, 3.1, 3.1],
        [cx, 16, 18, 3.2, 3.2, 3.2],
        [cx + 6, 23, 17, 3.1, 3.1, 3.1],
        [cx + 5, 36, 16, 2.4, 2.4, 2.4],
      ],
      sausageMat
    );
  }

  // Hanging braided mini 3-bulb garlic cluster on left of crossbar (x = 17, y = 26..42)
  strand(g, [[17, 42, 16], [17, 29, 18]], hempCord, 0.95);
  for (const [gx, gy, gz] of [[17, 33, 18], [16, 29, 19], [18, 27, 17]]) {
    g.ellipsoid(gx, gy, gz, 2.3, 2.0, 2.3, garlicWhite);
  }

  // Front chopping deck (z = 26..39): 5 shingled bias-cut marbled sausage slices, yellow mustard pot, rosemary & hunter's knife!
  for (let i = 0; i < 5; i += 1) {
    g.ellipsoid(16 + i * 4.5, 7.5 + (i % 2) * 0.6, 32, 3.2, 1.8, 2.6, sausageMat);
  }
  stampDippingSaucer(g, 46, 5, 32, 5.2, stoneware, mustardGold);
  strand(g, [[34, 6, 37], [40, 7, 39], [45, 7, 39]], rosemary, 0.9);
  // Small iron-bladed hunter's slicing knife grounded on board
  sweepVolume(g, [[37, 6.5, 25, 1.8, 0.7, 1.8], [48, 6.5, 26, 1.5, 0.7, 1.4]], knifeSteel, 'hammered_iron');
  sweepVolume(g, [[48, 7, 26, 1.6, 1.4, 1.6], [57, 7.5, 27, 1.5, 1.4, 1.5]], darkOak);

  return finish(id, g, ctx);
}

// ============================================================================
// Measured LOD0 Span Registry & Entry Upgrader (18 Part 1/2 Assets)
// ============================================================================

export const PART1_SNACK_CONFIGS = Object.freeze({
  c11_snk_charcoal_cumin_skewers: Object.freeze({ build: buildCharcoalCuminSkewers, vs: 0.0058, span: [68, 21, 40] }),
  c11_snk_crispy_onion_meatpie: Object.freeze({ build: buildCrispyOnionMeatpie, vs: 0.0058, span: [57, 25, 47] }),
  c11_snk_harbor_fish_potatowedge: Object.freeze({ build: buildHarborFishPotatowedge, vs: 0.0058, span: [53, 32, 40] }),
  c11_snk_griddle_oyster_omelet: Object.freeze({ build: buildGriddleOysterOmelet, vs: 0.0058, span: [57, 22, 53] }),
  c11_snk_cheesy_baked_mashbowl: Object.freeze({ build: buildCheesyBakedMashbowl, vs: 0.0058, span: [53, 36, 41] }),
  c11_snk_candied_hawthorn_sticks: Object.freeze({ build: buildCandiedHawthornSticks, vs: 0.0058, span: [39, 64, 39] }),
  c11_snk_sesame_naan_meatpocket: Object.freeze({ build: buildSesameNaanMeatpocket, vs: 0.0058, span: [60, 29, 42] }),
  c11_snk_braised_tofu_claypot: Object.freeze({ build: buildBraisedTofuClaypot, vs: 0.0058, span: [49, 35, 42] }),
  c11_snk_garlic_butter_prawns: Object.freeze({ build: buildGarlicButterPrawns, vs: 0.0058, span: [59, 24, 47] }),
  c11_snk_steaming_bamboo_porkbuns: Object.freeze({ build: buildSteamingBambooPorkbuns, vs: 0.0058, span: [52, 36, 42] }),
  c11_snk_waxsealed_smoked_jerky: Object.freeze({ build: buildWaxsealedSmokedJerky, vs: 0.0058, span: [58, 25, 40] }),
  c11_snk_honey_oat_trailcake: Object.freeze({ build: buildHoneyOatTrailcake, vs: 0.0058, span: [54, 32, 39] }),
  c11_snk_oilherb_fish_preserve: Object.freeze({ build: buildOilherbFishPreserve, vs: 0.0058, span: [57, 44, 40] }),
  c11_snk_saltcured_duckleg_pack: Object.freeze({ build: buildSaltcuredDucklegPack, vs: 0.0058, span: [63, 30, 41] }),
  c11_snk_lotusleaf_sticky_rolls: Object.freeze({ build: buildLotusleafStickyRolls, vs: 0.0058, span: [59, 26, 37] }),
  c11_snk_nut_cranberry_pemmican: Object.freeze({ build: buildNutCranberryPemmican, vs: 0.0058, span: [50, 29, 36] }),
  c11_snk_dwarven_rye_hardtack: Object.freeze({ build: buildDwarvenRyeHardtack, vs: 0.0058, span: [58, 27, 42] }),
  c11_snk_hunter_spiced_sausage: Object.freeze({ build: buildHunterSpicedSausage, vs: 0.0058, span: [60, 46, 40] }),
});

export function upgradePart1SnackEntry(entry) {
  const cfg = PART1_SNACK_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
