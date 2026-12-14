/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/plazaAndMarketScenes.js
 * Group 1 (8 plaza focal points and municipal streetscapes) +
 * Group 2 (10 dawn market stall rows and artisan neighborhood scenes)
 * for pack_c8_living_town_streets_and_squares.
 *
 * Strict hygiene:
 * - Zero external IP terms, zero Mithril, zero Unicode emoji, zero spaced middle-dots
 * - All Chinese names strictly 2-6 chars; all lore strictly 25-60 chars
 * - Zero smooth primitives; 100% stepped micro-voxel greedy meshes
 */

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
  });

  const doorX = cfg.doorX ?? ((cfg.x0 + cfg.x1) >> 1);
  carveStreetPortal(vol, '+z', cfg.z1, 2, doorX, bVy, cfg.doorSpan ?? 4, cfg.doorH ?? 9, pal);
  if (cfg.openThrough) {
    carveStreetPortal(vol, '-z', cfg.z0, 2, doorX, bVy, cfg.doorSpan ?? 4, cfg.doorH ?? 9, pal);
  }
  if (cfg.winFrontX) stampStreetWindowsZ(vol, cfg.z1, cfg.winFrontX, bVy + 3, bVy + 6, 1, pal);
  if (cfg.winBackX) stampStreetWindowsZ(vol, cfg.z0, cfg.winBackX, bVy + 3, bVy + 6, -1, pal);
  if (cfg.winWestZ) stampStreetWindowsX(vol, cfg.x0, cfg.winWestZ, bVy + 3, bVy + 6, -1, pal);
  if (cfg.winEastZ) stampStreetWindowsX(vol, cfg.x1, cfg.winEastZ, bVy + 3, bVy + 6, 1, pal);
  stampStreetIvyAndProps(vol, cfg.px0, cfg.pz0, cfg.px1, cfg.pz1, doorX, cfg.doorSpan ?? 4, pal);
}

/* ============================================================================
 * Group 1: 8 Plaza Focal Points & Municipal Streetscapes
 * ========================================================================== */

function sculptFountainPlaza(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 4, px1: 29, pz1: 29,
    x0: 6, z0: 6, x1: 27, z1: 27,
    wallH: 11,
    doorX: 16,
    openThrough: true,
    copper: true,
    chimney: false,
    winFrontX: [9, 24],
    winBackX: [9, 24],
    winWestZ: [9, 24],
    winEastZ: [9, 24],
  });
  carveStreetPortal(vol, '+x', 27, 2, 16, bVy, 4, 9, pal);
  carveStreetPortal(vol, '-x', 6, 2, 16, bVy, 4, 9, pal);
  // Central stepped octagonal fountain basin, water jets & perimeter wet gutter ring
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m > 6) continue;
      if (m <= 3) {
        vol.set(16 + dx, bVy, 16 + dz, pal.waterGlow, MAT_EMISSIVE);
      } else {
        vol.box(16 + dx, bVy, 16 + dz, 16 + dx, bVy + 1, 16 + dz, pal.plinthTrim);
      }
    }
  }
  vol.box(16, bVy, 16, 17, bVy + 5, 17, pal.wallQuoin);
  vol.set(16, bVy + 6, 16, pal.metalBronze, MAT_METAL);
}

function sculptGateBulletinKiosk(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 26, pz1: 24,
    x0: 6, z0: 6, x1: 25, z1: 21,
    wallH: 11,
    doorX: 15,
    copper: true,
    winFrontX: [9, 22],
    winBackX: [9, 15, 22],
    winWestZ: [11, 17],
    winEastZ: [11, 17],
  });
  // Posted paper edict boards & town bell bracket on front flank
  vol.box(7, bVy + 2, 22, 10, bVy + 6, 22, pal.clothCream);
  vol.set(8, bVy + 5, 22, pal.clothRed);
  vol.set(21, bVy + 8, 22, pal.metalBronze, MAT_METAL);
}

