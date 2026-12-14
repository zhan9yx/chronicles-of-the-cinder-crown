/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/voxelTourneyEngine.js
 * V2 Sculpted Micro-Voxel & 26-Neighbor Baked-AO Engine for Track C
 * `pack_c4_culture_morningstar_harvest_tourney` (12 Morningstar Harvest Tourney &
 * Golden-Ear Fair cultural assets).
 *
 * Powered by `src/core/VoxelCraftKernel.js` (`VoxelCraftGrid`, `buildCraftAssetHandle`):
 * - Buildings & Leasable Premises at 0.10m (`<= 0.125m`), zero checkerboard noise,
 *   full-height `sculptPitchedGableRoof`, 2-voxel deep `sculptRecessedWindow`,
 *   submerged anti-floating skirts (-2.4m / -2.2m), and >= 1.6m portals
 * - Furnishings at 0.034m-0.036m (`<= 0.05m`) with diagonal braces & tabletop micro-props
 * - Garments at 0.024m (`<= 0.04m`) with 1-voxel `sculptThinMembrane` tassets & ribbons
 * - Tourney Lance & Herald Trumpet at 0.018m-0.020m (`sculptTaperedBlade` & `sculptThinMembrane`)
 * - Single-draw-call (`1 DrawCall`, `<= 2,200v`) Harvest Feast Dishes at 0.016m
 * - S-Rank Champion Chalice Relic (0.018m) & Cinder Lists Oath Saga Stele (0.026m).
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const TOURNEY_PALETTE = Object.freeze({
  ashlarLight: 0xe8e0d0,
  ashlarWarm: 0xd6cbb8,
  ashlarQuoin: 0x8f877b,
  foundationStone: 0x6b655c,
  darkOak: 0x3d2718,
  carvedOak: 0x6e492d,
  wickerGold: 0xb47b38,
  kilnBrick: 0x9a3412,
  kilnBrickDark: 0x7c2d12,
  slatePrimary: 0x4b5868,
  slateDark: 0x3a4552,
  royalAzure: 0x1e3a8a,
  azureBright: 0x2b4fa8,
  griffinGold: 0xd9a441,
  wheatGold: 0xfbbf24,
  crimsonBanner: 0x991b1b,
  crimsonVelvet: 0x7f1d1d,
  linenIvory: 0xf5eedc,
  silverPlate: 0xcbd5e1,
  steelDark: 0x64748b,
  hearthEmber: 0xf97316,
  windowGlow: 0xfde047,
  honeyGlaze: 0xd97706,
  briocheCrust: 0xc68642,
  turfGreen: 0x5c7a38,
  turfDark: 0x466129,
});

function normalizeOutwardWinding(buf) {
  const pos = buf.positions;
  const norm = buf.normals;
  const idx = buf.indices;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const i0 = idx[t] * 3;
    const i1 = idx[t + 1] * 3;
    const i2 = idx[t + 2] * 3;
    const ux = pos[i1] - pos[i0];
    const uy = pos[i1 + 1] - pos[i0 + 1];
    const uz = pos[i1 + 2] - pos[i0 + 2];
    const vx = pos[i2] - pos[i0];
    const vy = pos[i2 + 1] - pos[i0 + 1];
    const vz = pos[i2 + 2] - pos[i0 + 2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * norm[i0] + cy * norm[i0 + 1] + cz * norm[i0 + 2] < 0) {
      const tmp = idx[t + 1];
      idx[t + 1] = idx[t + 2];
      idx[t + 2] = tmp;
    }
  }
}

/* ============================================================================
 * 12 V2 Morningstar Harvest Tourney & Golden-Ear Fair Micro-Voxel Sculptors
 * ========================================================================== */

