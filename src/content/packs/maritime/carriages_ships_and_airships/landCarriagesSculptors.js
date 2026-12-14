/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/landCarriagesSculptors.js
 * Group 1 (10 Land Merchant Wagons, Noble Carriages, Stagecoaches & Mountain Sleds)
 * for Round C11 `pack_c11_carriages_ships_and_airships`.
 *
 * Every carriage/sled uses stepped octagonal spoked wheels or brass-shod runners
 * grounded flush at y = 0, exposes >= 13 distinct RGB colors, and has 0 floating voxels.
 */

import { VehicleVoxelVolume } from './vehicleVoxelEngine.js';

export function sculptLandCarriageOrSled(spec) {
  const maxChan = spec.category === 'vessel' ? 3 : 2;
  const vol = new VehicleVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    maxChan,
    0
  );
  const p = spec.palette;
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const cx = vol.cx;
  const cz = vol.cz;
  const arch = spec.sculptArchetype;

  if (arch === 'runner_dog_sled') {
    // Twin curved hardwood runners with brass bottom shoeing grounded on y = 0
    vol.box(2, 0, 2, 3, 0, maxZ - 3, p.metalAccent, 2, 1);
    vol.box(maxX - 3, 0, 2, maxX - 2, 0, maxZ - 3, p.metalAccent, 2, 2);
    vol.box(2, 1, 2, 3, 2, maxZ - 2, p.woodDark, 1, 3);
    vol.box(maxX - 3, 1, 2, maxX - 2, 2, maxZ - 2, p.woodDark, 1, 4);
    // Upturned prow runner tips + vertical mortise struts + slatted cargo bed
    vol.box(2, 2, maxZ - 3, 3, 5, maxZ - 1, p.woodWarm, 1, 5);
    vol.box(maxX - 3, 2, maxZ - 3, maxX - 2, 5, maxZ - 1, p.woodWarm, 1, 6);
    for (const sz of [4, 10, 16, 21]) {
      vol.box(2, 2, sz, maxX - 2, 4, sz + 1, p.woodMid, 1, sz);
    }
    vol.box(2, 4, 3, maxX - 2, 5, maxZ - 4, [p.woodLight, p.woodWarm], 1, 10);
    // Fur-lined cargo & passenger basket + rear driver handlebar + supplies + lantern
    vol.box(3, 6, 6, maxX - 3, 8, maxZ - 6, [p.trimA, p.trimB, p.canopyA], 1, 11);
    vol.box(3, 6, 3, 3, 11, 6, p.woodDark, 1, 12);
    vol.box(maxX - 3, 6, 3, maxX - 3, 11, 6, p.woodDark, 1, 13);
    vol.box(2, 10, 3, maxX - 2, 11, 4, p.metalDark, 2, 14);
    vol.box(4, 8, 13, cx, 10, 18, p.canopyB, 1, 15);
    vol.box(cx + 1, 8, 13, maxX - 4, 10, 18, p.cargoSack, 1, 16);
    vol.box(maxX - 3, 6, maxZ - 5, maxX - 2, 9, maxZ - 4, p.lanternGlow, maxChan, 17);
    vol.set(cx, 6, maxZ - 4, p.bannerRed, 1);
    return vol;
  }

  if (arch === 'two_wheel_mail_gig') {
    // Tall single-axle octagonal wheels + iron axle + light mail box + driver bench + brass post horn
    const r = 5;
    vol.stampOctagonalWheelX(1, 2, cz, r, p.metalDark, p.woodWarm, p.metalAccent);
    vol.stampOctagonalWheelX(maxX - 2, maxX - 1, cz, r, p.metalDark, p.woodWarm, p.metalAccent);
    vol.box(1, r, cz - 1, maxX - 1, r + 1, cz + 1, p.metalDark, 2, 1);
    // Carriage bed + twin forward horse shafts supported by front rest prop grounded to y=0
    vol.box(3, r + 1, 4, maxX - 3, r + 2, maxZ - 6, [p.woodDark, p.woodMid], 1, 2);
    vol.box(3, r + 1, maxZ - 6, 4, r + 2, maxZ - 1, p.woodWarm, 1, 3);
    vol.box(maxX - 4, r + 1, maxZ - 6, maxX - 3, r + 2, maxZ - 1, p.woodWarm, 1, 4);
    // Waxed rear mail chest with brass lock + cushioned driver seat + post horn & lantern
    vol.box(3, r + 3, 4, maxX - 3, r + 7, cz, [p.canopyA, p.canopyB], 1, 5);
    vol.box(cx - 1, r + 5, 3, cx + 1, r + 6, 4, p.metalAccent, 2, 6);
    vol.box(3, r + 3, cz + 1, maxX - 3, r + 5, cz + 5, [p.trimA, p.trimB], 1, 7);
    vol.box(3, r + 5, cz + 1, maxX - 3, r + 8, cz + 2, p.woodLight, 1, 8);
    vol.box(2, r + 6, cz + 3, 3, r + 8, cz + 4, p.lanternGlow, maxChan, 9);
    vol.box(maxX - 3, r + 6, cz + 2, maxX - 2, r + 7, cz + 4, p.bannerRed, 1, 10);
    vol.set(cx, r + 8, 6, p.cargoSack, 1);
    return vol;
  }

  // Four-wheeled wagons, coaches, armored ore cart, potion cart & painted caravan
  const rRear = arch === 'noble_gilded_coach' ? 4 : 3;
  const rFront = 3;
  const zRear = 6;
  const zFront = maxZ - 7;

  vol.stampOctagonalWheelX(1, 2, zRear, rRear, p.metalDark, p.woodWarm, p.metalAccent);
  vol.stampOctagonalWheelX(maxX - 2, maxX - 1, zRear, rRear, p.metalDark, p.woodWarm, p.metalAccent);
  vol.stampOctagonalWheelX(1, 2, zFront, rFront, p.metalDark, p.woodWarm, p.metalAccent);
  vol.stampOctagonalWheelX(maxX - 2, maxX - 1, zFront, rFront, p.metalDark, p.woodWarm, p.metalAccent);

  // Leaf-spring axles & main timber/iron chassis deck
  vol.box(1, rRear, zRear - 1, maxX - 1, rRear + 1, zRear + 1, p.metalDark, 2, 1);
  vol.box(1, rFront, zFront - 1, maxX - 1, rFront + 1, zFront + 1, p.metalDark, 2, 2);
  const deckY = Math.max(rRear, rFront) + 1;
  vol.box(3, rFront + 1, zRear - 2, maxX - 3, deckY + 1, zFront + 2, [p.woodDark, p.woodMid], 1, 3);

  // Front draft shafts & driver footboard
  vol.box(4, deckY, zFront + 2, 5, deckY + 1, maxZ - 1, p.woodWarm, 1, 4);
  vol.box(maxX - 5, deckY, zFront + 2, maxX - 4, deckY + 1, maxZ - 1, p.woodWarm, 1, 5);
  vol.box(3, deckY + 2, zFront - 1, maxX - 3, deckY + 4, zFront + 2, [p.trimA, p.woodLight], 1, 6);

  if (arch === 'arched_canvas_wagon') {
    // Timber sideboards + cargo crates + ribbed arched oilcloth canopy + rear spare wheel & storm lamp
    vol.box(3, deckY + 2, 3, maxX - 3, deckY + 5, zFront - 2, [p.woodWarm, p.woodLight], 1, 7);
    vol.box(4, deckY + 5, 5, maxX - 4, deckY + 7, zFront - 4, [p.cargoSack, p.trimB], 1, 8);
    vol.box(3, deckY + 5, 3, maxX - 3, deckY + 10, zFront - 2, [p.canopyA, p.canopyB], 1, 9);
    vol.box(4, deckY + 10, 4, maxX - 4, deckY + 11, zFront - 3, [p.canopyB, p.trimA], 1, 10);
    vol.box(2, deckY + 4, zFront, 3, deckY + 6, zFront + 1, p.lanternGlow, maxChan, 11);
    vol.box(cx - 2, deckY + 3, 2, cx + 2, deckY + 6, 3, p.bannerRed, 1, 12);
    vol.box(2, deckY + 3, 8, 3, deckY + 5, 11, p.trimB, 1, 13);
    vol.box(maxX - 3, deckY + 3, 8, maxX - 2, deckY + 5, 11, p.cargoSack, 1, 14);
    vol.box(3, deckY + 6, 6, maxX - 3, deckY + 7, 7, p.metalAccent, 2, 15);
  } else if (arch === 'noble_gilded_coach') {
    // Lacquered ebony cabin + crystal side windows + gilded brass corner scrolls + roof luggage trunk
    vol.box(3, deckY + 2, 5, maxX - 3, deckY + 10, zFront - 3, [p.canopyA, p.woodDark], 1, 7);
    vol.box(3, deckY + 5, 8, maxX - 3, deckY + 8, 12, p.trimB, 2, 8);
    vol.box(3, deckY + 2, 5, 4, deckY + 10, 6, p.metalAccent, 2, 9);
    vol.box(maxX - 4, deckY + 2, 5, maxX - 3, deckY + 10, 6, p.metalAccent, 2, 10);
    vol.box(4, deckY + 10, 6, maxX - 4, deckY + 11, zFront - 4, p.canopyB, 1, 11);
    vol.box(5, deckY + 11, 7, maxX - 5, deckY + 13, 12, [p.cargoSack, p.bannerRed], 1, 12);
    vol.box(2, deckY + 7, zFront - 3, 3, deckY + 9, zFront - 2, p.lanternGlow, maxChan, 13);
    vol.box(maxX - 3, deckY + 7, zFront - 3, maxX - 2, deckY + 9, zFront - 2, p.lanternGlow, maxChan, 14);
  } else if (arch === 'armored_ore_cart') {
    // Riveted forged-iron hopper + gleaming ore chunks & crystals + double rear latch pins
    vol.box(3, deckY + 2, 3, maxX - 3, deckY + 7, zFront - 1, [p.canopyA, p.metalDark], 2, 7);
    vol.box(4, deckY + 6, 5, maxX - 4, deckY + 9, zFront - 3, [p.trimA, p.trimB, p.cargoSack], 1, 8);
    vol.box(5, deckY + 8, 7, maxX - 5, deckY + 10, 11, [p.canopyB, p.bannerRed], 2, 9);
    vol.box(3, deckY + 4, 2, maxX - 3, deckY + 5, 3, p.metalAccent, 2, 10);
    vol.box(2, deckY + 5, zFront, 3, deckY + 7, zFront + 1, p.lanternGlow, maxChan, 11);
  } else {
    // 'vending_and_troupe_caravan' (stagecoach, outing cart, potion vending wagon, painted troupe caravan)
    vol.box(3, deckY + 2, 4, maxX - 3, deckY + 9, zFront - 2, [p.canopyA, p.canopyB, p.woodLight], 1, 7);
    // Side awning / bottle display shelf / painted arched window + rear step-ladder
    vol.box(2, deckY + 5, 7, 3, deckY + 8, 13, [p.trimA, p.trimB, p.bannerRed], 1, 8);
    vol.box(maxX - 3, deckY + 5, 7, maxX - 2, deckY + 8, 13, [p.trimB, p.metalAccent], 2, 9);
    vol.box(4, deckY + 9, 4, maxX - 4, deckY + 11, zFront - 2, [p.woodWarm, p.canopyB], 1, 10);
    vol.box(5, deckY + 11, 6, 6, deckY + 13, 7, p.metalDark, 2, 11);
    vol.box(cx - 2, 1, 2, cx + 2, deckY + 2, 4, p.woodDark, 1, 12);
    vol.box(2, deckY + 7, zFront - 2, 3, deckY + 9, zFront - 1, p.lanternGlow, maxChan, 13);
    vol.box(5, deckY + 9, 10, maxX - 5, deckY + 11, 14, p.cargoSack, 1, 14);
  }

  return vol;
}

