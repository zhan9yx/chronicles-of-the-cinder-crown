/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/alleywayCorners.js
 * V2 Sculpted Group 3 (10 everyday back-alley and neighborhood smoke-and-hearth street corners)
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
  stampStreetWindowsZ,
  stampStreetWindowsX,
  stampStreetRoof,
  stampStreetIvyAndProps,
  createStreetSceneDescriptor,
} from './streetVoxelEngine.js';

function sculptAlleyClotheslineRack(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 25, pal, 'rich');
  // Twin braced timber A-posts + crossed bamboo drying poles + dripping indigo/cream/russet garments + stone wash-tub
  for (const px of [5, 29]) {
    vol.box(px, 2, 7, px + 1, 20, 8, pal.timberDark);
    vol.box(px, 2, 17, px + 1, 20, 18, pal.timberDark);
    vol.box(px, 18, 6, px + 1, 19, 19, pal.timberLight);
  }
  vol.box(5, 20, 7, 30, 20, 8, pal.wickerStraw);
  vol.box(5, 20, 17, 30, 20, 18, pal.wickerStraw);

  // Freshly laundered garments hanging cleanly from bamboo poles
  vol.box(8, 10, 7, 13, 19, 8, pal.clothIndigo);
  vol.box(15, 11, 7, 20, 19, 8, pal.clothCream);
  vol.box(22, 10, 7, 27, 19, 8, pal.clothRed);
  vol.box(9, 11, 17, 16, 19, 18, pal.clothOchre);
  vol.box(19, 10, 17, 25, 19, 18, pal.celadon);

  // Carved stone laundry tub, soapy water & angled wooden washboard + lantern hook
  vol.box(12, 2, 11, 21, 5, 15, pal.wallQuoin);
  // Dry empty closed-bottom stone washbasin (zero static water plane)
  vol.box(14, 4, 12, 19, 4, 14, pal.wallQuoin);
  vol.box(20, 5, 12, 22, 7, 14, pal.crateWood);
  vol.set(6, 17, 19, pal.windowGlow, MAT_EMISSIVE);
}

function sculptSlopedCellarHatch(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 29, pal, 'standard');
  // Coursed masonry tavern wall backdrop + cut-stone cellar bulkhead curb + descending steps & warm cellar glow
  vol.box(4, 2, 4, 31, 16, 7, pal.wallSecondary);
  vol.box(4, 9, 4, 31, 16, 7, pal.wallPrimary);
  vol.box(4, 17, 4, 31, 18, 8, pal.plinthTrim);
  vol.box(9, 2, 8, 26, 7, 22, pal.plinthA);
  vol.box(12, 3, 9, 23, 7, 19, 0);
  vol.box(12, 2, 9, 23, 3, 13, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(12, 3, 14, 23, 4, 19, pal.plinthB);
  // Iron-hinged oak double hatch leaves: West leaf closed flat, East leaf propped open
  vol.box(10, 8, 8, 17, 8, 21, pal.timberDark);
  vol.box(10, 8, 13, 17, 8, 14, pal.metalIron);
  for (let s = 0; s < 5; s += 1) {
    vol.box(19 + s, 8 + s, 8, 20 + s, 9 + s, 21, pal.timberLight);
  }
  // Rolled oak ale cask with bronze tap & terracotta herb jar beside bulkhead
  vol.box(4, 2, 13, 8, 6, 17, pal.crateWood);
  vol.set(6, 4, 18, pal.metalBronze);
  vol.box(27, 2, 15, 29, 5, 17, pal.terracotta);
  vol.box(27, 6, 15, 29, 7, 17, pal.foliageA);
}

