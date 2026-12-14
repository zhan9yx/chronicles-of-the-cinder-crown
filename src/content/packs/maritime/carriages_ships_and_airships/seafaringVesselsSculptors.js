/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/seafaringVesselsSculptors.js
 * Group 2 (10 Oceangoing Ships, Keel Longships & Inland River Craft) for Round C11
 * `pack_c11_carriages_ships_and_airships` (`category: 'vessel'`, `SeafaringVesselArchetypeBase`,
 * `allowSubmergedBelowZero: true`, `bounds.min.y === -draftDepthM`).
 *
 * Features carved oak keels, hull ribs, planked decks, multi-mast stepped square/lateen sails,
 * rigging stays, paddlewheels, salvage cranes, and brass lanterns (>= 14 exposed colors, 0 floating voxels).
 */

import { VehicleVoxelVolume } from './vehicleVoxelEngine.js';

function stampMastWithYardSail(vol, cx, mastZ, deckY, topY, halfSailW, p) {
  vol.box(cx, deckY, mastZ, cx, topY, mastZ, p.mastWood, 1, mastZ);
  // Standing rigging shrouds connected 6-way from gunwales to lower mast
  vol.box(cx - 2, deckY + 1, mastZ, cx, deckY + 3, mastZ, p.ropeHemp, 1, mastZ + 1);
  vol.box(cx + 1, deckY + 1, mastZ, cx + 2, deckY + 3, mastZ, p.ropeHemp, 1, mastZ + 2);
  // Yardarm + billowing stepped square/lateen sail + masthead pennant & lantern
  const yardY = topY - 2;
  const footY = deckY + 3;
  vol.box(cx - halfSailW, yardY, mastZ, cx + halfSailW, yardY, mastZ + 1, p.woodDark, 1, mastZ + 3);
  if (yardY - 1 >= footY) {
    vol.box(
      cx - halfSailW,
      footY,
      mastZ + 1,
      cx + halfSailW,
      yardY - 1,
      mastZ + 2,
      [p.sailMain, p.sailStripe],
      1,
      mastZ + 4
    );
  }
  vol.box(cx, topY, mastZ - 2, cx, topY, mastZ, p.bannerHex, 1, mastZ + 5);
  vol.set(cx, topY + 1, mastZ, p.lanternGlow, 3);
}

