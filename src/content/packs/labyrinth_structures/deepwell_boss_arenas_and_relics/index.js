/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/index.js
 * Wave 8 Round C8 Agent 9 Isolated Polymorphic Asset Pack:
 * pack_c8_deepwell_boss_arenas_and_relics (20 Deepwell Floors 20-100 Boss Arena
 * interactive terrain mechanisms + 20 multi-solution high-tier guild commissions = 40 entries).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  InterconnectedSagaThreadNodeBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  QuestChainGraphBase,
  SubterraneanStratumBiomeBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { DEEPWELL_ARENA_MECHANISM_SPECS } from './arenaMechanismSpecs.js';
import {
  SHARED_DEEPWELL_ARENA_MATERIAL_KEYS,
  buildDeepwellArenaMechanismVisual,
  buildNarrativeCommissionVisualHandle,
} from './arenaVoxelBuilder.js';
import {
  DEEPWELL_COMMISSION_NARRATIVE_SPECS,
  FIVE_COMMISSION_THEMES,
} from './commissionNarrativeSpecs.js';
import { upgradeDeepwellPart1Entry } from './mastercraftPart1.js';
import { upgradeDeepwellPart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p3Mod0 from './p3a_mech_magma_spillway_trough.js';
import * as _p3Mod1 from './p3a_mech_miasma_exhaust_sluice.js';
import * as _p45Mod0 from './p5p_arc_conductor_pylon.js';
import * as _p45Mod1 from './p4s2_mech_cable_drawbridge_pier.js';
import * as _p45Mod2 from './p4s2_mech_centennial_throne_dais.js';
import * as _p45Mod3 from './p5p_echo_shock_belfry.js';
import * as _p45Mod4 from './p5p_gravity_anchor_halo.js';
import * as _p45Mod5 from './p4s2_mech_hydro_floodgate_arch.js';
import * as _p45Mod6 from './p5p_polarity_flip_stele.js';
import * as _p45Mod7 from './p5p_refraction_prism_pylon.js';
import * as _p6bMod0 from './p6b_c8_dwb_mech_bonespike_corral_palisade.js';
import * as _p6bMod1 from './p6b_c8_dwb_mech_cog_lift_platform.js';
import * as _p6bMod2 from './p6b_c8_dwb_mech_frost_jet_valve.js';
import * as _p6bMod3 from './p6b_c8_dwb_mech_pendulum_battering_ram.js';
import * as _p6bMod4 from './p6b_c8_dwb_mech_umbral_shutter_screen.js';

import * as _w7bS2Mod0 from './standalone/w7_wonder_c8_dwb_mech_quake_rockfall_pillar.js';
import * as _w7bS2Mod1 from './standalone/w7_wonder_c8_dwb_mech_resonance_amp_cluster.js';
import * as _w7bS2Mod2 from './standalone/w7_wonder_c8_dwb_mech_star_ward_plinth.js';
import * as _w7bS2Mod3 from './standalone/w7_wonder_c8_dwb_mech_tethered_step_slabs.js';
import * as _w7bS2Mod4 from './standalone/w7_wonder_c8_dwb_mech_updraft_wind_shaft.js';
export const PACK_ID = 'pack_c8_deepwell_boss_arenas_and_relics';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'labyrinth_structures';

export const PACK_POLITY_IDS = Object.freeze([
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

export const PACK_BASE_CLASSES_USED = Object.freeze([
  'LabyrinthInhabitedStructureBase',
  'SubterraneanStratumBiomeBase',
  'IsekaiRelicAndGuildArtifactBase',
  'QuestChainGraphBase',
  'InterconnectedSagaThreadNodeBase',
]);

export { FIVE_COMMISSION_THEMES };

function buildBuildingMetaForArenaArch(spec, bounds, colliders) {
  const doorClearWidthM = spec.doorClearWidthM ?? 2.0;
  const doorClearHeightM = spec.doorClearHeightM ?? 2.5;
  const floorSpan = Object.freeze({
    id: `${spec.id}_floor_0`,
    kind: 'floor',
    floorId: 0,
    minX: bounds.min.x,
    maxX: bounds.max.x,
    minZ: bounds.min.z,
    maxZ: bounds.max.z,
    y: 0,
    walkable: true,
    materialTag: 'deepwell_masonry',
  });
  const portal = Object.freeze({
    id: `${spec.id}_portal_main`,
    kind: 'doorway',
    fromFloorId: 0,
    toFloorId: 0,
    position: Object.freeze({ x: 0, y: 0, z: bounds.max.z }),
    clearWidthM: doorClearWidthM,
    clearHeightM: doorClearHeightM,
    bidirectional: true,
  });

  return Object.freeze({
    buildingRole: 'deepwell_boss_arena_structure',
    polityId: spec.polityId,
    stories: 1,
    prosperityStatesSupported: Object.freeze([
      'ruined',
      'weathered',
      'flourishing',
      'prosperous',
    ]),
    doorClearWidthM,
    doorClearHeightM,
    floors: Object.freeze([floorSpan]),
    colliders,
    portals: Object.freeze([portal]),
    zeroFloatingVoxelsVerified: true,
  });
}

function createArenaMechanismInstance(spec, iconRecipeId, bounds) {
  const widthM = Math.max(4.4, bounds.max.x - bounds.min.x);
  const depthM = Math.max(4.4, bounds.max.z - bounds.min.z);
  const heightM = Math.max(2.8, bounds.max.y - bounds.min.y);

  if (spec.baseClass === 'LabyrinthInhabitedStructureBase') {
    const inst = new LabyrinthInhabitedStructureBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      tags: [...spec.tags],
      icon: iconRecipeId,
      voxelSize: spec.voxelSizeMeters,
      stories: 1,
      footprintWidthM: widthM,
      footprintDepthM: depthM,
      wallHeightM: heightM,
      compatibleStrata: [4, 5, 6],
    });
    inst.bossArenaMechanismMeta = spec.bossArenaMechanismMeta;
    return inst;
  }

  if (spec.baseClass === 'SubterraneanStratumBiomeBase') {
    const inst = new SubterraneanStratumBiomeBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      tags: [...spec.tags],
      icon: iconRecipeId,
      stratumIndex: Math.min(6, Math.max(1, Math.round(spec.bossArenaMechanismMeta.deepwellFloor / 16))),
    });
    inst.bossArenaMechanismMeta = spec.bossArenaMechanismMeta;
    return inst;
  }

  const inst = new IsekaiRelicAndGuildArtifactBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    icon: iconRecipeId,
    artifactCategory: 'ancient_clockwork_device',
    requiredGuildPlateRank: 'C',
    appraisalDifficultyDc: 14,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: spec.name,
      maskedLoreZh: spec.lore,
      apparentRarity: 'rare',
    },
    revealedTrueState: {
      trueNameZh: spec.name,
      trueLoreZh: spec.lore,
      alignmentAspect: 'neutral',
      trueRarity: 'very_rare',
      passivePowers: [spec.bossArenaMechanismMeta.tacticalEffectTag],
    },
  });
  inst.bossArenaMechanismMeta = spec.bossArenaMechanismMeta;
  return inst;
}

