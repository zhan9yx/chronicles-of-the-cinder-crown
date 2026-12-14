/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/conifersAndShrubs.js
 * 22 Micro-voxel subarctic alpine botanical sculptors and descriptors:
 * - Group 1 (10): Alpine Snowline Conifers & Wind-Sculpted Pines (`fam_c10_alpine_conifer`)
 * - Group 2 (12): Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers (`fam_c10_alpine_understory`)
 *
 * Every conifer & shrub features explicit 3D upper-white snow blankets layered over
 * lower dark/mid/silver-green needles, >= 11 exposed weathered pigments, `bounds.min.y === 0`,
 * and 6-BFS zero floating voxels.
 */

import {
  hashAlp3,
  stampAlpineGroundPad,
  stampAlpineTrunk,
  stampSnowLayeredBough,
  stampWeatheredRockBlock,
  createAlpineFloraDescriptor,
} from './alpineVoxelEngine.js';

/* ============================================================================
 * Group 1: 10 Alpine Snowline Conifers & Wind-Sculpted Pines
 * ========================================================================== */

function sculptHeavySnowTowerFir(vol, pal) {
  stampAlpineGroundPad(vol, 12, 12, 8, 8, pal, 101);
  stampWeatheredRockBlock(vol, 6, 0, 7, 10, 2, 11, pal);
  stampAlpineTrunk(vol, 12, 12, 0, 26, 1, pal);
  for (const [vy, r] of [[6, 8], [11, 7], [16, 6], [20, 5], [24, 3]]) {
    stampSnowLayeredBough(vol, 12, vy, 12, r, pal, { snowHeavy: true });
  }
  vol.box(12, 27, 12, 12, 29, 12, pal.snowFresh);
}

function sculptCliffWelcomePine(vol, pal) {
  stampAlpineGroundPad(vol, 12, 12, 9, 8, pal, 102);
  stampWeatheredRockBlock(vol, 4, 0, 8, 11, 5, 16, pal);
  stampAlpineTrunk(vol, 9, 12, 3, 18, 1, pal, { leanX: 6, leanZ: 1 });
  // Horizontal cantilevered welcoming boughs with thick snow blankets over pine needles
  vol.box(14, 15, 12, 20, 15, 13, pal.barkDark);
  stampSnowLayeredBough(vol, 18, 16, 12, 5, pal, { snowHeavy: true });
  stampSnowLayeredBough(vol, 13, 19, 13, 5, pal, { snowHeavy: true });
  stampSnowLayeredBough(vol, 9, 13, 10, 4, pal, { snowHeavy: false });
}

function sculptRimeSilverSpruce(vol, pal) {
  stampAlpineGroundPad(vol, 11, 11, 8, 8, pal, 103);
  stampAlpineTrunk(vol, 11, 11, 0, 27, 1, pal);
  for (const [vy, r] of [[6, 7], [11, 6], [16, 5], [21, 4], [25, 2]]) {
    stampSnowLayeredBough(vol, 11, vy, 11, r, pal, {
      leafDark: pal.needleMid,
      leafMid: pal.needleSpruce,
      leafLight: pal.sageFrost,
      snowHeavy: true,
      icicles: true,
    });
  }
  vol.box(11, 28, 11, 11, 30, 11, pal.frostRime);
}

function sculptWindbentSlantLarch(vol, pal) {
  stampAlpineGroundPad(vol, 12, 11, 9, 8, pal, 104);
  stampWeatheredRockBlock(vol, 5, 0, 9, 9, 2, 13, pal);
  stampAlpineTrunk(vol, 9, 11, 0, 22, 1, pal, { leanX: 6, leanZ: 0 });
  for (const [cx, vy, r] of [[12, 9, 5], [14, 14, 5], [16, 18, 4], [17, 22, 3]]) {
    stampSnowLayeredBough(vol, cx, vy, 11, r, pal, {
      leafDark: pal.barkMid,
      leafMid: pal.larchGold,
      leafLight: pal.tussockStraw,
      snowHeavy: true,
    });
  }
}

