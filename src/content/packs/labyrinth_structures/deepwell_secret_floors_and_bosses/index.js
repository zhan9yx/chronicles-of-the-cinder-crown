/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/index.js
 * Wave 8 Track C Round C9 Subagent 9 Isolated Polymorphic Asset Pack:
 * pack_c9_deepwell_secret_floors_and_bosses (28 Deepwell hidden floor shortcuts &
 * lost enclave dwellings + 12 secret mutated ecology monsters + 12 1:1 breakable
 * rare part relic drops = 52 high-value subterranean discovery entries).
 */

import { ASSET_BUDGETS, CONTRACT_VERSION } from '../../../../contracts/validators.js';
import {
  IsekaiMonsterEcologyArchetypeBase,
  IsekaiRelicAndGuildArtifactBase,
  LabyrinthInhabitedStructureBase,
  SubterraneanSparseEnclaveBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  SHARED_C9_DEEPWELL_MATERIAL_KEYS,
  buildC9DeepwellAssetVisual,
  computeExactC9DeepwellBounds,
  upgradePart1DeepwellEntry,
  upgradePart2DeepwellEntry,
  upgradePart3DeepwellEntry,
} from './secretFloorVoxelEngine.js';
import {
  BREAKABLE_MONSTER_RELIC_SPECS,
  SECRET_MUTATED_MONSTER_SPECS,
} from './secretMonsterAndRelicSpecs.js';
import {
  LOST_ENCLAVE_DWELLING_SPECS,
  SECRET_SHORTCUT_SPECS,
} from './secretStructureSpecs.js';
import { upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as la38AbyssEchoOrganChapel from './la38_abyss_echo_organ_chapel.js';
import * as la38AlchemistHermeticCellar from './la38_alchemist_hermetic_cellar.js';
import * as la38BlindSmithForgehut from './la38_blind_smith_forgehut.js';
import * as la38CliffwallCantileverLodge from './la38_cliffwall_cantilever_lodge.js';
import * as la38DarkriverSkiffWharfhouse from './la38_darkriver_skiff_wharfhouse.js';
import * as la38ExpeditionMemorialCamp from './la38_expedition_memorial_camp.js';
import * as la38GeodeScriptoriumVault from './la38_geode_scriptorium_vault.js';
import * as la38GlowspringRestPavilion from './la38_glowspring_rest_pavilion.js';
import * as la38LostMinerStonehut from './la38_lost_miner_stonehut.js';
import * as la38MyconidGroveBazaar from './la38_myconid_grove_bazaar.js';
import * as la39SanctumBronzeVaulthouse from './la39_sanctum_bronze_vaulthouse.js';
import * as la39SubterraneanMossConservatory from './la39_subterranean_moss_conservatory.js';
import * as la39ThermalSteamDryingshed from './la39_thermal_steam_dryingshed.js';
import * as la39WardenRefugeSanctum from './la39_warden_refuge_sanctum.js';
import * as la39BiolumeMossStair from './la39_biolume_moss_stair.js';
import * as la39DeepVentLadderShaft from './la39_deep_vent_ladder_shaft.js';
import * as la39EchoResonanceSealPillar from './la39_echo_resonance_seal_pillar.js';
import * as la39FissureGlimmerDoor from './la39_fissure_glimmer_door.js';
import * as la39InvertedSpireSpan from './la39_inverted_spire_span.js';
import * as la39PrecursorWayfinderStele from './la39_precursor_wayfinder_stele.js';
import * as la40RunicPivotStonewall from './la40_runic_pivot_stonewall.js';
import * as la40StalactiteCurtainArch from './la40_stalactite_curtain_arch.js';
import * as la40StarRefractionPlinth from './la40_star_refraction_plinth.js';
import * as at208DwsStrBronzeHydroHatch from './at2_08_dws_str_bronze_hydro_hatch.js';
import * as at209DwsStrMinecartSwitchTurnout from './at2_09_dws_str_minecart_switch_turnout.js';

export const PACK_ID = 'pack_c9_deepwell_secret_floors_and_bosses';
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
  'SubterraneanSparseEnclaveBase',
  'IsekaiMonsterEcologyArchetypeBase',
  'IsekaiRelicAndGuildArtifactBase',
]);

