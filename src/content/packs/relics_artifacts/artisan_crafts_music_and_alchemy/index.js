/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/index.js
 * Wave 8 Round C8 Agent 6 Lazy-Loadable Asset Pack (Session 2 Voxel V3 Mastercraft Wave 04 Carbon-01 Part 1/2):
 * `pack_c8_artisan_crafts_music_and_alchemy` (domain: 'relics_artifacts').
 *
 * Exports 32 masterwork artisan crafts, playable musical instruments (`weapon_tool`),
 * brewed alchemical elixirs, enchanted travel lanterns, astrolabe navigation tools,
 * and naturalist collector journals (`relic`) with stable i18n keys (`i18nKey` / `i18nLoreKey`),
 * `artisanMasterworkMeta`, 6-neighbor grounded Baked-AO micro-voxel geometry, and >= 8 distinct colors.
 */

import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  ARTISAN_SHARED_MATERIAL_KEYS,
  buildArtisanVisualHandle,
  getCompiledArtisanRecord,
} from './artisanVoxelMesher.js';
import { CRAFTS_AND_MUSIC_SPECS } from './sculptorsCraftsAndMusic.js';
import { ALCHEMY_AND_CURIOS_SPECS } from './sculptorsAlchemyAndCurios.js';
import { upgradeArtisanPart1Entry } from './mastercraftPart1.js';
import { upgradeArtisanPart2Entry } from './mastercraftPart2.js';

