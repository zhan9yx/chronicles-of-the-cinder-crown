/**
 * @file src/content/packs/settlement_layouts/roads_bridges_and_waystations/bridgesAndRoadways.js
 * V2 Sculpted Group 1 (10 stream bridges, rope spans, stepping fords & boardwalks) +
 * Group 2 (11 ancient roads, timber paifang arches, milestones, resting benches & stone lanterns)
 * for `pack_c10_roads_bridges_and_waystations` (21 entries).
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
 * Enriches V2 bridge & archway buildings with 100% 6-connected stream channels, stepped voussoir
 * wedge stones, carved balustrade pillars (`望柱`), forged iron tie-plates, and bridgehead lanterns.
 */
function stampBridgeBalustradeAndStream(vol, x0, z0, x1, z1, pal, opts = {}) {
  const bVy = vol.foundationVoxels;
  const midX = (x0 + x1) >> 1;
  const midZ = (z0 + z1) >> 1;
  const streamHalf = opts.streamHalf ?? 6;
  const deckY = opts.deckY ?? (bVy + 4);

  // Flowing stream channel East-West beneath bridge span (vy = bVy - 3 .. bVy - 2, directly sitting on plinth!)
  vol.box(x0, bVy - 3, midZ - streamHalf, x1, bVy - 2, midZ + streamHalf, pal.waterCyan, MAT_GLOW_WATER);
  vol.box(x0, bVy - 2, midZ - 1, x1, bVy - 2, midZ + 1, pal.waterFoam, MAT_GLOW_WATER);

  if (opts.skipParapet !== true) {
    // East & West carved stone balustrade rails + spaced newel pillars (`望柱`) with copper caps
    for (const px of [x0 + 3, x1 - 3]) {
      vol.box(px, bVy + 1, z0 + 2, px, deckY + 3, z1 - 2, pal.graniteQuoin);
      vol.box(px, deckY + 3, z0 + 2, px, deckY + 3, z1 - 2, pal.graniteLight);
      vol.box(px, bVy + 2, midZ - 7, px, bVy + 2, midZ + 7, pal.redBrickA);
      vol.box(px, deckY + 1, z0 + 4, px, deckY + 2, z1 - 4, pal.mortarCream);
      for (let pz = z0 + 2; pz <= z1 - 2; pz += 7) {
        vol.box(px, deckY + 1, pz, px, deckY + 5, pz + 1, pal.graniteLight);
        vol.box(px, deckY + 6, pz, px, deckY + 6, pz + 1, pal.copperPatina);
      }
    }
  }

  // Grounded forged-iron spandrel tie-plates & corner bridgehead lantern posts (100% 6-connected from bVy+1!)
  vol.box(x0 + 1, bVy + 1, z0 + 3, x0 + 2, bVy + 4, z0 + 4, pal.ironForged, MAT_METAL_HARDWARE);
  vol.box(x1 - 2, bVy + 1, z1 - 4, x1 - 1, bVy + 4, z1 - 3, pal.brassTrim, MAT_METAL_HARDWARE);

  for (const [lx, lz, bannerCol] of [
    [x0 + 2, z0 + 2, pal.clothIndigo],
    [x1 - 2, z0 + 2, pal.clothCrimson],
    [x0 + 2, z1 - 2, pal.clothCrimson],
    [x1 - 2, z1 - 2, pal.clothIndigo],
  ]) {
    vol.box(lx, bVy + 1, lz, lx, deckY + 8, lz, pal.timberDark);
    vol.set(lx, deckY + 9, lz, pal.lanternGlow, MAT_GLOW_WATER);
    vol.set(lx, deckY + 7, lz + (lz < midZ ? 1 : -1), bannerCol);
  }
  vol.box(x0 + 1, bVy + 1, z1 - 4, x0 + 2, bVy + 2, z1 - 3, pal.plasterWarm);
  vol.box(x1 - 2, bVy + 1, z0 + 3, x1 - 1, bVy + 2, z0 + 4, pal.redBrickB);
  vol.set(midX - 10, bVy + 1, z0 + 1, pal.thatchGold);
  vol.set(midX + 10, bVy + 1, z1 - 1, pal.tileSlate);
  vol.set(midX + 11, bVy + 1, z1 - 1, pal.tileGrey);
  vol.set(midX + 12, bVy + 1, z1 - 1, pal.tileRidge);
}

