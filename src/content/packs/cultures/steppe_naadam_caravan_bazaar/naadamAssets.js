/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/naadamAssets.js
 * 12 full-spectrum cultural micro-voxel assets for the Steppe Naadam Festival,
 * Silk-Road Camel Caravan Bazaar, and Leasable Feltweaver Saddle Workshop
 * (`pack_c4_culture_steppe_naadam_caravan_bazaar`, domain: 'cultures').
 */

import {
  ArchitecturalMassingAndDecayBase,
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  MonsterCulinaryIngredientAndDishBase,
  NaturalFaunaSizeTierArchetypeBase,
  PlaceableInteriorFurnishingBase,
  PROSPERITY_STATES,
  QuestChainGraphBase,
  normalizeProsperityState,
  validatePlainNaturalFaunaName,
} from '../../../../registry/PolymorphicBaseClasses.js';

import {
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE,
  NAADAM_PALETTE,
  hashNaadam3,
  parseDyeHex,
  scaleRgbHex,
  createSocketTransform,
  createInteractionSocket,
  makeAabbCollider,
  NaadamVoxelVolume,
  stampSteppedOctagonalGerRoof,
  applyNaadamBuildingProsperity,
  buildNaadamVisualHandle,
} from './naadamVoxelEngine.js';

const POLITY_ID = 'neutral_steppe_nomad_khanate';
const PACK_DOMAIN = 'cultures';

const BUILDING_MAT_KEYS = Object.freeze([
  'naadam_birch_felt_matte',
  'naadam_gilded_bronze_metal',
  'naadam_hearth_lantern_emissive',
]);
const PROP_MAT_KEYS = Object.freeze([
  'naadam_craft_matte',
  'naadam_silver_brass_metal',
]);
const HEARTH_MAT_KEYS = Object.freeze([
  'naadam_hearth_iron_stone',
  'naadam_hearth_ember_glow',
]);
const GARMENT_MAT_KEYS = Object.freeze([
  'naadam_garment_fabric_matte',
  'naadam_garment_hardware_metal',
]);
const CULINARY_SINGLE_MAT_KEY = Object.freeze([
  'naadam_culinary_tea_matte',
]);
const FAUNA_MAT_KEYS = Object.freeze([
  'naadam_camel_wool_matte',
  'naadam_camel_hoof_eye_accent',
]);

function makeIconRecipe(id, azimuthDeg = 36, elevationDeg = 28) {
  return Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg,
    elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });
}

function makeVoxelBudget(category, maxP, decP, maxV, decV, maxDC, decDC, matKeys, voxelSizeMeters) {
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: maxP,
    declaredPrimitives: decP,
    maxVertices: maxV,
    declaredVertices: decV,
    maxDrawCalls: maxDC,
    declaredDrawCalls: decDC,
    sharedMaterialKeys: matKeys,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });
}

/* ============================================================================
 * GROUP 1: Caravan Exchange Building & Leasable Feltweaver Yurt Shop (-2.2m plinth)
 * ========================================================================== */

function stampBazaarStonePlinth(vol, x0, z0, x1, z1, p) {
  const fTop = vol.foundationVoxels - 1; // vy = 9 -> top y = 0.0m, vy = 0 -> bottom y = -2.2m
  vol.box(x0 - 2, 0, z0 - 2, x1 + 2, 3, z1 + 2, (vx, vy, vz) =>
    ((hashNaadam3(vx >> 2, vy, vz >> 2) & 1) === 0 ? p.stoneBaseB : p.stoneBaseA)
  );
  vol.box(x0 - 1, 4, z0 - 1, x1 + 1, fTop - 1, z1 + 1, (vx, vy, vz) =>
    ((hashNaadam3(vx >> 2, vy, vz >> 2) & 1) === 0 ? p.stoneBaseA : p.stoneTrim)
  );
  vol.box(x0 - 1, fTop, z0 - 1, x1 + 1, fTop, z1 + 1, p.stoneTrim);
  vol.box(x0, fTop, z0, x1, fTop, z1, (vx, _vy, vz) =>
    ((((vx >> 2) + (vz >> 2)) & 1) === 0 ? p.earthFloorA : p.earthFloorB)
  );
}

function carveBazaarPortal(vol, side, wallCoord, centerU, bVy, halfSpanV, clearHeightV, p) {
  if (side === '+z') {
    vol.box(centerU - halfSpanV - 1, bVy, wallCoord - 2, centerU + halfSpanV + 1, bVy + clearHeightV + 1, wallCoord + 1, p.cedarDark);
    vol.box(centerU - halfSpanV + 1, bVy, wallCoord - 3, centerU + halfSpanV, bVy + clearHeightV - 1, wallCoord + 2, 0);
    vol.box(centerU - 2, bVy + clearHeightV + 1, wallCoord, centerU + 2, bVy + clearHeightV + 2, wallCoord + 1, p.gildedGold, MAT_METAL);
  } else {
    vol.box(wallCoord - 2, bVy, centerU - halfSpanV - 1, wallCoord + 1, bVy + clearHeightV + 1, centerU + halfSpanV + 1, p.cedarDark);
    vol.box(wallCoord - 3, bVy, centerU - halfSpanV + 1, wallCoord + 2, bVy + clearHeightV - 1, wallCoord + 2, 0);
    vol.box(wallCoord, bVy + clearHeightV + 1, centerU - 2, wallCoord + 1, bVy + clearHeightV + 2, centerU + 2, p.gildedGold, MAT_METAL);
  }
}

function sculptCaravanWoolExchange(p, prosperityState) {
  // Courtyard-compound Silk-Road camel caravan wool & spice exchange (66 x 56 x 62 at 0.22m)
  const vol = new NaadamVoxelVolume(66, 56, 62, 0.22, 10);
  const bVy = 10;
  stampBazaarStonePlinth(vol, 6, 6, 59, 55, p);

  // Rear principal 2-story octagonal weigh-house & spice appraisal ger hall (x=15..50, z=9..36)
  vol.octagonalWall(33, 22, bVy, bVy + 24, 16, 13, 2, (vx, vy, vz) => {
    if (vy === bVy + 13 || vy === bVy + 23) return p.madderRed;
    if (vy === bVy + 14) return p.tengriSkySilk;
    return (((vx + vz) >> 2) & 1) === 0 ? p.feltCream : p.feltWarm;
  });
  // 2F merchant ledger mezzanine slab at vy = bVy + 14 (y = 3.08m)
  vol.box(20, bVy + 14, 13, 46, bVy + 14, 30, p.birchCarved);
  vol.box(28, bVy + 14, 18, 38, bVy + 14, 26, 0);
  stampSteppedOctagonalGerRoof(vol, 33, 22, bVy + 25, 17, 11, p, { wingFinial: true });

  // West & East carved white-birch covered trading colonnade wings flanking bazaar courtyard
  for (const wx0 of [8, 50]) {
    const wx1 = wx0 + 7;
    vol.box(wx0, bVy, 20, wx1, bVy + 13, 50, p.birchWhite);
    vol.box(wx0 + 2, bVy, 22, wx1 - 2, bVy + 12, 48, 0);
    // Open inner courtyard arches + stacked wool & spice bales inside wings
    const openX = wx0 === 8 ? wx1 - 1 : wx0;
    vol.box(openX, bVy, 25, openX + 1, bVy + 9, 45, 0);
    for (const pz of [29, 37, 43]) {
      vol.box(openX, bVy, pz, openX, bVy + 12, pz, p.cedarDark);
      vol.box(wx0 + 2, bVy, pz - 2, wx0 + 5, bVy + 3, pz, wx0 === 8 ? p.feltWarm : p.safflowerOrange);
    }
    // Stepped felt-and-birch wing roofs
    for (let s = 0; s <= 3; s += 1) {
      vol.box(wx0 - 1 + s, bVy + 14 + s, 19, wx1 + 1 - s, bVy + 14 + s, 51, (s & 1) === 0 ? p.cedarDark : p.feltCream);
    }
  }

  // Front (+Z) carved-birch caravan gateway beam & hanging bronze camel-bell beam (z = 48..52)
  vol.box(16, bVy + 14, 48, 49, bVy + 16, 51, p.cedarDark);
  vol.box(17, bVy + 16, 49, 48, bVy + 17, 50, p.madderRed);
  vol.box(30, bVy + 17, 50, 35, bVy + 20, 51, p.gildedGold, MAT_METAL);
  if (prosperityState !== PROSPERITY_STATES.RUINED) {
    vol.box(22, bVy + 12, 50, 22, bVy + 13, 50, p.hearthGlow, MAT_EMISSIVE);
    vol.box(43, bVy + 12, 50, 43, bVy + 13, 50, p.hearthGlow, MAT_EMISSIVE);
  }

  // Wide caravan entrance (+Z 9 voxels = 1.98m >= 1.4m) & inner hall portal & East portal
  carveBazaarPortal(vol, '+z', 50, 33, bVy, 5, 13, p);
  carveBazaarPortal(vol, '+z', 35, 33, bVy, 4, 12, p);
  carveBazaarPortal(vol, '+x', 57, 35, bVy, 4, 12, p);

  const winCol = prosperityState === PROSPERITY_STATES.RUINED ? p.charredWood : p.hearthGlow;
  const winMat = prosperityState === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  for (const wx of [24, 42]) {
    vol.box(wx, bVy + 5, 10, wx + 1, bVy + 19, 10, winCol, winMat);
  }

  return { vol, metaSpec: { x0: 8, x1: 57, z0: 9, z1: 51, wallTopVy: bVy + 24 } };
}