function materializeArenaMechanismEntry(spec) {
  const i18nKey = `pack.c8.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c8.labyrinth_structures.${spec.id}.lore`;
  const cap = ASSET_BUDGETS[spec.category];

  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_arena_mechanism',
      bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_DEEPWELL_ARENA_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${spec.id}`,
    azimuthDeg: 36,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_DEEPWELL_ARENA_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_DEEPWELL_ARENA_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_DEEPWELL_ARENA_MATERIAL_KEYS[1]]),
  });

  const descriptor = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: spec.baseClass,
    polityId: spec.polityId,
    tags: Object.freeze([...spec.tags]),
    bossArenaMechanismMeta: spec.bossArenaMechanismMeta,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance() {
      const inst = createArenaMechanismInstance(spec, iconRecipe.recipeId, bounds);
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildDeepwellArenaMechanismVisual(spec, ctx);
    },
  };

  if (spec.category === 'building') {
    descriptor.buildingMeta = buildBuildingMetaForArenaArch(spec, bounds, colliders);
  }

  return Object.freeze(descriptor);
}

const ZERO_BOUNDS = Object.freeze({
  min: Object.freeze({ x: 0, y: 0, z: 0 }),
  max: Object.freeze({ x: 0, y: 0, z: 0 }),
});

const NARRATIVE_BUDGET = Object.freeze({
  category: 'narrative',
  geometryMode: 'procedural_data_only',
  maxPrimitives: 0,
  declaredPrimitives: 0,
  maxVertices: 0,
  declaredVertices: 0,
  maxDrawCalls: 0,
  declaredDrawCalls: 0,
  sharedMaterialKeys: Object.freeze([]),
  instanced: false,
  voxelSizeMeters: 0,
  usesSmoothPrimitives: false,
});

function materializeCommissionNarrativeEntry(spec) {
  const i18nKey = `pack.c8.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c8.labyrinth_structures.${spec.id}.lore`;

  const frozenBranches = Object.freeze(
    spec.branches.map((br) =>
      Object.freeze({
        branchId: br.branchId,
        approachType: br.approachType,
        labelZh: br.labelZh,
        checkAbility: br.checkAbility,
        dc: br.dc,
        outcomeSummaryZh: br.outcomeSummaryZh,
        rewardTags: Object.freeze([...br.rewardTags]),
        exposesRawAffinityNumber: false,
      })
    )
  );

  const commissionTemplate = Object.freeze({
    commissionTheme: spec.commissionTheme,
    recommendedLevel: spec.recommendedLevel,
    repeatable: true,
    exposesRawAffinityNumber: false,
    branches: frozenBranches,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${spec.id}`,
    azimuthDeg: 35,
    elevationDeg: 25,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const entry = Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'narrative',
    domain: PACK_DOMAIN,
    baseClass: spec.baseClass,
    polityId: spec.polityId,
    commissionTheme: spec.commissionTheme,
    branches: frozenBranches,
    commissionTemplate,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: ZERO_BOUNDS,
    colliders: Object.freeze([]),
    budget: NARRATIVE_BUDGET,
    iconRecipe,
    createInstance() {
      if (spec.baseClass === 'InterconnectedSagaThreadNodeBase') {
        const inst = new InterconnectedSagaThreadNodeBase({
          id: spec.id,
          name: spec.name,
          lore: spec.lore,
          tags: [...spec.tags],
          sagaArcId: 'saga_deepwell_guild_commissions',
          chapterOrder: spec.chapterOrder ?? 4,
          anchorMedium: 'guild_commission_board',
          regionOrStratumId: spec.polityId,
          actorOrObjectId: spec.id,
          worldEchoMutations: {
            setFlags: { [`${spec.id}_resolved`]: true },
            yieldsExhibitId: `exhibit_${spec.id}`,
            rumorBroadcastZh: spec.lore,
            echoResonanceGain: 1,
          },
        });
        inst.i18nKey = i18nKey;
        inst.i18nLoreKey = i18nLoreKey;
        inst.branches = frozenBranches;
        inst.commissionTemplate = commissionTemplate;
        return inst;
      }

      const stage1 = `${spec.id}_s1`;
      const stage2 = `${spec.id}_s2`;
      const inst = new QuestChainGraphBase({
        id: spec.id,
        name: spec.name,
        lore: spec.lore,
        tags: [...spec.tags],
        regionId: spec.polityId,
        recommendedLevel: spec.recommendedLevel,
        yieldsExhibitIds: [`exhibit_${spec.id}`],
        startStageId: stage1,
        stages: [
          {
            id: stage1,
            title: spec.name,
            settlementId: spec.polityId,
            worldPos: { x: 0, z: 0 },
            npcSpeaker: spec.npcSpeaker,
            propKind: 'guild_commission',
            sceneText: spec.lore,
            choices: frozenBranches.map((br) => ({
              id: br.branchId,
              label: br.labelZh,
              skill: br.checkAbility,
              dc: br.dc,
              nextStageId: stage2,
              setWorldFlags: [`${spec.id}_${br.branchId}`],
              factionDeltas: {},
              xpReward: 120 + spec.recommendedLevel * 25,
              goldReward: 40 + spec.recommendedLevel * 12,
              outcomeText: br.outcomeSummaryZh,
            })),
          },
          {
            id: stage2,
            title: `${spec.name}结案`,
            settlementId: spec.polityId,
            worldPos: { x: 2, z: 2 },
            npcSpeaker: spec.npcSpeaker,
            propKind: 'guild_commission',
            sceneText: '委托圆满办妥，行会录事核验印信后当场结清赏金。',
            choices: [
              {
                id: `${spec.id}_archive`,
                label: '归档卷宗领取赏金',
                skill: 'WIS',
                dc: 10,
                nextStageId: null,
                setWorldFlags: [`${spec.id}_archived`],
                factionDeltas: {},
                xpReward: 60,
                goldReward: 20,
                outcomeText: '卷宗加盖完结火漆印，队伍声望稳步积累。',
              },
            ],
          },
        ],
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.branches = frozenBranches;
      inst.commissionTemplate = commissionTemplate;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildNarrativeCommissionVisualHandle(entry, ctx);
    },
  });

  return entry;
}