function sculptTwinTrunkBlackPine(vol, pal) {
  stampAlpineGroundPad(vol, 12, 12, 9, 8, pal, 105);
  stampAlpineTrunk(vol, 10, 12, 0, 22, 1, pal, { leanX: -3, barkPrimary: pal.rockBasalt, barkSecondary: pal.barkDark });
  stampAlpineTrunk(vol, 14, 12, 0, 19, 1, pal, { leanX: 3, barkPrimary: pal.rockBasalt, barkSecondary: pal.barkDark });
  stampSnowLayeredBough(vol, 7, 15, 12, 4, pal, { snowHeavy: true });
  stampSnowLayeredBough(vol, 8, 21, 12, 5, pal, { snowHeavy: true });
  stampSnowLayeredBough(vol, 17, 13, 12, 4, pal, { snowHeavy: true });
  stampSnowLayeredBough(vol, 16, 19, 12, 5, pal, { snowHeavy: true });
}

function sculptIcicleSnagOldFir(vol, pal) {
  stampAlpineGroundPad(vol, 11, 11, 8, 8, pal, 106);
  stampWeatheredRockBlock(vol, 13, 0, 8, 17, 3, 13, pal);
  stampAlpineTrunk(vol, 11, 11, 0, 25, 2, pal);
  // Lower surviving dark-green boughs + upper bare dead branches draped in pale-blue icicles
  stampSnowLayeredBough(vol, 11, 7, 11, 6, pal, { snowHeavy: true, icicles: true });
  stampSnowLayeredBough(vol, 10, 12, 11, 5, pal, { snowHeavy: true, icicles: true });
  vol.box(6, 18, 11, 16, 18, 11, pal.barkMid);
  vol.box(6, 19, 11, 16, 19, 11, pal.snowFresh);
  for (const ix of [6, 8, 14, 16]) {
    vol.box(ix, 14, 11, ix, 17, 11, pal.icePale);
  }
  vol.box(11, 18, 7, 11, 18, 16, pal.barkMid);
  for (const iz of [7, 15]) {
    vol.box(11, 15, iz, 11, 17, iz, pal.iceDeepBlue);
  }
}

function sculptWindTwistedErmansBirch(vol, pal) {
  stampAlpineGroundPad(vol, 11, 11, 8, 8, pal, 107);
  stampWeatheredRockBlock(vol, 5, 0, 7, 9, 3, 12, pal);
  stampAlpineTrunk(vol, 10, 11, 0, 18, 1, pal, {
    leanX: 4,
    leanZ: 2,
    barkPrimary: pal.birchWhite,
    barkSecondary: pal.barkMid,
  });
  vol.box(8, 8, 11, 11, 8, 11, pal.birchWhite);
  stampSnowLayeredBough(vol, 7, 9, 11, 3, pal, {
    leafDark: pal.barkMid,
    leafMid: pal.larchGold,
    leafLight: pal.sageFrost,
    snowHeavy: true,
  });
  stampSnowLayeredBough(vol, 14, 14, 13, 4, pal, {
    leafDark: pal.needleMid,
    leafMid: pal.sageFrost,
    leafLight: pal.frostRime,
    snowHeavy: true,
  });
  stampSnowLayeredBough(vol, 13, 18, 12, 4, pal, {
    leafDark: pal.barkMid,
    leafMid: pal.sageFrost,
    leafLight: pal.birchWhite,
    snowHeavy: true,
  });
}

function sculptSnowcapIronthornCypress(vol, pal) {
  stampAlpineGroundPad(vol, 10, 10, 7, 7, pal, 108);
  stampAlpineTrunk(vol, 10, 10, 0, 24, 1, pal, { barkPrimary: pal.mossRustRed, barkSecondary: pal.barkDark });
  // Dense columnar cypress tiers with crisp snow caps
  for (const [vy, r] of [[5, 4], [9, 5], [13, 5], [17, 4], [21, 3], [24, 2]]) {
    stampSnowLayeredBough(vol, 10, vy, 10, r, pal, {
      leafDark: pal.needleShadow,
      leafMid: pal.needleMid,
      leafLight: pal.mossGreen,
      snowHeavy: vy >= 17,
    });
  }
}

function sculptHoarfrostJadeWhitePine(vol, pal) {
  stampAlpineGroundPad(vol, 12, 12, 8, 8, pal, 109);
  stampAlpineTrunk(vol, 12, 12, 0, 22, 1, pal, { barkPrimary: pal.rockSlate, barkSecondary: pal.barkMid });
  for (const [cx, cz, vy, r] of [[12, 12, 8, 6], [10, 13, 13, 5], [14, 11, 17, 5], [12, 12, 21, 4]]) {
    stampSnowLayeredBough(vol, cx, vy, cz, r, pal, {
      leafDark: pal.needleSpruce,
      leafMid: pal.sageFrost,
      leafLight: pal.icePale,
      snowHeavy: true,
      icicles: true,
    });
  }
}

