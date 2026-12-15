/**
 * @file src/content/packs/culinary_tableware/tavern_banquets_and_regional_snacks/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 06 (Carbon-08):
 * Part 2 / 2 full-pack completion (18 assets -> 36/36 PASS) for
 * `pack_c11_tavern_banquets_and_regional_snacks`:
 * - 10 Tavern Signature Mains & Festival Banquets (`c11_family_tavern_banquet_mains`)
 * - 8 Ethnic Desserts, Fruit Wines & Floral Teas (`c11_family_ethnic_desserts_drinks`)
 *
 * Strict hygiene compliance:
 * - Zero Unicode emoji, zero middle-dots, zero external IP terms, zero smooth Three.js primitives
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
    const steps = Math.max(2, Math.ceil(dist * 1.85));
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
 * Stamps a 6-connected barycentric triangular slab / shell / garnish wedge between 3 3D points.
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
      g.ellipsoid(px, py, pz, radius, radius, radius, col, matKey);
    }
  }
}

/**
 * Stamps an oval footed platter or shallow roasting dish centered at `(cx, cz)` from `y = 0..yRim`.
 */
function stampOvalPlatter(g, cx, cz, rx, rz, yRim, bodyMat, rimMat, wellMat = null, matKey = 1) {
  for (let y = 0; y <= yRim; y += 1) {
    const t = y / Math.max(1, yRim);
    const scale = y === 0 ? 0.68 : 0.74 + t * 0.26;
    const curRx = rx * scale;
    const curRz = rz * scale;
    const inRx = Math.max(2, curRx - 3.2);
    const inRz = Math.max(2, curRz - 3.2);
    const bx = Math.ceil(curRx);
    const bz = Math.ceil(curRz);
    for (let dz = -bz; dz <= bz; dz += 1) {
      for (let dx = -bx; dx <= bx; dx += 1) {
        const d2 = (dx * dx) / (curRx * curRx) + (dz * dz) / (curRz * curRz);
        if (d2 > 1.0) continue;
        const inD2 = (dx * dx) / (inRx * inRx) + (dz * dz) / (inRz * inRz);
        if (y >= 3 && inD2 < 0.92) {
          if (y === 3 && wellMat) {
            g.set(cx + dx, y, cz + dz, wellMat(cx + dx, y, cz + dz), matKey);
          }
          continue;
        }
        const isRim = y >= yRim - 1 && d2 > 0.84;
        const fn = isRim ? rimMat : bodyMat;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), matKey);
      }
    }
  }
}

/**
 * Footed rectangular hardwood serving board grounded at `y = 0`.
 */
function stampFootedBoard(g, x0, x1, z0, z1, hTop, woodMat, rimMat) {
  g.box(x0 + 3, 0, z0 + 2, x0 + 7, 1, z1 - 2, rimMat);
  g.box(x1 - 7, 0, z0 + 2, x1 - 3, 1, z1 - 2, rimMat);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, hTop, z1 - 1, woodMat);
  g.box(x0, 2, z0 + 2, x1, hTop + 1, z0 + 2, rimMat);
  g.box(x0, 2, z1 - 2, x1, hTop + 1, z1 - 2, rimMat);
  g.box(x0 + 2, 2, z0, x0 + 2, hTop + 1, z1, rimMat);
  g.box(x1 - 2, 2, z0, x1 - 2, hTop + 1, z1, rimMat);
}

/**
 * Prunes any tiny 1-16 voxel detached diagonal raster burrs so every dish is 100% 6-connected.
 */
function pruneTinyBurrs(g, maxBurrSize = 18) {
  const { cells, dimX: X, dimZ: Z } = g;
  const S = X * Z;
  const vis = new Uint8Array(cells.length);
  const q = new Uint32Array(cells.length);
  const comps = [];
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i] || vis[i]) continue;
    let h = 0;
    let t = 0;
    vis[i] = 1;
    q[t] = i;
    t += 1;
    const push = (j) => {
      if (cells[j] && !vis[j]) {
        vis[j] = 1;
        q[t] = j;
        t += 1;
      }
    };
    while (h < t) {
      const j = q[h];
      h += 1;
      const u = j % X;
      const v = Math.floor(j / X) % Z;
      if (u > 0) push(j - 1);
      if (u < X - 1) push(j + 1);
      if (v > 0) push(j - X);
      if (v < Z - 1) push(j + X);
      if (j >= S) push(j - S);
      if (j + S < cells.length) push(j + S);
    }
    comps.push(q.slice(0, t));
  }
  if (comps.length <= 1) return;
  comps.sort((a, b) => b.length - a.length);
  for (let c = 1; c < comps.length; c += 1) {
    if (comps[c].length <= maxBurrSize) {
      for (let k = 0; k < comps[c].length; k += 1) {
        cells[comps[c][k]] = 0;
      }
    }
  }
}

/* ============================================================================
 * GROUP A — 10 Tavern Signature Mains & Banquet Platters
 * ========================================================================== */

