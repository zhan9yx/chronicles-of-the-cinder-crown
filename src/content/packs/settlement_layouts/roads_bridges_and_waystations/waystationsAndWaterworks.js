/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/waystationsAndWaterworks.js
 * V2 Sculpted Group 3: 11 Roadside Tea Sheds, Caravan Campfires, Post Pavilions, Aqueducts & Waterwheels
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

/**
 * Adds 100% 6-connected grounded waystation yard props outside the central >= 2.0m carriageway.
 */
function stampWaystationYardDetails(vol, x0, z0, x1, z1, pal) {
  const bVy = vol.foundationVoxels;
  // West yard cargo stack & indigo tea banner post (grounded at bVy)
  vol.box(x0 + 1, bVy + 1, z0 + 2, x0 + 3, bVy + 4, z0 + 4, pal.thatchGold);
  vol.set(x0 + 1, bVy + 5, z0 + 2, pal.ironForged, MAT_METAL_HARDWARE);
  vol.box(x0 + 1, bVy + 1, z1 - 4, x0 + 2, bVy + 16, z1 - 3, pal.timberDark);
  vol.box(x0 + 3, bVy + 13, z1 - 4, x0 + 5, bVy + 16, z1 - 4, pal.clothIndigo);
  vol.set(x0 + 1, bVy + 17, z1 - 3, pal.lanternGlow, MAT_GLOW_WATER);

  // East yard crimson courier pennant, brick stove plinth, copper water butt & brass tie-hook
  vol.box(x1 - 2, bVy + 1, z0 + 2, x1 - 1, bVy + 18, z0 + 3, pal.timberOak);
  vol.box(x1 - 5, bVy + 15, z0 + 2, x1 - 3, bVy + 18, z0 + 2, pal.clothCrimson);
  vol.set(x1 - 1, bVy + 6, z0 + 3, pal.brassTrim, MAT_METAL_HARDWARE);
  vol.box(x1 - 4, bVy + 1, z1 - 5, x1 - 2, bVy + 5, z1 - 3, pal.copperPatina);
  vol.set(x1 - 3, bVy + 5, z1 - 4, pal.waterCyan, MAT_GLOW_WATER);
  vol.box(x0 + 2, bVy + 1, z0 + 6, x0 + 3, bVy + 3, z0 + 7, pal.redBrickB);
  vol.set(x0 + 2, bVy + 4, z0 + 6, pal.emberGlow, MAT_GLOW_WATER);
  vol.set(x1 - 3, bVy + 1, z0 + 5, pal.tileSlate);
  vol.set(x1 - 3, bVy + 2, z0 + 5, pal.tileGrey);
  vol.set(x1 - 3, bVy + 3, z0 + 5, pal.tileRidge);
}