function sculptOpenTimberStage(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 5, px1: 31, pz1: 26,
    x0: 6, z0: 6, x1: 29, z1: 18,
    wallH: 12,
    doorX: 17,
    winBackX: [10, 17, 25],
    winWestZ: [10, 15],
    winEastZ: [10, 15],
  });
  // Raised camphor-wood open stage deck projecting South (z=18..25) + embroidered backdrop & drum rack
  vol.box(6, bVy, 18, 29, bVy + 2, 25, pal.timberLight);
  for (const cx of [7, 28]) vol.box(cx, bVy + 3, 24, cx, bVy + 11, 24, pal.timberDark);
  vol.box(6, bVy + 11, 18, 29, bVy + 12, 25, pal.roofMain);
  vol.box(9, bVy + 4, 18, 26, bVy + 10, 18, (vx) => ((vx & 1) === 0 ? pal.clothRed : pal.clothOchre));
  vol.box(8, bVy + 3, 21, 10, bVy + 5, 22, pal.terracotta);
  vol.set(13, bVy + 3, 25, pal.windowGlow, MAT_EMISSIVE);
  vol.set(22, bVy + 3, 25, pal.windowGlow, MAT_EMISSIVE);
}

function sculptBellDrumPlatform(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 26, pz1: 24,
    x0: 6, z0: 6, x1: 25, z1: 22,
    wallH: 11,
    useHalfTimber: false,
    doorX: 15,
    chimney: false,
    winFrontX: [9, 22],
    winBackX: [9, 15, 22],
    winWestZ: [11, 18],
    winEastZ: [11, 18],
  });
  // Upper open belfry pavilion atop stone terrace housing bronze morning bell & crimson oxhide drum
  for (const cx of [9, 22]) {
    for (const cz of [9, 19]) {
      vol.box(cx, bVy + 12, cz, cx, bVy + 19, cz, pal.timberDark);
    }
  }
  vol.box(12, bVy + 15, 14, 14, bVy + 18, 15, pal.metalBronze, MAT_METAL);
  vol.box(17, bVy + 13, 13, 19, bVy + 15, 16, pal.clothRed);
  vol.set(18, bVy + 14, 16, pal.clothCream);
  stampStreetRoof(vol, 8, 8, 23, 20, bVy + 20, pal, { copper: true, chimney: false });
}

function sculptLocustShadeCourt(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 4, px1: 29, pz1: 27,
    x0: 6, z0: 6, x1: 18, z1: 21,
    wallH: 10,
    doorX: 12,
    winFrontX: [8],
    winBackX: [9, 15],
    winWestZ: [10, 17],
    winEastZ: [13],
  });
  // East stone-walled shade court with gnarled old locust trunk, lush canopy, stone chess table & stools
  vol.box(19, bVy, 6, 28, bVy + 2, 6, pal.wallQuoin);
  vol.box(28, bVy, 6, 28, bVy + 2, 24, pal.wallQuoin);
  vol.box(23, bVy, 12, 25, bVy + 11, 14, pal.timberDark);
  vol.box(19, bVy + 11, 8, 29, bVy + 16, 19, (vx, vy, vz) =>
    ((vx + vy + vz) % 5 === 0) ? pal.clothCream : ((vy & 1) === 0 ? pal.foliageA : pal.veggieGreen)
  );
  vol.box(21, bVy, 18, 23, bVy + 2, 20, pal.plinthTrim);
  vol.set(22, bVy + 2, 19, pal.metalIron);
  vol.set(20, bVy, 19, pal.wallQuoin);
  vol.set(24, bVy, 19, pal.wallQuoin);
  vol.set(22, bVy + 10, 15, pal.windowGlow, MAT_EMISSIVE);
}

function sculptSundialShadowAltar(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 18, 18, pal);
  // Stepped octagonal bluestone sundial terrace (vy = 1..5)
  for (let vy = 1; vy <= 4; vy += 1) {
    const r = vy <= 2 ? 7 : 5;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > Math.round(r * 1.4)) continue;
        const isHourMark = vy === 4 && (dx === 0 || dz === 0 || Math.abs(dx) === Math.abs(dz)) && (Math.abs(dx) >= 3 || Math.abs(dz) >= 3);
        vol.set(9 + dx, vy, 9 + dz, isHourMark ? pal.metalBronze : ((vy & 1) === 0 ? pal.plinthTrim : pal.wallQuoin));
      }
    }
  }
  // Angled bronze gnomon fin & corner herb planters
  for (let s = 0; s <= 5; s += 1) {
    vol.box(9, 5, 7 + s, 10, 5 + s, 7 + s, pal.metalBronze);
  }
  vol.set(9, 10, 12, pal.windowGlow, MAT_EMISSIVE);
  for (const [cx, cz] of [[2, 2], [17, 2], [2, 17], [17, 17]]) {
    vol.set(cx, 1, cz, pal.terracotta);
    vol.set(cx, 2, cz, cx === 2 ? pal.bloomRed : pal.foliageA);
  }
}

