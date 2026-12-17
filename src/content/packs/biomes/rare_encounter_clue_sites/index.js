/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/index.js
 * Wave 8 Round C9 Subagent 4 Asset Pack: `pack_c9_rare_encounter_clue_sites`
 *
 * Exports 36 diegetic, immediately eye-catching wilderness rare-encounter clue sites
 * across 6 anomaly themes (`domain: 'biomes'`, ID prefix `c9_clu_`), upgraded 36/36
 * to V3 Mastercraft via Part 1 + Part 2.
 *
 * Strictly enforces:
 * - 4-level relative imports to PolymorphicBaseClasses.js and validators.js only.
 * - Top-level `i18nKey` & `i18nLoreKey` (`pack.c9.biomes.<id>.name` / `.lore`).
 * - Complete `discoveryMeta` on all 36 entries passing `validateAssetDiscoveryMeta`
 *   with 0 forbidden core-adjudicated fields (`provenanceEligible: false`,
 *   `blueprintEligible: false`, `companionEligible: false`).
 * - 2 to 3 concrete `interactionSockets` per clue site.
 * - Single-draw-call greedy micro-voxel sculptures (`distinctColors >= 12`,
 *   `bounds.min.y === 0`, 6-BFS `0` floating voxels, `usesSmoothPrimitives: false`).
 */

import {
  BiomeAndLandformBase,
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { C9_CLUE_CATALOG_SPECS } from './clueCatalogSpecs.js';
import { CLUE_RECIPE_MAP } from './clueSculptRecipes.js';
import {
  CLUE_PALETTE,
  CLUE_PROP_VOXEL_M,
  CLUE_SHARED_MATERIAL_KEYS,
  CLUE_WONDER_VOXEL_M,
  buildClueVisualHandle,
  sampleClueElevationDelta,
  stampClueSiteOntoPainter,
} from './clueVoxelMesher.js';
import { upgradeCluePart1Entry } from './mastercraftPart1.js';
import { upgradeCluePart2Entry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p2Mod0 from './cul_p2_triple_locked_iron_chest.js';
import * as _p3Mod0 from './p3a_red_cord_sealed_well.js';
import * as _p3Mod1 from './p3a_submerged_bronze_sluice.js';
import * as _p3Mod2 from './p3a_warm_unattended_hearth.js';

export const C9_CLUE_POLITY_IDS = Object.freeze([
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

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function round2(n) {
  return Math.round(n * 100) / 100;
}

function makeSocketTransform(socketId, x, y, z) {
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round2(x), y: round2(y), z: round2(z) }),
    rotation: IDENTITY_QUAT,
    scale: UNIT_SCALE,
    inheritScale: false,
  });
}

function buildClueInteractionSockets(spec, bounds) {
  const halfX = Math.max(0.5, bounds.max.x);
  const halfZ = Math.max(0.5, bounds.max.z);
  return Object.freeze(
    spec.socketActions.map((act) => {
      const dirX = Number(act.dx) || 0;
      const dirZ = Number(act.dz) || 1;
      const contactX = dirX * halfX * 0.85;
      const contactZ = dirZ * halfZ * 0.85;
      const approachX = dirX * (halfX + 0.6);
      const approachZ = dirZ * (halfZ + 0.6);
      const exitX = dirX * (halfX + 0.85);
      const exitZ = dirZ * (halfZ + 0.85);

      return Object.freeze({
        id: `${spec.id}_sock_${act.suffix}`,
        entityId: spec.id,
        floorId: 0,
        actionId: act.actionId,
        labelZh: act.labelZh,
        approachLocal: makeSocketTransform(`${act.suffix}_approach`, approachX, 0, approachZ),
        contactLocal: makeSocketTransform(`${act.suffix}_contact`, contactX, 0, contactZ),
        exitLocal: makeSocketTransform(`${act.suffix}_exit`, exitX, 0, exitZ),
        actorAnchor: 'feet',
        approachRadius: 1.4,
        facingTolerance: 0.75,
        alignDuration: 0.25,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      });
    })
  );
}