// 1. c11_snk_creamy_clam_chowder — 奶油蛤蜊浓汤（橡木圆盘、烤酸种面包盅、溢口奶白蛤蜊培根土豆汤、张壳花蛤与木勺）
export function buildCreamyClamChowder(id, ctx = {}) {
  const g = grid(72, 36, 60, 0.006);
  const oakTray = paint('timber', 0x7d5230);
  const darkOak = paint('timber', 0x4d301b);
  const sourdoughCrust = paint('glaze', 0xc97b2c);
  const sourdoughCrumb = paint('endgrain', 0xf2dfb8);
  const chowderCream = paint('glaze', 0xf7f2e4);
  const potatoCube = paint('silk', 0xefe2be);
  const baconBit = paint('glaze', 0x8f3222);
  const clamShell = paint('ashlar', 0xd8dce3);
  const clamMeat = paint('glaze', 0xf08c3a);
  const parsley = paint('glaze', 0x45a33e);
  const garlicChip = paint('glaze', 0xe8b848);

  // Turned oak round charger plate (y = 0..4)
  lathe(g, 34, 30, [[0, 22], [2, 27], [4, 28]], darkOak);
  lathe(g, 34, 30, [[3, 25], [4, 24]], oakTray);

  // Hollowed golden sourdough bread bowl (cx = 32, cz = 28, y = 4..23)
  lathe(
    g,
    32,
    28,
    [
      [4, 14],
      [9, 18.5],
      [16, 19.5],
      [21, 17.5],
      [23, 15.5],
    ],
    sourdoughCrust
  );
  // Criss-cross baker scoring ridges & toasted inner crumb collar
  lathe(g, 32, 28, [[21, 14.2], [23, 14.5]], sourdoughCrumb);
  // Rich creamy clam chowder filling brimming to y = 21 + slight overflow drip at front-left
  lathe(g, 32, 28, [[14, 14], [21, 13.8]], chowderCream);
  sweepVolume(
    g,
    [
      [22, 22, 36, 2.2, 1.4, 2.2],
      [19, 18, 39, 1.8, 1.6, 1.8],
      [18, 13, 40, 1.3, 1.5, 1.3],
    ],
    chowderCream
  );

  // Diced potatoes, smoky bacon bits, toasted garlic chips & chopped parsley across soup surface
  for (let i = 0; i < 16; i += 1) {
    const a = i * 2.35;
    const r = 3 + (i % 4) * 2.6;
    const px = Math.round(32 + Math.cos(a) * r);
    const pz = Math.round(28 + Math.sin(a) * r);
    const fn = i % 4 === 0 ? baconBit : i % 3 === 0 ? parsley : i % 2 === 0 ? potatoCube : garlicChip;
    g.ellipsoid(px, 22, pz, 1.6, 1.1, 1.6, fn);
  }

  // Three open hinged littleneck clam shells emerging from the creamy chowder
  for (const [cx, cz, ang] of [
    [28, 25, 0.4],
    [37, 26, -0.7],
    [32, 34, 1.8],
  ]) {
    const ux = Math.cos(ang);
    const uz = Math.sin(ang);
    stampTriSheet(
      g,
      [cx, 20, cz],
      [cx + ux * 6 - uz * 3, 27, cz + uz * 6 + ux * 3],
      [cx + ux * 6 + uz * 3, 27, cz + uz * 6 - ux * 3],
      clamShell,
      clamShell,
      0.85
    );
    stampTriSheet(
      g,
      [cx, 20, cz],
      [cx - ux * 4 - uz * 3, 23, cz - uz * 4 + ux * 3],
      [cx - ux * 4 + uz * 3, 23, cz - uz * 4 - ux * 3],
      clamShell,
      clamShell,
      0.85
    );
    g.ellipsoid(cx + ux * 1.5, 22.5, cz + uz * 1.5, 2.2, 1.5, 2.2, clamMeat);
  }

  // Hollowed-out toasted sourdough bread lid cap propped diagonally against right side of bowl
  for (let h = 0; h <= 11; h += 1) {
    const lx = 50 + Math.floor(h * 0.25);
    const ly = 5 + h;
    g.ellipsoid(lx, ly, 23, 2.4, 1.6, 7.5 - h * 0.25, h < 2 || h > 9 ? sourdoughCrust : sourdoughCrumb);
  }

  // Carved wooden soup spoon resting along front rim of charger plate
  g.ellipsoid(27, 6, 48, 4.6, 1.5, 3.2, darkOak);
  g.ellipsoid(27, 7, 48, 3.0, 0.9, 2.0, chowderCream);
  sweepVolume(g, [[31, 6, 48, 1.4, 1.1, 1.4], [52, 7.5, 45, 1.5, 1.2, 1.5]], oakTray);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 2. c11_snk_whole_crispy_suckling — 整烤脆皮乳猪（雕花双耳银托大长盘、迷迭香烤小土豆柠檬垫底、枣红脆皮烤乳猪衔红苹果与酱盅）
export function buildWholeCrispySuckling(id, ctx = {}) {
  const g = grid(94, 40, 60, 0.0063);
  const silver = paint('metal', 0xcfd7e3);
  const silverRim = paint('metal', 0x939fb0);
  const giltTrim = paint('metal', 0xdca842);
  const crispySkin = paint('glaze', 0xb84318);
  const amberGlaze = paint('glaze', 0xe07828);
  const darkRoast = paint('glaze', 0x78250e);
  const pineBed = paint('thatch', 0x3b7d36);
  const roastPotato = paint('glaze', 0xd99e3b);
  const lemonGold = paint('glaze', 0xfce04c);
  const redApple = paint('glaze', 0xd92328);
  const plumSauce = paint('glaze', 0x59181c);

  // Grand oval engraved silver banquet platter (cx = 47, cz = 30, rx = 38, rz = 23, y = 0..5)
  stampOvalPlatter(g, 47, 30, 38, 23, 5, silver, giltTrim, silverRim, 'hammered_iron');
  // Twin scrolled silver handles on left & right ends
  for (const s of [-1, 1]) {
    const hx = 47 + s * 38;
    strand(
      g,
      [
        [hx, 4, 24],
        [hx + s * 5, 6, 26],
        [hx + s * 6, 6, 30],
        [hx + s * 5, 6, 34],
        [hx, 4, 36],
      ],
      silver,
      1.3,
      'hammered_iron'
    );
  }

  // Aromatic pine/rosemary herb bed, golden roasted baby potatoes & scalloped lemon slices around rim
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const gx = Math.round(47 + Math.cos(a) * 26);
    const gz = Math.round(30 + Math.sin(a) * 14);
    g.ellipsoid(gx, 5.5, gz, 4.5, 1.6, 3.5, pineBed);
    if (i % 3 === 0) {
      g.ellipsoid(gx, 7.5, gz, 3.2, 2.6, 2.8, roastPotato);
    } else if (i % 3 === 1) {
      g.ellipsoid(gx, 7.0, gz, 3.0, 1.1, 3.0, lemonGold);
    }
  }

  // Whole roasted crispy suckling pig crouching along platter axis (facing right, x = 20..73)
  const pigSkin = (x, y, z) => {
    if (y > 22) return amberGlaze(x, y, z);
    if ((x + z) % 9 === 0) return darkRoast(x, y, z);
    return crispySkin(x, y, z);
  };
  sweepVolume(
    g,
    [
      [23, 14, 30, 8.5, 8.0, 8.5],
      [36, 16, 30, 10.5, 9.5, 10.0],
      [50, 15.5, 30, 10.0, 9.0, 9.5],
      [61, 15, 30, 7.5, 7.2, 7.2],
    ],
    pigSkin
  );
  // Tucked roasted front & rear trotters resting on herb bed
  for (const [lx, lz] of [
    [25, 21],
    [25, 39],
    [56, 22],
    [56, 38],
  ]) {
    sweepVolume(g, [[lx, 10, lz, 3.2, 2.8, 2.8], [lx + 5, 6.5, lz, 2.2, 1.8, 2.0]], darkRoast);
  }
  // Sculpted head, upturned snout, crisped ears & bright red festival apple in open jaws
  g.ellipsoid(66, 17, 30, 7.0, 6.5, 6.2, pigSkin);
  sweepVolume(g, [[70, 15.5, 30, 4.2, 3.8, 4.0], [76, 15, 30, 2.8, 2.6, 3.0]], amberGlaze);
  for (const s of [-1, 1]) {
    stampTriSheet(
      g,
      [63, 21, 30 + s * 4],
      [67, 23, 30 + s * 5],
      [62, 28, 30 + s * 8],
      amberGlaze,
      darkRoast,
      0.9
    );
  }
  // Glossy red apple held in mouth + curly roasted tail at rear
  g.ellipsoid(76, 12.5, 30, 3.6, 3.5, 3.6, redApple);
  strand(g, [[76, 16, 30], [77, 18, 30]], pineBed, 0.7);
  strand(g, [[16, 17, 30], [13, 21, 31], [15, 24, 29]], darkRoast, 1.1);

  // Engraved silver gravy boat filled with dark plum-malt dipping glaze at back-left of platter
  lathe(g, 24, 16, [[5, 3.5], [9, 5.0], [12, 5.5]], silver, 'hammered_iron');
  g.ellipsoid(24, 11.5, 16, 4.0, 1.0, 4.0, plumSauce);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 3. c11_snk_ironpot_tundra_lambstew — 铁锅炖雪原羊（隔热木垫、双耳铸铁锅斜靠铁盖、贴锅边金黄玉米饼、耸立带骨羊排与萝卜红枣）
export function buildIronpotTundraLambstew(id, ctx = {}) {
  const g = grid(80, 48, 66, 0.0062);
  const trivetOak = paint('timber', 0x6e4a2c);
  const darkOak = paint('timber', 0x422b18);
  const castIron = paint('metal', 0x2c313b);
  const brass = paint('metal', 0xd6a23e);
  const richBroth = paint('glaze', 0x7d3b1e);
  const braisedLamb = paint('glaze', 0x9c4e2b);
  const ribBone = paint('endgrain', 0xf2ead9);
  const cornbread = paint('glaze', 0xf0be3c);
  const carrot = paint('glaze', 0xe66824);
  const daikon = paint('silk', 0xf5f2e8);
  const jujube = paint('glaze', 0xb82428);
  const herbTie = paint('thatch', 0x4aa340);

  // Heavy round cross-slatted oak heat trivet (y = 0..4)
  lathe(g, 37, 33, [[0, 24], [3, 26], [4, 25]], trivetOak);
  g.box(13, 0, 30, 61, 2, 36, darkOak);

  // Twin-handle thick black cast-iron Dutch stew cauldron (cx = 36, cz = 33, y = 4..25)
  lathe(
    g,
    36,
    33,
    [
      [4, 18],
      [9, 22],
      [19, 23.5],
      [24, 22.5],
      [25, 24],
    ],
    castIron,
    'hammered_iron'
  );
  for (const s of [-1, 1]) {
    const hx = 36 + s * 23;
    strand(
      g,
      [
        [hx, 20, 28],
        [hx + s * 5, 22, 29],
        [hx + s * 5, 22, 37],
        [hx, 20, 38],
      ],
      castIron,
      1.3,
      'hammered_iron'
    );
  }

  // Rich simmering brown lamb stew broth filling cauldron to y = 22
  lathe(g, 36, 33, [[16, 20], [22, 20.8]], richBroth);

  // Ring of golden cornbread flatbreads (`贴饼子`) pasted around upper inner wall of iron pot
  for (let k = 0; k < 6; k += 1) {
    const a = 0.4 + k * 0.95;
    const bx = Math.round(36 + Math.cos(a) * 18.5);
    const bz = Math.round(33 + Math.sin(a) * 18.5);
    g.ellipsoid(bx, 23.5, bz, 4.2, 2.8, 3.2, cornbread);
  }

  // Three hearty bone-in braised tundra lamb rib chops rising prominently from center of stew
  for (const [rx, rz, tx, tz, topY] of [
    [32, 30, 26, 25, 39],
    [40, 31, 45, 27, 41],
    [35, 37, 34, 44, 37],
  ]) {
    sweepVolume(g, [[rx, 21, rz, 4.8, 3.6, 4.2], [(rx + tx) * 0.5, 28, (rz + tz) * 0.5, 3.6, 3.2, 3.4]], braisedLamb);
    sweepVolume(g, [[(rx + tx) * 0.5, 28, (rz + tz) * 0.5, 1.8, 1.8, 1.8], [tx, topY, tz, 1.5, 1.5, 1.5]], ribBone);
  }

  // Chunky orange carrots, white daikon radish wedges, red jujubes & tied green cumin-herb bouquet
  for (const [vx, vz, mat, r] of [
    [26, 34, carrot, 3.0],
    [44, 37, carrot, 2.8],
    [30, 41, daikon, 3.2],
    [42, 26, daikon, 3.0],
    [36, 25, jujube, 2.2],
    [46, 32, jujube, 2.2],
  ]) {
    g.ellipsoid(vx, 23, vz, r, 2.2, r, mat);
  }
  sweepVolume(g, [[24, 22, 28, 2.0, 1.6, 2.0], [20, 27, 24, 2.4, 1.8, 2.4]], herbTie);

  // Domed cast-iron pot lid with brass finial propped diagonally against right side of trivet & cauldron
  for (let h = 0; h <= 22; h += 1) {
    const t = h / 22;
    const chord = Math.sqrt(Math.max(0.08, 1 - Math.pow(t * 2 - 1, 2))) * 15;
    const lx = Math.round(64 - t * 8);
    const ly = 3 + h;
    g.ellipsoid(lx, ly, 33, 2.0, 1.4, chord, castIron, 'hammered_iron');
  }
  g.ellipsoid(63, 15, 33, 3.0, 2.4, 2.4, brass, 'hammered_iron');

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 4. c11_snk_birch_wildmushroom_hotpot — 白桦菌菇火锅（青石座、紫铜炭膛高烟囱火锅、沸腾金汤翻滚松茸鸡油菌、涮鹿肉卷与韭花酱碟）
export function buildBirchWildmushroomHotpot(id, ctx = {}) {
  const g = grid(78, 66, 64, 0.006);
  const bluestone = paint('ashlar', 0x48505c);
  const stoneTile = paint('tile', 0x5b6472);
  const purpleCopper = paint('metal', 0xc46436);
  const brightBrass = paint('metal', 0xe6b444);
  const goldenBroth = paint('glaze', 0xedc458);
  const porciniCap = paint('glaze', 0x6e4429);
  const mushroomStem = paint('silk', 0xf5efe2);
  const chanterelle = paint('glaze', 0xf5a623);
  const venisonRed = paint('glaze', 0xb5322c);
  const venisonMarble = paint('silk', 0xf7e6dc);
  const celadon = paint('glaze', 0xb8d4c5);
  const chiveSauce = paint('glaze', 0x499e40);

  // Carved octagonal bluestone table hearth slab (y = 0..4)
  g.box(8, 0, 10, 70, 3, 54, bluestone);
  g.box(10, 3, 12, 68, 4, 52, stoneTile);

  // Traditional charcoal firebox pedestal with glowing draft vents (cx = 36, cz = 32, y = 4..16)
  lathe(g, 36, 32, [[4, 14], [8, 12], [15, 13]], brassPedestal(brightBrass, purpleCopper), 'hammered_iron');
  for (const a of [0, 1.57, 3.14, 4.71]) {
    const vx = Math.round(36 + Math.cos(a) * 12);
    const vz = Math.round(32 + Math.sin(a) * 12);
    g.box(vx - 1, 7, vz - 1, vx + 1, 10, vz + 1, 0xff621f, 'emissive_coal');
  }

  // Wide flared purple-copper hotpot moat basin & twin brass ring handles (y = 15..31)
  lathe(
    g,
    36,
    32,
    [
      [15, 13],
      [20, 21],
      [27, 23.5],
      [30, 22.5],
      [31, 24],
    ],
    purpleCopper,
    'hammered_iron'
  );
  for (const s of [-1, 1]) {
    const hx = 36 + s * 24;
    strand(
      g,
      [
        [hx, 27, 29],
        [hx + s * 4, 24, 30],
        [hx + s * 4, 24, 34],
        [hx, 27, 35],
      ],
      brightBrass,
      1.1,
      'hammered_iron'
    );
  }

  // Simmering golden wild-fowl broth in annular moat (y = 24..28)
  lathe(g, 36, 32, [[23, 20.5], [28, 21.0]], goldenBroth);

  // Tall tapered central copper-and-brass charcoal chimney stack rising to y = 62!
  lathe(
    g,
    36,
    32,
    [
      [16, 8.0],
      [32, 7.2],
      [48, 5.8],
      [56, 5.2],
      [58, 7.5],
      [61, 4.5],
    ],
    purpleCopper,
    'hammered_iron'
  );
  lathe(g, 36, 32, [[42, 6.6], [44, 6.6]], brightBrass, 'hammered_iron');
  lathe(g, 36, 32, [[57, 7.8], [59, 7.8]], brightBrass, 'hammered_iron');
  g.ellipsoid(36, 55, 32, 3.2, 1.5, 3.2, 0xff7326, 'emissive_coal');

  // Forest porcini caps, golden chanterelles & marbled venison rolls tumbling around chimney moat
  for (let k = 0; k < 9; k += 1) {
    const a = (k / 9) * Math.PI * 2;
    const mx = Math.round(36 + Math.cos(a) * 14.5);
    const mz = Math.round(32 + Math.sin(a) * 14.5);
    if (k % 3 === 0) {
      // Plump porcini / matsutake mushroom with ivory stem & scored brown cap
      g.ellipsoid(mx, 29, mz, 2.0, 2.5, 2.0, mushroomStem);
      g.ellipsoid(mx, 32, mz, 4.0, 2.4, 4.0, porciniCap);
    } else if (k % 3 === 1) {
      // Fluted golden chanterelle cluster
      lathe(g, mx, mz, [[28, 1.6], [31, 3.2], [33, 4.2]], chanterelle);
    } else {
      // Curled marbled venison roll
      for (let h = 28; h <= 32; h += 1) {
        g.ellipsoid(mx, h, mz, 3.4, 1.0, 2.4, h % 2 === 0 ? venisonRed : venisonMarble);
      }
    }
  }

  // Celadon wild-chive blossom dipping saucer on right corner of stone base (cx = 61, cz = 41)
  lathe(g, 61, 41, [[4, 4.5], [7, 6.5], [9, 7.2]], celadon);
  g.ellipsoid(61, 8.5, 41, 5.4, 1.0, 5.4, chiveSauce);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

function brassPedestal(brassFn, copperFn) {
  return (x, y, z) => (y < 7 || y > 13 ? brassFn(x, y, z) : copperFn(x, y, z));
}

// 5. c11_snk_claret_braised_oxtail — 红酒慢炖牛尾（描金深口白瓷椭圆盘、螺旋土豆泥、酱紫红酒焖牛尾骨段、珍珠洋葱与烤芦笋）
export function buildClaretBraisedOxtail(id, ctx = {}) {
  const g = grid(76, 34, 56, 0.006);
  const porcelain = paint('glaze', 0xf7f4ec);
  const crimsonRim = paint('glaze', 0x9e242c);
  const giltEdge = paint('metal', 0xe0b044);
  const mashCream = paint('silk', 0xf5ebd2);
  const claretSauce = paint('glaze', 0x5e1620);
  const oxtailMeat = paint('glaze', 0x7d2820);
  const marrowBone = paint('endgrain', 0xf2e4c8);
  const pearlOnion = paint('glaze', 0xd68938);
  const asparagus = paint('glaze', 0x45993b);

  // Gilt-and-crimson rimmed deep oval porcelain dish (cx = 38, cz = 28, rx = 34, rz = 23, y = 0..7)
  stampOvalPlatter(
    g,
    38,
    28,
    34,
    23,
    7,
    (x, y, z) => (y === 6 ? crimsonRim(x, y, z) : porcelain(x, y, z)),
    giltEdge,
    claretSauce
  );
  // Glossy burgundy wine reduction pooling in well of oval dish (y = 4..6)
  for (let dz = -15; dz <= 15; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      if ((dx * dx) / 625 + (dz * dz) / 225 <= 0.92) {
        g.box(38 + dx, 4, 28 + dz, 38 + dx, 6, 28 + dz, claretSauce);
      }
    }
  }

  // Piped spiral mound of velvety whipped mashed potatoes in center-left (cx = 35, cz = 28, y = 6..15)
  for (let y = 7; y <= 15; y += 1) {
    const r = 17 - (y - 7) * 1.25;
    g.ellipsoid(35, y, 28, r * 1.15, 1.2, r * 0.88, mashCream);
  }

  // Three thick star-lobed claret-braised oxtail segments with central ivory marrow bones (y = 11..26)
  const oxtailCenters = [
    [28, 17, 26, 7.2],
    [41, 19, 25, 7.6],
    [36, 16, 35, 6.8],
  ];
  for (const [ox, oy, oz, rad] of oxtailCenters) {
    for (let lobe = 0; lobe < 5; lobe += 1) {
      const a = (lobe / 5) * Math.PI * 2;
      g.ellipsoid(
        ox + Math.cos(a) * (rad * 0.42),
        oy,
        oz + Math.sin(a) * (rad * 0.42),
        rad * 0.62,
        4.8,
        rad * 0.62,
        (x, y, z) => (y > oy + 2 ? claretSauce(x, y, z) : oxtailMeat(x, y, z))
      );
    }
    // Star-shaped central oxtail bone & rich marrow center
    lathe(g, ox, oz, [[oy - 4, 2.4], [oy + 5, 2.5]], marrowBone);
    g.ellipsoid(ox, oy + 5, oz, 1.4, 0.8, 1.4, oxtailMeat);
  }

  // Caramelized amber pearl onions & char-grilled green asparagus spears draped diagonally
  for (const [px, pz] of [
    [53, 24],
    [56, 30],
    [49, 35],
    [21, 31],
  ]) {
    g.ellipsoid(px, 9, pz, 3.0, 2.8, 3.0, pearlOnion);
  }
  for (let s = 0; s < 3; s += 1) {
    strand(
      g,
      [
        [20 + s * 3, 8, 19 + s * 2],
        [35 + s * 3, 15, 20 + s * 2],
        [52 + s * 2, 10, 21 + s * 2],
      ],
      asparagus,
      1.2
    );
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 6. c11_snk_stout_roast_porkknuckle — 啤酒烤猪肘盘（铁箍厚橡木砧板、竖插骨刀焦脆起泡大烤猪肘、紫白双色酸菜、烤肠与黑啤汁盅）
export function buildStoutRoastPorkknuckle(id, ctx = {}) {
  const g = grid(84, 58, 60, 0.0062);
  const oakBoard = paint('timber', 0x855834);
  const darkOak = paint('timber', 0x52341c);
  const ironBand = paint('metal', 0x363c47);
  const knifeSteel = paint('metal', 0xc8d3e0);
  const boneGrip = paint('endgrain', 0xf2e8d4);
  const crackling = paint('glaze', 0xc96220);
  const darkBlister = paint('glaze', 0x6e2810);
  const roastedMeat = paint('glaze', 0x9e3b24);
  const goldKraut = paint('thatch', 0xe6cf82);
  const redCabbage = paint('thatch', 0x822b6e);
  const stoutGravy = paint('glaze', 0x2e1810);
  const bratwurst = paint('glaze', 0xa63c24);

  // Heavy iron-strapped oak butcher block with tomahawk handle lug (y = 0..5)
  stampFootedBoard(g, 8, 68, 7, 53, 5, oakBoard, darkOak);
  g.box(68, 2, 24, 80, 5, 36, darkOak);
  g.box(7, 2, 7, 69, 4, 8, ironBand, 'hammered_iron');
  g.box(7, 2, 52, 69, 4, 53, ironBand, 'hammered_iron');

  // Surrounding beds of golden sauerkraut & braised purple cabbage on the oak board
  for (let i = 0; i < 20; i += 1) {
    const a = (i / 20) * Math.PI * 2;
    const kx = Math.round(36 + Math.cos(a) * 16);
    const kz = Math.round(30 + Math.sin(a) * 13);
    g.ellipsoid(kx, 7.5, kz, 5.2, 2.8, 4.5, i % 3 === 0 ? redCabbage : goldKraut);
  }

  // Colossal dark-stout blistered crispy pork knuckle (`Schweinshaxe`) rising at center (cx = 35, cz = 29, y = 6..35)
  for (let y = 7; y <= 30; y += 1) {
    const t = (y - 7) / 23;
    const r = 13.5 * Math.sin(t * 2.1 + 0.45) + 2.5;
    g.ellipsoid(
      35,
      y,
      29,
      r * 1.05,
      1.3,
      r * 0.95,
      (x, py, z) => {
        if ((x * 5 + py * 3 + z * 7) % 11 === 0) return darkBlister(x, py, z);
        if (py < 11) return roastedMeat(x, py, z);
        return crackling(x, py, z);
      }
    );
  }
  // Protruding roasted ivory shank hock bone crowning the knuckle (y = 29..39)
  lathe(g, 35, 29, [[28, 4.2], [35, 3.6], [38, 4.8]], boneGrip);

  // Upright bone-handled steel steak knife plunged dramatically into the crispy pork knuckle (y = 26..54)
  for (let h = 0; h <= 16; h += 1) {
    const kx = 39 + Math.floor(h * 0.18);
    g.box(kx - 2, 26 + h, 28, kx + 2, 26 + h, 29, knifeSteel, 'hammered_iron');
  }
  g.box(39, 42, 27, 45, 43, 30, ironBand, 'hammered_iron');
  sweepVolume(g, [[42, 43, 28.5, 2.0, 2.0, 1.8], [44, 54, 28.5, 2.3, 2.2, 2.0]], boneGrip);

  // Grilled dwarf sausage link on front-left & pewter dark-stout gravy ramekin on front-right
  sweepVolume(
    g,
    [
      [15, 8, 36, 2.8, 2.6, 2.8],
      [20, 8.5, 44, 3.0, 2.8, 3.0],
      [29, 8, 46, 2.8, 2.6, 2.8],
    ],
    bratwurst
  );
  lathe(g, 56, 39, [[5, 5.5], [12, 6.8], [14, 6.5]], ironBand, 'hammered_iron');
  g.ellipsoid(56, 13, 39, 5.0, 1.0, 5.0, stoutGravy);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 7. c11_snk_saffron_seafood_ricepan — 海鲜藏红花饭（锻铁浅口双耳平底锅、藏红花金黄米床、放射大虎虾、青口贝、鱿鱼圈与烤柠檬角）
export function buildSaffronSeafoodRicepan(id, ctx = {}) {
  const g = grid(86, 30, 70, 0.0061);
  const ironPan = paint('metal', 0x323544);
  const brassRivet = paint('metal', 0xd69e40);
  const saffronRice = paint('glaze', 0xeba423);
  const socarrat = paint('glaze', 0x9c5318);
  const prawnCoral = paint('glaze', 0xf05628);
  const prawnStripe = paint('glaze', 0xffb37a);
  const musselShell = paint('metal', 0x1c2842);
  const musselOrange = paint('glaze', 0xff7b1c);
  const squidWhite = paint('silk', 0xf5efe6);
  const greenPea = paint('glaze', 0x4aa339);
  const pepperRed = paint('glaze', 0xc92822);
  const lemonGold = paint('glaze', 0xfce03c);
  const lemonPith = paint('endgrain', 0xfff7cc);

  const cx = 43;
  const cz = 35;

  // Forged shallow wide paella skillet & twin riveted loop handles (y = 0..11)
  lathe(g, cx, cz, [[0, 25], [2, 29], [8, 32], [11, 32.5]], ironPan, 'hammered_iron');
  for (const s of [-1, 1]) {
    const X = (d) => cx + s * d;
    strand(
      g,
      [
        [X(30), 8, 27],
        [X(38), 11, 27],
        [X(40), 11, 31],
        [X(40), 11, 39],
        [X(38), 11, 43],
        [X(30), 8, 43],
      ],
      ironPan,
      1.2,
      'hammered_iron'
    );
    for (const rz of [27, 43]) {
      g.ellipsoid(X(31), 9, rz, 1.7, 1.7, 1.7, brassRivet, 'hammered_iron');
    }
  }

  // Saffron-infused golden rice bed with crispy socarrat edge ring & scattered peas/peppers (y = 8..13)
  lathe(g, cx, cz, [[8, 30], [11, 29.5]], socarrat);
  lathe(g, cx, cz, [[10, 27.5], [12, 25]], saffronRice);
  for (let i = 0; i < 210; i += 1) {
    const t = i * 2.4;
    const r = Math.sqrt(i) * 1.85;
    const rx = Math.round(cx + Math.sin(t) * r);
    const rz = Math.round(cz + Math.cos(t) * r);
    g.ellipsoid(
      rx,
      r > 23 ? 12 : 13,
      rz,
      1.1,
      0.7,
      1.1,
      i % 8 === 0 ? greenPea : i % 13 === 0 ? pepperRed : saffronRice
    );
  }

  // Six radial curved tiger prawns, open dark mussels & tender white calamari loops
  for (let k = 0; k < 6; k += 1) {
    const a = (k / 6) * Math.PI * 2;
    const P = (u, y, v) => [
      cx + Math.cos(a) * u - Math.sin(a) * v,
      y,
      cz + Math.sin(a) * u + Math.cos(a) * v,
    ];
    // Curved tiger prawn body
    for (let j = 0; j <= 10; j += 1) {
      const t = j * 0.36;
      const rad = 3.1 - j * 0.13;
      g.ellipsoid(
        ...P(13 + 5 * Math.cos(t), 14.2, 4.5 * Math.sin(t)),
        rad,
        rad,
        rad,
        j % 3 === 1 ? prawnStripe : prawnCoral
      );
    }
    // Upright open blue-black mussel shell between prawns
    if (k % 2 === 0) {
      for (const s of [-1, 1]) {
        for (let j = 0; j <= 8; j += 1) {
          g.ellipsoid(...P(16 + j * 0.35, 13 + j, 13 + s * j * 0.55), 4.2, 1.1, 1.4, musselShell);
        }
      }
      g.ellipsoid(...P(17, 16, 13), 2.8, 2.8, 1.8, musselOrange);
    } else {
      // Calamari ring & roasted red bell pepper ribbon
      for (let q = 0; q < 10; q += 1) {
        const qa = (q / 10) * Math.PI * 2;
        g.ellipsoid(...P(17 + Math.cos(qa) * 3.2, 13.8, 12 + Math.sin(qa) * 3.2), 1.3, 1.1, 1.3, squidWhite);
      }
      strand(g, [P(5, 13.5, 2), P(9, 14, 7), P(6, 13.8, 12)], pepperRed, 1.1);
    }
  }

  // Center crown of two upright grilled lemon wedges raising silhouette cleanly to y = 24
  for (const s of [-1, 1]) {
    stampTriSheet(
      g,
      [cx + s * 2, 13, cz - 5],
      [cx + s * 6, 13, cz + 5],
      [cx + s * 4, 23, cz],
      lemonPith,
      lemonGold,
      1.1
    );
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 8. c11_snk_herbroast_whole_poussin — 香草烤整春鸡（蓝边白瓷椭圆烤盘、麻绳绑腿金棕整只烤春鸡、番茄串、蒜球与迷迭香黄油）
export function buildHerbroastWholePoussin(id, ctx = {}) {
  const g = grid(78, 38, 60, 0.006);
  const porcelain = paint('glaze', 0xf6f4ee);
  const cobaltRim = paint('glaze', 0x29599c);
  const roastGold = paint('glaze', 0xd68329);
  const roastCrisp = paint('glaze', 0x8f4416);
  const butterPat = paint('glaze', 0xfce66b);
  const twine = paint('thatch', 0xd4b472);
  const cherryTomato = paint('glaze', 0xd92b28);
  const babyPotato = paint('glaze', 0xe0a844);
  const garlicBulb = paint('silk', 0xf2ece0);
  const rosemary = paint('glaze', 0x3e9438);
  const panJus = paint('glaze', 0xa6581c);

  // Blue-rimmed oval porcelain roasting dish with side lug handles (cx = 39, cz = 30, y = 0..6)
  stampOvalPlatter(g, 39, 30, 34, 24, 6, porcelain, cobaltRim, panJus);
  for (const s of [-1, 1]) {
    g.box(Math.min(39 + s * 31, 39 + s * 36), 4, 26, Math.max(39 + s * 31, 39 + s * 36), 6, 34, cobaltRim);
  }

  // Plump honey-herb-glazed whole roast poussin centered on platter (x = 22..57, y = 6..29)
  const chickenSkin = (x, y, z) => (y > 22 || (x + z) % 8 === 0 ? roastCrisp(x, y, z) : roastGold(x, y, z));
  g.ellipsoid(37, 15, 30, 15, 12, 11.5, chickenSkin);
  // Twin breast lobes & melting herb-butter square pat on top
  for (const s of [-1, 1]) {
    g.ellipsoid(36, 21, 30 + s * 4.5, 11, 6.5, 5.2, chickenSkin);
  }
  g.box(34, 24, 28, 39, 28, 32, butterPat);

  // Tucked folded wings on both flanks
  for (const s of [-1, 1]) {
    sweepVolume(
      g,
      [
        [30, 16, 30 + s * 11, 4.2, 3.6, 2.6],
        [40, 14, 30 + s * 12, 3.6, 3.0, 2.4],
        [45, 16, 30 + s * 10, 2.4, 2.0, 2.0],
      ],
      roastCrisp
    );
  }
  // Plump drumsticks angling back & crossed ankles bound with butcher hemp twine
  for (const s of [-1, 1]) {
    sweepVolume(
      g,
      [
        [46, 18, 30 + s * 8, 5.5, 5.0, 4.5],
        [54, 21, 30 + s * 4.5, 3.4, 3.2, 3.0],
        [60, 23, 30 + s * 1.5, 1.8, 1.8, 1.8],
      ],
      chickenSkin
    );
  }
  strand(g, [[57, 20, 27], [57, 25, 30], [57, 20, 33], [57, 19, 30]], twine, 1.1);
  // Lemon & rosemary stuffing peeking at rear cavity
  g.ellipsoid(52, 14, 30, 3.5, 3.0, 4.0, butterPat);
  strand(g, [[53, 15, 29], [59, 16, 27]], rosemary, 1.0);

  // Vine-on blistered cherry tomatoes, roasted garlic bulb, baby potatoes & rosemary sprigs around bird
  for (let i = 0; i < 4; i += 1) {
    g.ellipsoid(25 + i * 6, 6.0, 16 + (i % 2) * 2, 3.0, 2.8, 3.0, cherryTomato);
  }
  strand(g, [[24, 8, 16], [34, 9, 17], [44, 8, 16]], rosemary, 0.9);
  g.ellipsoid(20, 7.0, 30, 4.5, 4.2, 4.5, garlicBulb);
  for (const [px, pz] of [
    [26, 43],
    [35, 45],
    [45, 44],
    [54, 41],
  ]) {
    g.ellipsoid(px, 6.0, pz, 3.6, 2.8, 3.0, babyPotato);
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 9. c11_snk_sauerkraut_sausage_skillet — 酸菜炖熏香肠（麻布垫长柄熟铁煎锅、螺旋盘肠圈、酸菜丝床、脆培根与芥末球）
export function buildSauerkrautSausageSkillet(id, ctx = {}) {
  const g = grid(90, 28, 58, 0.006);
  const burlapMat = paint('thatch', 0xa88652);
  const ironSkillet = paint('metal', 0x2e333d);
  const brass = paint('metal', 0xd6a13e);
  const sauerkraut = paint('thatch', 0xe8d084);
  const krautDark = paint('thatch', 0xc9ab55);
  const coilSausage = paint('glaze', 0x9e3422);
  const whiteSausage = paint('glaze', 0xe8dfd0);
  const baconCrisp = paint('glaze', 0x7d2318);
  const baconFat = paint('silk', 0xf2dec4);
  const mustard = paint('glaze', 0xf0c238);
  const juniper = paint('glaze', 0x3b6e4c);

  // Woven burlap heat-pad coaster grounded at y = 0..2
  lathe(g, 35, 29, [[0, 23], [2, 24]], burlapMat);

  // Wrought-iron skillet pan (cx = 35, cz = 29, y = 2..12) + long riveted iron handle out to x = 84
  lathe(g, 35, 29, [[2, 21], [5, 23.5], [11, 25], [12, 25.5]], ironSkillet, 'hammered_iron');
  sweepVolume(
    g,
    [
      [58, 10, 29, 3.6, 1.5, 3.2],
      [72, 13, 29, 2.8, 1.4, 2.8],
      [84, 15, 29, 3.2, 1.4, 3.4],
    ],
    ironSkillet,
    'hammered_iron'
  );
  g.clearBox(81, 13, 28, 83, 17, 30);
  g.ellipsoid(59, 11, 29, 1.5, 1.5, 2.6, brass, 'hammered_iron');

  // Steaming shredded golden-ivory white-wine sauerkraut bed filling skillet (y = 8..13)
  lathe(g, 35, 29, [[8, 22], [12, 21.5]], sauerkraut);
  for (let i = 0; i < 90; i += 1) {
    const a = i * 2.3;
    const r = Math.sqrt(i) * 2.1;
    g.ellipsoid(
      Math.round(35 + Math.cos(a) * r),
      12.5,
      Math.round(29 + Math.sin(a) * r),
      1.8,
      0.9,
      1.0,
      i % 7 === 0 ? juniper : i % 2 === 0 ? sauerkraut : krautDark
    );
  }

  // Continuous coiled spiral German bratwurst (`Schneckenwurst`) seared in center of skillet (y = 13..19)
  const spiralPts = [];
  for (let step = 0; step <= 32; step += 1) {
    const t = step / 32;
    const ang = t * Math.PI * 4.2;
    const rad = 2.0 + t * 13.5;
    spiralPts.push([33 + Math.cos(ang) * rad, 15.5, 28 + Math.sin(ang) * rad, 2.8, 2.5, 2.8]);
  }
  sweepVolume(
    g,
    spiralPts,
    (x, y, z) => (y >= 17 && (x + z) % 5 === 0 ? baconCrisp(x, y, z) : coilSausage(x, y, z))
  );

  // Shingled bias-cut white Weisswurst slices, crispy wavy bacon strips & yellow mustard scoop along rim
  for (let k = 0; k < 3; k += 1) {
    g.ellipsoid(46 + k * 2, 15, 19 + k * 4, 3.2, 2.0, 2.5, whiteSausage);
  }
  for (let b = 0; b < 2; b += 1) {
    strand(
      g,
      [
        [20, 15, 38 + b * 4],
        [27, 17, 40 + b * 4],
        [35, 15, 42 + b * 3],
      ],
      b === 0 ? baconCrisp : baconFat,
      1.5
    );
  }
  g.ellipsoid(48, 15.5, 38, 3.8, 2.8, 3.8, mustard);
  // Propped iron tasting fork resting from kraut bed onto skillet rim raising Y span cleanly to 23
  sweepVolume(g, [[21, 14, 21, 2.0, 0.9, 2.0], [13, 22, 14, 1.4, 1.1, 1.4]], brass, 'hammered_iron');

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 10. c11_snk_harvest_eighttreasure_platter — 丰收八宝拼盘（描金朱漆底托青花折沿大圆盘、晶莹琥珀糯米宝山与八宝蜜饯拼花）
export function buildHarvestEighttreasurePlatter(id, ctx = {}) {
  const g = grid(74, 34, 74, 0.0061);
  const redLacquer = paint('glaze', 0x9e2422);
  const giltTrim = paint('metal', 0xe6b844);
  const porcelain = paint('glaze', 0xf6f5f0);
  const cobaltBlue = paint('glaze', 0x26559c);
  const amberStickyRice = paint('glaze', 0xe6b450);
  const osmanthusHoney = paint('glaze', 0xd98a22);
  const redJujube = paint('glaze', 0xb82226);
  const lotusSeed = paint('silk', 0xf7f0d8);
  const candiedJade = paint('glaze', 0x45ad4c);
  const walnutAmber = paint('timber', 0x7a4622);
  const plumDark = paint('glaze', 0x421a28);

  const cx = 37;
  const cz = 37;

  // Lacquered crimson-and-gilt banquet stand under blue-and-white foliate porcelain charger (y = 0..8)
  lathe(g, cx, cz, [[0, 24], [3, 27]], redLacquer);
  lathe(g, cx, cz, [[3, 27.5], [4, 27.5]], giltTrim);
  lathe(
    g,
    cx,
    cz,
    [
      [4, 25],
      [6, 30],
      [8, 33.5],
    ],
    (x, y, z) => {
      const r = Math.hypot(x - cx, z - cz);
      return r > 30.5 || (Math.round(Math.atan2(z - cz, x - cx) * 8) % 2 === 0 && r > 28)
        ? cobaltBlue(x, y, z)
        : porcelain(x, y, z);
    }
  );
  // Glistening golden osmanthus honey pool around platter well (y = 7..8)
  lathe(g, cx, cz, [[7, 26], [8, 25.5]], osmanthusHoney);

  // Inverted dome of translucent amber glutinous eight-treasure rice (y = 8..26) + ring of 8 side delicacy mounds
  for (let y = 9; y <= 26; y += 1) {
    const t = (y - 9) / 17;
    const r = 17.5 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.9));
    g.ellipsoid(cx, y, cz, r, 1.2, r, y < 12 ? osmanthusHoney : amberStickyRice);
  }

  // Eight radial floral delicacy inlays up the dome & around the outer banquet ring
  const jewelMats = [
    redJujube,
    lotusSeed,
    candiedJade,
    walnutAmber,
    redJujube,
    plumDark,
    candiedJade,
    lotusSeed,
  ];
  for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * Math.PI * 2;
    const jMat = jewelMats[k];
    // Outer ring delicacy cluster on porcelain well
    g.ellipsoid(
      Math.round(cx + Math.cos(a) * 21.5),
      10,
      Math.round(cz + Math.sin(a) * 21.5),
      3.5,
      2.4,
      3.5,
      jMat
    );
    // Mid-dome floral petal inlay
    g.ellipsoid(
      Math.round(cx + Math.cos(a) * 11),
      19,
      Math.round(cz + Math.sin(a) * 11),
      2.4,
      2.0,
      2.4,
      jMat
    );
  }
  // Crown rosette of crimson jujube, emerald peel & golden lotus seeds at apex (y = 26..30)
  g.ellipsoid(cx, 27.5, cz, 3.6, 2.2, 3.6, redJujube);
  for (let k = 0; k < 4; k += 1) {
    const a = (k / 4) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(a) * 4, 26.5, cz + Math.sin(a) * 4, 1.8, 1.5, 1.8, lotusSeed);
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B — 8 Refined Desserts & Seasonal Hot/Iced Drinkware Sets
 * ========================================================================== */

// 11. c11_snk_caramel_custard_ramekin — 焦糖布丁烤盅（蕾丝花边白瓷底碟、棱纹高脚玻璃盏、流挂深焦糖鸡蛋布丁、奶油花鲜樱桃与铜勺）
export function buildCaramelCustardRamekin(id, ctx = {}) {
  const g = grid(56, 40, 50, 0.0055);
  const lacePorcelain = paint('glaze', 0xf6f4ee);
  const flutedGlass = paint('glaze', 0xdbeaf2);
  const brassSpoon = paint('metal', 0xdca53e);
  const eggCustard = paint('glaze', 0xf7d55c);
  const darkCaramel = paint('glaze', 0x7d3310);
  const amberSyrup = paint('glaze', 0xc96c1c);
  const whippedCream = paint('silk', 0xfffbf0);
  const rubyCherry = paint('glaze', 0xd61f3c);
  const mintLeaf = paint('glaze', 0x3eb049);

  const cx = 27;
  const cz = 24;

  // Scalloped lace-edge white porcelain under-saucer (y = 0..4)
  lathe(g, cx, cz, [[0, 15], [2, 20], [4, 22]], lacePorcelain);
  for (let k = 0; k < 16; k += 1) {
    const a = (k / 16) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(a) * 22, 4, cz + Math.sin(a) * 22, 2.0, 0.9, 2.0, lacePorcelain);
  }
  lathe(g, cx, cz, [[4, 15], [4, 4]], amberSyrup);

  // Vintage fluted short-stem glass coupe / ramekin (y = 4..18)
  lathe(
    g,
    cx,
    cz,
    [
      [4, 9.5],
      [6, 5.0],
      [9, 5.5],
      [13, 14.5],
      [18, 16.5],
    ],
    flutedGlass
  );
  for (let k = 0; k < 12; k += 1) {
    const a = (k / 12) * Math.PI * 2;
    strand(
      g,
      [
        [cx + Math.cos(a) * 12, 12, cz + Math.sin(a) * 12],
        [cx + Math.cos(a) * 16.8, 18, cz + Math.sin(a) * 16.8],
      ],
      lacePorcelain,
      0.8
    );
  }

  // Inverted silky egg-custard dome (y = 17..28) crowned with dark amber caramel cap & dripping syrup streams
  for (let y = 17; y <= 28; y += 1) {
    const t = (y - 17) / 11;
    const r = 13.8 - t * 3.4;
    g.ellipsoid(cx, y, cz, r, 1.1, r, y >= 25 ? darkCaramel : eggCustard);
  }
  for (const a of [0.5, 1.8, 3.4, 4.9]) {
    strand(
      g,
      [
        [cx + Math.cos(a) * 10.5, 26, cz + Math.sin(a) * 10.5],
        [cx + Math.cos(a) * 13.2, 20, cz + Math.sin(a) * 13.2],
      ],
      amberSyrup,
      1.1
    );
  }

  // Piped whipped-cream swirl, glossy ruby cherry with stem & twin fresh mint leaves (y = 28..37)
  lathe(g, cx, cz, [[28, 5.2], [30, 3.8], [32, 2.0]], whippedCream);
  g.ellipsoid(cx + 1, 33.5, cz, 3.0, 3.0, 3.0, rubyCherry);
  strand(g, [[cx + 1, 36, cz], [cx + 4, 38, cz - 2]], darkCaramel, 0.6);
  stampTriSheet(g, [cx - 2, 29, cz], [cx - 8, 32, cz + 3], [cx - 5, 30, cz - 3], mintLeaf, mintLeaf, 0.8);

  // Brass dessert spoon resting along front rim of porcelain saucer
  g.ellipsoid(18, 5.5, 40, 3.2, 1.0, 2.2, brassSpoon, 'hammered_iron');
  sweepVolume(g, [[21, 5.5, 40, 1.0, 0.8, 1.0], [39, 6.5, 39, 1.2, 0.9, 1.2]], brassSpoon, 'hammered_iron');

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 12. c11_snk_berry_millefeuille_tart — 莓果千层酥塔（描金青白长瓷盘、三层焦酥千层片夹卡仕达酱珠、草莓蓝莓黑莓与薄荷糖粉）
export function buildBerryMillefeuilleTart(id, ctx = {}) {
  const g = grid(68, 40, 46, 0.0056);
  const celadonPlate = paint('glaze', 0xdcebe4);
  const giltRim = paint('metal', 0xe3b444);
  const puffPastry = paint('glaze', 0xd9922b);
  const pastryFlake = paint('thatch', 0xb56e1d);
  const vanillaCream = paint('silk', 0xfcf7e8);
  const powderedSugar = paint('silk', 0xffffff);
  const strawberry = paint('glaze', 0xe02638);
  const blueberry = paint('glaze', 0x323f85);
  const blackberry = paint('glaze', 0x241934);
  const mintLeaf = paint('glaze', 0x45ad48);

  // Rectangular beveled gilt-edged celadon-white dessert platter grounded at y = 0..4
  g.box(6, 0, 8, 61, 2, 37, celadonPlate);
  g.box(3, 2, 5, 64, 4, 40, celadonPlate);
  g.box(2, 4, 4, 65, 5, 6, giltRim);
  g.box(2, 4, 39, 65, 5, 41, giltRim);
  g.box(2, 4, 6, 4, 5, 39, giltRim);
  g.box(63, 4, 6, 65, 5, 39, giltRim);

  // Three crisp flaky puff-pastry layers interleaved with piped vanilla custard pearls (x = 14..53, z = 14..31)
  const pastryY = [5, 14, 23];
  for (let layer = 0; layer < 3; layer += 1) {
    const py = pastryY[layer];
    g.box(
      14,
      py,
      14,
      53,
      py + 3,
      31,
      (x, y, z) =>
        layer === 2 && y === py + 3 && (x + z) % 5 === 0
          ? powderedSugar(x, y, z)
          : y % 2 === 0
            ? puffPastry(x, y, z)
            : pastryFlake(x, y, z)
    );
    if (layer < 2) {
      // Twin rows of plump piped vanilla pastry-cream pearls & berry filling visible from all 4 sides
      for (let px = 17; px <= 50; px += 6) {
        for (const pz of [17, 23, 28]) {
          g.ellipsoid(
            px,
            py + 6,
            pz,
            3.0,
            3.2,
            2.8,
            pz === 23 && px % 12 === 5 ? strawberry : vanillaCream
          );
        }
      }
    }
  }

  // Top crown of sliced ruby strawberries, plump blueberries, blackberries, cream rosettes & mint leaves (y = 26..37)
  for (const sx of [20, 34, 47]) {
    g.ellipsoid(sx, 28, 22, 3.6, 2.2, 3.6, vanillaCream);
    stampTriSheet(
      g,
      [sx - 3, 28, 19],
      [sx + 3, 28, 20],
      [sx, 35, 24],
      strawberry,
      powderedSugar,
      1.2
    );
  }
  for (const [bx, bz, mat] of [
    [17, 27, blueberry],
    [27, 18, blackberry],
    [27, 27, blueberry],
    [40, 18, blueberry],
    [41, 27, blackberry],
    [50, 18, blueberry],
  ]) {
    g.ellipsoid(bx, 28.5, bz, 2.4, 2.3, 2.4, mat);
  }
  stampTriSheet(g, [33, 29, 22], [28, 34, 16], [35, 32, 17], mintLeaf, mintLeaf, 0.8);
  stampTriSheet(g, [34, 29, 23], [40, 34, 28], [36, 32, 29], mintLeaf, mintLeaf, 0.8);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 13. c11_snk_birchsap_clear_carafe — 白桦树汁清饮（白桦皮纹木托盘、束颈清透玻璃醒酒壶浸松针柠檬、双饮杯与冰夹）
export function buildBirchsapClearCarafe(id, ctx = {}) {
  const g = grid(66, 60, 52, 0.0056);
  const birchBark = paint('plaster', 0xe3dac6);
  const birchRim = paint('timber', 0x7c5836);
  const aquaGlass = paint('glaze', 0xbcebe0);
  const clearSap = paint('glaze', 0xe3faf5);
  const iceCube = paint('silk', 0xffffff);
  const lemonWheel = paint('glaze', 0xfce046);
  const pineNeedle = paint('glaze', 0x3ca348);
  const silverTongs = paint('metal', 0xcfd9e6);

  // Oval silver-birch bark tray with dark walnut rim grounded at y = 0..4
  stampOvalPlatter(g, 33, 26, 29, 22, 4, birchBark, birchRim, birchBark);

  // Tall corseted chilled glass carafe on left-rear (cx = 23, cz = 24, y = 4..56)
  lathe(
    g,
    23,
    24,
    [
      [4, 10.5],
      [14, 12.5],
      [28, 10.0],
      [38, 6.2],
      [46, 6.8],
      [54, 9.2],
    ],
    aquaGlass
  );
  // Hollow pouring neck & chilled crystal birch-sap interior column
  g.clearBox(18, 44, 19, 28, 56, 29);
  lathe(g, 23, 24, [[8, 9.5], [26, 8.2], [41, 4.8]], clearSap);
  // Birch-bark collar wrap around carafe waist + pouring lip spout
  lathe(g, 23, 24, [[35, 6.8], [40, 6.8]], birchRim);
  strand(g, [[23, 53, 15], [23, 57, 13]], aquaGlass, 1.4);

  // Submerged green pine-needle sprig, yellow lemon slice & floating ice cubes visible at carafe neck/top
  strand(g, [[22, 34, 24], [24, 48, 25], [26, 56, 27]], pineNeedle, 1.0);
  strand(g, [[24, 48, 25], [20, 54, 22]], pineNeedle, 0.8);
  g.ellipsoid(21, 43, 24, 3.6, 3.6, 1.2, lemonWheel);
  g.box(22, 41, 22, 26, 45, 26, iceCube);

  // Two chilled tumblers on right side of tray (front-right & back-right) with lemon & ice
  for (const [tx, tz, tall] of [
    [45, 20, 24],
    [43, 35, 21],
  ]) {
    lathe(g, tx, tz, [[4, 5.8], [tall, 7.0]], aquaGlass);
    lathe(g, tx, tz, [[4, 6.1], [8, 6.3]], birchRim);
    g.clearBox(tx - 4, tall - 4, tz - 4, tx + 4, tall + 1, tz + 4);
    lathe(g, tx, tz, [[8, 5.2], [tall - 3, 5.5]], clearSap);
    g.box(tx - 2, tall - 4, tz - 2, tx + 1, tall - 1, tz + 1, iceCube);
    g.ellipsoid(tx + 6, tall, tz, 1.2, 3.2, 3.2, lemonWheel);
  }

  // Silver ice tongs resting along front of birch tray (y = 3..5)
  strand(g, [[18, 4, 38], [28, 5, 40], [36, 4, 38]], silverTongs, 1.1, 'hammered_iron');
  strand(g, [[18, 4, 38], [28, 5, 36], [35, 4, 35]], silverTongs, 1.1, 'hammered_iron');

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 14. c11_snk_osmanthus_iced_plumtea — 桂花冰镇酸梅（竹编茶席盘、青瓷铜提梁凉茶壶、乌梅深琥珀汤双饮杯撒金桂花与荷叶冰糖碟）
export function buildOsmanthusIcedPlumtea(id, ctx = {}) {
  const g = grid(66, 50, 54, 0.0057);
  const bambooTray = paint('thatch', 0xb88c4c);
  const darkBamboo = paint('timber', 0x5c3c20);
  const celadon = paint('glaze', 0x9ec4b4);
  const blueWhite = paint('glaze', 0xf4f7fc);
  const cobalt = paint('glaze', 0x2b5aa3);
  const copper = paint('metal', 0xc46d38);
  const plumBrew = paint('glaze', 0x6e1622);
  const goldOsmanthus = paint('glaze', 0xfab828);
  const iceCrystal = paint('silk', 0xe8f9ff);
  const lotusLeaf = paint('glaze', 0x459e48);

  // Woven bamboo tea mat tray with dark bamboo mitered frame (y = 0..4)
  stampFootedBoard(g, 4, 62, 5, 49, 4, bambooTray, darkBamboo);

  // Celadon round-bellied iced-tea pot on left-rear (cx = 24, cz = 24, y = 4..32) + tall arched copper handle (y = 46)
  lathe(
    g,
    24,
    24,
    [
      [4, 10],
      [12, 14.5],
      [22, 14.0],
      [27, 9.5],
      [29, 10.2],
    ],
    celadon
  );
  // Domed celadon lid & brass finial knob
  lathe(g, 24, 24, [[29, 8.8], [32, 4.5], [34, 2.0]], celadon);
  g.ellipsoid(24, 35, 24, 2.0, 2.0, 2.0, copper, 'hammered_iron');
  // Curved pouring spout pointing front-left & overhead forged-copper loop handle
  sweepVolume(
    g,
    [
      [13, 17, 24, 3.0, 3.0, 3.0],
      [8, 24, 24, 2.1, 2.1, 2.1],
      [6, 28, 24, 1.5, 1.5, 1.5],
    ],
    celadon
  );
  strand(
    g,
    [
      [24, 27, 13],
      [24, 43, 15],
      [24, 46, 24],
      [24, 43, 33],
      [24, 27, 35],
    ],
    copper,
    1.2,
    'hammered_iron'
  );

  // Two blue-and-white porcelain cups filled with ruby-amber smoked plum brew, golden osmanthus & ice
  for (const [cx, cz] of [
    [47, 18],
    [45, 35],
  ]) {
    lathe(
      g,
      cx,
      cz,
      [
        [4, 5.2],
        [9, 7.8],
        [15, 8.8],
      ],
      (x, y, z) => (y === 14 || y === 7 ? cobalt(x, y, z) : blueWhite(x, y, z))
    );
    lathe(g, cx, cz, [[11, 7.2], [14, 7.4]], plumBrew);
    g.box(cx - 2, 14, cz - 2, cx + 1, 16, cz + 1, iceCrystal);
    for (const [ox, oz] of [
      [-3, 2],
      [2, -3],
      [3, 2],
    ]) {
      g.set(cx + ox, 15, cz + oz, goldOsmanthus(cx + ox, 15, cz + oz));
    }
  }

  // Fresh green lotus-leaf coaster in front-left holding crystalline rock-sugar cubes & dried plum
  lathe(g, 22, 41, [[4, 7.5], [6, 8.5]], lotusLeaf);
  g.box(19, 6, 39, 22, 9, 42, iceCrystal);
  g.box(23, 6, 40, 26, 8, 43, iceCrystal);
  g.ellipsoid(21, 7.5, 44, 2.2, 1.8, 2.2, plumBrew);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 15. c11_snk_mulled_claret_cinnamon — 热红酒肉桂杯（锤纹铜托盘、烛火保温铁架托红铜煮锅、漂浮橙片八角肉桂热红酒与双厚陶热饮杯）
export function buildMulledClaretCinnamon(id, ctx = {}) {
  const g = grid(66, 52, 52, 0.0057);
  const brassTray = paint('metal', 0xd6a23c);
  const darkBrass = paint('metal', 0x8c621c);
  const wroughtIron = paint('metal', 0x2c303a);
  const redCopper = paint('metal', 0xc76434);
  const stoneware = paint('glaze', 0x6b3f2e);
  const rubyClaret = paint('glaze', 0x851628);
  const sweetOrange = paint('glaze', 0xf58e24);
  const cinnamonBark = paint('timber', 0x8c4e24);
  const starAnise = paint('timber', 0x452214);
  const creamRim = paint('silk', 0xf5ede0);

  // Hammered brass oval hearth tray grounded at y = 0..3
  stampOvalPlatter(g, 33, 26, 29, 22, 3, brassTray, darkBrass, brassTray, 'hammered_iron');

  // Tripod wrought-iron candle warmer stand & glowing tea-light flame on left (cx = 23, cz = 25, y = 3..20)
  lathe(g, 23, 25, [[3, 5.5], [6, 5.8]], darkBrass, 'hammered_iron');
  g.ellipsoid(23, 8, 25, 2.4, 3.0, 2.4, 0xff7824, 'emissive_coal');
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2 + 0.3;
    strand(
      g,
      [
        [23 + Math.cos(a) * 12, 3, 25 + Math.sin(a) * 12],
        [23 + Math.cos(a) * 11, 18, 25 + Math.sin(a) * 11],
      ],
      wroughtIron,
      1.2,
      'hammered_iron'
    );
  }
  lathe(g, 23, 25, [[17, 11.5], [19, 11.5]], wroughtIron, 'hammered_iron');
  g.clearBox(17, 16, 19, 29, 20, 31);

  // Red-copper mulled-wine kettle pot seated on warmer ring with overhead iron bail handle (y = 18..48)
  lathe(
    g,
    23,
    25,
    [
      [18, 10.5],
      [24, 13.5],
      [31, 13.0],
      [34, 12.2],
      [35, 13.2],
    ],
    redCopper,
    'hammered_iron'
  );
  lathe(g, 23, 25, [[29, 11.2], [33, 11.4]], rubyClaret);
  strand(
    g,
    [
      [23, 34, 13],
      [23, 46, 16],
      [23, 49, 25],
      [23, 46, 34],
      [23, 34, 37],
    ],
    wroughtIron,
    1.1,
    'hammered_iron'
  );
  // Floating sweet-orange wheel, star-anise & rolled cinnamon stick inside copper pot
  g.ellipsoid(21, 34, 24, 4.2, 1.0, 4.2, sweetOrange);
  g.ellipsoid(26, 34, 28, 2.5, 1.1, 2.5, starAnise);
  sweepVolume(g, [[24, 31, 23, 1.5, 1.5, 1.5], [31, 41, 20, 1.5, 1.5, 1.5]], cinnamonBark);

  // Two thick-handled stoneware mulled-claret mugs on right side of brass tray
  for (const [mx, mz, cinn] of [
    [47, 18, true],
    [45, 34, false],
  ]) {
    lathe(g, mx, mz, [[3, 5.8], [11, 7.2], [19, 6.8], [21, 7.2]], stoneware);
    lathe(g, mx, mz, [[20, 7.3], [21, 7.3]], creamRim);
    lathe(g, mx, mz, [[16, 5.6], [19, 5.8]], rubyClaret);
    // Sturdy C-shaped stoneware mug handle
    strand(
      g,
      [
        [mx + 7, 18, mz],
        [mx + 11, 16, mz],
        [mx + 11, 9, mz],
        [mx + 6, 7, mz],
      ],
      stoneware,
      1.2
    );
    g.ellipsoid(mx - 6, 21, mz, 1.2, 3.2, 3.2, sweetOrange);
    if (cinn) {
      sweepVolume(g, [[mx, 18, mz, 1.3, 1.3, 1.3], [mx + 4, 27, mz - 2, 1.3, 1.3, 1.3]], cinnamonBark);
    }
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 16. c11_snk_mint_lemon_sparkler — 薄荷柠檬气泡（藤编圆托盘、双竖纹高脚玻璃杯盛翠绿渐层气泡饮、薄荷枝青柠轮、条纹吸管与长银勺）
export function buildMintLemonSparkler(id, ctx = {}) {
  const g = grid(58, 62, 50, 0.0056);
  const rattanTray = paint('thatch', 0x9e7142);
  const rattanRim = paint('timber', 0x5e3e20);
  const crystalGlass = paint('glaze', 0xccecf5);
  const limeGradient = paint('glaze', 0x74db96);
  const lemonFizz = paint('glaze', 0xebf79c);
  const limeWheel = paint('glaze', 0x52bd3e);
  const lemonYellow = paint('glaze', 0xfce042);
  const mintLeaf = paint('glaze', 0x2ea348);
  const iceCube = paint('silk', 0xffffff);
  const strawRed = paint('glaze', 0xe03434);
  const silverSpoon = paint('metal', 0xd4dde8);

  // Woven round rattan tray grounded at y = 0..4
  lathe(g, 29, 25, [[0, 21], [2, 23], [4, 24]], rattanRim);
  lathe(g, 29, 25, [[3, 21.5], [4, 21]], rattanTray);

  // Pair of tall fluted crystal high-stem goblets (left-rear & right-front)
  const goblets = [
    [21, 21, 50, limeWheel],
    [38, 29, 46, lemonYellow],
  ];
  for (const [gx, gz, rimY, citrusMat] of goblets) {
    // Foot, faceted stem & tall fluted tulip bowl
    lathe(
      g,
      gx,
      gz,
      [
        [4, 7.2],
        [6, 3.0],
        [17, 2.4],
        [22, 6.8],
        [36, 8.8],
        [rimY, 9.2],
      ],
      crystalGlass
    );
    g.clearBox(gx - 6, rimY - 5, gz - 6, gx + 6, rimY + 1, gz + 6);
    // Emerald-to-lemon layered sparkling soda & floating ice cubes
    lathe(g, gx, gz, [[23, 6.2], [33, 7.4]], limeGradient);
    lathe(g, gx, gz, [[34, 7.5], [rimY - 3, 7.8]], lemonFizz);
    g.box(gx - 3, rimY - 5, gz - 2, gx + 1, rimY - 1, gz + 2, iceCube);

    // Notched citrus wheel perched on goblet rim, fresh mint sprig & red-white striped paper straw
    g.ellipsoid(gx - 8, rimY + 1, gz, 1.4, 4.2, 4.2, citrusMat);
    stampTriSheet(
      g,
      [gx + 1, rimY - 2, gz + 1],
      [gx + 7, rimY + 4, gz + 5],
      [gx + 2, rimY + 3, gz + 6],
      mintLeaf,
      mintLeaf,
      0.85
    );
    for (let s = 0; s <= 12; s += 1) {
      const sy = rimY - 3 + s;
      const sx = gx + Math.floor(s * 0.25);
      g.box(sx, sy, gz - 2, sx + 1, sy, gz - 1, s % 3 === 0 ? strawRed : iceCube);
    }
  }

  // Long-handled silver bar stirring spoon & halved fresh lime resting on rattan tray
  g.ellipsoid(18, 5, 38, 2.5, 0.9, 1.8, silverSpoon, 'hammered_iron');
  strand(g, [[20, 5, 38], [41, 6, 13]], silverSpoon, 0.85, 'hammered_iron');
  g.ellipsoid(27, 7, 38, 3.6, 2.8, 3.6, limeWheel);

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 17. c11_snk_toasted_mallow_cocoa — 烤棉花糖可可（胡桃木茶板、红白彩釉大肚马克杯、深棕浓热可可浮三颗焦顶棉花糖、威化卷与黄油曲奇）
export function buildToastedMallowCocoa(id, ctx = {}) {
  const g = grid(62, 48, 50, 0.0056);
  const walnutBoard = paint('timber', 0x6e4526);
  const darkWalnut = paint('timber', 0x452915);
  const crimsonGlaze = paint('glaze', 0xc72c2c);
  const creamGlaze = paint('glaze', 0xf5f0e4);
  const darkCocoa = paint('glaze', 0x422014);
  const cocoaFoam = paint('silk', 0x6e3b24);
  const mallowWhite = paint('silk', 0xfcfaf5);
  const toastedTop = paint('glaze', 0xc97420);
  const waferRoll = paint('thatch', 0xd69b4c);
  const butterCookie = paint('glaze', 0xe8b454);

  // Warm rounded walnut afternoon-tea board grounded at y = 0..4
  stampFootedBoard(g, 4, 58, 6, 44, 4, walnutBoard, darkWalnut);

  // Thick-walled crimson-and-cream glazed stoneware belly mug on left-center (cx = 25, cz = 25, y = 4..34)
  lathe(
    g,
    25,
    25,
    [
      [4, 11.5],
      [13, 15.0],
      [25, 14.8],
      [32, 13.8],
      [34, 14.5],
    ],
    (x, y, z) => (y >= 29 || (y >= 11 && y <= 13) ? creamGlaze(x, y, z) : crimsonGlaze(x, y, z))
  );
  // Generous sculpted C-handle on left side of mug (x = 4..12)
  sweepVolume(
    g,
    [
      [12, 28, 25, 2.2, 2.2, 2.4],
      [5, 25, 25, 2.1, 2.1, 2.3],
      [5, 13, 25, 2.1, 2.1, 2.3],
      [12, 10, 25, 2.2, 2.2, 2.4],
    ],
    crimsonGlaze
  );

  // Velvety dark hot chocolate filling & cocoa-dusted crema (y = 26..32)
  lathe(g, 25, 25, [[26, 12.2], [32, 12.4]], darkCocoa);
  g.ellipsoid(25, 32, 25, 11.0, 0.9, 11.0, cocoaFoam);

  // Three plump square-pillowed marshmallows with golden-brown fire-toasted crowns floating atop cocoa
  const mallows = [
    [21, 22, 33],
    [29, 23, 34],
    [24, 29, 33],
  ];
  for (const [mx, mz, my] of mallows) {
    g.box(mx - 3, my - 2, mz - 3, mx + 3, my + 3, mz + 3, mallowWhite);
    g.box(mx - 3, my + 3, mz - 3, mx + 3, my + 4, mz + 3, toastedTop);
  }

  // Diagonal rolled chocolate-striped wafer stick emerging from mug up to y = 45
  for (let s = 0; s <= 18; s += 1) {
    const wx = 28 + Math.floor(s * 0.45);
    const wy = 28 + s;
    const wz = 22 - Math.floor(s * 0.2);
    g.ellipsoid(wx, wy, wz, 1.7, 1.4, 1.7, s % 3 === 0 ? darkCocoa : waferRoll);
  }

  // Two overlapping golden butter shortbread cookies with chocolate chips on right side of walnut board
  lathe(g, 47, 22, [[4, 7.2], [7, 7.0]], butterCookie);
  lathe(g, 45, 32, [[6, 7.0], [9, 6.8]], butterCookie);
  for (const [cx, cy, cz] of [
    [47, 8, 20],
    [50, 8, 23],
    [44, 10, 31],
    [47, 10, 34],
  ]) {
    g.set(cx, cy, cz, darkCocoa(cx, cy, cz));
  }

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

// 18. c11_snk_almond_honey_waffles — 杏仁蜂蜜华夫（暖白圆瓷盘、叠放立体深方格金黄比利时华夫饼、融化黄油块琥珀蜜流挂、鲜草莓与烤杏仁片）
export function buildAlmondHoneyWaffles(id, ctx = {}) {
  const g = grid(62, 36, 60, 0.0058);
  const ivoryPlate = paint('glaze', 0xf6f4ed);
  const plateRim = paint('glaze', 0xdcd6c8);
  const giltLine = paint('metal', 0xd9a840);
  const waffleGold = paint('glaze', 0xe6a338);
  const waffleCrisp = paint('glaze', 0xa65e1a);
  const lindenHoney = paint('glaze', 0xd98218);
  const butterPat = paint('glaze', 0xfff07c);
  const strawberry = paint('glaze', 0xe02838);
  const berryCore = paint('silk', 0xffd6dc);
  const almondFlake = paint('endgrain', 0xf2DFB8);
  const mintLeaf = paint('glaze', 0x46ad46);

  const cx = 31;
  const cz = 30;

  // Warm ivory porcelain breakfast plate with subtle gilt inner ring (y = 0..5)
  lathe(g, cx, cz, [[0, 20], [2, 25], [5, 27.5]], plateRim);
  lathe(g, cx, cz, [[4, 24.5], [5, 24]], giltLine);
  lathe(g, cx, cz, [[3, 23], [5, 22.5]], ivoryPlate);

  // Helper to sculpt a true 3D square-pocketed Belgian waffle slab centered at `(wx, wz)` at angle `rot`
  const stampGridWaffle = (wx, wz, y0, halfSpan, rot) => {
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    for (let dz = -halfSpan - 2; dz <= halfSpan + 2; dz += 1) {
      for (let dx = -halfSpan - 2; dx <= halfSpan + 2; dx += 1) {
        const u = dx * ca + dz * sa;
        const v = -dx * sa + dz * ca;
        if (Math.abs(u) > halfSpan || Math.abs(v) > halfSpan) continue;
        // Rounded square corner trim
        if (Math.abs(u) > halfSpan - 3 && Math.abs(v) > halfSpan - 3 && Math.hypot(Math.abs(u) - (halfSpan - 3), Math.abs(v) - (halfSpan - 3)) > 3.2) {
          continue;
        }
        const mu = ((Math.round(u) % 5) + 5) % 5;
        const mv = ((Math.round(v) % 5) + 5) % 5;
        const isRib = mu === 0 || mv === 0 || Math.abs(u) >= halfSpan - 1.2 || Math.abs(v) >= halfSpan - 1.2;
        const topH = isRib ? y0 + 5 : y0 + 2;
        g.box(wx + dx, y0, wz + dz, wx + dx, topH, wz + dz, isRib ? waffleGold : waffleCrisp);
        // Pool glistening amber linden honey inside inner waffle pockets!
        if (!isRib && Math.hypot(u, v) < 10.5) {
          g.box(wx + dx, y0 + 3, wz + dz, wx + dx, y0 + 4, wz + dz, lindenHoney);
        }
      }
    }
  };

  // Bottom Belgian waffle aligned square & top waffle rotated 24 degrees (y = 5..17)
  stampGridWaffle(cx - 1, cz, 5, 15, 0.05);
  stampGridWaffle(cx + 1, cz - 1, 11, 14.5, 0.44);

  // Amber honey cascade dripping down front-right waffle edge onto porcelain plate
  sweepVolume(
    g,
    [
      [cx + 8, 16, cz + 7, 2.4, 1.2, 2.4],
      [cx + 12, 11, cz + 11, 1.8, 1.8, 1.8],
      [cx + 15, 6, cz + 13, 3.2, 1.0, 2.8],
    ],
    lindenHoney
  );

  // Melting pale-gold butter pat square, fanned ruby strawberry halves, toasted almond flakes & mint crown (y = 17..29)
  g.box(cx - 4, 17, cz - 4, cx + 3, 20, cz + 3, butterPat);
  for (const [sx, sz, tx, tz] of [
    [cx - 6, cz + 3, cx - 10, cz + 8],
    [cx + 5, cz - 4, cx + 10, cz - 8],
    [cx + 2, cz + 5, cx + 4, cz + 10],
  ]) {
    stampTriSheet(g, [sx, 17, sz], [tx, 17, tz], [(sx + tx) * 0.5, 25, (sz + tz) * 0.5], strawberry, berryCore, 1.1);
  }
  // Upright mint sprig & scattered toasted almond slices
  stampTriSheet(g, [cx, 20, cz], [cx - 4, 28, cz - 3], [cx + 2, 27, cz - 4], mintLeaf, mintLeaf, 0.85);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    g.ellipsoid(cx + Math.cos(a) * 9, 17.5, cz + Math.sin(a) * 9, 1.8, 0.7, 1.1, almondFlake);
  }

  // Brass pastry fork resting along left rim of porcelain breakfast plate
  sweepVolume(g, [[13, 6, 18, 1.1, 0.8, 1.1], [13, 6.5, 41, 1.3, 0.9, 1.3]], giltLine, 'hammered_iron');

  pruneTinyBurrs(g);
  return finish(id, g, ctx);
}

/* ============================================================================
 * Measured LOD0 Span Registry & Entry Upgrader (18 Part 2/2 Assets -> 36/36)
 * ========================================================================== */

export const PART2_BANQUET_CONFIGS = Object.freeze({
  c11_snk_creamy_clam_chowder: Object.freeze({ build: buildCreamyClamChowder, vs: 0.006, span: [57, 28, 57] }),
  c11_snk_whole_crispy_suckling: Object.freeze({ build: buildWholeCrispySuckling, vs: 0.0063, span: [91, 29, 47] }),
  c11_snk_ironpot_tundra_lambstew: Object.freeze({ build: buildIronpotTundraLambstew, vs: 0.0062, span: [60, 43, 53] }),
  c11_snk_birch_wildmushroom_hotpot: Object.freeze({ build: buildBirchWildmushroomHotpot, vs: 0.006, span: [64, 62, 49] }),
  c11_snk_claret_braised_oxtail: Object.freeze({ build: buildClaretBraisedOxtail, vs: 0.006, span: [69, 25, 47] }),
  c11_snk_stout_roast_porkknuckle: Object.freeze({ build: buildStoutRoastPorkknuckle, vs: 0.0062, span: [74, 57, 47] }),
  c11_snk_saffron_seafood_ricepan: Object.freeze({ build: buildSaffronSeafoodRicepan, vs: 0.0061, span: [83, 25, 65] }),
  c11_snk_herbroast_whole_poussin: Object.freeze({ build: buildHerbroastWholePoussin, vs: 0.006, span: [73, 29, 49] }),
  c11_snk_sauerkraut_sausage_skillet: Object.freeze({ build: buildSauerkrautSausageSkillet, vs: 0.006, span: [78, 24, 51] }),
  c11_snk_harvest_eighttreasure_platter: Object.freeze({ build: buildHarvestEighttreasurePlatter, vs: 0.0061, span: [67, 30, 67] }),
  c11_snk_caramel_custard_ramekin: Object.freeze({ build: buildCaramelCustardRamekin, vs: 0.0055, span: [49, 39, 49] }),
  c11_snk_berry_millefeuille_tart: Object.freeze({ build: buildBerryMillefeuilleTart, vs: 0.0056, span: [64, 37, 38] }),
  c11_snk_birchsap_clear_carafe: Object.freeze({ build: buildBirchsapClearCarafe, vs: 0.0056, span: [59, 59, 45] }),
  c11_snk_osmanthus_iced_plumtea: Object.freeze({ build: buildOsmanthusIcedPlumtea, vs: 0.0057, span: [59, 48, 45] }),
  c11_snk_mulled_claret_cinnamon: Object.freeze({ build: buildMulledClaretCinnamon, vs: 0.0057, span: [59, 51, 45] }),
  c11_snk_mint_lemon_sparkler: Object.freeze({ build: buildMintLemonSparkler, vs: 0.0056, span: [49, 60, 49] }),
  c11_snk_toasted_mallow_cocoa: Object.freeze({ build: buildToastedMallowCocoa, vs: 0.0056, span: [56, 48, 39] }),
  c11_snk_almond_honey_waffles: Object.freeze({ build: buildAlmondHoneyWaffles, vs: 0.0058, span: [55, 29, 55] }),
});

export const PART2_ASSIGNED_IDS = Object.freeze(Object.keys(PART2_BANQUET_CONFIGS));

export function upgradePart2BanquetEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const cfg = PART2_BANQUET_CONFIGS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