function sculptNightwatchBooth(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 5, pz0: 5, px1: 24, pz1: 22,
    x0: 6, z0: 6, x1: 23, z1: 19,
    wallH: 10,
    doorX: 14,
    winFrontX: [8, 20],
    winBackX: [9, 15, 20],
    winWestZ: [10, 15],
    winEastZ: [10, 15],
  });
  // Hanging brass watch-gong, bamboo clapper & glowing storm-lantern post beside booth
  vol.box(21, bVy, 21, 21, bVy + 8, 21, pal.timberDark);
  vol.set(22, bVy + 7, 21, pal.windowGlow, MAT_EMISSIVE);
  vol.box(7, bVy + 4, 20, 8, bVy + 6, 20, pal.metalBronze, MAT_METAL);
}

function sculptGuildCrestPillar(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 16, 16, pal);
  vol.box(4, 1, 4, 13, 3, 13, pal.plinthA);
  vol.box(6, 4, 6, 11, 5, 11, pal.plinthTrim);
  vol.box(7, 6, 7, 10, 21, 10, (_x, vy) => ((vy >> 1) & 1) === 0 ? pal.wallPrimary : pal.wallSecondary);
  // Four directional iron-and-bronze guild trade arms & relief plaques (hammer, wheat, shuttle, scale)
  vol.box(4, 15, 8, 13, 16, 9, pal.metalIron);
  vol.box(8, 15, 4, 9, 16, 13, pal.metalIron);
  vol.box(4, 13, 8, 5, 14, 9, pal.metalBronze);
  vol.box(12, 13, 8, 13, 14, 9, pal.clothOchre);
  vol.box(8, 13, 4, 9, 14, 5, pal.clothIndigo);
  vol.box(8, 13, 12, 9, 14, 13, pal.clothRed);
  // Stepped stone finial & base oil lamps
  vol.box(6, 22, 6, 11, 23, 11, pal.roofCopper);
  vol.box(8, 24, 8, 9, 25, 9, pal.metalBronze);
  vol.set(5, 4, 5, pal.windowGlow, MAT_EMISSIVE);
  vol.set(12, 4, 12, pal.windowGlow, MAT_EMISSIVE);
}

/* ============================================================================
 * Group 2: 10 Dawn Market Stall Rows & Artisan Street Modules
 * ========================================================================== */

function sculptDawnVeggieStalls(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 22, 16, pal);
  // Twin tilted bamboo-wicker vegetable display racks + wet burlap & brass hand-scale
  for (const [sx0, sx1] of [[2, 10], [13, 21]]) {
    vol.box(sx0, 1, 4, sx1, 3, 11, pal.timberLight);
    vol.box(sx0, 4, 4, sx1, 5, 8, pal.wickerStraw);
    vol.box(sx0 + 1, 4, 9, sx1 - 1, 4, 11, pal.wickerStraw);
    // Cabbages, carrots, pumpkins, turnips
    vol.box(sx0 + 1, 6, 5, sx0 + 3, 6, 7, pal.veggieGreen);
    vol.box(sx0 + 4, 6, 5, sx0 + 5, 6, 7, pal.hearthGlow);
    vol.box(sx0 + 6, 6, 5, sx1 - 1, 6, 7, pal.bloomGold);
    vol.box(sx0 + 1, 5, 9, sx0 + 4, 5, 10, pal.clothCream);
    vol.box(sx0 + 5, 5, 9, sx1 - 1, 5, 10, pal.bloomRed);
  }
  // Wooden water bucket beside gutter & lantern pole
  vol.box(11, 1, 12, 12, 3, 13, pal.crateWood);
  vol.set(11, 3, 12, pal.waterGlow, MAT_EMISSIVE);
  vol.box(11, 1, 3, 11, 11, 3, pal.timberDark);
  vol.set(11, 10, 4, pal.windowGlow, MAT_EMISSIVE);
  vol.set(12, 4, 3, pal.metalBronze);
}

function sculptOpenSmithyShed(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 5, px1: 29, pz1: 24,
    x0: 6, z0: 6, x1: 20, z1: 20,
    wallH: 10,
    doorX: 13,
    winFrontX: [8],
    winBackX: [9, 16],
    winWestZ: [10, 16],
    winEastZ: [13],
  });
  // Open East smithy forge shed: red-brick coal forge, glowing embers, heavy iron anvil & steaming slack tub
  vol.box(21, bVy, 7, 25, bVy + 15, 11, pal.chimneyBrick);
  vol.box(22, bVy + 3, 11, 24, bVy + 4, 12, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(23, bVy, 15, 25, bVy + 2, 16, pal.metalIron, MAT_METAL);
  vol.box(26, bVy, 18, 27, bVy + 2, 19, pal.crateWood);
  vol.set(26, bVy + 2, 18, pal.waterGlow, MAT_EMISSIVE);
  vol.box(20, bVy + 9, 7, 28, bVy + 10, 21, pal.roofAlt);
  vol.box(27, bVy, 20, 27, bVy + 9, 20, pal.timberDark);
}