function sculptLeasableFeltweaverYurtShop(p, prosperityState) {
  // Leasable artisan feltweaver & saddle-maker yurt workshop (54 x 50 x 52 at 0.22m, -2.2m plinth)
  const vol = new NaadamVoxelVolume(54, 50, 52, 0.22, 10);
  const bVy = 10;
  stampBazaarStonePlinth(vol, 7, 7, 46, 44, p);

  // Main octagonal feltweaver workshop yurt with decorative colorful wool bands
  vol.octagonalWall(25, 24, bVy, bVy + 20, 14, 13, 2, (vx, vy, vz) => {
    if (vy === bVy + 12) return p.safflowerOrange;
    if (vy === bVy + 19) return p.madderRed;
    return (((vx + vz) >> 2) & 1) === 0 ? p.feltCream : p.birchWhite;
  });
  // Half-mezzanine 2F felt-drying loft at rear half (vy = bVy + 13 -> y = 2.86m)
  vol.box(14, bVy + 13, 13, 36, bVy + 13, 23, p.birchCarved);
  stampSteppedOctagonalGerRoof(vol, 25, 24, bVy + 21, 15, 10, p, {
    accentBandHex: p.safflowerOrange,
    wingFinial: false,
  });

  // Attached East carved-birch saddle display porch & wool-dyeing lean-to rack (x=37..45, z=17..35)
  vol.box(37, bVy, 17, 45, bVy + 12, 35, p.birchWhite);
  vol.box(39, bVy, 19, 43, bVy + 11, 33, 0);
  for (let s = 0; s <= 3; s += 1) {
    vol.box(37 + s, bVy + 13 + s, 16, 46 - s, bVy + 13 + s, 36, p.cedarDark);
  }
  // Exterior wooden drying frame draped with dyed madder & sky-blue felt bolts on front-right
  vol.box(36, bVy, 39, 36, bVy + 9, 39, p.cedarDark);
  vol.box(43, bVy, 39, 43, bVy + 9, 39, p.cedarDark);
  vol.box(36, bVy + 9, 39, 43, bVy + 9, 39, p.cedarDark);
  vol.box(37, bVy + 3, 39, 39, bVy + 8, 39, p.madderRed);
  vol.box(40, bVy + 3, 39, 42, bVy + 8, 39, p.tengriSkySilk);

  // Physical front wooden lease & shop-name signboard post outside left of front doorway!
  vol.box(16, bVy, 39, 16, bVy + 10, 39, p.cedarDark);
  vol.box(16, bVy + 9, 39, 19, bVy + 9, 39, p.cedarDark);
  vol.box(17, bVy + 6, 39, 19, bVy + 8, 39, p.birchCarved);

  // Front shop doorway (+Z 8 voxels = 1.76m >= 1.35m) & East workshop doorway
  carveBazaarPortal(vol, '+z', 37, 25, bVy, 4, 12, p);
  carveBazaarPortal(vol, '+x', 45, 26, bVy, 4, 11, p);

  const winCol = prosperityState === PROSPERITY_STATES.RUINED ? p.charredWood : p.hearthGlow;
  const winMat = prosperityState === PROSPERITY_STATES.RUINED ? MAT_MATTE : MAT_EMISSIVE;
  vol.box(17, bVy + 4, 37, 19, bVy + 8, 37, winCol, winMat);
  vol.box(31, bVy + 4, 37, 33, bVy + 8, 37, winCol, winMat);

  return { vol, metaSpec: { x0: 11, x1: 45, z0: 11, z1: 39, wallTopVy: bVy + 20 } };
}

