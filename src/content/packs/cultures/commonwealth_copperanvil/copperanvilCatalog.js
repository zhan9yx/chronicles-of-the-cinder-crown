/**
 * @file src/content/packs/cultures/commonwealth_copperanvil/copperanvilCatalog.js
 * Twelve Copperanvil Dwarven Mountain Commonwealth V2 VoxelCraftKernel asset recipes
 * covering architecture, furnishings, garments, weapons/instruments, hearth dishes,
 * S-rank ancestral charter relic, and 3-stage geothermal engineering quest console
 * (Resculpt Wave R2-10b).
 *
 * Strictly zero smooth primitives, zero flat-wall/roof checkerboard noise, zero
 * middle-dot characters, and zero forbidden IP terms.
 */

import { COPPERANVIL_PALETTE as P } from './copperanvilMesher.js';

function stampDwarvenButtress(vol, wallX, wallZ, dirX, dirZ, y0, yTop) {
  const mStone = vol.primaryMat;
  const mBrass = vol.secondaryMat;
  const yMid = Math.floor((y0 + yTop) * 0.56);
  const xA = Math.min(wallX + dirX, wallX + dirX * 2);
  const xB = Math.max(wallX + dirX, wallX + dirX * 2);
  const zA = Math.min(wallZ + dirZ, wallZ + dirZ * 2);
  const zB = Math.max(wallZ + dirZ, wallZ + dirZ * 2);
  vol.box(
    dirX !== 0 ? xA : wallX,
    y0,
    dirZ !== 0 ? zA : wallZ,
    dirX !== 0 ? xB : wallX,
    yMid,
    dirZ !== 0 ? zB : wallZ,
    P.basaltDeep,
    mStone
  );
  vol.box(
    wallX + dirX,
    yMid + 1,
    wallZ + dirZ,
    wallX + dirX,
    yTop,
    wallZ + dirZ,
    P.basaltTrim,
    mStone
  );
  vol.set(wallX + dirX, yTop + 1, wallZ + dirZ, P.brassAged, mBrass);
}

function stampMinerSconce(vol, x, y, z, dx, dz) {
  const mBrass = vol.secondaryMat;
  vol.set(x, y + 1, z, P.basaltDeep, vol.primaryMat);
  vol.set(x + dx, y + 1, z + dz, P.copperBurnished, mBrass);
  vol.set(x + dx, y, z + dz, P.emberGlow, mBrass);
  vol.set(x + dx, y - 1, z + dz, P.brassAged, mBrass);
}

function sculptAssayGuildhall(vol) {
  const mStone = vol.primaryMat;
  const mBrass = vol.secondaryMat;
  const mSlate = vol.tertiaryMat;
  const cx = 31;
  const cz = 31;

  // L1: -2.6m (26 * 0.10m = vy 0..25) T-junction basalt foundation skirt + water-table plinth (vy 24..26)
  vol.box(cx - 26, 0, cz - 2, cx + 26, 25, cz + 22, P.basaltDeep, mStone);
  vol.box(cx - 14, 0, cz - 21, cx + 14, 25, cz - 2, P.basaltDeep, mStone);
  vol.box(cx - 27, 24, cz - 3, cx + 27, 26, cz + 23, P.basaltMid, mStone);
  vol.box(cx - 15, 24, cz - 22, cx + 15, 26, cz - 2, P.basaltMid, mStone);

  // L2: Main transverse hall (x: cx-23..cx+23, z: cz-1..cz+19, vy: 27..51) + attic tie-slab at vy = 52
  vol.hollowBox(cx - 23, 27, cz - 1, cx + 23, 51, cz + 19, 2, P.basaltAshlar, mStone);
  vol.box(cx - 23, 52, cz - 1, cx + 23, 52, cz + 19, P.ironwoodDark, mStone);
  vol.box(cx - 23, 40, cz + 19, cx + 23, 41, cz + 20, P.copperBurnished, mBrass);

  // Rear T-wing assay furnace hall (x: cx-13..cx+13, z: cz-23..cz-1, vy: 27..48) + attic tie-slab at vy = 49
  vol.hollowBox(cx - 12, 27, cz - 19, cx + 12, 48, cz - 1, 2, P.basaltMid, mStone);
  vol.box(cx - 12, 49, cz - 19, cx + 12, 49, cz - 1, P.ironwoodDark, mStone);
  vol.carve(cx - 9, 27, cz - 2, cx + 9, 46, cz + 1);

  // Stepped dwarven buttresses
  for (const bx of [cx - 18, cx + 18]) {
    stampDwarvenButtress(vol, bx, cz + 19, 0, 1, 27, 49);
  }
  for (const bz of [cz + 3, cz + 14]) {
    stampDwarvenButtress(vol, cx - 23, bz, -1, 0, 27, 49);
    stampDwarvenButtress(vol, cx + 23, bz, 1, 0, 27, 49);
  }
  stampDwarvenButtress(vol, cx - 12, cz - 11, -1, 0, 27, 46);
  stampDwarvenButtress(vol, cx + 12, cz - 11, 1, 0, 27, 46);

  // L3 & L4: Climbing riveted copper geothermal steam pipes & rear blast-assay chimney
  vol.box(cx - 21, 27, cz + 20, cx - 20, 51, cz + 21, P.copperBurnished, mBrass);
  vol.box(cx + 13, 27, cz - 15, cx + 14, 48, cz - 14, P.copperBright, mBrass);

  vol.box(cx - 4, 49, cz - 17, cx + 4, 76, cz - 10, P.basaltDeep, mStone);
  vol.box(cx - 5, 63, cz - 18, cx + 5, 64, cz - 9, P.copperBurnished, mBrass);
  vol.box(cx - 5, 72, cz - 18, cx + 5, 73, cz - 9, P.brassAged, mBrass);
  vol.box(cx - 3, 77, cz - 16, cx + 3, 78, cz - 11, P.emberCore, mBrass);
  vol.box(cx - 4, 79, cz - 17, cx + 4, 79, cz - 10, P.verdigrisDark, mSlate);

  // L5: True 2-voxel-deep `sculptRecessedWindow` diamond-grille glowing windows on all 4 facades
  for (const [wx, wy] of [
    [cx - 14, 31],
    [cx + 14, 31],
    [cx - 14, 43],
    [cx + 14, 43],
  ]) {
    vol.grid.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: cz + 19,
      uCenter: wx,
      yBottom: wy,
      width: 4,
      height: 6,
      frameColor: P.basaltDeep,
      glassColor: P.emberGlow,
      shutterColor: P.copperBurnished,
      frameMat: mStone,
      glassMat: mBrass,
    });
  }
  for (const dir of [-1, 1]) {
    vol.grid.sculptRecessedWindow({
      axis: 'x',
      sign: dir,
      wallCoord: dir < 0 ? cx - 12 : cx + 12,
      uCenter: cz - 11,
      yBottom: 32,
      width: 5,
      height: 6,
      frameColor: P.basaltDeep,
      glassColor: P.emberCore,
      shutterColor: P.basaltLight,
      frameMat: mStone,
      glassMat: mBrass,
    });
  }
  vol.grid.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: cz - 19,
    uCenter: cx,
    yBottom: 33,
    width: 5,
    height: 6,
    frameColor: P.basaltDeep,
    glassColor: P.emberGlow,
    shutterColor: P.brassAged,
    frameMat: mStone,
    glassMat: mBrass,
  });

  // L6: Unobstructed 1.80m x 2.40m front portal (18 voxels: cx-9..cx+8, vy=27..50; center x=0, z=+1.9m)
  vol.carve(cx - 9, 27, cz + 16, cx + 8, 50, cz + 24);
  vol.box(cx - 11, 27, cz + 20, cx - 10, 51, cz + 22, P.basaltDeep, mStone);
  vol.box(cx + 9, 27, cz + 20, cx + 10, 51, cz + 22, P.basaltDeep, mStone);
  vol.box(cx - 11, 51, cz + 20, cx + 10, 52, cz + 23, P.verdigrisMid, mSlate);
  // Dwarven anvil-and-balance relief crest resting directly on top of porch hood (vy = 53..55)
  vol.box(cx - 3, 53, cz + 20, cx + 2, 55, cz + 21, P.basaltLight, mStone);
  vol.box(cx - 2, 54, cz + 22, cx + 1, 55, cz + 22, P.brassBright, mBrass);

  // L7: Full-height `sculptPitchedGableRoof` (`overhang: 1` onto solid attic tie-slabs!)
  vol.grid.sculptPitchedGableRoof({
    x0: cx - 23,
    x1: cx + 23,
    yBase: 53,
    z0: cz - 1,
    z1: cz + 19,
    overhang: 1,
    pitchSlope: 0.60,
    ridgeAlongZ: false,
    shinglePrimary: P.verdigrisMid,
    shingleSecondary: P.verdigrisMid,
    trimColor: P.copperBurnished,
    gableFillColor: P.basaltAshlar,
    roofMat: mSlate,
    wallMat: mStone,
    trimMat: mBrass,
  });
  vol.grid.sculptPitchedGableRoof({
    x0: cx - 12,
    x1: cx + 12,
    yBase: 50,
    z0: cz - 19,
    z1: cz - 1,
    overhang: 1,
    pitchSlope: 0.60,
    ridgeAlongZ: true,
    shinglePrimary: P.verdigrisDark,
    shingleSecondary: P.verdigrisDark,
    trimColor: P.copperBurnished,
    gableFillColor: P.basaltMid,
    roofMat: mSlate,
    wallMat: mStone,
    trimMat: mBrass,
  });

  // L8..L10: Cantilever assay-scale signboard, miner sconces & forecourt ore crate / anvil
  vol.box(cx + 10, 46, cz + 22, cx + 10, 46, cz + 27, P.basaltDeep, mStone);
  vol.box(cx + 10, 41, cz + 24, cx + 10, 45, cz + 27, P.brassBright, mBrass);
  vol.set(cx + 10, 43, cz + 25, P.copperBright, mBrass);
  stampMinerSconce(vol, cx - 11, 39, cz + 22, 0, 1);
  stampMinerSconce(vol, cx + 10, 39, cz + 22, 0, 1);

  vol.box(cx - 19, 27, cz + 20, cx - 14, 30, cz + 22, P.ironwoodMid, mStone);
  vol.box(cx - 18, 31, cz + 20, cx - 15, 31, cz + 22, P.veinsilverBlue, mBrass);
  vol.box(cx + 14, 27, cz + 20, cx + 17, 29, cz + 22, P.ironwoodDark, mStone);
  vol.box(cx + 13, 30, cz + 20, cx + 18, 31, cz + 22, P.basaltLight, mStone);
}