function sculptFishmarketBoardwalk(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 5, px1: 31, pz1: 26,
    x0: 6, z0: 6, x1: 29, z1: 18,
    wallH: 10,
    doorX: 17,
    winBackX: [10, 17, 24],
    winWestZ: [10, 15],
    winEastZ: [10, 15],
  });
  // Canal water sluice under +Z pine boardwalk deck (z=19..25) + ice-packed fish troughs & drying rack
  vol.box(5, bVy - 2, 20, 30, bVy - 1, 25, pal.waterGlow, MAT_EMISSIVE);
  vol.box(6, bVy, 19, 29, bVy, 25, pal.timberLight);
  vol.box(7, bVy + 1, 21, 12, bVy + 3, 23, pal.crateWood);
  vol.box(8, bVy + 3, 22, 11, bVy + 3, 22, pal.clothCream);
  vol.set(9, bVy + 3, 22, pal.celadon);
  // Hanging salted-fish rack on East boardwalk
  vol.box(23, bVy + 1, 22, 23, bVy + 7, 22, pal.timberDark);
  vol.box(27, bVy + 1, 22, 27, bVy + 7, 22, pal.timberDark);
  vol.box(23, bVy + 7, 22, 27, bVy + 7, 22, pal.timberDark);
  vol.set(24, bVy + 5, 22, pal.terracotta);
  vol.set(26, bVy + 5, 22, pal.terracotta);
}

function sculptCoachRelayPost(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 5, px1: 31, pz1: 24,
    x0: 6, z0: 6, x1: 29, z1: 19,
    wallH: 11,
    doorX: 17,
    doorSpan: 4,
    winFrontX: [10, 25],
    winBackX: [10, 17, 25],
    winWestZ: [10, 16],
    winEastZ: [10, 16],
  });
  // Stone horse-watering trough, mounting block & hitching rail on front apron
  vol.box(6, bVy, 21, 11, bVy + 1, 22, pal.plinthTrim);
  vol.box(7, bVy + 1, 21, 10, bVy + 1, 22, pal.waterGlow, MAT_EMISSIVE);
  vol.box(23, bVy, 21, 28, bVy + 2, 21, pal.timberDark);
}

function sculptUsedBookCurioStall(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 16, pal);
  // Rug spread + 3-tier pine book & curio shelf + folding oilcloth sun-canopy
  vol.box(3, 1, 4, 18, 1, 13, pal.clothRed);
  vol.box(4, 2, 4, 17, 7, 6, pal.crateWood);
  // Colorful bound ledgers, scrolls, celadon vase & brass spyglass
  for (let bx = 5; bx <= 16; bx += 1) {
    const col = bx % 3 === 0 ? pal.clothIndigo : (bx % 3 === 1 ? pal.clothCream : pal.clothOchre);
    vol.set(bx, 3, 6, col);
    vol.set(bx, 6, 6, (bx & 1) === 0 ? pal.veggieGreen : pal.terracotta);
  }
  vol.box(6, 2, 9, 10, 2, 11, pal.clothCream);
  vol.box(12, 2, 9, 14, 2, 10, pal.metalBronze);
  vol.set(16, 2, 10, pal.celadon);
  // Canopy posts & angled oilcloth roof
  for (const px of [3, 18]) {
    vol.box(px, 1, 4, px, 11, 4, pal.timberDark);
    vol.box(px, 1, 12, px, 10, 12, pal.timberDark);
  }
  vol.box(3, 11, 3, 18, 11, 8, pal.clothCream);
  vol.box(3, 10, 8, 18, 10, 13, pal.clothOchre);
  vol.set(18, 9, 12, pal.windowGlow, MAT_EMISSIVE);
}