function buildSplitBuildingPhysics(id, ownerNum, halfW, halfD, wallHeightM, doorClearWidthM, doorClearHeightM, floorElevationsM) {
  const wallT = 0.44;
  const hDoor = doorClearWidthM * 0.5;
  const sideHalf = 0.75;

  const floors = Object.freeze(
    floorElevationsM.map((topY, idx) =>
      Object.freeze({
        id: ownerNum * 10 + idx,
        domainId: 0,
        floorId: idx,
        ownerId: ownerNum,
        bottomY: idx === 0 ? -2.2 : Math.round((topY - 0.22) * 100) / 100,
        topY,
        y: topY,
        minX: -halfW + 0.6,
        maxX: halfW - 0.6,
        minZ: -halfD + 0.6,
        maxZ: halfD - 0.6,
        normalX: 0,
        normalY: 1,
        normalZ: 0,
        flags: 17,
        revision: 1,
      })
    )
  );

  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_plinth`, id, { x: -halfW, y: -2.2, z: -halfD }, { x: halfW, y: 0, z: halfD }, { tag: 'foundation_plinth' }),
    makeAabbCollider(`${id}_col_front_l`, id, { x: -halfW, y: 0, z: halfD - wallT }, { x: -hDoor, y: wallHeightM, z: halfD }, { tag: 'wall_front_left' }),
    makeAabbCollider(`${id}_col_front_r`, id, { x: hDoor, y: 0, z: halfD - wallT }, { x: halfW, y: wallHeightM, z: halfD }, { tag: 'wall_front_right' }),
    makeAabbCollider(`${id}_col_front_top`, id, { x: -hDoor, y: doorClearHeightM, z: halfD - wallT }, { x: hDoor, y: wallHeightM, z: halfD }, { tag: 'wall_front_lintel' }),
    makeAabbCollider(`${id}_col_back`, id, { x: -halfW, y: 0, z: -halfD }, { x: halfW, y: wallHeightM, z: -halfD + wallT }, { tag: 'wall_back' }),
    makeAabbCollider(`${id}_col_west`, id, { x: -halfW, y: 0, z: -halfD + wallT }, { x: -halfW + wallT, y: wallHeightM, z: halfD - wallT }, { tag: 'wall_west' }),
    makeAabbCollider(`${id}_col_east_n`, id, { x: halfW - wallT, y: 0, z: -halfD + wallT }, { x: halfW, y: wallHeightM, z: -sideHalf }, { tag: 'wall_east_north' }),
    makeAabbCollider(`${id}_col_east_s`, id, { x: halfW - wallT, y: 0, z: sideHalf }, { x: halfW, y: wallHeightM, z: halfD - wallT }, { tag: 'wall_east_south' }),
  ]);

  const portals = Object.freeze([
    Object.freeze({
      id: `${id}_portal_front`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: 0, y: doorClearHeightM * 0.5, z: halfD }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: doorClearWidthM,
      height: doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
    Object.freeze({
      id: `${id}_portal_east`,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: halfW, y: 1.32, z: 0 }),
      normal: Object.freeze({ x: 1, y: 0, z: 0 }),
      width: 1.5,
      height: 2.64,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  return { floors, colliders, portals };
}

function createCaravanExchangeBuildingEntry() {
  const id = 'c4_sk_bld_caravan_camel_wool_exchange';
  const halfW = 6.6;
  const halfD = 6.16;
  const wallHeightM = 5.5;
  const doorClearWidthM = 1.98;
  const doorClearHeightM = 2.86;
  const { floors, colliders, portals } = buildSplitBuildingPhysics(
    id,
    801,
    halfW,
    halfD,
    wallHeightM,
    doorClearWidthM,
    doorClearHeightM,
    [0, 3.08]
  );

  const iconRecipe = makeIconRecipe(id, 38, 30);
  const buildingMeta = Object.freeze({
    buildingRole: 'caravan_wool_spice_exchange',
    polityId: POLITY_ID,
    stories: 2,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  const interactionSockets = Object.freeze([
    createInteractionSocket(id, 'wool_spice_scale_counter', 'trade_caravan_commodities', { x: 0, y: 0, z: -1.2 }),
    createInteractionSocket(id, 'caravan_ledger_loft', 'inspect_silkroad_manifest', { x: -1.8, y: 3.08, z: -1.5 }),
  ]);

  const tags = Object.freeze([
    'cultures',
    'steppe_nomad',
    'naadam_bazaar',
    'building',
    'caravan_exchange',
    'courtyard_compound',
  ]);

  return Object.freeze({
    id,
    name: '丝路驼铃皮毛香料互市大驿馆',
    nameEn: 'Silk-Road Camel-Bell Fur and Spice Exchange Caravanserai',
    lore: '连通金帐王庭与西域商道的合院式互市大驿馆，中庭可容整队双峰绒驼卸货过秤，主殿覆厚毛毡阶梯八角穹庐顶，两翼雕花白桦连廊堆满羊毛毡卷与异域香料。',
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'ArchitecturalMassingAndDecayBase',
    tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: -2.2, z: -halfD }),
      max: Object.freeze({ x: halfW, y: 10.12, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget: makeVoxelBudget('building', 320, 238, 24000, 16000, 6, 3, BUILDING_MAT_KEYS, 0.22),
    iconRecipe,
    buildingMeta,
    createInstance() {
      return new ArchitecturalMassingAndDecayBase({
        id,
        name: '丝路驼铃皮毛香料互市大驿馆',
        nameEn: 'Silk-Road Camel-Bell Fur and Spice Exchange Caravanserai',
        lore: '连通金帐王庭与西域商道的合院式互市大驿馆。',
        icon: iconRecipe.recipeId,
        tags: [...tags],
        buildingRole: 'caravan_wool_spice_exchange',
        voxelSize: 0.22,
        stories: 2,
        massingTopology: 'courtyard_compound',
        primaryWidthM: halfW * 2,
        primaryDepthM: halfD * 2,
        primaryWallHeightM: wallHeightM,
        foundationSkirtDepthM: 2.2,
        doorSide: '+z',
      });
    },
    buildVisual(ctx = {}) {
      const state = normalizeProsperityState((ctx && ctx.prosperityState) || PROSPERITY_STATES.FLOURISHING);
      const seed = Number((ctx && ctx.variantSeed) ?? 801);
      const { vol, metaSpec } = sculptCaravanWoolExchange(NAADAM_PALETTE, state);
      applyNaadamBuildingProsperity(vol, metaSpec, NAADAM_PALETTE, state, seed);
      return buildNaadamVisualHandle(id, vol, BUILDING_MAT_KEYS, ctx, {
        enforceGroundBfs: true,
        prosperityState: state,
        massingTopology: 'courtyard_compound',
      });
    },
  });
}

function createLeasableFeltweaverYurtShopEntry() {
  const id = 'c4_sk_prem_feltweaver_saddle_yurt_shop';
  const halfW = 5.28;
  const halfD = 4.84;
  const wallHeightM = 4.62;
  const doorClearWidthM = 1.76;
  const doorClearHeightM = 2.64;
  const { floors, colliders, portals } = buildSplitBuildingPhysics(
    id,
    802,
    halfW,
    halfD,
    wallHeightM,
    doorClearWidthM,
    doorClearHeightM,
    [0, 2.86]
  );

  const iconRecipe = makeIconRecipe(id, 36, 30);
  const buildingMeta = Object.freeze({
    buildingRole: 'leasable_feltweaver_saddle_workshop',
    polityId: POLITY_ID,
    stories: 2,
    prosperityStatesSupported: Object.freeze(['ruined', 'weathered', 'flourishing', 'prosperous']),
    doorClearWidthM,
    doorClearHeightM,
    floors,
    colliders,
    portals,
    zeroFloatingVoxelsVerified: true,
  });

  const interactionSockets = Object.freeze([
    createInteractionSocket(id, 'lease_signboard_plaque', 'inspect_or_sign_premises_lease', { x: -1.98, y: 0, z: 4.1 }),
    createInteractionSocket(id, 'felt_loom_counter', 'operate_feltweaver_shop_counter', { x: 0.4, y: 0, z: -0.9 }),
  ]);

  const tags = Object.freeze([
    'cultures',
    'steppe_nomad',
    'naadam_bazaar',
    'leasable_premises',
    'feltweaver_workshop',
    'weekly_rent_42gp',
  ]);

  return Object.freeze({
    id,
    name: '金帐彩毡鞍具匠人可租毡坊',
    nameEn: 'Golden-Tent Leasable Feltweaver and Saddle-Maker Yurt Shop',
    lore: '设于那达慕商集街首的可承租八角彩毡工坊，门前立有白桦招租字号木牌与彩毡晾晒架，内含宽敞摆设网格供自由陈设擀毡案、雕鞍台与售货柜；邻里相熟时掌管长老会主动体恤减免押金，绝无生硬数字计较。',
    category: 'building',
    domain: PACK_DOMAIN,
    baseClass: 'LeasablePremisesArchetypeBase',
    tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    allowSubmergedBelowZero: true,
    bounds: Object.freeze({
      min: Object.freeze({ x: -halfW, y: -2.2, z: -halfD }),
      max: Object.freeze({ x: halfW, y: 8.8, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget: makeVoxelBudget('building', 320, 205, 24000, 14000, 6, 3, BUILDING_MAT_KEYS, 0.22),
    iconRecipe,
    buildingMeta,
    createInstance() {
      return new LeasablePremisesArchetypeBase({
        id,
        name: '金帐彩毡鞍具匠人可租毡坊',
        nameEn: 'Golden-Tent Leasable Feltweaver and Saddle-Maker Yurt Shop',
        lore: '那达慕商集街首的可承租八角彩毡鞍具匠坊。',
        icon: iconRecipe.recipeId,
        tags: [...tags],
        premisesCategory: 'artisan_workshop',
        isCommercialAllowed: true,
        isResidentialAllowed: true,
        weeklyRentGp: 42,
        securityDepositGp: 84,
        strictRentBounds: true,
        landlordNpcId: 'npc_steppe_bazaar_darughachi',
        interiorGridSpec: {
          gridW: 10,
          gridD: 8,
          ceilingH: 3.2,
          cellSizeM: 0.75,
          entranceCell: { x: 5, z: 7 },
        },
        signboardAnchorSpec: {
          localOffset: { x: -1.98, y: 1.4, z: 4.1 },
          yawRad: 0,
          vacantPlaqueTextZh: '彩毡鞍具吉坊招租 - 周租四十二金并押金面议',
          defaultShopPlaqueZh: '苍风彩毡与错金雕鞍坊',
        },
        workstationAndTrafficSpec: {
          maxWorkstationSlots: 4,
          maxStaffHeadcount: 3,
          baseDailyCustomerFootfall: 16,
          maxConcurrentPatrons: 8,
          avgSpendPerCustomerGp: 2.1,
        },
      });
    },
    buildVisual(ctx = {}) {
      const state = normalizeProsperityState((ctx && ctx.prosperityState) || PROSPERITY_STATES.FLOURISHING);
      const seed = Number((ctx && ctx.variantSeed) ?? 802);
      const { vol, metaSpec } = sculptLeasableFeltweaverYurtShop(NAADAM_PALETTE, state);
      applyNaadamBuildingProsperity(vol, metaSpec, NAADAM_PALETTE, state, seed);
      return buildNaadamVisualHandle(id, vol, BUILDING_MAT_KEYS, ctx, {
        enforceGroundBfs: true,
        prosperityState: state,
        weeklyRentGp: 42,
        exposesRawAffinityNumber: false,
      });
    },
  });
}

/* ============================================================================
 * GROUP 2: 2 Yurt Interior Furnishings (2x2 Tea Hearth & 3x1 Wolf-Tapestry Divan)
 * ========================================================================== */

function sculptArgalTeaHearthBrazier(p) {
  const vol = new NaadamVoxelVolume(24, 18, 24, 0.055, 0);
  // Stepped octagonal stone & chased-brass hearth curb grounded at vy = 0..2
  vol.octagonalWall(12, 12, 0, 1, 10, 10, 10, p.stoneBaseA, MAT_MATTE);
  vol.octagonalWall(12, 12, 2, 2, 10, 10, 2, p.agedBrass, MAT_MATTE);
  // Glowing argal ember bed in center (vy = 2..3)
  vol.octagonalWall(12, 12, 2, 3, 6, 6, 6, p.emberGlow, MAT_EMISSIVE);

  // Four-legged wrought-iron steppe tulga fire-stand & brass collar bands (vy = 3..11)
  for (const [lx, lz] of [[8, 8], [15, 8], [8, 15], [15, 15]]) {
    vol.box(lx, 3, lz, lx + 1, 11, lz + 1, p.darkIron, MAT_MATTE);
  }
  vol.octagonalWall(12, 12, 6, 6, 5, 5, 1, p.gildedGold, MAT_MATTE);
  vol.octagonalWall(12, 12, 10, 10, 6, 6, 1, p.darkIron, MAT_MATTE);

  // Broad cast-iron cauldron simmering golden salted milk tea (vy = 9..15)
  vol.octagonalWall(12, 12, 9, 13, 6, 6, 2, p.darkIron, MAT_MATTE);
  vol.octagonalWall(12, 12, 13, 13, 4, 4, 4, p.milkTeaCream, MAT_MATTE);
  // Side iron fire-tongs & woven birch argal-fuel basket resting on hearth corner
  vol.box(3, 2, 4, 6, 6, 7, p.birchCarved, MAT_MATTE);
  vol.box(18, 2, 5, 19, 8, 6, p.darkIron, MAT_MATTE);
  return vol;
}

function sculptWolfTapestryFeltDivan(p) {
  const vol = new NaadamVoxelVolume(36, 22, 16, 0.055, 0);
  // Carved white-birch low platform divan legs & frame grounded at vy = 0..5
  for (const lx of [2, 17, 32]) {
    for (const lz of [3, 12]) {
      vol.box(lx, 0, lz, lx + 1, 4, lz + 1, p.cedarDark, MAT_MATTE);
      vol.set(lx, 0, lz, p.gildedGold, MAT_METAL);
    }
  }
  vol.box(2, 4, 3, 33, 6, 13, p.birchWhite, MAT_MATTE);
  // Thick quilted felt mattress, madder throw blanket & twin side bolster cushions (vy = 6..10)
  vol.box(3, 6, 4, 32, 8, 13, p.feltCream, MAT_MATTE);
  vol.box(10, 8, 5, 25, 8, 13, p.madderRed, MAT_MATTE);
  vol.box(3, 8, 5, 6, 10, 12, p.safflowerOrange, MAT_MATTE);
  vol.box(29, 8, 5, 32, 10, 12, p.safflowerOrange, MAT_MATTE);

  // Upright carved-birch backrest frame & woven Skywolf totem tapestry panel (z = 2..3, vy = 6..20)
  vol.box(2, 6, 2, 33, 20, 3, p.birchCarved, MAT_MATTE);
  vol.box(4, 8, 3, 31, 18, 3, p.madderRed, MAT_MATTE);
  // Stepped golden-ochre & silver-white running skywolf totem motif woven in center of tapestry
  vol.box(13, 11, 3, 22, 15, 3, p.steppeOchre, MAT_MATTE);
  vol.box(21, 14, 3, 24, 17, 3, p.feltCream, MAT_MATTE);
  vol.set(23, 16, 3, p.turquoiseGem, MAT_METAL);
  vol.box(10, 13, 3, 13, 14, 3, p.steppeOchre, MAT_MATTE);
  vol.box(2, 20, 2, 4, 21, 3, p.gildedGold, MAT_METAL);
  vol.box(31, 20, 2, 33, 21, 3, p.gildedGold, MAT_METAL);
  return vol;
}

function createNaadamFurnishingEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_body`, spec.id, bounds.min, bounds.max, { tag: `furnishing_${spec.slotType}` }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 35, 30);
  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.slotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: spec.heightM,
    requiresFrontAccessClearance: true,
    colliders,
    interactionSockets: spec.interactionSockets,
    contributionSpec: Object.freeze(spec.contributionSpec),
    iconRecipe,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'furnishing',
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets: spec.interactionSockets,
    budget: makeVoxelBudget('furnishing', 96, spec.decP, 4800, spec.decV, 2, 2, spec.matKeys, 0.055),
    iconRecipe,
    furnishingMeta,
    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        functionalSlotType: spec.slotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: 0.055,
        purchaseCostGp: spec.purchaseCostGp,
        contributionSpec: spec.contributionSpec,
      });
    },
    buildVisual(ctx = {}) {
      const vol = spec.sculptFn(NAADAM_PALETTE);
      return buildNaadamVisualHandle(spec.id, vol, spec.matKeys, ctx);
    },
  });
}