function sculptSteppedStoneWell(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 31, 31, pal, 'standard');
  // Three concentric worn bluestone steps + rope-grooved octagonal stone well curb & shimmering spring water
  vol.box(5, 2, 5, 28, 2, 28, pal.plinthA);
  vol.box(8, 3, 8, 25, 3, 25, pal.cobbleA);
  vol.box(10, 4, 10, 23, 4, 23, pal.plinthTrim);
  vol.chamferedOctagon(16, 16, 5, 5, 10, pal.wallQuoin);
  vol.chamferedOctagon(16, 16, 5, 11, 11, pal.wallPrimary);
  vol.box(14, 6, 14, 18, 11, 18, 0);
  // Dry empty closed-bottom stone well shaft (zero static water plane)

  // Wrought-iron pulley arch, bronze pulley sheave, hemp rope & cypress bucket + mossy runoff channel
  vol.box(11, 12, 16, 12, 23, 17, pal.metalIron);
  vol.box(20, 12, 16, 21, 23, 17, pal.metalIron);
  vol.box(11, 23, 16, 21, 24, 17, pal.metalIron);
  vol.box(16, 21, 16, 17, 22, 17, pal.metalBronze);
  vol.box(16, 13, 16, 16, 20, 16, pal.wickerStraw);
  vol.box(15, 10, 15, 17, 12, 17, pal.crateWood);
  vol.box(15, 2, 24, 18, 4, 29, pal.gutterWet);
  vol.box(25, 3, 22, 27, 6, 24, pal.terracotta);
  vol.set(6, 3, 6, pal.foliageA);
  vol.set(6, 4, 6, pal.bloomRed);
}

function sculptFirewoodStackCorner(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 27, pal, 'standard');
  // Damp-proof cut-stone sleepers + cross-stacked split birch/pine firewood courses + weathered blue-slate lean-to hood
  vol.box(5, 2, 6, 23, 4, 19, pal.plinthTrim);
  for (let ly = 5; ly <= 13; ly += 2) {
    vol.box(6, ly, 7, 22, ly + 1, 18, ly % 4 === 1 ? pal.timberLight : ly === 9 ? pal.clothCream : pal.crateWood);
  }
  for (const px of [4, 24]) {
    vol.box(px, 2, 6, px + 1, 18, 7, pal.timberDark);
    vol.box(px, 2, 18, px + 1, 16, 19, pal.timberDark);
  }
  vol.box(4, 18, 5, 25, 19, 13, pal.roofMain);
  vol.box(4, 16, 13, 25, 17, 20, pal.roofWeather);

  // Old chopping tree stump, embedded forged-iron splitting axe & kindling basket
  vol.chamferedOctagon(28, 15, 2, 2, 7, pal.timberDark);
  vol.box(27, 8, 15, 29, 8, 16, pal.wickerStraw);
  vol.box(28, 9, 15, 29, 11, 16, pal.metalIron);
  vol.box(28, 12, 16, 29, 14, 17, pal.crateWood);
  vol.box(28, 2, 21, 29, 3, 22, pal.windowGlow, MAT_EMISSIVE);
}

function sculptEaveDovecoteStand(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 29, 29, pal, 'rich');
  // Carved bluestone plinth, tall timber post wrapped in climbing ivy + multi-cubby wooden dovecote loft & copper roof
  vol.box(9, 2, 9, 22, 5, 22, pal.plinthA);
  vol.box(13, 6, 13, 18, 21, 18, pal.timberDark);
  for (let vy = 6; vy <= 19; vy += 2) {
    vol.box(12, vy, 14, 12, vy + 1, 16, (vy & 2) === 0 ? pal.vineHex : pal.foliageA);
  }
  vol.box(8, 21, 8, 23, 23, 23, pal.crateWood);
  vol.box(9, 24, 9, 22, 31, 22, pal.wallPrimary);
  for (const cx of [12, 18]) {
    vol.box(cx, 26, 22, cx + 1, 28, 22, pal.gutterWet);
    vol.box(cx, 26, 9, cx + 1, 28, 9, pal.gutterWet);
    vol.box(cx, 24, 23, cx + 1, 24, 23, pal.wickerStraw);
  }
  vol.box(10, 24, 23, 11, 25, 23, pal.clothCream);
  vol.box(8, 32, 8, 23, 33, 23, pal.roofCopper);
  vol.box(11, 34, 11, 20, 35, 20, pal.roofCopper);
  vol.box(14, 36, 14, 17, 37, 17, pal.metalBronze);
  vol.set(15, 20, 19, pal.windowGlow, MAT_EMISSIVE);
}

