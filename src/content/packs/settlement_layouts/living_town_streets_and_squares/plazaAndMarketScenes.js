/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/plazaAndMarketScenes.js
 * V2 Sculpted Group 1 (8 plaza focal points and municipal streetscapes) +
 * Group 2 (10 dawn market stall rows and artisan neighborhood scenes)
 * for pack_c8_living_town_streets_and_squares.
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% V2 VoxelCraftKernel Baked-AO stepped micro-voxel meshes
 */

import { upgradeStreetPart1Entry } from './mastercraftPart1.js';
import { upgradeStreetPart2Entry } from './mastercraftPart2.js';
import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  stampCobbleMicroPad,
  stampStreetSkirt,
  stampStreetHallShell,
  carveStreetPortal,
  stampStreetWindowsZ,
  stampStreetWindowsX,
  stampStreetRoof,
  stampStreetIvyAndProps,
  createStreetSceneDescriptor,
} from './streetVoxelEngine.js';

function sculptBaseStreetBuilding(vol, pal, cfg) {
  const bVy = vol.foundationVoxels;
  stampStreetSkirt(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, pal);
  stampStreetHallShell(vol, cfg.x0, bVy, cfg.z0, cfg.x1, bVy + cfg.wallH, cfg.z1, pal, {
    wallThick: 2,
    useHalfTimber: cfg.useHalfTimber !== false,
    floorSlabVys: cfg.slabs || [],
  });
  stampStreetRoof(vol, cfg.x0, cfg.z0, cfg.x1, cfg.z1, bVy + cfg.wallH + 1, pal, {
    copper: Boolean(cfg.copper),
    chimney: cfg.chimney !== false,
    pitchRatio: cfg.pitchRatio ?? 0.54,
  });

  const doorX = cfg.doorX ?? ((cfg.x0 + cfg.x1) >> 1);
  const doorSpan = cfg.doorSpan ?? 7;
  const doorH = cfg.doorH ?? 13;
  carveStreetPortal(vol, '+z', cfg.z1, 2, doorX, bVy, doorSpan, doorH, pal);
  if (cfg.openThrough) {
    carveStreetPortal(vol, '-z', cfg.z0, 2, doorX, bVy, doorSpan, doorH, pal);
  }
  const wy0 = bVy + (cfg.winY0 ?? 5);
  const wy1 = bVy + (cfg.winY1 ?? 10);
  if (cfg.winFrontX) stampStreetWindowsZ(vol, cfg.z1, cfg.winFrontX, wy0, wy1, 1, pal);
  if (cfg.winBackX) stampStreetWindowsZ(vol, cfg.z0, cfg.winBackX, wy0, wy1, -1, pal);
  if (cfg.winWestZ) stampStreetWindowsX(vol, cfg.x0, cfg.winWestZ, wy0, wy1, -1, pal);
  if (cfg.winEastZ) stampStreetWindowsX(vol, cfg.x1, cfg.winEastZ, wy0, wy1, 1, pal);
  stampStreetIvyAndProps(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, doorX, doorSpan, pal);
}

/* ============================================================================
 * Group 1: 8 Plaza Focal Points & Municipal Streetscapes
 * ========================================================================== */

function sculptFountainPlaza(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 42,
    x0: 7, z0: 7, x1: 40, z1: 40,
    wallH: 16,
    doorX: 23,
    doorSpan: 8,
    doorH: 13,
    openThrough: true,
    copper: true,
    chimney: false,
    winFrontX: [11, 36],
    winBackX: [11, 36],
    winWestZ: [11, 36],
    winEastZ: [11, 36],
  });
  carveStreetPortal(vol, '+x', 40, 2, 23, bVy, 8, 13, pal);
  carveStreetPortal(vol, '-x', 7, 2, 23, bVy, 8, 13, pal);

  // Multi-tier carved octagonal fountain basin, water sheets, central carved column & perimeter stone seats
  vol.chamferedOctagon(23, 23, 9, bVy, bVy + 2, pal.plinthTrim);
  vol.chamferedOctagon(23, 23, 7, bVy + 1, bVy + 3, pal.wallQuoin);
  vol.chamferedOctagon(23, 23, 6, bVy + 3, bVy + 3, pal.waterGlow, MAT_EMISSIVE);
  vol.chamferedOctagon(23, 23, 3, bVy + 3, bVy + 7, pal.plinthTrim);
  vol.chamferedOctagon(23, 23, 4, bVy + 7, bVy + 8, pal.wallPrimary);
  vol.chamferedOctagon(23, 23, 3, bVy + 8, bVy + 8, pal.waterGlow, MAT_EMISSIVE);
  vol.box(22, bVy + 8, 22, 24, bVy + 11, 24, pal.wallQuoin);
  vol.box(23, bVy + 12, 23, 23, bVy + 13, 23, pal.metalBronze, MAT_METAL);
}

function sculptGateBulletinKiosk(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 40, pz1: 38,
    x0: 7, z0: 7, x1: 38, z1: 32,
    wallH: 16,
    doorX: 22,
    doorSpan: 7,
    copper: true,
    winFrontX: [11, 34],
    winBackX: [12, 22, 33],
    winWestZ: [14, 25],
    winEastZ: [14, 25],
  });
  // Twin framed notice edict boards with crimson headers, scribe bench & hanging bronze town bell
  vol.box(8, bVy, 34, 14, bVy + 10, 35, pal.timberDark);
  vol.box(9, bVy + 3, 35, 13, bVy + 9, 35, pal.clothCream);
  vol.box(10, bVy + 8, 35, 12, bVy + 9, 35, pal.clothRed);
  vol.box(8, bVy, 36, 14, bVy + 2, 37, pal.crateWood);
  vol.box(33, bVy + 10, 33, 35, bVy + 13, 34, pal.metalBronze, MAT_METAL);
}