function sculptRidgeLightningPine(vol, pal) {
  stampAlpineGroundPad(vol, 12, 11, 9, 8, pal, 110);
  stampWeatheredRockBlock(vol, 6, 0, 8, 16, 3, 14, pal);
  // Split lightning-struck trunk: charred west spire + living snow-laden east crown
  stampAlpineTrunk(vol, 11, 11, 2, 22, 1, pal, { leanX: -3, barkPrimary: pal.rockBasalt, barkSecondary: pal.barkDark });
  vol.set(8, 22, 11, pal.mossRustRed);
  stampAlpineTrunk(vol, 12, 11, 2, 19, 1, pal, { leanX: 4, barkPrimary: pal.barkDark, barkSecondary: pal.barkMid });
  stampSnowLayeredBough(vol, 15, 13, 11, 5, pal, { snowHeavy: true });
  stampSnowLayeredBough(vol, 16, 18, 11, 4, pal, { snowHeavy: true });
}

/* ============================================================================
 * Group 2: 12 Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers
 * (All category: 'flora', drawCalls = 1, maxVertices <= 2400, distinctColors >= 12)
 * ========================================================================== */

function sculptSnowRedberryShrub(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 201);
  vol.box(6, 1, 6, 8, 3, 8, pal.barkDark);
  stampSnowLayeredBough(vol, 7, 3, 7, 4, pal, { snowHeavy: false });
  for (const [bx, by, bz] of [[4, 3, 7], [10, 3, 7], [7, 3, 4], [7, 3, 10], [5, 4, 5], [9, 4, 9]]) {
    vol.set(bx, by, bz, pal.berryCrimson);
  }
}

function sculptHighlandRhododendron(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 202);
  vol.box(6, 1, 6, 8, 3, 8, pal.barkMid);
  stampSnowLayeredBough(vol, 7, 2, 7, 4, pal, { snowHeavy: false });
  for (const [fx, fy, fz, c] of [
    [5, 4, 6, pal.flowerViolet], [9, 4, 7, pal.berryCrimson],
    [7, 4, 5, pal.flowerViolet], [7, 4, 9, pal.berryCrimson],
    [6, 4, 7, pal.flowerViolet],
  ]) {
    vol.set(fx, fy, fz, c);
  }
}

function sculptEdelweissTuft(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 203);
  stampWeatheredRockBlock(vol, 4, 0, 5, 6, 2, 8, pal);
  for (const [sx, sz, h] of [[7, 7, 5], [9, 6, 4], [6, 9, 4]]) {
    vol.box(sx, 1, sz, sx, h, sz, pal.sageFrost);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      vol.set(sx + dx, h, sz + dz, pal.snowFresh);
    }
    vol.set(sx, h + 1, sz, pal.sulfurGold);
  }
  vol.set(8, 1, 8, pal.barkDark);
}

function sculptTundraPurpleHeather(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 204);
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 6) continue;
      const vx = 7 + dx;
      const vz = 7 + dz;
      const h = hashAlp3(vx, 2, vz, 204) % 4;
      vol.set(vx, 1, vz, (dx + dz) % 2 === 0 ? pal.barkDark : pal.needleMid);
      vol.set(vx, 2, vz, h === 0 ? pal.snowFresh : (h === 1 ? pal.berryCrimson : pal.flowerViolet));
      if (h === 2) vol.set(vx, 3, vz, pal.flowerViolet);
    }
  }
}

function sculptHighlandRedMossMeadow(vol, pal) {
  stampAlpineGroundPad(vol, 8, 8, 6, 6, pal, 205);
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 7) continue;
      const vx = 8 + dx;
      const vz = 8 + dz;
      const h = hashAlp3(vx, 1, vz, 205) % 6;
      const col =
        h <= 1 ? pal.mossRustRed : h === 2 ? pal.mossTender : h === 3 ? pal.lichenOchre : h === 4 ? pal.snowFresh : pal.barkMid;
      vol.set(vx, 1, vz, col);
      if (h === 0) vol.set(vx, 2, vz, pal.mossRustRed);
    }
  }
  stampWeatheredRockBlock(vol, 5, 0, 5, 7, 2, 7, pal);
}