function sculptWallbasePlanterSteps(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 25, pal, 'standard');
  // Sunny masonry garden wall + 3-tier old blue-brick stepped flower shelves + terracotta/celadon herb pots & copper can
  vol.box(4, 2, 4, 31, 16, 6, pal.wallSecondary);
  vol.box(4, 10, 4, 31, 16, 6, pal.wallPrimary);
  vol.box(4, 17, 4, 31, 18, 7, pal.plinthTrim);

  vol.box(5, 2, 7, 25, 10, 10, pal.roofMain);
  vol.box(5, 2, 11, 25, 7, 14, pal.plinthA);
  vol.box(5, 2, 15, 25, 4, 18, pal.roofAlt);

  for (const [px, py, pz, potCol, flCol] of [
    [7, 11, 8, pal.terracotta, pal.bloomRed],
    [14, 11, 8, pal.celadon, pal.veggieGreen],
    [21, 11, 8, pal.terracotta, pal.bloomGold],
    [9, 8, 12, pal.terracotta, pal.foliageA],
    [17, 8, 12, pal.celadon, pal.bloomRed],
    [10, 5, 16, pal.terracotta, pal.bloomGold],
    [19, 5, 16, pal.terracotta, pal.veggieGreen],
  ]) {
    vol.box(px, py, pz, px + 2, py + 2, pz + 1, potCol);
    vol.box(px, py + 3, pz, px + 2, py + 3, pz + 1, flCol);
  }

  vol.box(27, 2, 13, 30, 6, 16, pal.metalBronze);
  vol.box(26, 5, 14, 27, 6, 14, pal.metalBronze);
  vol.set(28, 14, 7, pal.windowGlow, MAT_EMISSIVE);
}

function sculptBarrelRainGutter(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 29, 29, pal, 'standard');
  // Corner masonry wall + overhanging eave + iron-clamped vertical copper downspout + iron-hooped oak rain barrel
  vol.box(4, 2, 4, 22, 27, 7, pal.wallSecondary);
  vol.box(4, 14, 4, 22, 27, 7, pal.wallPrimary);
  vol.box(4, 28, 4, 24, 29, 10, pal.roofMain);
  vol.box(8, 14, 8, 9, 28, 9, pal.roofCopper);
  vol.box(6, 18, 7, 11, 19, 9, pal.metalIron);
  vol.box(6, 24, 7, 11, 25, 9, pal.metalIron);

  vol.box(5, 2, 10, 14, 4, 19, pal.plinthTrim);
  vol.box(6, 5, 11, 13, 14, 18, pal.crateWood);
  vol.box(6, 7, 11, 13, 8, 18, pal.metalIron);
  vol.box(6, 12, 11, 13, 13, 18, pal.metalIron);
  // Dry empty water barrel interior (zero static water plane)
  vol.box(10, 6, 19, 11, 7, 20, pal.metalBronze);
  vol.box(15, 2, 13, 25, 4, 21, pal.wallQuoin);
  vol.box(17, 4, 15, 23, 4, 19, pal.gutterWet);
  vol.box(22, 2, 22, 24, 4, 24, pal.foliageA);
  vol.set(23, 5, 23, pal.bloomGold);
}