export function sculptSeafaringVessel(spec) {
  const vs = spec.voxelSizeMeters;
  const minY = -spec.draftDepthM;
  const vol = new VehicleVoxelVolume(spec.grid.sx, spec.grid.sy, spec.grid.sz, vs, 3, minY);
  const p = spec.palette;
  const cx = vol.cx;
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const draftVox = Math.round(spec.draftDepthM / vs);
  const arch = spec.sculptArchetype;

  if (arch === 'catamaran_outrigger') {
    // Twin narrow pontoons grounded at vy = 0 + cross-beams + woven deck + lateen sail & live-fish well
    for (const px of [3, maxX - 4]) {
      vol.box(px - 1, 0, 4, px + 1, 1, maxZ - 4, p.keelDark, 1, 1);
      vol.box(px - 2, 1, 2, px + 2, draftVox + 2, maxZ - 2, [p.hullMain, p.hullAlt], 1, 2);
    }
    vol.box(2, draftVox + 2, 5, maxX - 2, draftVox + 3, maxZ - 5, [p.deckPlank, p.mastWood], 1, 3);
    // Live-fish net crate, brass anchor cleat, bamboo rail & lateen mast
    vol.box(cx - 2, draftVox + 4, 7, cx + 2, draftVox + 6, 11, [p.trimA, p.trimB], 1, 4);
    vol.box(cx - 1, draftVox + 4, 8, cx + 1, draftVox + 5, 10, p.waterWell, 2, 5);
    vol.box(3, draftVox + 4, maxZ - 6, 4, draftVox + 5, maxZ - 5, p.metalAccent, 2, 6);
    vol.box(maxX - 4, draftVox + 4, maxZ - 6, maxX - 3, draftVox + 5, maxZ - 5, p.metalDark, 2, 7);
    stampMastWithYardSail(vol, cx, Math.round(maxZ * 0.55), draftVox + 3, vol.sy - 3, 4, p);
    vol.set(cx, draftVox + 4, 5, p.ropeHemp, 1);
    return vol;
  }

  // Shared submerged oak keel spine (vy = 0..1) + stern rudder blade + stepped hull ribs up to deck
  const pointedStern = arch === 'clinker_longship' || arch === 'canopied_river_skiff';
  vol.box(cx - 1, 0, 3, cx + 1, 1, maxZ - 3, p.keelDark, 1, 1);
  vol.box(cx, 0, 1, cx, draftVox + 3, 3, p.metalDark, 2, 2);

  const maxHalfB = Math.max(3, (vol.sx >> 1) - 2);
  for (let vy = 1; vy <= draftVox + 3; vy += 1) {
    const flare = Math.min(1.0, 0.45 + (vy / (draftVox + 3)) * 0.55);
    const layerPalette =
      vy < draftVox
        ? [p.keelDark, p.hullLower]
        : vy === draftVox
          ? [p.trimA, p.metalAccent]
          : [p.hullMain, p.hullAlt];
    vol.stampTaperedHullLayer(
      vy,
      2,
      maxZ - 2,
      Math.round(maxHalfB * flare),
      layerPalette,
      1,
      pointedStern,
      10 + vy
    );
  }

  const deckY = draftVox + 3;
  // Planked main deck + exposed oak gunwale ribs + bowsprit / figurehead + brass anchor
  vol.stampTaperedHullLayer(deckY, 3, maxZ - 3, maxHalfB - 1, [p.deckPlank, p.mastWood], 1, pointedStern, 30);
  for (let rz = 5; rz <= maxZ - 5; rz += 4) {
    vol.box(cx - maxHalfB + 1, deckY + 1, rz, cx - maxHalfB + 2, deckY + 2, rz, p.keelDark, 1, rz);
    vol.box(cx + maxHalfB - 2, deckY + 1, rz, cx + maxHalfB - 1, deckY + 2, rz, p.keelDark, 1, rz);
  }
  vol.box(cx, deckY + 1, maxZ - 4, cx, deckY + 2, maxZ - 1, p.mastWood, 1, 31);
  vol.box(cx + 2, deckY, maxZ - 6, cx + 3, deckY + 2, maxZ - 5, p.metalDark, 2, 32);
  vol.box(cx - 2, deckY + 1, maxZ - 5, cx - 1, deckY + 2, maxZ - 4, p.metalAccent, 2, 33);

  if (arch === 'multi_mast_sailing_ship') {
    // Raised stern cabin with helm wheel & glowing stern windows + 2 or 3 stepped square-rigged masts + cargo hatch
    vol.box(cx - maxHalfB + 2, deckY + 1, 3, cx + maxHalfB - 2, deckY + 4, 9, [p.hullMain, p.trimB], 1, 40);
    vol.box(cx - 2, deckY + 2, 2, cx + 2, deckY + 3, 3, p.lanternGlow, 3, 41);
    vol.box(cx, deckY + 5, 7, cx, deckY + 6, 8, p.metalAccent, 2, 42);
    vol.box(cx - 2, deckY + 1, 12, cx + 2, deckY + 2, 16, p.trimA, 1, 43);

    const mastPositions = spec.mastCount === 3 ? [8, 16, 24] : [10, 20];
    for (let m = 0; m < mastPositions.length; m += 1) {
      const mz = Math.min(maxZ - 5, mastPositions[m]);
      const top = m === 1 ? vol.sy - 3 : vol.sy - 5;
      stampMastWithYardSail(vol, cx, mz, deckY + 1, top, maxHalfB - 2, p);
    }
  } else if (arch === 'clinker_longship') {
    // Carved prow crest + port & starboard round-shield racks & timber oars + single striped square sail
    vol.box(cx, deckY + 1, maxZ - 3, cx, deckY + 6, maxZ - 1, [p.trimA, p.metalAccent], 1, 40);
    for (let oz = 7; oz <= maxZ - 7; oz += 3) {
      vol.box(1, deckY, oz, 2, deckY + 2, oz + 1, oz % 2 === 0 ? p.bannerHex : p.trimB, 2, oz);
      vol.box(maxX - 2, deckY, oz, maxX - 1, deckY + 2, oz + 1, oz % 2 === 0 ? p.trimB : p.bannerHex, 2, oz + 1);
    }
    stampMastWithYardSail(vol, cx, Math.round(maxZ * 0.5), deckY + 1, vol.sy - 3, maxHalfB - 1, p);
  } else if (arch === 'barge_and_pleasureboat') {
    // Two-tier carved pavilion / grain hold + flying eaves / bamboo canopy + warm paper lanterns
    vol.box(cx - maxHalfB + 2, deckY + 1, 5, cx + maxHalfB - 2, deckY + 5, maxZ - 6, [p.sailMain, p.trimA], 1, 40);
    vol.box(cx - maxHalfB + 1, deckY + 5, 4, cx + maxHalfB - 1, deckY + 6, maxZ - 5, [p.trimB, p.bannerHex], 1, 41);
    if (spec.hasUpperPavilion) {
      vol.box(cx - maxHalfB + 3, deckY + 7, 7, cx + maxHalfB - 3, deckY + 10, maxZ - 8, [p.hullAlt, p.sailStripe], 1, 42);
      vol.box(cx - maxHalfB + 2, deckY + 10, 6, cx + maxHalfB - 2, deckY + 11, maxZ - 7, p.bannerHex, 1, 43);
    }
    vol.box(cx - maxHalfB + 2, deckY + 4, maxZ - 6, cx - maxHalfB + 3, deckY + 5, maxZ - 5, p.lanternGlow, 3, 44);
    vol.box(cx + maxHalfB - 3, deckY + 4, maxZ - 6, cx + maxHalfB - 2, deckY + 5, maxZ - 5, p.lanternGlow, 3, 45);
    vol.box(cx - 1, deckY + 1, 3, cx + 1, deckY + 3, 5, p.ropeHemp, 1, 46);
  } else if (arch === 'canopied_river_skiff') {
    // Arched black-mat / patrol cabin + brass searchlight or ferry benches + stern oar
    vol.box(cx - maxHalfB + 2, deckY + 1, 7, cx + maxHalfB - 2, deckY + 5, maxZ - 7, [p.sailMain, p.sailStripe], 1, 40);
    vol.box(cx - maxHalfB + 3, deckY + 5, 8, cx + maxHalfB - 3, deckY + 6, maxZ - 8, p.trimA, 1, 41);
    // Foredeck brass searchlight & life-buoy cleat + stern sweep oar
    vol.box(cx - 1, deckY + 1, maxZ - 6, cx + 1, deckY + 4, maxZ - 5, p.metalAccent, 2, 42);
    vol.set(cx, deckY + 4, maxZ - 4, p.lanternGlow, 3);
    vol.box(cx, deckY + 1, 1, cx + 1, deckY + 2, 6, p.ropeHemp, 1, 43);
    vol.set(cx, deckY + 6, 10, p.bannerHex, 1);
  } else {
    // 'winch_and_paddlewheel' (salvage winch vessel & steam paddlewheel riverboat)
    // Port & starboard stepped octagonal red paddlewheels / heavy A-frame salvage crane + boiler smokestack
    vol.box(cx - maxHalfB + 2, deckY + 1, 6, cx + maxHalfB - 2, deckY + 5, maxZ - 7, [p.sailMain, p.trimB], 1, 40);
    vol.stampOctagonalWheelX(0, 1, Math.round(maxZ * 0.48), 3, p.bannerHex, p.mastWood, p.metalAccent);
    vol.stampOctagonalWheelX(maxX - 1, maxX, Math.round(maxZ * 0.48), 3, p.bannerHex, p.mastWood, p.metalAccent);
    vol.box(0, deckY, Math.round(maxZ * 0.48) - 1, maxX, deckY + 1, Math.round(maxZ * 0.48) + 1, p.metalDark, 2, 41);
    // Tall black-iron smokestack / salvage A-frame gantry + brass boiler & lantern
    vol.box(cx - 1, deckY + 5, 11, cx + 1, vol.sy - 2, 13, p.metalDark, 2, 42);
    vol.box(cx - 1, vol.sy - 2, 11, cx + 1, vol.sy - 1, 13, p.sailStripe, 1, 43);
    vol.box(cx - 2, deckY + 5, 5, cx + 2, deckY + 9, 8, [p.metalAccent, p.ropeHemp], 2, 44);
    vol.box(cx - 1, deckY + 6, maxZ - 8, cx + 1, deckY + 8, maxZ - 7, p.lanternGlow, 3, 45);
  }

  return vol;
}

