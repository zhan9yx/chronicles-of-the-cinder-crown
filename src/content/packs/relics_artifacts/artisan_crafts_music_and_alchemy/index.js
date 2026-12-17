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
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p45Mod0 from './p5r_ancient_coin_collector_tray.js';
import * as _p45Mod1 from './p5r_astral_brass_compass.js';
import * as _p45Mod2 from './p5r_aurora_mending_elixir.js';
import * as _p45Mod3 from './p5r_brass_chime_music_box.js';
import * as _p45Mod4 from './p5r_carved_wood_vanity_box.js';
import * as _p45Mod5 from './p5r_celadon_twin_lug_vase.js';
import * as _p45Mod6 from './p5r_clarity_mana_draught.js';
import * as _p45Mod7 from './p5r_enchanted_storm_lantern.js';
import * as _p45Mod8 from './p5r_filigree_enamel_platter.js';
import * as _p45Mod9 from './p5r_firefly_wicker_lantern.js';
import * as _p45Mod10 from './p5r_frostward_warming_cordial.js';
import * as _p45Mod11 from './p5r_insect_amber_display_case.js';
import * as _p45Mod12 from './p5r_muttonfat_porcelain_pot.js';
import * as _p45Mod13 from './p5r_nautical_brass_sextant.js';
import * as _p45Mod14 from './p5r_nightvision_cateye_tonic.js';
import * as _p45Mod15 from './p5r_openwork_pocket_watch.js';
import * as _p45Mod16 from './p5r_pestward_incense_casket.js';
import * as _p45Mod17 from './p5r_purifying_crystal_pitcher.js';
import * as _p45Mod18 from './p5r_quill_crystal_inkstand.js';
import * as _p45Mod19 from './p5r_sealing_wax_stamp_kit.js';
import * as _p45Mod20 from './p5r_stained_glaze_goblet.js';
import * as _p45Mod21 from './p5r_vein_prospector_hammer.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c8_art_ancient_coin_collector_tray: Object.freeze({ mod: _p45Mod0, vs: 0.005, span: Object.freeze([94, 34, 78]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2175, y: 0.0, z: -0.175 }), max: Object.freeze({ x: 0.2175, y: 0.125, z: 0.175 }) }) }),
  c8_art_astral_brass_compass: Object.freeze({ mod: _p45Mod1, vs: 0.008333, span: Object.freeze([48, 48, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1458, y: 0.0, z: -0.2 }), max: Object.freeze({ x: 0.1458, y: 0.35, z: 0.2 }) }) }),
  c8_art_aurora_mending_elixir: Object.freeze({ mod: _p45Mod2, vs: 0.007812, span: Object.freeze([48, 64, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1758, y: 0.0, z: -0.1367 }), max: Object.freeze({ x: 0.1758, y: 0.4766, z: 0.1367 }) }) }),
  c8_art_brass_chime_music_box: Object.freeze({ mod: _p45Mod3, vs: 0.007812, span: Object.freeze([66, 48, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2109, y: 0.0, z: -0.1523 }), max: Object.freeze({ x: 0.2109, y: 0.3516, z: 0.1523 }) }) }),
  c8_art_carved_wood_vanity_box: Object.freeze({ mod: _p45Mod4, vs: 0.005, span: Object.freeze([86, 82, 76]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1775, y: 0.0, z: -0.1425 }), max: Object.freeze({ x: 0.1775, y: 0.37, z: 0.1425 }) }) }),
  c8_art_celadon_twin_lug_vase: Object.freeze({ mod: _p45Mod5, vs: 0.01, span: Object.freeze([38, 58, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.145, y: 0.0, z: -0.145 }), max: Object.freeze({ x: 0.145, y: 0.56, z: 0.145 }) }) }),
  c8_art_clarity_mana_draught: Object.freeze({ mod: _p45Mod6, vs: 0.007812, span: Object.freeze([44, 68, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1133, y: 0.0, z: -0.1289 }), max: Object.freeze({ x: 0.1133, y: 0.5156, z: 0.1289 }) }) }),
  c8_art_enchanted_storm_lantern: Object.freeze({ mod: _p45Mod7, vs: 0.007812, span: Object.freeze([40, 62, 40]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1211, y: 0.0, z: -0.1211 }), max: Object.freeze({ x: 0.1211, y: 0.4609, z: 0.1211 }) }) }),
  c8_art_filigree_enamel_platter: Object.freeze({ mod: _p45Mod8, vs: 0.005, span: Object.freeze([92, 92, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2025, y: 0.0, z: -0.12 }), max: Object.freeze({ x: 0.2025, y: 0.435, z: 0.12 }) }) }),
  c8_art_firefly_wicker_lantern: Object.freeze({ mod: _p45Mod9, vs: 0.01, span: Object.freeze([36, 58, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.155, y: 0.0, z: -0.155 }), max: Object.freeze({ x: 0.155, y: 0.57, z: 0.155 }) }) }),
  c8_art_frostward_warming_cordial: Object.freeze({ mod: _p45Mod10, vs: 0.007812, span: Object.freeze([56, 58, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1797, y: 0.0, z: -0.0898 }), max: Object.freeze({ x: 0.1797, y: 0.4375, z: 0.0898 }) }) }),
  c8_art_insect_amber_display_case: Object.freeze({ mod: _p45Mod11, vs: 0.007812, span: Object.freeze([56, 46, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1836, y: 0.0, z: -0.1523 }), max: Object.freeze({ x: 0.1836, y: 0.3281, z: 0.1523 }) }) }),
  c8_art_muttonfat_porcelain_pot: Object.freeze({ mod: _p45Mod12, vs: 0.005, span: Object.freeze([96, 96, 64]), bounds: Object.freeze({ min: Object.freeze({ x: -0.205, y: 0.0, z: -0.1175 }), max: Object.freeze({ x: 0.205, y: 0.45, z: 0.1175 }) }) }),
  c8_art_nautical_brass_sextant: Object.freeze({ mod: _p45Mod13, vs: 0.008333, span: Object.freeze([56, 54, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1833, y: 0.0, z: -0.075 }), max: Object.freeze({ x: 0.1833, y: 0.4167, z: 0.075 }) }) }),
  c8_art_nightvision_cateye_tonic: Object.freeze({ mod: _p45Mod14, vs: 0.007812, span: Object.freeze([50, 60, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1445, y: 0.0, z: -0.0742 }), max: Object.freeze({ x: 0.1445, y: 0.4531, z: 0.0742 }) }) }),
  c8_art_openwork_pocket_watch: Object.freeze({ mod: _p45Mod15, vs: 0.007812, span: Object.freeze([62, 54, 44]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1602, y: 0.0, z: -0.0977 }), max: Object.freeze({ x: 0.1602, y: 0.3906, z: 0.0977 }) }) }),
  c8_art_pestward_incense_casket: Object.freeze({ mod: _p45Mod16, vs: 0.005, span: Object.freeze([86, 64, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1725, y: 0.0, z: -0.1125 }), max: Object.freeze({ x: 0.1725, y: 0.29, z: 0.1125 }) }) }),
  c8_art_purifying_crystal_pitcher: Object.freeze({ mod: _p45Mod17, vs: 0.01, span: Object.freeze([32, 54, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.125, y: 0.0, z: -0.215 }), max: Object.freeze({ x: 0.125, y: 0.54, z: 0.215 }) }) }),
  c8_art_quill_crystal_inkstand: Object.freeze({ mod: _p45Mod18, vs: 0.007812, span: Object.freeze([64, 58, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.207, y: 0.0, z: -0.1172 }), max: Object.freeze({ x: 0.207, y: 0.4297, z: 0.1172 }) }) }),
  c8_art_sealing_wax_stamp_kit: Object.freeze({ mod: _p45Mod19, vs: 0.007812, span: Object.freeze([64, 40, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2148, y: 0.0, z: -0.1445 }), max: Object.freeze({ x: 0.2148, y: 0.2813, z: 0.1445 }) }) }),
  c8_art_stained_glaze_goblet: Object.freeze({ mod: _p45Mod20, vs: 0.005, span: Object.freeze([54, 76, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1025, y: 0.0, z: -0.1025 }), max: Object.freeze({ x: 0.1025, y: 0.365, z: 0.1025 }) }) }),
  c8_art_vein_prospector_hammer: Object.freeze({ mod: _p45Mod21, vs: 0.005, span: Object.freeze([92, 44, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.195, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.195, y: 0.14, z: 0.1075 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