function sculptOpenTimberStage(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 40,
    x0: 7, z0: 7, x1: 40, z1: 26,
    wallH: 17,
    doorX: 23,
    doorSpan: 7,
    winBackX: [13, 23, 34],
    winWestZ: [13, 21],
    winEastZ: [13, 21],
  });
  // Raised camphor-wood open stage deck projecting South (z = 26..37) + front stone steps + backdrop curtain
  vol.box(7, bVy, 26, 40, bVy + 4, 36, pal.timberLight);
  vol.box(18, bVy, 37, 29, bVy + 2, 38, pal.plinthTrim);
  for (const cx of [8, 39]) {
    vol.box(cx, bVy + 5, 35, cx + (cx === 8 ? 1 : -1), bVy + 16, 36, pal.timberDark);
  }
  vol.box(7, bVy + 16, 26, 40, bVy + 18, 37, pal.roofMain);
  for (let vx = 11; vx <= 36; vx += 3) {
    const vx1 = Math.min(36, vx + 2);
    vol.box(vx, bVy + 6, 26, vx1, bVy + 15, 26, ((vx / 3) | 0) % 2 === 0 ? pal.clothRed : pal.clothOchre);
  }
  vol.box(9, bVy + 5, 30, 12, bVy + 8, 32, pal.terracotta);
  vol.box(15, bVy + 5, 36, 16, bVy + 6, 36, pal.windowGlow, MAT_EMISSIVE);
  vol.box(31, bVy + 5, 36, 32, bVy + 6, 36, pal.windowGlow, MAT_EMISSIVE);
}

function sculptBellDrumPlatform(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 40, pz1: 38,
    x0: 7, z0: 7, x1: 38, z1: 33,
    wallH: 15,
    useHalfTimber: false,
    doorX: 22,
    doorSpan: 7,
    chimney: false,
    winFrontX: [11, 34],
    winBackX: [12, 22, 33],
    winWestZ: [14, 26],
    winEastZ: [14, 26],
  });
  // Upper open belfry pavilion atop ashlar terrace housing suspended bronze morning bell & crimson oxhide drum
  for (const cx of [12, 33]) {
    for (const cz of [12, 28]) {
      vol.box(cx, bVy + 16, cz, cx + 1, bVy + 26, cz + 1, pal.timberDark);
    }
  }
  vol.box(12, bVy + 25, 19, 34, bVy + 26, 21, pal.timberDark);
  vol.box(16, bVy + 20, 19, 19, bVy + 24, 21, pal.metalBronze, MAT_METAL);
  vol.box(25, bVy + 17, 18, 29, bVy + 21, 22, pal.clothRed);
  vol.box(26, bVy + 18, 22, 28, bVy + 20, 22, pal.clothCream);
  stampStreetRoof(vol, 11, 11, 34, 29, bVy + 27, pal, { copper: true, chimney: false, pitchRatio: 0.5 });
}

function sculptLocustShadeCourt(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 40,
    x0: 7, z0: 7, x1: 25, z1: 32,
    wallH: 15,
    doorX: 16,
    doorSpan: 6,
    winFrontX: [9],
    winBackX: [11, 20],
    winWestZ: [13, 25],
    winEastZ: [19],
  });
  // East stone-walled courtyard with gnarled locust tree trunk, layered green canopy, stone chess table & 4 stools
  vol.box(26, bVy, 7, 40, bVy + 4, 8, pal.wallQuoin);
  vol.box(39, bVy, 7, 40, bVy + 4, 36, pal.wallQuoin);
  vol.box(32, bVy, 15, 35, bVy + 16, 18, pal.timberDark);
  vol.chamferedOctagon(33, 16, 7, bVy + 16, bVy + 19, pal.foliageA);
  vol.chamferedOctagon(33, 16, 5, bVy + 20, bVy + 22, pal.veggieGreen);
  vol.box(29, bVy, 26, 33, bVy + 4, 30, pal.plinthTrim);
  vol.box(30, bVy + 4, 27, 32, bVy + 4, 29, pal.metalIron);
  for (const [sx, sz] of [[27, 28], [35, 28], [31, 24], [31, 32]]) {
    vol.box(sx, bVy, sz, sx + 1, bVy + 2, sz + 1, pal.wallQuoin);
  }
  vol.set(31, bVy + 15, 19, pal.windowGlow, MAT_EMISSIVE);
}

function sculptSundialShadowAltar(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 31, 31, pal, 'compact');
  // Three-tier carved octagonal bluestone sundial terrace + bronze hour inlays + angled bronze gnomon fin
  vol.chamferedOctagon(16, 16, 10, 2, 4, pal.plinthA);
  vol.chamferedOctagon(16, 16, 8, 5, 7, pal.wallQuoin);
  vol.chamferedOctagon(16, 16, 6, 8, 9, pal.plinthTrim);
  for (const [hx, hz] of [[16, 11], [16, 21], [11, 16], [21, 16], [13, 13], [19, 13], [13, 19], [19, 19]]) {
    vol.set(hx, 9, hz, pal.metalBronze);
  }
  for (let s = 0; s < 6; s += 1) {
    vol.box(16, 10 + s, 13 + s, 17, 11 + s, 14 + s, pal.metalBronze);
  }
  vol.set(16, 16, 19, pal.windowGlow, MAT_EMISSIVE);
  for (const [cx, cz, fl] of [[5, 5, pal.bloomRed], [27, 5, pal.bloomGold], [5, 27, pal.bloomGold], [27, 27, pal.bloomRed]]) {
    vol.box(cx, 2, cz, cx + 1, 4, cz + 1, pal.terracotta);
    vol.box(cx, 5, cz, cx + 1, 6, cz + 1, pal.foliageA);
    vol.set(cx, 7, cz, fl);
  }
}

