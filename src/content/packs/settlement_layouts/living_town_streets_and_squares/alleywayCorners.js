/**
 * @file src/content/packs/settlement_layouts/living_town_streets_and_squares/alleywayCorners.js
 * Group 3 (10 everyday back-alley and neighborhood smoke-and-hearth street corners)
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

function sculptAlleyClotheslineRack(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 14, pal);
  // Twin braced timber A-posts + bamboo crossbar poles + dripping indigo/cream/russet garments + stone wash-tub
  for (const px of [3, 18]) {
    vol.box(px, 1, 5, px, 12, 5, pal.timberDark);
    vol.box(px, 1, 10, px, 12, 10, pal.timberDark);
    vol.box(px, 11, 4, px, 11, 11, pal.timberLight);
  }
  vol.box(3, 12, 5, 18, 12, 5, pal.wickerStraw);
  vol.box(3, 12, 10, 18, 12, 10, pal.wickerStraw);

  // Hanging freshly washed garments
  vol.box(5, 6, 5, 8, 11, 5, pal.clothIndigo);
  vol.box(10, 7, 5, 13, 11, 5, pal.clothCream);
  vol.box(15, 6, 5, 17, 11, 5, pal.clothRed);
  vol.box(6, 7, 10, 10, 11, 10, pal.clothOchre);
  vol.box(12, 6, 10, 15, 11, 10, pal.celadon);

  // Stone laundry basin, soapy water & angled wooden washboard underneath
  vol.box(7, 1, 7, 11, 2, 9, pal.wallQuoin);
  vol.box(8, 2, 8, 10, 2, 8, pal.waterGlow, MAT_EMISSIVE);
  vol.box(11, 2, 8, 12, 3, 8, pal.crateWood);
}

function sculptSlopedCellarHatch(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 18, pal);
  // Stone masonry wall backdrop & angled cut-stone cellar bulkhead curb
  vol.box(2, 1, 2, 19, 12, 4, (vx, vy) => (((vx + vy) & 1) === 0 ? pal.wallPrimary : pal.wallSecondary));
  vol.box(2, 12, 2, 19, 12, 5, pal.plinthTrim);
  vol.box(5, 1, 5, 16, 4, 14, pal.plinthA);
  // Descending cellar steps & warm subterranean lantern glow inside opening
  vol.box(7, 2, 6, 14, 4, 12, 0);
  vol.box(7, 1, 6, 14, 1, 8, pal.hearthGlow, MAT_EMISSIVE);
  vol.box(7, 2, 9, 14, 2, 12, pal.plinthB);
  // Iron-hinged oak double hatch leaves: West leaf closed slanted, East leaf propped half-open
  vol.box(6, 5, 5, 10, 5, 13, pal.timberDark);
  vol.box(6, 5, 8, 10, 5, 8, pal.metalIron);
  for (let s = 0; s <= 4; s += 1) {
    vol.box(12 + (s >> 1), 5 + s, 5, 13 + (s >> 1), 5 + s, 13, pal.timberLight);
  }
  // Rolled oak ale cask & terracotta jug beside bulkhead
  vol.box(2, 1, 8, 4, 3, 10, pal.crateWood);
  vol.set(3, 2, 10, pal.metalBronze);
  vol.set(17, 1, 10, pal.terracotta);
  vol.set(17, 2, 10, pal.foliageA);
}

function sculptSteppedStoneWell(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 20, pal);
  // Three concentric worn bluestone steps (vy = 1..3)
  vol.box(3, 1, 3, 18, 1, 18, pal.plinthA);
  vol.box(5, 2, 5, 16, 2, 16, pal.cobbleA);
  vol.box(6, 3, 6, 15, 3, 15, pal.plinthTrim);

  // Rope-worn octagonal stone well curb & shimmering spring water
  for (let vy = 4; vy <= 7; vy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 4) continue;
        const inner = Math.abs(dx) <= 1 && Math.abs(dz) <= 1;
        if (inner) {
          if (vy === 4) vol.set(10 + dx, vy, 10 + dz, pal.waterGlow, MAT_EMISSIVE);
        } else {
          vol.set(10 + dx, vy, 10 + dz, vy === 7 ? pal.wallPrimary : pal.wallQuoin);
        }
      }
    }
  }

  // Wrought-iron pulley arch, brass wheel & cypress water bucket + mossy runoff gutter
  vol.box(7, 8, 10, 7, 15, 10, pal.metalIron);
  vol.box(13, 8, 10, 13, 15, 10, pal.metalIron);
  vol.box(7, 15, 10, 13, 16, 10, pal.metalIron);
  vol.set(10, 14, 10, pal.metalBronze);
  vol.box(10, 9, 10, 10, 13, 10, pal.wickerStraw);
  vol.box(9, 7, 10, 11, 8, 11, pal.crateWood);
  vol.box(10, 1, 15, 11, 3, 19, pal.gutterWet);
  vol.set(16, 2, 15, pal.terracotta);
}

function sculptFirewoodStackCorner(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 16, pal);
  // Damp-proof stone sleepers + cross-stacked split birch/pine firewood under slate lean-to hood
  vol.box(3, 1, 4, 14, 2, 11, pal.plinthTrim);
  vol.box(3, 3, 5, 14, 8, 10, (vx, vy) =>
    ((vx + vy) % 3 === 0) ? pal.clothCream : (((vx + vy) & 1) === 0 ? pal.timberLight : pal.crateWood)
  );
  // Timber lean-to posts & weathered blue-slate rain hood
  for (const px of [2, 15]) {
    vol.box(px, 1, 4, px, 11, 4, pal.timberDark);
    vol.box(px, 1, 11, px, 9, 11, pal.timberDark);
  }
  vol.box(2, 11, 3, 15, 11, 7, pal.roofMain);
  vol.box(2, 10, 7, 15, 10, 12, pal.roofWeather);

  // Old chopping tree stump, embedded iron splitting axe & kindling basket
  vol.box(16, 1, 8, 18, 4, 10, pal.timberDark);
  vol.set(17, 4, 9, pal.wickerStraw);
  vol.box(17, 5, 9, 17, 6, 10, pal.metalIron);
  vol.set(17, 7, 10, pal.crateWood);
  vol.set(17, 1, 13, pal.windowGlow, MAT_EMISSIVE);
}

function sculptEaveDovecoteStand(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 16, 16, pal);
  // Carved bluestone plinth, tall timber post with climbing ivy & grain tray
  vol.box(5, 1, 5, 12, 3, 12, pal.plinthA);
  vol.box(7, 4, 7, 10, 14, 10, pal.timberDark);
  for (let vy = 4; vy <= 12; vy += 1) {
    vol.set(6, vy, 8, (vy & 1) === 0 ? pal.vineHex : pal.foliageA);
  }

  // Multi-compartment wooden dovecote loft (vy = 14..21) with perching ledges, millet grain & copper cap
  vol.box(4, 14, 4, 13, 15, 13, pal.crateWood);
  vol.box(5, 15, 5, 12, 20, 12, pal.wallPrimary);
  // Dark pigeon entry cubbies & white perching doves
  for (const cx of [7, 10]) {
    vol.set(cx, 17, 12, pal.gutterWet);
    vol.set(cx, 17, 5, pal.gutterWet);
    vol.set(cx, 15, 13, pal.wickerStraw);
  }
  vol.set(6, 15, 13, pal.clothCream);
  vol.box(4, 21, 4, 13, 21, 13, pal.roofCopper);
  vol.box(6, 22, 6, 11, 23, 11, pal.roofCopper);
  vol.box(8, 24, 8, 9, 25, 9, pal.metalBronze);
  vol.set(8, 13, 11, pal.windowGlow, MAT_EMISSIVE);
}

function sculptWallbasePlanterSteps(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 14, pal);
  // Sunny stone garden wall apron + 3-tier old blue-brick stepped flower shelves
  vol.box(2, 1, 2, 19, 11, 3, (vx, vy) => (((vx + vy) & 1) === 0 ? pal.wallPrimary : pal.wallSecondary));
  vol.box(2, 11, 2, 19, 11, 4, pal.plinthTrim);

  vol.box(3, 1, 4, 15, 6, 6, pal.roofMain);
  vol.box(3, 1, 7, 15, 4, 9, pal.plinthA);
  vol.box(3, 1, 10, 15, 2, 11, pal.roofAlt);

  // Terracotta & celadon pots bursting with mint, rosemary, red geraniums & golden marigolds
  for (const [px, py, pz, potCol, flCol] of [
    [4, 7, 5, pal.terracotta, pal.bloomRed],
    [8, 7, 5, pal.celadon, pal.veggieGreen],
    [12, 7, 5, pal.terracotta, pal.bloomGold],
    [5, 5, 8, pal.terracotta, pal.foliageA],
    [10, 5, 8, pal.celadon, pal.bloomRed],
    [6, 3, 10, pal.terracotta, pal.bloomGold],
    [12, 3, 10, pal.terracotta, pal.veggieGreen],
  ]) {
    vol.box(px, py, pz, px + 1, py + 1, pz, potCol);
    vol.box(px, py + 2, pz, px + 1, py + 2, pz, flCol);
  }

  // Long-spouted copper watering can & warm garden wall sconce on East end
  vol.box(17, 1, 8, 18, 3, 9, pal.metalBronze);
  vol.set(16, 3, 8, pal.metalBronze);
  vol.set(17, 9, 4, pal.windowGlow, MAT_EMISSIVE);
}

function sculptBarrelRainGutter(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 16, 16, pal);
  // Corner masonry wall pilaster + iron-clamped vertical copper downspout
  vol.box(2, 1, 2, 13, 19, 4, (vx, vy) => (((vx + vy) & 1) === 0 ? pal.wallPrimary : pal.wallSecondary));
  vol.box(2, 19, 2, 14, 20, 6, pal.roofMain);
  vol.box(4, 8, 5, 5, 19, 5, pal.roofCopper);
  vol.box(3, 12, 4, 6, 12, 5, pal.metalIron);
  vol.box(3, 16, 4, 6, 16, 5, pal.metalIron);

  // Large iron-hooped oak rain barrel on stone blocks + wooden spigot + flagstone overflow trough
  vol.box(3, 1, 6, 8, 2, 11, pal.plinthTrim);
  vol.box(3, 3, 6, 8, 9, 11, pal.crateWood);
  vol.box(3, 5, 6, 8, 5, 11, pal.metalIron);
  vol.box(3, 8, 6, 8, 8, 11, pal.metalIron);
  vol.box(4, 9, 7, 7, 9, 10, pal.waterGlow, MAT_EMISSIVE);
  vol.set(6, 4, 12, pal.metalBronze);
  vol.box(9, 1, 8, 14, 2, 12, pal.wallQuoin);
  vol.box(10, 2, 9, 13, 2, 11, pal.gutterWet);
  vol.set(12, 1, 13, pal.foliageA);
}

function sculptBackalleyCratePile(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 20, 16, pal);
  // Slatted pine pallet + stacked stenciled shipping crates + canvas tarp + wagon wheel frame + cat cushion
  vol.box(3, 1, 4, 17, 1, 12, pal.timberLight);
  vol.box(4, 2, 5, 9, 6, 10, pal.crateWood);
  vol.box(10, 2, 5, 15, 5, 10, pal.timberDark);
  vol.box(6, 7, 6, 11, 10, 9, pal.wickerStraw);
  // Folded indigo waterproof tarp weighted by stones + spare stepped wooden wheel frame
  vol.box(10, 6, 6, 15, 6, 10, pal.clothIndigo);
  vol.set(14, 7, 9, pal.wallQuoin);
  vol.box(16, 2, 5, 16, 7, 10, (vx, vy, vz) =>
    (vy === 2 || vy === 7 || vz === 5 || vz === 10) ? pal.timberDark : 0
  );
  vol.set(16, 4, 7, pal.metalIron);
  // Warm tucked stray-cat straw nest & alley wall lantern stub
  vol.box(4, 2, 11, 6, 2, 12, pal.clothRed);
  vol.set(5, 3, 11, pal.clothOchre);
  vol.box(3, 1, 3, 3, 9, 3, pal.metalIron);
  vol.set(3, 9, 4, pal.windowGlow, MAT_EMISSIVE);
}

function sculptStoneArchSkybridge(vol, pal) {
  const bVy = vol.foundationVoxels;
  stampStreetSkirt(vol, 4, 5, 31, 26, pal);

  // Twin flanking 2-story alley wall piers (West x=5..11, East x=24..30)
  for (const [px0, px1] of [[5, 11], [24, 30]]) {
    stampStreetHallShell(vol, px0, bVy, 7, px1, bVy + 18, 24, pal, {
      wallThick: 2,
      floorSlabVys: [bVy + 10],
    });
  }

  // Vaulted stone arch & 2-story half-timbered skybridge spanning x=10..25 over >= 2.25m cobblestone alley
  stampStreetHallShell(vol, 9, bVy + 10, 9, 26, bVy + 19, 22, pal, { wallThick: 2 });
  stampStreetRoof(vol, 6, 8, 29, 23, bVy + 20, pal, { overhang: 2 });

  // Clear alley passage (x=12..23 = 3.0m wide) + stepped stone arch corbels + suspended storm lantern at keystone
  vol.box(12, bVy, 5, 23, bVy + 9, 27, 0);
  vol.box(12, bVy + 8, 9, 13, bVy + 9, 22, pal.wallQuoin);
  vol.box(22, bVy + 8, 9, 23, bVy + 9, 22, pal.wallQuoin);
  vol.set(17, bVy + 9, 15, pal.metalIron, MAT_METAL);
  vol.set(17, bVy + 8, 15, pal.windowGlow, MAT_EMISSIVE);

  stampStreetWindowsZ(vol, 22, [14, 21], bVy + 13, bVy + 16, 1, pal);
  stampStreetWindowsZ(vol, 9, [14, 21], bVy + 13, bVy + 16, -1, pal);
  stampStreetWindowsX(vol, 5, [12, 19], bVy + 4, bVy + 15, -1, pal);
  stampStreetWindowsX(vol, 30, [12, 19], bVy + 4, bVy + 15, 1, pal);
  stampStreetIvyAndProps(vol, 4, 5, 31, 26, 17, 6, pal);
}

function sculptNightlampHitchingPost(vol, pal) {
  stampCobbleMicroPad(vol, 1, 1, 18, 14, pal);
  // Carved bluestone beast-head hitching bollard + horizontal iron tie bar + wooden fodder bucket
  vol.box(4, 1, 6, 6, 8, 8, pal.plinthTrim);
  vol.box(4, 9, 6, 6, 10, 9, pal.wallPrimary);
  vol.set(5, 10, 9, pal.metalBronze);
  vol.box(6, 5, 7, 11, 5, 7, pal.metalIron);
  vol.box(7, 1, 9, 9, 3, 11, pal.crateWood);
  vol.set(8, 3, 10, pal.wickerStraw);

  // Tall forged-iron gooseneck streetlamp post & warm glowing glass lantern cage
  vol.box(12, 1, 6, 14, 2, 8, pal.plinthA);
  vol.box(13, 3, 7, 13, 19, 7, pal.metalIron);
  vol.box(13, 19, 7, 13, 20, 10, pal.metalIron);
  vol.box(12, 16, 9, 14, 18, 11, pal.windowGlow, MAT_EMISSIVE);
  vol.set(13, 19, 10, pal.metalBronze);
  vol.set(3, 1, 10, pal.foliageA);
  vol.set(3, 2, 10, pal.bloomRed);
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
    voxelSize: 0.125,
    sx: 22, sy: 14, sz: 16,
    declaredPrimitives: 62, declaredVertices: 3100,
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
    voxelSize: 0.125,
    sx: 22, sy: 14, sz: 20,
    declaredPrimitives: 66, declaredVertices: 3400,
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
    voxelSize: 0.125,
    sx: 22, sy: 18, sz: 22,
    declaredPrimitives: 54, declaredVertices: 2700,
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
    voxelSize: 0.125,
    sx: 22, sy: 13, sz: 18,
    declaredPrimitives: 62, declaredVertices: 3100,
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
    functionalSlotType: 'pet_bed',
    baseClass: 'PlaceableInteriorFurnishingBase',
    voxelSize: 0.125,
    sx: 18, sy: 27, sz: 18,
    declaredPrimitives: 58, declaredVertices: 2900,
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
    voxelSize: 0.125,
    sx: 22, sy: 13, sz: 16,
    declaredPrimitives: 64, declaredVertices: 3200,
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
    voxelSize: 0.125,
    sx: 18, sy: 22, sz: 18,
    declaredPrimitives: 52, declaredVertices: 2600,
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
    voxelSize: 0.125,
    sx: 22, sy: 12, sz: 18,
    declaredPrimitives: 60, declaredVertices: 3000,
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
    sx: 36, sy: 38, sz: 32,
    declaredPrimitives: 220, declaredVertices: 17500,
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
    voxelSize: 0.125,
    sx: 20, sy: 22, sz: 16,
    declaredPrimitives: 58, declaredVertices: 2900,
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

export const ALLEYWAY_CORNER_ENTRIES = Object.freeze(
  ALLEYWAY_CORNER_SPECS.map((spec) => createStreetSceneDescriptor(spec))
);
