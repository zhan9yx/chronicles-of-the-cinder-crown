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
import { applyPhase2Pack } from '../phase2Wire.js';
import * as _p3Mod0 from './p3w_copperanvil_runic_warhammer.js';
import * as _p3Mod1 from './p3w_emeraldbough_heartwood_longbow.js';
import * as _p3Mod2 from './p3w_greyharbor_brass_guard_cutlass.js';
import * as _p3Mod3 from './p3w_inst_clockwork_polyphonic_hurdy_gurdy.js';
import * as _p3Mod4 from './p3w_inst_copperanvil_brass_dulcimer.js';
import * as _p3Mod5 from './p3w_inst_emeraldbough_willow_harp.js';
import * as _p3Mod6 from './p3w_inst_greyharbor_pearl_concertina.js';
import * as _p3Mod7 from './p3w_inst_pearwood_twelve_string_lute.js';
import * as _p3Mod8 from './p3w_inst_steppe_carved_morin_khuur.js';
import * as _p3Mod9 from './p3w_ironthorn_bastion_tower_pavise.js';
import * as _p3Mod10 from './p3w_morningstar_fluted_longsword.js';
import * as _p3Mod11 from './p3w_steppe_horn_cavalry_recurve_bow.js';
import * as _p3Mod12 from './p3w_tool_blast_furnace_smith_hammer.js';
import * as _p3Mod13 from './p3w_tool_brocade_loom_shuttle_shears.js';
import * as _p3Mod14 from './p3w_tool_dungeon_chef_butcher_cleaver.js';
import * as _p3Mod15 from './p3w_tool_mistfen_jade_pestle_alembic.js';
import * as _p3Mod16 from './p3w_tool_mithril_tip_mining_pickaxe.js';
import * as _p3Mod17 from './p3w_tool_pelagic_bamboo_angler_rod.js';
import * as _p3Mod18 from './p3w_shd_greyharbor_compass_brass_buckler.js';
import * as _p3Mod19 from './p3w_tool_apothecary_brass_herb_shears.js';
import * as _p3Mod20 from './p3w_tool_baker_carved_oak_oven_peel.js';
import * as _p3Mod21 from './p3w_tool_clockmaker_archimedes_hand_drill.js';
import * as _p3Mod22 from './p3w_tool_forgesmith_tongs_crosspeen_set.js';
import * as _p3Mod23 from './p3w_tool_joiner_tension_frame_saw.js';
import * as _p3Mod24 from './p3w_tool_prospector_compass_geode_pick.js';
import * as _p3Mod25 from './p3w_wep_astral_starchart_scribe_rapier.js';
import * as _p3Mod26 from './p3w_wep_emerald_twin_crescent_glaive.js';
import * as _p3Mod27 from './p3w_wep_ironthorn_bearded_breach_axe.js';
import * as _p3Mod28 from './p3w_wep_morningstar_flanged_sun_mace.js';
import * as _p3Mod29 from './p3w_wep_steppe_wolfhead_recurved_chakram_whip.js';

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