function sculptHardyThornScrub(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 206);
  for (const [bx, bz] of [[5, 6], [9, 6], [7, 9], [7, 5]]) {
    vol.box(bx, 1, bz, 7, 3, 7, (vx, vy, vz) => (((vx + vy + vz) & 1) === 0 ? pal.barkDark : pal.barkMid));
  }
  vol.box(5, 3, 5, 9, 3, 9, (vx, _y, vz) => (((vx + vz) % 3 === 0) ? pal.needleShadow : pal.tussockStraw));
  vol.box(6, 4, 6, 8, 4, 8, pal.snowPacked);
  vol.set(5, 3, 7, pal.berryCrimson);
  vol.set(9, 3, 7, pal.berryCrimson);
}

function sculptIceedgeGlobeflower(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 207);
  vol.box(4, 1, 4, 7, 1, 6, pal.icePale);
  vol.set(5, 1, 5, pal.iceDeepBlue);
  for (const [fx, fz, h] of [[8, 8, 5], [10, 7, 4], [7, 10, 4], [8, 6, 3]]) {
    vol.box(fx, 1, fz, fx, h - 1, fz, pal.mossGreen);
    vol.set(fx - 1, 2, fz, pal.mossTender);
    vol.set(fx, h, fz, pal.sulfurGold);
    vol.set(fx, h, fz + 1, pal.thermalGlow);
  }
  vol.set(9, 1, 9, pal.barkDark);
}

function sculptCreviceSnowLotus(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 208);
  stampWeatheredRockBlock(vol, 3, 0, 5, 6, 3, 9, pal);
  stampWeatheredRockBlock(vol, 8, 0, 5, 11, 3, 9, pal);
  // Translucent pale-green snow-lotus bracts cradling dark violet-crimson core in rock cleft
  vol.box(6, 1, 6, 8, 2, 8, pal.mossTender);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
    vol.set(7 + dx, 3, 7 + dz, pal.birchWhite);
    vol.set(7 + dx, 4, 7 + dz, pal.mossTender);
  }
  vol.box(7, 3, 7, 7, 5, 7, pal.flowerViolet);
  vol.set(7, 5, 7, pal.barkDark);
}

function sculptFrostleafLingonberry(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 209);
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 6) continue;
      const vx = 7 + dx;
      const vz = 7 + dz;
      const h = hashAlp3(vx, 1, vz, 209) % 5;
      vol.set(vx, 1, vz, h === 0 ? pal.barkDark : (h <= 2 ? pal.needleMid : pal.mossRustRed));
      if (h === 1) vol.set(vx, 2, vz, pal.berryCrimson);
      else if (h === 3) vol.set(vx, 2, vz, pal.snowFresh);
      else if (h === 4) vol.set(vx, 2, vz, pal.flowerViolet);
    }
  }
}

function sculptCreepingAlpineJuniper(vol, pal) {
  stampAlpineGroundPad(vol, 8, 7, 6, 5, pal, 210);
  stampWeatheredRockBlock(vol, 3, 0, 5, 6, 3, 9, pal);
  vol.box(6, 1, 6, 12, 1, 8, pal.barkMid);
  stampSnowLayeredBough(vol, 9, 2, 7, 4, pal, { snowHeavy: true });
  vol.set(11, 2, 5, pal.flowerViolet);
  vol.set(12, 2, 8, pal.iceDeepBlue);
}

function sculptColdwindTussockGrass(vol, pal) {
  stampAlpineGroundPad(vol, 7, 7, 5, 5, pal, 211);
  vol.box(5, 1, 5, 9, 1, 9, pal.barkDark);
  for (const [gx, gz, h] of [[5, 6, 5], [7, 5, 6], [8, 7, 5], [6, 8, 4], [9, 9, 4], [6, 6, 5]]) {
    for (let y = 2; y <= h; y += 1) {
      const windShift = y >= 4 ? 1 : 0;
      if (y === 4) vol.set(gx, 4, gz, pal.larchGold);
      vol.set(gx + windShift, y, gz, (y & 1) === 0 ? pal.tussockStraw : pal.larchGold);
    }
  }
  vol.set(4, 1, 7, pal.rockBasalt);
}