export const ARTISAN_POLITY_IDS = Object.freeze([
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

function buildArtisanInteractionSockets(spec, bounds) {
  const frontZ = bounds.max.z;
  const centerY = Math.round(bounds.max.y * 0.5 * 10000) / 10000;
  const isInstrument = spec.category === 'weapon_tool';

  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_sock_appraisal_pedestal`,
      socketRole: 'relic_appraisal_pedestal',
      entityId: spec.id,
      floorId: 0,
      actionId: 'appraise_artisan_masterwork',
      approachLocal: makeSocketTransform(
        'relic_appraisal_pedestal_approach',
        { x: 0, y: 0, z: frontZ + 0.65 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        'relic_appraisal_pedestal',
        { x: 0, y: centerY, z: frontZ + 0.05 },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        'relic_appraisal_pedestal_exit',
        { x: 0, y: 0, z: frontZ + 0.85 },
        0
      ),
      actorAnchor: 'root',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
    Object.freeze({
      id: `${spec.id}_sock_pickup_or_perform`,
      socketRole: isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
      entityId: spec.id,
      floorId: 0,
      actionId: isInstrument ? 'perform_artisan_instrument' : 'inspect_or_trade_masterwork',
      approachLocal: makeSocketTransform(
        'artisan_pickup_approach',
        { x: 0, y: 0, z: frontZ + 0.55 },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        isInstrument ? 'instrument_grip_perform' : 'relic_inspect_or_equip',
        { x: 0, y: centerY, z: 0 },
        0
      ),
      exitLocal: makeSocketTransform(
        'artisan_pickup_exit',
        { x: 0.35, y: 0, z: frontZ + 0.65 },
        0
      ),
      actorAnchor: isInstrument && spec.instrumentPlayMeta
        ? spec.instrumentPlayMeta.gripSocket === 'grip.L'
          ? 'hand.L'
          : 'hand.R'
        : 'hand.R',
      approachRadius: 0.85,
      facingTolerance: 0.6,
      alignDuration: 0.18,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);
}

function freezeArtisanMasterworkMeta(raw) {
  return Object.freeze({
    craftProfession: raw.craftProfession,
    masterworkTier: raw.masterworkTier,
    tradeBaseValueGp: raw.tradeBaseValueGp,
    regionalDemandPolities: Object.freeze([...raw.regionalDemandPolities]),
    collectionSetId: raw.collectionSetId,
  });
}

function freezeInstrumentPlayMeta(raw) {
  if (!raw) return null;
  return Object.freeze({
    gripSocket: raw.gripSocket,
    offhandSocket: raw.offhandSocket,
    performancePosture: raw.performancePosture,
    acousticTimbre: raw.acousticTimbre,
    tempoRangeBpm: Object.freeze([raw.tempoRangeBpm[0], raw.tempoRangeBpm[1]]),
    audibleRadiusM: raw.audibleRadiusM,
  });
}

function createArtisanEntryDescriptor(spec) {
  const i18nKey = `pack.c8.relics_artifacts.${spec.id}.name`;
  const i18nLoreKey = `pack.c8.relics_artifacts.${spec.id}.lore`;

  const compiled = getCompiledArtisanRecord(spec);
  const bounds = compiled.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_display_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: spec.category === 'weapon_tool' ? 'artisan_instrument_volume' : 'artisan_craft_volume',
      bounds,
    }),
  ]);

  const interactionSockets = buildArtisanInteractionSockets(spec, bounds);

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([ARTISAN_SHARED_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([ARTISAN_SHARED_MATERIAL_KEYS[1]]),
    fixedMaterialIds: Object.freeze([ARTISAN_SHARED_MATERIAL_KEYS[1]]),
  });

  const isWeaponTool = spec.category === 'weapon_tool';
  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: isWeaponTool ? 64 : 72,
    declaredPrimitives: compiled.declaredPrimitives,
    maxVertices: isWeaponTool ? 3000 : 3600,
    declaredVertices: compiled.declaredVertices,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: ARTISAN_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: compiled.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const artisanMasterworkMeta = freezeArtisanMasterworkMeta(spec.artisanMasterworkMeta);
  const instrumentPlayMeta = freezeInstrumentPlayMeta(spec.instrumentPlayMeta);

  const frozenSpec = Object.freeze({
    ...spec,
    voxelSizeMeters: compiled.voxelSizeMeters,
    artisanMasterworkMeta,
    instrumentPlayMeta,
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: spec.artifactCategory,
      requiredGuildPlateRank: spec.guildRank,
      appraisalDifficultyDc: spec.guildRank === 'B' ? 14 : spec.guildRank === 'C' ? 12 : 10,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `待鉴定的${spec.name}`,
        maskedLoreZh: '包裹在防潮油纸与软绒布中的匠造器物，拆封擦拭后即可辨认落款印记。',
        apparentRarity: 'uncommon',
        disguisedStats: {
          craftProfession: artisanMasterworkMeta.craftProfession,
          estimatedValueGp: Math.round(artisanMasterworkMeta.tradeBaseValueGp * 0.5),
        },
        suspiciousAuraHintZh: '落款刀工细腻规整，选材成色上佳',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: spec.alignmentAspect,
        trueRarity: spec.guildRank === 'B' ? 'epic' : spec.guildRank === 'C' ? 'rare' : 'uncommon',
        trueStats: {
          polityId: spec.polityId,
          craftProfession: artisanMasterworkMeta.craftProfession,
          masterworkTier: artisanMasterworkMeta.masterworkTier,
          tradeBaseValueGp: artisanMasterworkMeta.tradeBaseValueGp,
        },
        passivePowers: [`artisan_masterwork_${artisanMasterworkMeta.craftProfession}`],
      },
    });
  }

  function buildVisual(ctx = {}) {
    return buildArtisanVisualHandle(frozenSpec, compiled.grid, ctx);
  }

  const entryObj = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'relics_artifacts',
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
    budget,
    iconRecipe,
    artisanMasterworkMeta,
    createInstance,
    buildVisual,
  };

  if (instrumentPlayMeta) {
    entryObj.instrumentPlayMeta = instrumentPlayMeta;
  }

  return Object.freeze(entryObj);
}

const ALL_ARTISAN_SPECS = [...CRAFTS_AND_MUSIC_SPECS, ...ALCHEMY_AND_CURIOS_SPECS];

export const ARTISAN_MASTERWORK_ENTRIES = Object.freeze(
  ALL_ARTISAN_SPECS.map((spec) =>
    upgradeArtisanPart2Entry(upgradeArtisanPart1Entry(createArtisanEntryDescriptor(spec)))
  )
);

export { ARTISAN_SHARED_MATERIAL_KEYS };

const activePackDisposers = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c8_artisan_crafts_music_and_alchemy',
  packVersion: '1.0.0',
  domain: 'relics_artifacts',
  polityIds: ARTISAN_POLITY_IDS,
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ARTISAN_MASTERWORK_ENTRIES,

  async load(scope) {
    const instances = ARTISAN_MASTERWORK_ENTRIES.map((entry) => entry.createInstance());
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
      packId: 'pack_c8_artisan_crafts_music_and_alchemy',
      entries: ARTISAN_MASTERWORK_ENTRIES,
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
    for (const entry of ARTISAN_MASTERWORK_ENTRIES) {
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

export default pack;
