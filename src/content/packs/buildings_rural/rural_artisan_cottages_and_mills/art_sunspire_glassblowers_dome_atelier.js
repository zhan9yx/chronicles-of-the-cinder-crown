/**
 * @file src/content/packs/buildings_rural/rural_artisan_cottages_and_mills/art_sunspire_glassblowers_dome_atelier.js
 * Sunspire Glassblower's Dome-Furnace Atelier (`amber_canyon_badlands`, `sunspire_sultanate`).
 *
 * Sculpted at VS = 0.05m (6.40m W x 5.70m H x 5.20m D -> 128 x 114 x 104 occupied vox):
 * - Warm ochre adobe & turquoise glazed-tile desert glassworks over sandstone plinth
 * - Vaulted turquoise-ribbed glory-hole annealing dome blazing with dry amber-gold heat (`emissive_rune`)
 * - Unobstructed Sunspire pointed ogee-arch open shopfront (`1.60m` clear >= `1.35m`)
 * - Six hanging colored blown-glass lanterns (`glass` + `emissive_rune`, 6-connected iron chains!)
 * - Wrought-iron blowpipe rack holding 5 pipes with glowing glass gathers, dry sandstone quench
 *   trough (`dryShell: true, initialMass: 0`), jewel glass display shelf & desert agave pots
 *
 * Strict hygiene: zero Three.js imports, canonical semantic materials only, zero static fluids,
 * zero fallback matte, zero spaced middots, zero Unicode emoji.
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { dressedBlockColor, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  drawAmphora,
  drawBeam6,
  drawDryRectBasin,
  fillBox,
  fillCylinder,
  fillEllipsoid,
  finishArtisanHandle,
  hash2,
  hash3,
  pinFootprintBounds,
} from './artisan_helpers.js';

export const entryId = 'art_sunspire_glassblowers_dome_atelier';
export { VOXEL_SIZE_METERS };
export const BIOME_ID = 'amber_canyon_badlands';
export const CANONICAL_SUB_BIOME_ID = 'amber_canyon_badlands';
export const ATLAS_BELT_ID = 'red_mesa';
export const POLITY_ID = 'sunspire_sultanate';
export const DOOR_CLEAR_WIDTH_M = 1.6; // 32 vox unobstructed ogee arch shopfront!

export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'ashlar',
  'plaster',
  'tile',
  'glaze',
  'glass',
  'timber',
  'iron',
  'brass',
  'foliage',
  'emissive_rune',
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_glassblower_quench',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.55, y: 0.45, z: 1.25 }),
    rimY: 0.65,
    capacityLiters: 120,
    closedShell: true,
    dryShell: true,
    forbidStaticWater: true,
    initialMass: 0,
  }),
]);

/**
 * Draw a colored blown-glass teardrop/bulbous desert lantern suspended by a solid 2x2 chain
 * straight into overhead cedar beam `yMount` (6-connected!).
 */
function drawBlownGlassLantern(g, lx, yMount, lz, chainLen, glassFn, glowFn, ironFn, brassFn) {
  const capY = yMount - Math.max(2, chainLen);
  drawBeam6(g, lx, yMount, lz, lx, capY + 1, lz, ironFn, 'iron', 1, 0, 1);
  // Brass neck crown
  fillBox(g, lx - 1, capY, lz - 1, lx + 2, capY + 1, lz + 2, brassFn, 'brass');
  // Bulbous colored blown-glass globe enclosing warm emissive core
  fillBox(g, lx - 2, capY - 5, lz - 2, lx + 3, capY - 1, lz + 3, glassFn, 'glass');
  fillBox(g, lx - 1, capY - 6, lz - 1, lx + 2, capY - 6, lz + 2, glassFn, 'glass');
  // Luminous glowing inner heart visible through translucent glass
  fillBox(g, lx, capY - 4, lz, lx + 1, capY - 2, lz + 1, glowFn, 'emissive_rune');
  // Brass finial drop
  fillBox(g, lx, capY - 7, lz, lx + 1, capY - 7, lz + 1, brassFn, 'brass');
}