/* ============================================================================
 * GROUP 3: 2 Naadam Garments (Wrestler Zodog Vest & Silver-Turquoise Tengri Belt)
 * ========================================================================== */

function sculptWrestlerZodogVest(priHex, secHex) {
  // Open-chest Bokh wrestler studded leather shoulder-and-back vest + jangga silk collar streamers
  const vol = new NaadamVoxelVolume(28, 22, 16, 0.03, 0);
  const priDark = scaleRgbHex(priHex, 0.84);
  const secLight = scaleRgbHex(secHex, 1.12);

  // Back leather panel & lower back kidney strap grounded at vy = 0..17
  vol.box(7, 2, 3, 20, 17, 5, priHex, MAT_MATTE);
  vol.box(8, 0, 4, 19, 2, 12, priDark, MAT_MATTE);
  vol.box(9, 0, 5, 18, 2, 11, 0);
  // Open-chest front: only muscular shoulder arches & narrow under-chest tie cord (leaving chest bare!)
  vol.box(6, 14, 5, 10, 18, 12, priHex, MAT_MATTE);
  vol.box(17, 14, 5, 21, 18, 12, priHex, MAT_MATTE);
  vol.box(10, 2, 11, 17, 3, 12, secHex, MAT_MATTE);

  // Tightly fitted leather sleeves & cuff bindings
  vol.box(2, 4, 6, 6, 17, 10, priDark, MAT_MATTE);
  vol.box(21, 4, 6, 25, 17, 10, priDark, MAT_MATTE);
  vol.box(2, 3, 6, 6, 5, 10, secLight, MAT_MATTE);
  vol.box(21, 3, 6, 25, 5, 10, secLight, MAT_MATTE);
  vol.box(3, 3, 7, 5, 16, 9, 0);
  vol.box(22, 3, 7, 24, 16, 9, 0);

  // Multi-colored champion jangga silk victory streamers draped around neck & upper back (secondary dye channel)
  vol.octagonalWall(13, 8, 18, 20, 5, 4, 1, secHex, MAT_MATTE);
  vol.box(9, 7, 2, 11, 18, 3, secLight, MAT_MATTE);
  vol.box(16, 7, 2, 18, 18, 3, secHex, MAT_MATTE);

  // Fixed domed brass & silver boss studs across shoulders & spine (invariant under dyeing!)
  for (const sx of [7, 9, 18, 20]) {
    for (const sy of [15, 17]) {
      vol.set(sx, sy, 12, NAADAM_PALETTE.gildedGold, MAT_METAL);
    }
  }
  for (let by = 5; by <= 15; by += 3) {
    vol.set(13, by, 3, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
    vol.set(14, by, 3, NAADAM_PALETTE.gildedGold, MAT_METAL);
  }
  vol.box(13, 2, 12, 14, 3, 13, NAADAM_PALETTE.agedBrass, MAT_METAL);
  return vol;
}

function sculptSilverTurquoiseTengriBelt(priHex, secHex) {
  const vol = new NaadamVoxelVolume(20, 14, 16, 0.025, 0);
  const priDark = scaleRgbHex(priHex, 0.82);

  // Heavy saddle-leather waist belt (vy = 8..12) + braided silk border cord (secondary dye channel)
  vol.octagonalWall(10, 8, 8, 11, 8, 6, 2, priHex, MAT_MATTE);
  vol.octagonalWall(10, 8, 12, 12, 8, 6, 1, secHex, MAT_MATTE);
  // Left & right silk suspension cords & embossed tinder-pouch reaching vy = 0
  vol.box(3, 2, 7, 4, 8, 9, secHex, MAT_MATTE);
  vol.box(15, 3, 7, 17, 8, 10, priDark, MAT_MATTE);
  vol.box(15, 5, 7, 17, 6, 10, secHex, MAT_MATTE);

  // Fixed sterling-silver & turquoise Tengri sky-plaques + hanging steel flint-striker (`火镰`) at vy = 0..3
  vol.box(2, 0, 6, 4, 2, 10, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
  vol.box(2, 0, 6, 4, 0, 10, NAADAM_PALETTE.darkIron, MAT_METAL);
  vol.box(8, 8, 13, 12, 12, 14, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
  vol.box(9, 9, 14, 11, 11, 14, NAADAM_PALETTE.turquoiseGem, MAT_METAL);
  for (const px of [5, 14]) {
    vol.box(px, 9, 12, px + 1, 11, 13, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
    vol.set(px, 10, 13, NAADAM_PALETTE.turquoiseGem, MAT_METAL);
    vol.box(px, 9, 3, px + 1, 11, 4, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
  }
  return vol;
}

function createNaadamGarmentEntry(spec) {
  const clearanceByRegion = {};
  for (const reg of spec.bodyMask) {
    clearanceByRegion[reg] = spec.shellOffsetMeters;
  }
  const iconRecipe = makeIconRecipe(spec.id, 34, 24);
  const garmentMeta = Object.freeze({
    slot: spec.slot,
    shellLayer: spec.shellLayer,
    shellOffsetMeters: spec.shellOffsetMeters,
    bodyMask: Object.freeze([...spec.bodyMask]),
    preserveMask: Object.freeze([...spec.preserveMask]),
    requiredBones: Object.freeze([...spec.requiredBones]),
    clearanceByRegion: Object.freeze(clearanceByRegion),
    incompatibleTags: Object.freeze([...spec.incompatibleTags]),
    dyeChannels: Object.freeze({ primary: true, secondary: true, hardwareFixed: true }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: 'chile_steppe_nomad',
    acquisitionChannels: Object.freeze(['feltweaver_saddle_yurt_shop', 'naadam_champion_prize']),
    iconRecipe,
  });

  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_pickup`, spec.id, bounds.min, bounds.max, {
      layerMask: 0,
      isTrigger: true,
      tag: `garment_${spec.slot}`,
    }),
  ]);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: makeVoxelBudget('garment', 84, spec.decP, 4200, spec.decV, 2, 2, GARMENT_MAT_KEYS, spec.voxelSize),
    iconRecipe,
    garmentMeta,
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: 'D',
      });
    },
    buildVisual(ctx = {}) {
      const priHex = parseDyeHex(ctx && ctx.primaryDyeHex, spec.defaultPrimaryHex);
      const secHex = parseDyeHex(ctx && ctx.secondaryDyeHex, spec.defaultSecondaryHex);
      const vol = spec.sculptFn(priHex, secHex);
      return buildNaadamVisualHandle(spec.id, vol, GARMENT_MAT_KEYS, ctx, {
        isGarment: true,
        primaryDyeHex: priHex,
        secondaryDyeHex: secHex,
      });
    },
  });
}

/* ============================================================================
 * GROUP 4: Steppe Composite Bow & Stallion Morin Khuur (unit-quat attachmentProfile)
 * ========================================================================== */

function sculptSteppeCompositeBow(p) {
  const vol = new NaadamVoxelVolume(10, 46, 18, 0.024, 0);
  // Lower bone siyah ear grounded at vy = 0..4 (z = 11..13)
  vol.box(4, 0, 12, 5, 4, 13, p.birchWhite, MAT_MATTE);
  vol.set(4, 1, 13, p.gildedGold, MAT_METAL);
  // Double-recurved horn-sinew-birchbark limbs: lower reflex (vy=4..18), central grip setback (vy=19..26), upper reflex (vy=27..41)
  for (let y = 4; y <= 41; y += 1) {
    const dy = Math.abs(y - 22.5);
    let limbZ;
    if (dy <= 3.5) {
      limbZ = 7; // Recessed riser handle
    } else if (dy <= 12) {
      limbZ = 5; // Forward working horn belly curve
    } else {
      limbZ = 6 + Math.round((dy - 12) * 0.85); // Swept-forward recurve tips
    }
    vol.box(4, y, limbZ, 5, y, limbZ + 1, p.hornBlack, MAT_MATTE);
    vol.set(4, y, limbZ - 1, (y % 5 === 0) ? p.madderRed : p.birchWhite, MAT_MATTE);
  }
  // Leather-wrapped riser grip & brass arrow-pass plate (vy = 20..25)
  vol.box(4, 20, 6, 5, 25, 8, p.oxhideBrown, MAT_MATTE);
  vol.set(5, 23, 7, p.gildedGold, MAT_METAL);
  // Upper bone siyah ear (vy = 41..45) & taut sinew bowstring (z = 13, vy = 2..43)
  vol.box(4, 41, 12, 5, 45, 13, p.birchWhite, MAT_MATTE);
  vol.set(4, 44, 13, p.gildedGold, MAT_METAL);
  vol.box(4, 2, 13, 4, 43, 13, p.sterlingSilver, MAT_METAL);
  return vol;
}

function sculptStallionMorinKhuur(p) {
  const vol = new NaadamVoxelVolume(18, 46, 12, 0.024, 0);
  // Bronze endpin spike grounded at vy = 0..1
  vol.box(8, 0, 5, 9, 1, 6, p.agedBrass, MAT_METAL);
  // Iconic trapezoidal red-pine soundbox (vy = 2..15) with golden cloud-scroll corner inlays
  for (let y = 2; y <= 15; y += 1) {
    const halfW = y <= 5 ? 6 : Math.max(4, 6 - Math.floor((y - 5) * 0.25));
    vol.box(9 - halfW, y, 4, 8 + halfW, y, 7, p.redPine, MAT_MATTE);
    if (y === 3 || y === 14) {
      vol.set(9 - halfW + 1, y, 7, p.gildedGold, MAT_METAL);
      vol.set(8 + halfW - 1, y, 7, p.gildedGold, MAT_METAL);
    }
  }
  // Carved f-scroll acoustic vents & birch bridge on front soundboard (+Z = 7..8)
  vol.box(6, 7, 7, 6, 11, 7, p.cedarDark, MAT_MATTE);
  vol.box(11, 7, 7, 11, 11, 7, p.cedarDark, MAT_MATTE);
  vol.box(8, 8, 8, 9, 9, 8, p.birchWhite, MAT_MATTE);

  // Long fretless red-pine neck (vy = 16..37) + tuning pegs + sculpted rearing stallion head scroll (vy = 38..45)!
  vol.box(8, 16, 5, 9, 37, 6, p.redPine, MAT_MATTE);
  vol.box(6, 35, 5, 11, 37, 6, p.birchCarved, MAT_MATTE);
  // Sculpted stallion neck, muzzle jutting forward (+Z = 6..10), alert ears & gilded mane
  vol.box(8, 38, 5, 9, 43, 8, p.redPine, MAT_MATTE);
  vol.box(8, 40, 8, 9, 42, 10, p.birchCarved, MAT_MATTE);
  vol.box(8, 44, 6, 9, 45, 7, p.gildedGold, MAT_METAL);
  vol.box(8, 38, 4, 9, 43, 4, p.gildedGold, MAT_METAL);

  // Twin horsehair strings + diagonal curved horsehair playing bow resting across bridge (x=2..15, vy=9..12)
  vol.box(8, 5, 8, 9, 37, 8, p.sterlingSilver, MAT_METAL);
  for (let bx = 2; bx <= 15; bx += 1) {
    const by = 9 + Math.floor((bx - 2) * 0.25);
    vol.set(bx, by, 9, p.cedarDark, MAT_MATTE);
    vol.set(bx, by, 8, p.feltCream, MAT_MATTE);
  }
  return vol;
}

function createNaadamWeaponOrInstrumentEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_body`, spec.id, bounds.min, bounds.max, {
      layerMask: 2,
      tag: 'weapon_tool_body',
    }),
  ]);

  const attachmentProfile = Object.freeze({
    primarySocket: spec.primarySocket,
    primaryGrip: createSocketTransform(`${spec.id}_primary_grip`, spec.primaryParentBone, spec.primaryPos, spec.primaryEuler),
    secondarySocket: spec.secondarySocket,
    secondaryGrip: createSocketTransform(`${spec.id}_secondary_grip`, spec.secondaryParentBone, spec.secondaryPos, spec.secondaryEuler),
    stowSocket: spec.stowSocket,
    stowGrip: createSocketTransform(`${spec.id}_stow_grip`, spec.stowParentBone, spec.stowPos, spec.stowEuler),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze([...spec.exclusiveChannels]),
  });

  const interactionSockets = Object.freeze([
    createInteractionSocket(spec.id, 'pickup_equip', spec.actionId, { x: 0, y: 0.35, z: 0 }, { x: 0, y: 0, z: 0.5 }, 0, 0, 'hand.L'),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 32, 24);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    budget: makeVoxelBudget('weapon_tool', 64, spec.decP, 3000, spec.decV, 2, 2, PROP_MAT_KEYS, 0.024),
    iconRecipe,
    createInstance() {
      return new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.guildRank,
      });
    },
    buildVisual(ctx = {}) {
      const vol = spec.sculptFn(NAADAM_PALETTE);
      return buildNaadamVisualHandle(spec.id, vol, PROP_MAT_KEYS, ctx, { attachmentProfile });
    },
  });
}