function sculptNightwatchBooth(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 38, pz1: 36,
    x0: 7, z0: 7, x1: 36, z1: 30,
    wallH: 15,
    doorX: 21,
    doorSpan: 7,
    winFrontX: [11, 32],
    winBackX: [12, 21, 31],
    winWestZ: [13, 23],
    winEastZ: [13, 23],
  });
  // Tall storm-lantern post, hanging brass watch-gong & stove hearth glow beside crossroad booth
  vol.box(33, bVy, 33, 34, bVy + 14, 34, pal.timberDark);
  vol.box(33, bVy + 14, 34, 34, bVy + 15, 35, pal.windowGlow, MAT_EMISSIVE);
  vol.box(9, bVy + 6, 31, 11, bVy + 9, 31, pal.metalBronze, MAT_METAL);
  vol.box(9, bVy, 32, 12, bVy + 3, 34, pal.chimneyBrick);
  vol.set(10, bVy + 3, 33, pal.hearthGlow, MAT_EMISSIVE);
}

function sculptGuildCrestPillar(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 29, 29, pal, 'rich');
  // Stepped ashlar pedestal + tall fluted wayfinding stone obelisk + 4 wrought-iron trade crest arms & oil lamps
  vol.box(8, 2, 8, 23, 5, 23, pal.plinthA);
  vol.box(10, 6, 10, 21, 8, 21, pal.plinthTrim);
  vol.box(12, 9, 12, 19, 30, 19, pal.wallPrimary);
  vol.box(13, 9, 11, 18, 29, 20, pal.wallSecondary);
  // Four directional forged-iron crossbar arms with hanging trade emblems (hammer, wheat, shuttle, balance)
  vol.box(6, 22, 15, 25, 23, 16, pal.metalIron);
  vol.box(15, 22, 6, 16, 23, 25, pal.metalIron);
  vol.box(6, 19, 15, 8, 21, 16, pal.metalBronze);
  vol.box(23, 19, 15, 25, 21, 16, pal.clothOchre);
  vol.box(15, 19, 6, 16, 21, 8, pal.clothIndigo);
  vol.box(15, 19, 23, 16, 21, 25, pal.clothRed);
  // Copper pyramidal cap, bronze finial & twin base lanterns
  vol.box(11, 31, 11, 20, 32, 20, pal.roofCopper);
  vol.box(13, 33, 13, 18, 34, 18, pal.roofCopper);
  vol.box(15, 35, 15, 16, 36, 16, pal.metalBronze);
  vol.box(9, 6, 9, 9, 7, 9, pal.windowGlow, MAT_EMISSIVE);
  vol.box(22, 6, 22, 22, 7, 22, pal.windowGlow, MAT_EMISSIVE);
}

/* ============================================================================
 * Group 2: 10 Dawn Market Stall Rows & Artisan Street Modules
 * ========================================================================== */

function sculptDawnVeggieStalls(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 35, 27, pal, 'standard');
  // Twin stepped bamboo-wicker greengrocer display racks + striped sun-awning + fresh dewy produce crates
  for (const [sx0, sx1] of [[4, 16], [21, 33]]) {
    vol.box(sx0, 2, 6, sx1, 5, 18, pal.timberLight);
    vol.box(sx0, 6, 6, sx1, 8, 12, pal.wickerStraw);
    vol.box(sx0 + 1, 6, 13, sx1 - 1, 6, 18, pal.wickerStraw);
    vol.box(sx0 + 1, 9, 7, sx0 + 4, 10, 11, pal.veggieGreen);
    vol.box(sx0 + 5, 9, 7, sx0 + 8, 10, 11, pal.hearthGlow);
    vol.box(sx0 + 9, 9, 7, sx1 - 1, 10, 11, pal.bloomGold);
    vol.box(sx0 + 2, 7, 14, sx0 + 6, 8, 17, pal.clothCream);
    vol.box(sx0 + 7, 7, 14, sx1 - 2, 8, 17, pal.bloomRed);
  }
  // Central lantern post, brass hand-scale & rinsing water bucket beside front gutter
  vol.box(18, 2, 6, 19, 19, 7, pal.timberDark);
  vol.box(18, 18, 8, 19, 19, 9, pal.windowGlow, MAT_EMISSIVE);
  vol.box(18, 8, 8, 19, 9, 8, pal.metalBronze);
  vol.box(17, 2, 20, 20, 5, 23, pal.crateWood);
  vol.box(18, 5, 21, 19, 5, 22, pal.waterGlow, MAT_EMISSIVE);
}

function sculptOpenSmithyShed(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 38,
    x0: 7, z0: 7, x1: 27, z1: 31,
    wallH: 15,
    doorX: 17,
    doorSpan: 6,
    winFrontX: [10],
    winBackX: [12, 22],
    winWestZ: [13, 24],
    winEastZ: [19],
  });
  // Open East smithy forge veranda: tall red-brick hearth chimney, glowing coal bed, horned iron anvil & slack tub
  vol.box(29, bVy, 9, 35, bVy + 23, 15, pal.chimneyBrick);
  vol.box(30, bVy + 5, 15, 34, bVy + 7, 17, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(31, bVy, 21, 35, bVy + 4, 23, pal.metalIron, MAT_METAL);
  vol.box(36, bVy, 27, 39, bVy + 4, 30, pal.crateWood);
  vol.box(37, bVy + 4, 28, 38, bVy + 4, 29, pal.waterGlow, MAT_EMISSIVE);
  vol.box(27, bVy + 14, 9, 40, bVy + 15, 32, pal.roofAlt);
  vol.box(39, bVy, 30, 40, bVy + 14, 31, pal.timberDark);
}