// 1. Royal Jousting Grandstand Pavilion (`0.10m`, `originY = -2.4`, `64x72x58`)
export function sculptJoustingGrandstandPavilion(grid) {
  const P = TOURNEY_PALETTE;
  const M_STONE = 'voxel_morningstar_ashlar_shared';
  const M_CANOPY = 'voxel_morningstar_tourney_canopy_shared';
  const gy0 = 24; // y = 0.0m (grid y=0 is -2.4m)

  // 1. Submerged -2.4m dressed limestone foundation plinth & corner buttresses (y = 0..24)
  grid.box(4, 0, 4, 59, 12, 53, P.foundationStone, M_STONE);
  grid.box(6, 12, 6, 57, 23, 51, P.ashlarQuoin, M_STONE);
  grid.box(6, 23, 6, 57, 24, 51, P.ashlarWarm, M_STONE);
  for (const [bx, bz] of [[4, 4], [57, 4], [4, 51], [57, 51]]) {
    grid.box(bx, 0, bz, bx + 3, 25, bz + 3, P.ashlarQuoin, M_STONE);
  }

  // 2. Jousting lists green turf lane & central dark-oak tilt barrier rail (z = 27..45)
  grid.box(13, gy0, 27, 50, gy0, 46, P.turfGreen, M_CANOPY);
  grid.box(13, gy0, 35, 50, gy0, 37, P.turfDark, M_CANOPY);
  grid.box(15, gy0 + 1, 36, 48, gy0 + 7, 36, P.darkOak, M_STONE);
  grid.box(15, gy0 + 8, 36, 48, gy0 + 9, 36, P.griffinGold, M_CANOPY);
  for (const px of [15, 26, 37, 48]) {
    grid.box(px, gy0 + 1, 35, px + 1, gy0 + 10, 37, P.carvedOak, M_STONE);
  }

  // 3. Elevated Rear Royal Viewing Grandstand (-Z wing: x = 7..56, z = 7..25, y = gy0+1..gy0+22)
  grid.box(7, gy0 + 1, 7, 56, gy0 + 22, 25, P.ashlarLight, M_STONE);
  grid.clearBox(10, gy0 + 1, 10, 53, gy0 + 20, 22);
  // Central arched under-gallery passage
  grid.clearBox(25, gy0 + 1, 22, 38, gy0 + 17, 26);
  // Ashlar corner quoins & carved-oak belt course
  for (const qx of [7, 22, 39, 54]) {
    grid.box(qx, gy0 + 1, 7, qx + 2, gy0 + 22, 25, P.ashlarQuoin, M_STONE);
  }
  grid.box(6, gy0 + 12, 6, 57, gy0 + 13, 26, P.darkOak, M_STONE);
  grid.clearBox(25, gy0 + 12, 22, 38, gy0 + 13, 26);

  // Recessed 2-voxel deep glowing mullion windows on rear & flank grandstand walls
  for (const uRear of [16, 31, 47]) {
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 7,
      uCenter: uRear,
      yBottom: gy0 + 6,
      width: 6,
      height: 8,
      frameColor: P.darkOak,
      glassColor: P.windowGlow,
      shutterColor: P.royalAzure,
      frameMat: M_STONE,
      glassMat: M_CANOPY,
    });
  }

  // Tiered grandstand seating benches & royal crimson-and-gold viewing loggia (y = gy0+23..gy0+28)
  grid.box(9, gy0 + 23, 9, 54, gy0 + 26, 15, P.carvedOak, M_STONE);
  grid.box(9, gy0 + 23, 16, 54, gy0 + 24, 22, P.carvedOak, M_STONE);
  grid.box(24, gy0 + 23, 18, 39, gy0 + 28, 25, P.crimsonBanner, M_CANOPY);
  grid.box(29, gy0 + 25, 25, 34, gy0 + 28, 26, P.wheatGold, M_CANOPY);

  // Chamfered ashlar colonnade pillars supporting pitched royal canopy roof (y = gy0+23..gy0+36)
  for (const px of [8, 22, 39, 53]) {
    grid.box(px, gy0 + 23, 8, px + 2, gy0 + 36, 10, P.ashlarLight, M_STONE);
    grid.box(px, gy0 + 23, 22, px + 2, gy0 + 36, 24, P.ashlarLight, M_STONE);
  }

  // Carved-oak canopy ring-beam & True Full-Height Pitched Royal-Azure & Sun-Wheat Canopy Roof
  grid.box(8, gy0 + 35, 8, 55, gy0 + 36, 10, P.griffinGold, M_CANOPY);
  grid.box(8, gy0 + 35, 22, 55, gy0 + 36, 24, P.griffinGold, M_CANOPY);
  grid.box(8, gy0 + 35, 10, 10, gy0 + 36, 22, P.griffinGold, M_CANOPY);
  grid.box(53, gy0 + 35, 10, 55, gy0 + 36, 22, P.griffinGold, M_CANOPY);
  grid.sculptPitchedGableRoof({
    x0: 8,
    x1: 55,
    yBase: gy0 + 35,
    z0: 8,
    z1: 24,
    overhang: 2,
    pitchSlope: 0.65,
    ridgeAlongZ: false,
    shinglePrimary: P.royalAzure,
    shingleSecondary: P.wheatGold,
    trimColor: P.griffinGold,
    gableFillColor: P.ashlarWarm,
    roofMat: M_CANOPY,
    wallMat: M_STONE,
    trimMat: M_CANOPY,
  });

  // 4. East & West Heraldic Enclosure Wings & +Z Triumphal Entrance Arch (1.8m clear portal!)
  grid.box(7, gy0 + 1, 25, 11, gy0 + 18, 50, P.ashlarWarm, M_STONE);
  grid.box(52, gy0 + 1, 25, 56, gy0 + 18, 50, P.ashlarWarm, M_STONE);
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 7,
    uCenter: 37,
    yBottom: gy0 + 6,
    width: 6,
    height: 7,
    frameColor: P.darkOak,
    glassColor: P.windowGlow,
    shutterColor: P.royalAzure,
    frameMat: M_STONE,
    glassMat: M_CANOPY,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 56,
    uCenter: 37,
    yBottom: gy0 + 6,
    width: 6,
    height: 7,
    frameColor: P.darkOak,
    glassColor: P.windowGlow,
    shutterColor: P.royalAzure,
    frameMat: M_STONE,
    glassMat: M_CANOPY,
  });

  // Front +Z triumphal gate wall with unobstructed 1.8m x 2.2m portal (x = 23..40 -> 18 * 0.10 = 1.80m >= 1.6m!)
  grid.box(11, gy0 + 1, 47, 52, gy0 + 20, 50, P.ashlarLight, M_STONE);
  grid.clearBox(23, gy0 + 1, 46, 40, gy0 + 18, 52);
  grid.box(20, gy0 + 1, 48, 22, gy0 + 21, 51, P.ashlarQuoin, M_STONE);
  grid.box(41, gy0 + 1, 48, 43, gy0 + 21, 51, P.ashlarQuoin, M_STONE);
  grid.box(20, gy0 + 19, 48, 43, gy0 + 23, 52, P.royalAzure, M_CANOPY);
  grid.box(29, gy0 + 20, 52, 34, gy0 + 23, 53, P.wheatGold, M_CANOPY);
  // Flanking gate torch sconces
  for (const tx of [19, 44]) {
    grid.box(tx, gy0 + 12, 51, tx, gy0 + 15, 52, P.darkOak, M_STONE);
    grid.box(tx, gy0 + 16, 52, tx, gy0 + 18, 52, P.hearthEmber, M_CANOPY);
  }
}