/* ============================================================================
 * GROUP 5: 2 Steppe Tea & Dairy Feast Dishes (declaredDrawCalls: 1!)
 * ========================================================================== */

function sculptSaltedButterMilkTeaPot(p) {
  const vol = new NaadamVoxelVolume(22, 18, 18, 0.022, 0);
  // Carved birch serving tray grounded at vy = 0..1
  vol.box(2, 0, 3, 19, 0, 14, p.cedarDark);
  vol.box(3, 1, 4, 18, 1, 13, p.birchCarved);

  // Tall-necked hammered-brass steppe milk-tea ewer (`dombo`) on left-center (cx=9, cz=9, vy=2..16)
  vol.octagonalWall(9, 9, 2, 8, 4, 4, 4, p.gildedGold);
  vol.octagonalWall(9, 9, 5, 6, 4, 4, 1, p.agedBrass);
  vol.octagonalWall(9, 9, 9, 13, 2, 2, 2, p.gildedGold);
  vol.octagonalWall(9, 9, 14, 15, 3, 3, 3, p.agedBrass);
  vol.set(9, 16, 9, p.madderRed);
  // S-curved pouring spout (-X) & arched brass handle (+X)
  vol.box(3, 7, 9, 5, 8, 9, p.gildedGold);
  vol.box(3, 8, 9, 4, 12, 9, p.gildedGold);
  vol.box(13, 5, 9, 14, 12, 9, p.agedBrass);
  vol.set(12, 12, 9, p.agedBrass);
  vol.set(12, 5, 9, p.agedBrass);

  // Accompanying birch tea bowl brimming with roasted-millet salted butter milk tea on right (cx=16, cz=9)
  vol.octagonalWall(16, 9, 2, 4, 2, 2, 1, p.birchWhite);
  vol.box(15, 4, 8, 17, 4, 10, p.milkTeaCream);
  return vol;
}

function sculptCurdBoortsogPlatter(p) {
  const vol = new NaadamVoxelVolume(22, 12, 22, 0.022, 0);
  // Madder-and-ochre painted octagonal white-birch platter grounded at vy = 0..2
  vol.octagonalWall(11, 11, 0, 0, 7, 7, 7, p.birchCarved);
  vol.octagonalWall(11, 11, 1, 2, 9, 9, 2, p.madderRed);
  vol.octagonalWall(11, 11, 1, 1, 7, 7, 7, p.birchWhite);

  // Stacked Naadam hospitality tiers: ivory stamped dried-curd bricks (`aaruul`) & golden fried dough twists (`boortsog`)
  vol.box(5, 2, 6, 10, 5, 16, p.curdIvory);
  vol.box(6, 5, 8, 9, 7, 14, p.feltCream);
  vol.box(12, 2, 6, 17, 5, 16, p.boortsogGold);
  vol.box(13, 5, 8, 16, 7, 14, p.steppeOchre);
  // Center saucer of clotted cream (`urum`) topped with wild berry
  vol.box(10, 2, 9, 12, 4, 13, p.cedarDark);
  vol.box(10, 5, 10, 12, 5, 12, p.milkTeaCream);
  vol.set(11, 6, 11, p.madderRed);
  return vol;
}