function sculptBackalleyCratePile(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 33, 27, pal, 'standard');
  // Slatted pine pallet + stacked nailed cargo crates + indigo waterproof tarp + spare cart wheel frame & cat nest
  vol.box(5, 2, 6, 29, 3, 21, pal.timberLight);
  vol.box(6, 4, 7, 15, 11, 16, pal.crateWood);
  vol.box(16, 4, 7, 25, 9, 16, pal.timberDark);
  vol.box(9, 12, 9, 18, 17, 15, pal.wickerStraw);
  vol.box(16, 10, 8, 25, 11, 16, pal.clothIndigo);
  vol.box(22, 12, 13, 24, 13, 15, pal.wallQuoin);
  // Leaning wooden wagon-wheel frame + iron hub
  vol.box(27, 4, 8, 28, 13, 9, pal.timberDark);
  vol.box(27, 4, 16, 28, 13, 17, pal.timberDark);
  vol.box(27, 4, 8, 28, 5, 17, pal.timberDark);
  vol.box(27, 12, 8, 28, 13, 17, pal.timberDark);
  vol.box(27, 5, 12, 28, 12, 13, pal.timberDark);
  vol.box(27, 8, 12, 28, 9, 13, pal.metalIron);
  // Warm tucked tabby-cat cushion & alley iron lantern post
  vol.box(7, 4, 17, 11, 4, 20, pal.clothRed);
  vol.box(8, 5, 18, 10, 5, 19, pal.clothOchre);
  vol.box(5, 2, 5, 6, 16, 6, pal.metalIron);
  vol.box(5, 15, 7, 6, 16, 8, pal.windowGlow, MAT_EMISSIVE);
}

function sculptStoneArchSkybridge(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampStreetSkirt(vol, 5, 6, 44, 39, pal);

  // Twin flanking 2-story masonry alley piers (West x = 6..15, East x = 34..43)
  for (const [px0, px1] of [[6, 15], [34, 43]]) {
    stampStreetHallShell(vol, px0, bVy, 8, px1, bVy + 24, 36, pal, {
      wallThick: 2,
      floorSlabVys: [bVy + 13],
    });
  }

  // Vaulted stone arch & 2-story half-timbered skybridge spanning x = 13..36 over clear cobblestone passage
  stampStreetHallShell(vol, 13, bVy + 13, 11, 36, bVy + 25, 33, pal, { wallThick: 2, floorSlabVys: [bVy + 13] });
  stampStreetRoof(vol, 8, 9, 41, 35, bVy + 26, pal, { overhang: 2, pitchRatio: 0.48 });

  // Clear alley passage (x = 16..33 = 1.8m+ clear) + stepped stone arch corbels + suspended keystone storm lantern
  vol.box(16, bVy, 6, 33, bVy + 12, 40, 0);
  vol.box(16, bVy + 10, 11, 18, bVy + 12, 33, pal.wallQuoin);
  vol.box(31, bVy + 10, 11, 33, bVy + 12, 33, pal.wallQuoin);
  vol.box(18, bVy + 11, 11, 20, bVy + 12, 33, pal.plinthTrim);
  vol.box(29, bVy + 11, 11, 31, bVy + 12, 33, pal.plinthTrim);
  vol.set(24, bVy + 12, 22, pal.metalIron, MAT_METAL);
  vol.set(24, bVy + 11, 22, pal.windowGlow, MAT_EMISSIVE);

  stampStreetWindowsZ(vol, 33, [19, 30], bVy + 17, bVy + 21, 1, pal);
  stampStreetWindowsZ(vol, 11, [19, 30], bVy + 17, bVy + 21, -1, pal);
  stampStreetWindowsX(vol, 6, [15, 28], bVy + 6, bVy + 19, -1, pal);
  stampStreetWindowsX(vol, 43, [15, 28], bVy + 6, bVy + 19, 1, pal);
  stampStreetIvyAndProps(vol, 5, 6, 44, 39, 24, 9, pal);
}

function sculptNightlampHitchingPost(vol, pal) {
  stampCobbleMicroPad(vol, 2, 2, 31, 25, pal, 'rich');
  // Carved bluestone beast-head hitching bollard + forged-iron tie bar + wooden fodder trough & gooseneck streetlamp
  vol.box(7, 2, 10, 11, 14, 14, pal.plinthTrim);
  vol.box(7, 15, 10, 11, 17, 16, pal.wallPrimary);
  vol.box(8, 16, 16, 10, 17, 17, pal.metalBronze);
  vol.box(11, 9, 12, 21, 10, 13, pal.metalIron);
  vol.box(13, 2, 15, 18, 6, 19, pal.crateWood);
  // Dry empty closed-bottom horse trough basin (zero static water plane)
  vol.box(13, 3, 15, 18, 6, 19, pal.wallQuoin);
  vol.box(14, 4, 16, 17, 6, 18, 0);

  // Tall forged-iron gooseneck streetlamp post & warm glowing glass lantern cage
  vol.box(21, 2, 10, 25, 4, 14, pal.plinthA);
  vol.box(22, 5, 11, 23, 29, 12, pal.metalIron);
  vol.box(22, 29, 11, 23, 30, 17, pal.metalIron);
  vol.box(21, 24, 15, 24, 28, 18, pal.windowGlow, MAT_EMISSIVE);
  vol.box(22, 28, 16, 23, 29, 17, pal.metalBronze);
  vol.box(5, 2, 17, 7, 4, 19, pal.foliageA);
  vol.set(6, 5, 18, pal.bloomRed);
}