function sculptPotteryWickerStall(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 16, pal);
  // Woven straw display mat + terracotta water urns, celadon jars, wicker baskets & bamboo hat rack
  vol.box(3, 1, 4, 18, 1, 13, pal.wickerStraw);
  for (const [ux, uz, col] of [[5, 6, pal.terracotta], [8, 6, pal.terracotta], [11, 6, pal.celadon], [6, 10, pal.celadon]]) {
    vol.box(ux, 2, uz, ux + 1, 4, uz + 1, col);
    vol.set(ux, 5, uz, pal.timberDark);
  }
  // Stacked willow baskets & bamboo rack hanging straw rain-hats
  vol.box(13, 2, 9, 16, 4, 11, pal.crateWood);
  vol.box(13, 2, 5, 13, 11, 5, pal.timberLight);
  vol.box(18, 2, 5, 18, 11, 5, pal.timberLight);
  vol.box(13, 11, 5, 18, 11, 5, pal.timberLight);
  vol.box(14, 8, 5, 15, 9, 6, pal.bloomGold);
  vol.box(16, 8, 5, 17, 9, 6, pal.clothOchre);
  vol.set(4, 2, 12, pal.windowGlow, MAT_EMISSIVE);
}

function sculptSpiceDriedfruitArcade(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 5, px1: 29, pz1: 24,
    x0: 6, z0: 6, x1: 27, z1: 19,
    wallH: 10,
    doorX: 16,
    winFrontX: [9, 24],
    winBackX: [10, 16, 23],
    winWestZ: [10, 15],
    winEastZ: [10, 15],
  });
  // Eight colorful open spice & dried-fruit wooden bins + hanging chili/garlic braids under front awning
  const spices = [pal.bloomGold, pal.clothRed, pal.hearthGlow, pal.veggieGreen];
  for (let i = 0; i < 4; i += 1) {
    const bx = 6 + i * 2;
    if (bx + 1 < 12) {
      vol.box(bx, bVy, 20, bx + 1, bVy + 1, 21, pal.crateWood);
      vol.set(bx, bVy + 2, 20, spices[i]);
    }
    const rx = 21 + i * 2;
    if (rx + 1 <= 27) {
      vol.box(rx, bVy, 20, rx + 1, bVy + 1, 21, pal.crateWood);
      vol.set(rx, bVy + 2, 20, spices[3 - i]);
    }
  }
  vol.box(8, bVy + 5, 20, 8, bVy + 8, 20, pal.bloomRed);
  vol.box(25, bVy + 5, 20, 25, bVy + 8, 20, pal.clothCream);
}

function sculptFlatbreadSoupStall(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 16, pal);
  // Clay tandoor baking oven with glowing charcoal core + simmering iron bone-soup pot + counter & stools
  vol.box(3, 1, 5, 7, 6, 9, pal.terracotta);
  vol.box(4, 2, 6, 6, 6, 8, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(8, 1, 5, 12, 4, 8, pal.plinthA);
  vol.box(9, 4, 6, 11, 6, 7, pal.metalIron);
  vol.set(10, 6, 6, pal.clothCream);

  // Timber serving counter with stacked golden sesame flatbreads, chili jars & two diner stools
  vol.box(13, 1, 6, 18, 4, 9, pal.crateWood);
  vol.box(14, 5, 7, 15, 6, 8, pal.wickerStraw);
  vol.set(17, 5, 7, pal.clothRed);
  vol.set(17, 5, 8, pal.celadon);
  vol.box(14, 1, 12, 15, 2, 12, pal.timberLight);
  vol.box(17, 1, 12, 18, 2, 12, pal.timberLight);
  // Bamboo awning shelter
  vol.box(3, 1, 4, 3, 10, 4, pal.timberDark);
  vol.box(18, 1, 4, 18, 10, 4, pal.timberDark);
  vol.box(3, 10, 4, 18, 10, 10, (vx) => ((vx & 1) === 0 ? pal.clothRed : pal.clothCream));
}

function sculptCobblerTinkerRig(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 18, 14, pal);
  // Twin compartmentalized artisan chests linked by bamboo shoulder-pole + iron cobbler last + mini charcoal forge
  vol.box(3, 1, 5, 6, 6, 9, pal.crateWood);
  vol.box(12, 1, 5, 15, 5, 9, pal.timberDark);
  vol.box(3, 7, 7, 15, 7, 7, pal.wickerStraw);
  // Soldering charcoal brazier on East chest, leather rolls & brass tacks on West chest
  vol.box(13, 6, 6, 14, 7, 7, pal.metalIron);
  vol.set(13, 7, 6, pal.hearthGlow, MAT_EMISSIVE);
  vol.set(4, 7, 6, pal.clothRed);
  vol.set(5, 7, 8, pal.metalBronze);
  // Iron shoe-last stand, patched kettle & low cobbler stool in center
  vol.box(8, 1, 8, 9, 3, 8, pal.metalIron);
  vol.box(10, 1, 9, 11, 2, 10, pal.metalBronze);
  vol.box(8, 1, 11, 9, 2, 12, pal.timberLight);
  vol.set(5, 6, 9, pal.clothIndigo);
}