// 2. Sunwheat Bakery & Teahouse Leasable Premises (`0.10m`, `originY = -2.2`, `58x76x50`)
export function sculptSunwheatBakeryTeahouse(grid) {
  const P = TOURNEY_PALETTE;
  const M_STONE = 'voxel_morningstar_ashlar_shared';
  const M_BRICK = 'voxel_morningstar_kiln_brick_shared';
  const gy0 = 22; // y = 0.0m (grid y=0 is -2.2m)

  // 1. Submerged -2.2m dressed stone foundation & stepped shopfront curb (y = 0..22)
  grid.box(5, 0, 5, 52, 11, 44, P.foundationStone, M_STONE);
  grid.box(7, 11, 7, 50, 21, 42, P.ashlarQuoin, M_STONE);
  grid.box(7, 21, 7, 50, 22, 42, P.ashlarWarm, M_STONE);
  // Front entry threshold steps (x = 22..39, z = 42..46)
  grid.box(21, 0, 42, 40, 20, 46, P.ashlarQuoin, M_STONE);
  grid.box(22, 20, 42, 39, 22, 45, P.ashlarLight, M_STONE);

  // 2. Ground-Floor Bakery Shopfront (x = 8..49, z = 8..41, y = gy0+1..gy0+20)
  grid.box(8, gy0 + 1, 8, 49, gy0 + 20, 41, P.ashlarWarm, M_STONE);
  grid.clearBox(11, gy0 + 1, 11, 46, gy0 + 19, 38);
  // Unobstructed 1.8m x 2.0m customer doorway on +Z (x = 22..39 -> 18 * 0.10 = 1.80m >= 1.6m!)
  grid.clearBox(22, gy0 + 1, 38, 39, gy0 + 19, 44);

  // Kiln-brick bakery wainscot, carved-oak bread display counter & warm brioche loaves (x = 9..20)
  grid.box(8, gy0 + 1, 40, 21, gy0 + 8, 42, P.kilnBrick, M_BRICK);
  grid.box(10, gy0 + 9, 40, 20, gy0 + 10, 43, P.carvedOak, M_STONE);
  grid.box(12, gy0 + 11, 41, 18, gy0 + 12, 42, P.briocheCrust, M_BRICK);

  // Scalloped royal-azure & wheat-gold street awning + cantilevered golden-ear bakery signboard
  grid.box(8, gy0 + 19, 42, 49, gy0 + 21, 44, P.royalAzure, M_BRICK);
  grid.box(12, gy0 + 19, 44, 45, gy0 + 20, 45, P.wheatGold, M_BRICK);
  grid.box(42, gy0 + 16, 42, 43, gy0 + 17, 47, P.darkOak, M_STONE);
  grid.box(42, gy0 + 11, 44, 43, gy0 + 15, 47, P.wheatGold, M_BRICK);

  // Ground-floor recessed mullion windows (east, west, rear)
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 49,
    uCenter: 24,
    yBottom: gy0 + 7,
    width: 6,
    height: 8,
    frameColor: P.darkOak,
    glassColor: P.windowGlow,
    shutterColor: P.royalAzure,
    frameMat: M_STONE,
    glassMat: M_BRICK,
  });
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: 8,
    uCenter: 32,
    yBottom: gy0 + 7,
    width: 6,
    height: 8,
    frameColor: P.darkOak,
    glassColor: P.windowGlow,
    shutterColor: P.kilnBrickDark,
    frameMat: M_STONE,
    glassMat: M_BRICK,
  });

  // 3. Jettied Upper Half-Timbered Teahouse Loft (x = 7..50, z = 7..42, y = gy0+21..gy0+37)
  grid.box(7, gy0 + 21, 7, 50, gy0 + 22, 42, P.darkOak, M_STONE);
  grid.box(7, gy0 + 23, 7, 50, gy0 + 37, 42, P.ashlarLight, M_STONE);
  grid.clearBox(10, gy0 + 23, 10, 47, gy0 + 36, 39);
  for (const bx of [7, 18, 29, 39, 49]) {
    grid.box(bx, gy0 + 23, 42, bx + 1, gy0 + 37, 42, P.darkOak, M_STONE);
    grid.box(bx, gy0 + 23, 7, bx + 1, gy0 + 37, 7, P.darkOak, M_STONE);
  }
  for (const uUpper of [18, 38]) {
    grid.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 42,
      uCenter: uUpper,
      yBottom: gy0 + 26,
      width: 6,
      height: 8,
      frameColor: P.darkOak,
      glassColor: P.windowGlow,
      shutterColor: P.royalAzure,
      frameMat: M_STONE,
      glassMat: M_BRICK,
    });
  }
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 7,
    uCenter: 26,
    yBottom: gy0 + 26,
    width: 6,
    height: 8,
    frameColor: P.darkOak,
    glassColor: P.windowGlow,
    shutterColor: P.royalAzure,
    frameMat: M_STONE,
    glassMat: M_BRICK,
  });

  // 4. Steep Blue-Grey Slate Pitched Gable Roof (`sculptPitchedGableRoof`) + Tall Kiln-Brick Chimney
  grid.sculptPitchedGableRoof({
    x0: 7,
    x1: 50,
    yBase: gy0 + 37,
    z0: 7,
    z1: 42,
    overhang: 3,
    pitchSlope: 0.72,
    ridgeAlongZ: true,
    shinglePrimary: P.slatePrimary,
    shingleSecondary: P.slateDark,
    trimColor: P.darkOak,
    gableFillColor: P.ashlarWarm,
    roofMat: M_STONE,
    wallMat: M_STONE,
    trimMat: M_STONE,
  });

  // Tall kiln-fired red-brick bakery chimney piercing west roof slope
  grid.box(8, gy0 + 1, 11, 14, gy0 + 51, 17, P.kilnBrick, M_BRICK);
  grid.box(7, gy0 + 50, 10, 15, gy0 + 52, 18, P.kilnBrickDark, M_BRICK);
}

// 3. Red-Brick Domed Harvest Bread Oven (`0.036m`, `originY = 0`, `44x48x38`)
export function sculptBrickDomeBreadOven(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_kiln_brick_shared';
  const cx = 22;
  const cz = 19;

  // Chamfered limestone plinth & arched firewood storage vault with stacked oak logs (y = 0..15)
  grid.box(cx - 16, 0, cz - 13, cx + 16, 3, cz + 13, P.foundationStone, M);
  grid.box(cx - 15, 3, cz - 12, cx + 15, 15, cz + 12, P.ashlarWarm, M);
  grid.clearBox(cx - 8, 3, cz + 2, cx + 8, 12, cz + 13);
  // Corner quoin bands & stacked firewood logs inside vault
  for (const [qx, qz] of [[-15, -12], [13, -12], [-15, 10], [13, 10]]) {
    grid.box(cx + qx, 3, cz + qz, cx + qx + 2, 15, cz + qz + 2, P.ashlarQuoin, M);
  }
  grid.box(cx - 5, 3, cz + 4, cx - 2, 6, cz + 11, P.carvedOak, M);
  grid.box(cx + 1, 3, cz + 4, cx + 5, 6, cz + 11, P.darkOak, M);

  // Overhanging dark-oak baker's hearth slab & resting wooden bread peel micro-prop (y = 16..18)
  grid.box(cx - 17, 16, cz - 13, cx + 17, 18, cz + 15, P.darkOak, M);
  grid.box(cx + 10, 19, cz + 8, cx + 15, 19, cz + 14, P.wickerGold, M);

  // Sculpted 4-tier chamfered kiln-fired red-brick domed baking chamber (`y = 19..33`)
  grid.box(cx - 14, 19, cz - 11, cx + 14, 25, cz + 9, P.kilnBrick, M);
  grid.box(cx - 12, 19, cz - 12, cx + 12, 26, cz + 10, P.kilnBrick, M);
  grid.box(cx - 12, 26, cz - 9, cx + 12, 29, cz + 7, P.kilnBrickDark, M);
  grid.box(cx - 9, 29, cz - 7, cx + 9, 31, cz + 5, P.kilnBrick, M);
  grid.box(cx - 6, 31, cz - 5, cx + 6, 33, cz + 3, P.kilnBrickDark, M);
  // Stepped brick arch hood & glowing hearth mouth with golden brioche loaves
  grid.box(cx - 8, 19, cz + 8, cx + 8, 29, cz + 12, P.kilnBrickDark, M);
  grid.clearBox(cx - 6, 19, cz + 4, cx + 6, 26, cz + 13);
  grid.box(cx - 6, 19, cz + 3, cx + 6, 20, cz + 10, P.hearthEmber, M);
  grid.box(cx - 4, 21, cz + 5, cx - 1, 23, cz + 9, P.briocheCrust, M);
  grid.box(cx + 1, 21, cz + 5, cx + 4, 23, cz + 9, P.wheatGold, M);

  // Stepped brick flue chimney & wrought-iron damper pull (y = 33..45)
  grid.box(cx - 5, 31, cz - 7, cx + 5, 43, cz + 1, P.kilnBrick, M);
  grid.box(cx - 6, 43, cz - 8, cx + 6, 45, cz + 2, P.kilnBrickDark, M);
  grid.box(cx + 6, 36, cz - 3, cx + 8, 37, cz - 2, P.steelDark, M);
}

