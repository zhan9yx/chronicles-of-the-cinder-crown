/**
 * @file src/rules/expansions/SurfaceRules.js
 * Pure elemental surface reaction tables and context-aware lookup helpers.
 * Zero imports and zero runtime side effects so domain, rules, and combat
 * callers can query surface transitions without pulling in heavy catalogs.
 *
 * Context semantics:
 * - 'combat' (default): The 21 tactical elemental surface combos (with full
 *   frozen `combo` descriptors) plus extinguishing burning surfaces via water
 *   or rain (`remove: true, combo: null`).
 * - 'hazard': Legacy barrel/urn detonation semantics preserved from
 *   `checkBarrelDetonation`: `frost_urn` / `cold` removes exact `fire`
 *   surfaces; `fire` / `heat` turns `oil` and `grease` into `fire`
 *   (`combo: null`, not `oil_inferno`).
 * - 'weather': Rain or water extinguishes `fire`, `raging_fire`, and
 *   `oil_inferno` (`remove: true, combo: null`).
 * - 'world': Non-combat contact reaction proposals (`combo: null`, no combat
 *   damage dice): water/rain extinguishes burning surfaces (priority 100);
 *   heat/fire ignites flammables and melts ice/frozen blood; cold freezes
 *   water and blood.
 */

const SURFACE_ICON_KEYS = Object.freeze({
  FIREBALL: 'icon_fireball',
  FROST: 'icon_frost',
  LIGHTNING: 'icon_lightning',
  HEAL: 'icon_heal',
  MISTY: 'icon_misty'
});

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const LOOKUP_ALLOWED_KEYS = new Set(['surface', 'trigger', 'context']);

export const SURFACE_REACTION_CONTEXTS = Object.freeze(['combat', 'hazard', 'weather', 'world']);
const VALID_CONTEXT_SET = new Set(SURFACE_REACTION_CONTEXTS);

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

/**
 * Environmental Surface Alchemy Matrix
 * Canonical 6 Core Reactions + Tactical Secondary Chain Transitions:
 *  - web + Fire -> raging_fire
 *  - water + Cold -> slippery_ice
 *  - ice + Fire -> steam_cloud
 *  - water + Lightning -> electrified_water
 *  - grease + Fire -> oil_inferno
 *  - blood + Cold -> frozen_blood
 */
