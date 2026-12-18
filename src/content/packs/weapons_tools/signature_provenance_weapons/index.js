/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/index.js
 * Wave 8 Round C9 Subagent 5 (`pack_c9_signature_provenance_weapons`):
 *   - 36 T2-T4 Signature Provenance Weapons balanced across 9 weapon families (9 x 4 = 36):
 *     1. Longswords & Greatswords (4)
 *     2. Sabers & Hunting Blades (4)
 *     3. Warhammers & Heavy Mauls (4)
 *     4. Spears & Halberds (4)
 *     5. Battleaxes & Hatchets (4)
 *     6. Longbows & Heavy Arbalests (4)
 *     7. Arcane & Astral Staves (4)
 *     8. Daggers & Stilettos (4)
 *     9. Greatshields & Buckler Targes (4)
 *
 * Every entry inherits `IsekaiRelicAndGuildArtifactBase` (`category: 'weapon_tool'`,
 * `domain: 'weapons_tools'`), mounts valid `discoveryMeta` and `i18nKey` / `i18nLoreKey`,
 * and respects the Track C authority boundary (zero combat damage or drop rate numbers).
 */

import {
  ASSET_BUDGETS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import {
  NINE_POLITY_IDS,
  SHARED_PROVENANCE_WEAPON_MATERIALS,
  WEAPON_FAMILY_IDS,
  buildProvenanceAttachmentBundle,
  buildProvenanceDiscoveryMeta,
  round3,
} from './provenanceRigAndSockets.js';
import { PROVENANCE_WEAPON_SCULPTORS } from './provenanceWeaponSculptors.js';
import { SIGNATURE_WEAPONS_CATALOG_A } from './signatureWeaponsCatalogA.js';
import { SIGNATURE_WEAPONS_CATALOG_B } from './signatureWeaponsCatalogB.js';
import { buildProvenanceWeaponVisualHandle } from './voxelProvenanceWeaponMesher.js';
import { upgradePart1ProvenanceWeaponEntry } from './mastercraftPart1.js';
import { upgradePart2ProvenanceWeaponEntry } from './mastercraftPart2.js';
import { applyPhase2Pack } from '../../phase2Wire.js';
import * as _p4wMod0 from './p4w_amberinlay_hunter_dagger.js';
import * as _p4wMod1 from './p4w_astrolabe_brasshoop_staff.js';
import * as _p4wMod2 from './p4w_azurecluster_geode_staff.js';
import * as _p4wMod3 from './p4w_belltower_bronze_ramhammer.js';
import * as _p4wMod4 from './p4w_brasswheel_repeating_crossbow.js';
import * as _p4wMod5 from './p4w_captain_whalebone_dirk.js';
import * as _p4wMod6 from './p4w_cindervein_black_executionaxe.js';
import * as _p4wMod7 from './p4w_copperanvil_runic_blockhammer.js';
import * as _p4wMod8 from './p4w_coral_tidepart_trident.js';
import * as _p4wMod9 from './p4w_cragbone_siege_greatmaul.js';
import * as _p4wMod10 from './p4w_dawn_giltridge_longsword.js';
import * as _p4wMod11 from './p4w_dunesea_gilt_shamshir.js';
import * as _p4wMod12 from './p4w_emeraldbough_recurve_longbow.js';
import * as _p4wMod13 from './p4w_frostbone_siege_arbalest.js';
import * as _p4wMod14 from './p4w_frostpass_armorbreak_pike.js';
import * as _p4wMod15 from './p4w_frostpass_bonewall_shield.js';
import * as _p4wMod16 from './p4w_frostridge_cold_broadsword.js';
import * as _p4wMod17 from './p4w_greysail_naval_cutlass.js';
import * as _p4wMod18 from './p4w_highland_twinblade_greataxe.js';
import * as _p4wMod19 from './p4w_holycrest_gilt_towershield.js';
import * as _p4wMod20 from './p4w_nightstalk_raven_twindaggers.js';
import * as _p4wMod21 from './p4w_northmarch_wolftooth_axe.js';
import * as _p4wMod22 from './p4w_obsidian_rift_cleaver.js';
import * as _p4wMod23 from './p4w_redanvil_riveted_pavise.js';
import * as _p4wMod24 from './p4w_redbronze_smelt_greatsword.js';
import * as _p4wMod25 from './p4w_rediron_flamegrain_halberd.js';
import * as _p4wMod26 from './p4w_silvermirror_moonwood_staff.js';
import * as _p4wMod27 from './p4w_silvermoon_birch_spear.js';
import * as _p4wMod28 from './p4w_silversinew_whitehorn_bow.js';
import * as _p4wMod29 from './p4w_stormquartz_faceted_maul.js';
import * as _p4wMod30 from './p4w_tidalshell_nautilus_staff.js';
import * as _p4wMod31 from './p4w_verdant_fuller_stiletto.js';
import * as _p4wMod32 from './p4w_verdant_hollow_rapierblade.js';
import * as _p4wMod33 from './p4w_verdigris_cragcleave_axe.js';
import * as _p4wMod34 from './p4w_whitebirch_rattan_targe.js';
import * as _p4wMod35 from './p4w_woodshadow_twin_huntknife.js';

export { NINE_POLITY_IDS, WEAPON_FAMILY_IDS };

export const PACK_ID = 'pack_c9_signature_provenance_weapons';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

const ALLOWED_GEOMETRY_PRIMITIVES = Object.freeze([
  'greedy_voxel_quads',
  'stepped_micro_voxel_boxes',
]);

const ALL_36_WEAPON_SPECS = Object.freeze([
  ...SIGNATURE_WEAPONS_CATALOG_A,
  ...SIGNATURE_WEAPONS_CATALOG_B,
]);

function resolveStaticBounds(spec) {
  if (spec.bounds) {
    return Object.freeze({
      min: Object.freeze({ ...spec.bounds.min }),
      max: Object.freeze({ ...spec.bounds.max }),
    });
  }
  const halfX = round3((spec.grid.sx * spec.voxelSizeMeters) * 0.5);
  const halfZ = round3((spec.grid.sz * spec.voxelSizeMeters) * 0.5);
  const maxY = round3(spec.grid.sy * spec.voxelSizeMeters);
  return Object.freeze({
    min: Object.freeze({ x: -halfX, y: 0, z: -halfZ }),
    max: Object.freeze({ x: halfX, y: maxY, z: halfZ }),
  });
}

function createProvenanceRelicInstance(entry, spec) {
  const cm = spec.craftMeta;
  const trueRarity =
    spec.rarityTier >= 4 ? 'very_rare' : spec.rarityTier === 3 ? 'rare' : 'uncommon';

  const inst = new IsekaiRelicAndGuildArtifactBase({
    id: entry.id,
    name: entry.name,
    nameEn: entry.nameEn,
    lore: entry.lore,
    icon: entry.iconRecipe.recipeId,
    tags: [...entry.tags],
    artifactCategory: 'otherworld_hero_keepsake',
    requiredGuildPlateRank: cm.requiredGuildPlateRank,
    appraisalDifficultyDc: cm.appraisalDc,
    requiresTrueSightEye: false,
    unidentifiedMask: {
      maskedNameZh: cm.maskedNameZh,
      maskedLoreZh:
        '器身覆有历战包浆与工坊封蜡，经公会铁匠查验锻纹火印即可辨明产地谱系与传世工艺。',
      apparentRarity: 'uncommon',
      disguisedStats: {
        weightKg: cm.weightKg,
        suggestedRarityTier: 2,
      },
      suspiciousAuraHintZh: '握持重心沉稳贴合掌骨，双色锻层与镶嵌纹理清晰可辨',
    },
    revealedTrueState: {
      trueNameZh: entry.name,
      trueLoreZh: entry.lore,
      alignmentAspect: 'blessed',
      trueRarity,
      trueStats: {
        polityId: spec.polityId,
        familyId: spec.familyId,
        variantId: spec.variantId,
        equipmentSlot: cm.equipmentSlot,
        handedness: cm.handedness,
        weightKg: cm.weightKg,
        suggestedRarityTier: spec.rarityTier,
      },
      passivePowers: [...cm.dyeableChannels],
      otherworldInscriptionZh: cm.hallmarkInscriptionZh,
    },
  });

  inst.polityId = spec.polityId;
  inst.familyId = spec.familyId;
  inst.attachmentProfile = entry.attachmentProfile;
  inst.gripSockets = entry.gripSockets;
  inst.discoveryMeta = entry.discoveryMeta;
  inst.visualCraftMeta = entry.visualCraftMeta;
  return inst;
}

function createProvenanceWeaponDescriptor(spec) {
  const sculptFn = PROVENANCE_WEAPON_SCULPTORS[spec.sculptArchetype];
  if (typeof sculptFn !== 'function') {
    throw new Error(`Missing weapon sculptor "${spec.sculptArchetype}" for "${spec.id}"`);
  }

  const staticBounds = resolveStaticBounds(spec);
  const cap = ASSET_BUDGETS.weapon_tool;
  const i18nKey = `pack.c9.weapons_tools.${spec.id}.name`;
  const i18nLoreKey = `pack.c9.weapons_tools.${spec.id}.lore`;

  const {
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  } = buildProvenanceAttachmentBundle(spec, staticBounds);

  const discoveryMeta = buildProvenanceDiscoveryMeta(spec, i18nKey, i18nLoreKey);

  const visualCraftMeta = Object.freeze({
    polityId: spec.polityId,
    familyId: spec.familyId,
    variantId: spec.variantId,
    appearanceSignature: spec.appearanceSignature,
    equipmentSlot: spec.craftMeta.equipmentSlot,
    handedness: spec.craftMeta.handedness,
    weightKg: spec.craftMeta.weightKg,
    requiredGuildPlateRank: spec.craftMeta.requiredGuildPlateRank,
    dyeableChannels: spec.craftMeta.dyeableChannels,
  });

  const budget = Object.freeze({
    category: 'weapon_tool',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: spec.declaredPrimitives,
    maxVertices: cap.maxVertices,
    declaredVertices: spec.declaredVertices,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: spec.declaredDrawCalls,
    sharedMaterialKeys: SHARED_PROVENANCE_WEAPON_MATERIALS,
    instanced: false,
    voxelSizeMeters: spec.voxelSizeMeters,
    usesSmoothPrimitives: false,
    geometryPrimitives: ALLOWED_GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze(['mat_c9_wpn_bimetallic_crystal_shared']),
    secondaryMaterialIds: Object.freeze(['mat_c9_wpn_timber_horn_leather_shared']),
    fixedMaterialIds: Object.freeze(['mat_c9_wpn_bimetallic_crystal_shared']),
  });

  const entry = {
    id: spec.id,
    i18nKey,
    i18nLoreKey,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    familyId: spec.familyId,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: staticBounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    gripSockets,
    visualCraftMeta,
    discoveryMeta,
    budget,
    iconRecipe,
    createInstance() {
      return createProvenanceRelicInstance(entry, spec);
    },
    buildVisual(ctx = {}) {
      return buildProvenanceWeaponVisualHandle(entry, spec, sculptFn, ctx);
    },
  };

  return Object.freeze(entry);
}

const _baseEntries = Object.freeze(
  ALL_36_WEAPON_SPECS.map((spec) => upgradePart2ProvenanceWeaponEntry(upgradePart1ProvenanceWeaponEntry(createProvenanceWeaponDescriptor(spec))))
);

const activePackRecords = new Set();

const _phase2BasePack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: _baseEntries,

  async load(scope = null) {
    const instances = _baseEntries.map((entry) => entry.createInstance());
    let disposed = false;
    let scopeHandle = null;
    let cancelCallback = null;

    const record = {
      packId: PACK_ID,
      entries: _baseEntries,
      instances: Object.freeze([...instances]),
      get disposed() {
        return disposed;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        activePackRecords.delete(record);
        const sh = scopeHandle;
        scopeHandle = null;
        if (sh && !sh.disposed && typeof sh.dispose === 'function') {
          sh.dispose();
        }
        const cb = cancelCallback;
        cancelCallback = null;
        if (typeof cb === 'function') {
          cb();
        }
        instances.length = 0;
      },
    };

    activePackRecords.add(record);
    if (scope && !scope.disposed) {
      if (typeof scope.track === 'function') {
        scopeHandle = scope.track(record, {
          kind: 'other',
          category: 'pack_record',
        });
      } else if (typeof scope.onDispose === 'function') {
        cancelCallback = scope.onDispose(() => {
          cancelCallback = null;
          record.dispose();
        });
      }
    }

    return Object.freeze(record);
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('WorldContentRegistry instance is required');
    }
    let count = 0;
    for (const entry of _baseEntries) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const rec of Array.from(activePackRecords)) {
      rec.dispose();
    }
    activePackRecords.clear();
  },
});