function sculptGeothermalBrewhouse(vol) {
  const mStone = vol.primaryMat;
  const mBrass = vol.secondaryMat;
  const mSlate = vol.tertiaryMat;
  const cx = 32;
  const cz = 30;

  // L1: -2.6m (vy 0..25) L-wing + exterior copper mash-kettle pad foundation skirt
  vol.box(cx - 23, 0, cz - 21, cx + 23, 25, cz + 4, P.basaltDeep, mStone);
  vol.box(cx + 4, 0, cz + 4, cx + 23, 25, cz + 22, P.basaltDeep, mStone);
  vol.box(cx - 20, 0, cz + 4, cx + 4, 25, cz + 12, P.basaltMid, mStone);
  vol.box(cx - 30, 0, cz - 15, cx - 23, 26, cz - 3, P.basaltDeep, mStone);

  vol.box(cx - 24, 24, cz - 22, cx + 24, 26, cz + 5, P.basaltMid, mStone);
  vol.box(cx + 3, 24, cz + 4, cx + 24, 26, cz + 23, P.basaltMid, mStone);
  vol.box(cx - 21, 24, cz + 4, cx + 4, 26, cz + 13, P.basaltAshlar, mStone);

  // L2: Main brewing nave (x: cx-21..cx+21, z: cz-19..cz+2, vy: 27..50) + attic tie-slab vy = 51
  vol.hollowBox(cx - 21, 27, cz - 19, cx + 21, 50, cz + 2, 2, P.basaltAshlar, mStone);
  vol.box(cx - 21, 51, cz - 19, cx + 21, 51, cz + 2, P.ironwoodDark, mStone);
  vol.hollowBox(cx - 22, 39, cz - 20, cx + 22, 40, cz + 3, 1, P.copperBurnished, mBrass);

  // Front-right L-wing taproom (x: cx+5..cx+21, z: cz+2..cz+20, vy: 27..47) + attic tie-slab vy = 48
  vol.hollowBox(cx + 5, 27, cz + 2, cx + 21, 47, cz + 20, 2, P.basaltMid, mStone);
  vol.box(cx + 5, 48, cz + 2, cx + 21, 48, cz + 20, P.ironwoodDark, mStone);
  vol.carve(cx + 8, 27, cz, cx + 18, 44, cz + 4);

  // Stepped dwarven buttresses
  for (const bx of [cx - 14, cx + 4, cx + 17]) {
    stampDwarvenButtress(vol, bx, cz - 19, 0, -1, 27, 48);
  }
  for (const bz of [cz - 11, cz + 11]) {
    stampDwarvenButtress(vol, cx + 21, bz, 1, 0, 27, 45);
  }
  stampDwarvenButtress(vol, cx + 13, cz + 20, 0, 1, 27, 45);

  // L4: Giant exterior riveted burnished-copper geothermal mash kettle on -X pad + steam gooseneck + chimney
  vol.box(cx - 29, 27, cz - 14, cx - 22, 30, cz - 4, P.basaltTrim, mStone);
  vol.ellipsoid(cx - 25, 36, cz - 9, 3.8, 6.4, 4.2, (_x, y) =>
    (y === 36 || y === 40 ? P.brassBright : P.copperBurnished),
  mBrass);
  vol.box(cx - 26, 42, cz - 10, cx - 24, 46, cz - 8, P.copperBright, mBrass);
  vol.box(cx - 26, 45, cz - 10, cx - 20, 46, cz - 8, P.brassAged, mBrass);

  vol.box(cx + 12, 51, cz - 17, cx + 18, 76, cz - 11, P.basaltDeep, mStone);
  vol.box(cx + 11, 63, cz - 18, cx + 19, 64, cz - 10, P.copperBurnished, mBrass);
  vol.box(cx + 11, 72, cz - 18, cx + 19, 73, cz - 10, P.brassAged, mBrass);
  vol.box(cx + 13, 77, cz - 16, cx + 17, 78, cz - 12, P.emberCore, mBrass);
  vol.box(cx + 12, 79, cz - 17, cx + 18, 79, cz - 11, P.verdigrisDark, mSlate);

  // L5: True 2-voxel-deep `sculptRecessedWindow` glowing windows
  vol.grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: cz + 20,
    uCenter: cx + 13,
    yBottom: 32,
    width: 5,
    height: 6,
    frameColor: P.basaltDeep,
    glassColor: P.emberGlow,
    shutterColor: P.copperBurnished,
    frameMat: mStone,
    glassMat: mBrass,
  });
  for (const wx of [cx - 10, cx + 4]) {
    vol.grid.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: cz - 19,
      uCenter: wx,
      yBottom: 33,
      width: 5,
      height: 6,
      frameColor: P.basaltDeep,
      glassColor: P.emberGlow,
      shutterColor: P.basaltLight,
      frameMat: mStone,
      glassMat: mBrass,
    });
  }
  for (const wz of [cz - 9, cz + 11]) {
    vol.grid.sculptRecessedWindow({
      axis: 'x',
      sign: 1,
      wallCoord: cx + 21,
      uCenter: wz,
      yBottom: 32,
      width: 4,
      height: 6,
      frameColor: P.basaltDeep,
      glassColor: P.emberCore,
      shutterColor: P.copperBurnished,
      frameMat: mStone,
      glassMat: mBrass,
    });
  }

  // L6: Unobstructed 1.80m x 2.40m portal (18 voxels: cx-18..cx-1, vy=27..50; center x=-0.9m, z=+0.4m) + porch canopy
  vol.carve(cx - 18, 27, cz, cx - 1, 50, cz + 11);
  vol.box(cx - 20, 27, cz + 9, cx - 19, 41, cz + 11, P.basaltDeep, mStone);
  vol.box(cx, 27, cz + 9, cx + 2, 41, cz + 11, P.basaltDeep, mStone);
  vol.box(cx - 21, 41, cz + 3, cx + 4, 42, cz + 12, P.verdigrisMid, mSlate);

  // L7: Intersecting cross-gable verdigris roofs (`sculptPitchedGableRoof`, `overhang: 1`)
  vol.grid.sculptPitchedGableRoof({
    x0: cx - 21,
    x1: cx + 21,
    yBase: 52,
    z0: cz - 19,
    z1: cz + 2,
    overhang: 1,
    pitchSlope: 0.58,
    ridgeAlongZ: false,
    shinglePrimary: P.verdigrisMid,
    shingleSecondary: P.verdigrisMid,
    trimColor: P.copperBurnished,
    gableFillColor: P.basaltAshlar,
    roofMat: mSlate,
    wallMat: mStone,
    trimMat: mBrass,
  });
  vol.grid.sculptPitchedGableRoof({
    x0: cx + 5,
    x1: cx + 21,
    yBase: 49,
    z0: cz + 2,
    z1: cz + 20,
    overhang: 1,
    pitchSlope: 0.60,
    ridgeAlongZ: true,
    shinglePrimary: P.verdigrisDark,
    shingleSecondary: P.verdigrisDark,
    trimColor: P.copperBurnished,
    gableFillColor: P.basaltMid,
    roofMat: mSlate,
    wallMat: mStone,
    trimMat: mBrass,
  });

  // L8..L10: Malt-barrel tavern signboard, miner sconces & stacked oak malt casks
  vol.box(cx + 5, 43, cz + 21, cx + 5, 43, cz + 26, P.basaltDeep, mStone);
  vol.box(cx + 5, 38, cz + 23, cx + 6, 42, cz + 26, P.ironwoodWarm, mBrass);
  vol.set(cx + 5, 40, cz + 24, P.brassBright, mBrass);
  stampMinerSconce(vol, cx - 20, 36, cz + 11, 0, 1);
  stampMinerSconce(vol, cx + 8, 36, cz + 20, 0, 1);

  vol.box(cx - 21, 27, cz + 5, cx - 19, 31, cz + 8, P.ironwoodMid, mStone);
  vol.box(cx + 15, 27, cz + 21, cx + 19, 30, cz + 22, P.ironwoodDark, mStone);
}

