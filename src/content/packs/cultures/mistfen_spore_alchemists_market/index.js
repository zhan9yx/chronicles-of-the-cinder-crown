/**
 * @file src/content/packs/cultures/mistfen_spore_alchemists_market/index.js
 * Track C C4-08 Cultural Expansion Asset Pack (Phase 2):
 * `pack_c4_culture_mistfen_spore_alchemists_market` (12 cross-category Mistfen Floating Herb Bazaar,
 * Hanging-Gourd Elixir Apothecarion, Poled Bamboo Raft & Bioluminescent Spore-Toad assets).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ArchitecturalMassingAndDecayBase,
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  LeasablePremisesArchetypeBase,
  MonsterCulinaryIngredientAndDishBase,
  PlaceableInteriorFurnishingBase,
  SeafaringVesselArchetypeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  MISTFEN_MARKET_ASSET_SPECS,
  MISTFEN_MARKET_MATERIALS,
  MISTFEN_POLITY_ID,
} from './mistfenMarketSpecs.js';
import {
  buildMistfenMarketVisual,
  computeMistfenMarketBounds,
} from './mistfenMarketMesher.js';
import { MASTER, upgradeMistfenMarketEntry } from './mastercraftPart1.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './at4_p2_c4_mf_furn_hundred_herb_drawer_cabinet.js';
import * as _p3Mod0 from './p3w_inst_mist_bamboo_tube_zither.js';
import * as _p3Mod1 from './p3f_lantern_spore_mire_toad.js';
import * as _p3Mod2 from './p3w_wep_jade_pestle_censer_wand.js';
import * as _p3s2Mod0 from './p3b_c4_mf_prem_alembic_elixir_apothecarion.js';
import * as _p45Mod0 from './p5d_five_flower_cooling_tea_bamboo_jug.js';
import * as _p45Mod1 from './p5d_herbal_tortoise_jelly_honey_bowl.js';
import * as _w7Ves0 from './standalone/w7_vessel_c4_mf_vessel_poled_bamboo_apothecary_raft.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

export const MISTFEN_MARKET_BASE_CLASSES_USED = Object.freeze([
  'ArchitecturalMassingAndDecayBase',
  'LeasablePremisesArchetypeBase',
  'PlaceableInteriorFurnishingBase',
  'IsekaiRelicAndGuildArtifactBase',
  'MonsterCulinaryIngredientAndDishBase',
  'SeafaringVesselArchetypeBase',
  'IsekaiMonsterEcologyArchetypeBase',
]);

function makeUnitYQuaternion(yawRad = 0) {
  if (Math.abs(yawRad) < 1e-8) {
    return IDENTITY_QUAT;
  }
  const half = yawRad * 0.5;
  const sy = Math.sin(half);
  const cy = Math.cos(half);
  const norm = Math.hypot(sy, cy) || 1;
  return Object.freeze({
    x: 0,
    y: sy / norm,
    z: 0,
    w: cy / norm,
  });
}

function makeSocketTransform(socketId, parentBoneId, position, yawRad = 0) {
  return Object.freeze({
    socketId,
    parentBoneId,
    position: Object.freeze({
      x: Math.round(position.x * 10000) / 10000,
      y: Math.round(position.y * 10000) / 10000,
      z: Math.round(position.z * 10000) / 10000,
    }),
    rotation: makeUnitYQuaternion(yawRad),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function makeAabbCollider(id, ownerId, floorId, tag, minX, minY, minZ, maxX, maxY, maxZ) {
  const r4 = (v) => Math.round(v * 10000) / 10000;
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: 1,
    isTrigger: false,
    ownerId,
    floorId,
    revision: 1,
    tag,
    bounds: Object.freeze({
      min: Object.freeze({ x: r4(minX), y: r4(minY), z: r4(minZ) }),
      max: Object.freeze({ x: r4(maxX), y: r4(maxY), z: r4(maxZ) }),
    }),
  });
}

function buildBuildingSpatialData(spec, bounds, idxSeed) {
  const doorHalf = spec.doorClearWidthM * 0.5;
  const doorCx = spec.doorCenterX ?? 0;
  const wallT = spec.voxelSizeMeters;
  const frontZ = spec.doorPortalZ;
  const wallTopY = spec.primaryWallHeightM ?? spec.premisesSpec?.ceilingH ?? 3.5;

  const colliders = Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_back_wall`,
      spec.id,
      0,
      'exterior_wall_back',
      bounds.min.x + wallT,
      0,
      bounds.min.z + wallT,
      bounds.max.x - wallT,
      wallTopY,
      bounds.min.z + wallT * 2
    ),
    makeAabbCollider(
      `${spec.id}_col_left_wall`,
      spec.id,
      0,
      'exterior_wall_left',
      bounds.min.x + wallT,
      0,
      bounds.min.z + wallT,
      bounds.min.x + wallT * 2,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_right_wall`,
      spec.id,
      0,
      'exterior_wall_right',
      bounds.max.x - wallT * 2,
      0,
      bounds.min.z + wallT,
      bounds.max.x - wallT,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_front_left_pier`,
      spec.id,
      0,
      'exterior_wall_front_left',
      bounds.min.x + wallT,
      0,
      frontZ - wallT,
      doorCx - doorHalf,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_front_right_pier`,
      spec.id,
      0,
      'exterior_wall_front_right',
      doorCx + doorHalf,
      0,
      frontZ - wallT,
      bounds.max.x - wallT,
      wallTopY,
      frontZ
    ),
    makeAabbCollider(
      `${spec.id}_col_front_lintel`,
      spec.id,
      0,
      'exterior_door_lintel',
      doorCx - doorHalf,
      spec.doorClearHeightM,
      frontZ - wallT,
      doorCx + doorHalf,
      wallTopY,
      frontZ
    ),
  ]);

  const ownerNum = 9400 + idxSeed;
  const floors = Object.freeze([
    Object.freeze({
      id: ownerNum * 10 + 1,
      domainId: 0,
      floorId: 0,
      ownerId: ownerNum,
      bottomY: -0.25,
      topY: 0,
      normalX: 0,
      normalY: 1,
      normalZ: 0,
      flags: 17,
      revision: 1,
    }),
  ]);

  const mainPortalId = `${spec.id}_portal_main`;
  const portals = Object.freeze([
    Object.freeze({
      id: mainPortalId,
      fromRoom: 0,
      toRoom: 1,
      center: Object.freeze({ x: doorCx, y: spec.doorClearHeightM * 0.5, z: frontZ }),
      normal: Object.freeze({ x: 0, y: 0, z: 1 }),
      width: spec.doorClearWidthM,
      height: spec.doorClearHeightM,
      thresholdY: 0,
      doorState: 'open',
    }),
  ]);

  const rooms = Object.freeze([
    Object.freeze({
      roomId: 1,
      floorId: 0,
      bounds: Object.freeze({
        center: Object.freeze({ x: 0, y: wallTopY * 0.5, z: 0 }),
        halfExtents: Object.freeze({
          x: Math.round((bounds.max.x - 0.5) * 1000) / 1000,
          y: Math.round(wallTopY * 0.5 * 1000) / 1000,
          z: Math.round((bounds.max.z - 0.75) * 1000) / 1000,
        }),
        orientation: IDENTITY_QUAT,
      }),
      roofIds: Object.freeze([1]),
      wallIds: Object.freeze([1, 2, 3, 4, 5]),
      adjacentPortals: Object.freeze([mainPortalId]),
    }),
  ]);

  const buildingMeta = Object.freeze({
    buildingRole: spec.sculptKind,
    polityId: MISTFEN_POLITY_ID,
    stories: spec.stories,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM: spec.doorClearWidthM,
    doorClearHeightM: spec.doorClearHeightM,
    floors,
    colliders,
    portals,
    rooms,
    zeroFloatingVoxelsVerified: true,
  });

  const sb = spec.premisesSpec?.signboardOffset || { x: doorCx - 1.5, y: 1.5, z: frontZ + 0.35 };
  const interactionSockets = [
    Object.freeze({
      id: `${spec.id}_premises_main_entrance`,
      socketRole: 'premises_main_entrance',
      entityId: spec.id,
      floorId: 0,
      actionId: 'enter_or_exit_mistfen_building',
      approachLocal: makeSocketTransform(
        'entrance_approach',
        'root',
        { x: doorCx, y: 0, z: frontZ + 0.9 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'entrance_contact',
        'root',
        { x: doorCx, y: 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'entrance_exit',
        'root',
        { x: doorCx, y: 0, z: frontZ - 0.85 },
        Math.PI
      ),
      actorAnchor: 'root',
      approachRadius: 1.2,
      facingTolerance: 0.7,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_premises_primary_workstation`,
      socketRole: 'premises_primary_workstation',
      entityId: spec.id,
      floorId: 0,
      actionId: 'operate_mistfen_alembic_workstation',
      approachLocal: makeSocketTransform(
        'workstation_approach',
        'root',
        { x: -1.5, y: 0, z: 1.5 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'workstation_contact',
        'root',
        { x: -1.5, y: 0.25, z: 0.85 },
        0
      ),
      exitLocal: makeSocketTransform(
        'workstation_exit',
        'root',
        { x: -0.8, y: 0, z: 1.6 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 1.0,
      facingTolerance: 0.5,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  if (spec.baseClass === 'LeasablePremisesArchetypeBase') {
    interactionSockets.unshift(
      Object.freeze({
        id: `${spec.id}_premises_lease_plaque`,
        socketRole: 'premises_lease_plaque',
        entityId: spec.id,
        floorId: 0,
        actionId: 'inspect_or_sign_premises_lease_plaque',
        approachLocal: makeSocketTransform(
          'lease_plaque_approach',
          'root',
          { x: sb.x, y: 0, z: sb.z + 0.85 },
          Math.PI
        ),
        contactLocal: makeSocketTransform(
          'premises_lease_plaque',
          'root',
          { x: sb.x, y: sb.y, z: sb.z },
          0
        ),
        exitLocal: makeSocketTransform(
          'lease_plaque_exit',
          'root',
          { x: sb.x, y: 0, z: sb.z + 1.05 },
          0
        ),
        actorAnchor: 'root',
        approachRadius: 1.15,
        facingTolerance: 0.55,
        alignDuration: 0.22,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    );
  }

  return {
    buildingMeta,
    colliders,
    interactionSockets: Object.freeze(interactionSockets),
  };
}

function buildAttachmentProfile(spec, colliders) {
  const a = spec.attachmentSpec;
  const profile = {
    primarySocket: a.primarySocket,
    primaryGrip: makeSocketTransform(
      `${spec.id}_primary_grip`,
      a.primarySocket,
      a.primaryPos,
      a.primaryYawRad
    ),
    stowSocket: a.stowSocket,
    stowGrip: makeSocketTransform(
      `${spec.id}_stow_grip`,
      a.stowSocket,
      a.stowPos,
      a.stowYawRad
    ),
    inheritScale: false,
    clearanceShapes: colliders,
    exclusiveChannels: Object.freeze([...a.exclusiveChannels]),
  };

  if (a.secondarySocket) {
    profile.secondarySocket = a.secondarySocket;
    profile.secondaryGrip = makeSocketTransform(
      `${spec.id}_secondary_grip`,
      a.secondarySocket,
      a.secondaryPos,
      a.secondaryYawRad
    );
  }

  return Object.freeze(profile);
}

function buildVesselInteractionSockets(spec) {
  const anchors = spec.vesselSpec.deckStationAnchors;
  return Object.freeze(
    anchors.map((anc) =>
      Object.freeze({
        id: `${spec.id}_sock_${anc.stationId}`,
        socketRole: anc.role,
        entityId: spec.id,
        floorId: 0,
        actionId: `board_vessel_${anc.role}`,
        approachLocal: makeSocketTransform(
          `${anc.stationId}_approach`,
          'root',
          { x: anc.localOffset.x + 0.85, y: 0, z: anc.localOffset.z },
          -Math.PI * 0.5
        ),
        contactLocal: makeSocketTransform(
          anc.stationId,
          'root',
          anc.localOffset,
          0
        ),
        exitLocal: makeSocketTransform(
          `${anc.stationId}_exit`,
          'root',
          { x: anc.localOffset.x + 1.0, y: 0, z: anc.localOffset.z },
          0
        ),
        actorAnchor: 'root',
        approachRadius: 1.25,
        facingTolerance: 0.65,
        alignDuration: 0.24,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    )
  );
}

function createMistfenMarketEntry(spec, idxSeed) {
  const bounds = computeMistfenMarketBounds(spec);
  const catCap = ASSET_BUDGETS[spec.category];
  const matKeys = MISTFEN_MARKET_MATERIALS[spec.materialGroupKey];

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([matKeys[0]]),
    secondaryMaterialIds: Object.freeze([matKeys[matKeys.length > 1 ? 1 : 0]]),
    fixedMaterialIds: Object.freeze([matKeys[matKeys.length - 1]]),
  });

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: catCap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: catCap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: catCap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: Object.freeze([...matKeys]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  let colliders = Object.freeze([
    makeAabbCollider(
      `${spec.id}_col_body`,
      spec.id,
      0,
      `${spec.category}_body`,
      bounds.min.x,
      Math.max(0, bounds.min.y),
      bounds.min.z,
      bounds.max.x,
      bounds.max.y,
      bounds.max.z
    ),
  ]);

  let interactionSockets = Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_interact`,
      socketRole: `${spec.category}_primary_interact`,
      entityId: spec.id,
      floorId: 0,
      actionId: `interact_${spec.category}`,
      approachLocal: makeSocketTransform(
        'approach',
        'root',
        { x: 0, y: 0, z: bounds.max.z + 0.6 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'contact',
        'root',
        { x: 0, y: Math.max(0.1, bounds.max.y * 0.5), z: bounds.max.z },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'exit',
        'root',
        { x: 0, y: 0, z: bounds.max.z + 0.8 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.9,
      facingTolerance: 0.55,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  const extraFields = {};

  if (spec.submergedMinY !== undefined) {
    extraFields.allowSubmergedBelowZero = true;
  }

  if (spec.category === 'building') {
    const bData = buildBuildingSpatialData(spec, bounds, idxSeed);
    colliders = bData.colliders;
    interactionSockets = bData.interactionSockets;
    extraFields.buildingMeta = bData.buildingMeta;
  } else if (spec.category === 'furnishing') {
    extraFields.furnishingMeta = Object.freeze({
      functionalSlotType: spec.functionalSlotType,
      footprintW: spec.footprintW,
      footprintD: spec.footprintD,
      heightM: spec.heightM,
      requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
      colliders,
      interactionSockets,
      contributionSpec: spec.contributionSpec,
      iconRecipe,
    });
  } else if (spec.category === 'garment') {
    extraFields.garmentMeta = Object.freeze({
      ...spec.garmentSpec,
      iconRecipe,
    });
  } else if (spec.category === 'weapon_tool') {
    extraFields.attachmentProfile = buildAttachmentProfile(spec, colliders);
  } else if (spec.category === 'vessel') {
    interactionSockets = buildVesselInteractionSockets(spec);
    extraFields.vesselMeta = Object.freeze({
      propulsionRigType: spec.vesselSpec.propulsionRigType,
      propulsionSubtype: spec.vesselSpec.propulsionSubtype,
      draftDepthM: spec.vesselSpec.draftDepthM,
      hullLengthM: spec.vesselSpec.hullLengthM,
      beamWidthM: spec.vesselSpec.beamWidthM,
      deckStationAnchors: spec.vesselSpec.deckStationAnchors,
    });
  } else if (spec.category === 'creature') {
    extraFields.creatureMeta = Object.freeze({
      rigCategory: spec.creatureSpec.rigCategory,
      sizeTier: spec.creatureSpec.sizeTier,
      voxelSizeMeters: spec.voxelSizeMeters,
      colliders,
      plainNamingVerified: spec.creatureSpec.plainNamingVerified,
      animateStates: spec.creatureSpec.animateStates,
    });
  }

  function createPolymorphicInstance() {
    if (spec.baseClass === 'ArchitecturalMassingAndDecayBase') {
      const inst = new ArchitecturalMassingAndDecayBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        voxelSize: spec.voxelSizeMeters,
        stories: spec.stories,
        massingTopology: spec.massingTopology,
        primaryWidthM: spec.primaryWidthM,
        primaryDepthM: spec.primaryDepthM,
        primaryWallHeightM: spec.primaryWallHeightM,
        foundationSkirtDepthM: spec.foundationSkirtDepthM,
        defaultConditionGrade: 'weathered_commoner',
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'LeasablePremisesArchetypeBase') {
      const ps = spec.premisesSpec;
      const inst = new LeasablePremisesArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        premisesCategory: ps.premisesCategory,
        isCommercialAllowed: ps.isCommercialAllowed,
        isResidentialAllowed: ps.isResidentialAllowed,
        weeklyRentGp: ps.weeklyRentGp,
        securityDepositGp: ps.securityDepositGp,
        minLeaseWeeks: ps.minLeaseWeeks,
        weeklyUpkeepGp: ps.weeklyUpkeepGp,
        landlordNpcId: ps.landlordNpcId,
        strictRentBounds: true,
        interiorGridSpec: {
          gridW: ps.gridW,
          gridD: ps.gridD,
          ceilingH: ps.ceilingH,
          cellSizeM: ps.cellSizeM,
          entranceCell: {
            x: Math.floor(ps.gridW * 0.5),
            z: ps.gridD - 1,
          },
        },
        signboardAnchorSpec: {
          localOffset: ps.signboardOffset,
          yawRad: 0,
          vacantPlaqueTextZh: ps.vacantPlaqueTextZh,
          defaultShopPlaqueZh: ps.defaultShopPlaqueZh,
        },
        workstationAndTrafficSpec: ps.workstationAndTrafficSpec,
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'PlaceableInteriorFurnishingBase') {
      const inst = new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: spec.heightM,
        voxelSize: spec.voxelSizeMeters,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance: spec.requiresFrontAccessClearance,
        contributionSpec: spec.contributionSpec,
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'MonsterCulinaryIngredientAndDishBase') {
      const inst = new MonsterCulinaryIngredientAndDishBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        ...spec.culinarySpec,
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'SeafaringVesselArchetypeBase') {
      const vs = spec.vesselSpec;
      const inst = new SeafaringVesselArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        propulsionRigType: vs.propulsionRigType,
        draftDepthM: vs.draftDepthM,
        hullLengthM: vs.hullLengthM,
        beamWidthM: vs.beamWidthM,
        baseCruiseSpeedMps: vs.baseCruiseSpeedMps,
        maxHullDurability: vs.maxHullDurability,
        voxelSize: spec.voxelSizeMeters,
        logisticsSpec: vs.logisticsSpec,
        deckStationAnchors: vs.deckStationAnchors,
      });
      inst.propulsionSubtype = vs.propulsionSubtype;
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    if (spec.baseClass === 'IsekaiMonsterEcologyArchetypeBase') {
      const cs = spec.creatureSpec;
      const inst = new IsekaiMonsterEcologyArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        voxelSize: spec.voxelSizeMeters,
        combatStats: cs.combatStats,
        primaryStratumIndex: cs.primaryStratumIndex,
        habitatStrata: cs.habitatStrata,
        dietCategory: cs.dietCategory,
        trophicTier: cs.trophicTier,
        circadianHabit: cs.circadianHabit,
        magicStoneTier: cs.magicStoneTier,
        ecologicalWeaknesses: cs.ecologicalWeaknesses,
        culinaryAnatomyParts: cs.culinaryAnatomyParts,
      });
      inst.polityId = MISTFEN_POLITY_ID;
      return inst;
    }

    // IsekaiRelicAndGuildArtifactBase (cultural garments & apothecary weapons/instruments)
    const inst = new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.requiredGuildPlateRank,
      appraisalDifficultyDc: spec.appraisalDifficultyDc,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未核验的${spec.name}`,
        maskedLoreZh: '雾沼水上药市流通的药师器物，需经结社司药或公会鉴定确认真铭。',
        apparentRarity: 'common',
        disguisedStats: {
          weightKg: 0.9,
          buyPriceGp: Math.max(8, Math.round(spec.buyPriceGp * 0.5)),
          sellPriceGp: Math.max(5, Math.round(spec.sellPriceGp * 0.5)),
        },
        suspiciousAuraHintZh: '萦绕着薄荷、艾绒与青玉的清凉草木气息',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: 'uncommon',
        trueStats: {
          weightKg: 0.75,
          buyPriceGp: spec.buyPriceGp,
          sellPriceGp: spec.sellPriceGp,
          saveDc: 14,
        },
        passivePowers: ['药市真传：雾沼采药与医药调配检定获得文化亲和加护'],
      },
    });
    inst.polityId = MISTFEN_POLITY_ID;
    if (extraFields.attachmentProfile) {
      inst.attachmentProfile = extraFields.attachmentProfile;
    }
    if (extraFields.garmentMeta) {
      inst.garmentMeta = extraFields.garmentMeta;
    }
    return inst;
  }

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'cultures',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    ...extraFields,
    createInstance: createPolymorphicInstance,
    buildVisual(ctx = {}) {
      return buildMistfenMarketVisual(spec, ctx);
    },
  });
}

const MISTFEN_MARKET_ENTRIES = Object.freeze(
  MISTFEN_MARKET_ASSET_SPECS.map((spec, idx) =>
    upgradeMistfenMarketEntry(createMistfenMarketEntry(spec, idx + 1))
  )
);

const REGISTRY_METHOD_BY_BASE = Object.freeze({
  ArchitecturalMassingAndDecayBase: 'registerArchitecturalMassingArchetype',
  LeasablePremisesArchetypeBase: 'registerLeasablePremisesArchetype',
  PlaceableInteriorFurnishingBase: 'registerPlaceableInteriorFurnishing',
  IsekaiRelicAndGuildArtifactBase: 'registerIsekaiRelicOrArtifact',
  MonsterCulinaryIngredientAndDishBase: 'registerMonsterCulinaryEntry',
  SeafaringVesselArchetypeBase: 'registerSeafaringVesselArchetype',
  IsekaiMonsterEcologyArchetypeBase: 'registerIsekaiMonsterEcology',
});

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  craftTier: MASTER,
  packId: 'pack_c4_culture_mistfen_spore_alchemists_market',
  packVersion: '1.0.0',
  domain: 'cultures',
  polityIds: Object.freeze([MISTFEN_POLITY_ID]),
  baseClassesUsed: MISTFEN_MARKET_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: MISTFEN_MARKET_ENTRIES,

  async load(scope) {
    const instances = MISTFEN_MARKET_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c4_culture_mistfen_spore_alchemists_market',
      entries: MISTFEN_MARKET_ENTRIES,
      instances: Object.freeze(instances),
      dispose() {
        if (disposed) return;
        disposed = true;
        if (scope && !scope.disposed && typeof scope.dispose === 'function') {
          scope.dispose();
        }
      },
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError(
        '[pack_c4_culture_mistfen_spore_alchemists_market] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of MISTFEN_MARKET_ENTRIES) {
      const method = REGISTRY_METHOD_BY_BASE[entry.baseClass];
      if (!method || typeof registry[method] !== 'function') {
        throw new Error(
          `[pack_c4_culture_mistfen_spore_alchemists_market] Missing registry method "${method}" for ${entry.baseClass}`
        );
      }
      registry[method](entry.createInstance());
      count += 1;
    }
    return count;
  },
});

export {
  MISTFEN_MARKET_ASSET_SPECS,
  MISTFEN_MARKET_MATERIALS,
  MISTFEN_POLITY_ID,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c4_mf_furn_hundred_herb_drawer_cabinet: Object.freeze({ mod: _p2Mod0, vs: 0.018, span: Object.freeze([104, 106, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.891, y: 0.0, z: -0.324 }), max: Object.freeze({ x: 0.891, y: 1.908, z: 0.324 }) }) }),
  c4_mf_inst_mist_bamboo_tube_zither: Object.freeze({ mod: _p3Mod0, vs: 0.006, span: Object.freeze([104, 26, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.276, y: 0.0, z: -0.063 }), max: Object.freeze({ x: 0.276, y: 0.126, z: 0.063 }) }) }),
  c4_mf_mon_lantern_spore_mire_toad: Object.freeze({ mod: _p3Mod1, creature: true, vs: 0.02, bounds: Object.freeze({ min: Object.freeze({ x: -0.515, y: 0.0, z: -0.83 }), max: Object.freeze({ x: 0.515, y: 0.84, z: 0.83 }) }) }),
  c4_mf_wep_jade_pestle_censer_wand: Object.freeze({ mod: _p3Mod2, vs: 0.005, span: Object.freeze([36, 122, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0625, y: 0.0, z: -0.0625 }), max: Object.freeze({ x: 0.0625, y: 0.58, z: 0.0625 }) }) }),
  c4_mf_prem_alembic_elixir_apothecarion: Object.freeze({ mod: _p3s2Mod0, vs: 0.1, span: Object.freeze([116, 104, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -4.95, y: 0.0, z: -4.45 }), max: Object.freeze({ x: 4.95, y: 10.4, z: 4.45 }) }), kineticParts: [], furnishingMeta: {"culture": "mistfen", "wealthTier": 3, "theme": "mistfen_alembic_elixir_apothecarion", "interactionSockets": [{"id": "sock_apothecarion_south_portal", "kind": "door_entry", "label": "炼药馆南向正门", "approachLocal": {"position": {"x": 0, "y": 0, "z": 4.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 0, "y": 0, "z": 3.3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 0, "y": 0, "z": 2.6}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_copper_alembic_station", "kind": "workstation", "label": "一层红铜曲颈蒸馏炼药釜", "approachLocal": {"position": {"x": -2.7, "y": 0, "z": -2.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -2.7, "y": 1, "z": -3}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -2.7, "y": 0, "z": -2}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_spore_vial_lanterns", "kind": "hearth_light", "label": "荧光孢子瓶与门廊琉璃药灯", "approachLocal": {"position": {"x": 1.2, "y": 0, "z": 4.1}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": 1.2, "y": 1.2, "z": 3.7}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": 1.2, "y": 0, "z": 4.3}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_copper_gourd_signboard", "kind": "text_lectern", "label": "金铜葫芦悬招与药方告示", "approachLocal": {"position": {"x": -1.6, "y": 0, "z": 4.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1.6, "y": 1.6, "z": 3.8}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1.6, "y": 0, "z": 4.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}, {"id": "sock_loft_elixir_codex", "kind": "clue_desk", "label": "二层秘药凝露手札台", "approachLocal": {"position": {"x": -1, "y": 3.4, "z": -0.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "contactLocal": {"position": {"x": -1.7, "y": 4.2, "z": -0.2}, "rotation": {"x": 0, "y": -0.707107, "z": 0, "w": 0.707107}}, "exitLocal": {"position": {"x": -0.8, "y": 3.4, "z": -0.2}, "rotation": {"x": 0, "y": 0.707107, "z": 0, "w": 0.707107}}}, {"id": "sock_condenser_cooling_basin", "kind": "water_trough", "label": "一层蒸馏冷凝清水槽", "approachLocal": {"position": {"x": -1, "y": 0, "z": -2.6}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "contactLocal": {"position": {"x": -1, "y": 0.6, "z": -3.2}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}}, "exitLocal": {"position": {"x": -1, "y": 0, "z": -2.4}, "rotation": {"x": 0, "y": 0, "z": 0, "w": 1}}}]} }),
  c4_mf_dish_five_flower_cooling_tea_bamboo_jug: Object.freeze({ mod: _p45Mod0, vs: 0.006, span: Object.freeze([58, 48, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.147, y: 0.0, z: -0.117 }), max: Object.freeze({ x: 0.147, y: 0.246, z: 0.117 }) }) }),
  c4_mf_dish_herbal_tortoise_jelly_honey_bowl: Object.freeze({ mod: _p45Mod1, vs: 0.006, span: Object.freeze([56, 28, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.132, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.132, y: 0.138, z: 0.123 }) }) }),
  c4_mf_vessel_poled_bamboo_apothecary_raft: Object.freeze({ mod: _w7Ves0, vs: 0.0625, span: Object.freeze([41, 57, 125]), bounds: Object.freeze({ min: Object.freeze({ x: -1.2813, y: 0, z: -3.9063 }), max: Object.freeze({ x: 1.2813, y: 3.5625, z: 3.9063 }) }) }),
});
import { applyWave10cV2Pack } from '../../wardrobe/wave10c_v2/wire.js';
import * as _w10cMod0 from '../../wardrobe/wave10c_v2/c4_mf_garment_herb_pouch_sash_apron.js';
const _WAVE10C_V2_OVERRIDES = Object.freeze({
  c4_mf_garment_herb_pouch_sash_apron: _w10cMod0,
});
import { applyWave15aV2Pack } from '../../wardrobe/wave15a_v2/wire.js';
import * as _w15aMod0 from '../../wardrobe/wave15a_v2/c4_mf_garment_veiled_bamboo_apothecary_hat.js';
const _WAVE15A_V2_OVERRIDES = Object.freeze({
  c4_mf_garment_veiled_bamboo_apothecary_hat: _w15aMod0,
});
export const pack = applyWave15aV2Pack(
  applyWave10cV2Pack(applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES), _WAVE10C_V2_OVERRIDES),
  _WAVE15A_V2_OVERRIDES
);

export default pack;