export const ELEMENTAL_SURFACE_COMBOS = Object.freeze({
  'web+Fire': Object.freeze({
    id: 'combo_web_fire',
    fromSurface: 'web',
    triggerDamageType: 'Fire',
    resultSurface: 'raging_fire',
    nextSurfaceType: 'raging_fire',
    surfaceType: 'raging_fire',
    name: '蛛网爆燃：狂暴火海',
    burstDamageFormula: '2d4',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xff4500,
    icon: SURFACE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：易燃蛛网遇火瞬间轰燃，化作 2d4 狂暴火海吞没被困敌群！'
  }),

  'water+Cold': Object.freeze({
    id: 'combo_water_cold',
    fromSurface: 'water',
    triggerDamageType: 'Cold',
    resultSurface: 'slippery_ice',
    nextSurfaceType: 'slippery_ice',
    surfaceType: 'slippery_ice',
    name: '极寒凝结：滑倒冰面',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: 'Cold',
    applyCondition: 'prone',
    saveAbility: 'DEX',
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 4,
    colorHex: 0x90e0ef,
    icon: SURFACE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：寒霜法术掠过积水，瞬间冻结成光滑冰面，立足不稳者当场滑倒！'
  }),

  'ice+Fire': Object.freeze({
    id: 'combo_ice_fire',
    fromSurface: 'ice',
    triggerDamageType: 'Fire',
    resultSurface: 'steam_cloud',
    nextSurfaceType: 'steam_cloud',
    surfaceType: 'steam_cloud',
    name: '冰火汽化：滚烫蒸汽云',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: null,
    applyCondition: 'wet',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: true,
    durationTurns: 3,
    colorHex: 0xcbd5e1,
    icon: SURFACE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    logText: '元素连锁：烈焰炙烤坚冰骤然升腾起浓密蒸汽云，遮蔽视线并浸湿区域内生物！'
  }),

  'slippery_ice+Fire': Object.freeze({
    id: 'combo_slippery_ice_fire',
    fromSurface: 'slippery_ice',
    triggerDamageType: 'Fire',
    resultSurface: 'steam_cloud',
    nextSurfaceType: 'steam_cloud',
    surfaceType: 'steam_cloud',
    name: '冰面汽化：滚烫蒸汽云',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: null,
    applyCondition: 'wet',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: true,
    durationTurns: 3,
    colorHex: 0xcbd5e1,
    icon: SURFACE_ICON_KEYS.MISTY,
    vfxKind: 'misty_step',
    logText: '元素连锁：滑倒冰面遇火急速融化升腾为滚烫蒸汽云，遮蔽远程视线并施加潮湿状态！'
  }),

  'water+Lightning': Object.freeze({
    id: 'combo_water_lightning',
    fromSurface: 'water',
    triggerDamageType: 'Lightning',
    resultSurface: 'electrified_water',
    nextSurfaceType: 'electrified_water',
    surfaceType: 'electrified_water',
    name: '雷霆导电：高压麻痹水域',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Lightning',
    applyCondition: 'paralyzed',
    secondaryCondition: 'shocked_no_reaction',
    saveAbility: 'CON',
    paralysisSaveDC: 13,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0x38bdf8,
    icon: SURFACE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    logText: '元素连锁：高压雷电贯入水洼，整片积水化作跳跃电弧，电击传导令体质豁免失败者陷入麻痹！'
  }),

  'grease+Fire': Object.freeze({
    id: 'combo_grease_fire',
    fromSurface: 'grease',
    triggerDamageType: 'Fire',
    resultSurface: 'oil_inferno',
    nextSurfaceType: 'oil_inferno',
    surfaceType: 'oil_inferno',
    name: '黑油轰燃：炼狱油火海',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xf97316,
    icon: SURFACE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：黏稠黑油遇火轰然爆裂，化作灼热炼狱油火海，爆发 2d6 烈焰冲击！'
  }),

  'blood+Cold': Object.freeze({
    id: 'combo_blood_cold',
    fromSurface: 'blood',
    triggerDamageType: 'Cold',
    resultSurface: 'frozen_blood',
    nextSurfaceType: 'frozen_blood',
    surfaceType: 'frozen_blood',
    name: '霜凝血泊：冻血冰面',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: 'Cold',
    applyCondition: 'prone',
    saveAbility: 'DEX',
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 4,
    colorHex: 0x9f1239,
    icon: SURFACE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：凛冽寒气将战场血泊冻结为猩红冻血冰面，踏足者极易滑倒摔伤！'
  }),

  'entangling_vines+Fire': Object.freeze({
    id: 'combo_vines_fire',
    fromSurface: 'entangling_vines',
    triggerDamageType: 'Fire',
    resultSurface: 'raging_fire',
    nextSurfaceType: 'raging_fire',
    surfaceType: 'raging_fire',
    name: '枯藤引火：狂暴火海',
    burstDamageFormula: '2d4',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xff4500,
    icon: SURFACE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：纠缠藤蔓遇火猛烈燃烧，化作狂暴火海炙烤区域内一切目标！'
  }),

  'steam_cloud+Lightning': Object.freeze({
    id: 'combo_steam_lightning',
    fromSurface: 'steam_cloud',
    triggerDamageType: 'Lightning',
    resultSurface: 'electrified_water',
    nextSurfaceType: 'electrified_water',
    surfaceType: 'electrified_water',
    name: '雷击水雾：带电水幕',
    burstDamageFormula: '2d4',
    tickDamageFormula: '2d4',
    damageType: 'Lightning',
    applyCondition: 'shocked_no_reaction',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x38bdf8,
    icon: SURFACE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    logText: '元素连锁：闪电贯穿潮湿蒸汽云，电离凝结为高压带电积水！'
  }),

  'frozen_blood+Fire': Object.freeze({
    id: 'combo_frozen_blood_fire',
    fromSurface: 'frozen_blood',
    triggerDamageType: 'Fire',
    resultSurface: 'blood',
    nextSurfaceType: 'blood',
    surfaceType: 'blood',
    name: '烈焰融血：血泊复现',
    burstDamageFormula: null,
    tickDamageFormula: null,
    damageType: null,
    applyCondition: null,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0x7f1d1d,
    icon: SURFACE_ICON_KEYS.FIREBALL,
    vfxKind: 'firebolt',
    logText: '元素连锁：火焰融化冻血冰层，地表重新化为湿滑血泊。'
  }),

  'rain+Lightning': Object.freeze({
    id: 'combo_rain_lightning',
    fromSurface: 'rain',
    triggerDamageType: 'Lightning',
    resultSurface: 'electrified_water',
    nextSurfaceType: 'electrified_water',
    surfaceType: 'electrified_water',
    name: '雨幕导雷：高压麻痹水网',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Lightning',
    applyCondition: 'paralyzed',
    secondaryCondition: 'shocked_no_reaction',
    saveAbility: 'CON',
    paralysisSaveDC: 13,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0x38bdf8,
    icon: SURFACE_ICON_KEYS.LIGHTNING,
    vfxKind: 'thunderwave',
    logText: '元素连锁：瓢泼降雨与雷电交汇导电，落雷区积水瞬间化为高压麻痹水网！'
  }),

  'pine_resin+Fire': Object.freeze({
    id: 'combo_pine_resin_fire',
    fromSurface: 'pine_resin',
    triggerDamageType: 'Fire',
    resultSurface: 'oil_inferno',
    nextSurfaceType: 'oil_inferno',
    surfaceType: 'oil_inferno',
    name: '松脂爆燃：炼狱火海',
    burstDamageFormula: '3d6',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xf97316,
    icon: SURFACE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：高挥发松脂火油遇火剧烈轰爆，化作席卷战场的炼狱火海，爆发 3d6 炽焰伤害！'
  }),

  'oil+Fire': Object.freeze({
    id: 'combo_oil_fire',
    fromSurface: 'oil',
    triggerDamageType: 'Fire',
    resultSurface: 'oil_inferno',
    nextSurfaceType: 'oil_inferno',
    surfaceType: 'oil_inferno',
    name: '火油爆燃：炼狱火海',
    burstDamageFormula: '2d6',
    tickDamageFormula: '2d4',
    damageType: 'Fire',
    applyCondition: 'burning',
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xf97316,
    icon: SURFACE_ICON_KEYS.FIREBALL,
    vfxKind: 'fireball',
    logText: '元素连锁：重质火油遇火轰然爆燃，化作灼热炼狱油火海，爆发 2d6 烈焰冲击！'
  }),

  'ice+Bludgeoning': Object.freeze({
    id: 'combo_ice_bludgeoning',
    fromSurface: 'ice',
    triggerDamageType: 'Bludgeoning',
    resultSurface: 'shattered_ice',
    nextSurfaceType: 'shattered_ice',
    surfaceType: 'shattered_ice',
    name: '重锤碎冰：裂甲冰暴',
    burstDamageFormula: '2d6',
    tickDamageFormula: '1d4',
    damageType: 'Cold',
    applyCondition: 'sundered_armor',
    acPenalty: -2,
    bonusPoiseBreak: 12,
    saveAbility: null,
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x67e8f9,
    icon: SURFACE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：重锤钝击轰碎凝霜冰层，飞溅冰凌造成 2d6 伤害并震裂敌军甲胄（护甲等级降低 2 点）！'
  }),

  'slippery_ice+Bludgeoning': Object.freeze({
    id: 'combo_slippery_ice_bludgeoning',
    fromSurface: 'slippery_ice',
    triggerDamageType: 'Bludgeoning',
    resultSurface: 'shattered_ice',
    nextSurfaceType: 'shattered_ice',
    surfaceType: 'shattered_ice',
    name: '重锤碎冰：裂甲冰暴',
    burstDamageFormula: '2d6',
    tickDamageFormula: '1d4',
    damageType: 'Cold',
    applyCondition: 'sundered_armor',
    acPenalty: -2,
    bonusPoiseBreak: 12,
    saveAbility: null,
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x67e8f9,
    icon: SURFACE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：沉重钝击砸崩滑倒冰面，冰碴四溅造成 2d6 伤害并令敌群陷入破甲（护甲等级降低 2 点）！'
  }),

  'frozen_blood+Bludgeoning': Object.freeze({
    id: 'combo_frozen_blood_bludgeoning',
    fromSurface: 'frozen_blood',
    triggerDamageType: 'Bludgeoning',
    resultSurface: 'shattered_ice',
    nextSurfaceType: 'shattered_ice',
    surfaceType: 'shattered_ice',
    name: '重锤碎血冰：裂甲冰暴',
    burstDamageFormula: '2d6',
    tickDamageFormula: '1d4',
    damageType: 'Cold',
    applyCondition: 'sundered_armor',
    acPenalty: -2,
    bonusPoiseBreak: 12,
    saveAbility: null,
    difficultTerrain: true,
    obscuresVision: false,
    durationTurns: 2,
    colorHex: 0x67e8f9,
    icon: SURFACE_ICON_KEYS.FROST,
    vfxKind: 'frost',
    logText: '元素连锁：重锤轰碎冻血冰面，猩红冰刺迸裂并击穿目标护甲（护甲等级降低 2 点）！'
  }),

  'necrotic_miasma+Radiant': Object.freeze({
    id: 'combo_miasma_radiant',
    fromSurface: 'necrotic_miasma',
    triggerDamageType: 'Radiant',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣光破瘴：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: SURFACE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：光耀圣焰点燃死灵毒瘴，引发净化圣炎反噬并化作神圣涤罪净土，对敌军造成 3d6 光耀焚烧并治愈净化圈内友军！'
  }),

  'necrotic_miasma+Thunder': Object.freeze({
    id: 'combo_miasma_sacred_bell',
    fromSurface: 'necrotic_miasma',
    triggerDamageType: 'Thunder',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '梵钟震瘴：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: SURFACE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：圣钟轰鸣震碎死灵瘴气，引发净化圣炎反噬并化作神圣涤罪净土，反噬邪祟并涤清友军负面侵蚀！'
  }),

  'poison_cloud+Radiant': Object.freeze({
    id: 'combo_poison_radiant',
    fromSurface: 'poison_cloud',
    triggerDamageType: 'Radiant',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣焰焚毒：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: SURFACE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：光耀圣焰焚尽百草毒雾，引发净化圣炎反噬并化作神圣涤罪净土，灼伤敌群并治愈友军！'
  }),

  'deathfog+Radiant': Object.freeze({
    id: 'combo_deathfog_radiant',
    fromSurface: 'deathfog',
    triggerDamageType: 'Radiant',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣光涤冥雾：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: SURFACE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：璀璨圣光驱散冥钟死雾，爆发净化圣炎反噬并化作神圣涤罪净土，重创亡灵敌军并恢复友军生机！'
  }),

  'deathfog+Thunder': Object.freeze({
    id: 'combo_deathfog_bell',
    fromSurface: 'deathfog',
    triggerDamageType: 'Thunder',
    resultSurface: 'consecrated_ground',
    nextSurfaceType: 'consecrated_ground',
    surfaceType: 'consecrated_ground',
    name: '圣钟破冥雾：净化圣炎反噬',
    burstDamageFormula: '3d6',
    allyHealFormula: '1d8+3',
    tickDamageFormula: null,
    damageType: 'Radiant',
    applyCondition: null,
    cleansesConditions: Object.freeze(['poisoned', 'blighted_soul_chill']),
    purifyingBacklash: true,
    saveAbility: null,
    difficultTerrain: false,
    obscuresVision: false,
    durationTurns: 3,
    colorHex: 0xfbbf24,
    icon: SURFACE_ICON_KEYS.HEAL,
    vfxKind: 'sacred_flame',
    logText: '元素连锁：梵钟音律震散冥钟死雾，爆发净化圣炎反噬并化作神圣涤罪净土！'
  })
});