function createNaadamDishEntry(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ x: -spec.halfW, y: 0, z: -spec.halfD }),
    max: Object.freeze({ x: spec.halfW, y: spec.heightM, z: spec.halfD }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${spec.id}_col_dish`, spec.id, bounds.min, bounds.max, {
      layerMask: 0,
      isTrigger: true,
      tag: 'culinary_dish',
    }),
  ]);
  const iconRecipe = makeIconRecipe(spec.id, 36, 32);

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'dish_tableware',
    domain: PACK_DOMAIN,
    baseClass: 'MonsterCulinaryIngredientAndDishBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: makeVoxelBudget('dish_tableware', 48, spec.decP, 2400, spec.decV, 1, 1, CULINARY_SINGLE_MAT_KEY, 0.022),
    iconRecipe,
    createInstance() {
      return new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: iconRecipe.recipeId,
        tags: [...spec.tags],
        entryKind: 'dish',
        cookwareAndHeatSpec: {
          cookwareType: 'dwarven_stockpot',
          heatLevel: 'gentle_simmer',
          cookDurationSec: 12,
        },
        nutritionAndBuffs: spec.nutritionAndBuffs,
        defaultTastingLineZh: spec.tastingLineZh,
      });
    },
    buildVisual(ctx = {}) {
      const vol = spec.sculptFn(NAADAM_PALETTE);
      return buildNaadamVisualHandle(spec.id, vol, CULINARY_SINGLE_MAT_KEY, ctx);
    },
  });
}

/* ============================================================================
 * GROUP 6: Plain Natural Fauna (`双峰绒驼`) & 3-Stage Branching Naadam Quest Prop
 * ========================================================================== */

function sculptBactrianWoolCamel(p) {
  // Two-humped steppe Bactrian wool camel standing on 4 wide two-toed feet at vy = 0 (voxelSize = 0.08m)
  const vol = new NaadamVoxelVolume(18, 30, 34, 0.08, 0);

  // Four padded camel feet & sturdy legs (vy = 0..12)
  for (const [lx, lz] of [[5, 8], [11, 8], [5, 22], [11, 22]]) {
    vol.box(lx - 1, 0, lz, lx + 1, 1, lz + 2, p.camelHoof, MAT_METAL);
    vol.box(lx, 2, lz, lx + 1, 11, lz + 1, p.camelWoolMain, MAT_MATTE);
    // Shaggy upper knee wool breeches
    vol.box(lx - 1, 9, lz - 1, lx + 1, 12, lz + 2, p.camelWoolRuff, MAT_MATTE);
  }

  // Deep ribcage & body trunk (vy = 12..19, z = 7..24)
  vol.box(4, 12, 7, 13, 19, 24, p.camelWoolMain, MAT_MATTE);
  vol.box(5, 13, 9, 12, 19, 22, p.camelWoolLight, MAT_MATTE);

  // Two distinct upright Bactrian dorsal humps (`aft_hump` z=10..14 & `fore_hump` z=17..21, vy=20..25)!
  vol.box(6, 20, 10, 11, 24, 14, p.camelWoolMain, MAT_MATTE);
  vol.box(7, 24, 11, 10, 25, 13, p.camelWoolRuff, MAT_MATTE);
  vol.box(6, 20, 17, 11, 24, 21, p.camelWoolMain, MAT_MATTE);
  vol.box(7, 24, 18, 10, 25, 20, p.camelWoolRuff, MAT_MATTE);

  // Characteristic U-curved Bactrian neck dipping then rising smoothly to head (z = 23..29) + thick throat wool beard!
  vol.box(6, 11, 23, 11, 16, 27, p.camelWoolMain, MAT_MATTE);
  vol.box(7, 8, 24, 10, 12, 28, p.camelWoolRuff, MAT_MATTE);
  vol.box(6, 15, 26, 11, 24, 29, p.camelWoolMain, MAT_MATTE);

  // Calm raised camel head, split upper lip muzzle (+Z = 29..32), dark eyes & woolly crown tuft
  vol.box(6, 22, 27, 11, 26, 30, p.camelWoolLight, MAT_MATTE);
  vol.box(7, 22, 30, 10, 24, 32, p.camelWoolLight, MAT_MATTE);
  vol.set(6, 24, 29, p.darkIron, MAT_METAL);
  vol.set(11, 24, 29, p.darkIron, MAT_METAL);
  vol.box(7, 26, 27, 10, 27, 29, p.camelWoolRuff, MAT_MATTE);
  vol.set(6, 27, 27, p.camelWoolMain, MAT_MATTE);
  vol.set(11, 27, 27, p.camelWoolMain, MAT_MATTE);

  // Short tasseled tail at rear (-Z = 5..6)
  vol.box(8, 12, 5, 9, 18, 6, p.camelWoolRuff, MAT_MATTE);
  return vol;
}

function createBactrianWoolCamelEntry() {
  const id = 'c4_sk_fauna_bactrian_wool_camel';
  const plainName = '双峰绒驼';
  const check = validatePlainNaturalFaunaName(plainName);
  if (!check.valid) {
    throw new Error(`Plain fauna naming check failed for "${plainName}": ${check.reason}`);
  }

  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.72, y: 0, z: -1.36 }),
    max: Object.freeze({ x: 0.72, y: 2.24, z: 1.36 }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_body`, id, { x: -0.56, y: 0, z: -1.2 }, { x: 0.56, y: 2.1, z: 1.2 }, {
      layerMask: 4,
      tag: 'fauna_camel_body',
    }),
  ]);
  const sockets = Object.freeze([
    createSocketTransform(`${id}_pack_saddle_seat`, 'spine', { x: 0, y: 1.62, z: 0.04 }, [0, 0, 0]),
    createSocketTransform(`${id}_halter_lead`, 'head', { x: 0, y: 1.84, z: 1.12 }, [0, 0, 0]),
  ]);
  const creatureMeta = Object.freeze({
    rigCategory: 'quadruped',
    sizeTier: 'large_beast',
    voxelSizeMeters: 0.08,
    sockets,
    colliders,
    plainNamingVerified: true,
    animateStates: Object.freeze(['idle', 'chew_cud', 'caravan_walk', 'kneel_rest', 'alert']),
  });
  const iconRecipe = makeIconRecipe(id, 40, 24);

  return Object.freeze({
    id,
    name: plainName,
    nameEn: 'Bactrian Wool Camel',
    lore: '耐寒抗风沙的草原丝路双峰绒驼，颈下垂挂浓密冬绒，宽厚双趾肉垫可在砾石戈壁与雪原稳健负重远行。',
    category: 'fauna',
    domain: PACK_DOMAIN,
    baseClass: 'NaturalFaunaSizeTierArchetypeBase',
    tags: Object.freeze(['cultures', 'steppe_nomad', 'naadam_bazaar', 'fauna', 'large_beast', 'bactrian_camel']),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget: makeVoxelBudget('fauna', 120, 52, 6000, 2900, 3, 2, FAUNA_MAT_KEYS, 0.08),
    iconRecipe,
    creatureMeta,
    createInstance() {
      return new NaturalFaunaSizeTierArchetypeBase({
        id,
        name: plainName,
        nameEn: 'Bactrian Wool Camel',
        lore: '耐寒抗风沙的草原丝路双峰绒驼。',
        icon: iconRecipe.recipeId,
        tags: ['cultures', 'steppe_nomad', 'fauna', 'large_beast', 'bactrian_camel'],
        rigCategory: 'quadruped',
        sizeTier: 'large_beast',
        bodySizeM: 2.55,
        voxelSize: 0.08,
        habitatMedium: 'terrestrial',
        dietType: 'herbivore',
      });
    },
    buildVisual(ctx = {}) {
      const vol = sculptBactrianWoolCamel(NAADAM_PALETTE);
      return buildNaadamVisualHandle(id, vol, FAUNA_MAT_KEYS, ctx);
    },
  });
}

function sculptGoldenArrowRelayPillar(p) {
  // Ceremonial Naadam Golden-Arrow Sky-Eagle Relay Milestone Pillar grounded at vy = 0 (voxelSize = 0.05m)
  const vol = new NaadamVoxelVolume(20, 44, 20, 0.05, 0);
  // Stepped stone cairn (`ovoo`) plinth base grounded at vy = 0..6
  vol.octagonalWall(10, 10, 0, 2, 8, 8, 8, p.stoneBaseB, MAT_MATTE);
  vol.octagonalWall(10, 10, 3, 6, 6, 6, 6, p.stoneBaseA, MAT_MATTE);

  // Carved white-birch relay totem pillar wrapped with Tengri sky-blue & madder-red prayer silks (vy = 7..33)
  vol.box(8, 7, 8, 11, 33, 11, p.birchWhite, MAT_MATTE);
  vol.box(7, 16, 7, 12, 18, 12, p.tengriSkySilk, MAT_MATTE);
  vol.box(7, 25, 7, 12, 27, 12, p.madderRed, MAT_MATTE);
  // Fluttering silk ribbons & side relay gong bracket (vy = 28..31)
  vol.box(4, 22, 9, 7, 27, 10, p.tengriSkySilk, MAT_MATTE);
  vol.box(12, 30, 9, 16, 31, 10, p.cedarDark, MAT_MATTE);
  vol.box(14, 26, 9, 16, 29, 10, p.gildedGold, MAT_METAL);

  // Crowning gilded bronze Sky-Eagle with outspread stepped wings clutching the Golden Relay Arrow (vy = 34..43)
  vol.box(7, 33, 7, 12, 34, 12, p.cedarDark, MAT_MATTE);
  vol.box(8, 35, 8, 11, 40, 11, p.gildedGold, MAT_METAL);
  for (let w = 1; w <= 5; w += 1) {
    vol.box(8 - w, 36 + (w >> 1), 9, 8 - w, 39 + (w >> 1), 10, p.gildedGold, MAT_METAL);
    vol.box(11 + w, 36 + (w >> 1), 9, 11 + w, 39 + (w >> 1), 10, p.gildedGold, MAT_METAL);
  }
  // Ceremonial long Golden Relay Arrow held horizontally pointing +Z (z = 4..16, vy = 35)
  vol.box(9, 35, 4, 10, 35, 16, p.agedBrass, MAT_METAL);
  vol.box(8, 35, 16, 11, 35, 17, p.gildedGold, MAT_METAL);
  return vol;
}