function sculptFishmarketBoardwalk(vol, pal) {
  // Compact 0.018m V2 canal-side diorama (`28x32x26` = 0.504m x 0.576m x 0.468m <= 0.85m fish-bucket ceiling, minY = -0.18m)
  const bVy = vol.foundationVoxels; // 10 voxels = -0.18m exact
  vol.box(2, 0, 2, 25, 4, 23, pal.plinthB);
  vol.box(3, 5, 3, 24, bVy - 1, 14, pal.plinthA);
  vol.box(3, 5, 15, 24, 7, 22, pal.waterGlow, MAT_EMISSIVE);
  for (const px of [5, 13, 21]) {
    vol.box(px, 5, 16, px + 1, bVy - 1, 17, pal.timberDark);
    vol.box(px, 5, 20, px + 1, bVy - 1, 21, pal.timberDark);
  }
  vol.box(3, bVy - 1, 3, 24, bVy - 1, 14, pal.cobbleA);

  // Market hall on North stone quay (z = 4..13) with copper pitched roof
  stampStreetHallShell(vol, 5, bVy, 4, 22, bVy + 10, 13, pal, { wallThick: 2 });
  stampStreetRoof(vol, 5, 4, 22, 13, bVy + 11, pal, { copper: true, chimney: false, overhang: 1, pitchRatio: 0.45 });
  vol.box(11, bVy, 11, 16, bVy + 8, 14, 0);
  stampStreetWindowsZ(vol, 4, [13], bVy + 4, bVy + 7, -1, pal);

  // Cantilevered pine boardwalk over canal (z = 14..22) + indigo/cream sun awning + iced fish trough & drying rack
  vol.box(4, bVy, 14, 23, bVy + 1, 22, pal.timberLight);
  for (const px of [5, 22]) {
    vol.box(px, bVy + 2, 20, px + 1, bVy + 9, 21, pal.timberDark);
  }
  vol.box(5, bVy + 9, 14, 13, bVy + 10, 21, pal.clothIndigo);
  vol.box(14, bVy + 9, 14, 23, bVy + 10, 21, pal.clothCream);
  vol.box(6, bVy + 2, 16, 11, bVy + 4, 19, pal.crateWood);
  vol.box(7, bVy + 4, 17, 10, bVy + 4, 18, pal.celadon);
  vol.box(17, bVy + 2, 17, 17, bVy + 7, 18, pal.timberDark);
  vol.box(21, bVy + 2, 17, 21, bVy + 7, 18, pal.timberDark);
  vol.box(17, bVy + 7, 17, 21, bVy + 7, 18, pal.timberDark);
  vol.box(19, bVy + 5, 17, 19, bVy + 6, 18, pal.terracotta);
  vol.set(6, bVy + 8, 21, pal.metalBronze, MAT_METAL);
}

function sculptCoachRelayPost(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 38,
    x0: 7, z0: 7, x1: 40, z1: 29,
    wallH: 16,
    doorX: 23,
    doorSpan: 7,
    winFrontX: [12, 35],
    winBackX: [12, 23, 35],
    winWestZ: [13, 23],
    winEastZ: [13, 23],
  });
  // Carved bluestone horse-watering trough, stepped carriage mounting block & oak hitching rail
  vol.box(7, bVy, 32, 16, bVy + 3, 35, pal.plinthTrim);
  vol.box(8, bVy + 3, 33, 15, bVy + 3, 34, pal.waterGlow, MAT_EMISSIVE);
  vol.box(30, bVy, 32, 39, bVy + 5, 33, pal.timberDark);
  vol.box(35, bVy, 34, 39, bVy + 3, 36, pal.wallQuoin);
}

function sculptUsedBookCurioStall(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 27, pal, 'standard');
  // Moisture-proof crimson felt rug + 3-tier pine book/scroll shelf + folding oilcloth canopy & scholar tea desk
  vol.box(5, 2, 6, 30, 2, 22, pal.clothRed);
  vol.box(6, 3, 6, 28, 12, 10, pal.crateWood);
  for (let bx = 7; bx <= 26; bx += 3) {
    const col = ((bx / 3) | 0) % 3 === 0 ? pal.clothIndigo : ((bx / 3) | 0) % 3 === 1 ? pal.clothCream : pal.clothOchre;
    vol.box(bx, 5, 10, bx + 1, 7, 10, col);
    vol.box(bx, 9, 10, bx + 1, 11, 10, (bx & 1) === 0 ? pal.veggieGreen : pal.terracotta);
  }
  vol.box(8, 3, 14, 16, 6, 19, pal.timberLight);
  vol.box(10, 7, 15, 14, 7, 18, pal.clothCream);
  vol.box(19, 3, 15, 23, 5, 18, pal.metalBronze);
  vol.box(25, 3, 15, 27, 6, 17, pal.celadon);
  for (const px of [5, 30]) {
    vol.box(px, 2, 6, px + 1, 19, 7, pal.timberDark);
    vol.box(px, 2, 21, px + 1, 17, 22, pal.timberDark);
  }
  vol.box(5, 18, 5, 31, 19, 14, pal.clothCream);
  vol.box(5, 17, 14, 31, 18, 23, pal.clothOchre);
  vol.set(30, 16, 22, pal.windowGlow, MAT_EMISSIVE);
}

function sculptPotteryWickerStall(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 27, pal, 'standard');
  // Woven straw display mat + glazed terracotta water urns, celadon jars, willow baskets & bamboo rain-hat rack
  vol.box(5, 2, 6, 30, 2, 22, pal.wickerStraw);
  for (const [ux, uz, col] of [
    [7, 8, pal.terracotta],
    [13, 8, pal.terracotta],
    [19, 8, pal.celadon],
    [9, 15, pal.celadon],
    [15, 15, pal.terracotta],
  ]) {
    vol.box(ux, 3, uz, ux + 3, 8, uz + 3, col);
    vol.box(ux + 1, 9, uz + 1, ux + 2, 9, uz + 2, pal.timberDark);
  }
  vol.box(21, 3, 15, 28, 8, 20, pal.crateWood);
  vol.box(23, 3, 7, 24, 19, 8, pal.timberLight);
  vol.box(29, 3, 7, 30, 19, 8, pal.timberLight);
  vol.box(23, 18, 7, 30, 19, 8, pal.timberLight);
  vol.box(24, 13, 8, 26, 15, 10, pal.bloomGold);
  vol.box(27, 13, 8, 29, 15, 10, pal.clothOchre);
  vol.box(6, 3, 20, 7, 4, 21, pal.windowGlow, MAT_EMISSIVE);
}