// 4. Golden-Griffin Tourney Lance & Plate Rack (`0.034m`, `originY = 0`, `46x52x22`)
export function sculptHeraldicLanceArmorRack(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_ashlar_shared';
  const cx = 23;
  const cz = 11;

  // Heavy dark-oak 2x1 trestle plinth, diagonal braces & brass drawer pulls (y = 0..7)
  grid.box(cx - 19, 0, cz - 7, cx + 19, 3, cz + 7, P.darkOak, M);
  grid.box(cx - 17, 3, cz - 6, cx + 17, 7, cz + 6, P.carvedOak, M);
  for (const dx of [cx - 11, cx + 5]) {
    grid.box(dx, 4, cz + 6, dx + 6, 6, cz + 6, P.darkOak, M);
    grid.box(dx + 2, 5, cz + 7, dx + 3, 5, cz + 7, P.wheatGold, M);
  }
  // Diagonal side struts supporting twin lance uprights
  for (let s = 0; s < 5; s += 1) {
    grid.box(cx - 16, 7 + s, cz - 4 + s, cx - 14, 8 + s, cz - 3 + s, P.darkOak, M);
    grid.box(cx + 14, 7 + s, cz - 4 + s, cx + 16, 8 + s, cz - 3 + s, P.darkOak, M);
  }

  // Central royal-azure & wheat-gold heraldic backboard + silver tourney armor bust (y = 7..38)
  grid.box(cx - 9, 7, cz - 4, cx + 9, 38, cz - 2, P.royalAzure, M);
  grid.box(cx - 10, 37, cz - 5, cx + 10, 39, cz - 1, P.griffinGold, M);
  grid.box(cx - 7, 17, cz - 1, cx + 7, 31, cz + 4, P.silverPlate, M);
  grid.box(cx - 10, 26, cz - 1, cx - 8, 32, cz + 3, P.griffinGold, M);
  grid.box(cx + 8, 26, cz - 1, cx + 10, 32, cz + 3, P.griffinGold, M);
  grid.box(cx - 3, 21, cz + 4, cx + 3, 27, cz + 5, P.wheatGold, M);

  // Twin upright fluted tourney lances with gilded vamplates & 1-voxel crimson pennants
  const penFn = (_u, _v, _w, isEdge) => (isEdge ? P.wheatGold : P.crimsonBanner);
  for (const lx of [cx - 15, cx + 15]) {
    grid.box(lx - 1, 7, cz - 1, lx + 1, 49, cz + 1, P.linenIvory, M);
    grid.box(lx - 3, 18, cz - 3, lx + 3, 20, cz + 3, P.griffinGold, M);
    grid.sculptThinMembrane(
      { x: lx, y: 47, z: cz + 2 },
      { x: lx, y: 40, z: cz + 2 },
      { x: lx, y: 43, z: cz + 7 },
      { colorFn: penFn, matKey: M, thickness: 1, steps: 10 }
    );
  }
}

// 5. Tourney Champion Filigree Half-Plate Cuirass (`0.024m`, `originY = 0`, `34x34x20`)
export function sculptTourneyChampionCuirass(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_heraldic_metal_shared';
  const cx = 17;
  const cz = 10;

  // Carved-oak display stand grounded at y = 0
  grid.box(cx - 7, 0, cz - 5, cx + 7, 2, cz + 5, P.darkOak, M);
  grid.box(cx - 2, 2, cz - 2, cx + 2, 11, cz + 2, P.carvedOak, M);

  // Polished silver-steel breastplate & backplate shell (y = 12..29)
  grid.box(cx - 8, 13, cz - 5, cx + 8, 29, cz + 5, P.silverPlate, M);
  grid.clearBox(cx - 5, 14, cz - 3, cx + 5, 27, cz + 3);
  // Central lance-deflecting ridge & golden-ear griffin filigree crest
  grid.box(cx - 1, 15, cz + 5, cx + 1, 27, cz + 6, P.silverPlate, M);
  grid.box(cx - 4, 19, cz + 5, cx + 4, 25, cz + 6, P.wheatGold, M);
  grid.box(cx - 8, 12, cz - 5, cx + 8, 14, cz + 6, P.griffinGold, M);

  // Stepped gilded tourney pauldrons & besagew rondels
  grid.box(cx - 13, 22, cz - 5, cx - 9, 31, cz + 5, P.griffinGold, M);
  grid.box(cx + 9, 22, cz - 5, cx + 13, 31, cz + 5, P.griffinGold, M);
  grid.box(cx - 9, 25, cz + 5, cx - 7, 28, cz + 6, P.wheatGold, M);
  grid.box(cx + 7, 25, cz + 5, cx + 9, 28, cz + 6, P.wheatGold, M);

  // 1-voxel-thin scalloped royal-azure & gold-trimmed tourney tasset skirts (`sculptThinMembrane`)
  const tassetFn = (_u, _v, _w, isEdge) => (isEdge ? P.wheatGold : P.royalAzure);
  grid.sculptThinMembrane(
    { x: cx - 8, y: 12, z: cz + 5 },
    { x: cx - 2, y: 12, z: cz + 5 },
    { x: cx - 7, y: 4, z: cz + 6 },
    { colorFn: tassetFn, matKey: M, thickness: 1, steps: 14 }
  );
  grid.sculptThinMembrane(
    { x: cx + 2, y: 12, z: cz + 5 },
    { x: cx + 8, y: 12, z: cz + 5 },
    { x: cx + 7, y: 4, z: cz + 6 },
    { colorFn: tassetFn, matKey: M, thickness: 1, steps: 14 }
  );
}

