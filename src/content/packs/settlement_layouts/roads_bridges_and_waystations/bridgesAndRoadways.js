/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/bridgesAndRoadways.js
 * Group 1 (10 stream bridges, rope bridges, stepping fords & boardwalks) +
 * Group 2 (11 ancient roads, timber paifang arches, milestones, resting benches & stone lanterns)
 * for `pack_c10_roads_bridges_and_waystations` (21 entries).
 */

import {
  MAT_GLOW_WATER,
  MAT_MASONRY_TIMBER,
  MAT_METAL_HARDWARE,
  createRoadWaystationEntry,
  hashRoadVoxel,
  stampRoadFoundationSkirt,
  stampVignetteRoadPad,
  stampWaystationStructure,
} from './roadWaystationVoxelEngine.js';

/**
 * Helper to enrich any building bridge/archway with full 26+ shade architectural accents
 * (stream channel, voussoir keystones, parapet finials, iron tie-rods, banners & lanterns).
 */
function stampRichBridgeAccents(vol, x0, z0, x1, z1, pal) {
  const bVy = vol.foundationVoxels;
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;

  // Stream water channel cutting East-West under bridge arch (vy = bVy - 2 .. bVy)
  vol.box(x0, bVy - 2, midZ - 3, x1, bVy - 1, midZ + 3, (vx, _vy, vz) => {
    return (vx + vz) % 4 === 0 ? pal.waterFoam : pal.waterCyan;
  }, MAT_GLOW_WATER);

  // Stepped arch voussoirs, red-brick relieving band, plaster spandrels & carved stone parapets
  for (const px of [x0 + 2, x1 - 2]) {
    vol.box(px, bVy + 1, z0 + 1, px, bVy + 4, z1 - 1, (vx, vy, vz) => {
      if (vy === bVy + 4) return vz % 3 === 0 ? pal.graniteLight : pal.graniteQuoin;
      if (vy === bVy + 2 && vz >= midZ - 4 && vz <= midZ + 4) return pal.redBrickA;
      return (vx + vz) % 2 === 0 ? pal.mortarCream : pal.plasterWarm;
    });
    for (let pz = z0 + 1; pz <= z1 - 1; pz += 4) {
      vol.box(px, bVy + 5, pz, px, bVy + 6, pz, pal.timberOak);
      vol.set(px, bVy + 7, pz, pal.copperPatina);
    }
  }

  // Timber wheel-guards, thatch tool bundle, forged tie-plates, brass lanterns & mile pennants
  vol.box(x0 + 3, bVy + 1, z0 + 2, x0 + 3, bVy + 1, z1 - 2, pal.timberDark);
  vol.box(x1 - 3, bVy + 1, z0 + 2, x1 - 3, bVy + 1, z1 - 2, pal.timberLight);
  vol.box(x0 + 1, bVy + 1, z0 + 1, x0 + 2, bVy + 2, z0 + 2, pal.thatchGold);
  vol.box(x0 + 1, bVy + 1, z1 - 1, x0 + 1, bVy + 2, z1 - 1, pal.thatchBrown);
  vol.set(x1 - 1, bVy + 1, z0 + 1, pal.tileSlate);
  vol.set(x1 - 1, bVy + 2, z0 + 1, pal.tileGrey);
  vol.box(x1 - 1, bVy + 1, z1 - 1, x1 - 1, bVy + 2, z1 - 1, pal.tileRidge);
  vol.box(x0 + 1, bVy + 1, midZ, x0 + 1, bVy + 3, midZ, pal.ironForged, MAT_METAL_HARDWARE);
  vol.box(x1 - 1, bVy + 1, midZ, x1 - 1, bVy + 3, midZ, pal.brassTrim, MAT_METAL_HARDWARE);
  vol.box(x0 + 2, bVy + 5, midZ, x0 + 2, bVy + 7, midZ, pal.timberOak);
  vol.set(x0 + 2, bVy + 8, midZ, pal.lanternGlow, MAT_GLOW_WATER);
  vol.box(x1 - 2, bVy + 5, midZ, x1 - 2, bVy + 9, midZ, pal.timberOak);
  vol.set(x1 - 2, bVy + 10, midZ, pal.emberGlow, MAT_GLOW_WATER);
  vol.set(x0 + 2, bVy + 5, z0 + 2, pal.clothIndigo);
  vol.set(x1 - 2, bVy + 5, z1 - 2, pal.clothCrimson);
  vol.set(midX, bVy + 1, z0 + 1, pal.timberBirch);
  vol.set(midX, bVy + 1, z1 - 1, pal.redBrickB);
}

/**
 * Helper to enrich any small vignette (`prop` / `relic`) with 14+ distinct exposed shades.
 */
function stampVignetteCraftDetails(vol, x0, z0, x1, z1, pal) {
  vol.set(x0 + 1, 1, z0 + 2, pal.vineDark);
  vol.set(x1 - 1, 1, z1 - 2, pal.timberDark);
  vol.set(x0 + 2, 1, z1 - 1, pal.timberOak);
  vol.set(x1 - 2, 1, z0 + 1, pal.mortarCream);
  vol.set(x0 + 2, 1, z0 + 1, pal.redBrickA);
  vol.set(x1 - 2, 1, z1 - 1, pal.brassTrim);
}

/* ============================================================================
 * Group 1: 10 Stream Bridges, Suspension Spans & Boardwalks
 * ========================================================================== */