function normalizeDamageTypeCase(rawDamageType) {
  if (!rawDamageType) return '';
  const trimmed = String(rawDamageType).trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed === 'sonic' || trimmed === 'sacred_bell' || trimmed === 'bell') return 'Thunder';
  if (trimmed === 'heavy_bludgeon' || trimmed === 'hammer') return 'Bludgeoning';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function normalizeLookupTrigger(rawTrigger) {
  if (typeof rawTrigger !== 'string') return '';
  const trimmed = rawTrigger.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed === 'contact.heat' || trimmed === 'heat') return 'fire';
  if (trimmed === 'contact.cold') return 'cold';
  if (trimmed === 'contact.water' || trimmed === 'rain') return 'water';
  if (trimmed === 'sonic' || trimmed === 'sacred_bell' || trimmed === 'bell') return 'thunder';
  if (trimmed === 'heavy_bludgeon' || trimmed === 'hammer') return 'bludgeoning';
  return trimmed;
}

const BURNING_SURFACE_TYPES = Object.freeze(['fire', 'raging_fire', 'oil_inferno']);

const COMBO_BY_ID = new Map();
for (const combo of Object.values(ELEMENTAL_SURFACE_COMBOS)) {
  if (COMBO_BY_ID.has(combo.id)) {
    throw new RangeError(`Surface combo duplicate id ${combo.id}`);
  }
  COMBO_BY_ID.set(combo.id, combo);
}