export const SEAFARING_VESSELS_SPECS = Object.freeze([
  {
    id: 'c11_veh_greysail_brigantine_clipper',
    name: '灰帆双桅船',
    nameEn: 'Greysail Twin-Mast Clipper',
    lore: '窄长流线橡木龙骨吃水适中，前后双桅满挂灰白横帆与三角斜帆，逆风抢航迅捷，常往返自由港运送香料。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'multi_mast_sailing_ship',
    mastCount: 2,
    propulsionRigType: 'twin_mast_square_brig',
    draftDepthM: 1.2,
    hullLengthM: 12.0,
    beamWidthM: 4.0,
    cruiseSpeedMps: 7.4,
    rarityTier: 3,
    familyId: 'fam_c11_seafaring_ship',
    variantId: 'var_greysail_clipper',
    appearanceSignature: 'sig_c11_greysail_brigantine',
    biomeTags: ['open_ocean', 'harbor_anchorage'],
    cultureTags: ['kingdom_greyharbor_south'],
    voxelSizeMeters: 0.4,
    grid: { sx: 12, sy: 22, sz: 30 },
    declaredPrimitives: 56,
    declaredVertices: 6500,
    tags: ['c11', 'vehicle', 'seafaring', 'brigantine', 'clipper'],
    palette: {
      keelDark: 0x291d16,
      hullLower: 0x451a03,
      hullMain: 0x5c3a21,
      hullAlt: 0x784a2a,
      deckPlank: 0xa16207,
      mastWood: 0x6b4226,
      sailMain: 0xcbd5e1,
      sailStripe: 0x94a3b8,
      ropeHemp: 0xfde68a,
      trimA: 0x0f766e,
      trimB: 0xe2e8f0,
      metalDark: 0x334155,
      metalAccent: 0xd97706,
      bannerHex: 0x1d4ed8,
      lanternGlow: 0xffb703,
    },
  },
  {
    id: 'c11_veh_oceangoing_threemast_galleon',
    name: '三桅重货船',
    nameEn: 'Oceangoing Three-Mast Cargo Ship',
    lore: '深吃水双层肋板宽腹船体可载百吨远洋百货，三根主桅层叠饱满白帆，高耸尾楼设罗盘舵室与明亮航灯。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'multi_mast_sailing_ship',
    mastCount: 3,
    propulsionRigType: 'twin_mast_square_brig',
    draftDepthM: 1.6,
    hullLengthM: 13.6,
    beamWidthM: 5.6,
    cruiseSpeedMps: 6.2,
    rarityTier: 4,
    familyId: 'fam_c11_seafaring_ship',
    variantId: 'var_threemast_galleon',
    appearanceSignature: 'sig_c11_threemast_merchantman',
    biomeTags: ['open_ocean', 'deep_strait'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.4,
    grid: { sx: 14, sy: 24, sz: 34 },
    declaredPrimitives: 64,
    declaredVertices: 7500,
    tags: ['c11', 'vehicle', 'seafaring', 'galleon', 'heavy_cargo'],
    palette: {
      keelDark: 0x271911,
      hullLower: 0x3f2718,
      hullMain: 0x633d24,
      hullAlt: 0x7c4e2f,
      deckPlank: 0xb47b44,
      mastWood: 0x5c3820,
      sailMain: 0xf8fafc,
      sailStripe: 0xe2e8f0,
      ropeHemp: 0xd97706,
      trimA: 0x1e3a8a,
      trimB: 0xfacc15,
      metalDark: 0x1e293b,
      metalAccent: 0xeab308,
      bannerHex: 0xdc2626,
      lanternGlow: 0xffe066,
    },
  },
  {
    id: 'c11_veh_northland_keel_longship',
    name: '北境战长船',
    nameEn: 'Northland Clinker Keel Longship',
    lore: '搭接橡木板铆成浅吃水强韧弯曲龙骨，单桅红白条纹方帆配两侧整齐桨位，既可破浪远航亦能冲滩靠岸。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'clinker_longship',
    propulsionRigType: 'twin_mast_square_brig',
    draftDepthM: 0.9,
    hullLengthM: 10.8,
    beamWidthM: 3.6,
    cruiseSpeedMps: 6.8,
    rarityTier: 3,
    familyId: 'fam_c11_seafaring_ship',
    variantId: 'var_northland_longship',
    appearanceSignature: 'sig_c11_clinker_striped_longship',
    biomeTags: ['fjord_coast', 'open_ocean'],
    cultureTags: ['marches_ironthorn'],
    voxelSizeMeters: 0.3,
    grid: { sx: 12, sy: 20, sz: 36 },
    declaredPrimitives: 58,
    declaredVertices: 6800,
    tags: ['c11', 'vehicle', 'seafaring', 'longship', 'clinker_keel'],
    palette: {
      keelDark: 0x261a13,
      hullLower: 0x3b281c,
      hullMain: 0x573a28,
      hullAlt: 0x6e4a33,
      deckPlank: 0x926242,
      mastWood: 0x4a2e1b,
      sailMain: 0xb91c1c,
      sailStripe: 0xf8fafc,
      ropeHemp: 0xd6d3d1,
      trimA: 0xd97706,
      trimB: 0x1d4ed8,
      metalDark: 0x334155,
      metalAccent: 0xfacc15,
      bannerHex: 0x991b1b,
      lanternGlow: 0xff9f1c,
    },
  },
  {
    id: 'c11_veh_inland_flatbottom_grainbarge',
    name: '平底运粮驳',
    nameEn: 'Inland Flat-Bottom Grain Barge',
    lore: '方首平底浅吃水松木驳船专为内河运河打造，敞口大舱码满防潮麻袋粮包，船尾竹棚供船家摇橹歇息。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'barge_and_pleasureboat',
    hasUpperPavilion: false,
    propulsionRigType: 'oar_skiff',
    draftDepthM: 0.6,
    hullLengthM: 9.6,
    beamWidthM: 3.6,
    cruiseSpeedMps: 3.8,
    rarityTier: 1,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_flatbottom_grainbarge',
    appearanceSignature: 'sig_c11_canal_grain_barge',
    biomeTags: ['inland_canal', 'river_gorge'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.3,
    grid: { sx: 12, sy: 14, sz: 32 },
    declaredPrimitives: 44,
    declaredVertices: 5400,
    tags: ['c11', 'vehicle', 'rivercraft', 'grain_barge', 'logistics'],
    palette: {
      keelDark: 0x3b281c,
      hullLower: 0x4e3524,
      hullMain: 0x6b4730,
      hullAlt: 0x82583c,
      deckPlank: 0xa16b47,
      mastWood: 0x5c3a21,
      sailMain: 0xd6c7ad,
      sailStripe: 0xb49d75,
      ropeHemp: 0xca8a04,
      trimA: 0x4d7c0f,
      trimB: 0x92400e,
      metalDark: 0x334155,
      metalAccent: 0xd97706,
      bannerHex: 0xb45309,
      lanternGlow: 0xffb703,
    },
  },
  {
    id: 'c11_veh_silverlake_painted_pleasureboat',
    name: '银镜湖画舫',
    nameEn: 'Silverlake Carved Pleasure Boat',
    lore: '朱漆雕花木柱撑起飞檐双层游湖楼船，舱内摆设茶案花窗并悬暖黄纱灯，桨声灯影间尽显江南水乡雅趣。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'barge_and_pleasureboat',
    hasUpperPavilion: true,
    propulsionRigType: 'oar_skiff',
    draftDepthM: 0.6,
    hullLengthM: 10.2,
    beamWidthM: 4.2,
    cruiseSpeedMps: 4.2,
    rarityTier: 4,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_silverlake_pleasureboat',
    appearanceSignature: 'sig_c11_vermilion_lake_pavilionboat',
    biomeTags: ['calm_lake', 'lotus_waterway'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.3,
    grid: { sx: 14, sy: 18, sz: 34 },
    declaredPrimitives: 48,
    declaredVertices: 6200,
    tags: ['c11', 'vehicle', 'rivercraft', 'pleasure_boat', 'slow_life'],
    palette: {
      keelDark: 0x3b1d14,
      hullLower: 0x5c2b1e,
      hullMain: 0x7f1d1d,
      hullAlt: 0x991b1b,
      deckPlank: 0xb45309,
      mastWood: 0x78350f,
      sailMain: 0xfef3c7,
      sailStripe: 0xfde68a,
      ropeHemp: 0xd97706,
      trimA: 0x0f766e,
      trimB: 0x15803d,
      metalDark: 0x1e293b,
      metalAccent: 0xfacc15,
      bannerHex: 0x1e3a8a,
      lanternGlow: 0xffe066,
    },
  },
  {
    id: 'c11_veh_catamaran_coral_fishingboat',
    name: '双体捕鱼船',
    nameEn: 'Twin-Hull Coral Outrigger Boat',
    lore: '两具轻木窄浮舟以硬木横梁绑扎连通，斜挂棕榈编织风帆并设活鱼网舱，在浅滩珊瑚礁间穿梭稳如平地。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'catamaran_outrigger',
    propulsionRigType: 'single_mast_lateen',
    draftDepthM: 0.5,
    hullLengthM: 7.5,
    beamWidthM: 4.0,
    cruiseSpeedMps: 6.5,
    rarityTier: 2,
    familyId: 'fam_c11_coastal_craft',
    variantId: 'var_coral_catamaran',
    appearanceSignature: 'sig_c11_twinhull_coral_fisher',
    biomeTags: ['coral_lagoon', 'shallow_shoal'],
    cultureTags: ['kingdom_greyharbor_south', 'concord_emerald_bough'],
    voxelSizeMeters: 0.25,
    grid: { sx: 16, sy: 18, sz: 30 },
    declaredPrimitives: 40,
    declaredVertices: 4800,
    tags: ['c11', 'vehicle', 'seafaring', 'catamaran', 'fishing_boat'],
    palette: {
      keelDark: 0x4a3222,
      hullLower: 0x6b4730,
      hullMain: 0x8c5e3e,
      hullAlt: 0xa8744f,
      deckPlank: 0xca8a04,
      mastWood: 0x713f12,
      sailMain: 0xfef3c7,
      sailStripe: 0xf59e0b,
      ropeHemp: 0xd6d3d1,
      trimA: 0x0d9488,
      trimB: 0x2dd4bf,
      waterWell: 0x0284c7,
      metalDark: 0x334155,
      metalAccent: 0xeab308,
      bannerHex: 0xf43f5e,
      lanternGlow: 0xffb703,
    },
  },
  {
    id: 'c11_veh_canopied_blackawn_ferry',
    name: '乌篷渡客舟',
    nameEn: 'Black-Mat Canopied River Ferry',
    lore: '桐油乌毡竹篾拱篷遮住窄长杉木船身，舱内设干净木板客座，老艄公脚踏木桨稳稳摆渡两岸赶集乡邻。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'canopied_river_skiff',
    propulsionRigType: 'oar_skiff',
    draftDepthM: 0.4,
    hullLengthM: 6.8,
    beamWidthM: 2.0,
    cruiseSpeedMps: 3.6,
    rarityTier: 1,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_blackawn_ferry',
    appearanceSignature: 'sig_c11_blackmat_arched_ferry',
    biomeTags: ['river_crossing', 'water_town'],
    cultureTags: ['kingdom_greyharbor_south', 'kingdom_morningstar'],
    voxelSizeMeters: 0.2,
    grid: { sx: 10, sy: 14, sz: 34 },
    declaredPrimitives: 40,
    declaredVertices: 4600,
    tags: ['c11', 'vehicle', 'rivercraft', 'passenger_ferry', 'slow_life'],
    palette: {
      keelDark: 0x291d16,
      hullLower: 0x443022,
      hullMain: 0x634632,
      hullAlt: 0x7c583f,
      deckPlank: 0x9a6e4e,
      mastWood: 0x573b26,
      sailMain: 0x27272a,
      sailStripe: 0x3f3f46,
      ropeHemp: 0xca8a04,
      trimA: 0xa16207,
      trimB: 0xd6d3d1,
      metalDark: 0x475569,
      metalAccent: 0xd97706,
      bannerHex: 0xb91c1c,
      lanternGlow: 0xffb703,
    },
  },
  {
    id: 'c11_veh_lighthouse_patrol_cutter',
    name: '灯塔巡逻艇',
    nameEn: 'Lighthouse Coastal Patrol Cutter',
    lore: '包铜锐利船首配高耸斜桁快帆，前甲板架设黄铜聚光探照灯与救生软梯，专司暗礁海域夜间引航救援。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'canopied_river_skiff',
    propulsionRigType: 'single_mast_lateen',
    draftDepthM: 0.75,
    hullLengthM: 8.5,
    beamWidthM: 3.0,
    cruiseSpeedMps: 7.6,
    rarityTier: 2,
    familyId: 'fam_c11_coastal_craft',
    variantId: 'var_patrol_cutter',
    appearanceSignature: 'sig_c11_searchlight_patrol_cutter',
    biomeTags: ['reef_channel', 'harbor_entrance'],
    cultureTags: ['kingdom_greyharbor_south'],
    voxelSizeMeters: 0.25,
    grid: { sx: 12, sy: 16, sz: 34 },
    declaredPrimitives: 42,
    declaredVertices: 4900,
    tags: ['c11', 'vehicle', 'seafaring', 'patrol_cutter', 'rescue'],
    palette: {
      keelDark: 0x1e293b,
      hullLower: 0xb45309,
      hullMain: 0x1d4ed8,
      hullAlt: 0xf8fafc,
      deckPlank: 0x9a6b48,
      mastWood: 0x6b4226,
      sailMain: 0xe2e8f0,
      sailStripe: 0xef4444,
      ropeHemp: 0xfde68a,
      trimA: 0xf59e0b,
      trimB: 0x38bdf8,
      metalDark: 0x334155,
      metalAccent: 0xfacc15,
      bannerHex: 0xdc2626,
      lanternGlow: 0xfffbeb,
    },
  },
  {
    id: 'c11_veh_deepwater_salvage_winchship',
    name: '打捞绞盘船',
    nameEn: 'Deepwater Salvage Winch Vessel',
    lore: '宽厚甲板尾部矗立双梁木吊架与铸铁棘轮大绞盘，粗铁链悬着潜水钟与打捞铁爪，稳扎海湾起吊沉船遗物。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'winch_and_paddlewheel',
    propulsionRigType: 'single_mast_lateen',
    draftDepthM: 1.2,
    hullLengthM: 10.5,
    beamWidthM: 4.2,
    cruiseSpeedMps: 4.8,
    rarityTier: 3,
    familyId: 'fam_c11_coastal_craft',
    variantId: 'var_salvage_winchship',
    appearanceSignature: 'sig_c11_gantry_salvage_vessel',
    biomeTags: ['sunken_shoal', 'deep_bay'],
    cultureTags: ['commonwealth_copperanvil', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.3,
    grid: { sx: 14, sy: 18, sz: 35 },
    declaredPrimitives: 48,
    declaredVertices: 5800,
    tags: ['c11', 'vehicle', 'seafaring', 'salvage_ship', 'winch_crane'],
    palette: {
      keelDark: 0x27272a,
      hullLower: 0x3f3f46,
      hullMain: 0x5c4033,
      hullAlt: 0x785543,
      deckPlank: 0x9c7259,
      mastWood: 0x4a3222,
      sailMain: 0x64748b,
      sailStripe: 0xcbd5e1,
      ropeHemp: 0xd97706,
      trimA: 0xb45309,
      trimB: 0xeab308,
      metalDark: 0x1e293b,
      metalAccent: 0xf59e0b,
      bannerHex: 0xc2410c,
      lanternGlow: 0x38bdf8,
    },
  },
  {
    id: 'c11_veh_steam_paddlewheel_riverboat',
    name: '蒸汽明轮船',
    nameEn: 'Steam Paddlewheel River Packet',
    lore: '黄铜锅炉驱动两侧赤红大明轮拍水前行，高耸黑铁烟囱吐出白汽，双层客舱宽敞明亮逆流航速依旧稳定。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'winch_and_paddlewheel',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 0.9,
    hullLengthM: 11.4,
    beamWidthM: 4.8,
    cruiseSpeedMps: 6.6,
    rarityTier: 4,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_steam_paddlewheeler',
    appearanceSignature: 'sig_c11_brassboiler_paddlewheeler',
    biomeTags: ['broad_river', 'harbor_anchorage'],
    cultureTags: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.3,
    grid: { sx: 16, sy: 18, sz: 38 },
    declaredPrimitives: 48,
    declaredVertices: 6200,
    tags: ['c11', 'vehicle', 'rivercraft', 'steam_paddlewheel', 'passenger'],
    palette: {
      keelDark: 0x1e293b,
      hullLower: 0x7f1d1d,
      hullMain: 0xf1f5f9,
      hullAlt: 0xcbd5e1,
      deckPlank: 0x855231,
      mastWood: 0x5c3820,
      sailMain: 0xf8fafc,
      sailStripe: 0xe2e8f0,
      ropeHemp: 0xb45309,
      trimA: 0x0f766e,
      trimB: 0x1d4ed8,
      metalDark: 0x0f172a,
      metalAccent: 0xeab308,
      bannerHex: 0xdc2626,
      lanternGlow: 0xffe066,
    },
  },
]);