function sculptSnowmeltGreenMossPad(vol, pal) {
  stampAlpineGroundPad(vol, 8, 8, 6, 6, pal, 212);
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) > 6) continue;
      const vx = 8 + dx;
      const vz = 8 + dz;
      const h = hashAlp3(vx, 2, vz, 212) % 5;
      vol.set(vx, 1, vz, h <= 1 ? pal.mossTender : h === 2 ? pal.mossGreen : h === 3 ? pal.sulfurGold : pal.barkDark);
      if (Math.abs(dx) + Math.abs(dz) <= 3) {
        vol.set(vx, 2, vz, (h & 1) === 0 ? pal.mossTender : pal.mossGreen);
      }
    }
  }
  vol.set(11, 1, 8, pal.icePale);
}

/* ============================================================================
 * Exported 22 Descriptors (10 Conifers + 12 Shrubs/Mosses/Flowers)
 * ========================================================================== */

const CONIFER_AND_SHRUB_SPECS = [
  // --- Group 1: 10 Alpine Snowline Conifers & Wind-Sculpted Pines ---
  {
    id: 'c10_alp_heavy_snow_tower_fir',
    name: '厚雪塔冷杉',
    nameEn: 'Heavy-Snow Tiered Alpine Fir',
    lore: '五层伞状枝叶上覆厚实白雪而下垂深绿松针，树根紧扣覆霜板岩，抵御铁荆山口彻骨北风。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 25, sy: 31, sz: 25,
    declaredPrimitives: 140,
    declaredVertices: 9500,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'five_tier_white_snow_over_deep_fir_green',
    interactionPurpose: 'alpine_canopy_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'tower_fir', 'layered_snow'],
    sculptFn: sculptHeavySnowTowerFir,
  },
  {
    id: 'c10_alp_cliff_welcome_pine',
    name: '悬崖迎客松',
    nameEn: 'Crag-Cantilevered Highland Pine',
    lore: '虬曲灰褐主干自风化岩缝斜探而出，平展侧枝积满新雪，常为攀越陡崖的行商指引山道。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 26, sy: 24, sz: 24,
    declaredPrimitives: 120,
    declaredVertices: 8500,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'cliff_leaning_pine_flat_snow_boughs',
    interactionPurpose: 'cliff_trail_waymarker',
    tags: ['alpine_flora', 'snowline_conifer', 'cliff_pine', 'highland_crag'],
    sculptFn: sculptCliffWelcomePine,
  },
  {
    id: 'c10_alp_rime_silver_spruce',
    name: '霜挂银云杉',
    nameEn: 'Rime-Draped Silver Needle Spruce',
    lore: '挺拔树冠披挂晶莹白霜，上层积雪与下层灰绿银针分明交错，树皮皴裂间嵌有暗绿地衣。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 23, sy: 32, sz: 23,
    declaredPrimitives: 135,
    declaredVertices: 9500,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'rime_icicle_silver_green_spruce_spire',
    interactionPurpose: 'alpine_canopy_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'silver_spruce', 'frost_rime'],
    sculptFn: sculptRimeSilverSpruce,
  },
  {
    id: 'c10_alp_windbent_slant_larch',
    name: '风折落叶松',
    nameEn: 'Wind-Bent Golden Highland Larch',
    lore: '顺应高原盛行寒风向一侧倾斜生长，金褐余针与枝头薄雪相映，裸露盘根牢锁冻土碎石。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 24, sy: 26, sz: 23,
    declaredPrimitives: 120,
    declaredVertices: 8200,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'wind_swept_amber_larch_under_snow_cap',
    interactionPurpose: 'windward_ridge_flora',
    tags: ['alpine_flora', 'snowline_conifer', 'slant_larch', 'wind_sculpted'],
    sculptFn: sculptWindbentSlantLarch,
  },
  {
    id: 'c10_alp_twin_trunk_black_pine',
    name: '雪压双黑松',
    nameEn: 'Snow-Bowed Twin-Trunk Black Pine',
    lore: '同根并立的双株墨黑松干在厚雪重压下微弯相依，层叠针簇托着洁白雪帽与冰晶细挂。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 25, sy: 25, sz: 24,
    declaredPrimitives: 125,
    declaredVertices: 8600,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'twin_dark_bark_trunks_snow_crowned',
    interactionPurpose: 'alpine_canopy_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'twin_black_pine', 'layered_snow'],
    sculptFn: sculptTwinTrunkBlackPine,
  },
  {
    id: 'c10_alp_icicle_snag_old_fir',
    name: '冰挂枯老杉',
    nameEn: 'Icicle-Hung Weathered Snag Fir',
    lore: '半枯沧桑老杉仅余下枝吐露墨绿寒针，高处横枝垂满剔透冰凌，树洞内积着松果与干苔。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 23, sy: 27, sz: 23,
    declaredPrimitives: 120,
    declaredVertices: 8200,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'snag_fir_deadwood_icicles_lower_needles',
    interactionPurpose: 'subarctic_timber_snag',
    tags: ['alpine_flora', 'snowline_conifer', 'icicle_fir', 'old_growth'],
    sculptFn: sculptIcicleSnagOldFir,
  },
  {
    id: 'c10_alp_wind_twisted_ermans_birch',
    name: '矮曲寒岳桦',
    nameEn: 'Wind-Twisted Timberline White Birch',
    lore: '雪线边缘生长的浅白剥皮岳桦被狂风吹塑成低矮曲干，疏枝挂雪，根畔簇拥耐寒红褐苔藓。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.15,
    sx: 23, sy: 22, sz: 23,
    declaredPrimitives: 115,
    declaredVertices: 7800,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'peeling_pale_bark_gnarled_timberline_birch',
    interactionPurpose: 'timberline_shelter_flora',
    tags: ['alpine_flora', 'timberline_birch', 'wind_twisted', 'red_moss'],
    sculptFn: sculptWindTwistedErmansBirch,
  },
  {
    id: 'c10_alp_snowcap_ironthorn_cypress',
    name: '雪顶铁荆柏',
    nameEn: 'Snow-Crowned Ironthorn Cypress',
    lore: '密实鳞叶凝聚成厚重深翠树冠，顶端覆着皑皑白雪，暗红树皮坚硬耐寒，常见于霜关古道。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 21, sy: 28, sz: 21,
    declaredPrimitives: 120,
    declaredVertices: 8200,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'dense_columnar_cypress_snow_crest',
    interactionPurpose: 'frostgate_roadside_tree',
    tags: ['alpine_flora', 'snowline_conifer', 'ironthorn_cypress', 'frostgate'],
    sculptFn: sculptSnowcapIronthornCypress,
  },
  {
    id: 'c10_alp_hoarfrost_jade_white_pine',
    name: '雾凇玉白松',
    nameEn: 'Hoarfrost Rime White-Bark Pine',
    lore: '夜雾凝华在苍绿松枝表层结满洁白雾凇，朝霞映照下宛若琼枝玉叶，枝底仍露深翠针簇。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 25, sy: 26, sz: 25,
    declaredPrimitives: 130,
    declaredVertices: 9200,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'crystalline_hoarfrost_over_jade_pine_boughs',
    interactionPurpose: 'scenic_rime_canopy',
    tags: ['alpine_flora', 'snowline_conifer', 'hoarfrost_pine', 'crystalline_rime'],
    sculptFn: sculptHoarfrostJadeWhitePine,
  },
  {
    id: 'c10_alp_ridge_lightning_pine',
    name: '孤脊雷击松',
    nameEn: 'Lone-Ridge Lightning-Split Pine',
    lore: '矗立裸岩山脊的古松曾遭雷火劈裂焦黑半干，残存侧冠依旧顶雪苍翠，根底散落灰白碎石。',
    category: 'biome_wonder',
    isSolid: true,
    voxelSize: 0.16,
    sx: 25, sy: 25, sz: 23,
    declaredPrimitives: 120,
    declaredVertices: 8400,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_conifer',
    appearanceSignature: 'charred_split_trunk_with_snowladen_side_crown',
    interactionPurpose: 'ridge_orientation_landmark',
    tags: ['alpine_flora', 'snowline_conifer', 'lightning_pine', 'mountain_ridge'],
    sculptFn: sculptRidgeLightningPine,
  },

  // --- Group 2: 12 Cold-Heath Dwarf Shrubs, Permafrost Mosses & Alpine Wildflowers ---
  {
    id: 'c10_alp_snow_redberry_shrub',
    name: '雪地红果灌',
    nameEn: 'Snow-Dusted Crimson Berry Shrub',
    lore: '低矮交错的暗褐枝条顶着零星白雪，深绿革质叶片间缀满鲜红浆果，是寒冬飞鸟的口粮。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 15, sy: 8, sz: 15,
    declaredPrimitives: 34,
    declaredVertices: 2200,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'crimson_winter_berries_under_snow_tufts',
    interactionPurpose: 'forage_winter_berries',
    tags: ['alpine_flora', 'cold_shrub', 'redberry', 'winter_forage'],
    sculptFn: sculptSnowRedberryShrub,
  },
  {
    id: 'c10_alp_highland_rhododendron',
    name: '高山杜鹃丛',
    nameEn: 'Highland Snow-Edge Rhododendron',
    lore: '贴地丛生的厚实墨绿叶簇半掩于残雪之中，枝顶盛放粉紫与绯红花团，点亮荒凉碎石山坡。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 15, sy: 8, sz: 15,
    declaredPrimitives: 36,
    declaredVertices: 2200,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'violet_crimson_rhododendron_blooms_in_snow',
    interactionPurpose: 'alpine_nectar_botanical',
    tags: ['alpine_flora', 'alpine_flower', 'rhododendron', 'highland_slope'],
    sculptFn: sculptHighlandRhododendron,
  },
  {
    id: 'c10_alp_edelweiss_tuft',
    name: '雪绒白花簇',
    nameEn: 'Crag-Crest Woolly Edelweiss Tuft',
    lore: '覆满银白细绒的星状花瓣簇拥着鹅黄花蕊，扎根覆霜灰岩浅土，在凛冽高寒山风中挺立。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.08,
    sx: 15, sy: 9, sz: 15,
    declaredPrimitives: 32,
    declaredVertices: 2100,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'star_shaped_white_petals_golden_stamens',
    interactionPurpose: 'rare_alpine_herb_gather',
    tags: ['alpine_flora', 'alpine_flower', 'edelweiss', 'crag_herb'],
    sculptFn: sculptEdelweissTuft,
  },
  {
    id: 'c10_alp_tundra_purple_heather',
    name: '冻原紫石楠',
    nameEn: 'Permafrost Violet Heather Cushion',
    lore: '细密紫红花穗铺满耐寒矮灌枝头，叶隙残留细碎霜粒，根部与灰绿冻土地衣紧密交织成片。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 15, sy: 7, sz: 15,
    declaredPrimitives: 34,
    declaredVertices: 2200,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'purple_heather_carpet_with_frost_granules',
    interactionPurpose: 'tundra_groundcover_pollen',
    tags: ['alpine_flora', 'tundra_heather', 'purple_bloom', 'permafrost'],
    sculptFn: sculptTundraPurpleHeather,
  },
  {
    id: 'c10_alp_highland_red_moss_meadow',
    name: '高原红苔甸',
    nameEn: 'Highland Rust-Moss Permafrost Mat',
    lore: '湿冷融雪浸润出锈红与翠绿交错的厚实苔藓草甸，边缘散落浅灰砾石与零星未化的白雪斑。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.1,
    sx: 17, sy: 6, sz: 17,
    declaredPrimitives: 36,
    declaredVertices: 2200,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'rust_red_and_emerald_moss_patchwork',
    interactionPurpose: 'highland_turf_cover',
    tags: ['alpine_flora', 'red_moss', 'tundra_meadow', 'snowmelt'],
    sculptFn: sculptHighlandRedMossMeadow,
  },
  {
    id: 'c10_alp_hardy_thorn_scrub',
    name: '耐寒棘刺丛',
    nameEn: 'Wind-Packed Hardy Thorn Scrub',
    lore: '灰褐硬刺密布的贴地灌木抱团抵御风雪，枝端残留暗红干果，顶面覆着一层被风吹平的硬雪。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 15, sy: 7, sz: 15,
    declaredPrimitives: 32,
    declaredVertices: 2100,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'interlocked_brown_thorns_windpacked_snow_crust',
    interactionPurpose: 'highland_brush_cover',
    tags: ['alpine_flora', 'thorn_scrub', 'wind_crust', 'ironthorn'],
    sculptFn: sculptHardyThornScrub,
  },
  {
    id: 'c10_alp_iceedge_globeflower',
    name: '冰缘金莲丛',
    nameEn: 'Glacier-Edge Golden Globeflower',
    lore: '紧邻融冰水洼生长的翠绿掌状叶丛，托起明黄饱满的花朵，与周遭蓝白残冰形成鲜明冷暖对比。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.08,
    sx: 15, sy: 8, sz: 15,
    declaredPrimitives: 34,
    declaredVertices: 2100,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'bright_gold_blossoms_beside_blue_melt_ice',
    interactionPurpose: 'alchemy_blossom_forage',
    tags: ['alpine_flora', 'alpine_flower', 'globeflower', 'glacier_edge'],
    sculptFn: sculptIceedgeGlobeflower,
  },
  {
    id: 'c10_alp_crevice_snow_lotus',
    name: '岩缝雪莲株',
    nameEn: 'Basalt-Cleft Highland Snow Lotus',
    lore: '层叠半透淡绿苞叶自积雪玄武岩裂隙间舒展，包裹紫褐花心，周边岩石斑驳着霜白与黄绿地衣。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.08,
    sx: 15, sy: 8, sz: 15,
    declaredPrimitives: 36,
    declaredVertices: 2200,
    rarityTier: 2,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'pale_jade_bracts_violet_core_in_basalt_cleft',
    interactionPurpose: 'high_altitude_medicinal_herb',
    tags: ['alpine_flora', 'snow_lotus', 'rare_herb', 'rock_crevice'],
    sculptFn: sculptCreviceSnowLotus,
  },
  {
    id: 'c10_alp_frostleaf_lingonberry',
    name: '霜叶越橘丛',
    nameEn: 'Frost-Tinted Alpine Lingonberry Mat',
    lore: '经霜染成紫红与深绿的越橘矮丛伏地蔓延，薄雪缝隙里露出成串暗红酸果与潮湿腐殖黑土。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 15, sy: 6, sz: 15,
    declaredPrimitives: 34,
    declaredVertices: 2200,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'russet_purple_leaves_tart_red_lingonberries',
    interactionPurpose: 'forage_tart_lingonberries',
    tags: ['alpine_flora', 'lingonberry', 'frost_foliage', 'berry_mat'],
    sculptFn: sculptFrostleafLingonberry,
  },
  {
    id: 'c10_alp_creeping_alpine_juniper',
    name: '匍匐高山柏',
    nameEn: 'Prostrate Snow-Band Alpine Juniper',
    lore: '紧贴斜坡岩石横向匍匐生长的苍翠矮柏，上层针叶积着白雪条带，枝底隐现蓝紫粉霜球果。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 17, sy: 7, sz: 15,
    declaredPrimitives: 38,
    declaredVertices: 2300,
    rarityTier: 1,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'prostrate_evergreen_mat_with_snow_ribbons',
    interactionPurpose: 'slope_stabilizing_shrub',
    tags: ['alpine_flora', 'creeping_juniper', 'snow_band', 'rock_slope'],
    sculptFn: sculptCreepingAlpineJuniper,
  },
  {
    id: 'c10_alp_coldwind_tussock_grass',
    name: '寒风枯茅草',
    nameEn: 'Wind-Combed Highland Tussock Grass',
    lore: '成簇枯黄与浅褐的高原茅草顺风倒伏在冻土小丘上，草根夹杂残雪与灰绿苔斑，野趣苍凉。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 15, sy: 8, sz: 15,
    declaredPrimitives: 30,
    declaredVertices: 2000,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'golden_straw_tussock_blades_leaning_downwind',
    interactionPurpose: 'steppe_highland_groundcover',
    tags: ['alpine_flora', 'tussock_grass', 'wind_combed', 'highland_turf'],
    sculptFn: sculptColdwindTussockGrass,
  },
  {
    id: 'c10_alp_snowmelt_green_moss_pad',
    name: '融雪嫩苔垫',
    nameEn: 'Snowmelt Tender Cushion Moss Pad',
    lore: '向阳碎石间初融雪水滋养出绒毯般的嫩绿与金绿苔垫，边缘尚留白雪薄壳与湿润暗褐泥土。',
    category: 'flora',
    isSolid: false,
    voxelSize: 0.09,
    sx: 17, sy: 6, sz: 17,
    declaredPrimitives: 32,
    declaredVertices: 2100,
    rarityTier: 0,
    familyId: 'fam_c10_alpine_understory',
    appearanceSignature: 'velvety_lime_green_moss_cushion_in_meltwater',
    interactionPurpose: 'sunny_snowmelt_microflora',
    tags: ['alpine_flora', 'cushion_moss', 'snowmelt', 'highland_turf'],
    sculptFn: sculptSnowmeltGreenMossPad,
  },
];

export const CONIFER_AND_SHRUB_ENTRIES = Object.freeze(
  CONIFER_AND_SHRUB_SPECS.map((spec) => createAlpineFloraDescriptor(spec))
);
