/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/index.js
 * Track C Round C6 Agent 5 Isolated Polymorphic Asset Pack:
 * pack_c6_mh_monster_forged_gear (24 monster-forged weapons across 8 archetypes
 * paired 1-to-1 with Agent 4's 24 original monsters + 8 Route-C monster armors = 32 assets,
 * 100% V3 Mastercraft 32/32 Finale preserving Golden Exemplar frosthorn.js & Part 1 untouched).
 */

import { MASTER, upgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import { frosthorn } from './frosthorn.js';
import { upgradeMonsterForgedPart1Entry } from './mastercraftPart1.js';
import { upgradeMonsterForgedPart2Entry } from './mastercraftPart2.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { MONSTER_FORGED_ARMOR_SPECS } from './armorSpecs.js';
import {
  MONSTER_GARMENT_MATERIAL_KEYS,
  MONSTER_WEAPON_MATERIAL_KEYS,
  NINE_CANONICAL_POLITY_IDS,
  buildMonsterGarmentMeta,
  buildMonsterWeaponAttachment,
  buildRouteCHybridRenderHints,
  createGearInteractionSocket,
  createMonsterGearIconRecipe,
  createMonsterGearVoxelBudget,
  makeGearAabbCollider,
} from './monsterForgeHelpers.js';
import {
  buildMonsterForgedGearVisual,
  measureMonsterForgedGearSculpt,
} from './monsterVoxelMesher.js';
import { MONSTER_FORGED_WEAPON_SPECS } from './weaponSpecs.js';

export const PACK_ID = 'pack_c6_mh_monster_forged_gear';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

export const WEAPON_ARCHETYPES = Object.freeze([
  'warhammer',
  'greatsword',
  'katana',
  'greatshield',
  'lance',
  'twin_blades',
  'arcane_staff',
  'composite_bow',
]);

export const TWENTY_FOUR_SOURCE_MONSTERS = Object.freeze(
  MONSTER_FORGED_WEAPON_SPECS.map((s) => s.monsterForgeMeta.sourceMonsterSlug)
);

function materializeMonsterGearEntry(spec) {
  const sharedMaterialKeys =
    spec.category === 'garment'
      ? MONSTER_GARMENT_MATERIAL_KEYS
      : MONSTER_WEAPON_MATERIAL_KEYS;
  const measured = measureMonsterForgedGearSculpt(spec, sharedMaterialKeys);
  const bounds = measured.bounds;

  const budget = createMonsterGearVoxelBudget({
    category: spec.category,
    declaredPrimitives: measured.primitiveCount,
    declaredVertices: measured.vertexCount,
    voxelSizeMeters: spec.voxelSizeMeters,
  });

  const iconRecipe = createMonsterGearIconRecipe(spec.id, {
    category: spec.category,
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  let attachmentProfile = null;
  let gripSockets = null;
  let colliders;
  let interactionSockets;
  let garmentMeta = null;
  let hybridRenderHints = null;

  if (spec.category === 'weapon_tool') {
    const built = buildMonsterWeaponAttachment({
      id: spec.id,
      bounds,
      ...spec.attachment,
    });
    attachmentProfile = built.attachmentProfile;
    gripSockets = built.gripSockets;
    colliders = built.colliders;
    interactionSockets = built.interactionSockets;
  } else {
    colliders = Object.freeze([
      makeGearAabbCollider(`${spec.id}_col_main`, spec.id, bounds, 'monster_armor_solid'),
    ]);
    interactionSockets = Object.freeze([
      createGearInteractionSocket({
        id: `${spec.id}_sock_equip`,
        entityId: spec.id,
        actionId: 'equip_monster_forged_garment',
        contactPos: {
          x: 0,
          y: Math.round((bounds.max.y - bounds.min.y) * 500) / 1000,
          z: 0,
        },
        actorAnchor: 'hand.R',
      }),
      createGearInteractionSocket({
        id: `${spec.id}_sock_appraise`,
        entityId: spec.id,
        actionId: 'appraise_monster_forged_gear',
        contactPos: {
          x: 0,
          y: Math.round((bounds.max.y - bounds.min.y) * 500) / 1000,
          z: 0,
        },
        approachOffset: { x: 0, y: 0.15, z: 0.55 },
        actorAnchor: 'feet',
      }),
    ]);
    garmentMeta = buildMonsterGarmentMeta({
      ...spec.garmentSpec,
      iconRecipe,
    });
    hybridRenderHints = buildRouteCHybridRenderHints(spec.hybridHintsSpec);
  }

  const dnd = spec.dndEquipment;
  const equipmentMeta = Object.freeze({
    polityId: spec.polityId,
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    handedness: dnd.handedness,
    damageDice: dnd.damageDice || null,
    damageType: dnd.damageType || null,
    rangeMeters: dnd.rangeMeters || null,
    acBonus: dnd.acBonus ?? 0,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const buildSpec = Object.freeze({
    id: spec.id,
    category: spec.category,
    polityId: spec.polityId,
    sculptKind: spec.sculptKind,
    voxelSizeMeters: spec.voxelSizeMeters,
    sharedMaterialKeys,
    palette: Object.freeze({ ...spec.palette }),
    budget,
    monsterForgeMeta: spec.monsterForgeMeta,
    hybridRenderHints,
  });

  const descriptor = {
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: spec.category,
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    tags: Object.freeze([...spec.tags]),
    monsterForgeMeta: spec.monsterForgeMeta,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    equipmentMeta,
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
        requiredGuildPlateRank: dnd.requiredGuildPlateRank,
        appraisalDifficultyDc: dnd.appraisalDc,
        requiresTrueSightEye: false,
        unidentifiedMask: {
          maskedNameZh: dnd.maskedNameZh,
          maskedLoreZh: '带有魔物骨鳞锻痕与猎人火漆印记，经公会铁匠查验即可辨明素材出处。',
          apparentRarity: 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '魔物素材余温未散，重心沉实趁手',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: dnd.enchantmentBonus >= 3 ? 'very_rare' : 'rare',
          trueStats: {
            polityId: spec.polityId,
            sourceMonsterSlug: spec.monsterForgeMeta.sourceMonsterSlug,
            weaponArchetype: spec.monsterForgeMeta.weaponArchetype,
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice || null,
            damageType: dnd.damageType || null,
            acBonus: dnd.acBonus ?? 0,
            enchantmentBonus: dnd.enchantmentBonus,
            buyPrice: dnd.buyPrice,
            sellPrice: dnd.sellPrice,
            weightKg: dnd.weightKg,
          },
          passivePowers: [...dnd.passivePowers],
          otherworldInscriptionZh: dnd.inscriptionZh,
        },
      });
      inst.polityId = spec.polityId;
      inst.monsterForgeMeta = spec.monsterForgeMeta;
      inst.equipmentMeta = equipmentMeta;
      if (attachmentProfile) {
        inst.attachmentProfile = attachmentProfile;
        inst.gripSockets = gripSockets;
      }
      if (garmentMeta) {
        inst.garmentMeta = garmentMeta;
        inst.hybridRenderHints = hybridRenderHints;
      }
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildMonsterForgedGearVisual(buildSpec, ctx);
    },
  };

  if (attachmentProfile) {
    descriptor.attachmentProfile = attachmentProfile;
    descriptor.gripSockets = gripSockets;
  }
  if (garmentMeta) {
    descriptor.garmentMeta = garmentMeta;
    descriptor.hybridRenderHints = hybridRenderHints;
  }

  return Object.freeze(descriptor);
}

export const MONSTER_WEAPON_ENTRIES = Object.freeze(
  MONSTER_FORGED_WEAPON_SPECS.map((spec) => masterEntry(materializeMonsterGearEntry(spec)))
);

export const MONSTER_ARMOR_ENTRIES = Object.freeze(
  MONSTER_FORGED_ARMOR_SPECS.map((spec) => masterEntry(materializeMonsterGearEntry(spec)))
);

export const entries = Object.freeze([
  ...MONSTER_WEAPON_ENTRIES,
  ...MONSTER_ARMOR_ENTRIES,
]);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  craftTier: MASTER,
  domain: PACK_DOMAIN,
  polityIds: PACK_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries,
  async load(scope) {
    let disposed = false;
    const instances = Object.freeze(entries.map((entry) => entry.createInstance()));
    const dispose = () => {
      if (disposed) return;
      disposed = true;
    };
    if (scope && typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
    return Object.freeze({
      packId: PACK_ID,
      entries,
      instances,
      dispose,
    });
  },
  dispose() {},
});

export default pack;

function masterEntry(entry) {
  if (entry.id === 'c6_mhg_wep_frosthorn_greatsword') return upgrade(entry, frosthorn, 0.008, [59, 211, 19]);
  return upgradeMonsterForgedPart2Entry(upgradeMonsterForgedPart1Entry(entry));
}
