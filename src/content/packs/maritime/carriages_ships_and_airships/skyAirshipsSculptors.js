/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/skyAirshipsSculptors.js
 * Group 3 (8 Small Magitech Airships, Hot-Air Aerostats & Cloud-Berth Flyers)
 * for Round C11 + Resculpt Wave R2-08 `pack_c11_carriages_ships_and_airships`.
 *
 * V2 craft highlights:
 * - Faceted spindle dirigible gasbags wrapped with raised brass rib hoops
 *   (`stampSpindleEnvelopeZ`), `sculptThinMembrane` 2-voxel-thin tail stabilizer fins,
 *   4-blade brass propellers, rope-rigged rattan gondolas, and glowing magitech furnace cores.
 * - Grounded on mooring cradles, sandbag ballast pads, launch rails, or stone cloud pedestals
 *   at y = 0 (`bounds.min.y === 0`, 0 pre-prune floating voxels, >= 13 distinct RGB colors).
 */

import { VehicleVoxelVolume } from './vehicleVoxelEngine.js';

export function sculptSkyAirshipOrAerostat(spec) {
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
  const cx = vol.cx;
  const cz = vol.cz;
  const maxX = vol.sx - 1;
  const maxZ = vol.sz - 1;
  const arch = spec.sculptArchetype;

  if (arch === 'twinprop_magitech_dirigible') {
    vol.box(cx - 5, 0, 8, cx + 5, 1, maxZ - 8, p.cradleWood, 1);
    vol.box(cx - 5, 1, 8, cx + 5, 2, 12, p.woodDark, 1);
    vol.box(cx - 7, 1, 10, cx - 5, 3, 14, p.sandbagHex, 1);
    vol.box(cx + 5, 1, maxZ - 14, cx + 7, 3, maxZ - 10, p.sandbagHex, 1);

    vol.box(cx - 3, 2, 9, cx + 3, 8, maxZ - 9, p.woodMid, 1);
    vol.box(cx - 3, 2, 9, cx + 3, 3, maxZ - 9, p.woodWarm, 1);
    vol.box(cx - 3, 5, maxZ - 10, cx + 3, 8, maxZ - 8, p.glassCyan, 2);
    vol.box(cx - 1, 8, cz - 1, cx + 1, 9, cz + 1, p.glowCore, maxChan);

    vol.box(2, 5, cz - 1, maxX - 2, 6, cz + 1, p.metalAccent, 2);
    vol.box(1, 2, cz - 1, 2, 9, cz - 1, p.metalDark, 2);
    vol.box(1, 5, cz - 3, 2, 6, cz + 2, p.metalDark, 2);
    vol.box(maxX - 2, 2, cz - 1, maxX - 1, 9, cz - 1, p.metalDark, 2);
    vol.box(maxX - 2, 5, cz - 3, maxX - 1, 6, cz + 2, p.metalDark, 2);
    vol.set(1, 5, cz, p.glowCore, maxChan);
    vol.set(maxX - 1, 5, cz, p.glowCore, maxChan);

    for (const sz of [12, cz, maxZ - 12]) {
      vol.box(cx - 2, 8, sz, cx - 2, 14, sz, p.ropeHemp, 1);
      vol.box(cx + 2, 8, sz, cx + 2, 14, sz, p.ropeHemp, 1);
    }

    const envCenterY = 19;
    vol.stampSpindleEnvelopeZ(
      envCenterY,
      3,
      maxZ - 3,
      6,
      5,
      [p.envA, p.envB, p.envC],
      p.trimA,
      9
    );

    vol.grid.sculptThinMembrane(
      { x: cx, y: envCenterY + 1, z: 9 },
      { x: cx, y: Math.min(vol.sy - 2, envCenterY + 7), z: 3 },
      { x: cx, y: envCenterY - 3, z: 2 },
      { color: p.bannerHex, edgeColor: p.trimA, matKey: 1, thickness: 2, steps: 14 }
    );
    vol.box(cx - 7, envCenterY, 3, cx + 7, envCenterY, 6, p.trimA, 1);
    vol.primitiveStamps += 2;
    return vol;
  }

  if (arch === 'hot_air_aerostat') {
    const isCompact = spec.category === 'prop';
    const bHalf = isCompact ? 2 : 4;
    vol.box(cx - bHalf - 1, 0, cz - bHalf - 1, cx + bHalf + 1, 1, cz + bHalf + 1, p.cradleWood, 1);
    vol.box(cx - bHalf, 2, cz - bHalf, cx + bHalf, 5, cz + bHalf, p.woodMid, 1);
    vol.box(cx - bHalf, 5, cz - bHalf, cx + bHalf, 5, cz + bHalf, p.woodWarm, 1);
    if (!isCompact) {
      vol.clearBox(cx - bHalf + 1, 3, cz - bHalf + 1, cx + bHalf - 1, 5, cz + bHalf - 1);
    }

    vol.box(cx - bHalf - 1, 2, cz - bHalf, cx - bHalf - 1, 3, cz - bHalf + 1, p.sandbagHex, 1);
    vol.box(cx + bHalf + 1, 2, cz + bHalf - 1, cx + bHalf + 1, 3, cz + bHalf, p.sandbagHex, 1);
    vol.box(cx + bHalf, 4, cz - 1, cx + bHalf + 1, 4, cz + 1, p.metalAccent, 2);

    const neckY = isCompact ? 9 : 12;
    for (const [ox, oz] of [
      [-bHalf, -bHalf],
      [bHalf, -bHalf],
      [-bHalf, bHalf],
      [bHalf, bHalf],
    ]) {
      vol.box(cx + ox, 6, cz + oz, cx + ox, neckY, cz + oz, p.metalDark, 2);
    }
    vol.box(cx - bHalf, neckY - 1, cz - bHalf, cx + bHalf, neckY, cz + bHalf, p.ropeHemp, 1);
    // Cross-frame connected directly to load hoop & burner flame core
    vol.box(cx - 1, neckY - 3, cz - 1, cx + 1, neckY - 2, cz + 1, p.metalAccent, 2);
    vol.box(cx, neckY - 4, cz, cx + 1, neckY - 1, cz + 1, p.glowCore, maxChan);

    const topY = vol.sy - 3;
    const maxR = isCompact ? 5 : 8;
    const spanH = Math.max(6, topY - neckY);
    const bands = [p.envA, p.envB, p.envC, p.trimA];
    vol.primitiveStamps += 1;

    for (let vy = neckY; vy <= topY; vy += 1) {
      const yq = neckY + Math.floor((vy - neckY) / 3) * 3;
      const t = (yq - neckY) / spanH;
      const profile =
        t < 0.62
          ? 0.45 + 0.55 * Math.sin((t / 0.62) * Math.PI * 0.5)
          : Math.max(0.32, Math.cos(((t - 0.62) / 0.38) * Math.PI * 0.42));
      const r = Math.max(2, Math.round(maxR * profile));
      const cut = Math.floor(r * 1.44);
      const isHoop = (vy - neckY) % 6 === 0;
      const bandCol = bands[(((vy - neckY) / 3) | 0) % bands.length];

      for (let dz = -r; dz <= r; dz += 1) {
        for (let dx = -r; dx <= r; dx += 1) {
          const manhattan = Math.abs(dx) + Math.abs(dz);
          if (manhattan > cut) continue;
          const isOuter = Math.max(Math.abs(dx), Math.abs(dz)) === r || manhattan === cut;
          const col = isHoop && isOuter ? p.ropeHemp : bandCol;
          vol.set(cx + dx, vy, cz + dz, col, 1);
        }
      }
    }
    vol.box(cx - 1, topY + 1, cz - 1, cx + 1, topY + 1, cz + 1, p.metalAccent, 2);
    vol.box(cx, topY + 1, cz - 2, cx, topY + 2, cz, p.bannerHex, 1);
    return vol;
  }

  if (arch === 'winged_glider_and_biplane') {
    vol.box(cx - 5, 0, 8, cx + 5, 2, maxZ - 8, [p.cradleWood, p.metalDark], 1);
    vol.box(cx - 4, 2, 11, cx - 3, 6, maxZ - 11, p.woodDark, 1);
    vol.box(cx + 3, 2, 11, cx + 4, 6, maxZ - 11, p.woodDark, 1);

    vol.box(cx - 4, 6, 8, cx + 4, 12, maxZ - 6, [p.woodMid, p.woodWarm], 1);
    vol.clearBox(cx - 2, 8, cz - 4, cx + 2, 12, cz + 5);
    vol.box(cx - 3, 12, cz + 4, cx + 3, 14, cz + 6, p.glassCyan, 2);

    vol.box(2, 8, cz - 6, maxX - 2, 9, cz + 4, [p.envA, p.envB], 1);
    for (let wx = 4; wx <= maxX - 4; wx += 6) {
      vol.box(wx, 9, cz - 6, wx, 10, cz + 4, p.woodDark, 1);
    }
    if (spec.isBiplane) {
      for (const sx of [6, 14, cx - 4, cx + 4, maxX - 14, maxX - 6]) {
        vol.box(sx, 9, cz - 4, sx, 19, cz - 3, p.woodDark, 1);
        vol.box(sx, 9, cz + 2, sx, 19, cz + 3, p.woodDark, 1);
      }
      vol.box(2, 19, cz - 6, maxX - 2, 20, cz + 4, [p.envA, p.envC], 1);
    } else {
      vol.box(6, 10, cz - 3, maxX - 6, 11, cz + 1, p.envC, 1);
    }

    vol.grid.sculptThinMembrane(
      { x: cx, y: 12, z: 15 },
      { x: cx, y: 22, z: 5 },
      { x: cx, y: 10, z: 4 },
      { color: p.bannerHex, edgeColor: p.trimA, matKey: 1, thickness: 2, steps: 20 }
    );
    vol.box(cx - 9, 11, 5, cx + 9, 12, 10, p.trimA, 1);

    vol.box(cx - 2, 8, maxZ - 5, cx + 2, 11, maxZ - 3, p.metalAccent, 2);
    vol.box(cx - 8, 9, maxZ - 2, cx + 8, 10, maxZ - 2, p.sandbagHex, 1);
    vol.set(2, 10, cz, p.glowCore, maxChan);
    vol.set(maxX - 2, 10, cz, p.ropeHemp, 1);
    vol.primitiveStamps += 2;
    return vol;
  }

  if (arch === 'clockwork_and_skybarge') {
    vol.box(cx - 6, 0, 7, cx + 6, 1, maxZ - 7, p.cradleWood, 1);
    vol.box(cx - 5, 1, 9, cx + 5, 2, maxZ - 9, p.sandbagHex, 1);

    for (let vy = 2; vy <= 8; vy += 1) {
      const flare = 0.6 + ((vy - 2) / 6) * 0.4;
      vol.stampTaperedHullLayer(
        vy,
        3,
        maxZ - 3,
        Math.round((cx - 4) * flare),
        vy <= 4 ? p.woodDark : vy <= 6 ? p.woodMid : p.woodWarm,
        1,
        false
      );
    }

    vol.grid.sculptThinMembrane(
      { x: 5, y: 6, z: cz + 7 },
      { x: 1, y: 7, z: cz - 4 },
      { x: 5, y: 6, z: cz - 7 },
      { color: p.glassCyan, edgeColor: p.metalAccent, matKey: 2, thickness: 2, steps: 14 }
    );
    vol.grid.sculptThinMembrane(
      { x: maxX - 5, y: 6, z: cz + 7 },
      { x: maxX - 1, y: 7, z: cz - 4 },
      { x: maxX - 5, y: 6, z: cz - 7 },
      { color: p.glassCyan, edgeColor: p.metalAccent, matKey: 2, thickness: 2, steps: 14 }
    );
    vol.set(1, 7, cz - 2, p.glowCore, maxChan);
    vol.set(maxX - 1, 7, cz - 2, p.glowCore, maxChan);

    vol.box(cx - 5, 9, 10, cx + 5, 14, maxZ - 10, p.envA, 1);
    vol.stampWindowLatticeX(cx - 5, -1, cz, 10, 7, 4, p.metalAccent, p.envB, 1);
    vol.stampWindowLatticeX(cx + 5, 1, cz, 10, 7, 4, p.metalAccent, p.envB, 1);

    vol.stampArchedRibCanopy(
      cx - 6,
      cx + 6,
      14,
      9,
      maxZ - 9,
      3,
      p.envC,
      p.trimA,
      p.metalAccent,
      6
    );
    vol.box(cx - 1, 17, cz - 1, cx + 1, 21, cz + 1, p.metalDark, 2);
    vol.box(3, 20, cz, maxX - 3, 21, cz, p.metalAccent, 2);
    vol.box(cx, 15, 5, cx, 19, 8, p.bannerHex, 1);
    vol.box(cx - 1, 9, maxZ - 7, cx + 1, 10, maxZ - 6, p.ropeHemp, 1);
    vol.primitiveStamps += 2;
    return vol;
  }

  // 'vertical_shaft_hoist' (`垂直吊运舱`, category: 'prop', <= 3200v)
  vol.box(3, 0, 3, maxX - 3, 2, maxZ - 3, p.metalDark, 2);
  vol.box(3, 0, 3, maxX - 3, 0, 6, p.cradleWood, 2);
  vol.box(4, 2, 4, maxX - 4, 3, maxZ - 4, p.woodDark, 1);
  vol.box(5, 3, 5, maxX - 5, 3, maxZ - 5, p.woodMid, 1);

  const roofY = 22;
  for (const [px, pz] of [
    [4, 4],
    [maxX - 5, 4],
    [4, maxZ - 5],
    [maxX - 5, maxZ - 5],
  ]) {
    vol.box(px, 4, pz, px + 1, roofY, pz + 1, p.woodWarm, 1);
  }
  vol.box(4, 4, 4, maxX - 4, 10, 5, p.envA, 1);
  vol.box(4, 4, 4, 5, 10, maxZ - 4, p.envB, 1);
  vol.box(maxX - 5, 4, 4, maxX - 4, 10, maxZ - 4, p.envB, 1);
  for (let gx = 8; gx <= maxX - 8; gx += 4) {
    vol.box(gx, 4, maxZ - 5, gx, 13, maxZ - 4, p.metalAccent, 2);
  }
  vol.box(6, 12, maxZ - 5, maxX - 6, 13, maxZ - 4, p.metalAccent, 2);

  vol.box(7, 4, 7, 11, 8, 11, p.sandbagHex, 1);
  vol.box(7, 8, 7, 11, 8, 11, p.trimA, 1);
  vol.box(maxX - 10, 4, 8, maxX - 7, 6, 11, p.ropeHemp, 1);
  vol.stampHangingLantern(4, 17, maxZ - 3, p.metalDark, p.glowCore, maxChan, 0, -1);

  vol.box(3, roofY, 3, maxX - 3, roofY + 1, maxZ - 3, p.envC, 1);
  vol.box(cx - 4, roofY + 2, cz - 2, cx + 4, roofY + 6, cz + 2, p.metalDark, 2);
  vol.box(cx - 4, roofY + 4, cz - 2, cx + 4, roofY + 5, cz + 2, p.metalAccent, 2);
  vol.box(cx - 1, roofY + 6, cz - 1, cx + 1, roofY + 8, cz + 1, p.bannerHex, 1);
  vol.box(cx - 2, roofY + 3, cz + 2, cx + 2, roofY + 4, cz + 3, p.glassCyan, 2);
  return vol;
}