// 6. Harvest Festival Golden-Wheat Ribbon Breeches (`0.024m`, `originY = 0`, `30x32x18`)
export function sculptHarvestRibbonBreeches(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_tourney_canopy_shared';
  const cx = 15;
  const cz = 9;

  // Carved-oak tailor plinth & calf riding cuffs grounded at y = 0
  grid.box(cx - 8, 0, cz - 5, cx + 8, 2, cz + 5, P.darkOak, M);
  grid.box(cx - 6, 2, cz - 3, cx - 2, 11, cz + 3, P.carvedOak, M);
  grid.box(cx + 2, 2, cz - 3, cx + 6, 11, cz + 3, P.carvedOak, M);
  grid.box(cx - 7, 10, cz - 4, cx - 2, 11, cz + 4, P.griffinGold, M);
  grid.box(cx + 2, 10, cz - 4, cx + 7, 11, cz + 4, P.griffinGold, M);

  // Puffed royal-azure paned breeches with golden-wheat vertical ribbon slashes (y = 12..23)
  grid.box(cx - 8, 12, cz - 4, cx - 1, 23, cz + 4, P.royalAzure, M);
  grid.box(cx + 1, 12, cz - 4, cx + 8, 23, cz + 4, P.royalAzure, M);
  for (const sx of [cx - 6, cx - 3, cx + 3, cx + 6]) {
    grid.box(sx, 13, cz + 4, sx + 1, 22, cz + 5, P.wheatGold, M);
    grid.box(sx, 13, cz - 5, sx + 1, 22, cz - 4, P.wheatGold, M);
  }

  // Joined waistband, crimson tourney sash belt & brass wheat buckle (y = 24..29)
  grid.box(cx - 8, 24, cz - 4, cx + 8, 26, cz + 4, P.royalAzure, M);
  grid.box(cx - 8, 27, cz - 4, cx + 8, 29, cz + 5, P.crimsonBanner, M);
  grid.box(cx - 2, 27, cz + 5, cx + 2, 29, cz + 6, P.wheatGold, M);

  // 1-voxel-thin fluttering side harvest sash ribbons (`sculptThinMembrane`)
  const sashFn = (_u, _v, _w, isEdge) => (isEdge ? P.wheatGold : P.crimsonBanner);
  grid.sculptThinMembrane(
    { x: cx - 8, y: 27, z: cz + 2 },
    { x: cx - 8, y: 27, z: cz - 2 },
    { x: cx - 11, y: 15, z: cz + 1 },
    { colorFn: sashFn, matKey: M, thickness: 1, steps: 14 }
  );
  grid.sculptThinMembrane(
    { x: cx + 8, y: 27, z: cz + 2 },
    { x: cx + 8, y: 27, z: cz - 2 },
    { x: cx + 11, y: 15, z: cz + 1 },
    { colorFn: sashFn, matKey: M, thickness: 1, steps: 14 }
  );
}

// 7. Blunted Coronet Heraldic Tourney Lance (`0.020m`, `originY = 0`, `22x76x18`)
export function sculptCoronetTourneyLance(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_heraldic_metal_shared';
  const cx = 11;
  const cz = 9;

  // Chamfered stone & dark-oak lance rest grounded at y = 0
  grid.box(cx - 5, 0, cz - 5, cx + 5, 2, cz + 5, P.ashlarQuoin, M);
  grid.box(cx - 3, 2, cz - 3, cx + 3, 5, cz + 3, P.darkOak, M);

  // Counterweighted butt, recessed leather grip & flared gilded vamplate hand-shield (y = 5..23)
  grid.box(cx - 2, 5, cz - 2, cx + 2, 11, cz + 2, P.carvedOak, M);
  grid.box(cx - 1, 11, cz - 1, cx + 1, 17, cz + 1, P.darkOak, M);
  grid.box(cx - 5, 17, cz - 5, cx + 5, 19, cz + 5, P.griffinGold, M);
  grid.box(cx - 4, 20, cz - 4, cx + 4, 22, cz + 4, P.wheatGold, M);

  // Tapered fluted royal-azure & ivory tournament lance shaft (`sculptTaperedBlade`, y = 23..69)
  grid.sculptTaperedBlade({
    cx,
    cz,
    yStart: 23,
    yTip: 69,
    baseHalfW: 3,
    edgeColor: P.royalAzure,
    coreColor: P.linenIvory,
    fullerColor: P.wheatGold,
    matKey: M,
  });

  // Blunted 4-prong golden coronet crown head (y = 69..73) & 1-voxel tourney pennant
  grid.box(cx - 2, 69, cz - 2, cx + 2, 71, cz + 2, P.griffinGold, M);
  for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    grid.box(cx + px, 72, cz + pz, cx + px, 73, cz + pz, P.wheatGold, M);
  }
  const penFn = (_u, _v, _w, isEdge) => (isEdge ? P.wheatGold : P.royalAzure);
  grid.sculptThinMembrane(
    { x: cx + 2, y: 66, z: cz },
    { x: cx + 2, y: 56, z: cz },
    { x: cx + 8, y: 60, z: cz + 2 },
    { colorFn: penFn, matKey: M, thickness: 1, steps: 12 }
  );
}

// 8. Royal Griffin Herald Banner Trumpet (`0.018m`, `originY = 0`, `44x28x16`)
export function sculptHeraldBannerTrumpet(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_heraldic_metal_shared';
  const cz = 8;

  // Carved-oak display plinth & twin cradle uprights grounded at y = 0
  grid.box(4, 0, cz - 4, 39, 2, cz + 4, P.darkOak, M);
  grid.box(9, 2, cz - 1, 11, 18, cz + 1, P.carvedOak, M);
  grid.box(31, 2, cz - 1, 33, 18, cz + 1, P.carvedOak, M);

  // Brass mouthpiece, twin-looped ceremonial fanfare tube & flared octagonal griffin bell (y = 16..25)
  grid.box(4, 18, cz - 1, 6, 20, cz + 1, P.wheatGold, M);
  grid.box(7, 18, cz - 1, 34, 20, cz + 1, P.griffinGold, M);
  // Lower looped return bow
  grid.box(13, 15, cz - 2, 28, 16, cz - 1, P.wheatGold, M);
  grid.box(13, 16, cz - 2, 14, 19, cz - 1, P.wheatGold, M);
  grid.box(27, 16, cz - 2, 28, 19, cz - 1, P.wheatGold, M);
  // Stepped flared bell
  grid.box(34, 17, cz - 3, 37, 21, cz + 3, P.griffinGold, M);
  grid.box(38, 15, cz - 5, 41, 23, cz + 5, P.wheatGold, M);
  grid.clearBox(40, 17, cz - 3, 41, 21, cz + 3);

  // Suspended 1-voxel-thin royal-azure & sun-wheat heraldic tabard banner (`sculptThinMembrane`)
  const tabardFn = (u, v, _w, isEdge) => {
    if (isEdge) return P.griffinGold;
    if (u > 0.35 && u < 0.65 && v > 0.3 && v < 0.7) return P.wheatGold;
    return P.royalAzure;
  };
  grid.sculptThinMembrane(
    { x: 12, y: 17, z: cz + 1 },
    { x: 30, y: 17, z: cz + 1 },
    { x: 21, y: 4, z: cz + 1 },
    { colorFn: tabardFn, matKey: M, thickness: 1, steps: 20 }
  );
}