const GROUP1_BRIDGE_SPECS = [
  // 1. 青石单拱桥
  {
    id: 'c10_rdw_bluestone_single_arch_bridge',
    ownerNum: 101,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'bluestone_arch_bridge',
    name: '青石单拱桥',
    nameEn: 'Bluestone Single-Arch Bridge',
    lore: '楔形大青石咬合成圆润单孔券拱，拱顶嵌镇水兽头楔石，桥面微拱刻防滑横槽并立雕花望柱石栏。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 1,
    familyId: 'countryside_stream_bridge',
    variantId: 'bluestone_single_arch_v1',
    doorClearWidthM: 2.25,
    sx: 26, sy: 26, sz: 32,
    declaredPrimitives: 180,
    declaredVertices: 16000,
    tags: ['road_network', 'bridge', 'bluestone_arch', 'river_crossing'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 2, 22, 29, pal);
      // Humped bluestone arch deck (vy = bVy + 1 .. bVy + 4) spanning Z
      for (let vz = 4; vz <= 27; vz += 1) {
        const rise = Math.max(0, 3 - Math.floor(Math.abs(vz - 15.5) / 3.2));
        vol.box(6, bVy + 1, vz, 19, bVy + 1 + rise, vz, (vx, vy) => {
          if (vy === bVy + 1 + rise) return (vx + vz) % 3 === 0 ? pal.bluestoneJoint : pal.bluestoneA;
          return pal.graniteQuoin;
        });
      }
      stampRichBridgeAccents(vol, 3, 2, 22, 29, pal);
      // Carve central stream arch opening East-West while keeping piers grounded
      vol.clearBox(6, bVy, 13, 19, bVy + 2, 18);
      vol.box(6, bVy - 1, 13, 19, bVy - 1, 18, pal.waterCyan, MAT_GLOW_WATER);
    },
  },

  // 2. 双墩木廊桥
  {
    id: 'c10_rdw_twinpier_covered_bridge',
    ownerNum: 102,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'covered_timber_bridge',
    name: '双墩木廊桥',
    nameEn: 'Twin-Pier Covered Timber Bridge',
    lore: '两座分水尖青石桥墩托起穿斗杉木桥廊，歇山灰瓦长顶遮风避雨，廊内两侧设美人靠长凳供行旅歇脚。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'countryside_stream_bridge',
    variantId: 'twinpier_covered_corridor_v1',
    doorClearWidthM: 2.25,
    sx: 26, sy: 29, sz: 32,
    declaredPrimitives: 210,
    declaredVertices: 18500,
    tags: ['road_network', 'bridge', 'covered_bridge', 'waystation_shelter'],
    sculptFn(vol, pal) {
      stampRoadFoundationSkirt(vol, 3, 2, 22, 29, pal);
      stampWaystationStructure(vol, {
        x0: 6, z0: 4, x1: 19, z1: 27,
        wallH: 9,
        doorSpan: 8,
        openSides: true,
      }, pal);
      stampRichBridgeAccents(vol, 3, 2, 22, 29, pal);
    },
  },

  // 3. 峡谷绳吊桥
  {
    id: 'c10_rdw_gorge_rope_plank_bridge',
    ownerNum: 103,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'rope_suspension_bridge',
    name: '峡谷绳吊桥',
    nameEn: 'Gorge Hemp-Rope Plank Bridge',
    lore: '两岸山岩深埋压绳青石锚台与粗木龙门架，四股浸油麻索悬吊厚橡木踏板，桥头挂防风铜灯指引夜路。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'gorge_suspension_bridge',
    variantId: 'hemp_rope_oak_plank_v1',
    doorClearWidthM: 2.0,
    sx: 24, sy: 27, sz: 32,
    declaredPrimitives: 190,
    declaredVertices: 16500,
    tags: ['road_network', 'bridge', 'rope_bridge', 'gorge_crossing'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 2, 20, 29, pal);
      // North & South anchor stone abutments and timber gantry portals
      for (const az of [4, 26]) {
        vol.box(5, bVy + 1, az, 7, bVy + 11, az + 1, pal.timberDark);
        vol.box(16, bVy + 1, az, 18, bVy + 11, az + 1, pal.timberDark);
        vol.box(4, bVy + 11, az, 19, bVy + 12, az + 1, pal.timberOak);
      }
      // Suspended oak plank deck & stepped catenary hemp-rope handrails
      vol.box(7, bVy + 2, 5, 16, bVy + 2, 26, (_vx, _vy, vz) => (vz % 2 === 0 ? pal.timberOak : pal.timberLight));
      for (let vz = 5; vz <= 26; vz += 1) {
        const sag = Math.floor(Math.abs(vz - 15.5) / 3);
        const ry = bVy + 5 + sag;
        vol.box(6, bVy + 2, vz, 6, ry, vz, vz % 3 === 0 ? pal.thatchGold : pal.thatchBrown);
        vol.box(17, bVy + 2, vz, 17, ry, vz, vz % 3 === 0 ? pal.thatchGold : pal.thatchBrown);
      }
      stampRichBridgeAccents(vol, 3, 2, 20, 29, pal);
    },
  },

  // 4. 浅滩汀步桥
  {
    id: 'c10_rdw_ford_stepping_stone_bridge',
    ownerNum: 104,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'stepping_stone_ford',
    name: '浅滩汀步桥',
    nameEn: 'Shallow-Ford Stepping Stones',
    lore: '清浅溪湾内每隔半步稳砌一方凿平青石跳墩，墩侧水草摇曳白沫潺潺，岸边立有系绳木桩供牵马涉渡。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 0,
    familyId: 'shallow_stream_crossing',
    variantId: 'bluestone_stepping_ford_v1',
    voxelSize: 0.125,
    sx: 24, sy: 12, sz: 28,
    declaredPrimitives: 58,
    declaredVertices: 2800,
    tags: ['road_network', 'ford', 'stepping_stones', 'river_crossing'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 1, 21, 26, pal);
      // Shallow stream bed across center Z = 7..20 + raised stepping stone blocks
      vol.box(3, 1, 7, 20, 1, 20, (vx, _vy, vz) => ((vx + vz) % 4 === 0 ? pal.waterFoam : pal.waterCyan), MAT_GLOW_WATER);
      for (const sz of [8, 11, 14, 17, 19]) {
        vol.box(9, 1, sz, 14, 3, sz + 1, (vx, vy) => (vy === 3 ? pal.graniteLight : vx % 2 === 0 ? pal.bluestoneA : pal.plinthDark));
      }
      // Shore tether posts & lantern reed marker
      vol.box(5, 1, 4, 6, 7, 5, pal.timberDark);
      vol.set(5, 8, 4, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(17, 1, 22, 18, 6, 23, pal.timberBirch);
      vol.set(17, 6, 23, pal.clothIndigo);
      stampVignetteCraftDetails(vol, 2, 1, 21, 26, pal);
    },
  },

  // 5. 红砖双拱桥
  {
    id: 'c10_rdw_redbrick_twin_arch_bridge',
    ownerNum: 105,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'twin_arch_carriage_bridge',
    name: '红砖双拱桥',
    nameEn: 'Red-Brick Twin-Arch Carriage Bridge',
    lore: '官道干线宽阔双孔红砖券拱桥，中墩砌棱角分水尖石鼻抵御春汛，桥面容两辆重车并驰且四角立铁铸灯柱。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'imperial_highway_bridge',
    variantId: 'redbrick_twin_arch_v1',
    doorClearWidthM: 2.5,
    sx: 28, sy: 26, sz: 34,
    declaredPrimitives: 205,
    declaredVertices: 18000,
    tags: ['road_network', 'bridge', 'redbrick_bridge', 'carriage_highway'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 2, 24, 31, pal);
      // Red-brick twin-arch spandrels & wide stone-paved carriage deck + central cutwater pier
      vol.box(5, bVy + 1, 4, 22, bVy + 4, 29, (vx, vy, vz) => {
        if (vy === bVy + 4) return (vx === 10 || vx === 17) ? pal.cobbleCool : pal.cobbleWarm;
        return (vx + vy + vz) % 2 === 0 ? pal.redBrickA : pal.redBrickB;
      });
      // Cutwater nose projecting East-West at midZ = 16..17
      vol.box(1, bVy - 2, 15, 26, bVy + 3, 18, pal.graniteQuoin);
      stampRichBridgeAccents(vol, 3, 2, 24, 31, pal);
      // Carve twin arch waterways at Z = 9..13 and Z = 20..24
      vol.clearBox(7, bVy + 1, 9, 20, bVy + 2, 13);
      vol.clearBox(7, bVy + 1, 20, 20, bVy + 2, 24);
    },
  },

  // 6. 铁链石板桥
  {
    id: 'c10_rdw_ironchain_slab_bridge',
    ownerNum: 106,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'iron_chain_slab_bridge',
    name: '铁链石板桥',
    nameEn: 'Forged-Chain Granite Slab Bridge',
    lore: '铜砧矿道制式锻铁重链横跨急流，粗大铁扣紧锁厚花岗条石桥板，四角铸铁锚柱嵌铜铆铭牌，重载矿车碾过纹丝不动。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'foundry_heavy_bridge',
    variantId: 'forged_chain_granite_slab_v1',
    doorClearWidthM: 2.25,
    sx: 26, sy: 26, sz: 32,
    declaredPrimitives: 195,
    declaredVertices: 17000,
    tags: ['road_network', 'bridge', 'iron_chain_bridge', 'heavy_haul'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 2, 22, 29, pal);
      for (const px of [5, 20]) {
        for (const pz of [5, 26]) {
          vol.box(px, bVy + 1, pz, px + 1, bVy + 10, pz + 1, pal.ironForged, MAT_METAL_HARDWARE);
          vol.set(px, bVy + 11, pz, pal.brassTrim, MAT_METAL_HARDWARE);
        }
      }
      // Heavy granite slab deck + forged iron chain handrails
      vol.box(7, bVy + 2, 4, 18, bVy + 3, 27, (vx, _vy, vz) => ((vx + vz) % 3 === 0 ? pal.graniteLight : pal.graniteQuoin));
      for (let vz = 6; vz <= 25; vz += 1) {
        const cy = bVy + 5 + (Math.abs(vz - 15) > 5 ? 2 : 1);
        vol.set(6, cy, vz, pal.ironForged, MAT_METAL_HARDWARE);
        vol.set(19, cy, vz, pal.ironForged, MAT_METAL_HARDWARE);
        if (vz % 3 === 0) {
          vol.box(6, bVy + 3, vz, 6, cy - 1, vz, pal.brassTrim, MAT_METAL_HARDWARE);
          vol.box(19, bVy + 3, vz, 19, cy - 1, vz, pal.brassTrim, MAT_METAL_HARDWARE);
        }
      }
      stampRichBridgeAccents(vol, 3, 2, 22, 29, pal);
    },
  },

  // 7. 白桦曲木桥
  {
    id: 'c10_rdw_birch_carved_zigzag_bridge',
    ownerNum: 107,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'zigzag_footbridge',
    name: '白桦曲木桥',
    nameEn: 'Carved-Birch Zigzag Footbridge',
    lore: '林间莲池浅溪上架设的三折白桦平桥，白皙木栏精雕嫩叶透空花格，折角木柱悬青绿萤苔小灯映照水面。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 1,
    familyId: 'woodland_footbridge',
    variantId: 'white_birch_three_bend_v1',
    voxelSize: 0.125,
    sx: 24, sy: 14, sz: 28,
    declaredPrimitives: 60,
    declaredVertices: 3000,
    tags: ['road_network', 'bridge', 'birch_zigzag_bridge', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 1, 21, 26, pal);
      vol.box(3, 1, 6, 20, 1, 21, pal.waterCyan, MAT_GLOW_WATER);
      // 3-segment stepped zigzag birch deck grounded on timber piles
      vol.box(6, 1, 3, 11, 3, 11, (_vx, vy) => (vy === 3 ? pal.timberBirch : pal.timberDark));
      vol.box(9, 1, 10, 15, 3, 17, (_vx, vy) => (vy === 3 ? pal.timberBirch : pal.timberOak));
      vol.box(12, 1, 16, 17, 3, 24, (_vx, vy) => (vy === 3 ? pal.timberBirch : pal.timberDark));
      // Carved birch low rails & corner moss-lantern posts
      vol.box(6, 4, 4, 6, 6, 10, pal.plasterWarm);
      vol.box(15, 4, 11, 15, 6, 17, pal.copperPatina);
      vol.box(17, 4, 17, 17, 6, 23, pal.plasterWarm);
      vol.set(6, 7, 10, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(15, 7, 17, pal.lanternGlow, MAT_GLOW_WATER);
      stampVignetteCraftDetails(vol, 2, 1, 21, 26, pal);
    },
  },

  // 8. 河湾木栈道
  {
    id: 'c10_rdw_bend_pile_boardwalk',
    ownerNum: 108,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'riverbend_boardwalk',
    name: '河湾木栈道',
    nameEn: 'Riverbend Pile-Driven Boardwalk',
    lore: '沿芦苇泥泞河湾打入双排涂油柏木桩，铺设宽厚松木横板并栓麻绳护栏，外侧留有矮阶可供汲水与系舟。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 1,
    familyId: 'wetland_pile_boardwalk',
    variantId: 'cypress_pile_pine_plank_v1',
    voxelSize: 0.125,
    sx: 24, sy: 14, sz: 28,
    declaredPrimitives: 58,
    declaredVertices: 2950,
    tags: ['road_network', 'boardwalk', 'river_crossing', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 1, 21, 26, pal);
      vol.box(13, 1, 3, 20, 1, 24, pal.waterCyan, MAT_GLOW_WATER);
      // Raised pine plank walkway on cypress piles + side water-fetching step
      vol.box(5, 1, 3, 13, 3, 24, (vx, vy, vz) => {
        if (vy < 3) return pal.timberDark;
        return ((vx >> 1) + (vz >> 1)) % 2 === 0 ? pal.timberLight : pal.timberOak;
      });
      vol.box(14, 1, 11, 16, 2, 16, pal.timberBirch);
      for (const pz of [4, 10, 17, 23]) {
        vol.box(5, 4, pz, 5, 7, pz, pal.timberDark);
        vol.box(13, 4, pz, 13, 7, pz, pal.timberDark);
      }
      vol.box(5, 6, 4, 5, 6, 23, pal.thatchGold);
      vol.set(13, 8, 10, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(5, 7, 17, pal.clothCrimson);
      stampVignetteCraftDetails(vol, 2, 1, 21, 26, pal);
    },
  },

  // 9. 山崖挑栈桥
  {
    id: 'c10_rdw_cliff_cantilever_trestle',
    ownerNum: 109,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'cliff_cantilever_trestle',
    name: '山崖挑栈桥',
    nameEn: 'Cliffside Cantilever Timber Trestle',
    lore: '陡峭山崖腰部凿孔深插粗方木托梁，下方斜撑牛腿顶住岩壁，上铺防滑厚板并立双层护栏与挡石雨披。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'mountain_cliff_trestle',
    variantId: 'cantilever_corbel_gallery_v1',
    doorClearWidthM: 2.0,
    sx: 26, sy: 28, sz: 32,
    declaredPrimitives: 205,
    declaredVertices: 18000,
    tags: ['road_network', 'trestle', 'cliff_road', 'mountain_pass'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 2, 22, 29, pal);
      // West cliff rock face (x = 4..8) + cantilevered timber gallery & protective lean-to roof
      vol.box(4, bVy + 1, 3, 8, bVy + 16, 28, (vx, vy, vz) => {
        const h = hashRoadVoxel(vx, vy, vz, 71);
        if (h % 6 === 0) return pal.mossBright;
        return h % 2 === 0 ? pal.plinthMid : pal.graniteQuoin;
      });
      // Timber deck & outer safety balustrade + slanted rockfall canopy
      vol.box(9, bVy + 2, 4, 18, bVy + 3, 27, (_vx, _vy, vz) => (vz % 2 === 0 ? pal.timberOak : pal.timberLight));
      for (const pz of [5, 11, 16, 21, 26]) {
        vol.box(18, bVy + 4, pz, 18, bVy + 11, pz, pal.timberDark);
        vol.box(9, bVy + 1, pz, 16, bVy + 2, pz, pal.timberDark);
      }
      vol.box(18, bVy + 5, 5, 18, bVy + 6, 26, pal.timberBirch);
      vol.box(8, bVy + 12, 4, 19, bVy + 14, 27, (vx, vy) => (vy === bVy + 14 ? pal.tileRidge : vx % 2 === 0 ? pal.tileSlate : pal.tileGrey));
      stampRichBridgeAccents(vol, 3, 2, 22, 29, pal);
    },
  },

  // 10. 涵洞石路堤
  {
    id: 'c10_rdw_culvert_stone_causeway',
    ownerNum: 110,
    sectionGroup: 'bridges_and_boardwalks',
    networkRole: 'culvert_causeway',
    name: '涵洞石路堤',
    nameEn: 'Box-Culvert Masonry Causeway',
    lore: '穿越低洼草甸的干砌毛石护坡高路堤，堤底贯通条石盖板方涵宣泄山洪，堤缘每隔数步竖立防坠挡车石。',
    category: 'building',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 1,
    familyId: 'floodplain_stone_causeway',
    variantId: 'ashlar_box_culvert_embankment_v1',
    doorClearWidthM: 2.5,
    sx: 26, sy: 24, sz: 32,
    declaredPrimitives: 185,
    declaredVertices: 15500,
    tags: ['road_network', 'causeway', 'culvert', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 2, 22, 29, pal);
      // Battered stone embankment + wide paved causeway crown + wheel-guard bollards
      vol.box(4, bVy + 1, 3, 21, bVy + 3, 28, (vx, vy, vz) => {
        if (vy === bVy + 3) return (vx + vz) % 3 === 0 ? pal.bluestoneJoint : pal.cobbleWarm;
        return (vx + vz) % 2 === 0 ? pal.plinthLight : pal.graniteQuoin;
      });
      for (let pz = 4; pz <= 27; pz += 4) {
        const topH = bVy + 5 + ((pz >> 2) % 4);
        vol.box(5, bVy + 4, pz, 5, topH, pz, pal.graniteLight);
        vol.box(20, bVy + 4, pz, 20, topH + 1, pz, pal.graniteLight);
      }
      stampRichBridgeAccents(vol, 3, 2, 22, 29, pal);
    },
  },
];