export const SKY_AIRSHIPS_SPECS = Object.freeze([
  {
    id: 'c11_veh_twinprop_magitech_airship',
    name: '双桨魔导艇',
    nameEn: 'Twin-Propeller Magitech Airship',
    lore: '流线多棱气囊下方悬吊木铜混构驾驶舱，两侧脉银导流短翼带动双叶黄铜螺旋桨，停泊在稳固枕木托架上。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'twinprop_magitech_dirigible',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 0.4,
    hullLengthM: 9.0,
    beamWidthM: 4.5,
    cruiseSpeedMps: 10.5,
    groundedMoored: true,
    rarityTier: 4,
    familyId: 'fam_c11_sky_airship',
    variantId: 'var_twinprop_magitech',
    appearanceSignature: 'sig_c11_twinprop_magitech_airship',
    biomeTags: ['cloud_dock', 'highland_observatory'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.034,
    grid: { sx: 26, sy: 28, sz: 42 },
    declaredPrimitives: 140,
    declaredVertices: 5800,
    tags: ['c11', 'vehicle', 'airship', 'magitech', 'twin_propeller'],
    palette: {
      cradleWood: 0x4a3222,
      woodDark: 0x3b2314,
      woodMid: 0x6b4226,
      woodWarm: 0x8c5835,
      sandbagHex: 0xb49d75,
      glassCyan: 0x7dd3fc,
      metalDark: 0x334155,
      metalAccent: 0xd97706,
      glowCore: 0x38bdf8,
      ropeHemp: 0xfde68a,
      envA: 0xf1f5f9,
      envB: 0x1d4ed8,
      envC: 0xcbd5e1,
      trimA: 0xf59e0b,
      bannerHex: 0xdc2626,
    },
  },
  {
    id: 'c11_veh_striped_silk_aerostat',
    name: '彩绸热气球',
    nameEn: 'Striped Silk Hot-Air Aerostat',
    lore: '红黄蓝三色涂胶彩绸拼缝出饱满多棱气囊，黄铜喷火炉连接结实藤编吊篮，四角压着系留沙袋随时升空。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'hot_air_aerostat',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_sky_aerostat',
    variantId: 'var_striped_silk_aerostat',
    appearanceSignature: 'sig_c11_tricolor_silk_aerostat',
    biomeTags: ['festival_meadow', 'cloud_dock'],
    cultureTags: ['kingdom_morningstar', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.034,
    grid: { sx: 22, sy: 36, sz: 22 },
    declaredPrimitives: 120,
    declaredVertices: 5600,
    tags: ['c11', 'vehicle', 'aerostat', 'hot_air_balloon', 'sky_travel'],
    palette: {
      cradleWood: 0x5c3a21,
      sandbagHex: 0xa89f91,
      woodMid: 0x92400e,
      woodWarm: 0xb45309,
      metalDark: 0x334155,
      metalAccent: 0xfacc15,
      ropeHemp: 0xfef3c7,
      glowCore: 0xff9f1c,
      envA: 0xdc2626,
      envB: 0xfacc15,
      envC: 0x2563eb,
      trimA: 0xf8fafc,
      bannerHex: 0x16a34a,
    },
  },
  {
    id: 'c11_veh_cliffcrosser_sail_glider',
    name: '风帆滑翔舟',
    nameEn: 'Cliff-Crosser Winged Sail Glider',
    lore: '超轻白木窄舟两侧展开竹骨帆布滑翔长翼，尾设方向风舵并停放于起飞斜木轨架上，借峡谷上升气流渡崖。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'winged_glider_and_biplane',
    isBiplane: false,
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_sky_glider',
    variantId: 'var_cliff_sail_glider',
    appearanceSignature: 'sig_c11_bamboowing_cliff_glider',
    biomeTags: ['canyon_cliff', 'wind_ridge'],
    cultureTags: ['concord_emerald_bough', 'neutral_steppe_nomad_khanate'],
    voxelSizeMeters: 0.034,
    grid: { sx: 54, sy: 28, sz: 50 },
    declaredPrimitives: 110,
    declaredVertices: 5200,
    tags: ['c11', 'vehicle', 'sail_glider', 'canyon_flyer', 'wind_craft'],
    palette: {
      cradleWood: 0x4a3222,
      woodDark: 0x5c3a21,
      woodMid: 0xd6c7ad,
      woodWarm: 0xe7dac6,
      sandbagHex: 0x92400e,
      glassCyan: 0xbae6fd,
      metalDark: 0x475569,
      metalAccent: 0xd97706,
      glowCore: 0xfacc15,
      ropeHemp: 0xa3e635,
      envA: 0xfef3c7,
      envB: 0x10b981,
      envC: 0x047857,
      trimA: 0xeab308,
      bannerHex: 0xe11d48,
    },
  },
  {
    id: 'c11_veh_copperanvil_gear_scoutcraft',
    name: '齿轮观测艇',
    nameEn: 'Copperanvil Clockwork Scout Craft',
    lore: '铆接黄铜外壳镶满散热百叶与发条齿轮组，顶部共轴旋翼配合前舱测绘望远镜，稳停在铁铆检修底座上。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'clockwork_and_skybarge',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 0.4,
    hullLengthM: 6.6,
    beamWidthM: 3.6,
    cruiseSpeedMps: 8.8,
    groundedMoored: true,
    rarityTier: 3,
    familyId: 'fam_c11_sky_airship',
    variantId: 'var_clockwork_scout',
    appearanceSignature: 'sig_c11_brass_rotor_scoutcraft',
    biomeTags: ['forge_citadel', 'cloud_dock'],
    cultureTags: ['commonwealth_copperanvil', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.034,
    grid: { sx: 28, sy: 24, sz: 42 },
    declaredPrimitives: 130,
    declaredVertices: 5600,
    tags: ['c11', 'vehicle', 'airship', 'clockwork_rotor', 'scout_craft'],
    palette: {
      cradleWood: 0x334155,
      sandbagHex: 0x475569,
      woodDark: 0x78350f,
      woodMid: 0xb45309,
      woodWarm: 0xd97706,
      glassCyan: 0x38bdf8,
      metalDark: 0x1e293b,
      metalAccent: 0xfacc15,
      glowCore: 0x67e8f9,
      ropeHemp: 0xe2e8f0,
      envA: 0x92400e,
      envB: 0xf59e0b,
      envC: 0x64748b,
      trimA: 0xfef08a,
      bannerHex: 0xb91c1c,
    },
  },
  {
    id: 'c11_veh_biplane_balsa_patrolcraft',
    name: '双翼巡山艇',
    nameEn: 'Twin-Wing Balsa Mountain Flyer',
    lore: '上下双层绷布轻木机翼由斜撑木柱牢牢连结，机头安装双叶木螺旋桨与起落滑橇，专为林海防火巡查打造。',
    category: 'vessel',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'winged_glider_and_biplane',
    isBiplane: true,
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c11_sky_glider',
    variantId: 'var_biplane_patrol',
    appearanceSignature: 'sig_c11_balsa_biplane_flyer',
    biomeTags: ['forest_lookout', 'highland_airfield'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.034,
    grid: { sx: 54, sy: 30, sz: 54 },
    declaredPrimitives: 120,
    declaredVertices: 5600,
    tags: ['c11', 'vehicle', 'biplane', 'forest_patrol', 'sky_travel'],
    palette: {
      cradleWood: 0x443224,
      woodDark: 0x5c3820,
      woodMid: 0x9a3412,
      woodWarm: 0xc2410c,
      sandbagHex: 0x78350f,
      glassCyan: 0xe0f2fe,
      metalDark: 0x334155,
      metalAccent: 0xeab308,
      glowCore: 0xffb703,
      ropeHemp: 0xd6d3d1,
      envA: 0xfef3c7,
      envB: 0xfde68a,
      envC: 0x15803d,
      trimA: 0x166534,
      bannerHex: 0xdc2626,
    },
  },
  {
    id: 'c11_veh_highalt_sounding_aerostat',
    name: '探空气球篮',
    nameEn: 'High-Altitude Sounding Aerostat',
    lore: '耐寒银灰油绸气囊吊着加厚防风观测藤篮，篮壁挂载黄铜气压计与风速风杯，借绞盘缆绳与地面铁锚相连。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'hot_air_aerostat',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_sky_aerostat',
    variantId: 'var_sounding_aerostat',
    appearanceSignature: 'sig_c11_silver_sounding_aerostat',
    biomeTags: ['astral_observatory', 'alpine_peak'],
    cultureTags: ['neutral_astral_monastic_order', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.03,
    grid: { sx: 16, sy: 26, sz: 16 },
    declaredPrimitives: 56,
    declaredVertices: 3150,
    tags: ['c11', 'vehicle', 'aerostat', 'weather_sounding', 'observatory'],
    palette: {
      cradleWood: 0x334155,
      sandbagHex: 0x64748b,
      woodMid: 0x6b4226,
      woodWarm: 0x855231,
      metalDark: 0x1e293b,
      metalAccent: 0xd97706,
      ropeHemp: 0xe2e8f0,
      glowCore: 0x38bdf8,
      envA: 0xcbd5e1,
      envB: 0x94a3b8,
      envC: 0x475569,
      trimA: 0x0284c7,
      bannerHex: 0xf59e0b,
    },
  },
  {
    id: 'c11_veh_royal_ceremonial_skybarge',
    name: '礼宾浮空舫',
    nameEn: 'Royal Ceremonial Cloud Skybarge',
    lore: '白金镶边画舫船身两侧嵌装浮空魔晶侧翼，雕花敞轩悬着丝绸华盖与礼宾彩旗，安稳停靠在云泊石阶台座上。',
    category: 'vessel',
    baseClass: 'SeafaringVesselArchetypeBase',
    sculptArchetype: 'clockwork_and_skybarge',
    propulsionRigType: 'paddlewheel_steam_craft',
    draftDepthM: 0.4,
    hullLengthM: 9.6,
    beamWidthM: 4.8,
    cruiseSpeedMps: 9.2,
    groundedMoored: true,
    rarityTier: 4,
    familyId: 'fam_c11_sky_airship',
    variantId: 'var_royal_skybarge',
    appearanceSignature: 'sig_c11_platinum_crystal_skybarge',
    biomeTags: ['cloud_dock', 'royal_citadel'],
    cultureTags: ['kingdom_morningstar', 'neutral_astral_monastic_order'],
    voxelSizeMeters: 0.034,
    grid: { sx: 28, sy: 24, sz: 44 },
    declaredPrimitives: 130,
    declaredVertices: 5800,
    tags: ['c11', 'vehicle', 'airship', 'royal_skybarge', 'ceremonial'],
    palette: {
      cradleWood: 0x94a3b8,
      sandbagHex: 0xcbd5e1,
      woodDark: 0x1e3a8a,
      woodMid: 0xf8fafc,
      woodWarm: 0xe2e8f0,
      glassCyan: 0x38bdf8,
      metalDark: 0x475569,
      metalAccent: 0xfacc15,
      glowCore: 0x67e8f9,
      ropeHemp: 0xfef08a,
      envA: 0x7e22ce,
      envB: 0xfef3c7,
      envC: 0xd97706,
      trimA: 0xf59e0b,
      bannerHex: 0xe11d48,
    },
  },
  {
    id: 'c11_veh_deepwell_vertical_hoistpod',
    name: '垂直吊运舱',
    nameEn: 'Deep-Shaft Vertical Hoist Cabin',
    lore: '四角包铁的八角橡木升降吊舱设护栏铁门与防撞缓冲底座，顶梁咬合粗大导向齿轮组，专司地底深井客货升降。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'vertical_shaft_hoist',
    rarityTier: 2,
    guildRank: 'D',
    familyId: 'fam_c11_vertical_transit',
    variantId: 'var_deepwell_hoistpod',
    appearanceSignature: 'sig_c11_ironbound_shaft_elevator',
    biomeTags: ['deepforge_shaft', 'cliff_lift'],
    cultureTags: ['commonwealth_copperanvil', 'marches_ironthorn'],
    voxelSizeMeters: 0.03,
    grid: { sx: 22, sy: 32, sz: 22 },
    declaredPrimitives: 56,
    declaredVertices: 3150,
    tags: ['c11', 'vehicle', 'vertical_hoist', 'mine_elevator', 'transit'],
    palette: {
      cradleWood: 0x3f2d21,
      woodDark: 0x4a2e1b,
      woodMid: 0x6b4226,
      woodWarm: 0x855231,
      sandbagHex: 0xb45309,
      glassCyan: 0x7dd3fc,
      metalDark: 0x1e293b,
      metalAccent: 0xd97706,
      glowCore: 0xffb703,
      ropeHemp: 0xd6d3d1,
      envA: 0x78350f,
      envB: 0x92400e,
      envC: 0x475569,
      trimA: 0xfacc15,
      bannerHex: 0xdc2626,
    },
  },
]);
