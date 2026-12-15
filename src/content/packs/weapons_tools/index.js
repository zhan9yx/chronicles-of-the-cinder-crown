/**
 * @file src/content/packs/weapons_tools/index.js
 * Track C C5-04 Isolated Polymorphic Asset Pack (Wave 13 Carbon-09 V3 Full-Pack 30/30):
 * pack_c2_weapons_tools_instruments (12 multi-civilization weapons & shields +
 * 12 daily artisan workshop tools + 6 playable ethnic musical instruments = 30 assets).
 */

import { CONTRACT_VERSION } from '../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../registry/PolymorphicBaseClasses.js';
import {
  C2_ORIGINAL_WEAPON_TOOL_SPECS,
  C5_EXPANSION_WEAPON_TOOL_SPECS,
  NINE_CANONICAL_POLITY_IDS,
  WEAPON_TOOL_INSTRUMENT_SPECS,
} from './catalogSpecs.js';
import { upgradePart1WeaponToolInstrumentEntry } from './mastercraftPart1.js';
import { upgradePart2WeaponToolInstrumentEntry } from './mastercraftPart2.js';
import {
  buildWeaponAttachmentAndSockets,
  createWeaponIconRecipe,
  createWeaponVoxelBudget,
} from './rigAndSocketHelpers.js';
import { buildWeaponToolInstrumentVisual } from './voxelWeaponBuilder.js';

export const PACK_ID = 'pack_c2_weapons_tools_instruments';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'weapons_tools';
export const PACK_POLITY_IDS = NINE_CANONICAL_POLITY_IDS;
export const PACK_BASE_CLASSES_USED = Object.freeze([
  'IsekaiRelicAndGuildArtifactBase',
]);

function materializeEntryDescriptor(spec) {
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });

  const {
    attachmentProfile,
    gripSockets,
    colliders,
    interactionSockets,
  } = buildWeaponAttachmentAndSockets({
    id: spec.id,
    bounds,
    ...spec.attachment,
  });

  const budget = createWeaponVoxelBudget({
    declaredPrimitives: spec.declaredPrimitives,
    declaredVertices: spec.declaredVertices,
    voxelSizeMeters: spec.voxelSizeMeters,
  });

  const iconRecipe = createWeaponIconRecipe(spec.id, {
    azimuthDeg: spec.azimuthDeg,
    elevationDeg: spec.elevationDeg,
    outputSizePx: 128,
    cameraFramingRatio: 0.86,
  });

  const dnd = spec.dndEquipment;
  const equipmentMeta = Object.freeze({
    polityId: spec.polityId,
    subGroup: spec.subGroup,
    equipmentSlot: dnd.equipmentSlot,
    itemClass: dnd.itemClass,
    handedness: dnd.handedness,
    damageDice: dnd.damageDice || null,
    versatileDamageDice: dnd.versatileDamageDice || null,
    damageType: dnd.damageType || null,
    rangeMeters: dnd.rangeMeters || null,
    acBonus: dnd.acBonus ?? 0,
    toolProfession: dnd.toolProfession || null,
    instrumentFamily: dnd.instrumentFamily || null,
    bardicPerformanceBonus: dnd.bardicPerformanceBonus ?? 0,
    enchantmentBonus: dnd.enchantmentBonus,
    buyPrice: dnd.buyPrice,
    sellPrice: dnd.sellPrice,
    weightKg: dnd.weightKg,
    requiredGuildPlateRank: dnd.requiredGuildPlateRank,
  });

  const buildSpec = Object.freeze({
    id: spec.id,
    subGroup: spec.subGroup,
    polityId: spec.polityId,
    sculptKind: spec.sculptKind,
    palette: Object.freeze({ ...spec.palette }),
    budget,
    attachmentProfile,
    gripSockets,
  });

  return Object.freeze({
    id: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'weapon_tool',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    polityId: spec.polityId,
    subGroup: spec.subGroup,
    tags: Object.freeze([...spec.tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    interactionSockets,
    attachmentProfile,
    gripSockets,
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
          maskedLoreZh:
            '器身覆有历战包浆与工坊火印封蜡，经冒险者公会军械师或鉴定术查验即可确认政体铭文与附魔阶位。',
          apparentRarity: 'uncommon',
          disguisedStats: {
            weightKg: dnd.weightKg,
            enchantmentBonus: 0,
            buyPrice: Math.round(dnd.buyPrice * 0.5),
            sellPrice: Math.round(dnd.sellPrice * 0.5),
          },
          suspiciousAuraHintZh: '握持重心精准贴合掌骨，隐约传来锻纹共鸣',
        },
        revealedTrueState: {
          trueNameZh: spec.name,
          trueLoreZh: spec.lore,
          alignmentAspect: 'blessed',
          trueRarity: dnd.enchantmentBonus >= 3 ? 'very_rare' : 'rare',
          trueStats: {
            polityId: spec.polityId,
            subGroup: spec.subGroup,
            equipmentSlot: dnd.equipmentSlot,
            handedness: dnd.handedness,
            damageDice: dnd.damageDice || null,
            versatileDamageDice: dnd.versatileDamageDice || null,
            damageType: dnd.damageType || null,
            acBonus: dnd.acBonus ?? 0,
            toolProfession: dnd.toolProfession || null,
            instrumentFamily: dnd.instrumentFamily || null,
            bardicPerformanceBonus: dnd.bardicPerformanceBonus ?? 0,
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
      inst.subGroup = spec.subGroup;
      inst.attachmentProfile = attachmentProfile;
      inst.gripSockets = gripSockets;
      inst.equipmentMeta = equipmentMeta;
      return inst;
    },
    buildVisual(ctx = {}) {
      return buildWeaponToolInstrumentVisual(buildSpec, ctx);
    },
  });
}

export const entries = Object.freeze(
  WEAPON_TOOL_INSTRUMENT_SPECS.map((spec) =>
    upgradePart2WeaponToolInstrumentEntry(
      upgradePart1WeaponToolInstrumentEntry(materializeEntryDescriptor(spec))
    )
  )
);

export const WEAPON_AND_SHIELD_ENTRIES = Object.freeze(
  entries.filter((e) => e.subGroup === 'weapons_shields')
);
export const ARTISAN_TOOL_ENTRIES = Object.freeze(
  entries.filter((e) => e.subGroup === 'artisan_tools')
);
export const MUSICAL_INSTRUMENT_ENTRIES = Object.freeze(
  entries.filter((e) => e.subGroup === 'musical_instruments')
);
export const C2_REWORKED_ENTRIES = Object.freeze(
  entries.slice(0, C2_ORIGINAL_WEAPON_TOOL_SPECS.length)
);
export const C5_EXPANSION_ENTRIES = Object.freeze(
  entries.slice(
    C2_ORIGINAL_WEAPON_TOOL_SPECS.length,
    C2_ORIGINAL_WEAPON_TOOL_SPECS.length + C5_EXPANSION_WEAPON_TOOL_SPECS.length
  )
);

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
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
