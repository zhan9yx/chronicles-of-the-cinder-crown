/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/seafaringVesselsSculptors.js
 * Group 2 (10 Oceangoing Ships, Keel Longships & Inland River Craft) for Round C11 +
 * Resculpt Wave R2-08 `pack_c11_carriages_ships_and_airships` (`category: 'vessel'`,
 * `SeafaringVesselArchetypeBase`, `allowSubmergedBelowZero: true`, `bounds.min.y < 0`).
 *
 * V2 craft highlights:
 * - Streamlined tapered oak keel & prow figurehead (`stampKeelAndFigurehead`), flared hull
 *   strakes, exposed gunwale ribs, brass hull portholes, and carved quarterdeck helm wheel.
 * - Wind-billowed 2-voxel-thin curved square & lateen sails (`stampBillowedMastSail`),
 *   hollowed spoked paddlewheels, salvage cranes, and hanging beacon lanterns.
 * - >= 14 distinct RGB colors, 0 random hash noise, and 0 pre-prune floating voxels.
 */

import { VehicleVoxelVolume } from './vehicleVoxelEngine.js';

export function sculptSeafaringVessel(spec) {
  const vs = spec.voxelSizeMeters;
  const visualDraft = spec.visualDraftM ?? spec.draftDepthM;
  const minY = -visualDraft;
  const vol = new VehicleVoxelVolume(spec.grid.sx, spec.grid.sy, spec.grid.sz, vs, 3, minY);
  const p = spec.palette;
  const cx = vol.cx;
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const draftVox = Math.max(4, Math.round(visualDraft / vs));
  const arch = spec.sculptArchetype;

  if (arch === 'catamaran_outrigger') {
    const pxL = 5;
    const pxR = maxX - 5;
    for (const px of [pxL, pxR]) {
      vol.box(px - 1, 0, 6, px + 1, 1, maxZ - 6, p.keelDark, 1);
      for (let vy = 1; vy <= draftVox + 3; vy += 1) {
        const hw = vy <= 2 ? 1 : 2;
        const zPad = Math.max(3, 6 - vy);
        const col = vy < draftVox ? p.hullLower : vy === draftVox ? p.trimA : p.hullMain;
        vol.box(px - hw, vy, zPad, px + hw, vy, maxZ - zPad, col, 1);
      }
      vol.box(px - 1, draftVox + 3, maxZ - 5, px + 1, draftVox + 6, maxZ - 3, p.hullAlt, 1);
    }

    const deckY = draftVox + 4;
    for (const bz of [10, Math.round(maxZ * 0.5), maxZ - 11]) {
      vol.box(3, deckY - 1, bz, maxX - 3, deckY, bz + 2, p.mastWood, 1);
    }
    vol.box(5, deckY, 9, maxX - 5, deckY + 1, maxZ - 9, p.deckPlank, 1);

    vol.box(cx - 3, deckY + 2, 12, cx + 3, deckY + 5, 19, [p.trimA, p.trimB], 1);
    vol.box(cx - 2, deckY + 3, 13, cx + 2, deckY + 5, 18, p.waterWell, 2);
    vol.box(6, deckY + 2, maxZ - 12, 8, deckY + 4, maxZ - 10, p.metalAccent, 2);
    vol.box(maxX - 8, deckY + 2, maxZ - 12, maxX - 6, deckY + 4, maxZ - 10, p.metalDark, 2);
    vol.box(cx - 1, deckY + 2, 9, cx + 1, deckY + 3, 11, p.ropeHemp, 1);

    vol.stampBillowedMastSail(
      cx,
      Math.round(maxZ * 0.54),
      cx - 5,
      deckY + 1,
      vol.sy - 3,
      9,
      3,
      p,
      true
    );
    return vol;
  }

  const pointedStern = arch === 'clinker_longship' || arch === 'canopied_river_skiff';
  const deckY = draftVox + 3;
  const zStern = 3;
  const zBow = maxZ - 4;

  vol.stampKeelAndFigurehead(
    zStern,
    zBow,
    deckY,
    arch === 'clinker_longship' ? 5 : 3,
    p.keelDark,
    p.metalAccent
  );
  vol.box(cx, 0, 1, cx, deckY + 1, 4, p.metalDark, 2);

  const maxHalfB = Math.max(4, (vol.sx >> 1) - 2);
  for (let vy = 1; vy <= deckY; vy += 1) {
    const vyQ = (vy >> 1) << 1;
    const flare = Math.min(1.0, 0.38 + Math.pow(vyQ / deckY, 0.62) * 0.62);
    const layerHex =
      vy < Math.max(2, draftVox - 2)
        ? p.keelDark
        : vy < draftVox
          ? p.hullLower
          : vy === draftVox
            ? p.trimA
            : vy < deckY - 1
              ? p.hullMain
              : p.hullAlt;
    vol.stampTaperedHullLayer(
      vy,
      zStern,
      zBow,
      Math.round(maxHalfB * flare),
      layerHex,
      1,
      pointedStern
    );
  }

  vol.stampTaperedHullLayer(deckY, zStern + 1, zBow - 1, maxHalfB - 1, p.deckPlank, 1, pointedStern);

  const hullLen = Math.max(3, zBow - zStern);
  for (let vz = zStern + 3; vz <= zBow - 4; vz += 1) {
    const zq = zStern + Math.floor((vz - zStern) / 3) * 3;
    const t = (zq - zStern) / hullLen;
    let taper = 1.0;
    if (t > 0.64) taper = Math.max(0.12, Math.pow(1 - (t - 0.64) / 0.36, 1.22));
    else if (t < 0.24) {
      const st = (0.24 - t) / 0.24;
      taper = pointedStern ? Math.max(0.14, Math.pow(1 - st, 1.15)) : Math.max(0.56, 1.0 - st * 0.44);
    }
    const hb = Math.max(1, Math.round(maxHalfB * taper));
    vol.set(cx - hb, deckY + 1, vz, p.hullMain, 1);
    vol.set(cx + hb, deckY + 1, vz, p.hullMain, 1);

    if ((vz - zStern) % 12 === 0 && hb >= 3) {
      vol.set(cx - hb + 1, deckY + 1, vz, p.keelDark, 1);
      vol.set(cx + hb - 1, deckY + 1, vz, p.keelDark, 1);
    }
    if (t > 0.32 && t < 0.68 && (vz - zStern) % 12 === 0 && deckY >= 4) {
      vol.set(cx - hb, deckY - 1, vz, p.metalAccent, 2);
      vol.set(cx + hb, deckY - 1, vz, p.metalAccent, 2);
    }
  }

  vol.box(cx, deckY + 1, zBow - 3, cx, deckY + 2, maxZ - 1, p.mastWood, 1);
  vol.box(cx + 1, deckY + 1, zBow - 6, cx + 2, deckY + 2, zBow - 5, p.metalDark, 2);
  vol.box(cx - 2, deckY + 1, zBow - 6, cx - 1, deckY + 2, zBow - 5, p.trimB, 1);

  if (arch === 'multi_mast_sailing_ship') {
    const qTop = deckY + 3;
    vol.box(cx - maxHalfB + 2, deckY + 1, zStern + 1, cx + maxHalfB - 2, qTop, zStern + 9, p.hullMain, 1);
    vol.box(cx - maxHalfB + 2, qTop, zStern + 1, cx + maxHalfB - 2, qTop, zStern + 9, p.deckPlank, 1);
    vol.box(cx - 2, deckY + 2, zStern, cx + 2, deckY + 2, zStern + 1, p.lanternGlow, 3);
    vol.stampHelmWheelZ(cx, qTop + 1, zStern + 7, 2, p.mastWood, p.trimB, p.metalAccent);
    vol.box(cx - 2, deckY + 1, Math.round(maxZ * 0.46), cx + 2, deckY + 1, Math.round(maxZ * 0.54), p.trimA, 1);

    const mastZs =
      spec.mastCount === 3
        ? [Math.round(maxZ * 0.28), Math.round(maxZ * 0.52), Math.round(maxZ * 0.75)]
        : [Math.round(maxZ * 0.38), Math.round(maxZ * 0.68)];

    for (let m = 0; m < mastZs.length; m += 1) {
      const mz = mastZs[m];
      const baseDeck = mz <= zStern + 9 ? qTop + 1 : deckY + 1;
      const top = m === 1 || (mastZs.length === 2 && m === 0) ? vol.sy - 3 : vol.sy - 5;
      const sailW = spec.mastCount === 3 && m !== 1 ? Math.max(3, maxHalfB - 3) : Math.max(3, maxHalfB - 2);
      const belly = spec.mastCount === 3 && m !== 1 ? 1 : 2;
      vol.stampBillowedMastSail(cx, mz, maxHalfB - 2, baseDeck, top, sailW, belly, p, false);
    }
  } else if (arch === 'clinker_longship') {
    vol.box(cx, deckY + 2, zBow - 1, cx, deckY + 6, zBow + 1, p.trimA, 1);
    for (let oz = zStern + 8; oz <= zBow - 8; oz += 8) {
      const zq = zStern + Math.floor((oz - zStern) / 3) * 3;
      const t = (zq - zStern) / hullLen;
      let hb = maxHalfB;
      if (t > 0.64) hb = Math.max(2, Math.round(maxHalfB * Math.pow(1 - (t - 0.64) / 0.36, 1.22)));
      else if (t < 0.24) hb = Math.max(2, Math.round(maxHalfB * Math.pow(1 - (0.24 - t) / 0.24, 1.15)));
      const shieldHex = ((oz >> 1) & 1) === 0 ? p.bannerHex : p.trimB;
      vol.box(Math.max(1, cx - hb - 1), deckY + 1, oz, cx - hb, deckY + 2, oz + 1, shieldHex, 2);
      vol.box(cx + hb, deckY + 1, oz, Math.min(maxX - 1, cx + hb + 1), deckY + 2, oz + 1, shieldHex, 2);
    }
    vol.stampHelmWheelZ(cx, deckY + 1, zStern + 6, 2, p.mastWood, p.ropeHemp, p.metalAccent);
    vol.stampBillowedMastSail(
      cx,
      Math.round(maxZ * 0.5),
      maxHalfB - 2,
      deckY + 1,
      vol.sy - 3,
      maxHalfB - 1,
      2,
      p,
      false
    );
  } else if (arch === 'barge_and_pleasureboat') {
    const cabZ0 = zStern + 5;
    const cabZ1 = zBow - 6;
    const p1Top = deckY + 5;
    vol.box(cx - maxHalfB + 2, deckY + 1, cabZ0, cx + maxHalfB - 2, p1Top, cabZ1, p.sailMain, 1);
    vol.stampWindowLatticeX(cx - maxHalfB + 2, -1, Math.round((cabZ0 + cabZ1) * 0.5), deckY + 2, 7, 3, p.mastWood, p.sailStripe, 1);
    vol.stampWindowLatticeX(cx + maxHalfB - 2, 1, Math.round((cabZ0 + cabZ1) * 0.5), deckY + 2, 7, 3, p.mastWood, p.sailStripe, 1);
    vol.box(cx - maxHalfB + 1, p1Top, cabZ0 - 1, cx + maxHalfB - 1, p1Top + 1, cabZ1 + 1, p.trimB, 1);

    if (spec.hasUpperPavilion) {
      const p2Top = p1Top + 4;
      vol.box(cx - maxHalfB + 3, p1Top + 2, cabZ0 + 3, cx + maxHalfB - 3, p2Top, cabZ1 - 3, p.sailStripe, 1);
      vol.stampArchedRibCanopy(
        cx - maxHalfB + 2,
        cx + maxHalfB - 2,
        p2Top,
        cabZ0 + 2,
        cabZ1 - 2,
        2,
        p.bannerHex,
        p.trimA,
        p.metalAccent,
        7
      );
    } else {
      vol.box(cx - maxHalfB + 3, p1Top + 2, cabZ0 + 9, cx + maxHalfB - 3, p1Top + 3, cabZ1 - 2, p.ropeHemp, 1);
      vol.stampArchedRibCanopy(
        cx - maxHalfB + 2,
        cx + maxHalfB - 2,
        p1Top + 1,
        cabZ0,
        cabZ0 + 8,
        2,
        p.sailStripe,
        p.bannerHex,
        p.mastWood,
        6
      );
    }
    vol.stampHangingLantern(cx - maxHalfB + 1, p1Top, cabZ1 + 2, p.metalAccent, p.lanternGlow, 3, 0, -1);
    vol.stampHangingLantern(cx + maxHalfB - 1, p1Top, cabZ1 + 2, p.metalAccent, p.lanternGlow, 3, 0, -1);
    vol.box(cx - 1, deckY + 1, zStern + 1, cx + 1, deckY + 2, zStern + 4, p.ropeHemp, 1);
  } else if (arch === 'canopied_river_skiff') {
    const cabZ0 = zStern + 7;
    const cabZ1 = zBow - 8;
    vol.box(cx - maxHalfB + 2, deckY + 1, cabZ0, cx + maxHalfB - 2, deckY + 3, cabZ1, p.mastWood, 1);
    vol.stampArchedRibCanopy(
      cx - maxHalfB + 2,
      cx + maxHalfB - 2,
      deckY + 3,
      cabZ0,
      cabZ1,
      3,
      p.sailMain,
      p.sailStripe,
      p.trimA,
      7
    );
    vol.box(cx - 1, deckY + 1, zBow - 5, cx + 1, deckY + 4, zBow - 4, p.metalAccent, 2);
    vol.box(cx - 1, deckY + 3, zBow - 3, cx + 1, deckY + 4, zBow - 3, p.lanternGlow, 3);
    vol.box(cx, deckY + 1, 1, cx + 1, deckY + 2, zStern + 4, p.ropeHemp, 1);
    vol.box(cx, deckY + 6, cabZ0 + 2, cx, deckY + 8, cabZ0 + 4, p.bannerHex, 1);
  } else {
    const midZ = Math.round(maxZ * 0.48);
    const cabZ0 = zStern + 6;
    const cabZ1 = zBow - 7;
    vol.box(cx - maxHalfB + 2, deckY + 1, cabZ0, cx + maxHalfB - 2, deckY + 5, cabZ1, p.sailMain, 1);
    vol.stampWindowLatticeX(cx - maxHalfB + 2, -1, midZ, deckY + 2, 5, 3, p.trimB, p.sailStripe, 1);
    vol.stampWindowLatticeX(cx + maxHalfB - 2, 1, midZ, deckY + 2, 5, 3, p.trimB, p.sailStripe, 1);
    vol.box(cx - maxHalfB + 1, deckY + 5, cabZ0 - 1, cx + maxHalfB - 1, deckY + 6, cabZ1 + 1, p.trimA, 1);

    const wheelR = Math.min(4, deckY - 1);
    vol.box(1, wheelR, midZ - 1, maxX - 1, wheelR + 1, midZ + 1, p.metalDark, 2);
    vol.stampSpokedWheelX(1, 1, midZ, wheelR, p.bannerHex, p.trimB, p.mastWood, p.metalAccent);
    vol.stampSpokedWheelX(maxX - 1, maxX - 1, midZ, wheelR, p.bannerHex, p.trimB, p.mastWood, p.metalAccent);

    vol.box(cx - 1, deckY + 6, midZ + 2, cx + 1, vol.sy - 3, midZ + 4, p.metalDark, 2);
    vol.box(cx - 1, vol.sy - 3, midZ + 2, cx + 1, vol.sy - 2, midZ + 4, p.metalAccent, 2);
    vol.stampHelmWheelZ(cx, deckY + 6, cabZ1 - 2, 2, p.mastWood, p.ropeHemp, p.metalAccent);
    vol.box(cx - 2, deckY + 6, cabZ0 + 2, cx + 2, deckY + 9, cabZ0 + 4, p.ropeHemp, 2);
    vol.stampHangingLantern(cx, deckY + 9, cabZ0 + 1, p.metalDark, p.lanternGlow, 3, 0, 1);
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
    visualDraftM: 0.21,
    hullLengthM: 12.0,
    beamWidthM: 4.0,
    cruiseSpeedMps: 7.4,
    rarityTier: 3,
    familyId: 'fam_c11_seafaring_ship',
    variantId: 'var_greysail_clipper',
    appearanceSignature: 'sig_c11_greysail_brigantine',
    biomeTags: ['open_ocean', 'harbor_anchorage'],
    cultureTags: ['kingdom_greyharbor_south'],
    voxelSizeMeters: 0.035,
    grid: { sx: 18, sy: 34, sz: 44 },
    declaredPrimitives: 160,
    declaredVertices: 5900,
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
    visualDraftM: 0.175,
    hullLengthM: 13.6,
    beamWidthM: 5.6,
    cruiseSpeedMps: 6.2,
    rarityTier: 4,
    familyId: 'fam_c11_seafaring_ship',
    variantId: 'var_threemast_galleon',
    appearanceSignature: 'sig_c11_threemast_merchantman',
    biomeTags: ['open_ocean', 'deep_strait'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.035,
    grid: { sx: 18, sy: 30, sz: 42 },
    declaredPrimitives: 180,
    declaredVertices: 5950,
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
    visualDraftM: 0.21,
    hullLengthM: 10.8,
    beamWidthM: 3.6,
    cruiseSpeedMps: 6.8,
    rarityTier: 3,
    familyId: 'fam_c11_seafaring_ship',
    variantId: 'var_northland_longship',
    appearanceSignature: 'sig_c11_clinker_striped_longship',
    biomeTags: ['fjord_coast', 'open_ocean'],
    cultureTags: ['marches_ironthorn'],
    voxelSizeMeters: 0.035,
    grid: { sx: 18, sy: 32, sz: 46 },
    declaredPrimitives: 160,
    declaredVertices: 5900,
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
    visualDraftM: 0.175,
    hullLengthM: 9.6,
    beamWidthM: 3.6,
    cruiseSpeedMps: 3.8,
    rarityTier: 1,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_flatbottom_grainbarge',
    appearanceSignature: 'sig_c11_canal_grain_barge',
    biomeTags: ['inland_canal', 'river_gorge'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.035,
    grid: { sx: 18, sy: 24, sz: 42 },
    declaredPrimitives: 140,
    declaredVertices: 5600,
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
    visualDraftM: 0.175,
    hullLengthM: 10.2,
    beamWidthM: 4.2,
    cruiseSpeedMps: 4.2,
    rarityTier: 4,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_silverlake_pleasureboat',
    appearanceSignature: 'sig_c11_vermilion_lake_pavilionboat',
    biomeTags: ['calm_lake', 'lotus_waterway'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.035,
    grid: { sx: 20, sy: 28, sz: 44 },
    declaredPrimitives: 150,
    declaredVertices: 5800,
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
    visualDraftM: 0.112,
    hullLengthM: 7.5,
    beamWidthM: 4.0,
    cruiseSpeedMps: 6.5,
    rarityTier: 2,
    familyId: 'fam_c11_coastal_craft',
    variantId: 'var_coral_catamaran',
    appearanceSignature: 'sig_c11_twinhull_coral_fisher',
    biomeTags: ['coral_lagoon', 'shallow_shoal'],
    cultureTags: ['kingdom_greyharbor_south', 'concord_emerald_bough'],
    voxelSizeMeters: 0.016,
    grid: { sx: 28, sy: 36, sz: 50 },
    declaredPrimitives: 120,
    declaredVertices: 4400,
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
    visualDraftM: 0.16,
    hullLengthM: 6.8,
    beamWidthM: 2.0,
    cruiseSpeedMps: 3.6,
    rarityTier: 1,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_blackawn_ferry',
    appearanceSignature: 'sig_c11_blackmat_arched_ferry',
    biomeTags: ['river_crossing', 'water_town'],
    cultureTags: ['kingdom_greyharbor_south', 'kingdom_morningstar'],
    voxelSizeMeters: 0.032,
    grid: { sx: 18, sy: 22, sz: 44 },
    declaredPrimitives: 130,
    declaredVertices: 5400,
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
    visualDraftM: 0.204,
    hullLengthM: 8.5,
    beamWidthM: 3.0,
    cruiseSpeedMps: 7.6,
    rarityTier: 2,
    familyId: 'fam_c11_coastal_craft',
    variantId: 'var_patrol_cutter',
    appearanceSignature: 'sig_c11_searchlight_patrol_cutter',
    biomeTags: ['reef_channel', 'harbor_entrance'],
    cultureTags: ['kingdom_greyharbor_south'],
    voxelSizeMeters: 0.034,
    grid: { sx: 18, sy: 24, sz: 44 },
    declaredPrimitives: 130,
    declaredVertices: 5400,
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
    visualDraftM: 0.21,
    hullLengthM: 10.5,
    beamWidthM: 4.2,
    cruiseSpeedMps: 4.8,
    rarityTier: 3,
    familyId: 'fam_c11_coastal_craft',
    variantId: 'var_salvage_winchship',
    appearanceSignature: 'sig_c11_gantry_salvage_vessel',
    biomeTags: ['sunken_shoal', 'deep_bay'],
    cultureTags: ['commonwealth_copperanvil', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.035,
    grid: { sx: 22, sy: 28, sz: 44 },
    declaredPrimitives: 150,
    declaredVertices: 5950,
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
    visualDraftM: 0.21,
    hullLengthM: 11.4,
    beamWidthM: 4.8,
    cruiseSpeedMps: 6.6,
    rarityTier: 4,
    familyId: 'fam_c11_inland_rivercraft',
    variantId: 'var_steam_paddlewheeler',
    appearanceSignature: 'sig_c11_brassboiler_paddlewheeler',
    biomeTags: ['broad_river', 'harbor_anchorage'],
    cultureTags: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.035,
    grid: { sx: 22, sy: 28, sz: 46 },
    declaredPrimitives: 150,
    declaredVertices: 5950,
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
