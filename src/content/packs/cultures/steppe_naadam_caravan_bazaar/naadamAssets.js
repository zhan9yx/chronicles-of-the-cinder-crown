/**
 * @file src/content/packs/cultures/steppe_naadam_caravan_bazaar/naadamAssets.js
 * 12 V2-sculpted full-spectrum cultural micro-voxel assets for the Steppe Naadam Festival,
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
import { upgradeNaadamBazaarEntry } from './mastercraftPart1.js';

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
 * GROUP 1: Caravan Exchange Building & Leasable Feltweaver Yurt Shop (-2.2m plinth, 0.11m V2 craft!)
 * ========================================================================== */

function stampBazaarStonePlinth(vol, x0, z0, x1, z1, p) {
  // 20 foundation layers * 0.11m = 2.20m exact submerged plinth (vy = 0 -> -2.20m, vy = 19 -> 0.00m; zero checkerboard noise!)
  const fTop = vol.foundationVoxels - 1;
  vol.box(x0 - 3, 0, z0 - 3, x1 + 3, 12, z1 + 3, p.stoneBaseB);
  vol.box(x0 - 2, 13, z0 - 2, x1 + 2, fTop - 1, z1 + 2, p.stoneBaseA);
  vol.box(x0 - 1, fTop, z0 - 1, x1 + 1, fTop, z1 + 1, p.stoneTrim);
  vol.box(x0, fTop, z0, x1, fTop, z1, p.earthFloorA);
}

function carveBazaarPortal(vol, side, wallCoord, centerU, bVy, halfSpanV, clearHeightV, p) {
  if (side === '+z') {
    vol.box(centerU - halfSpanV - 2, bVy, wallCoord - 2, centerU + halfSpanV + 2, bVy + clearHeightV + 2, wallCoord + 1, p.cedarDark);
    vol.clearBox(centerU - halfSpanV, bVy, wallCoord - 4, centerU + halfSpanV, bVy + clearHeightV, wallCoord + 2);
    vol.box(centerU - 4, bVy + clearHeightV + 1, wallCoord + 1, centerU + 4, bVy + clearHeightV + 2, wallCoord + 2, p.gildedGold, MAT_METAL);
  } else {
    vol.box(wallCoord - 2, bVy, centerU - halfSpanV - 2, wallCoord + 1, bVy + clearHeightV + 2, centerU + halfSpanV + 2, p.cedarDark);
    vol.clearBox(wallCoord - 4, bVy, centerU - halfSpanV, wallCoord + 2, bVy + clearHeightV, centerU + halfSpanV);
    vol.box(wallCoord + 1, bVy + clearHeightV + 1, centerU - 4, wallCoord + 2, bVy + clearHeightV + 2, centerU + 4, p.gildedGold, MAT_METAL);
  }
}