function createSkyEagleRelayQuestEntry() {
  const id = 'c4_sk_quest_great_sky_eagle_relay_race';
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.5, y: 0, z: -0.5 }),
    max: Object.freeze({ x: 0.5, y: 2.15, z: 0.5 }),
  });
  const colliders = Object.freeze([
    makeAabbCollider(`${id}_col_pillar`, id, bounds.min, bounds.max, {
      tag: 'naadam_golden_arrow_pillar',
    }),
  ]);
  const interactionSockets = Object.freeze([
    createInteractionSocket(id, 'strike_relay_gong', 'register_or_pass_golden_arrow', { x: 0, y: 0, z: 0.62 }),
  ]);
  const iconRecipe = makeIconRecipe(id, 34, 24);

  const stages = Object.freeze([
    Object.freeze({
      id: 'stage_1_naadam_oath_and_mount_check',
      titleZh: '第一幕：金箭盟誓与选马验鞍',
      objectiveZh: '在那达慕金箭标柱前敲响铜锣登记参赛，挑选耐力骏马或双峰绒驼核验鞍具绳扣。',
      skillChecks: Object.freeze([
        Object.freeze({
          skill: '驯兽',
          dc: 13,
          successBranchStageId: 'stage_2_gale_canyon_falcon_shortcut',
          failureBranchStageId: 'stage_2_caravan_sandstorm_detour',
          outcomeDescZh: '安抚烈性草原骏马并辨识海东青引路哨音，抢先踏入苍风峡谷捷径。',
        }),
      ]),
      nextStageIds: Object.freeze([
        'stage_2_gale_canyon_falcon_shortcut',
        'stage_2_caravan_sandstorm_detour',
      ]),
    }),
    Object.freeze({
      id: 'stage_2_gale_canyon_falcon_shortcut',
      titleZh: '第二幕分支甲：苍风峡谷迎风传箭',
      objectiveZh: '顶着横谷疾风策骑飞跃断涧，接住驯鹰师凌空投递的羽信签或协助受困商队稳住驼群。',
      skillChecks: Object.freeze([
        Object.freeze({
          skill: '运动',
          dc: 15,
          successBranchStageId: 'stage_3_golden_arrow_kurultai_finale',
          failureBranchStageId: 'stage_3_golden_arrow_kurultai_finale',
          outcomeDescZh: '马背凌空探身稳接传令金箭，毫发无伤越过碎石涧口。',
        }),
        Object.freeze({
          skill: '察觉',
          dc: 14,
          successBranchStageId: 'stage_3_golden_arrow_kurultai_finale',
          failureBranchStageId: 'stage_3_golden_arrow_kurultai_finale',
          outcomeDescZh: '提前察觉峡口侧风乱流，顺势护送走失的双峰绒驼重返互市驿道。',
        }),
      ]),
      nextStageIds: Object.freeze(['stage_3_golden_arrow_kurultai_finale']),
    }),
    Object.freeze({
      id: 'stage_2_caravan_sandstorm_detour',
      titleZh: '第二幕分支乙：驼铃古道扶危共济',
      objectiveZh: '沿互市驼道绕行避风坡，救助陷沙的香料商帮并借老驼工指点追回赛程。',
      skillChecks: Object.freeze([
        Object.freeze({
          skill: '求生',
          dc: 14,
          successBranchStageId: 'stage_3_golden_arrow_kurultai_finale',
          failureBranchStageId: 'stage_3_golden_arrow_kurultai_finale',
          outcomeDescZh: '循水源草迹抄出近道，商帮长老感念义举赠予上等咸酥油茶补给。',
        }),
      ]),
      nextStageIds: Object.freeze(['stage_3_golden_arrow_kurultai_finale']),
    }),
    Object.freeze({
      id: 'stage_3_golden_arrow_kurultai_finale',
      titleZh: '第三幕：金帐终点鸣镝献箭',
      objectiveZh: '驰抵金帐议事大毡殿终点标柱，满弓将传令金箭射入苍鹰铜环，共赴烤全羊与马头琴庆功夜宴。',
      isTerminal: true,
      worldMutations: Object.freeze([
        'unlock_naadam_champion_jangga_title',
        'steppe_caravan_bazaar_fellowship_welcome',
      ]),
      yieldsExhibitIds: Object.freeze(['exhibit_steppe_golden_relay_arrow_tally']),
    }),
  ]);

  const tags = Object.freeze([
    'cultures',
    'steppe_nomad',
    'naadam_bazaar',
    'quest_chain',
    'prop',
    'golden_arrow_relay',
  ]);

  return Object.freeze({
    id,
    name: '《金帐那达慕千里传箭赛》三阶段分支任务与金箭标柱',
    nameEn: 'Golden-Tent Naadam Thousand-Mile Arrow Relay Quest and Milestone Pillar',
    lore: '立于那达慕赛场起终点的白桦敖包金箭标柱，柱身缠绕苍天蓝与茜草红祈福彩帛，顶端展翅金鹰衔握传令金箭，承载骑射、驯鹰与丝路商帮扶危互助的三阶段分支盛会任务。',
    category: 'prop',
    domain: PACK_DOMAIN,
    baseClass: 'QuestChainGraphBase',
    tags,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget: makeVoxelBudget('prop', 64, 38, 3200, 1750, 2, 2, PROP_MAT_KEYS, 0.05),
    iconRecipe,
    createInstance() {
      return new QuestChainGraphBase({
        id,
        name: '金帐那达慕千里传箭赛',
        nameEn: 'Golden-Tent Naadam Thousand-Mile Arrow Relay',
        lore: '草原那达慕盛会骑射传箭与丝路驼道扶危三阶段分支任务链。',
        icon: iconRecipe.recipeId,
        tags: [...tags],
        regionId: 'chile_steppe_golden_tent',
        factionId: POLITY_ID,
        recommendedLevel: 3,
        yieldsExhibitIds: ['exhibit_steppe_golden_relay_arrow_tally'],
        startStageId: 'stage_1_naadam_oath_and_mount_check',
        stages: [...stages],
      });
    },
    buildVisual(ctx = {}) {
      const vol = sculptGoldenArrowRelayPillar(NAADAM_PALETTE);
      return buildNaadamVisualHandle(id, vol, PROP_MAT_KEYS, ctx);
    },
  });
}

/* ============================================================================
 * Export Frozen 12-Asset Array for pack_c4_culture_steppe_naadam_caravan_bazaar
 * ========================================================================== */

