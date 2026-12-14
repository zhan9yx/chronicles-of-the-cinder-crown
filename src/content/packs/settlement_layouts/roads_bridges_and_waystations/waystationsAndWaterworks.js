/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/waystationsAndWaterworks.js
 * Group 3: 11 Roadside Tea Sheds, Caravan Campfires, Post Pavilions, Aqueducts & Waterwheels
 * for `pack_c10_roads_bridges_and_waystations`.
 */

import {
  MAT_GLOW_WATER,
  MAT_METAL_HARDWARE,
  createRoadWaystationEntry,
  stampRoadFoundationSkirt,
  stampVignetteRoadPad,
  stampWaystationStructure,
} from './roadWaystationVoxelEngine.js';

function stampWaystationYardDetails(vol, x0, z0, x1, z1, pal) {
  const bVy = vol.foundationVoxels;
  // Grounded stepped crates, banner poles, lantern posts & water barrel adding 12+ Y elevation planes
  vol.box(x0 + 1, bVy + 1, z0 + 1, x0 + 2, bVy + 2, z0 + 2, pal.thatchGold);
  vol.box(x0 + 1, bVy + 1, z1 - 1, x0 + 1, bVy + 4, z1 - 1, pal.thatchBrown);
  vol.set(x1 - 1, bVy + 1, z0 + 1, pal.tileSlate);
  vol.box(x1 - 1, bVy + 2, z0 + 1, x1 - 1, bVy + 5, z0 + 1, pal.tileGrey);
  vol.box(x1 - 1, bVy + 1, z1 - 1, x1 - 1, bVy + 6, z1 - 1, pal.tileRidge);
  vol.box(x0 + 2, bVy + 1, z0 + 2, x0 + 2, bVy + 3, z0 + 2, pal.redBrickB);
  vol.box(x1 - 2, bVy + 1, z1 - 2, x1 - 2, bVy + 7, z1 - 2, pal.copperPatina);
  vol.box(x0 + 2, bVy + 1, z1 - 2, x0 + 2, bVy + 9, z1 - 2, pal.timberDark);
  vol.set(x0 + 2, bVy + 10, z1 - 2, pal.clothIndigo);
  vol.box(x1 - 2, bVy + 1, z0 + 2, x1 - 2, bVy + 11, z0 + 2, pal.timberOak);
  vol.set(x1 - 2, bVy + 12, z0 + 2, pal.clothCrimson);
  vol.set(x0 + 1, bVy + 3, z0 + 1, pal.ironForged, MAT_METAL_HARDWARE);
  vol.set(x1 - 1, bVy + 7, z1 - 1, pal.brassTrim, MAT_METAL_HARDWARE);
  vol.box(x0 + 2, bVy + 1, z0 + 3, x0 + 2, bVy + 2, z0 + 3, pal.emberGlow, MAT_GLOW_WATER);
  vol.set(x1 - 2, bVy + 1, z0 + 3, pal.waterCyan, MAT_GLOW_WATER);
}

function stampSmallRoadsideCraft(vol, x0, z0, x1, z1, pal) {
  vol.set(x0 + 1, 1, z0 + 2, pal.vineDark);
  vol.set(x1 - 1, 1, z1 - 2, pal.timberDark);
  vol.set(x0 + 2, 1, z1 - 1, pal.timberOak);
  vol.set(x1 - 2, 1, z0 + 1, pal.mortarCream);
  vol.set(x0 + 2, 1, z0 + 1, pal.redBrickA);
  vol.set(x1 - 2, 1, z1 - 1, pal.brassTrim);
}