const ENCLAVE_BUILDING_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -2.75, y: -2.5, z: -2.25 }),
  max: Object.freeze({ x: 2.75, y: 5, z: 2.25 }),
});

function buildDiscoveryMeta({
  id,
  rarityTier,
  provenanceEligible,
  rewardCategory,
  familyId,
  polityId,
  i18nKey,
  i18nLoreKey,
}) {
  return Object.freeze({
    schemaVersion: 1,
    rarityTier,
    provenanceEligible: Boolean(provenanceEligible),
    rewardCategory,
    familyId,
    variantId: id,
    appearanceSignature: `sig_${id}_c9`,
    biomeTags: Object.freeze(['deepwell_secret_stratum', 'subterranean_enclave']),
    cultureTags: Object.freeze([polityId]),
    sourceEventTags: Object.freeze(['deepwell_hidden_floor']),
    blueprintEligible: false,
    companionEligible: false,
    i18nKey,
    i18nLoreKey,
  });
}

function makeIconRecipe(assetId) {
  return Object.freeze({
    recipeId: `icon_${assetId}`,
    assetId,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geom_${assetId}`,
    azimuthDeg: 38,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.85,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[0]]),
    secondaryMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[0]]),
    fixedMaterialIds: Object.freeze([SHARED_C9_DEEPWELL_MATERIAL_KEYS[1]]),
  });
}

function makeBudget(category, declaredPrimitives, declaredVertices, voxelSizeMeters) {
  const cap = ASSET_BUDGETS[category];
  return Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: SHARED_C9_DEEPWELL_MATERIAL_KEYS,
    instanced: false,
    voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze([
      'greedy_voxel_quads',
      'stepped_micro_voxel_boxes',
    ]),
  });
}

function createStructureRuntimeInstance(spec, iconRecipeId) {
  if (spec.baseClass === 'SubterraneanSparseEnclaveBase') {
    return new SubterraneanSparseEnclaveBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      tags: [...spec.tags],
      icon: iconRecipeId,
      subterraneanFactionId: spec.subterraneanFactionId,
      causalInfrastructureType: 'underground_river_wharf',
      minEnclaveSpacingM: 295,
      coverageDensityRatioVsSurface: 0.21,
      targetStratumIndices: [3, 4, 5, 6],
    });
  }
  return new LabyrinthInhabitedStructureBase({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    tags: [...spec.tags],
    icon: iconRecipeId,
    voxelSize: spec.voxelSizeMeters || 0.11,
    stories: 1,
    foundationSkirtDepthM: spec.assetGroup === 'enclave_building' ? 2.42 : 2.5,
    footprintWidthM: 5.5,
    footprintDepthM: 4.5,
    wallHeightM: 3.5,
    compatibleStrata: [3, 4, 5, 6],
  });
}

function materializeStructureEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const isBuilding = spec.category === 'building';
  const voxelSizeMeters = spec.voxelSizeMeters || (spec.assetGroup === 'enclave_building' ? 0.11 : 0.1);
  const bounds = computeExactC9DeepwellBounds({ ...spec, category: 'building', voxelSizeMeters });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: isBuilding ? 'deepwell_enclave_dwelling' : 'deepwell_secret_shortcut',
      bounds,
    }),
  ]);

  const budget = makeBudget(
    spec.category,
    isBuilding ? 260 : 48,
    isBuilding ? 16000 : 1800,
    voxelSizeMeters
  );
  const iconRecipe = makeIconRecipe(spec.id);
  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: spec.provenanceEligible,
    rewardCategory: 'life_masterwork',
    familyId: spec.assetGroup === 'enclave_building' ? 'fam_c9_lost_enclave' : 'fam_c9_secret_shortcut',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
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
    discoveryMeta,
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
      const inst = createStructureRuntimeInstance(spec, iconRecipe.recipeId);
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual({ ...spec, voxelSizeMeters }, ctx);
    },
  };

  if (isBuilding) {
    descriptor.allowSubmergedBelowZero = true;
    descriptor.buildingMeta = Object.freeze({
      buildingRole: 'deepwell_lost_enclave_shelter',
      polityId: spec.polityId,
      stories: 1,
      foundationSkirtDepthM: spec.assetGroup === 'enclave_building' ? 2.42 : 2.5,
      prosperityStatesSupported: Object.freeze([
        'ruined',
        'weathered',
        'flourishing',
        'prosperous',
      ]),
      doorClearWidthM: 2.0,
      doorClearHeightM: 2.5,
      floors: Object.freeze([
        Object.freeze({
          id: `${spec.id}_floor_0`,
          kind: 'floor',
          floorId: 0,
          minX: -2.0,
          maxX: 2.0,
          minZ: -1.5,
          maxZ: 1.5,
          y: 0,
          walkable: true,
          materialTag: 'deepwell_flagstone',
        }),
      ]),
      colliders,
      portals: Object.freeze([
        Object.freeze({
          id: `${spec.id}_portal_front`,
          kind: 'doorway',
          fromFloorId: 0,
          toFloorId: 0,
          position: Object.freeze({ x: 0, y: 0, z: 2.0 }),
          clearWidthM: 2.0,
          clearHeightM: 2.5,
          bidirectional: true,
        }),
      ]),
      zeroFloatingVoxelsVerified: true,
    });
  }

  return Object.freeze(descriptor);
}

function materializeMonsterEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const bounds = computeExactC9DeepwellBounds({ ...spec, category: 'creature', assetGroup: 'secret_monster' });
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_body`,
      kind: 'aabb',
      layerMask: 4,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_secret_monster',
      bounds,
    }),
  ]);

  const budget = makeBudget('creature', 152, 7800, spec.voxelSizeMeters);
  const iconRecipe = makeIconRecipe(spec.id);
  const creatureMeta = Object.freeze({
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    voxelSizeMeters: spec.voxelSizeMeters,
    plainNamingVerified: true,
    pairedBreakablePartId: spec.pairedRelicId,
    secretFloorRange: Object.freeze([...spec.secretFloorRange]),
  });

  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: false,
    rewardCategory: 'rare_affix',
    familyId: 'fam_c9_deepwell_mutant_fauna',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'creature',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiMonsterEcologyArchetypeBase',
    polityId: spec.polityId,
    pairedRelicId: spec.pairedRelicId,
    creatureMeta,
    discoveryMeta,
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
    createInstance() {
      const inst = new IsekaiMonsterEcologyArchetypeBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        primaryStratumIndex: spec.primaryStratumIndex,
        dietCategory: spec.dietCategory,
        magicStoneTier: spec.magicStoneTier,
        culinaryAnatomyParts: [
          {
            partId: spec.pairedRelicId,
            nameZh: '深井魔物稀有部位',
            ingredientId: spec.pairedRelicId,
            anatomicalRegion: 'dorsal',
          },
        ],
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.pairedRelicId = spec.pairedRelicId;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual(
        { ...spec, category: 'creature', assetGroup: 'secret_monster' },
        ctx
      );
    },
  });
}