export const ALLEYWAY_CORNER_SPECS = [
  {
    ownerNum: 819,
    id: 'c8_str_alley_clothesline_rack',
    name: '巷尾晾衣架',
    nameEn: 'Back-Alley Bamboo Clothesline Rack',
    lore: '背阴石板巷尾支起十字竹竿木架，刚槌洗完的靛蓝粗布衫迎风滴水，架下石盆里还泡着木搓板与皂角。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 23, sz: 28,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'alley_corner', 'clothesline', 'laundry_tub'],
    scene: {
      districtRole: 'residential_alley',
      peakHours: '07:30-15:00',
      ambientNpcRoles: ['washerwoman', 'neighbor_child'],
      acousticMoodTag: 'cloth_flap_water_drip',
    },
    sculptFn: sculptAlleyClotheslineRack,
  },
  {
    ownerNum: 820,
    id: 'c8_str_sloped_cellar_hatch',
    name: '斜坡酒窖口',
    nameEn: 'Sloped Oak Tavern Cellar Bulkhead',
    lore: '贴着酒肆外墙砌出斜坡青石窖口，包铁厚木双扇盖板支开透气，顺石阶往下飘来陈年麦酒的微酸凉气。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 21, sz: 32,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'alley_corner', 'cellar_hatch', 'ale_vault'],
    scene: {
      districtRole: 'tavern_backlane',
      peakHours: '09:00-21:00',
      ambientNpcRoles: ['cellarer', 'drayman'],
      acousticMoodTag: 'rolling_casks_muffled_laughter',
    },
    sculptFn: sculptSlopedCellarHatch,
  },
  {
    ownerNum: 821,
    id: 'c8_str_stepped_stone_well',
    name: '石阶汲水井',
    nameEn: 'Three-Step Rope-Worn Bluestone Well',
    lore: '三层磨滑的青石台阶托着刻满绳痕的老井栏，铁架滑轮悬着柏木水桶，井沿凹槽将溢水引向街边暗沟。',
    category: 'prop',
    baseClass: 'ArchitecturalBuildingBase',
    voxelSize: 0.055,
    sx: 34, sy: 27, sz: 34,
    declaredPrimitives: 62, declaredVertices: 3180,
    tags: ['town_street', 'alley_corner', 'neighborhood_well', 'pulley_bucket'],
    scene: {
      districtRole: 'residential_alley',
      peakHours: '06:00-19:00',
      ambientNpcRoles: ['water_drawer', 'kitchen_maid'],
      acousticMoodTag: 'pulley_squeak_bucket_splash',
    },
    sculptFn: sculptSteppedStoneWell,
  },
  {
    ownerNum: 822,
    id: 'c8_str_firewood_stack_corner',
    name: '柴垛堆放角',
    nameEn: 'Slate-Hooded Split Firewood Corner',
    lore: '垫高条石隔绝地气，斜搭油毡瓦顶护住整整齐齐的劈柴垛，旁立老树墩与劈柴斧供街坊入冬随取随用。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 22, sz: 30,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'alley_corner', 'firewood_stack', 'chopping_block'],
    scene: {
      districtRole: 'residential_alley',
      peakHours: '07:00-18:00',
      ambientNpcRoles: ['woodcutter_lad', 'hearth_keeper'],
      acousticMoodTag: 'axe_chop_dry_bark_snap',
    },
    sculptFn: sculptFirewoodStackCorner,
  },
  {
    ownerNum: 823,
    id: 'c8_str_eave_dovecote_stand',
    name: '屋檐喂鸽台',
    nameEn: 'Copper-Cap Wooden Dovecote Stand',
    lore: '青石柱础托起带铜皮尖顶的多格木制鸽舍，踏板上撒着碎粟谷粒，清晨哨音响起便有信鸽振翅掠过屋脊。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 32, sy: 40, sz: 32,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'alley_corner', 'dovecote', 'carrier_pigeon'],
    scene: {
      districtRole: 'courtyard_lane',
      peakHours: '06:00-11:00',
      ambientNpcRoles: ['pigeon_keeper', 'courier_boy'],
      acousticMoodTag: 'pigeon_coo_wing_flutter',
    },
    sculptFn: sculptEaveDovecoteStand,
  },
  {
    ownerNum: 824,
    id: 'c8_str_wallbase_planter_steps',
    name: '墙根花盆阶',
    nameEn: 'Sunny Wall-Base Brick Planter Steps',
    lore: '向阳墙根用旧青砖垒起三层错落花阶，粗陶盆里挤满薄荷与红天竺葵，角落搁着一把长嘴紫铜洒水壶。',
    category: 'furnishing',
    functionalSlotType: 'decor',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 21, sz: 28,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'alley_corner', 'planter_steps', 'herb_pots'],
    scene: {
      districtRole: 'sunny_sidewalk',
      peakHours: '08:00-17:00',
      ambientNpcRoles: ['retired_herbalist', 'bee_pollinator'],
      acousticMoodTag: 'gentle_breeze_watering_sprinkle',
    },
    sculptFn: sculptWallbasePlanterSteps,
  },
  {
    ownerNum: 825,
    id: 'c8_str_barrel_rain_gutter',
    name: '木桶雨水槽',
    nameEn: 'Copper Downspout and Oak Rain Barrel',
    lore: '铁卡箍固定竖向铜皮落水管直通大号橡木接雨桶，桶腰装有木塞龙头，攒下的软水正好留给街坊浇花洗衣。',
    category: 'prop',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.055,
    sx: 32, sy: 32, sz: 32,
    declaredPrimitives: 62, declaredVertices: 3180,
    tags: ['town_street', 'alley_corner', 'rain_barrel', 'copper_downspout'],
    scene: {
      districtRole: 'residential_alley',
      peakHours: '06:00-20:00',
      ambientNpcRoles: ['householder', 'alley_cat'],
      acousticMoodTag: 'rainpipe_trickle_barrel_drip',
    },
    sculptFn: sculptBarrelRainGutter,
  },
  {
    ownerNum: 826,
    id: 'c8_str_backalley_crate_pile',
    name: '后巷杂物箱',
    nameEn: 'Back-Alley Crate Pallet and Tarp Stack',
    lore: '商铺后巷木托板上叠着钉封松木箱与备用车轮框，油布折角压着防风石块，箱缝暖处常窝着巡夜狸猫。',
    category: 'furnishing',
    functionalSlotType: 'storage_chest',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 36, sy: 20, sz: 30,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'alley_corner', 'crate_stack', 'shop_backlane'],
    scene: {
      districtRole: 'shop_backlane',
      peakHours: '10:00-22:00',
      ambientNpcRoles: ['shop_clerk', 'tabby_cat'],
      acousticMoodTag: 'quiet_alley_crate_creak',
    },
    sculptFn: sculptBackalleyCratePile,
  },
  {
    ownerNum: 827,
    id: 'c8_str_stone_arch_skybridge',
    name: '石拱过街楼',
    nameEn: 'Vaulted Stone-Arch Alley Skybridge',
    lore: '两侧石砌山墙挑出券顶托起二层半木过街骑楼，拱心悬一盏防风暖黄铁灯，雨天行客常在券洞下暂避急雨。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    stories: 2,
    doorClearWidthM: 2.25,
    voxelSize: 0.1,
    foundationVoxels: 25,
    sx: 50, sy: 64, sz: 46,
    declaredPrimitives: 235, declaredVertices: 17800,
    tags: ['town_street', 'alley_corner', 'stone_skybridge', 'covered_passage'],
    scene: {
      districtRole: 'covered_alley',
      peakHours: '07:00-23:00',
      ambientNpcRoles: ['umbrella_pedestrian', 'evening_stroller'],
      acousticMoodTag: 'vaulted_footstep_reverberation',
    },
    sculptFn: sculptStoneArchSkybridge,
  },
  {
    ownerNum: 828,
    id: 'c8_str_nightlamp_hitching_post',
    name: '夜灯拴马桩',
    nameEn: 'Gooseneck Streetlamp and Stone Hitching Post',
    lore: '雕兽头青石拴马桩旁并立锻铁弯颈街灯与饮水木斗，夜归商旅拴稳缰绳，借着暖黄灯光清点鞍袋干粮。',
    category: 'furnishing',
    functionalSlotType: 'lighting',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.06,
    sx: 34, sy: 33, sz: 28,
    declaredPrimitives: 88, declaredVertices: 4600,
    tags: ['town_street', 'alley_corner', 'streetlamp', 'hitching_post'],
    scene: {
      districtRole: 'inn_forecourt',
      peakHours: '18:00-02:00',
      ambientNpcRoles: ['night_rider', 'ostler'],
      acousticMoodTag: 'oil_wick_hum_bridle_clink',
    },
    sculptFn: sculptNightlampHitchingPost,
  },
];