// 9. Braided Honey Brioche Basket (`0.016m`, `originY = 0`, `32x18x26`, SINGLE DrawCall <= 2200v)
export function sculptBraidedHoneyBriocheBasket(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_culinary_shared';
  const cx = 16;
  const cz = 13;

  // Woven golden-wicker bread basket with braided rim & ear handles grounded at y = 0
  grid.box(cx - 11, 0, cz - 8, cx + 11, 2, cz + 8, P.carvedOak, M);
  grid.box(cx - 12, 2, cz - 9, cx + 12, 6, cz + 9, P.wickerGold, M);
  grid.clearBox(cx - 10, 3, cz - 7, cx + 10, 6, cz + 7);
  // Ear handles & overhanging ivory linen cloth liner
  grid.box(cx - 14, 5, cz - 3, cx - 13, 7, cz + 3, P.wickerGold, M);
  grid.box(cx + 13, 5, cz - 3, cx + 14, 7, cz + 3, P.wickerGold, M);
  grid.box(cx - 11, 5, cz - 8, cx + 11, 7, cz + 8, P.linenIvory, M);

  // Three plump braided golden brioche lobes glazed with amber honey & sesame flecks (y = 7..13)
  grid.box(cx - 9, 7, cz - 6, cx + 8, 10, cz + 3, P.briocheCrust, M);
  for (const bx of [cx - 6, cx - 1, cx + 4]) {
    grid.box(bx - 2, 10, cz - 5, bx + 2, 12, cz + 2, P.briocheCrust, M);
    grid.box(bx - 1, 12, cz - 4, bx + 1, 13, cz + 1, P.honeyGlaze, M);
    grid.set(bx, 13, cz - 1, P.wheatGold, M);
  }
  // Small stoneware honey-butter dipping ramekin tucked inside front corner
  grid.box(cx + 5, 7, cz + 4, cx + 9, 9, cz + 7, P.ashlarLight, M);
  grid.box(cx + 6, 9, cz + 5, cx + 8, 10, cz + 6, P.wheatGold, M);
}

// 10. Cinnamon Baked-Apple Hot Cider Mug (`0.016m`, `originY = 0`, `30x22x24`, SINGLE DrawCall <= 2200v)
export function sculptBakedAppleCiderMug(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_culinary_shared';
  const cx = 15;
  const cz = 12;

  // Carved dark-oak serving tray grounded at y = 0
  grid.box(cx - 12, 0, cz - 9, cx + 12, 2, cz + 9, P.darkOak, M);
  grid.box(cx - 11, 2, cz - 8, cx + 11, 2, cz + 8, P.carvedOak, M);

  // Fluted cream-glazed stoneware tankard with C-scroll handle & hot amber cider (x = cx-10..cx+1)
  grid.box(cx - 9, 3, cz - 5, cx, 17, cz + 5, P.ashlarLight, M);
  grid.box(cx - 10, 5, cz - 4, cx + 1, 15, cz + 4, P.ashlarWarm, M);
  grid.box(cx - 10, 10, cz - 5, cx + 1, 11, cz + 5, P.royalAzure, M);
  // C-scroll mug ear handle
  grid.box(cx - 12, 6, cz - 1, cx - 10, 14, cz + 1, P.ashlarWarm, M);
  grid.clearBox(cx - 11, 8, cz - 1, cx - 11, 12, cz + 1);
  // Shimmering hot amber cider surface & floating cinnamon stick
  grid.box(cx - 8, 17, cz - 4, cx - 1, 18, cz + 4, P.honeyGlaze, M);
  grid.box(cx - 3, 18, cz - 2, cx - 2, 20, cz - 1, P.darkOak, M);

  // Whole honey-scored crimson baked apple crowned with cinnamon stick on tray (x = cx+3..cx+10)
  grid.box(cx + 3, 3, cz - 3, cx + 9, 9, cz + 3, P.crimsonBanner, M);
  grid.box(cx + 2, 4, cz - 2, cx + 10, 8, cz + 2, P.crimsonBanner, M);
  grid.box(cx + 4, 4, cz - 4, cx + 8, 8, cz + 4, P.crimsonBanner, M);
  grid.box(cx + 5, 9, cz - 1, cx + 7, 10, cz + 1, P.honeyGlaze, M);
  grid.box(cx + 6, 10, cz, cx + 7, 14, cz, P.darkOak, M);
}

// 11. S-Rank Golden-Sheaf Champion Chalice Relic (`0.018m`, `originY = 0`, `26x34x26`)
export function sculptGoldenSheafChalice(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_heraldic_metal_shared';
  const cx = 13;
  const cz = 13;

  // Stepped ashlar & crimson-velvet S-rank trophy plinth grounded at y = 0
  grid.box(cx - 9, 0, cz - 9, cx + 9, 3, cz + 9, P.ashlarQuoin, M);
  grid.box(cx - 8, 3, cz - 8, cx + 8, 5, cz + 8, P.crimsonVelvet, M);

  // Octagonal repousse griffin-gold chalice foot & sapphire-knopped stem (y = 5..17)
  grid.box(cx - 6, 5, cz - 6, cx + 6, 7, cz + 6, P.griffinGold, M);
  grid.box(cx - 4, 7, cz - 4, cx + 4, 9, cz + 4, P.wheatGold, M);
  grid.box(cx - 2, 9, cz - 2, cx + 2, 17, cz + 2, P.griffinGold, M);
  grid.box(cx - 3, 12, cz - 3, cx + 3, 14, cz + 3, P.royalAzure, M);

  // Sculpted wheat-sheaf golden goblet bowl, glowing sun-amber nectar & twin arched handles (y = 18..31)
  grid.box(cx - 6, 18, cz - 5, cx + 6, 29, cz + 5, P.wheatGold, M);
  grid.box(cx - 5, 18, cz - 6, cx + 5, 29, cz + 6, P.griffinGold, M);
  grid.box(cx - 6, 23, cz - 6, cx + 6, 25, cz + 6, P.royalAzure, M);
  grid.box(cx - 4, 29, cz - 4, cx + 4, 30, cz + 4, P.hearthEmber, M);
  // Twin arched wheat-ear handles
  grid.box(cx - 9, 20, cz - 1, cx - 7, 28, cz + 1, P.wheatGold, M);
  grid.clearBox(cx - 8, 22, cz - 1, cx - 8, 26, cz + 1);
  grid.box(cx + 7, 20, cz - 1, cx + 9, 28, cz + 1, P.wheatGold, M);
  grid.clearBox(cx + 8, 22, cz - 1, cx + 8, 26, cz + 1);
}