function sculptStrongboxVaultCounter(vol) {
  const mStone = vol.primaryMat;
  const mBrass = vol.secondaryMat;
  const cx = 28;
  const cz = 11;

  // Grounded basalt pedestal piers + recessed toe-kick stretcher rail (vy = 0..3)
  vol.box(cx - 25, 0, cz - 8, cx - 16, 3, cz + 8, P.basaltDeep, mStone);
  vol.box(cx - 4, 0, cz - 8, cx + 4, 3, cz + 8, P.basaltDeep, mStone);
  vol.box(cx + 16, 0, cz - 8, cx + 25, 3, cz + 8, P.basaltDeep, mStone);
  vol.box(cx - 24, 1, cz - 6, cx + 24, 3, cz + 6, P.basaltMid, mStone);

  // Heavy dark-ironwood cabinet carcase + diagonal corner braces (vy = 4..25)
  vol.box(cx - 24, 4, cz - 7, cx + 24, 25, cz + 7, P.ironwoodDark, mStone);
  for (let i = 0; i < 4; i += 1) {
    vol.box(cx - 24 + i, 21 + i, cz + 8, cx - 23 + i, 22 + i, cz + 8, P.copperBurnished, mBrass);
    vol.box(cx + 23 - i, 21 + i, cz + 8, cx + 24 - i, 22 + i, cz + 8, P.copperBurnished, mBrass);
  }
  for (const px of [cx - 25, cx - 1, cx + 24]) {
    vol.box(px, 4, cz - 7, px + 1, 25, cz + 8, P.copperBurnished, mBrass);
  }

  // Twin recessed brass-riveted combination strongbox vault doors on +Z front
  for (const vx of [cx - 13, cx + 13]) {
    vol.box(vx - 8, 7, cz + 7, vx + 8, 22, cz + 8, P.basaltAshlar, mStone);
    vol.hollowBox(vx - 8, 7, cz + 8, vx + 8, 22, cz + 8, 1, P.copperBurnished, mBrass);
    vol.box(vx - 2, 13, cz + 9, vx + 2, 17, cz + 9, P.brassBright, mBrass);
    vol.set(vx, 15, cz + 10, P.veinsilver, mBrass);
  }

  // Rear clerk drawers with brass pull handles (-Z)
  for (const dx of [cx - 13, cx + 13]) {
    for (const dy of [8, 16]) {
      vol.box(dx - 6, dy, cz - 8, dx + 6, dy + 4, cz - 8, P.ironwoodMid, mStone);
      vol.box(dx - 2, dy + 2, cz - 9, dx + 2, dy + 2, cz - 9, P.brassBright, mBrass);
    }
  }

  // Overhanging thick polished ironwood countertop slab with brass edge band (vy = 26..28)
  vol.box(cx - 26, 26, cz - 9, cx + 26, 28, cz + 9, P.ironwoodMid, mStone);
  vol.hollowBox(cx - 26, 27, cz - 9, cx + 26, 27, cz + 9, 1, P.brassAged, mBrass);

  // Tabletop micro-props: assay brass balance scale, open crimson guild ledger & gold bullion bars
  vol.box(cx - 18, 29, cz - 2, cx - 12, 29, cz + 2, P.copperBurnished, mBrass);
  vol.box(cx - 15, 30, cz, cx - 15, 34, cz, P.brassBright, mBrass);
  vol.box(cx - 19, 33, cz, cx - 11, 33, cz, P.brassBright, mBrass);

  vol.box(cx - 3, 29, cz - 4, cx + 7, 29, cz + 3, P.crimsonBanner, mBrass);
  vol.box(cx - 2, 30, cz - 3, cx + 6, 30, cz + 2, P.garlicCream, mBrass);

  vol.box(cx + 13, 29, cz - 2, cx + 19, 30, cz, P.brassBright, mBrass);
  vol.box(cx + 14, 31, cz - 2, cx + 18, 32, cz, P.brassAged, mBrass);
}

function sculptGeothermalBrazierLamp(vol) {
  const mStone = vol.primaryMat;
  const mEmber = vol.secondaryMat;
  const cx = 11;
  const cz = 11;

  // Stepped chamfered basalt pedestal (vy = 0..8)
  vol.box(cx - 7, 0, cz - 7, cx + 7, 2, cz + 7, P.basaltDeep, mStone);
  vol.carve(cx - 7, 0, cz - 7, cx - 7, 2, cz - 7);
  vol.carve(cx + 7, 0, cz - 7, cx + 7, 2, cz - 7);
  vol.carve(cx - 7, 0, cz + 7, cx - 7, 2, cz + 7);
  vol.carve(cx + 7, 0, cz + 7, cx + 7, 2, cz + 7);
  vol.box(cx - 5, 3, cz - 5, cx + 5, 6, cz + 5, P.basaltMid, mStone);

  // Fluted basalt shaft + brass geothermal pressure-valve collar & crimson handwheel (vy = 7..25)
  vol.box(cx - 3, 7, cz - 3, cx + 3, 25, cz + 3, P.basaltAshlar, mStone);
  vol.box(cx - 4, 14, cz - 4, cx + 4, 17, cz + 4, P.copperBurnished, mEmber);
  vol.box(cx - 2, 14, cz + 5, cx + 2, 17, cz + 5, P.crimsonValve, mEmber);
  vol.set(cx, 15, cz + 6, P.brassBright, mEmber);

  // Flared brass brazier fire-bowl tray (vy = 26..30, solid floor at vy=26..28!)
  vol.box(cx - 5, 26, cz - 5, cx + 5, 28, cz + 5, P.copperBurnished, mEmber);
  vol.box(cx - 7, 28, cz - 7, cx + 7, 30, cz + 7, P.brassAged, mEmber);
  vol.carve(cx - 5, 29, cz - 5, cx + 5, 30, cz + 5);

  // Solid faceted glowing geothermal slag crystal cluster grounded on vy=28 + 4 corner brass grille posts (vy = 29..41)
  vol.hollowBox(cx - 7, 36, cz - 7, cx + 7, 37, cz + 7, 1, P.brassAged, mEmber);
  for (const sx of [-7, 6]) {
    for (const sz of [-7, 6]) {
      vol.box(cx + sx, 31, cz + sz, cx + sx + 1, 41, cz + sz + 1, P.copperBurnished, mEmber);
    }
  }
  vol.box(cx - 4, 29, cz - 4, cx + 4, 38, cz + 4, P.emberCore, mEmber);
  vol.box(cx - 2, 31, cz - 2, cx + 2, 40, cz + 2, P.emberGlow, mEmber);

  // Stepped verdigris-patinated pagoda heat hood & top brass finial ring (vy = 42..49)
  vol.box(cx - 8, 42, cz - 8, cx + 8, 43, cz + 8, P.verdigrisMid, mStone);
  vol.box(cx - 5, 44, cz - 5, cx + 5, 45, cz + 5, P.verdigrisDark, mStone);
  vol.box(cx - 3, 46, cz - 3, cx + 3, 47, cz + 3, P.copperBurnished, mEmber);
  vol.box(cx - 1, 48, cz - 1, cx + 1, 49, cz + 1, P.brassBright, mEmber);
}

function sculptRunesmithApronCoat(vol) {
  const mCloth = vol.primaryMat;
  const mBrass = vol.secondaryMat;
  const cx = 14;
  const cz = 9;

  // 1-voxel-thin (`sculptThinMembrane` via `thinQuad`, `thickness: 1`) split fireproof apron & coat skirt (vy = 0..15)
  for (const side of [-1, 1]) {
    const xA = side < 0 ? cx - 7 : cx + 2;
    const xB = side < 0 ? cx - 2 : cx + 7;
    vol.thinQuad([xA, 0, cz + 4], [xB, 0, cz + 4], [xA, 15, cz + 3], [xB, 15, cz + 3], {
      thickness: 1,
      color: P.ironwoodMid,
      edgeColor: P.ironwoodMid,
      matKey: mCloth,
    });
    vol.box(xA, 0, cz + 4, xB, 1, cz + 4, P.brassAged, mBrass);
  }
  vol.thinQuad([cx - 7, 0, cz - 4], [cx + 7, 0, cz - 4], [cx - 7, 15, cz - 3], [cx + 7, 15, cz - 3], {
    thickness: 1,
    color: P.ironwoodDark,
    edgeColor: P.ironwoodDark,
    matKey: mCloth,
  });
  for (const sx of [cx - 7, cx + 7]) {
    vol.thinQuad([sx, 4, cz - 4], [sx, 4, cz + 4], [sx, 15, cz - 3], [sx, 15, cz + 3], {
      thickness: 1,
      color: P.ironwoodDark,
      edgeColor: P.ironwoodDark,
      matKey: mCloth,
    });
  }

  // Brass-buckled smithing tool belt & side tongs pouch (vy = 15..18)
  vol.hollowBox(cx - 8, 15, cz - 4, cx + 8, 18, cz + 4, 2, P.copperBurnished, mBrass);
  vol.box(cx - 2, 15, cz + 4, cx + 2, 18, cz + 5, P.brassBright, mBrass);
  vol.box(cx + 8, 11, cz - 2, cx + 9, 17, cz + 2, P.ironwoodWarm, mCloth);

  // Quilted oxhide upper coat shell + riveted brass chest forge-bib + rolled collar (vy = 19..33)
  vol.hollowBox(cx - 7, 19, cz - 3, cx + 7, 30, cz + 3, 2, P.ironwoodMid, mCloth);
  vol.box(cx - 5, 20, cz + 3, cx + 5, 29, cz + 4, P.copperBurnished, mBrass);
  vol.set(cx - 4, 27, cz + 5, P.brassBright, mBrass);
  vol.set(cx + 4, 27, cz + 5, P.brassBright, mBrass);
  vol.hollowBox(cx - 5, 31, cz - 3, cx + 5, 33, cz + 2, 2, P.ironwoodDark, mCloth);

  // Articulated dwarven sleeves with riveted brass forearm gauntlets
  for (const dir of [-1, 1]) {
    const sx0 = dir < 0 ? cx - 11 : cx + 8;
    const sx1 = dir < 0 ? cx - 8 : cx + 11;
    vol.box(sx0, 22, cz - 2, sx1, 30, cz + 2, P.ironwoodMid, mCloth);
    vol.box(sx0, 17, cz - 2, sx1, 21, cz + 2, P.brassAged, mBrass);
  }
  vol.structuralPrimitiveCount = 22;
}