function buildClueColliders(spec, bounds) {
  const plinthTop = round2(Math.max(0.24, bounds.max.y * 0.22));
  return Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_plinth`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'clue_plinth',
      bounds: Object.freeze({
        min: Object.freeze({
          x: round2(bounds.min.x * 0.9),
          y: 0,
          z: round2(bounds.min.z * 0.9),
        }),
        max: Object.freeze({
          x: round2(bounds.max.x * 0.9),
          y: plinthTop,
          z: round2(bounds.max.z * 0.9),
        }),
      }),
    }),
    Object.freeze({
      id: `${spec.id}_col_core`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'clue_core',
      bounds: Object.freeze({
        min: Object.freeze({
          x: round2(bounds.min.x * 0.62),
          y: plinthTop,
          z: round2(bounds.min.z * 0.62),
        }),
        max: Object.freeze({
          x: round2(bounds.max.x * 0.62),
          y: round2(bounds.max.y * 0.92),
          z: round2(bounds.max.z * 0.62),
        }),
      }),
    }),
  ]);
}

function makeIconRecipe(entityId, isWonder) {
  return Object.freeze({
    recipeId: `icon_${entityId}`,
    assetId: entityId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${entityId}`,
    azimuthDeg: isWonder ? 38 : 35,
    elevationDeg: isWonder ? 28 : 32,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: CLUE_SHARED_MATERIAL_KEYS,
    secondaryMaterialIds: CLUE_SHARED_MATERIAL_KEYS,
    fixedMaterialIds: CLUE_SHARED_MATERIAL_KEYS,
  });
}

function createClueSiteEntry(spec, idx) {
  const recipeFn = CLUE_RECIPE_MAP[spec.id];
  if (typeof recipeFn !== 'function') {
    throw new Error(`[pack_c9_rare_encounter_clue_sites] Missing sculpt recipe for "${spec.id}"`);
  }

  const isWonder = spec.category === 'biome_wonder';
  const voxelSizeMeters = isWonder ? CLUE_WONDER_VOXEL_M : CLUE_PROP_VOXEL_M;
  const catBudget = ASSET_BUDGETS[spec.category];

  const i18nKey = `pack.c9.biomes.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.biomes.${spec.id}.lore`;

  const bounds = Object.freeze({
    min: Object.freeze({
      x: spec.bounds.min.x,
      y: 0,
      z: spec.bounds.min.z,
    }),
    max: Object.freeze({
      x: spec.bounds.max.x,
      y: spec.bounds.max.y,
      z: spec.bounds.max.z,
    }),
  });

  const discoveryMeta = Object.freeze({
    schemaVersion: 1,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    familyId: spec.familyId,
    variantId: spec.id,
    appearanceSignature: spec.appearanceSignature,
    biomeTags: Object.freeze([...spec.biomeTags]),
    climateTags: Object.freeze([...spec.climateTags]),
    cultureTags: Object.freeze([...spec.cultureTags]),
    sourceEventTags: Object.freeze([...spec.sourceEventTags]),
    interactionPurpose: spec.interactionPurpose,
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });

  const interactionSockets = buildClueInteractionSockets(spec, bounds);
  const colliders = buildClueColliders(spec, bounds);
  const iconRecipe = makeIconRecipe(spec.id, isWonder);

  const budget = Object.freeze({
    category: spec.category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: catBudget.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: catBudget.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: catBudget.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys: CLUE_SHARED_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: 'biomes',
    baseClass: spec.baseClass,
    tags: Object.freeze([...spec.tags]),
    discoveryMeta,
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
    createInstance() {
      let instance;
      if (spec.baseClass === 'BiomeAndLandformBase') {
        const seedBias = (idx + 1) * 0.37;
        instance = new BiomeAndLandformBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: iconRecipe.recipeId,
          biomeKey: spec.id,
          topTurfPalette: [CLUE_PALETTE.turfDeep, CLUE_PALETTE.turfMid, CLUE_PALETTE.mossBright],
          subSoilPalette: [CLUE_PALETTE.soilDark, CLUE_PALETTE.mudRut],
          cliffStrataPalette: [
            CLUE_PALETTE.basaltDark,
            CLUE_PALETTE.slateGrey,
            CLUE_PALETTE.graniteMid,
          ],
          sampleElevationFn: (wx, wz) => sampleClueElevationDelta(wx, wz, seedBias),
          stampWonderFn: (painter, wx, wy, wz, variantSeed) =>
            stampClueSiteOntoPainter(recipeFn, painter, wx, wy, wz, variantSeed),
        });
      } else {
        instance = new IsekaiRelicAndGuildArtifactBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          tags: [...spec.tags],
          icon: iconRecipe.recipeId,
          artifactCategory: 'unidentified_relic',
          requiredGuildPlateRank: spec.rarityTier >= 4 ? 'C' : 'D',
          appraisalDifficultyDc: 10 + spec.rarityTier * 2,
          requiresTrueSightEye: false,
          unidentifiedMask: {
            maskedNameZh: spec.maskedNameZh || spec.name,
            maskedLoreZh: '远远便能望见反常痕迹的荒野现场，走近细查可拼出完整来龙去脉。',
            apparentRarity: 'uncommon',
            disguisedStats: { clueTier: spec.rarityTier },
            suspiciousAuraHintZh: '现场留有清晰可辨的反常物证与近期活动痕迹',
          },
          revealedTrueState: {
            trueNameZh: spec.name,
            trueLoreZh: spec.lore,
            alignmentAspect: 'ancient_golden_kingdom',
            trueRarity: spec.rarityTier >= 4 ? 'epic' : 'rare',
            trueStats: { clueTier: spec.rarityTier, socketCount: interactionSockets.length },
            passivePowers: spec.socketActions.map((s) => s.actionId),
            otherworldInscriptionZh: '细察物证，自见端倪',
          },
        });
      }
      instance.discoveryMeta = discoveryMeta;
      instance.interactionSockets = interactionSockets;
      return instance;
    },
    buildVisual(ctx = {}) {
      return buildClueVisualHandle(spec.id, recipeFn, ctx);
    },
  });
}