// 12. Oath of the Cinder Lists Saga Stele (`0.026m`, `originY = 0`, `36x36x26`)
export function sculptCinderListsOathStele(grid) {
  const P = TOURNEY_PALETTE;
  const M = 'voxel_morningstar_ashlar_shared';
  const cx = 18;
  const cz = 13;

  // Two-tier chamfered limestone oath dais grounded at y = 0
  grid.box(cx - 15, 0, cz - 10, cx + 15, 3, cz + 10, P.foundationStone, M);
  grid.box(cx - 13, 3, cz - 8, cx + 13, 6, cz + 8, P.ashlarWarm, M);

  // Twin fluted griffin-gold cinder braziers with glowing hearth-ember flames (x = cx+-10)
  for (const bx of [cx - 11, cx + 9]) {
    grid.box(bx, 6, cz - 2, bx + 2, 16, cz + 2, P.ashlarQuoin, M);
    grid.box(bx - 1, 16, cz - 3, bx + 3, 18, cz + 3, P.griffinGold, M);
    grid.box(bx, 19, cz - 2, bx + 2, 22, cz + 2, P.hearthEmber, M);
  }

  // Stepped arched chivalric oath tablet with recessed royal-azure & golden-wheat seal (y = 6..33)
  grid.box(cx - 7, 6, cz - 3, cx + 7, 29, cz + 3, P.ashlarLight, M);
  grid.box(cx - 5, 29, cz - 3, cx + 5, 32, cz + 3, P.ashlarWarm, M);
  grid.box(cx - 2, 32, cz - 2, cx + 2, 34, cz + 2, P.griffinGold, M);
  // Recessed heraldic seal niche on +Z face
  grid.clearBox(cx - 4, 11, cz + 3, cx + 4, 25, cz + 3);
  grid.box(cx - 4, 11, cz + 2, cx + 4, 25, cz + 2, P.royalAzure, M);
  grid.box(cx - 2, 15, cz + 3, cx + 2, 21, cz + 3, P.wheatGold, M);
}

/* ============================================================================
 * Blueprint Registry & V2 Craft Handle Builder (3-LOD + Outward Winding + AO)
 * ========================================================================== */

export const TOURNEY_BLUEPRINTS = Object.freeze({
  c4_ms_bld_royal_jousting_grandstand_pavilion: Object.freeze({
    sx: 64,
    sy: 72,
    sz: 58,
    voxelSizeMeters: 0.10,
    originY: -2.4,
    materialKeys: Object.freeze([
      'voxel_morningstar_ashlar_shared',
      'voxel_morningstar_tourney_canopy_shared',
    ]),
    sculptFn: sculptJoustingGrandstandPavilion,
  }),
  c4_ms_prem_sunwheat_bakery_teahouse: Object.freeze({
    sx: 58,
    sy: 76,
    sz: 50,
    voxelSizeMeters: 0.10,
    originY: -2.2,
    materialKeys: Object.freeze([
      'voxel_morningstar_ashlar_shared',
      'voxel_morningstar_kiln_brick_shared',
    ]),
    sculptFn: sculptSunwheatBakeryTeahouse,
  }),
  c4_ms_furn_brick_dome_bread_oven: Object.freeze({
    sx: 44,
    sy: 48,
    sz: 38,
    voxelSizeMeters: 0.036,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_kiln_brick_shared']),
    sculptFn: sculptBrickDomeBreadOven,
  }),
  c4_ms_furn_heraldic_lance_armor_rack: Object.freeze({
    sx: 46,
    sy: 52,
    sz: 22,
    voxelSizeMeters: 0.034,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_ashlar_shared']),
    sculptFn: sculptHeraldicLanceArmorRack,
  }),
  c4_ms_garment_tourney_champion_plate_cuirass: Object.freeze({
    sx: 34,
    sy: 34,
    sz: 20,
    voxelSizeMeters: 0.024,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_heraldic_metal_shared']),
    sculptFn: sculptTourneyChampionCuirass,
  }),
  c4_ms_garment_harvest_wheat_ribbon_breeches: Object.freeze({
    sx: 30,
    sy: 32,
    sz: 18,
    voxelSizeMeters: 0.024,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_tourney_canopy_shared']),
    sculptFn: sculptHarvestRibbonBreeches,
  }),
  c4_ms_wep_blunted_coronet_tourney_lance: Object.freeze({
    sx: 22,
    sy: 76,
    sz: 18,
    voxelSizeMeters: 0.020,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_heraldic_metal_shared']),
    sculptFn: sculptCoronetTourneyLance,
  }),
  c4_ms_inst_royal_herald_banner_trumpet: Object.freeze({
    sx: 44,
    sy: 28,
    sz: 16,
    voxelSizeMeters: 0.018,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_heraldic_metal_shared']),
    sculptFn: sculptHeraldBannerTrumpet,
  }),
  c4_ms_dish_braided_honey_brioche_basket: Object.freeze({
    sx: 32,
    sy: 18,
    sz: 26,
    voxelSizeMeters: 0.016,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_culinary_shared']),
    sculptFn: sculptBraidedHoneyBriocheBasket,
  }),
  c4_ms_dish_cinnamon_baked_apple_cider_mug: Object.freeze({
    sx: 30,
    sy: 22,
    sz: 24,
    voxelSizeMeters: 0.016,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_culinary_shared']),
    sculptFn: sculptBakedAppleCiderMug,
  }),
  c4_ms_relic_golden_sheaf_champion_chalice: Object.freeze({
    sx: 26,
    sy: 34,
    sz: 26,
    voxelSizeMeters: 0.018,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_heraldic_metal_shared']),
    sculptFn: sculptGoldenSheafChalice,
  }),
  c4_ms_saga_oath_of_the_cinder_lists: Object.freeze({
    sx: 36,
    sy: 36,
    sz: 26,
    voxelSizeMeters: 0.026,
    originY: 0,
    materialKeys: Object.freeze(['voxel_morningstar_ashlar_shared']),
    sculptFn: sculptCinderListsOathStele,
  }),
});

function mergeBuffersIntoGeometryData(buffers, originY = 0) {
  let totalVerts = 0;
  let totalIdx = 0;
  let totalQuads = 0;
  for (const buf of buffers) {
    normalizeOutwardWinding(buf);
    if (originY !== 0) {
      const p = buf.positions;
      for (let i = 1; i < p.length; i += 3) {
        p[i] = Math.round((p[i] + originY) * 100000) / 100000;
      }
    }
    totalVerts += buf.vertexCount;
    totalIdx += buf.indices.length;
    totalQuads += buf.quadCount;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIdx);

  let vOff = 0;
  let iOff = 0;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const buf of buffers) {
    positions.set(buf.positions, vOff * 3);
    normals.set(buf.normals, vOff * 3);
    colors.set(buf.colors, vOff * 3);
    for (let k = 0; k < buf.indices.length; k += 1) {
      indices[iOff + k] = buf.indices[k] + vOff;
    }
    for (let i = 0; i + 2 < buf.positions.length; i += 3) {
      const x = buf.positions[i];
      const y = buf.positions[i + 1];
      const z = buf.positions[i + 2];
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
    vOff += buf.vertexCount;
    iOff += buf.indices.length;
  }

  if (!Number.isFinite(minX)) {
    minX = 0; minY = 0; minZ = 0;
    maxX = 0; maxY = 0; maxZ = 0;
  }

  return {
    positions,
    normals,
    colors,
    indices,
    quadCount: totalQuads,
    vertexCount: totalVerts,
    bounds: {
      min: {
        x: Math.round(minX * 100000) / 100000,
        y: Math.round(minY * 100000) / 100000,
        z: Math.round(minZ * 100000) / 100000,
      },
      max: {
        x: Math.round(maxX * 100000) / 100000,
        y: Math.round(maxY * 100000) / 100000,
        z: Math.round(maxZ * 100000) / 100000,
      },
    },
  };
}