function _w26dClassifyRgb(r, g, b) {
  if (r > 215 && g > 170 && b < 130) return 'emissive_rune';
  if (g > r + 14 && g > b + 10) return 'foliage';
  if (r > 180 && g > 165 && b > 140 && Math.abs(r - g) < 28) return 'plaster';
  if (r > g + 22 && g > b + 10) return 'timber';
  if (r > g + 25 && r > b + 25) return 'tile';
  if (r > 155 && g > 115 && b < 95) return 'brass';
  if (r < 85 && g < 88 && b < 96) return 'iron';
  if (Math.abs(r - g) < 16 && Math.abs(g - b) < 16 && r >= 85 && r <= 185) return 'ashlar';
  if (b > r + 18 && b > g + 10) return 'fabric';
  return 'stone';
}

function _w26dRemapMatteOnObject(obj) {
  if (!obj) return;
  const walk = (node) => {
    if (!node) return;
    if (typeof node.name === 'string' && node.name === 'voxel_craft_matte_voxel') {
      const colAttr = node.geometry?.attributes?.color;
      let r = 135, g = 128, b = 120;
      if (colAttr?.array?.length >= 3) {
        const arr = colAttr.array;
        let sr = 0, sg = 0, sb = 0, n = 0;
        const step = Math.max(3, Math.floor(arr.length / 90) * 3);
        for (let i = 0; i + 2 < arr.length; i += step) {
          sr += arr[i]; sg += arr[i + 1]; sb += arr[i + 2]; n += 1;
        }
        if (n > 0) {
          const scale = sr / n <= 1.01 && sg / n <= 1.01 && sb / n <= 1.01 ? 255 : 1;
          r = Math.round((sr / n) * scale);
          g = Math.round((sg / n) * scale);
          b = Math.round((sb / n) * scale);
        }
      }
      const nextKey = _w26dClassifyRgb(r, g, b);
      node.name = 'voxel_craft_' + nextKey;
      if (!node.userData) node.userData = {};
      node.userData.materialKey = nextKey;
      if (node.material) {
        node.material.name = nextKey;
        if (!node.material.userData) node.material.userData = {};
        node.material.userData.materialKey = nextKey;
      }
    }
    if (Array.isArray(node.children)) {
      for (const c of node.children) walk(c);
    }
  };
  walk(obj);
}