export const C9_RARE_CLUE_ENTRIES = Object.freeze(
  C9_CLUE_CATALOG_SPECS.map((spec, idx) =>
    upgradeCluePart2Entry(
      upgradeCluePart1Entry(createClueSiteEntry(spec, idx), spec, buildClueInteractionSockets),
      spec,
      buildClueInteractionSockets
    )
  )
);

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: 'pack_c9_rare_encounter_clue_sites',
  packVersion: '1.0.0',
  domain: 'biomes',
  polityIds: C9_CLUE_POLITY_IDS,
  baseClassesUsed: Object.freeze([
    'BiomeAndLandformBase',
    'IsekaiRelicAndGuildArtifactBase',
  ]),
  lazyLoadable: true,
  entries: C9_RARE_CLUE_ENTRIES,

  async load(scope = null) {
    const instances = C9_RARE_CLUE_ENTRIES.map((entry) => entry.createInstance());
    let disposed = false;

    const handle = {
      packId: 'pack_c9_rare_encounter_clue_sites',
      domain: 'biomes',
      entries: C9_RARE_CLUE_ENTRIES,
      instances: Object.freeze(instances),
      get disposed() {
        return disposed;
      },
      dispose() {
        disposed = true;
      },
    };

    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      scope.onDispose(() => {
        disposed = true;
      });
    }

    return handle;
  },

  dispose() {},
});

const _PHASE2_OVERRIDES = Object.freeze({
  c9_clu_triple_locked_iron_chest: Object.freeze({ mod: _p2Mod0, vs: 0.012, span: Object.freeze([72, 48, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.378, y: 0.0, z: -0.24 }), max: Object.freeze({ x: 0.378, y: 0.528, z: 0.24 }) }) }),
  c9_clu_red_cord_sealed_well: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([112, 120, 112]), bounds: Object.freeze({ min: Object.freeze({ x: -0.432, y: 0.0, z: -0.432 }), max: Object.freeze({ x: 0.432, y: 0.912, z: 0.432 }) }) }),
  c9_clu_submerged_bronze_sluice: Object.freeze({ mod: _p3Mod1, vs: 0.035, span: Object.freeze([132, 82, 116]), bounds: Object.freeze({ min: Object.freeze({ x: -2.24, y: 0.0, z: -1.96 }), max: Object.freeze({ x: 2.24, y: 2.73, z: 1.96 }) }) }),
  c9_clu_warm_unattended_hearth: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([120, 80, 106]), bounds: Object.freeze({ min: Object.freeze({ x: -0.444, y: 0.0, z: -0.388 }), max: Object.freeze({ x: 0.444, y: 0.6, z: 0.388 }) }), kineticParts: [] }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