export const DEEPWELL_BOSS_ARENA_ENTRIES = Object.freeze(
  DEEPWELL_ARENA_MECHANISM_SPECS.map((spec) =>
    upgradeDeepwellPart2Entry(upgradeDeepwellPart1Entry(materializeArenaMechanismEntry(spec)))
  )
);

export const HIGH_TIER_COMMISSION_ENTRIES = Object.freeze(
  DEEPWELL_COMMISSION_NARRATIVE_SPECS.map((spec) =>
    upgradeDeepwellPart2Entry(upgradeDeepwellPart1Entry(materializeCommissionNarrativeEntry(spec)))
  )
);

export const entries = Object.freeze([
  ...DEEPWELL_BOSS_ARENA_ENTRIES,
  ...HIGH_TIER_COMMISSION_ENTRIES,
]);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope = null) {
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },
  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c8_dwb_mech_magma_spillway_trough: Object.freeze({ mod: _p3Mod0, vs: 0.04, span: Object.freeze([144, 76, 96]), bounds: Object.freeze({ min: Object.freeze({ x: -2.72, y: 0.0, z: -1.76 }), max: Object.freeze({ x: 2.72, y: 2.88, z: 1.76 }) }), kineticParts: [] }),
  c8_dwb_mech_miasma_exhaust_sluice: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([114, 98, 88]), bounds: Object.freeze({ min: Object.freeze({ x: -0.408, y: 0.0, z: -0.272 }), max: Object.freeze({ x: 0.408, y: 0.768, z: 0.272 }) }), kineticParts: [] }),
  c8_dwb_mech_arc_conductor_pylon: Object.freeze({ mod: _p45Mod0, vs: 0.03125, span: Object.freeze([38, 76, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5313, y: 0.0, z: -0.5313 }), max: Object.freeze({ x: 0.5313, y: 2.2813, z: 0.5313 }) }) }),
  c8_dwb_mech_cable_drawbridge_pier: Object.freeze({ mod: _p45Mod1, vs: 0.1, span: Object.freeze([124, 98, 108]), bounds: Object.freeze({ min: Object.freeze({ x: -5.8, y: 0.0, z: -5.0 }), max: Object.freeze({ x: 5.8, y: 9.4, z: 5.0 }) }) }),
  c8_dwb_mech_centennial_throne_dais: Object.freeze({ mod: _p45Mod2, vs: 0.08, span: Object.freeze([144, 116, 148]), bounds: Object.freeze({ min: Object.freeze({ x: -5.16, y: 0.0, z: -5.32 }), max: Object.freeze({ x: 5.16, y: 9.12, z: 5.32 }) }) }),
  c8_dwb_mech_echo_shock_belfry: Object.freeze({ mod: _p45Mod3, vs: 0.02, span: Object.freeze([76, 104, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.69, y: 0.0, z: -0.39 }), max: Object.freeze({ x: 0.69, y: 2.02, z: 0.39 }) }) }),
  c8_dwb_mech_gravity_anchor_halo: Object.freeze({ mod: _p45Mod4, vs: 0.025, span: Object.freeze([76, 96, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.95, y: 0.0, z: -0.6875 }), max: Object.freeze({ x: 0.95, y: 2.375, z: 0.6875 }) }) }),
  c8_dwb_mech_hydro_floodgate_arch: Object.freeze({ mod: _p45Mod5, vs: 0.08, span: Object.freeze([160, 136, 140]), bounds: Object.freeze({ min: Object.freeze({ x: -5.96, y: 0.0, z: -4.84 }), max: Object.freeze({ x: 5.96, y: 10.4, z: 4.84 }) }) }),
  c8_dwb_mech_polarity_flip_stele: Object.freeze({ mod: _p45Mod6, vs: 0.025, span: Object.freeze([60, 96, 60]), bounds: Object.freeze({ min: Object.freeze({ x: -0.6875, y: 0.0, z: -0.6875 }), max: Object.freeze({ x: 0.6875, y: 2.325, z: 0.6875 }) }) }),
  c8_dwb_mech_refraction_prism_pylon: Object.freeze({ mod: _p45Mod7, vs: 0.03125, span: Object.freeze([38, 76, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.5469, y: 0.0, z: -0.5156 }), max: Object.freeze({ x: 0.5469, y: 2.25, z: 0.5156 }) }) }),
  c8_dwb_mech_bonespike_corral_palisade: Object.freeze({ mod: _p6bMod0, vs: 0.02, span: Object.freeze([78, 72, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -0.68, y: 0, z: -0.51 }), max: Object.freeze({ x: 0.68, y: 1.38, z: 0.51 }) }) }),
  c8_dwb_mech_cog_lift_platform: Object.freeze({ mod: _p6bMod1, vs: 0.032, span: Object.freeze([88, 98, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -1.376, y: 0, z: -1.28 }), max: Object.freeze({ x: 1.376, y: 3.136, z: 1.28 }) }) }),
  c8_dwb_mech_frost_jet_valve: Object.freeze({ mod: _p6bMod2, vs: 0.014, span: Object.freeze([84, 108, 84]), bounds: Object.freeze({ min: Object.freeze({ x: -0.427, y: 0, z: -0.427 }), max: Object.freeze({ x: 0.427, y: 1.498, z: 0.427 }) }) }),
  c8_dwb_mech_pendulum_battering_ram: Object.freeze({ mod: _p6bMod3, vs: 0.02, span: Object.freeze([86, 96, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.78, y: 0, z: -0.52 }), max: Object.freeze({ x: 0.78, y: 1.9, z: 0.52 }) }) }),
  c8_dwb_mech_umbral_shutter_screen: Object.freeze({ mod: _p6bMod4, vs: 0.015, span: Object.freeze([104, 108, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.75, y: 0, z: -0.3525 }), max: Object.freeze({ x: 0.75, y: 1.605, z: 0.3525 }) }) }),
  c8_dwb_mech_quake_rockfall_pillar: Object.freeze({ mod: _w7bS2Mod0, vs: 0.05, span: Object.freeze([63, 83, 62]), bounds: Object.freeze({ min: Object.freeze({ x: -1.575, y: 0, z: -1.55 }), max: Object.freeze({ x: 1.575, y: 4.15, z: 1.55 }) }) }),
  c8_dwb_mech_resonance_amp_cluster: Object.freeze({ mod: _w7bS2Mod1, vs: 0.05, span: Object.freeze([51, 69, 51]), bounds: Object.freeze({ min: Object.freeze({ x: -1.275, y: 0, z: -1.275 }), max: Object.freeze({ x: 1.275, y: 3.45, z: 1.275 }) }) }),
  c8_dwb_mech_star_ward_plinth: Object.freeze({ mod: _w7bS2Mod2, vs: 0.05, span: Object.freeze([89, 96, 89]), bounds: Object.freeze({ min: Object.freeze({ x: -2.225, y: 0, z: -2.225 }), max: Object.freeze({ x: 2.225, y: 4.8, z: 2.225 }) }) }),
  c8_dwb_mech_tethered_step_slabs: Object.freeze({ mod: _w7bS2Mod3, vs: 0.05, span: Object.freeze([97, 99, 97]), bounds: Object.freeze({ min: Object.freeze({ x: -2.425, y: 0, z: -2.425 }), max: Object.freeze({ x: 2.425, y: 4.95, z: 2.425 }) }) }),
  c8_dwb_mech_updraft_wind_shaft: Object.freeze({ mod: _w7bS2Mod4, vs: 0.05, span: Object.freeze([85, 107, 85]), bounds: Object.freeze({ min: Object.freeze({ x: -2.125, y: 0, z: -2.125 }), max: Object.freeze({ x: 2.125, y: 5.35, z: 2.125 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