const rawRules = [];
for (const combo of Object.values(ELEMENTAL_SURFACE_COMBOS)) {
  const trigger = combo.triggerDamageType.toLowerCase();
  const priority =
    combo.resultSurface === 'consecrated_ground'
      ? 60
      : trigger === 'fire' || trigger === 'lightning'
        ? 50
        : 40;
  rawRules.push({
    context: 'combat',
    surface: combo.fromSurface,
    trigger,
    priority,
    next: combo.resultSurface,
    remove: false,
    comboId: combo.id
  });
}

for (const burningSurface of BURNING_SURFACE_TYPES) {
  rawRules.push(
    {
      context: 'combat',
      surface: burningSurface,
      trigger: 'water',
      priority: 100,
      next: null,
      remove: true,
      comboId: null
    },
    {
      context: 'weather',
      surface: burningSurface,
      trigger: 'water',
      priority: 100,
      next: null,
      remove: true,
      comboId: null
    },
    {
      context: 'world',
      surface: burningSurface,
      trigger: 'water',
      priority: 100,
      next: null,
      remove: true,
      comboId: null
    }
  );
}

// Hazard context preserves legacy checkBarrelDetonation semantics verbatim.
rawRules.push(
  {
    context: 'hazard',
    surface: 'fire',
    trigger: 'frost_urn',
    priority: 100,
    next: null,
    remove: true,
    comboId: null
  },
  {
    context: 'hazard',
    surface: 'fire',
    trigger: 'cold',
    priority: 100,
    next: null,
    remove: true,
    comboId: null
  },
  {
    context: 'hazard',
    surface: 'oil',
    trigger: 'fire',
    priority: 50,
    next: 'fire',
    remove: false,
    comboId: null
  },
  {
    context: 'hazard',
    surface: 'grease',
    trigger: 'fire',
    priority: 50,
    next: 'fire',
    remove: false,
    comboId: null
  }
);