function _w26dUpgradeEntry(entry, opts = {}) {
  if (!entry || typeof entry !== 'object') return entry;
  const origBuild = entry.buildVisual || entry.build;
  if (typeof origBuild !== 'function') return entry;
  const vs = opts.voxelSizeMeters ?? entry.voxelSizeMeters ?? entry.voxelSize ?? 0.02;
  const dryFluids = opts.dryFluidContainers
    ? Object.freeze(opts.dryFluidContainers.map((fc) => Object.freeze({
        closedShell: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        ...fc,
      })))
    : null;
  const buildAtomic = (bounds) => {
    const bMin = bounds?.min || { x: -0.4, y: 0, z: -0.4 };
    const bMax = bounds?.max || { x: 0.4, y: 1.0, z: 0.4 };
    return Object.freeze({
      schemaVersion: 1,
      entryId: entry.id,
      slotType: entry.functionalSlotType || 'decor',
      supportPlaneY: 0,
      boundsMin: Object.freeze([+(bMin.x ?? bMin[0] ?? 0).toFixed(4), +(bMin.y ?? bMin[1] ?? 0).toFixed(4), +(bMin.z ?? bMin[2] ?? 0).toFixed(4)]),
      boundsMax: Object.freeze([+(bMax.x ?? bMax[0] ?? 0).toFixed(4), +(bMax.y ?? bMax[1] ?? 0).toFixed(4), +(bMax.z ?? bMax[2] ?? 0).toFixed(4)]),
      ports: Object.freeze([
        Object.freeze({ id: 'front_interact', role: entry.functionalSlotType || 'interact', position: Object.freeze([0, 0, +((bMax.z ?? bMax[2] ?? 0.4) + 0.35).toFixed(3)]) }),
      ]),
    });
  };
  const wrappedBuild = (ctx = {}) => {
    const h = origBuild(ctx);
    if (!h || typeof h !== 'object') return h;
    _w26dRemapMatteOnObject(h.object3D || h.group || h);
    const b = h.bounds || entry.bounds;
    const verts = (h.object3D?.children || []).reduce((acc, c) => acc + (c?.geometry?.attributes?.position?.count || 0), 0);
    h.voxelSizeM = vs;
    h.voxelSizeMeters = vs;
    if (verts > 0) {
      h.vertexCount = verts;
      h.lod0Verts = verts;
    }
    if (!h.atomicSpec) h.atomicSpec = buildAtomic(b);
    if (dryFluids) h.fluidContainers = dryFluids;
    return h;
  };
  const out = {
    ...entry,
    voxelSizeMeters: vs,
    atomicSpec: entry.atomicSpec || buildAtomic(entry.bounds),
    buildVisual: wrappedBuild,
    build: wrappedBuild,
  };
  if (dryFluids) out.fluidContainers = dryFluids;
  return Object.freeze(out);
}