function stampVignettePaletteAccents(vol, x0, z0, x1, z1, pal) {
  vol.box(x0 + 2, 2, z0 + 2, x0 + 3, 3, z0 + 3, pal.redBrickA);
  vol.set(x0 + 2, 4, z0 + 2, pal.brassTrim);
  vol.box(x1 - 3, 2, z1 - 3, x1 - 2, 3, z1 - 2, pal.mortarCream);
  vol.set(x1 - 3, 4, z1 - 3, pal.copperPatina);
  vol.set(x0 + 3, 2, z1 - 3, pal.vineDark);
  vol.set(x1 - 4, 2, z0 + 3, pal.timberOak);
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
    voxelSize: 0.1125,
    sx: 56, sy: 54, sz: 68,
    declaredPrimitives: 210,
    declaredVertices: 16000,
    tags: ['road_network', 'bridge', 'bluestone_arch', 'river_crossing'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 4, 50, 63, pal);
      for (let vz = 7; vz <= 60; vz += 1) {
        const dist = Math.abs(vz - 33.5);
        const rise = Math.max(0, 6 - Math.floor(dist / 4.2));
        const topY = bVy + 2 + rise;
        vol.box(8, bVy + 1, vz, 47, topY, vz, pal.bluestoneB);
        vol.box(10, topY, vz, 45, topY, vz, vz % 4 === 0 ? pal.bluestoneJoint : pal.bluestoneA);
      }
      stampBridgeBalustradeAndStream(vol, 5, 4, 50, 63, pal, { deckY: bVy + 7, streamHalf: 9 });
      // Carve stepped single-arch vault inside x = 10..45 so outer balustrade walls x = 8..9 & 46..47 stay grounded!
      for (let vz = 24; vz <= 43; vz += 1) {
        const archH = Math.max(2, 5 - Math.floor(Math.abs(vz - 33.5) / 2.4));
        vol.box(10, bVy, vz, 45, bVy + archH, vz, 0);
        vol.box(8, bVy + archH, vz, 8, bVy + archH + 1, vz, pal.graniteLight);
        vol.box(47, bVy + archH, vz, 47, bVy + archH + 1, vz, pal.graniteLight);
      }
      vol.box(10, bVy - 1, 24, 45, bVy - 1, 43, pal.waterCyan, MAT_GLOW_WATER);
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
    voxelSize: 0.1125,
    sx: 56, sy: 62, sz: 68,
    declaredPrimitives: 230,
    declaredVertices: 18500,
    tags: ['road_network', 'bridge', 'covered_bridge', 'waystation_shelter'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 4, 50, 63, pal);
      for (const pz of [21, 45]) {
        vol.box(4, bVy - 4, pz - 2, 51, bVy + 3, pz + 2, pal.graniteQuoin);
      }
      vol.box(10, bVy + 1, 7, 45, bVy + 3, 60, pal.timberOak);
      stampWaystationStructure(vol, {
        x0: 11, z0: 8, x1: 44, z1: 59,
        wallH: 18,
        doorSpan: 20,
        openSides: true,
        ridgeAlongZ: true,
        withBenches: true,
      }, pal);
      stampBridgeBalustradeAndStream(vol, 5, 4, 50, 63, pal, { skipParapet: true, deckY: bVy + 3, streamHalf: 8 });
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
    voxelSize: 0.1125,
    sx: 52, sy: 58, sz: 68,
    declaredPrimitives: 210,
    declaredVertices: 16500,
    tags: ['road_network', 'bridge', 'rope_bridge', 'gorge_crossing'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 4, 46, 63, pal);
      for (const az of [8, 57]) {
        vol.box(7, bVy + 1, az - 1, 13, bVy + 6, az + 3, pal.graniteQuoin);
        vol.box(38, bVy + 1, az - 1, 44, bVy + 6, az + 3, pal.graniteQuoin);
        vol.box(9, bVy + 7, az, 13, bVy + 24, az + 2, pal.timberDark);
        vol.box(38, bVy + 7, az, 42, bVy + 24, az + 2, pal.timberDark);
        vol.box(7, bVy + 23, az, 44, bVy + 25, az + 2, pal.timberOak);
      }
      vol.box(12, bVy + 1, 8, 39, bVy + 5, 11, pal.plinthMid);
      vol.box(12, bVy + 1, 56, 39, bVy + 5, 59, pal.plinthMid);
      let prevDeckY = null;
      let prevCableY = null;
      for (let vz = 10; vz <= 57; vz += 1) {
        const norm = (vz - 33.5) / 23.5;
        const deckY = bVy + 3 + Math.round(norm * norm * 2);
        const cableY = bVy + 11 + Math.round(norm * norm * 11);
        const dy0 = prevDeckY === null ? deckY : Math.min(prevDeckY, deckY);
        const dy1 = prevDeckY === null ? deckY : Math.max(prevDeckY, deckY);
        const cy0 = prevCableY === null ? cableY : Math.min(prevCableY, cableY);
        const cy1 = prevCableY === null ? cableY + 1 : Math.max(prevCableY, cableY) + 1;
        vol.box(14, dy0, vz, 37, dy1, vz, (vz >> 1) % 2 === 0 ? pal.timberOak : pal.timberLight);
        vol.box(12, dy0, vz, 13, dy1 + 1, vz, pal.timberDark);
        vol.box(38, dy0, vz, 39, dy1 + 1, vz, pal.timberDark);
        vol.box(12, cy0, vz, 13, cy1, vz, pal.thatchGold);
        vol.box(38, cy0, vz, 39, cy1, vz, pal.thatchGold);
        if (vz % 4 === 0) {
          vol.box(12, dy0 + 1, vz, 12, cy1, vz, pal.thatchBrown);
          vol.box(39, dy0 + 1, vz, 39, cy1, vz, pal.thatchBrown);
        }
        prevDeckY = deckY;
        prevCableY = cableY;
      }
      stampBridgeBalustradeAndStream(vol, 5, 4, 46, 63, pal, { skipParapet: true, deckY: bVy + 5, streamHalf: 11 });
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
    voxelSize: 0.0625,
    sx: 40, sy: 22, sz: 46,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'ford', 'stepping_stones', 'river_crossing'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 43, pal);
      vol.box(4, 2, 12, 35, 2, 33, pal.waterCyan, MAT_GLOW_WATER);
      for (const sz of [13, 17, 21, 25, 29, 32]) {
        vol.box(14, 2, sz, 25, 6, sz + 2, pal.bluestoneB);
        vol.box(15, 7, sz, 24, 7, sz + 2, pal.graniteLight);
        vol.box(13, 2, sz, 13, 2, sz + 2, pal.waterFoam, MAT_GLOW_WATER);
        vol.box(26, 2, sz, 26, 2, sz + 2, pal.waterFoam, MAT_GLOW_WATER);
      }
      vol.box(13, 2, 5, 26, 4, 11, pal.graniteQuoin);
      vol.box(13, 2, 34, 26, 4, 40, pal.graniteQuoin);
      for (const pz of [8, 37]) {
        vol.box(9, 2, pz, 11, 14, pz + 2, pal.timberDark);
        vol.box(9, 15, pz, 11, 15, pz + 2, pal.brassTrim);
      }
      vol.set(10, 16, 8, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(30, 2, 9, 32, 9, 10, pal.mossBright);
      vol.box(7, 2, 35, 9, 8, 36, pal.clothIndigo);
      stampVignettePaletteAccents(vol, 2, 2, 37, 43, pal);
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
    voxelSize: 0.1125,
    sx: 60, sy: 54, sz: 72,
    declaredPrimitives: 225,
    declaredVertices: 18000,
    tags: ['road_network', 'bridge', 'redbrick_bridge', 'carriage_highway'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 4, 54, 67, pal);
      vol.box(8, bVy + 1, 7, 51, bVy + 8, 64, pal.redBrickA);
      vol.box(8, bVy + 4, 7, 51, bVy + 4, 64, pal.mortarCream);
      vol.box(10, bVy + 8, 7, 49, bVy + 8, 64, pal.cobbleWarm);
      vol.box(21, bVy + 8, 8, 22, bVy + 8, 63, pal.cobbleCool);
      vol.box(37, bVy + 8, 8, 38, bVy + 8, 63, pal.cobbleCool);
      vol.box(4, bVy - 4, 33, 55, bVy + 6, 38, pal.graniteQuoin);
      vol.box(3, bVy - 4, 35, 56, bVy + 4, 36, pal.graniteLight);
      stampBridgeBalustradeAndStream(vol, 5, 4, 54, 67, pal, { deckY: bVy + 8, streamHalf: 14 });
      for (const cZ of [22.5, 48.5]) {
        for (let vz = Math.ceil(cZ - 6); vz <= Math.floor(cZ + 6); vz += 1) {
          const archH = Math.max(2, 5 - Math.floor(Math.abs(vz - cZ) / 1.6));
          vol.box(10, bVy, vz, 49, bVy + archH, vz, 0);
          vol.box(8, bVy + archH, vz, 8, bVy + archH + 1, vz, pal.graniteLight);
          vol.box(51, bVy + archH, vz, 51, bVy + archH + 1, vz, pal.graniteLight);
        }
      }
      vol.box(10, bVy - 1, 15, 49, bVy - 1, 56, pal.waterCyan, MAT_GLOW_WATER);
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
    voxelSize: 0.1125,
    sx: 56, sy: 54, sz: 68,
    declaredPrimitives: 215,
    declaredVertices: 17000,
    tags: ['road_network', 'bridge', 'iron_chain_bridge', 'heavy_haul'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 4, 50, 63, pal);
      for (const px of [9, 44]) {
        for (const pz of [8, 57]) {
          vol.box(px, bVy + 1, pz, px + 2, bVy + 20, pz + 2, pal.ironForged, MAT_METAL_HARDWARE);
          vol.box(px, bVy + 21, pz, px + 2, bVy + 22, pz + 2, pal.brassTrim, MAT_METAL_HARDWARE);
        }
      }
      vol.box(12, bVy + 3, 7, 43, bVy + 5, 60, pal.graniteLight);
      vol.box(12, bVy + 2, 7, 15, bVy + 3, 60, pal.ironForged, MAT_METAL_HARDWARE);
      vol.box(40, bVy + 2, 7, 43, bVy + 3, 60, pal.ironForged, MAT_METAL_HARDWARE);
      vol.box(12, bVy + 1, 7, 43, bVy + 2, 11, pal.graniteQuoin);
      vol.box(12, bVy + 1, 56, 43, bVy + 2, 60, pal.graniteQuoin);
      let prevCy = null;
      for (let vz = 10; vz <= 57; vz += 1) {
        const norm = (vz - 33.5) / 23.5;
        const cy = bVy + 9 + Math.round(norm * norm * 9);
        const cy0 = prevCy === null ? cy : Math.min(prevCy, cy);
        const cy1 = prevCy === null ? cy + 1 : Math.max(prevCy, cy) + 1;
        vol.box(10, cy0, vz, 11, cy1, vz, pal.ironForged, MAT_METAL_HARDWARE);
        vol.box(44, cy0, vz, 45, cy1, vz, pal.ironForged, MAT_METAL_HARDWARE);
        if (vz % 5 === 0) {
          vol.box(11, bVy + 4, vz, 12, cy1, vz, pal.brassTrim, MAT_METAL_HARDWARE);
          vol.box(43, bVy + 4, vz, 44, cy1, vz, pal.brassTrim, MAT_METAL_HARDWARE);
        }
        prevCy = cy;
      }
      stampBridgeBalustradeAndStream(vol, 5, 4, 50, 63, pal, { skipParapet: true, deckY: bVy + 5, streamHalf: 11 });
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
    voxelSize: 0.0625,
    sx: 40, sy: 24, sz: 46,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'bridge', 'birch_zigzag_bridge', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 43, pal);
      vol.box(4, 2, 9, 35, 2, 36, pal.waterCyan, MAT_GLOW_WATER);
      const segs = [
        [9, 18, 5, 18],
        [15, 24, 16, 29],
        [21, 30, 27, 40],
      ];
      for (const [sx0, sx1, sz0, sz1] of segs) {
        vol.box(sx0 + 1, 2, sz0 + 1, sx0 + 2, 5, sz0 + 2, pal.timberDark);
        vol.box(sx1 - 2, 2, sz1 - 2, sx1 - 1, 5, sz1 - 1, pal.timberDark);
        vol.box(sx0, 5, sz0, sx1, 6, sz1, pal.timberBirch);
        // Clean carved birch balustrade with single long horizontal openwork slot
        vol.box(sx0, 7, sz0, sx0, 10, sz1, pal.plasterWarm);
        vol.box(sx1, 7, sz0, sx1, 10, sz1, pal.plasterWarm);
        vol.clearBox(sx0, 8, sz0 + 3, sx0, 9, sz1 - 3);
        vol.clearBox(sx1, 8, sz0 + 3, sx1, 9, sz1 - 3);
      }
      vol.box(9, 6, 17, 10, 14, 18, pal.timberOak);
      vol.set(9, 15, 17, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(24, 6, 28, 25, 14, 29, pal.timberOak);
      vol.set(24, 15, 28, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(6, 3, 24, 9, 3, 27, pal.mossBright);
      vol.set(7, 4, 25, pal.clothCrimson);
      stampVignettePaletteAccents(vol, 2, 2, 37, 43, pal);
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
    voxelSize: 0.0625,
    sx: 34, sy: 22, sz: 32,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'boardwalk', 'river_crossing', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 31, 29, pal);
      vol.box(19, 2, 4, 29, 2, 27, pal.waterCyan, MAT_GLOW_WATER);
      for (const pz of [6, 15, 24]) {
        vol.box(8, 2, pz, 9, 6, pz + 2, pal.timberDark);
        vol.box(17, 2, pz, 18, 6, pz + 2, pal.timberDark);
      }
      vol.box(7, 6, 4, 19, 7, 27, pal.timberLight);
      vol.box(20, 2, 13, 24, 4, 19, pal.timberBirch);
      for (const pz of [6, 25]) {
        vol.box(7, 8, pz, 8, 13, pz, pal.timberDark);
        vol.box(18, 8, pz, 19, 13, pz, pal.timberDark);
      }
      vol.box(7, 11, 6, 7, 12, 25, pal.thatchGold);
      vol.set(19, 14, 25, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(25, 3, 8, 27, 8, 10, pal.mossBright);
      vol.set(7, 14, 6, pal.clothCrimson);
      stampVignettePaletteAccents(vol, 2, 2, 31, 29, pal);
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
    voxelSize: 0.1125,
    sx: 56, sy: 60, sz: 68,
    declaredPrimitives: 215,
    declaredVertices: 18000,
    tags: ['road_network', 'trestle', 'cliff_road', 'mountain_pass'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 4, 50, 63, pal);
      vol.box(6, bVy + 1, 5, 15, bVy + 34, 62, pal.plinthMid);
      vol.box(7, bVy + 10, 5, 16, bVy + 13, 62, pal.graniteQuoin);
      vol.box(7, bVy + 22, 5, 16, bVy + 25, 62, pal.plinthLight);
      vol.box(15, bVy + 1, 8, 16, bVy + 6, 59, pal.waterlineMoss);
      for (let pz = 8; pz <= 59; pz += 8) {
        vol.box(14, bVy + 3, pz, 40, bVy + 4, pz + 2, pal.timberDark);
        vol.box(16, bVy + 1, pz, 24, bVy + 3, pz + 1, pal.timberOak);
        vol.box(39, bVy + 5, pz, 40, bVy + 24, pz + 1, pal.timberDark);
      }
      vol.box(16, bVy + 5, 6, 40, bVy + 6, 61, pal.timberLight);
      vol.box(39, bVy + 9, 8, 40, bVy + 10, 59, pal.timberBirch);
      vol.box(39, bVy + 13, 8, 40, bVy + 14, 59, pal.timberOak);
      // 6-connected overlapping slanted slate rockfall canopy anchored at x = 15..42
      for (let step = 0; step < 5; step += 1) {
        const xStart = 15 + step * 5;
        const xEnd = Math.min(42, xStart + 6);
        vol.box(xStart, bVy + 26 - step, 6, xEnd, bVy + 28 - step, 61, step === 0 ? pal.tileRidge : pal.tileSlate);
      }
      stampBridgeBalustradeAndStream(vol, 5, 4, 50, 63, pal, { skipParapet: true, deckY: bVy + 6, streamHalf: 8 });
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
    voxelSize: 0.1125,
    sx: 56, sy: 50, sz: 68,
    declaredPrimitives: 195,
    declaredVertices: 15500,
    tags: ['road_network', 'causeway', 'culvert', 'countryside'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 4, 50, 63, pal);
      vol.box(7, bVy + 1, 6, 48, bVy + 2, 61, pal.plinthMid);
      vol.box(9, bVy + 3, 6, 46, bVy + 5, 61, pal.graniteQuoin);
      vol.box(11, bVy + 6, 6, 44, bVy + 6, 61, pal.cobbleWarm);
      vol.box(21, bVy + 6, 7, 22, bVy + 6, 60, pal.cobbleCool);
      vol.box(33, bVy + 6, 7, 34, bVy + 6, 60, pal.cobbleCool);
      for (let pz = 8; pz <= 59; pz += 7) {
        vol.box(11, bVy + 7, pz, 12, bVy + 11, pz + 1, pal.graniteLight);
        vol.box(43, bVy + 7, pz, 44, bVy + 11, pz + 1, pal.graniteLight);
      }
      // Twin stone-lintel box culverts inside x = 9..46 so outer corner posts remain grounded
      for (const cz of [24, 42]) {
        vol.box(9, bVy, cz - 2, 46, bVy + 3, cz + 2, 0);
        vol.box(9, bVy + 4, cz - 3, 46, bVy + 5, cz + 3, pal.graniteLight);
        vol.box(9, bVy - 1, cz - 2, 46, bVy - 1, cz + 2, pal.waterCyan, MAT_GLOW_WATER);
      }
      stampBridgeBalustradeAndStream(vol, 5, 4, 50, 63, pal, { skipParapet: true, deckY: bVy + 6, streamHalf: 7 });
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
    voxelSize: 0.0625,
    sx: 40, sy: 18, sz: 46,
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['road_network', 'ancient_road', 'bluestone_paving', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 43, pal);
      // Staggered dressed bluestone flagstones with 1-voxel recessed moss-lined expansion joints
      vol.box(9, 2, 4, 30, 3, 41, pal.bluestoneA);
      for (let vz = 9; vz <= 37; vz += 9) {
        vol.box(9, 3, vz, 30, 3, vz, 0);
        vol.box(9, 2, vz, 30, 2, vz, pal.mossBright);
      }
      vol.box(16, 3, 4, 16, 3, 41, 0);
      vol.box(23, 3, 4, 23, 3, 41, 0);
      vol.box(16, 2, 4, 16, 2, 41, pal.bluestoneJoint);
      vol.box(23, 2, 4, 23, 2, 41, pal.bluestoneJoint);
      // Flanking wet stone drainage gutters & raised mossy stone roadside verges + bollards
      vol.box(7, 2, 4, 8, 2, 41, pal.waterCyan, MAT_GLOW_WATER);
      vol.box(31, 2, 4, 32, 2, 41, pal.bluestoneB);
      for (let pz = 6; pz <= 36; pz += 14) {
        vol.box(4, 2, pz, 6, 5, pz + 3, pal.graniteQuoin);
        vol.box(33, 2, pz, 35, 5, pz + 3, pal.graniteQuoin);
      }
      vol.box(5, 6, 20, 6, 12, 22, pal.graniteLight);
      vol.set(5, 13, 21, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(33, 2, 11, 35, 6, 13, pal.mossBright);
      vol.set(34, 7, 12, pal.clothIndigo);
      stampVignettePaletteAccents(vol, 2, 2, 37, 43, pal);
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
    voxelSize: 0.0625,
    sx: 40, sy: 18, sz: 46,
    declaredPrimitives: 58,
    declaredVertices: 3180,
    tags: ['road_network', 'cobble_highway', 'wheel_ruts', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 43, pal);
      vol.box(8, 2, 4, 31, 3, 41, pal.cobbleWarm);
      vol.box(13, 3, 4, 15, 3, 41, 0);
      vol.box(24, 3, 4, 26, 3, 41, 0);
      vol.box(13, 2, 4, 15, 2, 41, pal.plinthDeep);
      vol.box(24, 2, 4, 26, 2, 41, pal.plinthDeep);
      for (let vz = 8; vz <= 38; vz += 6) {
        vol.box(8, 3, vz, 12, 3, vz, pal.cobbleCool);
        vol.box(16, 3, vz, 23, 3, vz, pal.cobbleCool);
        vol.box(27, 3, vz, 31, 3, vz, pal.cobbleCool);
      }
      for (const pz of [8, 22, 36]) {
        vol.box(5, 2, pz, 6, 9, pz + 1, pal.timberOak);
        vol.box(5, 10, pz, 6, 10, pz + 1, pal.graniteLight);
        vol.box(33, 2, pz, 34, 8, pz + 1, pal.graniteQuoin);
      }
      vol.set(33, 9, 22, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(5, 9, 22, pal.clothCrimson);
      stampVignettePaletteAccents(vol, 2, 2, 37, 43, pal);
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
    voxelSize: 0.1125,
    sx: 56, sy: 60, sz: 52,
    declaredPrimitives: 205,
    declaredVertices: 15500,
    tags: ['road_network', 'paifang_arch', 'crossroad', 'landmark'],
    sculptFn(vol, pal) {
      const bVy = vol.foundationVoxels;
      stampRoadFoundationSkirt(vol, 5, 5, 50, 46, pal);
      for (const px of [12, 41]) {
        vol.box(px - 2, bVy + 1, 20, px + 4, bVy + 6, 31, pal.graniteLight);
        vol.box(px - 1, bVy + 7, 22, px + 3, bVy + 9, 29, pal.graniteQuoin);
        vol.box(px, bVy + 1, 24, px + 2, bVy + 29, 27, pal.timberDark);
      }
      vol.box(9, bVy + 24, 24, 46, bVy + 25, 27, pal.timberOak);
      vol.box(10, bVy + 26, 23, 45, bVy + 29, 28, pal.timberDark);
      vol.box(22, bVy + 26, 23, 33, bVy + 29, 28, pal.ironForged, MAT_METAL_HARDWARE);
      vol.box(24, bVy + 27, 22, 31, bVy + 28, 29, pal.brassTrim, MAT_METAL_HARDWARE);
      vol.sculptSolidGableRoof({
        x0: 8,
        x1: 47,
        yBase: bVy + 30,
        z0: 21,
        z1: 30,
        overhang: 2,
        pitchSlope: 0.6,
        ridgeAlongZ: false,
        thatch: false,
        pal,
      });
      for (const lx of [16, 39]) {
        vol.box(lx, bVy + 21, 25, lx + 1, bVy + 23, 26, pal.clothCrimson);
        vol.box(lx, bVy + 19, 25, lx + 1, bVy + 20, 26, pal.lanternGlow, MAT_GLOW_WATER);
      }
      // Flanking carved stone screen wings, dougong bracket tiers & wayside stone benches
      for (const [wx0, wx1] of [[6, 11], [44, 49]]) {
        vol.box(wx0, bVy + 1, 23, wx1, bVy + 16, 28, pal.plasterWarm);
        vol.box(wx0, bVy + 17, 22, wx1, bVy + 18, 29, pal.tileSlate);
        for (let bz = 9; bz <= 41; bz += 8) {
          vol.box(wx0, bVy + 1, bz, wx0 + 2, bVy + 4, bz + 3, pal.graniteQuoin);
        }
      }
      for (let bx = 11; bx <= 44; bx += 5) {
        vol.box(bx, bVy + 29, 22, bx + 1, bVy + 30, 29, pal.timberOak);
      }
      vol.box(7, bVy + 1, 10, 9, bVy + 8, 12, pal.graniteQuoin);
      vol.box(46, bVy + 1, 39, 48, bVy + 8, 41, pal.plasterWarm);
      vol.set(47, bVy + 9, 40, pal.copperPatina);
      vol.set(8, bVy + 9, 11, pal.thatchGold);
      vol.set(8, bVy + 1, 13, pal.redBrickA);
      vol.set(47, bVy + 1, 38, pal.redBrickB);
      vol.box(16, bVy + 1, 5, 39, bVy + 18, 46, 0);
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
    voxelSize: 0.055,
    sx: 34, sy: 34, sz: 34,
    declaredPrimitives: 60,
    declaredVertices: 3500,
    tags: ['road_network', 'milestone', 'waymarker', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 31, 31, pal);
      vol.box(9, 2, 9, 24, 5, 24, pal.plinthMid);
      vol.box(11, 6, 11, 22, 8, 22, pal.graniteQuoin);
      vol.box(10, 5, 23, 15, 6, 24, pal.mossBright);
      vol.box(13, 9, 13, 20, 27, 20, pal.graniteLight);
      for (const gy of [13, 16, 19, 22]) {
        vol.box(15, gy, 20, 18, gy + 1, 20, pal.clothCrimson);
      }
      vol.box(12, 28, 12, 21, 29, 21, pal.tileSlate);
      vol.box(14, 30, 14, 19, 31, 19, pal.graniteQuoin);
      vol.box(16, 32, 16, 17, 32, 17, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(7, 2, 20, 8, 4, 22, pal.mossBright);
      vol.set(7, 5, 21, pal.thatchGold);
      vol.box(25, 2, 11, 26, 4, 13, pal.mossBright);
      vol.set(25, 5, 12, pal.plasterWarm);
      stampVignettePaletteAccents(vol, 2, 2, 31, 31, pal);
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
    voxelSize: 0.0625,
    sx: 38, sy: 24, sz: 32,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'bench', 'wayfarer_rest', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 35, 29, pal);
      vol.box(7, 2, 11, 10, 7, 19, pal.graniteQuoin);
      vol.box(22, 2, 11, 25, 7, 19, pal.graniteQuoin);
      vol.box(5, 8, 11, 27, 9, 20, pal.timberOak);
      vol.box(5, 9, 19, 27, 9, 20, pal.timberLight);
      vol.box(5, 10, 11, 6, 16, 19, pal.timberDark);
      vol.box(26, 10, 11, 27, 16, 19, pal.timberDark);
      vol.box(5, 15, 10, 27, 16, 11, pal.timberDark);
      for (let bx = 8; bx <= 24; bx += 3) {
        vol.box(bx, 10, 11, bx + 1, 14, 11, pal.timberBirch);
      }
      vol.box(29, 2, 12, 33, 7, 19, pal.graniteLight);
      vol.box(30, 8, 13, 32, 12, 17, pal.clothIndigo);
      vol.set(31, 12, 18, pal.brassTrim);
      vol.box(5, 17, 10, 6, 20, 11, pal.timberDark);
      vol.set(5, 21, 11, pal.lanternGlow, MAT_GLOW_WATER);
      stampVignettePaletteAccents(vol, 2, 2, 35, 29, pal);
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
    voxelSize: 0.0625,
    sx: 36, sy: 38, sz: 36,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'signpost', 'crossroad', 'waymarker'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 33, 33, pal);
      vol.box(11, 2, 11, 24, 5, 24, pal.plinthMid);
      vol.box(13, 6, 13, 22, 8, 22, pal.graniteQuoin);
      vol.box(16, 9, 16, 19, 33, 19, pal.timberDark);
      vol.box(20, 27, 17, 30, 29, 18, pal.timberBirch);
      vol.box(5, 23, 17, 15, 25, 18, pal.thatchGold);
      vol.box(17, 25, 20, 18, 27, 30, pal.plasterWarm);
      vol.box(17, 21, 5, 18, 23, 15, pal.timberLight);
      vol.box(14, 34, 14, 21, 35, 21, pal.tileSlate);
      vol.box(16, 36, 16, 19, 36, 19, pal.tileRidge);
      vol.box(20, 20, 17, 25, 20, 18, pal.ironForged);
      vol.box(24, 17, 17, 25, 19, 18, pal.lanternGlow, MAT_GLOW_WATER);
      stampVignettePaletteAccents(vol, 2, 2, 33, 33, pal);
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
    voxelSize: 0.055,
    sx: 36, sy: 34, sz: 36,
    declaredPrimitives: 62,
    declaredVertices: 3500,
    tags: ['road_network', 'roadside_shrine', 'lantern', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 33, 33, pal);
      vol.box(9, 2, 9, 26, 9, 24, pal.plinthLight);
      vol.box(11, 2, 25, 24, 5, 28, pal.graniteQuoin);
      vol.box(10, 10, 10, 25, 22, 23, pal.timberOak);
      vol.box(13, 11, 13, 22, 20, 24, 0);
      vol.box(16, 11, 15, 19, 18, 17, pal.graniteLight);
      vol.box(14, 11, 20, 16, 12, 22, pal.clothCrimson);
      vol.box(19, 11, 20, 21, 13, 22, pal.lanternGlow, MAT_GLOW_WATER);
      // 3-tier overhanging grey-tile shrine roof
      vol.box(8, 23, 8, 27, 24, 25, pal.tileSlate);
      vol.box(10, 25, 10, 25, 26, 23, pal.tileGrey);
      vol.box(13, 27, 13, 22, 28, 20, pal.tileRidge);
      stampVignettePaletteAccents(vol, 2, 2, 33, 33, pal);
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
    voxelSize: 0.0625,
    sx: 42, sy: 24, sz: 32,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'checkpoint_barrier', 'border_crossing', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 39, 29, pal);
      vol.box(7, 2, 13, 11, 14, 18, pal.timberDark);
      vol.box(3, 10, 12, 7, 16, 19, pal.timberOak);
      vol.box(4, 16, 13, 6, 17, 18, pal.plinthMid);
      for (let bx = 8; bx <= 35; bx += 4) {
        const col = ((bx >> 2) & 1) === 0 ? pal.clothCrimson : pal.plasterWarm;
        vol.box(bx, 12, 15, Math.min(35, bx + 3), 13, 16, col);
      }
      vol.box(33, 2, 13, 36, 12, 18, pal.timberOak);
      vol.box(34, 2, 21, 35, 16, 22, pal.timberDark);
      vol.box(33, 14, 22, 34, 15, 24, pal.brassTrim);
      vol.set(9, 15, 15, pal.lanternGlow, MAT_GLOW_WATER);
      vol.box(8, 2, 21, 12, 6, 24, pal.clothIndigo);
      stampVignettePaletteAccents(vol, 2, 2, 39, 29, pal);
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
    voxelSize: 0.0625,
    sx: 40, sy: 22, sz: 46,
    declaredPrimitives: 60,
    declaredVertices: 3180,
    tags: ['road_network', 'stone_steps', 'mountain_road', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 37, 43, pal);
      // 5 wide ascending granite stair treads along +Z with central wheelbarrow stone ramp & low kerbs
      for (let s = 0; s < 4; s += 1) {
        const z0 = 6 + s * 9;
        const z1 = Math.min(40, z0 + 8);
        const h = 2 + s * 2;
        vol.box(8, 2, z0, 31, h, z1, pal.bluestoneB);
        vol.box(8, h, z0, 31, h, z1, pal.graniteLight);
        vol.box(8, h, z0, 31, h, z0, pal.graniteQuoin);
        vol.box(18, h, z0, 21, h + 1, z1, pal.cobbleWarm);
        vol.box(6, 2, z0, 7, h + 3, z1, pal.plinthMid);
        vol.box(32, 2, z0, 33, h + 3, z1, pal.plinthMid);
      }
      vol.set(6, 12, 38, pal.lanternGlow, MAT_GLOW_WATER);
      vol.set(33, 12, 38, pal.copperPatina);
      stampVignettePaletteAccents(vol, 2, 2, 37, 43, pal);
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
    voxelSize: 0.0625,
    sx: 42, sy: 24, sz: 30,
    declaredPrimitives: 62,
    declaredVertices: 3180,
    tags: ['road_network', 'parapet', 'ancient_ruin', 'countryside'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 39, 27, pal);
      // Raised roadside retaining curb + intact carved granite newel pillar + fractured balustrade + ivy
      vol.box(5, 2, 12, 36, 3, 17, pal.plinthDark);
      vol.box(6, 3, 13, 9, 17, 16, pal.graniteLight);
      vol.box(6, 18, 13, 9, 19, 16, pal.copperPatina);
      vol.box(10, 3, 14, 19, 13, 15, pal.graniteQuoin);
      vol.box(15, 11, 14, 19, 13, 15, 0);
      vol.box(10, 4, 13, 15, 11, 13, pal.mossBright);
      vol.box(20, 3, 13, 22, 10, 16, pal.plinthMid);
      // Fallen broken finial block on road verge + lashed fir-pole repair rails
      vol.box(17, 2, 19, 21, 5, 22, pal.graniteLight);
      vol.box(33, 3, 13, 35, 15, 16, pal.timberDark);
      vol.box(21, 7, 14, 34, 8, 15, pal.timberBirch);
      vol.box(21, 11, 14, 34, 12, 15, pal.timberOak);
      vol.box(21, 11, 13, 22, 12, 16, pal.thatchGold);
      vol.set(7, 20, 14, pal.lanternGlow, MAT_GLOW_WATER);
      stampVignettePaletteAccents(vol, 2, 2, 39, 27, pal);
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
    voxelSize: 0.055,
    sx: 34, sy: 40, sz: 34,
    declaredPrimitives: 62,
    declaredVertices: 3500,
    tags: ['road_network', 'stone_lantern', 'night_light', 'waymarker'],
    sculptFn(vol, pal) {
      stampVignetteRoadPad(vol, 2, 2, 31, 31, pal);
      vol.box(9, 2, 9, 24, 5, 24, pal.plinthMid);
      vol.box(12, 6, 12, 21, 8, 21, pal.graniteQuoin);
      vol.box(15, 9, 15, 18, 23, 18, pal.graniteLight);
      vol.box(12, 24, 12, 21, 25, 21, pal.graniteLight);
      vol.box(14, 26, 14, 19, 31, 19, pal.lanternGlow, MAT_GLOW_WATER);
      for (const cx of [13, 20]) {
        for (const cz of [13, 20]) {
          vol.box(cx, 26, cz, cx, 31, cz, pal.bluestoneB);
        }
      }
      vol.box(10, 32, 10, 23, 33, 23, pal.tileSlate);
      vol.box(13, 34, 13, 20, 35, 20, pal.tileGrey);
      vol.box(16, 36, 16, 17, 38, 17, pal.copperPatina);
      stampVignettePaletteAccents(vol, 2, 2, 31, 31, pal);
    },
  },
];

export const BRIDGES_AND_ROADWAYS_ENTRIES = Object.freeze(
  [...GROUP1_BRIDGE_SPECS, ...GROUP2_ROADWAY_SPECS].map(createRoadWaystationEntry)
);