function sculptSpiceDriedfruitArcade(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 38,
    x0: 7, z0: 7, x1: 40, z1: 29,
    wallH: 15,
    doorX: 23,
    doorSpan: 7,
    winFrontX: [12, 35],
    winBackX: [12, 23, 35],
    winWestZ: [13, 23],
    winEastZ: [13, 23],
  });
  // Eight colorful open spice & dried-fruit wooden bins + braided red-chili & white-garlic garlands under arcade
  const spices = [pal.bloomGold, pal.clothRed, pal.hearthGlow, pal.veggieGreen];
  for (let i = 0; i < 4; i += 1) {
    const lx = 7 + i * 2;
    vol.box(lx, bVy, 31, lx + 1, bVy + 3, 33, pal.crateWood);
    vol.box(lx, bVy + 3, 31, lx + 1, bVy + 4, 32, spices[i]);
    const rx = 32 + i * 2;
    vol.box(rx, bVy, 31, rx + 1, bVy + 3, 33, pal.crateWood);
    vol.box(rx, bVy + 3, 31, rx + 1, bVy + 4, 32, spices[3 - i]);
  }
  vol.box(10, bVy + 7, 30, 10, bVy + 13, 30, pal.bloomRed);
  vol.box(37, bVy + 7, 30, 37, bVy + 13, 30, pal.clothCream);
}

function sculptFlatbreadSoupStall(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 27, pal, 'standard');
  // Domed terracotta tandoor baking oven with glowing charcoal core + simmering iron broth cauldron + counter & stools
  vol.box(5, 2, 7, 12, 10, 14, pal.terracotta);
  vol.box(7, 4, 9, 10, 10, 12, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(13, 2, 7, 20, 7, 13, pal.plinthA);
  vol.box(14, 8, 8, 19, 11, 12, pal.metalIron);
  vol.box(16, 11, 9, 17, 12, 11, pal.clothCream);
  // Serving counter with golden sesame flatbreads, chili jars & two diner stools
  vol.box(21, 2, 8, 30, 7, 14, pal.crateWood);
  vol.box(22, 8, 9, 25, 10, 12, pal.wickerStraw);
  vol.box(27, 8, 9, 28, 10, 10, pal.clothRed);
  vol.box(27, 8, 12, 28, 10, 13, pal.celadon);
  vol.box(22, 2, 19, 24, 4, 21, pal.timberLight);
  vol.box(27, 2, 19, 29, 4, 21, pal.timberLight);
  // Striped red-and-cream sun awning
  for (const px of [5, 30]) {
    vol.box(px, 2, 6, px + 1, 18, 7, pal.timberDark);
    vol.box(px, 2, 16, px + 1, 17, 17, pal.timberDark);
  }
  for (let vx = 5; vx <= 30; vx += 4) {
    const vx1 = Math.min(31, vx + 3);
    vol.box(vx, 17, 6, vx1, 18, 17, ((vx / 4) | 0) % 2 === 0 ? pal.clothRed : pal.clothCream);
  }
}

function sculptCobblerTinkerRig(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 31, 25, pal, 'rich');
  // Twin compartmentalized artisan chests linked by bamboo carrying-pole + iron cobbler last + mini charcoal brazier
  vol.box(5, 2, 7, 11, 11, 15, pal.crateWood);
  vol.box(21, 2, 7, 27, 10, 15, pal.timberDark);
  vol.box(5, 12, 10, 27, 13, 12, pal.wickerStraw);
  vol.box(22, 11, 8, 25, 13, 10, pal.metalIron);
  vol.box(23, 13, 9, 24, 14, 9, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(6, 12, 8, 8, 13, 9, pal.clothRed);
  vol.box(8, 12, 13, 10, 13, 14, pal.metalBronze);
  vol.box(6, 9, 15, 9, 11, 16, pal.clothIndigo);
  // Forged-iron shoe-last stand, copper kettle & low cobbler work stool in center
  vol.box(14, 2, 12, 16, 7, 13, pal.metalIron);
  vol.box(17, 2, 14, 19, 5, 16, pal.metalBronze);
  vol.box(13, 2, 18, 16, 4, 20, pal.timberLight);
}

function sculptLivestockTradePen(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 42, pz1: 40,
    x0: 7, z0: 7, x1: 24, z1: 27,
    wallH: 14,
    doorX: 15,
    doorSpan: 5,
    winFrontX: [9],
    winBackX: [11, 19],
    winWestZ: [12, 21],
    winEastZ: [17],
  });
  // Double-rail heavy timber livestock paddock (x = 25..40, z = 9..36) + hay manger + carved stone drinking trough
  for (let vx = 25; vx <= 40; vx += 5) {
    vol.box(vx, bVy, 9, vx + 1, bVy + 7, 10, pal.timberDark);
    vol.box(vx, bVy, 35, vx + 1, bVy + 7, 36, pal.timberDark);
  }
  for (let vz = 9; vz <= 36; vz += 6) {
    vol.box(39, bVy, vz, 40, bVy + 7, vz + 1, pal.timberDark);
  }
  vol.box(25, bVy + 3, 9, 40, bVy + 4, 9, pal.timberLight);
  vol.box(25, bVy + 6, 9, 40, bVy + 7, 9, pal.timberLight);
  vol.box(39, bVy + 3, 9, 40, bVy + 4, 36, pal.timberLight);
  vol.box(39, bVy + 6, 9, 40, bVy + 7, 36, pal.timberLight);
  vol.box(28, bVy, 13, 36, bVy + 4, 16, pal.wickerStraw);
  vol.box(28, bVy, 28, 36, bVy + 3, 32, pal.plinthTrim);
  vol.box(29, bVy + 3, 29, 35, bVy + 3, 31, pal.waterGlow, MAT_EMISSIVE);
}