const _W26D_ALLEY_IDS = new Map([
  ['c8_str_alley_clothesline_rack', { voxelSizeMeters: 0.018, dryFluidContainers: [{ id: 'stone_wash_tub_basin', capacityLiters: 42 }] }],
  ['c8_str_sloped_cellar_hatch', { voxelSizeMeters: 0.017 }],
  ['c8_str_firewood_stack_corner', { voxelSizeMeters: 0.018 }],
  ['c8_str_eave_dovecote_stand', { voxelSizeMeters: 0.018 }],
  ['c8_str_wallbase_planter_steps', { voxelSizeMeters: 0.014 }],
  ['c8_str_backalley_crate_pile', { voxelSizeMeters: 0.017 }],
  ['c8_str_nightlamp_hitching_post', { voxelSizeMeters: 0.02, dryFluidContainers: [{ id: 'stone_horse_trough', capacityLiters: 95 }] }],
  ['c8_str_stepped_stone_well', { voxelSizeMeters: 0.02, dryFluidContainers: [{ id: 'stepped_stone_well_shaft', capacityLiters: 950 }] }],
]);
export const ALLEYWAY_CORNER_ENTRIES = Object.freeze(
  ALLEYWAY_CORNER_SPECS.map((spec) => {
    const built = upgradeStreetPart2Entry(upgradeStreetPart1Entry(createStreetSceneDescriptor(spec)));
    const opts = _W26D_ALLEY_IDS.get(spec.id);
    return opts ? _w26dUpgradeEntry(built, opts) : built;
  })
);