const _phase2BasePack = Object.freeze({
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

const _PHASE2_OVERRIDES = Object.freeze({
  c2_wep_copperanvil_runic_warhammer: Object.freeze({ mod: _p3Mod0, vs: 0.008, span: Object.freeze([64, 160, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.212, y: 0.0, z: -0.092 }), max: Object.freeze({ x: 0.212, y: 1.248, z: 0.092 }) }) }),
  c2_wep_emeraldbough_heartwood_longbow: Object.freeze({ mod: _p3Mod1, vs: 0.008, span: Object.freeze([64, 196, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1, y: 0.0, z: -0.032 }), max: Object.freeze({ x: 0.1, y: 1.52, z: 0.032 }) }) }),
  c2_wep_greyharbor_brass_guard_cutlass: Object.freeze({ mod: _p3Mod2, vs: 0.008, span: Object.freeze([38, 114, 22]), bounds: Object.freeze({ min: Object.freeze({ x: -0.092, y: 0.0, z: -0.064 }), max: Object.freeze({ x: 0.092, y: 0.896, z: 0.064 }) }) }),
  c2_wep_inst_clockwork_polyphonic_hurdy_gurdy: Object.freeze({ mod: _p3Mod3, vs: 0.006, span: Object.freeze([128, 44, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.339, y: 0.0, z: -0.123 }), max: Object.freeze({ x: 0.339, y: 0.18, z: 0.123 }) }) }),
  c2_wep_inst_copperanvil_brass_dulcimer: Object.freeze({ mod: _p3Mod4, vs: 0.008, span: Object.freeze([96, 28, 52]), bounds: Object.freeze({ min: Object.freeze({ x: -0.348, y: 0.0, z: -0.164 }), max: Object.freeze({ x: 0.348, y: 0.144, z: 0.164 }) }) }),
  c2_wep_inst_emeraldbough_willow_harp: Object.freeze({ mod: _p3Mod5, vs: 0.008, span: Object.freeze([72, 124, 26]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2, y: 0.0, z: -0.06 }), max: Object.freeze({ x: 0.2, y: 0.96, z: 0.06 }) }) }),
  c2_wep_inst_greyharbor_pearl_concertina: Object.freeze({ mod: _p3Mod6, vs: 0.006, span: Object.freeze([54, 36, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.111 }), max: Object.freeze({ x: 0.144, y: 0.198, z: 0.111 }) }) }),
  c2_wep_inst_pearwood_twelve_string_lute: Object.freeze({ mod: _p3Mod7, vs: 0.006, span: Object.freeze([140, 38, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.357, y: 0.0, z: -0.147 }), max: Object.freeze({ x: 0.357, y: 0.156, z: 0.147 }) }) }),
  c2_wep_inst_steppe_carved_morin_khuur: Object.freeze({ mod: _p3Mod8, vs: 0.008, span: Object.freeze([60, 136, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.152, y: 0.0, z: -0.072 }), max: Object.freeze({ x: 0.152, y: 1.056, z: 0.072 }) }) }),
  c2_wep_ironthorn_bastion_tower_pavise: Object.freeze({ mod: _p3Mod9, vs: 0.009, span: Object.freeze([68, 136, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2655, y: 0.0, z: -0.081 }), max: Object.freeze({ x: 0.2655, y: 1.197, z: 0.081 }) }) }),
  c2_wep_morningstar_fluted_longsword: Object.freeze({ mod: _p3Mod10, vs: 0.008, span: Object.freeze([40, 144, 14]), bounds: Object.freeze({ min: Object.freeze({ x: -0.148, y: 0.0, z: -0.036 }), max: Object.freeze({ x: 0.148, y: 1.136, z: 0.036 }) }) }),
  c2_wep_steppe_horn_cavalry_recurve_bow: Object.freeze({ mod: _p3Mod11, vs: 0.007, span: Object.freeze([52, 166, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1015, y: 0.0, z: -0.0245 }), max: Object.freeze({ x: 0.1015, y: 1.155, z: 0.0245 }) }) }),
  c2_wep_tool_blast_furnace_smith_hammer: Object.freeze({ mod: _p3Mod12, vs: 0.006, span: Object.freeze([44, 76, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.105, y: 0.0, z: -0.045 }), max: Object.freeze({ x: 0.105, y: 0.426, z: 0.045 }) }) }),
  c2_wep_tool_brocade_loom_shuttle_shears: Object.freeze({ mod: _p3Mod13, vs: 0.005, span: Object.freeze([88, 24, 58]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2, y: 0.0, z: -0.1075 }), max: Object.freeze({ x: 0.2, y: 0.065, z: 0.1075 }) }) }),
  c2_wep_tool_dungeon_chef_butcher_cleaver: Object.freeze({ mod: _p3Mod14, vs: 0.006, span: Object.freeze([30, 74, 12]), bounds: Object.freeze({ min: Object.freeze({ x: -0.063, y: 0.0, z: -0.018 }), max: Object.freeze({ x: 0.063, y: 0.42, z: 0.018 }) }) }),
  c2_wep_tool_mistfen_jade_pestle_alembic: Object.freeze({ mod: _p3Mod15, vs: 0.005, span: Object.freeze([76, 60, 38]), bounds: Object.freeze({ min: Object.freeze({ x: -0.1575, y: 0.0, z: -0.0725 }), max: Object.freeze({ x: 0.1575, y: 0.275, z: 0.0725 }) }) }),
  c2_wep_tool_mithril_tip_mining_pickaxe: Object.freeze({ mod: _p3Mod16, vs: 0.008, span: Object.freeze([76, 120, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.304, y: 0.0, z: -0.052 }), max: Object.freeze({ x: 0.304, y: 0.928, z: 0.052 }) }) }),
  c2_wep_tool_pelagic_bamboo_angler_rod: Object.freeze({ mod: _p3Mod17, vs: 0.008, span: Object.freeze([64, 200, 24]), bounds: Object.freeze({ min: Object.freeze({ x: -0.144, y: 0.0, z: -0.052 }), max: Object.freeze({ x: 0.144, y: 1.552, z: 0.052 }) }) }),
  c5_wt_shd_greyharbor_compass_brass_buckler: Object.freeze({ mod: _p3Mod18, vs: 0.008, span: Object.freeze([56, 56, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.204, y: 0.0, z: -0.052 }), max: Object.freeze({ x: 0.204, y: 0.408, z: 0.052 }) }) }),
  c5_wt_tool_apothecary_brass_herb_shears: Object.freeze({ mod: _p3Mod19, vs: 0.005, span: Object.freeze([64, 12, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.145, y: 0.0, z: -0.0725 }), max: Object.freeze({ x: 0.145, y: 0.04, z: 0.0725 }) }) }),
  c5_wt_tool_baker_carved_oak_oven_peel: Object.freeze({ mod: _p3Mod20, vs: 0.008, span: Object.freeze([56, 152, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.18, y: 0.0, z: -0.024 }), max: Object.freeze({ x: 0.18, y: 1.2, z: 0.024 }) }) }),
  c5_wt_tool_clockmaker_archimedes_hand_drill: Object.freeze({ mod: _p3Mod21, vs: 0.005, span: Object.freeze([28, 92, 28]), bounds: Object.freeze({ min: Object.freeze({ x: -0.0375, y: 0.0, z: -0.0375 }), max: Object.freeze({ x: 0.0375, y: 0.435, z: 0.0375 }) }) }),
  c5_wt_tool_forgesmith_tongs_crosspeen_set: Object.freeze({ mod: _p3Mod22, vs: 0.008, span: Object.freeze([68, 16, 54]), bounds: Object.freeze({ min: Object.freeze({ x: -0.184, y: 0.0, z: -0.14 }), max: Object.freeze({ x: 0.184, y: 0.072, z: 0.14 }) }) }),
  c5_wt_tool_joiner_tension_frame_saw: Object.freeze({ mod: _p3Mod23, vs: 0.006, span: Object.freeze([114, 62, 14]), bounds: Object.freeze({ min: Object.freeze({ x: -0.324, y: 0.0, z: -0.021 }), max: Object.freeze({ x: 0.324, y: 0.348, z: 0.021 }) }) }),
  c5_wt_tool_prospector_compass_geode_pick: Object.freeze({ mod: _p3Mod24, vs: 0.006, span: Object.freeze([44, 72, 20]), bounds: Object.freeze({ min: Object.freeze({ x: -0.111, y: 0.0, z: -0.027 }), max: Object.freeze({ x: 0.111, y: 0.414, z: 0.027 }) }) }),
  c5_wt_wep_astral_starchart_scribe_rapier: Object.freeze({ mod: _p3Mod25, vs: 0.008, span: Object.freeze([44, 160, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.136, y: 0.0, z: -0.076 }), max: Object.freeze({ x: 0.136, y: 1.2, z: 0.076 }) }) }),
  c5_wt_wep_emerald_twin_crescent_glaive: Object.freeze({ mod: _p3Mod26, vs: 0.01, span: Object.freeze([46, 194, 12]), bounds: Object.freeze({ min: Object.freeze({ x: -0.16, y: 0.0, z: -0.03 }), max: Object.freeze({ x: 0.16, y: 1.91, z: 0.03 }) }) }),
  c5_wt_wep_ironthorn_bearded_breach_axe: Object.freeze({ mod: _p3Mod27, vs: 0.008, span: Object.freeze([64, 176, 16]), bounds: Object.freeze({ min: Object.freeze({ x: -0.196, y: 0.0, z: -0.044 }), max: Object.freeze({ x: 0.196, y: 1.384, z: 0.044 }) }) }),
  c5_wt_wep_morningstar_flanged_sun_mace: Object.freeze({ mod: _p3Mod28, vs: 0.006, span: Object.freeze([36, 128, 36]), bounds: Object.freeze({ min: Object.freeze({ x: -0.093, y: 0.0, z: -0.081 }), max: Object.freeze({ x: 0.093, y: 0.738, z: 0.081 }) }) }),
  c5_wt_wep_steppe_wolfhead_recurved_chakram_whip: Object.freeze({ mod: _p3Mod29, vs: 0.007, span: Object.freeze([76, 18, 56]), bounds: Object.freeze({ min: Object.freeze({ x: -0.2275, y: 0.0, z: -0.1225 }), max: Object.freeze({ x: 0.2275, y: 0.077, z: 0.1225 }) }) }),
});
export const pack = applyPhase2Pack(_phase2BasePack, _PHASE2_OVERRIDES);

export default pack;