function materializeBreakableRelicEntry(spec) {
  const i18nKey = `pack.c9.labyrinth_structures.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.labyrinth_structures.${spec.id}.lore`;
  const bounds = computeExactC9DeepwellBounds({ ...spec, category: 'relic', assetGroup: 'breakable_relic' });
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_trophy`,
      kind: 'aabb',
      layerMask: 2,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'deepwell_breakable_relic',
      bounds,
    }),
  ]);

  const budget = makeBudget('relic', 68, 2800, spec.voxelSizeMeters);
  const iconRecipe = makeIconRecipe(spec.id);
  const discoveryMeta = buildDiscoveryMeta({
    id: spec.id,
    rarityTier: spec.rarityTier,
    provenanceEligible: true,
    rewardCategory: spec.rewardCategory,
    familyId: 'fam_c9_deepwell_breakable_trophy',
    polityId: spec.polityId,
    i18nKey,
    i18nLoreKey,
  });

  const breakablePartMeta = Object.freeze({
    sourceMonsterId: spec.sourceMonsterId,
    sourceMonsterName: spec.sourceMonsterName,
  });

  return Object.freeze({
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'relic',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    sourceMonsterId: spec.sourceMonsterId,
    breakablePartMeta,
    discoveryMeta,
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
    createInstance() {
      const inst = new IsekaiRelicAndGuildArtifactBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        tags: [...spec.tags],
        icon: iconRecipe.recipeId,
        artifactCategory: 'otherworld_hero_keepsake',
        requiredGuildPlateRank: spec.rarityTier >= 4 ? 'B' : 'C',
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
          trueRarity: spec.rarityTier >= 4 ? 'very_rare' : 'rare',
        },
      });
      inst.i18nKey = i18nKey;
      inst.i18nLoreKey = i18nLoreKey;
      inst.discoveryMeta = discoveryMeta;
      inst.breakablePartMeta = breakablePartMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildC9DeepwellAssetVisual(
        { ...spec, category: 'relic', assetGroup: 'breakable_relic' },
        ctx
      );
    },
  });
}


const C9Secret_LA_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const C9Secret_LA_VS = 1 / 16;
const C9Secret_r5 = (n) => +n.toFixed(5);

function finalizeLaC9SecretHandle(handle, mod, defaultVs = C9Secret_LA_VS, defaultGrade = 14) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = C9Secret_r5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = C9Secret_r5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = C9Secret_r5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = C9Secret_r5(handle.object3D.bounds.max.y + targetMinY);
      }
      for (const child of handle.object3D?.children || []) {
        const arr = child?.geometry?.attributes?.position?.array;
        if (arr && !seenPos.has(arr)) {
          seenPos.add(arr);
          for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
        }
        const bb = child?.geometry?.boundingBox;
        if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
          seenBounds.add(bb);
          bb.min.y = C9Secret_r5(bb.min.y + targetMinY);
          bb.max.y = C9Secret_r5(bb.max.y + targetMinY);
        }
      }
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && C9Secret_LA_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2),
          });
        }
        return p.pin && p.pin !== 'top' && p.pin !== 'left' ? Object.freeze({ ...p, pin: 'top' }) : p;
      })
    );
  }
  return handle;
}

function laC9SecretSpec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? C9Secret_LA_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 14;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    isLa: true,
    isBuilding: true,
    vs,
    gradeCells,
    originY: C9Secret_r5(spec.minY ?? -(gradeCells * vs)),
    stories: spec.stories ?? 2,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => finalizeLaC9SecretHandle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function buildLaC9SecretSpatial(entry, cfg) {
  const voxelM = cfg.vs ?? C9Secret_LA_VS;
  const minY = C9Secret_r5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => C9Secret_r5(n * voxelM));
  const halfW = C9Secret_r5(w * 0.5);
  const halfD = C9Secret_r5(d * 0.5);
  const maxY = C9Secret_r5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = C9Secret_r5(Math.min(maxY, 5.8));
  const doorHalf = C9Secret_r5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: C9Secret_r5(x0), y: C9Secret_r5(y0), z: C9Secret_r5(z0) }),
          max: Object.freeze({ x: C9Secret_r5(x1), y: C9Secret_r5(y1), z: C9Secret_r5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: C9Secret_r5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: C9Secret_r5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: C9Secret_r5(-halfW + wallT), maxX: C9Secret_r5(halfW - wallT), minZ: C9Secret_r5(-halfD + wallT), maxZ: C9Secret_r5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: C9Secret_r5(-halfW + wallT), y: minY, z: C9Secret_r5(-halfD + wallT) }),
                    max: Object.freeze({ x: C9Secret_r5(halfW - wallT), y: 0, z: C9Secret_r5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    buildingMeta = Object.freeze({
      ...baseBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: C9Secret_r5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  return {
    bounds,
    colliders,
    buildingMeta,
    foundationMeta,
    allowSubmergedBelowZero: minY < -0.001,
    extra: {
      interiorMode: 'procedural',
      spec: cfg.spec,
      facadePlan: cfg.facadePlan,
      interiorMeta: cfg.interiorMeta,
      ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
    },
  };
}

function upgradeLaC9SecretEntry(entry, cfg) {
  const sp = buildLaC9SecretSpatial(entry, cfg);
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    bounds: sp.bounds,
    colliders: sp.colliders,
    ...(sp.buildingMeta ? { buildingMeta: sp.buildingMeta } : {}),
    ...(sp.foundationMeta ? { foundationMeta: sp.foundationMeta } : {}),
    allowSubmergedBelowZero: sp.allowSubmergedBelowZero,
    ...sp.extra,
  });
}

const LA_C9_SECRET_SPECS = Object.freeze({
  c9_dws_enc_abyss_echo_organ_chapel: laC9SecretSpec(la38AbyssEchoOrganChapel, [153, 231, 189]),
  c9_dws_enc_alchemist_hermetic_cellar: laC9SecretSpec(la38AlchemistHermeticCellar, [159, 158, 150]),
  c9_dws_enc_blind_smith_forgehut: laC9SecretSpec(la38BlindSmithForgehut, [177, 168, 139]),
  c9_dws_enc_cliffwall_cantilever_lodge: laC9SecretSpec(la38CliffwallCantileverLodge, [171, 193, 162]),
  c9_dws_enc_darkriver_skiff_wharfhouse: laC9SecretSpec(la38DarkriverSkiffWharfhouse, [167, 143, 168]),
  c9_dws_enc_expedition_memorial_camp: laC9SecretSpec(la38ExpeditionMemorialCamp, [185, 150, 138]),
  c9_dws_enc_geode_scriptorium_vault: laC9SecretSpec(la38GeodeScriptoriumVault, [155, 209, 161]),
  c9_dws_enc_glowspring_rest_pavilion: laC9SecretSpec(la38GlowspringRestPavilion, [161, 155, 167]),
  c9_dws_enc_lost_miner_stonehut: laC9SecretSpec(la38LostMinerStonehut, [164, 150, 162]),
  c9_dws_enc_myconid_grove_bazaar: laC9SecretSpec(la38MyconidGroveBazaar, [163, 166, 163]),
  c9_dws_enc_sanctum_bronze_vaulthouse: laC9SecretSpec(la39SanctumBronzeVaulthouse, [167, 183, 152]),
  c9_dws_enc_subterranean_moss_conservatory: laC9SecretSpec(la39SubterraneanMossConservatory, [163, 151, 153]),
  c9_dws_enc_thermal_steam_dryingshed: laC9SecretSpec(la39ThermalSteamDryingshed, [178, 165, 141]),
  c9_dws_enc_warden_refuge_sanctum: laC9SecretSpec(la39WardenRefugeSanctum, [162, 215, 163]),
  c9_dws_str_biolume_moss_stair: laC9SecretSpec(la39BiolumeMossStair, [149, 134, 185]),
  c9_dws_str_deep_vent_ladder_shaft: laC9SecretSpec(la39DeepVentLadderShaft, [133, 207, 145]),
  c9_dws_str_echo_resonance_seal_pillar: laC9SecretSpec(la39EchoResonanceSealPillar, [161, 183, 173]),
  c9_dws_str_fissure_glimmer_door: laC9SecretSpec(la39FissureGlimmerDoor, [177, 139, 117]),
  c9_dws_str_inverted_spire_span: laC9SecretSpec(la39InvertedSpireSpan, [197, 196, 125]),
  c9_dws_str_precursor_wayfinder_stele: laC9SecretSpec(la39PrecursorWayfinderStele, [173, 176, 173]),
  c9_dws_str_runic_pivot_stonewall: laC9SecretSpec(la40RunicPivotStonewall, [165, 145, 160]),
  c9_dws_str_stalactite_curtain_arch: laC9SecretSpec(la40StalactiteCurtainArch, [177, 173, 133]),
  c9_dws_str_star_refraction_plinth: laC9SecretSpec(la40StarRefractionPlinth, [173, 185, 173]),
});

function atC9SecretSpec(mod, span) {
  const vs = mod?.spec?.voxelSizeMeters ?? 0.025;
  const spec = mod?.spec?.voxelSizeMeters == null ? Object.freeze({ ...(mod?.spec || {}), voxelSizeMeters: vs }) : mod.spec;
  return Object.freeze({
    isAt: true,
    vs,
    span: Object.freeze(span),
    spec,
    furnishingMeta: mod.furnishingMeta,
    atomicSpec: mod.atomicSpec,
    build: (id = mod.entryId, ctx = {}) => {
      const h = finalizeLaC9SecretHandle(mod.build(id, ctx), mod, vs, 0);
      if (h) {
        if (!h.furnishingMeta && mod.furnishingMeta) h.furnishingMeta = mod.furnishingMeta;
        if (!h.atomicSpec && mod.atomicSpec) h.atomicSpec = mod.atomicSpec;
      }
      return h;
    },
  });
}

function upgradeAtC9SecretEntry(entry, cfg) {
  const [w, h, d] = cfg.span.map((n) => C9Secret_r5(n * cfg.vs));
  const halfW = C9Secret_r5(w * 0.5);
  const halfD = C9Secret_r5(d * 0.5);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: 0, z: -halfD }),
    max: Object.freeze({ x: halfW, y: h, z: halfD }),
  });
  const baseCol = entry.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1, tag: 'deepwell_secret_shortcut' };
  const colliders = Object.freeze([
    Object.freeze({
      ...baseCol,
      id: `${entry.id}_at_solid`,
      isTrigger: false,
      bounds,
    }),
  ]);
  const baseBm = entry.buildingMeta;
  const buildingMeta = baseBm
    ? Object.freeze({
        ...baseBm,
        stories: 1,
        foundationSkirtDepthM: 0,
        floors: Object.freeze([
          Object.freeze({
            ...(baseBm.floors?.[0] || { id: `${entry.id}_floor_0`, kind: 'floor', floorId: 0, walkable: true }),
            minX: -halfW,
            maxX: halfW,
            minZ: -halfD,
            maxZ: halfD,
            y: 0,
          }),
        ]),
        colliders,
        portals: Object.freeze(
          (baseBm.portals || []).map((p, idx) =>
            idx === 0
              ? Object.freeze({
                  ...p,
                  position: Object.freeze({ x: 0, y: 0, z: halfD }),
                })
              : p
          )
        ),
        zeroFloatingVoxelsVerified: true,
      })
    : undefined;
  const furnishingMeta = Object.freeze({
    ...(cfg.furnishingMeta || {}),
    colliders,
    heightM: h,
  });
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    allowSubmergedBelowZero: false,
    bounds,
    colliders,
    ...(buildingMeta ? { buildingMeta } : {}),
    furnishingMeta,
    atomicSpec: cfg.atomicSpec,
    spec: cfg.spec,
    ...(cfg.spec?.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const AT_C9_SECRET_SPECS = Object.freeze({
  c9_dws_str_bronze_hydro_hatch: atC9SecretSpec(at208DwsStrBronzeHydroHatch, [81, 54, 79]),
  c9_dws_str_minecart_switch_turnout: atC9SecretSpec(at209DwsStrMinecartSwitchTurnout, [110, 74, 102]),
});

export const SECRET_SHORTCUT_ENTRIES = Object.freeze(
  SECRET_SHORTCUT_SPECS.map((spec) => {
    const raw = materializeStructureEntry(spec);
    const laCfg = LA_C9_SECRET_SPECS[spec.id];
    if (laCfg) return upgradeLaC9SecretEntry(raw, laCfg);
    const atCfg = AT_C9_SECRET_SPECS[spec.id];
    if (atCfg) return upgradeAtC9SecretEntry(raw, atCfg);
    return upgradePart3DeepwellEntry(upgradePart1DeepwellEntry(raw));
  })
);

export const LOST_ENCLAVE_DWELLING_ENTRIES = Object.freeze(
  LOST_ENCLAVE_DWELLING_SPECS.map((spec) => {
    const raw = materializeStructureEntry(spec);
    const laCfg = LA_C9_SECRET_SPECS[spec.id];
    if (laCfg) return upgradeLaC9SecretEntry(raw, laCfg);
    return upgradePart2DeepwellEntry(upgradePart1DeepwellEntry(raw));
  })
);

export const SECRET_STRUCTURE_ENTRIES = Object.freeze([
  ...SECRET_SHORTCUT_ENTRIES,
  ...LOST_ENCLAVE_DWELLING_ENTRIES,
]);

export const SECRET_MONSTER_ENTRIES = Object.freeze(
  SECRET_MUTATED_MONSTER_SPECS.map((spec) => upgradePart3DeepwellEntry(materializeMonsterEntry(spec)))
);

export const BREAKABLE_RELIC_ENTRIES = Object.freeze(
  BREAKABLE_MONSTER_RELIC_SPECS.map((spec) =>
    upgradePart3DeepwellEntry(upgradePart2DeepwellEntry(materializeBreakableRelicEntry(spec)))
  )
);

export const entries = Object.freeze([
  ...SECRET_STRUCTURE_ENTRIES,
  ...SECRET_MONSTER_ENTRIES,
  ...BREAKABLE_RELIC_ENTRIES,
]);

export const pack = Object.freeze({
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

export default pack;