function sculptCaravanWoolExchange(p, prosperityState) {
  // Courtyard-compound Silk-Road camel caravan wool & spice exchange (112 x 96 x 104 at 0.11m, 20 plinth layers = -2.20m)
  const vol = new NaadamVoxelVolume(112, 96, 104, 0.11, 20);
  const bVy = 20;
  const isRuined = prosperityState === PROSPERITY_STATES.RUINED;
  stampBazaarStonePlinth(vol, 10, 10, 101, 93, p);

  // Rear principal 2-story octagonal weigh-house & spice appraisal ger hall (solid structural core eliminates hidden inner quads!)
  vol.octagonalWall(56, 38, bVy, bVy + 42, 27, 22, 27, (_vx, vy) => {
    if (vy === bVy + 23 || vy === bVy + 24 || vy === bVy + 40 || vy === bVy + 41) return p.madderRed;
    if (vy === bVy + 25 || vy === bVy + 26) return p.tengriSkySilk;
    return p.feltCream;
  });
  // External carved-birch lattice pilasters & mezzanine cornice belt
  vol.octagonalWall(56, 38, bVy + 22, bVy + 22, 28, 23, 1, p.cedarDark);
  stampSteppedOctagonalGerRoof(vol, 56, 38, bVy + 43, 29, 17, p, { wingFinial: true });

  // West & East carved white-birch covered trading colonnade wings flanking bazaar courtyard (with pitched gable roofs!)
  for (const wx0 of [12, 86]) {
    const wx1 = wx0 + 13;
    vol.box(wx0, bVy, 36, wx1, bVy + 24, 86, p.birchWhite);
    vol.box(wx0 - 1, bVy + 12, 35, wx1 + 1, bVy + 13, 87, p.cedarDark);
    vol.box(wx0 - 1, bVy + 23, 35, wx1 + 1, bVy + 24, 87, p.cedarDark);

    // Courtyard-facing stacked wool & spice bales along inner colonnade step
    const baleX0 = wx0 === 12 ? wx1 + 1 : wx0 - 5;
    const baleX1 = wx0 === 12 ? wx1 + 5 : wx0 - 1;
    for (const pz of [48, 62, 74]) {
      vol.box(baleX0, bVy, pz - 3, baleX1, bVy + 6, pz + 2, wx0 === 12 ? p.feltWarm : p.safflowerOrange);
      vol.box(baleX0, bVy + 3, pz - 1, baleX1, bVy + 4, pz, p.madderRed);
    }

    // Outer recessed mullion windows on side facades
    const sideSign = wx0 === 12 ? -1 : 1;
    const wallX = wx0 === 12 ? wx0 : wx1;
    for (const wz of [50, 72]) {
      vol.sculptRecessedWindow({
        axis: 'x',
        sign: sideSign,
        wallCoord: wallX,
        uCenter: wz,
        yBottom: bVy + 7,
        width: 6,
        height: 10,
        frameColor: p.cedarDark,
        glassColor: isRuined ? p.charredWood : p.hearthGlow,
        shutterColor: p.madderRed,
        frameMat: MAT_MATTE,
        glassMat: isRuined ? MAT_MATTE : MAT_EMISSIVE,
      });
    }

    // True pitched gable roof along Z on each trading wing
    vol.sculptPitchedGableRoof({
      x0: wx0,
      x1: wx1,
      yBase: bVy + 25,
      z0: 36,
      z1: 86,
      overhang: 2,
      pitchSlope: 0.56,
      ridgeAlongZ: true,
      shinglePrimary: p.cedarDark,
      shingleSecondary: p.cedarDark,
      trimColor: p.madderRed,
      gableFillColor: p.birchCarved,
    });
  }

  // Front (+Z) carved-birch caravan gateway arch, hanging bronze camel-bell crest & merchant signboard micro-prop
  vol.box(26, bVy, 83, 45, bVy + 28, 87, p.birchCarved);
  vol.box(67, bVy, 83, 86, bVy + 28, 87, p.birchCarved);
  vol.box(26, bVy + 25, 82, 86, bVy + 29, 88, p.cedarDark);
  vol.box(28, bVy + 29, 83, 84, bVy + 31, 87, p.madderRed);
  vol.sculptPitchedGableRoof({
    x0: 27,
    x1: 85,
    yBase: bVy + 32,
    z0: 82,
    z1: 88,
    overhang: 2,
    pitchSlope: 0.55,
    ridgeAlongZ: false,
    shinglePrimary: p.cedarDark,
    shingleSecondary: p.cedarDark,
    trimColor: p.gildedGold,
    gableFillColor: p.madderRed,
    trimMat: MAT_METAL,
  });
  vol.box(52, bVy + 27, 88, 59, bVy + 31, 89, p.gildedGold, MAT_METAL);
  // Porch caravan weigh-station signboard & twin lanterns
  vol.box(38, bVy + 18, 88, 43, bVy + 19, 91, p.cedarDark);
  vol.box(39, bVy + 13, 90, 42, bVy + 17, 91, p.birchWhite);
  if (!isRuined) {
    vol.box(44, bVy + 21, 88, 45, bVy + 23, 89, p.hearthGlow, MAT_EMISSIVE);
    vol.box(67, bVy + 21, 88, 68, bVy + 23, 89, p.hearthGlow, MAT_EMISSIVE);
  }

  // Wide caravan entrance (+Z 19 voxels = 2.09m >= 1.98m) & inner hall vestibule
  carveBazaarPortal(vol, '+z', 85, 56, bVy, 9, 24, p);
  carveBazaarPortal(vol, '+z', 59, 56, bVy, 8, 22, p);

  // Recessed rear ger windows
  for (const wx of [44, 68]) {
    vol.sculptRecessedWindow({
      axis: 'z',
      sign: -1,
      wallCoord: 16,
      uCenter: wx,
      yBottom: bVy + 10,
      width: 6,
      height: 12,
      frameColor: p.cedarDark,
      glassColor: isRuined ? p.charredWood : p.hearthGlow,
      shutterColor: p.tengriSkySilk,
      frameMat: MAT_MATTE,
      glassMat: isRuined ? MAT_MATTE : MAT_EMISSIVE,
    });
  }

  return { vol, metaSpec: { x0: 12, x1: 99, z0: 16, z1: 88, wallTopVy: bVy + 42 } };
}