const GROUP3_WAYSTATION_SPECS = [
  // 22. 茅顶歇茶棚
  {
    id: 'c10_rdw_thatched_roadside_teashed',
    ownerNum: 122,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'roadside_tea_shed',
    name: '茅顶歇茶棚',
    nameEn: 'Thatched Roadside Tea Shed',
    lore: '官道大树旁四柱敞轩茅草茶棚，红泥风炉滚着大铜茶釜，粗木方桌摆满青瓷茶碗，檐角高挑蓝布茶字幌旗。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 1,
    familyId: 'roadside_waystation',
    variantId: 'fourpost_thatched_teashed_v1',
    doorClearWidthM: 2.25,
    hasChimney: true,
    sx: 26, sy: 27, sz: 26,
    declaredPrimitives: 200,
    declaredVertices: 17000,
    tags: ['road_network', 'waystation', 'tea_shed', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 3, 22, 22, pal);
      stampWaystationStructure(vol, {
        x0: 5, z0: 5, x1: 20, z1: 20,
        wallH: 9,
        doorSpan: 8,
        thatch: true,
        openSides: true,
      }, pal);
      // Clay tea hearth, boiling brass kettle & rustic tea table/benches inside open shed
      vol.box(7, bVy + 1, 7, 9, bVy + 3, 9, pal.redBrickA);
      vol.set(8, bVy + 2, 10, pal.emberGlow, MAT_GLOW_WATER);
      vol.box(8, bVy + 4, 8, 9, bVy + 5, 9, pal.brassTrim, MAT_METAL_HARDWARE);
      vol.box(13, bVy + 1, 12, 17, bVy + 3, 15, (_vx, vy) => (vy === bVy + 3 ? pal.timberLight : pal.timberDark));
      stampWaystationYardDetails(vol, 3, 3, 22, 22, pal);
    },
  },

  // 23. 商队围车营
  {
    id: 'c10_rdw_caravan_campfire_laager',
    ownerNum: 123,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'caravan_campfire_camp',
    name: '商队围车营',
    nameEn: 'Caravan Wagon Campfire Laager',
    lore: '荒野夜宿商队将两辆篷布木货车首尾半围防风，中央干石火塘架起三脚铁吊锅炖汤，车辕旁堆满捆扎货箱。',
    category: 'building',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 2,
    familyId: 'caravan_bivouac_camp',
    variantId: 'twin_wagon_hearth_laager_v1',
    doorClearWidthM: 2.5,
    sx: 28, sy: 25, sz: 28,
    declaredPrimitives: 205,
    declaredVertices: 17500,
    tags: ['road_network', 'caravan_camp', 'campfire', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 3, 24, 24, pal);
      // Two covered merchant wagons forming protective L/U laager + canvas lean-to tent
      vol.box(5, bVy + 1, 6, 9, bVy + 8, 19, (vx, vy) => {
        if (vy <= bVy + 2) return pal.timberDark;
        if (vy >= bVy + 6) return pal.plasterWarm;
        return vx === 5 ? pal.timberOak : pal.timberLight;
      });
      vol.box(18, bVy + 1, 7, 22, bVy + 7, 18, (_vx, vy) => (vy >= bVy + 5 ? pal.clothIndigo : pal.timberOak));
      // Central stone firepit, blazing embers & iron tripod cauldron
      vol.box(12, bVy + 1, 12, 15, bVy + 2, 15, pal.graniteQuoin);
      vol.box(13, bVy + 2, 13, 14, bVy + 3, 14, pal.emberGlow, MAT_GLOW_WATER);
      vol.box(13, bVy + 4, 13, 14, bVy + 5, 14, pal.ironForged, MAT_METAL_HARDWARE);
      vol.box(11, bVy + 1, 6, 16, bVy + 5, 9, (_vx, vy) => (vy >= bVy + 4 ? pal.thatchGold : pal.timberBirch));
      stampWaystationYardDetails(vol, 3, 3, 24, 24, pal);
    },
  },

  // 24. 拴马饮水槽
  {
    id: 'c10_rdw_roadside_horse_trough',
    ownerNum: 124,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'horse_watering_trough',
    name: '拴马饮水槽',
    nameEn: 'Stone Horse-Watering Trough & Hitch',
    lore: '整块青灰条石凿空的蓄水长槽盛满清冽山泉，槽后立双柱横杆拴马木架与铜扣缰环，旁置装满干苜蓿的竹草筐。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    familyId: 'roadside_livestock_station',
    variantId: 'carved_bluestone_trough_hitch_v1',
    voxelSize: 0.125,
    sx: 22, sy: 14, sz: 18,
    declaredPrimitives: 54,
    declaredVertices: 2600,
    tags: ['road_network', 'horse_trough', 'waystation', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 19, 15, pal);
      // Hollowed stone water trough filled with clear water + timber hitching rail & fodder basket
      vol.box(4, 1, 8, 15, 4, 12, (vx, vy, vz) => {
        if (vy === 4 && vx >= 5 && vx <= 14 && vz >= 9 && vz <= 11) return 0;
        return pal.graniteQuoin;
      });
      vol.box(5, 3, 9, 14, 3, 11, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(5, 1, 5, 6, 10, 6, pal.timberDark);
      vol.box(14, 1, 5, 15, 10, 6, pal.timberDark);
      vol.box(4, 9, 5, 16, 9, 6, pal.timberOak);
      vol.box(16, 1, 8, 18, 4, 11, (_vx, vy) => (vy === 4 ? pal.thatchGold : pal.thatchBrown));
      vol.set(5, 11, 5, pal.lanternGlow, MAT_GLOW_WATER);
      stampSmallRoadsideCraft(vol, 2, 2, 19, 15, pal);
    },
  },

  // 25. 高架引水渠
  {
    id: 'c10_rdw_masonry_elevated_aqueduct',
    ownerNum: 125,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'elevated_stone_aqueduct',
    name: '高架引水渠',
    nameEn: 'Arched Masonry Elevated Aqueduct',
    lore: '横跨官道上空的双孔条石券拱高架渡槽，渠顶青砖抹灰明槽引流碧绿山泉灌溉农田，宽阔下拱可供车骑畅行。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'countryside_waterworks',
    variantId: 'arched_masonry_flume_aqueduct_v1',
    doorClearWidthM: 2.5,
    sx: 28, sy: 30, sz: 24,
    declaredPrimitives: 205,
    declaredVertices: 18000,
    tags: ['road_network', 'aqueduct', 'waterworks', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 3, 24, 20, pal);
      // Tall East-West arched aqueduct piers flanking central North-South road (x = 9..18 open!)
      for (const px of [4, 20]) {
        vol.box(px, bVy + 1, 8, px + 3, bVy + 14, 15, (vx, vy, vz) => {
          if (vy % 4 === 0) return pal.graniteLight;
          return (vx + vz) % 2 === 0 ? pal.plinthLight : pal.graniteQuoin;
        });
      }
      // Elevated flume channel & glowing blue water stream spanning x = 3..24 at vy = bVy + 13..17
      vol.box(3, bVy + 13, 8, 24, bVy + 17, 15, (vx, vy, vz) => {
        if (vy >= bVy + 16 && vz >= 10 && vz <= 13) return 0;
        if (vy === bVy + 13) return pal.redBrickA;
        return (vx + vy) % 2 === 0 ? pal.bluestoneA : pal.mortarCream;
      });
      vol.box(3, bVy + 15, 10, 24, bVy + 16, 13, pal.waterCyan, MAT_GLOW_WATER);
      stampWaystationYardDetails(vol, 3, 3, 24, 20, pal);
    },
  },

  // 26. 溪流大水车
  {
    id: 'c10_rdw_stream_timber_waterwheel',
    ownerNum: 126,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'stream_timber_waterwheel',
    name: '溪流大水车',
    nameEn: 'Stream-Driven Timber Waterwheel Mill',
    lore: '依溪砌筑条石引水急槽推动八辐大木轮昼夜旋转，轮缘斜绑提水木斗倾注高架竹槽，旁连石基小轴房与检修栈台。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'countryside_waterworks',
    variantId: 'overshot_timber_waterwheel_house_v1',
    doorClearWidthM: 2.0,
    sx: 28, sy: 30, sz: 28,
    declaredPrimitives: 220,
    declaredVertices: 19500,
    tags: ['road_network', 'waterwheel', 'waterworks', 'river_crossing'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 3, 24, 24, pal);
      // Stone gear-house on West side (x = 5..16)
      stampWaystationStructure(vol, {
        x0: 5, z0: 6, x1: 16, z1: 21,
        wallH: 9,
        doorSpan: 8,
      }, pal);
      // Stepped octagonal micro-voxel timber waterwheel & paddles on East side (x = 18..20) + millrace water
      vol.box(17, bVy - 1, 4, 23, bVy, 23, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(16, bVy + 6, 13, 22, bVy + 7, 14, pal.ironForged, MAT_METAL_HARDWARE);
      // Vertical + horizontal + diagonal stepped wooden wheel rim & bucket paddles (grounded at bVy)
      vol.box(18, bVy, 9, 20, bVy + 13, 18, (_vx, vy, vz) => {
        const dy = Math.abs(vy - (bVy + 6.5));
        const dz = Math.abs(vz - 13.5);
        const dist = dy + dz;
        if (dist >= 5.5 && dist <= 8) return (vy + vz) % 2 === 0 ? pal.timberOak : pal.timberLight;
        if (dy <= 1.5 || dz <= 1.5) return pal.timberDark;
        return 0;
      });
      stampWaystationYardDetails(vol, 3, 3, 24, 24, pal);
    },
  },

  // 27. 换马小驿亭
  {
    id: 'c10_rdw_highway_relay_pavilion',
    ownerNum: 127,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'courier_relay_pavilion',
    name: '换马小驿亭',
    nameEn: 'Highway Courier Relay Pavilion',
    lore: '四境驿道急递换马的青瓦飞檐方亭，设加盖邮袋签收木台与备马拴栏，檐下悬一口铜铸急递驿钟传讯十里。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'roadside_waystation',
    variantId: 'tiled_courier_relay_kiosk_v1',
    doorClearWidthM: 2.25,
    sx: 26, sy: 28, sz: 26,
    declaredPrimitives: 205,
    declaredVertices: 17500,
    tags: ['road_network', 'waystation', 'relay_pavilion', 'courier_post'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 3, 22, 22, pal);
      stampWaystationStructure(vol, {
        x0: 6, z0: 6, x1: 19, z1: 19,
        wallH: 10,
        doorSpan: 8,
      }, pal);
      // Courier dispatch desk & hanging bronze relay bell
      vol.box(8, bVy + 1, 10, 11, bVy + 3, 15, pal.timberOak);
      vol.box(19, bVy + 8, 20, 20, bVy + 10, 20, pal.brassTrim, MAT_METAL_HARDWARE);
      stampWaystationYardDetails(vol, 3, 3, 22, 22, pal);
    },
  },

  // 28. 行商货担摊
  {
    id: 'c10_rdw_peddler_awning_pack_stall',
    ownerNum: 128,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'peddler_pack_stall',
    name: '行商货担摊',
    nameEn: 'Peddler Awning & Twin-Basket Stall',
    lore: '走村行商在路口临时支起的蓝白斜布阳篷，韧竹扁担两头搁着藤编满载百货大箩，折叠木架挂满草鞋干粮与水囊。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    familyId: 'roadside_peddler_stall',
    variantId: 'bamboo_pole_awning_baskets_v1',
    voxelSize: 0.125,
    sx: 22, sy: 18, sz: 20,
    declaredPrimitives: 58,
    declaredVertices: 2850,
    tags: ['road_network', 'peddler_stall', 'waystation', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 19, 17, pal);
      // Four bamboo poles + slanted indigo-cream striped sun awning
      for (const px of [4, 17]) {
        for (const pz of [5, 14]) {
          vol.box(px, 1, pz, px, pz === 14 ? 14 : 11, pz, pal.timberLight);
        }
      }
      for (let pz = 5; pz <= 14; pz += 1) {
        const ay = 11 + Math.floor((pz - 5) / 4);
        vol.box(4, ay, pz, 17, ay + 1, pz, (vx) => ((vx >> 1) % 2 === 0 ? pal.clothIndigo : pal.plasterWarm));
      }
      // Twin woven wicker cargo baskets + shoulder pole + folding wares table
      vol.box(5, 1, 7, 8, 5, 10, (_vx, vy) => (vy === 5 ? pal.clothCrimson : pal.thatchGold));
      vol.box(13, 1, 7, 16, 5, 10, (_vx, vy) => (vy === 5 ? pal.copperPatina : pal.thatchBrown));
      vol.box(5, 5, 8, 16, 5, 8, pal.timberBirch);
      vol.box(8, 1, 12, 13, 4, 14, pal.timberOak);
      vol.set(17, 13, 14, pal.lanternGlow, MAT_GLOW_WATER);
      stampSmallRoadsideCraft(vol, 2, 2, 19, 17, pal);
    },
  },

  // 29. 守路木望台
  {
    id: 'c10_rdw_roadwatch_timber_lookout',
    ownerNum: 129,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'roadwatch_lookout_tower',
    name: '守路木望台',
    nameEn: 'Roadwatch Timber Lookout Tower',
    lore: '山林要道制高处以条石基座稳托四柱斜撑高木架，附攀爬木梯与四面围栏瞭望台，台角悬示警铜锣与防风火盆。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'roadside_waystation',
    variantId: 'fourpost_timber_watchtower_v1',
    doorClearWidthM: 2.0,
    sx: 24, sy: 32, sz: 24,
    declaredPrimitives: 205,
    declaredVertices: 17500,
    tags: ['road_network', 'watchtower', 'waystation', 'road_security'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 3, 20, 20, pal);
      // Four heavy corner timber legs with cross-braces leaving 2.0m clear ground pass-through
      for (const px of [6, 17]) {
        for (const pz of [6, 17]) {
          vol.box(px, bVy + 1, pz, px + 1, bVy + 16, pz + 1, pal.timberDark);
        }
      }
      // Elevated watch deck at vy = bVy + 11, safety parapets, ladder & tiled sentry roof
      vol.box(5, bVy + 11, 5, 18, bVy + 11, 18, pal.timberOak);
      vol.box(5, bVy + 12, 5, 18, bVy + 13, 5, pal.timberLight);
      vol.box(5, bVy + 12, 18, 18, bVy + 13, 18, pal.timberLight);
      vol.box(5, bVy + 1, 11, 5, bVy + 11, 13, (_vx, vy) => (vy % 2 === 0 ? pal.timberBirch : pal.timberDark));
      vol.box(4, bVy + 17, 4, 19, bVy + 20, 19, (vx, vy) => (vy === bVy + 20 ? pal.tileRidge : vx % 2 === 0 ? pal.tileSlate : pal.tileGrey));
      stampWaystationYardDetails(vol, 3, 3, 20, 20, pal);
    },
  },

  // 30. 分水石闸门
  {
    id: 'c10_rdw_field_diversion_sluice',
    ownerNum: 130,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'irrigation_sluice_gate',
    name: '分水石闸门',
    nameEn: 'Field-Diversion Stone Sluice Gate',
    lore: '路旁灌溉水渠分叉处的双槽花岗石闸墩，横梁装手摇木绞盘与铁齿棘轮，精准升降厚榆木闸板调节农田水量。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 1,
    familyId: 'countryside_waterworks',
    variantId: 'granite_pier_winch_sluice_v1',
    voxelSize: 0.125,
    sx: 22, sy: 17, sz: 20,
    declaredPrimitives: 58,
    declaredVertices: 2800,
    tags: ['road_network', 'sluice_gate', 'waterworks', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 19, 17, pal);
      // Stone channel walls, glowing canal water, grooved granite piers, oak sluice gate & overhead winch
      vol.box(6, 1, 2, 15, 1, 17, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(4, 1, 7, 6, 12, 11, pal.graniteQuoin);
      vol.box(15, 1, 7, 17, 12, 11, pal.graniteQuoin);
      vol.box(7, 2, 9, 14, 9, 9, (_vx, vy) => (vy % 2 === 0 ? pal.timberOak : pal.timberDark));
      vol.box(4, 13, 8, 17, 14, 10, pal.timberLight);
      vol.box(9, 14, 8, 12, 15, 10, pal.brassTrim);
      vol.set(5, 15, 9, pal.lanternGlow, MAT_GLOW_WATER);
      stampSmallRoadsideCraft(vol, 2, 2, 19, 17, pal);
    },
  },

  // 31. 路边凉茶缸
  {
    id: 'c10_rdw_free_herbal_tea_urn',
    ownerNum: 131,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'charity_herbal_tea_urn',
    name: '路边凉茶缸',
    nameEn: 'Roadside Charity Herbal-Tea Urn',
    lore: '乡绅在暑热官道边搭建的小竹瓦遮阴架，青石座上安放腹大口圆青釉凉茶陶缸，贴红纸施茶帖并配竹水瓢粗瓷碗。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    familyId: 'roadside_charity_fixture',
    variantId: 'celadon_glazed_tea_urn_stand_v1',
    voxelSize: 0.125,
    sx: 18, sy: 17, sz: 18,
    declaredPrimitives: 54,
    declaredVertices: 2550,
    tags: ['road_network', 'tea_urn', 'wayfarer_rest', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 15, 15, pal);
      // Four corner bamboo posts, small tiled shade canopy, celadon tea jar, red charity notice & bowl shelf
      for (const px of [4, 13]) {
        for (const pz of [4, 13]) {
          vol.box(px, 1, pz, px, 12, pz, pal.timberLight);
        }
      }
      vol.box(3, 13, 3, 14, 14, 14, (vx) => (vx % 2 === 0 ? pal.tileSlate : pal.tileGrey));
      vol.box(6, 1, 6, 10, 7, 10, (vx, vy, vz) => {
        if (vz === 10 && vy >= 4 && vy <= 5 && vx >= 7 && vx <= 9) return pal.clothCrimson;
        return vy === 7 ? pal.timberBirch : pal.copperPatina;
      });
      // Bowl rack beside jar
      vol.box(11, 1, 7, 12, 4, 10, pal.timberOak);
      vol.set(11, 5, 8, pal.plasterWarm);
      vol.set(4, 11, 13, pal.lanternGlow, MAT_GLOW_WATER);
      stampSmallRoadsideCraft(vol, 2, 2, 15, 15, pal);
    },
  },

  // 32. 避风石火塘
  {
    id: 'c10_rdw_mountain_windbreak_hearth',
    ownerNum: 132,
    sectionGroup: 'waystations_and_waterworks',
    networkRole: 'windbreak_stone_hearth',
    name: '避风石火塘',
    nameEn: 'Mountain-Pass Windbreak Stone Hearth',
    lore: '寒风垭口背风处干砌半弧毛石挡风矮墙，中央凹筑石围火塘与挂水壶铁横架，墙角整齐码放供后来旅人续火的干柴。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    familyId: 'mountain_pass_shelter',
    variantId: 'dry_stone_windbreak_hearth_v1',
    voxelSize: 0.125,
    sx: 22, sy: 14, sz: 20,
    declaredPrimitives: 56,
    declaredVertices: 2700,
    tags: ['road_network', 'windbreak_hearth', 'mountain_pass', 'wayfarer_rest'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 19, 17, pal);
      // Curved stepped dry-stone windbreak wall (North + West + East wings)
      vol.box(4, 1, 4, 17, 7, 6, (vx, vy) => ((vx + vy) % 3 === 0 ? pal.graniteLight : pal.plinthMid));
      vol.box(4, 1, 6, 6, 6, 13, pal.graniteQuoin);
      vol.box(15, 1, 6, 17, 5, 12, pal.plinthLight);
      // Glowing stone hearth, iron kettle crossbar & stacked dry firewood bundle
      vol.box(9, 1, 9, 12, 2, 12, pal.bluestoneB);
      vol.box(10, 2, 10, 11, 3, 11, pal.emberGlow, MAT_GLOW_WATER);
      vol.box(9, 1, 10, 9, 6, 10, pal.ironForged);
      vol.box(12, 1, 10, 12, 6, 10, pal.ironForged);
      vol.box(9, 6, 10, 12, 6, 10, pal.brassTrim);
      vol.box(6, 1, 7, 8, 3, 10, (_vx, vy) => (vy === 3 ? pal.thatchGold : pal.timberOak));
      stampSmallRoadsideCraft(vol, 2, 2, 19, 17, pal);
    },
  },
];

export const WAYSTATIONS_AND_WATERWORKS_ENTRIES = Object.freeze(
  GROUP3_WAYSTATION_SPECS.map(createRoadWaystationEntry)
);
