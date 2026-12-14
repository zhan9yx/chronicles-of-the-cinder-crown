/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/landCarriagesSculptors.js
 * Group 1 (10 Land Merchant Wagons, Noble Carriages, Stagecoaches & Mountain Sleds)
 * for Round C11 + Resculpt Wave R2-08 `pack_c11_carriages_ships_and_airships`.
 *
 * V2 craft highlights:
 * - Hollowed open-quadrant spoked wood-and-iron wheels or curved brass-shod runners
 *   grounded flush at y = 0 (voxelSizeMeters 0.030-0.034m).
 * - Curved bentwood-rib tarpaulin canopies with raised folds, carved recessed cabin window
 *   lattices, front hanging coach lanterns, and forward draft shafts.
 * - >= 13 distinct RGB colors, 0 random hash noise, and 0 pre-prune floating voxels.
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
    const rxL0 = 3;
    const rxL1 = 4;
    const rxR0 = maxX - 4;
    const rxR1 = maxX - 3;
    vol.box(rxL0, 0, 3, rxL1, 0, maxZ - 6, p.metalAccent, 2);
    vol.box(rxR0, 0, 3, rxR1, 0, maxZ - 6, p.metalAccent, 2);
    vol.box(rxL0, 1, 2, rxL1, 2, maxZ - 5, p.woodDark, 1);
    vol.box(rxR0, 1, 2, rxR1, 2, maxZ - 5, p.woodDark, 1);

    for (let s = 0; s < 4; s += 1) {
      const sy = 2 + s * 2;
      const sz = maxZ - 5 + s;
      vol.box(rxL0, sy, sz, rxL1, sy + 2, sz, p.woodWarm, 1);
      vol.box(rxR0, sy, sz, rxR1, sy + 2, sz, p.woodWarm, 1);
    }
    vol.box(rxL0, 9, maxZ - 2, rxR1, 10, maxZ - 1, p.metalDark, 2);

    for (const sz of [6, 14, 22, 30, 37]) {
      if (sz < maxZ - 7) {
        vol.box(rxL0, 3, sz, rxL1, 6, sz + 1, p.woodMid, 1);
        vol.box(rxR0, 3, sz, rxR1, 6, sz + 1, p.woodMid, 1);
        vol.box(rxL0, 5, sz, rxR1, 6, sz + 1, p.woodMid, 1);
      }
    }
    vol.box(rxL0, 6, 4, rxR1, 6, maxZ - 5, p.woodLight, 1);
    vol.box(rxL0, 7, 4, rxR1, 7, maxZ - 5, p.woodWarm, 1);

    vol.box(rxL0, 8, 8, rxL0, 11, maxZ - 6, p.woodWarm, 1);
    vol.box(rxR1, 8, 8, rxR1, 11, maxZ - 6, p.woodWarm, 1);
    vol.box(rxL0 + 1, 8, 9, rxR1 - 1, 10, 22, p.canopyA, 1);
    vol.box(rxL0 + 1, 11, 11, cx, 13, 21, p.canopyB, 1);
    vol.box(cx + 1, 11, 11, rxR1 - 1, 12, 21, p.trimB, 1);
    vol.box(cx + 1, 8, 23, rxR1 - 1, 12, 34, p.cargoSack, 1);
    vol.box(rxL0 + 1, 8, 23, cx, 11, 34, p.trimA, 1);

    vol.box(rxL0, 8, 4, rxL1, 16, 5, p.woodDark, 1);
    vol.box(rxR0, 8, 4, rxR1, 16, 5, p.woodDark, 1);
    vol.box(rxL0, 15, 4, rxR1, 16, 5, p.metalDark, 2);
    vol.stampHangingLantern(rxR1 + 1, 11, maxZ - 7, p.metalDark, p.lanternGlow, maxChan, -1, 0);
    vol.box(rxL0, 12, 6, rxL0, 14, 8, p.bannerRed, 1);
    return vol;
  }

  if (arch === 'two_wheel_mail_gig') {
    const r = 5;
    vol.stampSpokedWheelX(2, 2, cz - 2, r, p.metalDark, p.woodDark, p.woodWarm, p.metalAccent);
    vol.stampSpokedWheelX(maxX - 2, maxX - 2, cz - 2, r, p.metalDark, p.woodDark, p.woodWarm, p.metalAccent);
    vol.box(2, r, cz - 3, maxX - 2, r + 1, cz - 1, p.metalDark, 2);

    const bedY = r + 1;
    vol.box(4, bedY, 5, maxX - 4, bedY + 1, maxZ - 8, p.woodMid, 1);
    vol.box(4, bedY, 5, maxX - 4, bedY, 8, p.woodDark, 1);
    vol.box(5, bedY, maxZ - 8, 6, bedY + 1, maxZ - 2, p.woodWarm, 1);
    vol.box(maxX - 6, bedY, maxZ - 8, maxX - 5, bedY + 1, maxZ - 2, p.woodWarm, 1);
    vol.box(cx - 1, 0, maxZ - 9, cx, bedY, maxZ - 8, p.metalDark, 2);

    vol.box(5, bedY + 2, 6, maxX - 5, bedY + 5, cz - 1, p.canopyA, 1);
    vol.box(5, bedY + 6, 6, maxX - 5, bedY + 6, cz - 1, p.canopyB, 1);
    vol.box(cx - 1, bedY + 3, 5, cx + 1, bedY + 5, 6, p.metalAccent, 2);

    vol.box(5, bedY + 2, cz, maxX - 5, bedY + 3, cz + 4, p.trimA, 1);
    vol.box(5, bedY + 4, cz, maxX - 5, bedY + 4, cz + 4, p.trimB, 1);
    vol.box(5, bedY + 5, cz, maxX - 5, bedY + 7, cz + 1, p.woodLight, 1);
    vol.box(maxX - 5, bedY + 4, cz + 2, maxX - 4, bedY + 5, cz + 4, p.metalAccent, 2);
    vol.box(6, bedY + 7, 7, cx + 1, bedY + 8, 10, p.cargoSack, 1);
    vol.box(4, bedY + 4, 7, 4, bedY + 6, 9, p.bannerRed, 1);
    vol.stampHangingLantern(4, bedY + 5, cz + 1, p.metalDark, p.lanternGlow, maxChan, 1, 0);
    return vol;
  }

  // Four-wheeled wagons, gilded noble coach, armored ore cart, outing cart, potion wagon & troupe caravan
  const isCompactProp = spec.category === 'prop';
  const rRear = isCompactProp ? 4 : arch === 'noble_gilded_coach' ? 6 : 5;
  const rFront = isCompactProp ? 4 : 5;
  const zRear = isCompactProp ? 7 : 9;
  const zFront = isCompactProp ? maxZ - 8 : maxZ - 11;
  const wThick = isCompactProp ? 0 : 1;

  vol.stampSpokedWheelX(2, 2 + wThick, zRear, rRear, p.metalDark, p.woodDark, p.woodWarm, p.metalAccent);
  vol.stampSpokedWheelX(maxX - 2 - wThick, maxX - 2, zRear, rRear, p.metalDark, p.woodDark, p.woodWarm, p.metalAccent);
  vol.stampSpokedWheelX(2, 2 + wThick, zFront, rFront, p.metalDark, p.woodDark, p.woodWarm, p.metalAccent);
  vol.stampSpokedWheelX(maxX - 2 - wThick, maxX - 2, zFront, rFront, p.metalDark, p.woodDark, p.woodWarm, p.metalAccent);

  vol.box(2, rRear, zRear - 1, maxX - 2, rRear + 1, zRear + 1, p.metalDark, 2);
  vol.box(2, rFront, zFront - 1, maxX - 2, rFront + 1, zFront + 1, p.metalDark, 2);
  const deckY = Math.max(rRear, rFront) + 1;
  vol.box(4, rFront + 1, zRear - 2, maxX - 4, deckY + 1, zFront + 2, p.woodMid, 1);
  vol.box(4, deckY, 4, maxX - 4, deckY + 1, 7, p.woodDark, 1);

  const shaftIn = isCompactProp ? 5 : 7;
  vol.box(shaftIn, deckY, zFront + 2, shaftIn + 1, deckY + 1, maxZ - 2, p.woodWarm, 1);
  vol.box(maxX - shaftIn - 1, deckY, zFront + 2, maxX - shaftIn, deckY + 1, maxZ - 2, p.woodWarm, 1);
  vol.box(shaftIn, deckY, zFront + 3, maxX - shaftIn, deckY + 1, zFront + 4, p.metalDark, 2);
  vol.box(4, deckY + 2, zFront - 1, maxX - 4, deckY + 4, zFront + 2, p.woodLight, 1);
  vol.box(5, deckY + 4, zFront, maxX - 5, deckY + 4, zFront + 2, p.trimA, 1);

  if (arch === 'arched_canvas_wagon') {
    vol.box(4, deckY + 2, 4, maxX - 4, deckY + 5, zFront - 2, p.woodWarm, 1);
    vol.box(5, deckY + 5, 4, cx - 1, deckY + 7, 8, p.cargoSack, 1);
    vol.box(cx, deckY + 5, 4, maxX - 5, deckY + 7, 8, p.trimB, 1);

    vol.stampArchedRibCanopy(
      4,
      maxX - 4,
      deckY + 5,
      6,
      zFront - 2,
      6,
      p.canopyA,
      p.canopyB,
      p.woodDark,
      7
    );
    vol.box(3, deckY + 3, 12, 3, deckY + 4, 18, p.metalAccent, 2);
    vol.box(maxX - 3, deckY + 3, 12, maxX - 3, deckY + 4, 18, p.bannerRed, 1);
    vol.stampHangingLantern(3, deckY + 5, zFront, p.metalDark, p.lanternGlow, maxChan, 1, 0);
  } else if (arch === 'noble_gilded_coach') {
    const cabZ0 = 6;
    const cabZ1 = zFront - 3;
    const cabTop = deckY + 10;
    vol.box(4, deckY + 2, cabZ0, maxX - 4, cabTop, cabZ1, p.canopyA, 1);
    vol.box(4, deckY + 2, cabZ0, maxX - 4, deckY + 3, cabZ1, p.woodDark, 1);

    const winMidZ = Math.round((cabZ0 + cabZ1) * 0.5);
    vol.stampWindowLatticeX(4, -1, winMidZ, deckY + 4, 5, 5, p.metalAccent, p.trimB, 2);
    vol.stampWindowLatticeX(maxX - 4, 1, winMidZ, deckY + 4, 5, 5, p.metalAccent, p.trimB, 2);

    for (const [px, pz] of [
      [4, cabZ0],
      [maxX - 4, cabZ0],
      [4, cabZ1],
      [maxX - 4, cabZ1],
    ]) {
      vol.box(px, deckY + 2, pz, px, cabTop + 1, pz, p.metalAccent, 2);
    }
    vol.box(3, cabTop, cabZ0 - 1, maxX - 3, cabTop + 1, cabZ1 + 1, p.canopyB, 1);
    vol.box(6, cabTop + 2, cabZ0 + 2, maxX - 6, cabTop + 3, cabZ0 + 8, p.cargoSack, 1);
    vol.box(6, cabTop + 2, cabZ0 + 9, maxX - 6, cabTop + 3, cabZ1 - 2, p.trimA, 1);
    vol.box(cx - 2, deckY + 5, cabZ0 - 1, cx + 2, deckY + 7, cabZ0 - 1, p.bannerRed, 1);

    vol.stampHangingLantern(3, deckY + 8, cabZ1, p.metalAccent, p.lanternGlow, maxChan, 1, 0);
    vol.stampHangingLantern(maxX - 3, deckY + 8, cabZ1, p.metalAccent, p.lanternGlow, maxChan, -1, 0);
  } else if (arch === 'armored_ore_cart') {
    vol.box(4, deckY + 2, 4, maxX - 4, deckY + 6, zFront - 2, p.canopyA, 2);
    vol.box(3, deckY + 5, 4, maxX - 3, deckY + 6, zFront - 2, p.metalDark, 2);
    vol.box(5, deckY + 3, 3, maxX - 5, deckY + 4, 4, p.metalAccent, 2);
    vol.box(5, deckY + 7, 5, maxX - 5, deckY + 8, zFront - 3, p.trimA, 1);
    vol.box(6, deckY + 9, 7, cx, deckY + 9, zFront - 5, p.trimB, 1);
    vol.box(cx + 1, deckY + 9, 7, maxX - 6, deckY + 9, zFront - 5, p.cargoSack, 1);
    vol.box(7, deckY + 10, 8, cx, deckY + 11, 12, p.canopyB, 2);
    vol.box(cx + 1, deckY + 10, 8, maxX - 7, deckY + 10, 12, p.bannerRed, 1);
    vol.stampHangingLantern(3, deckY + 5, zFront, p.metalAccent, p.lanternGlow, maxChan, 1, 0);
  } else if (isCompactProp) {
    // 'birch_carved_outing_cart' compact open-air phaeton
    const cabZ0 = 4;
    const cabZ1 = zFront - 2;
    vol.box(4, deckY + 2, cabZ0, maxX - 4, deckY + 4, cabZ1, p.woodWarm, 1);
    vol.box(5, deckY + 5, cabZ0 + 2, cx, deckY + 6, cabZ0 + 6, p.trimB, 1);
    vol.box(cx + 1, deckY + 5, cabZ0 + 2, maxX - 5, deckY + 6, cabZ0 + 6, p.cargoSack, 1);
    for (const [px, pz] of [
      [4, cabZ0 + 1],
      [maxX - 4, cabZ0 + 1],
      [4, cabZ1 - 1],
      [maxX - 4, cabZ1 - 1],
    ]) {
      vol.box(px, deckY + 5, pz, px, deckY + 9, pz, p.woodMid, 1);
    }
    vol.box(3, deckY + 9, cabZ0, maxX - 3, deckY + 10, cabZ1, p.canopyA, 1);
    vol.box(5, deckY + 11, cabZ0 + 1, maxX - 5, deckY + 11, cabZ1 - 1, p.canopyB, 1);
    vol.box(3, deckY + 3, cabZ0 + 2, 3, deckY + 4, cabZ0 + 6, p.bannerRed, 1);
    vol.stampHangingLantern(3, deckY + 8, cabZ1 - 1, p.metalAccent, p.lanternGlow, maxChan, 1, 0);
  } else {
    // 'vending_and_troupe_caravan' (stagecoach, potion vending wagon, painted troupe vardo)
    const cabZ0 = 5;
    const cabZ1 = zFront - 2;
    const wallTop = deckY + 9;
    vol.box(4, deckY + 2, cabZ0, maxX - 4, wallTop, cabZ1, p.canopyA, 1);
    vol.box(4, deckY + 2, cabZ0, maxX - 4, deckY + 3, cabZ1, p.woodDark, 1);

    const midCabZ = Math.round((cabZ0 + cabZ1) * 0.5);
    vol.stampWindowLatticeX(4, -1, midCabZ, deckY + 4, 5, 5, p.metalAccent, p.trimB, 2);
    vol.box(maxX - 3, deckY + 4, midCabZ - 4, maxX - 3, deckY + 5, midCabZ + 4, p.woodWarm, 1);
    vol.box(maxX - 3, deckY + 6, midCabZ - 3, maxX - 3, deckY + 7, midCabZ - 1, p.trimA, 1);
    vol.box(maxX - 3, deckY + 6, midCabZ + 1, maxX - 3, deckY + 7, midCabZ + 3, p.bannerRed, 1);

    vol.stampArchedRibCanopy(
      3,
      maxX - 3,
      wallTop,
      cabZ0 - 1,
      cabZ1 + 1,
      3,
      p.canopyB,
      p.canopyA,
      p.woodDark,
      7
    );
    vol.box(6, wallTop + 2, cabZ0 + 2, 7, wallTop + 5, cabZ0 + 3, p.metalDark, 2);
    vol.box(8, wallTop + 3, midCabZ - 2, maxX - 8, wallTop + 4, midCabZ + 2, p.cargoSack, 1);
    vol.box(cx - 2, 1, 3, cx + 2, deckY + 1, cabZ0, p.woodDark, 1);
    vol.stampHangingLantern(3, deckY + 8, cabZ1, p.metalAccent, p.lanternGlow, maxChan, 1, 0);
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
    voxelSizeMeters: 0.034,
    grid: { sx: 24, sy: 26, sz: 38 },
    declaredPrimitives: 120,
    declaredVertices: 6000,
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
    voxelSizeMeters: 0.034,
    grid: { sx: 24, sy: 28, sz: 40 },
    declaredPrimitives: 120,
    declaredVertices: 6000,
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
    voxelSizeMeters: 0.034,
    grid: { sx: 24, sy: 28, sz: 38 },
    declaredPrimitives: 120,
    declaredVertices: 6000,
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
    voxelSizeMeters: 0.03,
    grid: { sx: 18, sy: 20, sz: 28 },
    declaredPrimitives: 56,
    declaredVertices: 3150,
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
    voxelSizeMeters: 0.03,
    grid: { sx: 18, sy: 20, sz: 28 },
    declaredPrimitives: 56,
    declaredVertices: 3150,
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
    voxelSizeMeters: 0.028,
    grid: { sx: 26, sy: 22, sz: 46 },
    declaredPrimitives: 56,
    declaredVertices: 3150,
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
    voxelSizeMeters: 0.034,
    grid: { sx: 24, sy: 26, sz: 38 },
    declaredPrimitives: 120,
    declaredVertices: 6000,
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
    voxelSizeMeters: 0.034,
    grid: { sx: 24, sy: 28, sz: 38 },
    declaredPrimitives: 120,
    declaredVertices: 6000,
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
    voxelSizeMeters: 0.034,
    grid: { sx: 24, sy: 28, sz: 38 },
    declaredPrimitives: 120,
    declaredVertices: 6000,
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
    voxelSizeMeters: 0.03,
    grid: { sx: 18, sy: 18, sz: 28 },
    declaredPrimitives: 56,
    declaredVertices: 3150,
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