function sculptLeasableFeltweaverYurtShop(p, prosperityState) {
  // Leasable artisan feltweaver & saddle-maker yurt workshop (96 x 88 x 90 at 0.11m, 20 plinth layers = -2.20m)
  const vol = new NaadamVoxelVolume(96, 88, 90, 0.11, 20);
  const bVy = 20;
  const isRuined = prosperityState === PROSPERITY_STATES.RUINED;
  stampBazaarStonePlinth(vol, 11, 11, 84, 78, p);

  // Main octagonal feltweaver workshop yurt with clean cream felt & colorful wool girth straps
  vol.octagonalWall(43, 42, bVy, bVy + 34, 24, 22, 24, (_vx, vy) => {
    if (vy === bVy + 19 || vy === bVy + 20) return p.safflowerOrange;
    if (vy === bVy + 32 || vy === bVy + 33) return p.madderRed;
    return p.feltCream;
  });
  vol.octagonalWall(43, 42, bVy + 18, bVy + 18, 25, 23, 1, p.cedarDark);
  stampSteppedOctagonalGerRoof(vol, 43, 42, bVy + 35, 26, 15, p, {
    accentBandHex: p.safflowerOrange,
    wingFinial: false,
  });

  // Attached East carved-birch saddle display workshop wing with true pitched gable roof (x = 64..79, z = 28..60)
  vol.box(64, bVy, 28, 79, bVy + 22, 60, p.birchWhite);
  vol.box(63, bVy + 12, 27, 80, bVy + 13, 61, p.cedarDark);
  vol.box(63, bVy + 21, 27, 80, bVy + 22, 61, p.cedarDark);
  vol.sculptPitchedGableRoof({
    x0: 64,
    x1: 79,
    yBase: bVy + 23,
    z0: 28,
    z1: 60,
    overhang: 2,
    pitchSlope: 0.56,
    ridgeAlongZ: true,
    shinglePrimary: p.cedarDark,
    shingleSecondary: p.cedarDark,
    trimColor: p.safflowerOrange,
    gableFillColor: p.birchCarved,
  });

  // Exterior wooden drying frame draped with 1-voxel dyed madder & sky-blue felt bolts on front-right
  vol.box(62, bVy, 68, 63, bVy + 16, 69, p.cedarDark);
  vol.box(75, bVy, 68, 76, bVy + 16, 69, p.cedarDark);
  vol.box(62, bVy + 16, 68, 76, bVy + 17, 69, p.cedarDark);
  vol.box(65, bVy + 5, 68, 69, bVy + 15, 68, p.madderRed);
  vol.box(70, bVy + 5, 68, 74, bVy + 15, 68, p.tengriSkySilk);

  // Physical front wooden lease & shop-name signboard post outside left of front doorway!
  vol.box(25, bVy, 68, 26, bVy + 18, 69, p.cedarDark);
  vol.box(25, bVy + 16, 68, 32, bVy + 17, 69, p.cedarDark);
  vol.box(27, bVy + 10, 68, 31, bVy + 15, 69, p.birchCarved);

  // Front shop doorway (+Z 17 voxels = 1.87m >= 1.76m >= 1.60m) & East workshop doorway
  carveBazaarPortal(vol, '+z', 63, 43, bVy, 8, 22, p);
  carveBazaarPortal(vol, '+x', 78, 44, bVy, 7, 19, p);

  // 2-voxel recessed display windows on front, rear & west facades
  for (const fwx of [30, 56]) {
    vol.sculptRecessedWindow({
      axis: 'z',
      sign: 1,
      wallCoord: 63,
      uCenter: fwx,
      yBottom: bVy + 7,
      width: 6,
      height: 9,
      frameColor: p.cedarDark,
      glassColor: isRuined ? p.charredWood : p.hearthGlow,
      shutterColor: p.safflowerOrange,
      frameMat: MAT_MATTE,
      glassMat: isRuined ? MAT_MATTE : MAT_EMISSIVE,
    });
  }
  vol.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: 20,
    uCenter: 43,
    yBottom: bVy + 8,
    width: 7,
    height: 10,
    frameColor: p.cedarDark,
    glassColor: isRuined ? p.charredWood : p.hearthGlow,
    shutterColor: p.madderRed,
    frameMat: MAT_MATTE,
    glassMat: isRuined ? MAT_MATTE : MAT_EMISSIVE,
  });
  vol.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 19,
    uCenter: 42,
    yBottom: bVy + 8,
    width: 6,
    height: 10,
    frameColor: p.cedarDark,
    glassColor: isRuined ? p.charredWood : p.hearthGlow,
    shutterColor: p.tengriSkySilk,
    frameMat: MAT_MATTE,
    glassMat: isRuined ? MAT_MATTE : MAT_EMISSIVE,
  });

  return { vol, metaSpec: { x0: 19, x1: 79, z0: 20, z1: 68, wallTopVy: bVy + 34 } };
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
      width: 1.62,
      height: 2.64,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  return { floors, colliders, portals };
}

function createCaravanExchangeBuildingEntry() {
  const id = 'c4_sk_bld_caravan_camel_wool_exchange';
  const halfW = 6.16;
  const halfD = 5.72;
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
      max: Object.freeze({ x: halfW, y: 8.36, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget: makeVoxelBudget('building', 320, 238, 24000, 17500, 6, 3, BUILDING_MAT_KEYS, 0.11),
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
        voxelSize: 0.11,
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
  const halfD = 4.95;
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
      max: Object.freeze({ x: halfW, y: 7.48, z: halfD }),
    }),
    colliders,
    interactionSockets,
    budget: makeVoxelBudget('building', 320, 205, 24000, 16500, 6, 3, BUILDING_MAT_KEYS, 0.11),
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
  const vol = new NaadamVoxelVolume(26, 20, 26, 0.044, 0);
  vol.octagonalWall(13, 13, 0, 1, 10, 10, 10, p.stoneBaseA, MAT_MATTE);
  vol.octagonalWall(13, 13, 2, 2, 10, 10, 2, p.agedBrass, MAT_MATTE);
  vol.octagonalWall(13, 13, 2, 3, 6, 6, 6, p.emberGlow, MAT_EMISSIVE);

  for (const [lx, lz] of [[8, 8], [17, 8], [8, 17], [17, 17]]) {
    vol.box(lx, 3, lz, lx + 1, 12, lz + 1, p.darkIron, MAT_MATTE);
  }
  vol.octagonalWall(13, 13, 7, 7, 5, 5, 1, p.gildedGold, MAT_MATTE);
  vol.octagonalWall(13, 13, 11, 11, 6, 6, 1, p.darkIron, MAT_MATTE);
  vol.octagonalWall(13, 13, 10, 14, 6, 6, 2, p.darkIron, MAT_MATTE);
  vol.octagonalWall(13, 13, 14, 14, 4, 4, 4, p.milkTeaCream, MAT_MATTE);
  vol.box(13, 15, 13, 19, 17, 14, p.birchCarved, MAT_MATTE);

  vol.box(3, 2, 4, 6, 7, 8, p.birchCarved, MAT_MATTE);
  vol.box(20, 2, 6, 21, 9, 7, p.darkIron, MAT_MATTE);
  return vol;
}

