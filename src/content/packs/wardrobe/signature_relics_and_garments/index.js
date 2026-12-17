/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/index.js
 * Wave 8 Track C Round C9 / Voxel V3 Wave 04 Carbon-05 Lazy-Loadable Asset Pack:
 * `pack_c9_signature_relics_and_garments` (domain: 'wardrobe').
 *
 * Exports 32 heirloom signature garments & carved relics (`c9_sig_*`):
 *   - 20 Route C Signature Garments (`category: 'garment'`, including 4 V3 ceremonial capes/cloaks)
 *   - 12 V3 Mastercraft Carved Heirloom Relics (`category: 'relic'`, `voxelSizeMeters: 0.0055m`)
 *
 * Every entry provides top-level `i18nKey` & `i18nLoreKey`, complete `discoveryMeta`
 * compliant with `validateAssetDiscoveryMeta`, 26-neighbor Baked Vertex AO via
 * `VoxelCraftKernel`, and 6-BFS 0 floating voxels.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  SIG_SHARED_MATERIAL_KEYS,
  buildSignatureVisualHandle,
  measureSignatureLod0,
  parseDyeHex,
} from './signatureVoxelMesher.js';
import { SIGNATURE_GARMENT_SPECS } from './sculptorsSignatureGarments.js';
import { SIGNATURE_RELIC_SPECS } from './sculptorsSignatureRelics.js';
import { upgradeSignaturePart1Entry } from './mastercraftPart1.js';
import { MASTER, upgradeSignaturePart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p45Mod0 from './p5r_amber_beetle_band.js';
import * as _p45Mod1 from './p5r_chime_repeater_watch.js';
import * as _p45Mod2 from './p5r_colossus_bone_medal.js';
import * as _p45Mod3 from './p5r_copperanvil_warmjade.js';
import * as _p45Mod4 from './p5r_freeport_trade_emblem.js';
import * as _p45Mod5 from './p5r_frostgate_boneflute_charm.js';
import * as _p45Mod6 from './p5r_openwork_astral_watch.js';
import * as _p45Mod7 from './p5r_pioneer_iron_badge.js';
import * as _p45Mod8 from './p5r_silvermirror_moonstone.js';
import * as _p45Mod9 from './p5r_twin_conch_gold_band.js';
import * as _p45Mod10 from './p5r_veinsilver_signet_band.js';

export const SIGNATURE_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({
      x: Math.round(position.x * 10000) / 10000,
      y: Math.round(position.y * 10000) / 10000,
      z: Math.round(position.z * 10000) / 10000,
    }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({
            x: 0,
            y: Math.round(Math.sin(halfYaw) * 10000) / 10000,
            z: 0,
            w: Math.round(Math.cos(halfYaw) * 10000) / 10000,
          }),
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildRelicPedestalSockets(spec, bounds) {
  const frontZ = bounds.max.z;
  const centerY = Math.round(bounds.max.y * 0.5 * 10000) / 10000;
  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_exhibit_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: spec.id,
      floorId: 0,
      actionId: 'inspect_signature_heirloom_pedestal',
      approachLocal: makeSocketTransform(
        'relic_appraisal_pedestal_approach',
        { x: 0, y: 0, z: frontZ + 0.6 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_appraisal_pedestal',
        { x: 0, y: centerY, z: frontZ + 0.05 },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'relic_appraisal_pedestal_exit',
        { x: 0, y: 0, z: frontZ + 0.8 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.85,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function buildSignatureHybridRenderHints(spec) {
  const cs = spec.clothSpec;
  const dyeChannels = Object.freeze({
    primary: true,
    secondary: true,
    hardwareFixed: true,
  });

  const dualDyeMask = Object.freeze({
    primaryChannel: true,
    secondaryChannel: true,
    fixedHardwareTrim: true,
    primaryZoneLabel: cs.primaryZoneLabel,
    secondaryZoneLabel: cs.secondaryZoneLabel,
  });

  const softClothZones = Object.freeze([
    Object.freeze({
      zoneId: cs.clothZone,
      anchorBoneId: cs.anchorBone,
      colliderProxyType: 'obb_chain',
      swingWeightRange: Object.freeze([0.16, 0.94]),
      stiffness: cs.stiffness,
      damping: cs.damping,
      windResponse: cs.windScale,
      collisionRadiusM: cs.collisionRadius,
    }),
  ]);

  return Object.freeze({
    mode: 'route_c_v2',
    routeVersion: 'route_c_v2',
    partArchetype: cs.partArchetype,
    detachablePart: true,
    colliderProxyType: 'obb_chain',
    anchorBone: cs.anchorBone,
    clothZone: cs.clothZone,
    stiffness: cs.stiffness,
    damping: cs.damping,
    windScale: cs.windScale,
    collisionRadius: cs.collisionRadius,
    maxSwingDeg: cs.maxSwingDeg,
    materialFinish: cs.materialFinish,
    dyeChannels,
    dualDyeMask,
    softClothZones,
    expressionBlendTags: Object.freeze(['noble_poise', 'wind_squint', 'neutral_ready']),
  });
}

function buildDiscoveryMeta(spec, i18nKey, i18nLoreKey) {
  const isGarment = spec.category === 'garment';
  return Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: isGarment ? 'signature_appearance' : 'armor_relic',
    familyId: spec.familyId,
    variantId: `var_${spec.id}`,
    appearanceSignature: `appsig_${spec.id}_v1`,
    biomeTags: Object.freeze([...spec.biomeTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    hybridProfileId: isGarment ? 'route_c_v2_cloth' : 'micro_voxel_heirloom_relic_v1',
    blueprintEligible: true,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function createSignatureEntry(spec) {
  const isGarment = spec.category === 'garment';
  const i18nKey = `pack.c9.wardrobe.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.wardrobe.${spec.id}.lore`;
  const discoveryMeta = buildDiscoveryMeta(spec, i18nKey, i18nLoreKey);
  const measured = measureSignatureLod0(spec);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: isGarment && spec.slot === 'cloak_backpiece' ? 148 : 36,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SIG_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SIG_SHARED_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SIG_SHARED_MATERIAL_KEYS[1]]),
    ...(isGarment ? { canonicalBodyProfile: 'human_balanced_v1' } : {}),
  });

  const bounds = measured.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_volume`,
      kind: 'aabb',
      layerMask: isGarment ? 0 : 1,
      isTrigger: isGarment,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: isGarment ? `garment_${spec.slot}` : 'heirloom_relic_pedestal',
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: isGarment ? 84 : 72,
    declaredPrimitives: measured.declaredPrimitives,
    maxVertices: isGarment ? 4200 : 3600,
    declaredVertices: measured.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: measured.declaredDrawCalls,
    sharedMaterialKeys: SIG_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: measured.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  let garmentMeta = null;
  let hybridRenderHints = null;
  let interactionSockets = null;

  if (isGarment) {
    const cleanSecondaryId = spec.defaultSecondaryDyeId.trim().replace(/\s+/g, '_');
    const clearanceByRegion = {};
    for (const region of spec.bodyMask) {
      clearanceByRegion[region] = spec.shellOffsetMeters;
    }
    const dyeMaskChannels = Object.freeze({
      primaryChannel: spec.defaultPrimaryDyeId,
      secondaryChannel: cleanSecondaryId,
      fixedTrimChannel: SIG_SHARED_MATERIAL_KEYS[1],
    });
    garmentMeta = Object.freeze({
      slot: spec.slot,
      shellLayer: spec.shellLayer,
      shellOffsetMeters: spec.shellOffsetMeters,
      bodyMask: Object.freeze([...spec.bodyMask]),
      preserveMask: Object.freeze([...spec.preserveMask]),
      requiredBones: Object.freeze([...spec.requiredBones]),
      clearanceByRegion: Object.freeze(clearanceByRegion),
      incompatibleTags: Object.freeze([...spec.incompatibleTags]),
      dyeChannels: Object.freeze({
        primary: true,
        secondary: true,
        hardwareFixed: true,
      }),
      dyeMaskChannels,
      defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
      defaultSecondaryDyeId: cleanSecondaryId,
      collectionId: 'c9_signature_heirloom_attire',
      acquisitionChannels: Object.freeze(['world_discovery_provenance', 'capital_grand_atelier']),
      iconRecipe,
    });
    hybridRenderHints = buildSignatureHybridRenderHints(spec);
  } else {
    interactionSockets = buildRelicPedestalSockets(spec, bounds);
  }

  const frozenSpec = Object.freeze({
    ...spec,
    discoveryMeta,
    hybridRenderHints,
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: spec.artifactCategory || 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: spec.rarityTier >= 4 ? 16 : spec.rarityTier === 3 ? 14 : 12,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `未鉴识的${spec.name}`,
        maskedLoreZh: '封存于丝绒锦匣中的传世珍品，核验铭文与针脚落款后即可确认其出处。',
        apparentRarity: 'rare',
        disguisedStats: {
          category: spec.category,
          polityId: spec.polityId,
        },
        suspiciousAuraHintZh: '选材考究罕见，工艺细节严丝合缝',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: spec.alignmentAspect || 'blessed',
        trueRarity: spec.rarityTier >= 4 ? 'legendary' : 'epic',
        trueStats: {
          polityId: spec.polityId,
          rarityTier: spec.rarityTier,
          rewardCategory: discoveryMeta.rewardCategory,
          ...(isGarment ? { slot: spec.slot, shellLayer: spec.shellLayer } : {}),
        },
        passivePowers: [`c9_signature_${discoveryMeta.rewardCategory}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    const grid = spec.sculptFn();
    return buildSignatureVisualHandle(frozenSpec, grid, ctx);
  }

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'wardrobe',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    discoveryMeta,
    createInstance,
    buildVisual,
  };

  if (isGarment) {
    descriptor.defaultPrimaryHex = spec.defaultPrimaryHex;
    descriptor.defaultSecondaryHex = spec.defaultSecondaryHex;
    descriptor.garmentMeta = garmentMeta;
    descriptor.hybridRenderHints = hybridRenderHints;
  } else {
    descriptor.interactionSockets = interactionSockets;
  }

  return upgradeSignaturePart2Entry(
    upgradeSignaturePart1Entry(
      Object.freeze(descriptor),
      spec,
      buildRelicPedestalSockets
    )
  );
}

export const SIGNATURE_GARMENT_ENTRIES = Object.freeze(
  SIGNATURE_GARMENT_SPECS.map((spec) => createSignatureEntry(spec))
);

export const SIGNATURE_RELIC_ENTRIES = Object.freeze(
  SIGNATURE_RELIC_SPECS.map((spec) => createSignatureEntry(spec))
);

export const SIGNATURE_PACK_ENTRIES = Object.freeze([
  ...SIGNATURE_GARMENT_ENTRIES,
  ...SIGNATURE_RELIC_ENTRIES,
]);

export { SIG_SHARED_MATERIAL_KEYS, parseDyeHex };

const activePackDisposers = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  craftTier: MASTER,
  packId: 'pack_c9_signature_relics_and_garments',
  packVersion: '1.0.0',
  domain: 'wardrobe',
  polityIds: SIGNATURE_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: SIGNATURE_PACK_ENTRIES,

  async load(scope) {
    const instances = SIGNATURE_PACK_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;
    let cancelHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      if (typeof cancelHook === 'function') {
        const fn = cancelHook;
        cancelHook = null;
        fn();
      }
      instances.length = 0;
    };

    activePackDisposers.add(disposeLoaded);
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelHook = scope.onDispose(() => {
        cancelHook = null;
        disposeLoaded();
      });
    }

    return Object.freeze({
      packId: 'pack_c9_signature_relics_and_garments',
      entries: SIGNATURE_PACK_ENTRIES,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of SIGNATURE_PACK_ENTRIES) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const fn of Array.from(activePackDisposers)) {
      fn();
    }
    activePackDisposers.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c9_sig_relic_amber_beetle_band: Object.freeze({ mod: _p45Mod0, vs: 0.005, span: Object.freeze([60, 56, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.1125 }), max: Object.freeze({ x: 0.1125, y: 0.255, z: 0.1125 }) }) }),
  c9_sig_relic_chime_repeater_watch: Object.freeze({ mod: _p45Mod1, vs: 0.00625, span: Object.freeze([62, 54, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1531, y: 0.0, z: -0.1375 }), max: Object.freeze({ x: 0.1531, y: 0.275, z: 0.1375 }) }) }),
  c9_sig_relic_colossus_bone_medal: Object.freeze({ mod: _p45Mod2, vs: 0.007812, span: Object.freeze([48, 56, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1445, y: 0.0, z: -0.1133 }), max: Object.freeze({ x: 0.1445, y: 0.4219, z: 0.1133 }) }) }),
  c9_sig_relic_copperanvil_warmjade: Object.freeze({ mod: _p45Mod3, vs: 0.005, span: Object.freeze([64, 72, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.115, y: 0.0, z: -0.0475 }), max: Object.freeze({ x: 0.115, y: 0.36, z: 0.0475 }) }) }),
  c9_sig_relic_freeport_trade_emblem: Object.freeze({ mod: _p45Mod4, vs: 0.005, span: Object.freeze([60, 64, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.0775 }), max: Object.freeze({ x: 0.1125, y: 0.31, z: 0.0775 }) }) }),
  c9_sig_relic_frostgate_boneflute_charm: Object.freeze({ mod: _p45Mod5, vs: 0.00625, span: Object.freeze([68, 38, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1812, y: 0.0, z: -0.0531 }), max: Object.freeze({ x: 0.1812, y: 0.1625, z: 0.0531 }) }) }),
  c9_sig_relic_openwork_astral_watch: Object.freeze({ mod: _p45Mod6, vs: 0.007812, span: Object.freeze([48, 54, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1523, y: 0.0, z: -0.1055 }), max: Object.freeze({ x: 0.1523, y: 0.3828, z: 0.1055 }) }) }),
  c9_sig_relic_pioneer_iron_badge: Object.freeze({ mod: _p45Mod7, vs: 0.005, span: Object.freeze([60, 62, 50]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1125, y: 0.0, z: -0.0775 }), max: Object.freeze({ x: 0.1125, y: 0.295, z: 0.0775 }) }) }),
  c9_sig_relic_silvermirror_moonstone: Object.freeze({ mod: _p45Mod8, vs: 0.005, span: Object.freeze([60, 72, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1025, y: 0.0, z: -0.0825 }), max: Object.freeze({ x: 0.1025, y: 0.285, z: 0.0825 }) }) }),
  c9_sig_relic_twin_conch_gold_band: Object.freeze({ mod: _p45Mod9, vs: 0.005, span: Object.freeze([56, 50, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1025, y: 0.0, z: -0.11 }), max: Object.freeze({ x: 0.1025, y: 0.21, z: 0.11 }) }) }),
  c9_sig_relic_veinsilver_signet_band: Object.freeze({ mod: _p45Mod10, vs: 0.005, span: Object.freeze([60, 54, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1075, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.1075, y: 0.245, z: 0.1075 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