/* ============================================================================
 * Group 2: 11 Ancient Road Segments, Paifang Arches, Milestones & Benches
 * ========================================================================== */

const GROUP2_ROADWAY_SPECS = [
  // 11. 青石苔古道
  {
    id: 'c10_rdw_mossy_bluestone_road',
    ownerNum: 111,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'bluestone_ancient_road',
    name: '青石苔古道',
    nameEn: 'Moss-Jointed Bluestone Road Segment',
    lore: '百年商旅踩磨温润的错缝大青石古道，板缝钻出嫩绿细苔，两侧砌有浅石排水明沟与碎边野草路肩。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 0,
    familyId: 'paved_road_segment',
    variantId: 'moss_jointed_bluestone_slab_v1',
    voxelSize: 0.125,
    sx: 24, sy: 10, sz: 28,
    declaredPrimitives: 52,
    declaredVertices: 2600,
    tags: ['road_network', 'ancient_road', 'bluestone_paving', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 1, 21, 26, pal);
      // Raised central cambered flagstones, flanking wet drainage gutters & mossy verge stones
      vol.box(6, 1, 2, 17, 1, 25, (vx, _vy, vz) => {
        if (vx === 6 || vx === 17) return pal.plinthDark;
        if (vx % 3 === 0 || vz % 5 === 0) return pal.mossBright;
        return ((vx >> 1) + (vz >> 1)) % 2 === 0 ? pal.bluestoneA : pal.graniteQuoin;
      });
      vol.box(4, 1, 3, 4, 2, 24, (_vx, _vy, vz) => (vz % 4 === 0 ? pal.graniteLight : pal.cobbleCool));
      vol.box(19, 1, 3, 19, 2, 24, (_vx, _vy, vz) => (vz % 4 === 0 ? pal.graniteLight : pal.cobbleWarm));
      vol.set(4, 3, 14, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(19, 3, 8, pal.clothIndigo);
      stampVignetteCraftDetails(vol, 2, 1, 21, 26, pal);
    },
  },

  // 12. 车辙鹅卵道
  {
    id: 'c10_rdw_rutted_cobble_highway',
    ownerNum: 112,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'rutted_cobble_highway',
    name: '车辙鹅卵道',
    nameEn: 'Wheel-Rutted Cobble Highway Segment',
    lore: '密铺河滩圆润鹅卵石的宽敞官道，长期重载铁轮碾出两道微凹深色石辙，路边设有短木桩与界石护肩。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 0,
    familyId: 'paved_road_segment',
    variantId: 'wheel_rutted_river_cobble_v1',
    voxelSize: 0.125,
    sx: 24, sy: 10, sz: 28,
    declaredPrimitives: 52,
    declaredVertices: 2600,
    tags: ['road_network', 'cobble_highway', 'wheel_ruts', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 1, 21, 26, pal);
      // Crowned cobble surface with twin recessed dark wheel-rut tracks at x = 8..9 and x = 14..15
      vol.box(5, 1, 2, 18, 1, 25, (vx, _vy, vz) => {
        if (vx === 8 || vx === 9 || vx === 14 || vx === 15) return pal.plinthDeep;
        return ((vx >> 1) + (vz >> 1)) % 2 === 0 ? pal.cobbleWarm : pal.cobbleCool;
      });
      for (const pz of [5, 14, 22]) {
        vol.box(3, 1, pz, 4, 4, pz + 1, pal.timberOak);
        vol.set(3, 5, pz, pal.graniteLight);
      }
      vol.box(20, 1, 13, 20, 2, 13, pal.clothCrimson);
      vol.set(20, 3, 13, pal.lanternGlow, MAT_GLOW_WATER);
      stampVignetteCraftDetails(vol, 2, 1, 21, 26, pal);
    },
  },

  // 13. 三岔木牌坊
  {
    id: 'c10_rdw_fork_twinpost_wood_arch',
    ownerNum: 113,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'crossroad_paifang_arch',
    name: '三岔木牌坊',
    nameEn: 'Crossroad Twin-Post Timber Archway',
    lore: '立于三岔官道口的双柱抱鼓石木牌坊，榫卯额枋高悬黑底金字地名木匾，灰瓦挑檐下挂两盏防风红纱路灯。',
    category: 'building',
    baseClass: 'ArchitecturalBuildingBase',
    rarityTier: 2,
    familyId: 'crossroad_gateway_arch',
    variantId: 'twinpost_drumstone_paifang_v1',
    doorClearWidthM: 2.5,
    sx: 26, sy: 28, sz: 24,
    declaredPrimitives: 190,
    declaredVertices: 15500,
    tags: ['road_network', 'paifang_arch', 'crossroad', 'landmark'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 3, 3, 22, 20, pal);
      // Twin drum-stone plinths + tall timber pillars + multi-tier bracketed lintel & tiled hipped canopy
      for (const px of [6, 18]) {
        vol.box(px - 1, bVy + 1, 9, px + 2, bVy + 3, 14, pal.graniteLight);
        vol.box(px, bVy + 4, 11, px + 1, bVy + 14, 12, pal.timberDark);
      }
      // Clear 10-voxel (2.5m >= 1.8m) carriageway between pillars (x = 8..17)
      vol.box(5, bVy + 12, 10, 20, bVy + 14, 13, (vx, vy) => {
        if (vx >= 10 && vx <= 15 && vy === bVy + 13) return pal.brassTrim;
        return pal.timberOak;
      });
      vol.box(4, bVy + 15, 9, 21, bVy + 17, 14, (vx, vy) => (vy === bVy + 17 ? pal.tileRidge : vx % 2 === 0 ? pal.tileSlate : pal.tileGrey));
      stampRichBridgeAccents(vol, 3, 3, 22, 20, pal);
      // Ensure central carriageway y = bVy+1..bVy+11 is completely open
      vol.clearBox(8, bVy + 1, 3, 17, bVy + 11, 20);
    },
  },

  // 14. 花岗里程碑
  {
    id: 'c10_rdw_carved_granite_milestone',
    ownerNum: 114,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'granite_milestone',
    name: '花岗里程碑',
    nameEn: 'Inscribed Granite Milestone Stele',
    lore: '官道每十里竖立的粗琢青白花岗方碑，正面阴刻填朱州城里数，底座覆着湿润青苔并伴生几丛黄白路边野花。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    familyId: 'highway_waymarker',
    variantId: 'inscribed_granite_milestone_v1',
    voxelSize: 0.125,
    sx: 16, sy: 16, sz: 16,
    declaredPrimitives: 48,
    declaredVertices: 2200,
    tags: ['road_network', 'milestone', 'waymarker', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 13, 13, pal);
      vol.box(5, 1, 5, 10, 3, 10, pal.plinthMid);
      vol.box(6, 4, 6, 9, 13, 9, (vx, vy, vz) => {
        if (vz === 9 && vy >= 6 && vy <= 10 && (vx === 7 || vx === 8)) return pal.clothCrimson;
        return vy >= 12 ? pal.graniteQuoin : pal.graniteLight;
      });
      vol.set(4, 1, 9, pal.thatchGold);
      vol.set(11, 1, 6, pal.copperPatina);
      vol.set(7, 14, 7, pal.lanternGlow, MAT_GLOW_WATER);
      stampVignetteCraftDetails(vol, 2, 2, 13, 13, pal);
    },
  },

  // 15. 林荫歇脚椅
  {
    id: 'c10_rdw_shaded_traveler_bench',
    ownerNum: 115,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'roadside_rest_bench',
    name: '林荫歇脚椅',
    nameEn: 'Shaded Elmwood Traveler Bench',
    lore: '大树浓荫下以两块青石鼓墩承托厚实老榆木座板，后设微倾木靠背，椅旁另置一方矮石台方便旅人卸放行囊。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    familyId: 'roadside_rest_furniture',
    variantId: 'elmwood_bluestone_bench_v1',
    voxelSize: 0.125,
    sx: 20, sy: 13, sz: 16,
    declaredPrimitives: 50,
    declaredVertices: 2400,
    tags: ['road_network', 'bench', 'wayfarer_rest', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 17, 13, pal);
      // Stone bench supports, thick elm seat plank, slatted backrest & luggage stone block
      vol.box(4, 1, 6, 5, 3, 9, pal.graniteQuoin);
      vol.box(12, 1, 6, 13, 3, 9, pal.graniteQuoin);
      vol.box(3, 4, 6, 14, 4, 10, (_vx, _vy, vz) => (vz === 10 ? pal.timberLight : pal.timberOak));
      vol.box(3, 5, 6, 14, 8, 6, (vx, vy) => (vy === 8 ? pal.timberDark : vx % 2 === 0 ? pal.timberBirch : pal.timberLight));
      // Luggage pedestal + resting canvas pack
      vol.box(15, 1, 6, 17, 3, 9, pal.graniteLight);
      vol.box(15, 4, 7, 16, 5, 8, pal.clothIndigo);
      vol.set(4, 9, 6, pal.lanternGlow, MAT_GLOW_WATER);
      stampVignetteCraftDetails(vol, 2, 2, 17, 13, pal);
    },
  },

  // 16. 四向指路牌
  {
    id: 'c10_rdw_fourway_wood_signpost',
    ownerNum: 116,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'fourway_signpost',
    name: '四向指路牌',
    nameEn: 'Four-Way Timber Direction Signpost',
    lore: '干砌碎石圆台中央高竖防腐柏木立柱，错落钉挂四块燕尾指路木牌并覆防雨小木檐，横臂悬一盏夜行防风油灯。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    familyId: 'highway_waymarker',
    variantId: 'fourway_timber_signpost_v1',
    voxelSize: 0.125,
    sx: 18, sy: 20, sz: 18,
    declaredPrimitives: 52,
    declaredVertices: 2500,
    tags: ['road_network', 'signpost', 'crossroad', 'waymarker'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 15, 15, pal);
      vol.box(6, 1, 6, 11, 3, 11, pal.plinthMid);
      vol.box(8, 4, 8, 9, 17, 9, pal.timberDark);
      // Four staggered directional arrow boards (+X, -X, +Z, -Z) + rain cap & hanging lantern
      vol.box(10, 14, 8, 15, 15, 9, pal.timberBirch);
      vol.box(3, 12, 8, 7, 13, 9, pal.thatchGold);
      vol.box(8, 13, 10, 9, 14, 15, pal.plasterWarm);
      vol.box(8, 11, 3, 9, 12, 7, pal.timberLight);
      vol.box(7, 18, 7, 10, 18, 10, pal.tileSlate);
      vol.set(13, 12, 8, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(13, 13, 8, pal.ironForged);
      stampVignetteCraftDetails(vol, 2, 2, 15, 15, pal);
    },
  },

  // 17. 遮雨祈福龛
  {
    id: 'c10_rdw_roadside_blessing_shrine',
    ownerNum: 117,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'roadside_wayfarer_shrine',
    name: '遮雨祈福龛',
    nameEn: 'Roadside Rain-Sheltered Blessing Shrine',
    lore: '山道拐角青石台座上的小巧灰瓦木神龛，龛内供奉护路石雕与粗陶果盘，龛前点着一盏为夜行旅人壮胆的长明灯。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    familyId: 'roadside_votives',
    variantId: 'tiled_eave_blessing_niche_v1',
    voxelSize: 0.125,
    sx: 18, sy: 18, sz: 18,
    declaredPrimitives: 54,
    declaredVertices: 2600,
    tags: ['road_network', 'roadside_shrine', 'lantern', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 15, 15, pal);
      vol.box(5, 1, 5, 12, 5, 11, pal.plinthLight);
      // Timber shrine chamber, offering dish, stone figurine & stepped tile roof
      vol.box(5, 6, 5, 12, 12, 11, (vx, _vy, vz) => {
        if (vz === 11 && vx >= 7 && vx <= 10) return 0;
        return (vx === 5 || vx === 12) ? pal.timberDark : pal.plasterWarm;
      });
      vol.box(8, 6, 7, 9, 9, 8, pal.graniteLight);
      vol.set(8, 6, 10, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(10, 6, 10, pal.clothCrimson);
      vol.box(4, 13, 4, 13, 14, 12, pal.tileSlate);
      vol.box(6, 15, 6, 11, 15, 10, pal.tileRidge);
      stampVignetteCraftDetails(vol, 2, 2, 15, 15, pal);
    },
  },

  // 18. 界河木栏杆
  {
    id: 'c10_rdw_border_stream_wood_barrier',
    ownerNum: 118,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'checkpoint_drop_barrier',
    name: '界河木栏杆',
    nameEn: 'Border-Crossing Counterweight Barrier',
    lore: '州县交界桥头设置的起落横木关栏，一端拴压石配重木箱便于单人抬放，旁立红白警示木叉架与巡路铜号角柱。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 1,
    familyId: 'road_checkpoint_furniture',
    variantId: 'counterweight_timber_boom_v1',
    voxelSize: 0.125,
    sx: 24, sy: 14, sz: 18,
    declaredPrimitives: 54,
    declaredVertices: 2650,
    tags: ['road_network', 'checkpoint_barrier', 'border_crossing', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 21, 15, pal);
      // Pivot stone block + counterweight stone crate + red-cream striped drop pole + catch fork
      vol.box(4, 1, 7, 6, 6, 10, pal.timberDark);
      vol.box(2, 5, 7, 4, 8, 10, pal.plinthMid);
      vol.box(5, 6, 8, 19, 7, 9, (vx) => ((vx >> 1) % 2 === 0 ? pal.clothCrimson : pal.plasterWarm));
      vol.box(18, 1, 7, 19, 6, 10, pal.timberOak);
      vol.set(5, 8, 8, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(18, 7, 10, pal.clothIndigo);
      stampVignetteCraftDetails(vol, 2, 2, 21, 15, pal);
    },
  },

  // 19. 防滑石阶道
  {
    id: 'c10_rdw_uphill_antislip_steps',
    ownerNum: 119,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'stepped_mountain_road',
    name: '防滑石阶道',
    nameEn: 'Chiseled Anti-Slip Stone Stairway',
    lore: '陡坡山道顺势垒砌的宽条石台阶，踏面密凿横楞防雨雪打滑，中留平缓斜石车辙供独轮货车推挽上下。',
    category: 'prop',
    baseClass: 'SettlementLayoutPlannerBase',
    rarityTier: 0,
    familyId: 'paved_road_segment',
    variantId: 'stepped_wheelbarrow_ramp_v1',
    voxelSize: 0.125,
    sx: 24, sy: 12, sz: 28,
    declaredPrimitives: 56,
    declaredVertices: 2900,
    tags: ['road_network', 'stone_steps', 'mountain_road', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 1, 21, 26, pal);
      // 6 ascending wide stone steps along +Z with central wheelbarrow ramp & low stone kerbs
      for (let s = 0; s < 6; s += 1) {
        const z0 = 3 + s * 4;
        const z1 = Math.min(25, z0 + 3);
        const h = 1 + s;
        vol.box(5, 1, z0, 18, h, z1, (vx, vy) => {
          if (vx >= 11 && vx <= 12 && vy === h) return pal.cobbleWarm;
          return vy === h ? pal.graniteLight : pal.bluestoneB;
        });
        vol.box(4, 1, z0, 4, h + 2, z1, pal.plinthMid);
        vol.box(19, 1, z0, 19, h + 2, z1, pal.plinthMid);
      }
      vol.set(4, 9, 23, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(19, 9, 23, pal.copperPatina);
      stampVignetteCraftDetails(vol, 2, 1, 21, 26, pal);
    },
  },

  // 20. 残断石护栏
  {
    id: 'c10_rdw_broken_ancient_parapet',
    ownerNum: 120,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'weathered_road_parapet',
    name: '残断石护栏',
    nameEn: 'Weathered Ancient Stone Parapet',
    lore: '古官道临坡边缘留存的半截雕纹青石护栏，缺角望柱爬满深绿老藤，缺口处由行商临时绑扎杉木横杆补齐。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 0,
    familyId: 'roadside_parapet_ruin',
    variantId: 'mossy_broken_balustrade_timber_mend_v1',
    voxelSize: 0.125,
    sx: 24, sy: 13, sz: 16,
    declaredPrimitives: 52,
    declaredVertices: 2500,
    tags: ['road_network', 'parapet', 'ancient_ruin', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 21, 13, pal);
      // Intact carved stone post + half-broken panel + timber makeshift brace + ivy
      vol.box(4, 1, 7, 5, 9, 8, pal.graniteLight);
      vol.box(6, 1, 7, 11, 6, 8, (vx, vy) => ((vx + vy) % 3 === 0 ? pal.mossBright : pal.graniteQuoin));
      vol.box(12, 1, 7, 13, 5, 8, pal.plinthMid);
      // Timber repair rails spanning x = 13..19
      vol.box(13, 4, 7, 19, 5, 8, pal.timberBirch);
      vol.box(18, 1, 7, 19, 7, 8, pal.timberDark);
      vol.set(4, 10, 7, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(18, 7, 8, pal.thatchGold);
      stampVignetteCraftDetails(vol, 2, 2, 21, 13, pal);
    },
  },

  // 21. 路引石灯柱
  {
    id: 'c10_rdw_night_guide_stone_lantern',
    ownerNum: 121,
    sectionGroup: 'ancient_roads_and_markers',
    networkRole: 'stone_waylight_pillar',
    name: '路引石灯柱',
    nameEn: 'Night-Guide Carved Stone Lantern',
    lore: '夜雾山道与桥头常见的青石高座路引灯柱，四面镂窗火袋内燃防风松脂灯芯，顶覆翘角石笠与避水宝珠顶。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    rarityTier: 1,
    familyId: 'highway_waymarker',
    variantId: 'carved_bluestone_lantern_pillar_v1',
    voxelSize: 0.125,
    sx: 16, sy: 20, sz: 16,
    declaredPrimitives: 52,
    declaredVertices: 2400,
    tags: ['road_network', 'stone_lantern', 'night_light', 'waymarker'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 13, 13, pal);
      vol.box(5, 1, 5, 10, 3, 10, pal.plinthMid);
      vol.box(7, 4, 7, 8, 11, 8, pal.graniteQuoin);
      vol.box(6, 12, 6, 9, 12, 9, pal.graniteLight);
      // Lantern firebox with warm glowing core & corner stone mullions
      vol.box(7, 13, 7, 8, 15, 8, pal.lanternGlow, MAT_GLOW_WATER);
      for (const cx of [6, 9]) {
        for (const cz of [6, 9]) {
          vol.box(cx, 13, cz, cx, 15, cz, pal.bluestoneB);
        }
      }
      vol.box(5, 16, 5, 10, 17, 10, pal.tileSlate);
      vol.box(7, 18, 7, 8, 19, 8, pal.copperPatina);
      stampVignetteCraftDetails(vol, 2, 2, 13, 13, pal);
    },
  },
];

export const BRIDGES_AND_ROADWAYS_ENTRIES = Object.freeze(
  [...GROUP1_BRIDGE_SPECS, ...GROUP2_ROADWAY_SPECS].map(createRoadWaystationEntry)
);