// World context emits non-combat surface transition proposals (combo is always null).
rawRules.push(
  { context: 'world', surface: 'oil', trigger: 'fire', priority: 50, next: 'oil_inferno', remove: false, comboId: null },
  { context: 'world', surface: 'grease', trigger: 'fire', priority: 50, next: 'oil_inferno', remove: false, comboId: null },
  { context: 'world', surface: 'pine_resin', trigger: 'fire', priority: 50, next: 'oil_inferno', remove: false, comboId: null },
  { context: 'world', surface: 'web', trigger: 'fire', priority: 50, next: 'raging_fire', remove: false, comboId: null },
  { context: 'world', surface: 'entangling_vines', trigger: 'fire', priority: 50, next: 'raging_fire', remove: false, comboId: null },
  { context: 'world', surface: 'ice', trigger: 'fire', priority: 40, next: 'steam_cloud', remove: false, comboId: null },
  { context: 'world', surface: 'slippery_ice', trigger: 'fire', priority: 40, next: 'steam_cloud', remove: false, comboId: null },
  { context: 'world', surface: 'frozen_blood', trigger: 'fire', priority: 40, next: 'blood', remove: false, comboId: null },
  { context: 'world', surface: 'water', trigger: 'cold', priority: 40, next: 'slippery_ice', remove: false, comboId: null },
  { context: 'world', surface: 'blood', trigger: 'cold', priority: 40, next: 'frozen_blood', remove: false, comboId: null }
);

rawRules.sort(
  (a, b) =>
    b.priority - a.priority ||
    compareCodePoint(a.context, b.context) ||
    compareCodePoint(a.surface, b.surface) ||
    compareCodePoint(a.trigger, b.trigger)
);

/**
 * Pure, priority-ordered surface reaction rule table across all contexts.
 * Higher `priority` takes precedence (extinguish = 100, purify = 60,
 * ignition/conduction = 50, phase change/shatter = 40).
 */