function drawDesertAgavePot(g, cx, baseY, cz, clayFn, leafFn) {
  drawAmphora(g, cx, baseY, cz, 8, 3.2, clayFn, 'tile', null, 'tile', false);
  // Pointed desert agave rosette leaves radiating upward (2-vox thick base so LOD1 preserves!)
  const y0 = baseY + 7;
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
    drawBeam6(g, cx, y0, cz, cx + dx * 4, y0 + 5, cz + dz * 4, leafFn, 'foliage', 1, 0, 1);
  }
  fillBox(g, cx - 1, y0, cz - 1, cx + 1, y0 + 7, cz + 1, leafFn, 'foliage');
}

function buildGrid() {
  // Occupied target bounds: X = 4..131 (128 = 6.40m), Y = 0..113 (114 = 5.70m), Z = 4..107 (104 = 5.20m)
  const g = new VoxelCraftGrid(136, 120, 112, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });

  const xMin = 4;
  const xMax = 131;
  const zMin = 4;
  const zMax = 107;
  const cx = 68;
  const cz = 56;

  // Cause-driven Sunspire sandstone, warm ochre adobe, turquoise tiles & jewel blown glass
  const desertSand = (x, y, z) => {
    const ripple = Math.sin(x * 0.25 + Math.sin(z * 0.14) * 1.6) * 0.5 + 0.5;
    return lerpColorHex(0xc89a64, 0xdfb982, ripple * 0.7 + hash3(x >> 2, y >> 1, z >> 2, 3511) * 0.3);
  };
  const sandstone = (x, y, z) => shadeColorHex(dressedBlockColor(x, y, z, {
    baseHex: 0xc28a58,
    plane: 'xy',
    courseH: 5,
    blockW: 8,
    mortarHex: 0x7d5130,
    variation: 0.12,
    seed: 3517,
  }), y <= 8 ? 0.9 : 1.0);
  const courtAshlar = (x, y, z) => dressedBlockColor(x, y, z, {
    baseHex: 0xd4a977,
    plane: 'xz',
    blockW: 7,
    blockD: 7,
    mortarHex: 0x916740,
    variation: 0.09,
    seed: 3527,
  });
  const adobeXY = paint('plaster', 0xdc9f62, { plane: 'xy', variance: 0.07 });
  const adobeZY = paint('plaster', 0xd39458, { plane: 'zy', variance: 0.07 });
  const terracottaTile = paint('tile', 0xb85a36, { plane: 'xz', variance: 0.09 });
  const turqGlaze = paint('glaze', 0x1e9ea6, { variance: 0.08 });
  const cobaltGlaze = paint('glaze', 0x2a66ad, { variance: 0.08 });
  const glassTurq = (x, y, z) => lerpColorHex(0x2cd1d8, 0x9ef7fa, hash3(x, y, z, 3533));
  const glassAmber = (x, y, z) => lerpColorHex(0xe87b22, 0xffd166, hash3(x, y, z, 3539));
  const glassRuby = (x, y, z) => lerpColorHex(0xd63a52, 0xff94a4, hash3(x, y, z, 3541));
  const glassEmerald = (x, y, z) => lerpColorHex(0x22b56e, 0x8ef5c0, hash3(x, y, z, 3547));
  const cedarTimber = paint('timber', 0x6f4324, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 });
  const ironFn = paint('metal', 0x2a2e34, { variance: 0.06 });
  const brassFn = (x, y, z) => lerpColorHex(0xc49028, 0xf7d772, Math.sin(x * 0.34 + y * 0.3 + z * 0.3) * 0.5 + 0.5);
  const agaveLeaf = (x, y, z) => lerpColorHex(0x3f7858, 0x6aa37d, hash3(x >> 1, y >> 1, z >> 1, 3557));
  const furnaceGlow = (x, y, z) => {
    const p = Math.sin(x * 0.42 + y * 0.36 + z * 0.38) * 0.5 + 0.5;
    return p > 0.65 ? 0xfff4b8 : p > 0.28 ? 0xff9b28 : 0xd93d14;
  };

  // ---------------------------------------------------------------------------
  // 1. Desert Courtyard, Sandstone Paving & Agave Planters (y = 0..2)
  // ---------------------------------------------------------------------------
  fillBox(g, xMin, 0, zMin, xMax, 1, zMax, desertSand, 'sand');
  fillBox(g, 10, 0, 14, 125, 2, 98, courtAshlar, 'ashlar');
  pinFootprintBounds(g, xMin, xMax, zMin, zMax, cx, cz, sandstone, 'stone');

  // Approach sandstone runner leading straight into arched open shopfront
  fillBox(g, 28, 0, 96, 63, 1, 107, courtAshlar, 'ashlar');
  // Low mudbrick parapet border on front-left & potted desert agave plants
  fillBox(g, 10, 2, 94, 24, 10, 98, adobeXY, 'plaster');
  fillBox(g, 9, 11, 93, 25, 12, 99, turqGlaze, 'glaze');
  drawDesertAgavePot(g, 14, 2, 86, terracottaTile, agaveLeaf);
  drawDesertAgavePot(g, 121, 2, 88, terracottaTile, agaveLeaf);

  // ---------------------------------------------------------------------------
  // 2. Warm Ochre Adobe Main Studio Block (`x = 14..78, z = 20..76`)
  // ---------------------------------------------------------------------------
  const wx0 = 14;
  const wx1 = 78;
  const wz0 = 20;
  const wz1 = 76;
  // Battered sandstone foundation plinth
  fillBox(g, wx0 - 1, 2, wz0 - 1, wx1 + 1, 12, wz1 + 1, sandstone, 'stone');
  // Warm ochre adobe walls (y = 13..50)
  fillBox(g, wx0, 13, wz0, wx1, 50, wz1, (x, y, z) => (
    x <= wx0 + 2 || x >= wx1 - 2 ? adobeZY(x, y, z) : adobeXY(x, y, z)
  ), 'plaster');
  // Hollow cool high-ceiling atelier interior (y = 5..46)
  g.clearBox(wx0 + 5, 5, wz0 + 5, wx1 - 5, 46, wz1 - 5);
  fillBox(g, wx0 + 4, 2, wz0 + 4, wx1 - 4, 4, wz1 - 4, courtAshlar, 'ashlar');
  fillBox(g, wx0, 2, wz1 - 2, wx1, 4, 96, courtAshlar, 'ashlar');

  // Decorative Sunspire turquoise ceramic frieze band running beneath parapet cornice
  fillBox(g, wx0 - 1, 45, wz0 - 1, wx1 + 1, 47, wz1 + 1, turqGlaze, 'glaze');
  // Projecting desert cedar vigas (roof beams sticking 4 vox out from upper cornice!)
  for (let vx = wx0 + 6; vx <= wx1 - 6; vx += 10) {
    fillBox(g, vx, 42, wz0 - 4, vx + 2, 44, wz0, cedarTimber, 'timber');
    fillBox(g, vx, 42, wz1, vx + 2, 44, wz1 + 4, cedarTimber, 'timber');
  }
  for (let vz = wz0 + 8; vz <= wz1 - 8; vz += 10) {
    fillBox(g, wx0 - 4, 42, vz, wx0, 44, vz + 2, cedarTimber, 'timber');
  }
  // Stepped mudbrick crenellations / merlons crowned with turquoise glazed coping tiles!
  fillBox(g, wx0 - 1, 50, wz0 - 1, wx1 + 1, 52, wz1 + 1, adobeXY, 'plaster');
  for (let mx = wx0; mx <= wx1 - 5; mx += 10) {
    fillBox(g, mx, 53, wz0 - 1, mx + 5, 56, wz0 + 2, adobeXY, 'plaster');
    fillBox(g, mx, 57, wz0 - 1, mx + 5, 58, wz0 + 2, turqGlaze, 'glaze');
    fillBox(g, mx, 53, wz1 - 2, mx + 5, 56, wz1 + 1, adobeXY, 'plaster');
    fillBox(g, mx, 57, wz1 - 2, mx + 5, 58, wz1 + 1, turqGlaze, 'glaze');
  }
  for (let mz = wz0; mz <= wz1 - 5; mz += 10) {
    fillBox(g, wx0 - 1, 53, mz, wx0 + 2, 56, mz + 5, adobeZY, 'plaster');
    fillBox(g, wx0 - 1, 57, mz, wx0 + 2, 58, mz + 5, turqGlaze, 'glaze');
  }
  // Recessed roof terrace floor with turquoise glass skylight dome!
  g.clearBox(wx0 + 4, 49, wz0 + 4, wx1 - 4, 59, wz1 - 4);
  fillBox(g, wx0 + 3, 47, wz0 + 3, wx1 - 3, 48, wz1 - 3, terracottaTile, 'tile');
  fillEllipsoid(g, 46, 49, 48, 9, 7, 9, glassTurq, 'glass');
  fillCylinder(g, 46, 48, 48, 50, 9.6, brassFn, 'brass', 8.0);
  fillBox(g, 45, 56, 47, 47, 58, 49, brassFn, 'brass');

  // Unobstructed Pointed Sunspire Ogee-Arch Open Shopfront (`x = 30..61` -> EXACT 32 vox = 1.60m!)
  const archCX = 45.5;
  for (let y = 5; y <= 44; y += 1) {
    for (let x = 30; x <= 61; x += 1) {
      const ax = Math.abs(x - archCX);
      const inside = y <= 30
        ? ax <= 15.5
        : ax <= 15.5 * Math.pow(Math.max(0, 1 - (y - 30) / 14.5), 0.72);
      if (inside) g.clearBox(x, y, wz1 - 7, x, y, wz1 + 2);
    }
  }
  // Glazed turquoise & brass voussoir arch surround
  for (let y = 5; y <= 45; y += 1) {
    for (const s of [-1, 1]) {
      const half = y <= 30 ? 16.2 : 16.2 * Math.pow(Math.max(0, 1 - (y - 30) / 15.5), 0.72);
      const vx = Math.round(archCX + s * half);
      const isBrass = (y % 5 === 0) || y >= 44;
      fillBox(g, vx - 1, y, wz1, vx + 1, y, wz1 + 2, isBrass ? brassFn : turqGlaze, isBrass ? 'brass' : 'glaze');
    }
  }
  // Rear & west arched stained-glass workshop windows glowing warmly
  for (const [winZ0, winZ1] of [[31, 43], [52, 64]]) {
    fillBox(g, wx0 - 2, 19, winZ0 - 2, wx0 + 2, 36, winZ1 + 2, sandstone, 'stone');
    g.clearBox(wx0 - 3, 22, winZ0, wx0 + 5, 33, winZ1);
    fillBox(g, wx0 + 1, 22, winZ0, wx0 + 2, 33, winZ1, glassAmber, 'glass');
    fillBox(g, wx0 + 3, 22, winZ0, wx0 + 4, 33, winZ1, furnaceGlow, 'emissive_rune');
    fillBox(g, wx0 - 1, 20, winZ0 - 2, wx0 + 2, 21, winZ1 + 2, turqGlaze, 'glaze');
    fillBox(g, wx0 - 2, 34, winZ0 - 2, wx0 + 2, 36, winZ1 + 2, turqGlaze, 'glaze');
  }
  // Two rear (+Z=-1) arched stained-glass windows & sandstone pilasters for rich back elevation!
  for (const px of [14, 44, 74]) {
    fillBox(g, px, 12, wz0 - 2, px + 4, 46, wz0, sandstone, 'stone');
  }
  for (const [winX0, winX1] of [[24, 38], [54, 68]]) {
    fillBox(g, winX0 - 2, 19, wz0 - 2, winX1 + 2, 36, wz0 + 2, sandstone, 'stone');
    g.clearBox(winX0, 22, wz0 - 3, winX1, 33, wz0 + 5);
    fillBox(g, winX0, 22, wz0 + 1, winX1, 33, wz0 + 2, glassTurq, 'glass');
    fillBox(g, winX0, 22, wz0 + 3, winX1, 33, wz0 + 4, furnaceGlow, 'emissive_rune');
    fillBox(g, winX0 - 2, 20, wz0 - 2, winX1 + 2, 21, wz0 + 1, turqGlaze, 'glaze');
    fillBox(g, winX0 - 2, 34, wz0 - 2, winX1 + 2, 36, wz0 + 1, turqGlaze, 'glaze');
    fillBox(g, Math.round((winX0 + winX1) * 0.5), 22, wz0 - 1, Math.round((winX0 + winX1) * 0.5) + 1, 33, wz0 + 1, cedarTimber, 'timber');
  }
  // Rear courtyard terracotta & blown-glass amphorae accenting north apron
  drawAmphora(g, 30, 2, 14, 9, 2.7, terracottaTile, 'tile', turqGlaze, 'glaze', true);
  drawAmphora(g, 60, 2, 14, 8, 2.4, turqGlaze, 'glaze', brassFn, 'brass', false);
  // Interior display shelf visible right through wide ogee arch (`z = 27..35`)
  fillBox(g, 28, 4, 27, 62, 15, 35, sandstone, 'stone');
  fillBox(g, 27, 16, 26, 63, 17, 36, turqGlaze, 'glaze');
  drawAmphora(g, 34, 18, 31, 9, 2.8, glassTurq, 'glass', brassFn, 'brass', false);
  drawAmphora(g, 46, 18, 31, 11, 3.1, glassRuby, 'glass', brassFn, 'brass', true);
  drawAmphora(g, 57, 18, 31, 9, 2.7, glassEmerald, 'glass', brassFn, 'brass', false);

  // ---------------------------------------------------------------------------
  // 3. Shaded Timber Pergola Portico & 6 Hanging Colored Blown-Glass Lanterns
  // ---------------------------------------------------------------------------
  // Slender sandstone-and-timber columns placed cleanly outside `x = 30..61`!
  for (const px of [16, 25, 62, 74]) {
    fillBox(g, px, 4, 92, px + 3, 9, 95, sandstone, 'stone');
    fillBox(g, px + 1, 10, 93, px + 2, 38, 94, cedarTimber, 'timber');
    fillBox(g, px, 35, 92, px + 3, 38, 95, turqGlaze, 'glaze');
    drawBeam6(g, px + 1, 30, 93, px + (px < 45 ? 5 : -5), 37, 93, cedarTimber, 'timber', 1, 1, 1);
  }
  // Front header beam + overhead cedar pergola beams spanning wall to front beam
  fillBox(g, 14, 38, 91, 78, 41, 95, cedarTimber, 'timber');
  fillBox(g, 14, 41, 91, 78, 42, 95, turqGlaze, 'glaze');
  for (let bx = 18; bx <= 76; bx += 7) {
    fillBox(g, bx, 38, wz1 - 2, bx + 2, 40, 95, cedarTimber, 'timber');
  }
  // Thin sunshade terracotta-tiled lattice slats across porch top
  for (let sz = wz1 + 2; sz <= 90; sz += 5) {
    fillBox(g, 15, 41, sz, 77, 42, sz + 2, terracottaTile, 'tile');
  }
  // SIX hanging colored blown-glass lanterns anchored solidly into overhead cedar beams!
  // Center lanterns use chainLen=2 at yMount=40 so bottom finials stay strictly y>=31 above clearance box!
  const lanterns = [
    [18, 40, 86, 4, glassTurq],
    [25, 40, 83, 3, glassRuby],
    [32, 40, 90, 2, glassAmber],
    [53, 40, 90, 2, glassEmerald],
    [60, 40, 83, 2, glassTurq],
    [74, 40, 86, 4, glassRuby],
  ];
  for (const [lx, my, lz, clen, gfn] of lanterns) {
    drawBlownGlassLantern(g, lx, my, lz, clen, gfn, furnaceGlow, ironFn, brassFn);
  }

  // Jewel blown-glass display stand flanking left porch edge
  fillBox(g, 16, 4, 78, 24, 13, 88, adobeXY, 'plaster');
  fillBox(g, 15, 14, 77, 25, 15, 89, turqGlaze, 'glaze');
  drawAmphora(g, 20, 16, 80, 7, 2.2, glassAmber, 'glass', brassFn, 'brass', false);
  drawAmphora(g, 20, 16, 86, 8, 2.4, cobaltGlaze, 'glaze', brassFn, 'brass', false);

  // ---------------------------------------------------------------------------
  // 4. Vaulted Turquoise-Ribbed Glory-Hole Annealing Dome (`kcx = 101, kcz = 46`)
  // ---------------------------------------------------------------------------
  const kcx = 101;
  const kcz = 46;
  // Sandstone furnace terrace apron
  fillCylinder(g, kcx, kcz, 2, 4, 21.5, sandstone, 'stone');
  // Vaulted adobe flue tunnel connecting dome firmly to east studio wall
  fillBox(g, 76, 4, 36, 90, 30, 56, adobeXY, 'plaster');
  fillBox(g, 76, 31, 38, 89, 34, 54, turqGlaze, 'glaze');

  // Lower cylindrical sandstone furnace base drum (`y = 4..26`) banded with brass & iron
  fillCylinder(g, kcx, kcz, 4, 26, 18.5, sandstone, 'stone');
  fillCylinder(g, kcx, kcz, 25, 27, 19.2, turqGlaze, 'glaze', 16.5);
  // Sweeping multi-tiered vaulted adobe dome (`y = 28..76`) with radial turquoise tile ribs!
  for (let y = 28; y <= 76; y += 1) {
    const t = (y - 28) / (76 - 28);
    // Authentic pointed Sultanate ogee-dome silhouette!
    const bulge = Math.sin((1 - t) * Math.PI * 0.56);
    const r = 6.5 + (18.5 - 6.5) * Math.pow(Math.max(0, bulge), 0.72);
    // Smooth warm ochre adobe dome body with crisp 8-way turquoise glazed meridian ribs!
    fillCylinder(g, kcx, kcz, y, y, r, adobeXY, 'plaster');
    const rOuter = r + 0.55;
    for (let i = 0; i < 8; i += 1) {
      const ang = (i * Math.PI) / 4;
      const rx = Math.round(kcx + Math.cos(ang) * rOuter);
      const rz = Math.round(kcz + Math.sin(ang) * rOuter);
      fillBox(g, rx, y, rz, rx + 1, y, rz + 1, turqGlaze, 'glaze');
    }
  }
  // Tapered furnace vent collar rising to iconic brass crescent finial (`y = 112..113`, 5.70m!)
  fillCylinder(g, kcx, kcz, 76, 92, 6.2, adobeXY, 'plaster');
  fillCylinder(g, kcx, kcz, 93, 96, 7.2, turqGlaze, 'glaze');
  fillCylinder(g, kcx, kcz, 97, 99, 5.2, brassFn, 'brass');
  drawBeam6(g, kcx, 99, kcz, kcx, 111, kcz, brassFn, 'brass', 1, 0, 1);
  // Stylized solid brass crescent crowning finial (`y = 104..113`, even-odd pinned at `112..113`!)
  fillBox(g, kcx - 3, 106, kcz, kcx + 4, 108, kcz + 1, brassFn, 'brass');
  fillBox(g, kcx - 4, 108, kcz, kcx - 2, 112, kcz + 1, brassFn, 'brass');
  fillBox(g, kcx + 3, 108, kcz, kcx + 5, 112, kcz + 1, brassFn, 'brass');
  fillBox(g, kcx - 1, 110, kcz - 1, kcx + 2, 113, kcz + 2, brassFn, 'brass');

  // Glowing Glory-Hole Furnace Mouth facing front (+Z) blazing amber-crimson-gold!
  fillBox(g, kcx - 10, 4, kcz + 13, kcx + 10, 26, kcz + 21, sandstone, 'stone');
  fillBox(g, kcx - 11, 24, kcz + 14, kcx + 11, 26, kcz + 22, turqGlaze, 'glaze');
  for (let y = 7; y <= 22; y += 1) {
    for (let x = kcx - 6; x <= kcx + 6; x += 1) {
      const ax = Math.abs(x - kcx);
      const inside = y <= 15 ? ax <= 6 : (ax * ax) / 36 + ((y - 15) * (y - 15)) / 49 <= 1.0;
      if (inside) g.clearBox(x, y, kcz + 12, x, y, kcz + 23);
    }
  }
  // Radiant molten glory-hole heat chamber deep inside mouth (`emissive_rune` — NOT fluid!)
  fillBox(g, kcx - 6, 6, kcz + 10, kcx + 6, 20, kcz + 15, furnaceGlow, 'emissive_rune');
  // Small projecting marvering slab shelf right before mouth
  fillBox(g, kcx - 7, 4, kcz + 20, kcx + 7, 6, kcz + 24, courtAshlar, 'ashlar');

  // ---------------------------------------------------------------------------
  // 5. Dry Quench Trough & Iron Blowpipe Rack (`z = 74..94`)
  // ---------------------------------------------------------------------------
  // Dry sandstone quench trough (`dryShell: true, initialMass: 0`!)
  drawDryRectBasin(g, 92, 2, 74, 106, 86, 10, sandstone, 'stone', turqGlaze, 'glaze', ironFn);
  // Wrought-iron Blowpipe Rack holding 5 long blowpipes tipped with glowing molten gathers!
  fillBox(g, 111, 2, 74, 113, 18, 76, ironFn, 'iron');
  fillBox(g, 123, 2, 74, 125, 18, 76, ironFn, 'iron');
  fillBox(g, 110, 15, 74, 126, 16, 76, ironFn, 'iron');
  fillBox(g, 110, 4, 77, 126, 5, 81, cedarTimber, 'timber');
  for (let i = 0; i < 5; i += 1) {
    const px = 112 + i * 3;
    // Angled iron blowpipe shaft seated on wooden rest & leaning securely against iron crossbar
    drawBeam6(g, px, 5, 80, px, 23, 73, ironFn, 'iron', 0, 0, 1);
    // Brass mouthpiece collar at top
    fillBox(g, px, 23, 73, px + 1, 24, 74, brassFn, 'brass');
    // Glowing amber glass gather knob on bottom tip!
    if (i % 2 === 0) {
      fillBox(g, px, 5, 79, px + 1, 7, 81, furnaceGlow, 'emissive_rune');
    } else {
      fillBox(g, px, 5, 79, px + 1, 7, 81, i === 1 ? glassTurq : glassRuby, 'glass');
    }
  }
  // Stacked desert palm/olive fuel crate on courtyard edge
  fillBox(g, 118, 2, 54, 126, 10, 66, cedarTimber, 'timber');
  drawAmphora(g, 122, 11, 60, 7, 2.2, glassTurq, 'glass', brassFn, 'brass', false);

  return g;
}