function sculptMinerLanternBrassHelm(vol) {
  const mBrass = vol.primaryMat;
  const mGlow = vol.secondaryMat;
  const cx = 10;
  const cz = 11;

  // 1-voxel-thin (`sculptThinMembrane` via `thinQuad`, `thickness: 1`) quilted leather neck-guard flaps grounded at vy = 0..6
  for (const dir of [-1, 1]) {
    const fx = dir < 0 ? cx - 7 : cx + 7;
    vol.thinQuad([fx, 0, cz - 6], [fx, 0, cz + 3], [fx, 6, cz - 6], [fx, 6, cz + 4], {
      thickness: 1,
      color: P.ironwoodDark,
      edgeColor: P.ironwoodDark,
      matKey: mBrass,
    });
  }
  vol.thinQuad([cx - 7, 0, cz - 6], [cx + 7, 0, cz - 6], [cx - 7, 6, cz - 6], [cx + 7, 6, cz - 6], {
    thickness: 1,
    color: P.ironwoodMid,
    edgeColor: P.ironwoodMid,
    matKey: mBrass,
  });

  // Wide chamfered burnished-brass rockfall brim (vy = 6..8) with hollow head opening
  vol.box(cx - 8, 6, cz - 8, cx + 8, 8, cz + 8, P.copperBurnished, mBrass);
  vol.carve(cx - 8, 6, cz - 8, cx - 8, 8, cz - 8);
  vol.carve(cx + 8, 6, cz - 8, cx + 8, 8, cz - 8);
  vol.carve(cx - 8, 6, cz + 8, cx - 8, 8, cz + 8);
  vol.carve(cx + 8, 6, cz + 8, cx + 8, 8, cz + 8);
  vol.carve(cx - 5, 6, cz - 5, cx + 5, 8, cz + 5);

  // Stepped octagonal dwarven brass dome + riveted central rock-deflecting spine crest (vy = 9..17)
  vol.box(cx - 7, 9, cz - 7, cx + 7, 13, cz + 7, P.brassAged, mBrass);
  vol.carve(cx - 4, 9, cz - 4, cx + 4, 11, cz + 4);
  vol.box(cx - 5, 14, cz - 5, cx + 5, 16, cz + 5, P.copperBurnished, mBrass);
  vol.box(cx - 1, 16, cz - 7, cx + 1, 18, cz + 6, P.brassBright, mBrass);
  for (const sx of [cx - 7, cx + 7]) {
    vol.box(sx, 10, cz - 2, sx, 12, cz + 2, P.basaltLight, mBrass);
  }

  // Forehead explosion-proof brass carbide-crystal lantern housing + glowing amber lens (+Z)
  vol.box(cx - 3, 9, cz + 7, cx + 3, 15, cz + 9, P.ironwoodWarm, mBrass);
  vol.hollowBox(cx - 3, 9, cz + 9, cx + 3, 15, cz + 10, 1, P.brassBright, mBrass);
  vol.box(cx - 1, 11, cz + 10, cx + 1, 13, cz + 10, P.emberGlow, mGlow);
  vol.structuralPrimitiveCount = 16;
}

function sculptVeinsilverGreataxe(vol) {
  const mSteel = vol.primaryMat;
  const mSilver = vol.secondaryMat;
  const cx = 19;
  const cz = 6;

  // Grounded brass-shod pommel spike & flared butt-cap (vy = 0..5)
  vol.box(cx - 1, 0, cz - 1, cx + 1, 2, cz + 1, P.brassBright, mSteel);
  vol.box(cx - 2, 3, cz - 2, cx + 2, 5, cz + 2, P.copperBurnished, mSteel);

  // Leather-wrapped ironwood two-handed haft with riveted brass grip ferrules (vy = 6..42)
  vol.box(cx - 1, 6, cz - 1, cx + 1, 42, cz + 1, P.ironwoodMid, mSteel);
  for (const gy of [15, 28]) {
    vol.box(cx - 2, gy, cz - 2, cx + 2, gy + 1, cz + 2, P.brassAged, mSteel);
  }

  // Heavy riveted brass & basalt central axe-socket block (vy = 38..50)
  vol.box(cx - 3, 38, cz - 2, cx + 3, 50, cz + 2, P.copperBurnished, mSteel);
  vol.box(cx - 2, 40, cz - 3, cx + 2, 48, cz + 3, P.basaltDeep, mSteel);

  // Top tapered rock-splitting armor spike via VoxelCraftKernel `sculptTaperedBlade`
  vol.grid.sculptTaperedBlade({
    cx,
    cz,
    yStart: 50,
    yTip: 60,
    baseHalfW: 2,
    edgeColor: P.veinsilver,
    coreColor: P.basaltMid,
    fullerColor: P.veinsilverBlue,
    matKey: mSilver,
  });

  // Twin bearded crescent rockbreaker axe blades (-X & +X) with 1-voxel chamfered veinsilver edge
  for (const dir of [-1, 1]) {
    const x1 = cx + dir * 4;
    const x2 = cx + dir * 8;
    const x3 = cx + dir * 11;
    const x4 = cx + dir * 13;
    vol.box(Math.min(x1, x2), 40, cz - 1, Math.max(x1, x2), 49, cz + 1, P.basaltMid, mSteel);
    vol.box(Math.min(x2, x3), 37, cz, Math.max(x2, x3), 52, cz, P.basaltAshlar, mSteel);
    vol.box(Math.min(x3, x4), 35, cz, Math.max(x3, x4), 54, cz, P.veinsilver, mSilver);
    vol.box(cx + dir * 6, 43, cz - 1, cx + dir * 8, 46, cz + 1, P.veinsilverBlue, mSilver);
  }
  vol.structuralPrimitiveCount = 18;
}

function sculptForgedBronzeCarillonHorn(vol) {
  const mBronze = vol.primaryMat;
  const mVerdigris = vol.secondaryMat;
  const cx = 13;
  const cz = 14;

  // Grounded flared octagonal forged-bronze bass bell resting at vy = 0..13 (+Z forward bell mouth)
  vol.box(cx - 7, 0, cz + 3, cx + 7, 12, cz + 11, P.copperBurnished, mBronze);
  vol.hollowBox(cx - 8, 0, cz + 9, cx + 8, 13, cz + 12, 2, P.brassBright, mBronze);
  vol.carve(cx - 5, 2, cz + 6, cx + 5, 10, cz + 13);
  vol.box(cx - 5, 2, cz + 5, cx + 5, 10, cz + 5, P.ironwoodDark, mBronze);

  // Lower U-bend resonance chamber curving back toward -Z (vy = 2..16)
  vol.box(cx - 4, 2, cz - 8, cx + 4, 8, cz + 4, P.copperBurnished, mBronze);
  vol.box(cx - 5, 7, cz - 10, cx + 5, 24, cz - 4, P.brassAged, mBronze);
  vol.carve(cx - 2, 9, cz - 8, cx + 2, 22, cz - 6);

  // Verdigris-patinated tuning-slide cross-braces & acoustic valves (vy = 16..28)
  vol.box(cx - 6, 17, cz - 5, cx + 6, 20, cz + 4, P.verdigrisMid, mVerdigris);
  for (const vx of [cx - 3, cx, cx + 3]) {
    vol.box(vx, 21, cz - 1, vx, 25, cz + 1, P.brassBright, mBronze);
  }

  // Crimson dwarven carillon pennant banner (`sculptThinMembrane`, `thickness: 1`) beneath upper lead-pipe
  vol.thinQuad([cx, 15, cz + 1], [cx, 15, cz + 8], [cx, 29, cz + 1], [cx, 29, cz + 8], { thickness: 1, color: P.crimsonBanner, edgeColor: P.crimsonBanner, matKey: mVerdigris });
  vol.box(cx, 15, cz + 1, cx, 15, cz + 8, P.brassBright, mBronze);

  // Upper lead-pipe arch & silver-rimmed mouthpiece (vy = 25..40)
  vol.box(cx - 3, 25, cz - 9, cx + 3, 34, cz - 4, P.copperBurnished, mBronze);
  vol.box(cx - 2, 31, cz - 8, cx + 2, 35, cz + 7, P.brassAged, mBronze);
  vol.box(cx - 3, 32, cz + 7, cx + 3, 36, cz + 10, P.veinsilver, mBronze);
  vol.structuralPrimitiveCount = 19;
}