export const SURFACE_REACTION_RULES = Object.freeze(
  rawRules.map((rule) =>
    Object.freeze({
      context: rule.context,
      surface: rule.surface,
      trigger: rule.trigger,
      priority: rule.priority,
      next: rule.next,
      remove: rule.remove,
      comboId: rule.comboId
    })
  )
);

function buildReactionIndex(rules) {
  const index = new Map();
  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i];
    if (!VALID_CONTEXT_SET.has(rule.context)) {
      throw new RangeError(`Surface rule invalid context ${String(rule.context)}`);
    }
    if (i > 0 && rule.priority > rules[i - 1].priority) {
      throw new RangeError(`Surface rule table out of priority order at index ${i}`);
    }
    const indexKey = JSON.stringify([rule.context, rule.surface, rule.trigger]);
    if (index.has(indexKey)) {
      throw new RangeError(`Surface rule duplicate entry ${indexKey}`);
    }
    const combo = rule.comboId === null ? null : COMBO_BY_ID.get(rule.comboId);
    if (rule.comboId !== null && !combo) {
      throw new RangeError(`Surface rule unknown comboId ${String(rule.comboId)}`);
    }
    index.set(
      indexKey,
      Object.freeze({
        next: rule.next,
        remove: rule.remove,
        combo
      })
    );
  }
  return index;
}

const REACTION_INDEX = buildReactionIndex(SURFACE_REACTION_RULES);

/**
 * Resolves environmental surface alchemy given an existing ground surface
 * and an incoming elemental damage type. Preserves legacy lookup semantics.
 *
 * @param {string} existingSurfaceType
 * @param {string} incomingDamageType
 * @returns {object | null} Frozen reaction descriptor or null if no elemental combo occurs.
 */
export function resolveAdvancedSurfaceCombo(existingSurfaceType, incomingDamageType) {
  if (!existingSurfaceType || !incomingDamageType) return null;
  const surfKey = String(existingSurfaceType).trim().toLowerCase();
  const dmgKey = normalizeDamageTypeCase(incomingDamageType);
  if (!surfKey || !dmgKey) return null;
  const lookupKey = `${surfKey}+${dmgKey}`;
  return hasOwn(ELEMENTAL_SURFACE_COMBOS, lookupKey) ? ELEMENTAL_SURFACE_COMBOS[lookupKey] : null;
}

function readLookupInput(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) return null;
  const proto = Object.getPrototypeOf(input);
  if (proto !== Object.prototype && proto !== null) return null;
  const keys = Reflect.ownKeys(input);
  const out = { surface: undefined, trigger: undefined, context: 'combat' };
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (typeof k !== 'string' || DANGEROUS_KEYS.has(k) || !LOOKUP_ALLOWED_KEYS.has(k)) {
      return null;
    }
    const desc = Object.getOwnPropertyDescriptor(input, k);
    if (!desc || !desc.enumerable || !hasOwn(desc, 'value')) return null;
    out[k] = desc.value;
  }
  return out;
}

/**
 * Shared pure surface reaction lookup across combat, hazard, weather, and world contexts.
 * Never mutates inputs or invokes accessors. Returns frozen `{ next, remove, combo }` or `null`.
 *
 * @param {object} input
 * @param {string} input.surface Existing surface identifier (case-insensitive, trimmed).
 * @param {string} input.trigger Incoming trigger, damage type, or contact type.
 * @param {'combat' | 'hazard' | 'weather' | 'world'} [input.context='combat']
 * @returns {Readonly<{ next: string | null, remove: boolean, combo: object | null }> | null}
 */
export function lookupSurface(input) {
  const fields = readLookupInput(input);
  if (!fields) return null;
  const { surface, trigger, context } = fields;
  const resolvedContext = context === undefined ? 'combat' : context;
  if (typeof surface !== 'string' || typeof trigger !== 'string' || typeof resolvedContext !== 'string') {
    return null;
  }
  const ctxKey = resolvedContext.trim().toLowerCase();
  if (!VALID_CONTEXT_SET.has(ctxKey)) return null;
  const surfKey = surface.trim().toLowerCase();
  const trigKey = normalizeLookupTrigger(trigger);
  if (!surfKey || !trigKey) return null;
  const indexKey = JSON.stringify([ctxKey, surfKey, trigKey]);
  return REACTION_INDEX.get(indexKey) || null;
}