export const PLAZA_AND_MARKET_SCENE_SPECS = [
  // Group 1: 8 Plaza Focal Points & Municipal Streetscapes
  {
    ownerNum: 801,
    id: 'c8_str_fountain_plaza',
    name: '石砌喷泉坪',
    nameEn: 'Flagstone Fountain Plaza Square',
    lore: '青石排水明沟环绕八角涌泉水池，清晨挑水妇人常倚着池畔石栏闲话家常，水声掩去半条街的喧闹。',
    category: 'building',
    baseClass: 'SettlementLayoutPlannerBase',
    doorClearWidthM: 2.0,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 48, sy: 56, sz: 48,
    declaredPrimitives: 220, declaredVertices: 17500,
    tags: ['town_street', 'plaza_focus', 'fountain_square', 'drainage_gutter'],
    scene: {
      districtRole: 'civic_plaza',
      peakHours: '06:00-20:00',
      ambientNpcRoles: ['water_carrier', 'town_elder', 'playing_child'],
      acousticMoodTag: 'fountain_splash_chatter',
    },
    sculptFn: sculptFountainPlaza,
  },
  {
    ownerNum: 802,
    id: 'c8_str_gate_bulletin_kiosk',
    name: '镇口布告亭',
    nameEn: 'Town-Gate Municipal Notice Kiosk',
    lore: '镇口青瓦飞檐木亭张贴新近税率与商路通告，识字账房在长凳旁替脚夫念榜，檐角风灯入夜长明。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    doorClearWidthM: 1.75,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 46, sy: 56, sz: 44,
    declaredPrimitives: 205, declaredVertices: 16500,
    tags: ['town_street', 'plaza_focus', 'bulletin_kiosk', 'town_gate'],
    scene: {
      districtRole: 'town_entrance',
      peakHours: '07:00-19:00',
      ambientNpcRoles: ['town_scribe', 'caravan_porter', 'patrol_guard'],
      acousticMoodTag: 'paper_rustle_bell_chime',
    },
    sculptFn: sculptGateBulletinKiosk,
  },
  {
    ownerNum: 803,
    id: 'c8_str_open_timber_stage',
    name: '露天木戏台',
    nameEn: 'Open-Air Camphor Timber Stage',
    lore: '垫高三尺的樟木戏台挂着彩布围幔，散场后杂役正清扫台前瓜果壳，台底暗格收拢着锣鼓与木偶箱。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    doorClearWidthM: 1.75,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 48, sy: 56, sz: 46,
    declaredPrimitives: 215, declaredVertices: 17000,
    tags: ['town_street', 'plaza_focus', 'open_stage', 'folk_opera'],
    scene: {
      districtRole: 'festival_square',
      peakHours: '15:00-22:00',
      ambientNpcRoles: ['troupe_actor', 'stagehand', 'street_spectator'],
      acousticMoodTag: 'wooden_clapper_drum_echo',
    },
    sculptFn: sculptOpenTimberStage,
  },
  {
    ownerNum: 804,
    id: 'c8_str_bell_drum_platform',
    name: '钟鼓报时台',
    nameEn: 'Morning-Bell and Dusk-Drum Terrace',
    lore: '条石高台顶架设双檐木亭并悬青铜晨钟与牛皮暮鼓，值守老卒按刻限击槌报时，催促早市开栅收摊。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 2,
    doorClearWidthM: 1.75,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 46, sy: 64, sz: 44,
    declaredPrimitives: 225, declaredVertices: 17500,
    tags: ['town_street', 'plaza_focus', 'bell_drum_tower', 'timekeeping'],
    scene: {
      districtRole: 'civic_plaza',
      peakHours: '05:30-19:30',
      ambientNpcRoles: ['timekeeper_veteran', 'market_warden'],
      acousticMoodTag: 'bronze_bell_drum_toll',
    },
    sculptFn: sculptBellDrumPlatform,
  },
  {
    ownerNum: 805,
    id: 'c8_str_locust_shade_court',
    name: '老槐纳凉坪',
    nameEn: 'Old Locust Tree Shade Tea-Court',
    lore: '百年老槐浓荫覆满青砖矮墙围合的茶棚小坪，石桌刻着残局棋盘，午后歇脚老匠常摇扇品粗茶纳凉。',
    category: 'building',
    baseClass: 'SettlementLayoutPlannerBase',
    doorClearWidthM: 1.75,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 48, sy: 56, sz: 46,
    declaredPrimitives: 215, declaredVertices: 17000,
    tags: ['town_street', 'plaza_focus', 'shade_tree', 'chess_court'],
    scene: {
      districtRole: 'neighborhood_green',
      peakHours: '12:00-18:00',
      ambientNpcRoles: ['retired_artisan', 'tea_peddler', 'chess_player'],
      acousticMoodTag: 'cicada_leaves_teacup_clink',
    },
    sculptFn: sculptLocustShadeCourt,
  },
  {
    ownerNum: 806,
    id: 'c8_str_sundial_shadow_altar',
    name: '石晷日影坛',
    nameEn: 'Octagonal Bluestone Sundial Terrace',
    lore: '八角青石矮坛斜插青铜晷针，台面嵌着十二时辰铜刻线，赶集农人路过总要瞥一眼日影盘算归程。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    voxelSize: 0.055,
    sx: 34, sy: 22, sz: 34,
    declaredPrimitives: 62, declaredVertices: 3180,
    tags: ['town_street', 'plaza_focus', 'sundial', 'wayfinding'],
    scene: {
      districtRole: 'civic_plaza',
      peakHours: '09:00-16:00',
      ambientNpcRoles: ['farmer_peddler', 'curious_apprentice'],
      acousticMoodTag: 'plaza_footsteps_breeze',
    },
    sculptFn: sculptSundialShadowAltar,
  },
  {
    ownerNum: 807,
    id: 'c8_str_nightwatch_booth',
    name: '巡夜更夫亭',
    nameEn: 'Night-Watchman Stove Shelter Booth',
    lore: '街角背风处砌起带小暖炉的半木值夜亭，墙挂竹梆铜锣与防雨油灯，更夫巡巷归来在此烘烤湿靴。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    doorClearWidthM: 1.75,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 44, sy: 54, sz: 42,
    declaredPrimitives: 195, declaredVertices: 16000,
    tags: ['town_street', 'plaza_focus', 'nightwatch', 'patrol_booth'],
    scene: {
      districtRole: 'crossroad_corner',
      peakHours: '20:00-05:00',
      ambientNpcRoles: ['night_watchman', 'late_traveler'],
      acousticMoodTag: 'night_watch_clapper',
    },
    sculptFn: sculptNightwatchBooth,
  },
  {
    ownerNum: 808,
    id: 'c8_str_guild_crest_pillar',
    name: '行会徽章柱',
    nameEn: 'Four-Way Guild Emblem Milestone',
    lore: '十字街心竖立镶嵌铁锤麦穗铜徽的指路方石柱，柱础凹槽排走雨水，外乡行商按徽记便能寻到匠坊。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    voxelSize: 0.055,
    sx: 32, sy: 38, sz: 32,
    declaredPrimitives: 62, declaredVertices: 3180,
    tags: ['town_street', 'plaza_focus', 'guild_pillar', 'signpost'],
    scene: {
      districtRole: 'artisan_crossroad',
      peakHours: '08:00-18:00',
      ambientNpcRoles: ['visiting_merchant', 'guild_runner'],
      acousticMoodTag: 'wagon_wheels_on_cobble',
    },
    sculptFn: sculptGuildCrestPillar,
  },

  // Group 2: 10 Dawn Market Stall Rows & Artisan Neighborhoods
  {
    ownerNum: 809,
    id: 'c8_str_dawn_veggie_stalls',
    name: '早市菜摊列',
    nameEn: 'Dawn Greengrocer Bamboo Stall Row',
    lore: '带排水暗沟的石板街沿排开竹编斜架，带着晨露的青菜萝卜码得齐整，收摊时菜农掬沟水冲净泥叶。',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 38, sy: 22, sz: 30,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'dawn_market', 'vegetable_stall', 'gutter_curb'],
    scene: {
      districtRole: 'dawn_market',
      peakHours: '05:00-09:30',
      ambientNpcRoles: ['greengrocer', 'town_cook', 'early_housewife'],
      acousticMoodTag: 'morning_hawker_cries',
    },
    sculptFn: sculptDawnVeggieStalls,
  },
  {
    ownerNum: 810,
    id: 'c8_str_open_smithy_shed',
    name: '铁匠露天棚',
    nameEn: 'Open-Veranda Blacksmith Forge Shed',
    lore: '半敞木棚下红砖锻炉火苗正旺，铁砧旁放着冒白气的淬火木桶，农人趁早市排队等候翻修卷刃锄头。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    doorClearWidthM: 1.75,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 48, sy: 56, sz: 44,
    declaredPrimitives: 210, declaredVertices: 16500,
    tags: ['town_street', 'artisan_lane', 'blacksmith_shed', 'anvil_forge'],
    scene: {
      districtRole: 'artisan_lane',
      peakHours: '07:00-17:30',
      ambientNpcRoles: ['blacksmith', 'bellows_apprentice', 'waiting_farmer'],
      acousticMoodTag: 'anvil_hammer_sparks',
    },
    sculptFn: sculptOpenSmithyShed,
  },
  {
    ownerNum: 811,
    id: 'c8_str_fishmarket_boardwalk',
    name: '鱼市木栈桥',
    nameEn: 'Canal-Side Pine Fishmarket Boardwalk',
    lore: '临渠石岸挑出防滑松木栈桥与遮腥布篷，冰槽里银鳞鲜鱼活蹦乱跳，血水顺着木缝直排入桥下暗渠。',
    category: 'building',
    baseClass: 'SettlementLayoutPlannerBase',
    doorClearWidthM: 1.8,
    voxelSize: 0.018,
    foundationVoxels: 10,
    sx: 28, sy: 32, sz: 26,
    declaredPrimitives: 180, declaredVertices: 4400,
    tags: ['town_street', 'dawn_market', 'fish_boardwalk', 'canal_sluice'],
    scene: {
      districtRole: 'canal_quay',
      peakHours: '05:00-10:30',
      ambientNpcRoles: ['fishmonger', 'angler', 'tavern_buyer'],
      acousticMoodTag: 'water_lap_fish_haggling',
    },
    sculptFn: sculptFishmarketBoardwalk,
  },
  {
    ownerNum: 812,
    id: 'c8_str_coach_relay_post',
    name: '马车换乘驿',
    nameEn: 'Street-Corner Coach Relay Waiting Post',
    lore: '街口青瓦候车廊前设饮马石槽与垫脚上车石，车夫正给挽马添草刷毛，行客坐在木条凳上核对路引。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    doorClearWidthM: 1.8,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 48, sy: 56, sz: 44,
    declaredPrimitives: 210, declaredVertices: 16500,
    tags: ['town_street', 'caravan_gate', 'coach_stop', 'horse_trough'],
    scene: {
      districtRole: 'caravan_gate',
      peakHours: '06:30-18:30',
      ambientNpcRoles: ['coachman', 'wayfarer', 'baggage_lad'],
      acousticMoodTag: 'horse_snort_harness_jingle',
    },
    sculptFn: sculptCoachRelayPost,
  },
  {
    ownerNum: 813,
    id: 'c8_str_used_book_curio_stall',
    name: '旧书杂货摊',
    nameEn: 'Oilcloth Canopy Used-Book and Curio Stall',
    lore: '油布伞棚下支起阶梯木架与防潮粗毡，旧账册与航海残卷按铜钱计价，老摊主捧着茶壶眯眼替人辨字。',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 22, sz: 30,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'dawn_market', 'used_books', 'curio_stall'],
    scene: {
      districtRole: 'scholar_alley',
      peakHours: '09:00-17:00',
      ambientNpcRoles: ['antiquarian_vendor', 'traveling_scholar'],
      acousticMoodTag: 'turning_pages_quiet_barter',
    },
    sculptFn: sculptUsedBookCurioStall,
  },
  {
    ownerNum: 814,
    id: 'c8_str_pottery_wicker_stall',
    name: '陶器草编摊',
    nameEn: 'Terracotta Jar and Wickerwork Stall',
    lore: '稻草垫席上叠放粗陶水瓮与柳条菜篮，竹竿横挂新编斗笠草鞋，妇人轻敲瓮壁听音挑拣不渗水的良器。',
    category: 'furnishing',
    functionalSlotType: 'display_shelf',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 22, sz: 30,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'dawn_market', 'pottery_stall', 'wicker_baskets'],
    scene: {
      districtRole: 'dawn_market',
      peakHours: '06:30-14:00',
      ambientNpcRoles: ['potter_peddler', 'basket_weaver', 'villager'],
      acousticMoodTag: 'ceramic_tap_reed_weave',
    },
    sculptFn: sculptPotteryWickerStall,
  },
  {
    ownerNum: 815,
    id: 'c8_str_spice_driedfruit_arcade',
    name: '香料干果廊',
    nameEn: 'Striped-Awning Spice and Dried-Fruit Arcade',
    lore: '条纹布篷下敞着八口盛满姜黄椒粒与葡萄干的木斗，梁上垂挂蒜辫红椒，微风过处整条小巷辛香扑鼻。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    doorClearWidthM: 1.75,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 48, sy: 56, sz: 44,
    declaredPrimitives: 215, declaredVertices: 16500,
    tags: ['town_street', 'dawn_market', 'spice_arcade', 'dried_fruit'],
    scene: {
      districtRole: 'bazaar_street',
      peakHours: '08:00-19:00',
      ambientNpcRoles: ['spice_trader', 'pastry_baker', 'caravan_buyer'],
      acousticMoodTag: 'brass_scoop_burlap_rustle',
    },
    sculptFn: sculptSpiceDriedfruitArcade,
  },
  {
    ownerNum: 816,
    id: 'c8_str_flatbread_soup_stall',
    name: '烤饼热汤摊',
    nameEn: 'Clay-Oven Flatbread and Hot Soup Stall',
    lore: '泥炉膛内炭火烘出芝麻焦香烤饼，旁边铁锅骨汤翻滚冒着热气，赶早工的脚夫蹲在矮凳上捧碗驱寒。',
    category: 'furnishing',
    functionalSlotType: 'cooking_hearth',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 22, sz: 30,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'dawn_market', 'street_food', 'flatbread_oven'],
    scene: {
      districtRole: 'dawn_market',
      peakHours: '05:00-13:00',
      ambientNpcRoles: ['soup_cook', 'dock_porter', 'hungry_guard'],
      acousticMoodTag: 'simmering_broth_charcoal_crackle',
    },
    sculptFn: sculptFlatbreadSoupStall,
  },
  {
    ownerNum: 817,
    id: 'c8_str_cobbler_tinker_rig',
    name: '修鞋补锅担',
    nameEn: 'Itinerant Cobbler and Pot-Tinker Rig',
    lore: '扁担两头挑着百宝木箱与小风箱炭炉，铁鞋楦旁摆满铜钉皮料，老匠人坐矮凳上三两锤便补好漏底铁锅。',
    category: 'furnishing',
    functionalSlotType: 'workbench_anvil',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 34, sy: 18, sz: 28,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'artisan_lane', 'cobbler_tinker', 'shoulder_rig'],
    scene: {
      districtRole: 'residential_alley',
      peakHours: '08:30-17:30',
      ambientNpcRoles: ['itinerant_tinker', 'neighbor_matron'],
      acousticMoodTag: 'light_rivet_tapping_bellows',
    },
    sculptFn: sculptCobblerTinkerRig,
  },
  {
    ownerNum: 818,
    id: 'c8_str_livestock_trade_pen',
    name: '牲口交易栏',
    nameEn: 'Timber-Rail Livestock Trading Paddock',
    lore: '外镇墙根围起双道厚木护栏与草料石槽，牙行小棚挂着烙印铁牌，买卖骡马的庄户正掰开牲口牙口议价。',
    category: 'building',
    baseClass: 'SettlementLayoutPlannerBase',
    doorClearWidthM: 2.0,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 48, sy: 54, sz: 46,
    declaredPrimitives: 215, declaredVertices: 16500,
    tags: ['town_street', 'caravan_gate', 'livestock_pen', 'horse_market'],
    scene: {
      districtRole: 'caravan_gate',
      peakHours: '06:00-14:00',
      ambientNpcRoles: ['livestock_broker', 'rancher', 'carter'],
      acousticMoodTag: 'mule_bray_hay_crunch',
    },
    sculptFn: sculptLivestockTradePen,
  },
];

export const PLAZA_AND_MARKET_SCENE_ENTRIES = Object.freeze(
  PLAZA_AND_MARKET_SCENE_SPECS.map((spec) => upgradeStreetPart2Entry(upgradeStreetPart1Entry(createStreetSceneDescriptor(spec))))
);