export const NAADAM_BAZAAR_ENTRIES = Object.freeze([
  // 1-2: Caravan Exchange Building & Leasable Feltweaver Yurt Shop
  createCaravanExchangeBuildingEntry(),
  createLeasableFeltweaverYurtShopEntry(),

  // 3-4: Yurt Interior Furnishings
  createNaadamFurnishingEntry({
    id: 'c4_sk_furn_argal_iron_tea_hearth_brazier',
    name: '雕花铜圈草原熬奶茶铁火撑灶',
    nameEn: 'Chased-Brass Steppe Iron Tulga Milk-Tea Hearth Brazier',
    lore: '毡帐正中安放的八角錾铜石围四足铁火撑（图拉嘎），炉膛红炭暖意融融，大铁锅内翻滚着醇香咸酥油奶茶，侧备桦木燃料篓与火钳。',
    slotType: 'cooking_hearth',
    footprintW: 2,
    footprintD: 2,
    halfW: 0.66,
    halfD: 0.66,
    heightM: 0.96,
    purchaseCostGp: 44,
    decP: 46,
    decV: 2100,
    matKeys: HEARTH_MAT_KEYS,
    contributionSpec: {
      comfortScoreDelta: 5,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 0,
      lightRadiusM: 6.0,
    },
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'furnishing', 'cooking_hearth', 'tea_brazier'],
    sculptFn: sculptArgalTeaHearthBrazier,
    interactionSockets: Object.freeze([
      createInteractionSocket('c4_sk_furn_argal_iron_tea_hearth_brazier', 'brew_steppe_milk_tea', 'cook_at_hearth', { x: 0, y: 0, z: 0.68 }),
      createInteractionSocket('c4_sk_furn_argal_iron_tea_hearth_brazier', 'warm_hands_by_tulga', 'warm_by_brazier', { x: 0.68, y: 0, z: 0 }, { x: 0.45, y: 0, z: 0 }, -1.570796),
    ]),
  }),
  createNaadamFurnishingEntry({
    id: 'c4_sk_furn_embroidered_felt_wall_divan',
    name: '狼图腾挂毯靠背羊毛软榻',
    nameEn: 'Wolf-Totem Tapestry Backrest Embroidered Felt Divan',
    lore: '白桦矮榻上铺设多层厚实羊毛绗缝软褥与红花圆枕，靠背高悬茜草红底金狼奔跃图腾织毯，兼具毡坊待客雅座与安睡歇脚之用。',
    slotType: 'bed_rest',
    footprintW: 3,
    footprintD: 1,
    halfW: 0.99,
    halfD: 0.44,
    heightM: 1.18,
    purchaseCostGp: 52,
    decP: 48,
    decV: 2200,
    matKeys: PROP_MAT_KEYS,
    contributionSpec: {
      comfortScoreDelta: 7,
      displaySlotCapacity: 0,
      storageSlotCapacity: 0,
      customerSeatCapacity: 2,
      lightRadiusM: 0,
    },
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'furnishing', 'bed_rest', 'wolf_tapestry'],
    sculptFn: sculptWolfTapestryFeltDivan,
    interactionSockets: Object.freeze([
      createInteractionSocket('c4_sk_furn_embroidered_felt_wall_divan', 'rest_on_felt_divan', 'sleep_or_rest_bed', { x: 0, y: 0, z: 0.48 }),
    ]),
  }),

  // 5-6: Naadam Cultural Garments
  createNaadamGarmentEntry({
    id: 'c4_sk_garment_wrestler_studded_zodog_vest',
    name: '那达慕搏克手铜钉皮坎肩配彩绸飘带',
    nameEn: 'Naadam Bokh Wrestler Brass-Studded Leather Zodog Vest and Jangga Streamers',
    lore: '草原那达慕摔跤力士披挂的熟牛皮露胸短坎肩（卓德格），肩背密钉黄铜白银圆泡钉以防抓扯撕裂，颈系象征历届胜绩的五彩江嘎绸带。',
    slot: 'upper_outfit',
    shellLayer: 3,
    shellOffsetMeters: 0.034,
    defaultPrimaryDyeId: 'dye_bokh_oxhide_mahogany',
    defaultSecondaryDyeId: 'dye_naadam_jangga_sky_silk',
    defaultPrimaryHex: 0x5e3424,
    defaultSecondaryHex: 0x2b6cb0,
    bodyMask: ['BACK', 'NECK', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R'],
    preserveMask: ['CHEST', 'ABDOMEN', 'HAND_L', 'HAND_R'],
    requiredBones: ['spine', 'chest', 'neck', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R'],
    incompatibleTags: ['heavy_plate_cuirass_overcoat'],
    halfW: 0.42,
    halfD: 0.24,
    heightM: 0.63,
    voxelSize: 0.03,
    decP: 54,
    decV: 2800,
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'garment', 'upper_outfit', 'zodog_vest'],
    sculptFn: sculptWrestlerZodogVest,
  }),
  createNaadamGarmentEntry({
    id: 'c4_sk_garment_silver_turquoise_tengri_belt',
    name: '镶绿松石白银火镰蹀躞腰带',
    nameEn: 'Turquoise-Inlaid Sterling-Silver Flint-Striker Tengri Belt',
    lore: '周圈嵌满长生天盘肠纹白银绿松石带銙的鞍革腰带，左侧垂挂精钢弯刃白银火镰匣，右侧系火绒绣囊，行猎露营随手可取火种。',
    slot: 'waist_ornament',
    shellLayer: 3,
    shellOffsetMeters: 0.035,
    defaultPrimaryDyeId: 'dye_saddle_bark_umber',
    defaultSecondaryDyeId: 'dye_safflower_braid_cord',
    defaultPrimaryHex: 0x4f3524,
    defaultSecondaryHex: 0xc25432,
    bodyMask: ['ABDOMEN', 'PELVIS'],
    preserveMask: ['THIGH_L', 'THIGH_R'],
    requiredBones: ['pelvis', 'spine'],
    incompatibleTags: ['bulky_siege_ammo_bandolier'],
    halfW: 0.25,
    halfD: 0.2,
    heightM: 0.35,
    voxelSize: 0.025,
    decP: 40,
    decV: 2100,
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'garment', 'waist_ornament', 'tengri_belt'],
    sculptFn: sculptSilverTurquoiseTengriBelt,
  }),

  // 7-8: Steppe Composite Bow & Stallion Morin Khuur
  createNaadamWeaponOrInstrumentEntry({
    id: 'c4_sk_wep_horn_sinew_steppe_composite_bow',
    name: '牛角筋桦皮反曲骑射复合弓',
    nameEn: 'Horn-Sinew Birchbark Recurved Steppe Composite Bow',
    lore: '历经四季鱼鳔胶压合的水牛角腹、牛背筋与防潮白桦皮双反曲骑射良弓，两端骨质弓弰赋予极高初速，马背回身射箭灵便迅捷。',
    primarySocket: 'grip.L',
    primaryParentBone: 'hand.L',
    primaryPos: { x: 0, y: 0.54, z: 0 },
    primaryEuler: [0, 0, 0],
    secondarySocket: 'grip.R',
    secondaryParentBone: 'hand.R',
    secondaryPos: { x: 0, y: 0.54, z: 0.14 },
    secondaryEuler: [0, 0, 0],
    stowSocket: 'back.high',
    stowParentBone: 'chest',
    stowPos: { x: -0.06, y: 0.08, z: -0.15 },
    stowEuler: [0, 1.570796, 0.52],
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_LEFT'],
    actionId: 'equip_steppe_composite_bow',
    guildRank: 'C',
    halfW: 0.12,
    halfD: 0.22,
    heightM: 1.1,
    decP: 36,
    decV: 1800,
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'weapon_tool', 'composite_bow', 'archery'],
    sculptFn: sculptSteppeCompositeBow,
  }),
  createNaadamWeaponOrInstrumentEntry({
    id: 'c4_sk_inst_carved_stallion_morin_khuur',
    name: '红松木雕骏马首双弦擦奏马头琴',
    nameEn: 'Carved Red-Pine Stallion-Scroll Two-String Morin Khuur',
    lore: '以长年风干红松掏制梯形共鸣箱、顶端精雕昂首金鬃骏马的草原灵魂弓弦乐器，马尾双弦浑厚苍凉如万马奔腾，可安抚焦躁驼马。',
    primarySocket: 'grip.L',
    primaryParentBone: 'hand.L',
    primaryPos: { x: 0, y: 0.58, z: 0.02 },
    primaryEuler: [0.18, 0, -0.22],
    secondarySocket: 'grip.R',
    secondaryParentBone: 'hand.R',
    secondaryPos: { x: 0.12, y: 0.24, z: 0.1 },
    secondaryEuler: [0, 0.15, 0],
    stowSocket: 'back.low',
    stowParentBone: 'spine',
    stowPos: { x: 0.04, y: 0.06, z: -0.16 },
    stowEuler: [0, 3.141593, -0.34],
    exclusiveChannels: ['HAND_L', 'HAND_R', 'BACK_RIGHT'],
    actionId: 'play_morin_khuur_ballad',
    guildRank: 'D',
    halfW: 0.22,
    halfD: 0.14,
    heightM: 1.1,
    decP: 42,
    decV: 2050,
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'weapon_tool', 'morin_khuur', 'bardic'],
    sculptFn: sculptStallionMorinKhuur,
  }),

  // 9-10: Steppe Tea & Dairy Feast Dishes (declaredDrawCalls = 1)
  createNaadamDishEntry({
    id: 'c4_sk_dish_salted_butter_millet_milk_tea_pot',
    name: '高颈黄铜执壶炒米咸酥油奶茶',
    nameEn: 'Tall-Necked Brass Ewer Roasted-Millet Salted Butter Milk Tea',
    lore: '锤揲八角高颈黄铜执壶（栋博）盛满慢熬砖茶与鲜牛乳，兑入黄油炒糜子米与青盐，倾入桦木茶碗热气蒸腾，最能驱散旅途寒乏。',
    halfW: 0.24,
    halfD: 0.2,
    heightM: 0.38,
    decP: 30,
    decV: 1450,
    nutritionAndBuffs: {
      caloriesKcal: 620,
      satietyRestore: 48,
      hpRestore: 18,
      manaRestore: 16,
      durationMinutes: 60,
      statModifiers: { CON: 1, WIS: 1 },
      resistancesGranted: ['cold'],
      wellFedBuffId: 'buff_naadam_salted_milk_tea',
      wellFedBuffNameZh: '炒米咸奶茶暖胃御寒',
    },
    tastingLineZh: '炒米的焦香在滚烫咸酥油奶茶里化开，喝上一碗浑身筋骨都舒展开了。',
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'dish_tableware', 'dish', 'milk_tea'],
    sculptFn: sculptSaltedButterMilkTeaPot,
  }),
  createNaadamDishEntry({
    id: 'c4_sk_dish_dried_curd_boortsog_wooden_platter',
    name: '彩绘桦木盘奶豆腐配炸果子',
    nameEn: 'Painted Birch Platter Stamped Dried-Curd and Fried Boortsog',
    lore: '茜草彩绘八角白桦礼盘上按单数吉礼叠放压花白奶豆腐（阿如勒）、金黄酥脆牛油炸果子（包尔措克）与一小碟醇厚黄油奶皮。',
    halfW: 0.24,
    halfD: 0.24,
    heightM: 0.2,
    decP: 28,
    decV: 1350,
    nutritionAndBuffs: {
      caloriesKcal: 780,
      satietyRestore: 62,
      hpRestore: 20,
      manaRestore: 10,
      durationMinutes: 75,
      statModifiers: { DEX: 1, CON: 1 },
      resistancesGranted: [],
      wellFedBuffId: 'buff_naadam_curd_boortsog',
      wellFedBuffNameZh: '草原白食吉礼充沛',
    },
    tastingLineZh: '外酥里软的炸果子蘸上厚奶皮，再嚼一块酸甜耐饥的奶豆腐，干粮袋里装上几块走遍戈壁也不怕饿。',
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'dish_tableware', 'dish', 'boortsog_curd'],
    sculptFn: sculptCurdBoortsogPlatter,
  }),

  // 11-12: Bactrian Wool Camel & Naadam Golden-Arrow Relay Quest
  createBactrianWoolCamelEntry(),
  createSkyEagleRelayQuestEntry(),
]);