function sculptLivestockTradePen(vol, pal) {
  const bVy = vol.foundationVoxels;
  sculptBaseStreetBuilding(vol, pal, {
    px0: 4, pz0: 4, px1: 31, pz1: 27,
    x0: 6, z0: 6, x1: 18, z1: 18,
    wallH: 9,
    doorX: 12,
    winFrontX: [8],
    winBackX: [9, 15],
    winWestZ: [10, 15],
    winEastZ: [12],
  });
  // Double-rail heavy timber livestock paddock (x=19..29, z=7..25) + hay manger + stone drinking trough
  for (let vx = 19; vx <= 29; vx += 3) {
    vol.box(vx, bVy, 7, vx, bVy + 4, 7, pal.timberDark);
    vol.box(vx, bVy, 25, vx, bVy + 4, 25, pal.timberDark);
  }
  for (let vz = 7; vz <= 25; vz += 3) {
    vol.box(29, bVy, vz, 29, bVy + 4, vz, pal.timberDark);
  }
  vol.box(19, bVy + 2, 7, 29, bVy + 2, 7, pal.timberLight);
  vol.box(19, bVy + 4, 7, 29, bVy + 4, 7, pal.timberLight);
  vol.box(29, bVy + 2, 7, 29, bVy + 2, 25, pal.timberLight);
  vol.box(29, bVy + 4, 7, 29, bVy + 4, 25, pal.timberLight);
  vol.box(21, bVy, 9, 26, bVy + 2, 11, pal.wickerStraw);
  vol.box(21, bVy, 20, 26, bVy + 1, 22, pal.plinthTrim);
  vol.box(22, bVy + 1, 21, 25, bVy + 1, 21, pal.waterGlow, MAT_EMISSIVE);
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
    sx: 34, sy: 30, sz: 34,
    declaredPrimitives: 210, declaredVertices: 16500,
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
    sx: 32, sy: 32, sz: 30,
    declaredPrimitives: 185, declaredVertices: 14500,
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
    sx: 36, sy: 32, sz: 32,
    declaredPrimitives: 205, declaredVertices: 16000,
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
    sx: 32, sy: 38, sz: 30,
    declaredPrimitives: 210, declaredVertices: 16500,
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
    sx: 34, sy: 30, sz: 32,
    declaredPrimitives: 205, declaredVertices: 16000,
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
    voxelSize: 0.125,
    sx: 20, sy: 12, sz: 20,
    declaredPrimitives: 48, declaredVertices: 2400,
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
    sx: 30, sy: 30, sz: 28,
    declaredPrimitives: 175, declaredVertices: 13500,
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
    voxelSize: 0.125,
    sx: 18, sy: 27, sz: 18,
    declaredPrimitives: 46, declaredVertices: 2200,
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
    voxelSize: 0.125,
    sx: 24, sy: 13, sz: 18,
    declaredPrimitives: 68, declaredVertices: 3400,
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
    sx: 34, sy: 30, sz: 30,
    declaredPrimitives: 190, declaredVertices: 14500,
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
    sx: 36, sy: 30, sz: 32,
    declaredPrimitives: 200, declaredVertices: 15500,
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
    sx: 36, sy: 32, sz: 30,
    declaredPrimitives: 195, declaredVertices: 15000,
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
    voxelSize: 0.125,
    sx: 22, sy: 13, sz: 18,
    declaredPrimitives: 66, declaredVertices: 3400,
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
    voxelSize: 0.125,
    sx: 22, sy: 13, sz: 18,
    declaredPrimitives: 64, declaredVertices: 3300,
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
    sx: 34, sy: 30, sz: 30,
    declaredPrimitives: 195, declaredVertices: 15000,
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
    voxelSize: 0.125,
    sx: 22, sy: 12, sz: 18,
    declaredPrimitives: 68, declaredVertices: 3500,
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
    voxelSize: 0.125,
    sx: 20, sy: 10, sz: 16,
    declaredPrimitives: 60, declaredVertices: 3000,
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
    sx: 36, sy: 28, sz: 32,
    declaredPrimitives: 195, declaredVertices: 15000,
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
  PLAZA_AND_MARKET_SCENE_SPECS.map((spec) => createStreetSceneDescriptor(spec))
);