export const LAND_CARRIAGES_SPECS = Object.freeze([
  {
    id: 'c11_veh_arched_merchant_wagon',
    name: '拱篷行商车',
    nameEn: 'Four-Wheel Arched Merchant Wagon',
    lore: '四只包铁八角木轮承托宽敞橡木货厢，曲木肋骨撑起防雨厚油布拱篷，车尾挂着风灯与备用木轴。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'arched_canvas_wagon',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_land_caravan',
    variantId: 'var_arched_merchant_wagon',
    appearanceSignature: 'sig_c11_oilcloth_merchant_wagon',
    biomeTags: ['trade_highway', 'pastoral_plain'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.14,
    grid: { sx: 18, sy: 18, sz: 28 },
    declaredPrimitives: 42,
    declaredVertices: 4800,
    tags: ['c11', 'vehicle', 'land_carriage', 'merchant_wagon', 'caravan'],
    palette: {
      woodDark: 0x4a2e1b,
      woodMid: 0x6b4226,
      woodWarm: 0x855231,
      woodLight: 0xa16207,
      metalDark: 0x334155,
      metalAccent: 0xd97706,
      canopyA: 0xe7e5e4,
      canopyB: 0xd6d3d1,
      trimA: 0x15803d,
      trimB: 0xb45309,
      cargoSack: 0xca8a04,
      bannerRed: 0xb91c1c,
      lanternGlow: 0xffb703,
    },
  },
  {
    id: 'c11_veh_gilded_noble_carriage',
    name: '鎏金贵族车',
    nameEn: 'Crown Gilded Noble Coach',
    lore: '烤漆乌木轿厢四角镶嵌鎏金铜饰与水晶侧窗，减震钢板弹簧悬吊丝绒软座，车顶行李栏捆着皮箱。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'noble_gilded_coach',
    rarityTier: 4,
    guildRank: 'B',
    familyId: 'fam_c11_noble_coach',
    variantId: 'var_gilded_noble_coach',
    appearanceSignature: 'sig_c11_ebony_gilded_coach',
    biomeTags: ['capital_boulevard', 'royal_estate'],
    cultureTags: ['kingdom_morningstar'],
    voxelSizeMeters: 0.14,
    grid: { sx: 18, sy: 20, sz: 28 },
    declaredPrimitives: 44,
    declaredVertices: 5000,
    tags: ['c11', 'vehicle', 'land_carriage', 'noble_coach', 'royal'],
    palette: {
      woodDark: 0x1c1917,
      woodMid: 0x292524,
      woodWarm: 0x44403c,
      woodLight: 0x78350f,
      metalDark: 0x334155,
      metalAccent: 0xfacc15,
      canopyA: 0x1e1b4b,
      canopyB: 0x312e81,
      trimA: 0x991b1b,
      trimB: 0xbae6fd,
      cargoSack: 0x7c2d12,
      bannerRed: 0xdc2626,
      lanternGlow: 0xffe066,
    },
  },
  {
    id: 'c11_veh_double_row_stagecoach',
    name: '驿路客运车',
    nameEn: 'Twin-Bench Post Stagecoach',
    lore: '加长白蜡木底盘设前后双排对坐软垫长椅，两侧垂下卷帘防风皮布，车夫高座下暗藏驿站铁皮邮箱。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'vending_and_troupe_caravan',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_land_caravan',
    variantId: 'var_post_stagecoach',
    appearanceSignature: 'sig_c11_twinbench_stagecoach',
    biomeTags: ['trade_highway', 'crossroad_inn'],
    cultureTags: ['kingdom_morningstar', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.14,
    grid: { sx: 18, sy: 19, sz: 28 },
    declaredPrimitives: 44,
    declaredVertices: 4800,
    tags: ['c11', 'vehicle', 'land_carriage', 'stagecoach', 'passenger'],
    palette: {
      woodDark: 0x451a03,
      woodMid: 0x6b4226,
      woodWarm: 0x92400e,
      woodLight: 0xb45309,
      metalDark: 0x1e293b,
      metalAccent: 0xeab308,
      canopyA: 0x7f1d1d,
      canopyB: 0x991b1b,
      trimA: 0xd97706,
      trimB: 0xfef3c7,
      cargoSack: 0x57534e,
      bannerRed: 0x1d4ed8,
      lanternGlow: 0xff9f1c,
    },
  },
  {
    id: 'c11_veh_dwarven_armored_orecart',
    name: '铁甲运矿车',
    nameEn: 'Copperanvil Armored Ore Wagon',
    lore: '厚锻铁板铆接而成的矮重型四轮矿车，宽幅铸铁车轮耐受碎石陡坡，后挡板设双插销便于倾卸原矿。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'armored_ore_cart',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_heavy_wagon',
    variantId: 'var_armored_orecart',
    appearanceSignature: 'sig_c11_riveted_iron_orecart',
    biomeTags: ['quarry_road', 'forge_highland'],
    cultureTags: ['commonwealth_copperanvil'],
    voxelSizeMeters: 0.13,
    grid: { sx: 16, sy: 16, sz: 24 },
    declaredPrimitives: 38,
    declaredVertices: 2800,
    tags: ['c11', 'vehicle', 'land_carriage', 'ore_wagon', 'dwarven_forge'],
    palette: {
      woodDark: 0x3b281c,
      woodMid: 0x523a28,
      woodWarm: 0x6b4c35,
      woodLight: 0x8c6244,
      metalDark: 0x334155,
      metalAccent: 0xd97706,
      canopyA: 0x475569,
      canopyB: 0x38bdf8,
      trimA: 0x78716c,
      trimB: 0xa8a29e,
      cargoSack: 0xb45309,
      bannerRed: 0xf59e0b,
      lanternGlow: 0xffae42,
    },
  },
  {
    id: 'c11_veh_birch_carved_outing_cart',
    name: '白桦游春车',
    nameEn: 'Carved Birch Blossom Outing Cart',
    lore: '浅色白桦木镂刻藤蔓花纹的敞篷轻便马车，遮阳绸伞罩着藤编茶篮软座，行驶林间小径轻巧无声。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'vending_and_troupe_caravan',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_noble_coach',
    variantId: 'var_birch_outing_cart',
    appearanceSignature: 'sig_c11_birch_canopy_phaeton',
    biomeTags: ['birch_woodland', 'meadow_lane'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.13,
    grid: { sx: 16, sy: 18, sz: 24 },
    declaredPrimitives: 40,
    declaredVertices: 2900,
    tags: ['c11', 'vehicle', 'land_carriage', 'outing_cart', 'slow_life'],
    palette: {
      woodDark: 0x5c4033,
      woodMid: 0xd6d3d1,
      woodWarm: 0xe7e5e4,
      woodLight: 0xf5f5f4,
      metalDark: 0x475569,
      metalAccent: 0xd4a348,
      canopyA: 0xd1fae5,
      canopyB: 0x6ee7b7,
      trimA: 0x15803d,
      trimB: 0xfbcfe8,
      cargoSack: 0xd97706,
      bannerRed: 0xf43f5e,
      lanternGlow: 0xfef08a,
    },
  },
  {
    id: 'c11_veh_northern_dog_timber_sled',
    name: '北境犬拉橇',
    nameEn: 'Northland Timber Runner Dog Sled',
    lore: '蒸汽弯折硬木长滑撬底包光滑黄铜片，榫卯围栏内铺着厚实毛皮与干粮袋，雪原疾行轻快稳当。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'runner_dog_sled',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_winter_sled',
    variantId: 'var_northland_dogsled',
    appearanceSignature: 'sig_c11_brassrunner_dogsled',
    biomeTags: ['snowfield_pass', 'pine_taiga'],
    cultureTags: ['marches_ironthorn'],
    voxelSizeMeters: 0.11,
    grid: { sx: 14, sy: 13, sz: 26 },
    declaredPrimitives: 32,
    declaredVertices: 2400,
    tags: ['c11', 'vehicle', 'winter_sled', 'dog_sled', 'northland'],
    palette: {
      woodDark: 0x4a2e1b,
      woodMid: 0x6b4226,
      woodWarm: 0x855231,
      woodLight: 0xa16207,
      metalDark: 0x334155,
      metalAccent: 0xd97706,
      canopyA: 0xf5f5f4,
      canopyB: 0xa8a29e,
      trimA: 0x78350f,
      trimB: 0xd6d3d1,
      cargoSack: 0x1e3a8a,
      bannerRed: 0xdc2626,
      lanternGlow: 0xffb703,
    },
  },
  {
    id: 'c11_veh_ironthorn_heavy_caisson',
    name: '重装补给车',
    nameEn: 'Ironthorn Heavy Supply Caisson',
    lore: '双轴加固铁箍木轮托起包铁密封粮械厢，侧面挂载铁锹撬棍与防潮水桶，泥泞边道亦能稳步通行。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'arched_canvas_wagon',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_heavy_wagon',
    variantId: 'var_ironthorn_caisson',
    appearanceSignature: 'sig_c11_ironbound_supply_caisson',
    biomeTags: ['frontier_march', 'mud_gorge'],
    cultureTags: ['marches_ironthorn', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.14,
    grid: { sx: 18, sy: 18, sz: 28 },
    declaredPrimitives: 42,
    declaredVertices: 4800,
    tags: ['c11', 'vehicle', 'land_carriage', 'heavy_caisson', 'logistics'],
    palette: {
      woodDark: 0x3b2416,
      woodMid: 0x573622,
      woodWarm: 0x70462c,
      woodLight: 0x8c5838,
      metalDark: 0x1e293b,
      metalAccent: 0xb45309,
      canopyA: 0x4b5563,
      canopyB: 0x6b7280,
      trimA: 0x3f6212,
      trimB: 0x92400e,
      cargoSack: 0xd6d3d1,
      bannerRed: 0x991b1b,
      lanternGlow: 0xff9f1c,
    },
  },
  {
    id: 'c11_veh_roving_potion_vending_cart',
    name: '药剂售货车',
    nameEn: 'Roving Apothecary Vending Wagon',
    lore: '侧壁翻开即成售货木台的流动药草篷车，分层格架稳扣各色玻璃药瓶，檐角铜铃随车辙清脆摇响。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'vending_and_troupe_caravan',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_land_caravan',
    variantId: 'var_potion_vending_cart',
    appearanceSignature: 'sig_c11_apothecary_bottle_wagon',
    biomeTags: ['market_square', 'herbal_fen'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.14,
    grid: { sx: 18, sy: 19, sz: 28 },
    declaredPrimitives: 44,
    declaredVertices: 4900,
    tags: ['c11', 'vehicle', 'land_carriage', 'potion_wagon', 'merchant'],
    palette: {
      woodDark: 0x3b281c,
      woodMid: 0x5c3e2b,
      woodWarm: 0x785238,
      woodLight: 0x9a6b48,
      metalDark: 0x334155,
      metalAccent: 0xeab308,
      canopyA: 0x065f46,
      canopyB: 0x047857,
      trimA: 0x38bdf8,
      trimB: 0xc084fc,
      cargoSack: 0xd97706,
      bannerRed: 0xf43f5e,
      lanternGlow: 0x5eead4,
    },
  },
  {
    id: 'c11_veh_painted_troupe_caravan',
    name: '彩绘巡演篷车',
    nameEn: 'Painted Travelling Troupe Caravan',
    lore: '杉木厢板手绘暖金星月花纹并开小圆拱窗，尾部设折叠木阶梯与琴箱挂架，驻车生火便是温馨宿营屋。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'vending_and_troupe_caravan',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_land_caravan',
    variantId: 'var_painted_troupe_caravan',
    appearanceSignature: 'sig_c11_starmoon_painted_vardo',
    biomeTags: ['festival_meadow', 'river_road'],
    cultureTags: ['neutral_steppe_nomad_khanate', 'kingdom_morningstar'],
    voxelSizeMeters: 0.14,
    grid: { sx: 18, sy: 19, sz: 28 },
    declaredPrimitives: 44,
    declaredVertices: 4900,
    tags: ['c11', 'vehicle', 'land_carriage', 'troupe_caravan', 'camp_wagon'],
    palette: {
      woodDark: 0x451a03,
      woodMid: 0x7c2d12,
      woodWarm: 0x9a3412,
      woodLight: 0xd97706,
      metalDark: 0x334155,
      metalAccent: 0xfacc15,
      canopyA: 0x7e22ce,
      canopyB: 0x0284c7,
      trimA: 0x16a34a,
      trimB: 0xfef08a,
      cargoSack: 0xb45309,
      bannerRed: 0xe11d48,
      lanternGlow: 0xffb703,
    },
  },
  {
    id: 'c11_veh_single_axle_mail_gig',
    name: '轻便邮递车',
    nameEn: 'Single-Axle Express Mail Gig',
    lore: '高幅八角辐条双轮配轻巧单人驾驶座，后置上锁防水桐油信件木箱与铜号角，专为乡间急件飞驰设计。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'two_wheel_mail_gig',
    rarityTier: 1,
    guildRank: 'E',
    familyId: 'fam_c11_light_cart',
    variantId: 'var_express_mail_gig',
    appearanceSignature: 'sig_c11_singleaxle_post_gig',
    biomeTags: ['country_lane', 'trade_highway'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.12,
    grid: { sx: 16, sy: 16, sz: 22 },
    declaredPrimitives: 32,
    declaredVertices: 2600,
    tags: ['c11', 'vehicle', 'land_carriage', 'mail_gig', 'courier'],
    palette: {
      woodDark: 0x4a2e1b,
      woodMid: 0x6b4226,
      woodWarm: 0x855231,
      woodLight: 0xb45309,
      metalDark: 0x334155,
      metalAccent: 0xfacc15,
      canopyA: 0x166534,
      canopyB: 0x15803d,
      trimA: 0x991b1b,
      trimB: 0xfef3c7,
      cargoSack: 0xd97706,
      bannerRed: 0xdc2626,
      lanternGlow: 0xffae42,
    },
  },
]);