const _PHASE2_OVERRIDES = Object.freeze({
  c9_wpn_amberinlay_hunter_dagger: Object.freeze({ mod: _p4wMod0, vs: 0.00625, span: Object.freeze([32, 80, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0844, y: 0, z: -0.0281 }), max: Object.freeze({ x: 0.0844, y: 0.475, z: 0.0281 }) }) }),
  c9_wpn_astrolabe_brasshoop_staff: Object.freeze({ mod: _p4wMod1, vs: 0.015625, span: Object.freeze([34, 112, 34]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2109, y: 0, z: -0.1797 }), max: Object.freeze({ x: 0.2109, y: 1.7188, z: 0.1797 }) }) }),
  c9_wpn_azurecluster_geode_staff: Object.freeze({ mod: _p4wMod2, vs: 0.015625, span: Object.freeze([36, 106, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1484, y: 0, z: -0.1172 }), max: Object.freeze({ x: 0.1484, y: 1.5938, z: 0.1172 }) }) }),
  c9_wpn_belltower_bronze_ramhammer: Object.freeze({ mod: _p4wMod3, vs: 0.015625, span: Object.freeze([48, 94, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3047, y: 0, z: -0.1953 }), max: Object.freeze({ x: 0.3047, y: 1.4063, z: 0.1953 }) }) }),
  c9_wpn_brasswheel_repeating_crossbow: Object.freeze({ mod: _p4wMod4, vs: 0.0125, span: Object.freeze([62, 30, 82]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3813, y: 0, z: -0.4875 }), max: Object.freeze({ x: 0.3812, y: 0.325, z: 0.4875 }) }) }),
  c9_wpn_captain_whalebone_dirk: Object.freeze({ mod: _p4wMod5, vs: 0.00625, span: Object.freeze([38, 106, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1094, y: 0, z: -0.0281 }), max: Object.freeze({ x: 0.1094, y: 0.65, z: 0.0281 }) }) }),
  c9_wpn_cindervein_black_executionaxe: Object.freeze({ mod: _p4wMod6, vs: 0.015625, span: Object.freeze([40, 94, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2656, y: 0, z: -0.0547 }), max: Object.freeze({ x: 0.2656, y: 1.4063, z: 0.0547 }) }) }),
  c9_wpn_copperanvil_runic_blockhammer: Object.freeze({ mod: _p4wMod7, vs: 0.015625, span: Object.freeze([44, 84, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2578, y: 0, z: -0.1172 }), max: Object.freeze({ x: 0.2578, y: 1.25, z: 0.1172 }) }) }),
  c9_wpn_coral_tidepart_trident: Object.freeze({ mod: _p4wMod8, vs: 0.0125, span: Object.freeze([46, 172, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2562, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.2563, y: 2.1, z: 0.0687 }) }) }),
  c9_wpn_cragbone_siege_greatmaul: Object.freeze({ mod: _p4wMod9, vs: 0.015625, span: Object.freeze([42, 94, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3047, y: 0, z: -0.1641 }), max: Object.freeze({ x: 0.3047, y: 1.4375, z: 0.1641 }) }) }),
  c9_wpn_dawn_giltridge_longsword: Object.freeze({ mod: _p4wMod10, vs: 0.0125, span: Object.freeze([44, 114, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2062, y: 0, z: -0.0563 }), max: Object.freeze({ x: 0.2063, y: 1.3625, z: 0.0562 }) }) }),
  c9_wpn_dunesea_gilt_shamshir: Object.freeze({ mod: _p4wMod11, vs: 0.0125, span: Object.freeze([48, 88, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2375, y: 0, z: -0.0563 }), max: Object.freeze({ x: 0.2375, y: 1.05, z: 0.0563 }) }) }),
  c9_wpn_emeraldbough_recurve_longbow: Object.freeze({ mod: _p4wMod12, vs: 0.0125, span: Object.freeze([28, 128, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1188, y: 0, z: -0.2188 }), max: Object.freeze({ x: 0.1188, y: 1.5625, z: 0.2188 }) }) }),
  c9_wpn_frostbone_siege_arbalest: Object.freeze({ mod: _p4wMod13, vs: 0.0125, span: Object.freeze([70, 98, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.4063, y: 0, z: -0.1 }), max: Object.freeze({ x: 0.4063, y: 1.2, z: 0.1 }) }) }),
  c9_wpn_frostpass_armorbreak_pike: Object.freeze({ mod: _p4wMod14, vs: 0.015625, span: Object.freeze([32, 132, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1641, y: 0, z: -0.1641 }), max: Object.freeze({ x: 0.1641, y: 2, z: 0.1641 }) }) }),
  c9_wpn_frostpass_bonewall_shield: Object.freeze({ mod: _p4wMod15, vs: 0.015625, span: Object.freeze([38, 70, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2422, y: 0, z: -0.1172 }), max: Object.freeze({ x: 0.2422, y: 1.0156, z: 0.1172 }) }) }),
  c9_wpn_frostridge_cold_broadsword: Object.freeze({ mod: _p4wMod16, vs: 0.007813, span: Object.freeze([48, 160, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0, z: -0.043 }), max: Object.freeze({ x: 0.168, y: 1.2031, z: 0.043 }) }) }),
  c9_wpn_greysail_naval_cutlass: Object.freeze({ mod: _p4wMod17, vs: 0.007813, span: Object.freeze([38, 126, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1016, y: 0, z: -0.0664 }), max: Object.freeze({ x: 0.1016, y: 0.9688, z: 0.0664 }) }) }),
  c9_wpn_highland_twinblade_greataxe: Object.freeze({ mod: _p4wMod18, vs: 0.015625, span: Object.freeze([44, 94, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.3047, y: 0, z: -0.0547 }), max: Object.freeze({ x: 0.3047, y: 1.4063, z: 0.0547 }) }) }),
  c9_wpn_holycrest_gilt_towershield: Object.freeze({ mod: _p4wMod19, vs: 0.015625, span: Object.freeze([38, 72, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2422, y: 0, z: -0.0938 }), max: Object.freeze({ x: 0.2422, y: 1.0469, z: 0.0938 }) }) }),
  c9_wpn_nightstalk_raven_twindaggers: Object.freeze({ mod: _p4wMod20, vs: 0.00625, span: Object.freeze([80, 20, 48]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2094, y: 0, z: -0.1062 }), max: Object.freeze({ x: 0.2094, y: 0.0688, z: 0.1063 }) }) }),
  c9_wpn_northmarch_wolftooth_axe: Object.freeze({ mod: _p4wMod21, vs: 0.007813, span: Object.freeze([48, 118, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.168, y: 0, z: -0.0469 }), max: Object.freeze({ x: 0.168, y: 0.9063, z: 0.0469 }) }) }),
  c9_wpn_obsidian_rift_cleaver: Object.freeze({ mod: _p4wMod22, vs: 0.0125, span: Object.freeze([36, 94, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1438, y: 0, z: -0.0563 }), max: Object.freeze({ x: 0.1438, y: 1.125, z: 0.0562 }) }) }),
  c9_wpn_redanvil_riveted_pavise: Object.freeze({ mod: _p4wMod23, vs: 0.015625, span: Object.freeze([40, 66, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2578, y: 0, z: -0.1172 }), max: Object.freeze({ x: 0.2578, y: 0.9688, z: 0.1172 }) }) }),
  c9_wpn_redbronze_smelt_greatsword: Object.freeze({ mod: _p4wMod24, vs: 0.0125, span: Object.freeze([44, 130, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2437, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.2438, y: 1.575, z: 0.0688 }) }) }),
  c9_wpn_rediron_flamegrain_halberd: Object.freeze({ mod: _p4wMod25, vs: 0.0125, span: Object.freeze([54, 186, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2625, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.2625, y: 2.3, z: 0.0687 }) }) }),
  c9_wpn_silvermirror_moonwood_staff: Object.freeze({ mod: _p4wMod26, vs: 0.015625, span: Object.freeze([32, 104, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1875, y: 0, z: -0.0703 }), max: Object.freeze({ x: 0.1875, y: 1.5625, z: 0.0703 }) }) }),
  c9_wpn_silvermoon_birch_spear: Object.freeze({ mod: _p4wMod27, vs: 0.0125, span: Object.freeze([44, 180, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2062, y: 0, z: -0.0688 }), max: Object.freeze({ x: 0.2063, y: 2.2, z: 0.0688 }) }) }),
  c9_wpn_silversinew_whitehorn_bow: Object.freeze({ mod: _p4wMod28, vs: 0.0125, span: Object.freeze([28, 114, 46]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1188, y: 0, z: -0.2188 }), max: Object.freeze({ x: 0.1188, y: 1.3875, z: 0.2188 }) }) }),
  c9_wpn_stormquartz_faceted_maul: Object.freeze({ mod: _p4wMod29, vs: 0.0125, span: Object.freeze([42, 106, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2312, y: 0, z: -0.1187 }), max: Object.freeze({ x: 0.2313, y: 1.3, z: 0.1188 }) }) }),
  c9_wpn_tidalshell_nautilus_staff: Object.freeze({ mod: _p4wMod30, vs: 0.015625, span: Object.freeze([36, 100, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2109, y: 0, z: -0.0703 }), max: Object.freeze({ x: 0.2109, y: 1.5156, z: 0.0703 }) }) }),
  c9_wpn_verdant_fuller_stiletto: Object.freeze({ mod: _p4wMod31, vs: 0.00625, span: Object.freeze([36, 112, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0844, y: 0, z: -0.0531 }), max: Object.freeze({ x: 0.0844, y: 0.675, z: 0.0531 }) }) }),
  c9_wpn_verdant_hollow_rapierblade: Object.freeze({ mod: _p4wMod32, vs: 0.007813, span: Object.freeze([48, 160, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1602, y: 0, z: -0.082 }), max: Object.freeze({ x: 0.1602, y: 1.2031, z: 0.082 }) }) }),
  c9_wpn_verdigris_cragcleave_axe: Object.freeze({ mod: _p4wMod33, vs: 0.01, span: Object.freeze([44, 112, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.175, y: 0, z: -0.055 }), max: Object.freeze({ x: 0.175, y: 1.1, z: 0.055 }) }) }),
  c9_wpn_whitebirch_rattan_targe: Object.freeze({ mod: _p4wMod34, vs: 0.0125, span: Object.freeze([50, 50, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2938, y: 0, z: -0.0812 }), max: Object.freeze({ x: 0.2938, y: 0.5875, z: 0.0813 }) }) }),
  c9_wpn_woodshadow_twin_huntknife: Object.freeze({ mod: _p4wMod35, vs: 0.007813, span: Object.freeze([50, 106, 18]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1211, y: 0, z: -0.0352 }), max: Object.freeze({ x: 0.1211, y: 0.7969, z: 0.0352 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);
export const entries = pack.entries;

export default pack;
