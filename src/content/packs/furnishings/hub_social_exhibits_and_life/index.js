/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/index.js
 * Wave 8 Track C Round C9 Subagent 3/10 Asset Pack: `pack_c9_hub_social_exhibits_and_life`
 * 32 fine micro-voxel (0.014m-0.020m V3 Mastercraft) hub & estate social exhibits, guild interaction
 * boards, and open-air plaza/harbor life furnishings (`domain: 'furnishings'`, `category: 'furnishing'`,
 * `baseClass: 'PlaceableInteriorFurnishingBase'`, ID prefix `c9_exh_`).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  HUB_SOCIAL_EXHIBIT_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  SHARED_HUB_EXHIBIT_MATERIAL_KEYS,
} from './hubExhibitsSpecs.js';
import {
  buildHubExhibitSnapshot,
  buildHubExhibitVisual,
  computeExhibitLayout,
  inspectExhibitColorAndReliefMetrics,
} from './hubExhibitsVoxelBuilder.js';
import {
  PART1_HUB_EXHIBIT_IDS,
  upgradeHubExhibitsPart1Entry,
} from './mastercraftPart1.js';
import {
  PART2_HUB_EXHIBIT_IDS,
  upgradeHubExhibitsPart2Entry,
} from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_charcoal_chestnut_cart.js';
import * as _p3Mod1 from './p3a_parasol_cafe_table_set.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round4(n) {
  return Math.round(Number(n) * 10000) / 10000;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

function makeAabbCollider(id, ownerId, floorId, tag, minX, minY, minZ, maxX, maxY, maxZ) {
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
      min: Object.freeze({
        x: round4(minX),
        y: round4(minY),
        z: round4(minZ),
      }),
      max: Object.freeze({
        x: round4(maxX),
        y: round4(maxY),
        z: round4(maxZ),
      }),
    }),
  });
}