function stampSmallRoadsideCraft(vol, x0, z0, x1, z1, pal) {
  vol.box(x0 + 2, 2, z0 + 2, x0 + 3, 3, z0 + 3, pal.redBrickA);
  vol.set(x0 + 2, 4, z0 + 2, pal.brassTrim);
  vol.box(x1 - 3, 2, z1 - 3, x1 - 2, 3, z1 - 2, pal.mortarCream);
  vol.set(x1 - 3, 4, z1 - 3, pal.copperPatina);
  vol.set(x0 + 3, 2, z1 - 3, pal.vineDark);
  vol.set(x1 - 4, 2, z0 + 3, pal.timberOak);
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
    voxelSize: 0.1125,
    sx: 56, sy: 60, sz: 56,
    declaredPrimitives: 215,
    declaredVertices: 17000,
    tags: ['road_network', 'waystation', 'tea_shed', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 5, 50, 50, pal);
      stampWaystationStructure(vol, {
        x0: 10, z0: 10, x1: 45, z1: 45,
        wallH: 18,
        doorSpan: 20,
        thatch: true,
        openSides: true,
      }, pal);
      vol.box(13, bVy + 1, 14, 17, bVy + 6, 18, pal.redBrickA);
      vol.box(14, bVy + 3, 18, 16, bVy + 4, 19, pal.emberGlow, MAT_GLOW_WATER);
      vol.box(14, bVy + 7, 15, 16, bVy + 10, 17, pal.brassTrim, MAT_METAL_HARDWARE);
      vol.box(13, bVy + 1, 22, 16, bVy + 7, 25, pal.timberOak);
      vol.box(36, bVy + 1, 20, 41, bVy + 6, 27, pal.timberLight);
      vol.box(34, bVy + 1, 21, 35, bVy + 3, 26, pal.timberDark);
      vol.box(42, bVy + 1, 21, 43, bVy + 3, 26, pal.timberDark);
      vol.set(38, bVy + 7, 22, pal.copperPatina);
      vol.set(39, bVy + 7, 25, pal.copperPatina);
      stampWaystationYardDetails(vol, 5, 5, 50, 50, pal);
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
    voxelSize: 0.1125,
    sx: 60, sy: 54, sz: 60,
    declaredPrimitives: 220,
    declaredVertices: 17500,
    tags: ['road_network', 'caravan_camp', 'campfire', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 5, 54, 54, pal);
      for (const [wx0, wx1, canopyCol] of [[9, 18, pal.plasterWarm], [41, 50, pal.clothIndigo]]) {
        for (const wz of [16, 36]) {
          vol.box(wx0 - 1, bVy + 1, wz - 2, wx0, bVy + 6, wz + 2, pal.timberDark);
          vol.box(wx1, bVy + 1, wz - 2, wx1 + 1, bVy + 6, wz + 2, pal.timberDark);
        }
        vol.box(wx0, bVy + 3, 13, wx1, bVy + 8, 41, pal.timberOak);
        vol.box(wx0, bVy + 9, 14, wx1, bVy + 16, 40, canopyCol);
        vol.box(wx0 + 1, bVy + 17, 15, wx1 - 1, bVy + 18, 39, canopyCol);
      }
      vol.box(22, bVy + 1, 9, 37, bVy + 9, 15, pal.timberBirch);
      vol.box(21, bVy + 10, 8, 38, bVy + 12, 16, pal.thatchGold);
      // Central stone campfire curb, blazing embers & connected iron tripod stew cauldron
      vol.box(26, bVy + 1, 27, 33, bVy + 3, 34, pal.graniteQuoin);
      vol.box(28, bVy + 3, 29, 31, bVy + 5, 32, pal.emberGlow, MAT_GLOW_WATER);
      vol.box(27, bVy + 4, 30, 27, bVy + 11, 31, pal.ironForged, MAT_METAL_HARDWARE);
      vol.box(32, bVy + 4, 30, 32, bVy + 11, 31, pal.ironForged, MAT_METAL_HARDWARE);
      vol.box(27, bVy + 11, 30, 32, bVy + 11, 31, pal.ironForged, MAT_METAL_HARDWARE);
      vol.box(28, bVy + 6, 29, 31, bVy + 10, 32, pal.ironForged, MAT_METAL_HARDWARE);
      stampWaystationYardDetails(vol, 5, 5, 54, 54, pal);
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
    voxelSize: 0.0625,
    sx: 40, sy: 24, sz: 32,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'horse_trough', 'waystation', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 29, pal);
      vol.box(7, 2, 14, 27, 8, 22, pal.graniteQuoin);
      vol.box(9, 5, 16, 25, 8, 20, 0);
      vol.box(9, 6, 16, 25, 7, 20, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(8, 2, 8, 10, 19, 10, pal.timberDark);
      vol.box(24, 2, 8, 26, 19, 10, pal.timberDark);
      vol.box(6, 16, 8, 28, 18, 10, pal.timberOak);
      vol.set(13, 16, 11, pal.brassTrim);
      vol.set(21, 16, 11, pal.brassTrim);
      vol.set(9, 20, 9, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(29, 2, 14, 34, 7, 20, pal.thatchBrown);
      vol.box(30, 8, 15, 33, 9, 19, pal.thatchGold);
      stampSmallRoadsideCraft(vol, 2, 2, 37, 29, pal);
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
    voxelSize: 0.1125,
    sx: 60, sy: 62, sz: 52,
    declaredPrimitives: 220,
    declaredVertices: 18000,
    tags: ['road_network', 'aqueduct', 'waterworks', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 5, 54, 46, pal);
      for (const px of [8, 44]) {
        vol.box(px, bVy + 1, 19, px + 7, bVy + 28, 32, pal.plinthLight);
        vol.box(px - 1, bVy + 12, 18, px + 8, bVy + 13, 33, pal.graniteLight);
        vol.box(px - 1, bVy + 24, 18, px + 8, bVy + 25, 33, pal.graniteLight);
      }
      for (let vx = 16; vx <= 43; vx += 1) {
        const rise = Math.max(0, 5 - Math.floor(Math.abs(vx - 29.5) / 2.6));
        vol.box(vx, bVy + 23 + rise, 20, vx, bVy + 28, 31, pal.graniteQuoin);
      }
      vol.box(5, bVy + 29, 18, 54, bVy + 30, 33, pal.redBrickA);
      vol.box(5, bVy + 31, 19, 54, bVy + 36, 32, pal.mortarCream);
      vol.box(5, bVy + 33, 22, 54, bVy + 36, 29, 0);
      vol.box(5, bVy + 33, 22, 54, bVy + 35, 29, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(5, bVy + 35, 25, 54, bVy + 35, 26, pal.waterFoam, MAT_GLOW_WATER);
      stampWaystationYardDetails(vol, 5, 5, 54, 46, pal);
      vol.box(18, bVy + 1, 5, 41, bVy + 22, 46, 0);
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
    voxelSize: 0.1125,
    sx: 60, sy: 62, sz: 60,
    declaredPrimitives: 235,
    declaredVertices: 19500,
    tags: ['road_network', 'waterwheel', 'waterworks', 'river_crossing'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 5, 54, 54, pal);
      stampWaystationStructure(vol, {
        x0: 10, z0: 13, x1: 35, z1: 46,
        wallH: 18,
        doorSpan: 18,
      }, pal);
      vol.box(37, bVy - 2, 7, 51, bVy, 52, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(41, bVy, 24, 46, bVy, 35, pal.waterFoam, MAT_GLOW_WATER);
      const hubY = bVy + 13;
      const hubZ = 30;
      vol.box(34, hubY - 1, hubZ - 1, 48, hubY + 1, hubZ + 1, pal.ironForged, MAT_METAL_HARDWARE);
      // Support bearing pedestal on East bank
      vol.box(47, bVy + 1, hubZ - 2, 49, hubY + 1, hubZ + 2, pal.graniteQuoin);
      // 100% 6-connected chamfered octagonal twin timber rims (radius 12) + cross & 2x2 diagonal spokes
      const r = 12;
      const cut = 8;
      for (const wx of [40, 45]) {
        vol.box(wx, hubY + r - 1, hubZ - cut, wx, hubY + r, hubZ + cut, pal.timberOak);
        vol.box(wx, hubY - r, hubZ - cut, wx, hubY - r + 1, hubZ + cut, pal.timberOak);
        vol.box(wx, hubY - cut, hubZ - r, wx, hubY + cut, hubZ - r + 1, pal.timberOak);
        vol.box(wx, hubY - cut, hubZ + r - 1, wx, hubY + cut, hubZ + r, pal.timberOak);
        // Chamfer bridge blocks connecting top/bottom to left/right rims
        vol.box(wx, hubY + cut, hubZ - r + 1, wx, hubY + r - 1, hubZ - cut, pal.timberOak);
        vol.box(wx, hubY + cut, hubZ + cut, wx, hubY + r - 1, hubZ + r - 1, pal.timberOak);
        vol.box(wx, hubY - r + 1, hubZ - r + 1, wx, hubY - cut, hubZ - cut, pal.timberOak);
        vol.box(wx, hubY - r + 1, hubZ + cut, wx, hubY - cut, hubZ + r - 1, pal.timberOak);
        // Cardinal + 2-voxel-thick diagonal spokes (6-connected!)
        vol.box(wx, hubY - r + 1, hubZ, wx, hubY + r - 1, hubZ, pal.timberDark);
        vol.box(wx, hubY, hubZ - r + 1, wx, hubY, hubZ + r - 1, pal.timberDark);
        for (let d = 1; d <= 8; d += 1) {
          vol.box(wx, hubY + d, hubZ + d, wx, hubY + d + 1, hubZ + d, pal.timberDark);
          vol.box(wx, hubY + d, hubZ - d, wx, hubY + d + 1, hubZ - d, pal.timberDark);
          vol.box(wx, hubY - d - 1, hubZ + d, wx, hubY - d, hubZ + d, pal.timberDark);
          vol.box(wx, hubY - d - 1, hubZ - d, wx, hubY - d, hubZ - d, pal.timberDark);
        }
      }
      // 8 transverse wooden bucket paddles attached directly onto the rim
      for (const [py, pz] of [
        [hubY + r, hubZ],
        [hubY - r, hubZ],
        [hubY, hubZ + r],
        [hubY, hubZ - r],
        [hubY + 9, hubZ + 9],
        [hubY + 9, hubZ - 9],
        [hubY - 9, hubZ + 9],
        [hubY - 9, hubZ - 9],
      ]) {
        vol.box(40, py, pz - 1, 45, py + 1, pz + 1, pal.timberLight);
      }
      vol.box(47, bVy + 1, 10, 48, hubY + r, 11, pal.timberDark);
      vol.box(38, hubY + r - 1, 10, 51, hubY + r, 26, pal.timberBirch);
      stampWaystationYardDetails(vol, 5, 5, 54, 54, pal);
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
    voxelSize: 0.1125,
    sx: 56, sy: 60, sz: 56,
    declaredPrimitives: 215,
    declaredVertices: 17500,
    tags: ['road_network', 'waystation', 'relay_pavilion', 'courier_post'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 5, 50, 50, pal);
      stampWaystationStructure(vol, {
        x0: 11, z0: 11, x1: 44, z1: 44,
        wallH: 19,
        doorSpan: 20,
        openSides: true,
        withBenches: true,
      }, pal);
      vol.box(14, bVy + 1, 18, 17, bVy + 6, 28, pal.timberOak);
      vol.box(15, bVy + 7, 21, 16, bVy + 8, 24, pal.clothCrimson);
      vol.box(42, bVy + 15, 43, 44, bVy + 18, 44, pal.brassTrim, MAT_METAL_HARDWARE);
      stampWaystationYardDetails(vol, 5, 5, 50, 50, pal);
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
    voxelSize: 0.0625,
    sx: 36, sy: 28, sz: 32,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'peddler_stall', 'waystation', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 33, 29, pal);
      // Four bamboo poles supporting 6-connected slanted striped sunshade panels
      for (const px of [6, 28]) {
        vol.box(px, 2, 7, px + 1, 19, 8, pal.timberLight);
        vol.box(px, 2, 22, px + 1, 22, 23, pal.timberLight);
      }
      for (const [z0, z1, ay] of [[6, 16, 19], [16, 24, 20]]) {
        vol.box(6, ay, z0, 17, ay + 1, z1, pal.clothIndigo);
        vol.box(18, ay, z0, 29, ay + 1, z1, pal.plasterWarm);
      }
      // Twin woven rattan cargo baskets linked by shoulder carrying-pole + folding display table
      vol.box(8, 2, 10, 13, 9, 15, pal.thatchGold);
      vol.box(9, 10, 11, 12, 11, 14, pal.clothCrimson);
      vol.box(21, 2, 10, 26, 9, 15, pal.thatchBrown);
      vol.box(22, 10, 11, 25, 11, 14, pal.copperPatina);
      vol.box(8, 10, 12, 26, 10, 12, pal.timberBirch);
      vol.box(13, 2, 18, 22, 7, 21, pal.timberOak);
      vol.box(15, 8, 19, 17, 9, 20, pal.plasterWarm);
      vol.set(28, 20, 24, pal.lanternGlow, MAT_GLOW_WATER);
      stampSmallRoadsideCraft(vol, 2, 2, 33, 29, pal);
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
    voxelSize: 0.1125,
    sx: 52, sy: 66, sz: 52,
    declaredPrimitives: 220,
    declaredVertices: 17500,
    tags: ['road_network', 'watchtower', 'waystation', 'road_security'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 5, 46, 46, pal);
      for (const px of [12, 37]) {
        for (const pz of [12, 37]) {
          vol.box(px - 1, bVy + 1, pz - 1, px + 3, bVy + 4, pz + 3, pal.graniteQuoin);
          vol.box(px, bVy + 5, pz, px + 2, bVy + 36, pz + 2, pal.timberDark);
        }
      }
      // 6-connected stepped side diagonal braces on East & West frames
      for (const px of [12, 38]) {
        for (let s = 0; s < 8; s += 1) {
          vol.box(px, bVy + 5 + s * 2, 14 + s * 3, px + 1, bVy + 7 + s * 2, 17 + s * 3, pal.timberOak);
        }
      }
      vol.box(10, bVy + 22, 10, 41, bVy + 23, 41, pal.timberOak);
      vol.box(10, bVy + 24, 10, 41, bVy + 27, 11, pal.timberLight);
      vol.box(10, bVy + 24, 40, 41, bVy + 27, 41, pal.timberLight);
      vol.box(10, bVy + 24, 10, 11, bVy + 27, 41, pal.timberLight);
      vol.box(40, bVy + 24, 10, 41, bVy + 27, 41, pal.timberLight);
      // West climbing ladder
      vol.box(9, bVy + 1, 23, 10, bVy + 23, 24, pal.timberDark);
      vol.box(9, bVy + 1, 28, 10, bVy + 23, 29, pal.timberDark);
      for (let ry = bVy + 3; ry <= bVy + 21; ry += 3) {
        vol.box(9, ry, 24, 10, ry, 28, pal.timberBirch);
      }
      // Brass alarm gong hung directly from East corner tower post (x = 37..39, z = 37..39)
      vol.box(37, bVy + 29, 36, 39, bVy + 32, 37, pal.brassTrim, MAT_METAL_HARDWARE);
      vol.box(12, bVy + 24, 38, 14, bVy + 26, 39, pal.emberGlow, MAT_GLOW_WATER);
      vol.sculptSolidGableRoof({
        x0: 10,
        x1: 41,
        yBase: bVy + 37,
        z0: 10,
        z1: 41,
        overhang: 2,
        pitchSlope: 0.5,
        ridgeAlongZ: false,
        thatch: false,
        pal,
      });
      stampWaystationYardDetails(vol, 5, 5, 46, 46, pal);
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
    voxelSize: 0.0625,
    sx: 40, sy: 30, sz: 36,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'sluice_gate', 'waterworks', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 33, pal);
      vol.box(11, 2, 3, 28, 2, 32, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(13, 2, 19, 26, 2, 22, pal.waterFoam, MAT_GLOW_WATER);
      vol.box(7, 2, 13, 12, 22, 20, pal.graniteQuoin);
      vol.box(27, 2, 13, 32, 22, 20, pal.graniteQuoin);
      vol.box(7, 22, 13, 12, 22, 20, pal.graniteLight);
      vol.box(27, 22, 13, 32, 22, 20, pal.graniteLight);
      vol.box(12, 3, 16, 27, 17, 17, pal.timberOak);
      vol.box(12, 9, 15, 27, 10, 18, pal.timberDark);
      vol.box(7, 23, 14, 32, 25, 19, pal.timberLight);
      vol.box(16, 25, 15, 23, 27, 18, pal.ironForged);
      vol.box(24, 24, 18, 25, 27, 20, pal.brassTrim);
      vol.set(9, 26, 16, pal.lanternGlow, MAT_GLOW_WATER);
      stampSmallRoadsideCraft(vol, 2, 2, 37, 33, pal);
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
    voxelSize: 0.055,
    sx: 36, sy: 32, sz: 36,
    declaredPrimitives: 60,
    declaredVertices: 3500,
    tags: ['road_network', 'tea_urn', 'wayfarer_rest', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 33, 33, pal);
      // Four corner bamboo posts & 3-tier hipped grey-tile shade canopy
      for (const px of [7, 27]) {
        for (const pz of [7, 27]) {
          vol.box(px, 2, pz, px + 1, 22, pz + 1, pal.timberLight);
        }
      }
      vol.box(6, 23, 6, 29, 24, 29, pal.tileSlate);
      vol.box(9, 25, 9, 26, 26, 26, pal.tileGrey);
      vol.box(13, 27, 13, 22, 28, 22, pal.tileRidge);
      // Carved bluestone plinth + wide-bellied celadon-glazed herbal tea urn + red paper charity notice
      vol.box(10, 2, 12, 20, 4, 22, pal.graniteQuoin);
      vol.box(11, 5, 13, 19, 14, 21, pal.copperPatina);
      vol.box(10, 7, 12, 20, 12, 22, pal.copperPatina);
      vol.box(13, 8, 22, 17, 11, 22, pal.clothCrimson);
      vol.box(11, 15, 13, 19, 15, 21, pal.timberBirch);
      // Bamboo ladle & side wooden stand holding coarse porcelain bowls
      vol.box(22, 2, 13, 26, 9, 21, pal.timberOak);
      vol.box(23, 10, 14, 25, 11, 16, pal.plasterWarm);
      vol.box(23, 10, 18, 25, 11, 20, pal.plasterWarm);
      vol.set(8, 21, 27, pal.lanternGlow, MAT_GLOW_WATER);
      stampSmallRoadsideCraft(vol, 2, 2, 33, 33, pal);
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
    voxelSize: 0.0625,
    sx: 40, sy: 24, sz: 36,
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['road_network', 'windbreak_hearth', 'mountain_pass', 'wayfarer_rest'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 33, pal);
      // Semi-crescent dry-stone windbreak wall with dressed coping slabs
      vol.box(7, 2, 7, 32, 13, 10, pal.plinthMid);
      vol.box(7, 14, 7, 32, 14, 10, pal.graniteLight);
      vol.box(7, 2, 10, 10, 11, 24, pal.graniteQuoin);
      vol.box(7, 12, 10, 10, 12, 24, pal.graniteLight);
      vol.box(29, 2, 10, 32, 10, 22, pal.plinthLight);
      vol.box(29, 11, 10, 32, 11, 22, pal.graniteLight);
      // Sunken bluestone hearth pit, glowing embers, forged-iron kettle crossbar & hanging copper kettle (6-connected!)
      vol.box(16, 2, 16, 23, 4, 23, pal.bluestoneB);
      vol.box(18, 4, 18, 21, 5, 21, pal.emberGlow, MAT_GLOW_WATER);
      vol.box(16, 2, 19, 16, 12, 20, pal.ironForged);
      vol.box(23, 2, 19, 23, 12, 20, pal.ironForged);
      vol.box(16, 12, 19, 23, 12, 20, pal.ironForged);
      vol.box(19, 8, 19, 20, 11, 20, pal.brassTrim);
      // Stacked dry firewood cord + traveler log seat facing hearth
      vol.box(11, 2, 11, 14, 7, 17, pal.timberOak);
      vol.box(11, 8, 11, 14, 8, 17, pal.thatchGold);
      vol.box(14, 2, 26, 25, 5, 28, pal.timberDark);
      vol.box(14, 5, 26, 25, 5, 28, pal.timberBirch);
      stampSmallRoadsideCraft(vol, 2, 2, 37, 33, pal);
    },
  },
];

export const WAYSTATIONS_AND_WATERWORKS_ENTRIES = Object.freeze(
  GROUP3_WAYSTATION_SPECS.map(createRoadWaystationEntry)
);