function sculptRockboarRibSkillet(vol) {
  const mAtlas = vol.primaryMat;
  const cx = 14;
  const cz = 11;

  // Heavy double-handled rectangular cast-iron skillet grounded at vy = 0..4 (single material 1 DC!)
  vol.box(cx - 10, 0, cz - 8, cx + 10, 1, cz + 8, P.basaltDeep, mAtlas);
  vol.box(cx - 11, 1, cz - 9, cx + 11, 1, cz + 9, P.basaltMid, mAtlas);
  vol.hollowBox(cx - 11, 2, cz - 9, cx + 11, 4, cz + 9, 1, P.basaltMid, mAtlas);
  vol.box(cx - 13, 2, cz - 3, cx - 11, 3, cz + 3, P.basaltDeep, mAtlas);
  vol.box(cx + 11, 2, cz - 3, cx + 13, 3, cz + 3, P.basaltDeep, mAtlas);

  // Glazed chargrilled rockboar prime rib rack + 4 protruding curved ivory rib bones
  vol.box(cx - 8, 2, cz - 5, cx + 2, 6, cz + 3, P.ribGlaze, mAtlas);
  vol.box(cx - 7, 7, cz - 4, cx + 1, 7, cz + 2, P.copperBurnished, mAtlas);
  for (const rx of [cx - 7, cx - 4, cx - 1, cx + 1]) {
    vol.box(rx, 4, cz + 3, rx, 6, cz + 6, P.ivoryBone, mAtlas);
    vol.set(rx, 7, cz + 6, P.ivoryBone, mAtlas);
  }

  // Stepped roasted mountain-garlic mash mound, blistered red pepper & rosemary sprig
  vol.box(cx + 4, 2, cz - 5, cx + 9, 4, cz, P.garlicCream, mAtlas);
  vol.box(cx + 5, 5, cz - 4, cx + 8, 5, cz - 1, P.garlicCream, mAtlas);
  vol.set(cx + 6, 6, cz - 2, P.brassAged, mAtlas);
  vol.box(cx + 5, 2, cz + 2, cx + 8, 4, cz + 5, P.crimsonValve, mAtlas);
  vol.box(cx - 6, 8, cz - 2, cx - 2, 8, cz - 1, P.herbGreen, mAtlas);
  vol.structuralPrimitiveCount = 15;
}

function sculptSingleMaltStein(vol) {
  const mAtlas = vol.primaryMat;
  const cx = 10;
  const cz = 10;

  // Octagonal carved basalt-and-brass hooped dwarven beer stein grounded at vy = 0..17 (single material 1 DC!)
  vol.box(cx - 6, 0, cz - 6, cx + 5, 2, cz + 6, P.copperBurnished, mAtlas);
  vol.box(cx - 6, 2, cz - 6, cx + 5, 16, cz + 6, P.basaltAshlar, mAtlas);
  for (const [xCorner, zCorner] of [
    [cx - 6, cz - 6],
    [cx + 5, cz - 6],
    [cx - 6, cz + 6],
    [cx + 5, cz + 6],
  ]) {
    vol.carve(xCorner, 0, zCorner, xCorner, 16, zCorner);
  }
  // Twin brass barrel hoops & front dwarven anvil crest
  vol.hollowBox(cx - 6, 5, cz - 6, cx + 5, 6, cz + 6, 1, P.brassAged, mAtlas);
  vol.hollowBox(cx - 6, 12, cz - 6, cx + 5, 13, cz + 6, 1, P.brassAged, mAtlas);
  vol.box(cx - 2, 8, cz + 6, cx + 1, 10, cz + 7, P.brassBright, mAtlas);

  // Sturdy carved basalt D-handle on +X (x = cx+6..cx+9)
  vol.box(cx + 5, 4, cz - 1, cx + 9, 6, cz + 1, P.basaltMid, mAtlas);
  vol.box(cx + 8, 6, cz - 1, cx + 9, 13, cz + 1, P.basaltMid, mAtlas);
  vol.box(cx + 5, 12, cz - 1, cx + 9, 14, cz + 1, P.basaltMid, mAtlas);

  // Peated amber malt liquor rim & billowing snowy foam head (vy = 16..20)
  vol.box(cx - 5, 16, cz - 5, cx + 4, 17, cz + 5, P.brassAged, mAtlas);
  vol.box(cx - 4, 17, cz - 4, cx + 3, 19, cz + 4, P.foamWhite, mAtlas);
  vol.box(cx - 3, 20, cz - 3, cx + 2, 20, cz + 3, P.foamWhite, mAtlas);
  vol.box(cx - 2, 15, cz + 6, cx, 18, cz + 6, P.foamWhite, mAtlas);

  // Tilted-open hinged conical brass dust-lid perched above +X thumb hinge (vy = 15..26)
  vol.box(cx + 5, 15, cz - 2, cx + 7, 19, cz + 2, P.copperBurnished, mAtlas);
  vol.box(cx + 6, 18, cz - 4, cx + 8, 25, cz + 4, P.brassBright, mAtlas);
  vol.set(cx + 9, 22, cz, P.copperBurnished, mAtlas);
  vol.structuralPrimitiveCount = 16;
}

function sculptAncestralAnvilCharterTablet(vol) {
  const mStone = vol.primaryMat;
  const mSilver = vol.secondaryMat;
  const cx = 15;
  const cz = 11;

  // Stepped basalt altar plinth with corner forge-ember braziers (vy = 0..7)
  vol.box(cx - 12, 0, cz - 8, cx + 12, 3, cz + 8, P.basaltDeep, mStone);
  vol.box(cx - 10, 4, cz - 7, cx + 10, 6, cz + 7, P.basaltMid, mStone);
  for (const sx of [cx - 11, cx + 10]) {
    vol.box(sx, 4, cz + 6, sx + 1, 7, cz + 7, P.copperBurnished, mStone);
    vol.set(sx, 8, cz + 6, P.emberGlow, mSilver);
  }

  // Twin-horned sacred black-iron dwarven anvil pedestal block (vy = 7..16)
  vol.box(cx - 6, 7, cz - 4, cx + 6, 11, cz + 4, P.basaltDeep, mStone);
  vol.box(cx - 8, 12, cz - 5, cx + 8, 15, cz + 5, P.basaltAshlar, mStone);
  for (let h = 1; h <= 5; h += 1) {
    const hw = Math.max(1, 3 - Math.floor(h / 2));
    vol.box(cx - 8 - h, 13, cz - hw, cx - 8 - h, 15, cz + hw, P.basaltMid, mStone);
    vol.box(cx + 8 + h, 13, cz - hw, cx + 8 + h, 15, cz + hw, P.basaltMid, mStone);
  }

  // Upright forged-orichalcum charter stele framed by basalt pilasters & glowing veinsilver oath runes (vy = 16..36)
  vol.box(cx - 8, 16, cz - 3, cx + 8, 32, cz + 3, P.copperBurnished, mStone);
  vol.box(cx - 9, 16, cz - 3, cx - 8, 31, cz + 3, P.basaltLight, mStone);
  vol.box(cx + 8, 16, cz - 3, cx + 9, 31, cz + 3, P.basaltLight, mStone);

  // Seven-clans veinsilver rune columns & crowned hammer-anvil pediment
  for (const rx of [cx - 4, cx, cx + 4]) {
    vol.box(rx, 19, cz + 3, rx + 1, 29, cz + 4, P.veinsilverBlue, mSilver);
  }
  vol.box(cx - 5, 24, cz + 3, cx + 5, 25, cz + 4, P.veinsilver, mSilver);
  vol.box(cx - 7, 33, cz - 3, cx + 7, 34, cz + 3, P.brassAged, mStone);
  vol.box(cx - 3, 35, cz - 2, cx + 3, 36, cz + 2, P.brassBright, mSilver);
  vol.structuralPrimitiveCount = 20;
}