function buildExhibitSockets(spec, layout) {
  const frontZ = round4(layout.bounds.max.z + 0.42);
  const rearZ = round4(layout.bounds.min.z - 0.42);
  const isSeated =
    spec.functionalSlotType === 'dining_table' || spec.functionalSlotType === 'bed_rest';

  const list = [
    Object.freeze({
      id: `sock_${spec.id}_primary`,
      socketRole: `${spec.functionalSlotType}_primary`,
      entityId: spec.id,
      floorId: 0,
      actionId: spec.actionId,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_primary_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.32) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_primary_contact`,
        { x: 0, y: isSeated ? 0.45 : 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_primary_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.42) },
        Math.PI
      ),
      actorAnchor: isSeated ? 'pelvis' : 'feet',
      approachRadius: 0.68,
      facingTolerance: 0.35,
      alignDuration: 0.22,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ];

  if (spec.functionalSlotType === 'counter' || spec.functionalSlotType === 'dining_table') {
    list.push(
      Object.freeze({
        id: `sock_${spec.id}_secondary`,
        socketRole: `${spec.functionalSlotType}_secondary`,
        entityId: spec.id,
        floorId: 0,
        actionId: `${spec.actionId}_host`,
        approachLocal: makeSocketTransform(
          `sock_${spec.id}_secondary_approach`,
          { x: 0, y: 0, z: round4(rearZ - 0.3) },
          0
        ),
        contactLocal: makeSocketTransform(
          `sock_${spec.id}_secondary_contact`,
          { x: 0, y: isSeated ? 0.45 : 0, z: rearZ },
          0
        ),
        exitLocal: makeSocketTransform(
          `sock_${spec.id}_secondary_exit`,
          { x: 0, y: 0, z: round4(rearZ - 0.4) },
          0
        ),
        actorAnchor: isSeated ? 'pelvis' : 'feet',
        approachRadius: 0.68,
        facingTolerance: 0.35,
        alignDuration: 0.22,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    );
  }

  return Object.freeze(list);
}

function createHubExhibitEntry(spec) {
  const layout = computeExhibitLayout(spec);
  const cap = ASSET_BUDGETS.furnishing;
  const i18nKey = `pack.c9.furnishings.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.furnishings.${spec.id}.lore`;

  const colliders = Object.freeze([
    makeAabbCollider(
      `col_${spec.id}_body`,
      spec.id,
      0,
      spec.functionalSlotType,
      layout.bounds.min.x,
      layout.bounds.min.y,
      layout.bounds.min.z,
      layout.bounds.max.x,
      layout.bounds.max.y,
      layout.bounds.max.z
    ),
  ]);

  const interactionSockets = buildExhibitSockets(spec, layout);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 38,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_HUB_EXHIBIT_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([SHARED_HUB_EXHIBIT_MATERIAL_KEYS[1]]),
  });

  const budget = Object.freeze({
    category: 'furnishing',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...SHARED_HUB_EXHIBIT_MATERIAL_KEYS]),
    instanced: false,
    voxelSizeMeters: spec.voxelSizeM,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const requiresFrontAccessClearance = spec.functionalSlotType !== 'decor';

  const furnishingMeta = Object.freeze({
    functionalSlotType: spec.functionalSlotType,
    footprintW: spec.footprintW,
    footprintD: spec.footprintD,
    heightM: layout.heightM,
    requiresFrontAccessClearance,
    colliders,
    interactionSockets,
    contributionSpec: spec.contributionSpec,
    iconRecipe,
    zeroFloatingVoxelsVerified: true,
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.discovery.rarityTier,
    provenanceEligible: spec.discovery.provenanceEligible,
    rewardCategory: 'life_masterwork',
    familyId: spec.discovery.familyId,
    variantId: spec.discovery.variantId,
    appearanceSignature: spec.discovery.appearanceSignature,
    biomeTags: Object.freeze([...spec.discovery.biomeTags]),
    cultureTags: Object.freeze([...spec.discovery.cultureTags]),
    hubAnchorTag: spec.discovery.hubAnchorTag,
    interactionPurpose: spec.discovery.interactionPurpose,
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const voxelPalette = Object.freeze({
    primaryHex: spec.palette.woodMain,
    secondaryHex: spec.palette.stoneMain,
    accentHex: spec.palette.brass,
    emissiveHex: spec.palette.glowAccent,
  });

  const buildVoxelMeshFn = (_materials = null, _voxelSize = spec.voxelSizeM, variantSeed = 0) =>
    buildHubExhibitSnapshot(spec, { variantSeed });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    i18nKey,
    i18nLoreKey,
    category: 'furnishing',
    domain: 'furnishings',
    baseClass: 'PlaceableInteriorFurnishingBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: layout.bounds,
    colliders,
    interactionSockets,
    budget,
    iconRecipe,
    furnishingMeta,
    discoveryMeta,

    createInstance() {
      return new PlaceableInteriorFurnishingBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        functionalSlotType: spec.functionalSlotType,
        footprintW: spec.footprintW,
        footprintD: spec.footprintD,
        heightM: layout.heightM,
        voxelSize: spec.voxelSizeM,
        purchaseCostGp: spec.purchaseCostGp,
        requiresFrontAccessClearance,
        contributionSpec: spec.contributionSpec,
        voxelPalette,
        buildVoxelMeshFn,
      });
    },

    buildVisual(ctx = {}) {
      return buildHubExhibitVisual(spec, ctx);
    },
  });
}

export const HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES = Object.freeze(
  HUB_SOCIAL_EXHIBIT_SPECS.map((spec) =>
    upgradeHubExhibitsPart2Entry(
      upgradeHubExhibitsPart1Entry(createHubExhibitEntry(spec))
    )
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c9_hub_social_exhibits_and_life',
  packVersion: '1.0.0',
  domain: 'furnishings',
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: Object.freeze(['PlaceableInteriorFurnishingBase']),
  lazyLoadable: true,
  entries: HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES,

  async load(scope) {
    const instances = HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES.map((entry) =>
      entry.createInstance()
    );
    let disposed = false;
    return Object.freeze({
      packId: 'pack_c9_hub_social_exhibits_and_life',
      entries: HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES,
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
        '[pack_c9_hub_social_exhibits_and_life] registerInto requires a WorldContentRegistry'
      );
    }
    let count = 0;
    for (const entry of HUB_SOCIAL_EXHIBITS_AND_LIFE_ENTRIES) {
      registry.registerPlaceableInteriorFurnishing(entry.createInstance());
      count += 1;
    }
    return count;
  },
});

export {
  HUB_SOCIAL_EXHIBIT_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  PART1_HUB_EXHIBIT_IDS,
  PART2_HUB_EXHIBIT_IDS,
  SHARED_HUB_EXHIBIT_MATERIAL_KEYS,
  inspectExhibitColorAndReliefMetrics,
  upgradeHubExhibitsPart1Entry,
  upgradeHubExhibitsPart2Entry,
};

const _PHASE2_OVERRIDES = Object.freeze({
  c9_exh_charcoal_chestnut_cart: Object.freeze({ mod: _p3Mod0, vs: 0.02, span: Object.freeze([128, 148, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.16, y: 0.0, z: -0.65 }), max: Object.freeze({ x: 1.16, y: 2.86, z: 0.65 }) }), kineticParts: [], furnishingMeta: {"interactionSockets": [{"id": "front_chestnut_counter", "actionId": "trade", "actorAnchor": "feet", "approachLocal": {"position": {"x": 0.28, "y": 0, "z": 1.05}, "yaw": 3.141592653589793}, "contactLocal": {"position": {"x": 0.28, "y": 0, "z": 0.72}, "yaw": 3.141592653589793}, "exitLocal": {"position": {"x": 0.28, "y": 0, "z": 1.12}, "yaw": 3.141592653589793}}]} }),
  c9_exh_parasol_cafe_table_set: Object.freeze({ mod: _p3Mod1, vs: 0.018, span: Object.freeze([112, 128, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -0.873, y: 0.0, z: -0.729 }), max: Object.freeze({ x: 0.873, y: 2.286, z: 0.729 }) }), kineticParts: [], furnishingMeta: {"id": "c9_exh_parasol_cafe_table_set", "functionalSlotType": "dining_table", "surfaceTopY": 0.774, "seatY": 0.45, "supportRects": [{"x": -0.216, "z": 0, "hx": 0.14, "hz": 0.18}, {"x": 0.216, "z": 0, "hx": 0.14, "hz": 0.18}, {"x": 0, "z": 0.216, "hx": 0.16, "hz": 0.11}, {"x": 0, "z": -0.216, "hx": 0.16, "hz": 0.11}], "interactionSockets": [{"id": "sock_c9_exh_parasol_cafe_table_set_seat_left", "socketRole": "dining_seat_left", "entityId": "c9_exh_parasol_cafe_table_set", "floorId": 0, "actionId": "sit_at_plaza_tea_table", "approachLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_left_approach", "parentBoneId": "root", "position": {"x": -0.684, "y": 0, "z": 0.396}, "rotation": {"x": 0, "y": 0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -0.684, 0, 0.396, 1]}, "contactLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_left_contact", "parentBoneId": "root", "position": {"x": -0.684, "y": 0.45, "z": 0}, "rotation": {"x": 0, "y": 0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -0.684, 0.45, 0, 1]}, "exitLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_left_exit", "parentBoneId": "root", "position": {"x": -0.684, "y": 0, "z": 0.468}, "rotation": {"x": 0, "y": 0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, -0.684, 0, 0.468, 1]}, "actorAnchor": "pelvis", "approachRadius": 0.66, "facingTolerance": 0.35, "alignDuration": 0.22, "occupancy": "free", "occupantId": null, "revision": 1}, {"id": "sock_c9_exh_parasol_cafe_table_set_seat_right", "socketRole": "dining_seat_right", "entityId": "c9_exh_parasol_cafe_table_set", "floorId": 0, "actionId": "sit_at_plaza_tea_table", "approachLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_right_approach", "parentBoneId": "root", "position": {"x": 0.684, "y": 0, "z": 0.396}, "rotation": {"x": 0, "y": -0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0.684, 0, 0.396, 1]}, "contactLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_right_contact", "parentBoneId": "root", "position": {"x": 0.684, "y": 0.45, "z": 0}, "rotation": {"x": 0, "y": -0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0.684, 0.45, 0, 1]}, "exitLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_seat_right_exit", "parentBoneId": "root", "position": {"x": 0.684, "y": 0, "z": 0.468}, "rotation": {"x": 0, "y": -0.7071, "z": 0, "w": 0.7071}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0.684, 0, 0.468, 1]}, "actorAnchor": "pelvis", "approachRadius": 0.66, "facingTolerance": 0.35, "alignDuration": 0.22, "occupancy": "free", "occupantId": null, "revision": 1}, {"id": "sock_c9_exh_parasol_cafe_table_set_serve_front", "socketRole": "dining_table_service", "entityId": "c9_exh_parasol_cafe_table_set", "floorId": 0, "actionId": "serve_plaza_tea_table", "approachLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_serve_front_approach", "parentBoneId": "root", "position": {"x": 0, "y": 0, "z": 1.068}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 1.068, 1]}, "contactLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_serve_front_contact", "parentBoneId": "root", "position": {"x": 0, "y": 0, "z": 0.748}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0.748, 1]}, "exitLocal": {"socketId": "sock_c9_exh_parasol_cafe_table_set_serve_front_exit", "parentBoneId": "root", "position": {"x": 0, "y": 0, "z": 1.168}, "rotation": {"x": 0, "y": 1, "z": 0, "w": 0}, "scale": {"x": 1, "y": 1, "z": 1}, "inheritScale": false, "localMatrix": [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 1.168, 1]}, "actorAnchor": "feet", "approachRadius": 0.66, "facingTolerance": 0.35, "alignDuration": 0.22, "occupancy": "free", "occupantId": null, "revision": 1}]} }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