export function buildSurfaceSpans() {
  return Object.freeze([
    Object.freeze({
      id: `span_${entryId}_atelier_interior`,
      minX: -2.45,
      maxX: 0.25,
      minZ: -1.6,
      maxZ: 0.65,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_shopfront_veranda`,
      minX: -2.6,
      maxX: 0.4,
      minZ: 0.9,
      maxZ: 2.0,
      topY: 0.25,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
    Object.freeze({
      id: `span_${entryId}_furnace_apron`,
      minX: 0.65,
      maxX: 2.75,
      minZ: -1.5,
      maxZ: 1.95,
      topY: 0.2,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'stone',
    }),
    Object.freeze({
      id: `span_${entryId}_sandy_entry`,
      minX: -1.9,
      maxX: -0.25,
      minZ: 2.0,
      maxZ: 2.6,
      topY: 0.1,
      bottomY: 0.0,
      normal: Object.freeze({ x: 0, y: 1, z: 0 }),
      walkable: true,
      material: 'ashlar',
    }),
  ]);
}

export const SURFACE_SPANS = buildSurfaceSpans();

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  return finishArtisanHandle(entryId, g, ctx, {
    biomeId: BIOME_ID,
    canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
    atlasBeltId: ATLAS_BELT_ID,
    polityId: POLITY_ID,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    aoStrength: 1.0,
    heightGroundShade: 0.1,
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export const entry = Object.freeze({
  id: entryId,
  name: '日尖琉璃穹炉工坊',
  nameEn: "Sunspire Glassblower's Dome-Furnace Atelier",
  biomeId: BIOME_ID,
  canonicalSubBiomeId: CANONICAL_SUB_BIOME_ID,
  atlasBeltId: ATLAS_BELT_ID,
  polityId: POLITY_ID,
  voxelSizeMeters: VOXEL_SIZE_METERS,
  materialKeys: MATERIAL_KEYS,
  surfaceSpans: SURFACE_SPANS,
  fluidContainers,
  forbidStaticWater: true,
  buildVisual,
  build,
});

export default entry;