function sculptDeepveinPressureValveConsole(vol) {
  const mBrass = vol.primaryMat;
  const mStone = vol.secondaryMat;
  const cx = 17;
  const cz = 12;

  // Heavy basalt & ironwood geothermal manifold cabinet grounded at vy = 0..17
  vol.box(cx - 12, 0, cz - 8, cx + 12, 3, cz + 8, P.basaltDeep, mStone);
  vol.box(cx - 11, 4, cz - 6, cx + 11, 16, cz + 7, P.basaltAshlar, mStone);
  vol.hollowBox(cx - 8, 6, cz + 7, cx + 8, 14, cz + 8, 1, P.copperBurnished, mBrass);
  vol.box(cx - 12, 17, cz - 6, cx + 12, 19, cz + 8, P.ironwoodMid, mStone);

  // Slanted drafting cradle & unrolled azure engineering blueprint (+Z tabletop, vy = 20..22)
  vol.box(cx - 11, 20, cz - 3, cx + 11, 20, cz + 7, P.blueprintDeep, mBrass);
  vol.hollowBox(cx - 9, 20, cz - 1, cx + 9, 21, cz + 5, 1, P.blueprintLine, mBrass);
  vol.box(cx + 7, 21, cz + 1, cx + 10, 21, cz + 4, P.brassBright, mBrass);

  // Twin rear vertical riveted copper steam riser pipes, cross-manifold & twin pressure dials (-Z, vy = 4..34)
  for (const px of [cx - 9, cx + 7]) {
    vol.box(px, 4, cz - 9, px + 2, 30, cz - 7, P.copperBurnished, mBrass);
    vol.box(px - 1, 18, cz - 10, px + 3, 19, cz - 6, P.brassAged, mBrass);
    // Round brass pressure-gauge dial on top of riser
    vol.box(px - 1, 31, cz - 9, px + 3, 34, cz - 7, P.brassBright, mBrass);
    vol.box(px, 32, cz - 6, px + 2, 33, cz - 6, P.emberGlow, mBrass);
  }
  vol.box(cx - 10, 27, cz - 9, cx + 10, 29, cz - 7, P.brassAged, mBrass);

  // Spoked crimson master shutoff handwheel centered on manifold front
  vol.box(cx - 1, 25, cz - 6, cx + 1, 27, cz - 3, P.basaltLight, mStone);
  vol.hollowBox(cx - 4, 23, cz - 3, cx + 4, 30, cz - 2, 1, P.crimsonValve, mBrass);
  vol.box(cx - 4, 26, cz - 3, cx + 4, 27, cz - 2, P.crimsonValve, mBrass);
  vol.box(cx, 23, cz - 3, cx, 30, cz - 2, P.brassBright, mBrass);
  vol.structuralPrimitiveCount = 21;
}