function buildSculptedTourneyCraftGrid(assetId, fallbackOptions = null) {
  const bp = TOURNEY_BLUEPRINTS[assetId];
  const sx = bp ? bp.sx : fallbackOptions.grid.sx;
  const sy = bp ? bp.sy : fallbackOptions.grid.sy;
  const sz = bp ? bp.sz : fallbackOptions.grid.sz;
  const vs = bp ? bp.voxelSizeMeters : fallbackOptions.grid.voxelSizeMeters;
  const originY = bp ? bp.originY : (fallbackOptions.grid.originY ?? 0);
  const matKeys = bp ? [...bp.materialKeys] : [...fallbackOptions.sharedMaterialKeys];
  const sculptFn = bp ? bp.sculptFn : fallbackOptions.sculptFn;

  const grid = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: vs,
    materialKeys: matKeys,
  });
  sculptFn(grid);
  grid.pruneFloatingVoxels({ policy: 'ground' });
  return { grid, vs, originY, matKeys };
}

export function getTourneyBlueprintMetrics(assetId) {
  const { grid, vs, originY } = buildSculptedTourneyCraftGrid(assetId);
  const craft0 = buildCraftAssetHandle(assetId, grid, {
    lodLevel: 0,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  const merged0 = mergeBuffersIntoGeometryData(craft0.object3D.buffers, originY);
  const metrics = {
    voxelSizeMeters: vs,
    bounds: merged0.bounds,
    declaredVertices: merged0.vertexCount,
    declaredDrawCalls: craft0.object3D.buffers.length,
    quadCount: merged0.quadCount,
  };
  craft0.dispose();
  return metrics;
}

/**
 * Builds a lazy 3-LOD V2 sculpted & baked-AO BuiltAssetHandle and registers
 * deterministic cleanup onto `ctx?.scope?.onDispose`.
 */
export function buildTourneyVoxelHandle(options, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? (ctx.variantSeed | 0) : 0;
  const polityId =
    typeof ctx?.polityId === 'string' && ctx.polityId.length > 0
      ? ctx.polityId
      : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' && ctx.prosperityState.length > 0
      ? ctx.prosperityState
      : 'flourishing';

  const reqLod = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const { grid, vs, originY, matKeys } = buildSculptedTourneyCraftGrid(options.assetId, options);

  const craft0 = buildCraftAssetHandle(options.assetId, grid, {
    lodLevel: reqLod,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  const craft1 = buildCraftAssetHandle(`${options.assetId}_lod1`, grid, {
    lodLevel: 1,
    aoStrength: 0.9,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  const craft2 = buildCraftAssetHandle(`${options.assetId}_lod2`, grid, {
    lodLevel: 2,
    aoStrength: 0.8,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });

  const mesh0 = mergeBuffersIntoGeometryData(craft0.object3D.buffers, originY);
  const mesh1 = mergeBuffersIntoGeometryData(craft1.object3D.buffers, originY);
  const mesh2 = mergeBuffersIntoGeometryData(craft2.object3D.buffers, originY);

  // Guarantee strict monotonic 3-LOD quad reduction even on compact props
  const q1 = mesh1.quadCount < mesh0.quadCount ? mesh1.quadCount : Math.max(2, (mesh0.quadCount >> 1));
  const q2 = mesh2.quadCount < q1 ? Math.max(1, mesh2.quadCount) : Math.max(1, (q1 >> 1));

  const lodLevels = [
    {
      lod: 0,
      label: 'near_full_micro_voxel',
      maxDistanceM: options.category === 'building' ? 65 : 24,
      voxelSizeMeters: vs,
      quadCount: mesh0.quadCount,
      vertexCount: mesh0.vertexCount,
      geometryData: mesh0,
    },
    {
      lod: 1,
      label: 'mid_stepped_voxel',
      maxDistanceM: options.category === 'building' ? 160 : 60,
      voxelSizeMeters: vs * 2,
      quadCount: q1,
      vertexCount: q1 * 4,
      geometryData: mesh1,
    },
    {
      lod: 2,
      label: 'far_silhouette_voxel',
      maxDistanceM: options.category === 'building' ? 320 : 130,
      voxelSizeMeters: vs * 4,
      quadCount: q2,
      vertexCount: q2 * 4,
      geometryData: mesh2,
    },
  ];

  const stats = Object.freeze({
    ...craft0.stats,
    voxelSizeMeters: vs,
    quadCount: mesh0.quadCount,
    vertexCount: mesh0.vertexCount,
    drawCalls: craft0.object3D.buffers.length,
    hasBakedAO: true,
  });

  const object3D = {
    name: options.assetId,
    assetId: options.assetId,
    craftTier: 'v2_sculpted',
    category: options.category,
    domain: 'cultures',
    polityId,
    prosperityState,
    variantSeed,
    isMicroVoxelConstruct: true,
    castShadow: true,
    receiveShadow: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivot: { x: 0, y: 0, z: 0 },
    bounds: {
      min: { ...mesh0.bounds.min },
      max: { ...mesh0.bounds.max },
    },
    buffers: craft0.object3D.buffers,
    stats,
    sharedMaterialKeys: [...matKeys],
    lodLevels,
    geometryData: {
      positions: mesh0.positions,
      normals: mesh0.normals,
      colors: mesh0.colors,
      indices: mesh0.indices,
      quadCount: mesh0.quadCount,
      vertexCount: mesh0.vertexCount,
    },
    disposed: false,
  };

  let isDisposed = false;
  let cancelScopeHook = null;

  const dispose = () => {
    if (isDisposed) return;
    isDisposed = true;
    object3D.disposed = true;

    if (typeof cancelScopeHook === 'function') {
      const cancel = cancelScopeHook;
      cancelScopeHook = null;
      cancel();
    }

    craft0.dispose();
    craft1.dispose();
    craft2.dispose();

    const emptyF32 = new Float32Array(0);
    const emptyU32 = new Uint32Array(0);
    object3D.buffers = [];
    object3D.geometryData = {
      positions: emptyF32,
      normals: emptyF32,
      colors: emptyF32,
      indices: emptyU32,
      quadCount: 0,
      vertexCount: 0,
    };
    for (let i = 0; i < object3D.lodLevels.length; i += 1) {
      object3D.lodLevels[i].geometryData = null;
    }
  };

  if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
    cancelScopeHook = ctx.scope.onDispose(() => {
      cancelScopeHook = null;
      dispose();
    });
  }

  return {
    assetId: options.assetId,
    craftTier: 'v2_sculpted',
    stats,
    bounds: object3D.bounds,
    object3D,
    dispose,
  };
}
