/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/mastercraftBlueprintsCatalog.js
 * 12 mastercraft blueprint finished artisan props and relics resculpted at 0.018-0.024m
 * fine craft scale with gooseneck spouts, arched handles, forged cask hoops, and 26-neighbor Baked AO.
 */

import {
  RareHarvestVoxelVolume,
  SHARED_RARE_HARVEST_MATERIALS,
} from './rareHarvestVoxelMesher.js';

export function sculptMastercraftBlueprint(spec) {
  const p = spec.palette;
  const matKeys = SHARED_RARE_HARVEST_MATERIALS[spec.category];
  const vol = new RareHarvestVoxelVolume(
    spec.grid.sx,
    spec.grid.sy,
    spec.grid.sz,
    spec.voxelSizeMeters,
    matKeys
  );
  const cx = vol.cx;
  const cz = vol.cz;

  // Slatted / beveled hardwood artisan base plinth with brass corner feet (`y = 0..1`)
  vol.stampBox(1, 0, 1, vol.sx - 2, 0, vol.sz - 2, p.baseDark, 1);
  vol.stampBox(2, 1, 2, vol.sx - 3, 1, vol.sz - 3, p.baseMid, 1);
  vol.stampBox(3, 1, 3, vol.sx - 4, 1, vol.sz - 4, p.inlayTrim, 1);
  vol.stampBox(1, 0, 1, 2, 1, 2, p.brassMain, 2);
  vol.stampBox(vol.sx - 3, 0, 1, vol.sx - 2, 1, 2, p.brassMain, 2);
  vol.stampBox(1, 0, vol.sz - 3, 2, 1, vol.sz - 2, p.brassMain, 2);
  vol.stampBox(vol.sx - 3, 0, vol.sz - 3, vol.sx - 2, 1, vol.sz - 2, p.brassMain, 2);

  const arch = spec.sculptArchetype;

  if (arch === 'tea_and_decanter_tray') {
    // Hollow cloisonne teapot / celadon-base crystal decanter (`cx - 2`)
    vol.sculptHollowVessel({
      cx: cx - 2,
      cz,
      y0: 2,
      y1: 9,
      rxBottom: 2.6,
      rzBottom: 2.6,
      rxTop: 2.0,
      rzTop: 2.0,
      wallThickness: 1.3,
      floorLayers: 2,
      outerColor: p.bodyMain,
      innerColor: p.bodyAlt,
      rimColor: p.brassLight,
      matKey: 2,
    });
    vol.stampEllipsoid(cx - 2, 5, cz, 3.6, 2.6, 3.6, p.bodyMain, 2);
    // Curved gooseneck spout (`cx - 5 .. cx - 7`) & arched ear handle (`cx + 1 .. cx + 2`)
    vol.stampSpine(
      [
        { x: cx - 5, y: 5, z: cz, r: 1.0, color: p.brassMain },
        { x: cx - 7, y: 8, z: cz, r: 0.9, color: p.brassLight },
      ],
      { stepsPerSeg: 5, matKey: 2 }
    );
    vol.stampSpine(
      [
        { x: cx + 1, y: 8, z: cz, r: 0.9, color: p.brassMain },
        { x: cx + 2, y: 6, z: cz, r: 0.9, color: p.brassLight },
        { x: cx + 1, y: 4, z: cz, r: 0.9, color: p.brassMain },
      ],
      { stepsPerSeg: 5, matKey: 2 }
    );
    vol.stampBox(cx - 3, 10, cz - 1, cx - 1, 11, cz + 1, p.accentTop, 2);

    // 4 hollow rolled-rim tasting cups on right half of tray
    for (const [ox, oz, brewHex] of [
      [3, -3, p.detailA],
      [6, -3, p.detailB],
      [3, 3, p.detailB],
      [6, 3, p.detailC],
    ]) {
      vol.sculptHollowVessel({
        cx: cx + ox - 1,
        cz: cz + oz,
        y0: 2,
        y1: 4,
        rxBottom: 1.3,
        rzBottom: 1.3,
        rxTop: 1.6,
        rzTop: 1.6,
        wallThickness: 1.0,
        floorLayers: 1,
        outerColor: p.bodyAlt,
        innerColor: brewHex,
        rimColor: p.brassLight,
        matKey: 2,
      });
      vol.set(cx + ox - 1, 3, cz + oz, brewHex, 1);
    }
  } else if (arch === 'horizontal_cask_and_box') {
    const isCask = spec.id === 'c9_har_thermostat_wine_cask';
    if (isCask) {
      // Saddle timber cradle supports (`y = 2..5`) + horizontal oak barrel with forged copper hoops
      vol.stampBox(4, 2, 4, 6, 5, vol.sz - 5, p.baseDark, 1);
      vol.stampBox(vol.sx - 7, 2, 4, vol.sx - 5, 5, vol.sz - 5, p.baseDark, 1);
      for (let x = 3; x <= vol.sx - 4; x += 1) {
        const isHoop = x === 5 || x === vol.sx - 6;
        const rad = isHoop ? 4.3 : 3.9;
        vol.ellipsoid(
          x,
          8,
          cz,
          0.9,
          rad,
          rad,
          isHoop ? p.brassMain : (x <= cx ? p.bodyMain : p.bodyAlt),
          isHoop ? 2 : 1
        );
      }
      vol.stampBox(cx - 1, 12, cz - 1, cx + 1, 13, cz + 1, p.accentTop, 1);
      vol.set(cx, 14, cz, p.detailA, 2);
      // Brass spigot tap + drip bowl connected to base
      vol.stampBox(cx, 6, cz + 4, cx, 7, cz + 6, p.brassLight, 2);
      vol.stampBox(cx, 5, cz + 6, cx, 5, cz + 6, p.detailC, 2);
      vol.stampBox(cx - 1, 2, cz + 5, cx + 1, 2, cz + 7, p.detailB, 2);
    } else {
      // Three-tier mortised walnut food box / woven rattan picnic hamper + arched handle
      for (let tier = 0; tier < 3; tier += 1) {
        const y0 = 2 + tier * 3;
        vol.stampBox(3, y0, 4, vol.sx - 4, y0 + 1, vol.sz - 5, tier % 2 === 0 ? p.bodyMain : p.bodyAlt, 1);
        vol.stampBox(3, y0 + 2, 4, vol.sx - 4, y0 + 2, vol.sz - 5, p.accentTop, 1);
      }
      vol.stampBox(cx - 1, 6, vol.sz - 4, cx + 1, 8, vol.sz - 4, p.brassMain, 2);
      vol.set(cx, 7, vol.sz - 4, p.brassLight, 2);
      vol.set(4, 10, vol.sz - 5, p.detailB, 2);
      vol.set(5, 10, vol.sz - 5, p.detailC, 1);
      vol.stampSpine(
        [
          { x: 4, y: 10, z: cz, r: 1.0, color: p.detailA },
          { x: cx, y: 15, z: cz, r: 1.0, color: p.brassMain },
          { x: vol.sx - 5, y: 10, z: cz, r: 1.0, color: p.detailA },
        ],
        { stepsPerSeg: 8, matKey: 1 }
      );
    }
  } else if (arch === 'terrarium_and_siphon') {
    const isSiphon = spec.id === 'c9_har_brass_siphon_coffeepot';
    if (isSiphon) {
      // Spirit burner (`y = 2..4`) + brass stand (`cx + 3`) + lower & upper siphon bulbs
      vol.stampBox(cx - 3, 2, cz - 1, cx, 4, cz + 1, p.brassMain, 2);
      vol.set(cx - 1, 5, cz, p.detailA, 1);
      vol.set(cx - 2, 5, cz, p.detailB, 1);
      vol.stampBox(cx + 3, 2, cz, cx + 4, 12, cz, p.brassMain, 2);
      vol.stampBox(cx - 2, 10, cz, cx + 4, 11, cz, p.brassLight, 2);
      // Lower & upper glass siphon globes (`y = 6..10` & `y = 11..15`)
      vol.stampEllipsoid(cx - 1, 8, cz, 2.6, 2.2, 2.6, p.bodyMain, 2);
      vol.sculptHollowVessel({
        cx: cx - 1,
        cz,
        y0: 11,
        y1: 15,
        rxBottom: 1.6,
        rzBottom: 1.6,
        rxTop: 2.6,
        rzTop: 2.6,
        wallThickness: 1.1,
        floorLayers: 1,
        outerColor: p.bodyAlt,
        innerColor: p.accentTop,
        rimColor: p.brassLight,
        matKey: 2,
      });
      vol.set(cx - 1, 16, cz, p.detailC, 1);
    } else {
      // Wardian beveled glass greenhouse terrarium (`玻璃育苗箱`) — 100% 6-connected frame & roof
      vol.stampBox(3, 2, 3, vol.sx - 4, 4, vol.sz - 4, p.detailA, 1);
      vol.stampCanopy(cx - 1, 6, cz, 3.2, 2.0, 2.6, {
        baseColor: p.detailA,
        highlightColor: p.detailB,
        accentColor: p.detailC,
        clusters: 4,
        matKey: 1,
        seed: 29,
      });
      vol.stampBox(cx + 3, 5, cz, cx + 4, 7, cz + 1, p.brassLight, 2);
      // Four corner brass mullions (`y = 2..11`) + glass frame walls (`y = 4..11`)
      for (const [px, pz] of [
        [3, 3],
        [vol.sx - 4, 3],
        [3, vol.sz - 4],
        [vol.sx - 4, vol.sz - 4],
      ]) {
        vol.stampBox(px, 2, pz, px, 11, pz, p.brassMain, 2);
      }
      vol.stampBox(4, 5, 3, vol.sx - 5, 11, 3, p.bodyMain, 2);
      vol.stampBox(4, 5, vol.sz - 4, vol.sx - 5, 11, vol.sz - 4, p.bodyMain, 2);
      vol.stampBox(3, 5, 4, 3, 11, vol.sz - 5, p.bodyAlt, 2);
      vol.stampBox(vol.sx - 4, 5, 4, vol.sx - 4, 11, vol.sz - 5, p.bodyAlt, 2);
      // Stepped glass greenhouse roof (`y = 12..15`) directly overlapping `y = 11` walls
      vol.stampBox(3, 12, 3, vol.sx - 4, 12, vol.sz - 4, p.accentTop, 2);
      vol.stampBox(4, 13, 4, vol.sx - 5, 13, vol.sz - 5, p.bodyAlt, 2);
      vol.stampBox(5, 14, 5, vol.sx - 6, 14, vol.sz - 6, p.brassLight, 2);
    }
  } else if (arch === 'stove_and_mortar') {
    const isStove = spec.id === 'c9_har_zisha_charcoal_teastove';
    if (isStove) {
      vol.sculptHollowVessel({
        cx,
        cz,
        y0: 2,
        y1: 7,
        rxBottom: 3.4,
        rzBottom: 3.4,
        rxTop: 4.2,
        rzTop: 4.2,
        wallThickness: 1.5,
        floorLayers: 2,
        outerColor: p.bodyMain,
        innerColor: p.bodyAlt,
        rimColor: p.accentTop,
        matKey: 1,
      });
      vol.clearBox(cx - 1, 4, cz + 2, cx + 1, 5, cz + 5);
      vol.stampBox(cx - 1, 4, cz - 1, cx + 1, 4, cz + 1, p.detailA, 2);
      vol.set(cx, 4, cz + 1, p.detailB, 2);
      // Side-handle clay kettle resting atop stove (`y = 8..12`)
      vol.sculptHollowVessel({
        cx,
        cz,
        y0: 7,
        y1: 11,
        rxBottom: 3.0,
        rzBottom: 3.0,
        rxTop: 2.2,
        rzTop: 2.2,
        wallThickness: 1.3,
        floorLayers: 1,
        outerColor: p.brassMain,
        innerColor: p.accentTop,
        rimColor: p.brassLight,
        matKey: 2,
      });
      vol.stampBox(cx - 5, 9, cz, cx - 3, 10, cz, p.brassLight, 2);
      vol.stampBox(cx + 3, 9, cz, cx + 6, 10, cz, p.detailC, 1);
      vol.stampBox(cx - 1, 12, cz - 1, cx + 1, 12, cz + 1, p.brassLight, 2);
    } else {
      // Cast-brass boat-shaped spice mortar trough + vertical grinding roller wheel
      vol.stampBox(3, 2, cz - 2, vol.sx - 4, 5, cz + 2, p.bodyMain, 2);
      vol.stampBox(2, 4, cz - 2, 3, 6, cz + 2, p.brassLight, 2);
      vol.stampBox(vol.sx - 4, 4, cz - 2, vol.sx - 3, 6, cz + 2, p.brassLight, 2);
      vol.clearBox(5, 4, cz - 1, vol.sx - 6, 6, cz + 1);
      vol.stampBox(6, 3, cz - 1, vol.sx - 7, 3, cz + 1, p.detailC, 1);
      // Iron-core grinding wheel resting inside trough (`y = 4..10`) + wooden axle handles
      vol.stampEllipsoid(cx, 7, cz, 3.2, 3.2, 1.0, p.accentTop, 2);
      vol.stampBox(cx - 1, 7, cz - 4, cx + 1, 8, cz + 4, p.detailB, 1);
      vol.stampBox(3, 2, cz + 3, 5, 3, cz + 4, p.detailA, 2);
      vol.set(vol.sx - 5, 2, cz + 3, p.bodyAlt, 1);
    }
  } else {
    const isRack = spec.id === 'c9_har_painted_porcelain_rack';
    const isTome = spec.id === 'c9_har_illustrated_almanac_tome';
    if (isRack) {
      // Cherrywood upright plate rack (`y = 2..13`) + two painted porcelain plates firmly seated on rails
      vol.stampBox(3, 2, 5, vol.sx - 4, 3, 11, p.bodyMain, 1);
      vol.stampBox(4, 3, 5, 5, 13, 6, p.bodyAlt, 1);
      vol.stampBox(vol.sx - 6, 3, 5, vol.sx - 5, 13, 6, p.bodyAlt, 1);
      vol.stampBox(4, 12, 5, vol.sx - 5, 13, 6, p.brassMain, 2);
      // Large painted plate seated on `y = 3` rail (`y = 3..12, z = 7..8`)
      vol.stampEllipsoid(cx, 8, 7, 4.8, 4.8, 1.1, (_x, y) => {
        if (y >= 11 || y <= 4) return p.detailA;
        if (y === 8) return p.detailC;
        return p.accentTop;
      }, 2);
      // Smaller foreground saucer plate seated on `y = 3` rail (`y = 3..9, z = 10..11`)
      vol.stampEllipsoid(cx, 6, 10, 3.4, 3.4, 1.0, (_x, y) =>
        y >= 8 ? p.brassLight : p.detailB,
        2
      );
    } else if (isTome) {
      // Reading easel + open embossed leather farming almanac
      vol.stampBox(4, 2, 4, vol.sx - 5, 4, vol.sz - 5, p.baseMid, 1);
      vol.stampBox(3, 4, 4, cx, 6, vol.sz - 4, p.bodyMain, 1);
      vol.stampBox(cx, 4, 4, vol.sx - 4, 6, vol.sz - 4, p.bodyAlt, 1);
      // Cream hemp-paper pages + botanical green leaf & red blossom illustration
      vol.stampBox(4, 6, 5, cx - 1, 8, vol.sz - 5, p.accentTop, 2);
      vol.stampBox(cx + 1, 6, 5, vol.sx - 5, 8, vol.sz - 5, p.detailA, 2);
      vol.stampBox(cx + 2, 8, 7, cx + 4, 9, 10, p.detailB, 1);
      vol.set(cx + 3, 9, 8, p.detailC, 2);
      vol.set(3, 6, vol.sz - 4, p.brassLight, 2);
    } else {
      // Velvet-lined sandalwood beeswax signet casket (`蜜蜡封章组`)
      vol.sculptHollowVessel({
        cx,
        cz: cz + 1,
        y0: 2,
        y1: 6,
        rxBottom: 6.0,
        rzBottom: 4.2,
        rxTop: 6.2,
        rzTop: 4.4,
        wallThickness: 1.4,
        floorLayers: 2,
        outerColor: p.bodyMain,
        innerColor: p.accentTop,
        rimColor: p.brassMain,
        matKey: 1,
        rimMatKey: 2,
      });
      vol.stampBox(4, 6, 4, vol.sx - 5, 12, 5, p.bodyAlt, 1);
      vol.stampBox(cx - 2, 8, 5, cx + 2, 10, 5, p.brassLight, 2);
      // Turned signet stamp + 3 colored beeswax sticks inside velvet tray
      vol.stampBox(cx - 4, 4, cz + 1, cx - 3, 9, cz + 2, p.brassMain, 2);
      vol.stampBox(cx, 4, cz, cx, 5, cz + 3, p.detailA, 2);
      vol.stampBox(cx + 2, 4, cz, cx + 2, 5, cz + 3, p.detailB, 2);
      vol.stampBox(cx + 4, 4, cz, cx + 4, 5, cz + 3, p.detailC, 2);
    }
  }

  return vol;
}