export const COPPERANVIL_ASSET_SPECS = Object.freeze([
  // =========================================================================
  // 1. 建筑 (2 ArchitecturalMassingAndDecayBase entries, bounds.min.y === -2.6)
  // =========================================================================
  {
    id: 'c3_ca_bld_stepped_gable_assay_guildhall',
    name: '铜砧阶梯山墙矿石验金公所',
    nameEn: 'Copperanvil Stepped-Gable Ore Assay Guildhall',
    lore: '铜砧炉堡主街核心的T字形双层矿石验金与度量公所，深灰玄武岩阶梯山墙镶嵌黄铜铆钉箍带，后翼直通地热试金高炉烟道。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['culture', 'commonwealth_copperanvil', 'building', 'assay_guildhall', 'stepped_gable'],
    voxelSizeMeters: 0.10,
    allowSubmergedBelowZero: true,
    declaredPrimitives: 43,
    declaredVertices: 12620,
    declaredDrawCalls: 3,
    sharedMaterialKeys: [
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_verdigris_slate',
    ],
    massingConfig: {
      buildingRole: 'assay_guildhall',
      massingTopology: 'T_junction',
      stories: 2,
      primaryWidthM: 6.4,
      primaryDepthM: 6.2,
      primaryWallHeightM: 5.8,
      foundationSkirtDepthM: 2.6,
      doorClearWidthM: 1.8,
      doorClearHeightM: 2.4,
      doorPortalCenter: { x: 0, y: 1.2, z: 1.9 },
    },
    boxes: Object.freeze({
      sx: 62,
      sy: 82,
      sz: 62,
      voxelSizeMeters: 0.10,
      originY: -2.6,
      sculptFn: sculptAssayGuildhall,
    }),
  },

  {
    id: 'c3_ca_bld_geothermal_malt_brewhouse',
    name: '地热铜釜黑麦精酿酒坊',
    nameEn: 'Copperanvil Geothermal Copper-Kettle Malt Brewhouse',
    lore: '依托山岳地热蒸汽管网运作的L字翼双层矮人黑麦酒坊，外墙侧翼矗立巨型铆接紫铜糖化釜，二层设烘麦阁楼与重檐烟囱。',
    category: 'building',
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags: ['culture', 'commonwealth_copperanvil', 'building', 'brewhouse', 'geothermal'],
    voxelSizeMeters: 0.10,
    allowSubmergedBelowZero: true,
    declaredPrimitives: 40,
    declaredVertices: 13248,
    declaredDrawCalls: 3,
    sharedMaterialKeys: [
      'voxel_copperanvil_basalt_ashlar',
      'voxel_copperanvil_riveted_brass',
      'voxel_copperanvil_verdigris_slate',
    ],
    massingConfig: {
      buildingRole: 'malt_brewhouse',
      massingTopology: 'L_wing',
      stories: 2,
      primaryWidthM: 6.4,
      primaryDepthM: 6.0,
      primaryWallHeightM: 5.4,
      foundationSkirtDepthM: 2.6,
      doorClearWidthM: 1.8,
      doorClearHeightM: 2.4,
      doorPortalCenter: { x: -0.9, y: 1.2, z: 0.4 },
    },
    boxes: Object.freeze({
      sx: 64,
      sy: 82,
      sz: 60,
      voxelSizeMeters: 0.10,
      originY: -2.6,
      sculptFn: sculptGeothermalBrewhouse,
    }),
  },

  // =========================================================================
  // 2. 室内家具 (2 PlaceableInteriorFurnishingBase entries, bounds.min.y === 0)
  // =========================================================================
  {
    id: 'c3_ca_furn_riveted_strongbox_vault_counter',
    name: '玄武岩基铁木铆铜金库掌柜台',
    nameEn: 'Basalt-Plinth Riveted Brass Strongbox Vault Counter',
    lore: '铜砧矿石行会与铁匠铺标配的三格重型掌柜台，玄武岩底座内嵌双门黄铜密码金库，铁木台面置有验金天平与账册。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['culture', 'commonwealth_copperanvil', 'furnishing', 'counter', 'strongbox_vault'],
    voxelSizeMeters: 0.036,
    declaredPrimitives: 39,
    declaredVertices: 3184,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_riveted_brass'],
    furnishingConfig: {
      functionalSlotType: 'counter',
      footprintW: 3,
      footprintD: 1,
      heightM: 1.24,
      purchaseCostGp: 68,
      requiresFrontAccessClearance: true,
      contributionSpec: {
        comfortScoreDelta: 4,
        displaySlotCapacity: 4,
        storageSlotCapacity: 8,
        customerSeatCapacity: 0,
        lightRadiusM: 0,
      },
      interactionActionId: 'operate_dwarven_vault_counter',
    },
    boxes: Object.freeze({
      sx: 56,
      sy: 36,
      sz: 22,
      voxelSizeMeters: 0.036,
      originY: 0,
      sculptFn: sculptStrongboxVaultCounter,
    }),
  },

  {
    id: 'c3_ca_furn_geothermal_slag_brazier_lamp',
    name: '地热熔渣黄铜栅格暖炉灯柱',
    nameEn: 'Geothermal Slag Brass-Grille Brazier Lamp Pillar',
    lore: '以耐火玄武岩方柱托举黄铜栅格炉膛的室内取暖照明一体灯柱，炉芯盛放长明赤铁地热熔渣晶块，暖光可照亮整座石厅。',
    category: 'furnishing',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: ['culture', 'commonwealth_copperanvil', 'furnishing', 'lighting', 'geothermal_brazier'],
    voxelSizeMeters: 0.034,
    declaredPrimitives: 18,
    declaredVertices: 2412,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_ember_glow'],
    furnishingConfig: {
      functionalSlotType: 'lighting',
      footprintW: 1,
      footprintD: 1,
      heightM: 1.68,
      purchaseCostGp: 42,
      requiresFrontAccessClearance: false,
      contributionSpec: {
        comfortScoreDelta: 6,
        displaySlotCapacity: 0,
        storageSlotCapacity: 0,
        customerSeatCapacity: 0,
        lightRadiusM: 7.5,
      },
      interactionActionId: 'stoke_geothermal_brazier_valve',
    },
    boxes: Object.freeze({
      sx: 22,
      sy: 51,
      sz: 22,
      voxelSizeMeters: 0.034,
      originY: 0,
      sculptFn: sculptGeothermalBrazierLamp,
    }),
  },

  // =========================================================================
  // 3. 文化华服 (2 IsekaiRelicAndGuildArtifactBase garment entries, bounds.min.y === 0)
  // =========================================================================
  {
    id: 'c3_ca_garment_runesmith_leather_apron_coat',
    name: '宗师符文金铆耐火锻造大衣',
    nameEn: 'Master Runesmith Brass-Riveted Fireproof Apron Coat',
    lore: '铜砧高阶铁匠宗师执锤时穿戴的厚重岩牛皮锻造外衣，胸前覆有双层黄铜铆钉隔热护裙与工具挂袋，下摆镌刻山岳耐火符文。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'garment', 'dwarven', 'apron', 'runesmith'],
    voxelSizeMeters: 0.026,
    declaredPrimitives: 22,
    declaredVertices: 2240,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_cloth_matte', 'voxel_copperanvil_riveted_brass'],
    garmentConfig: {
      slot: 'upper_outfit',
      shellLayer: 3,
      shellOffsetMeters: 0.038,
      bodyMask: [
        'CHEST',
        'BACK',
        'ABDOMEN',
        'PELVIS',
        'UPPER_ARM_L',
        'UPPER_ARM_R',
        'FOREARM_L',
        'FOREARM_R',
      ],
      preserveMask: ['NECK', 'HAND_L', 'HAND_R'],
      requiredBones: [
        'spine',
        'chest',
        'pelvis',
        'upperArm.L',
        'upperArm.R',
        'forearm.L',
        'forearm.R',
      ],
      clearanceByRegion: {
        CHEST: 0.038,
        BACK: 0.038,
        ABDOMEN: 0.038,
        PELVIS: 0.038,
        UPPER_ARM_L: 0.034,
        UPPER_ARM_R: 0.034,
        FOREARM_L: 0.034,
        FOREARM_R: 0.034,
      },
      incompatibleTags: ['full_plate_surcoat'],
      defaultPrimaryDyeId: 'dye_copperanvil_charred_oxhide',
      defaultSecondaryDyeId: 'dye_forge_ember_ochre',
      collectionId: 'copperanvil_dwarven',
      acquisitionChannels: ['copperanvil_master_armorer', 'smithing_guild_rank_reward'],
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '烟熏铆钉厚皮铁匠围裙',
        maskedLoreZh: '沾满炉灰与铁屑的厚实皮大衣，内衬隐约可见暗金符文针脚。',
      },
      revealedTrueState: {
        trueNameZh: '宗师符文金铆耐火锻造大衣',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { fireResistancePct: 25, smithingCheckBonus: 2 },
        passivePowers: ['forge_spark_immunity', 'copperanvil_brotherhood_salute'],
      },
    },
    boxes: Object.freeze({
      sx: 28,
      sy: 36,
      sz: 18,
      voxelSizeMeters: 0.026,
      originY: 0,
      sculptFn: sculptRunesmithApronCoat,
    }),
  },

  {
    id: 'c3_ca_garment_miner_lantern_brass_helm',
    name: '矮人黄铜防落石矿灯盔',
    nameEn: 'Dwarven Brass Rockfall-Guard Miner Lantern Helm',
    lore: '深井勘探队与发条考工技师通用的阶梯脊棱黄铜重盔，额前铆接防爆水晶矿石灯匣，两侧垂下护颈铆皮衬垫。',
    category: 'garment',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'garment', 'headwear', 'miner_helm', 'dwarven'],
    voxelSizeMeters: 0.024,
    declaredPrimitives: 16,
    declaredVertices: 1408,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_riveted_brass', 'voxel_copperanvil_ember_glow'],
    garmentConfig: {
      slot: 'headwear_hat',
      shellLayer: 3,
      shellOffsetMeters: 0.032,
      bodyMask: ['NECK'],
      preserveMask: ['CHEST', 'BACK'],
      requiredBones: ['head', 'neck'],
      clearanceByRegion: {
        NECK: 0.032,
      },
      incompatibleTags: ['hood_up_cloak'],
      defaultPrimaryDyeId: 'dye_copperanvil_burnished_brass',
      defaultSecondaryDyeId: 'dye_basalt_slate_grey',
      collectionId: 'copperanvil_dwarven',
      acquisitionChannels: ['deepwell_miners_quartermaster', 'copperanvil_armorer'],
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'D',
      appraisalDifficultyDc: 12,
      unidentifiedMask: {
        maskedNameZh: '带灯匣的旧黄铜矿工盔',
        maskedLoreZh: '盔顶有数道落石砸出的浅坑，额前水晶灯匣仍完好无损。',
      },
      revealedTrueState: {
        trueNameZh: '矮人黄铜防落石矿灯盔',
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: { darkvisionBonusM: 12, rockfallBluntMitigationPct: 18 },
        passivePowers: ['hands_free_tunnel_illumination'],
      },
    },
    boxes: Object.freeze({
      sx: 20,
      sy: 20,
      sz: 23,
      voxelSizeMeters: 0.024,
      originY: 0,
      sculptFn: sculptMinerLanternBrassHelm,
    }),
  },

  // =========================================================================
  // 4. 兵器工具与乐器 (2 IsekaiRelicAndGuildArtifactBase weapon_tool entries)
  // =========================================================================
  {
    id: 'c3_ca_wep_mithril_inlaid_greataxe',
    name: '秘银嵌纹双刃破岩战斧',
    nameEn: 'Veinsilver-Inlaid Twin-Bit Rockbreaker Greataxe',
    lore: '铜砧山岳铁卫将领执掌的双刃重型破岩战斧，黑钢斧刃嵌有亮银山岳几何秘银纹，既可劈裂重甲亦可一击凿穿矿脉岩障。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'weapon_tool', 'greataxe', 'mithril', 'two_handed'],
    voxelSizeMeters: 0.019,
    declaredPrimitives: 18,
    declaredVertices: 2000,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_mithril_gleam'],
    attachmentConfig: {
      primarySocket: 'grip.R',
      primaryPos: { x: 0, y: 0.45, z: 0 },
      secondarySocket: 'grip.L',
      secondaryPos: { x: 0, y: 0.2, z: 0 },
      stowSocket: 'back.high',
      stowParentBone: 'chest',
      stowPos: { x: 0, y: 0.08, z: -0.15 },
    },
    relicConfig: {
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'B',
      appraisalDifficultyDc: 15,
      unidentifiedMask: {
        maskedNameZh: '沉重的双刃玄铁大斧',
        maskedLoreZh: '斧面覆着灰黑矿垢，挥动时刃口隐现银蓝寒芒。',
      },
      revealedTrueState: {
        trueNameZh: '秘银嵌纹双刃破岩战斧',
        alignmentAspect: 'blessed',
        trueRarity: 'very_rare',
        trueStats: { damageDice: '1d12+3', armorPenetration: 3, rockVeinBonusMultiplier: 1.8 },
        passivePowers: ['sunder_stone_constructs', 'mithril_edge_keenness'],
      },
    },
    boxes: Object.freeze({
      sx: 38,
      sy: 64,
      sz: 12,
      voxelSizeMeters: 0.019,
      originY: 0,
      sculptFn: sculptVeinsilverGreataxe,
    }),
  },

  {
    id: 'c3_ca_inst_forged_bronze_carillon_horn',
    name: '先祖山岳共鸣青铜低音号角',
    nameEn: 'Ancestral Mountain-Resonance Forged Bronze Bass Horn',
    lore: '以整块锻打青铜折弯铆接而成的矮人军乐低音方口号角，吹奏时浑厚泛音可在深邃山谷与地下矿道间传递十里军情。',
    category: 'weapon_tool',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'weapon_tool', 'instrument', 'bronze_horn'],
    voxelSizeMeters: 0.018,
    declaredPrimitives: 19,
    declaredVertices: 1792,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_riveted_brass', 'voxel_copperanvil_verdigris_slate'],
    attachmentConfig: {
      primarySocket: 'grip.R',
      primaryPos: { x: 0, y: 0.3, z: 0.05 },
      secondarySocket: 'grip.L',
      secondaryPos: { x: 0, y: 0.35, z: 0.22 },
      stowSocket: 'back.low',
      stowParentBone: 'spine',
      stowPos: { x: 0.12, y: 0.04, z: -0.14 },
    },
    relicConfig: {
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'C',
      appraisalDifficultyDc: 13,
      unidentifiedMask: {
        maskedNameZh: '铜绿斑驳的折角重铜号',
        maskedLoreZh: '沉甸甸的方截面锻铜乐器，号口刻有矮人行军节拍符记。',
      },
      revealedTrueState: {
        trueNameZh: '先祖山岳共鸣青铜低音号角',
        alignmentAspect: 'blessed',
        trueRarity: 'rare',
        trueStats: { bardicMoraleRadiusM: 18, thunderResonanceBonus: 2 },
        passivePowers: ['stonehall_echo_rally', 'shatter_loose_stalactites'],
      },
    },
    boxes: Object.freeze({
      sx: 26,
      sy: 39,
      sz: 28,
      voxelSizeMeters: 0.018,
      originY: 0,
      sculptFn: sculptForgedBronzeCarillonHorn,
    }),
  },

  // =========================================================================
  // 5. 山岳炉宴与器皿 (2 MonsterCulinaryIngredientAndDishBase entries, drawCalls = 1)
  // =========================================================================
  {
    id: 'c3_ca_dish_charcoal_rockboar_rib_skillet',
    name: '黑铁方盘炭烤岩猪肋排配蒜泥',
    nameEn: 'Cast-Iron Skillet Charcoal Rockboar Ribs with Roasted Garlic',
    lore: '铜砧炉堡矿工收工必点的黑铁双耳方盘硬菜，以黄金乡矿盐与黑麦啤腌渍整扇厚切岩猪肋排，地热炭火猛烤至焦香流油，佐烤蒜泥球。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['culture', 'commonwealth_copperanvil', 'dish_tableware', 'dish', 'rockboar_ribs'],
    voxelSizeMeters: 0.016,
    declaredPrimitives: 15,
    declaredVertices: 1476,
    declaredDrawCalls: 1,
    sharedMaterialKeys: ['voxel_culinary_dwarven_feast_atlas'],
    culinaryConfig: {
      entryKind: 'dish',
      sourceMonsterIds: ['c2_mon_magma_crucible_salamander'],
      anatomicalPartId: 'rockboar_prime_rib_rack',
      prepRequirements: [
        {
          stepId: 'rub_halite_malt_glaze',
          method: 'parboil',
          labelZh: '以魔素矿盐与黑麦酒揉搓去腥软化厚筋',
          checkSkill: '求生',
          checkDc: 11,
          mandatoryForEdibility: true,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'iron_skillet',
        heatLevel: 'roaring_sear',
        cookDurationSec: 18,
        requiredIngredients: [
          { ingredientId: 'ing_rockboar_rib_rack', qty: 2 },
          { ingredientId: 'ing_mana_halite_salt_core', qty: 1 },
        ],
        optionalSeasonings: ['mountain_roasted_garlic', 'rosemary_sprig'],
      },
      nutritionAndBuffs: {
        caloriesKcal: 1180,
        satietyRestore: 72,
        hpRestore: 28,
        manaRestore: 8,
        durationMinutes: 45,
        statModifiers: { STR: 2, CON: 1 },
        resistancesGranted: ['cold'],
        wellFedBuffId: 'buff_copperanvil_rib_feast',
        wellFedBuffNameZh: '铜砧炉火铁胃刚力',
      },
      companionTastingHooks: {
        comp_dwarf_chef: {
          rating: 'love',
          lineZh: '焦壳锁住滚烫肉汁，蒜香直冲天灵盖，这才叫正宗铜砧炉堡下酒硬菜！',
          moraleDelta: 10,
          affinityDelta: 6,
        },
      },
    },
    boxes: Object.freeze({
      sx: 28,
      sy: 14,
      sz: 22,
      voxelSizeMeters: 0.016,
      originY: 0,
      sculptFn: sculptRockboarRibSkillet,
    }),
  },

  {
    id: 'c3_ca_dish_oak_barrel_single_malt_stein',
    name: '黄铜盖石雕酒杯泥煤单一麦芽酒',
    nameEn: 'Hinged Brass-Lid Carved Stone Stein of Peated Single Malt',
    lore: '以八角阶梯玄武岩掏膛精雕并配铰链黄铜防尘盖的矮人重酒杯，杯中琥珀金泥煤黑麦烈酒覆着绵密雪白麦沫。',
    category: 'dish_tableware',
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: ['culture', 'commonwealth_copperanvil', 'dish_tableware', 'dish', 'malt_stein'],
    voxelSizeMeters: 0.015,
    declaredPrimitives: 16,
    declaredVertices: 1948,
    declaredDrawCalls: 1,
    sharedMaterialKeys: ['voxel_culinary_dwarven_feast_atlas'],
    culinaryConfig: {
      entryKind: 'dish',
      sourceMonsterIds: [],
      anatomicalPartId: null,
      prepRequirements: [
        {
          stepId: 'peat_smoke_malt_mash',
          method: 'sun_dry',
          labelZh: '地热泥煤慢烘黑麦提取麦汁',
          checkSkill: '巧手',
          checkDc: 10,
          mandatoryForEdibility: false,
        },
      ],
      cookwareAndHeatSpec: {
        cookwareType: 'dwarven_stockpot',
        heatLevel: 'gentle_simmer',
        cookDurationSec: 12,
        requiredIngredients: [{ ingredientId: 'ing_highland_peated_barley_malt', qty: 2 }],
        optionalSeasonings: ['oak_char_chip'],
      },
      nutritionAndBuffs: {
        caloriesKcal: 420,
        satietyRestore: 24,
        hpRestore: 10,
        manaRestore: 18,
        durationMinutes: 40,
        statModifiers: { CON: 2, CHA: 1 },
        resistancesGranted: ['fear', 'cold'],
        wellFedBuffId: 'buff_copperanvil_single_malt_courage',
        wellFedBuffNameZh: '铜砧泥煤麦酒豪胆',
      },
      companionTastingHooks: {
        comp_dwarf_chef: {
          rating: 'love',
          lineZh: '泥煤烟香混着橡木桶回甘，一口下去连深井寒霜都化作暖风！',
          moraleDelta: 9,
          affinityDelta: 5,
        },
      },
    },
    boxes: Object.freeze({
      sx: 22,
      sy: 28,
      sz: 20,
      voxelSizeMeters: 0.015,
      originY: 0,
      sculptFn: sculptSingleMaltStein,
    }),
  },

  // =========================================================================
  // 6. 圣物与文化任务 (1 S-Rank Relic + 1 3-Stage Quest Chain Blueprint Console)
  // =========================================================================
  {
    id: 'c3_ca_relic_ancestral_anvil_charter_tablet',
    name: '先祖初锻山铜铁契碑',
    nameEn: 'Ancestral First-Forge Orichalcum Anvil Charter Tablet',
    lore: '铜砧七氏族开山立盟时以第一炉神代山铜与陨铁共锻的圣契方碑，基座铸成重型双角铁砧形制，碑面秘银古篆唯S级星陨秘银铭牌持有者可引动先祖炉火共鸣。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: ['culture', 'commonwealth_copperanvil', 'relic', 's_rank', 'orichalcum_charter'],
    voxelSizeMeters: 0.022,
    declaredPrimitives: 20,
    declaredVertices: 1764,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_basalt_ashlar', 'voxel_copperanvil_mithril_gleam'],
    relicConfig: {
      artifactCategory: 'unidentified_relic',
      requiredGuildPlateRank: 'S',
      appraisalDifficultyDc: 19,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: '沉重无比的古铜铁砧残碑',
        maskedLoreZh: '被玄武岩熔壳包裹的古老金属碑，常人双手难移分毫，唯炉火靠近时发出低沉嗡鸣。',
        apparentRarity: 'uncommon',
      },
      revealedTrueState: {
        trueNameZh: '先祖初锻山铜铁契碑',
        trueLoreZh: '铜砧矮人山岳联邦立国圣契原碑，铭刻七大炉堡互通地热与永不背弃之铁誓。',
        alignmentAspect: 'ancient_golden_kingdom',
        trueRarity: 'legendary',
        trueStats: {
          smithingMasterworkChanceBonusPct: 35,
          copperanvilStandingGainMultiplier: 1.5,
          fireAndMagmaImmunityAuraM: 6,
        },
        passivePowers: ['seven_clans_oath_resonance', 'orichalcum_unbreakable_temper'],
        otherworldInscriptionZh: '锤落山岳开，火熄誓不灭。七砧同此契，万载共炉光。',
      },
    },
    boxes: Object.freeze({
      sx: 30,
      sy: 38,
      sz: 22,
      voxelSizeMeters: 0.022,
      originY: 0,
      sculptFn: sculptAncestralAnvilCharterTablet,
    }),
  },

  {
    id: 'c3_ca_quest_deepvein_pressure_valve_crisis',
    name: '深脉地热总阀失压抢修',
    nameEn: 'Deepvein Geothermal Master Pressure-Valve Crisis',
    lore: '铜砧炉堡下层地热总阀蒸汽分配台突发秘银垫片老化失压，若不及时抢修或分流，酒坊区与试金高炉将面临停摆或蒸汽爆管危机。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    tags: ['culture', 'commonwealth_copperanvil', 'quest', 'prop', 'geothermal_valve'],
    voxelSizeMeters: 0.024,
    declaredPrimitives: 21,
    declaredVertices: 2136,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ['voxel_copperanvil_riveted_brass', 'voxel_copperanvil_basalt_ashlar'],
    questConfig: {
      regionId: 'commonwealth_copperanvil',
      factionId: 'commonwealth_copperanvil',
      recommendedLevel: 5,
      prerequisiteFlags: [],
      linkedQuestIds: ['saga_copperanvil_deepwell_accord'],
      yieldsExhibitIds: ['exhibit_deepvein_mithril_gasket_blueprint'],
      startStageId: 'stage_1_diagnose_manifold',
      stages: [
        {
          id: 'stage_1_diagnose_manifold',
          titleZh: '勘验失压地热铜管总成',
          objectiveZh: '前往铜砧验金公所地热总阀蓝图台，核查三路蒸汽压力表读数与裂缝源头。',
          skillChecks: [
            { skill: '调查', dc: 13, passNextStageId: 'stage_2_forge_mithril_gasket' },
            { skill: '奥秘', dc: 14, passNextStageId: 'stage_2_forge_mithril_gasket' },
          ],
        },
        {
          id: 'stage_2_forge_mithril_gasket',
          titleZh: '急锻秘银耐压密封法兰',
          objectiveZh: '收集白石英秘银矿簇与赤铁熔渣，在炉堡铁砧锻出耐高温密封环垫。',
          skillChecks: [
            { skill: '运动', dc: 14, passNextStageId: 'stage_3_vent_or_reroute_decision' },
            { skill: '巧手', dc: 14, passNextStageId: 'stage_3_vent_or_reroute_decision' },
          ],
        },
        {
          id: 'stage_3_vent_or_reroute_decision',
          titleZh: '抉择：保高炉军工或保民生酒坊供暖',
          objectiveZh: '在总阀合拢前决定优先将余压导向军械试金炉堡，或均分至平民街区与黑麦酒坊。',
          branches: [
            {
              branchId: 'branch_balanced_civic_warmth',
              labelZh: '开减压阀均分地热护城生计',
              worldMutations: { copperanvil_civic_geothermal_stable: true },
              standingDelta: 18,
            },
            {
              branchId: 'branch_max_arsenal_blast_furnace',
              labelZh: '全压灌注高炉赶产重甲配额',
              worldMutations: { copperanvil_arsenal_overdrive: true },
              standingDelta: 12,
            },
          ],
        },
      ],
    },
    boxes: Object.freeze({
      sx: 34,
      sy: 36,
      sz: 24,
      voxelSizeMeters: 0.024,
      originY: 0,
      sculptFn: sculptDeepveinPressureValveConsole,
    }),
  },
]);