function sculptWolfTapestryFeltDivan(p) {
  const vol = new NaadamVoxelVolume(44, 28, 20, 0.042, 0);
  // Six turned cedar legs with gilded brass ferrules, stretcher braces & under-bed linen drawers (vy = 0..7)
  for (const lx of [3, 21, 39]) {
    for (const lz of [4, 15]) {
      vol.box(lx, 0, lz, lx + 2, 1, lz + 2, p.gildedGold, MAT_METAL);
      vol.box(lx, 1, lz, lx + 2, 5, lz + 2, p.cedarDark, MAT_MATTE);
    }
  }
  vol.box(3, 5, 4, 41, 8, 17, p.birchWhite, MAT_MATTE);
  vol.box(8, 6, 17, 18, 7, 18, p.birchCarved, MAT_MATTE);
  vol.box(26, 6, 17, 36, 7, 18, p.birchCarved, MAT_MATTE);
  vol.set(13, 6, 18, p.gildedGold, MAT_METAL);
  vol.set(31, 6, 18, p.gildedGold, MAT_METAL);

  // Quilted cream felt mattress, madder throw blanket & twin rounded safflower bolster pillows (vy = 8..14)
  vol.box(4, 8, 5, 40, 11, 17, p.feltCream, MAT_MATTE);
  vol.box(13, 11, 6, 31, 11, 17, p.madderRed, MAT_MATTE);
  vol.ellipsoid(7.5, 12.5, 11, 2.6, 2.0, 4.8, p.safflowerOrange, MAT_MATTE);
  vol.ellipsoid(36.5, 12.5, 11, 2.6, 2.0, 4.8, p.safflowerOrange, MAT_MATTE);

  // Upright carved-birch backrest frame & woven Skywolf totem tapestry panel (z = 3..4, vy = 8..26)
  vol.box(3, 8, 3, 41, 25, 4, p.birchCarved, MAT_MATTE);
  vol.box(6, 11, 4, 38, 23, 4, p.madderRed, MAT_MATTE);
  // Golden-ochre & ivory running skywolf totem motif woven in center of tapestry
  vol.box(16, 14, 4, 27, 19, 4, p.steppeOchre, MAT_MATTE);
  vol.box(26, 18, 4, 30, 21, 4, p.feltCream, MAT_MATTE);
  vol.set(29, 20, 4, p.turquoiseGem, MAT_METAL);
  vol.box(12, 16, 4, 16, 17, 4, p.steppeOchre, MAT_MATTE);
  vol.box(3, 25, 3, 6, 27, 4, p.gildedGold, MAT_METAL);
  vol.box(38, 25, 3, 41, 27, 4, p.gildedGold, MAT_METAL);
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
    budget: makeVoxelBudget('furnishing', 96, spec.decP, 4800, spec.decV, 2, 2, spec.matKeys, spec.voxelSize),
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
        voxelSize: spec.voxelSize,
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
  // Open-chest Bokh wrestler studded leather shoulder-and-back vest + 1-voxel jangga silk collar streamers
  const vol = new NaadamVoxelVolume(32, 26, 18, 0.024, 0);
  const priDark = scaleRgbHex(priHex, 0.84);
  const secLight = scaleRgbHex(secHex, 1.12);

  // Back leather panel & lower back kidney strap grounded at vy = 0..20
  vol.box(8, 2, 3, 23, 20, 5, priHex, MAT_MATTE);
  vol.box(9, 0, 4, 22, 2, 13, priDark, MAT_MATTE);
  vol.clearBox(10, 0, 5, 21, 2, 12);
  // Open-chest front: muscular shoulder arches & narrow under-chest tie cord (leaving chest bare!)
  vol.box(7, 16, 5, 11, 21, 13, priHex, MAT_MATTE);
  vol.box(20, 16, 5, 24, 21, 13, priHex, MAT_MATTE);
  vol.box(11, 2, 12, 20, 3, 13, secHex, MAT_MATTE);

  // Contoured fitted leather sleeves & embroidered cuff bindings
  vol.box(2, 4, 6, 7, 20, 11, priDark, MAT_MATTE);
  vol.box(24, 4, 6, 29, 20, 11, priDark, MAT_MATTE);
  vol.box(2, 3, 6, 7, 5, 11, secLight, MAT_MATTE);
  vol.box(24, 3, 6, 29, 5, 11, secLight, MAT_MATTE);
  vol.clearBox(3, 3, 7, 6, 19, 10);
  vol.clearBox(25, 3, 7, 28, 19, 10);

  // Champion jangga silk collar & 1-voxel thin flowing victory streamers (secondary dye channel)
  vol.octagonalWall(15, 9, 21, 24, 6, 4, 1, secHex, MAT_MATTE);
  vol.sculptThinMembrane(
    { x: 10, y: 21, z: 3 },
    { x: 13, y: 21, z: 2 },
    { x: 9, y: 7, z: 2 },
    { color: secHex, edgeColor: secHex, matChannel: MAT_MATTE, steps: 10 }
  );
  vol.sculptThinMembrane(
    { x: 21, y: 21, z: 3 },
    { x: 18, y: 21, z: 2 },
    { x: 22, y: 7, z: 2 },
    { color: secHex, edgeColor: secHex, matChannel: MAT_MATTE, steps: 10 }
  );

  // Fixed domed brass & silver boss studs across shoulders & spine (100% invariant under dyeing!)
  for (const sx of [8, 10, 21, 23]) {
    for (const sy of [17, 20]) {
      vol.set(sx, sy, 13, NAADAM_PALETTE.gildedGold, MAT_METAL);
    }
  }
  for (let by = 5; by <= 19; by += 3) {
    vol.set(15, by, 3, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
    vol.set(16, by, 3, NAADAM_PALETTE.gildedGold, MAT_METAL);
  }
  vol.box(15, 2, 13, 16, 3, 14, NAADAM_PALETTE.agedBrass, MAT_METAL);
  return vol;
}

function sculptSilverTurquoiseTengriBelt(priHex, secHex) {
  const vol = new NaadamVoxelVolume(24, 18, 20, 0.020, 0);
  const priDark = scaleRgbHex(priHex, 0.82);

  // Heavy saddle-leather waist belt (vy = 10..15) + braided silk border cord (secondary dye channel)
  vol.octagonalWall(12, 10, 10, 14, 9, 7, 2, priHex, MAT_MATTE);
  vol.octagonalWall(12, 10, 15, 15, 9, 7, 1, secHex, MAT_MATTE);
  // Left & right silk suspension cords & embossed tinder-pouch
  vol.box(3, 3, 8, 5, 10, 11, secHex, MAT_MATTE);
  vol.box(18, 3, 8, 21, 10, 12, priDark, MAT_MATTE);
  vol.box(18, 6, 8, 21, 7, 12, secHex, MAT_MATTE);

  // Fixed sterling-silver & turquoise Tengri sky-plaques + curved steel flint-striker (`火镰`) grounded at vy = 0..3
  vol.box(2, 0, 7, 5, 3, 12, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
  vol.box(2, 0, 7, 5, 0, 12, NAADAM_PALETTE.darkIron, MAT_METAL);
  vol.set(3, 2, 12, NAADAM_PALETTE.turquoiseGem, MAT_METAL);
  vol.box(10, 10, 16, 14, 15, 17, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
  vol.box(11, 11, 17, 13, 14, 18, NAADAM_PALETTE.turquoiseGem, MAT_METAL);
  for (const px of [6, 17]) {
    vol.box(px, 11, 15, px + 1, 14, 16, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
    vol.set(px, 12, 16, NAADAM_PALETTE.turquoiseGem, MAT_METAL);
    vol.box(px, 11, 3, px + 1, 14, 4, NAADAM_PALETTE.sterlingSilver, MAT_METAL);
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
  const vol = new NaadamVoxelVolume(12, 50, 20, 0.022, 0);
  // Grounded lower bone siyah ear & upper bone siyah ear
  vol.box(5, 0, 13, 6, 4, 15, p.birchWhite, MAT_MATTE);
  vol.set(5, 1, 15, p.gildedGold, MAT_METAL);
  vol.box(5, 45, 13, 6, 49, 15, p.birchWhite, MAT_MATTE);
  vol.set(5, 48, 15, p.gildedGold, MAT_METAL);

  // Organic double-recurved horn-sinew-birchbark limbs via sculptTaperedSpine
  vol.sculptTaperedSpine(
    [
      { x: 5.5, y: 3, z: 13.5, rx: 0.9, ry: 1.0, rz: 1.0 },
      { x: 5.5, y: 12, z: 5.5, rx: 1.1, ry: 1.2, rz: 1.2 },
      { x: 5.5, y: 21, z: 7.5, rx: 1.2, ry: 1.3, rz: 1.3 },
      { x: 5.5, y: 25, z: 8.5, rx: 1.3, ry: 1.4, rz: 1.4 },
      { x: 5.5, y: 29, z: 7.5, rx: 1.2, ry: 1.3, rz: 1.3 },
      { x: 5.5, y: 38, z: 5.5, rx: 1.1, ry: 1.2, rz: 1.2 },
      { x: 5.5, y: 46, z: 13.5, rx: 0.9, ry: 1.0, rz: 1.0 },
    ],
    { color: p.hornBlack, matChannel: MAT_MATTE, stepsPerSeg: 6 }
  );

  // Birchbark & madder sinew wrapping bands, oxhide riser grip & brass arrow-pass plate
  for (const by of [10, 16, 33, 39]) {
    vol.box(5, by, 5, 6, by + 1, 7, p.madderRed, MAT_MATTE);
  }
  vol.box(4, 22, 7, 7, 27, 10, p.oxhideBrown, MAT_MATTE);
  vol.box(7, 24, 8, 7, 26, 9, p.gildedGold, MAT_METAL);

  // Taut silver-sinew bowstring & nocked whistling hawk-feather arrow
  vol.box(5, 2, 15, 5, 47, 15, p.sterlingSilver, MAT_METAL);
  vol.box(6, 25, 3, 6, 25, 16, p.birchCarved, MAT_MATTE);
  vol.box(5, 25, 2, 7, 25, 4, p.gildedGold, MAT_METAL);
  vol.box(6, 24, 14, 6, 26, 16, p.madderRed, MAT_MATTE);
  return vol;
}

function sculptStallionMorinKhuur(p) {
  const vol = new NaadamVoxelVolume(20, 50, 14, 0.022, 0);
  // Bronze endpin spike grounded at vy = 0..2
  vol.box(9, 0, 6, 10, 2, 7, p.agedBrass, MAT_METAL);

  // Iconic trapezoidal red-pine soundbox (vy = 2..17) with birch soundboard, f-scroll vents & gilded corner inlays
  for (let y = 2; y <= 17; y += 1) {
    const halfW = y <= 5 ? 7 : Math.max(5, 7 - Math.floor((y - 5) * 0.22));
    vol.box(10 - halfW, y, 4, 9 + halfW, y, 8, p.redPine, MAT_MATTE);
  }
  vol.box(6, 4, 8, 13, 15, 8, p.birchCarved, MAT_MATTE);
  vol.box(7, 7, 8, 7, 12, 8, p.cedarDark, MAT_MATTE);
  vol.box(12, 7, 8, 12, 12, 8, p.cedarDark, MAT_MATTE);
  vol.box(8, 9, 9, 11, 10, 9, p.birchWhite, MAT_MATTE);
  for (const [gx, gy] of [[4, 3], [15, 3], [6, 16], [13, 16]]) {
    vol.set(gx, gy, 8, p.gildedGold, MAT_METAL);
  }

  // Fretless red-pine neck (vy = 18..40), carved pegbox & twin tuning pegs
  vol.box(9, 18, 5, 10, 40, 7, p.redPine, MAT_MATTE);
  vol.box(6, 37, 5, 13, 39, 7, p.birchCarved, MAT_MATTE);

  // Sculpted rearing stallion head scroll (vy = 40..49) with arched neck, split muzzle, alert ears & gilded flowing mane!
  vol.box(9, 40, 5, 10, 46, 9, p.redPine, MAT_MATTE);
  vol.box(9, 43, 9, 10, 45, 12, p.birchCarved, MAT_MATTE);
  vol.set(8, 45, 9, p.darkIron, MAT_METAL);
  vol.set(11, 45, 9, p.darkIron, MAT_METAL);
  vol.box(8, 47, 6, 8, 49, 7, p.gildedGold, MAT_METAL);
  vol.box(11, 47, 6, 11, 49, 7, p.gildedGold, MAT_METAL);
  vol.box(9, 40, 4, 10, 47, 4, p.gildedGold, MAT_METAL);

  // Twin horsehair strings + arched horsehair playing bow resting diagonally across bridge
  vol.box(9, 5, 9, 10, 38, 9, p.sterlingSilver, MAT_METAL);
  for (let bx = 2; bx <= 17; bx += 1) {
    const by = 9 + Math.floor((bx - 2) * 0.25);
    vol.set(bx, by, 11, p.cedarDark, MAT_MATTE);
    vol.set(bx, by, 10, p.feltCream, MAT_MATTE);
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
    budget: makeVoxelBudget('weapon_tool', 64, spec.decP, 3000, spec.decV, 2, 2, PROP_MAT_KEYS, 0.022),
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
 * GROUP 5: 2 Steppe Tea & Dairy Feast Dishes (declaredDrawCalls: 1!, 0.016m V2 craft!)
 * ========================================================================== */

function sculptSaltedButterMilkTeaPot(p) {
  const vol = new NaadamVoxelVolume(20, 18, 16, 0.018, 0);
  vol.box(2, 0, 2, 17, 0, 13, p.cedarDark);
  vol.box(3, 1, 3, 16, 1, 12, p.birchCarved);

  vol.octagonalWall(8, 8, 2, 8, 4, 4, 4, p.gildedGold);
  vol.octagonalWall(8, 8, 5, 5, 4, 4, 1, p.agedBrass);
  vol.octagonalWall(8, 8, 9, 13, 2, 2, 2, p.gildedGold);
  vol.octagonalWall(8, 8, 14, 15, 3, 3, 3, p.agedBrass);
  vol.set(8, 16, 8, p.madderRed);
  vol.box(2, 7, 8, 4, 8, 8, p.gildedGold);
  vol.box(2, 8, 8, 3, 12, 8, p.gildedGold);
  vol.box(12, 5, 8, 13, 12, 8, p.agedBrass);
  vol.set(11, 12, 8, p.agedBrass);
  vol.set(11, 5, 8, p.agedBrass);

  vol.box(14, 2, 6, 17, 4, 9, p.birchWhite);
  vol.box(15, 4, 7, 16, 4, 8, p.milkTeaCream);
  return vol;
}

function sculptCurdBoortsogPlatter(p) {
  const vol = new NaadamVoxelVolume(20, 11, 20, 0.018, 0);
  vol.octagonalWall(10, 10, 0, 0, 7, 7, 7, p.birchCarved);
  vol.octagonalWall(10, 10, 1, 2, 9, 9, 2, p.madderRed);
  vol.octagonalWall(10, 10, 1, 1, 7, 7, 7, p.birchWhite);

  vol.box(4, 2, 6, 8, 5, 14, p.curdIvory);
  vol.box(5, 5, 7, 7, 7, 13, p.feltCream);
  vol.box(12, 2, 6, 16, 5, 14, p.boortsogGold);
  vol.box(13, 5, 7, 15, 7, 13, p.steppeOchre);

  vol.box(9, 2, 8, 11, 4, 12, p.cedarDark);
  vol.box(9, 5, 9, 11, 5, 11, p.milkTeaCream);
  vol.set(10, 6, 10, p.madderRed);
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
    budget: makeVoxelBudget('dish_tableware', 48, spec.decP, 2400, spec.decV, 1, 1, CULINARY_SINGLE_MAT_KEY, 0.018),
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
 * GROUP 6: Plain Natural Fauna (`双峰绒驼`, 0.058m <= 0.075m!) & 3-Stage Branching Naadam Quest Prop (0.032m <= 0.035m!)
 * ========================================================================== */

function sculptBactrianWoolCamel(p) {
  const vol = new NaadamVoxelVolume(18, 30, 34, 0.072, 0);

  for (const lx of [5.5, 11.5]) {
    for (const lz of [8.5, 22.5]) {
      const fx = Math.round(lx) - 1;
      vol.box(fx, 0, Math.floor(lz), fx + 2, 1, Math.ceil(lz) + 1, p.camelHoof, MAT_METAL);
      vol.sculptTaperedSpine(
        [
          { x: lx, y: 1, z: lz, rx: 1.0, ry: 1.1, rz: 1.0 },
          { x: lx, y: 7, z: lz, rx: 1.1, ry: 1.2, rz: 1.1 },
          { x: lx, y: 12.5, z: lz, rx: 1.6, ry: 1.7, rz: 1.7 },
        ],
        { color: p.camelWoolMain, matChannel: MAT_MATTE, stepsPerSeg: 4 }
      );
      vol.ellipsoid(lx, 10.5, lz, 1.6, 1.8, 1.7, p.camelWoolRuff, MAT_MATTE);
    }
  }

  vol.sculptTaperedSpine(
    [
      { x: 8.5, y: 15.5, z: 8, rx: 3.5, ry: 3.2, rz: 3.0 },
      { x: 8.5, y: 16, z: 15.5, rx: 4.2, ry: 3.8, rz: 4.2 },
      { x: 8.5, y: 16.5, z: 22.5, rx: 3.7, ry: 3.5, rz: 3.2 },
    ],
    { color: p.camelWoolMain, matChannel: MAT_MATTE, stepsPerSeg: 5 }
  );

  // Two distinct Bactrian dorsal humps with dark wool crests
  vol.ellipsoid(8.5, 21.5, 11, 2.5, 3.6, 2.8, p.camelWoolMain, MAT_MATTE);
  vol.ellipsoid(8.5, 24.5, 11, 1.7, 1.4, 1.8, p.camelWoolRuff, MAT_MATTE);
  vol.ellipsoid(8.5, 22.0, 19.5, 2.6, 3.8, 2.8, p.camelWoolMain, MAT_MATTE);
  vol.ellipsoid(8.5, 25.0, 19.5, 1.7, 1.4, 1.8, p.camelWoolRuff, MAT_MATTE);

  // Deep U-curved Bactrian neck & shaggy throat beard
  vol.sculptTaperedSpine(
    [
      { x: 8.5, y: 15, z: 23.5, rx: 2.3, ry: 2.3, rz: 2.2 },
      { x: 8.5, y: 12, z: 27, rx: 2.0, ry: 2.2, rz: 2.0 },
      { x: 8.5, y: 19, z: 28.5, rx: 1.9, ry: 2.0, rz: 1.9 },
      { x: 8.5, y: 24.5, z: 29, rx: 2.1, ry: 2.0, rz: 2.3 },
    ],
    { color: p.camelWoolMain, matChannel: MAT_MATTE, stepsPerSeg: 5 }
  );
  vol.ellipsoid(8.5, 11, 27.5, 1.7, 2.8, 2.0, p.camelWoolRuff, MAT_MATTE);

  vol.ellipsoid(8.5, 25.5, 30, 2.2, 2.0, 2.6, p.camelWoolLight, MAT_MATTE);
  vol.box(7, 24, 31, 10, 26, 33, p.camelWoolLight, MAT_MATTE);
  vol.set(6, 26, 30, p.darkIron, MAT_METAL);
  vol.set(11, 26, 30, p.darkIron, MAT_METAL);
  vol.box(7, 27, 28, 10, 28, 30, p.camelWoolRuff, MAT_MATTE);
  vol.set(6, 28, 28, p.camelWoolMain, MAT_MATTE);
  vol.set(11, 28, 28, p.camelWoolMain, MAT_MATTE);
  vol.box(8, 12, 4, 9, 17, 5, p.camelWoolRuff, MAT_MATTE);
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
    min: Object.freeze({ x: -0.70, y: 0, z: -1.28 }),
    max: Object.freeze({ x: 0.70, y: 2.32, z: 1.28 }),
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
    voxelSizeMeters: 0.072,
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
    budget: makeVoxelBudget('fauna', 120, 76, 6000, 5400, 3, 2, FAUNA_MAT_KEYS, 0.072),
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
        voxelSize: 0.072,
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
  const vol = new NaadamVoxelVolume(22, 48, 22, 0.034, 0);
  vol.octagonalWall(11, 11, 0, 3, 8, 8, 8, p.stoneBaseB, MAT_MATTE);
  vol.octagonalWall(11, 11, 4, 7, 6, 6, 6, p.stoneBaseA, MAT_MATTE);

  vol.box(9, 8, 9, 12, 36, 12, p.birchWhite, MAT_MATTE);
  vol.box(8, 17, 8, 13, 19, 13, p.tengriSkySilk, MAT_MATTE);
  vol.box(8, 27, 8, 13, 29, 13, p.madderRed, MAT_MATTE);
  vol.sculptThinMembrane(
    { x: 8, y: 28, z: 11 },
    { x: 3, y: 26, z: 11 },
    { x: 5, y: 20, z: 11 },
    { color: p.tengriSkySilk, edgeColor: p.tengriSkySilk, matChannel: MAT_MATTE, steps: 8 }
  );
  vol.box(13, 33, 10, 17, 34, 11, p.cedarDark, MAT_MATTE);
  vol.box(15, 29, 10, 17, 32, 11, p.gildedGold, MAT_METAL);

  vol.box(8, 36, 8, 13, 37, 13, p.cedarDark, MAT_MATTE);
  vol.box(9, 38, 9, 12, 43, 12, p.gildedGold, MAT_METAL);
  vol.sculptThinMembrane(
    { x: 9, y: 42, z: 11 },
    { x: 2, y: 46, z: 10 },
    { x: 4, y: 39, z: 11 },
    { color: p.gildedGold, edgeColor: p.gildedGold, matChannel: MAT_METAL, steps: 8 }
  );
  vol.sculptThinMembrane(
    { x: 12, y: 42, z: 11 },
    { x: 19, y: 46, z: 10 },
    { x: 17, y: 39, z: 11 },
    { color: p.gildedGold, edgeColor: p.gildedGold, matChannel: MAT_METAL, steps: 8 }
  );
  vol.box(10, 38, 4, 11, 38, 18, p.agedBrass, MAT_METAL);
  vol.box(9, 38, 18, 12, 38, 19, p.gildedGold, MAT_METAL);
  return vol;
}

function createSkyEagleRelayQuestEntry() {
  const id = 'c4_sk_quest_great_sky_eagle_relay_race';
  const bounds = Object.freeze({
    min: Object.freeze({ x: -0.48, y: 0, z: -0.48 }),
    max: Object.freeze({ x: 0.48, y: 2.11, z: 0.48 }),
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
    budget: makeVoxelBudget('prop', 64, 52, 3200, 2950, 2, 2, PROP_MAT_KEYS, 0.034),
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

export const NAADAM_BAZAAR_ENTRIES = Object.freeze(
  [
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
    halfW: 0.62,
    halfD: 0.62,
    heightM: 0.94,
    voxelSize: 0.044,
    purchaseCostGp: 44,
    decP: 72,
    decV: 4000,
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
    halfW: 0.93,
    halfD: 0.42,
    heightM: 1.18,
    voxelSize: 0.042,
    purchaseCostGp: 52,
    decP: 76,
    decV: 4200,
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
    halfW: 0.39,
    halfD: 0.22,
    heightM: 0.62,
    voxelSize: 0.024,
    decP: 66,
    decV: 3600,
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
    halfW: 0.24,
    halfD: 0.20,
    heightM: 0.36,
    voxelSize: 0.020,
    decP: 54,
    decV: 2800,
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
    halfW: 0.13,
    halfD: 0.22,
    heightM: 1.1,
    decP: 52,
    decV: 2800,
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
    halfD: 0.15,
    heightM: 1.1,
    decP: 54,
    decV: 2800,
    tags: ['cultures', 'steppe_nomad', 'naadam_bazaar', 'weapon_tool', 'morin_khuur', 'bardic'],
    sculptFn: sculptStallionMorinKhuur,
  }),

  // 9-10: Steppe Tea & Dairy Feast Dishes (declaredDrawCalls = 1)
  createNaadamDishEntry({
    id: 'c4_sk_dish_salted_butter_millet_milk_tea_pot',
    name: '高颈黄铜执壶炒米咸酥油奶茶',
    nameEn: 'Tall-Necked Brass Ewer Roasted-Millet Salted Butter Milk Tea',
    lore: '锤揲八角高颈黄铜执壶（栋博）盛满慢熬砖茶与鲜牛乳，兑入黄油炒糜子米与青盐，倾入桦木茶碗热气蒸腾，最能驱散旅途寒乏。',
    halfW: 0.21,
    halfD: 0.16,
    heightM: 0.35,
    decP: 40,
    decV: 2200,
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
    halfW: 0.21,
    halfD: 0.21,
    heightM: 0.22,
    decP: 38,
    decV: 2200,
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
  ].map(upgradeNaadamBazaarEntry)
);