export const MASTERCRAFT_BLUEPRINTS_SPECS = Object.freeze([
  {
    id: 'c9_har_cloisonne_tea_set',
    name: '掐釉茶具组',
    nameEn: 'Cloisonne Enamel Tea Service',
    lore: '铜胎掐丝填烧孔雀蓝与鎏金缠枝纹的一壶四杯，配乌木沥水茶盘，注水断水利落且握感温润不烫手。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'tea_and_decanter_tray',
    rarityTier: 4,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_cloisonne_teaset',
    appearanceSignature: 'sig_c9_peacock_cloisonne_tray',
    biomeTags: ['tea_pavilion', 'manor_parlor'],
    climateTags: ['all_season', 'indoor_hearth'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.018,
    grid: { sx: 20, sy: 15, sz: 18 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'tea_set', 'cloisonne', 'slow_life'],
    palette: {
      baseDark: 0x1e1b18,
      baseMid: 0x3b2f2f,
      inlayTrim: 0x78350f,
      brassMain: 0xd97706,
      brassLight: 0xfacc15,
      bodyMain: 0x0284c7,
      bodyAlt: 0x0369a1,
      accentTop: 0xf59e0b,
      detailA: 0x10b981,
      detailB: 0x38bdf8,
      detailC: 0xe11d48,
    },
  },
  {
    id: 'c9_har_thermostat_wine_cask',
    name: '恒温藏酒桶',
    nameEn: 'Frost-Core Thermostat Wine Cask',
    lore: '双层厚白橡木桶箍着锻铜箍带与冰晶夹层塞，龙头配有黄铜滴酒托盘，盛夏亦能长久锁住佳酿窖温。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'horizontal_cask_and_box',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_thermostat_cask',
    appearanceSignature: 'sig_c9_copperhoop_chill_cask',
    biomeTags: ['wine_cellar', 'tavern_counter'],
    climateTags: ['cool_cellar', 'warm_summer'],
    cultureTags: ['commonwealth_copperanvil', 'kingdom_morningstar'],
    voxelSizeMeters: 0.024,
    grid: { sx: 20, sy: 17, sz: 18 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'wine_cask', 'brewing_craft', 'slow_life'],
    palette: {
      baseDark: 0x3e2723,
      baseMid: 0x4e342e,
      inlayTrim: 0x6d4c41,
      brassMain: 0xb45309,
      brassLight: 0xf59e0b,
      bodyMain: 0x8d6e63,
      bodyAlt: 0x795548,
      accentTop: 0x5d4037,
      detailA: 0x38bdf8,
      detailB: 0xbae6fd,
      detailC: 0x991b1b,
    },
  },
  {
    id: 'c9_har_glass_seedling_terrarium',
    name: '玻璃育苗箱',
    nameEn: 'Beveled Glass Seedling Terrarium',
    lore: '榫卯红松底座镶嵌斜顶透光净玻璃窗格，箱内铺着保湿苔泥与铜制喷雾小壶，娇贵奇花异草四季皆可发芽。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'terrarium_and_siphon',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_glass_terrarium',
    appearanceSignature: 'sig_c9_pine_glass_wardian_case',
    biomeTags: ['sunroom_garden', 'greenhouse_bench'],
    climateTags: ['humid_warm', 'all_season'],
    cultureTags: ['concord_emerald_bough', 'neutral_clockwork_relic_expedition'],
    voxelSizeMeters: 0.024,
    grid: { sx: 18, sy: 18, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'terrarium', 'horticulture', 'slow_life'],
    palette: {
      baseDark: 0x5c341e,
      baseMid: 0x7c4728,
      inlayTrim: 0x3f2e21,
      brassMain: 0xb45309,
      brassLight: 0xfbbf24,
      bodyMain: 0xbae6fd,
      bodyAlt: 0xe0f2fe,
      accentTop: 0x7dd3fc,
      detailA: 0x15803d,
      detailB: 0x84cc16,
      detailC: 0xf43f5e,
    },
  },
  {
    id: 'c9_har_brass_siphon_coffeepot',
    name: '黄铜咖啡壶',
    nameEn: 'Hammered Brass Siphon Coffeepot',
    lore: '手工捶打黄铜支架托起上下双层耐热玻壶，底座酒精灯燃起幽蓝小火，萃出的深焙咖啡醇香浓郁无渣。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'terrarium_and_siphon',
    rarityTier: 3,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_siphon_coffeepot',
    appearanceSignature: 'sig_c9_brass_vacuum_siphon',
    biomeTags: ['study_desk', 'guild_salon'],
    climateTags: ['all_season', 'morning_mist'],
    cultureTags: ['neutral_clockwork_relic_expedition', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.018,
    grid: { sx: 18, sy: 19, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'coffeepot', 'brass_craft', 'slow_life'],
    palette: {
      baseDark: 0x3b2314,
      baseMid: 0x5c3820,
      inlayTrim: 0x784b2c,
      brassMain: 0xd97706,
      brassLight: 0xfacc15,
      bodyMain: 0x451a03,
      bodyAlt: 0xe0f2fe,
      accentTop: 0x92400e,
      detailA: 0x38bdf8,
      detailB: 0x2563eb,
      detailC: 0xf8fafc,
    },
  },
  {
    id: 'c9_har_walnut_tiered_lunchbox',
    name: '胡桃木食盒',
    nameEn: 'Black Walnut Three-Tier Food Box',
    lore: '油润黑胡桃木精制的三层提梁食盒，边角包嵌黄铜如意云片并设透气暗格，远足野餐仍能保持饭菜温热。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'horizontal_cask_and_box',
    rarityTier: 2,
    guildRank: 'E',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_walnut_lunchbox',
    appearanceSignature: 'sig_c9_tiered_walnut_carrier',
    biomeTags: ['country_trail', 'courtyard_table'],
    climateTags: ['clear_spring', 'clear_autumn'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.020,
    grid: { sx: 18, sy: 18, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'lunchbox', 'woodworking', 'slow_life'],
    palette: {
      baseDark: 0x291d16,
      baseMid: 0x3f2d21,
      inlayTrim: 0x5c4130,
      brassMain: 0xd97706,
      brassLight: 0xfde047,
      bodyMain: 0x4a3222,
      bodyAlt: 0x63442f,
      accentTop: 0x7c563c,
      detailA: 0x991b1b,
      detailB: 0xfef3c7,
      detailC: 0x15803d,
    },
  },
  {
    id: 'c9_har_celadon_wine_decanter',
    name: '青纹醒酒器',
    nameEn: 'Crackle-Celadon Crystal Decanter',
    lore: '高透吹制水晶宽腹醒酒瓶配青釉冰裂纹底座，修长斜口令陈年红酒顺壁舒展呼吸，单宁柔顺果香倍增。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'tea_and_decanter_tray',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_celadon_decanter',
    appearanceSignature: 'sig_c9_crystal_celadon_carafe',
    biomeTags: ['banquet_table', 'wine_cellar'],
    climateTags: ['all_season', 'evening_feast'],
    cultureTags: ['concord_emerald_bough', 'kingdom_morningstar'],
    voxelSizeMeters: 0.018,
    grid: { sx: 20, sy: 15, sz: 18 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'decanter', 'glass_celadon', 'slow_life'],
    palette: {
      baseDark: 0x134e4a,
      baseMid: 0x0f766e,
      inlayTrim: 0x5eead4,
      brassMain: 0xd4a348,
      brassLight: 0xfef08a,
      bodyMain: 0x9f1239,
      bodyAlt: 0xe0f2fe,
      accentTop: 0x99f6e4,
      detailA: 0xbe123c,
      detailB: 0xf43f5e,
      detailC: 0xf8fafc,
    },
  },
  {
    id: 'c9_har_rattan_picnic_hamper',
    name: '藤编野餐篮',
    nameEn: 'Woven Rattan Gingham Picnic Hamper',
    lore: '柔韧水藤细密编织的双开盖手提篮，内衬红白格棉麻餐布并扣紧刀叉瓷盘，装满果酱面包便可出门踏青。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'horizontal_cask_and_box',
    rarityTier: 2,
    guildRank: 'E',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_picnic_hamper',
    appearanceSignature: 'sig_c9_rattan_gingham_hamper',
    biomeTags: ['meadow_lawn', 'lakeside_shade'],
    climateTags: ['sunny_spring', 'warm_breeze'],
    cultureTags: ['kingdom_morningstar', 'concord_emerald_bough'],
    voxelSizeMeters: 0.022,
    grid: { sx: 18, sy: 18, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'picnic_hamper', 'basketry', 'slow_life'],
    palette: {
      baseDark: 0x78350f,
      baseMid: 0x92400e,
      inlayTrim: 0xfef2f2,
      brassMain: 0xb45309,
      brassLight: 0xfbbf24,
      bodyMain: 0xd97706,
      bodyAlt: 0xb45309,
      accentTop: 0xdc2626,
      detailA: 0x7c2d12,
      detailB: 0xf8fafc,
      detailC: 0x16a34a,
    },
  },
  {
    id: 'c9_har_zisha_charcoal_teastove',
    name: '紫砂小茶炉',
    nameEn: 'Crimson Zisha Olive-Coal Teastove',
    lore: '朱泥紫砂手工拍打的矮脚风炉与侧把砂铫，炉膛橄榄炭火微红无烟，慢煮山泉水声如松风阵阵。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'stove_and_mortar',
    rarityTier: 4,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_zisha_teastove',
    appearanceSignature: 'sig_c9_zisha_brazier_kettle',
    biomeTags: ['bamboo_courtyard', 'cloud_pavilion'],
    climateTags: ['cool_mist', 'winter_hearth'],
    cultureTags: ['neutral_astral_monastic_order', 'concord_emerald_bough'],
    voxelSizeMeters: 0.019,
    grid: { sx: 18, sy: 16, sz: 18 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'zisha_stove', 'tea_ceremony', 'slow_life'],
    palette: {
      baseDark: 0x292524,
      baseMid: 0x44403c,
      inlayTrim: 0x78716c,
      brassMain: 0x9a3412,
      brassLight: 0xd97706,
      bodyMain: 0x7c2d12,
      bodyAlt: 0x991b1b,
      accentTop: 0x5c2415,
      detailA: 0xff5917,
      detailB: 0xfacc15,
      detailC: 0xa8a29e,
    },
  },
  {
    id: 'c9_har_painted_porcelain_rack',
    name: '彩瓷挂盘架',
    nameEn: 'Cherrywood Painted Porcelain Rack',
    lore: '深色樱桃木立式雕花架稳稳承托三面手绘釉下彩瓷盘，盘面绘有四季麦穗与果枝，点亮膳房温馨雅致气息。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'display_rack_and_tome',
    rarityTier: 2,
    guildRank: 'E',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_porcelain_rack',
    appearanceSignature: 'sig_c9_cherrywood_plate_stand',
    biomeTags: ['homestead_kitchen', 'dining_sideboard'],
    climateTags: ['all_season', 'indoor_warmth'],
    cultureTags: ['kingdom_morningstar', 'kingdom_greyharbor_south'],
    voxelSizeMeters: 0.022,
    grid: { sx: 18, sy: 16, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'porcelain_rack', 'ceramics', 'slow_life'],
    palette: {
      baseDark: 0x451a03,
      baseMid: 0x7c2d12,
      inlayTrim: 0x9a3412,
      brassMain: 0xd97706,
      brassLight: 0xfde047,
      bodyMain: 0x5c2b16,
      bodyAlt: 0x78350f,
      accentTop: 0xf8fafc,
      detailA: 0x1d4ed8,
      detailB: 0x38bdf8,
      detailC: 0xe11d48,
    },
  },
  {
    id: 'c9_har_brass_spice_mortar_mill',
    name: '香料铜药碾',
    nameEn: 'Cast-Brass Boat Spice Roller Mill',
    lore: '厚重铸铜船形碾槽配双柄铁芯滚轮与小铜杵，轻易将肉豆蔻与干花椒碾成细粉，槽底暗抽盒收粉不洒分毫。',
    category: 'prop',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'stove_and_mortar',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_brass_spicemill',
    appearanceSignature: 'sig_c9_brass_trough_roller_mill',
    biomeTags: ['apothecary_bench', 'spice_pantry'],
    climateTags: ['dry_indoors', 'all_season'],
    cultureTags: ['neutral_mistfen_apothecary_coven', 'commonwealth_copperanvil'],
    voxelSizeMeters: 0.019,
    grid: { sx: 18, sy: 14, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'spice_mill', 'apothecary_craft', 'slow_life'],
    palette: {
      baseDark: 0x3b281a,
      baseMid: 0x5c3f28,
      inlayTrim: 0x785336,
      brassMain: 0xb45309,
      brassLight: 0xf59e0b,
      bodyMain: 0xd97706,
      bodyAlt: 0x92400e,
      accentTop: 0x475569,
      detailA: 0xfbbf24,
      detailB: 0x7c2d12,
      detailC: 0xdc2626,
    },
  },
  {
    id: 'c9_har_beeswax_seal_stamp_kit',
    name: '蜜蜡封章组',
    nameEn: 'Sandalwood Beeswax Signet Casket',
    lore: '丝绒衬垫木匣内收齐檀柄黄铜火漆章、熔蜡小铜勺与三色蜂蜡条，为私酿酒瓶与礼盒钤盖专属庄园印记。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'display_rack_and_tome',
    rarityTier: 3,
    guildRank: 'D',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_beeswax_sealkit',
    appearanceSignature: 'sig_c9_velvet_waxseal_casket',
    biomeTags: ['manor_study', 'cellar_workbench'],
    climateTags: ['all_season', 'indoor_hearth'],
    cultureTags: ['kingdom_morningstar', 'neutral_astral_monastic_order'],
    voxelSizeMeters: 0.018,
    grid: { sx: 18, sy: 15, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'wax_seal', 'stationery_craft', 'slow_life'],
    palette: {
      baseDark: 0x3b1d14,
      baseMid: 0x5c2d1e,
      inlayTrim: 0x7f1d1d,
      brassMain: 0xd97706,
      brassLight: 0xfacc15,
      bodyMain: 0x4a2518,
      bodyAlt: 0x6b3522,
      accentTop: 0x991b1b,
      detailA: 0xe11d48,
      detailB: 0xf59e0b,
      detailC: 0x0284c7,
    },
  },
  {
    id: 'c9_har_illustrated_almanac_tome',
    name: '手绘农事书',
    nameEn: 'Embossed Leather Farming Almanac',
    lore: '压花牛皮硬壳装帧的厚实手抄农书，麻纸内页彩绘二十四节气嫁接秘法并夹着干花标本，翻阅墨香伴着草木气。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    sculptArchetype: 'display_rack_and_tome',
    rarityTier: 4,
    guildRank: 'C',
    familyId: 'fam_c9_artisan_blueprint',
    variantId: 'var_farming_almanac',
    appearanceSignature: 'sig_c9_pressed_flower_almanac',
    biomeTags: ['homestead_desk', 'monastery_library'],
    climateTags: ['all_season', 'quiet_study'],
    cultureTags: ['neutral_astral_monastic_order', 'concord_emerald_bough'],
    voxelSizeMeters: 0.019,
    grid: { sx: 18, sy: 14, sz: 16 },
    declaredPrimitives: 58,
    declaredVertices: 3150,
    tags: ['c9', 'mastercraft', 'blueprint', 'almanac_tome', 'agronomy_lore', 'slow_life'],
    palette: {
      baseDark: 0x3e2723,
      baseMid: 0x5d4037,
      inlayTrim: 0x8d6e63,
      brassMain: 0xd4a348,
      brassLight: 0xfef08a,
      bodyMain: 0x14532d,
      bodyAlt: 0x166534,
      accentTop: 0xfef3c7,
      detailA: 0xf5ebe0,
      detailB: 0x15803d,
      detailC: 0xe11d48,
    },
  },
]);
