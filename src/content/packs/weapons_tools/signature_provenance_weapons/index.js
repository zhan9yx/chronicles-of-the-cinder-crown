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

export const entries = Object.freeze(
  ALL_36_WEAPON_SPECS.map((spec) => upgradePart2ProvenanceWeaponEntry(upgradePart1ProvenanceWeaponEntry(createProvenanceWeaponDescriptor(spec))))
);

const activePackRecords = new Set();

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,

  async load(scope = null) {
    const instances = entries.map((entry) => entry.createInstance());
    let disposed = false;
    let scopeHandle = null;
    let cancelCallback = null;

    const record = {
      packId: PACK_ID,
      entries,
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
    for (const entry of entries) {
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

export default pack;
